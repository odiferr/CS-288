import { h } from '../dom.js';
import * as S from '../store.js';
import * as P from '../progress.js';
import { ring, bar } from '../ui.js';
import { deckCounts as deckCountsFor } from '../study.js';

const stars = (st) => '★'.repeat(st.count) + '☆'.repeat(3 - st.count);

export function homeView(content) {
  const li = S.levelInfo(), st = S.streakInfo(), next = P.nextUp(content), g = P.gauntletProgress(content);
  const goal = S.state.settings.dailyGoal, today = S.todayXP();
  const lessonsDone = content.lessons.filter(P.lessonMastered).length;
  const root = h('div', { class: 'page home' });

  // ---------- hero ----------
  const hero = h('section', { class: 'hero card' },
    h('div', { class: 'hero-left' },
      h('div', { class: 'hero-avatar' }, li.emoji),
      h('div', null,
        h('div', { class: 'eyebrow' }, `Level ${li.level} · ${li.rank}`),
        h('h1', null, S.state.xp === 0 ? 'CS288: learn Linux by doing it.' : 'Welcome back. Keep the streak alive.'),
        h('p', { class: 'muted' }, S.state.xp === 0
          ? 'Shell, bash, regex, gdb, C systems programming, pthreads, MPI and web scraping, with real sandboxed code, interactive visuals and exam practice. Rusty on C? The Bootcamp at the bottom rebuilds the basics.'
          : `${li.cur} / ${li.need} XP to Level ${li.level + 1}`),
        bar(li.pct, 'xp'),
        next ? h('div', { class: 'hero-cta' },
          h('a', { class: 'btn primary lg', href: next.href }, `${next.label} →`),
          h('span', { class: 'muted' }, next.item.title)) : h('div', { class: 'hero-cta' }, h('b', null, '🏆 You cleared everything. You are a C Sage.')))),
    h('div', { class: 'hero-stats' },
      stat('🔥', st.count, 'day streak', st.doneToday ? 'done today ✓' : 'learn today to keep it'),
      stat('📚', `${lessonsDone}/${content.lessons.length}`, 'lessons mastered'),
      stat('🧩', `${g.done}/${g.total}`, 'problems solved'),
      h('div', { class: 'stat' }, ring(Math.min(100, (today / goal) * 100), { size: 56, stroke: 6, label: `${Math.min(today, goal)}`, sub: '' }),
        h('div', null, h('b', null, 'Daily quest'), h('small', null, `${today}/${goal} XP today`)))));
  root.appendChild(hero);

  // ---------- quick quests ----------
  const reviewOk = P.reviewAvailable();
  const study = S.state.study, todayStr = S.today();
  const dueCards = content.flashcards.reduce((a, d) => { const c = deckCountsFor(study, d, todayStr); return a + c.due + Math.min(10, c.fresh); }, 0);
  root.appendChild(h('div', { class: 'quests' },
    quest('🎓', 'Exam Lab', 'Closed-book quizzes, a midterm and a final, with score reports by course outcome.', '#/exams', S.state.xp > 0),
    quest('🃏', 'Flashcards', dueCards ? `${dueCards} cards to study today (spaced repetition).` : 'All caught up. Come back tomorrow.', '#/flashcards', dueCards > 0),
    quest('🧭', 'Outcomes', 'See where you stand on each of the 13 course outcomes and what to drill next.', '#/outcomes'),
    quest('🔁', 'Daily Review', reviewOk ? 'Answer 8 mixed questions for bonus XP.' : 'Done today. Come back tomorrow!', '#/review', reviewOk)));

  // ---------- map ----------
  root.appendChild(h('h2', { class: 'section-title' }, '🗺️ The Map'));
  const nextId = next && next.type === 'lesson' ? next.item.id : null;
  const zoneSection = (z) => {
    const lessons = content.lessons.filter((l) => l.zone === z.id);
    const zp = P.zoneProgress(z.id, content);
    const path = h('div', { class: 'path' });
    if (!lessons.length) path.appendChild(h('div', { class: 'muted small pad' }, 'Lessons for this stage are being written.'));
    lessons.forEach((l, i) => {
      const s = P.lessonStars(l);
      const state = s.count === 3 ? 'done' : l.id === nextId ? 'current' : s.count > 0 ? 'started' : 'open';
      const dx = [0, 54, 84, 54, 0, -54, -84, -54][i % 8];
      path.appendChild(h('a', { class: `node ${state}`, href: `#/lesson/${l.id}`, style: { '--dx': dx + 'px' } },
        h('span', { class: 'node-orb' }, state === 'done' ? '✓' : l.emoji),
        h('span', { class: 'node-text' }, h('b', null, l.title),
          h('small', null, l.week ? `Week ${l.weekLabel} · ` : '', `${l.minutes} min · `, h('span', { class: 'stars' }, stars(s)), l.hw.length ? h('span', { class: 'hwtag' }, ' ' + l.hw.join(' ')) : null))));
    });
    return h('section', { class: 'zone', style: { '--zc': z.color } },
      h('header', { class: 'zone-head' }, h('div', { class: 'zone-emoji' }, z.emoji),
        h('div', { class: 'grow' }, h('h3', null, z.title), h('p', null, z.tagline)),
        h('div', { class: 'zone-prog' }, h('b', null, `${zp.done}/${zp.total}`), bar(zp.pct))),
      path);
  };
  const groups = content.course.groups || [{ id: 'all', title: 'Course' }];
  const groupBoxes = {};
  for (const gr of groups) {
    const zs = content.course.zones.filter((z) => (z.group || 'all') === gr.id);
    if (!zs.length) continue;
    const inner = h('div', { class: 'group-body' }, zs.map(zoneSection));
    if (gr.collapsed) {
      const d = h('details', { class: 'group group-collapsed' }, h('summary', null, `${gr.emoji || ''} ${gr.title}`), inner);
      root.appendChild(d); groupBoxes[gr.id] = inner;
    } else {
      root.appendChild(h('h3', { class: 'group-title' }, `${gr.emoji || ''} ${gr.title}`));
      root.appendChild(inner); groupBoxes[gr.id] = inner;
    }
  }

  // ---------- the gauntlet ----------
  const gz = h('section', { class: 'zone gauntlet', style: { '--zc': '#ef4444' } },
    h('header', { class: 'zone-head' }, h('div', { class: 'zone-emoji' }, '🏆'),
      h('div', { class: 'grow' }, h('h3', null, 'The Gauntlet: Top 30 LeetCode in C'), h('p', null, 'Real LeetCode signatures, a real test harness, sanitizers on. Easy → Medium.')),
      h('div', { class: 'zone-prog' }, h('b', null, `${g.done}/${g.total}`), bar(g.pct))));
  for (const pat of content.course.patterns) {
    const ps = content.problems.filter((p) => p.pattern === pat.id);
    if (!ps.length) continue;
    const prep = (pat.lessons || []).map((id) => content.lessons.find((l) => l.id === id)).filter(Boolean);
    gz.appendChild(h('div', { class: 'pattern' }, h('h4', null, `${pat.emoji} ${pat.title}`, prep.length ? h('span', { class: 'prep' }, 'prep: ', prep.map((l, i) => [i ? ', ' : '', h('a', { href: `#/lesson/${l.id}` }, l.title)])) : null),
      h('div', { class: 'chips' }, ps.map((p) => h('a', { class: `pchip ${P.problemSolved(p) ? 'solved' : ''} d-${p.difficulty.toLowerCase()}`, href: `#/problem/${p.id}`, title: p.difficulty },
        h('span', { class: 'pchip-mark' }, P.problemSolved(p) ? '✓' : p.num), p.title)))));
  }
  gz.appendChild(h('div', { class: 'row center' }, h('a', { class: 'btn ghost', href: '#/problems' }, 'Browse all problems →')));
  (groupBoxes.bootcamp || root).appendChild(gz);
  return root;
}

const stat = (emoji, big, label, sub) => h('div', { class: 'stat' }, h('div', { class: 'stat-emoji' }, emoji), h('div', null, h('b', null, big, ' ', h('span', { class: 'stat-label' }, label)), sub ? h('small', null, sub) : null));
const quest = (emoji, title, text, href, hot) => h('a', { class: 'quest card' + (hot ? ' hot' : ''), href }, h('span', { class: 'quest-emoji' }, emoji), h('b', null, title), h('small', null, text));
