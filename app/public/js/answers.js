// Typed-answer checking shared by the browser (quizzes, gdb/short/trace exercises, exams) and node (tools/verify.js).
// An answer is {type:'exact'|'regex'|'number', value, tol?} as produced by lib/content.js parseAnswer().
//   exact  : equal after collapsing runs of spaces/tabs and trimming each line (case matters)
//   regex  : /pattern/flags or a bare pattern, tested against the trimmed answer (anchor it yourself with ^ and $)
//   number : the first number in the answer (decimal, exponent or 0x hex), within `tol` of value

/** whitespace-normalise: trim every line, collapse inner blanks, drop empty lines */
export function norm(s) {
  return String(s ?? '').replace(/\r/g, '').split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).filter((l) => l !== '').join('\n');
}

const unescape = (s) => String(s).replace(/\\n/g, '\n').replace(/\\t/g, '\t');

function toRegExp(src) {
  const m = String(src).match(/^\/(.*)\/([gimsuy]*)$/s);
  try { return m ? new RegExp(m[1], m[2].replace('g', '')) : new RegExp(src); } catch { return null; }
}

export function firstNumber(text) {
  const m = String(text).match(/[-+]?(?:0x[0-9a-f]+|\d+\.?\d*(?:e[-+]?\d+)?|\.\d+(?:e[-+]?\d+)?)/i);
  if (!m) return NaN;
  return /^[-+]?0x/i.test(m[0]) ? (m[0][0] === '-' ? -1 : 1) * parseInt(m[0].replace(/^[-+]/, ''), 16) : Number(m[0]);
}

/** does `input` satisfy ANY of the answers? returns {ok, answer} */
export function checkAnswer(answers, input) {
  const text = String(input ?? '');
  for (const a of answers || []) {
    if (a.type === 'exact') { if (norm(text) === norm(unescape(a.value))) return { ok: true, answer: a }; }
    else if (a.type === 'regex') { const re = toRegExp(a.value); if (re && re.test(text.trim())) return { ok: true, answer: a }; }
    else if (a.type === 'number') {
      const n = firstNumber(text);
      if (Number.isFinite(n) && Math.abs(n - a.value) <= (a.tol || 0) + 1e-12) return { ok: true, answer: a };
    }
  }
  return { ok: false };
}

/** compare a learner's multi-line output with the expected output of a `trace` exercise */
export function checkExpected(expected, input) { return norm(expected) === norm(input); }

/** one "part" of a typed exercise: {q, answers, expected, why, solution} */
export function checkPart(part, input) {
  if (part.answers && part.answers.length) return checkAnswer(part.answers, input).ok;
  if (part.expected != null) return checkExpected(part.expected, input);
  return false;
}

/** the exercise as a list of parts (gdb/short/trace with `@@ questions` have several; otherwise a single one) */
export function exerciseParts(ch) {
  if (ch.questions && ch.questions.length) return ch.questions.map((q) => ({ q: q.q, answers: q.answers, expected: null, why: q.why, solution: q.solution, rubric: q.rubric }));
  return [{ q: '', answers: ch.answers || [], expected: ch.expected ?? null, why: '', solution: '' }];
}
