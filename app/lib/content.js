'use strict';
// Reads content/ (markdown-ish files with @@ sections) and returns one JSON bundle for the browser.
// Formats are specified in docs/CONTRACT.md. loadContent({lenient:true}) collects problems in `issues`
// instead of throwing, which is what tools/lint-content.js uses.
const fs = require('node:fs');
const path = require('node:path');
const { parseKV, parseCases } = require('./grader');

const ROOT = path.join(__dirname, '..', 'content');
const KINDS = new Set(['tests', 'io', 'shell', 'bash', 'c-prog', 'gdb', 'short', 'trace', 'order']);
const NO_CODE_KINDS = new Set(['short', 'trace', 'order', 'gdb']);   // no editor, so no starter needed
const MAX_EXERCISES = 6;

function parseDoc(text, file) {
  text = text.replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const mm = line.match(/^([A-Za-z_0-9]+):\s*(.*)$/);
    if (mm) meta[mm[1]] = mm[2].trim();
  }
  const sections = {};
  let cur = null, buf = [];
  const flush = () => { if (cur) sections[cur] = buf.join('\n').replace(/^\n+|\s+$/g, ''); };
  for (const line of m[2].split('\n')) {
    const s = line.match(/^@@\s+([a-z0-9_-]+)\s*$/);
    if (s) { flush(); cur = s[1]; buf = []; } else if (cur) buf.push(line);
  }
  flush();
  return { meta, sections };
}

