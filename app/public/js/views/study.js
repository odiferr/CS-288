// Study tools: topic practice from the question bank, spaced-repetition flashcards, and the 13-outcome dashboard.
import { h, clear, shuffle } from '../dom.js';
import { md } from '../markdown.js';
import * as S from '../store.js';
import * as P from '../progress.js';
import * as St from '../study.js';
import { bar, ring, confetti } from '../ui.js';
import { quizView } from '../quiz.js';
import { notFound } from './lesson.js';

const ST = () => {
  const d = St.blankStudy();
  for (const k of Object.keys(d)) if (S.state.study[k] == null) S.state.study[k] = d[k];
  return S.state.study;
};
const pct = (x) => (x == null ? '–' : `${Math.round(x)}%`);
const TYPE_LABEL = { mcq: 'Multiple choice', trace: 'Trace', bug: 'Find the bug', oneliner: 'One-liner', memory: 'Memory', short: 'Short answer' };
const DIFF_LABEL = { 1: 'Warm-up', 2: 'Standard', 3: 'Exam-hard' };
const XP_NEW = 3;

// ---------------------------------------------------------------- practice
export function practiceView(content, preset) {
  const st = ST();
  const root = h('div', { class: 'page narrow-ish' });
  const f = { outcomes: new Set(), types: new Set(), diffs: new Set(), weekMin: 0, weekMax: 0, count: 15, weak: true };
  const m = /^o(\d+)$/.exec(preset || '');
  if (m && St.outcomeInfo(m[1])) f.outcomes.add(Number(m[1]));
  const body = h('div', null);
  root.appendChild(h('a', { class: 'muted small', href: '#/exams' }, '← Exam Lab'));
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, '🎯 Practice by topic'),
    h('p', { class: 'muted' }, 'Original exam-style questions in the same shapes the quizzes use: what does this print, find the defect, write the one-liner, what is in memory. Wrong answers come back first.'))));
  root.appendChild(body);

  function chip(label, on, toggle, title) { return h('button', { class: 'fchip' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false', title, onclick: toggle }, label); }
  const toggle = (set, v) => () => { if (set.has(v)) set.delete(v); else set.add(v); paint(); };

  function paint() {
    clear(body);
    const pool = St.filterBank(content, f);
    const seen = pool.filter((q) => st.q[St.qKey(q)]).length;
    const right = pool.filter((q) => { const r = st.q[St.qKey(q)]; return r && r.last; }).length;
    body.appendChild(h('div', { class: 'card pad filters' },
      h('div', { class: 'frow' }, h('b', null, 'Course outcome'), h('div', { class: 'fchips' }, St.OUTCOMES.map((o) => chip(`${o.emoji} ${o.n}. ${o.short}`, f.outcomes.has(o.n), toggle(f.outcomes, o.n), o.title)))),
      h('div', { class: 'frow' }, h('b', null, 'Question type'), h('div', { class: 'fchips' }, Object.entries(TYPE_LABEL).map(([k, v]) => chip(v, f.types.has(k), toggle(f.types, k))))),
      h('div', { class: 'frow' }, h('b', null, 'Difficulty'), h('div', { class: 'fchips' }, [1, 2, 3].map((d) => chip(DIFF_LABEL[d], f.diffs.has(d), toggle(f.diffs, d))))),
      h('div', { class: 'frow' }, h('b', null, 'Weeks'),
        h('div', { class: 'fchips' },
          h('select', { class: 'select', 'aria-label': 'First week', onchange: (e) => { f.weekMin = +e.target.value > 1 ? +e.target.value : 0; paint(); } },
            Array.from({ length: 14 }, (_, i) => i + 1).map((w) => h('option', { value: w, selected: (f.weekMin || 1) === w }, `from week ${w}`))),
          h('select', { class: 'select', 'aria-label': 'Last week', onchange: (e) => { f.weekMax = +e.target.value < 14 ? +e.target.value : 0; paint(); } },
            Array.from({ length: 14 }, (_, i) => i + 1).map((w) => h('option', { value: w, selected: (f.weekMax || 14) === w }, `to week ${w}`))))),
      h('div', { class: 'frow' }, h('b', null, 'Session'),
        h('div', { class: 'fchips' },
          h('select', { class: 'select', 'aria-label': 'Number of questions', onchange: (e) => { f.count = +e.target.value; paint(); } }, [10, 15, 25, 40].map((n) => h('option', { value: n, selected: f.count === n }, `${n} questions`))),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: f.weak, onchange: (e) => { f.weak = e.target.checked; } }), ' Weak spots first')))));
    body.appendChild(h('div', { class: 'row practice-go' },
      h('button', { class: 'btn primary lg', type: 'button', disabled: !pool.length, onclick: () => start(pool) }, pool.length ? `▶ Start ${Math.min(f.count, pool.length)} questions` : 'No questions match'),
      h('span', { class: 'muted' }, `${pool.length} match · you have seen ${seen}${seen ? ` · ${right} answered right last time` : ''}`),
      f.outcomes.size || f.types.size || f.diffs.size || f.weekMin || f.weekMax ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { f.outcomes.clear(); f.types.clear(); f.diffs.clear(); f.weekMin = f.weekMax = 0; paint(); } }, 'Clear filters') : null));
  }

  function pick(pool) {
    const n = Math.min(f.count, pool.length);
    let list = shuffle(pool);
    if (f.weak) {
      // never-seen and recently-wrong questions first; shuffled inside each tier so sessions differ
      const tier = (q) => Math.floor(St.priority(st, q) * 2);
      list = list.map((q) => [tier(q), q]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    }
    return list.slice(0, n);
  }

  function start(pool) {
    const qs = pick(pool);
    clear(body);
    body.appendChild(quizView({
      questions: qs, perQ: 0, retryLabel: 'New session',
      onFinish: (correct, total, results) => {
        let gain = 0;
        const per = {};
        for (const r of results) {
          const rec = St.recordQuestion(st, r.q, r.ok);
          if (r.ok && !rec.xp) { rec.xp = 1; gain += XP_NEW; }
          const o = St.tagNum(r.q, 'outcome');
          if (o) { (per[o] ||= { ok: 0, n: 0 }); per[o].n++; if (r.ok) per[o].ok++; }
        }
        S.state.stats.reviews++;
        S.save(true);
        if (gain) S.addXP(gain, 'practice');
        if (correct === total && total >= 8) confetti(0.6);
        const weak = Object.entries(per).filter(([, v]) => v.ok < v.n).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
        const node = h('div', { class: 'practice-after' },
          weak.length ? h('div', null, h('b', null, 'Worth another round:'), h('div', { class: 'fchips' }, weak.slice(0, 4).map(([n, v]) => h('a', { class: 'fchip', href: `#/practice/o${n}` }, `${St.outcomeInfo(n).emoji} ${St.outcomeInfo(n).short} (${v.ok}/${v.n})`)))) : h('b', null, 'No misses this round. 🎯'),
          h('p', { class: 'muted small' }, `+${XP_NEW} XP the first time you get each question right.`));
        return { gain, node };
      },
    }));
    body.appendChild(h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: paint }, '← Change filters')));
  }
  paint();
  return root;
}

