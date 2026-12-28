// Game state: XP, levels, streaks, per-item progress. Persisted in localStorage.
import { blankStudy } from './study.js';
const KEY = 'cquest.v1';

export const RANKS = [
  'Booting Up', 'Byte Hatchling', 'Semicolon Scout', 'Loop Looper', 'Pointer Padawan', 'Malloc Mage',
  'Heap Hero', 'Stack Sorcerer', 'Bit Wrangler', 'Algorithm Ace', 'LeetCode Legend', 'C Sage',
];
export const RANK_EMOJI = ['🌱', '🐣', '🔰', '🔁', '🧭', '🧙', '🦸', '🥞', '⚡', '🏅', '👑', '🧘'];

const blank = () => ({
  v: 1, xp: 0, streak: { count: 0, last: null }, days: {},
  lessons: {}, problems: {}, ach: {}, code: {},
  stats: { runs: 0, compileErrors: 0, crashes: 0, sanitizer: 0, leaks: 0, perfectQuizzes: 0, reviews: 0, themeSwitches: 0 },
  settings: { sanitize: true, dailyGoal: 60 },
  reviewDay: null, placement: null, study: blankStudy(),
});

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') {
      const b = blank();
      return { ...b, ...s, stats: { ...b.stats, ...s.stats }, settings: { ...b.settings, ...s.settings }, streak: { ...b.streak, ...s.streak }, study: { ...b.study, ...(s.study || {}) } };
    }
  } catch { /* ignore */ }
  return blank();
}

export let state = load();
const listeners = new Set();
export const on = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = (type, data) => listeners.forEach((fn) => { try { fn(type, data); } catch (e) { console.error(e); } });

let saveTimer = null;
export function save(silent = false) {
  clearTimeout(saveTimer);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode etc. */ }
  if (!silent) emit('change');
}
export function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => save(true), 400); }

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- levels ----------
export const xpForLevel = (L) => 50 * L * (L - 1);
export function levelInfo(xp = state.xp) {
  const level = Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * xp) / 50)) / 2));
  const base = xpForLevel(level), next = xpForLevel(level + 1);
  const ri = Math.min(level - 1, RANKS.length - 1);
  return { level, cur: xp - base, need: next - base, pct: ((xp - base) / (next - base)) * 100, rank: RANKS[ri], emoji: RANK_EMOJI[ri] };
}

// ---------- XP + streak ----------
export function addXP(n, why = '') {
  if (!n) return;
  const before = levelInfo().level;
  state.xp += n;
  const t = today();
  state.days[t] = (state.days[t] || 0) + n;
  const st = state.streak;
  if (st.last !== t) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    st.count = st.last === today(y) ? st.count + 1 : 1;
    st.last = t;
  }
  save();
  emit('xp', { n, why });
  const after = levelInfo();
  if (after.level > before) emit('levelup', after);
}

export const todayXP = () => state.days[today()] || 0;
export function streakInfo() {
  const st = state.streak, t = today();
  const y = new Date(); y.setDate(y.getDate() - 1);
  const alive = st.last === t || st.last === today(y);
  return { count: alive ? st.count : 0, doneToday: st.last === t };
}

// ---------- per-item records ----------
const newCh = () => ({ solved: false, hints: 0, peeked: false, at: null });
export function lessonRec(id) {
  const r = (state.lessons[id] ||= { read: false, quiz: null, ch: newCh() });
  r.ch ||= newCh();
  return r;
}
/** Records for lesson exercises: "id" is exercise 1, "id#2" is exercise 2, and so on. */
export function chRec(type, id) {
  if (type === 'lesson') {
    const [base, n] = String(id).split('#');
    const r = lessonRec(base);
    if (!n || n === '1') return r.ch;
    return ((r.exs ||= {})[n] ||= newCh());
  }
  return (state.problems[id] ||= newCh());
}

export function solveXp(base, rec) {
  if (rec.peeked) return { xp: Math.round((base * 0.2) / 5) * 5, notes: ['Peeked at the solution (20%)'] };
  const notes = [`Base ${base}`];
  let xp = base;
  const hintCost = Math.round(base * 0.1) * Math.min(rec.hints, 3);
  if (hintCost) { xp -= hintCost; notes.push(`${rec.hints} hint${rec.hints > 1 ? 's' : ''} used (-${hintCost})`); }
  else { xp += 25; notes.push('Clean solve bonus (+25)'); }
  return { xp, notes };
}

export function noteStat(key, n = 1) { state.stats[key] = (state.stats[key] || 0) + n; save(true); }

export function exportData() { return JSON.stringify(state, null, 2); }
export function importData(text) {
  const s = JSON.parse(text);
  if (!s || typeof s !== 'object' || typeof s.xp !== 'number') throw new Error('Not a CS288 Quest save file');
  const b = blank();
  state = { ...b, ...s, study: { ...b.study, ...(s.study || {}) } };
  save();
}
export function resetAll() { state = blank(); save(); }
