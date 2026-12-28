'use strict';
// Real gdb, in batch mode, inside the sandbox. Used by the `gdb` exercise kind and by `~~~gdb run` lesson blocks.
// The program is compiled with -g -O0; gdb turns ASLR off, so addresses are identical on every run.
const { runInSandbox } = require('./sandbox');
const { compileProgram, withBuildDir, PROG } = require('./cprog');

// gdb commands that would leave the debugger's job (the sandbox already contains them; this keeps it educational)
const BLOCKED = /^\s*(shell|!|python|py|python-interactive|pi|source|pipe|\||define|document|file|exec-file|symbol-file|core-file|attach|detach|target|remote|set\s+logging|set\s+args|set\s+environment|set\s+exec-wrapper|set\s+auto-load|add-auto-load|tty|dump|restore|save|compile|guile|gu)\b/i;
const MAX_CMDS = 60;

function cleanCommands(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  if (lines.length > MAX_CMDS) throw Object.assign(new Error(`at most ${MAX_CMDS} gdb commands per run`), { status: 400 });
  for (const l of lines) {
    if (l.length > 200) throw Object.assign(new Error('gdb command too long'), { status: 400 });
    if (BLOCKED.test(l)) throw Object.assign(new Error(`gdb command not allowed here: ${l.split(/\s+/)[0]}`), { status: 400 });
  }
  return lines;
}

/** gdb prints a few environment-specific lines; hide them so transcripts look the same everywhere */
function tidy(out) {
  return out.replace(/\r/g, '').split('\n').filter((l) => !/^\[Thread debugging using libthread_db enabled\]$/.test(l)
    && !/^Using host libthread_db library/.test(l) && !/^warning: \d+\t.*No such file or directory\.?$/.test(l)
    && !/^Download failed|^This GDB supports auto-downloading|^Debuginfod has been disabled/.test(l)
    && !/^To make this setting permanent/.test(l))
    .join('\n').replace(/process \d+/g, 'process 4242');
}

/**
 * data: {code, commands, flags, args, stdin, timeoutMs}
 * returns the same shape as runC(): {compile, run:{stdout,stderr,exitCode,...}} (run.stdout is the whole gdb transcript)
 */
async function runGdb(data) {
  const cmds = cleanCommands(data.commands);
  return withBuildDir(async (dir) => {
    const comp = await compileProgram(dir, data.code, { flags: data.flags, runner: 'native', sanitize: false });
    if (!comp.ok) return { compile: { ok: false, stderr: comp.stderr, ms: comp.ms }, run: null, kind: 'gdb' };
    // 2>&1 so gdb's error messages stay in order with its normal output, like a real terminal session
    // stdbuf -oL: stdout is a pipe here, so without it the program's output would show up only when it exits
    const argv = ['bash', '-c', 'exec 2>&1; exec stdbuf -oL "$@"', 'gdb', 'gdb', '-q', '-nx', '-batch',
      '-iex', 'set debuginfod enabled off', '-iex', 'set pagination off', '-iex', 'set confirm off', '-iex', 'set style enabled off',
      '-iex', 'set print thread-events off', '-iex', 'set width 0', '-iex', 'set height 0',
      ...cmds.flatMap((c) => ['-ex', c]), '--args', PROG, ...(Array.isArray(data.args) ? data.args : [])];
    // main.c must sit in the compile directory (/home/student) so gdb can show source lines for list / next / breakpoint stops
    const r = await runInSandbox({ argv, home: { 'main.c': String(data.code) }, stdin: data.stdin || '', timeoutMs: Math.min(Number(data.timeoutMs) || 10000, 20000), shared: { dir, rw: false } });
    // the program's own output and gdb's messages are interleaved on stdout; gdb errors go to stderr
    const stdout = tidy(r.stdout), stderr = tidy(r.stderr);
    return { compile: { ok: true, stderr: comp.stderr, ms: comp.ms }, run: { exitCode: r.exitCode, signal: r.signal, stdout, stderr, timedOut: r.timedOut, truncated: r.truncated, ms: r.ms }, kind: 'gdb' };
  });
}

module.exports = { runGdb, cleanCommands, tidy };
