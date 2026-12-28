'use strict';
// Bubblewrap sandbox for learner-controlled shell/bash/C/MPI/gdb programs.
//   * read-only host root, private tmpfs /tmp and /home, no network, own PID namespace
//   * the learner is "student" (uid 1000) in /home/student/work, loaded from a fixture directory
//   * deterministic: UTC, fixed locale, fixed file mtimes (seed $RANDOM via grader.seeded*, see there)
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { gate, release } = require('./runner');

const FIXTURES = path.join(__dirname, '..', 'content', 'fixtures');
const ETC = path.join(__dirname, 'sandbox-etc');
const MAX_OUT = 128 * 1024;
const FIXED_MTIME = new Date('2026-01-15T12:00:00Z');
const HOME = '/home/student';
const WORK = HOME + '/work';

let capsPromise = null;
/** What this machine can do: bwrap, locale, mpi, gdb... (cached) */
function capabilities() {
  if (!capsPromise) {
    capsPromise = (async () => {
      const has = (cmd) => new Promise((res) => {
        const p = spawn('/bin/sh', ['-c', `command -v ${cmd}`], { stdio: 'ignore' });
        p.on('close', (c) => res(c === 0)); p.on('error', () => res(false));
      });
      const locale = await new Promise((res) => {
        const p = spawn('/bin/sh', ['-c', 'locale -a'], { stdio: ['ignore', 'pipe', 'ignore'] });
        let out = ''; p.stdout.on('data', (d) => (out += d)); p.on('close', () => res(out)); p.on('error', () => res(''));
      });
      const bwrap = await has('bwrap');
      let sandbox = false;
      if (bwrap) {
        sandbox = await new Promise((res) => {
          const p = spawn('bwrap', ['--ro-bind', '/', '/', '--unshare-all', 'true'], { stdio: 'ignore' });
          p.on('close', (c) => res(c === 0)); p.on('error', () => res(false));
        });
      }
      return {
        sandbox, bwrap,
        locale: /en_US\.utf-?8/i.test(locale) ? 'en_US.UTF-8' : 'C.UTF-8',
        gdb: await has('gdb'), mpi: (await has('mpicc')) && (await has('mpirun')), valgrind: await has('valgrind'),
        curl: await has('curl'),
      };
    })();
  }
  return capsPromise;
}

async function copyFixture(name, dest) {
  if (!name) return;
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) throw new Error('bad fixture name');
  const src = path.join(FIXTURES, name);
  if (!fs.existsSync(src)) throw new Error(`fixture not found: ${name}`);
  await fsp.cp(src, dest, { recursive: true, dereference: false });
  await normalizeTree(dest, true);
  // a fixture may ship a build.sh that generates files (run on the host, trusted content)
  const build = path.join(dest, 'build.sh');
  if (fs.existsSync(build)) {
    await new Promise((resolve) => {
      const p = spawn('/bin/bash', [build], { cwd: dest, stdio: 'ignore', env: { PATH: process.env.PATH, LC_ALL: 'C', TZ: 'UTC' } });
      const t = setTimeout(() => p.kill('SIGKILL'), 10000);
      p.on('close', () => { clearTimeout(t); resolve(); }); p.on('error', () => resolve());
    });
    await fsp.rm(build, { force: true });
    await normalizeTree(dest);
  }
}

/** Fixed mtimes everywhere; with fixPerms also canonical modes (644/755) so `ls -l` is identical on every machine. */
async function normalizeTree(dir, fixPerms = false) {
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { await normalizeTree(p, fixPerms); if (fixPerms) await fsp.chmod(p, 0o755).catch(() => {}); }
    else if (fixPerms && e.isFile()) {
      const st = await fsp.stat(p);
      await fsp.chmod(p, st.mode & 0o111 ? 0o755 : 0o644).catch(() => {});
    }
    try { await fsp.lutimes(p, FIXED_MTIME, FIXED_MTIME); } catch { /* ignore */ }
  }
  try { await fsp.utimes(dir, FIXED_MTIME, FIXED_MTIME); } catch { /* ignore */ }
}

