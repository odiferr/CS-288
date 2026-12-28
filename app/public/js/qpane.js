// Right-hand pane for the exercise kinds that have no code editor: short, trace, order and gdb.
// Everything here is graded in the browser (answers ship with the lesson, like the quizzes); gdb has a live batch box.
import { h, clear, shuffle } from './dom.js';
import { md } from './markdown.js';
import { staticCode } from './editor.js';
import { runCode } from './api.js';
import { runnableBlock } from './runnable.js';
import { checkPart, exerciseParts } from './answers.js';
import { spinner, bar } from './ui.js';

/** trace exercises are C by default; `lang: bash` or `lang: shell` in @@ spec traces a script or command line instead */
const traceLang = (ch) => ((ch.spec && ch.spec.lang) || 'c').toLowerCase();
const DEFAULT_GDB = 'break main\nrun\nnext\ninfo locals';

/** ch: the exercise; callbacks: onPass() once everything is right, isSolved() -> bool */
export function questionPane({ ch, onPass, isSolved = () => false }) {
  const root = h('div', { class: 'qpane' });
  if (ch.kind === 'order') root.appendChild(orderPane(ch, onPass));
  else root.appendChild(typedPane(ch, onPass, isSolved));
  return root;
}

// ---------- short / trace / gdb ----------
function typedPane(ch, onPass, isSolved) {
  const parts = exerciseParts(ch);
  const box = h('div', { class: 'qbox' });
  const inputs = [];
  const verdicts = [];
  const status = h('div', { class: 'qstatus' });

  if (ch.kind === 'trace') {
    box.appendChild(h('h5', null, ch.spec && ch.spec.lang && ch.spec.lang !== 'c' ? 'Work out the output by hand' : 'Trace this code by hand'));
    if (ch.spec && ch.spec.fixture) box.appendChild(h('p', { class: 'muted small' }, `Runs inside the "${ch.spec.fixture}" fixture folder (the Files view of the lesson shows what is in it).`));
    box.appendChild(staticCode(ch.code, traceLang(ch) === 'c' ? 'c' : 'bash'));
  }
  if (ch.kind === 'gdb') box.appendChild(gdbBox(ch));

  parts.forEach((p, i) => {
    const multi = ch.kind === 'trace' && p.expected != null;
    const rows = multi ? Math.max(3, String(p.expected).split('\n').length + 1) : 1;
    const input = multi || p.rows
      ? h('textarea', { class: 'qin mono', rows, placeholder: 'Type the exact output, line by line', spellcheck: false })
      : h('input', { class: 'qin', type: 'text', placeholder: ch.kind === 'gdb' ? 'Your answer' : 'Type your answer', spellcheck: false, autocomplete: 'off' });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !(multi && !e.ctrlKey && !e.metaKey)) { e.preventDefault(); check(); } });
    const verdict = h('div', { class: 'qverdict', hidden: true });
    inputs.push(input); verdicts.push(verdict);
    box.appendChild(h('div', { class: 'qpart' }, p.q ? h('div', { class: 'qtext' }, parts.length > 1 ? h('b', { class: 'qnum' }, `${i + 1}. `) : null, md(p.q)) : null, input, verdict));
  });

  const checkBtn = h('button', { class: 'btn success', type: 'button', onclick: check }, '✔ Check answers');
  box.appendChild(h('div', { class: 'qactions' }, checkBtn, status));
  const after = h('div', { class: 'qafter' });
  box.appendChild(after);

  function showRunIt() {
    if (ch.kind !== 'trace' || after.firstChild) return;
    const sp = ch.spec || {};
    after.appendChild(h('details', { class: 'quiz-run', open: true }, h('summary', null, '▶ Run the code and compare with your answer'),
      runnableBlock(ch.code, { kind: traceLang(ch), fixture: sp.fixture, net: sp.net, args: sp.args, stdin: sp.stdin, flags: sp.flags, runner: sp.runner })));
  }
  if (isSolved()) showRunIt();

  function check() {
    let right = 0;
    parts.forEach((p, i) => {
      const val = inputs[i].value;
      const ok = val.trim() !== '' && checkPart(p, val);
      if (ok) right++;
      inputs[i].classList.toggle('good', ok); inputs[i].classList.toggle('bad', !ok && val.trim() !== '');
      verdicts[i].hidden = false;
      clear(verdicts[i]);
      verdicts[i].className = 'qverdict ' + (ok ? 'good' : 'bad');
      if (ok) { verdicts[i].appendChild(h('b', null, '✓ Correct')); if (p.why) verdicts[i].appendChild(md(p.why)); }
      else verdicts[i].appendChild(h('b', null, val.trim() === '' ? 'Type an answer first.' : '✗ Not quite. Check the exact wording or number, then try again.'));
    });
    const all = right === parts.length;
    status.className = 'qstatus ' + (all ? 'good' : 'bad');
    clear(status);
    status.append(h('b', null, all ? '🎉 All correct!' : `${right} / ${parts.length} correct`), bar((right / parts.length) * 100, all ? 'good' : ''));
    if (all) { showRunIt(); onPass(); }
  }
  return box;
}

