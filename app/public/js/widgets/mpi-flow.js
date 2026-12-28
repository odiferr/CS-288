/* Follow point-to-point and collective transfers from rank zero.
ranks=2..8, mode=Send/Recv|Bcast|Scatter|Gather|Reduce|Deadlock. Scene {data:number[]}.
~~~widget mpi-flow ranks=4
~~~
*/
import { lab, h, range, row, box, pre, label, field, pick, tint, table, test, live } from './_kit.js';

const modes = ['Send/Recv', 'Bcast', 'Scatter', 'Gather', 'Reduce', 'Deadlock'];
function flow(op, data) {
  let n = data.length,
    local = data.map((v, i) =>
      op === 2 ? (!i ? data.join(', ') : '·') : op === 3 || op === 4 || op === 5 || !i ? v : '·',
    ),
    frames = [],
    g = [data[0]],
    total = data[0];
  function snap(note, from, to) {
    frames.push({ note, from, to, local: [...local] });
  }
  snap('Before communication');
  if (op === 5) {
    snap('0 → 1 waits for a receive (synchronous send).', 0, 1);
    snap(
      '1 → 0 also waits. Neither posts a receive. Ordinary MPI_Send may buffer, so this deadlock is possible but not guaranteed.',
      1,
      0,
    );
    return frames;
  }
  for (let i = 1; i < n; i++) {
    if (op === 3) {
      g.push(data[i]);
      local[0] = g.join(', ');
    } else if (op === 4) local[0] = total += data[i];
    else local[i] = op === 2 ? data[i] : data[0];
    let from = op >= 3 ? i : 0,
      to = from ? 0 : i;
    snap(from + ' → ' + to + ' carries ' + (op < 2 ? data[0] : data[i]), from, to);
    if (!op) break;
  }
  if (op === 2) local[0] = data[0];
  snap('Complete · one possible logical transfer order');
  return frames;
}
function program(op, data) {
  let code = [
    'if(r==0)MPI_Send(&x,1,MPI_INT,1,9,MPI_COMM_WORLD);if(r==1)MPI_Recv(&x,1,MPI_INT,0,9,MPI_COMM_WORLD,MPI_STATUS_IGNORE);',
    'MPI_Bcast(&x,1,MPI_INT,0,MPI_COMM_WORLD);',
    'MPI_Scatter(a,1,MPI_INT,&x,1,MPI_INT,0,MPI_COMM_WORLD);',
    'MPI_Gather(&x,1,MPI_INT,buf,1,MPI_INT,0,MPI_COMM_WORLD);',
    'MPI_Reduce(&x,&sum,1,MPI_INT,MPI_SUM,0,MPI_COMM_WORLD);',
  ][op];
  return (
    '#include <stdio.h>\n#include <mpi.h>\nint main(int argc,char **argv){MPI_Init(&argc,&argv);int r,n;MPI_Comm_rank(MPI_COMM_WORLD,&r);MPI_Comm_size(MPI_COMM_WORLD,&n);int a[8]={' +
    data.join(',') +
    '},buf[8]={0},sum=0,x=' +
    (op < 2 ? 'r?0:a[0]' : 'a[r]') +
    ';\n' +
    code +
    '\n' +
    (op === 3
      ? 'if(!r)for(int i=0;i<n;i++)printf("slot %d = %d\\n",i,buf[i]);'
      : op === 4
        ? 'if(!r)printf("sum %d\\n",sum);'
        : (op === 0 ? 'if(r<2)' : '') + 'printf("rank %d = %d\\n",r,x);') +
    'MPI_Finalize();return 0;}'
  );
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'MPI message flow', ({ body, player, goal }) => {
    let mode = pick(modes, p.mode || 'Bcast', draw),
      ranks = pick(
        range(7).map((i) => String(i + 2)),
        String(p.ranks || p.scene?.data?.length || 4),
        () => {
          data.value = range(+ranks.value)
            .map((i) => i + 3)
            .join(',');
          draw();
        },
      ),
      data = field((p.scene?.data || range(+ranks.value).map((i) => i + 3)).join(','), {
        oninput: draw,
      }),
      msg = pre(),
      a = goal('Complete a sum reduction.'),
      b = goal('Find the deadlock.'),
      values,
      op;
    body.append(row(label('Operation', mode), label('Ranks', ranks), label('Data', data)), msg);
    let play = player((x, i, fs) => {
      if (!x) return pre('Waiting for valid data.');
      a(i === fs.length - 1 && op === 4);
      b(i === fs.length - 1 && op === 5);
      let lane = h(
        'div',
        {
          style: {
            position: 'relative',
            display: 'flex',
            justifyContent: 'space-around',
            paddingBottom: '24px',
          },
        },
        x.local.map((v, j) =>
          tint(' R' + j + ' ', j === x.from ? 'warn-bg' : j === x.to ? 'good-bg' : 'surface'),
        ),
      );
      if (x.from != null) {
        let at = (j) => (100 * (j + 0.5)) / x.local.length + '%',
          dot = h(
            'span',
            {
              'aria-hidden': 'true',
              style: {
                position: 'absolute',
                top: '20px',
                left: at(x.to),
                transform: 'translateX(-50%)',
                color: 'var(--accent)',
              },
            },
            '◆',
          );
        lane.append(dot);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          dot.animate([{ left: at(x.from) }, { left: at(x.to) }], { duration: 200 });
      }
      return box(
        lane,
        pre(x.note),
        table(
          ['Rank', 'Local / root result'],
          x.local.map((v, j) => [j, v]),
        ),
      );
    });
    let real = live(api, () => ({
      kind: 'mpi',
      runner: 'mpi:' + values.length,
      code: program(op, values),
    }));
    body.append(real);
    function draw() {
      op = modes.indexOf(mode.value);
      values = data.value.split(',').map((v) => (v.trim() ? Number(v) : NaN));
      let bad =
        values.length !== +ranks.value ||
        values.some((v) => !Number.isInteger(v) || Math.abs(v) > 1000000);
      real.hidden = bad || op === 5;
      msg.textContent = bad
        ? 'One comma-separated integer per rank, within ±1000000.'
        : op < 2
          ? 'Only the first item is sent.'
          : '';
      play.set(bad ? [null] : flow(op, values));
    }
    draw();
  });
}
function selfTest() {
  test(flow(3, [4, 5, 6]).at(-1).local[0] === '4, 5, 6');
  test(flow(4, [5, 6, 7]).at(-1).local[0] === 18 && flow(2, [4, 7]).at(-1).local.join() === '4,7');
}
if (location.hash === '#selftest') selfTest();
