'use strict';
// `c-prog` exercises (docs/CONTRACT.md section 5): whole C programs compiled and run INSIDE the bubblewrap sandbox.
//   1. compile once into a host temp dir that is mounted read-write at /home/student/build
//   2. run every case in a fresh sandbox (fresh fixture copy, build dir read-only)
// Runners: native | mpi:N (mpirun --oversubscribe) | valgrind.   A spec `check:` script runs after the program in the same sandbox.
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { runInSandbox } = require('./sandbox');
const { stdoutCheck, filesCheck, normOut } = require('./grader');

const PROG = '/home/student/build/prog';
// flags a lesson (or a learner via the Try-it box) may pass to the compiler; anything else is refused
const FLAG_OK = /^-(pthread|l(m|pthread|rt)|O[0-3sg]|g|std=(c|gnu)\d\d|W[a-z0-9=-]+|w|D[A-Za-z_]\w*(=[\w.]+)?|fsanitize=(address|undefined|thread|leak)(,(address|undefined|leak))*|fno-sanitize-recover=\w+|fno-omit-frame-pointer)$/;

const fail = (msg, status = 400) => Object.assign(new Error(msg), { status });

function cleanFlags(flags) {
  const toks = Array.isArray(flags) ? flags : String(flags || '').split(/\s+/).filter(Boolean);
  for (const t of toks) if (!FLAG_OK.test(t)) throw fail(`compiler flag not allowed: ${String(t).slice(0, 40)}`);
  return toks;
}

function parseRunner(r) {
  const s = String(r || 'native').trim();
  if (s === 'native' || s === '') return { type: 'native' };
  if (s === 'valgrind') return { type: 'valgrind' };
  const m = s.match(/^mpi(?::(\d+))?$/);
  if (m) { const np = Math.min(Math.max(Number(m[1]) || 4, 1), 8); return { type: 'mpi', np }; }
  throw fail(`unknown runner "${s.slice(0, 20)}" (use native, mpi:N or valgrind)`);
}

const BASE_ENV = {
  ASAN_OPTIONS: 'detect_leaks=1:color=never:print_legend=0:allocator_may_return_null=1',
  UBSAN_OPTIONS: 'print_stacktrace=1:color=never',
  TSAN_OPTIONS: 'color=never',
};
const MPI_ENV = {
  OMPI_MCA_rmaps_base_oversubscribe: '1', OMPI_MCA_btl: 'self,vader', OMPI_MCA_btl_vader_single_copy_mechanism: 'none',
  OMPI_MCA_hwloc_base_binding_policy: 'none', OMPI_MCA_orte_tmpdir_base: '/tmp', OMPI_MCA_btl_base_warn_component_unused: '0',
};

/** command line that starts the compiled program under the chosen runner */
function runnerArgv(runner, args = []) {
  if (runner.type === 'mpi') return ['mpirun', '--oversubscribe', '--bind-to', 'none', '-np', String(runner.np), PROG, ...args];
  if (runner.type === 'valgrind') return ['valgrind', '-q', '--error-exitcode=99', '--leak-check=full', '--errors-for-leak-kinds=definite', '--track-origins=yes', PROG, ...args];
  return [PROG, ...args];
}
const defaultTimeout = (runner) => (runner.type === 'mpi' ? 12 : runner.type === 'valgrind' ? 15 : 5);

async function withBuildDir(fn) {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'cs288-build-'));
  await fsp.chmod(dir, 0o777);   // the sandbox user (uid 1000 mapped) must be able to write the binary
  try { return await fn(dir); } finally { fsp.rm(dir, { recursive: true, force: true }).catch(() => {}); }
}

/**
 * Does AddressSanitizer actually work INSIDE the sandbox on this machine? (checked once, then cached)
 * It reserves a huge block of virtual address space at a fixed address, which some kernels refuse (notably Raspberry Pi
 * kernels with a smaller address space: "CHECK failed: sanitizer_allocator_primary64.h"). CS288_NO_ASAN=1 forces "no".
 */
let asanProbe = null;
const asanWorks = () => (asanProbe ||= (process.env.CS288_NO_ASAN ? Promise.resolve(false) : withBuildDir(async (dir) => {
  const c = await compileProgram(dir, 'int main(void){return 0;}\n', { flags: '-fsanitize=address', probe: true });
  if (!c.ok) return false;
  const r = await runProgram(dir, 'native', { sanitized: true, timeoutMs: 8000 });
  return r.exitCode === 0 && !r.timedOut;
}).catch(() => false)));

