import * as S from './store.js';
import * as P from './progress.js';
import { toast, confetti } from './ui.js';

const solvedCount = (c) => c.problems.filter(P.problemSolved).length;
const sweep = (c, d) => { const a = c.problems.filter((p) => p.difficulty === d); return a.length > 0 && a.every(P.problemSolved); };

export function buildAchievements(content) {
  const list = [
    { id: 'hello', emoji: '👋', name: 'Hello, World', desc: 'Run your first C program.', ok: () => S.state.stats.runs >= 1 },
    { id: 'compile-err', emoji: '🤕', name: 'Fail Forward', desc: 'Survive 5 compiler errors. Everyone does.', ok: () => S.state.stats.compileErrors >= 5 },
    { id: 'segfault', emoji: '💥', name: 'Segfault Club', desc: 'Crash a program with a segmentation fault. A rite of passage.', ok: () => S.state.stats.crashes >= 1 },
    { id: 'sanitizer', emoji: '🔍', name: 'Sanitizer Saved Me', desc: 'Have AddressSanitizer or UBSan catch one of your bugs.', ok: () => S.state.stats.sanitizer >= 1 },
    { id: 'leak', emoji: '🚰', name: 'Leak Detective', desc: 'Trigger a memory-leak report from LeakSanitizer.', ok: () => S.state.stats.leaks >= 1 },
    { id: 'first-lesson', emoji: '📖', name: 'Page Turner', desc: 'Finish reading your first lesson.', ok: () => content.lessons.some((l) => P.lessonStars(l).read) },
    { id: 'quiz-perfect', emoji: '🎯', name: 'Bullseye', desc: 'Get a perfect score on a quiz.', ok: () => S.state.stats.perfectQuizzes >= 1 },
    { id: 'quiz-5', emoji: '🧠', name: 'Big Brain', desc: 'Get 5 perfect quizzes.', ok: () => S.state.stats.perfectQuizzes >= 5 },
    { id: 'review', emoji: '🔁', name: 'Spaced Out', desc: 'Complete a Daily Review.', ok: () => S.state.stats.reviews >= 1 },
    { id: 'first-solve', emoji: '🩸', name: 'First Blood', desc: 'Solve your first LeetCode problem in C.', ok: () => solvedCount(content) >= 1 },
    { id: 'solve-5', emoji: '🖐️', name: 'High Five', desc: 'Solve 5 problems.', ok: () => solvedCount(content) >= 5 },
    { id: 'solve-10', emoji: '🔟', name: 'Double Digits', desc: 'Solve 10 problems.', ok: () => solvedCount(content) >= 10 },
    { id: 'solve-20', emoji: '🚀', name: 'Twenty Club', desc: 'Solve 20 problems.', ok: () => solvedCount(content) >= 20 },
    { id: 'solve-all', emoji: '🏆', name: 'Top 30 Champion', desc: 'Solve every problem in the Gauntlet.', ok: () => solvedCount(content) >= content.problems.length },
    { id: 'easy-sweep', emoji: '🧹', name: 'Easy Sweep', desc: 'Solve every Easy problem.', ok: () => sweep(content, 'Easy') },
    { id: 'medium-sweep', emoji: '🔥', name: 'Medium Rare', desc: 'Solve every Medium problem.', ok: () => sweep(content, 'Medium') },
    { id: 'lone-wolf', emoji: '🐺', name: 'Lone Wolf', desc: 'Solve 3 problems without any hints or peeking.', ok: () => content.problems.filter((p) => { const r = S.state.problems[p.id]; return r && r.solved && !r.hints && !r.peeked; }).length >= 3 },
    { id: 'streak-3', emoji: '🔥', name: 'On Fire', desc: 'Keep a 3-day streak.', ok: () => S.streakInfo().count >= 3 },
    { id: 'streak-7', emoji: '🌋', name: 'Unstoppable', desc: 'Keep a 7-day streak.', ok: () => S.streakInfo().count >= 7 },
    { id: 'xp-1000', emoji: '💎', name: 'Grinder', desc: 'Earn 1,000 XP.', ok: () => S.state.xp >= 1000 },
    { id: 'xp-5000', emoji: '👑', name: 'Overachiever', desc: 'Earn 5,000 XP.', ok: () => S.state.xp >= 5000 },
    { id: 'chameleon', emoji: '🦎', name: 'Chameleon', desc: 'Switch between light and dark themes.', ok: () => S.state.stats.themeSwitches >= 2 },
    { id: 'night-owl', emoji: '🦉', name: 'Night Owl', desc: 'Solve a problem between midnight and 5am.', ok: () => content.problems.some((p) => { const r = S.state.problems[p.id]; return r && r.at && new Date(r.at).getHours() < 5; }) },
  ];
  for (const z of content.course.zones) {
    list.push({ id: 'zone-' + z.id, emoji: z.emoji, name: `${z.title} Cleared`, desc: `Master every lesson in ${z.title}.`, ok: () => { const p = P.zoneProgress(z.id, content); return p.total > 0 && p.done === p.total; } });
  }
  return list;
}

export function checkAchievements(content, list) {
  let fresh = [];
  for (const a of list) {
    if (S.state.ach[a.id]) continue;
    let ok = false;
    try { ok = a.ok(); } catch { /* ignore */ }
    if (ok) { S.state.ach[a.id] = Date.now(); fresh.push(a); }
  }
  if (fresh.length) {
    S.save();
    fresh.forEach((a, i) => setTimeout(() => toast({ title: `Achievement: ${a.name}`, text: a.desc, emoji: a.emoji, kind: 'ach', ms: 5200 }), i * 700));
    confetti(0.6);
  }
  return fresh;
}
