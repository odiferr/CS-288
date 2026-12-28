// The coding workspace used by lesson challenges and LeetCode problems.
import { h, clear } from './dom.js';
import { md } from './markdown.js';
import { CodeEditor, staticCode } from './editor.js';
import { runCode, grade, fixtureFiles } from './api.js';
import { composeTests, parseTestOutput, normalizeIO } from './compose.js';
import * as S from './store.js';
import * as P from './progress.js';
import { classify, trackRun, renderRunInto, logBlock, explain, errorLines, friendlyCompileHint } from './results.js';
import { modal, confetti, xpPop, confirmDialog, spinner, bar, toast } from './ui.js';
import { tabs } from './tabs.js';
import { questionPane } from './qpane.js';

export function challengeView({ type, id, ch, content, taskMd, approachMd, baseXp, nextLink, taskExtra, onSolved }) {
  const key = `${type}:${id}`;
  const rec = () => S.chRec(type, id);
  const isIO = ch.kind === 'io';
  const SERVER = ch.kind === 'shell' || ch.kind === 'bash' || ch.kind === 'c-prog';      // graded by the server in the bubblewrap sandbox
  const NOCODE = ch.kind === 'short' || ch.kind === 'trace' || ch.kind === 'order' || ch.kind === 'gdb';   // no editor: typed answers / reordering
  const HAS_ARGS = ch.kind === 'bash' || ch.kind === 'c-prog';
  const casesMode = isIO || SERVER;
  const lang = ch.kind === 'shell' || ch.kind === 'bash' ? 'bash' : 'c';
  const runner = (ch.spec && ch.spec.runner) || 'native';
  const fixtureName = (ch.spec && ch.spec.fixture) || ((ch.cases || []).find((c) => c.fixture) || {}).fixture || '';
  let busy = false;

  // ---------- editor ----------
  const ed = NOCODE ? null : new CodeEditor({
    value: S.state.code[key] ?? ch.starter, lang,
    onChange: (v) => { S.state.code[key] = v; S.saveSoon(); },
    onRun: () => (casesMode ? runPlain() : runTests()),
  });

  // ---------- left pane ----------
  const leftBody = h('div', { class: 'pane-body' });
  const leftTabs = tabs([{ key: 'task', label: '📜 Task' }, { key: 'hints', label: '💡 Hints' }, { key: 'solution', label: '🔓 Solution' }], { onChange: renderLeft });
  const updateTabBadges = () => {
    const r = rec();
    leftTabs.setBadge('hints', r.hints ? `${r.hints}/${ch.hints.length}` : '', '');
    leftTabs.setLabel('solution', r.solved || r.peeked ? '🔓 Solution' : '🔒 Solution');
  };

  function renderLeft(tab) {
    clear(leftBody);
    if (tab === 'task') {
      leftBody.appendChild(md(taskMd, { sanitize: S.state.settings.sanitize }));
      if (taskExtra) leftBody.appendChild(taskExtra);
    } else if (tab === 'hints') renderHints();
    else renderSolution();
  }

  function renderHints() {
    const r = rec();
    const total = ch.hints.length;
    if (!total) { leftBody.appendChild(h('p', { class: 'muted' }, 'No hints for this one. Trust your instincts, or peek at the solution.')); return; }
    const free = r.solved;
    leftBody.appendChild(h('p', { class: 'muted small' }, free ? 'Solved. All hints are free to read now.' : 'Each hint costs ~10% of the XP for this challenge (max 3) and forfeits the clean-solve bonus.'));
    const shown = free ? total : r.hints;
    for (let i = 0; i < shown; i++) leftBody.appendChild(h('div', { class: 'hint' }, h('b', null, `Hint ${i + 1}`), md(ch.hints[i])));
    if (shown < total) {
      leftBody.appendChild(h('button', { class: 'btn ghost', onclick: () => { P.useHint(type, id, shown + 1); updateTabBadges(); renderHints_(); } }, `💡 Reveal hint ${shown + 1} of ${total}`));
    }
  }
  const renderHints_ = () => { clear(leftBody); renderHints(); };

  function renderSolution() {
    const r = rec();
    if (!(r.solved || r.peeked)) {
      leftBody.appendChild(h('div', { class: 'locked' },
        h('div', { class: 'locked-emoji' }, '🔒'),
        h('h3', null, 'Solution locked'),
        h('p', { class: 'muted' }, 'Struggling is how the pointers click. Solve it (or use a few hints) first. If you really want it, peeking is allowed, but you will only earn 20% of the XP.'),
        h('button', { class: 'btn warn', onclick: async () => {
          if (await confirmDialog('Peek at the solution?', 'You will earn only 20% of the XP for this challenge. You can still solve it yourself afterwards.', 'Show solution')) {
            P.peek(type, id); updateTabBadges(); renderLeft('solution');
          }
        } }, 'Show solution anyway')));
      return;
    }
    if (approachMd) leftBody.appendChild(md(approachMd));
    if (NOCODE) {
      leftBody.appendChild(h('div', { class: 'sol-head' }, h('h4', null, 'Explanation')));
      const parts = (ch.questions || []).map((q) => (q.solution || q.why ? `**${(q.q || '').split('\n')[0]}**\n\n${q.solution || q.why}` : '')).filter(Boolean);
      if (ch.kind === 'order') leftBody.appendChild(staticCode(ch.lines.join('\n'), 'c'));
      const text = [ch.solution, ...parts].filter(Boolean).join('\n\n');
      leftBody.appendChild(text ? md(text) : h('p', { class: 'muted' }, ch.expected ? 'Expected output:' : 'No written explanation for this one.'));
      if (!text && ch.expected) leftBody.appendChild(h('pre', { class: 'log' }, ch.expected));
      return;
    }
    leftBody.appendChild(h('div', { class: 'sol-head' }, h('h4', null, 'Reference solution'),
      h('button', { class: 'btn ghost sm', onclick: () => { ed.setValue(ch.solution); S.state.code[key] = ch.solution; S.saveSoon(); toast({ title: 'Copied into the editor', emoji: '📋', ms: 2200 }); } }, 'Copy into editor')));
    leftBody.appendChild(staticCode(ch.solution, lang));
  }

  const left = h('section', { class: 'pane left' }, leftTabs.el, leftBody);

  // ---------- right pane ----------
  const status = h('span', { class: 'ch-status' });
  const runBtn = h('button', { class: 'btn primary', type: 'button', onclick: () => (casesMode ? runPlain() : runTests()) }, ch.kind === 'shell' ? '▶ Run command' : ch.kind === 'bash' ? '▶ Run script' : ch.kind === 'c-prog' ? '▶ Compile & run' : isIO ? '▶ Run' : '▶ Run tests');
  const checkBtn = casesMode ? h('button', { class: 'btn success', type: 'button', onclick: () => (SERVER ? checkServer() : checkCases()) }, '✔ Check answers') : null;
  const resetBtn = h('button', { class: 'btn ghost', type: 'button', title: 'Restore the starter code', onclick: async () => {
    if (ed.getValue().trim() === ch.starter.trim() || await confirmDialog('Reset code?', 'This replaces your code with the starter template.', 'Reset')) {
      ed.setValue(ch.starter); S.state.code[key] = ch.starter; S.saveSoon();
    }
  } }, '↺');
  const sanBtn = h('button', { class: 'btn ghost sm san', type: 'button', onclick: () => { S.state.settings.sanitize = !S.state.settings.sanitize; S.save(true); paintSan(); } });
  const paintSan = () => { sanBtn.textContent = S.state.settings.sanitize ? '🛡️ Sanitizers ON' : '🛡️ Sanitizers off'; sanBtn.classList.toggle('on', S.state.settings.sanitize); };
  paintSan();
  const runnerChip = ch.kind === 'c-prog' && runner !== 'native' ? h('span', { class: 'chip' }, runner.startsWith('mpi') ? `🧩 MPI × ${runner.split(':')[1] || 4}` : '🔍 valgrind') : null;
  const toolbar = h('div', { class: 'ch-toolbar' }, runBtn, checkBtn, resetBtn, h('span', { class: 'grow' }), status, runnerChip,
    SERVER ? h('span', { class: 'chip' }, '🔒 sandboxed') : sanBtn, ch.kind === 'c-prog' && runner === 'native' ? sanBtn : null, h('span', { class: 'kbd-hint' }, 'Ctrl/⌘ + Enter'));

  const resTabs = tabs(SERVER
    ? [{ key: 'cases', label: 'Checks' }, { key: 'run', label: 'Try it' }, ...(fixtureName ? [{ key: 'files', label: 'Files' }] : []), { key: 'diag', label: 'Errors' }]
    : isIO
    ? [{ key: 'cases', label: 'Cases' }, { key: 'run', label: 'Run & stdin' }, { key: 'diag', label: 'Diagnostics' }]
    : [{ key: 'tests', label: 'Tests' }, { key: 'console', label: 'Console' }, { key: 'diag', label: 'Diagnostics' }],
    { onChange: showRes, cls: 'tabs-sm' });
  const stdinBox = h('textarea', { class: 'rb-stdin', rows: 3, placeholder: 'Type program input here (stdin)…' });
  const argsBox = h('input', { class: 'rb-args', type: 'text', placeholder: 'Command-line arguments, e.g. ./data "two words" 3', spellcheck: false });
  let filesLoaded = false;
  const resBody = h('div', { class: 'res-body' });
  const panes = {};   // key -> Node (kept so results survive tab switches)
  const results = h('div', { class: 'ch-results' }, resTabs.el, resBody);

  function setPane(k, node) { panes[k] = node; if (resTabs.current() === k) showRes(k); }
  function showRes(k) {
    clear(resBody);
    if (k === 'run' && casesMode) { if (HAS_ARGS) resBody.appendChild(argsBox); resBody.appendChild(stdinBox); }
    if (k === 'files' && !filesLoaded) loadFiles();
    resBody.appendChild(panes[k] || h('div', { class: 'muted pad' }, emptyText(k)));
  }
  async function loadFiles() {
    filesLoaded = true;
    panes.files = h('div', { class: 'pad' }, spinner('Loading fixture…'));
    showRes('files');
    try {
      const tree = await fixtureFiles(fixtureName);
      const box = h('div', { class: 'pad fixture' }, h('p', { class: 'muted small' }, 'Your command, script or program runs inside a fresh copy of these files (the working directory). Changes never persist.'));
      for (const [pth, f] of Object.entries(tree).sort((a, b) => a[0].localeCompare(b[0]))) {
        if (f.dir) box.appendChild(h('div', { class: 'fx-dir' }, '📁 ' + pth + '/'));
        else box.appendChild(h('details', { class: 'fx-file' }, h('summary', null, `📄 ${pth}`, h('small', null, ` ${f.size} bytes`)), f.binary ? h('em', null, '(binary file)') : h('pre', null, f.text === '' ? '(empty file)' : f.text)));
      }
      panes.files = box;
    } catch (e) { panes.files = h('div', { class: 'pad run-status bad' }, h('b', null, e.message)); }
    if (resTabs.current() === 'files') showRes('files');
  }
  function emptyText(k) {
    return { files: 'No fixture for this exercise.', tests: 'Hit “Run tests” to compile your code and run it against the test cases.', cases: 'Hit “Check answers” to run all the test cases.', console: 'Anything your code prints shows up here.', diag: 'Compiler warnings, errors and sanitizer reports appear here.', run: 'Run your program with custom input.' }[k] || '';
  }
  showRes(resTabs.current());

  const right = NOCODE
    ? h('section', { class: 'pane right nocode' }, h('div', { class: 'pane-body' }, questionPane({ ch, onPass: () => onPass(), isSolved: () => rec().solved })))
    : h('section', { class: 'pane right' }, toolbar, ed.el, results);

  const setBusy = (b) => { busy = b; runBtn.disabled = b; if (checkBtn) checkBtn.disabled = b; if (b) status.textContent = 'Compiling…'; };

  function diagPane(res) {
    const box = h('div', { class: 'pad' });
    const comp = (res.compile.stderr || '').trim();
    if (comp) {
      box.appendChild(h('h5', null, res.compile.ok ? 'Compiler warnings' : 'Compile errors'));
      box.appendChild(logBlock(comp, (l) => ed.jumpTo(l)));
      const hint = !res.compile.ok && friendlyCompileHint(comp);
      if (hint) box.appendChild(h('div', { class: 'explain' }, h('b', null, '💡 Hint'), h('span', null, hint)));
    }
    const se = (res.run && res.run.stderr || '').trim();
    if (se) {
      for (const ex of explain(se)) box.appendChild(h('div', { class: 'explain' }, h('b', null, ex.title), h('span', null, ex.text.replace(/`/g, ''))));
      box.appendChild(h('h5', null, 'Runtime output (stderr)'));
      box.appendChild(logBlock(se, (l) => ed.jumpTo(l)));
    }
    if (!box.children.length) box.appendChild(h('div', { class: 'muted' }, '✓ No warnings, no errors, no sanitizer reports.'));
    return box;
  }

  function badgeDiag(res) {
    const has = (res.compile.stderr || '').trim() || (res.run && res.run.stderr || '').trim();
    resTabs.setBadge('diag', has ? '!' : '', res.compile.ok && !(res.run && res.run.stderr.trim()) ? 'warn' : 'bad');
  }

  // ---------- tests kind ----------
  async function runTests() {
    if (busy) return;
    setBusy(true); ed.clearMarks();
    setPane('tests', h('div', { class: 'pad' }, spinner()));
    resTabs.select('tests');
    let res;
    try {
      res = await runCode({ code: composeTests(ch, ed.getValue(), content.prelude), sanitize: S.state.settings.sanitize, leaks: false, timeoutMs: 20000 });
    } catch (e) {
      setPane('tests', h('div', { class: 'pad run-status bad' }, h('b', null, e.message))); status.textContent = ''; setBusy(false); return;
    }
    const info = classify(res);
    trackRun(info);
    badgeDiag(res);
    setPane('diag', diagPane(res));
    ed.setMarks(errorLines(res.compile.stderr, res.run && res.run.stderr));

    if (!res.compile.ok) {
      status.className = 'ch-status bad'; status.textContent = '✖ Compile error';
      const firstErr = (res.compile.stderr.split('\n').filter((l) => /error/.test(l))[0] || '').replace(/^.*?error:\s*/, '');
      setPane('tests', h('div', { class: 'pad' }, h('div', { class: 'run-status bad' }, h('b', null, '✖ Compile error')),
        h('p', { class: 'muted' }, 'Your code did not compile, so no tests ran. Details are in the Diagnostics tab.'),
        firstErr ? h('pre', { class: 'log' }, firstErr) : null));
      resTabs.select('diag');
      setBusy(false); return;
    }
    const out = parseTestOutput(res.run.stdout);
    setPane('console', out.userOut ? h('pre', { class: 'stdout' }, out.userOut) : h('div', { class: 'muted pad' }, '(your code printed nothing)'));
    resTabs.setBadge('console', out.userOut ? '•' : '', '');
    const total = out.summary ? out.summary.total : out.tests.length;
    const passed = out.tests.filter((t) => t.pass).length;
    const ranAll = !!out.summary;
    const allPass = ranAll && total > 0 && passed === total;
    status.className = 'ch-status ' + (allPass ? 'good' : 'bad');
    status.textContent = allPass ? `✓ ${passed}/${total} passed` : `✖ ${passed}/${total || '?'} passed`;

    const list = h('div', { class: 'pad' });
    list.appendChild(h('div', { class: 'score' }, h('b', null, allPass ? '🎉 All tests passed!' : `${passed} / ${total || '?'} tests passed`), bar(total ? (passed / total) * 100 : 0, allPass ? 'good' : '')));
    if (!ranAll) {
      const why = res.run.timedOut ? '⏱ The whole run timed out: look for an infinite loop.' : info.kind === 'crash' ? '💥 The program crashed before finishing.' : 'The test run ended early. See Diagnostics.';
      list.appendChild(h('div', { class: 'run-status bad' }, h('b', null, why)));
    }
    for (const t of out.tests) {
      list.appendChild(h('div', { class: 'case ' + (t.pass ? 'pass' : 'fail') }, h('span', { class: 'case-icon' }, t.pass ? '✓' : '✗'),
        h('div', { class: 'case-body' }, h('b', null, t.name), t.msg ? h('div', { class: 'case-msg' }, t.msg) : null)));
    }
    setPane('tests', list);
    if (!allPass && (info.kind === 'sanitizer' || info.kind === 'crash' || out.tests.some((t) => /sanitizer|crashed|aborted/.test(t.msg)))) resTabs.setBadge('diag', '!', 'bad');
    if (allPass) onPass(); else if (info.kind === 'crash' || info.sanitizer) resTabs.setBadge('diag', '!', 'bad');
    setBusy(false);
  }

  // ---------- shell / bash kinds (server-graded, sandboxed) ----------
  async function runServerOnce() {
    setBusy(true); status.textContent = 'Running…'; resTabs.select('run');
    setPane('run', h('div', { class: 'pad' }, spinner('Running in the sandbox…')));
    try {
      const res = await runCode({
        kind: ch.kind, code: ed.getValue(), args: argsBox.value, stdin: stdinBox.value, fixture: fixtureName, seed: ch.spec && ch.spec['seed-random'], timeoutMs: ch.kind === 'c-prog' ? 15000 : 8000,
        ...(ch.kind === 'c-prog' ? { flags: ch.spec.flags || '', runner, sanitize: S.state.settings.sanitize && runner === 'native' } : {}),
      });
      const box = h('div', { class: 'pad' });
      const info = renderRunInto(box, res, { onJump: (l) => ed.jumpTo(l) });
      trackRun(info);
      setPane('run', box);
      if (ch.kind === 'c-prog') ed.setMarks(errorLines(res.compile.stderr, res.run && res.run.stderr));
      if (!res.compile.ok) { status.className = 'ch-status bad'; status.textContent = '✖ Compile error'; setPane('diag', diagPane(res)); resTabs.setBadge('diag', '!', 'bad'); setBusy(false); return; }
      const se = (res.run.stderr || '').trim();
      setPane('diag', ch.kind === 'c-prog' ? diagPane(res) : se ? h('div', { class: 'pad' }, h('h5', null, 'stderr'), h('pre', { class: 'log' }, se)) : h('div', { class: 'pad muted' }, '✓ Nothing on stderr.'));
      resTabs.setBadge('diag', se || (res.compile.stderr || '').trim() ? '!' : '', 'warn');
      status.className = 'ch-status ' + (info.kind === 'ok' ? 'good' : 'bad'); status.textContent = info.kind === 'ok' ? `✓ exit ${res.run.exitCode}` : `✖ exit ${res.run.exitCode}`;
    } catch (e) { setPane('run', h('div', { class: 'pad run-status bad' }, h('b', null, e.message))); status.textContent = ''; }
    setBusy(false);
  }

  const shown = (s) => (s === '' || s == null ? '(nothing)' : s);
  async function checkServer() {
    if (busy) return;
    setBusy(true); status.textContent = 'Grading…'; resTabs.select('cases');
    setPane('cases', h('div', { class: 'pad' }, spinner('Grading in the sandbox…')));
    let g;
    try { g = await grade(id, ed.getValue()); }
    catch (e) { setPane('cases', h('div', { class: 'pad run-status bad' }, h('b', null, e.message))); status.textContent = ''; setBusy(false); return; }
    const box = h('div', { class: 'pad' });
    ed.clearMarks();
    if (g.compile && !g.compile.ok) {
      box.appendChild(h('div', { class: 'run-status bad' }, h('b', null, '✖ Compile error'), h('span', null, 'No test ran.')));
      box.appendChild(logBlock(g.compile.stderr, (l) => ed.jumpTo(l)));
      const hint = friendlyCompileHint(g.compile.stderr);
      if (hint) box.appendChild(h('div', { class: 'explain' }, h('b', null, '💡 Hint'), h('span', null, hint)));
      ed.setMarks(errorLines(g.compile.stderr, ''));
      setPane('cases', box); setPane('diag', h('div', { class: 'pad' }, logBlock(g.compile.stderr, (l) => ed.jumpTo(l))));
      resTabs.setBadge('diag', '!', 'bad');
      status.className = 'ch-status bad'; status.textContent = '✖ Compile error'; S.noteStat('runs'); S.save(); setBusy(false); return;
    }
    if (g.compile && (g.compile.stderr || '').trim()) { setPane('diag', h('div', { class: 'pad' }, h('h5', null, 'Compiler warnings'), logBlock(g.compile.stderr, (l) => ed.jumpTo(l)))); resTabs.setBadge('diag', '!', 'warn'); }
    box.appendChild(h('div', { class: 'score' }, h('b', null, g.ok ? '🎉 Correct!' : `${g.passed} / ${g.total} checks passed`), bar(g.total ? (g.passed / g.total) * 100 : 0, g.ok ? 'good' : '')));
    for (const v of g.violations || []) box.appendChild(h('div', { class: 'run-status bad' }, h('b', null, '🚫 ' + v)));
    for (const c of g.cases || []) {
      const body = [h('b', null, c.name)];
      if (HAS_ARGS && (c.args && c.args.length || c.stdin)) body.push(h('div', { class: 'case-msg' }, [c.args && c.args.length ? `args: ${c.args.join(' ')}` : '', c.stdin ? `stdin: ${JSON.stringify(c.stdin)}` : ''].filter(Boolean).join('   ')));
      if (c.expected != null) body.push(h('div', { class: 'io-grid two' },
        h('div', null, h('small', null, 'Expected'), h('pre', null, shown(c.expected))),
        h('div', null, h('small', null, 'Your output'), h('pre', { class: c.pass ? '' : 'bad' }, c.timedOut ? '(timed out)' : shown(c.got)))));
      if (c.note) body.push(h('div', { class: 'case-msg' }, c.note));
      for (const f of c.files || []) body.push(h('div', { class: 'case-msg ' + (f.ok ? '' : 'bad') }, `${f.ok ? '✓' : '✗'} file ${f.path}: ` + (f.ok ? 'as expected' : `expected ${JSON.stringify(f.expected)}, found ${JSON.stringify(f.got)}`)));
      if (c.expectedStatus != null && c.exitCode !== c.expectedStatus) body.push(h('div', { class: 'case-msg bad' }, `exit status was ${c.exitCode}, expected ${c.expectedStatus}`));
      if (!c.pass && c.stderr && c.stderr.trim()) body.push(h('details', { class: 'stderr', open: true }, h('summary', null, 'stderr'), h('pre', { class: 'log' }, c.stderr.trim().slice(0, 1500))));
      box.appendChild(h('div', { class: 'case io ' + (c.pass ? 'pass' : 'fail') }, h('span', { class: 'case-icon' }, c.pass ? '✓' : '✗'), h('div', { class: 'case-body' }, body)));
    }
    setPane('cases', box);
    const anyErr = (g.cases || []).some((c) => c.stderr && c.stderr.trim());
    resTabs.setBadge('diag', anyErr && !g.ok ? '!' : '', 'warn');
    status.className = 'ch-status ' + (g.ok ? 'good' : 'bad'); status.textContent = g.ok ? `✓ ${g.passed}/${g.total}` : `✖ ${g.passed}/${g.total}`;
    S.noteStat('runs'); S.save();
    if (g.ok) onPass();
    setBusy(false);
  }

  // ---------- io kind ----------
  async function runPlain() {
    if (SERVER) return runServerOnce();
    if (busy) return;
    setBusy(true); ed.clearMarks(); resTabs.select('run');
    const out = h('div', { class: 'pad' }, spinner());
    setPane('run', out);
    try {
      const res = await runCode({ code: ed.getValue(), stdin: stdinBox.value + '\n', sanitize: S.state.settings.sanitize });
      const box = h('div', { class: 'pad' });
      const info = renderRunInto(box, res, { onJump: (l) => ed.jumpTo(l) });
      trackRun(info); badgeDiag(res); setPane('diag', diagPane(res));
      ed.setMarks(errorLines(res.compile.stderr, res.run && res.run.stderr));
      setPane('run', box);
      status.className = 'ch-status ' + (info.kind === 'ok' ? 'good' : 'bad'); status.textContent = info.kind === 'ok' ? '✓ Ran' : '✖ ' + info.kind.replace('_', ' ');
    } catch (e) { setPane('run', h('div', { class: 'pad run-status bad' }, h('b', null, e.message))); status.textContent = ''; }
    setBusy(false);
  }

  async function checkCases() {
    if (busy) return;
    setBusy(true); ed.clearMarks(); resTabs.select('cases');
    setPane('cases', h('div', { class: 'pad' }, spinner('Running all cases…')));
    const list = h('div', { class: 'pad' });
    let passed = 0, compileFail = null, lastRes = null;
    try {
      for (const [i, c] of ch.cases.entries()) {
        const res = await runCode({ code: ed.getValue(), stdin: c.stdin, sanitize: S.state.settings.sanitize, leaks: false, timeoutMs: 6000 });
        lastRes = res;
        if (!res.compile.ok) { compileFail = res; break; }
        const got = normalizeIO(res.run.stdout), exp = normalizeIO(c.stdout);
        const ok = got === exp && res.run.exitCode === 0 && !res.run.timedOut;
        if (ok) passed++;
        list.appendChild(h('div', { class: 'case io ' + (ok ? 'pass' : 'fail') }, h('span', { class: 'case-icon' }, ok ? '✓' : '✗'),
          h('div', { class: 'case-body' }, h('b', null, `Case ${i + 1}`),
            h('div', { class: 'io-grid' },
              h('div', null, h('small', null, 'Input'), h('pre', null, c.stdin.trim() || '(none)')),
              h('div', null, h('small', null, 'Expected'), h('pre', null, exp)),
              h('div', null, h('small', null, 'Your output'), h('pre', { class: ok ? '' : 'bad' }, got || (res.run.timedOut ? '(timed out)' : '(nothing)')))),
            !ok && res.run.exitCode !== 0 && !res.run.timedOut ? h('div', { class: 'case-msg' }, `Exited with code ${res.run.exitCode}: see Diagnostics.`) : null)));
      }
    } catch (e) { setPane('cases', h('div', { class: 'pad run-status bad' }, h('b', null, e.message))); setBusy(false); status.textContent = ''; return; }
    if (lastRes) { badgeDiag(lastRes); setPane('diag', diagPane(lastRes)); ed.setMarks(errorLines(lastRes.compile.stderr, lastRes.run && lastRes.run.stderr)); trackRun(classify(lastRes)); }
    if (compileFail) {
      setPane('cases', h('div', { class: 'pad' }, h('div', { class: 'run-status bad' }, h('b', null, '✖ Compile error')), logBlock(compileFail.compile.stderr, (l) => ed.jumpTo(l))));
      status.className = 'ch-status bad'; status.textContent = '✖ Compile error'; setBusy(false); return;
    }
    const all = passed === ch.cases.length;
    list.prepend(h('div', { class: 'score' }, h('b', null, all ? '🎉 All cases passed!' : `${passed} / ${ch.cases.length} cases passed`), bar((passed / ch.cases.length) * 100, all ? 'good' : '')));
    setPane('cases', list);
    status.className = 'ch-status ' + (all ? 'good' : 'bad'); status.textContent = all ? `✓ ${passed}/${ch.cases.length} passed` : `✖ ${passed}/${ch.cases.length} passed`;
    if (all) onPass();
    setBusy(false);
  }

  // ---------- success ----------
  function onPass() {
    const award = P.solve(type, id, baseXp);
    updateTabBadges();
    if (!award) { toast({ title: 'All tests pass', text: 'Already solved. No extra XP, but great for practice!', emoji: '✅', ms: 2600 }); return; }
    confetti(1);
    const actions = [{ label: 'Keep tinkering', kind: 'ghost' }, { label: 'See solution', kind: 'ghost', onClick: () => leftTabs.select('solution') }];
    if (nextLink) actions.push({ label: nextLink.label, kind: 'primary', onClick: () => { if (nextLink.onClick) nextLink.onClick(); else location.hash = nextLink.href; } });
    modal({
      title: 'Challenge complete!', emoji: '🏆', actions,
      body: h('div', { class: 'win' }, h('div', { class: 'xp-tag big' }, `+${award.xp} XP`), h('ul', { class: 'win-notes' }, award.notes.map((n) => h('li', null, n)))),
    });
    renderLeft(leftTabs.current());
    if (onSolved) onSolved(award);
  }

  renderLeft('task');
  updateTabBadges();
  const el = h('div', { class: 'split' }, left, right);
  el.cleanup = () => {};
  return el;
}
