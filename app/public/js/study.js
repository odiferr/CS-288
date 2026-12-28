// Study logic for the Exam Lab: question statistics, exam scoring, outcome mastery and the flashcard scheduler.
// Pure functions over plain data (no DOM), so tools/selftest.js can test them in node.
import { checkAnswer } from './answers.js';

export const OUTCOMES = [
  { n: 1, short: 'Linux CLI', title: 'Navigate and execute commands efficiently using the Linux command line', emoji: '🐧' },
  { n: 2, short: 'Bash scripting', title: 'Create and implement bash scripts to automate tasks and system operations', emoji: '🐚' },
  { n: 3, short: 'Regular expressions', title: 'Apply regular expressions for pattern matching and text processing', emoji: '🔎' },
  { n: 4, short: 'Debugging with gdb', title: 'Debug C programs effectively using various debugging techniques and tools', emoji: '🐞' },
  { n: 5, short: 'Binary & bitwise', title: 'Analyze binary representation of data and perform bitwise operations', emoji: '⚡' },
  { n: 6, short: 'Radix sort', title: 'Implement the radix-sort algorithm and apply it to sort efficiently', emoji: '🔢' },
  { n: 7, short: 'Dynamic arrays', title: 'Design and manipulate dynamic multi-dimensional arrays using C pointers', emoji: '🧠' },
  { n: 8, short: 'Linked structures', title: 'Construct self-referential structures and linked lists', emoji: '🔗' },
  { n: 9, short: 'A* search', title: 'Develop A* search algorithms for pathfinding and problem solving', emoji: '⭐' },
  { n: 10, short: 'Files & directories', title: 'Create programs that perform Linux file operations and directory management', emoji: '📂' },
  { n: 11, short: 'Threads', title: 'Design and implement multi-threaded applications (parallelism and concurrency)', emoji: '🧵' },
  { n: 12, short: 'MPI', title: 'Develop high-performance parallel applications using MPI', emoji: '📨' },
  { n: 13, short: 'Web scraping', title: 'Create web scraping programs to extract and process data programmatically', emoji: '🌐' },
];
export const outcomeInfo = (n) => OUTCOMES.find((o) => o.n === Number(n));

export const DECKS = {
  'linux-commands': ['🐧', 'Linux commands'], 'bash-syntax': ['🐚', 'Bash syntax'], 'regex-and-sed-grep': ['🔎', 'Regex, grep & sed'],
  'gdb-commands': ['🐞', 'gdb commands'], 'c-pointers-memory': ['🧠', 'C pointers & memory'], 'bit-tricks': ['⚡', 'Bits & binary'],
  'file-api': ['📂', 'Linux file API'], 'linked-list-ops': ['🔗', 'Linked lists'], 'astar-terms': ['⭐', 'A* search'],
  'pthreads-api': ['🧵', 'pthreads'], 'mpi-api': ['📨', 'MPI'], 'scraping-and-http': ['🌐', 'Scraping & HTTP'],
};
export const deckInfo = (id) => ({ emoji: (DECKS[id] || ['🃏'])[0], title: (DECKS[id] || [, id.replace(/-/g, ' ')])[1] });

/** small stable hash (FNV-1a, 32 bit) used to give every question and flashcard an id that survives re-ordering */
export function hash(s) {
  let x = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(36);
}
export const qKey = (q) => 'q' + hash(String(q.q));
export const cardKey = (c) => 'c' + hash(String(c.q));

export const tagNum = (q, k) => { const v = Number(q.tags && q.tags[k]); return Number.isFinite(v) && v > 0 ? v : null; };
export const isMcq = (q) => q.options && q.options.length >= 2 && q.correct >= 0;
export const isRubricOnly = (q) => !isMcq(q) && !(q.answers && q.answers.length);

// ---------------- exams ----------------
/** [{q, n, section, sectionTitle, weight}] in exam order. A question is worth section points / questions in that section. */
export function flattenExam(exam) {
  const out = [];
  exam.sections.forEach((s, si) => {
    const w = s.points != null && s.questions.length ? s.points / s.questions.length : 1;
    s.questions.forEach((q) => out.push({ q, n: out.length + 1, section: si, sectionTitle: s.title, weight: w }));
  });
  return out;
}
export const examMaxPoints = (exam) => flattenExam(exam).reduce((a, i) => a + i.weight, 0);

/** "1 point | Skip empty strings." lines of an @@ rubric */
export function parseRubric(text) {
  return String(text || '').split('\n').map((l) => l.match(/^\s*(\d+(?:\.\d+)?)\s*(?:points?|pts?)\s*\|\s*(.+?)\s*$/i)).filter(Boolean).map((m) => ({ pts: Number(m[1]), text: m[2] }));
}

/**
 * Grade one answer. `answer` is {opt: original option index} for multiple choice, {text} for typed answers.
 * Returns {status:'correct'|'wrong'|'blank'|'self', credit: 0..1}. Rubric-only questions are 'self' and get their credit later.
 */
