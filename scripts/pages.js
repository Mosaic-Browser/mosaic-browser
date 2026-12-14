/**
 * @file
 * Pages to try the browser with by hand, served from pages/:
 *
 *   npm run pages
 *
 * share.html: sharing a screen or a window, with our picker, bar and
 * questions around it (and share-target.html, a window to share). On
 * 127.0.0.1:2831, which a page counts as secure (as it would https), so it
 * may ask for the screen. Left running until Ctrl+C.
 */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { ROOT } = require('./env');

const PORT = 2831; // (2828, 2829: Marionette; 2830: the smoke test's own pages)
const PAGES = path.join(ROOT, 'pages');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

/**
 * `/`: a list of the pages, each a link.
 *
 * @returns {string} the page's HTML
 */
function index() {
  const pages = fs.readdirSync(PAGES).filter((name) => name.endsWith('.html'));
  const links = pages.map((name) => `<li><a href="/${name}">${name}</a></li>`).join('');
  return `<!doctype html><meta charset="utf-8"><title>Test pages</title><body style="font: 15px system-ui; margin: 24px"><h1>Test pages</h1><ul>${links}</ul></body>`;
}

const server = http.createServer((request, response) => {
  const name = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  response.setHeader('Cache-Control', 'no-store');
  if (name === '/') {
    response.setHeader('Content-Type', TYPES['.html']);
    return response.end(index());
  }
  const file = path.join(PAGES, path.normalize(name));
  if (!file.startsWith(PAGES + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.statusCode = 404;
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return response.end(`No ${name} in pages/`);
  }
  response.setHeader('Content-Type', TYPES[path.extname(file)] ?? 'application/octet-stream');
  fs.createReadStream(file).pipe(response);
});

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is taken (npm run pages running already?)` : error.message);
  process.exit(1);
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Test pages on http://127.0.0.1:${PORT}/ (Ctrl+C to stop):`);
  for (const name of fs.readdirSync(PAGES).filter((n) => n.endsWith('.html')))
    console.log(`  http://127.0.0.1:${PORT}/${name}`);
});