const parseTags = (s) => {
  const t = {};
  for (const m of String(s).matchAll(/([a-z_]+)=("[^"]*"|\S+)/g)) t[m[1]] = m[2].replace(/^"|"$/g, '');
  return t;
};

function parseAnswer(line) {
  const m = line.match(/^=\s*(exact|regex|number)\s*:\s*(.*)$/i);
  if (!m) return null;
  const type = m[1].toLowerCase();
  if (type === 'number') {
    const n = m[2].match(/^(-?[\d.eE+-]+)\s*(?:\+-|±)?\s*([\d.eE+-]+)?/);
    return { type, value: Number(n ? n[1] : NaN), tol: n && n[2] ? Number(n[2]) : 0 };
  }
  return { type, value: m[2].replace(/\s+$/, '') };
}

/** Quiz syntax: `? question`, options `- wrong` / `* right`, `! explanation`, plus (bank/exam files)
 *  a tag line `~ outcome=3 week=4 type=trace`, typed answers `= exact: ...`, `@@ solution ...`, `@@ rubric`. */
function parseQuiz(text, file) {
  const qs = [];
  let cur = null, mode = 'q', fence = false, tags = {};
  for (const line of (text || '').split('\n')) {
    if (!fence && line.startsWith('~ ')) { tags = parseTags(line.slice(2)); continue; }
    if (!fence && line.startsWith('? ')) {
      cur = { q: line.slice(2), options: [], correct: -1, why: '', answers: [], tags, solution: '', rubric: '' };
      tags = {};
      qs.push(cur); mode = 'q'; continue;
    }
    if (!cur) continue;
    if (/^~~~/.test(line)) fence = !fence;
    if (!fence) {
      const ans = line.startsWith('=') ? parseAnswer(line) : null;
      if (ans) { cur.answers.push(ans); continue; }
      const sec = line.match(/^@@\s+(solution|rubric)\b\s*(.*)$/);
      if (sec) { mode = sec[1]; cur[sec[1]] = sec[2]; continue; }
      if (mode !== 'why' && mode !== 'solution' && mode !== 'rubric' && /^[-*] /.test(line)) {
        mode = 'opts';
        if (line[0] === '*') cur.correct = cur.options.length;
        cur.options.push(line.slice(2).trim());
        continue;
      }
      if (line.startsWith('! ')) { mode = 'why'; cur.why = line.slice(2); continue; }
    }
    if (mode === 'q') cur.q += '\n' + line;
    else if (mode === 'why') cur.why += '\n' + line;
    else if (mode === 'solution') cur.solution += '\n' + line;
    else if (mode === 'rubric') cur.rubric += '\n' + line;
  }
  for (const q of qs) {
    q.q = q.q.trim(); q.why = q.why.trim(); q.solution = q.solution.trim(); q.rubric = q.rubric.trim();
    const mcq = q.options.length >= 2 && q.correct >= 0;
    if (!mcq && !q.answers.length && !q.rubric) throw new Error(`${file}: question needs options (one marked *) or an = answer: "${q.q.slice(0, 50)}"`);
    q.kind = mcq ? 'mcq' : (q.tags.type || 'short');
  }
  return qs;
}

const list = (s) => (s || '').split('\n').map((l) => l.replace(/^\s*[-*]\s+/, '').trim()).filter(Boolean);
const csv = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);

/** io kind: `stdin ---- stdout` blocks separated by ==== */
function parseIoCases(text) {
  if (!text) return [];
  return text.split(/\n====\n/).map((blk) => {
    const [stdin, stdout] = ('\n' + blk + '\n').split(/\n----\n/);   // padding \n lets empty stdin / stdout work
    return { stdin: (stdin || '').replace(/^\n/, '') + '\n', stdout: stdout || '' };
  });
}

/** A lesson can hold up to 6 exercises. Exercise 1 uses plain section names (task, starter, tests...),
 *  exercise N uses a numeric suffix (task2, starter2, tests2...). */
function buildChallenges(meta, s, file) {
  const out = [];
  for (let n = 1; n <= MAX_EXERCISES; n++) {
    const sfx = n === 1 ? '' : String(n);
    const kind = meta['challenge' + sfx] || 'none';
    if (kind === 'none') { if (n === 1) break; continue; }
    if (!KINDS.has(kind)) throw new Error(`${file}: exercise ${n} has unknown kind "${kind}"`);
    const g = (name) => s[name + sfx];
    if (!NO_CODE_KINDS.has(kind) && g('starter') == null) throw new Error(`${file}: exercise ${n} needs @@ starter${sfx}`);
    const ch = {
      n, kind,
      title: meta['challengeTitle' + sfx] || `Exercise ${n}`,
      instructions: g('task') || '',
      starter: g('starter') || '',
      solution: g('solution') || '',
      hints: list(g('hints')),
      uses: csv(meta['uses' + sfx] || meta.uses),
      spec: parseKV(g('spec')),
    };
    if (kind === 'tests') { ch.helpers = g('helpers') || ''; ch.tests = g('tests') || ''; if (!ch.tests) throw new Error(`${file}: exercise ${n} tests missing`); }
    else if (kind === 'io') { ch.cases = parseIoCases(g('cases')); if (!ch.cases.length) throw new Error(`${file}: exercise ${n} io cases missing`); }
    else if (kind === 'shell') { ch.expected = g('expected'); if (ch.expected == null) throw new Error(`${file}: exercise ${n} needs @@ expected${sfx}`); }
    else if (kind === 'bash' || kind === 'c-prog') { ch.cases = parseCases(g('cases')); if (!ch.cases.length) throw new Error(`${file}: exercise ${n} needs @@ cases${sfx}`); ch.check = ch.spec.check || g('check') || ''; }
    else if (kind === 'gdb') { ch.program = g('program') || ''; ch.questions = parseQuiz(g('questions'), file); if (!ch.program || !ch.questions.length) throw new Error(`${file}: exercise ${n} needs @@ program${sfx} and @@ questions${sfx}`); }
    else if (kind === 'short' || kind === 'trace') {
      // one typed answer (`@@ answer` with = lines, or for trace a multi-line `@@ expected`), or several parts in `@@ questions`
      ch.code = g('code') || '';
      ch.answers = (g('answer') || '').split('\n').map(parseAnswer).filter(Boolean);
      ch.expected = g('expected') != null ? g('expected').replace(/\n+$/, '') : null;
      ch.questions = g('questions') ? parseQuiz(g('questions'), file) : [];
      if (!ch.answers.length && ch.expected == null && !ch.questions.length) throw new Error(`${file}: exercise ${n} needs @@ answer${sfx} ("= exact: ..." lines), @@ expected${sfx}, or @@ questions${sfx}`);
      if (kind === 'trace' && !ch.code.trim()) throw new Error(`${file}: trace exercise ${n} needs @@ code${sfx}`);
    } else if (kind === 'order') {
      ch.lines = (g('lines') || '').split('\n').filter((l) => l.trim() !== '');
      if (ch.lines.length < 2) throw new Error(`${file}: exercise ${n} needs @@ lines${sfx}`);
    }
    out.push(ch);
  }
  return out;
}

const readDir = (dir, ext = '.md') => {
  const d = path.join(ROOT, dir);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(ext) && !f.startsWith('_')).sort() : [];
};

