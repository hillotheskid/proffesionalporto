const http = require('http');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PORT || 3000);
const root = __dirname;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };

http.createServer((request, response) => {
  const url = request.url.split('?')[0];
  const requested = path.extname(url) ? url : `${url}/index.html`;
  const filePath = path.join(root, requested);
  if (!filePath.startsWith(root)) {
    response.writeHead(403); response.end('Forbidden'); return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) { response.writeHead(404); response.end('Not found'); return; }
    response.writeHead(200, { 'Content-Type': types[path.extname(filePath)] || 'text/plain', 'Cache-Control': 'no-cache' });
    response.end(content);
  });
}).listen(port, () => console.log(`[static-site] listening on ${port}`));

