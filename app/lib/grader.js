'use strict';
// Server-side grading for the `shell` and `bash` exercise kinds (see docs/CONTRACT.md section 5).
const { runInSandbox } = require('./sandbox');

// ---------- small parsers shared with the content loader ----------
/** `key: value` lines; `key: |` takes the following indented lines (a block, e.g. a check script) */
const parseKV = (text) => {
  const out = {};
  const lines = String(text || '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!m) continue;
    if (m[2].trim() === '|') {
      const body = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1] === '')) body.push(lines[++i]);
      const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length), 99);
      out[m[1].toLowerCase()] = body.map((l) => l.slice(indent === 99 ? 0 : indent)).join('\n').replace(/\n+$/, '');
    } else out[m[1].toLowerCase()] = m[2].trim();
  }
  return out;
};

/** Split an `args:` value like  ./data "two words" 3  into an argv array. */
function splitArgs(s) {
  const out = []; let cur = '', q = null, has = false;
  for (const c of String(s || '')) {
    if (q) { if (c === q) q = null; else cur += c; }
    else if (c === '"' || c === "'") { q = c; has = true; }
    else if (/\s/.test(c)) { if (cur || has) out.push(cur); cur = ''; has = false; }
    else cur += c;
  }
  if (cur || has) out.push(cur);
  return out;
}

const unescapeStdin = (s) => String(s).replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\\\/g, '\\');

/** `@@ cases` text -> [{name,args,stdin,fixture,status,seed,stdout,stdoutRegex,files:[{path,mode,content}]}] */
function parseCases(text) {
  if (!text || !text.trim()) return [];
  return text.split(/\n====+\n/).map((blk, i) => {
    const c = { name: `case ${i + 1}`, args: [], stdin: '', files: [] };
    const sections = {};
    let cur = null;
    for (const line of blk.split('\n')) {
      const sm = line.match(/^---\s+([a-z-]+)\s*$/);
      if (sm) { cur = sm[1]; sections[cur] = []; continue; }
      if (cur) { sections[cur].push(line); continue; }
      const m = line.match(/^([A-Za-z][\w-]*):\s?(.*)$/);
      if (!m) continue;
      const k = m[1].toLowerCase(), v = m[2];
      if (k === 'name') c.name = v.trim();
      else if (k === 'args') c.args = splitArgs(v);
      else if (k === 'stdin') c.stdin = unescapeStdin(v);
      else if (k === 'fixture') c.fixture = v.trim();
      else if (k === 'net') c.net = v.trim();
      else if (k === 'status') c.status = Number(v);
      else if (k === 'seed' || k === 'seed-random') c.seed = Number(v);
      else if (k === 'locale') c.locale = v.trim();
      else if (k === 'timeout') c.timeout = Number(v);
    }
    const trimEnd = (arr) => { while (arr.length && arr[arr.length - 1] === '') arr.pop(); return arr.join('\n'); };
    if (sections.stdin) c.stdin = trimEnd(sections.stdin) + '\n';
    if ('stdout' in sections) c.stdout = trimEnd(sections.stdout);
    if ('stdout-regex' in sections) c.stdoutRegex = sections['stdout-regex'].filter((l) => l !== '');
    // binary output files: `path: 00 ff 10 ...` (hex bytes, whitespace ignored)
    for (const line of sections.hexdump || []) {
      const m = line.match(/^(\S.*?):\s*([0-9a-fA-F\s]*)$/);
      if (m) c.files.push({ path: m[1], mode: 'hex', hex: m[2].replace(/\s+/g, '').toLowerCase() });
    }
    if (sections.files) {
      const lines = sections.files;
      for (let j = 0; j < lines.length; j++) {
        const m = lines[j].match(/^(\S.*?):\s?(.*)$/);
        if (!m) continue;
        const p = m[1], v = m[2];
        if (v === '<absent>') c.files.push({ path: p, mode: 'absent' });
        else if (v === '<exists>') c.files.push({ path: p, mode: 'exists' });
        else if (v === '|') {
          const body = [];
          while (j + 1 < lines.length && /^ {2}/.test(lines[j + 1])) body.push(lines[++j].slice(2));
          c.files.push({ path: p, mode: 'content', content: body.join('\n') });
        } else c.files.push({ path: p, mode: 'content', content: v });
      }
    }
    return c;
  });
}

