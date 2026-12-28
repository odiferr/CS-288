/* Compare pending directories and numbered visits for both traversal orders.
mode=DFS|BFS. Optional scene {tree:{root:[child,...],child:[]}} with unique labels.
~~~widget tree-walk mode=BFS
~~~
*/
import { lab, h, row, box, pre, btn, label, field, pick, tint, lines, test } from './_kit.js';

function walk(tree, bfs) {
  let q = ['root'],
    seen = [],
    frames = [];
  while (q.length) {
    let node = q.shift();
    seen.push(node);
    frames.push({ node, q: [...q], seen: [...seen], line: 1 });
    if (bfs) q.push(...tree[node]);
    else q.unshift(...tree[node]);
    frames.push({ node, q: [...q], seen: [...seen], line: 2 });
  }
  return frames;
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Directory traversal', ({ body, goal, player }) => {
    let tree = structuredClone(
        p.scene?.tree || {
          root: ['audio', 'art'],
          audio: ['field', 'studio'],
          art: ['ink'],
          field: ['river'],
          studio: [],
          ink: [],
          river: [],
        },
      ),
      mode = pick(['DFS', 'BFS'], p.mode || 'DFS', draw),
      parent = pick([], null),
      name = field('', { maxlength: 14 }),
      msg = pre(),
      a = goal('Complete DFS.'),
      b = goal('Complete BFS.');
    function edit(add) {
      let k = parent.value,
        v = name.value.trim();
      if (add) {
        if (!/^[\w.-]+$/.test(v) || v in tree) {
          msg.textContent = 'Choose a unique short directory name.';
          return;
        }
        tree[k].push(v);
        tree[v] = [];
      } else {
        if (k === 'root' || tree[k].length) {
          msg.textContent = 'Choose a leaf below root.';
          return;
        }
        for (let list of Object.values(tree)) if (list.includes(k)) list.splice(list.indexOf(k), 1);
        delete tree[k];
      }
      msg.textContent = '';
      draw();
    }
    body.append(
      row(
        label('Trace', mode),
        label('Directory', parent),
        label('New child', name),
        btn('Add', () => edit(true)),
        btn('Remove leaf', () => edit(false)),
      ),
      msg,
    );
    let play = player(([d, f], i, frames) => {
      let bfs = mode.value === 'BFS',
        cur = bfs ? f : d;
      a(!bfs && i === frames.length - 1);
      b(bfs && i === frames.length - 1);
      function branch(k, depth) {
        let n = cur.seen.indexOf(k),
          s = (n < 0 ? '·' : n + 1) + ' ' + k + '/';
        return [
          '  '.repeat(depth),
          cur.node === k ? tint(s) : s,
          '\n',
          tree[k].map((x) => branch(x, depth + 1)),
        ];
      }
      return box(
        lines(
          bfs
            ? ['while queue has paths', '  visit dequeue()', '  enqueue children']
            : ['walk(path) {', '  visit path', '  for child in path/*; do walk(child); done }'],
          cur.line,
        ),
        pre(branch('root', 0)),
        row(
          ...[d, f].map((x, j) =>
            box(
              j ? 'Queue · front first' : 'Stack · top first',
              pre(x.q.join(' → ') || 'empty'),
              'Visited ' + x.seen.join(' → '),
            ),
          ),
        ),
      );
    });
    function draw() {
      parent.replaceChildren(...Object.keys(tree).map((k) => h('option', null, k)));
      let q = walk(tree, true);
      play.set(walk(tree, false).map((x, i) => [x, q[i]]));
    }
    draw();
  });
}
function selfTest() {
  let t = { root: ['a', 'b'], a: ['x'], b: [], x: [] };
  test(walk(t, true).at(-1).node === 'x' && walk(t, false).at(-1).node === 'b');
}
if (location.hash === '#selftest') selfTest();
