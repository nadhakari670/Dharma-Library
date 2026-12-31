'use strict';
/* Dharma Library — Vedas · Bhagavad Gītā · Tripiṭaka. Vanilla JS, offline-first PWA. */

// ───────────────────────────── helpers
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const nz = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const isDev = s => /[ऀ-ॿ]/.test(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const IC = {
  today: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="13" cy="13" r="4.6" fill="currentColor"/><path d="M13 2.5v3M13 20.5v3M2.5 13h3M20.5 13h3M5.6 5.6l2.1 2.1M18.3 18.3l2.1 2.1M5.6 20.4l2.1-2.1M18.3 7.7l2.1-2.1"/></svg>',
  lib: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11c1 0 2 .6 2 2v15.5c0-1-1-1.7-2-1.7H5.5c-.8 0-1.5-.7-1.5-1.5z"/><path d="M22 5.5c0-.8-.7-1.5-1.5-1.5H15c-1 0-2 .6-2 2v15.5c0-1 1-1.7 2-1.7h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>',
  bm: '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 4h12a1 1 0 0 1 1 1v16.5l-7-4.6-7 4.6V5a1 1 0 0 1 1-1z"/></svg>',
  bmf: '<svg viewBox="0 0 26 26" fill="currentColor"><path d="M7 4h12a1 1 0 0 1 1 1v16.5l-7-4.6-7 4.6V5a1 1 0 0 1 1-1z"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1 6 6-6 6"/></svg>',
  left: '<svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2 2 10l8 8"/></svg>',
  right: '<svg viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 8 8-8 8"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  aa: '<svg viewBox="0 0 26 20" fill="currentColor"><text x="0" y="17" font-size="17" font-weight="600" font-family="-apple-system,sans-serif">A</text><text x="13" y="17" font-size="12" font-weight="600" font-family="-apple-system,sans-serif">A</text></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  check: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 7.5 3 3 6-7"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2s5 4.2 5 9.4c0 1.4-.5 2.5-1.2 3.3.1-1.6-.6-3-1.8-4-.2 2.2-1.6 3.1-2.3 4.3-.8 1.4-.3 3 .6 3.8C9.6 18.5 7 16.7 7 13.4 7 9 12 7 12 2z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 11l5 5 5-5M5 20h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>'
};

// ───────────────────────────── i18n
const TX = {
  en: {
    today: 'Today', library: 'Library', search: 'Search', saved: 'Saved', settings: 'Settings', back: 'Back', done: 'Done',
    morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', night: 'Peaceful night',
    gita_day: 'Gītā verse of the day', veda_day: 'Vedic mantra of the day', dhp_day: 'Dhammapada of the day',
    streak: 'Day streak', texts_read: 'Texts read', saved_n: 'Saved', cont: 'Continue reading', quick: 'Quick picks', explore: 'Explore the library',
    original: 'Original', english: 'English', nepali: 'Nepali', translit: 'Transliteration',
    copy: 'Copy', share: 'Share', bookmark: 'Save', unbookmark: 'Remove from Saved', copied: 'Copied', saved_toast: 'Saved', removed: 'Removed',
    ne_missing: 'A Nepali translation of this text is not available yet. Showing the original and English.',
    ph_titles: 'Search titles or references (e.g. BG 2.47)', ph_text: 'Search inside the texts', titles: 'Titles & references', inside: 'Inside texts',
    all: 'All', no_results: 'No results', try_other: 'Try another spelling or a different scope.', searching: 'Searching',
    nothing_saved: 'Nothing saved yet', nothing_saved_d: 'Tap the ••• on any verse and choose Save to keep it here.',
    appearance: 'Appearance', auto: 'Auto', light: 'Light', dark: 'Dark', text_size: 'Text size', ui_lang: 'App language', show: 'Show',
    gita_tr: 'Gītā translation', offline: 'Offline', dl_all: 'Download everything for offline', dl_done: 'Everything is saved on this device',
    about: 'About & sources', reset: 'Reset progress & saved', prev: 'Previous', next: 'Next', edit: 'Edit',
    verses: 'verses', sections: 'sections', read_of: 'read', go_to: 'Go to', sutta_in: 'Search in text for', install: 'Install on iPhone',
    install_d: 'Tap Share, then “Add to Home Screen” to get the full-screen app that works offline.', dismiss: 'Dismiss',
    about_chapter: 'About this chapter', notes: 'Translator’s note'
  },
  ne: {
    today: 'आज', library: 'पुस्तकालय', search: 'खोज', saved: 'सुरक्षित', settings: 'सेटिङ', back: 'पछाडि', done: 'सकियो',
    morning: 'शुभ प्रभात', afternoon: 'शुभ दिवस', evening: 'शुभ सन्ध्या', night: 'शुभ रात्रि',
    gita_day: 'आजको गीता श्लोक', veda_day: 'आजको वैदिक मन्त्र', dhp_day: 'आजको धम्मपद',
    streak: 'लगातार दिन', texts_read: 'पढिएका पाठ', saved_n: 'सुरक्षित', cont: 'पढाइ जारी राख्नुहोस्', quick: 'छनोट', explore: 'पुस्तकालय अन्वेषण',
    original: 'मूल', english: 'अंग्रेजी', nepali: 'नेपाली', translit: 'लिप्यन्तरण',
    copy: 'प्रतिलिपि', share: 'सेयर', bookmark: 'सुरक्षित गर्नुहोस्', unbookmark: 'सुरक्षितबाट हटाउनुहोस्', copied: 'प्रतिलिपि भयो', saved_toast: 'सुरक्षित भयो', removed: 'हटाइयो',
    ne_missing: 'यस पाठको नेपाली अनुवाद अहिले उपलब्ध छैन। मूल पाठ र अंग्रेजी देखाइँदैछ।',
    ph_titles: 'शीर्षक वा सन्दर्भ खोज्नुहोस् (जस्तै BG 2.47)', ph_text: 'पाठभित्र खोज्नुहोस्', titles: 'शीर्षक र सन्दर्भ', inside: 'पाठभित्र',
    all: 'सबै', no_results: 'नतिजा भेटिएन', try_other: 'अर्को हिज्जे वा अर्को दायरा प्रयास गर्नुहोस्।', searching: 'खोजिँदैछ',
    nothing_saved: 'अहिलेसम्म केही सुरक्षित छैन', nothing_saved_d: 'कुनै श्लोकको ••• थिचेर “सुरक्षित गर्नुहोस्” छान्नुहोस्।',
    appearance: 'स्वरूप', auto: 'स्वचालित', light: 'उज्यालो', dark: 'अँध्यारो', text_size: 'अक्षरको आकार', ui_lang: 'एपको भाषा', show: 'देखाउनुहोस्',
    gita_tr: 'गीताको अनुवाद', offline: 'अफलाइन', dl_all: 'अफलाइनका लागि सबै डाउनलोड गर्नुहोस्', dl_done: 'सबै सामग्री यस उपकरणमा सुरक्षित छ',
    about: 'बारेमा र स्रोतहरू', reset: 'प्रगति र सुरक्षित मेटाउनुहोस्', prev: 'अघिल्लो', next: 'अर्को', edit: 'सम्पादन',
    verses: 'श्लोक', sections: 'खण्ड', read_of: 'पढिएको', go_to: 'जानुहोस्', sutta_in: 'पाठमा खोज्नुहोस्', install: 'आईफोनमा इन्स्टल गर्नुहोस्',
    install_d: 'सेयर थिचेर “Add to Home Screen” छान्नुहोस् — अफलाइन चल्ने पूरा स्क्रिन एप पाइनेछ।', dismiss: 'हटाउनुहोस्',
    about_chapter: 'यस अध्यायबारे', notes: 'अनुवादकको टिप्पणी'
  }
};
const T = k => (TX[S.settings.lang] && TX[S.settings.lang][k]) || TX.en[k] || k;

// ───────────────────────────── state
const S = {
  settings: Object.assign({ theme: 'auto', size: 1, lang: 'en', o: true, e: true, n: false, t: true, gtr: 'e' }, LS.get('dl.settings', {})),
  marks: LS.get('dl.marks', []), read: LS.get('dl.read', {}), days: LS.get('dl.days', []), last: LS.get('dl.last', null),
  hint: LS.get('dl.hint', false)
};
const save = {
  settings() { LS.set('dl.settings', S.settings); applySettings(); },
  marks() { LS.set('dl.marks', S.marks); }, read() { LS.set('dl.read', S.read); },
  days() { LS.set('dl.days', S.days); }, last() { LS.set('dl.last', S.last); }
};
function applySettings() {
  document.documentElement.dataset.theme = S.settings.theme;
  document.documentElement.style.setProperty('--fs', S.settings.size);
  document.documentElement.lang = S.settings.lang === 'ne' ? 'ne' : 'en';
}
function touchDay() { const k = todayKey(); if (!S.days.includes(k)) { S.days.push(k); S.days = S.days.slice(-400); save.days(); } }
function streak() {
  const set = new Set(S.days); const d = new Date(); let n = 0;
  const key = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  while (set.has(key(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ───────────────────────────── data
let CAT = [];
const GLYPH = { rigveda: 'ऋ', yajurveda: 'य', samaveda: 'सा', atharvaveda: 'अ', gita: 'गी', 'tipitaka-vinaya': 'वि', 'tipitaka-sutta': 'सु', 'tipitaka-abhidhamma': 'अ', stuti: 'स्तु' };
const col = id => CAT.find(c => c.id === id);
const sec = (cid, sid) => { const c = col(cid); return c && c.sections.find(s => s.id === sid); };
const cName = c => S.settings.lang === 'ne' ? c.ne : c.name;
const cSub = c => S.settings.lang === 'ne' ? c.name : c.desc;

async function readGz(url) {
  let u, buf;
  if (window.__D) {
    const b = window.__D[url]; if (!b) throw new Error('missing ' + url);
    const bin = atob(b); u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); buf = u.buffer;
  } else {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    buf = await r.arrayBuffer(); u = new Uint8Array(buf);
  }
  let text;
  if (u[0] === 0x1f && u[1] === 0x8b) {
    if (!('DecompressionStream' in window)) throw new Error('This iOS version is too old (need 16.4+).');
    text = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  } else text = new TextDecoder().decode(u);
  return JSON.parse(text);
}
const lru = new Map();
function normUnits(d) {
  for (const u of d.units) u.lines = u.lines.map(l => Array.isArray(l) ? { o: l[0], e: l[1] || '', h: l[2] === 1, v: l[3] } : l);
  return d;
}
async function chunk(sid, keep = true) {
  if (lru.has(sid)) { const v = lru.get(sid); lru.delete(sid); lru.set(sid, v); return v; }
  const d = normUnits(await readGz(`data/c/${sid}.json.gz`));
  // optional Nepali overlay: data/ne/<sid>.json.gz = { unitId: [ "…" per line index ] }
  const meta = CAT.flatMap(c => c.sections).find(s => s.id === sid);
  if (meta && meta.ne) {
    try { const ne = await readGz(`data/ne/${sid}.json.gz`); for (const u of d.units) if (ne[u.id]) u.lines.forEach((l, i) => { if (ne[u.id][i]) l.ne = ne[u.id][i]; }); } catch (e) {}
  }
  if (keep) { lru.set(sid, d); while (lru.size > 5) lru.delete(lru.keys().next().value); }
  return d;
}
let INDEX = null;
async function getIndex() { if (!INDEX) INDEX = await readGz('data/index.json.gz'); return INDEX; }

// ───────────────────────────── toast & sheet
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1600); }
function openSheet(html, mount) {
  closeSheet(true);
  const root = $('#sheet-root');
  root.innerHTML = `<div class="backdrop"></div><div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`;
  const bd = $('.backdrop', root), sh = $('.sheet', root);
  requestAnimationFrame(() => requestAnimationFrame(() => { bd.classList.add('on'); sh.classList.add('on'); }));
  bd.onclick = () => closeSheet();
  let y0 = null, dy = 0;
  sh.addEventListener('touchstart', e => { if (sh.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
  sh.addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { sh.style.transition = 'none'; sh.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  sh.addEventListener('touchend', () => { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 110) closeSheet(); y0 = null; dy = 0; });
  document.body.style.overflow = 'hidden';
  if (mount) mount(sh);
  return sh;
}
function closeSheet(instant) {
  const root = $('#sheet-root'); if (!root.firstChild) return;
  document.body.style.overflow = '';
  if (instant) { root.innerHTML = ''; return; }
  const bd = $('.backdrop', root), sh = $('.sheet', root);
  bd && bd.classList.remove('on'); sh && sh.classList.remove('on');
  setTimeout(() => { root.innerHTML = ''; }, 320);
}

// ───────────────────────────── routing
const scrollMap = {};
let prevHash = '', renderTok = 0;
const DEPTH = { today: 0, lib: 0, search: 0, saved: 0, c: 1, s: 2, r: 3 };
let CUR = location.hash.replace(/^#\/?/, '');
const parts = () => CUR.split('/').map(decodeURIComponent);
const go = h => { if (CUR === h) { route(); return; } CUR = h; try { location.hash = '#/' + h; } catch (e) {} route(); };

function parentOf(p) {
  if (p[0] === 'r') { const c = col(p[1]); return c && c.sections.length === 1 ? `c/${p[1]}` : `s/${p[1]}/${p[2]}`; }
  if (p[0] === 's') { const c = col(p[1]); return c && c.sections.length === 1 ? 'lib' : `c/${p[1]}`; }
  if (p[0] === 'c') return 'lib';
  return 'today';
}
async function route() {
  closeSheet(true);
  const p = parts(); const k = p[0] || 'today';
  const cur = '#/' + CUR;
  scrollMap[prevHash] = window.scrollY;
  const dOld = DEPTH[(prevHash.replace(/^#\/?/, '').split('/')[0]) || 'today'] ?? 0, dNew = DEPTH[k] ?? 0;
  const dir = !prevHash ? '' : dNew > dOld ? 'push' : dNew < dOld ? 'pop' : '';
  const tok = ++renderTok;
  document.body.classList.toggle('reading', k === 'r');
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === (['c', 's', 'r'].includes(k) ? 'lib' : k)));
  const view = $('#view');
  let html = '', after = null;
  try {
    if (k === 'today') [html, after] = await vToday();
    else if (k === 'lib') [html, after] = vLibrary();
    else if (k === 'search') [html, after] = vSearch();
    else if (k === 'saved') [html, after] = vSaved();
    else if (k === 'c') { const c = col(p[1]); if (c && c.sections.length === 1) [html, after] = await vSection(p[1], c.sections[0].id); else [html, after] = vCollection(p[1]); }
    else if (k === 's') [html, after] = await vSection(p[1], p[2]);
    else if (k === 'r') [html, after] = await vReader(p[1], p[2], p[3], p[4] != null ? +p[4] : null, p[5] === 'h');
    else { go('today'); return; }
  } catch (e) {
    console.error(e);
    html = `<div class="pad"><div class="empty">${IC.info}<b>Couldn’t load</b>${esc(e.message || e)}<br><br><button class="btn" data-go="today">${T('today')}</button></div></div>`;
  }
  if (tok !== renderTok) return;
  view.className = dir;
  view.innerHTML = `<div class="screen">${html}</div>`;
  prevHash = cur;
  const y = dir === 'pop' ? (scrollMap[cur] || 0) : 0;
  window.scrollTo(0, k === 'r' ? 0 : y);
  bindScroll();
  if (after) await after(view);
  onScroll();
}
window.addEventListener('hashchange', () => { const h = location.hash.replace(/^#\/?/, ''); if (h !== CUR) { CUR = h; route(); } });

let navEl = null, readerCtx = null;
function bindScroll() { navEl = $('.navbar'); onScroll(); }
let scrollTick = 0;
function onScroll() {
  if (navEl) navEl.classList.toggle('solid', window.scrollY > 36);
  if (readerCtx && document.body.classList.contains('reading')) {
    const h = document.documentElement.scrollHeight - innerHeight;
    const f = h > 0 ? Math.min(1, scrollY / h) : 1;
    const bar = $('#rprog'); if (bar) bar.style.width = (f * 100) + '%';
    const pb = $('.rbar .mid i b'); if (pb) pb.style.width = (f * 100) + '%';
    const now = Date.now();
    if (now - scrollTick > 500) {
      scrollTick = now;
      const el = document.elementFromPoint(innerWidth / 2, 130);
      const it = el && el.closest && el.closest('[data-i]');
      if (it && S.last && S.last.u === readerCtx.uid) { S.last.i = +it.dataset.i; save.last(); }
    }
    if (f > 0.96 && readerCtx.rendered >= readerCtx.u.lines.length) markRead(readerCtx);
  }
}
window.addEventListener('scroll', onScroll, { passive: true });

function markRead(ctx) {
  const k = `${ctx.cid}|${ctx.sid}|${ctx.uid}`;
  if (!S.read[k]) { S.read[k] = Date.now(); save.read(); touchDay(); }
}

// ───────────────────────────── view helpers
function navbar({ title = '', back = null, backLabel = '', right = '' }) {
  return `<header class="navbar"><div>${back ? `<button class="nb back" data-go="${esc(back)}">${IC.left}<span>${esc(backLabel || T('back'))}</span></button>` : '<span style="width:44px;display:inline-block"></span>'}</div><div class="ttl">${esc(title)}</div><div class="nbr">${right}</div></header>`;
}
const gearBtn = `<button class="nb" data-act="settings" aria-label="Settings">${IC.gear}</button>`;
function tile(c, size) { return `<div class="tile g-${c.color}" ${size ? `style="width:${size}px;height:${size}px"` : ''}>${GLYPH[c.id] || '•'}</div>`; }
function readCount(cid) { const pre = cid + '|'; return Object.keys(S.read).filter(k => k.startsWith(pre)).length; }
function totalUnits(c) { return c.sections.reduce((a, s) => a + s.count, 0); }
function snippet(l) { return (l.e || l.o || '').replace(/\s+/g, ' ').slice(0, 140); }
function hashSeed(n) { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x >>> 0; }
function daySeed() { const d = new Date(); return d.getFullYear() * 400 + (d.getMonth() + 1) * 32 + d.getDate(); }

// ───────────────────────────── Today
const QUICK = [
  { c: 'stuti', s: 'st_chalisa', u: 'hanuman-chalisa', en: 'Hanumān Chālīsā', ne: 'हनुमान चालीसा' },
  { c: 'stuti', s: 'st_mantras', u: 'gayatri', en: 'Gāyatrī Mantra', ne: 'गायत्री मन्त्र' },
  { c: 'rigveda', s: 'rv1', u: '1.1', en: 'Hymn to Agni · RV 1.1', ne: 'अग्नि सूक्त · ऋ १.१' },
  { c: 'rigveda', s: 'rv3', u: '3.62', i: 9, en: 'Gāyatrī Mantra · RV 3.62.10', ne: 'गायत्री मन्त्र · ऋ ३.६२.१०' },
  { c: 'rigveda', s: 'rv10', u: '10.129', en: 'Hymn of Creation · RV 10.129', ne: 'नासदीय सूक्त · ऋ १०.१२९' },
  { c: 'rigveda', s: 'rv10', u: '10.90', en: 'Puruṣa Sūkta · RV 10.90', ne: 'पुरुष सूक्त · ऋ १०.९०' },
  { c: 'gita', s: 'gita', u: '2', en: 'Gītā · Chapter 2, Sāṅkhya Yoga', ne: 'गीता · अध्याय २, साङ्ख्य योग' },
  { c: 'tipitaka-sutta', s: 'x_dhp', u: 'dhp1-20', en: 'Dhammapada · Pairs', ne: 'धम्मपद · यमकवग्ग' },
  { c: 'tipitaka-sutta', s: 'x_snp', u: 'snp1.8', en: 'Metta Sutta · Loving-kindness', ne: 'करणीयमेत्त सुत्त' },
  { c: 'tipitaka-sutta', s: 'x_sn56', u: 'sn56.11', en: 'First Sermon · Dhammacakka', ne: 'धम्मचक्कप्पवत्तन सुत्त' },
  { c: 'tipitaka-sutta', s: 'x_mn', u: 'mn10', en: 'Satipaṭṭhāna · Mindfulness', ne: 'सतिपट्ठान सुत्त' }
];
const GRAD = ['orange', 'red', 'purple'];
async function vToday() {
  const d = new Date();
  const h = d.getHours();
  const greet = h < 5 ? T('night') : h < 12 ? T('morning') : h < 17 ? T('afternoon') : h < 21 ? T('evening') : T('night');
  const date = d.toLocaleDateString(S.settings.lang === 'ne' ? 'ne-NP' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const last = S.last && col(S.last.c) && sec(S.last.c, S.last.s) ? S.last : null;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !navigator.standalone && !S.hint && !window.__D;
  const html = `${navbar({ title: T('today'), right: gearBtn })}
  <div class="pad">
    <p class="hello">${esc(date)}</p>
    <h1 class="large">${esc(greet)}</h1>
    ${ios ? `<div class="note" id="inst"><div>${IC.info}</div><div><b>${T('install')}</b><br>${T('install_d')} <a href="#" data-act="hint" style="color:var(--accent-ink);font-weight:600">${T('dismiss')}</a></div></div>` : ''}
    <div class="stats">
      <div class="stat"><b style="color:#ff9500">${streak()}</b><span>${T('streak')}</span></div>
      <div class="stat"><b>${Object.keys(S.read).length}</b><span>${T('texts_read')}</span></div>
      <div class="stat"><b>${S.marks.length}</b><span>${T('saved_n')}</span></div>
    </div>
    <div id="daily" class="hscroll"><div class="hero g-orange skel" style="flex:none;width:300px"></div><div class="hero g-red skel" style="flex:none;width:300px"></div></div>
    ${last ? `<div class="sect-h" style="margin-top:6px">${T('cont')}</div><button class="cont" data-go="r/${esc(last.c)}/${esc(last.s)}/${esc(last.u)}/${last.i || 0}">${tile(col(last.c), 44)}<div class="tx" style="flex:1;min-width:0"><div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(last.title || '')}</div><div class="sub">${esc(cName(col(last.c)))}</div></div>${IC.chev}</button>` : ''}
    <div class="sect-h">${T('quick')}</div>
    <div class="group">${QUICK.map(q => { const c = col(q.c); return `<button class="row" data-go="r/${q.c}/${q.s}/${esc(q.u)}/${q.i || 0}${q.i ? '/h' : ''}">${tile(c)}<div class="tx"><div class="t1">${esc(S.settings.lang === 'ne' ? q.ne : q.en)}</div><div class="t2">${esc(cName(c))}</div></div>${IC.chev}</button>`; }).join('')}</div>
    <div class="sect-h">${T('explore')}</div>
    <div class="hscroll">${CAT.map(c => `<button class="cc g-${c.color}" data-go="c/${c.id}"><div class="big">${c.sanskrit}</div><div><div class="nm">${esc(cName(c))}</div><div class="ds">${esc(S.settings.lang === 'ne' ? c.name : (c.enName || '').split(' —')[0])}</div></div></button>`).join('')}</div>
  </div>`;
  return [html, async () => {
    const box = $('#daily'); if (!box) return;
    const seed = daySeed(); const cards = [];
    try {
      const g = await chunk('gita'); const pool = [];
      g.units.forEach(u => u.lines.forEach((l, i) => { if (l.e && l.e.length > 60 && l.e.length < 230) pool.push([u, l, i]); }));
      const [u, l, i] = pool[hashSeed(seed) % pool.length];
      cards.push({ grad: 'orange', kick: T('gita_day'), sa: l.o.replace(/।।[\d\.]+।।/, '').trim(), en: S.settings.gtr === 'p' && l.p ? l.p : l.e, ref: `Bhagavad Gītā ${u.id}.${l.n}`, go: `r/gita/gita/${u.id}/${i}/h`, c: 'gita', s: 'gita', u: u.id, i, title: u.title, txt: `${l.o}\n\n${l.e}\n— Bhagavad Gītā ${u.id}.${l.n}` });
    } catch (e) {}
    try {
      const m = 1 + hashSeed(seed + 7) % 10; const rv = await chunk('rv' + m); const pool = [];
      rv.units.forEach(u => u.lines.forEach((l, i) => { if (l.e && l.e.length > 50 && l.e.length < 210 && l.o.length < 120) pool.push([u, l, i]); }));
      const [u, l, i] = pool[hashSeed(seed + 13) % pool.length];
      cards.push({ grad: 'red', kick: T('veda_day'), sa: l.o, en: l.e, ref: `Ṛgveda ${u.id}.${l.n}`, go: `r/rigveda/rv${m}/${u.id}/${i}/h`, c: 'rigveda', s: 'rv' + m, u: u.id, i, title: 'Ṛgveda ' + u.title, txt: `${l.o}\n\n${l.e}\n— Ṛgveda ${u.id}.${l.n}` });
    } catch (e) {}
    try {
      const dh = await chunk('x_dhp'); const vs = [];
      dh.units.forEach(u => { let cur = null; u.lines.forEach((l, i) => { if (l.h) return; if (!cur || cur.v !== l.v) { cur = { v: l.v, u, i, ls: [] }; vs.push(cur); } cur.ls.push(l); }); });
      const pool = vs.filter(v => v.ls.length >= 4 && v.ls.length <= 8 && v.ls.every(l => l.e));
      const v = pool[hashSeed(seed + 29) % pool.length];
      const num = (v.v || '').replace('dhp', '');
      cards.push({ grad: 'purple', kick: T('dhp_day'), sa: v.ls.map(l => l.o).join('\n'), en: v.ls.map(l => l.e).join(' '), ref: `Dhammapada ${num}`, go: `r/tipitaka-sutta/x_dhp/${v.u.id}/${v.i}/h`, pali: true, c: 'tipitaka-sutta', s: 'x_dhp', u: v.u.id, i: v.i, title: 'Dhammapada ' + num, txt: `${v.ls.map(l => l.o).join('\n')}\n\n${v.ls.map(l => l.e).join(' ')}\n— Dhammapada ${num}` });
    } catch (e) {}
    window.__daily = cards;
    box.innerHTML = cards.map((c, n) => `<div class="hero g-${c.grad}" style="flex:none;width:min(86vw,340px);scroll-snap-align:start" data-go="${esc(c.go)}">
      <div class="kick"><span>${esc(c.kick)}</span></div>
      <div class="sa" style="${c.pali ? 'font-family:var(--serif);font-style:italic;font-size:calc(18px*var(--fs))' : ''}">${esc(c.sa)}</div>
      <div class="en">${esc(c.en)}</div><div class="ref">${esc(c.ref)}</div>
      <div class="acts"><button class="pill" data-act="dshare" data-n="${n}">${IC.share} ${T('share')}</button><button class="pill" data-act="dsave" data-n="${n}">${IC.bm} ${T('bookmark')}</button></div></div>`).join('');
  }];
}

// ───────────────────────────── Library
function vLibrary() {
  const groups = [{ id: 'vedas', t: 'The Four Vedas', n: 'चार वेद' }, { id: 'gita', t: 'Bhagavad Gītā', n: 'भगवद्गीता' }, { id: 'tipitaka', t: 'Tripiṭaka · Pāli Canon', n: 'त्रिपिटक' }, { id: 'stuti', t: 'Stutis, Mantras & Aartis', n: 'स्तुति, मन्त्र तथा आरती' }];
  const ne = S.settings.lang === 'ne';
  return [`${navbar({ title: T('library'), right: gearBtn })}<div class="pad"><h1 class="large">${T('library')}</h1>
  ${groups.map(g => `<div class="sect-h">${ne ? g.n : g.t}</div><div class="group">${CAT.filter(c => c.group === g.id).map(c => {
    const rc = readCount(c.id), tot = totalUnits(c);
    return `<button class="row" data-go="c/${c.id}">${tile(c)}<div class="tx"><div class="t1">${esc(cName(c))}</div><div class="t2">${esc(cSub(c))}${rc ? ` · ${rc}/${tot} ${T('read_of')}` : ''}</div></div>${IC.chev}</button>`;
  }).join('')}</div>`).join('')}
  <p class="sub" style="margin:22px 16px;text-align:center">Original texts with English translations · works offline</p></div>`, null];
}

function chips(c) {
  const en = c.noEnglish ? 'dim' : '';
  return `<div class="chips"><span class="chip">${T('original')} ✓</span><span class="chip ${en}">${T('english')}${c.partialEnglish ? ' (selected)' : ''}</span><span class="chip dim" title="">${T('nepali')}</span></div>`;
}
function vCollection(cid) {
  const c = col(cid); if (!c) throw new Error('Unknown collection');
  const rc = readCount(c.id), tot = totalUnits(c); const ne = S.settings.lang === 'ne';
  let lastG = null, rows = '';
  c.sections.forEach(s => {
    if (s.group && s.group !== lastG) { rows += `${lastG !== null ? '</div>' : ''}<div class="sect-h">${esc(ne && s.groupNe ? s.groupNe : s.group)}</div><div class="group">`; lastG = s.group; }
    else if (!s.group && lastG === null && !rows) rows += '<div class="sect-h"></div><div class="group">', lastG = '';
    rows += `<button class="row plain" data-go="s/${c.id}/${s.id}"><div class="tx"><div class="t1">${esc(ne && s.titleNe ? s.titleNe : s.title)}</div>${s.sub || s.count ? `<div class="t2">${esc(s.sub || '')}${s.sub ? ' · ' : ''}${s.count} ${esc(s.unitLabel || '')}</div>` : ''}</div>${IC.chev}</button>`;
  });
  rows += '</div>';
  return [`${navbar({ title: cName(c), back: 'lib', backLabel: T('library'), right: gearBtn })}
  <div class="pad"><div class="chead g-${c.color}"><div class="big">${c.sanskrit}</div><h1>${esc(cName(c))}</h1><p>${esc(ne ? c.name : c.desc)}</p>
  <p style="margin-top:6px;font-size:12.5px;opacity:.85">${esc(c.enName || '')}</p>${chips(c)}
  <div class="prog"><i style="width:${Math.round(100 * rc / Math.max(1, tot))}%"></i></div><p style="font-size:12px;margin-top:5px;opacity:.85">${rc} / ${tot} ${T('read_of')}</p></div>
  ${rows}</div>`, null];
}

async function vSection(cid, sid) {
  const c = col(cid), s = sec(cid, sid); if (!c || !s) throw new Error('Not found');
  const d = await chunk(sid); const ne = S.settings.lang === 'ne';
  const single = c.sections.length === 1;
  const body = d.units.map((u, i) => {
    const done = S.read[`${cid}|${sid}|${u.id}`];
    const t2 = u.pali && u.pali !== u.title ? u.pali : (u.sub || `${u.lines.filter(l => !l.h).length} ${T('verses')}`);
    const isTp = c.group === 'tipitaka';
    return `<button class="row" data-go="r/${cid}/${sid}/${esc(u.id)}" data-q="${esc(nz(u.title + ' ' + (u.pali || '') + ' ' + u.id))}"><div class="num">${isTp ? esc((u.ref || '').replace(/^[a-z-]+/i, '') || i + 1) : i + 1}</div><div class="tx"><div class="t1">${esc(u.title)}</div><div class="t2">${esc(t2)}</div></div>${done ? `<div class="chk">${IC.check}</div>` : IC.chev}</button>`;
  }).join('');
  const head = single
    ? `<div class="chead g-${c.color}"><div class="big">${c.sanskrit}</div><h1>${esc(cName(c))}</h1><p>${esc(ne ? c.name : c.desc)}</p><p style="margin-top:6px;font-size:12.5px;opacity:.85">${esc(c.enName || '')}</p>${chips(c)}</div>`
    : `<h1 class="large" style="font-size:28px">${esc(ne && s.titleNe ? s.titleNe : s.title)}</h1><p class="sub" style="margin:-4px 0 8px">${esc(s.sub || '')}</p>`;
  return [`${navbar({ title: single ? cName(c) : s.title, back: single ? 'lib' : `c/${cid}`, backLabel: single ? T('library') : cName(c), right: gearBtn })}
  <div class="pad">${head}${d.units.length > 12 ? `<div class="field" style="margin-top:14px">${IC.search}<input id="filter" type="search" placeholder="${esc(T('search'))}" autocomplete="off"></div>` : ''}
  <div class="group" id="ulist" style="margin-top:${d.units.length > 12 ? 0 : 14}px">${body}</div></div>`, root => {
    const f = $('#filter', root); if (!f) return;
    f.addEventListener('input', () => { const q = nz(f.value.trim()); $$('#ulist .row').forEach(r => { r.style.display = !q || r.dataset.q.includes(q) ? '' : 'none'; }); });
  }];
}

// ───────────────────────────── Reader
function lineRef(c, s, u, l) {
  if (c.id === 'gita') return `Bhagavad Gītā ${u.id}.${l.n}`;
  if (c.id === 'rigveda') return `Ṛgveda ${u.id}.${l.n}`;
  if (c.id === 'yajurveda') return `Yajurveda ${u.id}.${l.n}`;
  if (c.id === 'samaveda') return `Sāmaveda ${s.title} · ${u.title}${l.n ? '.' + l.n : ''}`;
  if (c.id === 'atharvaveda') return `Atharvaveda ${u.id}${l.n ? '.' + l.n : ''}`;
  return `${(u.ref || u.id).toUpperCase()} · ${u.title}`;
}
function isMarked(k) { return S.marks.some(m => m.k === k); }
const mk = (c, s, u, i) => `${c}|${s}|${u}|${i}`;

async function vReader(cid, sid, uid, idx, hl) {
  const c = col(cid), s = sec(cid, sid); if (!c || !s) throw new Error('Not found');
  const d = await chunk(sid);
  const ui = d.units.findIndex(u => u.id === uid); if (ui < 0) throw new Error('Text not found');
  const u = d.units[ui];
  const ctx = { c, s, cid, sid, uid, u, ui, units: d.units, rendered: 0, kind: c.group === 'tipitaka' ? 'tp' : 'verse' };
  readerCtx = ctx; ctx.mode = null;
  S.last = { c: cid, s: sid, u: uid, i: idx || 0, title: (c.group === 'tipitaka' ? (u.ref || '').toUpperCase() + ' · ' : cid === 'gita' ? '' : '') + u.title, ts: Date.now() }; save.last(); touchDay();
  const st = S.settings;
  const poetry = ctx.kind === 'tp' && (() => { const a = u.lines.filter(l => !l.h).slice(0, 160); return a.length && a.reduce((n, l) => n + (l.e || l.o).length, 0) / a.length < 52; })();
  ctx.poetry = poetry;
  const missingNe = st.n && !u.lines.some(l => l.ne);
  const head = `<div class="rhead"><div class="kick">${esc(c.group === 'tipitaka' ? `${s.title}${s.sub ? ' · ' + s.sub : ''}` : cName(c) + (s.id !== c.sections[0].id || c.sections.length > 1 ? ' · ' + s.title : ''))}</div>
    <h1>${esc(u.title)}</h1>${u.pali && u.pali !== u.title ? `<div class="pali">${esc(u.pali)}</div>` : ''}${u.sub ? `<div class="pali">${esc(u.sub)}</div>` : ''}${u.hdr ? `<div class="hdr">${esc(u.hdr)}</div>` : ''}</div>
    ${u.intro ? (cid === 'gita' ? `<details class="about"><summary>${T('about_chapter')}</summary><p>${esc(u.intro).replace(/\n+/g, '</p><p>')}</p></details>` : `<div class="about" style="margin-top:0"><b style="color:var(--label)">${T('notes')}</b> · ${esc(u.intro)}</div>`) : ''}
    ${missingNe ? `<div class="note" id="nenote">${IC.info}<div>${T('ne_missing')}</div></div>` : ''}`;
  ctx.initial = Math.max(120, (idx || 0) + 50);
  const prev = ui > 0 ? d.units[ui - 1].id : null, next = ui < d.units.length - 1 ? d.units[ui + 1].id : null;
  const pos = `${ui + 1} / ${d.units.length}`;
  const html = `<div id="rprog"></div>${navbar({ title: u.title, back: parentOf(['r', cid, sid]), backLabel: c.sections.length === 1 ? cName(c) : s.title, right: `<button class="nb" data-act="display" aria-label="Aa">${IC.aa}</button>` })}
  <div class="pad">${head}<div id="body"></div><div id="more"></div></div>
  <div class="rbar"><button data-go="${prev ? `r/${cid}/${sid}/${esc(prev)}` : ''}" ${prev ? '' : 'disabled'} aria-label="${T('prev')}">${IC.left}</button><div class="mid">${pos}<i><b></b></i></div><button data-go="${next ? `r/${cid}/${sid}/${esc(next)}` : ''}" ${next ? '' : 'disabled'} aria-label="${T('next')}">${IC.right}</button></div>`;
  return [html, root => {
    paintBody(ctx);
    if (idx != null && idx > 0) {
      const el = $(`[data-i="${idx}"]`, root);
      if (el) { setTimeout(() => { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); if (hl) { el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 3200); } }, 60); }
    } else if (idx === 0 && hl) { const el = $('[data-i="0"]', root); if (el) { el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 3200); } }
    const more = $('#more', root);
    if ('IntersectionObserver' in window && more) {
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting && ctx.rendered < u.lines.length) { appendLines(ctx, 140); } }, { rootMargin: '900px' });
      io.observe(more); ctx.io = io;
    }
  }];
}

function lineHTML(ctx, l, i) {
  const st = S.settings, c = ctx.c; const k = mk(ctx.cid, ctx.sid, ctx.uid, i); const bm = isMarked(k);
  if (ctx.kind === 'verse') {
    const showO = st.o || (!st.e && !st.n), showE = st.e || (!st.o && !st.n);
    const e = ctx.cid === 'gita' && st.gtr === 'p' && l.p ? l.p : l.e;
    return `<article class="verse" data-i="${i}"><div class="vtop"><span class="vnum">${l.n ? (ctx.cid === 'gita' || ctx.cid === 'rigveda' ? `${ctx.u.id}.${l.n}` : l.n) : '·'}</span><button class="vmore ${bm ? 'bm' : ''}" data-act="line" data-i="${i}" aria-label="More">${bm ? IC.bmf : IC.more}</button></div>
      ${showO ? `<div class="o">${esc(l.o)}</div>` : ''}${showO && st.t && l.t ? `<div class="tr">${esc(l.t)}</div>` : ''}
      ${showE && e ? `<div class="e">${esc(e)}</div>` : ''}${st.n && l.ne ? `<div class="ne">${esc(l.ne)}</div>` : ''}</article>`;
  }
  return '';
}
function tpChunk(ctx, from, to) {
  const st = S.settings, u = ctx.u; let out = '';
  const both = st.o && st.e, onlyO = st.o && !st.e && !st.n;
  const useE = st.e || (!st.o);
  const gen = (l, i) => { const k = mk(ctx.cid, ctx.sid, ctx.uid, i); return isMarked(k) ? ' bm' : ''; };
  if (both || (st.n && st.o && st.e)) {
    for (let i = from; i < to; i++) {
      const l = u.lines[i];
      if (l.h && i < 2) continue;
      if (l.h) out += `<div class="hd" data-i="${i}">${l.e ? esc(l.e) : esc(l.o)}${l.e && l.o ? `<span class="pa">${esc(l.o)}</span>` : ''}</div>`;
      else out += `<div class="pair sg${gen(l, i)}" data-i="${i}" data-act="line"><div class="pa">${esc(l.o)}</div>${l.e ? `<div class="en">${esc(l.e)}</div>` : ''}${st.n && l.ne ? `<div class="ne">${esc(l.ne)}</div>` : ''}</div>`;
    }
    return out;
  }
  const pick = l => onlyO ? l.o : (useE ? (l.e || l.o) : l.o);
  let para = '', cnt = 0;
  const flush = () => { if (para) { out += `<p class="para ${onlyO ? 'pa' : 'en'}">${para}</p>`; para = ''; cnt = 0; } };
  for (let i = from; i < to; i++) {
    const l = u.lines[i]; const t = pick(l);
    if (l.h && i < 2) continue;
    if (l.h) { flush(); out += `<div class="hd" data-i="${i}">${esc(t)}</div>`; continue; }
    const pa = onlyO || (!l.e && useE);
    if (ctx.poetry) { out += `<span class="line sg${pa ? ' pa' : ''}${gen(l, i)}" data-i="${i}" data-act="line">${esc(t)}</span>`; if (/[.!?”’:]\s*$/.test(t)) out += '<div class="gap"></div>'; }
    else { para += `<span class="sg${gen(l, i)}" data-i="${i}" data-act="line">${esc(t)}</span> `; cnt++; if (cnt >= 4 && /[.!?”’]\s*$/.test(t)) flush(); }
  }
  flush();
  return out;
}
function paintBody(ctx) {
  const body = $('#body'); if (!body) return;
  body.innerHTML = ctx.kind === 'tp' ? '<div class="flow" id="flow"></div>' : '';
  ctx.rendered = 0; appendLines(ctx, ctx.initial);
}
function appendLines(ctx, n) {
  const u = ctx.u; const from = ctx.rendered, to = Math.min(u.lines.length, from + n);
  if (from >= to) return;
  const tgt = ctx.kind === 'tp' ? $('#flow') : $('#body');
  if (!tgt) return;
  let html = '';
  if (ctx.kind === 'tp') html = tpChunk(ctx, from, to);
  else for (let i = from; i < to; i++) html += lineHTML(ctx, u.lines[i], i);
  tgt.insertAdjacentHTML('beforeend', html);
  ctx.rendered = to;
}

function lineText(ctx, i) {
  const l = ctx.u.lines[i]; const st = S.settings;
  const e = ctx.cid === 'gita' && st.gtr === 'p' && l.p ? l.p : l.e;
  return `${l.o}${l.t && ctx.cid === 'gita' ? '\n' + l.t : ''}${e ? '\n\n' + e : ''}\n— ${lineRef(ctx.c, ctx.s, ctx.u, l)}`;
}
function openLineSheet(i) {
  const ctx = readerCtx; if (!ctx) return;
  const l = ctx.u.lines[i], k = mk(ctx.cid, ctx.sid, ctx.uid, i), bm = isMarked(k);
  openSheet(`<h2>${esc(lineRef(ctx.c, ctx.s, ctx.u, l))}</h2><p class="sub" style="text-align:center;margin:-4px 8px 12px;max-height:3.9em;overflow:hidden">${esc(snippet(l))}</p>
  <div class="group"><button class="srow" data-sa="bm"><span class="l"><svg class="i" viewBox="0 0 26 26">${bm ? IC.bmf.replace(/<svg[^>]*>|<\/svg>/g, '') : IC.bm.replace(/<svg[^>]*>|<\/svg>/g, '')}</svg>${bm ? T('unbookmark') : T('bookmark')}</span></button>
  <button class="srow" data-sa="copy"><span class="l"><span class="i-w">${IC.copy.replace('<svg', '<svg class="i"')}</span>${T('copy')}</span></button>
  <button class="srow" data-sa="share"><span class="l"><span class="i-w">${IC.share.replace('<svg', '<svg class="i"')}</span>${T('share')}</span></button></div>`, sh => {
    sh.addEventListener('click', async e => {
      const b = e.target.closest('[data-sa]'); if (!b) return;
      const a = b.dataset.sa;
      if (a === 'bm') toggleMark({ k, c: ctx.cid, s: ctx.sid, u: ctx.uid, i, ref: lineRef(ctx.c, ctx.s, ctx.u, l), txt: snippet(l), ts: Date.now() }, ctx);
      else if (a === 'copy') { await copyText(lineText(ctx, i)); toast(T('copied')); }
      else if (a === 'share') await shareText(lineText(ctx, i));
      closeSheet();
    });
  });
}
function toggleMark(m, ctx) {
  const ix = S.marks.findIndex(x => x.k === m.k);
  if (ix >= 0) { S.marks.splice(ix, 1); toast(T('removed')); } else { S.marks.unshift(m); toast(T('saved_toast')); }
  save.marks();
  if (ctx) { const el = $(`[data-i="${m.i}"]`); if (el) { const on = ix < 0; el.classList.toggle('bm', on); const vm = $('.vmore', el); if (vm) { vm.classList.toggle('bm', on); vm.innerHTML = on ? IC.bmf : IC.more; } } }
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (_) {} ta.remove(); } }
async function shareText(t) { if (navigator.share) { try { await navigator.share({ text: t }); } catch (e) {} } else { await copyText(t); toast(T('copied')); } }

function openDisplay() {
  const ctx = readerCtx; const st = S.settings; const gita = ctx && ctx.cid === 'gita';
  const tog = (k, label, on) => `<button class="srow" data-t="${k}"><span class="l">${label}</span><span class="sw ${on ? 'on' : ''}"></span></button>`;
  openSheet(`<h2>Aa</h2><div class="group">
    ${tog('o', T('original'), st.o)}${gita ? tog('t', T('translit'), st.t) : ''}${tog('e', T('english'), st.e)}${tog('n', T('nepali'), st.n)}</div>
    <div class="sect-h" style="margin-top:16px">${T('text_size')}</div><div class="group"><div class="sizes"><span style="font-size:14px">A</span><input id="sz" type="range" min="0.85" max="1.7" step="0.05" value="${st.size}"><span style="font-size:24px">A</span></div></div>
    ${gita ? `<div class="sect-h" style="margin-top:16px">${T('gita_tr')}</div><div class="seg"><button data-gtr="e" class="${st.gtr === 'e' ? 'on' : ''}">Sivananda</button><button data-gtr="p" class="${st.gtr === 'p' ? 'on' : ''}">Purohit Swami</button></div>` : ''}
    <button class="btn" data-sa="done">${T('done')}</button>`, sh => {
    sh.addEventListener('click', e => {
      const t = e.target.closest('[data-t]'), g = e.target.closest('[data-gtr]'), dn = e.target.closest('[data-sa=done]');
      if (dn) return closeSheet();
      if (t) { const k = t.dataset.t; S.settings[k] = !S.settings[k]; if (!S.settings.o && !S.settings.e && !S.settings.n) S.settings.e = true; save.settings(); $('.sw', t).classList.toggle('on', S.settings[k]); repaint(); }
      if (g) { S.settings.gtr = g.dataset.gtr; save.settings(); $$('[data-gtr]', sh).forEach(b => b.classList.toggle('on', b === g)); repaint(); }
    });
    $('#sz', sh).addEventListener('input', e => { S.settings.size = +e.target.value; save.settings(); });
  });
}
function repaint() {
  if (!readerCtx || !CUR.startsWith('r/')) return;
  const y = scrollY, c = readerCtx; c.initial = Math.max(c.rendered, 120); paintBody(c); scrollTo(0, y);
  const note = $('#nenote');
  const missing = S.settings.n && !c.u.lines.some(l => l.ne);
  if (missing && !note) $('#body').insertAdjacentHTML('beforebegin', `<div class="note" id="nenote">${IC.info}<div>${T('ne_missing')}</div></div>`);
  else if (!missing && note) note.remove();
}

// ───────────────────────────── Saved
function vSaved() {
  const rows = S.marks.map((m, n) => { const c = col(m.c); if (!c) return ''; return `<div class="row"><button style="display:flex;gap:12px;align-items:center;flex:1;min-width:0;text-align:left" data-go="r/${m.c}/${m.s}/${esc(m.u)}/${m.i}/h">${tile(c)}<div class="tx"><div class="t1" style="white-space:normal;font-size:15px;font-weight:600">${esc(m.ref)}</div><div class="t2" style="white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${esc(m.txt)}</div></div></button><button class="nb del" data-act="del" data-n="${n}" style="display:none;color:#ff3b30">${IC.trash}</button></div>`; }).join('');
  return [`${navbar({ title: T('saved'), right: (S.marks.length ? `<button class="nb" data-act="edit" style="font-weight:600">${T('edit')}</button>` : '') + gearBtn })}
  <div class="pad"><h1 class="large">${T('saved')}</h1>${S.marks.length ? `<div class="group" id="saved">${rows}</div>` : `<div class="empty">${IC.bm.replace('<svg', '<svg style="width:48px;height:48px"')}<b>${T('nothing_saved')}</b>${T('nothing_saved_d')}</div>`}</div>`, null];
}

// ───────────────────────────── Search
const SEARCH = { q: '', mode: 'titles', scope: 'all', results: null, busy: false };
function scopeList() { return [['all', T('all')], ...CAT.map(c => [c.id, cName(c)])]; }
function vSearch() {
  return [`${navbar({ title: T('search'), right: gearBtn })}<div class="pad"><h1 class="large">${T('search')}</h1>
  <form id="sf" class="field">${IC.search}<input id="q" type="search" enterkeyhint="search" placeholder="${esc(SEARCH.mode === 'titles' ? T('ph_titles') : T('ph_text'))}" value="${esc(SEARCH.q)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></form>
  <div class="seg" style="margin-bottom:10px"><button data-m="titles" class="${SEARCH.mode === 'titles' ? 'on' : ''}">${T('titles')}</button><button data-m="text" class="${SEARCH.mode === 'text' ? 'on' : ''}">${T('inside')}</button></div>
  <div class="scopes">${scopeList().map(([id, n]) => `<button class="sc ${SEARCH.scope === id ? 'on' : ''}" data-sc="${esc(id)}">${esc(n)}</button>`).join('')}</div>
  <div id="res"></div></div>`, root => {
    const q = $('#q', root), res = $('#res', root);
    const run = () => { SEARCH.q = q.value; if (SEARCH.mode === 'titles') doTitles(res); else if (SEARCH.q.trim().length > 1) doText(res); else res.innerHTML = ''; };
    $('#sf', root).addEventListener('submit', e => { e.preventDefault(); q.blur(); run(); });
    let t; q.addEventListener('input', () => { if (SEARCH.mode === 'titles') { clearTimeout(t); t = setTimeout(run, 120); } });
    $$('[data-m]', root).forEach(b => b.onclick = () => { SEARCH.mode = b.dataset.m; $$('[data-m]', root).forEach(x => x.classList.toggle('on', x === b)); q.placeholder = SEARCH.mode === 'titles' ? T('ph_titles') : T('ph_text'); SEARCH.results = null; res.innerHTML = ''; if (SEARCH.mode === 'titles' && q.value) run(); });
    $$('[data-sc]', root).forEach(b => b.onclick = () => { SEARCH.scope = b.dataset.sc; $$('[data-sc]', root).forEach(x => x.classList.toggle('on', x === b)); if (SEARCH.mode === 'titles') run(); else if (q.value.trim().length > 1) run(); });
    if (SEARCH.q) run(); else if (SEARCH.mode === 'titles') res.innerHTML = '';
  }];
}
function refJump(q) {
  const s = q.trim().toLowerCase().replace(/[\s:,]+/g, '.').replace(/\.+/g, '.');
  let m;
  if ((m = s.match(/^(?:bg|gita|gītā)\.?(\d{1,2})\.(\d{1,3})$/))) return { go: `r/gita/gita/${+m[1]}/${Math.max(0, +m[2] - 1)}/h`, label: `Bhagavad Gītā ${m[1]}.${m[2]}`, c: 'gita' };
  if ((m = s.match(/^(?:bg|gita)\.?(\d{1,2})$/))) return { go: `r/gita/gita/${+m[1]}`, label: `Bhagavad Gītā · Chapter ${m[1]}`, c: 'gita' };
  if ((m = s.match(/^(?:rv|rigveda)\.?(\d{1,2})\.(\d{1,3})(?:\.(\d{1,3}))?$/))) return { go: `r/rigveda/rv${m[1]}/${m[1]}.${m[2]}/${m[3] ? m[3] - 1 : 0}/h`, label: `Ṛgveda ${m[1]}.${m[2]}${m[3] ? '.' + m[3] : ''}`, c: 'rigveda' };
  if ((m = s.match(/^(?:yv|yajurveda)\.?(\d{1,2})(?:\.(\d{1,3}))?$/))) return { go: `r/yajurveda/yv/${m[1]}/${m[2] ? m[2] - 1 : 0}/h`, label: `Yajurveda ${m[1]}${m[2] ? '.' + m[2] : ''}`, c: 'yajurveda' };
  if ((m = s.match(/^(?:av|atharvaveda)\.?(\d{1,2})\.(\d{1,3})$/))) return { go: `r/atharvaveda/av${m[1]}/${m[1]}.${m[2]}`, label: `Atharvaveda ${m[1]}.${m[2]}`, c: 'atharvaveda' };
  return null;
}
async function doTitles(res) {
  const q = SEARCH.q.trim(); if (!q) { res.innerHTML = ''; return; }
  let out = '';
  const j = refJump(q);
  if (j && (SEARCH.scope === 'all' || SEARCH.scope === j.c)) out += `<div class="sect-h" style="margin-top:6px">${T('go_to')}</div><div class="group"><button class="row" data-go="${esc(j.go)}">${tile(col(j.c))}<div class="tx"><div class="t1">${esc(j.label)}</div></div>${IC.chev}</button></div>`;
  const idx = await getIndex();
  const toks = nz(q).replace(/[.]/g, ' ').split(/\s+/).filter(Boolean);
  const qn = nz(q).replace(/\s+/g, '');
  const hits = [];
  for (const r of idx) {
    if (SEARCH.scope !== 'all' && r[0] !== SEARCH.scope) continue;
    const t = nz(r[3]) + ' ' + r[2].toLowerCase() + ' ' + nz(r[5] || '');
    if (toks.every(k => t.includes(k)) || r[2].toLowerCase() === qn) { hits.push(r); if (hits.length >= 80) break; }
  }
  if (hits.length) out += `<div class="sect-h">${T('titles')}</div><div class="group">${hits.map(r => { const c = col(r[0]); if (!c) return ''; return `<button class="row" data-go="r/${r[0]}/${r[1]}/${esc(r[2])}">${tile(c)}<div class="tx"><div class="t1">${esc(r[3])}</div><div class="t2">${esc(cName(c))}</div></div>${IC.chev}</button>`; }).join('')}</div>`;
  if (!out) out = `<div class="empty">${IC.search.replace('<svg', '<svg style="width:48px;height:48px"')}<b>${T('no_results')}</b>${T('try_other')}</div>`;
  else out += `<button class="btn" style="background:var(--fill);color:var(--accent-ink)" data-act="to-text">${T('sutta_in')} “${esc(q)}”</button>`;
  res.innerHTML = out;
}
let searchTok = 0;
async function doText(res) {
  const q = SEARCH.q.trim(), tok = ++searchTok;
  const dev = isDev(q), qn = dev ? q : nz(q);
  const cols = CAT.filter(c => SEARCH.scope === 'all' || c.id === SEARCH.scope);
  const secs = cols.flatMap(c => c.sections.map(s => [c, s]));
  const found = []; const MAX = 120;
  res.innerHTML = `<div class="empty"><b>${T('searching')}…</b><div class="bar"><i id="sb"></i></div></div>`;
  for (let n = 0; n < secs.length && found.length < MAX; n++) {
    if (tok !== searchTok) return;
    const [c, s] = secs[n];
    if (dev && c.group === 'tipitaka') continue;
    let d; try { d = await chunk(s.id, false); } catch (e) { continue; }
    for (const u of d.units) {
      for (let i = 0; i < u.lines.length; i++) {
        const l = u.lines[i]; let hit = null;
        const fields = dev ? [l.o, l.ne] : [l.e, l.p, l.o, l.t];
        for (const f of fields) { if (!f) continue; const pos = (dev ? f : nz(f)).indexOf(qn); if (pos >= 0) { hit = [f, pos]; break; } }
        if (hit) { found.push({ c, s, u, i, l, f: hit[0], pos: hit[1] }); if (found.length >= MAX) break; }
      }
      if (found.length >= MAX) break;
    }
    const sb = $('#sb'); if (sb) sb.style.width = Math.round(100 * (n + 1) / secs.length) + '%';
    if (n % 3 === 0) await sleep(0);
  }
  if (tok !== searchTok) return;
  SEARCH.results = found;
  if (!found.length) { res.innerHTML = `<div class="empty">${IC.search.replace('<svg', '<svg style="width:48px;height:48px"')}<b>${T('no_results')}</b>${T('try_other')}</div>`; return; }
  const hlSnip = (f, pos, len) => { const a = Math.max(0, pos - 50), b = Math.min(f.length, pos + len + 90); return (a ? '…' : '') + esc(f.slice(a, pos)) + '<mark>' + esc(f.slice(pos, pos + len)) + '</mark>' + esc(f.slice(b > pos + len ? pos + len : pos + len, b)) + (b < f.length ? '…' : ''); };
  res.innerHTML = `<div class="group">${found.map(r => `<button class="row plain" data-go="r/${r.c.id}/${r.s.id}/${esc(r.u.id)}/${r.i}/h"><div class="tx"><div class="t1" style="white-space:normal;font-size:15px;font-weight:400;line-height:1.35">${hlSnip(r.f, r.pos, qn.length)}</div><div class="t2">${esc(cName(r.c))} · ${esc(r.u.title)}</div></div>${IC.chev}</button>`).join('')}</div>${found.length >= MAX ? `<p class="sub" style="text-align:center;margin:10px">Showing first ${MAX}</p>` : ''}`;
}

// ───────────────────────────── Settings & offline
function openSettings() {
  const st = S.settings;
  const sc = (k, opts) => `<div class="seg" style="margin:0 14px 10px">${opts.map(([v, l]) => `<button data-set="${k}" data-v="${v}" class="${String(st[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  openSheet(`<h2>${T('settings')}</h2>
  <div class="sect-h" style="margin-top:4px">${T('appearance')}</div><div class="group" style="padding:12px 0 2px">${sc('theme', [['auto', T('auto')], ['light', T('light')], ['dark', T('dark')]])}
  <div class="sizes"><span style="font-size:14px">A</span><input id="sz" type="range" min="0.85" max="1.7" step="0.05" value="${st.size}"><span style="font-size:24px">A</span></div></div>
  <div class="sect-h">${T('ui_lang')}</div><div class="group" style="padding:12px 0 2px">${sc('lang', [['en', 'English'], ['ne', 'नेपाली']])}</div>
  <div class="sect-h">${T('show')}</div><div class="group">${[['o', T('original')], ['e', T('english')], ['n', T('nepali')]].map(([k, l]) => `<button class="srow" data-t="${k}"><span class="l">${l}</span><span class="sw ${st[k] ? 'on' : ''}"></span></button>`).join('')}</div>
  <div class="sect-h">${T('gita_tr')}</div><div class="group" style="padding:12px 0 2px">${sc('gtr', [['e', 'Sivananda'], ['p', 'Purohit Swami']])}</div>
  <div class="sect-h">${T('offline')}</div><div class="group"><button class="srow" id="dlbtn"><span class="l"><span class="i-w">${IC.dl.replace('<svg', '<svg class="i"')}</span><span id="dltxt">${T('dl_all')} (~11 MB)</span></span></button><div class="bar" style="display:none" id="dlbar"><i></i></div></div>
  <div class="group" style="margin-top:14px"><button class="srow" data-sa="about"><span class="l"><span class="i-w">${IC.info.replace('<svg', '<svg class="i"')}</span>${T('about')}</span></button>
  <button class="srow red" data-sa="reset"><span class="l"><span class="i-w">${IC.trash.replace('<svg', '<svg class="i"')}</span>${T('reset')}</span></button></div>
  <button class="btn" data-sa="done">${T('done')}</button>`, sh => {
    sh.addEventListener('click', async e => {
      const s = e.target.closest('[data-set]'), t = e.target.closest('[data-t]'), a = e.target.closest('[data-sa]'), dl = e.target.closest('#dlbtn');
      if (s) { const k = s.dataset.set; let v = s.dataset.v; if (k === 'size') v = +v; S.settings[k] = v; save.settings(); $$(`[data-set="${k}"]`, sh).forEach(b => b.classList.toggle('on', b === s)); if (k === 'lang') { route().then(openSettings); } if (k === 'gtr') {} }
      if (t) { const k = t.dataset.t; S.settings[k] = !S.settings[k]; if (!S.settings.o && !S.settings.e && !S.settings.n) S.settings.e = true; save.settings(); $('.sw', t).classList.toggle('on', S.settings[k]); }
      if (a) {
        if (a.dataset.sa === 'done') closeSheet();
        if (a.dataset.sa === 'about') openAbout();
        if (a.dataset.sa === 'reset' && confirm('Reset reading progress and saved verses?')) { S.read = {}; S.marks = []; S.days = []; S.last = null; save.read(); save.marks(); save.days(); save.last(); closeSheet(); route(); }
      }
      if (dl) downloadAll();
    });
    $('#sz', sh).addEventListener('input', e => { S.settings.size = +e.target.value; save.settings(); });
  });
}
async function downloadAll() {
  if (window.__D) { toast('Everything is already built into this file'); return; }
  if (!('caches' in window)) { toast('Offline cache not supported here'); return; }
  const bar = $('#dlbar'), fill = $('#dlbar i'), txt = $('#dltxt'); bar.style.display = 'block';
  const urls = ['data/index.json.gz', 'data/catalog.json', ...CAT.flatMap(c => c.sections.map(s => `data/c/${s.id}.json.gz`)), ...CAT.flatMap(c => c.sections.filter(s => s.ne).map(s => `data/ne/${s.id}.json.gz`))];
  const cache = await caches.open('dl-data-v2'); let n = 0; const q = urls.slice();
  const worker = async () => { while (q.length) { const u = q.pop(); try { if (!(await cache.match(u))) { const r = await fetch(u); if (r.ok) await cache.put(u, r); } } catch (e) {} n++; fill.style.width = Math.round(100 * n / urls.length) + '%'; txt.textContent = `${n} / ${urls.length}`; } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  txt.textContent = T('dl_done'); LS.set('dl.offline', true);
}
function openAbout() {
  openSheet(`<h2>${T('about')}</h2><div class="about-body">
  <p><b>Dharma Library</b> brings the original texts of the four Vedas, the Bhagavad Gītā and the Pāli Tripiṭaka together with English translations, offline.</p>
  <p><b>Nepali (नेपाली):</b> no open Nepali translation of these scriptures exists, so the Nepali for the <b>Bhagavad Gītā</b> and for the <b>Stutis, Mantras &amp; Aartis</b> section was drafted by Claude (AI) from the English and has not been reviewed by a scholar — please check it against a trusted printed edition. The Vedas and Tripiṭaka are English-only for now; a reviewed Nepali translation can be dropped in as <code>data/ne/&lt;section&gt;.json.gz</code> and appears automatically.</p><p><b>Stutis, Mantras &amp; Aartis:</b> traditional public-domain texts (Vedic mantras, stotras, Tulsidas’s Hanumān Chālīsā, common aarti versions and Pāli chants). Wording of aartis and bhajans varies between traditions; English and Nepali meanings are Claude’s own renderings.</p>
  <ul>
  <li><b>Ṛgveda, Yajurveda (Vājasaneyi), Sāmaveda</b> — Sanskrit with R.T.H. Griffith’s English translations (1895–1899, public domain). Source: DharmaPragya dataset.</li>
  <li><b>Atharvaveda</b> — Sanskrit (all 731 sūktas, DharmicData, ODbL) with Maurice Bloomfield’s English (<i>Sacred Books of the East</i> vol. 42, 1897) for the ~213 hymns he translated.</li>
  <li><b>Bhagavad Gītā</b> — Sanskrit with Swami Sivananda and Shri Purohit Swami translations (gita/gita open dataset).</li>
  <li><b>Tripiṭaka</b> — Pāli Mahāsaṅgīti edition and English by Bhikkhu Sujato, Bhikkhu Brahmali and Kelly, from SuttaCentral Bilara data (CC0). The Abhidhamma has no open English translation yet.</li>
  </ul><p>These are scholarly translations of sacred texts; for practice and study, consult a teacher.</p></div><button class="btn" data-sa="done">${T('done')}</button>`, sh => { sh.querySelector('[data-sa=done]').onclick = () => closeSheet(); });
}

// ───────────────────────────── global events
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  const a = e.target.closest('[data-act]');
  if (a) {
    const act = a.dataset.act;
    if (act === 'settings') { openSettings(); return; }
    if (act === 'display') { openDisplay(); return; }
    if (act === 'hint') { e.preventDefault(); S.hint = true; LS.set('dl.hint', true); const n = $('#inst'); n && n.remove(); return; }
    if (act === 'line') { if (String(getSelection()).length > 0) return; openLineSheet(+a.dataset.i ?? +a.closest('[data-i]').dataset.i); return; }
    if (act === 'edit') { $$('.del').forEach(b => b.style.display = b.style.display === 'none' ? '' : 'none'); return; }
    if (act === 'del') { S.marks.splice(+a.dataset.n, 1); save.marks(); route(); return; }
    if (act === 'dshare') { const c = (window.__daily || [])[+a.dataset.n]; c && shareText(c.txt); e.stopPropagation(); return; }
    if (act === 'dsave') { const c = (window.__daily || [])[+a.dataset.n]; if (c) { const k = mk(c.c, c.s, c.u, c.i); if (!isMarked(k)) toggleMark({ k, c: c.c, s: c.s, u: c.u, i: c.i, ref: c.ref, txt: c.en.slice(0, 140), ts: Date.now() }); else toast(T('saved_toast')); } e.stopPropagation(); return; }
    if (act === 'to-text') { SEARCH.mode = 'text'; route(); setTimeout(() => $('#sf') && $('#sf').requestSubmit(), 50); return; }
  }
  if (g && g.dataset.go !== '') {
    const t = g.dataset.go;
    go(t);
  }
  const vm = e.target.closest('.vmore'); if (vm && !a) openLineSheet(+vm.dataset.i);
});
function boot() {
  applySettings();
  $$('.tab').forEach(t => { t.querySelector('.ic').innerHTML = IC[t.dataset.tab === 'lib' ? 'lib' : t.dataset.tab === 'saved' ? 'bm' : t.dataset.tab]; });
  const lab = () => $$('.tab').forEach(t => { t.querySelector('.lb').textContent = T({ today: 'today', lib: 'library', search: 'search', saved: 'saved' }[t.dataset.tab]); });
  lab(); window.__lab = lab;
  (window.__D ? Promise.resolve(JSON.parse(window.__D['data/catalog.json'])) : fetch('data/catalog.json').then(r => r.json())).then(c => { CAT = c; route(); }).catch(e => { $('#view').innerHTML = `<div class="pad"><div class="empty"><b>Couldn’t load library</b>${esc(e.message)}</div></div>`; });
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
const _save = save.settings; save.settings = () => { _save(); window.__lab && window.__lab(); };
boot();
