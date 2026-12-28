/* Inspect frontier priorities and replay a shortest path with admissible heuristics.
puzzle=8|grid. Optional scene {walls:number[]} on a 6 by 6 grid.
~~~widget astar-stepper puzzle=8
~~~
*/
import { lab, h, range, row, box, pre, btn, label, pick, tint, table, test } from './_kit.js';

const modes = ['Manhattan', 'Misplaced', 'Zero (BFS)', 'Weighted ×2'];
function search(grid, walls, mode) {
  let width = grid ? 6 : 3,
    start = grid ? 0 : '136502478',
    goal = grid ? 35 : '123456780',
    open = [],
    closed = new Map(),
    best = new Map(),
    frames = [],
    serial = 0;
  function distance(i, j) {
    return Math.abs((i % width) - (j % width)) + Math.abs(Math.floor(i / width) - Math.floor(j / width));
  }
  function push(key, g, parent) {
    if (g >= (best.get(key) ?? Infinity)) return;
    best.set(key, g);
    closed.delete(key);
    open = open.filter((x) => x.key !== key);
    let h = grid
      ? mode === 1
        ? Number(key !== goal)
        : distance(key, goal)
      : [...key].reduce(
          (a, c, i) => a + (c === '0' ? 0 : mode === 1 ? Number(goal[i] !== c) : distance(i, +c - 1)),
          0,
        );
    h *= mode === 2 ? 0 : mode === 3 ? 2 : 1;
    open.push({ key, g, h, f: g + h, parent, serial: serial++ });
  }
  push(start, 0, null);
  while (open.length) {
    open.sort((a, b) => a.f - b.f || a.serial - b.serial);
    let cur = open.shift(),
      key = cur.key;
    closed.set(key, cur);
    if (key !== goal) {
      let pos = grid ? key : key.indexOf('0');
      for (let n of [pos - width, pos - 1, pos + 1, pos + width]) {
        if (n < 0 || n >= width ** 2 || distance(pos, n) !== 1 || (grid && walls.has(n))) continue;
        let k = n;
        if (!grid) {
          let a = [...key];
          [a[pos], a[n]] = [a[n], a[pos]];
          k = a.join('');
        }
        push(k, cur.g + 1, cur);
      }
    }
    let frame = {
      cur,
      open: open.slice().sort((a, b) => a.f - b.f || a.serial - b.serial),
      closed: [...closed.values()],
      count: frames.length + 1,
    };
    frames.push(frame);
    if (key === goal) {
      let path = [];
      for (let x = cur; x; x = x.parent) path.unshift(x.key);
      path.forEach((show, i) => frames.push({ ...frame, show, path: path.slice(0, i + 1) }));
      break;
    }
    if (!open.length) frame.failed = true;
  }
  return frames;
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'A* search', ({ body, goal, player }) => {
    let puzzle = pick(['8', 'grid'], String(p.puzzle || (p.scene?.walls ? 'grid' : '8')), draw),
      mode = pick(modes, modes[0], draw),
      walls = new Set(p.scene?.walls || [2, 8, 14, 20, 22, 28]),
      chart = box(),
      a = goal('Replay a Manhattan path.'),
      b = goal('Compare all four expansion counts.');
    body.append(
      row(
        label('Board', puzzle),
        label('Heuristic', mode),
        btn('Compare heuristics', () => {
          let counts = modes.map((_, i) => search(puzzle.value === 'grid', walls, i).at(-1).count);
          chart.replaceChildren(
            ...counts.map((n, i) =>
              row(modes[i], h('meter', { min: 0, max: Math.max(...counts), value: n }), n),
            ),
          );
          b(true);
        }),
      ),
      chart,
      'Smallest f = g + h wins, then earliest insertion. Zero uses FIFO within depth. Weighted search may be suboptimal. Grid misplaced counts one for any non-goal cell.',
    );
    let play = player(({ cur, open, closed, count, show, path, failed }, i, frames) => {
      let grid = puzzle.value === 'grid',
        k = show ?? cur.key,
        w = grid ? 6 : 3;
      a(mode.value === modes[0] && path && i === frames.length - 1);
      let board = h(
        'div',
        {
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(' + w + ', minmax(0, 1fr))',
            gap: '5px',
            width: '310px',
          },
        },
        range(w * w).map((j) =>
          grid
            ? btn(
                j === k
                  ? '●'
                  : j === 0
                    ? 'S'
                    : j === 35
                      ? 'G'
                      : walls.has(j)
                        ? '#'
                        : path?.includes(j)
                          ? '✓'
                          : j,
                () => {
                  if (j === 0 || j === 35) return;
                  if (walls.has(j)) walls.delete(j);
                  else walls.add(j);
                  draw();
                  body.querySelector('[data-cell="' + j + '"]').focus();
                },
                {
                  'data-cell': j,
                  'aria-label': 'Cell ' + j + (walls.has(j) ? ' wall' : ' open'),
                  'aria-pressed': String(k === j),
                  style: {
                    padding: '2px',
                    background: walls.has(j) ? 'var(--border-strong)' : 'var(--surface)',
                  },
                },
              )
            : pre(k[j] === '0' ? '·' : k[j]),
        ),
      );
      function list(title, items) {
        return box(
          title + ' · ' + items.length,
          table(
            ['Node', 'g', 'h', 'f', 'Age #'],
            items.map((x) => [x === cur ? tint(x.key) : x.key, x.g, x.h, x.f, x.serial]),
          ),
        );
      }
      return box(
        grid
          ? 'Toggle walls between start 0 and goal 35. The dot is the current cell.'
          : 'Goal 123 / 456 / 78·',
        board,
        pre(
          'Popped (including goal) ' +
            count +
            ' · current ' +
            cur.key +
            ' · f = ' +
            cur.g +
            ' + ' +
            cur.h +
            ' = ' +
            cur.f +
            (failed ? ' · no route' : path ? '\nPath ' + path.join(' → ') : ''),
        ),
        row(list('Open', open), list('Closed', closed.slice().reverse())),
      );
    });
    function draw() {
      chart.replaceChildren();
      play.set(search(puzzle.value === 'grid', walls, modes.indexOf(mode.value)));
    }
    draw();
  });
}
function selfTest() {
  test(search(true, new Set([29, 34]), 0).at(-1).failed);
  let a = search(false, new Set(), 0).at(-1);
  test(
    a.path.length === search(false, new Set(), 2).at(-1).path.length &&
      search(true, new Set(), 0).at(-1).cur.g === 10,
  );
}
if (location.hash === '#selftest') selfTest();
