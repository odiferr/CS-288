import { h } from './dom.js';

/** items: [{key,label}] -> { el, select(key), setBadge(key, text, cls), current() } */
export function tabs(items, { onChange, initial, cls = '' } = {}) {
  const el = h('div', { class: 'tabs ' + cls, role: 'tablist' });
  const btns = {}, badges = {};
  let cur = null;
  items.forEach((it) => {
    const badge = h('span', { class: 'tab-badge', hidden: true });
    const b = h('button', { class: 'tab', role: 'tab', type: 'button', onclick: () => select(it.key) }, h('span', { class: 'tab-label' }, it.label), badge);
    btns[it.key] = b; badges[it.key] = badge; el.appendChild(b);
  });
  function select(key, silent) {
    if (!btns[key]) return;
    cur = key;
    for (const [k, b] of Object.entries(btns)) { b.classList.toggle('active', k === key); b.setAttribute('aria-selected', k === key); }
    if (!silent && onChange) onChange(key);
  }
  function setBadge(key, text, kind = '') {
    const b = badges[key]; if (!b) return;
    b.hidden = !text; b.textContent = text || ''; b.className = 'tab-badge ' + kind;
  }
  function setLabel(key, label) { btns[key].querySelector('.tab-label').textContent = label; }
  select(initial || items[0].key, true); // initial selection is silent: the caller renders the first pane itself
  return { el, select, setBadge, setLabel, current: () => cur };
}
