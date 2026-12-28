// Inline "try it" playgrounds used inside lessons: C programs, bash scripts, single shell commands and gdb sessions.
//   ~~~c run                      plain C, fast host runner
//   ~~~c run args="a b" fixture=x flags="-pthread" runner=mpi:4     C program in the sandbox (files, arguments, MPI, valgrind)
//   ~~~bash run / ~~~shell run    sandboxed script / one-liner
//   ~~~gdb run                    C source, then a line `--- gdb` and the gdb commands to run (batch session, real gdb)
import { h, clear } from './dom.js';
import { CodeEditor } from './editor.js';
import { runCode, fixtureFiles } from './api.js';
import * as S from './store.js';
import { renderRunInto, trackRun, errorLines, logBlock } from './results.js';
import { spinner } from './ui.js';

const TITLES = {
  c: '⚡ Live C · edit me, then run', csb: '⚡ Live C · compiled and run in a sandbox', bash: '🐚 Live bash script · runs in a sandbox',
  shell: '🐚 Live shell · one command, runs in a sandbox', gdb: '🐞 Live gdb session · real gdb, in a sandbox',
};
const DEFAULT_GDB = 'break main\nrun\nnext\ninfo locals';

/** gdb blocks hold the C source, then `--- gdb`, then the commands */
export function splitGdb(code) {
  const m = String(code).match(/^([\s\S]*?)\n--- gdb[ \t]*\n([\s\S]*)$/);
  return m ? { src: m[1], cmds: m[2].trim() } : { src: String(code), cmds: DEFAULT_GDB };
}

