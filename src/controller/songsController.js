const { selectProvider } = require('../service/songsService');
const { sendJson } = require('../http/json');

// GET /api/songs?provider=itunes|audius
async function handleSongs(request, response) {
  // Le paramètre provider choisit la source. Le service applique iTunes par défaut.
  const params = new URL(request.url, 'http://localhost').searchParams;
  const provider = selectProvider(params.get('provider'));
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
}

module.exports = { handleSongs };