/** compile main.c in the sandbox; resolves {ok, stderr, ms, degraded} (degraded: address/leak sanitizers were dropped because they cannot run here) */
async function compileProgram(dir, code, { flags = '', runner = 'native', sanitize = false, probe = false } = {}) {
  const rn = parseRunner(runner);
  const fl = cleanFlags(flags);
  const libs = fl.filter((f) => /^-l/.test(f));
  let other = fl.filter((f) => !/^-l/.test(f));
  const tsan = other.some((f) => /fsanitize=.*thread/.test(f));
  if (sanitize && rn.type === 'native' && !other.some((f) => /fsanitize/.test(f))) other.push('-fsanitize=address,undefined', '-fno-sanitize-recover=undefined');
  let degraded = false;
  if (!probe && other.some((f) => /^-fsanitize=.*(address|leak)/.test(f)) && !(await asanWorks())) {
    degraded = true;      // keep UBSan, drop what needs the big address-space reservation
    other = other.map((f) => (/^-fsanitize=/.test(f) ? '-fsanitize=' + f.slice(11).split(',').filter((x) => x !== 'address' && x !== 'leak').join(',') : f)).filter((f) => f !== '-fsanitize=');
  }
  const cc = rn.type === 'mpi' ? 'mpicc' : 'gcc';
  const argv = ['bash', '-c', 'cd /home/student && exec "$@"', 'cc', cc, '-std=gnu11', '-O0', '-g', '-Wall', '-Wextra', '-Wno-unused-parameter', ...other, 'main.c', '-o', 'build/prog', '-lm', ...libs];
  const r = await runInSandbox({ argv, home: { 'main.c': String(code) }, shared: { dir, rw: true }, timeoutMs: 25000 });
  return { ok: r.exitCode === 0 && !r.timedOut, stderr: (r.stderr + (r.timedOut ? '\ncompiler timed out' : '')).trim(), ms: r.ms, tsan, degraded };
}

/** run the compiled program once. opts: {args, stdin, fixture, timeoutMs, snapshot, check, vmem} */
async function runProgram(dir, runnerName, opts = {}) {
  const rn = parseRunner(runnerName);
  const argv0 = runnerArgv(rn, opts.args || []);
  let argv = argv0, nonce = null;
  if (opts.check && String(opts.check).trim()) {
    nonce = '@@' + crypto.randomBytes(6).toString('hex') + '@@';
    // PIPESTATUS must be read immediately after the pipeline (any later command, even echo, resets it)
    const script = `"$@"; rc=$?; echo; echo "${nonce}RC:$rc"; ( ${opts.check} ) 2>&1 | head -c 3000; cs=\${PIPESTATUS[0]}; echo; echo "${nonce}CHECK:$cs"`;
    argv = ['bash', '-c', script, 'run', ...argv0];
  }
  const r = await runInSandbox({
    argv, fixture: opts.fixture, stdin: opts.stdin || '', timeoutMs: opts.timeoutMs || defaultTimeout(rn) * 1000,
    shared: { dir, rw: false }, snapshot: !!opts.snapshot, locale: opts.locale,
    extraEnv: { ...BASE_ENV, ...(rn.type === 'mpi' ? MPI_ENV : {}) },
    vmemMb: opts.vmem === undefined ? (rn.type === 'native' && !opts.sanitized ? 1500 : 0) : opts.vmem,
  });
  if (nonce) {
    const i = r.stdout.indexOf(`\n${nonce}RC:`);
    if (i >= 0) {
      const rest = r.stdout.slice(i + 1 + `${nonce}RC:`.length);
      const nl = rest.indexOf('\n');
      const rc = Number(rest.slice(0, nl));
      const m = rest.match(new RegExp(`${nonce}CHECK:(\\d+)`));
      const checkOut = rest.slice(nl + 1).replace(new RegExp(`\\n?${nonce}CHECK:\\d+\\n?$`), '').trim();
      r.stdout = r.stdout.slice(0, i);
      r.exitCode = rc; r.checkExit = m ? Number(m[1]) : null; r.checkOut = checkOut;
    }
  }
  return r;
}

