const { getProvider } = require('../providers');

const defaultProviderId = 'itunes';

// Choisit la source demandée, ou iTunes par défaut.
function selectProvider(id) {
  return getProvider(id ?? defaultProviderId);
}

module.exports = { selectProvider };
