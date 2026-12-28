// Mounts interactive widgets embedded in lessons with  ~~~widget <name> key=value ...
// A widget is an ES module at ./widgets/<name>.js whose default export is mount(el, props, api) -> optional cleanup.
// The contract is docs/CONTRACT.md section 6.
import { h } from './dom.js';
import { runCode, loadScene } from './api.js';
import * as S from './store.js';
import { toast } from './ui.js';

const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;

export function parseFlags(s) {
  const o = {};
  for (const m of String(s || '').matchAll(/([A-Za-z_][\w-]*)=("[^"]*"|'[^']*'|\S+)/g)) o[m[1]] = m[2].replace(/^["']|["']$/g, '');
  return o;
}

const currentTheme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

function makeApi(key) {
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => { try { fn(currentTheme()); } catch (e) { console.error(e); } });
  const mo = new MutationObserver(notify);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const mq = matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', notify);
  return {
    api: {
      /** run real code in the sandbox: {kind:'c'|'bash'|'shell', code, args, stdin, fixture, flags} */
      run: (o) => runCode({ ...o, kind: o.kind || 'c', sanitize: S.state.settings.sanitize }),
      theme: currentTheme,
      onTheme: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      /** give XP once per widget instance */
      award: (xp, reason = 'widget') => {
        const done = (S.state.widgetsDone ||= {});
        if (done[key]) return false;
        done[key] = Date.now(); S.save(true);
        S.addXP(Math.max(0, Math.min(50, Number(xp) || 0)), reason);
        toast({ title: `+${xp} XP`, text: 'Widget challenge complete', emoji: '🧪', ms: 2200 });
        return true;
      },
    },
    dispose: () => { mo.disconnect(); mq.removeEventListener('change', notify); listeners.clear(); },
  };
}

export function widgetBlock(name, opts = {}) {
  const el = h('div', { class: 'widget', 'data-widget': name });
  if (!NAME_RE.test(name)) { el.appendChild(h('div', { class: 'widget-missing' }, `Invalid widget name "${name}".`)); return el; }
  const key = `${name}:${opts.scene || ''}:${opts.id || ''}:${opts.cmd || ''}`;
  const host = makeApi(key);
  let cleanup = null;
  el._cleanup = () => { try { if (typeof cleanup === 'function') cleanup(); } catch (e) { console.error(e); } host.dispose(); };
  (async () => {
    let mod;
    try { mod = await import(`./widgets/${name}.js`); }
    catch (e) {
      el.appendChild(h('div', { class: 'widget-missing' }, h('b', null, `🚧 Interactive "${name}" is on its way`), h('span', null, 'This visual is still being built. The lesson text works without it.')));
      return;
    }
    try {
      const props = { name, ...opts };
      if (opts.scene) props.scene = await loadScene(opts.scene);
      cleanup = await mod.default(el, props, host.api);
    } catch (e) {
      console.error(`widget ${name} failed`, e);
      el.appendChild(h('div', { class: 'widget-missing bad' }, h('b', null, `Widget "${name}" crashed`), h('span', null, String(e.message || e))));
    }
  })();
  return el;
}
