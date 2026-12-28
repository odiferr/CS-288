// Playground, Daily Review, Cheatsheet, Achievements.
import { h, clear, shuffle } from '../dom.js';
import { md } from '../markdown.js';
import { CodeEditor } from '../editor.js';
import { runCode } from '../api.js';
import * as S from '../store.js';
import * as P from '../progress.js';
import { renderRunInto, trackRun, errorLines } from '../results.js';
import { spinner, confirmDialog, toast, confetti } from '../ui.js';
import { quizView } from '../quiz.js';
import { bar } from '../ui.js';
import * as St from '../study.js';

// ---------------- Playground ----------------
const TEMPLATES = [
  { name: 'Hello, C', code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello from C!\\n");\n    return 0;\n}\n' },
  { name: 'Read input (scanf)', stdin: '7 5', code: '#include <stdio.h>\n\nint main(void) {\n    int a, b;\n    if (scanf("%d %d", &a, &b) != 2) { puts("need two ints"); return 1; }\n    printf("%d + %d = %d\\n", a, b, a + b);\n    return 0;\n}\n' },
  { name: 'Pointers & addresses', code: '#include <stdio.h>\n\nint main(void) {\n    int x = 42;\n    int *p = &x;\n    printf("x    = %d\\n", x);\n    printf("&x   = %p\\n", (void *)&x);\n    printf("p    = %p\\n", (void *)p);\n    printf("*p   = %d\\n", *p);\n    *p = 99;\n    printf("x is now %d\\n", x);\n    return 0;\n}\n' },
  { name: 'Struct + sizeof', code: '#include <stdio.h>\n\nstruct A { char c; int i; char d; };\nstruct B { int i; char c; char d; };\n\nint main(void) {\n    printf("sizeof(struct A) = %zu\\n", sizeof(struct A));\n    printf("sizeof(struct B) = %zu\\n", sizeof(struct B));\n    return 0;\n}\n' },
  { name: '💥 Heap overflow (ASan)', code: '#include <stdlib.h>\n#include <stdio.h>\n\nint main(void) {\n    int *a = malloc(4 * sizeof(int));\n    for (int i = 0; i <= 4; i++) a[i] = i;   /* off by one! */\n    printf("%d\\n", a[0]);\n    free(a);\n    return 0;\n}\n' },
  { name: '👻 Use after free (ASan)', code: '#include <stdlib.h>\n#include <stdio.h>\n\nint main(void) {\n    int *p = malloc(sizeof(int));\n    *p = 7;\n    free(p);\n    printf("%d\\n", *p);   /* p is dangling */\n    return 0;\n}\n' },
  { name: '🚰 Memory leak (LSan)', code: '#include <stdlib.h>\n#include <string.h>\n\nint main(void) {\n    char *s = malloc(100);\n    strcpy(s, "I will never be freed");\n    return 0;\n}\n' },
  { name: '🔢 Signed overflow (UBSan)', code: '#include <stdio.h>\n#include <limits.h>\n\nint main(void) {\n    int x = INT_MAX;\n    x = x + 1;      /* undefined behaviour in C! */\n    printf("%d\\n", x);\n    return 0;\n}\n' },
];

export function playgroundView() {
  const root = h('div', { class: 'page wide playground' });
  let busy = false;
  const saved = S.state.code.playground;
  const ed = new CodeEditor({ value: saved ?? TEMPLATES[0].code, onChange: (v) => { S.state.code.playground = v; S.saveSoon(); }, onRun: run });
  const stdin = h('textarea', { class: 'rb-stdin', rows: 3, placeholder: 'stdin: what scanf / fgets will read' });
  const out = h('div', { class: 'pg-out' }, h('div', { class: 'muted pad' }, 'Press Run (or Ctrl/⌘ + Enter). Try the templates, especially the 💥 ones.'));
  const sel = h('select', { class: 'select', onchange: () => {
    const t = TEMPLATES[sel.selectedIndex - 1]; if (!t) return;
    ed.setValue(t.code); stdin.value = t.stdin || ''; S.state.code.playground = t.code; S.saveSoon(); sel.selectedIndex = 0;
  } }, h('option', null, 'Load a template…'), TEMPLATES.map((t) => h('option', null, t.name)));
  const runBtn = h('button', { class: 'btn primary', onclick: run }, '▶ Run');
  const sanBtn = h('button', { class: 'btn ghost sm san', onclick: () => { S.state.settings.sanitize = !S.state.settings.sanitize; S.save(true); paint(); } });
  const paint = () => { sanBtn.textContent = S.state.settings.sanitize ? '🛡️ Sanitizers ON' : '🛡️ Sanitizers off'; sanBtn.classList.toggle('on', S.state.settings.sanitize); };
  paint();
  async function run() {
    if (busy) return; busy = true; runBtn.disabled = true; ed.clearMarks();
    clear(out); out.appendChild(spinner());
    try {
      const res = await runCode({ code: ed.getValue(), stdin: stdin.value + '\n', sanitize: S.state.settings.sanitize });
      const box = h('div', { class: 'pad' });
      const info = renderRunInto(box, res, { onJump: (l) => ed.jumpTo(l) });
      clear(out); out.appendChild(box);
      ed.setMarks(errorLines(res.compile.stderr, res.run && res.run.stderr));
      trackRun(info);
    } catch (e) { clear(out); out.appendChild(h('div', { class: 'pad run-status bad' }, h('b', null, e.message))); }
    busy = false; runBtn.disabled = false;
  }
  root.appendChild(h('header', { class: 'page-head slim' }, h('h1', null, '🧪 Playground'), h('span', { class: 'muted' }, 'gcc -std=gnu11 -Wall -Wextra, with AddressSanitizer + UBSan + LeakSanitizer')));
  root.appendChild(h('div', { class: 'split pg' },
    h('section', { class: 'pane left nopad' }, h('div', { class: 'ch-toolbar' }, runBtn, sel, h('span', { class: 'grow' }), sanBtn, h('span', { class: 'kbd-hint' }, 'Ctrl/⌘ + Enter')), ed.el),
    h('section', { class: 'pane right pg-right' }, h('div', { class: 'pg-stdin' }, h('label', null, 'Input (stdin)'), stdin), out)));
  return root;
}

// ---------------- Daily Review ----------------
export function reviewView(content) {
  const root = h('div', { class: 'page narrow' });
  const study = S.state.study;
  const readLessons = content.lessons.filter((l) => P.lessonStars(l).read && l.quiz.length);
  const lessonPool = readLessons.flatMap((l) => l.quiz.map((q) => ({ ...q, from: l.title })));
  // the question bank adds exam-style items; wrong and never-seen ones are asked first
  const bankPool = St.filterBank(content, {});
  const tier = (q) => Math.floor(St.priority(study, q) * 2);
  const mixed = shuffle([...lessonPool, ...bankPool]).map((q) => [tier(q), q]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const qs = mixed.slice(0, 8);
  const avail = P.reviewAvailable();
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, '🔁 Daily Review'),
    h('p', { class: 'muted' }, avail ? 'Eight questions, starting with the ones you missed or have not seen yet. Retrieval beats re-reading. +5 XP per correct answer, once a day.' : 'You already claimed today\'s bonus XP. You can still practise: no XP, all the learning.'))));
  if (!qs.length) { root.appendChild(h('p', null, 'Nothing to review yet.')); return root; }
  root.appendChild(quizView({
    questions: qs, perQ: avail ? P.XP.review : 0, retryLabel: 'New round',
    onFinish: (c, n, results) => {
      for (const r of results) if (r.q && r.q.tags && r.q.tags.outcome) St.recordQuestion(study, r.q, r.ok);
      if (!P.reviewAvailable()) { S.save(true); return 0; }
      S.state.reviewDay = S.today(); S.state.stats.reviews++;
      const gain = c * P.XP.review; S.save(); if (gain) S.addXP(gain, 'review'); if (c >= 6) confetti(0.5);
      return gain;
    },
  }));
  return root;
}

