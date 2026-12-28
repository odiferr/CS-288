/* Schedule individual instructions or inspect ownership of vector elements and matrix rows.
mode=race|dot|matrix, threads=2..6.
~~~widget thread-timeline mode=race
~~~
*/
import {
  lab,
  h,
  range,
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
  live,
} from './_kit.js';

function schedule(order, lock) {
  let pc = [0, 0],
    local = [0, 0],
    counter = 0,
    owner = null,
    events = [];
  for (let t of order) {
    if (pc[t] >= 3 || (lock && owner !== null && owner !== t)) continue;
    if (lock) owner = t;
    let op = pc[t]++;
    if (op === 0) local[t] = counter;
    if (op === 1) local[t]++;
    if (op === 2) {
      counter = local[t];
      owner = null;
    }
    events.push([
      events.length + 1,
      ...[0, 1].map((i) => (i === t ? ['load', 'add', 'store'][op] + ' ' + local[t] : '·')),
      counter,
    ]);
  }
  return { pc, events, counter, owner };
}
function program(lock) {
  return (
    '#include <pthread.h>\n#include <stdio.h>\n#include <stdatomic.h>\nstatic _Atomic int c;\nstatic pthread_mutex_t m=PTHREAD_MUTEX_INITIALIZER;\nvoid *visit(void *arg){(void)arg; for(int i=0;i<50000;i++){\n' +
    (lock ? 'pthread_mutex_lock(&m);' : '') +
    '\nint snapshot=atomic_load(&c); atomic_store(&c,snapshot+1);\n' +
    (lock ? 'pthread_mutex_unlock(&m);' : '') +
    '\n}return NULL;}\nint main(void){pthread_t a,b;if(pthread_create(&a,NULL,visit,NULL)||pthread_create(&b,NULL,visit,NULL))return 1;pthread_join(a,NULL);pthread_join(b,NULL);printf("Final count %d of 100000\\n",atomic_load(&c));pthread_mutex_destroy(&m);}'
  );
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Thread timeline', ({ body, goal }) => {
    let mode = pick(['race', 'dot', 'matrix'], p.mode || 'race', draw),
      threads = pick(['2', '3', '4', '5', '6'], String(p.threads || 3), draw),
      lock = field('', {
        type: 'checkbox',
        onchange: () => {
          order = [];
          draw();
        },
      }),
      out = box(),
      order = [],
      a = goal('Lose one update without locking.'),
      b = goal('Finish both increments under a mutex.'),
      controls = [0, 1].map((t) =>
        btn('T' + t, () => {
          order.push(t);
          draw();
        }),
      );
    let race = box(
      row(
        label('Mutex', lock),
        ...controls,
        btn('Back', () => {
          order.pop();
          draw();
        }),
      ),
      out,
      'Run two workers with 50,000 increments each. Separate atomic loads and stores avoid undefined behavior but can still lose updates. Results vary.',
      live(api, () => ({ kind: 'c', flags: '-pthread', code: program(lock.checked) })),
    );
    let parts = box();
    body.append(row(label('Mode', mode), label('Workers', threads)), race, parts);
    function draw() {
      let n = +threads.value;
      race.hidden = mode.value !== 'race';
      parts.hidden = !race.hidden;
      threads.disabled = !race.hidden;
      if (race.hidden) {
        let matrix = mode.value === 'matrix';
        parts.replaceChildren(
          matrix
            ? 'Each worker computes full output rows, reading every column of B.'
            : 'Each worker contributes a partial sum from the same indices in both vectors.',
          table(
            ['Owner', matrix ? 'Rows of A and C' : 'Vector indices', 'Work'],
            range(n).map((t) => {
              let lo = Math.floor((13 * t) / n),
                hi = Math.floor((13 * (t + 1)) / n);
              return [
                'T' + t,
                tint(
                  range(hi - lo)
                    .map((i) => lo + i)
                    .join(' '),
                  ['sel', 'good-bg', 'warn-bg'][t % 3],
                ),
                matrix ? (hi - lo) * 4 + ' cells (4 columns)' : hi - lo + ' pairs',
              ];
            }),
          ),
        );
        return;
      }
      let { pc, events, counter, owner } = schedule(order, lock.checked);
      controls.forEach((x, t) => {
        x.textContent = 'T' + t + ' · ' + (['load', 'add', 'store'][pc[t]] || 'done');
        x.disabled = pc[t] === 3 || (owner !== null && owner !== t);
      });
      out.replaceChildren(
        pre(
          'Shared = ' +
            counter +
            ' · lock ' +
            (owner === null ? 'free' : 'T' + owner) +
            (events.length === 6 && counter === 1 ? ' · lost update' : ''),
        ),
        table(
          ['Time', 'T0', 'T1', 'Shared'],
          events.map((r) => r.map((x, i) => ((i === 1 || i === 2) && x !== '·' ? tint(x) : x))),
        ),
      );
      a(events.length === 6 && counter === 1);
      b(events.length === 6 && lock.checked && counter === 2);
    }
    draw();
  });
}
function selfTest() {
  test(
    schedule([0, 1, 0, 1, 0, 1], false).counter === 1 &&
      schedule([0, 0, 0, 1, 1, 1], true).counter === 2,
  );
}
if (location.hash === '#selftest') selfTest();