/** opts: { kind:'c'|'bash'|'shell'|'gdb', stdin, args, fixture, flags, runner, sanitize } */
export function runnableBlock(code, opts = {}) {
  const kind = opts.kind || 'c';
  const gdb = kind === 'gdb' ? splitGdb(code) : null;
  if (gdb) code = gdb.src;
  // plain `~~~c run` uses the fast host runner; asking for args, flags, files or a runner moves it into the sandbox
  const cSandbox = kind === 'c' && !!(opts.args != null || opts.flags || opts.fixture || opts.runner);
  const sandboxed = kind !== 'c' || cSandbox;
  const isC = kind === 'c' || kind === 'gdb';
  let busy = false;
  const out = h('div', { class: 'rb-out' });
  const needsInput = kind === 'c' ? /scanf|fgets|getchar|getline|fread|\bgets\(/.test(code) : kind === 'bash' ? /\bread\b|\bcat\b\s*(?:$|[|<])/m.test(code) || !!opts.stdin : kind === 'gdb' ? false : !!opts.stdin;
  const stdinBox = needsInput ? h('textarea', { class: 'rb-stdin', rows: 2, placeholder: 'Program input (stdin)', value: opts.stdin ? String(opts.stdin).replace(/\\n/g, '\n') : '' }) : null;
  const argsBox = kind !== 'shell' && kind !== 'gdb' && sandboxed && (opts.args != null || kind === 'bash') ? h('input', { class: 'rb-args', type: 'text', placeholder: 'Command-line arguments', value: opts.args || '', spellcheck: false }) : null;
  const gdbBox = gdb ? h('textarea', { class: 'rb-stdin rb-gdb', rows: Math.min(8, gdb.cmds.split('\n').length + 1), spellcheck: false, 'aria-label': 'gdb commands', value: gdb.cmds }) : null;
  const ed = new CodeEditor({ value: code, lang: isC ? 'c' : 'bash', autoHeight: true, maxHeight: 440, minLines: kind === 'shell' ? 1 : 4, onRun: run });
  const runBtn = h('button', { class: 'btn primary sm', type: 'button', onclick: run }, kind === 'gdb' ? '▶ Run in gdb' : '▶ Run');
  const resetBtn = h('button', { class: 'btn ghost sm', type: 'button', title: 'Restore the original code', onclick: () => { ed.setValue(code); if (gdbBox) gdbBox.value = gdb.cmds; clear(out); } }, '↺ Reset');
  const filesBtn = opts.fixture ? h('button', { class: 'btn ghost sm', type: 'button', onclick: showFiles }, '📂 Files') : null;
  const runner = opts.runner || 'native';
  let title = kind === 'c' ? (cSandbox ? (runner.startsWith('mpi') ? `🧩 Live MPI program · ${runner.split(':')[1] || 4} processes, sandboxed` : runner === 'valgrind' ? '🔍 Live C · run under valgrind, sandboxed' : TITLES.csb) : TITLES.c) : TITLES[kind];
  if (opts.net === 'mock') title += ' · 🌐 mock.local:8080 online';

  async function showFiles() {
    clear(out); out.appendChild(spinner('Loading the files this runs against…'));
    try {
      const tree = await fixtureFiles(opts.fixture);
      clear(out);
      out.appendChild(h('div', { class: 'fixture' }, h('p', { class: 'muted small' }, 'Your code runs in a fresh copy of these files:'),
        Object.entries(tree).sort((a, b) => a[0].localeCompare(b[0])).map(([p, f]) => f.dir ? h('div', { class: 'fx-dir' }, '📁 ' + p + '/')
          : h('details', { class: 'fx-file' }, h('summary', null, `📄 ${p}`, h('small', null, ` ${f.size} bytes`)), f.binary ? h('em', null, '(binary)') : h('pre', null, f.text === '' ? '(empty file)' : f.text)))));
    } catch (e) { clear(out); out.appendChild(h('div', { class: 'run-status bad' }, h('b', null, e.message))); }
  }

  async function run() {
    if (busy) return;
    busy = true; runBtn.disabled = true; ed.clearMarks();
    clear(out); out.appendChild(spinner(sandboxed ? (isC ? 'Compiling and running in the sandbox…' : 'Running in the sandbox…') : 'Compiling…'));
    try {
      const stdin = stdinBox ? (isC ? stdinBox.value + '\n' : stdinBox.value.endsWith('\n') ? stdinBox.value : stdinBox.value + '\n') : '';
      let res;
      if (kind === 'gdb') res = await runCode({ kind: 'gdb', code: ed.getValue(), commands: gdbBox.value, flags: opts.flags, timeoutMs: 12000 });
      else if (kind === 'c') res = await runCode({ code: ed.getValue(), stdin, sanitize: S.state.settings.sanitize, flags: opts.flags, ...(cSandbox ? { kind: 'c-prog', args: argsBox ? argsBox.value : '', fixture: opts.fixture, runner: opts.runner, timeoutMs: 15000 } : {}) });
      else res = await runCode({ kind, code: ed.getValue(), stdin, args: argsBox ? argsBox.value : '', fixture: opts.fixture, net: opts.net, timeoutMs: 10000 });

      if (kind === 'gdb') {
        clear(out);
        if (!res.compile.ok) { out.appendChild(h('div', { class: 'run-status bad' }, h('b', null, '✖ Compile error'))); out.appendChild(logBlock(res.compile.stderr, (l) => ed.jumpTo(l))); ed.setMarks(errorLines(res.compile.stderr, '')); }
        else out.appendChild(h('pre', { class: 'log gdb-transcript' }, (res.run.stdout || '').trimEnd() || '(gdb printed nothing)'));
        return;
      }
      const info = renderRunInto(out, res, { onJump: (l) => ed.jumpTo(l) });
      if (isC) ed.setMarks(errorLines(res.compile.stderr, res.run && res.run.stderr));
      trackRun(info);
    } catch (e) {
      clear(out); out.appendChild(h('div', { class: 'run-status bad' }, h('b', null, e.message)));
    } finally { busy = false; runBtn.disabled = false; }
  }

  return h('div', { class: 'rb' + (sandboxed ? ' rb-sandbox' : '') },
    h('div', { class: 'rb-bar' }, h('span', { class: 'rb-title' }, title), h('div', { class: 'rb-actions' }, filesBtn, resetBtn, runBtn)),
    ed.el, gdbBox ? h('div', { class: 'rb-gdb-label muted small' }, 'gdb commands (one per line):') : null, gdbBox, argsBox, stdinBox, out);
}
