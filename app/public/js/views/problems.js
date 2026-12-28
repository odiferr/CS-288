import { h, clear } from '../dom.js';
import * as S from '../store.js';
import * as P from '../progress.js';
import { challengeView } from '../challenge.js';
import { ring, bar } from '../ui.js';
import { notFound } from './lesson.js';

const fil = { diff: 'All', pattern: 'All', status: 'All', q: '' };

export function problemsView(content) {
  const root = h('div', { class: 'page' });
  const g = P.gauntletProgress(content);
  root.appendChild(h('header', { class: 'page-head' },
    h('div', null, h('h1', null, '🏆 The Gauntlet'), h('p', { class: 'muted' }, 'Top 30 LeetCode problems, solved in C with LeetCode-style signatures. Easy → Medium.')),
    ring(g.pct, { size: 76, stroke: 8, label: `${g.done}/${g.total}`, sub: 'solved' })));

  const list = h('div', { class: 'plist card' });
  const chip = (label, group, val) => h('button', { class: 'fchip' + (fil[group] === val ? ' on' : ''), onclick: () => { fil[group] = val; paint(); } }, label);
  const filters = h('div', { class: 'filters card' });
  const search = h('input', { class: 'search', type: 'search', placeholder: 'Search problems…', value: fil.q, oninput: (e) => { fil.q = e.target.value; paintList(); } });

  function paintFilters() {
    clear(filters);
    filters.appendChild(h('div', { class: 'frow' }, search));
    filters.appendChild(h('div', { class: 'frow' }, h('span', { class: 'flabel' }, 'Difficulty'), ['All', 'Easy', 'Medium'].map((d) => chip(d, 'diff', d))));
    filters.appendChild(h('div', { class: 'frow' }, h('span', { class: 'flabel' }, 'Status'), ['All', 'Todo', 'Solved'].map((d) => chip(d, 'status', d))));
    filters.appendChild(h('div', { class: 'frow wrap' }, h('span', { class: 'flabel' }, 'Pattern'), chip('All', 'pattern', 'All'), content.course.patterns.map((p) => chip(`${p.emoji} ${p.title}`, 'pattern', p.id))));
  }
  function paintList() {
    clear(list);
    const q = fil.q.trim().toLowerCase();
    const items = content.problems.filter((p) =>
      (fil.diff === 'All' || p.difficulty === fil.diff) && (fil.pattern === 'All' || p.pattern === fil.pattern) &&
      (fil.status === 'All' || (fil.status === 'Solved') === P.problemSolved(p)) &&
      (!q || p.title.toLowerCase().includes(q) || String(p.num) === q || p.tags.some((t) => t.includes(q))));
    if (!items.length) list.appendChild(h('div', { class: 'pad muted' }, 'No problems match these filters.'));
    for (const p of items) {
      const done = P.problemSolved(p);
      const pat = content.course.patterns.find((x) => x.id === p.pattern);
      list.appendChild(h('a', { class: 'prow' + (done ? ' solved' : ''), href: `#/problem/${p.id}` },
        h('span', { class: 'prow-status' }, done ? '✓' : ''),
        h('span', { class: 'prow-num' }, `#${p.num}`),
        h('span', { class: 'prow-title' }, p.title, h('small', null, `${pat.emoji} ${pat.title}`)),
        h('span', { class: 'prow-tags' }, p.tags.slice(0, 3).map((t) => h('span', { class: 'tag' }, t))),
        h('span', { class: `diff d-${p.difficulty.toLowerCase()}` }, p.difficulty),
        h('span', { class: 'prow-xp' }, `${P.XP.problem[p.difficulty]} XP`)));
    }
  }
  const paint = () => { paintFilters(); paintList(); };
  paint();
  root.appendChild(filters); root.appendChild(list);
  return root;
}

export function problemView(content, id) {
  const idx = content.problems.findIndex((p) => p.id === id);
  if (idx < 0) return notFound();
  const p = content.problems[idx];
  const prev = content.problems[idx - 1], next = content.problems[idx + 1];
  const pat = content.course.patterns.find((x) => x.id === p.pattern);
  const root = h('div', { class: 'page wide problem' });
  const solved = P.problemSolved(p);

  root.appendChild(h('header', { class: 'prob-head' },
    h('a', { class: 'btn ghost sm', href: '#/problems' }, '← All'),
    h('h1', null, `${p.num}. ${p.title}`, solved ? h('span', { class: 'solved-mark', title: 'Solved' }, '✓') : null),
    h('span', { class: `diff d-${p.difficulty.toLowerCase()}` }, p.difficulty),
    h('span', { class: 'chip' }, `${pat.emoji} ${pat.title}`),
    h('span', { class: 'chip' }, `⭐ ${P.XP.problem[p.difficulty]} XP`),
    h('span', { class: 'grow' }),
    h('a', { class: 'btn ghost sm', href: `https://leetcode.com/problems/${p.id}/`, target: '_blank', rel: 'noopener noreferrer' }, 'LeetCode ↗'),
    prev ? h('a', { class: 'btn ghost sm', href: `#/problem/${prev.id}`, title: prev.title }, '‹') : null,
    next ? h('a', { class: 'btn ghost sm', href: `#/problem/${next.id}`, title: next.title }, '›') : null));

  const prep = (pat.lessons || []).map((id) => content.lessons.find((l) => l.id === id)).filter(Boolean);
  const taskExtra = h('div', null,
    prep.length ? h('div', { class: 'prereq' }, h('b', null, '📚 Prep lessons'), prep.map((l) => h('a', { href: `#/lesson/${l.id}` }, `${l.emoji} ${l.title}`))) : null,
    h('details', { class: 'approach-box' }, h('summary', null, '🧭 How to attack any problem (checklist)'),
      h('ol', null,
        h('li', null, 'Restate it in your own words. Work the examples by hand.'),
        h('li', null, 'Write the brute force first (even just in words). What is its complexity?'),
        h('li', null, 'Read the constraints: what complexity is allowed? (see the Cheatsheet)'),
        h('li', null, 'Match a pattern: hash map, two pointers, window, binary search, stack, BFS/DFS, DP.'),
        h('li', null, 'List edge cases: empty, one element, duplicates, negatives, maximum size.'),
        h('li', null, 'Code it, run with sanitizers on, read the Diagnostics tab.'))));
  root.appendChild(challengeView({
    type: 'problem', id: p.id, ch: p.challenge, content, taskMd: p.description, approachMd: p.approach, taskExtra,
    baseXp: P.XP.problem[p.difficulty],
    nextLink: next ? { href: `#/problem/${next.id}`, label: `Next: ${next.title} →` } : { href: '#/', label: 'Back to the map' },
  }));
  return root;
}
