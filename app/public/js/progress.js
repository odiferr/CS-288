// Derived progress: stars, mastery, zone completion, "what next". Plus the actions that award XP.
import * as S from './store.js';

export const XP = { read: 20, quizPerQ: 10, lessonChallenge: 40, review: 5, problem: { Easy: 100, Medium: 200, Hard: 300 } };

export function lessonStars(l) {
  const r = S.state.lessons[l.id];
  const read = !!(r && r.read);
  const quiz = !!(r && r.quiz && r.quiz.total && r.quiz.best / r.quiz.total >= 0.75);
  const ch = !l.challenges.length || l.challenges.every((_, i) => { const rec = i === 0 ? r && r.ch : r && r.exs && r.exs[i + 1]; return !!(rec && rec.solved); });
  return { read, quiz, ch, count: (read ? 1 : 0) + (quiz ? 1 : 0) + (ch ? 1 : 0) };
}
export const lessonXp = (l) => XP.read + l.quiz.length * XP.quizPerQ + l.challenges.length * XP.lessonChallenge;
export const exerciseSolved = (l, i) => { const r = S.state.lessons[l.id]; const rec = i === 0 ? r && r.ch : r && r.exs && r.exs[i + 1]; return !!(rec && rec.solved); };
export const lessonMastered = (l) => lessonStars(l).count === 3;
export const problemSolved = (p) => !!(S.state.problems[p.id] && S.state.problems[p.id].solved);

export function zoneProgress(zoneId, content) {
  const ls = content.lessons.filter((l) => l.zone === zoneId);
  const done = ls.filter(lessonMastered).length;
  return { done, total: ls.length, pct: ls.length ? (done / ls.length) * 100 : 0 };
}
export function gauntletProgress(content) {
  const done = content.problems.filter(problemSolved).length;
  return { done, total: content.problems.length, pct: content.problems.length ? (done / content.problems.length) * 100 : 0 };
}

/** The most useful thing to do next: first unfinished lesson, else first unsolved problem. */
export function nextUp(content) {
  const l = content.lessons.find((x) => !lessonMastered(x));
  if (l) {
    const st = lessonStars(l);
    const part = !st.read ? 'learn' : !st.quiz ? 'quiz' : 'challenge';
    return { type: 'lesson', item: l, href: `#/lesson/${l.id}` + (part === 'learn' ? '' : '/' + part), label: part === 'learn' ? 'Start lesson' : part === 'quiz' ? 'Take the quiz' : 'Do the challenge' };
  }
  const p = content.problems.find((x) => !problemSolved(x));
  if (p) return { type: 'problem', item: p, href: `#/problem/${p.id}`, label: 'Solve next problem' };
  return null;
}

// ---------- actions ----------
export function markRead(l) {
  const r = S.lessonRec(l.id);
  if (r.read) return 0;
  r.read = true; S.save();
  S.addXP(XP.read, 'lesson');
  return XP.read;
}

/** Record a finished quiz. XP is only awarded for the best-ever improvement. */
export function recordQuiz(id, correct, total) {
  const r = S.lessonRec(id);
  const prevBest = r.quiz ? r.quiz.best : 0;
  r.quiz = { best: Math.max(prevBest, correct), total };
  const gain = Math.max(0, correct - prevBest) * XP.quizPerQ;
  if (correct === total && total > 0 && prevBest < total) S.noteStat('perfectQuizzes');
  S.save();
  if (gain) S.addXP(gain, 'quiz');
  return gain;
}

export function useHint(type, id, count) {
  const rec = S.chRec(type, id);
  if (count > rec.hints) { rec.hints = count; S.save(true); }
}
export function peek(type, id) {
  const rec = S.chRec(type, id);
  if (!rec.peeked) { rec.peeked = true; S.save(true); }
}
/** Mark solved, returns XP breakdown, or null when already solved. */
export function solve(type, id, base) {
  const rec = S.chRec(type, id);
  if (rec.solved) return null;
  const res = S.solveXp(base, rec);
  rec.solved = true; rec.at = Date.now();
  S.save();
  S.addXP(res.xp, type + '-solve');
  return res;
}

export function reviewAvailable() { return S.state.reviewDay !== S.today(); }
