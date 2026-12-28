// Exam Lab: the hub, closed-book timed exams (quizzes, midterms, finals) and the score report.
import { h, clear, shuffle } from '../dom.js';
import { md } from '../markdown.js';
import * as S from '../store.js';
import * as St from '../study.js';
import { bar, ring, confirmDialog, toast, confetti } from '../ui.js';
import { notFound } from './lesson.js';

const ST = () => {
  const d = St.blankStudy();
  for (const k of Object.keys(d)) if (S.state.study[k] == null) S.state.study[k] = d[k];
  return S.state.study;
};
const fmtTime = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const pct = (x) => `${Math.round(x)}%`;
const pts = (x) => (Math.round(x * 10) / 10).toString();
const examOrder = (a, b) => (a.week || 99) - (b.week || 99) || kindRank(a) - kindRank(b) || a.id.localeCompare(b.id);
const kindRank = (e) => (e.id.startsWith('quiz') ? 0 : e.id.startsWith('midterm') ? 1 : 2);

const outcomesOf = (exam) => [...new Set(St.flattenExam(exam).map((i) => St.tagNum(i.q, 'outcome')).filter(Boolean))].sort((a, b) => a - b);
const kindName = (e) => (e.id.startsWith('quiz') ? 'Quiz' : e.id.startsWith('midterm') ? 'Midterm' : 'Final');
const mockLabel = (e) => (/-b$/.test(e.id) ? 'second mock' : null);

// ---------------------------------------------------------------- hub
export function examsHub(content) {
  const st = ST();
  const root = h('div', { class: 'page' });
  root.appendChild(h('header', { class: 'page-head' }, h('div', null,
    h('h1', null, '🎓 Exam Lab'),
    h('p', { class: 'muted' }, 'Closed-book practice that mirrors the syllabus: five quizzes (weeks 3, 5, 7, 11, 13), a midterm and a final. Quizzes are 25% of the course grade, the midterm 30%, the final 30%.'))));

  const due = content.flashcards.reduce((a, d) => a + St.deckCounts(st, d, S.today()).due + St.deckCounts(st, d, S.today()).fresh, 0);
  const seen = Object.keys(st.q).length, total = content.bank.reduce((a, b) => a + b.questions.length, 0);
  root.appendChild(h('div', { class: 'quests' },
    tile('🎯', 'Practice by topic', `${total} original exam-style questions. Filter by outcome, week, type and difficulty. You have seen ${seen}.`, '#/practice'),
    tile('🃏', 'Flashcards', `${content.flashcards.length} decks of reading-and-decoding cards with spaced repetition.${due ? ` ${due} waiting.` : ''}`, '#/flashcards'),
    tile('🧭', 'Outcomes dashboard', 'See where you stand on each of the 13 course outcomes and what to drill next.', '#/outcomes')));

  if (st.active) {
    const ex = content.exams.find((e) => e.id === st.active.id);
    if (ex) root.appendChild(h('div', { class: 'card pad exam-resume' },
      h('div', null, h('b', null, `⏱ ${ex.title} is in progress`), h('div', { class: 'muted small' }, `${fmtTime(st.active.startedAt + st.active.limitMs - Date.now())} left on the clock. The timer keeps running while you are away.`)),
      h('a', { class: 'btn primary', href: `#/exam/${ex.id}` }, 'Resume exam →')));
  }

  root.appendChild(h('h2', { class: 'section-title' }, '📝 Timed exams'));
  const grid = h('div', { class: 'exam-grid' });
  for (const e of [...content.exams].sort(examOrder)) {
    const att = st.exams[e.id] || [], best = att.length ? Math.max(...att.map((a) => a.pct)) : null;
    const n = St.flattenExam(e).length;
    grid.appendChild(h('article', { class: 'card exam-card kind-' + kindName(e).toLowerCase() },
      h('div', { class: 'exam-card-top' }, h('span', { class: 'chip' }, kindName(e)), e.week ? h('span', { class: 'chip soft' }, `Week ${e.week}`) : null, mockLabel(e) ? h('span', { class: 'chip soft' }, mockLabel(e)) : null),
      h('h3', null, e.title),
      h('div', { class: 'exam-facts' }, h('span', null, `⏱ ${e.minutes} min`), h('span', null, `❓ ${n} questions`), h('span', null, `🎯 ${e.points} pts`)),
      h('div', { class: 'exam-oc' }, outcomesOf(e).map((o) => h('span', { class: 'oc-dot', title: `Outcome ${o}: ${St.outcomeInfo(o).short}` }, St.outcomeInfo(o).emoji))),
      best != null ? h('div', { class: 'exam-best' }, bar(best, best >= 80 ? 'good' : ''), h('small', null, `Best ${pct(best)} · ${att.length} attempt${att.length > 1 ? 's' : ''}`)) : h('div', { class: 'exam-best muted small' }, 'Not attempted yet'),
      h('div', { class: 'row' },
        h('a', { class: 'btn primary sm', href: `#/exam/${e.id}` }, st.active && st.active.id === e.id ? 'Resume' : att.length ? 'Retake' : 'Start'),
        st.review[e.id] ? h('a', { class: 'btn ghost sm', href: `#/exam/${e.id}/review` }, 'Last report') : null)));
  }
  root.appendChild(grid);
  root.appendChild(h('p', { class: 'muted small honour' }, '📖 Honour system: the answers ship with the page, so the exam is only as honest as you are. Close the notes, set the timer, and treat a bad score as free information. These are original practice questions, not the real exams, and nothing here replaces doing your own homework.'));
  return root;
}
const tile = (emoji, title, text, href) => h('a', { class: 'quest card', href }, h('span', { class: 'quest-emoji' }, emoji), h('b', null, title), h('small', null, text));