export function gradeAnswer(q, answer) {
  if (isMcq(q)) {
    if (!answer || answer.opt == null) return { status: 'blank', credit: 0 };
    return answer.opt === q.correct ? { status: 'correct', credit: 1 } : { status: 'wrong', credit: 0 };
  }
  const text = answer && answer.text != null ? String(answer.text) : '';
  if (isRubricOnly(q)) return { status: text.trim() ? 'self' : 'blank', credit: 0 };
  if (!text.trim()) return { status: 'blank', credit: 0 };
  return checkAnswer(q.answers, text).ok ? { status: 'correct', credit: 1 } : { status: 'wrong', credit: 0 };
}

/** credit for a rubric question from the set of ticked line indexes */
export function rubricCredit(q, ticked) {
  const lines = parseRubric(q.rubric);
  const total = lines.reduce((a, l) => a + l.pts, 0);
  if (!total) return ticked && ticked.length ? 1 : 0;
  return lines.reduce((a, l, i) => a + ((ticked || []).includes(i) ? l.pts : 0), 0) / total;
}

/**
 * Score a whole attempt. `answers[n]` per question number, `self[n]` = ticked rubric indexes.
 * -> {score, max, pct, rows:[{item, status, credit, got}], perOutcome:{n:{got,max}}, perSection:[{title,got,max}], perType:{t:{got,max}}}
 */
export function scoreExam(exam, answers = {}, self = {}) {
  const items = flattenExam(exam);
  const rows = items.map((item) => {
    const g = gradeAnswer(item.q, answers[item.n]);
    let credit = g.credit;
    if (g.status === 'self') credit = rubricCredit(item.q, self[item.n]);
    return { item, status: g.status, credit, got: credit * item.weight };
  });
  const sum = (arr, f) => arr.reduce((a, r) => a + f(r), 0);
  const perOutcome = {}, perType = {};
  const perSection = exam.sections.map((s, si) => {
    const rs = rows.filter((r) => r.item.section === si);
    return { title: s.title, got: sum(rs, (r) => r.got), max: sum(rs, (r) => r.item.weight) };
  });
  for (const r of rows) {
    const o = tagNum(r.item.q, 'outcome'), t = (r.item.q.tags && r.item.q.tags.type) || (isMcq(r.item.q) ? 'mcq' : 'short');
    if (o) { const p = (perOutcome[o] ||= { got: 0, max: 0 }); p.got += r.got; p.max += r.item.weight; }
    const pt = (perType[t] ||= { got: 0, max: 0 }); pt.got += r.got; pt.max += r.item.weight;
  }
  const score = sum(rows, (r) => r.got), max = sum(rows, (r) => r.item.weight);
  return { score, max, pct: max ? (score / max) * 100 : 0, rows, perOutcome, perSection, perType };
}

/** a compact record of one finished attempt, for history and the outcome dashboard */
export function attemptRecord(sc, secs, at = Date.now()) {
  return { at, score: round1(sc.score), max: round1(sc.max), pct: round1(sc.pct), secs, perOutcome: Object.fromEntries(Object.entries(sc.perOutcome).map(([k, v]) => [k, { got: round1(v.got), max: round1(v.max) }])) };
}
export const round1 = (x) => Math.round(x * 10) / 10;

// ---------------- question statistics ----------------
export const blankStudy = () => ({ q: {}, cards: {}, exams: {}, review: {}, active: null, cardXp: {}, examXp: {} });

/** remember how a question went: {n: times seen, ok: times right, last: 1|0, o: outcome, xp: true once XP was granted} */
export function recordQuestion(st, q, ok, now = Date.now()) {
  const k = qKey(q);
  const r = (st.q[k] ||= { n: 0, ok: 0, last: 0, o: tagNum(q, 'outcome'), w: tagNum(q, 'week'), at: 0 });
  r.n++; if (ok) r.ok++; r.last = ok ? 1 : 0; r.at = now;
  return r;
}

/** which practice questions to ask first: never seen (0.5) and recently wrong (0) before recently right (1) */
export function priority(st, q) {
  const r = st.q[qKey(q)];
  if (!r) return 0.5;
  return r.last ? 1 + Math.min(r.ok / Math.max(1, r.n), 1) : r.ok / Math.max(1, r.n) * 0.4;
}

export function filterBank(content, f = {}) {
  const out = [];
  for (const b of content.bank) b.questions.forEach((q, i) => {
    const o = tagNum(q, 'outcome'), w = tagNum(q, 'week'), d = tagNum(q, 'difficulty'), t = (q.tags && q.tags.type) || (isMcq(q) ? 'mcq' : 'short');
    if (f.outcomes && f.outcomes.size && !f.outcomes.has(o)) return;
    if (f.types && f.types.size && !f.types.has(t)) return;
    if (f.diffs && f.diffs.size && !f.diffs.has(d)) return;
    if (f.weekMax && w && w > f.weekMax) return;
    if (f.weekMin && w && w < f.weekMin) return;
    out.push({ ...q, from: [w ? `Week ${w}` : null, outcomeInfo(o) ? outcomeInfo(o).short : null].filter(Boolean).join(' · '), bankId: b.id });
  });
  return out;
}