function stripFront(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split('\n')) { const mm = line.match(/^([A-Za-z_0-9]+):\s*(.*)$/); if (mm) meta[mm[1]] = mm[2].trim(); }
  return { meta, body: m[2] };
}

function parseExam(text, file) {
  const { meta, body } = stripFront(text);
  const sections = [];
  const parts = body.split(/^@@ section\s+(.+)$/m);
  for (let i = 1; i < parts.length; i += 2) {
    const head = parts[i].trim();
    const pts = head.match(/\((\d+)\s*pts?\)\s*$/i);
    sections.push({ title: head.replace(/\s*\(\d+\s*pts?\)\s*$/i, ''), points: pts ? Number(pts[1]) : null, questions: parseQuiz(parts[i + 1], file) });
  }
  return { id: meta.id || path.basename(file, '.md'), title: meta.title || file, minutes: Number(meta.minutes) || 60, closedBook: meta.closed_book !== 'false', points: Number(meta.points) || null, week: Number(meta.week) || null, intro: parts[0].trim(), sections };
}

function parseFlashcards(text) {
  const { body } = stripFront(text);
  const cards = [];
  let cur = null, field = null;
  for (const line of body.replace(/\r\n/g, '\n').split('\n')) {
    const q = line.match(/^Q:\s*(.*)$/), a = line.match(/^A:\s*(.*)$/);
    if (q) { cur = { q: q[1], a: '' }; cards.push(cur); field = 'q'; }
    else if (a && cur) { cur.a = a[1]; field = 'a'; }
    else if (cur && field && line.trim() !== '') cur[field] += '\n' + line;
  }
  return cards.filter((c) => c.a);
}

function widgetsIn(body) { return [...new Set([...body.matchAll(/^~~~widget\s+([a-z0-9-]+)/gm)].map((m) => m[1]))]; }
function fixturesIn(body, challenges) {
  const set = new Set([...body.matchAll(/fixture=([A-Za-z0-9._-]+)/g)].map((m) => m[1]));
  for (const c of challenges) {
    if (c.spec && c.spec.fixture) set.add(c.spec.fixture);
    for (const k of c.cases || []) if (k.fixture) set.add(k.fixture);
  }
  return [...set];
}

