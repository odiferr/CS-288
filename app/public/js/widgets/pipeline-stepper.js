/* Inspect each prefix of a simple shell pipeline.
cmd, fixture or scene {cmd,fixture}.
~~~widget pipeline-stepper cmd="ls | sort"
~~~
*/
import { lab, h, box, pre, btn, label, tint, table, lines, test, run } from './_kit.js';

function split(s) {
  let q = '',
    start = 0,
    out = [];
  for (let i = 0; i < s.length; i++) {
    let c = s[i];
    if (c === '\\' && q !== "'") {
      i++;
      continue;
    }
    if (q) {
      if (q === c) q = '';
      continue;
    }
    if ('\'"'.includes(c)) q = c;
    else if (c === '|') {
      out.push(s.slice(start, i).trim());
      start = i + 1;
    } else if (';&()\n'.includes(c)) throw Error('Use a single plain pipeline.');
  }
  out.push(s.slice(start).trim());
  if (q || out.some((x) => !x) || out.length > 10)
    throw Error('Check quotes and enter 1 to 10 nonempty stages.');
  return out;
}
function diff(old, next) {
  let counts = new Map();
  for (let s of old) counts.set(s, (counts.get(s) || 0) + 1);
  let rows = next.map((s, i) => {
    let n = counts.get(s) || 0;
    if (n) counts.set(s, n - 1);
    return [i + 1, n ? 'kept' : tint('+ added', 'good-bg'), s];
  });
  for (let [s, n] of counts) while (n--) rows.push(['', tint('− removed', 'bad-bg'), s]);
  return rows;
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Pipeline inspector', ({ body, goal, player, active }) => {
    let input = h('textarea', {
        rows: 2,
        value: p.cmd || p.scene?.cmd || "printf '%s\\n' plum fig plum | sort | uniq",
      }),
      msg = pre(),
      a = goal('Run three stages.'),
      b = goal('Reduce several lines to one with head -n 1.'),
      button = btn('Run pipeline', async () => {
        button.disabled = true;
        msg.textContent = 'Running…';
        try {
          let fixture =
            p.fixture || p.scene?.fixture || (/\bpets\.txt\b/.test(input.value) ? 'tour' : undefined);
          let parts = split(input.value),
            frames = [],
            old = [],
            successful = true;
          for (let [i, cmd] of parts.entries()) {
            if (!active()) return;
            let r = await run(api, { kind: 'shell', fixture, code: parts.slice(0, i + 1).join(' | ') });
            let next = r.stdout ? r.stdout.replace(/\n$/, '').split('\n') : [];
            if (next.length > 2000) throw Error('Over 2000 lines. Try a smaller input.');
            frames.push({
              cmd,
              rows: diff(old, next),
              info: next.length + ' lines · exit ' + r.exitCode + '\n' + (r.stderr || ''),
            });
            successful = successful && !r.exitCode;
            if (successful) {
              a(i >= 2);
              b(old.length > 1 && next.length === 1 && /^head -n 1$/.test(cmd));
            }
            old = next;
          }
          play.set(frames);
          msg.textContent = 'Changed lines appear as removal and addition.';
        } catch (e) {
          msg.textContent = e.message;
        } finally {
          button.disabled = false;
        }
      });
    body.append(label('Pipeline', input), button, msg);
    let play = player((f) =>
      box(h('b', null, f.cmd), pre(f.info), table(['Line', 'Change', 'Data'], f.rows)),
    );
    play.set([{ cmd: 'Run to inspect stdout', info: '', rows: [] }]);
  });
}
function selfTest() {
  test(split("echo 'a|b' | sort").length === 2 && diff(['x'], ['x'])[0][1] === 'kept');
}
if (location.hash === '#selftest') selfTest();
