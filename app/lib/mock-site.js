'use strict';
// The "mock internet" for the scraping lessons: a tiny HTTP server with fixed, deterministic responses.
// It never runs on the host. lib/sandbox.js starts it INSIDE the sandbox (own network namespace, loopback only), when a
// run asks for `net=mock`, so a learner's curl or C program can speak real HTTP without any access to the real network.
//   node mock-site.js <site dir> [port]      # routes come from <site dir>/routes.json
const http = require('http');
const fs = require('fs');
const path = require('path');

const dir = process.argv[2] || '.';
const port = Number(process.argv[3]) || 8080;
const routes = JSON.parse(fs.readFileSync(path.join(dir, 'routes.json'), 'utf8'));
const FIXED_DATE = 'Thu, 15 Jan 2026 12:00:00 GMT';     // same bytes on every run, like the fixed file mtimes in the sandbox
const TYPES = { '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.xml': 'application/xml' };

/** a route is a file name, or {file, status?, headers?, redirect?} */
function lookup(pathname) {
  let r = routes[pathname];
  if (r === undefined && pathname === '/robots.txt') r = routes['/mock/robots.txt'];   // real crawlers ask the origin root
  if (r === undefined) return null;
  return typeof r === 'string' ? { file: r } : r;
}

const server = http.createServer((req, res) => {
  res.sendDate = false;
  const pathname = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]);
  const send = (status, headers, body, head) => {
    const buf = Buffer.from(body);
    res.writeHead(status, { Server: 'mock-site/1.0', Date: FIXED_DATE, 'Content-Length': buf.length, Connection: 'close', ...headers });
    res.end(head ? undefined : buf);
  };
  const head = req.method === 'HEAD';
  if (req.method !== 'GET' && !head) return send(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' }, 'Method Not Allowed\n', false);
  const r = lookup(pathname);
  if (!r) return send(404, { 'Content-Type': 'text/html; charset=utf-8' }, '<!doctype html><title>Not found</title><h1>404</h1><p>No such page on the mock site.</p>\n', head);
  const file = path.join(dir, path.basename(String(r.file || '')));       // basename: routes can never escape the site folder
  let body = '';
  try { body = fs.readFileSync(file, 'utf8'); } catch { return send(500, { 'Content-Type': 'text/plain; charset=utf-8' }, 'route file missing\n', head); }
  const headers = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', ...(r.headers || {}) };
  if (r.redirect && !headers.Location) headers.Location = r.redirect;
  // conditional requests: a matching ETag answers 304 with no body, like a real cache-friendly server
  if ((r.status || 200) === 200 && headers.ETag && req.headers['if-none-match'] === headers.ETag) return send(304, { ETag: headers.ETag }, '', true);
  send(r.status || 200, headers, body, head);
});

server.listen(port, '127.0.0.1');
