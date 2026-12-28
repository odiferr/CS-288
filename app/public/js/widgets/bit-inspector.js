/* Flip individual bits and inspect IEEE 754 fields and byte order.
type=int8|uint8|int16|int32|float32|float64|char, value.
~~~widget bit-inspector type=float32
~~~
*/
import { lab, range, row, box, pre, btn, label, field, pick, tint, test } from './_kit.js';

function model(t, v) {
  let key = t === 'char' ? 'Uint8' : t[0].toUpperCase() + t.slice(1),
    size = Number(key.match(/\d+/)[0]) / 8,
    d = new DataView(new ArrayBuffer(size));
  d['set' + key](0, v);
  return {
    d,
    key,
    size,
    get: () => d['get' + key](0),
    bytes: () => Array.from(new Uint8Array(d.buffer)),
  };
}
export default function mount(el, p, api) {
  return lab(el, p, api, 'Bit inspector', ({ body, goal }) => {
    let type = pick(
        ['int8', 'uint8', 'int16', 'int32', 'float32', 'float64', 'char'],
        p.type || 'int8',
        init,
      ),
      val = field(p.value ?? 5, { oninput: init }),
      order = pick(['Little', 'Big'], 'Little', () => {
        if (bits.children.length) show(false);
      }),
      out = box(),
      bits = row(),
      a = goal('Make a float equal −40.'),
      b = goal('Set all eight bits in int8.'),
      m;
    function init(event) {
      let n = Number(val.value);
      if (!val.value.trim() || (Number.isNaN(n) && val.value !== 'NaN')) {
        bits.replaceChildren();
        out.textContent = 'Enter a number.';
        return;
      }
      m = model(type.value, n);
      bits.replaceChildren(
        ...range(m.size * 8).map((i) =>
          btn(
            '',
            () => {
              let j = i >> 3;
              m.d.setUint8(j, m.d.getUint8(j) ^ (128 >> (i % 8)));
              val.value = Object.is(m.get(), -0) ? '-0' : String(m.get());
              show();
            },
            { style: { padding: '4px', width: '29px' } },
          ),
        ),
      );
      show(!!event);
    }
    function show(changed = true) {
      let bytes = m.bytes(),
        hex = bytes.map((n) => n.toString(16).padStart(2, '0')),
        s = bytes.map((n) => n.toString(2).padStart(8, '0')).join(''),
        float = m.key.startsWith('Float'),
        width = m.size === 4 ? 8 : 11,
        e = parseInt(s.slice(1, width + 1), 2),
        bias = 2 ** (width - 1) - 1,
        f = s.slice(width + 1),
        n = m.get(),
        names = ['Sign', 'Exponent', 'Fraction'];
      Array.from(bits.children).forEach((x, i) => {
        let k = i === 0 ? 0 : i <= width ? 1 : 2;
        x.style.background = float
          ? 'var(--' + ['bad-bg', 'warn-bg', 'good-bg'][k] + ')'
          : 'var(--surface)';
        x.textContent = s[i];
        x.setAttribute(
          'aria-label',
          (float ? names[k] + ' ' : '') + 'bit ' + (s.length - i - 1) + ' = ' + s[i],
        );
      });
      out.replaceChildren(
        pre(
          'Decimal  ' +
            (Object.is(n, -0) ? '-0' : n) +
            (type.value === 'char' ? '  ' + JSON.stringify(String.fromCharCode(n)) : '') +
            '\nHex      0x' +
            hex.join('') +
            '\nBinary   ' +
            s +
            '\nSigned   ' +
            BigInt.asIntN(s.length, BigInt('0b' + s)) +
            ' (two’s complement)\nLow address → ' +
            (order.value === 'Little' ? hex.reverse() : hex).join(' '),
        ),
      );
      if (float)
        out.append(
          row(
            tint('Sign ' + s[0], 'bad-bg'),
            tint('Exponent ' + e, 'warn-bg'),
            tint('Mantissa ' + f, 'good-bg'),
          ),
          pre(
            e === 2 * bias + 1
              ? Number.isNaN(n)
                ? 'NaN'
                : 'Infinity with sign ' + s[0]
              : '(−1)^' +
                  s[0] +
                  ' × ' +
                  (e ? 1 : 0) +
                  '.' +
                  f +
                  '₂ × 2^(' +
                  (e || 1) +
                  ' − ' +
                  bias +
                  ')',
          ),
        );
      a(changed && float && n === -40);
      b(changed && type.value === 'int8' && n === -1);
    }
    bits.style.gap = '5px';
    body.append(
      row(label('Type', type), label('Decimal', val), label('Endian', order)),
      bits,
      out,
      'Integer writes wrap to the selected width. Char uses an unsigned byte.',
    );
    init();
  });
}
function selfTest() {
  test(
    Object.is(model('float64', -0).get(), -0) &&
      model('float32', 2 ** -149)
        .bytes()
        .join() === '0,0,0,1',
  );
  test(model('float32', -40).bytes().join() === '194,32,0,0' && model('int8', 255).get() === -1);
}
if (location.hash === '#selftest') selfTest();
