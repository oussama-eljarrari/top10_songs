const itunesProvider = require('./itunesProvider');
const audiusProvider = require('./audiusProvider');

// Chaque source est un fournisseur : un nom et une fonction getSongs.
const providers = new Map([
  ['itunes', itunesProvider],
  ['audius', audiusProvider],
]);

function getProvider(id) {
  return providers.get(id);
}

module.exports = { getProvider };
