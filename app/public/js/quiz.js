// Multiple-choice quiz engine with combos, explanations and "run the snippet" verification.
import { h, clear, shuffle } from './dom.js';
import { md } from './markdown.js';
import { runnableBlock } from './runnable.js';
import { ring, bar } from './ui.js';
import { checkAnswer } from './answers.js';

const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

export function quizView({ questions, title = 'Quiz', perQ = 10, onFinish, retryLabel = 'Try again' }) {
  const root = h('div', { class: 'quiz' });
  let idx = 0, correct = 0, combo = 0, bestCombo = 0, locked = false, results = [];

  function showQuestion() {
    clear(root);
    const q = questions[idx];
    const typed = !(q.options && q.options.length >= 2 && q.correct >= 0);   // short / trace / number answers instead of options
    const order = typed ? [] : shuffle(q.options.map((_, i) => i));
    const feedback = h('div', { class: 'quiz-feedback', hidden: true });
    const nextBtn = h('button', { class: 'btn primary', hidden: true, onclick: next }, idx === questions.length - 1 ? 'See results →' : 'Next →');
    const optEls = [];
    locked = false;

    order.forEach((oi, pos) => {
      const b = h('button', { class: 'quiz-opt', type: 'button', onclick: () => choose(oi, b) },
        h('span', { class: 'quiz-key' }, letters[pos]), h('span', { class: 'quiz-text', html: '' }));
      b.querySelector('.quiz-text').appendChild(md(q.options[oi]));
      b.dataset.oi = oi;
      optEls.push(b);
    });

    /** shared by multiple choice and typed answers: score, show the explanation, offer Next */
    function conclude(ok, extra) {
      locked = true;
      if (ok) { correct++; combo++; bestCombo = Math.max(bestCombo, combo); } else combo = 0;
      results.push({ zone: q.zone, from: q.from, ok, q });
      feedback.hidden = false;
      feedback.className = 'quiz-feedback ' + (ok ? 'good' : 'bad');
      clear(feedback);
      feedback.appendChild(h('div', { class: 'quiz-verdict' },
        h('b', null, ok ? (combo >= 2 ? `🔥 Correct! ${combo} in a row` : '✓ Correct!') : '✗ Not quite'),
        ok && perQ ? h('span', { class: 'xp-tag' }, `+${perQ} XP`) : null));
      if (extra) feedback.appendChild(extra);
      if (q.why) feedback.appendChild(md(q.why));
      const m = q.q.match(/~~~c\s*\n([\s\S]*?)\n~~~/);
      if (m) feedback.appendChild(h('details', { class: 'quiz-run' }, h('summary', null, '▶ Run this code yourself to check'), runnableBlock(m[1])));
      nextBtn.hidden = false;
      nextBtn.focus();
    }

    function choose(oi, el) {
      if (locked) return;
      const ok = oi === q.correct;
      optEls.forEach((b) => {
        b.disabled = true;
        if (+b.dataset.oi === q.correct) b.classList.add('right');
      });
      if (!ok) el.classList.add('wrong');
      conclude(ok);
    }

    // ----- typed answers -----
    let answerBox = null;
    if (typed) {
      const input = q.tags && q.tags.type === 'trace' || /\n/.test(q.q) && q.answers.some((a) => a.type === 'exact' && /\\n/.test(a.value))
        ? h('textarea', { class: 'qin mono', rows: 4, placeholder: 'Type your answer', spellcheck: false })
        : h('input', { class: 'qin', type: 'text', placeholder: 'Type your answer', spellcheck: false, autocomplete: 'off' });
      const submit = () => {
        if (locked || !input.value.trim()) return;
        input.disabled = true; goBtn.disabled = true;
        const ok = checkAnswer(q.answers, input.value).ok;
        input.classList.add(ok ? 'good' : 'bad');
        conclude(ok, ok ? null : (q.solution ? h('div', { class: 'quiz-model' }, h('b', null, 'Model answer'), md(q.solution)) : null));
      };
      const goBtn = h('button', { class: 'btn success', type: 'button', onclick: submit }, '✔ Check');
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (input.tagName === 'INPUT' || e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); } });
      if (q.answers.length) answerBox = h('div', { class: 'quiz-typed' }, input, goBtn);
      else {
        // rubric-only question: write it down, compare with the model answer, grade yourself honestly
        const reveal = h('button', { class: 'btn primary', type: 'button', onclick: () => {
          reveal.hidden = true; input.disabled = true;
          feedback.hidden = false; feedback.className = 'quiz-feedback'; clear(feedback);
          feedback.append(h('b', null, 'Model answer'), md(q.solution || q.why || '(no model answer written)'), q.rubric ? h('div', null, h('b', null, 'What a full-credit answer includes'), md(q.rubric)) : null,
            h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Be honest: did you cover it? '),
              h('button', { class: 'btn success sm', type: 'button', onclick: () => { feedback.hidden = true; conclude(true); } }, '✓ I got it'),
              h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { feedback.hidden = true; conclude(false, h('div', { class: 'quiz-model' }, h('b', null, 'Model answer'), md(q.solution || ''))); } }, '✗ Not yet')));
        } }, 'Show model answer');
        answerBox = h('div', { class: 'quiz-typed' }, h('textarea', { class: 'qin', rows: 3, placeholder: 'Write your answer here, then compare with the model answer', spellcheck: false }), reveal);
      }
    }

    root.append(h('div', { class: 'quiz-top' },
      h('span', { class: 'chip' }, `Question ${idx + 1} / ${questions.length}`),
      q.from ? h('span', { class: 'chip soft' }, q.from) : null,
      combo >= 2 ? h('span', { class: 'chip fire' }, `🔥 x${combo}`) : null),
      bar(((idx) / questions.length) * 100, 'thin'),
      h('div', { class: 'quiz-q' }, md(q.q)),
      typed ? answerBox : h('div', { class: 'quiz-opts' }, optEls), feedback, h('div', { class: 'quiz-actions' }, nextBtn));
  }

  function next() {
    idx++;
    if (idx >= questions.length) finish(); else showQuestion();
  }

  function finish() {
    clear(root);
    const pct = Math.round((correct / questions.length) * 100);
    const r = onFinish ? onFinish(correct, questions.length, results) : 0;
    const gain = r && typeof r === 'object' ? r.gain || 0 : r;
    const extra = r && typeof r === 'object' ? r.node : null;
    const msg = pct === 100 ? 'Flawless! 🎯' : pct >= 75 ? 'Solid work! 💪' : pct >= 50 ? 'Getting there. Review and retry.' : 'Rough round. Re-read the lesson, then retry.';
    root.appendChild(h('div', { class: 'quiz-done' },
      ring(pct, { size: 120, stroke: 10, label: `${correct}/${questions.length}`, sub: 'correct' }),
      h('h3', null, msg),
      h('p', { class: 'muted' }, bestCombo >= 2 ? `Best streak: 🔥 ${bestCombo} in a row.` : ''),
      gain ? h('div', { class: 'xp-tag big' }, `+${gain} XP`) : (extra ? null : h('p', { class: 'muted small' }, 'No new XP: XP is awarded only for improving your best score.')),
      extra,
      h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: () => { idx = 0; correct = 0; combo = 0; bestCombo = 0; results = []; showQuestion(); } }, '↺ ' + retryLabel))));
  }

  showQuestion();
  return root;
}
