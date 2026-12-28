'use strict';
// node tools/verify-bank.js [filter]
// Checks the ANSWER KEYS of the question bank and the exams against reality:
//   * "what is printed" questions with exactly one ~~~bash / ~~~c fence are run in the same sandbox the website uses,
//     and the real stdout must equal the keyed answer (= exact: ..., or the * option of a multiple-choice question);
//     no wrong option may also equal the real stdout (that would make the key ambiguous);
//   * oneliner questions: the `@@ solution` line must satisfy the question's own `= regex:` key;
//   * structure: every multiple-choice question has exactly one * option, every typed one has an answer or rubric.
// Anything it cannot decide mechanically is counted as "skipped", never guessed.
const { runInSandbox } = require('../lib/sandbox');
const { runCProgOnce } = require('../lib/cprog');
const { runGdb } = require('../lib/gdb');
const { loadContent } = require('../lib/content');

const C = { g: '\x1b[32m', r: '\x1b[31m', y: '\x1b[33m', d: '\x1b[2m', x: '\x1b[0m' };
const filter = process.argv[2];
const HEADERS = ['stdio.h', 'stdlib.h', 'string.h', 'ctype.h', 'stdint.h', 'stddef.h', 'stdbool.h', 'limits.h', 'math.h', 'inttypes.h', 'unistd.h', 'fcntl.h', 'errno.h', 'sys/types.h', 'sys/stat.h']
  .map((h) => `#include <${h}>`).join('\n');

const cache = new Map();
const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };

function fences(q) {
  const out = []; const re = /^~~~(\w+)[^\n]*\n([\s\S]*?)^~~~\s*$/gm; let m;
  while ((m = re.exec(q))) out.push({ lang: m[1].toLowerCase(), code: m[2].replace(/\n$/, '') });
  return out;
}
const stemText = (q) => q.replace(/^~~~[\s\S]*?^~~~\s*$/gm, '').trim();

