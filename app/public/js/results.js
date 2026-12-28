// Rendering of compile/run results, with a friendly "what does this mean?" for sanitizer reports.
import { h, esc, clear } from './dom.js';
import * as S from './store.js';

const EXPLAIN = [
  [/heap-buffer-overflow/, '🧱 Heap buffer overflow', 'You read or wrote past the end of a malloc\'d block. C will not stop you, but AddressSanitizer does. Check your loop bounds (`<` vs `<=`) and your allocation size.'],
  [/stack-buffer-overflow/, '🧱 Stack buffer overflow', 'You went past the end of a local array. C does not check, so it silently tramples the stack.'],
  [/global-buffer-overflow/, '🧱 Global buffer overflow', 'You indexed past the end of a global or static array.'],
  [/heap-use-after-free/, '👻 Use after free', 'You used memory after calling free() on it. The pointer still holds the old address (a dangling pointer), but the memory is no longer yours.'],
  [/stack-use-after-(return|scope)/, '👻 Use of a dead stack variable', 'You kept a pointer to a local variable after its function returned (or its block ended). Return malloc\'d memory instead.'],
  [/attempting double-free|double-free/, '🔁 Double free', 'free() was called twice on the same pointer. Set pointers to NULL after freeing to make this harmless.'],
  [/attempting free on address which was not malloc/, '🚫 Bad free', 'You called free() on something that was not returned by malloc (a stack address, a string literal, or the middle of a block).'],
  [/SEGV on unknown address 0x0000000000|null pointer|null-pointer/, '🕳️ Null pointer dereference', 'You dereferenced NULL. Check that malloc succeeded and that your pointer was actually initialised before using it.'],
  [/SEGV|segmentation/i, '💥 Segmentation fault', 'You touched memory that is not yours: a wild/uninitialised pointer, an out-of-range index, or runaway recursion (stack overflow).'],
  [/stack-overflow/, '📚 Stack overflow', 'Recursion went too deep (or a local array was huge). Check your base case, or use an iterative approach / heap memory.'],
  [/LeakSanitizer|detected memory leaks/, '🚰 Memory leak', 'You malloc\'d memory and never freed it. For a short program it is harmless, but in a long-running one it adds up. Every malloc needs exactly one free.'],
  [/signed integer overflow/, '🔢 Signed integer overflow', 'Signed overflow is undefined behaviour in C: the program may do anything. Use a wider type like `long long`, or check before you add.'],
  [/division by zero/, '➗ Division by zero', 'Integer division by zero is undefined behaviour in C; it usually crashes with SIGFPE.'],
  [/out of bounds/, '📏 Index out of bounds', 'You indexed an array outside its declared size. C does no bounds checking, so UBSan is your friend.'],
  [/shift exponent/, '⬅️ Bad shift', 'Shifting by a negative amount or by >= the type\'s bit-width is undefined behaviour.'],
  [/misaligned address/, '🧲 Misaligned access', 'A pointer was not aligned correctly for its type.'],
  [/runtime error: .*(null pointer|member access within null)/, '🕳️ Null pointer dereference', 'You used a NULL pointer.'],
  [/runtime error/, '⚠️ Undefined behaviour', 'UBSan caught something the C standard calls undefined behaviour. The program may do anything, so treat this as a real bug.'],
  [/AddressSanitizer/, '🛡️ AddressSanitizer report', 'ASan found a memory error. Read the first stack frame that mentions your file (solution.c / main.c) to find the line.'],
];

export function explain(stderr) {
  const out = [], seen = new Set();
  for (const [re, title, text] of EXPLAIN) {
    if (re.test(stderr) && !seen.has(title)) { seen.add(title); out.push({ title, text }); if (out.length >= 2) break; }
  }
  return out;
}