/** Snapshot of the working directory after a run: path -> {dir, size, text?} */
async function snapshot(dir, base = dir, out = {}, depth = 0) {
  if (depth > 8 || Object.keys(out).length > 2000) return out;
  let entries;
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    const rel = path.relative(base, p);
    if (e.isDirectory()) { out[rel] = { dir: true }; await snapshot(p, base, out, depth + 1); }
    else if (e.isSymbolicLink()) out[rel] = { link: true };
    else {
      const st = await fsp.stat(p);
      const ent = { size: st.size };
      if (st.size <= 64 * 1024) {
        const buf = await fsp.readFile(p);
        if (!buf.includes(0)) ent.text = buf.toString('utf8'); else ent.hex = buf.subarray(0, 4096).toString('hex');
        ent.bytes = buf.length <= 64 * 1024 ? buf.toString('base64') : undefined;
      }
      out[rel] = ent;
    }
  }
  return out;
}

/**
 * Run a program in the sandbox.
 * opts: { argv:[...], fixture?, stdin?, timeoutMs?, seed?, files?: {relpath: content}, home?: {relpath: content},
 *         locale?, mockSite?: true (http://mock.local:8080 inside the sandbox), network?:false, extraEnv?, binds?: [{src,dst}], snapshot?: true }
 * `files` are written into the work dir after the fixture; `home` files into /home/student (outside work).
 */
const MOCK_SITE = 's3-mock-site', MOCK_PORT = 8080;

