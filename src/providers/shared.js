// Garde uniquement les adresses web (http ou https), sinon renvoie null.
function webUrl(value) {
  if (typeof value !== 'string') return null;
  if (value.startsWith('https://') || value.startsWith('http://')) return value;
  return null;
}

module.exports = { webUrl };