// ---------------- Cheatsheet ----------------
export function cheatsheetView(content) {
  const root = h('div', { class: 'page cheat' });
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, '📒 C & LeetCode Cheatsheet'), h('p', { class: 'muted' }, 'Syntax refresher, the C quirks that bite in interviews, and a playbook for picking the right pattern.'))));
  root.appendChild(md(content.pages.cheatsheet || '*Cheatsheet missing.*'));
  return root;
}

// ---------------- Achievements ----------------
export function achievementsView(content, list) {
  const root = h('div', { class: 'page' });
  const got = list.filter((a) => S.state.ach[a.id]).length;
  const li = S.levelInfo();
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, '🏅 Achievements'), h('p', { class: 'muted' }, `${got} of ${list.length} unlocked · ${S.state.xp} XP · Level ${li.level} ${li.rank}`))));
  root.appendChild(h('div', { class: 'badges' }, list.map((a) => {
    const t = S.state.ach[a.id];
    return h('div', { class: 'badge-card card' + (t ? ' got' : '') }, h('div', { class: 'badge-emoji' }, t ? a.emoji : '🔒'), h('b', null, a.name), h('small', null, a.desc), t ? h('em', null, new Date(t).toLocaleDateString()) : null);
  })));

  root.appendChild(h('h2', { class: 'section-title' }, '🎖️ Ranks'));
  root.appendChild(h('div', { class: 'ranks card' }, S.RANKS.map((r, i) => h('div', { class: 'rank' + (li.level - 1 >= i ? ' got' : '') }, h('span', null, S.RANK_EMOJI[i]), h('b', null, r), h('small', null, `Level ${i + 1}`)))));

  root.appendChild(h('h2', { class: 'section-title' }, '💾 Your data'));
  const file = h('input', { type: 'file', accept: 'application/json', hidden: true, onchange: async () => {
    try { S.importData(await file.files[0].text()); toast({ title: 'Progress imported', emoji: '📥' }); location.reload(); }
    catch (e) { toast({ title: 'Import failed', text: e.message, emoji: '⚠️', kind: 'bad' }); }
  } });
  root.appendChild(h('div', { class: 'card pad data' },
    h('p', { class: 'muted' }, 'Progress lives in this browser\'s localStorage. Export a backup now and then.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => {
        const a = h('a', { href: URL.createObjectURL(new Blob([S.exportData()], { type: 'application/json' })), download: `c-quest-save-${S.today()}.json` });
        document.body.appendChild(a); a.click(); a.remove();
      } }, '📤 Export'),
      h('button', { class: 'btn ghost', onclick: () => file.click() }, '📥 Import'), file,
      h('button', { class: 'btn danger', onclick: async () => { if (await confirmDialog('Reset everything?', 'This erases all XP, progress, achievements and saved code. It cannot be undone.', 'Erase all')) { S.resetAll(); location.hash = '#/'; location.reload(); } } }, '🗑 Reset all'))));
  return root;
}

