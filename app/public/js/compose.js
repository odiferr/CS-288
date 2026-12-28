// Builds a complete C program from a challenge + the learner's code, and parses test output.
// Shared by the browser and tools/verify.js (public/package.json marks this folder as ESM).

export function composeTests(ch, userCode, prelude) {
  let head = prelude.std;
  for (const u of ch.uses || []) if (prelude[u]) head += '\n' + prelude[u];
  return (
    head +
    '\n#line 1 "solution.c"\n' + userCode +
    '\n#line 1 "tests.c"\n' + (ch.helpers || '') +
    '\nint main(void) {\n' + ch.tests + '\n    return _q_summary();\n}\n'
  );
}

/** Split program stdout into @@T test lines, a summary, and what the learner's code printed. */
export function parseTestOutput(stdout) {
  const tests = [];
  let summary = null;
  for (const line of stdout.split('\n')) {
    if (line.startsWith('@@T|')) {
      const parts = line.split('|');
      tests.push({ pass: parts[1] === 'PASS', name: parts[2], msg: parts.slice(3).join('|') });
    } else if (line.startsWith('@@S|')) {
      const p = line.split('|');
      summary = { passed: Number(p[1]), total: Number(p[2]) };
    }
  }
  const userOut = stdout.replace(/\n?@@[TS]\|[^\n]*\n?/g, '\n').replace(/^\n+|\n+$/g, '');
  return { tests, summary, userOut };
}

export function normalizeIO(s) {
  return String(s).replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\s+$/, '');
}