// ---------------------------------------------------------------- flashcards
export function flashcardsView(content, deckId) {
  if (!deckId) return decksView(content);
  const deck = content.flashcards.find((d) => d.id === deckId);
  return deck ? sessionView(content, deck) : notFound();
}

function decksView(content) {
  const st = ST(), today = S.today();
  const root = h('div', { class: 'page' });
  const all = content.flashcards.map((d) => ({ d, c: St.deckCounts(st, d, today) }));
  const dueTotal = all.reduce((a, x) => a + x.c.due, 0), newTotal = all.reduce((a, x) => a + Math.min(10, x.c.fresh), 0);
  root.appendChild(h('a', { class: 'muted small', href: '#/exams' }, '← Exam Lab'));
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, '🃏 Flashcards'),
    h('p', { class: 'muted' }, `Closed-book exams reward quick reading and decoding: what does chmod 640 mean, what does x/4xb print. Cards you miss come back soon; cards you know fade away. Today: ${dueTotal} due, up to ${newTotal} new.`))));
  const grid = h('div', { class: 'deck-grid' });
  for (const { d, c } of all) {
    const info = St.deckInfo(d.id), todo = c.due + Math.min(10, c.fresh);
    grid.appendChild(h('a', { class: 'card deck' + (todo ? ' hot' : ''), href: `#/flashcards/${d.id}` },
      h('span', { class: 'deck-emoji' }, info.emoji), h('b', null, info.title),
      h('small', null, `${c.total} cards · ${c.mastered} mastered`), bar(c.total ? (c.mastered / c.total) * 100 : 0, 'good'),
      h('span', { class: 'deck-due' }, todo ? `${todo} to study today` : 'All caught up ✓')));
  }
  root.appendChild(grid);
  return root;
}

