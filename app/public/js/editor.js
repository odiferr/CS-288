// A small dependency-free code editor: transparent <textarea> on top of a highlighted <pre>.
import { h, esc } from './dom.js';

const C_KW = new Set('auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while _Bool _Static_assert _Alignof'.split(' '));
const C_TYPES = new Set('int char short long float double void unsigned signed bool size_t ssize_t ptrdiff_t FILE int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t uintptr_t intptr_t ListNode TreeNode'.split(' '));
const C_CONST = new Set('NULL true false EOF INT_MAX INT_MIN UINT_MAX LLONG_MAX LLONG_MIN LONG_MAX LONG_MIN RAND_MAX CHAR_BIT SIZE_MAX stdin stdout stderr NIL'.split(' '));
const R_KW = new Set('as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while'.split(' '));
const R_TYPES = new Set('i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str String Vec Option Result Box Rc HashMap'.split(' '));
const R_CONST = new Set(['true', 'false', 'None', 'Some', 'Ok', 'Err']);

const B_KW = new Set('if then else elif fi for while until do done case esac in function select return exit break continue local declare export readonly unset shift eval exec source time'.split(' '));
const B_CMD = new Set('echo printf read cd pwd ls cat cp mv rm mkdir rmdir touch chmod chown ln find grep egrep sed awk cut sort uniq tr wc head tail paste tee diff basename dirname xargs test true false expr date sleep kill ps man which type set trap wait getopts mapfile'.split(' '));
const RE_B = /(?<com>(?:^|(?<=\s))#[^\n]*)|(?<str>"(?:\\.|[^"\\])*"?|'[^']*'?)|(?<var>\$(?:\{[^}\n]*\}?|\(\(?|[A-Za-z_]\w*|[0-9@#?*!$-]))|(?<num>\b\d+\b)|(?<opt>(?<=\s)--?[A-Za-z][\w-]*)|(?<id>[A-Za-z_][\w.-]*)/gm;
const RE_C = /(?<com>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<pp>^[ \t]*#[ \t]*[a-z]+)|(?<hdr><[A-Za-z0-9_./]+\.h>)|(?<str>"(?:\\.|[^"\\\n])*"?)|(?<chr>'(?:\\.|[^'\\\n])*'?)|(?<num>\b0[xX][0-9a-fA-F]+[uUlL]*\b|\b\d+\.?\d*(?:[eE][+-]?\d+)?[uUlLfF]*\b)|(?<id>[A-Za-z_]\w*)/gm;
const RE_R = /(?<com>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<str>"(?:\\.|[^"\\])*"?)|(?<chr>'(?:\\.|[^'\\\n])'|'[a-zA-Z_]\w*)|(?<num>\b\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?(?:[iuf]\d+|usize|isize)?\b)|(?<id>[A-Za-z_]\w*!?)/gm;

function tokenize(src, lang) {
  const re = lang === 'rust' ? RE_R : lang === 'bash' ? RE_B : RE_C;
  const KW = lang === 'rust' ? R_KW : lang === 'bash' ? B_KW : C_KW, TY = lang === 'rust' ? R_TYPES : lang === 'bash' ? B_CMD : C_TYPES, CO = lang === 'rust' ? R_CONST : C_CONST;
  const out = [];
  let last = 0, m;
  re.lastIndex = 0;
  while ((m = re.exec(src))) {
    if (m[0] === '') { re.lastIndex++; continue; }
    if (m.index > last) out.push([null, src.slice(last, m.index)]);
    const g = m.groups;
    let cls = null;
    if (g.com) cls = 'com';
    else if (g.pp) cls = 'pp';
    else if (g.hdr) cls = 'str';
    else if (g.str) cls = 'str';
    else if (g.chr) cls = 'str';
    else if (g.num) cls = 'num';
    else if (g.var) cls = 'co';
    else if (g.opt) cls = 'num';
    else if (g.id) {
      const w = g.id;
      if (KW.has(w)) cls = 'kw';
      else if (TY.has(w)) cls = 'ty';
      else if (CO.has(w)) cls = 'co';
      else if (lang === 'bash') cls = null;
      else if (w.endsWith('!')) cls = 'fn';
      else if (/^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 12))) cls = 'fn';
    }
    out.push([cls, m[0]]);
    last = re.lastIndex;
  }
  if (last < src.length) out.push([null, src.slice(last)]);
  return out;
}

