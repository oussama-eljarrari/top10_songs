const gallery = document.querySelector('#songs');
const statusMessage = document.querySelector('#status');
const refresh = document.querySelector('#refresh');
const template = document.querySelector('#song-template');
const chartActions = document.querySelector('#chart-actions');
const provider = document.querySelector('#provider');
const sourceLabel = document.querySelector('#source-label');
const feedLink = document.querySelector('#feed-link');
let activeRequest;

// Chaque chanson remplit une copie du modèle de carte défini dans index.html.
function songCard(song) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.querySelector('.rank').textContent = String(song.rank).padStart(2, '0');
  card.querySelector('.artist').textContent = song.artist;

  const title = card.querySelector('.song-title');
  if (song.url) {
    const link = document.createElement('a');
    link.href = song.url;
    link.textContent = song.title;
    title.append(link);
  } else {
    title.textContent = song.title;
  }

  const artwork = card.querySelector('.artwork');
  if (song.image) {
    artwork.addEventListener('error', () => { artwork.hidden = true; }, { once: true });
    artwork.hidden = false;
    artwork.src = song.image;
  }

  return card;
}

// async permet d’utiliser await dans cette fonction pendant que le navigateur reste réactif.
async function loadSongs() {
  // Une nouvelle sélection annule la requête précédente pour garder le bon classement à l’écran.
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;

  const selected = provider.selectedOptions[0];
  sourceLabel.textContent = selected.dataset.label;
  feedLink.href = selected.dataset.feed;
  feedLink.textContent = `Voir le flux JSON · ${selected.textContent}`;
  refresh.disabled = true;
  statusMessage.textContent = 'Chargement du classement…';
  gallery.setAttribute('aria-busy', 'true');

  try {
    const query = new URLSearchParams({ provider: selected.value });
    // On demande le classement à notre serveur. await récupère la réponse quand la Promise se résout.
    const response = await fetch(`/api/songs?${query}`, { signal: request.signal });
    // Un deuxième await attend la lecture du corps et sa conversion en objet JavaScript.
    const data = await response.json();
    if (request.signal.aborted) return;

    if (!response.ok) {
      statusMessage.textContent = data.error || 'Impossible de charger le classement.';
      return;
    }
    console.log(data.songs.map(song=> song.title));

    // map crée une carte par chanson, puis replaceChildren met à jour la galerie.
    gallery.replaceChildren(...data.songs.map(songCard));
    statusMessage.textContent = data.songs.length ? '' : 'Le classement est vide.';
  } catch {
    // Une erreur réseau ou un JSON invalide arrive ici. Une annulation fait partie du changement de source.
    if (!request.signal.aborted) statusMessage.textContent = 'Impossible de charger le classement.';
  } finally {
    // finally s’exécute dans tous les cas. Seule la requête active peut terminer le chargement affiché.
    if (activeRequest === request) {
      activeRequest = undefined;
      refresh.disabled = false;
      gallery.removeAttribute('aria-busy');
    }
  }
}

chartActions.hidden = false;
refresh.addEventListener('click', loadSongs);
provider.addEventListener('change', () => {
  gallery.replaceChildren();
  loadSongs();
});
// Ce premier appel charge le classement dès l’ouverture de la page.
loadSongs();
