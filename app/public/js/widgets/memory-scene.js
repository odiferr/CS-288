/* Step through addressable storage and follow pointer arrows.
scene {title,summary,code[],regions[],steps:[{line (1-based),set,alloc:{key:{region,size,addr}},arrows:[[source,target]],note,addresses?}]}.
~~~widget memory-scene scene=ptr-basic
~~~
*/
import { lab, h, row, box, pre, tint, lines, test } from './_kit.js';

const fallback = {
  widget: 'memory-scene',
  title: 'Write through an alias',
  summary: 'A write through p changes x.',
  regions: ['stack', 'heap', 'data'],
  code: ['int x = 17;', 'int *p = &x;', '*p += 4;'],
  steps: [
    { line: 1, set: { x: 17 }, note: 'x lives at 0x1000.' },
    { line: 2, set: { p: '0x1000' }, note: 'p stores an address.', arrows: [['p', 'x']] },
    { line: 3, set: { x: 21 }, note: 'A write through p changes x.' },
  ],
};
function states(scene) {
  let cells = {},
    arrows = [];
  return scene.steps.map((step) => {
    for (let [key, d] of Object.entries(step.alloc || {})) {
      let id = d.region === 'heap' ? 'heap:' + key : key;
      cells[id] = { ...d, val: 'uninitialized' };
    }
    for (let [id, val] of Object.entries(step.set || {}))
      cells[id] = {
        region: 'stack',
        addr: step.addresses?.[id] || '0x' + (4096 + Object.keys(cells).length * 32).toString(16),
        ...cells[id],
        val,
      };
    arrows = step.arrows ?? arrows;
    return { ...step, cells: { ...cells }, arrows };
  });
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Memory map', ({ body, goal, player }) => {
    let scene = p.scene || fallback,
      frames = states(scene),
      a = goal('Find the last state.'),
      b = goal('Step back after reaching the end.'),
      end = false;
    body.append('Illustrative addresses · state after the marked line');
    player(({ line, note, cells, arrows }, i) => {
      a(i === frames.length - 1);
      b(end && i === frames.length - 2);
      end = i === frames.length - 1;
      return box(
        lines(scene.code, line - 1),
        tint(note),
        row(
          ...scene.regions.map((r) =>
            box(
              h('b', null, r.toUpperCase()),
              ...Object.entries(cells)
                .filter(([, d]) => d.region === r)
                .map(([k, d]) =>
                  pre(
                    k + ' @ ' + d.addr + (d.size ? ' · ' + d.size + ' B' : '') + '\n',
                    String(d.val),
                    arrows.filter((x) => x[0] === k).map((x) => tint(' → ' + x[1])),
                  ),
                ),
            ),
          ),
        ),
      );
    }).set(frames);
  });
}
function selfTest() {
  test(states(fallback)[2].cells.x.val === 21 && states(fallback)[0].cells.x.val === 17);
}
if (location.hash === '#selftest') selfTest();