async function runInSandbox(opts) {
  const caps = await capabilities();
  if (!caps.sandbox) throw new Error('Sandbox unavailable: install bubblewrap (bwrap) and enable unprivileged user namespaces.');
  // CS288_TIME_SCALE=2 doubles every time limit, for slower machines such as a Raspberry Pi
  const scale = Math.min(Math.max(Number(process.env.CS288_TIME_SCALE) || 1, 1), 10);
  const timeoutMs = Math.min(Math.max((Number(opts.timeoutMs) || 5000) * scale, 300), 30000 * scale);
  await gate();
  const base = await fsp.mkdtemp(path.join(os.tmpdir(), 'cs288-'));
  try {
    const work = path.join(base, 'work'), home = path.join(base, 'home');
    await fsp.mkdir(work, { recursive: true });
    await fsp.mkdir(home, { recursive: true });
    await copyFixture(opts.fixture, work);
    for (const [rel, content] of Object.entries(opts.files || {})) {
      const p = path.join(work, rel);
      if (!p.startsWith(work + path.sep)) throw new Error('bad file path');
      await fsp.mkdir(path.dirname(p), { recursive: true });
      await fsp.writeFile(p, content, { mode: 0o644 });
    }
    for (const [rel, content] of Object.entries(opts.home || {})) {
      const p = path.join(home, rel);
      if (!p.startsWith(home + path.sep)) throw new Error('bad file path');
      await fsp.writeFile(p, content, { mode: 0o755 });
    }
    const locale = opts.locale === 'C' ? 'C.UTF-8' : caps.locale;

    const args = [
      '--ro-bind', '/', '/', '--dev', '/dev', '--proc', '/proc', '--tmpfs', '/tmp', '--tmpfs', '/home', '--tmpfs', '/run',
      '--bind', home, HOME, '--bind', work, WORK, '--chdir', WORK,
      '--ro-bind', path.join(ETC, 'passwd'), '/etc/passwd', '--ro-bind', path.join(ETC, 'group'), '/etc/group',
      '--unshare-all', '--hostname', 'cs288', '--uid', '1000', '--gid', '1000', '--die-with-parent', '--new-session', '--clearenv',
      '--setenv', 'PATH', '/usr/local/bin:/usr/bin:/bin', '--setenv', 'HOME', HOME, '--setenv', 'USER', 'student',
      '--setenv', 'LOGNAME', 'student', '--setenv', 'SHELL', '/bin/bash', '--setenv', 'LANG', locale, '--setenv', 'LC_ALL', locale,
      '--setenv', 'TZ', 'UTC', '--setenv', 'TERM', 'dumb', '--setenv', 'PWD', WORK,
    ];
    if (opts.network) args.splice(args.indexOf('--unshare-all'), 1, '--unshare-user', '--unshare-pid', '--unshare-ipc', '--unshare-uts', '--unshare-cgroup-try');
    // `net=mock`: the lessons' fake website. The server runs INSIDE this sandbox (private loopback, no real network);
    // mock.local resolves to it through a read-only hosts file, and it dies together with the sandbox.
    let boot = '';
    if (opts.mockSite) {
      const hosts = path.join(base, 'hosts');
      await fsp.writeFile(hosts, '127.0.0.1 localhost mock.local\n::1 localhost ip6-localhost\n');
      args.push('--ro-bind', path.join(__dirname, 'mock-site.js'), '/run/mock/server.js', '--ro-bind', path.join(FIXTURES, MOCK_SITE), '/run/mock/site', '--ro-bind', hosts, '/etc/hosts');
      boot = `node /run/mock/server.js /run/mock/site ${MOCK_PORT} >/dev/null 2>&1 & for i in $(seq 1 100); do (exec 3<>/dev/tcp/127.0.0.1/${MOCK_PORT}) 2>/dev/null && break; sleep 0.05; done;`;
    }
    for (const [k, v] of Object.entries(opts.extraEnv || {})) args.push('--setenv', k, String(v));
    for (const b of opts.binds || []) args.push('--ro-bind', b.src, b.dst);
    // a host directory shared between runs (compiled program lives in /home/student/build): writable only while compiling
    if (opts.shared) args.push(opts.shared.rw ? '--bind' : '--ro-bind', opts.shared.dir, HOME + '/build');
    // cap file sizes, cpu time and (optionally) address space inside the sandbox
    const vmem = Number(opts.vmemMb) > 0 ? ` ulimit -v ${Math.floor(Number(opts.vmemMb)) * 1024};` : '';
    args.push('/bin/bash', '-c', `ulimit -f 16384 -t ${Math.ceil(timeoutMs / 1000) + 2};${vmem} ${boot} exec "$@"`, 'sandbox', ...opts.argv);

    const r = await new Promise((resolve) => {
      const t0 = Date.now();
      let stdout = '', stderr = '', truncated = false, timedOut = false, done = false;
      const child = spawn('bwrap', args, { detached: true, stdio: ['pipe', 'pipe', 'pipe'] });
      const kill = () => { try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* gone */ } } };
      const timer = setTimeout(() => { timedOut = true; kill(); }, timeoutMs);
      child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8');
      child.stdout.on('data', (s) => { if (stdout.length < MAX_OUT) stdout += s; else { truncated = true; if (stdout.length > MAX_OUT * 3) kill(); } });
      child.stderr.on('data', (s) => { if (stderr.length < MAX_OUT) stderr += s; else truncated = true; });
      const finish = (res) => { if (done) return; done = true; clearTimeout(timer); kill(); resolve({ ...res, stdout, stderr, truncated, timedOut, ms: Date.now() - t0 }); };
      child.on('error', (e) => finish({ exitCode: -1, signal: null, error: e.message }));
      child.on('close', (code, signal) => finish({ exitCode: code, signal }));
      child.stdin.on('error', () => {});
      child.stdin.end(opts.stdin != null ? String(opts.stdin) : '');
    });
    if (opts.snapshot) r.files = await snapshot(work);
    return r;
  } finally {
    release();
    fsp.rm(base, { recursive: true, force: true }).catch(() => {});
  }
}

/** List a fixture directory for the "see the files" viewer. */
async function describeFixture(name) {
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) throw new Error('bad fixture name');
  const src = path.join(FIXTURES, name);
  if (!fs.existsSync(src)) throw new Error('fixture not found');
  const tmp = await fsp.mkdtemp(path.join(os.tmpdir(), 'cs288-fx-'));
  try {
    await copyFixture(name, tmp);
    const snap = await snapshot(tmp);
    const out = {};
    for (const [k, v] of Object.entries(snap)) out[k] = v.dir ? { dir: true } : { size: v.size, text: v.text != null ? v.text.slice(0, 4000) : undefined, binary: v.text == null };
    return out;
  } finally { fsp.rm(tmp, { recursive: true, force: true }).catch(() => {}); }
}

module.exports = { runInSandbox, capabilities, describeFixture, FIXTURES, WORK, HOME, MOCK_SITE, MOCK_PORT };