// ---------- gdb: the live batch box ----------
function gdbBox(ch) {
  const cmds = h('textarea', { class: 'qin mono', rows: 5, spellcheck: false, value: (ch.spec && ch.spec.commands ? ch.spec.commands.replace(/;\s*/g, '\n') : DEFAULT_GDB) });
  const out = h('div', { class: 'qgdb-out' }, h('p', { class: 'muted small' }, 'Press Run to start a real gdb session with these commands. Each line is one gdb command; they run in order.'));
  const btn = h('button', { class: 'btn primary sm', type: 'button', onclick: run }, '▶ Run in gdb');
  let busy = false;
  async function run() {
    if (busy) return;
    busy = true; btn.disabled = true; clear(out); out.appendChild(spinner('Compiling with -g and starting gdb…'));
    try {
      const res = await runCode({ kind: 'gdb', code: ch.program, commands: cmds.value, flags: ch.spec && ch.spec.flags, timeoutMs: 12000 });
      clear(out);
      if (!res.compile.ok) { out.appendChild(h('div', { class: 'run-status bad' }, h('b', null, '✖ The program does not compile'))); out.appendChild(h('pre', { class: 'log' }, res.compile.stderr)); }
      else {
        out.appendChild(h('pre', { class: 'log gdb-transcript' }, (res.run.stdout || '').trimEnd() || '(gdb printed nothing)'));
        if (res.run.timedOut) out.appendChild(h('div', { class: 'run-status bad' }, h('b', null, '⏱ gdb timed out (does the program wait for input?)')));
      }
    } catch (e) { clear(out); out.appendChild(h('div', { class: 'run-status bad' }, h('b', null, e.message))); }
    busy = false; btn.disabled = false;
  }
  return h('div', { class: 'gdbbox' },
    h('h5', null, 'Program (compiled with -g -O0)'), staticCode(ch.program, 'c'),
    h('h5', null, 'Explore with gdb'), cmds, h('div', { class: 'qactions' }, btn, h('span', { class: 'muted small' }, 'Addresses are the same on every run: gdb turns ASLR off.')), out,
    h('h5', null, 'Questions'));
}

// ---------- order ----------
function orderPane(ch, onPass) {
  const solution = ch.lines;
  let order = shuffle(solution.map((_, i) => i));
  for (let t = 0; t < 20 && new Set(solution).size === solution.length && order.every((v, i) => v === i); t++) order = shuffle(order);
  const list = h('ol', { class: 'order-list' });
  const status = h('div', { class: 'qstatus' });
  let dragFrom = null;

  function paint(marks) {
    clear(list);
    order.forEach((src, pos) => {
      const cls = 'order-item' + (marks ? (solution[pos] === solution[src] ? ' good' : ' bad') : '');
      const li = h('li', { class: cls, draggable: 'true' },
        h('span', { class: 'order-grip', 'aria-hidden': 'true' }, '⋮⋮'),
        h('code', { class: 'order-text' }, solution[src]),
        h('span', { class: 'order-btns' },
          h('button', { class: 'btn ghost sm', type: 'button', 'aria-label': 'Move up', disabled: pos === 0, onclick: () => move(pos, pos - 1) }, '▲'),
          h('button', { class: 'btn ghost sm', type: 'button', 'aria-label': 'Move down', disabled: pos === order.length - 1, onclick: () => move(pos, pos + 1) }, '▼')));
      li.addEventListener('dragstart', (e) => { dragFrom = pos; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(pos)); } catch { /* old browsers */ } li.classList.add('dragging'); });
      li.addEventListener('dragend', () => { li.classList.remove('dragging'); dragFrom = null; });
      li.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; });
      li.addEventListener('drop', (e) => { e.preventDefault(); if (dragFrom != null && dragFrom !== pos) move(dragFrom, pos); });
      list.appendChild(li);
    });
  }
  function move(from, to) {
    if (to < 0 || to >= order.length) return;
    const [x] = order.splice(from, 1); order.splice(to, 0, x);
    clear(status); status.className = 'qstatus'; paint(false);
  }
  function check() {
    const right = order.filter((src, pos) => solution[pos] === solution[src]).length;
    const all = right === solution.length;
    paint(true);
    clear(status); status.className = 'qstatus ' + (all ? 'good' : 'bad');
    status.append(h('b', null, all ? '🎉 Perfect order!' : `${right} / ${solution.length} lines in the right place`), bar((right / solution.length) * 100, all ? 'good' : ''));
    if (all) onPass();
  }
  paint(false);
  return h('div', { class: 'qbox' },
    h('p', { class: 'muted small' }, 'Drag the lines, or use the arrow buttons, until the program reads correctly from top to bottom.'),
    list, h('div', { class: 'qactions' }, h('button', { class: 'btn success', type: 'button', onclick: check }, '✔ Check order'), status));
}