async function runBash(code, cLocale) {
  const pre = cLocale ? 'export LC_ALL=C; ' : '';
  const r = await runInSandbox({ argv: ['bash', '-c', pre + code], locale: cLocale ? 'C' : undefined, timeoutMs: 8000 });
  return { out: r.stdout, err: r.stderr, status: r.exitCode, timedOut: r.timedOut };
}
/** the stems state their own execution context in prose; honour the three that matter */
function contextOf(stem) {
  const ctx = { mpi: /\bMPI ranks?\b/i.test(stem), argv: /standard main parameters/i.test(stem), env: {}, args: [] };
  const m = stem.match(/Run with ((?:\w+=\S+\s+)*)\.\/(\w+)((?:\s+(?:"[^"]*"|\S+))*?)\s+using standard main parameters/i);
  if (m) {
    for (const kv of m[1].trim().split(/\s+/).filter(Boolean)) { const i = kv.indexOf('='); ctx.env[kv.slice(0, i)] = kv.slice(i + 1); }
    ctx.args = [...m[3].matchAll(/"([^"]*)"|(\S+)/g)].map((x) => (x[1] !== undefined ? x[1] : x[2]));
  }
  return ctx;
}
async function runC(code, ctx) {
  const hdr = HEADERS + '\n#include <pthread.h>\n#include <semaphore.h>' + (ctx.mpi ? '\n#include <mpi.h>' : '');
  const setenvs = Object.entries(ctx.env).map(([k, v]) => `setenv(${JSON.stringify(k)},${JSON.stringify(v)},1);`).join(' ');
  let prog;
  if (/\bmain\s*\(/.test(code)) prog = `${hdr}\n${code}\n`;
  else if (ctx.mpi) prog = `${hdr}\nint main(int argc,char**argv){ MPI_Init(&argc,&argv);\n${code}\nMPI_Finalize(); return 0;}\n`;
  else prog = `${hdr}\nint main(int argc,char**argv){ (void)argc;(void)argv; ${setenvs}\n${code}\nreturn 0;\n}\n`;
  const r = await runCProgOnce({ code: prog, sanitize: false, timeoutMs: 12000, runner: ctx.mpi ? 'mpi:4' : undefined, flags: '-pthread', args: ctx.args });
  if (!r.compile.ok) return { compileError: r.compile.stderr.split('\n').find((l) => /error/.test(l)) || r.compile.stderr.split('\n')[0] };
  return { out: r.run.stdout, err: r.run.stderr, status: r.run.exitCode, timedOut: r.run.timedOut };
}


const PY_RUNNER = `
import sys, ast
from bs4 import BeautifulSoup
from urllib.parse import *
from html import unescape
import html, re
src = sys.stdin.read()
tree = ast.parse(src)
ns = {k: v for k, v in globals().items()}
last = tree.body[-1]
head = ast.Module(tree.body[:-1] if isinstance(last, ast.Expr) else tree.body, [])
exec(compile(head, 'q', 'exec'), ns)
if isinstance(last, ast.Expr):
    v = eval(compile(ast.Expression(last.value), 'q', 'eval'), ns)
    print(v if isinstance(v, str) else repr(v))
`;
async function runPython(code) {
  const r = await runInSandbox({ argv: ['python3', '-I', '-c', PY_RUNNER], stdin: code + '\n', timeoutMs: 10000 });
  return { out: r.stdout, err: r.stderr, status: r.exitCode, timedOut: r.timedOut, pyError: r.exitCode !== 0 ? r.stderr.trim().split('\n').pop() : null };
}
/** "GDB stopped after initialization": a C declaration block + one or more gdb commands in a ~~~text fence */
async function runGdbQ(decls, cmds) {
  const pre = `${HEADERS}\nint main(void){\n`;
  const line = pre.split('\n').length + decls.split('\n').length + 1;     // the `return` line, after all declarations
  const code = `${pre}${decls}\nint dbg_stop_=0;\nreturn dbg_stop_;\n}\n`;
  const r = await runGdb({ code, commands: `break ${line}\nrun\n${cmds}`, timeoutMs: 15000 });
  if (!r.compile.ok) return { compileError: r.compile.stderr.split('\n').find((l) => /error/.test(l)) || 'compile failed' };
  const lines = r.run.stdout.split('\n');
  const at = lines.findIndex((l) => l.startsWith(line + '\t'));
  const after = (at >= 0 ? lines.slice(at + 1) : lines).map((l) => l.replace(/^\$\d+ = /, ''));
  return { out: after.join('\n'), err: r.run.stderr, timedOut: r.run.timedOut };
}

(async () => {
  const { norm, checkAnswer } = await import('../public/js/answers.js');
  const content = loadContent();
  const items = [];
  for (const b of content.bank) b.questions.forEach((q, i) => items.push({ where: `quizbank/${b.id}#${i + 1}`, q }));
  for (const e of content.exams) {
    let n = 0;
    for (const s of e.sections) for (const q of s.questions) items.push({ where: `exams/${e.id}#${++n}`, q });
  }
  const todo = items.filter((i) => !filter || i.where.includes(filter));

  const skipWhy = {};
  const skip = (it, why) => { stat.skipped++; skipWhy[why] = (skipWhy[why] || 0) + 1; if (process.env.SKIPS) console.log(`skip[${why}] ${it.where}`); };
  const stat = { ran: 0, ok: 0, skipped: 0, bad: 0, oneliner: 0, structure: 0 };
  const failures = [];
  const fail = (it, why, extra) => { stat.bad++; failures.push({ it, why, extra }); };

  /** compare the real output with the keyed answer (typed key or starred option) */
  function compareReal(it, res) {
    const q = it.q;
    if (res.timedOut) return fail(it, 'snippet timed out');
    const got = norm(res.out);
    if (q.options.length) {
      const opts = q.options.map((o) => norm(o.replace(/^`+|`+$/g, '').replace(/\\n/g, '\n')));
      const hits = opts.map((o, i) => (o === got ? i : -1)).filter((i) => i >= 0);
      if (!hits.length && opts.every((o) => o.split(/\s+/).length > 3)) { stat.ran--; skip(it, 'prose options'); return; }
      if (!hits.length) return fail(it, 'no option equals the real output', `real: ${JSON.stringify(got)}  | keyed: ${JSON.stringify(opts[q.correct])}`);
      if (hits.length > 1) return fail(it, 'two options equal the real output', JSON.stringify(got));
      if (hits[0] !== q.correct) return fail(it, 'the keyed option is wrong', `real: ${JSON.stringify(got)}  | keyed: ${JSON.stringify(opts[q.correct])}`);
    } else if (q.answers.length) {
      if (!checkAnswer(q.answers, res.out).ok) return fail(it, 'the answer key does not match the real output', `real: ${JSON.stringify(got)}  | key: ${q.answers.map((a) => a.type + ':' + a.value).join(' / ')}`);
    } else { stat.ran--; skip(it, 'no keyed answer'); return; }
    stat.ok++;
  }

  async function check(it) {
    const q = it.q, tags = q.tags || {};
    // ---- structure ----
    if (q.options.length) {
      const stars = q.options.filter((_, i) => i === q.correct).length;
      if (q.correct < 0 || stars !== 1) return fail(it, 'multiple choice without exactly one * option');
      if (new Set(q.options.map((o) => norm(o.replace(/`/g, '')))).size !== q.options.length) return fail(it, 'duplicate options');
    } else if (!q.answers.length && !q.rubric) return fail(it, 'typed question with neither answer nor rubric');
    if (!q.why) return fail(it, 'no explanation (! line)');

    // ---- oneliner: solution must satisfy its own key ----
    if (tags.type === 'oneliner' && q.answers.length) {
      stat.oneliner++;
      const sol = (q.solution || '').trim();
      if (!sol) return fail(it, 'oneliner has no @@ solution');
      if (!checkAnswer(q.answers, sol).ok) return fail(it, 'the @@ solution does not satisfy its own answer pattern', sol);
      return;
    }

    // ---- "what is printed" with one runnable fence ----
    const fs = fences(q.q), stem = stemText(q.q);
    // ---- GDB: declaration block + command(s) ----
    if (fs.length === 2 && fs[0].lang === 'c' && fs[1].lang === 'text' && /\bGDB\b/.test(stem + q.q) && !/\bwhy\b|\bwrong\b|which (line|command)/i.test(q.q)) {
      const res = await memo('gdb\0' + fs[0].code + '\0' + fs[1].code, () => runGdbQ(fs[0].code, fs[1].code));
      stat.ran++;
      if (res.compileError) return fail(it, 'GDB question: declarations do not compile in main()', res.compileError);
      return compareReal(it, res);
    }
    // ---- Python (BeautifulSoup / urllib) expression value ----
    if (fs.length === 1 && fs[0].lang === 'python' && /expression value|printed|output/i.test(stem) && !/\bwhy\b/i.test(stem)) {
      const res = await memo('py\0' + fs[0].code, () => runPython(fs[0].code));
      stat.ran++;
      if (res.pyError) return fail(it, 'Python snippet raised: ' + res.pyError);
      return compareReal(it, res);
    }
    if (!fs.length) { skip(it, 'no code fence (recall / short answer)'); return; }
    if (fs.length !== 1) { skip(it, 'several fences'); return; }
    if (!/\b(printed|prints?|output|writes? to stdout|stdout)\b/i.test(stem) || /\bwhy\b|which (line|statement)|what (is|are) wrong/i.test(stem)) { skip(it, 'not an output question (bug / why / write-it)'); return; }
    const f = fs[0];
    if (f.lang !== 'bash' && f.lang !== 'c' && f.lang !== 'sh') { skip(it, 'fence language ' + f.lang); return; }
    const cLocale = /LC_ALL=C/.test(stem);
    const ctx = contextOf(stem);
    const key = f.lang + '\0' + cLocale + '\0' + JSON.stringify(ctx) + '\0' + f.code;
    const res = await memo(key, () => (f.lang === 'c' ? runC(f.code, ctx) : runBash(f.code, cLocale)));
    stat.ran++;
    if (res.compileError) return fail(it, 'C snippet does not compile when wrapped in main()', res.compileError);
    if (res.timedOut) return fail(it, 'snippet timed out');
    const got = norm(res.out);

    if (q.options.length) {
      const opts = q.options.map((o) => norm(o.replace(/^`+|`+$/g, '').replace(/\\n/g, '\n')));
      const hits = opts.map((o, i) => (o === got ? i : -1)).filter((i) => i >= 0);
      const prose = opts.every((o) => o.split(/\s+/).length > 3) && !hits.length;     // "It prints nothing"-style options cannot be compared literally
      if (prose) { stat.ran--; skip(it, 'prose options'); return; }
      if (!hits.length) return fail(it, `no option equals the real output`, `real: ${JSON.stringify(got)}  | keyed: ${JSON.stringify(opts[q.correct])}`);
      if (hits.length > 1) return fail(it, 'two options equal the real output', JSON.stringify(got));
      if (hits[0] !== q.correct) return fail(it, 'the keyed option is wrong', `real: ${JSON.stringify(got)}  | keyed: ${JSON.stringify(opts[q.correct])}`);
    } else if (q.answers.length) {
      if (!checkAnswer(q.answers, res.out).ok) return fail(it, 'the answer key does not match the real output', `real: ${JSON.stringify(got)}  | key: ${q.answers.map((a) => a.type + ':' + a.value).join(' / ')}`);
    } else { stat.ran--; skip(it, 'no keyed answer'); return; }
    stat.ok++;
  }

  // small worker pool (the sandbox gate also limits concurrency)
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < todo.length) { const it = todo[next++]; try { await check(it); } catch (e) { fail(it, 'verifier error: ' + e.message); } }
  }));

  failures.sort((a, b) => a.it.where.localeCompare(b.it.where, undefined, { numeric: true }));
  for (const { it, why, extra } of failures) {
    console.log(`${C.r}FAIL${C.x} ${it.where}  ${why}`);
    console.log(`     ${C.d}${stemText(it.q.q).split('\n')[0].slice(0, 90)}${C.x}`);
    const f = fences(it.q.q)[0];
    if (f) console.log(`     ${C.d}${f.code.split('\n').slice(-3).join(' ⏎ ').slice(0, 160)}${C.x}`);
    if (extra) console.log(`     ${C.y}${extra}${C.x}`);
  }
  for (const [k, v] of Object.entries(skipWhy).sort((a, b) => b[1] - a[1])) console.log(`${C.d}skipped ${String(v).padStart(3)}  ${k}${C.x}`);
  console.log(`\n${todo.length} questions: ${C.g}${stat.ok} run-and-matched${C.x}, ${stat.oneliner} oneliner keys checked, ${stat.skipped} not mechanically checkable, ${stat.bad ? C.r : C.g}${stat.bad} failing${C.x}`);
  process.exit(stat.bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