function loadContent(opts = {}) {
  const issues = [];
  const guard = (file, fn) => {
    try { return fn(); } catch (e) {
      if (!opts.lenient) throw e;
      issues.push({ file, level: 'error', msg: String(e.message || e) });
      return null;
    }
  };
  const course = JSON.parse(fs.readFileSync(path.join(ROOT, 'course.json'), 'utf8'));
  const prelude = {};
  for (const n of ['std', 'll', 'tree']) prelude[n] = fs.readFileSync(path.join(ROOT, 'prelude', n + '.h'), 'utf8');
  const zoneIndex = new Map(course.zones.map((z, i) => [z.id, i]));

  let lessons = readDir('lessons').map((f, i) => guard(f, () => {
    const { meta, sections: s } = parseDoc(fs.readFileSync(path.join(ROOT, 'lessons', f), 'utf8'), f);
    const challenges = buildChallenges(meta, s, f);
    const body = s.body || '';
    return {
      id: meta.id, file: f, fileIndex: i, title: meta.title, zone: meta.zone, emoji: meta.emoji || '📘',
      summary: meta.summary || '', minutes: Number(meta.minutes) || 10,
      sortKey: meta.order != null && meta.order !== '' ? Number(meta.order) : i,
      week: meta.week ? Number(meta.week.split('-')[0]) : null, weekLabel: meta.week || '',
      outcomes: csv(meta.outcomes).map(Number).filter(Boolean), hw: csv(meta.hw),
      body, quiz: parseQuiz(s.quiz, f), challenges, widgets: widgetsIn(body), fixtures: fixturesIn(body, challenges),
      meta,
    };
  })).filter(Boolean);
  lessons.sort((a, b) => (zoneIndex.get(a.zone) ?? 99) - (zoneIndex.get(b.zone) ?? 99) || a.sortKey - b.sortKey || a.fileIndex - b.fileIndex);
  lessons.forEach((l, i) => { l.order = i; });

  const problems = readDir('problems').map((f, i) => guard(f, () => {
    const { meta, sections: s } = parseDoc(fs.readFileSync(path.join(ROOT, 'problems', f), 'utf8'), f);
    if (!s.starter || !s.tests || !s.solution) throw new Error(`${f}: needs starter, tests, solution`);
    return {
      id: meta.id, order: i, num: Number(meta.num), title: meta.title, difficulty: meta.difficulty,
      pattern: meta.pattern, tags: csv(meta.tags),
      description: s.description || '', hints: list(s.hints), approach: s.approach || '',
      challenge: {
        kind: 'tests', title: meta.title, instructions: '', starter: s.starter, solution: s.solution,
        helpers: s.helpers || '', tests: s.tests, uses: csv(meta.uses), hints: list(s.hints),
      },
    };
  })).filter(Boolean);

  const pages = {};
  const pdir = path.join(ROOT, 'pages');
  if (fs.existsSync(pdir)) for (const f of fs.readdirSync(pdir)) if (f.endsWith('.md')) pages[f.replace(/\.md$/, '')] = fs.readFileSync(path.join(pdir, f), 'utf8');

  const bank = readDir('quizbank').map((f) => guard('quizbank/' + f, () => {
    const { meta, body } = stripFront(fs.readFileSync(path.join(ROOT, 'quizbank', f), 'utf8'));
    return { id: f.replace(/\.md$/, ''), title: meta.title || f, questions: parseQuiz(body, 'quizbank/' + f) };
  })).filter(Boolean);
  const exams = readDir('exams').map((f) => guard('exams/' + f, () => parseExam(fs.readFileSync(path.join(ROOT, 'exams', f), 'utf8'), 'exams/' + f))).filter(Boolean);
  const flashcards = readDir('flashcards').map((f) => guard('flashcards/' + f, () => ({ id: f.replace(/\.md$/, ''), cards: parseFlashcards(fs.readFileSync(path.join(ROOT, 'flashcards', f), 'utf8')) }))).filter(Boolean);

  // cross-file validation
  const seen = new Set();
  for (const x of [...lessons, ...problems]) {
    if (!x.id) { const e = new Error('item without id: ' + x.title); if (!opts.lenient) throw e; issues.push({ file: x.file || '?', level: 'error', msg: e.message }); continue; }
    if (seen.has(x.id)) { const e = new Error('duplicate id ' + x.id); if (!opts.lenient) throw e; issues.push({ file: x.file || x.id, level: 'error', msg: e.message }); }
    seen.add(x.id);
  }
  const zoneIds = new Set(course.zones.map((z) => z.id));
  for (const l of lessons) if (!zoneIds.has(l.zone)) { const e = new Error(`lesson ${l.id}: unknown zone ${l.zone}`); if (!opts.lenient) throw e; issues.push({ file: l.file, level: 'error', msg: e.message }); }
  const patIds = new Set(course.patterns.map((p) => p.id));
  for (const p of problems) if (!patIds.has(p.pattern)) { const e = new Error(`problem ${p.id}: unknown pattern ${p.pattern}`); if (!opts.lenient) throw e; issues.push({ file: p.id, level: 'error', msg: e.message }); }

  return { course, prelude, lessons, problems, pages, bank, exams, flashcards, issues };
}

module.exports = { loadContent, parseDoc, parseQuiz, parseExam, parseFlashcards, KINDS, ROOT };
