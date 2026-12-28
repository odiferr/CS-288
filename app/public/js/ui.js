import { h, svg, clear } from './dom.js';

const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function toast({ title, text = '', emoji = '✨', kind = 'info', ms = 4200 }) {
  const root = document.getElementById('toasts');
  const t = h('div', { class: `toast toast-${kind}` },
    h('div', { class: 'toast-emoji' }, emoji),
    h('div', { class: 'toast-body' }, h('b', null, title), text ? h('span', null, text) : null));
  root.appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, ms);
}

export function xpPop(n, label = '') {
  const el = h('div', { class: 'xp-pop' }, `+${n} XP`, label ? h('small', null, label) : null);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

export function modal({ title, emoji, body, actions = [], wide = false, onClose }) {
  const root = document.getElementById('modal-root');
  const close = () => { back.classList.remove('in'); setTimeout(() => back.remove(), 200); document.removeEventListener('keydown', onKey); onClose && onClose(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const back = h('div', { class: 'modal-back', onclick: (e) => { if (e.target === back) close(); } },
    h('div', { class: 'modal' + (wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true' },
      emoji ? h('div', { class: 'modal-emoji' }, emoji) : null,
      title ? h('h2', null, title) : null,
      h('div', { class: 'modal-body' }, body),
      h('div', { class: 'modal-actions' }, actions.map((a) =>
        h('button', { class: `btn ${a.kind || 'ghost'}`, onclick: () => { if (a.onClick) a.onClick(); if (a.close !== false) close(); } }, a.label)))));
  root.appendChild(back);
  document.addEventListener('keydown', onKey);
  requestAnimationFrame(() => back.classList.add('in'));
  return { close };
}

export function confirmDialog(title, text, okLabel = 'Yes') {
  return new Promise((resolve) => {
    let done = false;
    const fin = (v) => { if (!done) { done = true; resolve(v); } };
    modal({
      title, emoji: '🤔', body: h('p', null, text), onClose: () => fin(false),
      actions: [{ label: 'Cancel', kind: 'ghost', onClick: () => fin(false) }, { label: okLabel, kind: 'primary', onClick: () => fin(true) }],
    });
  });
}

// ---------- confetti ----------
let raf = 0;
export function confetti(power = 1) {
  if (reduced()) return;
  const cv = document.getElementById('confetti');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  const colors = ['#8b7bff', '#3cc8ff', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#facc15'];
  const parts = Array.from({ length: Math.round(150 * power) }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 4,
    w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
    c: colors[(Math.random() * colors.length) | 0], life: 0,
  }));
  cancelAnimationFrame(raf);
  const t0 = performance.now();
  const tick = (t) => {
    const dt = t - t0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.45; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - dt / 3200);
      ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    }
    if (dt < 3200) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  };
  raf = requestAnimationFrame(tick);
}

// ---------- small widgets ----------
export function ring(pct, { size = 64, stroke = 7, label = '', sub = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  const el = svg(`<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="${stroke}"/>
    <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#grad)" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    </svg>`);
  return h('div', { class: 'ring-wrap', style: { width: size + 'px', height: size + 'px' } }, el,
    h('div', { class: 'ring-label' }, h('b', null, label), sub ? h('small', null, sub) : null));
}

export const bar = (pct, cls = '') => h('div', { class: 'bar ' + cls }, h('i', { style: { width: Math.max(0, Math.min(100, pct)) + '%' } }));

export function spinner(text = 'Compiling...') { return h('div', { class: 'spin' }, h('span', { class: 'spinner' }), text); }

export { clear };