function sessionView(content, deck) {
  const st = ST(), today = S.today(), info = St.deckInfo(deck.id);
  const root = h('div', { class: 'page narrow' });
  const queue = St.buildQueue(st, deck, today, 10);
  const total = queue.length;
  let shown = false, reviewed = 0, hits = 0;
  const stage = h('div', null);
  root.appendChild(h('a', { class: 'muted small', href: '#/flashcards' }, '← All decks'));
  root.appendChild(h('header', { class: 'page-head slim' }, h('h1', null, `${info.emoji} ${info.title}`)));
  root.appendChild(stage);

  const labelFor = (card, rating) => {
    const next = St.rateCard(st.cards[St.cardKey(card)], rating, today);
    if (rating === 0) return 'again soon';
    const days = Math.round((new Date(next.due + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000);
    return days <= 1 ? 'tomorrow' : `${days} days`;
  };

  function paint() {
    clear(stage);
    if (!queue.length) {
      const c = St.deckCounts(st, deck, today);
      stage.appendChild(h('div', { class: 'card pad flash-done' },
        h('h2', null, reviewed ? `Deck done: ${hits} of ${reviewed} recalled 🎉` : 'Nothing due in this deck 🎉'),
        h('p', { class: 'muted' }, reviewed ? 'The cards you missed will return soon; the others come back after a longer pause.' : `${c.mastered} of ${c.total} cards are mastered. Come back tomorrow, or study another deck.`),
        h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/flashcards' }, 'Pick another deck'), h('a', { class: 'btn ghost', href: '#/outcomes' }, 'Outcomes dashboard'))));
      return;
    }
    const card = queue[0];
    stage.appendChild(h('div', { class: 'flash-top' }, h('span', { class: 'chip' }, `${queue.length} left`), bar(total ? (reviewed / (reviewed + queue.length)) * 100 : 0, 'thin')));
    const face = h('button', { class: 'flash' + (shown ? ' shown' : ''), type: 'button', 'aria-label': shown ? 'Card back' : 'Show the answer', onclick: () => { shown = true; paint(); } },
      h('div', { class: 'flash-q' }, md(card.q)),
      shown ? h('div', { class: 'flash-a' }, md(card.a)) : h('div', { class: 'flash-hint' }, 'Think of your answer, then press Space or click to reveal'));
    stage.appendChild(face);
    if (!shown) stage.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { shown = true; paint(); } }, 'Show answer')));
    else stage.appendChild(h('div', { class: 'rate-row' }, St.RATINGS.map((name, i) => h('button', { class: `btn rate r${i}`, type: 'button', onclick: () => rate(i) }, h('b', null, `${i + 1} · ${name}`), h('small', null, labelFor(card, i))))));
  }

  function rate(rating) {
    const card = queue.shift(), key = St.cardKey(card);
    st.cards[key] = St.rateCard(st.cards[key], rating, today);
    reviewed++;
    if (rating >= 2) { hits++; const used = st.cardXp[today] || 0; if (used < 30) { st.cardXp[today] = used + 1; S.addXP(1, 'card'); } }
    if (rating === 0) queue.push(card);                 // missed: ask again at the end of this session
    shown = false;
    S.saveSoon();
    paint();
  }

  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) return;
    if (!queue.length) return;
    if (!shown && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); shown = true; paint(); }
    else if (shown && /^[1-4]$/.test(e.key)) rate(Number(e.key) - 1);
  };
  document.addEventListener('keydown', onKey);
  paint();
  return root;
}