// ---------------------------------------------------------------- routing: #/exam/<id>[/review]
export function examRoute(content, id, sub) {
  const exam = content.exams.find((e) => e.id === id);
  if (!exam) return notFound();
  const st = ST();
  if (sub === 'review') return reviewView(content, exam);
  if (st.active && st.active.id === id) return runView(content, exam);
  return preflight(content, exam);
}

function preflight(content, exam) {
  const st = ST();
  const items = St.flattenExam(exam);
  const root = h('div', { class: 'page narrow' });
  const secs = items.reduce((a, i) => a + (Number(i.q.tags && i.q.tags.time) || 0), 0);
  const att = st.exams[exam.id] || [];
  root.appendChild(h('a', { class: 'muted small', href: '#/exams' }, '← Exam Lab'));
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, `${exam.title}`), h('p', { class: 'muted' }, `${items.length} questions · ${exam.points} points · ${exam.minutes} minutes${exam.week ? ` · covers up to week ${exam.week}` : ''}`))));
  const rules = h('ul', { class: 'exam-rules' },
    h('li', null, h('b', null, 'Closed book. '), 'No notes, no search, no editor, no terminal. You are practising recall under time pressure.'),
    h('li', null, h('b', null, 'No feedback until you submit. '), 'Answers, explanations and your score appear in the report afterwards.'),
    h('li', null, h('b', null, 'The clock keeps running. '), 'It is saved, so a page refresh does not reset it. When it hits zero the exam submits itself.'),
    h('li', null, h('b', null, 'Typed answers '), 'are compared after trimming spaces. Write exactly what the command or program would print.'),
    h('li', null, h('b', null, 'Handwritten items '), 'are meant for paper: write your answer on paper (or in the box), then grade yourself against the rubric in the report.'));
  root.appendChild(h('div', { class: 'card pad' }, exam.intro ? md(exam.intro) : null, rules,
    secs ? h('p', { class: 'muted small' }, `Pace check: the questions are tagged with about ${Math.round(secs / 60)} minutes of work in total.`) : null,
    att.length ? h('p', { class: 'muted small' }, `Previous attempts: ${att.slice(-5).map((a) => pct(a.pct)).join(', ')}`) : null,
    h('div', { class: 'row' },
      h('button', { class: 'btn primary lg', type: 'button', onclick: start }, `▶ Start the ${exam.minutes}-minute clock`),
      st.review[exam.id] ? h('a', { class: 'btn ghost', href: `#/exam/${exam.id}/review` }, 'See last report') : null)));
  async function start() {
    if (st.active && st.active.id !== exam.id) {
      const other = content.exams.find((e) => e.id === st.active.id);
      if (!(await confirmDialog('Replace the exam in progress?', `"${other ? other.title : st.active.id}" is still running. Starting this one throws that attempt away.`, 'Start new exam'))) return;
    }
    const perm = {};
    for (const it of items) if (St.isMcq(it.q)) perm[it.n] = shuffle(it.q.options.map((_, i) => i));
    st.active = { id: exam.id, startedAt: Date.now(), limitMs: exam.minutes * 60000, answers: {}, flags: {}, perm, idx: 0 };
    S.save(true);
    location.hash = `#/exam/${exam.id}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
  return root;
}

// ---------------------------------------------------------------- the running exam
function runView(content, exam) {
  const st = ST(), a = st.active;
  const items = St.flattenExam(exam);
  const root = h('div', { class: 'page exam-run' });
  const timer = h('span', { class: 'timer' });
  const body = h('div', { class: 'exam-q' });
  const palette = h('div', { class: 'palette', role: 'navigation', 'aria-label': 'Questions' });
  let tick = null, done = false;

  const answered = (n) => { const v = a.answers[n]; return !!v && (v.opt != null || (v.text && v.text.trim())); };
  const unanswered = () => items.filter((i) => !answered(i.n)).length;

  function paintTimer() {
    const left = a.startedAt + a.limitMs - Date.now();
    timer.textContent = '⏱ ' + fmtTime(left);
    timer.classList.toggle('low', left < 5 * 60000);
    timer.classList.toggle('crit', left < 60000);
    if (left <= 0 && !done) { toast({ title: "Time's up", text: 'Your exam was submitted automatically.', emoji: '⏰', kind: 'bad', ms: 6000 }); finish(true); }
  }
  // stop ticking once the page has been replaced (the first paint happens before the view is attached, so only check here)
  tick = setInterval(() => { if (!root.isConnected) clearInterval(tick); else paintTimer(); }, 1000);

  function paintPalette() {
    clear(palette);
    for (const it of items) {
      palette.appendChild(h('button', { class: 'pal-btn' + (answered(it.n) ? ' done' : '') + (a.flags[it.n] ? ' flag' : '') + (a.idx === it.n - 1 ? ' cur' : ''), type: 'button', title: `Question ${it.n}`, onclick: () => go(it.n - 1) }, String(it.n)));
    }
  }

  function go(i) { a.idx = Math.max(0, Math.min(items.length - 1, i)); S.saveSoon(); paintQuestion(); paintPalette(); }

  function paintQuestion() {
    const it = items[a.idx], q = it.q;
    clear(body);
    body.appendChild(h('div', { class: 'exam-q-top' },
      h('span', { class: 'chip' }, `Question ${it.n} / ${items.length}`), h('span', { class: 'chip soft' }, it.sectionTitle),
      h('span', { class: 'chip soft' }, `${pts(it.weight)} pt${it.weight === 1 ? '' : 's'}`),
      h('button', { class: 'btn ghost sm' + (a.flags[it.n] ? ' on' : ''), type: 'button', onclick: () => { a.flags[it.n] = !a.flags[it.n]; S.saveSoon(); paintQuestion(); paintPalette(); } }, a.flags[it.n] ? '🚩 Flagged' : '⚑ Flag for review')));
    body.appendChild(h('div', { class: 'quiz-q' }, md(q.q)));
    if (St.isMcq(q)) {
      const order = a.perm[it.n] || q.options.map((_, i) => i);
      body.appendChild(h('div', { class: 'quiz-opts' }, order.map((oi, pos) => {
        const sel = a.answers[it.n] && a.answers[it.n].opt === oi;
        const b = h('button', { class: 'quiz-opt' + (sel ? ' sel' : ''), type: 'button', 'aria-pressed': sel ? 'true' : 'false', onclick: () => {
          a.answers[it.n] = sel ? {} : { opt: oi }; S.saveSoon(); paintQuestion(); paintPalette();
        } }, h('span', { class: 'quiz-key' }, 'ABCDEF'[pos]), h('span', { class: 'quiz-text' }));
        b.querySelector('.quiz-text').appendChild(md(q.options[oi]));
        return b;
      })));
    } else {
      const long = St.isRubricOnly(q) || (q.tags && q.tags.type === 'trace' && /\\n/.test(JSON.stringify(q.answers)));
      const box = long
        ? h('textarea', { class: 'qin mono', rows: St.isRubricOnly(q) ? 8 : 4, placeholder: St.isRubricOnly(q) ? 'Write your answer here (or on paper), then grade yourself in the report' : 'Type your answer', spellcheck: false })
        : h('input', { class: 'qin', type: 'text', placeholder: 'Type your answer', spellcheck: false, autocomplete: 'off' });
      box.value = (a.answers[it.n] && a.answers[it.n].text) || '';
      box.addEventListener('input', () => { a.answers[it.n] = { text: box.value }; S.saveSoon(); paintPalette(); });
      body.appendChild(h('div', { class: 'quiz-typed' }, box));
    }
    body.appendChild(h('div', { class: 'exam-nav' },
      h('button', { class: 'btn ghost', type: 'button', disabled: a.idx === 0, onclick: () => go(a.idx - 1) }, '← Previous'),
      a.idx < items.length - 1
        ? h('button', { class: 'btn primary', type: 'button', onclick: () => go(a.idx + 1) }, 'Next →')
        : h('button', { class: 'btn success', type: 'button', onclick: submit }, '✔ Review and submit')));
  }

  async function submit() {
    const un = unanswered(), fl = Object.values(a.flags).filter(Boolean).length;
    const lines = [un ? `${un} question${un > 1 ? 's are' : ' is'} unanswered.` : 'Every question has an answer.', fl ? `${fl} flagged for review.` : null, `${fmtTime(a.startedAt + a.limitMs - Date.now())} left on the clock.`].filter(Boolean).join(' ');
    if (await confirmDialog('Submit the exam?', lines + ' You cannot change answers after submitting.', 'Submit')) finish(false);
  }

  function finish(auto) {
    if (done) return; done = true; clearInterval(tick);
    const secs = Math.round(Math.min(Date.now() - a.startedAt, a.limitMs) / 1000);
    const sc = St.scoreExam(exam, a.answers, {});
    const list = (st.exams[exam.id] ||= []);
    list.push(St.attemptRecord(sc, secs));
    if (list.length > 20) list.splice(0, list.length - 20);
    st.review[exam.id] = { at: Date.now(), answers: a.answers, perm: a.perm, self: {}, secs, auto: !!auto };
    for (const r of sc.rows) if (r.status !== 'self') St.recordQuestion(st, r.item.q, r.status === 'correct');
    const earned = Math.round(sc.pct * 1.5), prev = (st.examXp[exam.id] || 0), gain = Math.max(0, earned - prev);
    st.examXp[exam.id] = Math.max(earned, prev);
    st.active = null;
    S.save(true);
    if (gain) S.addXP(gain, 'exam');
    if (sc.pct >= 85) confetti(0.8);
    location.hash = `#/exam/${exam.id}/review`;
  }

  const onKey = (e) => {
    if (!root.isConnected) { document.removeEventListener('keydown', onKey); return; }
    if (/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') go(a.idx + 1); else if (e.key === 'ArrowLeft') go(a.idx - 1);
  };
  document.addEventListener('keydown', onKey);

  root.appendChild(h('div', { class: 'exam-bar card' },
    h('div', null, h('b', null, exam.title), h('span', { class: 'muted small' }, ' · closed book')), h('span', { class: 'grow' }), timer,
    h('button', { class: 'btn success sm', type: 'button', onclick: submit }, 'Submit')));
  root.appendChild(h('div', { class: 'exam-layout' }, h('div', { class: 'card pad exam-main' }, body), h('aside', { class: 'card pad exam-side' }, h('b', null, 'Questions'), palette,
    h('div', { class: 'pal-legend' }, h('span', null, h('i', { class: 'pal-btn done' }), 'answered'), h('span', null, h('i', { class: 'pal-btn flag' }), 'flagged'), h('span', null, h('i', { class: 'pal-btn' }), 'blank')))));
  paintTimer(); paintPalette(); paintQuestion();
  if (a.startedAt + a.limitMs - Date.now() <= 0) setTimeout(() => finish(true), 0);
  return root;
}

