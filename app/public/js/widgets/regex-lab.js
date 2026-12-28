/* Explore line anchors, repetitions and capture groups with GNU verification.
pattern, text, mode=BRE|ERE or scene with these keys.
~~~widget regex-lab pattern="[0-9]+"
~~~
*/
import {
  lab,
  h,
  row,
  box,
  pre,
  btn,
  label,
  field,
  pick,
  tint,
  table,
  test,
  quote,
  live,
} from './_kit.js';

function convert(s, bre) {
  s = s
    .replaceAll('[:digit:]', '0-9')
    .replaceAll('[:alpha:]', 'A-Za-z')
    .replaceAll('[:alnum:]', 'A-Za-z0-9')
    .replaceAll('[:space:]', '\\s');
  return bre
    ? s.replace(/\[[^\]]*\]|\\.|[()+?|{}]/g, (t) =>
        t.startsWith('[') ? t : t.length === 1 ? '\\' + t : '()+?|{}'.includes(t[1]) ? t[1] : t,
      )
    : s;
}
const tokens = {
  '^': 'start of line',
  $: 'end of line',
  '.': 'any non-newline character',
  '?': 'optional',
  '+': 'one or more',
  '*': 'zero or more',
  '(': 'start capture',
  ')': 'end capture',
  '|': 'alternative',
  '\\s': 'whitespace',
  '\\w': 'word character',
};
const samples = [
  '2025-04-30\n2025-02-29\n2025-04-31\n2025-02-28\n2025-13-02',
  'to ivy@lake.test\nskip @fern\ncc jim+kit@wood.org',
];
export default function mount(el, p, api) {
  return lab(el, p, api, 'Regex laboratory', ({ body, goal, clean }) => {
    let pattern = field(p.pattern ?? p.scene?.pattern ?? '([a-z]+)-([0-9]+)', {
        maxlength: 240,
        oninput: update,
      }),
      s = h('textarea', {
        rows: 5,
        maxlength: 5000,
        value: p.text ?? p.scene?.text ?? 'boat-42 reef-9\nbay-71',
        oninput: update,
      }),
      mode = pick(['ERE', 'BRE'], p.mode || p.scene?.mode || 'ERE', update),
      ic = field('', { type: 'checkbox', onchange: update }),
      all = field('', { type: 'checkbox', checked: true, onchange: update }),
      out = box(),
      worker,
      timer;
    let a = goal('Dates preset · match just the two valid dates in full.'),
      b = goal('Email preset · match both complete addresses only.');
    function stop() {
      clearTimeout(timer);
      if (worker) {
        worker.onmessage = null;
        worker.terminate();
      }
    }
    clean.push(stop);
    function update() {
      stop();
      let text = s.value,
        pat = convert(pattern.value, mode.value === 'BRE');
      out.textContent = 'Matching…';
      worker = new Worker(new URL('./_match.js', import.meta.url));
      timer = setTimeout(() => {
        stop();
        out.textContent = 'Pattern took too long.';
      }, 1000);
      worker.onmessage = ({ data }) => {
        stop();
        if (typeof data === 'string') {
          out.textContent = data;
          return;
        }
        let pos = 0,
          parts = [],
          matches = [],
          rows = [];
        for (let indices of all.checked ? data : data.slice(0, 1)) {
          let [l, r] = indices[0];
          parts.push(text.slice(pos, l));
          pos = r;
          if (l === r) parts.push(tint('∅'));
          for (let j = l; j < r; j++) {
            let k = indices.findLastIndex((x) => x && x[0] <= j && x[1] > j);
            parts.push(tint(text[j], ['sel', 'good-bg', 'warn-bg', 'bad-bg', 'info-bg'][k % 5]));
          }
          let vals = indices.map((x) => (x ? text.slice(...x) : '—'));
          matches.push(vals[0]);
          rows.push([
            l,
            vals[0],
            vals
              .slice(1)
              .map((v, i) => [
                tint(
                  '$' + (i + 1) + ' ' + v,
                  ['sel', 'good-bg', 'warn-bg', 'bad-bg', 'info-bg'][(i + 1) % 5],
                ),
                '\n',
              ]),
          ]);
        }
        parts.push(text.slice(pos));
        a(text === samples[0] && matches.join('|') === '2025-04-30|2025-02-28');
        b(text === samples[1] && matches.join('|') === 'ivy@lake.test|jim+kit@wood.org');
        out.replaceChildren(
          pre(parts),
          matches.length + ' matches (limit 300)',
          table(['Offset', 'Match', 'Groups'], rows),
          table(
            ['Preview token', 'Meaning'],
            (pat.match(/\\.|\[[^\]]*\]|\{\d+,?\d*\}|./g) || []).map((t) => [
              t,
              tokens[t] ||
                (t.startsWith('[^')
                  ? 'exclude set'
                  : t.startsWith('[')
                    ? 'character set'
                    : t.startsWith('{')
                      ? 'repeat count'
                      : /^\\\d/.test(t)
                        ? 'backreference'
                        : 'literal ' + t.replace(/^\\/, '')),
            ]),
          ),
        );
      };
      worker.postMessage([pat, ic.checked ? 'i' : '', text]);
    }
    body.append(
      row(
        ...['Dates', 'Email'].map((v, i) =>
          btn(v, () => {
            s.value = samples[i];
            pattern.value = i ? '@' : '^2025-';
            update();
          }),
        ),
      ),
      row(
        label('Pattern', pattern),
        label('Syntax', mode),
        label('Ignore case', ic),
        label('Global preview', all),
      ),
      label('Sample', s),
      'JS preview approximates GNU syntax. Alternation, classes and escapes can differ. Verify matching lines below.',
      out,
      ...['grep', 'sed'].map((tool) =>
        live(
          api,
          () => {
            let ext = mode.value === 'ERE' ? ' -E' : '',
              pat = pattern.value;
            if (/[\r\n]/.test(pat) || !pat) throw Error('Use a nonempty single-line pattern.');
            let delim = ['/', '%', '!', '~', '#'].find((c) => !pat.includes(c));
            if (!delim || /(^|[^\\])(\\\\)*\\$/.test(pat)) throw Error('Check escapes or delimiters.');
            return {
              kind: 'shell',
              stdin: s.value,
              code:
                tool === 'grep'
                  ? 'grep' + ext + (ic.checked ? ' -i' : '') + ' -- ' + quote(pat)
                  : 'sed' +
                    ext +
                    ' -n ' +
                    quote('\\' + delim + pat + delim + (ic.checked ? 'I' : '') + 'p'),
            };
          },
          'Verify with ' + tool,
        ),
      ),
    );
    update();
  });
}
function selfTest() {
  test(new RegExp(convert('\\(x\\+\\)', true)).exec('xxx')[1] === 'xxx');
}
if (location.hash === '#selftest') selfTest();
