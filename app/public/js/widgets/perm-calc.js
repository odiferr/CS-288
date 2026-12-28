/* Translate regular file modes between checkboxes, octal and symbolic commands.
Optional mode (octal).
~~~widget perm-calc 
~~~
*/
import { lab, range, row, pre, btn, label, field, table, test } from './_kit.js';

function apply(n, s) {
  if (/^[0-7]{3,4}$/.test(s)) return parseInt(s, 8);
  for (let term of s.split(',')) {
    let a = /^([ugoa]+)([+=-])([rwxst]*)$/.exec(term);
    if (!a) throw Error('Try 750 or u+x,g-w. Specify u, g, o or a.');
    for (let i of range(3))
      if (a[1].includes('a') || a[1].includes('ugo'[i])) {
        let flags = 'rwx' + 'sst'[i],
          mask = 0,
          bits = 0;
        for (let j of range(4)) {
          let b = 1 << (j === 3 ? 11 - i : 8 - i * 3 - j);
          mask |= b;
          if (a[3].includes(flags[j])) bits |= b;
        }
        n = a[2] === '=' ? (n & ~mask) | bits : a[2] === '+' ? n | bits : n & ~bits;
      }
  }
  return n;
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Permission calculator', ({ body, goal }) => {
    let n = apply(0, p.mode || '644'),
      out = pre(),
      input = field('', { placeholder: '750 or u+x,g-w' }),
      checks = [],
      a = goal('Allow owner read only (400).'),
      b = goal('Set group ID with owner rwx and group rx (2750).');
    function show(changed) {
      let sym = '',
        cmd = [];
      for (let i of range(3)) {
        let rights = '';
        for (let j of range(4)) {
          let on = !!(n & (1 << (j === 3 ? 11 - i : 8 - i * 3 - j))),
            c = ('rwx' + 'sst'[i])[j];
          checks[i * 4 + j].checked = on;
          if (on) rights += c;
          if (j < 3) sym += on ? c : '-';
          else if (on) sym = sym.slice(0, -1) + (sym.endsWith('x') ? c : c.toUpperCase());
        }
        cmd.push('ugo'[i] + '=' + rights);
      }
      out.textContent =
        sym + '\nchmod ' + n.toString(8).padStart(3, '0') + ' file\nchmod ' + cmd.join(',') + ' file';
      a(changed && n === 0o400);
      b(changed && n === 0o2750);
    }
    body.append(
      table(
        ['Class', 'r', 'w', 'x', 'Special'],
        ['Owner', 'Group', 'Other'].map((t, i) => [
          t,
          ...range(4).map((j) => {
            let s = ['r', 'w', 'x', ['setuid', 'setgid', 'sticky'][i]][j],
              x = field('', {
                type: 'checkbox',
                'aria-label': t + ' ' + s,
                onchange: () => {
                  n ^= 1 << (j === 3 ? 11 - i : 8 - i * 3 - j);
                  show(true);
                },
              });
            checks.push(x);
            return j === 3 ? label(s, x) : x;
          }),
        ]),
      ),
      out,
      row(
        label('Mode', input),
        btn('Apply', () => {
          try {
            n = apply(n, input.value.trim());
            show(true);
          } catch (e) {
            out.textContent = e.message;
          }
        }),
      ),
    );
    show();
  });
}
function selfTest() {
  test(apply(0o660, 'u+x,g-w') === 0o740 && apply(0, 'a=rx,u+s') === 0o4555);
}
if (location.hash === '#selftest') selfTest();
