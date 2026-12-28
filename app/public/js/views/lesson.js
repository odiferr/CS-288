import { h, clear } from '../dom.js';
import { md } from '../markdown.js';
import * as S from '../store.js';
import * as P from '../progress.js';
import { tabs } from '../tabs.js';
import { quizView } from '../quiz.js';
import { challengeView } from '../challenge.js';
import { confetti } from '../ui.js';

export function lessonView(content, id, part = 'learn') {
  const idx = content.lessons.findIndex((l) => l.id === id);
  if (idx < 0) return notFound();
  const lesson = content.lessons[idx];
  const zone = content.course.zones.find((z) => z.id === lesson.zone);
  const prev = content.lessons[idx - 1], nextL = content.lessons[idx + 1];
  const root = h('div', { class: 'page lesson', style: { '--zc': zone.color } });

  const starsEl = h('span', { class: 'stars big' });
  const paintStars = () => { const s = P.lessonStars(lesson); starsEl.textContent = '★'.repeat(s.count) + '☆'.repeat(3 - s.count); };
  paintStars();

  root.appendChild(h('header', { class: 'lesson-head' },
    h('a', { class: 'crumb', href: '#/' }, `${zone.emoji} ${zone.title}`),
    h('h1', null, h('span', { class: 'lesson-emoji' }, lesson.emoji), lesson.title),
    h('p', { class: 'muted' }, lesson.summary),
    h('div', { class: 'chips-row' },
      h('span', { class: 'chip' }, `⏱ ${lesson.minutes} min`),
      h('span', { class: 'chip' }, `🧠 ${lesson.quiz.length} quiz questions`),
      h('span', { class: 'chip' }, `⚔️ ${lesson.challenges.length} exercise${lesson.challenges.length === 1 ? '' : 's'}`),
      h('span', { class: 'chip' }, `⭐ ${P.lessonXp(lesson)} XP`),
      lesson.week ? h('span', { class: 'chip' }, `📅 Week ${lesson.weekLabel}`) : null,
      lesson.outcomes.length ? h('span', { class: 'chip', title: 'Course outcomes from the syllabus' }, `🎯 Outcome${lesson.outcomes.length > 1 ? 's' : ''} ${lesson.outcomes.join(', ')}`) : null,
      lesson.hw.length ? h('span', { class: 'chip hw', title: 'Teaches the skills a homework uses, with original problems. It is not the assignment.' }, `📝 ${lesson.hw.join(' ')} skills · practice, not the assignment`) : null,
      starsEl)));

  const body = h('div', { class: 'lesson-body' });
  const t = tabs([
    { key: 'learn', label: '📖 Learn' },
    { key: 'quiz', label: '🧠 Quiz' },
    { key: 'challenge', label: '⚔️ Exercises' },
  ], { initial: part, onChange: (k) => { history.replaceState(null, '', `#/lesson/${id}` + (k === 'learn' ? '' : '/' + k)); show(k); }, cls: 'tabs-lg' });
  const paintBadges = () => {
    const s = P.lessonStars(lesson);
    t.setBadge('learn', s.read ? '✓' : '', 'good');
    t.setBadge('quiz', s.quiz ? '✓' : '', 'good');
    const solved = lesson.challenges.filter((_, i) => P.exerciseSolved(lesson, i)).length;
    t.setBadge('challenge', lesson.challenges.length ? (s.ch ? '✓' : `${solved}/${lesson.challenges.length}`) : '', s.ch ? 'good' : '');
  };
  paintBadges();
  root.appendChild(t.el);
  root.appendChild(body);

  function footerNav() {
    return h('div', { class: 'lesson-nav' },
      prev ? h('a', { class: 'btn ghost', href: `#/lesson/${prev.id}` }, `← ${prev.title}`) : h('span'),
      nextL ? h('a', { class: 'btn ghost', href: `#/lesson/${nextL.id}` }, `${nextL.title} →`) : h('a', { class: 'btn ghost', href: '#/problems' }, 'On to the Gauntlet →'));
  }

  let exIdx = Math.max(0, lesson.challenges.findIndex((_, i) => !P.exerciseSolved(lesson, i)));

  function showExercises() {
    const exs = lesson.challenges;
    const wrap = h('div', { class: 'ex-wrap' });
    const picker = h('div', { class: 'ex-picker' });
    const stage = h('div', { class: 'ex-stage' });
    const goNext = () => {
      if (exIdx < exs.length - 1) { exIdx++; paint(); } else location.hash = nextL ? `#/lesson/${nextL.id}` : '#/problems';
    };
    function paint() {
      clear(picker);
      if (exs.length > 1) {
        picker.appendChild(h('span', { class: 'ex-label' }, 'Exercises'));
        exs.forEach((ex, i) => picker.appendChild(h('button', { class: 'ex-chip' + (i === exIdx ? ' on' : '') + (P.exerciseSolved(lesson, i) ? ' done' : ''), type: 'button', onclick: () => { exIdx = i; paint(); } },
          h('b', null, P.exerciseSolved(lesson, i) ? '✓' : i + 1), ex.title)));
      }
      clear(stage);
      const ch = exs[exIdx];
      const last = exIdx === exs.length - 1;
      stage.appendChild(challengeView({
        type: 'lesson', id: exIdx === 0 ? lesson.id : `${lesson.id}#${ch.n}`, ch, content,
        taskMd: `## ${ch.title}\n\n${ch.instructions}`, baseXp: P.XP.lessonChallenge,
        onSolved: () => { paintStars(); paintBadges(); paintPicker(); },
        nextLink: last ? (nextL ? { href: `#/lesson/${nextL.id}`, label: `Next lesson: ${nextL.title} →` } : { href: '#/problems', label: 'Enter the Gauntlet →' })
          : { onClick: goNext, label: `Next exercise: ${exs[exIdx + 1].title} →` },
      }));
    }
    function paintPicker() {
      picker.querySelectorAll('.ex-chip').forEach((b, i) => {
        const done = P.exerciseSolved(lesson, i);
        b.classList.toggle('done', done);
        b.firstChild.textContent = done ? '✓' : i + 1;
      });
    }
    wrap.append(picker, stage);
    paint();
    return wrap;
  }

  function show(k) {
    clear(body);
    root.classList.toggle('wide', k === 'challenge');
    if (k === 'learn') {
      body.appendChild(md(lesson.body));
      const done = P.lessonStars(lesson).read;
      const btn = h('button', { class: 'btn primary lg', onclick: () => {
        const gain = P.markRead(lesson);
        paintStars(); paintBadges();
        if (gain) confetti(0.4);
        t.select('quiz');
      } }, done ? 'Take the quiz →' : `✓ I've got it · +${P.XP.read} XP`);
      body.appendChild(h('div', { class: 'finish card' }, h('div', null, h('b', null, done ? 'Lesson complete' : 'Done reading?'), h('p', { class: 'muted' }, 'Lock it in with the quiz, then work through the exercises. Exercise 1 is a warm-up.')), btn));
      body.appendChild(footerNav());
    } else if (k === 'quiz') {
      if (!lesson.quiz.length) { body.appendChild(h('p', { class: 'muted' }, 'No quiz for this lesson.')); return; }
      const rec = S.state.lessons[lesson.id];
      body.appendChild(h('div', { class: 'quiz-wrap' },
        h('div', { class: 'quiz-intro' }, h('h2', null, `🧠 ${lesson.title}: Quick Quiz`),
          h('p', { class: 'muted' }, `${lesson.quiz.length} questions · ${P.XP.quizPerQ} XP each · 75%+ earns the quiz star.` + (rec && rec.quiz ? ` Your best: ${rec.quiz.best}/${rec.quiz.total}.` : ''))),
        quizView({ questions: lesson.quiz, perQ: P.XP.quizPerQ, onFinish: (c, n) => { const g = P.recordQuiz(lesson.id, c, n); paintStars(); paintBadges(); if (c === n) confetti(0.7); return g; } })));
    } else {
      if (!lesson.challenges.length) { body.appendChild(h('p', { class: 'muted' }, 'This lesson has no coding exercises.')); return; }
      body.appendChild(showExercises());
    }
  }
  show(part);
  return root;
}

export const notFound = () => h('div', { class: 'page' }, h('div', { class: 'card pad' }, h('h2', null, '🕳️ Not found'), h('p', null, 'That page does not exist.'), h('a', { class: 'btn primary', href: '#/' }, 'Back to the map')));
