/* Connect grid coordinates to four-byte integers in memory.
rows, cols (1 to 10), mode=static|jagged|contiguous|flat.
~~~widget array-layout rows=4 cols=5 mode=jagged
~~~
*/
import { lab, h, range, row, box, pre, btn, label, pick, test } from './_kit.js';

function addr(i, j, n, jag) {
  return '0x' + (8192 + (jag ? 256 * i : 4 * i * n) + 4 * j).toString(16);
}
function pascal(i, j) {
  let v = 1;
  for (let k = 1; k <= j; k++) v = (v * (i - k + 1)) / k;
  return v;
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Array layout', ({ body, goal }) => {
    let nums = range(10).map((x) => String(x + 1)),
      r = pick(nums, String(Math.max(1, Math.min(10, parseInt(p.rows) || 3))), draw),
      c = pick(nums, String(Math.max(1, Math.min(10, parseInt(p.cols) || 4))), draw),
      mode = pick(['static', 'jagged', 'contiguous', 'flat'], p.mode || 'static', draw),
      out = box(),
      a = goal('Inspect [1][1] in static mode.'),
      b = goal('Find 6 in Pascal row 4.');
    body.append(row(label('Rows', r), label('Columns', c), label('Layout', mode)), out);
    function draw() {
      let jag = mode.value === 'jagged',
        n = +c.value,
        grid = box('Grid'),
        strip = row(),
        formula = pre(),
        items = [],
        ptrs = [];
      c.disabled = jag;
      grid.style.overflow = 'auto';
      function select(id, user) {
        for (let [k, pair] of items.entries())
          for (let x of pair) x.setAttribute('aria-pressed', String(id === k));
        let { i, j, v } = items[id][0].dataset;
        formula.textContent =
          (jag
            ? '&m[' + i + '][' + j + '] = row[' + i + '] + ' + j + ' × 4'
            : (mode.value === 'flat' ? '&m[' + id + ']' : '&m[' + i + '][' + j + ']') +
              ' = base + (' +
              i +
              ' × ' +
              n +
              ' + ' +
              j +
              ') × 4') +
          ' = ' +
          addr(+i, +j, n, jag) +
          ' (byte offsets)\n' +
          'Bytes ' +
          addr(+i, +j, n, jag) +
          ' through 0x' +
          (parseInt(addr(+i, +j, n, jag), 16) + 3).toString(16);
        a(user && mode.value === 'static' && i == 1 && j == 1);
        b(user && jag && i == 4 && v == 6);
      }
      for (let i of range(+r.value)) {
        let line = h('div', {
            style: {
              display: 'grid',
              gridTemplateColumns: 'repeat(' + (jag ? i + 1 : n) + ', 40px)',
              gap: '6px',
            },
          }),
          memory = jag ? row() : strip;
        if (jag) strip.append(memory);
        ptrs.push('m[' + i + '] → ' + addr(i, 0, n, jag));
        for (let j of range(jag ? i + 1 : n)) {
          let v = jag ? pascal(i, j) : i * n + j,
            id = items.length,
            choose = () => select(id, true);
          let pair = [String(v), addr(i, j, n, jag) + ' · ' + v].map((t) =>
            btn(t, choose, {
              onfocus: choose,
              onmouseenter: choose,
              'aria-label': 'Row ' + i + ' column ' + j + ' ' + t,
              'data-i': i,
              'data-j': j,
              'data-v': v,
              style: { padding: '3px' },
            }),
          );
          items.push(pair);
          line.append(pair[0]);
          memory.append(pair[1]);
        }
        grid.append(line);
      }
      out.replaceChildren(
        jag
          ? 'Pascal triangle · separate row allocations'
          : mode.value === 'flat'
            ? 'int *m · linear indexing'
            : mode.value === 'static'
              ? 'int m[rows][cols] · one block'
              : 'int **m · one shared data block',
        grid,
        formula,
        ...(jag || mode.value === 'contiguous' ? [pre(ptrs.join('\n'))] : []),
        'Memory · low to high · address and value (4 bytes each)',
        strip,
      );
      select(0);
    }
    draw();
  });
}
function selfTest() {
  test(addr(1, 2, 4, false) === '0x2018' && pascal(4, 2) === 6);
}
if (location.hash === '#selftest') selfTest();
