'use strict';
// node tools/verify.js [filter]
// Compiles and runs every reference solution through the exact pipeline the website uses, and checks that
// (a) the solution passes all tests, (b) the starter code compiles but does NOT pass everything.
const { runC } = require('../lib/runner');
const { gradeExercise } = require('../lib/grader');
const { runInSandbox, capabilities } = require('../lib/sandbox');
const { scriptArgv, parseKV } = require('../lib/grader');
const { loadContent } = require('../lib/content');

const C = { g: '\x1b[32m', r: '\x1b[31m', y: '\x1b[33m', d: '\x1b[2m', x: '\x1b[0m' };
const filter = process.argv[2];

(async () => {
  const { composeTests, parseTestOutput, normalizeIO } = await import('../public/js/compose.js');
  const content = loadContent();
  const items = [
    ...content.lessons.flatMap((l) => l.challenges.map((c, i) => ({ id: l.id + (i ? '#' + (i + 1) : ''), kind: 'lesson', ch: c }))),
    ...content.problems.map((p) => ({ id: p.id, kind: 'problem', ch: p.challenge })),
  ].filter((i) => !filter || (filter === 'problems' ? i.kind === 'problem' : filter === 'lessons' ? i.kind === 'lesson' : i.id.includes(filter)));

  let bad = 0;
  const SERVER_KINDS = new Set(['shell', 'bash', 'c-prog']);
  const NOCODE_KINDS = new Set(['gdb', 'short', 'trace', 'order']);   // no starter/solution code: checked by verifyNoCode()
  const { checkPart, exerciseParts, checkAnswer } = await import('../public/js/answers.js');
  const { runCProgOnce, compileProgram, withBuildDir } = require('../lib/cprog');
  const { runGdb } = require('../lib/gdb');

  /** gdb / short / trace / order: structure, and (where possible) the real program output */
  const verifyNoCode = async (item) => {
    const ch = item.ch, notes = [];
    const parts = exerciseParts(ch);
    for (const p of parts) {
      if (ch.kind !== 'order' && !(p.answers && p.answers.length) && p.expected == null && !p.rubric) notes.push('a part has no answer to check');
      for (const a of p.answers || []) {
        if (a.type === 'regex') { try { new RegExp(String(a.value).replace(/^\/(.*)\/[gimsuy]*$/s, '$1')); } catch { notes.push(`bad regex: ${a.value}`); } }
        if (a.type === 'number' && !Number.isFinite(a.value)) notes.push(`bad number answer: ${a.value}`);
      }
    }
    if (ch.kind === 'order') {
      const v = (ch.spec && ch.spec.verify) || '';
      const src = ch.lines.join('\n') + '\n';
      if (v === 'c') { const c = await withBuildDir((d) => compileProgram(d, src, { flags: ch.spec.flags })); if (!c.ok) notes.push('ordered lines do not compile: ' + c.stderr.split('\n')[0]); }
      else if (v === 'bash') { const r = await runInSandbox({ argv: ['bash', '-n', '/home/student/s.sh'], home: { 's.sh': src } }); if (r.exitCode !== 0) notes.push('ordered lines are not valid bash: ' + r.stderr.split('\n')[0]); }
      if (new Set(ch.lines).size !== ch.lines.length && v === '') notes.push('note: duplicate lines are interchangeable in the check');
    }
    if (ch.kind === 'trace') {
      const sp = ch.spec || {}, lang = (sp.lang || 'c').toLowerCase();
      let r;
      if (lang === 'c') r = await runCProgOnce({ code: ch.code, stdin: (sp.stdin || '').replace(/\\n/g, '\n'), sanitize: false, timeoutMs: 8000, runner: sp.runner, flags: sp.flags, args: sp.args ? sp.args.split(/\s+/) : [], fixture: sp.fixture });
      else {
        const sb = await runInSandbox({ argv: lang === 'shell' ? ['bash', '-c', ch.code] : scriptArgv((sp.args || '').split(/\s+/).filter(Boolean)), home: lang === 'bash' ? { 'solution.sh': ch.code } : {}, fixture: sp.fixture, mockSite: sp.net === 'mock', stdin: (sp.stdin || '').replace(/\\n/g, '\n'), timeoutMs: 8000 });
        r = { compile: { ok: true, stderr: '' }, run: { stdout: sb.stdout, timedOut: sb.timedOut } };
      }
      if (!r.compile.ok) notes.push('trace code does not compile: ' + r.compile.stderr.split('\n')[0]);
      else if (r.run.timedOut) notes.push('trace code timed out');
      else if (!parts.every((p) => checkPart(p, r.run.stdout))) notes.push(`real output ${JSON.stringify(r.run.stdout)} does not satisfy the expected answer`);
    }
    if (ch.kind === 'gdb') {
      const r = await runGdb({ code: ch.program, commands: 'info line main', flags: ch.spec && ch.spec.flags, timeoutMs: 15000 });
      if (!r.compile.ok) notes.push('gdb program does not compile: ' + r.compile.stderr.split('\n')[0]);
      else if (/No symbol|not defined/.test(r.run.stdout)) notes.push('gdb cannot find main in the program');
      // optional but recommended: `verify-gdb: break f; run; bt; up; info locals` runs the commands a solver would use and
      // requires every answer to appear in the real transcript (as a whole line or a token such as 0x78, 12 or main)
      const vg = ch.spec && ch.spec['verify-gdb'];
      if (vg && r.compile.ok) {
        const t = await runGdb({ code: ch.program, commands: vg.split(/\s*;\s*/).join('\n'), flags: ch.spec.flags, timeoutMs: 15000 });
        const text = t.run.stdout;
        const cands = [...text.split('\n'), ...text.split(/[\s=(),:]+/)].filter(Boolean);
        for (const [i, p] of parts.entries()) if (!cands.some((c) => checkPart(p, c))) notes.push(`question ${i + 1}: no line or token of the real gdb transcript satisfies the answer`);
      } else if (!vg) notes.push('note: no "verify-gdb:" in @@ spec, so the answers were not checked against real gdb output');
    }
    return { ok: !notes.some((n) => !n.startsWith('note:')), detail: notes.map((n) => '   ! ' + n).join('\n'), parts: parts.length };
  };
  const run = async (item, code, label) => {
    const ch = item.ch;
    if (SERVER_KINDS.has(ch.kind)) {
      const g = await gradeExercise(ch, code);
      const compiled = !(g.compile && !g.compile.ok);
      return { ok: g.ok, compiled, warnings: g.compile ? (g.compile.stderr.match(/warning:/g) || []).length : 0, total: g.total, passed: g.passed,
        detail: [...(compiled ? [] : [g.compile.stderr.split('\n').slice(0, 10).join('\n')]), ...(g.violations || []).map((v) => '   ! ' + v), ...(g.cases || []).filter((c) => !c.pass).map((c) => `   x ${c.name}: expected ${JSON.stringify(c.expected)} got ${JSON.stringify(c.got)} ${c.note || ''} ${c.stderr ? c.stderr.slice(0, 150) : ''}`)].join('\n') };
    }
    if (ch.kind === 'tests') {
      const src = composeTests(ch, code, content.prelude);
      const r = await runC({ code: src, sanitize: true, leaks: false, timeoutMs: 20000 });
      if (!r.compile.ok) return { ok: false, compiled: false, detail: r.compile.stderr.split('\n').slice(0, 12).join('\n'), warnings: 0 };
      const warnings = (r.compile.stderr.match(/warning:/g) || []).length;
      const out = parseTestOutput(r.run.stdout);
      const fails = out.tests.filter((t) => !t.pass);
      const ok = !!out.summary && out.summary.passed === out.summary.total && out.summary.total > 0;
      return { ok, compiled: true, warnings, total: out.summary ? out.summary.total : 0, passed: out.summary ? out.summary.passed : 0,
        detail: fails.map((t) => `   x ${t.name}: ${t.msg}`).join('\n') + (r.run.stderr ? '\n' + r.run.stderr.split('\n').slice(0, 14).join('\n') : '') };
    }
    // io
    const r0 = await runC({ code, stdin: '', sanitize: true, leaks: true, timeoutMs: 8000 });
    if (!r0.compile.ok) return { ok: false, compiled: false, detail: r0.compile.stderr.split('\n').slice(0, 12).join('\n'), warnings: 0 };
    const warnings = (r0.compile.stderr.match(/warning:/g) || []).length;
    let passed = 0; let detail = '';
    for (const [i, c] of ch.cases.entries()) {
      const r = await runC({ code, stdin: c.stdin, sanitize: true, leaks: true, timeoutMs: 8000 });
      const got = normalizeIO(r.run.stdout), exp = normalizeIO(c.stdout);
      if (got === exp && r.run.exitCode === 0) passed++;
      else detail += `   x case ${i + 1}: expected ${JSON.stringify(exp)} got ${JSON.stringify(got)} ${r.run.stderr.slice(0, 200)}\n`;
    }
    return { ok: passed === ch.cases.length, compiled: true, warnings, total: ch.cases.length, passed, detail };
  };

  for (const item of items) {
    if (NOCODE_KINDS.has(item.ch.kind)) {
      const v = await verifyNoCode(item);
      console.log(`${v.ok ? C.g + 'PASS' : C.r + 'FAIL'}${C.x} ${item.kind.padEnd(7)} ${item.id.padEnd(40)} ${C.d}${item.ch.kind}: ${v.parts} answer part(s) checked${C.x}`);
      if (v.detail) console.log(v.detail);
      if (!v.ok) bad++;
      continue;
    }
    const sol = await run(item, item.ch.solution, 'solution');
    const st = await run(item, item.ch.starter, 'starter');
    const solOk = sol.ok;
    const starterOk = st.compiled && !st.ok; // must compile, must not already pass
    const flag = solOk && starterOk ? C.g + 'PASS' : C.r + 'FAIL';
    console.log(`${flag}${C.x} ${item.kind.padEnd(7)} ${item.id.padEnd(40)} ${C.d}solution ${sol.passed ?? '-'}/${sol.total ?? '-'}  starter ${st.compiled ? (st.ok ? C.y + 'ALREADY PASSES' + C.d : 'compiles, fails') : C.r + 'DOES NOT COMPILE' + C.d}${sol.warnings ? C.y + '  ' + sol.warnings + ' warning(s)' + C.d : ''}${C.x}`);
    if (!solOk) { bad++; console.log(C.r + '   solution problem:' + C.x + '\n' + sol.detail); }
    else if (!starterOk) { bad++; if (!st.compiled) console.log(st.detail); }
  }
  console.log(`\n${items.length - bad}/${items.length} items verified`);

  // every runnable snippet in lesson text must compile (runtime crashes are fine: many are deliberate)
  let snippets = 0, snipBad = 0;
  for (const l of content.lessons.filter((x) => filter !== 'problems' && (!filter || filter === 'lessons' || x.id.includes(filter)))) {
    const re = /~~~c run([^\n]*)\n([\s\S]*?)\n~~~/g;
    let m;
    while ((m = re.exec(l.body))) {
      if (/\bbroken\b/.test(m[1])) continue;   // deliberately failing demo
      snippets++;
      const stdin = ((m[1].match(/stdin="([^"]*)"/) || [])[1] || '').replace(/\\n/g, '\n') + '\n';
      const fl = Object.fromEntries([...m[1].matchAll(/(\w+)=("[^"]*"|\S+)/g)].map((x) => [x[1], x[2].replace(/^"|"$/g, '')]));
      // blocks that ask for args / flags / a fixture / a runner execute in the sandbox exactly like the website does
      const sandboxed = fl.args != null || fl.flags || fl.fixture || fl.runner;
      const r = sandboxed
        ? await runCProgOnce({ code: m[2], stdin, args: (fl.args || '').split(/\s+/).filter(Boolean), flags: fl.flags, fixture: fl.fixture, runner: fl.runner, sanitize: !fl.runner, timeoutMs: 15000 })
        : await runC({ code: m[2], stdin, sanitize: true, leaks: true, timeoutMs: 8000 });
      if (!r.compile.ok) { snipBad++; console.log(`${C.r}SNIPPET FAIL${C.x} ${l.id} #${snippets}\n${r.compile.stderr.split('\n').slice(0, 8).join('\n')}`); }
      else if (r.run.timedOut) { snipBad++; console.log(`${C.r}SNIPPET TIMEOUT${C.x} ${l.id}: ${m[2].split('\n')[0]}`); }
    }
  }
  const caps = await capabilities();
  if (caps.sandbox && caps.gdb) {
    for (const l of content.lessons.filter((x) => filter !== 'problems' && (!filter || filter === 'lessons' || x.id.includes(filter)))) {
      const reG = /~~~gdb run([^\n]*)\n([\s\S]*?)\n~~~/g;
      let mg;
      while ((mg = reG.exec(l.body))) {
        if (/\bbroken\b/.test(mg[1])) continue;
        snippets++;
        const sp = mg[2].match(/^([\s\S]*?)\n--- gdb[ \t]*\n([\s\S]*)$/);
        const fl = Object.fromEntries([...mg[1].matchAll(/(\w+)=("[^"]*"|\S+)/g)].map((x) => [x[1], x[2].replace(/^"|"$/g, '')]));
        const r = await runGdb({ code: sp ? sp[1] : mg[2], commands: sp ? sp[2] : 'break main\nrun\nnext\ninfo locals', flags: fl.flags, timeoutMs: 15000 });
        if (!r.compile.ok) { snipBad++; console.log(`${C.r}GDB SNIPPET FAIL${C.x} ${l.id}\n${r.compile.stderr.split('\n').slice(0, 6).join('\n')}`); }
        else if (r.run.timedOut) { snipBad++; console.log(`${C.r}GDB SNIPPET TIMEOUT${C.x} ${l.id}`); }
        else if (/Undefined command|No symbol "|No frame selected|The program is not being run/.test(r.run.stdout)) { snipBad++; console.log(`${C.r}GDB SNIPPET ERROR${C.x} ${l.id}: ${(r.run.stdout.match(/(Undefined command|No symbol "[^"]*"|No frame selected|The program is not being run)[^\n]*/) || [''])[0]}`); }
      }
    }
  }
  if (caps.sandbox) {
    for (const l of content.lessons.filter((x) => filter !== 'problems' && (!filter || filter === 'lessons' || x.id.includes(filter)))) {
      const re2 = /~~~(bash|shell) run([^\n]*)\n([\s\S]*?)\n~~~/g;
      let m2;
      while ((m2 = re2.exec(l.body))) {
        if (/\bbroken\b/.test(m2[2].replace(/"[^"]*"/g, ''))) continue;
        snippets++;
        const flags = Object.fromEntries([...m2[2].matchAll(/(\w+)=("[^"]*"|\S+)/g)].map((x) => [x[1], x[2].replace(/^"|"$/g, '')]));
        const argv = m2[1] === 'bash' ? scriptArgv((flags.args || '').split(/\s+/).filter(Boolean)) : ['bash', '-c', m2[3]];
        const syntax = await runInSandbox({ argv: ['bash', '-n', m2[1] === 'bash' ? '/home/student/solution.sh' : '/home/student/cmd.sh'], home: { 'solution.sh': m2[3], 'cmd.sh': m2[3] } });
        const r = await runInSandbox({ argv, home: { 'solution.sh': m2[3] }, fixture: flags.fixture, mockSite: flags.net === 'mock', stdin: (flags.stdin || '').replace(/\\n/g, '\n'), timeoutMs: 10000 });
        if (syntax.exitCode !== 0) { snipBad++; console.log(`${C.r}SNIPPET SYNTAX${C.x} ${l.id}: ${syntax.stderr.split('\n')[0]}`); }
        else if (r.timedOut) { snipBad++; console.log(`${C.r}SNIPPET TIMEOUT${C.x} ${l.id}: ${m2[3].split('\n')[0]}`); }
      }
    }
  }
  console.log(`${snippets - snipBad}/${snippets} lesson snippets compile (C) / parse (bash) and finish`);
  process.exit(bad || snipBad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
