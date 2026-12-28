/* Replay a recorded debugger session or enter each command from a hint.
scene {code:string,steps:[{cmd,accept?:string[],output,note}]}.
~~~widget gdb-transcript scene=gdb-basic
~~~
*/
import { lab, h, box, pre, label, field, tint, test, live } from './_kit.js';

const fallback = {
  widget: 'gdb-transcript',
  title: 'Watch the bird count',
  summary: 'Step over an addition and inspect it in hex.',
  code: 'int main(void) {\n  int birds = 13;\n  birds += 6;\n  return birds;\n}',
  steps: [
    {
      cmd: 'start',
      output: 'Temporary breakpoint 1, main () at birds.c:2\n2\t  int birds = 13;',
      note: 'Stop at the beginning of main.',
    },
    { cmd: 'next', output: '3\t  birds += 6;', note: 'Step over initialization.', accept: ['n'] },
    { cmd: 'print birds', output: '$1 = 13', note: 'Print birds in decimal.', accept: ['p birds'] },
    { cmd: 'next', output: '4\t  return birds;', note: 'Step over addition.', accept: ['n'] },
    {
      cmd: 'print/x birds',
      output: '$2 = 0x13',
      note: 'Print birds in hexadecimal.',
      accept: ['p/x birds'],
    },
  ],
};
function accepts(step, s) {
  return [step.cmd, ...(step.accept || [])].includes(s.trim().replace(/\s+/g, ' '));
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'GDB transcript', ({ body, player, goal }) => {
    let { steps, code } = p.scene || fallback,
      practice = field('', {
        type: 'checkbox',
        onchange: () => {
          play.controls.hidden = practice.checked;
          form.hidden = !practice.checked;
          play.go(0);
        },
      }),
      a = goal('Enter the first command in practice.'),
      b = goal('Finish practice.'),
      msg = pre(),
      input = field('', { placeholder: 'Enter command' }),
      form = h(
        'form',
        {
          hidden: true,
          onsubmit: (e) => {
            e.preventDefault();
            let i = play.index;
            if (!steps[i]) return;
            if (!accepts(steps[i], input.value)) {
              msg.textContent = 'Try again. ' + steps[i].note;
              return;
            }
            a(!i);
            b(i + 1 === steps.length);
            input.value = '';
            play.go(i + 1);
          },
        },
        label('(gdb)', input),
        h('button', { class: 'btn sm' }, 'Check'),
        msg,
      );
    body.append(pre(code), label('Practice', practice), form);
    let play = player((_, i) => {
      msg.textContent = steps[i]?.note || 'Complete';
      let log = pre(
        steps.slice(0, i).map((x) => ['(gdb) ' + x.cmd + '\n', tint(x.output), '\n' + x.note + '\n\n']),
      );
      queueMicrotask(() => (log.scrollTop = log.scrollHeight));
      return box('Recorded output · ' + i + ' of ' + steps.length, i ? '' : steps[0].note, log);
    });
    play.set([null, ...steps]);
    body.append(
      live(
        api,
        () => {
          if (!play.index) throw Error('Take a step before replaying.');
          return {
            kind: 'gdb',
            code,
            commands: steps
              .slice(0, play.index)
              .map((x) => x.cmd)
              .join('\n'),
          };
        },
        'Replay through this step in GDB',
      ),
    );
  });
}
function selfTest() {
  test(accepts(fallback.steps[1], 'n') && !accepts(fallback.steps[1], 's'));
}
if (location.hash === '#selftest') selfTest();
