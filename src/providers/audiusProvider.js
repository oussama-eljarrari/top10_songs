const { fetchJson } = require('../http/fetchJson');
const { webUrl } = require('./shared');

const audiusFeedUrl = 'https://api.audius.co/v1/tracks/trending?limit=10&time=week';

async function getSongs() {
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

module.exports = { name: 'Audius', getSongs };