// ---------------- outcome mastery ----------------
/**
 * Per outcome: lesson stars, practice accuracy and the latest exam result, combined into one 0-100 mastery number.
 * `lessonStarsFn(lesson)` -> {count 0..3} (passed in so this file stays free of the store).
 */
export function outcomeMastery(content, st, lessonStarsFn) {
  const res = {};
  for (const o of OUTCOMES) res[o.n] = { o, lessons: 0, stars: 0, seen: 0, ok: 0, asked: 0, pool: 0, examGot: 0, examMax: 0, learn: null, practice: null, exam: null, mastery: null };
  for (const l of content.lessons) for (const n of l.outcomes || []) if (res[n]) { res[n].lessons++; res[n].stars += lessonStarsFn(l).count / 3; }
  for (const b of content.bank) for (const q of b.questions) { const n = tagNum(q, 'outcome'); if (res[n]) res[n].pool++; }
  for (const [k, r] of Object.entries(st.q)) { if (res[r.o]) { res[r.o].seen++; res[r.o].asked += r.n; res[r.o].ok += r.ok; } void k; }
  for (const list of Object.values(st.exams)) {
    const last = Array.isArray(list) ? list[list.length - 1] : null;
    if (!last) continue;
    for (const [n, v] of Object.entries(last.perOutcome || {})) if (res[n]) { res[n].examGot += v.got; res[n].examMax += v.max; }
  }
  for (const r of Object.values(res)) {
    r.learn = r.lessons ? (r.stars / r.lessons) * 100 : null;
    // accuracy counts every attempt, but you only earn full marks after answering at least 12 distinct questions
    r.practice = r.asked ? (r.ok / r.asked) * 100 * Math.min(1, r.seen / 12) : null;
    r.exam = r.examMax ? (r.examGot / r.examMax) * 100 : null;
    const parts = [[r.learn, 0.35], [r.practice, 0.4], [r.exam, 0.25]].filter(([v]) => v != null);
    const wsum = parts.reduce((a, [, w]) => a + w, 0);
    r.mastery = wsum ? parts.reduce((a, [v, w]) => a + v * w, 0) / wsum : null;
  }
  return res;
}

// ---------------- flashcards (Leitner boxes) ----------------
export const BOX_DAYS = [0, 1, 3, 7, 16, 35];
export const RATINGS = ['Again', 'Hard', 'Good', 'Easy'];
const addDays = (dayStr, n) => { const d = new Date(dayStr + 'T12:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** rating 0 Again, 1 Hard, 2 Good, 3 Easy. Returns the new card record; `again` cards come back in the same session. */
export function rateCard(card, rating, todayStr) {
  const c = { box: 0, due: todayStr, seen: 0, lapses: 0, first: todayStr, ...(card || {}) };
  c.seen++;
  if (rating === 0) { c.box = 0; c.lapses++; c.due = todayStr; }
  else if (rating === 1) { c.box = Math.max(1, c.box); c.due = addDays(todayStr, Math.max(1, Math.floor(BOX_DAYS[c.box] / 2))); }
  else { c.box = Math.min(BOX_DAYS.length - 1, c.box + (rating === 3 ? 2 : 1)); c.due = addDays(todayStr, BOX_DAYS[c.box]); }
  return c;
}
export const isNew = (st, card) => !st.cards[cardKey(card)];
export const isDue = (st, card, todayStr) => { const c = st.cards[cardKey(card)]; return !c || c.due <= todayStr; };
export const deckCounts = (st, deck, todayStr) => {
  let due = 0, fresh = 0, mastered = 0;
  for (const c of deck.cards) {
    const r = st.cards[cardKey(c)];
    if (!r) fresh++; else { if (r.due <= todayStr) due++; if (r.box >= 4) mastered++; }
  }
  return { total: deck.cards.length, due, fresh, mastered };
};
/** today's queue for a deck: every due card plus up to `newPerDay` unseen ones (fewer if some were already started today) */
export function buildQueue(st, deck, todayStr, newPerDay = 10) {
  const due = deck.cards.filter((c) => { const r = st.cards[cardKey(c)]; return r && r.due <= todayStr; });
  const startedToday = deck.cards.filter((c) => { const r = st.cards[cardKey(c)]; return r && r.seen === 1 && r.first === todayStr; }).length;
  const fresh = deck.cards.filter((c) => !st.cards[cardKey(c)]).slice(0, Math.max(0, newPerDay - startedToday));
  return [...due, ...fresh];
}
