const { fetchJson } = require('../http/fetchJson');
const { webUrl } = require('./shared');

const itunesFeedUrl = 'https://itunes.apple.com/WebObjects/MZStoreServices.woa/ws/RSS/topsongs/limit=10/json';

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

async function getSongs() {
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

module.exports = { name: 'iTunes', getSongs };
