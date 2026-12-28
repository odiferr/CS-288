'use strict';
// node tools/lint-content.js [--quiet]
// Checks every content file against docs/CONTRACT.md without running any code:
// structure, front matter, exercise specs, fixtures, widgets, quiz tags, and the ACADEMIC-INTEGRITY GATE
// (content must not copy long passages from source/text/*.txt, the private homework documents).
const fs = require('node:fs');
const path = require('node:path');
const { loadContent, ROOT } = require('../lib/content');
const { parseRunner, cleanFlags } = require('../lib/cprog');

const quiet = process.argv.includes('--quiet');
const APP = path.join(__dirname, '..');
const SOURCE = path.join(APP, '..', 'source', 'text');
const CS288_ZONES = new Set(['s1', 's2', 's3', 'cap']);
const BANK_TYPES = new Set(['mcq', 'trace', 'bug', 'oneliner', 'memory', 'short', 'order']);
const C = { r: '\x1b[31m', y: '\x1b[33m', g: '\x1b[32m', d: '\x1b[2m', x: '\x1b[0m' };

const issues = [];
const add = (level, file, msg) => issues.push({ level, file, msg });

const content = loadContent({ lenient: true });
for (const i of content.issues) add(i.level, i.file, i.msg);

// ---------- integrity gate ----------
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const srcLines = new Set(), srcShingles = new Set();
if (fs.existsSync(SOURCE)) {
  for (const f of fs.readdirSync(SOURCE)) {
    const text = fs.readFileSync(path.join(SOURCE, f), 'utf8');
    for (const line of text.split('\n')) { const n = norm(line); if (n.length >= 60) srcLines.add(n); }
    const words = norm(text).split(' ');
    for (let i = 0; i + 12 <= words.length; i++) srcShingles.add(words.slice(i, i + 12).join(' '));
  }
}
if (!srcLines.size) add('warn', 'integrity gate', 'SKIPPED: the private homework text (../source/text) is not on this machine, so shared-text checks did not run. Run lint where source/ exists before publishing content.');
function integrity(relFile, text) {
  if (!srcLines.size) return;
  for (const line of text.split('\n')) { const n = norm(line); if (n.length >= 60 && srcLines.has(n)) { add('error', relFile, `INTEGRITY: line copied from the homework documents: "${line.trim().slice(0, 70)}..."`); return; } }
  const words = norm(text).split(' ');
  for (let i = 0; i + 12 <= words.length; i++) if (srcShingles.has(words.slice(i, i + 12).join(' '))) { add('error', relFile, `INTEGRITY: 12-word run shared with the homework documents: "${words.slice(i, i + 12).join(' ')}"`); return; }
}
const walk = (dir, out = []) => { if (!fs.existsSync(dir)) return out; for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else out.push(p); } return out; };
for (const sub of ['lessons', 'quizbank', 'exams', 'flashcards', 'scenes', 'fixtures']) {
  if (sub === 'lessons') continue;   // the frozen C Bootcamp lessons predate the homework documents and are checked below only for CS288 zones
  for (const f of walk(path.join(ROOT, sub))) if (/\.(md|json|txt|csv|tsv|log|html|sh|c)$/.test(f) || !path.extname(f)) integrity(path.relative(APP, f), fs.readFileSync(f, 'utf8'));
}
for (const l of content.lessons) if (CS288_ZONES.has(l.zone)) integrity('content/lessons/' + l.file, fs.readFileSync(path.join(ROOT, 'lessons', l.file), 'utf8'));

