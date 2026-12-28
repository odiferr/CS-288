// A small markdown renderer for lesson content: headings, lists, tables, callouts, runnable code fences.
import { h, esc } from './dom.js';
import { staticCode } from './editor.js';
import { runnableBlock } from './runnable.js';
import { widgetBlock, parseFlags } from './widget-host.js';

const CALLOUTS = {
  recall: ['🧠', 'Quick refresher'], tip: ['💡', 'Pro tip'], warn: ['⚠️', 'Danger zone'], mistake: ['🪤', 'Common mistake'],
  fun: ['🎉', 'Fun fact'], note: ['📌', 'Note'], quest: ['⚔️', 'Quest'], leet: ['🏆', 'LeetCode link'], check: ['✅', 'Check yourself'],
};

export function inline(s) {
  const codes = [];
  let t = esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\[([^\]]+)\]\((#[^)\s]+)\)/g, '<a href="$2">$1</a>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
}

const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l || '');
const splitRow = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
const isBlockStart = (l, next) => /^~~~/.test(l) || /^#{1,4}\s/.test(l) || /^>\s?/.test(l) || /^\s*([-*]|\d+\.)\s+/.test(l) || (/^\s*\|/.test(l) && isTableSep(next));

export function renderMarkdown(md, opts = {}) {
  const root = document.createDocumentFragment();
  const lines = md.replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    let m = line.match(/^~~~\s*(\w*)\s*(.*)$/);
    if (m) {
      const lang = m[1] || 'text', flags = m[2] || '';
      if (lang === 'widget') {          // ~~~widget name key=value ...   (an immediately following ~~~ is just the closing fence)
        i++;
        if (i < lines.length && /^~~~\s*$/.test(lines[i])) i++;
        const [name, ...rest] = flags.trim().split(/\s+/);
        root.appendChild(widgetBlock(name, parseFlags(rest.join(' '))));
        continue;
      }
      const buf = [];
      i++;
      while (i < lines.length && !/^~~~\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      const code = buf.join('\n');
      const f = parseFlags(flags);
      // `run` makes a block executable; `broken` (a demo that is meant to fail) is still executable for the reader, only the verifier skips it
      if ((lang === 'c' || lang === 'bash' || lang === 'shell' || lang === 'gdb') && /(^|\s)run(\s|$)/.test(flags.replace(/"[^"]*"/g, ''))) {
        root.appendChild(runnableBlock(code, { kind: lang, stdin: f.stdin, args: f.args, fixture: f.fixture, net: f.net, flags: f.flags, runner: f.runner, sanitize: opts.sanitize }));
      } else root.appendChild(codeBlock(code, lang, flags));
      continue;
    }

    m = line.match(/^(#{1,4})\s+(.*)$/);
    if (m) {
      const lvl = m[1].length + 1;
      root.appendChild(h('h' + Math.min(lvl, 5), { html: inline(m[2]), id: m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-') }));
      i++; continue;
    }

    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      const c = (buf[0] || '').match(/^\[!(\w+)\]\s*(.*)$/);
      if (c) {
        const [emoji, def] = CALLOUTS[c[1]] || CALLOUTS.note;
        const box = h('aside', { class: `callout callout-${c[1]}` },
          h('div', { class: 'callout-title' }, h('span', null, emoji), h('b', null, c[2] || def)));
        const body = h('div', { class: 'callout-body' });
        body.appendChild(renderMarkdown(buf.slice(1).join('\n'), opts));
        box.appendChild(body);
        root.appendChild(box);
      } else {
        const bq = h('blockquote');
        bq.appendChild(renderMarkdown(buf.join('\n'), opts));
        root.appendChild(bq);
      }
      continue;
    }

    if (/^\s*\|/.test(line) && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(splitRow(lines[i++]));
      root.appendChild(h('div', { class: 'table-wrap' }, h('table', null,
        h('thead', null, h('tr', null, head.map((c) => h('th', { html: inline(c) })))),
        h('tbody', null, rows.map((r) => h('tr', null, r.map((c) => h('td', { html: inline(c) }))))))));
      continue;
    }

    m = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (m) {
      const ordered = /\d/.test(m[2]);
      const items = [];
      while (i < lines.length) {
        const mm = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
        if (mm) { items.push(mm[3]); i++; }
        else if (/^\s{2,}\S/.test(lines[i]) && items.length) { items[items.length - 1] += ' ' + lines[i].trim(); i++; }
        else break;
      }
      root.appendChild(h(ordered ? 'ol' : 'ul', null, items.map((t) => h('li', { html: inline(t) }))));
      continue;
    }

    const buf = [];
    while (i < lines.length && lines[i].trim() && !(buf.length && isBlockStart(lines[i], lines[i + 1]))) buf.push(lines[i++]);
    root.appendChild(h('p', { html: inline(buf.join(' ')) }));
  }
  return root;
}

function codeBlock(code, lang, flags) {
  if (lang === 'text' || lang === 'output') {
    return h('pre', { class: 'code plain' + (lang === 'output' ? ' output' : '') }, h('code', null, code));
  }
  const wrap = h('div', { class: 'codeblock' });
  const hl = lang === 'bash' || lang === 'shell' || lang === 'sh' ? 'bash' : 'c';
  const label = lang === 'c' ? 'C' : lang;
  wrap.appendChild(h('div', { class: 'codeblock-bar lang-' + lang }, h('span', null, (flags.match(/title="([^"]*)"/) || [])[1] || label)));
  wrap.appendChild(staticCode(code, hl));
  return wrap;
}

export function md(text, opts) {
  const box = h('div', { class: 'prose' });
  box.appendChild(renderMarkdown(text || '', opts));
  return box;
}
