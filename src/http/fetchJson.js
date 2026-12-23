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

module.exports = { fetchJson };
