const { readFileSync } = require('node:fs');
const { createServer } = require('node:http');
const { join } = require('node:path');

const itunesFeedUrl = 'https://itunes.apple.com/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=10/json';
const audiusFeedUrl = 'https://api.audius.co/v1/tracks/trending?limit=10&time=week';

// Chaque source associe un nom à la fonction qui charge son classement.
const providers = new Map([
  ['itunes', { name: 'iTunes', getSongs: fetchItunesSongs }],
  ['audius', { name: 'Audius', getSongs: fetchAudiusSongs }],
]);
const port = 8080;
const publicDirectory = join(__dirname, 'public');
const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
].map(([path, [filename, contentType]]) => [
  path, { body: readFileSync(join(publicDirectory, filename)), contentType },
]));

function webUrl(value) {
  if (typeof value !== 'string') return null;
  if (value.startsWith('https://') || value.startsWith('http://')) return value;
  return null;
}

function coverUrl(song) {
  const images = song?.['im:image'];
  if (!Array.isArray(images)) return webUrl(images?.label);

  const sorted = [...images].sort((a, b) =>
    (Number(b?.attributes?.height) || 0) - (Number(a?.attributes?.height) || 0));
  return sorted.map((image) => webUrl(image?.label)).find(Boolean) ?? null;
}

function songUrl(song) {
  const links = song?.link;
  if (!Array.isArray(links)) return webUrl(links?.attributes?.href);

  const page = links.find((link) =>
    link?.attributes?.rel === 'alternate' || link?.attributes?.type === 'text/html');
  return webUrl(page?.attributes?.href);
}

// Une fonction async renvoie toujours une Promise, qui aboutit ici au JSON ou à une erreur.
async function fetchJson(url) {
  // fetch envoie la requête. Sa Promise fournit la réponse dès l’arrivée des en-têtes HTTP.
  // await suspend cette fonction pendant l’attente. Node.js peut traiter d’autres requêtes.
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  // Un statut HTTP comme 404 donne aussi une réponse. response.ok indique si le statut est un succès.
  if (!response.ok) throw new Error(`Flux HTTP ${response.status}`);

  // response.json() renvoie une Promise qui fournit les données une fois le corps lu et décodé.
  return response.json();
}

async function fetchItunesSongs() {
  const { feed } = await fetchJson(itunesFeedUrl);
  const entries = feed?.entry;
  if (!entries || typeof entries !== 'object') throw new Error('Champ feed.entry manquant');

  // On garde les dix premières entrées dans l’ordre et on renomme les champs pour la galerie.
  const songs = Array.isArray(entries) ? entries : [entries];
  return songs.slice(0, 10).map((song, index) => ({
    rank: index + 1,
    title: song?.['im:name']?.label || 'Titre indisponible',
    artist: song?.['im:artist']?.label || 'Artiste inconnu',
    image: coverUrl(song),
    url: songUrl(song),
  }));
}

async function fetchAudiusSongs() {
  const { data } = await fetchJson(audiusFeedUrl);
  if (!Array.isArray(data)) throw new Error('Liste des titres Audius manquante');

  // Audius a ses propres champs. On les adapte au même format que pour iTunes.
  return data.slice(0, 10).map((track, index) => {
    const artwork = track?.artwork;
    const permalink = track?.permalink;
    const url = typeof permalink === 'string' && permalink.startsWith('/')
      ? `https://audius.co${permalink}`
      : webUrl(permalink);

    return {
      rank: index + 1,
      title: track?.title || 'Titre indisponible',
      artist: track?.user?.name || 'Artiste inconnu',
      image: webUrl(artwork?.['480x480']) ?? webUrl(artwork?.['1000x1000']) ?? webUrl(artwork?.['150x150']),
      url,
    };
  });
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const path = request.url.split('?', 1)[0];
  if (path === '/api/songs') {
    // Le paramètre provider choisit la source. Sa valeur par défaut est itunes.
    const params = new URLSearchParams(request.url.slice(path.length + 1));
    const provider = providers.get(params.get('provider') ?? 'itunes');
    if (!provider) {
      sendJson(response, 400, { error: 'Source inconnue. Choisissez iTunes ou Audius.' });
      return;
    }

    try {
      // On attend les chansons avant d’envoyer le JSON. Si la Promise échoue, catch répond avec une erreur.
      sendJson(response, 200, { songs: await provider.getSongs() });
    } catch (error) {
      console.error(`Impossible de lire le flux ${provider.name}.`, error);
      sendJson(response, 502, { error: `Le classement ${provider.name} est temporairement indisponible.` });
    }
    return;
  }

  // Les autres routes servent les fichiers de la page, comme le HTML, le CSS et app.js.
  const file = publicFiles.get(path);
  if (file) {
    response.writeHead(200, { 'Content-Type': file.contentType });
    response.end(file.body);
    return;
  }

  sendJson(response, 404, { error: 'Page introuvable.' });
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Top 10 disponible sur http://localhost:${port}`);
});
