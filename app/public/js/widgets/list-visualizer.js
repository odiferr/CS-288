/* Trace operations on nodes with stable identities, including bubble sort by relinking.
Optional scene {values:number[]}.
~~~widget list-visualizer 
~~~
*/
import { lab, row, box, pre, btn, label, field, pick, tint, table, lines, test } from './_kit.js';

function make(values) {
  return {
    head: values.length ? 1 : 0,
    seq: values.length,
    nodes: Object.fromEntries(
      values.map((v, i) => [i + 1, { v, next: i + 1 < values.length ? i + 2 : 0 }]),
    ),
  };
}
function trace(state, op, v) {
  let { nodes } = state,
    prev = 0,
    cur = state.head,
    next = 0,
    frames = [],
    code = [];
  function save(line) {
    frames.push(structuredClone({ state, prev, cur, next, code, line }));
  }
  function link(id) {
    if (prev) nodes[prev].next = id;
    else state.head = id;
  }
  if (op === 'Bubble sort') {
    code = [
      'compare cur and next',
      'cur.next = next.next',
      'next.next = cur',
      'prev.next (or head) = next',
      'advance',
    ];
    let swapped;
    do {
      swapped = false;
      prev = 0;
      cur = state.head;
      while (cur && (next = nodes[cur].next)) {
        save(0);
        if (nodes[cur].v > nodes[next].v) {
          nodes[cur].next = nodes[next].next;
          save(1);
          nodes[next].next = cur;
          save(2);
          link(next);
          save(3);
          prev = next;
          swapped = true;
        } else {
          prev = cur;
          cur = next;
        }
        next = nodes[cur].next;
        save(4);
      }
    } while (swapped);
  } else if (op === 'Reverse') {
    code = ['next = cur.next', 'cur.next = prev', 'prev = cur', 'cur = next', 'head = prev'];
    while (cur) {
      next = nodes[cur].next;
      save(0);
      nodes[cur].next = prev;
      save(1);
      prev = cur;
      save(2);
      cur = next;
      save(3);
    }
    state.head = prev;
    save(4);
  } else {
    let del = op === 'Delete';
    code = [
      'inspect cur',
      ...(del
        ? ['bypass cur', 'release cur']
        : ['next = fresh, next.next = cur', 'prev.next (or head) = next']),
    ];
    while (cur) {
      save(0);
      if (
        op === 'Insert front' ||
        (del ? nodes[cur].v === v : op === 'Insert sorted' && nodes[cur].v > v)
      )
        break;
      prev = cur;
      cur = nodes[cur].next;
    }
    if (del) {
      if (cur) {
        next = nodes[cur].next;
        link(next);
        save(1);
        delete nodes[cur];
        cur = 0;
        save(2);
      } else code.push('value absent');
    } else {
      next = ++state.seq;
      nodes[next] = { v, next: cur };
      save(1);
      link(next);
      save(2);
    }
  }
  code.push('operation complete');
  save(code.length - 1);
  return frames;
}
function order(s) {
  let ids = [];
  for (let k = s.head; k; k = s.nodes[k].next) ids.push(k);
  return ids;
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Linked list workshop', ({ body, player, goal }) => {
    let state = make(p.scene?.values || [8, 3, 6, 3]),
      op = pick(
        ['Insert front', 'Insert back', 'Insert sorted', 'Delete', 'Reverse', 'Bubble sort'],
        'Bubble sort',
      ),
      val = field(5, { type: 'number' }),
      msg = pre(),
      a = goal('Finish a bubble sort.'),
      b = goal('Finish a reversal.'),
      current = '';
    function start() {
      let ids = order(state);
      if (
        op.value === 'Insert sorted' &&
        ids.some((k, i) => i && state.nodes[ids[i - 1]].v > state.nodes[k].v)
      ) {
        msg.textContent = 'Sort the list before sorted insertion.';
        return;
      }
      if (
        (op.value.startsWith('Insert') && ids.length >= 14) ||
        !Number.isSafeInteger(val.valueAsNumber)
      ) {
        msg.textContent = 'Use an integer and at most 14 nodes.';
        return;
      }
      msg.textContent = '';
      current = op.value;
      play.set(trace(state, current, +val.value));
    }
    body.append(
      row(label('Operation', op), label('Value', val), btn('Apply', start)),
      msg,
      'Each Apply starts from the previous operation’s final state. # identifies a node.',
    );
    let id = (k) => (k ? '#' + k : 'NULL');
    let play = player(({ state: s, prev, cur, next, code, line }, i, fs) => {
      let done = i === fs.length - 1 && i > 0;
      a(done && current === 'Bubble sort');
      b(done && current === 'Reverse');
      return box(
        lines(code, line),
        pre(
          'head → ' +
            order(s)
              .map((k) => id(k) + '(' + s.nodes[k].v + ') → ')
              .join('') +
            'NULL',
        ),
        row(
          ...['prev', 'cur', 'next'].map((t, j) =>
            tint(t + ' → ' + id([prev, cur, next][j]), ['warn-bg', 'sel', 'good-bg'][j]),
          ),
        ),
        table(
          ['Node', 'Value', 'Link'],
          Object.entries(s.nodes).map(([k, x]) => [
            +k === cur ? tint(id(k)) : id(k),
            x.v,
            '→ ' + id(x.next),
          ]),
        ),
      );
    });
    play.set([{ state, code: ['Choose an operation'], line: 0 }]);
  });
}
function selfTest() {
  let s = make([3, 2, 2]);
  trace(s, 'Bubble sort');
  test(order(s).join() === '2,3,1');
  trace(s, 'Reverse');
  test(order(s).join() === '1,3,2');
  trace(s, 'Delete', 3);
  trace(s, 'Insert sorted', 1);
  test(
    order(s)
      .map((k) => s.nodes[k].v)
      .join() === '1,2,2',
  );
  let empty = make([]);
  trace(empty, 'Insert back', 9);
  trace(empty, 'Delete', 9);
  test(!empty.head);
}
if (location.hash === '#selftest') selfTest();
