import { h, clear } from './dom.js';
import * as S from './store.js';
import { loadContent, health } from './api.js';
import { buildAchievements, checkAchievements } from './achievements.js';
import { xpPop, toast, modal, confetti, bar } from './ui.js';
import { homeView } from './views/home.js';
import { lessonView, notFound } from './views/lesson.js';
import { problemsView, problemView } from './views/problems.js';
import { playgroundView, reviewView, cheatsheetView, achievementsView, placementView } from './views/misc.js';
import { examsHub, examRoute } from './views/exams.js';
import { practiceView, flashcardsView, outcomesView } from './views/study.js';

let content, achList;
const root = document.getElementById('app');
let viewEl, hud = {};

const NAV = [
  ['#/', 'Map', 'map'], ['#/exams', 'Exam Lab', 'exams'], ['#/flashcards', 'Cards', 'flashcards'], ['#/outcomes', 'Outcomes', 'outcomes'],
  ['#/playground', 'Playground', 'playground'], ['#/problems', 'Gauntlet', 'problems'], ['#/review', 'Review', 'review'], ['#/achievements', 'Badges', 'achievements'],
];

const effectiveTheme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function toggleTheme() {
  const n = effectiveTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = n;
  try { localStorage.setItem('cquest.theme', n); } catch { /* ignore */ }
  S.noteStat('themeSwitches'); S.save(); paintTheme();
}
const paintTheme = () => { if (hud.theme) hud.theme.textContent = effectiveTheme() === 'dark' ? '☀️' : '🌙'; if (hud.theme) hud.theme.title = effectiveTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'; };

function shell() {
  hud.level = h('span', { class: 'hud-level' });
  hud.xp = h('span', { class: 'hud-xp' });
  hud.bar = bar(0, 'xp');
  hud.streak = h('span', { class: 'hud-streak' });
  hud.theme = h('button', { class: 'icon-btn', type: 'button', onclick: toggleTheme, 'aria-label': 'Toggle theme' });
  hud.links = NAV.map(([href, label, key]) => h('a', { href, class: 'nav-link', 'data-key': key }, label));
  viewEl = h('main', { id: 'view' });
  root.appendChild(h('header', { class: 'topbar' },
    h('a', { class: 'brand', href: '#/' }, h('span', { class: 'brand-mark' }, 'C'), h('span', { class: 'brand-name' }, 'CS288 Quest')),
    h('nav', { class: 'nav' }, hud.links),
    h('div', { class: 'hud' },
      h('a', { class: 'hud-chip', href: '#/achievements', title: 'Level & XP' }, hud.level, h('div', { class: 'hud-bar' }, hud.bar, hud.xp)),
      h('span', { class: 'hud-chip streak', title: 'Day streak' }, hud.streak),
      hud.theme)));
  root.appendChild(viewEl);
  paintTheme();
  paintHud();
}

function paintHud() {
  const li = S.levelInfo(), st = S.streakInfo();
  hud.level.textContent = `${li.emoji} Lv ${li.level}`;
  hud.xp.textContent = `${li.cur}/${li.need} XP`;
  hud.bar.firstChild.style.width = li.pct + '%';
  hud.streak.textContent = `🔥 ${st.count}`;
  hud.streak.parentElement.classList.toggle('lit', st.doneToday);
}

function route() {
  S.save(true);
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [a, b, c] = parts;
  let node, key = 'map', title = 'CS288 Quest';
  try {
    if (!a) node = homeView(content);
    else if (a === 'lesson') { node = lessonView(content, b, c || 'learn'); key = ''; const l = content.lessons.find((x) => x.id === b); title = l ? l.title : title; }
    else if (a === 'problems') { node = problemsView(content); key = 'problems'; title = 'The Gauntlet'; }
    else if (a === 'problem') { node = problemView(content, b); key = 'problems'; const p = content.problems.find((x) => x.id === b); title = p ? p.title : title; }
    else if (a === 'exams') { node = examsHub(content); key = 'exams'; title = 'Exam Lab'; }
    else if (a === 'exam') { node = examRoute(content, b, c); key = 'exams'; const ex = content.exams.find((x) => x.id === b); title = ex ? ex.title : 'Exam'; }
    else if (a === 'practice') { node = practiceView(content, b); key = 'exams'; title = 'Practice'; }
    else if (a === 'flashcards') { node = flashcardsView(content, b); key = 'flashcards'; title = 'Flashcards'; }
    else if (a === 'outcomes') { node = outcomesView(content); key = 'outcomes'; title = 'Course outcomes'; }
    else if (a === 'playground') { node = playgroundView(); key = a; title = 'Playground'; }
    else if (a === 'review') { node = reviewView(content); key = a; title = 'Daily Review'; }
    else if (a === 'cheatsheet') { node = cheatsheetView(content); key = a; title = 'Cheatsheet'; }
    else if (a === 'placement') { node = placementView(content); key = 'map'; title = 'Placement test'; }
    else if (a === 'achievements') { node = achievementsView(content, achList); key = a; title = 'Achievements'; }
    else node = notFound();
  } catch (e) {
    console.error(e);
    node = h('div', { class: 'page' }, h('div', { class: 'card pad' }, h('h2', null, '💥 This page crashed'), h('pre', { class: 'log' }, String(e.stack || e)), h('a', { class: 'btn primary', href: '#/' }, 'Back to the map')));
  }
  viewEl.querySelectorAll('.widget').forEach((w) => w._cleanup && w._cleanup());
  clear(viewEl); viewEl.appendChild(node);
  document.title = (title === 'CS288 Quest' ? '' : title + ' · ') + 'CS288 Quest';
  hud.links.forEach((l) => l.classList.toggle('active', l.dataset.key === key));
  if (!(a === 'lesson' && c) ) window.scrollTo(0, 0);
}

function fatal(err) {
  root.appendChild(h('div', { class: 'page narrow' }, h('div', { class: 'card pad' },
    h('h1', null, '🔌 Can\'t load the course'),
    h('p', null, String(err.message || err)),
    h('p', { class: 'muted' }, 'CS288 Quest needs its local server to run your code in the sandbox. In the app folder run:'),
    h('pre', { class: 'code plain' }, h('code', null, 'node server.js')),
    h('p', { class: 'muted' }, 'then open http://localhost:3000. You need Node 18+ and gcc installed.'))));
}

async function boot() {
  root.appendChild(h('div', { class: 'boot' }, h('span', { class: 'spinner' }), 'Loading CS288 Quest…'));
  try { content = await loadContent(); } catch (e) { clear(root); return fatal(e); }
  clear(root);
  achList = buildAchievements(content);
  shell();
  S.on((type, data) => {
    paintHud();
    if (type === 'xp') xpPop(data.n);
    if (type === 'levelup') {
      confetti(1.3);
      modal({ title: `Level ${data.level}!`, emoji: data.emoji, body: h('div', { class: 'win' }, h('p', null, `You are now a ${data.rank}.`), h('p', { class: 'muted' }, 'Keep going. The pointers get sharper from here.')), actions: [{ label: 'Onwards', kind: 'primary' }] });
    }
    if (type === 'change' || type === 'xp') checkAchievements(content, achList);
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('beforeunload', () => S.save(true));
  route();
  checkAchievements(content, achList);
  health().then((hl) => {
    if (!hl) return;
    if (!hl.compiler) toast({ title: 'gcc not found', text: 'Install gcc so your code can compile.', emoji: '⚠️', kind: 'bad', ms: 9000 });
    else if (!hl.sanitizers) { S.state.settings.sanitize = false; toast({ title: 'Sanitizers unavailable', text: 'gcc works, but ASan/UBSan do not. You will lose crash diagnostics.', emoji: 'ℹ️', ms: 7000 }); }
  });
}

boot();