// ---------- lessons ----------
const widgetsDir = path.join(APP, 'public', 'js', 'widgets');
const wordCount = (s) => (s.replace(/~~~[\s\S]*?~~~/g, ' ').match(/\b[\w'-]+\b/g) || []).length;
for (const l of content.lessons) {
  const f = 'content/lessons/' + l.file;
  const cs = CS288_ZONES.has(l.zone);
  if (cs) {
    if (!l.id.startsWith(l.zone + '-')) add('error', f, `id "${l.id}" must start with "${l.zone}-"`);
    if (l.file.replace(/\.md$/, '') !== l.id) add('warn', f, `file name should be ${l.id}.md`);
    if (l.meta.order == null || l.meta.order === '') add('error', f, 'front matter needs order:');
    if (!l.meta.week) add('error', f, 'front matter needs week:');
    if (!l.outcomes.length) add('error', f, 'front matter needs outcomes: (numbers 1-13)');
    for (const o of l.outcomes) if (o < 1 || o > 13) add('error', f, `outcome ${o} is not in 1..13`);
    for (const h of l.hw) if (!/^HW(0?[1-9]|10)$/.test(h)) add('error', f, `hw "${h}" must look like HW4`);
    if (wordCount(l.body) < 800) add('warn', f, `body has ${wordCount(l.body)} words (target 800+)`);
    if (l.quiz.length < 6) add('warn', f, `quiz has ${l.quiz.length} questions (target 6+)`);
    if (l.challenges.length < 3) add('warn', f, `${l.challenges.length} exercises (target 3-6)`);
  }
  for (const c of l.challenges) {
    const tag = `${f} exercise ${c.n} (${c.kind})`;
    if (cs && !c.hints.length) add('warn', tag, 'no hints');
    if (!['short', 'trace', 'order', 'gdb'].includes(c.kind) && !c.solution.trim()) add(cs ? 'error' : 'warn', tag, 'missing @@ solution');
    if (c.kind === 'shell' && !c.spec.fixture) add('warn', tag, 'shell exercise without a fixture in @@ spec');
    if (c.spec && c.spec.net !== undefined && c.spec.net !== 'mock') add('error', tag, `spec net must be "mock", got "${c.spec.net}"`);
    for (const k of c.cases || []) if (k.net !== undefined && k.net !== 'mock') add('error', tag, `case net must be "mock", got "${k.net}"`);
    if ((c.kind === 'shell' || c.kind === 'bash') && c.spec.fixture === undefined && c.kind === 'bash' && !c.cases.some((k) => k.fixture)) add('warn', tag, 'bash exercise without any fixture');
    if (c.kind === 'bash' && c.cases.some((k) => k.stdout == null && !k.stdoutRegex && !(k.files || []).length)) add('warn', tag, 'a case checks nothing (add --- stdout or --- files)');
    if (c.kind === 'c-prog') {
      try { parseRunner(c.spec.runner); } catch (e) { add('error', tag, e.message); }
      try { cleanFlags(c.spec.flags); } catch (e) { add('error', tag, e.message); }
      if (c.cases.some((k) => k.stdout == null && !k.stdoutRegex && !(k.files || []).length) && !c.check) add('warn', tag, 'a case checks nothing (add --- stdout, --- files, --- hexdump or a check: script)');
      if (/mpi:/.test(c.spec.runner || '') && !/MPI_Init/.test(c.solution)) add('warn', tag, 'runner is mpi but the solution never calls MPI_Init');
      if (/-pthread|pthread_/.test(c.solution) && !/-pthread/.test(c.spec.flags || '')) add('warn', tag, 'solution uses pthreads: add "flags: -pthread" to @@ spec');
      if (c.cases.length < 2) add('warn', tag, 'only one case: add edge cases');
    }
    if (c.kind === 'gdb' && c.questions.some((q) => !q.answers.length)) add('error', tag, 'every gdb question needs an = exact/regex/number answer');
    if (c.kind === 'order' && c.lines.length < 3) add('warn', tag, 'order exercise with fewer than 3 lines');
  }
  for (const m of l.body.matchAll(/^~~~\w+ run[^\n]*\bnet=(\S+)/gm)) if (m[1] !== 'mock') add('error', f, `live block net= must be "mock", got "${m[1]}"`);
  for (const fx of l.fixtures) if (!fs.existsSync(path.join(ROOT, 'fixtures', fx))) add('error', f, `fixture "${fx}" does not exist in content/fixtures/`);
  for (const w of l.widgets) if (!fs.existsSync(path.join(widgetsDir, w + '.js'))) add('warn', f, `widget "${w}" is not built yet (public/js/widgets/${w}.js)`);
}

// ---------- bank / exams / flashcards ----------
const checkQ = (q, f) => {
  const t = q.tags || {};
  if (t.outcome && (Number(t.outcome) < 1 || Number(t.outcome) > 13)) add('error', f, `outcome=${t.outcome} out of range: "${q.q.slice(0, 40)}"`);
  if (t.week && (Number(t.week) < 1 || Number(t.week) > 14)) add('error', f, `week=${t.week} out of range: "${q.q.slice(0, 40)}"`);
  if (t.type && !BANK_TYPES.has(t.type)) add('error', f, `unknown type=${t.type}`);
  if (q.kind === 'mcq' && q.options.length < 3) add('warn', f, `few options: "${q.q.slice(0, 40)}"`);
  if (q.kind === 'mcq' && !q.why) add('warn', f, `no explanation (!): "${q.q.slice(0, 40)}"`);
};
for (const b of content.bank) {
  const f = 'content/quizbank/' + b.id + '.md';
  b.questions.forEach((q) => { checkQ(q, f); if (!q.tags.outcome || !q.tags.week) add('warn', f, `missing ~ outcome=/week= tag: "${q.q.slice(0, 40)}"`); });
  if (b.questions.length < 25 && !/w13|w14/.test(b.id)) add('warn', f, `${b.questions.length} questions (target 25+)`);
}
for (const e of content.exams) {
  const f = 'content/exams/' + e.id + '.md';
  if (!e.sections.length) add('error', f, 'exam has no "@@ section" blocks');
  for (const s of e.sections) s.questions.forEach((q) => checkQ(q, f));
}
for (const fc of content.flashcards) if (fc.cards.length < 40) add('warn', 'content/flashcards/' + fc.id + '.md', `${fc.cards.length} cards (target 40+)`);

// ---------- scenes ----------
const sceneDir = path.join(ROOT, 'scenes');
for (const f of fs.existsSync(sceneDir) ? fs.readdirSync(sceneDir) : []) {
  if (!f.endsWith('.json') || f.startsWith('_')) continue;
  try { const j = JSON.parse(fs.readFileSync(path.join(sceneDir, f), 'utf8')); if (!j.title) add('warn', 'content/scenes/' + f, 'scene needs a title'); }
  catch (e) { add('error', 'content/scenes/' + f, 'invalid JSON: ' + e.message); }
}

// ---------- report ----------
const errors = issues.filter((i) => i.level === 'error'), warns = issues.filter((i) => i.level === 'warn');
if (!quiet) {
  for (const i of [...errors, ...warns]) console.log(`${i.level === 'error' ? C.r + 'ERROR' : C.y + 'warn '}${C.x} ${C.d}${i.file}${C.x}  ${i.msg}`);
}
const cs = content.lessons.filter((l) => CS288_ZONES.has(l.zone));
console.log(`\n${content.lessons.length} lessons (${cs.length} CS288), ${content.problems.length} problems, ${content.bank.length} bank files, ${content.exams.length} exams, ${content.flashcards.length} flashcard decks`);
console.log(`${errors.length ? C.r : C.g}${errors.length} error(s)${C.x}, ${warns.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
