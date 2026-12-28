'use strict';
// CS288 course server: static files + /api/content + /api/run (C, bash, shell) + /api/grade + fixtures + scenes.
// Binds to 127.0.0.1 unless told otherwise (see "Network access" below). Because it executes learner code, every POST must
// (1) come from a localhost Host header (blocks DNS rebinding) and
// (2) carry a custom header + JSON content-type (forces a CORS preflight that we never grant,
//     so a random website you visit cannot POST code to this server).
// Shell/bash/C-with-files programs run inside bubblewrap (lib/sandbox.js): read-only root, private home, no network.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { runC, sanitizersAvailable, compilerVersion } = require('./lib/runner');
const { loadContent } = require('./lib/content');
const { runInSandbox, capabilities, describeFixture } = require('./lib/sandbox');
const { gradeExercise, splitArgs, scriptArgv, seededCommand } = require('./lib/grader');
const { runCProgOnce, asanWorks } = require('./lib/cprog');
const { runGdb } = require('./lib/gdb');

const PUBLIC = path.join(__dirname, 'public');
const SCENES = path.join(__dirname, 'content', 'scenes');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

// ---- Network access (off by default) ----
// HOST=127.0.0.1 (default)    only this machine can connect.
// HOST=tailscale | <address>   also listen on the Tailscale address (or any address) so other devices on your tailnet can use it.
// CS288_ALLOWED_HOSTS          comma list of Host names that may be used, e.g. "ravenpi,ravenpi.tailnet.ts.net,100.64.0.9,*.ts.net".
//                              Required whenever HOST is not loopback (the server refuses to start without it), and it is what
//                              stops a DNS-rebinding page from talking to this server under another name.
// CS288_PASSWORD               if set, every request needs HTTP Basic auth (any user name). Strongly advised off-loopback:
//                              the server runs learner code (inside bubblewrap), so only people you trust should reach it.
const LOOPBACK_NAMES = new Set(['localhost', '127.0.0.1', '[::1]']);
const ALLOWED = String(process.env.CS288_ALLOWED_HOSTS || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
const hostOk = (h) => {
  const m = /^(\[[^\]]+\]|[^:]+)(:\d+)?$/.exec(String(h || '').toLowerCase());
  if (!m) return false;
  const name = m[1];
  if (LOOPBACK_NAMES.has(name)) return true;
  return ALLOWED.some((a) => (a.startsWith('*.') ? name.length > a.length - 1 && name.endsWith(a.slice(1)) : name === a));
};
const PASSWORD = process.env.CS288_PASSWORD || '';
const passwordOk = (header) => {
  if (!PASSWORD) return true;
  const m = /^Basic\s+(.+)$/i.exec(header || '');
  if (!m) return false;
  const given = Buffer.from(Buffer.from(m[1], 'base64').toString('utf8').replace(/^[^:]*:/, ''));
  const want = Buffer.from(PASSWORD);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
};
const NAME_RE = /^[a-zA-Z0-9._-]+$/;

