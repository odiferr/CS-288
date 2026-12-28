'use strict';
// node tools/selftest.js : proves the sandbox and the shell/bash graders behave (isolation, determinism, grading rules).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { runInSandbox, capabilities } = require('../lib/sandbox');
const { gradeShell, gradeBash, parseCases, parseKV, seededCommand, scriptArgv } = require('../lib/grader');

let pass = 0, fail = 0;
const t = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? '\x1b[32mPASS' : '\x1b[31mFAIL'}\x1b[0m ${name}${ok ? '' : '  ' + extra}`); };
const sh = (cmd, o = {}) => runInSandbox({ argv: ['bash', '-c', cmd], ...o });

(async () => {
  const caps = await capabilities();
  if (!caps.sandbox) { console.log('sandbox unavailable, nothing to test'); process.exit(1); }

  // ---- isolation and determinism
  let r = await sh('pwd; whoami; ls -l a.txt', { fixture: '_selftest' });
  t('runs as student in /home/student/work', /^\/home\/student\/work\nstudent\n-rw-r--r-- 1 student student +11 Jan 15 +2026 a\.txt$/.test(r.stdout.trim()), r.stdout);
  r = await sh('echo x > /etc/pwned 2>&1; echo status=$?; ls /home; ls /root 2>&1 | head -1');
  t('root filesystem is read-only, host home hidden', /Read-only/.test(r.stdout + r.stderr) && /^student$/m.test(r.stdout) && !/oliver/.test(r.stdout), r.stdout + r.stderr);
  r = await sh('(echo > /dev/tcp/127.0.0.1/80) 2>&1; echo status=$?');
  t('no network (connect fails)', /status=1/.test(r.stdout), r.stdout);

  // a harmless canary on a host path: deleting or overwriting it from inside the sandbox must fail
  const canary = path.join('/var/tmp', `cs288-canary-${process.pid}`);
  fs.writeFileSync(canary, 'precious');
  r = await sh(`rm -f ${canary}; echo "data" > ${canary}; echo rm-status=$?`);
  const intact = fs.existsSync(canary) && fs.readFileSync(canary, 'utf8') === 'precious';
  fs.rmSync(canary, { force: true });
  t('host files cannot be deleted or modified from inside', intact, r.stdout + r.stderr);

  r = await sh('while true; do :; done', { timeoutMs: 500 });
  t('infinite loop is killed by the timeout', r.timedOut && r.ms < 3000, JSON.stringify({ t: r.timedOut, ms: r.ms }));
  r = await sh(seededCommand('echo $RANDOM $RANDOM', 42)); const r2 = await sh(seededCommand('echo $RANDOM $RANDOM', 42));
  t('seeded $RANDOM is deterministic (command)', r.stdout === r2.stdout && /^\d+ \d+$/.test(r.stdout.trim()), r.stdout);
  const sc = { 'solution.sh': 'echo "$0 $# $1 $RANDOM $RANDOM"; exit 3' };
  r = await runInSandbox({ argv: scriptArgv(['x', 'y'], 7), home: sc }); const r3 = await runInSandbox({ argv: scriptArgv(['x', 'y'], 7), home: sc });
  t('seeded $RANDOM is deterministic (script, args and exit status preserved)', r.stdout === r3.stdout && /^solution\.sh 2 x \d+ \d+$/.test(r.stdout.trim()) && r.exitCode === 3, r.stdout);
  r = await sh('printf "b\\nB\\na\\nA\\n" | sort | tr "\\n" " "');
  t('locale gives the Ubuntu-style sort order', r.stdout.trim() === (caps.locale.startsWith('en_US') ? 'a A b B' : 'A B a b'), r.stdout);

  // ---- shell grader
  const base = { kind: 'shell', spec: parseKV('fixture: _selftest\nsingle-line: true\nforbid: sed awk'), expected: 'alpha\nbeta' };
  let g = await gradeShell(base, 'cat a.txt');
  t('shell: correct command passes', g.ok, JSON.stringify(g));
  g = await gradeShell(base, 'cat a.txt | head -1');
  t('shell: wrong output fails with a diff', !g.ok && g.cases[0].got === 'alpha' && g.cases[0].expected === 'alpha\nbeta');
  g = await gradeShell(base, 'cat a.txt | sed s/x/y/');
  t('shell: forbidden command is rejected before running', !g.ok && g.violations.length === 1 && /sed/.test(g.violations[0]), JSON.stringify(g));
  g = await gradeShell(base, 'cat a.txt\nls');
  t('shell: single-line rule enforced', !g.ok && /single command line/.test(g.violations[0]));
  g = await gradeShell({ ...base, spec: parseKV('fixture: _selftest\nallow: cat head') }, 'cat a.txt | tail -2');
  t('shell: allow list enforced', !g.ok && /tail/.test(g.violations[0]), JSON.stringify(g.violations));
  g = await gradeShell({ kind: 'shell', spec: parseKV('fixture: _selftest\nmode: file:out.txt'), expected: 'beta' }, 'tail -1 a.txt > out.txt');
  t('shell: mode file:<name> checks a created file', g.ok, JSON.stringify(g));
  g = await gradeShell({ kind: 'shell', spec: parseKV('fixture: _selftest\nmode: status'), expected: '1' }, 'cat nope.txt');
  t('shell: mode status checks the exit code', g.ok, JSON.stringify(g));

  // ---- bash grader
  const cases = parseCases([
    'name: counts lines\nargs: a.txt\n--- stdout\n2',
    'name: missing arg\nstatus: 2\n--- stdout-regex\nUsage: .*',
    'name: removes the empty file\nfixture: _selftest\nargs: sub\n--- stdout\nremoved sub/empty.txt\n--- files\nsub/empty.txt: <absent>\nsub/b.txt: x',
    'name: reads stdin\nargs: -\nstdin: hello\\nworld\\n\n--- stdout\nGOT 2 lines',
  ].join('\n====\n'));
  const script = `#!/bin/bash
if [ "$1" = "a.txt" ]; then wc -l < a.txt; exit 0; fi
if [ "$1" = "sub" ]; then for f in sub/*; do if [ -f "$f" ] && [ ! -s "$f" ]; then rm "$f"; echo "removed $f"; fi; done; exit 0; fi
if [ "$1" = "-" ]; then n=0; while read -r l; do n=$((n+1)); done; echo "GOT $n lines"; exit 0; fi
echo "Usage: $0 file"; exit 2`;
  const bashEx = { kind: 'bash', spec: parseKV('fixture: _selftest\nforbid: find'), cases };
  g = await gradeBash(bashEx, script);
  t('bash: 4 mixed cases (stdout, regex, status, files, stdin) all pass', g.ok && g.passed === 4, JSON.stringify(g.cases.map((c) => [c.name, c.pass, c.got, c.note, c.files])));
  g = await gradeBash(bashEx, script.replace('rm "$f";', 'true;'));
  t('bash: a script that forgets to delete fails the files check', !g.ok && g.cases[2].files.some((f) => !f.ok));
  g = await gradeBash(bashEx, script + '\nfind . -name x');
  t('bash: forbidden command rejects the whole submission', !g.ok && g.violations.length === 1 && g.cases.length === 0);
  g = await gradeBash({ kind: 'bash', spec: {}, cases: parseCases('timeout: 1\n--- stdout\nx') }, 'while true; do :; done');
  t('bash: runaway script times out and fails', !g.ok && g.cases[0].timedOut);
  g = await gradeBash({ kind: 'bash', spec: {}, cases: parseCases('args: x\n--- stdout\nsolution.sh x') }, 'echo "$0 $1"');
  t('bash: $0 is the friendly name "solution.sh" (no sandbox path leaks)', g.ok, JSON.stringify(g.cases.map((c) => c.got)));

  // ---- c-prog: compile in the sandbox, run cases, runners, check scripts, binary files
  const { gradeCProg, runCProgOnce, parseRunner, cleanFlags, checkSource, asanWorks } = require('../lib/cprog');
  const { runGdb, cleanCommands } = require('../lib/gdb');
  const { checkAnswer, checkPart, norm } = await import('../public/js/answers.js');
  const prog = (spec, cs) => ({ kind: 'c-prog', spec: parseKV(spec), cases: parseCases(cs), check: parseKV(spec).check || '' });   // same as lib/content.js
  const SUM = '#include <stdio.h>\n#include <stdlib.h>\nint main(int c, char **v) { long s = 0; for (int i = 1; i < c; i++) s += atol(v[i]); printf("sum=%ld\\n", s); return 0; }\n';
  g = await gradeCProg(prog('flags: -lm', 'args: 1 2 3\n--- stdout\nsum=6\n====\nname: negative\nargs: 10 -4\n--- stdout\nsum=6'), SUM);
  t('c-prog: compiles, runs two cases with arguments', g.ok && g.passed === 2, JSON.stringify(g));
  g = await gradeCProg(prog('', 'args: 1 2\n--- stdout\nsum=9'), SUM);
  t('c-prog: wrong output fails with expected/got', !g.ok && g.cases[0].got === 'sum=3');
  g = await gradeCProg(prog('', '--- stdout\nx'), 'int main( { }');
  t('c-prog: a compile error is reported, no case runs', !g.ok && g.compile && !g.compile.ok && /main\.c:1/.test(g.compile.stderr) && g.cases.length === 0, JSON.stringify(g.compile));
  g = await gradeCProg(prog('', '--- stdout\nx'), '#include <stdio.h>\nint main(void) { int *p = 0; return *p; }');
  t('c-prog: a segfault is reported as a crash', !g.ok && /crashed/.test(g.cases[0].note), JSON.stringify(g.cases[0]));
  g = await gradeCProg(prog('timeout: 1', '--- stdout\nx'), 'int main(void) { for (;;) {} }');
  t('c-prog: an infinite loop times out', !g.ok && g.cases[0].timedOut);
  g = await gradeCProg(prog('forbid: atol', 'args: 1\n--- stdout\nsum=1'), SUM);
  t('c-prog: forbid: rejects a banned function call', !g.ok && g.violations.length === 1);
  g = await gradeCProg(prog('forbid: system', '--- stdout\nok'), '#include <stdio.h>\nint main(void) { /* system("x") */ puts("ok"); return 0; }');
  t('c-prog: forbid: ignores comments and strings', g.ok, JSON.stringify(g));
  g = await gradeCProg(prog('', '--- stdout\nok\n--- files\nout.txt: hi', ''), '#include <stdio.h>\nint main(void) { puts("ok"); FILE *f = fopen("out.txt", "w"); fputs("hi\\n", f); fclose(f); return 0; }');
  t('c-prog: checks a text file the program wrote', g.ok, JSON.stringify(g.cases[0]));
  const WB = '#include <stdio.h>\nint main(void) { FILE *f = fopen("o.bin", "wb"); int v[2] = {1, 258}; fwrite(v, sizeof(int), 2, f); fclose(f); return 0; }\n';
  g = await gradeCProg(prog('', '--- hexdump\no.bin: 01 00 00 00 02 01 00 00'), WB);
  t('c-prog: compares a binary file byte for byte (--- hexdump)', g.ok, JSON.stringify(g.cases[0]));
  g = await gradeCProg(prog('check: |\n  test -s o.bin', '--- stdout\n'), WB);
  t('c-prog: check: script passes when it exits 0', g.ok, JSON.stringify(g.cases[0]));
  g = await gradeCProg(prog('check: |\n  test ! -s o.bin', '--- stdout\n'), WB);
  t('c-prog: check: script failing fails the case', !g.ok && /check/.test(g.cases[0].note));
  const MPI = '#include <mpi.h>\n#include <stdio.h>\nint main(int c, char **v) { MPI_Init(&c, &v); int r, n, s, t = 0; MPI_Comm_rank(MPI_COMM_WORLD, &r); MPI_Comm_size(MPI_COMM_WORLD, &n); s = r + 1; MPI_Reduce(&s, &t, 1, MPI_INT, MPI_SUM, 0, MPI_COMM_WORLD); if (!r) printf("n=%d sum=%d\\n", n, t); MPI_Finalize(); return 0; }\n';
  if (caps.mpi) {
    g = await gradeCProg(prog('runner: mpi:4', '--- stdout\nn=4 sum=10'), MPI);
    t('c-prog: runs 4 MPI ranks under mpirun inside the sandbox', g.ok, JSON.stringify(g.cases[0] || g.compile));
  } else t('c-prog: MPI (skipped, mpicc not installed)', true);
  const THR = '#include <pthread.h>\n#include <stdio.h>\nstatic int n;\nvoid *f(void *a) { n++; return a; }\nint main(void) { pthread_t t; pthread_create(&t, 0, f, 0); pthread_join(t, 0); printf("%d\\n", n); return 0; }\n';
  g = await gradeCProg(prog('flags: -pthread', '--- stdout\n1'), THR);
  t('c-prog: -pthread programs build and run', g.ok, JSON.stringify(g));
  if (caps.valgrind) {
    g = await gradeCProg(prog('runner: valgrind', '--- stdout\nok'), '#include <stdlib.h>\n#include <stdio.h>\nint main(void) { char *p = malloc(10); p[0] = 1; puts("ok"); return 0; }');
    t('c-prog: valgrind runner fails a leaking program (exit 99)', !g.ok && /valgrind/.test(g.cases[0].note), JSON.stringify(g.cases[0]));
    g = await gradeCProg(prog('runner: valgrind', '--- stdout\nok'), '#include <stdlib.h>\n#include <stdio.h>\nint main(void) { char *p = malloc(10); p[0] = 1; free(p); puts("ok"); return 0; }');
    t('c-prog: valgrind runner passes a clean program', g.ok, JSON.stringify(g.cases[0]));
  }
  const once = await runCProgOnce({ code: SUM, args: ['4', '5'], sanitize: true });
  t('try-it: runCProgOnce returns the runC shape (sanitized)', once.compile.ok && once.run.stdout.trim() === 'sum=9' && once.sanitized === (await asanWorks()), JSON.stringify(once));
  const asan = await runCProgOnce({ code: '#include <stdlib.h>\nint main(void) { int *p = malloc(4); free(p); return *p; }', sanitize: true });
  const asanOk = await asanWorks();
  t(asanOk ? 'try-it: AddressSanitizer works inside the sandbox' : 'try-it: this kernel cannot host AddressSanitizer, so C runs degrade cleanly (no ASan crash, sanitized=false)',
    asanOk ? /heap-use-after-free/.test(asan.run.stderr) : (asan.compile.ok && asan.sanitized === false && !/AddressSanitizer/.test(asan.run.stderr)), asan.run && asan.run.stderr.slice(0, 200));
  {
    // force the "no ASan here" situation (as on some Raspberry Pi kernels) and check the fallback end to end
    const { execFileSync } = require('node:child_process');
    const out = execFileSync(process.execPath, ['-e', `
      const { runCProgOnce, asanWorks } = require('./lib/cprog');
      (async () => {
        const a = await runCProgOnce({ code: '#include <stdio.h>\\nint main(void){puts("ok");return 0;}', sanitize: true });
        const b = await runCProgOnce({ code: '#include <stdio.h>\\nint main(void){puts("ok");return 0;}', flags: '-fsanitize=address,undefined' });
        console.log(JSON.stringify({ works: await asanWorks(), a: [a.compile.ok, a.sanitized, a.run.stdout.trim()], b: [b.compile.ok, b.sanitized, b.run.stdout.trim()] }));
      })();`], { cwd: path.join(__dirname, '..'), env: { ...process.env, CS288_NO_ASAN: '1' }, encoding: 'utf8' });
    const o = JSON.parse(out.trim().split('\n').pop());
    t('c-prog: with AddressSanitizer unavailable, default and explicit -fsanitize runs still compile and run (sanitized=false)', o.works === false && o.a.join() === 'true,false,ok' && o.b.join() === 'true,false,ok', out);
  }
  t('flags: whitelist accepts -pthread -lm, refuses -o and @file', (() => { try { cleanFlags('-pthread -lm'); } catch { return false; } for (const bad of ['-o/etc/x', '@/etc/passwd', '-Wl,-rpath,/', '--sysroot=/']) { try { cleanFlags(bad); return false; } catch { /* expected */ } } return true; })());
  t('runner: parses native, mpi:N (capped at 8), valgrind and rejects the rest', parseRunner('mpi:4').np === 4 && parseRunner('mpi:99').np === 8 && parseRunner('valgrind').type === 'valgrind' && (() => { try { parseRunner('sh'); return false; } catch { return true; } })());
  t('source rules: forbid/require see calls, not comments', checkSource('int main(){ qsort(0,0,0,0); }', { forbid: 'qsort' }).length === 1 && checkSource('// qsort(\nint main(){}', { forbid: 'qsort' }).length === 0 && checkSource('int main(){}', { require: 'fread' }).length === 1);

  // ---- gdb
  const GSRC = '#include <stdio.h>\nint gv = 7;\nint main(void) {\n  int v = 0x12345678;\n  char *p = (char *)&v;\n  printf("%d\\n", p[0]);\n  return 0;\n}\n';
  const gd = await runGdb({ code: GSRC, commands: 'break 6\nrun\nx/4xb &v\np gv\np/x v\ncontinue' });
  t('gdb: real batch session (breakpoint, x/4xb little-endian bytes, print)', gd.compile.ok && /0x78\s+0x56\s+0x34\s+0x12/.test(gd.run.stdout) && /\$1 = 7/.test(gd.run.stdout) && /\$2 = 0x12345678/.test(gd.run.stdout), gd.run && gd.run.stdout);
  t('gdb: transcript hides environment noise and normalises the pid', !/libthread_db/.test(gd.run.stdout) && /process 4242/.test(gd.run.stdout));
  const gd2 = await runGdb({ code: GSRC, commands: 'p &gv' });
  const gd3 = await runGdb({ code: GSRC, commands: 'p &gv' });
  t('gdb: static addresses are identical between runs (ASLR off)', /0x[0-9a-f]+ <gv>/.test(gd2.run.stdout) && gd2.run.stdout === gd3.run.stdout, gd2.run.stdout + gd3.run.stdout);
  t('gdb: shell/python/source commands are refused', ['shell id', '!id', 'python print(1)', 'source /etc/passwd', 'file /bin/sh'].every((c) => { try { cleanCommands(c); return false; } catch { return true; } }));
  const gd4 = await runGdb({ code: 'int main( {', commands: 'run' });
  t('gdb: a compile error is reported', !gd4.compile.ok);

  // ---- typed answers (shared by quizzes, exams, short/trace/gdb exercises)
  const ex = (v) => ({ type: 'exact', value: v }), re = (v) => ({ type: 'regex', value: v }), num = (v, tol = 0) => ({ type: 'number', value: v, tol });
  t('answers: exact ignores extra spaces and blank lines but not case', checkAnswer([ex('0x78   0x56')], ' 0x78 0x56 \n').ok && !checkAnswer([ex('abc')], 'ABC').ok);
  t('answers: regex tests the trimmed answer; /pat/i flags work', checkAnswer([re('^0x[0-9a-f]+')], ' 0x7ffc ').ok && checkAnswer([re('/^little endian$/i')], 'Little Endian').ok && !checkAnswer([re('^a$')], 'ab').ok);
  t('answers: number reads the first number, hex, and honours tolerance', checkAnswer([num(3.14, 0.01)], 'about 3.141').ok && !checkAnswer([num(3.14, 0.01)], '3.2').ok && checkAnswer([num(120)], '0x78').ok && checkAnswer([num(-5)], 'x = -5').ok);
  t('answers: any of several alternatives may match', checkAnswer([ex('yes'), ex('y')], 'y').ok && !checkAnswer([], 'y').ok);
  t('answers: multi-line trace output compares line by line', checkPart({ expected: 'a b\nc' }, 'a  b\n\nc\n') && !checkPart({ expected: 'a b\nc' }, 'a b c') && norm(' x \r\n y ') === 'x\ny');


  // ---- study logic (Exam Lab): scoring, rubric credit, outcome mastery, flashcard scheduler
  {
  const study = await import('../public/js/study.js');
  const { loadContent } = require('../lib/content');
  const ct = loadContent();
  const qz = ct.exams.find((e) => e.id === 'quiz-1');
  const flat = study.flattenExam(qz);
  t('exams: every exam has weights summing to its declared points', ct.exams.every((e) => Math.abs(study.examMaxPoints(e) - e.points) < 1e-9), ct.exams.map((e) => `${e.id}:${study.examMaxPoints(e)}/${e.points}`).join(' '));
  const perfect = {}, rubricQ = flat.find((i) => study.isRubricOnly(i.q) || (!study.isMcq(i.q) && !i.q.answers.length));
  for (const it of flat) perfect[it.n] = study.isMcq(it.q) ? { opt: it.q.correct } : it.q.answers.length ? { text: it.q.type === 'x' ? '' : (it.q.solution || (it.q.answers[0] && it.q.answers[0].value) || '') } : { text: 'my attempt' };
  const sc0 = study.scoreExam(qz, {}, {});
  t('exams: a blank attempt scores zero, every row blank or self', sc0.score === 0 && sc0.rows.every((r) => r.status === 'blank'));
  const selfAll = rubricQ ? { [rubricQ.n]: study.parseRubric(rubricQ.q.rubric).map((_, i) => i) } : {};
  const sc1 = study.scoreExam(qz, perfect, selfAll);
  const mcqOnly = study.scoreExam(qz, Object.fromEntries(flat.filter((i) => study.isMcq(i.q)).map((i) => [i.n, { opt: i.q.correct }])), {});
  t('exams: choosing every starred option earns exactly the multiple-choice points', mcqOnly.rows.filter((r) => study.isMcq(r.item.q)).every((r) => r.credit === 1) && mcqOnly.score > 0 && mcqOnly.score < mcqOnly.max);
  t('exams: rubric credit is partial (1 of 3 ticked lines = 1/3)', rubricQ && Math.abs(study.rubricCredit(rubricQ.q, [0]) - 1 / 3) < 1e-9 && study.rubricCredit(rubricQ.q, []) === 0 && sc1.rows.find((r) => r.item.n === rubricQ.n).credit === 1, rubricQ && rubricQ.q.rubric);
  t('exams: scoring tallies by outcome and the totals agree', Math.abs(Object.values(sc1.perOutcome).reduce((a, v) => a + v.max, 0) - sc1.max) < 1e-9 && sc1.max === qz.points);
  const mcq = flat.find((i) => study.isMcq(i.q)).q;
  t('exams: wrong option and unanswered are different statuses', study.gradeAnswer(mcq, { opt: (mcq.correct + 1) % mcq.options.length }).status === 'wrong' && study.gradeAnswer(mcq, {}).status === 'blank' && study.gradeAnswer(mcq, { opt: mcq.correct }).status === 'correct');
  const typedQ = ct.exams.flatMap((e) => study.flattenExam(e)).map((i) => i.q).find((q) => !study.isMcq(q) && q.answers.some((a) => a.type === 'exact'));
  t('exams: typed answers use the shared checker (exact text correct, other text wrong, blank is blank)', typedQ && study.gradeAnswer(typedQ, { text: '   ' }).status === 'blank' && study.gradeAnswer(typedQ, { text: typedQ.answers.find((a) => a.type === 'exact').value }).status === 'correct' && study.gradeAnswer(typedQ, { text: 'zzz no' }).status === 'wrong');
  const k1 = study.qKey(mcq), k2 = study.qKey({ q: mcq.q + ' ' });
  t('study: question keys are stable and differ for different stems', k1 === study.qKey({ ...mcq }) && k1 !== k2);
  const st = study.blankStudy();
  study.recordQuestion(st, mcq, false); const r2 = study.recordQuestion(st, mcq, true);
  t('study: question stats count attempts, hits and the latest result', r2.n === 2 && r2.ok === 1 && r2.last === 1 && st.q[k1].o === Number(mcq.tags.outcome));
  const pool = study.filterBank(ct, { outcomes: new Set([11]) });
  t('study: bank filter by outcome returns only that outcome', pool.length >= 20 && pool.every((q) => Number(q.tags.outcome) === 11), String(pool.length));
  const covered = study.OUTCOMES.map((o) => study.filterBank(ct, { outcomes: new Set([o.n]) }).length);
  t('study: every one of the 13 outcomes has at least 20 bank questions', covered.every((n) => n >= 20) && covered.length === 13, covered.join(','));
  const mm = study.outcomeMastery(ct, st, () => ({ count: 3 }));
  t('study: mastery blends lessons, practice and exams (and is empty when nothing is known)', mm[1].learn === 100 && mm[Number(mcq.tags.outcome)].practice !== null && study.outcomeMastery({ lessons: [], bank: [], exams: [], flashcards: [] }, study.blankStudy(), () => ({ count: 0 }))[1].mastery === null);
  // flashcards
  const day = '2026-03-01';
  let card = study.rateCard(null, 2, day);
  t('cards: Good moves a new card to box 1 and due tomorrow', card.box === 1 && card.due === '2026-03-02' && card.first === day);
  card = study.rateCard(card, 3, '2026-03-02');
  t('cards: Easy jumps two boxes (box 3 = 7 days)', card.box === 3 && card.due === '2026-03-09');
  const lapsed = study.rateCard(card, 0, '2026-03-09');
  t('cards: Again resets to box 0, due today, counts a lapse', lapsed.box === 0 && lapsed.due === '2026-03-09' && lapsed.lapses === 1);
  t('cards: Hard stays put and returns sooner than Good', study.rateCard({ box: 3, due: day, seen: 1, lapses: 0 }, 1, day).due < study.rateCard({ box: 3, due: day, seen: 1, lapses: 0 }, 2, day).due);
  t('cards: boxes never exceed the last interval', study.rateCard({ box: 5, due: day, seen: 9, lapses: 0 }, 3, day).box === 5);
  const deck = ct.flashcards[0];
  const st2 = study.blankStudy();
  t('cards: a fresh deck offers ten new cards per day', study.buildQueue(st2, deck, day, 10).length === 10 && study.deckCounts(st2, deck, day).fresh === deck.cards.length);
  for (const c of deck.cards.slice(0, 10)) st2.cards[study.cardKey(c)] = study.rateCard(null, 2, day);
  t('cards: after ten new cards the same day, no more new ones appear', study.buildQueue(st2, deck, day, 10).length === 0);
  t('cards: next day the ten are due again', study.buildQueue(st2, deck, '2026-03-02', 10).length >= 10);
  t('cards: every flashcard deck has unique questions', ct.flashcards.every((d) => new Set(d.cards.map(study.cardKey)).size === d.cards.length));
  }


  // ---- mock website (net=mock): a real HTTP server inside the sandbox, no real network
  {
    const web = (cmd, o = {}) => runInSandbox({ argv: ['bash', '-c', cmd], mockSite: true, timeoutMs: 15000, ...o });
    let m = await web('curl -si http://mock.local:8080/mock/old');
    t('mock site: curl -i shows a 301 with a Location header and fixed Date', /^HTTP\/1\.1 301 Moved Permanently/.test(m.stdout) && /\r?\nLocation: \/mock\/stocks\/1\r?\n/.test(m.stdout) && /Date: Thu, 15 Jan 2026 12:00:00 GMT/.test(m.stdout), m.stdout.slice(0, 200));
    m = await web('curl -sL http://mock.local:8080/mock/old | grep -o "<title>[^<]*"');
    t('mock site: curl -L follows the redirect to the listings page', /Cloudberry Exchange \| Page 1/.test(m.stdout), m.stdout);
    m = await web('curl -sf http://mock.local:8080/mock/missing; echo "exit=$?"');
    t('mock site: curl -f turns the 404 into exit status 22', /exit=22/.test(m.stdout));
    m = await web('curl -s -o /dev/null -w "%{http_code}" -H \'If-None-Match: "cb-1"\' http://mock.local:8080/mock/stocks/1; echo; curl -s -o /dev/null -w "%{http_code}" -H \'If-None-Match: "other"\' http://mock.local:8080/mock/stocks/1');
    t('mock site: a matching ETag gets 304, a different one 200', m.stdout.trim() === '304\n200'.replace('\n', '\n') || m.stdout.trim().split('\n').join(',') === '304,200', JSON.stringify(m.stdout));
    m = await web('curl -s http://127.0.0.1:8080/robots.txt; curl -sI http://mock.local:8080/mock/news | head -1; curl -sI http://mock.local:8080/mock/news | grep -ci "<html"');
    t('mock site: robots.txt is served at the origin root, HEAD has no body', /Disallow: \/mock\/private\//.test(m.stdout) && /200 OK/.test(m.stdout) && /\n0\s*$/.test(m.stdout), m.stdout);
    m = await web('curl -s -X POST -o /dev/null -w "%{http_code}" http://mock.local:8080/mock/news; echo; curl -s -o /dev/null -w "%{http_code}" "http://mock.local:8080/mock/news?x=1&y=2"');
    t('mock site: only GET and HEAD; query strings are ignored for routing', m.stdout.trim().split('\n').join(',') === '405,200', JSON.stringify(m.stdout));
    m = await web('curl -sS --max-time 3 http://example.com 2>&1; curl -sS --max-time 3 http://93.184.216.34 2>&1');
    t('mock site: the real internet stays unreachable even with the mock site on', /Could not resolve host/.test(m.stdout) && /(Network is unreachable|Couldn't connect|Failed to connect)/.test(m.stdout), m.stdout);
    m = await runInSandbox({ argv: ['bash', '-c', 'curl -sS --max-time 3 http://mock.local:8080/mock/news 2>&1'], timeoutMs: 10000 });
    t('mock site: a normal run (no net=mock) cannot see mock.local at all', /Could not resolve host/.test(m.stdout), m.stdout);
    m = await web('curl -s http://mock.local:8080/../../../etc/passwd -o /dev/null -w "%{http_code}"; echo; curl -s --path-as-is http://mock.local:8080/mock/../../../../etc/passwd -o /dev/null -w "%{http_code}"');
    t('mock site: path traversal cannot leave the route table', m.stdout.trim().split('\n').every((c) => c === '404'), JSON.stringify(m.stdout));
    const wg = await gradeShell({ kind: 'shell', spec: parseKV('fixture: _selftest\nnet: mock\nsingle-line: true'), expected: '301' }, 'curl -s -o /dev/null -w "%{http_code}" http://mock.local:8080/mock/old');
    const wg2 = await gradeShell({ kind: 'shell', spec: parseKV('fixture: _selftest\nsingle-line: true'), expected: '301' }, 'curl -s -o /dev/null -w "%{http_code}" http://mock.local:8080/mock/old');
    t('mock site: a graded exercise with `net: mock` reaches the site; without it the same answer fails', wg.ok === true && wg2.ok === false, JSON.stringify([wg.ok, wg2.ok]));
    const tr = await web('printf "%s\\n" "$(curl -s http://mock.local:8080/mock/stocks/1 | grep -c "<tr>")"; printf "%s\\n" "$(curl -s http://mock.local:8080/mock/stocks/1 | md5sum | cut -c1-8)"; printf "%s\\n" "$(curl -s http://mock.local:8080/mock/stocks/1 | md5sum | cut -c1-8)"');
    const lines = tr.stdout.trim().split('\n');
    t('mock site: responses are byte-for-byte repeatable', lines.length === 3 && lines[1] === lines[2] && Number(lines[0]) > 3, tr.stdout);
  }


  // ---- command rules: && / || inside [[ ]] and (( )) are test operators, but hidden commands are still seen
  {
    const { commandWords, checkCommands } = require('../lib/grader');
    const words = (c) => [...commandWords(c)].sort().join(',');
    t('rules: [[ a && -n b ]] is one builtin, not a command named -n', words('if [[ $a == D && -n $b ]]; then echo hi; fi') === '[[,echo', words('if [[ $a == D && -n $b ]]; then echo hi; fi'));
    const arith = { 'echo $((1+2))': 'echo', 'n=$((a*b)); echo $n': 'echo', '(( count++ ))': '', 'for ((i=0;i<3;i++)); do echo $i; done': 'echo', 'x=$(( $(wc -l < f) + 1 ))': 'wc', '(( x > 1 && y )) && echo big': 'echo', 'if (( n % 2 == 0 )); then echo even; fi': 'echo' };
    const badArith = Object.entries(arith).filter(([c, want]) => words(c) !== want).map(([c]) => `${c} -> ${words(c)}`);
    t('rules: arithmetic ($((..)), (( )), for (( ;; ))) is never mistaken for a command, but $(cmd) inside it is', badArith.length === 0, badArith.join(' | '));
    t('rules: a forbidden command hidden inside [[ $(...) ]] is still detected', commandWords('[[ $(sed s/a/b/ f) == x && -n $y ]] && echo').has('sed'));
    t('rules: allow-list accepts the [[ && -n ]] idiom and still flags a real intruder', checkCommands('[[ -n $a && -n $b ]] && curl -s x', { allow: 'curl' }).length === 0 && checkCommands('[[ -n $a && -n $b ]] && wget x', { allow: 'curl' }).length === 1);
    t('rules: ordinary && / || chains are still split', words('curl x && grep y || awk z') === 'awk,curl,grep');
  }


  // ---- network exposure (for running on a Pi over Tailscale): fail closed, host allow-list, password
  {
    const { spawn } = require('node:child_process');
    const http = require('node:http');
    const path = require('node:path');
    const port = 39000 + Math.floor(Math.random() * 900);
    const req = (o) => new Promise((resolve) => {
      const r = http.request({ host: o.ip || '127.0.0.1', port, path: o.path || '/api/health', method: o.method || 'GET', headers: o.headers || {}, timeout: 5000 }, (res) => { let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => resolve({ status: res.statusCode, body: b })); });
      r.on('error', () => resolve({ status: 0, body: '' })); r.on('timeout', () => { r.destroy(); });
      r.end(o.body || undefined);
    });
    const boot = async (env) => {
      const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env: { ...process.env, PORT: String(port), ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = ''; child.stdout.on('data', (d) => { out += d; }); child.stderr.on('data', (d) => { out += d; });
      const exited = new Promise((r) => child.on('exit', (code) => r(code)));
      for (let i = 0; i < 60; i++) { if (/is running/.test(out)) break; if (await Promise.race([exited, new Promise((r) => setTimeout(() => r(null), 100))]) !== null) break; }
      return { child, out: () => out, exited };
    };
    const basic = (pw) => 'Basic ' + Buffer.from('student:' + pw).toString('base64');

    // default: loopback only, foreign Host refused
    let sv = await boot({});
    let a = await req({ headers: { Host: `localhost:${port}` } }), b = await req({ headers: { Host: 'pi.tail1234.ts.net' } });
    t('network: by default only localhost host names work', a.status === 200 && b.status === 403, `${a.status} ${b.status}`);
    sv.child.kill();
    await sv.exited;

    // exposing without an allow-list must refuse to start
    sv = await boot({ HOST: '127.0.0.2' });
    const code = await Promise.race([sv.exited, new Promise((r) => setTimeout(() => r('still running'), 3000))]);
    t('network: listening beyond localhost without CS288_ALLOWED_HOSTS refuses to start', code === 2 && /Refusing to listen/.test(sv.out()), `${code} ${sv.out().slice(0, 120)}`);
    if (code === 'still running') sv.child.kill();

    // exposed with allow-list and password
    sv = await boot({ HOST: '127.0.0.2', CS288_ALLOWED_HOSTS: 'ravenpi,*.ts.net', CS288_PASSWORD: 's3cret-pw' });
    const ok = { ip: '127.0.0.2', headers: { Host: 'ravenpi.tail1234.ts.net', Authorization: basic('s3cret-pw') } };
    const results = {
      noPw: (await req({ ip: '127.0.0.2', headers: { Host: 'ravenpi' } })).status,
      badPw: (await req({ ip: '127.0.0.2', headers: { Host: 'ravenpi', Authorization: basic('wrong') } })).status,
      shortHost: (await req({ ip: '127.0.0.2', headers: { Host: `ravenpi:${port}`, Authorization: basic('s3cret-pw') } })).status,
      wildcardHost: (await req(ok)).status,
      evilHost: (await req({ ip: '127.0.0.2', headers: { Host: 'evil.example', Authorization: basic('s3cret-pw') } })).status,
      bareSuffix: (await req({ ip: '127.0.0.2', headers: { Host: 'ts.net', Authorization: basic('s3cret-pw') } })).status,
      lookalike: (await req({ ip: '127.0.0.2', headers: { Host: 'evilts.net', Authorization: basic('s3cret-pw') } })).status,
      page: (await req({ ...ok, path: '/' })).status,
    };
    t('network: password gate (none or wrong gives 401, right password gives 200, static pages too)', results.noPw === 401 && results.badPw === 401 && results.shortHost === 200 && results.page === 200, JSON.stringify(results));
    t('network: host allow-list (exact and *.ts.net work; unknown, bare ts.net and evilts.net are refused)', results.wildcardHost === 200 && results.evilHost === 403 && results.bareSuffix === 403 && results.lookalike === 403, JSON.stringify(results));
    const post = (origin) => req({ ...ok, path: '/api/run', method: 'POST', headers: { ...ok.headers, Origin: origin, 'x-cquest': '1', 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'shell', code: 'echo hi' }) });
    const p1 = await post('https://ravenpi.tail1234.ts.net'), p2 = await post('https://evil.example');
    t('network: POST /api/run honours the origin check and still runs sandboxed code for the right origin', p1.status === 200 && /hi/.test(p1.body) && p2.status === 403, `${p1.status} ${p2.status} ${p1.body.slice(0, 80)}`);
    sv.child.kill();
    await sv.exited;
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
