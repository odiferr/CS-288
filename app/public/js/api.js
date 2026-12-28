// Talking to the local C-Quest server.
export async function loadContent() {
  const r = await fetch('/api/content', { cache: 'no-store' });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'Failed to load content');
  return j;
}

export async function health() {
  try { return await (await fetch('/api/health', { cache: 'no-store' })).json(); } catch { return null; }
}

export async function runCode({ code, stdin = '', sanitize = true, leaks = true, timeoutMs = 5000, ...rest }) {
  let r;
  try {
    r = await fetch('/api/run', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-cquest': '1' },
      body: JSON.stringify({ code, stdin, sanitize, leaks, timeoutMs, ...rest }),
    });
  } catch {
    throw new Error("Can't reach the C-Quest server. Is `node server.js` still running?");
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Server error ' + r.status);
  return j;
}

/** Run a sandboxed bash script / shell command: {kind:'bash'|'shell', code, args, stdin, fixture, seed, timeoutMs} */
export async function runSandbox(opts) { return runCode({ ...opts, kind: opts.kind }); }

/** Server-side grading of an exercise (shell/bash kinds): returns {ok,total,passed,cases,violations} */
export async function grade(id, code) {
  let r;
  try {
    r = await fetch('/api/grade', { method: 'POST', headers: { 'content-type': 'application/json', 'x-cquest': '1' }, body: JSON.stringify({ id, code }) });
  } catch { throw new Error("Can't reach the course server. Is `node server.js` still running?"); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Server error ' + r.status);
  return j;
}

export async function fixtureFiles(name) {
  const r = await fetch('/api/fixture?name=' + encodeURIComponent(name), { cache: 'no-store' });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || 'fixture not found');
  return j;
}

export async function loadScene(name) {
  const r = await fetch('/api/scene?name=' + encodeURIComponent(name), { cache: 'no-store' });
  if (!r.ok) throw new Error(`scene "${name}" not found`);
  return r.json();
}