const normOut = (s) => String(s).replace(/\r/g, '').split('\n').map((l) => l.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, '');

// ---------- forbidden / allowed command detection (best effort, for practice) ----------
const KEYWORDS = new Set(['if', 'then', 'else', 'elif', 'fi', 'do', 'done', 'while', 'until', 'for', 'in', 'case', 'esac', 'function', '!', 'time', 'select', '{', '}']);
const BUILTINS = new Set(['cd', ':', 'true', 'false', '[', '[[', ']]', 'test', 'read', 'echo', 'printf', 'set', 'export', 'unset', 'shift', 'declare', 'local', 'let', 'return', 'exit', 'break', 'continue', 'readonly', 'typeset', 'eval', 'source', '.', 'wait', 'trap', 'getopts', 'pwd', 'type', 'alias', '((', 'mapfile', 'readarray']);
const WRAPPERS = new Set(['command', 'builtin', 'exec', 'env', 'nice', 'nohup', 'sudo', 'xargs', 'timeout', 'stdbuf', 'ionice']);

function blankQuotes(src) {
  let out = '', i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '#' && (i === 0 || /[\s;|&(]/.test(src[i - 1]))) { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === "'") { const j = src.indexOf("'", i + 1); out += "'Q'"; i = j < 0 ? src.length : j + 1; continue; }
    if (c === '"') {
      let j = i + 1, inner = '';
      while (j < src.length && src[j] !== '"') { if (src[j] === '\\') j++; inner += src[j] ?? ''; j++; }
      const subs = [...inner.matchAll(/\$\(([^)]*)\)|`([^`]*)`/g)].map((m) => m[1] ?? m[2]);   // command substitutions still run
      out += '"Q"' + subs.map((x) => ' ; ' + x + ' ; ').join('');
      i = j + 1; continue;
    }
    if (c === '\\') { out += ' '; i += 2; continue; }
    out += c; i++;
  }
  return out;
}

/**
 * Arithmetic is not a command: `$((a+b))`, `(( i++ ))` and `for ((i=0;i<n;i++))` must not show up as commands named
 * "a+b" or "i++". The expression is dropped, but any `$(command)` substitution inside it is kept, because that DOES run
 * a command and the forbid / allow rules have to see it.
 */
function collapseArithmetic(text) {
  let out = '', i = 0;
  while (i < text.length) {
    if (text[i] === '(' && text[i + 1] === '(') {
      let depth = 2, j = i + 2;
      while (j < text.length && depth > 0) { if (text[j] === '(') depth++; else if (text[j] === ')') depth--; j++; }
      if (depth !== 0) { out += text.slice(i); break; }                       // unbalanced: leave it alone
      const subs = [...text.slice(i + 2, j - 2).matchAll(/\$\(([^()]*)\)/g)].map((m) => m[1]);
      out += ' ((  ' + subs.map((x) => ' ; ' + x).join('') + ' ; ';
      i = j; continue;
    }
    out += text[i++];
  }
  return out;
}

/** Names of the commands a script/command line runs (first word of each simple command, wrappers unwrapped). */
function commandWords(src, depth = 0) {
  const found = new Set();
  const defined = new Set([...String(src).matchAll(/^\s*(?:function\s+)?([A-Za-z_][\w]*)\s*\(\s*\)/gm)].map((m) => m[1]));
  // `&&` / `||` inside [[ ... ]] are operators of the test, not command separators (only those two are neutralised).
  const noOps = (text, re) => text.replace(re, (m) => m.replace(/&&|\|\|/g, ' '));
  const clean = collapseArithmetic(noOps(blankQuotes(String(src)), /\[\[\s[\s\S]*?\s\]\]/g));
  for (const seg of clean.split(/&&|\|\||[|;&\n(){}`]|\$\(/)) {
    let toks = seg.trim().split(/\s+/).filter(Boolean);
    while (toks.length) {
      const t = toks[0];
      if (/^\w+=/.test(t) || KEYWORDS.has(t)) { if (t === 'for' || t === 'case') toks = []; else toks.shift(); }
      else if (/^\d*[<>]/.test(t)) { toks.shift(); if (/^\d*>{1,2}&?$|^\d*<$/.test(t)) toks.shift(); }
      else break;
    }
    if (!toks.length) continue;
    let cmd = toks[0].replace(/^.*\//, '');
    let rest = toks.slice(1);
    while (WRAPPERS.has(cmd) && rest.length) {
      found.add(cmd);
      let k = 0;
      while (k < rest.length && (rest[k].startsWith('-') || /^\d+$/.test(rest[k]) || /^\w+=/.test(rest[k]))) k++;
      cmd = (rest[k] || '').replace(/^.*\//, ''); rest = rest.slice(k + 1);
    }
    if (cmd && !cmd.startsWith('$') && !defined.has(cmd)) found.add(cmd);
  }
  if (depth < 3) {
    for (const m of String(src).matchAll(/\b(?:bash|sh|eval)\s+(?:-c\s+)?(?:'([^']*)'|"([^"]*)")/g)) {
      for (const c of commandWords(m[1] ?? m[2], depth + 1)) found.add(c);
    }
  }
  return found;
}

function checkCommands(code, spec) {
  const used = commandWords(code);
  const violations = [];
  const forbid = (spec.forbid || '').split(/\s+/).filter(Boolean);
  const allow = (spec.allow || '').split(/\s+/).filter(Boolean);
  for (const f of forbid) if (used.has(f)) violations.push(`You used \`${f}\`, which this exercise does not allow.`);
  if (allow.length) {
    for (const c of used) if (!allow.includes(c) && !BUILTINS.has(c) && !forbid.includes(c)) violations.push(`\`${c}\` is not one of the allowed commands (${allow.join(', ')}).`);
  }
  return violations;
}

// ---------- seeding $RANDOM ----------
// BASH_ENV re-seeds after startup files, so we seed in the command itself.
const seededCommand = (code, seed) => (seed == null || Number.isNaN(Number(seed)) ? code : `RANDOM=${Number(seed) | 0}; ${code}`);
/** argv that runs /home/student/solution.sh with positional args, optionally with a fixed $RANDOM sequence */
function scriptArgv(args, seed) {
  // always source through a wrapper so $0 is the friendly "solution.sh" (not the sandbox path) with or without a seed
  const pre = seed == null || Number.isNaN(Number(seed)) ? '' : `RANDOM=${Number(seed) | 0}; `;
  return ['bash', '-c', `${pre}. /home/student/solution.sh "$@"`, 'solution.sh', ...args];
}

// ---------- graders ----------
function stdoutCheck(c, got) {
  if (c.stdoutRegex) {
    const lines = normOut(got).split('\n');
    const exp = c.stdoutRegex;
    if (lines.length !== exp.length) return { ok: false, expected: exp.join('\n'), note: `expected ${exp.length} line(s), got ${lines.length}` };
    for (let i = 0; i < exp.length; i++) {
      let re; try { re = new RegExp('^(?:' + exp[i] + ')$'); } catch { return { ok: false, expected: exp.join('\n'), note: 'bad regex in case' }; }
      if (!re.test(lines[i])) return { ok: false, expected: exp.join('\n'), note: `line ${i + 1} does not match /${exp[i]}/` };
    }
    return { ok: true, expected: exp.join('\n') };
  }
  if (c.stdout == null) return { ok: true, expected: null };
  return { ok: normOut(got) === normOut(c.stdout), expected: normOut(c.stdout) };
}

function filesCheck(c, snap) {
  const res = [];
  for (const f of c.files || []) {
    const got = snap[f.path.replace(/^\.\//, '')];
    if (f.mode === 'absent') res.push({ path: f.path, ok: !got, expected: '(absent)', got: got ? '(present)' : '(absent)' });
    else if (f.mode === 'exists') res.push({ path: f.path, ok: !!got, expected: '(exists)', got: got ? '(present)' : '(absent)' });
    else if (f.mode === 'hex') {
      const hex = got && got.bytes != null ? Buffer.from(got.bytes, 'base64').toString('hex') : null;
      const spaced = (s) => (s || '').replace(/(..)/g, '$1 ').trim();
      res.push({ path: f.path, ok: hex === f.hex, expected: spaced(f.hex), got: got ? (hex != null ? spaced(hex.slice(0, 400)) + (hex.length > 400 ? ' ...' : '') : '(too large to compare)') : '(absent)' });
    } else {
      const txt = got && got.text != null ? normOut(got.text) : null;
      res.push({ path: f.path, ok: txt != null && txt === normOut(f.content), expected: normOut(f.content), got: got ? (txt ?? '(binary)') : '(absent)' });
    }
  }
  return res;
}

async function gradeShell(ch, code) {
  const spec = ch.spec || {};
  const violations = [];
  if (!String(code).trim()) return { ok: false, total: 1, passed: 0, violations: ['Type a command first.'], cases: [] };
  if (String(spec['single-line']) === 'true' && String(code).trim().includes('\n')) violations.push('This exercise wants a single command line (no newlines).');
  violations.push(...checkCommands(code, spec));
  if (violations.length) return { ok: false, total: 1, passed: 0, violations, cases: [] };

  const r = await runInSandbox({ argv: ['bash', '-c', seededCommand(code, spec['seed-random'])], fixture: spec.fixture, stdin: unescapeStdin(spec.stdin || ''), timeoutMs: (Number(spec.timeout) || 5) * 1000, snapshot: true, locale: spec.locale, mockSite: spec.net === 'mock' });
  const mode = spec.mode || 'stdout';
  let got, expected, ok;
  if (mode === 'status') { got = String(r.exitCode); expected = normOut(ch.expected); ok = got === expected; }
  else if (mode.startsWith('file:')) {
    const f = mode.slice(5); const ent = r.files && r.files[f];
    got = ent && ent.text != null ? ent.text : '(file not created)'; expected = ch.expected; ok = ent && ent.text != null && normOut(ent.text) === normOut(expected);
  } else { got = r.stdout; expected = ch.expected; ok = !r.timedOut && normOut(got) === normOut(expected); }
  const c = { name: 'your command', pass: !!ok, expected: normOut(expected), got: normOut(got), stderr: r.stderr, exitCode: r.exitCode, timedOut: r.timedOut };
  return { ok: !!ok, total: 1, passed: ok ? 1 : 0, cases: [c], violations: [] };
}

async function gradeBash(ch, code, extra = {}) {
  const spec = ch.spec || {};
  const violations = checkCommands(code, spec);
  if (violations.length) return { ok: false, total: ch.cases.length, passed: 0, violations, cases: [] };
  const out = [];
  for (const c of ch.cases) {
    const seed = c.seed ?? (spec['seed-random'] != null ? Number(spec['seed-random']) : undefined);
    const argv = scriptArgv(c.args, seed);
    const r = await runInSandbox({
      argv, home: { 'solution.sh': code }, fixture: c.fixture || spec.fixture, stdin: c.stdin, snapshot: (c.files || []).length > 0,
      locale: c.locale || spec.locale, mockSite: (c.net || spec.net) === 'mock',
      timeoutMs: (c.timeout || Number(spec.timeout) || 5) * 1000,
    });
    const so = stdoutCheck(c, r.stdout);
    const fc = r.files ? filesCheck(c, r.files) : [];
    const statusOk = c.status == null || r.exitCode === c.status;
    const pass = !r.timedOut && so.ok && fc.every((f) => f.ok) && statusOk;
    out.push({
      name: c.name, args: c.args, stdin: c.stdin, pass, expected: so.expected, got: normOut(r.stdout), note: so.note,
      stderr: r.stderr, exitCode: r.exitCode, expectedStatus: c.status, timedOut: r.timedOut, files: fc,
    });
  }
  const passed = out.filter((x) => x.pass).length;
  return { ok: passed === out.length && out.length > 0, total: out.length, passed, cases: out, violations: [] };
}

async function gradeExercise(ch, code) {
  if (ch.kind === 'shell') return gradeShell(ch, code);
  if (ch.kind === 'bash') return gradeBash(ch, code);
  if (ch.kind === 'c-prog') return require('./cprog').gradeCProg(ch, code);   // lazy: cprog.js imports helpers from here
  throw new Error(`kind "${ch.kind}" is not graded by the server (it is checked in the browser)`);
}

module.exports = { scriptArgv, seededCommand, gradeExercise, gradeShell, gradeBash, parseCases, parseKV, splitArgs, commandWords, checkCommands, normOut, stdoutCheck, filesCheck };