// ---------------------------------------------------------------- the report
function reviewView(content, exam) {
  const st = ST(), rv = st.review[exam.id];
  const root = h('div', { class: 'page narrow-ish' });
  root.appendChild(h('a', { class: 'muted small', href: '#/exams' }, '← Exam Lab'));
  if (!rv) {
    root.appendChild(h('div', { class: 'card pad' }, h('h2', null, 'No report yet'), h('p', null, `You have not finished ${exam.title}.`), h('a', { class: 'btn primary', href: `#/exam/${exam.id}` }, 'Go to the exam')));
    return root;
  }
  const summary = h('div', { class: 'report-summary' });
  const rows = h('div', { class: 'report-rows' });
  let filter = 'all';
  const sc = () => St.scoreExam(exam, rv.answers, rv.self || (rv.self = {}));

  function persist(s) {
    const list = st.exams[exam.id];
    if (list && list.length) list[list.length - 1] = St.attemptRecord(s, rv.secs, list[list.length - 1].at);
    S.saveSoon();
  }

  function paintSummary() {
    const s = sc();
    clear(summary);
    const grade = s.pct >= 90 ? 'A range' : s.pct >= 80 ? 'B range' : s.pct >= 70 ? 'C range' : s.pct >= 60 ? 'D range' : 'below passing';
    const selfPending = s.rows.filter((r) => r.status === 'self' && !(rv.self[r.item.n] || []).length).length;
    const typeNames = { mcq: 'Multiple choice', trace: 'Trace the output', bug: 'Find the defect', oneliner: 'Write the command', memory: 'Memory and bytes', short: 'Short answer' };
    summary.append(
      h('div', { class: 'card pad report-head' },
        ring(s.pct, { size: 132, stroke: 12, label: pct(s.pct), sub: grade }),
        h('div', { class: 'grow' },
          h('h1', null, exam.title), h('p', { class: 'muted' }, `${pts(s.score)} / ${pts(s.max)} points · ${Math.floor(rv.secs / 60)} min ${rv.secs % 60} s of ${exam.minutes} min${rv.auto ? ' (time ran out)' : ''}`),
          selfPending ? h('p', { class: 'warn-note' }, `✍ ${selfPending} handwritten question${selfPending > 1 ? 's are' : ' is'} still ungraded. Compare with the model answer below and tick what you covered.`) : null,
          h('div', { class: 'row' }, h('a', { class: 'btn primary', href: `#/exam/${exam.id}` }, '↺ Retake'), h('a', { class: 'btn ghost', href: '#/exams' }, 'All exams')))),
      h('div', { class: 'report-cols' },
        h('div', { class: 'card pad' }, h('h3', null, 'By section'), s.perSection.map((x) => h('div', { class: 'rbar' }, h('span', null, x.title), bar(x.max ? (x.got / x.max) * 100 : 0, x.got === x.max ? 'good' : ''), h('b', null, `${pts(x.got)}/${pts(x.max)}`)))),
        h('div', { class: 'card pad' }, h('h3', null, 'By question type'), Object.entries(s.perType).map(([t, x]) => h('div', { class: 'rbar' }, h('span', null, typeNames[t] || t), bar(x.max ? (x.got / x.max) * 100 : 0, x.got === x.max ? 'good' : ''), h('b', null, `${pts(x.got)}/${pts(x.max)}`))))),
      h('div', { class: 'card pad' }, h('h3', null, 'By course outcome'),
        h('p', { class: 'muted small' }, 'Your weakest outcomes are first. Each one links to a focused drill.'),
        Object.entries(s.perOutcome).sort((x, y) => x[1].got / x[1].max - y[1].got / y[1].max).map(([n, x]) => {
          const o = St.outcomeInfo(n), p = x.max ? (x.got / x.max) * 100 : 0;
          return h('div', { class: 'rbar oc' }, h('span', null, `${o.emoji} ${o.n}. ${o.short}`), bar(p, p >= 80 ? 'good' : ''), h('b', null, pct(p)), h('a', { class: 'btn ghost sm', href: `#/practice/o${n}` }, 'Drill'));
        })));
  }

  function paintRows() {
    const s = sc();
    clear(rows);
    const shown = s.rows.filter((r) => filter === 'all' || (filter === 'missed' && (r.status === 'wrong' || r.status === 'blank' || (r.status === 'self' && r.credit < 1))));
    if (!shown.length) rows.appendChild(h('p', { class: 'muted pad' }, 'Nothing to show here. 🎉'));
    for (const r of shown) {
      const { item } = r, q = item.q, ans = rv.answers[item.n] || {};
      const icon = r.status === 'correct' ? '✅' : r.status === 'self' ? (r.credit >= 1 ? '✅' : r.credit > 0 ? '🟡' : '✍') : r.status === 'blank' ? '⬜' : '❌';
      const yours = St.isMcq(q) ? (ans.opt != null ? md(q.options[ans.opt]) : h('em', null, 'no answer')) : (ans.text && ans.text.trim() ? h('pre', { class: 'log small' }, ans.text) : h('em', null, 'no answer'));
      let key;
      if (St.isMcq(q)) key = md(q.options[q.correct]);
      else if (q.solution) key = md(q.solution);
      else key = h('code', null, q.answers.map((x) => (x.type === 'regex' ? 'pattern ' : '') + x.value).join('   or   '));
      const rub = St.parseRubric(q.rubric);
      const iconEl = h('span', { class: 'rr-icon' }, icon), ptsEl = h('span', { class: 'muted small' }, ` ${item.sectionTitle} · ${pts(r.got)}/${pts(item.weight)}`);
      const d = h('details', { class: 'report-row ' + r.status, open: r.status !== 'correct' && filter === 'missed' },
        h('summary', null, iconEl, h('b', null, `Q${item.n}`), ptsEl,
          q.tags && St.tagNum(q, 'outcome') ? h('span', { class: 'chip soft' }, St.outcomeInfo(q.tags.outcome).short) : null),
        h('div', { class: 'rr-body' },
          h('div', { class: 'quiz-q' }, md(q.q)),
          h('div', { class: 'rr-cmp' }, h('div', null, h('b', null, 'Your answer'), yours), h('div', null, h('b', null, 'Model answer'), key)),
          rub.length ? h('div', { class: 'rubric' }, h('b', null, 'Grade yourself (honestly)'), rub.map((l, i) => h('label', { class: 'rub-line' },
            h('input', { type: 'checkbox', checked: (rv.self[item.n] || []).includes(i), onchange: (e) => {
              const set = new Set(rv.self[item.n] || []); if (e.target.checked) set.add(i); else set.delete(i);
              rv.self[item.n] = [...set];
              const now = sc(), me = now.rows.find((x) => x.item.n === item.n);
              persist(now); paintSummary();                     // update in place: re-rendering the rows would collapse this <details>
              iconEl.textContent = me.credit >= 1 ? '✅' : me.credit > 0 ? '🟡' : '✍';
              ptsEl.textContent = ` ${item.sectionTitle} · ${pts(me.got)}/${pts(item.weight)}`;
            } }), h('span', null, `${pts(l.pts)} pt`), h('span', null, l.text)))) : null,
          q.why ? h('div', { class: 'rr-why' }, h('b', null, 'Why'), md(q.why)) : null));
      rows.appendChild(d);
    }
  }

  paintSummary(); paintRows();
  root.appendChild(summary);
  root.appendChild(h('div', { class: 'report-filter' }, h('h2', { class: 'section-title' }, 'Question by question'),
    ['all', 'missed'].map((f) => h('button', { class: 'btn sm ' + (f === filter ? 'primary' : 'ghost'), type: 'button', onclick: (e) => { filter = f; [...e.target.parentElement.querySelectorAll('button')].forEach((b) => { b.className = 'btn sm ' + (b === e.target ? 'primary' : 'ghost'); }); paintRows(); } }, f === 'all' ? 'All questions' : 'Only the ones I missed'))));
  root.appendChild(rows);
  return root;
}