export function highlightLines(code, lang = 'c') {
  const lines = [''];
  for (const [cls, text] of tokenize(code, lang)) {
    text.split('\n').forEach((p, i) => {
      if (i > 0) lines.push('');
      if (p) lines[lines.length - 1] += cls ? `<span class="t-${cls}">${esc(p)}</span>` : esc(p);
    });
  }
  return lines;
}
export const highlightHtml = (code, lang = 'c') => highlightLines(code, lang).join('\n');

const LH = 21, PAD = 10;
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };

export class CodeEditor {
  constructor({ value = '', lang = 'c', onChange, onRun, readOnly = false, autoHeight = false, maxHeight = 480, minLines = 4 } = {}) {
    Object.assign(this, { lang, onChange, onRun, autoHeight, maxHeight, minLines });
    this.value = value;
    this.marks = { err: [], warn: [] };
    this.gutterInner = h('div', { class: 'ed-gutter-in' });
    this.gutter = h('div', { class: 'ed-gutter', 'aria-hidden': 'true' }, this.gutterInner);
    this.code = h('code', { class: 'ed-code' });
    this.hl = h('pre', { class: 'ed-hl', 'aria-hidden': 'true' }, this.code);
    this.ta = h('textarea', { class: 'ed-ta', spellcheck: false, autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': 'Code editor' });
    this.ta.value = value;
    this.ta.readOnly = readOnly;
    this.el = h('div', { class: 'ed' + (readOnly ? ' ro' : '') }, this.gutter, h('div', { class: 'ed-main' }, this.hl, this.ta));
    this.el.style.setProperty('--lh', LH + 'px');
    this.el.style.setProperty('--pad', PAD + 'px');
    this.ta.addEventListener('input', () => this.update(true));
    this.ta.addEventListener('keydown', (e) => this.onKey(e));
    this.ta.addEventListener('scroll', () => this.sync());
    this.render();
  }

  getValue() { return this.ta.value; }
  setValue(v) { this.ta.value = v; this.marks = { err: [], warn: [] }; this.update(false); }
  focus() { this.ta.focus(); }
  setMarks(m) { this.marks = { err: m.err || [], warn: m.warn || [] }; this.render(); }
  clearMarks() { if (this.marks.err.length || this.marks.warn.length) this.setMarks({}); }

  jumpTo(line) {
    const lines = this.ta.value.split('\n');
    let off = 0;
    for (let i = 0; i < line - 1 && i < lines.length; i++) off += lines[i].length + 1;
    this.ta.focus();
    this.ta.setSelectionRange(off, off + (lines[line - 1] || '').length);
    const target = Math.max(0, (line - 4) * LH);
    this.ta.scrollTop = target;
    this.sync();
  }

  update(user) {
    this.value = this.ta.value;
    if (user) { this.clearMarks(); this.onChange && this.onChange(this.value); }
    this.render();
  }

  render() {
    const lines = highlightLines(this.ta.value, this.lang);
    const err = new Set(this.marks.err), warn = new Set(this.marks.warn);
    this.code.innerHTML = lines.map((l, i) => `<span class="ln${err.has(i + 1) ? ' err' : warn.has(i + 1) ? ' warn' : ''}">${l}</span>`).join('');
    if (this._n !== lines.length || this._mk !== [...err, '|', ...warn].join()) {
      this._n = lines.length; this._mk = [...err, '|', ...warn].join();
      this.gutterInner.innerHTML = lines.map((_, i) => `<div class="gn${err.has(i + 1) ? ' err' : warn.has(i + 1) ? ' warn' : ''}">${i + 1}</div>`).join('');
    }
    if (this.autoHeight) {
      const hgt = Math.min(this.maxHeight, Math.max(this.minLines, lines.length) * LH + PAD * 2 + 14);
      this.el.style.height = hgt + 'px';
    }
    this.sync();
  }

  sync() {
    const t = `translate(${-this.ta.scrollLeft}px, ${-this.ta.scrollTop}px)`;
    this.code.style.transform = t;
    this.gutterInner.style.transform = `translateY(${-this.ta.scrollTop}px)`;
  }

  insert(text) {
    this.ta.focus();
    if (!document.execCommand || !document.execCommand('insertText', false, text)) {
      this.ta.setRangeText(text, this.ta.selectionStart, this.ta.selectionEnd, 'end');
      this.update(true);
    }
  }

  onKey(e) {
    const ta = this.ta;
    if (ta.readOnly) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); this.onRun && this.onRun(); return; }
    if (mod && e.key === '/') { e.preventDefault(); this.toggleComment(); return; }
    if (e.key === 'Tab' && !mod && !e.altKey) { e.preventDefault(); this.indent(e.shiftKey); return; }
    if (mod || e.altKey) return;
    const v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const base = v.slice(ls, s).match(/^[ \t]*/)[0];
      const before = v[s - 1], after = v[en];
      if (before === '{' && after === '}') {
        this.insert('\n' + base + '    \n' + base);
        const p = s + 1 + base.length + 4; ta.setSelectionRange(p, p);
      } else {
        this.insert('\n' + base + (before === '{' || before === '(' ? '    ' : ''));
      }
      return;
    }
    if (e.key === 'Backspace' && s === en && s > 0 && PAIRS[v[s - 1]] === v[s] && v[s] !== undefined) {
      e.preventDefault(); ta.setSelectionRange(s - 1, s + 1); this.insert(''); return;
    }
    if (e.key === '}' && s === en) {
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      if (/^ {4,}$/.test(v.slice(ls, s)) || /^\t+$/.test(v.slice(ls, s))) { e.preventDefault(); ta.setSelectionRange(s - (v[s - 1] === '\t' ? 1 : 4), s); this.insert('}'); return; }
    }
    // skip over an already-typed closer
    if (s === en && (e.key === ')' || e.key === ']' || e.key === '}' || e.key === '"' || e.key === "'") && v[s] === e.key) {
      e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); return;
    }
    // auto-close pairs
    if (PAIRS[e.key] && e.key.length === 1) {
      const close = PAIRS[e.key];
      if (s !== en) { e.preventDefault(); const sel = v.slice(s, en); this.insert(e.key + sel + close); ta.setSelectionRange(s + 1, s + 1 + sel.length); return; }
      const prev = v[s - 1] || '';
      if ((e.key === '"' || e.key === "'") && /[\w"'\\]/.test(prev)) return;
      const next = v[s] || '';
      if (next && /[\w]/.test(next)) return;
      e.preventDefault(); this.insert(e.key + close); ta.setSelectionRange(s + 1, s + 1);
    }
  }

  indent(outdent) {
    const ta = this.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
    if (s === en && !outdent) { const col = s - (v.lastIndexOf('\n', s - 1) + 1); this.insert(' '.repeat(4 - (col % 4))); return; }
    const ls = v.lastIndexOf('\n', s - 1) + 1;
    let le = v.indexOf('\n', en); if (le < 0) le = v.length;
    const block = v.slice(ls, le).split('\n');
    const out = block.map((l) => outdent ? l.replace(/^( {1,4}|\t)/, '') : '    ' + l);
    ta.setSelectionRange(ls, le);
    const text = out.join('\n');
    this.insert(text);
    ta.setSelectionRange(ls, ls + text.length);
  }

  toggleComment() {
    const ta = this.ta, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
    const ls = v.lastIndexOf('\n', s - 1) + 1;
    let le = v.indexOf('\n', en > s ? en - 1 : en); if (le < 0) le = v.length;
    const block = v.slice(ls, le).split('\n');
    const all = block.every((l) => !l.trim() || /^\s*\/\//.test(l));
    const out = block.map((l) => !l.trim() ? l : all ? l.replace(/^(\s*)\/\/ ?/, '$1') : l.replace(/^(\s*)/, '$1// '));
    ta.setSelectionRange(ls, le);
    const text = out.join('\n');
    this.insert(text);
    ta.setSelectionRange(ls, ls + text.length);
  }
}

/** Static highlighted block. */
export function staticCode(code, lang = 'c') {
  return h('pre', { class: 'code' }, h('code', { html: highlightHtml(code, lang) }));
}
