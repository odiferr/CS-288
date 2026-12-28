'use strict';
// Compile-and-run engine. Used by server.js and tools/verify.js.
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

const CC = process.env.CC || 'gcc';
const MAX_OUT = 96 * 1024;
const BASE_FLAGS = ['-std=gnu11', '-O0', '-g', '-Wall', '-Wextra', '-Wno-unused-parameter', '-fno-omit-frame-pointer'];
const SAN_FLAGS = ['-fsanitize=address,undefined', '-fno-sanitize-recover=undefined'];

function exec(cmd, args, { cwd, input = '', timeoutMs = 5000, env = process.env } = {}) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    let stdout = '', stderr = '', truncated = false, timedOut = false, done = false;
    let child;
    try {
      child = spawn(cmd, args, { cwd, env, detached: true, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (e) {
      return resolve({ code: -1, signal: null, stdout, stderr, spawnError: e.message, ms: 0 });
    }
    const killGroup = () => {
      try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* gone */ } }
    };
    const timer = setTimeout(() => { timedOut = true; killGroup(); }, timeoutMs);
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (s) => {
      if (stdout.length < MAX_OUT) stdout += s; else { truncated = true; }
      if (stdout.length > MAX_OUT * 4) killGroup();
    });
    child.stderr.on('data', (s) => {
      if (stderr.length < MAX_OUT) stderr += s; else { truncated = true; }
    });
    const finish = (r) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      killGroup(); // reap any forked stragglers
      resolve({ ...r, stdout, stderr, truncated, timedOut, ms: Date.now() - t0 });
    };
    child.on('error', (e) => finish({ code: -1, signal: null, spawnError: e.message }));
    child.on('close', (code, signal) => finish({ code, signal }));
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

let sanPromise = null;
function sanitizersAvailable() {
  if (!sanPromise) {
    sanPromise = (async () => {
      const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'cquest-san-'));
      try {
        await fs.writeFile(path.join(dir, 't.c'), 'int main(void){return 0;}\n');
        const c = await exec(CC, [...SAN_FLAGS, 't.c', '-o', 't'], { cwd: dir, timeoutMs: 20000 });
        if (c.code !== 0) return false;
        const r = await exec('./t', [], { cwd: dir, timeoutMs: 5000 });
        return r.code === 0;
      } catch { return false; } finally { fs.rm(dir, { recursive: true, force: true }).catch(() => {}); }
    })();
  }
  return sanPromise;
}

async function compilerVersion() {
  const r = await exec(CC, ['--version'], { timeoutMs: 5000 });
  return (r.stdout.split('\n')[0] || '').trim() || null;
}

// simple concurrency gate so a runaway page can't fork-bomb the machine
let active = 0;
const waiting = [];
async function gate() {
  if (active >= 4) await new Promise((r) => waiting.push(r));
  active++;
}
function release() { active--; const n = waiting.shift(); if (n) n(); }

async function runC({ code, stdin = '', sanitize = true, leaks = true, timeoutMs = 5000 }) {
  timeoutMs = Math.min(Math.max(Number(timeoutMs) || 5000, 500), 20000);
  await gate();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'cquest-'));
  const clean = (s) => s.split(dir + '/').join('').split(dir).join('.');
  try {
    await fs.writeFile(path.join(dir, 'main.c'), String(code));
    const useSan = !!sanitize && (await sanitizersAvailable());
    const flags = [...BASE_FLAGS, ...(useSan ? SAN_FLAGS : [])];
    const c = await exec(CC, [...flags, 'main.c', '-o', 'main', '-lm'], { cwd: dir, timeoutMs: 20000 });
    const compile = { ok: c.code === 0, stderr: clean(c.stderr + (c.spawnError ? '\n' + c.spawnError : '')), ms: c.ms };
    if (!compile.ok) return { compile, run: null, sanitized: useSan };

    const env = {
      PATH: process.env.PATH,
      LANG: 'C.UTF-8',
      ASAN_OPTIONS: `detect_leaks=${leaks ? 1 : 0}:detect_stack_use_after_return=1:color=never:print_legend=0:hard_rss_limit_mb=1024:allocator_may_return_null=1`,
      UBSAN_OPTIONS: 'print_stacktrace=1:color=never',
    };
    const limit = useSan ? '' : 'ulimit -v 2000000;';
    const r = await exec('/bin/sh', ['-c', `ulimit -f 4096; ${limit} exec ./main`], { cwd: dir, input: String(stdin), timeoutMs, env });
    return {
      compile,
      run: {
        exitCode: r.code,
        signal: r.signal,
        stdout: clean(r.stdout),
        stderr: clean(r.stderr),
        timedOut: r.timedOut,
        truncated: r.truncated,
        ms: r.ms,
      },
      sanitized: useSan,
    };
  } finally {
    release();
    fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

module.exports = { runC, sanitizersAvailable, compilerVersion, gate, release, exec };