// ---------------------------------------------------------------- outcomes dashboard
const WEIGHTS = { quiz: 25, midterm: 30, final: 30 };
export function outcomesView(content) {
  const st = ST();
  const mastery = St.outcomeMastery(content, st, P.lessonStars);
  const list = St.OUTCOMES.map((o) => mastery[o.n]);
  const overall = list.reduce((a, r) => a + (r.mastery || 0), 0) / list.length;
  const root = h('div', { class: 'page' });
  root.appendChild(h('a', { class: 'muted small', href: '#/exams' }, '← Exam Lab'));
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, '🧭 Course outcomes'),
    h('p', { class: 'muted' }, 'The syllabus lists 13 outcomes. Each score blends three things: lessons you finished, how you do on practice questions, and your latest mock exam. A part you have not started yet shows as a dash and is left out of the blend.'))));

  // projected exam grade from mock attempts (best attempt per exam family, renormalised over what you have taken)
  const best = (ids) => { const v = ids.flatMap((id) => (st.exams[id] || []).map((a) => a.pct)); return v.length ? Math.max(...v) : null; };
  const quizBests = [1, 2, 3, 4, 5].map((n) => best([`quiz-${n}`])).filter((x) => x != null);
  const parts = [
    ['Quizzes', WEIGHTS.quiz, quizBests.length ? quizBests.reduce((a, b) => a + b, 0) / quizBests.length : null, quizBests.length ? `${quizBests.length} of 5 taken` : 'none yet'],
    ['Midterm', WEIGHTS.midterm, best(['midterm', 'midterm-b']), ''],
    ['Final', WEIGHTS.final, best(['final', 'final-b']), ''],
  ];
  const have = parts.filter((p) => p[2] != null), wsum = have.reduce((a, p) => a + p[1], 0);
  const projected = wsum ? have.reduce((a, p) => a + p[2] * p[1], 0) / wsum : null;
  root.appendChild(h('div', { class: 'out-top' },
    h('div', { class: 'card pad out-overall' }, ring(overall, { size: 120, stroke: 11, label: pct(overall), sub: 'readiness' }),
      h('div', null, h('b', null, 'Overall readiness'), h('p', { class: 'muted small' }, 'Average mastery over all 13 outcomes. Untouched outcomes count as zero, so this number can only go up as you study.'))),
    h('div', { class: 'card pad out-proj' }, h('b', null, 'Mock-exam average'),
      h('div', { class: 'proj-num' }, projected == null ? '–' : pct(projected)),
      h('div', { class: 'muted small' }, projected == null ? 'Take a quiz, the midterm or the final in the Exam Lab.' : `Weighted by the syllabus (quizzes ${WEIGHTS.quiz}%, midterm ${WEIGHTS.midterm}%, final ${WEIGHTS.final}%) over the exams you have taken. Homework (12%) and attendance (3%) are not tracked here.`),
      h('div', { class: 'proj-parts' }, parts.map(([name, w, v, note]) => h('div', { class: 'rbar' }, h('span', null, `${name} · ${w}%`), bar(v || 0, v >= 80 ? 'good' : ''), h('b', null, v == null ? '–' : pct(v)), note ? h('small', { class: 'muted' }, note) : null))))));

  // what to do next
  const order = [...list].sort((a, b) => (a.mastery ?? -1) - (b.mastery ?? -1) || a.o.n - b.o.n);
  root.appendChild(h('h2', { class: 'section-title' }, '🎯 Focus next'));
  root.appendChild(h('div', { class: 'focus' }, order.slice(0, 3).map((r) => {
    const l = content.lessons.find((x) => (x.outcomes || []).includes(r.o.n) && !P.lessonMastered(x));
    return h('div', { class: 'card pad focus-card' }, h('b', null, `${r.o.emoji} ${r.o.n}. ${r.o.short}`), h('small', { class: 'muted' }, r.mastery == null ? 'Not started' : `${pct(r.mastery)} mastery`),
      h('div', { class: 'row' }, h('a', { class: 'btn primary sm', href: `#/practice/o${r.o.n}` }, 'Drill questions'), l ? h('a', { class: 'btn ghost sm', href: `#/lesson/${l.id}` }, `Lesson: ${l.title}`) : null));
  })));

  root.appendChild(h('h2', { class: 'section-title' }, 'All 13 outcomes'));
  const grid = h('div', { class: 'out-grid' });
  for (const r of list) {
    const lessonLink = content.lessons.find((x) => (x.outcomes || []).includes(r.o.n) && !P.lessonMastered(x)) || content.lessons.find((x) => (x.outcomes || []).includes(r.o.n));
    grid.appendChild(h('article', { class: 'card pad out-card' },
      h('div', { class: 'out-head' }, h('span', { class: 'out-emoji' }, r.o.emoji), h('div', { class: 'grow' }, h('small', { class: 'muted' }, `Outcome ${r.o.n}`), h('b', null, r.o.short)),
        r.mastery == null ? h('span', { class: 'chip soft' }, 'new') : ring(r.mastery, { size: 54, stroke: 6, label: Math.round(r.mastery) })),
      h('p', { class: 'muted small out-title' }, r.o.title),
      meter('Lessons', r.learn, `${r.lessons ? Math.round((r.learn / 100) * r.lessons * 10) / 10 : 0} of ${r.lessons} stars`),
      meter('Practice', r.practice, r.asked ? `${r.ok}/${r.asked} right · ${r.seen}/${r.pool} seen` : `${r.pool} questions`),
      meter('Mock exams', r.exam, r.examMax ? `${Math.round(r.examGot * 10) / 10}/${Math.round(r.examMax * 10) / 10} pts` : 'not taken'),
      h('div', { class: 'row' }, h('a', { class: 'btn ghost sm', href: `#/practice/o${r.o.n}` }, 'Drill'), lessonLink ? h('a', { class: 'btn ghost sm', href: `#/lesson/${lessonLink.id}` }, 'Lesson') : null)));
  }
  root.appendChild(grid);
  return root;
}
const meter = (label, v, note) => h('div', { class: 'meter' }, h('span', null, label), bar(v || 0, v >= 80 ? 'good' : ''), h('small', null, v == null ? note : `${Math.round(v)}% · ${note}`));
