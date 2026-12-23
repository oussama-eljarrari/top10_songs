const { readFileSync } = require('node:fs');
const { createServer } = require('node:http');
const { join } = require('node:path');
const { handleSongs } = require('./src/controller/songsController');
const { sendJson } = require('./src/http/json');

const port = 8080;
const publicDirectory = join(__dirname, 'public');
const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
].map(([path, [filename, contentType]]) => [
  path, { body: readFileSync(join(publicDirectory, filename)), contentType },
]));

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const path = request.url.split('?', 1)[0];
  if (path === '/api/songs') {
    await handleSongs(request, response);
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