// ---------- source rules ----------
function stripSource(src) {
  return String(src).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ').replace(/"(?:\\.|[^"\\\n])*"/g, '""').replace(/'(?:\\.|[^'\\\n])+'/g, "''");
}
/** spec `forbid:` names C functions (e.g. qsort strtok) the program must not call; `require:` names ones it must call */
function checkSource(code, spec) {
  const clean = stripSource(code), msgs = [];
  for (const f of String(spec.forbid || '').split(/\s+/).filter(Boolean)) if (new RegExp(`\\b${f.replace(/\W/g, '')}\\s*\\(`).test(clean)) msgs.push(`You called \`${f}()\`, which this exercise does not allow.`);
  for (const f of String(spec.require || '').split(/\s+/).filter(Boolean)) if (!new RegExp(`\\b${f.replace(/\W/g, '')}\\s*\\(`).test(clean)) msgs.push(`This exercise expects you to use \`${f}()\`.`);
  return msgs;
}

const signalName = (sig, code) => sig || (code > 128 && code < 160 ? { 134: 'SIGABRT', 136: 'SIGFPE', 139: 'SIGSEGV', 137: 'SIGKILL', 135: 'SIGBUS' }[code] || `signal ${code - 128}` : null);

async function gradeCProg(ch, code) {
  const spec = ch.spec || {};
  if (!String(code).trim()) return { ok: false, total: ch.cases.length, passed: 0, violations: ['Write a program first.'], cases: [] };
  const violations = checkSource(code, spec);
  if (violations.length) return { ok: false, total: ch.cases.length, passed: 0, violations, cases: [] };
  const sanitize = String(spec.sanitize) === 'true';
  return withBuildDir(async (dir) => {
    const comp = await compileProgram(dir, code, { flags: spec.flags, runner: spec.runner, sanitize });
    if (!comp.ok) return { ok: false, total: ch.cases.length, passed: 0, compile: { ok: false, stderr: comp.stderr }, cases: [], violations: [] };
    const out = [];
    for (const c of ch.cases) {
      const needFiles = (c.files || []).length > 0;
      const r = await runProgram(dir, spec.runner, {
        args: c.args, stdin: c.stdin, fixture: c.fixture || spec.fixture, snapshot: needFiles, check: ch.check, locale: c.locale || spec.locale,
        timeoutMs: (c.timeout || Number(spec.timeout) || defaultTimeout(parseRunner(spec.runner))) * 1000, sanitized: sanitize && !comp.degraded,
      });
      const so = stdoutCheck(c, r.stdout);
      const fc = r.files ? filesCheck(c, r.files) : [];
      const wantStatus = c.status == null ? 0 : c.status;
      const statusOk = r.exitCode === wantStatus;
      const checkOk = !ch.check || r.checkExit === 0;
      const sig = signalName(r.signal, r.exitCode);
      const notes = [];
      if (so.note) notes.push(so.note);
      if (r.timedOut) notes.push('The program ran too long and was stopped (infinite loop or deadlock?).');
      else if (sig && wantStatus === 0) notes.push(`The program crashed (${sig}).`);
      else if (!statusOk) notes.push(`Exit status was ${r.exitCode}, expected ${wantStatus}.`);
      if (parseRunner(spec.runner).type === 'valgrind' && r.exitCode === 99) notes.push('valgrind found a memory error or leak (see stderr).');
      if (ch.check && !checkOk) notes.push('The output files did not pass the exercise\'s check' + (r.checkOut ? `: ${r.checkOut.slice(0, 300)}` : '.'));
      const pass = !r.timedOut && so.ok && fc.every((f) => f.ok) && statusOk && checkOk;
      out.push({
        name: c.name, args: c.args, stdin: c.stdin, pass, expected: so.expected, got: normOut(r.stdout), note: notes.join(' '),
        stderr: r.stderr, exitCode: r.exitCode, timedOut: r.timedOut, files: fc,
      });
    }
    const passed = out.filter((x) => x.pass).length;
    return { ok: passed === out.length && out.length > 0, total: out.length, passed, cases: out, violations: [], compile: { ok: true, stderr: comp.stderr } };
  });
}

/** "Try it": compile + run once, shaped like runner.js's runC() so the client's result renderer can be reused */
async function runCProgOnce(data) {
  return withBuildDir(async (dir) => {
    const rn = parseRunner(data.runner);
    const sanitize = data.sanitize !== false && rn.type === 'native' && String(data.sanitize) !== 'false';
    const comp = await compileProgram(dir, data.code, { flags: data.flags, runner: data.runner, sanitize });
    const used = sanitize && !comp.degraded;      // false when AddressSanitizer cannot run on this machine
    if (!comp.ok) return { compile: { ok: false, stderr: comp.stderr, ms: comp.ms }, run: null, sanitized: used, kind: 'c-prog' };
    const r = await runProgram(dir, data.runner, { args: data.args, stdin: data.stdin, fixture: data.fixture, timeoutMs: Math.min(Number(data.timeoutMs) || 8000, 20000), sanitized: used });
    return {
      compile: { ok: true, stderr: comp.stderr, ms: comp.ms },
      run: { exitCode: r.exitCode, signal: r.signal, stdout: r.stdout, stderr: r.stderr, timedOut: r.timedOut, truncated: r.truncated, ms: r.ms },
      sanitized: used, kind: 'c-prog',
    };
  });
}

module.exports = { asanWorks, gradeCProg, runCProgOnce, compileProgram, runProgram, withBuildDir, cleanFlags, parseRunner, checkSource, PROG };
