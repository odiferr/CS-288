/* Trace stable counting passes with original position tags and exclusive offsets.
mode=byte|decimal|counting. Optional scene {values:number[]}.
~~~widget radix-stepper mode=byte
~~~
*/
import { lab, range, row, box, pre, btn, label, field, pick, tint, table, test } from './_kit.js';

function sort(values, mode) {
  let arr = values.map((v, i) => ({ v, id: String.fromCharCode(65 + i) })),
    frames = [],
    base = mode === 'decimal' ? 10 : 256,
    max = Math.max(...values);
  for (let place = 1; place <= Math.max(1, max); place *= base) {
    let digit = (x) => Math.floor(x.v / place) % base,
      count = range(base).fill(0),
      start = [],
      next = [],
      dest = arr.map(() => null);
    function save(note, active) {
      frames.push({
        arr,
        place,
        count,
        start: start.slice(),
        next: next.slice(),
        dest: dest.slice(),
        note,
        active,
      });
    }
    for (let x of arr) count[digit(x)]++;
    save('Count each digit.');
    let sum = 0;
    for (let i of range(base)) {
      next[i] = sum;
      sum += count[i];
    }
    start = next.slice();
    save('Exclusive prefix sums give the first free slots.');
    for (let x of arr) {
      let d = digit(x),
        j = next[d]++;
      dest[j] = x;
      save(x.id + ' → bucket ' + d + ' → slot ' + j, x);
    }
    arr = dest;
    save('Pass complete. Equal digits keep input order.');
  }
  return frames;
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Stable radix passes', ({ body, goal, player }) => {
    let mode = pick(['byte', 'decimal', 'counting'], p.mode || 'byte', draw),
      input = field((p.scene?.values || [42, 15, 42, 3, 22, 8]).join(','), { onchange: draw }),
      a = goal('Finish a decimal sort with repeated values.'),
      b = goal('Finish a byte sort containing a value above 255.'),
      values;
    body.append(
      row(label('Mode', mode), label('Values', input), btn('Start', draw)),
      'A, B, … mark original positions. Empty buckets are omitted. Counting uses a single byte.',
    );
    let play = player((x, i, fs) => {
      if (!x)
        return pre(
          'Use 1 to 16 comma-separated integers from 0 to ' +
            (mode.value === 'counting' ? 255 : 65535) +
            '.',
        );
      let end = i === fs.length - 1;
      a(end && mode.value === 'decimal' && new Set(values).size < values.length);
      b(end && mode.value === 'byte' && Math.max(...values) > 255);
      function strip(arr) {
        return row(
          ...arr.map((y) =>
            y
              ? tint(
                  y.id + '·' + y.v,
                  y === x.active
                    ? 'warn-bg'
                    : values.indexOf(y.v) !== values.lastIndexOf(y.v)
                      ? 'good-bg'
                      : 'surface',
                )
              : '□',
          ),
        );
      }
      return box(
        'Place ' + x.place + ' · ' + x.note,
        strip(x.arr),
        table(
          ['Digit', 'Count', 'Start', 'Next'],
          range(x.count.length)
            .filter((j) => x.count[j])
            .map((j) => [j, x.count[j], x.start[j] ?? '·', x.next[j] ?? '·']),
        ),
        'Output',
        strip(x.dest),
      );
    });
    function draw() {
      values = input.value.split(',').map((s) => (/^\d+$/.test(s.trim()) ? Number(s) : NaN));
      play.set(
        values.length > 16 || values.some((n) => !(n <= (mode.value === 'counting' ? 255 : 65535)))
          ? [null]
          : sort(values, mode.value),
      );
    }
    draw();
  });
}
function selfTest() {
  test(
    sort([257, 1, 257, 0], 'byte')
      .at(-1)
      .arr.map((x) => x.id)
      .join('') === 'DBAC',
  );
}
if (location.hash === '#selftest') selfTest();