// ---------------- Placement test ----------------
export function placementView(content) {
  const root = h('div', { class: 'page narrow' });
  root.appendChild(h('header', { class: 'page-head' }, h('div', null, h('h1', null, '🎯 Placement test'),
    h('p', { class: 'muted' }, 'Fifteen quick questions across the whole course (three per zone). No XP, no pressure: the goal is to find the lesson where you should start. Skip a question by guessing; wrong answers teach you something too.'))));
  const qs = [];
  for (const z of content.course.zones) {
    const pool = content.lessons.filter((l) => l.zone === z.id).flatMap((l) => l.quiz.map((q) => ({ ...q, from: l.title, zone: z.id })));
    qs.push(...shuffle(pool).slice(0, 3));
  }
  root.appendChild(quizView({
    questions: qs, perQ: 0, retryLabel: 'Retake',
    onFinish: (c, n, results) => {
      const per = {};
      for (const r of results) { (per[r.zone] ||= { ok: 0, n: 0 }); per[r.zone].n++; if (r.ok) per[r.zone].ok++; }
      S.state.placement = { at: Date.now(), per }; S.save();
      const zones = content.course.zones;
      const weak = zones.find((z) => per[z.id] && per[z.id].ok < per[z.id].n - 0 && per[z.id].ok <= 1) || zones.find((z) => per[z.id] && per[z.id].ok < per[z.id].n);
      const first = weak ? content.lessons.find((l) => l.zone === weak.id) : null;
      const node = h('div', { class: 'placement-result' },
        h('div', { class: 'zone-bars' }, zones.map((z) => { const p = per[z.id] || { ok: 0, n: 1 }; return h('div', { class: 'zbar', style: { '--zc': z.color } }, h('b', null, `${z.emoji} ${z.title}`), bar((p.ok / p.n) * 100), h('span', null, `${p.ok}/${p.n}`)); })),
        weak
          ? h('div', { class: 'rec-card' }, h('b', null, `Start here: ${weak.emoji} ${weak.title}`), h('p', { class: 'muted' }, `Your first shaky zone. Begin with "${first.title}" and work forward. Earlier zones will feel like a fast refresher.`), h('a', { class: 'btn primary', href: `#/lesson/${first.id}` }, `Open ${first.title} →`))
          : h('div', { class: 'rec-card' }, h('b', null, '🏆 You are solid everywhere'), h('p', { class: 'muted' }, 'Jump straight into the Gauntlet. Come back to a lesson whenever a problem exposes a gap.'), h('a', { class: 'btn primary', href: '#/problems' }, 'Enter the Gauntlet →')));
      return { gain: 0, node };
    },
  }));
  return root;
}