function readBody(req, limit = 400 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// content is re-read at most every 1.5 s (so edits show up on refresh, and grading stays cheap)
let cache = null, cacheAt = 0;
function content() {
  if (!cache || Date.now() - cacheAt > 1500) { cache = loadContent(); cacheAt = Date.now(); }
  return cache;
}

function findExercise(id) {
  const [base, n] = String(id).split('#');
  const c = content();
  const lesson = c.lessons.find((l) => l.id === base);
  if (lesson) return lesson.challenges[(Number(n) || 1) - 1] || null;
  const prob = c.problems.find((p) => p.id === base);
  return prob ? prob.challenge : null;
}

const asArgs = (a) => (Array.isArray(a) ? a.map(String).slice(0, 20).map((x) => x.slice(0, 300)) : splitArgs(a || ''));

async function handleRun(data) {
  const kind = data.kind || 'c';
  if (data.fixture && !NAME_RE.test(data.fixture)) throw Object.assign(new Error('bad fixture'), { status: 400 });
  if (data.net != null && data.net !== '' && data.net !== 'mock') throw Object.assign(new Error('net must be "mock"'), { status: 400 });
  // plain C snippets use the fast host runner; anything that needs files, args, flags, MPI or valgrind goes to the sandbox
  const needsSandbox = data.fixture || data.runner || data.flags || (data.args && String(data.args).trim()) || (Array.isArray(data.args) && data.args.length);
  if (kind === 'c' && !needsSandbox) return runC(data);
  if (kind === 'c' || kind === 'c-prog' || kind === 'mpi') {
    const d = { ...data, args: asArgs(data.args), runner: kind === 'mpi' && !data.runner ? 'mpi:4' : data.runner };
    return runCProgOnce(d);
  }
  if (kind === 'gdb') return runGdb({ ...data, args: asArgs(data.args) });
  if (kind !== 'bash' && kind !== 'shell') throw Object.assign(new Error(`unsupported run kind: ${kind}`), { status: 400 });
  const opts = { fixture: data.fixture, stdin: data.stdin || '', timeoutMs: data.timeoutMs || 5000, seed: data.seed, snapshot: false, mockSite: data.net === 'mock' };
  if (kind === 'shell') opts.argv = ['bash', '-c', seededCommand(data.code, data.seed)];
  else { opts.argv = scriptArgv(asArgs(data.args), data.seed); opts.home = { 'solution.sh': data.code }; }
  const r = await runInSandbox(opts);
  // same response shape as the C runner so the client can reuse its result renderer
  return { compile: { ok: true, stderr: '', ms: 0 }, run: { exitCode: r.exitCode, signal: r.signal, stdout: r.stdout, stderr: r.stderr, timedOut: r.timedOut, truncated: r.truncated, ms: r.ms }, sanitized: false, kind };
}

const server = http.createServer(async (req, res) => {
  try {
    if (!hostOk(req.headers.host)) return send(res, 403, { error: 'bad host' });
    if (!passwordOk(req.headers.authorization)) { res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="CS288 Quest", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end('Password required'); }
    const url = new URL(req.url, 'http://localhost');

    if (url.pathname === '/api/health') {
      return send(res, 200, { ok: true, compiler: await compilerVersion(), sanitizers: (await sanitizersAvailable()) && (await asanWorks()), ...(await capabilities()) });
    }
    if (url.pathname === '/api/content' && req.method === 'GET') {
      try { cache = null; return send(res, 200, content()); } catch (e) { return send(res, 500, { error: String(e.message || e) }); }
    }
    if (url.pathname === '/api/fixture' && req.method === 'GET') {
      try { return send(res, 200, await describeFixture(url.searchParams.get('name') || '')); } catch (e) { return send(res, 404, { error: String(e.message) }); }
    }
    if (url.pathname === '/api/scene' && req.method === 'GET') {
      const name = url.searchParams.get('name') || '';
      const f = path.join(SCENES, name + '.json');
      if (!NAME_RE.test(name) || !fs.existsSync(f)) return send(res, 404, { error: 'scene not found' });
      return send(res, 200, fs.readFileSync(f));
    }
    if ((url.pathname === '/api/run' || url.pathname === '/api/grade') && req.method === 'POST') {
      const origin = req.headers.origin;
      if (origin && !hostOk(new URL(origin).host)) return send(res, 403, { error: 'bad origin' });
      if (req.headers['x-cquest'] !== '1' || !String(req.headers['content-type'] || '').startsWith('application/json')) {
        return send(res, 403, { error: 'missing headers' });
      }
      let data;
      try { data = JSON.parse(await readBody(req)); } catch { return send(res, 400, { error: 'bad json' }); }
      if (typeof data.code !== 'string' || data.code.length > 100000) return send(res, 400, { error: 'code required (max 100 KB)' });
      try {
        if (url.pathname === '/api/run') return send(res, 200, await handleRun(data));
        const ex = findExercise(data.id);
        if (!ex) return send(res, 404, { error: 'unknown exercise' });
        return send(res, 200, await gradeExercise(ex, data.code));
      } catch (e) {
        return send(res, e.status || 500, { error: String(e.message || e) });
      }
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method' });
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const file = path.normalize(path.join(PUBLIC, rel));
    if (!file.startsWith(PUBLIC + path.sep)) return send(res, 403, 'forbidden', 'text/plain');
    fs.readFile(file, (err, buf) => {
      if (err) return send(res, 404, 'not found', 'text/plain');
      send(res, 200, buf, MIME[path.extname(file)] || 'application/octet-stream');
    });
  } catch (e) {
    send(res, 500, { error: String(e.message || e) });
  }
});

/** HOST=tailscale means "the machine's Tailscale IPv4 address" (the tunnel may come up a little after boot, so retry) */
function tailscaleIp(tries = 30) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => execFile('tailscale', ['ip', '-4'], { timeout: 4000 }, (err, out) => {
      const ip = String(out || '').trim().split('\n')[0];
      if (!err && /^\d+\.\d+\.\d+\.\d+$/.test(ip)) return resolve(ip);
      if (n <= 0) return reject(new Error('HOST=tailscale but `tailscale ip -4` gave no address. Is tailscaled running and logged in?'));
      setTimeout(() => attempt(n - 1), 2000);
    });
    attempt(tries);
  });
}

async function listen(port, tries = 10) {
  let bind = process.env.HOST || '127.0.0.1';
  if (bind === 'tailscale') bind = await tailscaleIp();
  const exposed = !['127.0.0.1', 'localhost', '::1'].includes(bind);
  if (exposed && !ALLOWED.length) {
    console.error(`Refusing to listen on ${bind} without CS288_ALLOWED_HOSTS (the host names clients will use, e.g. "ravenpi,*.ts.net").`);
    process.exit(2);
  }
  if (exposed && !PASSWORD) console.warn('  WARNING: listening beyond this machine without CS288_PASSWORD. Anyone who can reach this port can run (sandboxed) code.');
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && tries > 0) listen(port + 1, tries - 1);
    else { console.error(e); process.exit(1); }
  });
  server.listen(port, bind, async () => {
    const caps = await capabilities();
    console.log(`\n  CS288 course is running  ->  http://${exposed ? bind : 'localhost'}:${port}${exposed ? `   (hosts allowed: ${ALLOWED.join(', ')}; password ${PASSWORD ? 'on' : 'OFF'})` : ''}`);
    console.log(`  compiler: ${(await compilerVersion()) || 'NOT FOUND (install gcc)'}   sanitizers: ${(await sanitizersAvailable()) && (await asanWorks()) ? 'on' : 'unavailable on this kernel (C runs without AddressSanitizer)'}`);
    console.log(`  sandbox: ${caps.sandbox ? 'bubblewrap OK' : 'UNAVAILABLE (bash/shell exercises disabled; install bubblewrap)'}   gdb: ${caps.gdb}   mpi: ${caps.mpi}   valgrind: ${caps.valgrind}   locale: ${caps.locale}\n`);
  });
}
listen(Number(process.env.PORT) || 3000).catch((e) => { console.error(e.message || e); process.exit(1); });