const LOC = /(^|[\s(])((?:main|solution|tests)\.c):(\d+)(?::(\d+))?/g;

/** Colourise a gcc / sanitizer log; file:line references become clickable (for solution/main files). */
export function logHtml(text) {
  return esc(text)
    .replace(/\b(error|fatal error):/g, '<b class="lg-err">$1:</b>')
    .replace(/\bwarning:/g, '<b class="lg-warn">warning:</b>')
    .replace(/\bnote:/g, '<b class="lg-note">note:</b>')
    .replace(/(ERROR: (?:Address|Leak)Sanitizer[^\n]*|runtime error:[^\n]*)/g, '<b class="lg-err">$1</b>')
    .replace(LOC, (m, pre, file, line, col) =>
      file === 'tests.c' ? `${pre}<span class="lg-hidden">${file}:${line}</span>`
        : `${pre}<a href="#" class="lg-loc" data-line="${line}">${file}:${line}${col ? ':' + col : ''}</a>`);
}

export function errorLines(...texts) {
  const err = new Set(), warn = new Set();
  for (const t of texts) {
    let framed = false; // only the first stack frame inside user code is interesting
    for (const line of (t || '').split('\n')) {
      const m = line.match(/(?:main|solution)\.c:(\d+):\d+: (error|fatal error|warning|runtime error)/);
      if (m) { (m[2] === 'warning' ? warn : err).add(Number(m[1])); continue; }
      const f = line.match(/^\s*#\d+ .*?(?:main|solution)\.c:(\d+)/);
      if (f && !framed) { err.add(Number(f[1])); framed = true; }
    }
  }
  return { err: [...err], warn: [...warn] };
}

export function logBlock(text, onJump) {
  const pre = h('pre', { class: 'log', html: logHtml(text) });
  pre.addEventListener('click', (e) => {
    const a = e.target.closest('a.lg-loc');
    if (a) { e.preventDefault(); onJump && onJump(Number(a.dataset.line)); }
  });
  return pre;
}

export function friendlyCompileHint(stderr) {
  if (/redefinition of ['‘]?main|multiple definition of ['‘]?main/.test(stderr)) return 'The tests already provide their own main(). Delete yours and keep just the function(s) the task asks for.';
  if (/implicit declaration of function/.test(stderr)) return 'You called a function the compiler has not seen yet. Add the right #include, or declare the function above where you use it.';
  if (/undefined reference to/.test(stderr)) return 'The linker could not find a function you call. Did you forget to define it, or misspell its name?';
  if (/expected ['‘]?;/.test(stderr)) return 'A missing semicolon (or a typo on the line just above the reported one).';
  return null;
}

/** Classify a /api/run response into something the game cares about. */
export function classify(res) {
  if (!res.compile.ok) return { kind: 'compile_error' };
  const r = res.run;
  const se = r.stderr || '';
  const info = { kind: 'ok', sanitizer: /Sanitizer|runtime error:/.test(se), leak: /LeakSanitizer/.test(se), crash: false };
  if (r.timedOut) info.kind = 'timeout';
  else if (r.signal || /SEGV|AddressSanitizer: stack-overflow/.test(se)) { info.kind = 'crash'; info.crash = /SIGSEGV|SEGV/.test(String(r.signal) + se); }
  else if (info.sanitizer) info.kind = 'sanitizer';
  else if (r.exitCode !== 0) info.kind = 'nonzero';
  return info;
}

export function trackRun(info) {
  S.noteStat('runs');
  if (info.kind === 'compile_error') S.noteStat('compileErrors');
  if (info.crash) S.noteStat('crashes');
  if (info.sanitizer) S.noteStat('sanitizer');
  if (info.leak) S.noteStat('leaks');
  S.save(); // emits 'change' so achievements get re-checked
}

export function statusLine(res, info) {
  const r = res.run;
  if (info.kind === 'compile_error') return { cls: 'bad', text: '✖ Compile error', sub: '' };
  if (info.kind === 'timeout') return { cls: 'bad', text: '⏱ Time limit exceeded', sub: `${(r.ms / 1000).toFixed(1)}s` };
  if (info.kind === 'crash') return { cls: 'bad', text: `💥 Crashed${r.signal ? ' (' + r.signal + ')' : ''}`, sub: `${r.ms}ms` };
  if (info.kind === 'sanitizer') return { cls: 'warn', text: '🛡️ Sanitizer caught a bug', sub: `exit ${r.exitCode} · ${r.ms}ms` };
  if (info.kind === 'nonzero') return { cls: 'warn', text: `Exited with code ${r.exitCode}`, sub: `${r.ms}ms` };
  return { cls: 'good', text: '✓ Ran successfully', sub: `exit 0 · ${r.ms}ms` };
}

/** Plain program output renderer (used by runnable snippets & the playground). */
export function renderRunInto(el, res, { onJump } = {}) {
  clear(el);
  const info = classify(res);
  const st = statusLine(res, info);
  el.appendChild(h('div', { class: `run-status ${st.cls}` }, h('b', null, st.text), st.sub ? h('span', null, st.sub) : null,
    res.sanitized === false && (!res.kind || res.kind === 'c') ? h('span', { class: 'chip' }, 'sanitizers off') : null));
  if (!res.compile.ok) {
    el.appendChild(logBlock(res.compile.stderr, onJump));
    const hint = friendlyCompileHint(res.compile.stderr);
    if (hint) el.appendChild(h('div', { class: 'explain' }, h('b', null, '💡 Hint'), h('span', null, hint)));
    return info;
  }
  if (res.compile.stderr.trim()) el.appendChild(h('details', { class: 'warnbox', open: true }, h('summary', null, '⚠ Compiler warnings'), logBlock(res.compile.stderr, onJump)));
  const r = res.run;
  if (r.stdout) el.appendChild(h('pre', { class: 'stdout' }, r.stdout + (r.truncated ? '\n… output truncated …' : '')));
  else if (info.kind === 'ok') el.appendChild(h('div', { class: 'muted small' }, '(no output)'));
  if (r.stderr.trim()) {
    for (const ex of explain(r.stderr)) el.appendChild(h('div', { class: 'explain' }, h('b', null, ex.title), h('span', { html: esc(ex.text).replace(/`([^`]+)`/g, '<code>$1</code>') })));
    el.appendChild(h('details', { class: 'stderr', open: info.kind !== 'ok' }, h('summary', null, 'stderr / sanitizer report'), logBlock(r.stderr, onJump)));
  }
  return info;
}
