import { h } from '../dom.js';
export { h };
export const range = (n) => Array.from({ length: n }, (_, i) => i),
  row = (...x) => h('div', { class: 'wr' }, x),
  box = (...x) => h('div', { class: 'wb' }, x),
  pre = (...x) => h('pre', null, x),
  btn = (t, f, a = {}) => h('button', { type: 'button', class: 'btn sm', onclick: f, ...a }, t),
  label = (t, x) => h('label', null, t + ' ', x),
  field = (value, a = {}) => h('input', { value, ...a }),
  pick = (items, value, onchange) =>
    h(
      'select',
      { onchange },
      items.map((s) => h('option', { selected: s === value }, s)),
    ),
  tint = (s, c = 'sel') => h('span', { style: { background: 'var(--' + c + ')' } }, s);
export function table(cols, rows) {
  return h(
    'div',
    { class: 'wscroll', tabindex: 0 },
    h(
      'table',
      null,
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          cols.map((x) => h('th', null, x)),
        ),
      ),
      h(
        'tbody',
        null,
        rows.map((r) =>
          h(
            'tr',
            null,
            r.map((x) => h('td', null, x)),
          ),
        ),
      ),
    ),
  );
}
export function lines(code, i) {
  return pre(code.map((s, j) => [j === i ? tint('▶ ' + s) : '  ' + s, '\n']));
}
export function test(ok) {
  if (!ok) throw Error('Widget self-test failed');
}
export function quote(s) {
  return "'" + s.replaceAll("'", "'\\''") + "'";
}
export async function run(api, opts) {
  let res = await api.run(opts);
  if (res.compile?.ok === false) throw Error(res.compile.stderr);
  let r = res.run ?? res;
  if (r.timedOut || r.truncated) throw Error('Run timed out or output too large');
  return r;
}
export function live(api, opts, title = 'Run for real') {
  let o = pre();
  o.setAttribute('role', 'status');
  return box(
    btn(title, async (e) => {
      let button = e.currentTarget;
      button.disabled = true;
      o.textContent = 'Running…';
      try {
        let r = await run(api, opts());
        o.textContent = (r.stdout || '') + (r.stderr || '') || '(empty output)';
      } catch (e) {
        o.textContent = e.message;
      } finally {
        button.disabled = false;
      }
    }),
    o,
  );
}
const css = `
.wlab{padding:14px;font:14px/1.55 var(--sans);overflow-wrap:anywhere;display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.wlab *{min-width:0;max-width:100%}
.wlab .wr{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.wlab .wb{background:var(--surface-2);border-radius:12px;padding:10px;display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}
.wlab .wb .wb{background:var(--surface);border:1px solid var(--border)}.wlab .wr>.wb{flex:1 1 210px}
.wlab input,.wlab select,.wlab textarea,.wlab pre{background:var(--code-bg);color:var(--text);border:1px solid var(--border-strong);border-radius:8px;font:13px/1.6 var(--mono);padding:6px;margin:0;accent-color:var(--accent)}
.wlab textarea{width:100%}.wlab input[type=checkbox]{width:18px;height:18px;vertical-align:middle}
.wlab pre{white-space:pre-wrap;overflow:auto;max-height:22rem}.wlab pre:empty{display:none}
.wlab .wscroll{overflow:auto;max-height:19rem}.wlab table{width:100%;font:13px/1.5 var(--mono);border-collapse:collapse}
.wlab td,.wlab th{padding:5px;text-align:left;border-bottom:1px solid var(--border-strong);white-space:pre-wrap}
.wlab th{background:var(--surface-3);position:sticky;top:0}
.wlab button{white-space:normal;min-height:32px}.wlab [aria-pressed=true]{outline:2px solid var(--accent);background:var(--sel)}
.wlab :focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.wlab header strong{border-left:4px solid var(--accent);padding-left:9px}
.wlab button:disabled{cursor:default}
.wlab .wb:last-child>.wgoal{padding-left:8px}
@media(prefers-reduced-motion: reduce){.wlab .btn{transition:none;transform:none}}
.wlab strong{font-size:17px}.wlab header{justify-content:space-between;display:flex;align-items:center;gap:8px}
`;
export function lab(el, p, api, title, build) {
  let dispose,
    awarded = false;
  function init() {
    dispose?.();
    let root = h('section', { class: 'wlab' }),
      body = box(),
      goals = box('Try it'),
      timer,
      clean = [],
      dead = false;
    const reset = btn('Reset', () => {
      init();
      el.querySelector('header button').focus();
    });
    root.append(
      h('style', null, css),
      h('header', null, h('strong', null, p.scene?.title || title), reset),
      body,
      goals,
    );
    el.replaceChildren(root);
    function goal(text) {
      let item = h('div', { class: 'wgoal', role: 'status' }, '○ ' + text);
      goals.append(item);
      return (ok) => {
        if (!ok || dead || item.dataset.done) return;
        item.dataset.done = '1';
        item.textContent = '✓ ' + text;
        item.style.borderLeft = '4px solid var(--good)';
        if (!awarded) {
          awarded = true;
          api.award?.(5, p.name || title);
        }
      };
    }
    function player(draw) {
      let frames = [],
        i = 0,
        status = h('output'),
        speed = field(2, { type: 'range', min: 1, max: 8 }),
        view = h('div', { 'aria-live': 'polite' }),
        back = btn('Back', () => go(i - 1)),
        step = btn('Step', () => go(i + 1)),
        play = btn('Play', () => {
          if (timer) return stop();
          if (i === frames.length - 1) i = 0;
          play.textContent = 'Pause';
          tick();
        });
      function stop() {
        clearTimeout(timer);
        timer = null;
        play.textContent = 'Play';
      }
      function tick() {
        show();
        if (i < frames.length - 1)
          timer = setTimeout(() => {
            i++;
            tick();
          }, 1600 / speed.value);
      }
      function show() {
        back.disabled = !i;
        step.disabled = i >= frames.length - 1;
        play.disabled = frames.length < 2;
        if (step.disabled) stop();
        status.textContent = i + 1 + ' / ' + frames.length;
        view.replaceChildren(draw(frames[i], i, frames));
      }
      function go(j) {
        stop();
        i = Math.min(frames.length - 1, Math.max(0, j));
        show();
      }
      const controls = row(back, step, play, label('Speed', speed), status);
      body.append(controls, view);
      return {
        controls,
        go,
        set(a, j = 0) {
          frames = a;
          go(j);
        },
        get index() {
          return i;
        },
      };
    }
    dispose = () => {
      dead = true;
      clearTimeout(timer);
      clean.forEach((f) => f());
    };
    build({ body, goal, player, clean, active: () => !dead });
  }
  init();
  return () => dispose();
}
