/* کتابخانه من: a local, offline virtual library for the PDFs in this folder. */
(function () {
'use strict';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'library-assets/pdf.worker.min.js';

/* ---------- small helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const norm = s => String(s || '').normalize('NFC').replace(/[‌ً-ٟ]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ۀة]/g, 'ه').replace(/[أإآ]/g, 'ا').toLowerCase();
const split = s => String(s || '').split(/[,،]/).map(x => x.trim()).filter(Boolean);
const names = a => (a || []).join('، ');
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

const P = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  gear: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  hl: '<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  zin: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
  zout: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6"/>',
  full: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  two: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
  one: '<rect x="5" y="3" width="14" height="18" rx="2"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  open: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
  note: '<path d="M15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9z"/><path d="M15 3v6h6"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  width: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
  swap: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  page: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  split: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16" stroke-dasharray="2 2"/>',
  spark: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

/* ---------- storage (IndexedDB) ---------- */
let idb;
const idbOpen = () => new Promise((ok, no) => { const r = indexedDB.open('my-library', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('blobs'); }; r.onsuccess = () => ok(idb = r.result); r.onerror = () => no(r.error); });
const tx = (store, mode, fn) => new Promise((ok, no) => { const t = idb.transaction(store, mode); const r = fn(t.objectStore(store)); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); });
const idbGet = (s, k) => tx(s, 'readonly', o => o.get(k));
const idbPut = (s, k, v) => tx(s, 'readwrite', o => o.put(v, k));
const idbDel = (s, k) => tx(s, 'readwrite', o => o.delete(k));

/* ---------- data ---------- */
// Files in the folder that are not books or are duplicates of books already listed.
const DEFAULT_IGNORED = [];
let DB = null;
const fresh = () => ({ v: 1, books: [], state: {}, shelves: [], settings: { theme: 'light', rtheme: 'day', spread: 'single', fit: 'page', spreadV: 2 }, ignored: DEFAULT_IGNORED.slice(), removed: [], updatedAt: 0 });
function mergeBuiltin() {
  const have = new Set(DB.books.map(b => b.id));
  (window.BUILTIN_BOOKS || []).forEach(b => { if (!have.has(b.id) && !DB.removed.includes(b.id)) DB.books.push(JSON.parse(JSON.stringify(b))); });
  (window.IGNORED_FILES || []).forEach(f => { if (!DB.ignored.includes(f)) DB.ignored.push(f); });
  let moved = 0; DB.books.forEach(b => { if (b.source === 'folder' && b.review && b.metaV !== 1 && applyFileMeta(b)) moved++; }); // sort books added before the categories existed
  if (moved) setTimeout(save, 0);
}
const st = id => DB.state[id] || (DB.state[id] = { page: 1, status: 'unread', fav: false, lastRead: 0, readSeconds: 0, bookmarks: [], highlights: [], notes: [] });
const book = id => DB.books.find(b => b.id === id);
const pct = b => { const s = st(b.id); if (s.status === 'done') return 100; const n = b.pages || s.pages; return n && s.lastRead ? Math.min(100, Math.round(s.page / n * 100)) : 0; };
const writeIdb = debounce(() => idbPut('kv', 'data', DB).catch(e => console.error(e)), 300);
function save() { DB.updatedAt = Date.now(); writeIdb(); mirror(); cloudSave(); }

/* ---------- folder access ---------- */
const FS_API = 'showDirectoryPicker' in window;
let dir = null, folderOK = false, sessionFiles = null; // sessionFiles: fallback for browsers without the folder API
let LOCAL = false; // true in the installed app window, which can read the books folder directly
const BASE = new URL('.', location.href);
const fileUrl = rel => new URL(rel.split('/').map(encodeURIComponent).join('/'), BASE);
async function detectLocal() { if (location.protocol !== 'file:') return false; try { await (await fetch('library-assets/catalog.js')).text(); return true; } catch (e) { return false; } }
async function walkLocal(prefix, depth, out) {
  let html; try { html = await (await fetch(fileUrl(prefix))).text(); } catch (e) { return out; }
  for (const m of html.matchAll(/addRow\("((?:[^"\\]|\\.)*)","(?:[^"\\]|\\.)*",(\d)/g)) {
    const n = JSON.parse('"' + m[1] + '"'); if (n === '.' || n === '..') continue;
    if (m[2] === '0' && /\.pdf$/i.test(n)) out.push(prefix + n);
    else if (m[2] === '1' && depth < 3 && n !== 'library-assets' && !n.startsWith('.')) await walkLocal(prefix + n + '/', depth + 1, out);
  }
  return out;
}
const pkey = s => norm(s).replace(/\\/g, '/');
async function hasPerm(ask) {
  if (!dir) return false;
  const o = { mode: 'readwrite' };
  if (await dir.queryPermission(o) === 'granted') return true;
  return ask ? (await dir.requestPermission(o)) === 'granted' : false;
}
async function childByName(h, name, kind) {
  try { return kind === 'dir' ? await h.getDirectoryHandle(name) : await h.getFileHandle(name); }
  catch (e) { // tolerate Unicode/ZWNJ spelling differences
    const k = pkey(name);
    for await (const [n, c] of h.entries()) if (pkey(n) === k && c.kind === (kind === 'dir' ? 'directory' : 'file')) return c;
    throw e;
  }
}
async function getBlob(b) {
  if (b.source === 'idb') { const x = await idbGet('blobs', b.id); if (!x) throw new Error('missing'); return x; }
  if (b.source === 'asset') { const r = await fetch('/_blob/' + b.asset); if (!r.ok) throw new Error('missing'); return await r.blob(); }
  if (HOSTED) throw new Error('nofile');
  if (sessionFiles) { const f = sessionFiles.get(pkey(b.file)); if (f) return f; }
  if (LOCAL) { try { const r = await fetch(fileUrl(b.file)); return await r.blob(); } catch (e) { throw new Error('missing'); } }
  if (!folderOK) throw new Error('nofolder');
  const parts = b.file.split('/'); let h = dir;
  for (const p of parts.slice(0, -1)) h = await childByName(h, p, 'dir');
  return (await childByName(h, parts[parts.length - 1], 'file')).getFile();
}
async function connectFolder() {
  if (!FS_API) { $('#pickDir').click(); return; }
  try { dir = await window.showDirectoryPicker({ id: 'books', mode: 'readwrite' }); }
  catch (e) { return; }
  try { await idbPut('kv', 'dir', dir); } catch (e) { console.warn('could not remember folder', e); }
  folderOK = await hasPerm(true);
  await afterConnect();
}
async function reconnect() { folderOK = await hasPerm(true); if (folderOK) await afterConnect(); }
async function afterConnect() {
  if (!folderOK) return;
  await loadMirror();
  renderBanner(); renderView();
  const n = await scan();
  toast(n ? `پوشه متصل شد. ${fa(n)} کتاب تازه پیدا شد.` : 'پوشه کتاب‌ها متصل شد.');
}
const MIRROR = 'library-data.json';
const mirror = debounce(async () => {
  if (!folderOK) return;
  try { const fh = await dir.getFileHandle(MIRROR, { create: true }); const w = await fh.createWritable(); await w.write(JSON.stringify(DB)); await w.close(); }
  catch (e) { console.warn('mirror', e); }
}, 1500);
async function loadMirror() {
  try {
    const fh = await dir.getFileHandle(MIRROR); const d = JSON.parse(await (await fh.getFile()).text());
    if (d && Array.isArray(d.books) && (d.updatedAt || 0) > (DB.updatedAt || 0)) { DB = Object.assign(fresh(), d); mergeBuiltin(); idbPut('kv', 'data', DB); }
  } catch (e) { /* no mirror yet */ }
}
function titleFromName(name) { // reads title, author, translator and volume from a file name
  let base = name.split('/').pop().replace(/\.pdf$/i, '').replace(/[⁦-⁩‪-‮⁪-⁯‎‏]/g, '')
    .replace(/@[A-Za-z0-9_.]+/g, '').replace(/@/g, '').replace(/\s*\(\d+\)\s*/g, ' ').replace(/[_]+/g, ' ').replace(/\.+$/, '').replace(/\s+/g, ' ').trim();
  const r = { title: base, author: [], translator: [] };
  const tr = base.match(/\s(?:ترجمه|مترجم|برگردان)\s+(.+)$/); if (tr) { r.translator = [tr[1].trim()]; base = base.slice(0, tr.index).trim(); }
  const au = base.match(r.translator.length ? /^(.+)\s(?:نوشته|نوشته‌ی|اثر|تألیف|تالیف|از)\s+(?!های|ها\s)(.+)$/ : /^(.+)\s(?:نوشته|نوشته‌ی|تألیف|تالیف)\s+(?!های|ها\s)(.+)$/);
  if (au && au[1].length > 3) { let who = au[2].replace(/[،,]$/, '').trim(); const vol = who.match(/\s+([0-9۰-۹]+)$/); if (vol) who = who.slice(0, vol.index); r.author = [who]; base = au[1].trim() + (vol ? ' ' + vol[1] : ''); }
  if (!r.author.length) { const m = base.split(/\s+-\s+|\s-|-\s/); if (m.length > 1 && m[1].trim()) { base = m[0].trim(); r.author = [m.slice(1).join(' - ').trim()]; } }
  r.title = base.replace(/[؛,،:]\s*$/, '').trim() || name;
  return r;
}
const GENRE_RULES = [[/دین|ادیان|زرتشت|مسیحیت|یهود|تلمود|اسلام|تشیع|مذهب|بودا|خدا ?شناسی|معاد/, 'ادیان'], [/سفرنامه|سیاح|جهانگرد/, 'سفرنامه'], [/خاطرات/, 'خاطرات'], [/اطلس|جغرافیا/, 'جغرافیا'], [/باستان ?شناسی|باستانشناسی/, 'باستان‌شناسی'], [/زبان|خط|الفبا/, 'زبان و ادبیات'], [/اسطوره|شاهنامه/, 'اسطوره و حماسه']];
function guessGenres(path, title) {
  const g = [], top = path.includes('/') ? path.split('/')[0] : '';
  for (const [re, name] of GENRE_RULES) if (re.test(title) && g.length < 2) g.push(name);
  if (top === 'تاریخ' || /تاریخ|تمدن|امپراتوری|دوره|عصر|جنگ|انقلاب|مشروط|قاجار|صفوی|ساسانی|هخامنشی|مغول/.test(title)) g.unshift('تاریخ');
  return [...new Set(g)].slice(0, 2);
}
function applyFileMeta(b) { // known categories and authors for a file name
  const m = (window.FILE_META || {})[String(b.file).split('/').pop()]; if (!m) return false;
  if (m[0] && m[0].length) b.genres = m[0].slice();
  if (m[1] && m[1].length) b.author = m[1].slice();
  if (m[2] && m[2].length) b.translator = m[2].slice();
  if (m[3] && m[3].length) b.country = m[3].slice();
  if (m[4]) b.title = m[4];
  b.metaV = 1; return true;
}
function newBook(file, source) {
  const t = titleFromName(file);
  const b = newBookRaw(file, source, t); applyFileMeta(b); return b;
}
function newBookRaw(file, source, t) {
  return { id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), file, title: t.title, author: t.author, translator: t.translator, country: [], genres: guessGenres(file, t.title), pages: 0, cover: null, needCover: true, lang: 'fa', dir: 'rtl', source, added: new Date().toISOString().slice(0, 10), review: true };
}
async function walk(h, prefix, depth, out) {
  for await (const [n, c] of h.entries()) {
    if (c.kind === 'file' && /\.pdf$/i.test(n)) out.push(prefix + n);
    else if (c.kind === 'directory' && depth < 3 && n !== 'library-assets' && !n.startsWith('.')) await walk(c, prefix + n + '/', depth + 1, out);
  }
  return out;
}
async function scan() {
  let paths = [];
  if (sessionFiles) paths = [...sessionFiles.values()].map(f => f._rel);
  else if (LOCAL) paths = await walkLocal('', 0, []);
  else if (folderOK) paths = await walk(dir, '', 0, []);
  const known = new Set(DB.books.filter(b => b.source === 'folder').map(b => pkey(b.file)).concat(DB.ignored.map(pkey)));
  const add = paths.filter(p => { const k = pkey(p); if (known.has(k)) return false; known.add(k); return true; }).map(p => newBook(p, 'folder'));
  if (add.length) { DB.books.push(...add); save(); renderView(); makeCovers(); }
  return add.length;
}

/* ---------- PDF helpers ---------- */
const openPdf = async blob => pdfjsLib.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
async function pageImage(doc, n, w = 360) {
  const pg = await doc.getPage(n); const v1 = pg.getViewport({ scale: 1 }); const vp = pg.getViewport({ scale: w / v1.width });
  const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  await pg.render({ canvasContext: ctx, viewport: vp }).promise;
  return c.toDataURL('image/jpeg', .82);
}
let coverBusy = false;
let coverCount = 0;
async function makeCovers() { // first page as cover for newly found books
  if (coverBusy) return; coverBusy = true;
  for (const b of DB.books.filter(x => x.needCover)) {
    try { const doc = await openPdf(await getBlob(b)); b.pages = doc.numPages; b.cover = await pageImage(doc, 1); b.needCover = false; doc.destroy(); if (++coverCount % 12 === 0 || !DB.books.some(x => x.needCover)) { save(); renderView(); } }
    catch (e) { if (e.message === 'nofolder') break; b.needCover = false; }
  }
  coverBusy = false; save(); renderView();
}

/* ---------- covers & cards ---------- */
const PAL = ['#7b2d26', '#1f4e5f', '#3d5a3a', '#5b3a6b', '#8a5a19', '#24476b', '#6b2f4b', '#2f5d50', '#4a4a6a', '#7a3e1d'];
function coverInner(b, big) {
  if (b.cover) return `<img src="${esc(b.cover)}" alt="${big ? esc(b.title) : ''}" loading="lazy">`;
  let h = 0; for (const c of b.title) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const c = PAL[h % PAL.length];
  return `<div class="gen" style="background:linear-gradient(160deg,${c},color-mix(in srgb,${c} 55%,#000))"><div class="gt">${esc(b.title)}</div><div class="ga">${esc(names(b.author))}</div></div>`;
}
function card(b) {
  const s = st(b.id), p = pct(b);
  return `<button class="card" data-book="${b.id}"><div class="cover">${coverInner(b)}${s.status === 'done' ? '<span class="badge done">خوانده‌شده</span>' : b.review ? '<span class="badge">تازه</span>' : ''}${s.fav ? `<span class="fav">${ic('heart')}</span>` : ''}${p > 0 && s.status !== 'done' ? `<span class="prog"><i style="width:${p}%"></i></span>` : ''}</div><div class="t">${esc(b.title)}${b.subtitle && b.series ? ' · ' + esc(b.subtitle) : ''}</div><div class="a">${esc(names(b.author) || 'نویسنده نامشخص')}</div></button>`;
}
const row = (title, books, more) => books.length ? `<section class="sec"><div class="sec-h"><h2>${esc(title)}</h2>${more ? `<button class="more" data-filter="${esc(more)}">همه (${fa(books.length)})</button>` : ''}</div><div class="row">${books.map(card).join('')}</div></section>` : '';

/* ---------- facets / filtering ---------- */
const FACETS = [['genres', 'دسته‌بندی'], ['country', 'کشور'], ['author', 'نویسنده'], ['translator', 'مترجم'], ['series', 'مجموعه'], ['status', 'وضعیت']];
const STATUS = { unread: 'نخوانده', reading: 'در حال مطالعه', done: 'خوانده‌شده' };
function vals(b, k) {
  if (k === 'status') return [STATUS[st(b.id).status]];
  if (k === 'series') return b.series ? [b.series] : [];
  return b[k] || [];
}
let F = {}, Q = '', SORT = 'added';
const resetF = () => { F = {}; FACETS.forEach(([k]) => F[k] = new Set()); };
resetF();
const matchQ = (b, q) => { if (!q) return true; const hay = norm([b.title, b.subtitle, names(b.author), names(b.translator), names(b.country), names(b.genres), b.series, b.description, names(b.tags)].join(' ')); return norm(q).split(/\s+/).every(t => hay.includes(t)); };
function filtered() {
  return DB.books.filter(b => matchQ(b, Q) && FACETS.every(([k]) => !F[k].size || vals(b, k).some(v => F[k].has(v))));
}
const SORTS = {
  added: (a, b) => (b.added || '').localeCompare(a.added || '') || a.id.localeCompare(b.id),
  title: (a, b) => a.title.localeCompare(b.title, 'fa'),
  author: (a, b) => names(a.author).localeCompare(names(b.author), 'fa'),
  recent: (a, b) => st(b.id).lastRead - st(a.id).lastRead,
  pages: (a, b) => (b.pages || 0) - (a.pages || 0),
  progress: (a, b) => pct(b) - pct(a)
};
function counts(list, k) { const m = new Map(); list.forEach(b => vals(b, k).forEach(v => m.set(v, (m.get(v) || 0) + 1))); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fa')); }

/* ---------- views ---------- */
let VIEW = 'home', SHELF = 'reading';
function go(v) { VIEW = v; if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v); renderView(); window.scrollTo(0, 0); }
function renderView() {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === VIEW));
  const v = $('#view');
  $('#q').placeholder = VIEW === 'videos' ? 'جستجوی ویدیو…' : 'جستجوی عنوان، نویسنده، مترجم…';
  v.innerHTML = VIEW === 'videos' ? viewVideos() : VIEW === 'browse' ? viewBrowse() : VIEW === 'shelves' ? viewShelves() : VIEW === 'notes' ? viewNotes() : viewHome();
}
function viewHome() {
  const books = DB.books, reading = books.filter(b => st(b.id).status === 'reading').sort(SORTS.recent);
  const done = books.filter(b => st(b.id).status === 'done').length;
  const secs = books.reduce((a, b) => a + (st(b.id).readSeconds || 0), 0);
  const last = reading[0];
  const stats = `<div class="stats"><div class="stat"><b>${fa(books.length)}</b><span>کتاب</span></div><div class="stat"><b>${fa(reading.length)}</b><span>در حال مطالعه</span></div><div class="stat"><b>${fa(done)}</b><span>خوانده‌شده</span></div><div class="stat"><b>${fa(Math.round(secs / 360) / 10)}</b><span>ساعت مطالعه</span></div></div>`;
  let h = last ? `<div class="hero"><button class="card" data-book="${last.id}" aria-label="${esc(last.title)}"><div class="cover">${coverInner(last)}</div></button><div><div class="meta">ادامه مطالعه</div><h1>${esc(last.title)}</h1><div class="meta">${esc(names(last.author))}</div><div class="bar"><i style="width:${pct(last)}%"></i></div><div class="meta">صفحه ${fa(st(last.id).page)} از ${fa(last.pages || '?')} · ${fa(pct(last))}٪</div><div class="btns"><button class="btn primary" data-read="${last.id}">${ic('open')} ادامه بده</button></div></div>${stats}</div>`
    : `<div class="hero"><div class="logo" style="width:64px;height:64px;border-radius:16px"></div><div><h1>به کتابخانه‌ات خوش آمدی</h1><div class="meta">یک کتاب انتخاب کن و شروع کن. هر جا بمانی، دفعه بعد از همان صفحه ادامه می‌دهی.</div></div>${stats}</div>`;
  h += row('در حال مطالعه', reading.slice(1));
  const fresh = books.filter(b => b.source !== 'folder' || b.id[0] === 'u').sort(SORTS.added);
  h += row('تازه اضافه‌شده', fresh);
  const favs = books.filter(b => st(b.id).fav); h += row('علاقه‌مندی‌ها', favs);
  h += `<section class="sec"><div class="sec-h"><h2>کشورها</h2></div><div class="chips">${counts(books, 'country').map(([v, n]) => `<button class="chip" data-filter="country:${esc(v)}">${esc(v)}<small>${fa(n)}</small></button>`).join('')}</div></section>`;
  counts(books, 'genres').forEach(([g]) => { h += row(g, books.filter(b => (b.genres || []).includes(g)).sort(SORTS.title), 'genres:' + g); });
  counts(books, 'series').filter(([, n]) => n > 2).forEach(([s]) => { h += row('مجموعه ' + s, books.filter(b => b.series === s).sort((a, b) => (a.volume || 0) - (b.volume || 0)), 'series:' + s); });
  return h;
}
function viewBrowse() {
  const base = DB.books.filter(b => matchQ(b, Q)), list = filtered().sort(SORTS[SORT]);
  const active = FACETS.flatMap(([k]) => [...F[k]].map(v => `<button class="chip on" data-unfilter="${k}:${esc(v)}">${esc(v)} ×</button>`)).join('');
  const side = FACETS.map(([k, label], i) => { const c = counts(base, k); if (!c.length) return ''; return `<details ${i < 3 || F[k].size ? 'open' : ''}><summary>${label}</summary><div class="opts">${c.map(([v, n]) => `<label><input type="checkbox" data-facet="${k}" value="${esc(v)}" ${F[k].has(v) ? 'checked' : ''}><span>${esc(v)}</span><small>${fa(n)}</small></label>`).join('')}</div></details>`; }).join('');
  return `<div class="browse"><aside class="filters" aria-label="فیلترها">${side}</aside><div><div class="toolbar"><span class="count">${fa(list.length)} کتاب${Q ? ` برای «${esc(Q)}»` : ''}</span>${active}${active || Q ? '<button class="btn sm ghost" data-clear>پاک کردن فیلترها</button>' : ''}<label><span class="sr">مرتب‌سازی</span><select id="sort">${Object.entries({ added: 'جدیدترین', title: 'عنوان', author: 'نویسنده', recent: 'آخرین مطالعه', pages: 'بیشترین صفحه', progress: 'پیشرفت مطالعه' }).map(([k, l]) => `<option value="${k}" ${SORT === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<div class="empty">کتابی با این فیلترها پیدا نشد.</div>'}</div></div>`;
}
function shelfBooks(k) {
  if (STATUS[k]) return DB.books.filter(b => st(b.id).status === k);
  if (k === 'fav') return DB.books.filter(b => st(b.id).fav);
  const s = DB.shelves.find(x => x.id === k); return s ? s.books.map(book).filter(Boolean) : [];
}
function viewShelves() {
  const tabs = [['reading', 'در حال مطالعه'], ['done', 'خوانده‌شده'], ['unread', 'نخوانده'], ['fav', 'علاقه‌مندی‌ها'], ...DB.shelves.map(s => [s.id, s.name])];
  if (!tabs.some(t => t[0] === SHELF)) SHELF = 'reading';
  const list = shelfBooks(SHELF).sort(SORTS.recent), custom = DB.shelves.find(s => s.id === SHELF);
  return `<div class="toolbar"><div class="chips">${tabs.map(([k, l]) => `<button class="chip ${k === SHELF ? 'on' : ''}" data-shelf="${k}">${esc(l)}<small>${fa(shelfBooks(k).length)}</small></button>`).join('')}</div><button class="btn sm" data-newshelf>${ic('plus')} قفسه جدید</button>${custom ? `<button class="btn sm ghost" data-renshelf>${ic('edit')} تغییر نام</button><button class="btn sm ghost danger" data-delshelf>${ic('trash')} حذف قفسه</button>` : ''}</div>${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty">${custom ? 'این قفسه خالی است. از صفحه هر کتاب، دکمه «قفسه» را بزن.' : 'کتابی اینجا نیست.'}</div>`}`;
}
let NOTE_T = 'all';
function marksOf(id, type) {
  const s = st(id), out = [];
  if (type === 'all' || type === 'bm') s.bookmarks.forEach((m, i) => out.push({ k: 'bm', i, page: m.page, text: m.label || 'نشانک', at: m.at }));
  if (type === 'all' || type === 'hl') s.highlights.forEach((m, i) => out.push({ k: 'hl', i, page: m.page, text: m.note || m.quote || 'هایلایت', color: m.color, at: m.at }));
  if (type === 'all' || type === 'nt') s.notes.forEach((m, i) => out.push({ k: 'nt', i, page: m.page, text: m.text, at: m.at }));
  return out.sort((a, b) => a.page - b.page);
}
const KIND = { bm: 'نشانک', hl: 'هایلایت', nt: 'یادداشت' };
const markLi = (id, m) => `<li><button class="pgn" data-read="${id}" data-page="${m.page}">ص ${fa(m.page)}</button><div class="txt">${m.k === 'hl' ? `<span class="dot" style="background:${m.color}"></span>` : ''}${esc(m.text)}<small>${KIND[m.k]} · ${new Date(m.at || 0).toLocaleDateString('fa-IR')}</small></div><button class="r-btn" data-delmark="${id}:${m.k}:${m.i}" aria-label="حذف">${ic('trash')}</button></li>`;
function viewNotes() {
  const books = DB.books.map(b => [b, marksOf(b.id, NOTE_T)]).filter(x => x[1].length).sort((a, b) => st(b[0].id).lastRead - st(a[0].id).lastRead);
  return `<div class="toolbar"><div class="chips">${[['all', 'همه'], ['bm', 'نشانک‌ها'], ['hl', 'هایلایت‌ها'], ['nt', 'یادداشت‌ها']].map(([k, l]) => `<button class="chip ${NOTE_T === k ? 'on' : ''}" data-notet="${k}">${l}</button>`).join('')}</div></div>${books.length ? books.map(([b, ms]) => `<div class="notes-book"><h3><span class="cover thumb">${coverInner(b)}</span><button class="link" data-book="${b.id}">${esc(b.title)}</button></h3><ul class="marks">${ms.map(m => markLi(b.id, m)).join('')}</ul></div>`).join('') : '<div class="empty">هنوز نشانک، هایلایت یا یادداشتی نداری. داخل کتاب‌خوان از نوار بالا استفاده کن.</div>'}`;
}
function renderBanner() {
  const el = $('#banner'), need = DB.books.some(b => b.source === 'folder');
  if (HOSTED) { const away = DB.books.filter(b => b.source === 'folder').length;
    if (!away || DB.settings.hideAway) { el.hidden = true; return; }
    el.hidden = false; el.innerHTML = `<span>${ic('upload')} ${fa(away)} کتاب هنوز روی این دستگاه نیست. روی هر کتاب بزن و فایل PDFاش را از حافظه گوشی انتخاب کن، یا چند فایل را با «افزودن کتاب» با هم اضافه کن.</span><button class="btn sm ghost" data-hideaway>باشه</button>`; return; }
  if (!need || folderOK || sessionFiles || LOCAL) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = dir ? `<span>${ic('folder')} برای باز کردن کتاب‌ها، دسترسی به پوشه Books را تأیید کن.</span><button class="btn primary sm" data-reconnect>تأیید دسترسی</button>`
    : `<span>${ic('folder')} یک بار پوشه <b>Books</b> (همین پوشه‌ای که این فایل در آن است) را انتخاب کن تا کتاب‌ها باز شوند.</span><button class="btn primary sm" data-connect>انتخاب پوشه</button>${FS_API ? '' : '<span class="hint">در این مرورگر دسترسی فقط برای همین نشست است؛ Chrome یا Edge آن را به خاطر می‌سپارد.</span>'}`;
}

/* ---------- modals ---------- */
const ov = $('#overlay');
function modal(html, narrow) { ov.innerHTML = `<div class="modal ${narrow ? 'narrow' : ''}" role="dialog" aria-modal="true"><button class="icon x" data-close aria-label="بستن">${ic('x')}</button><div class="modal-body">${html}</div></div>`; ov.hidden = false; document.body.style.overflow = 'hidden'; }
function closeModal() { ov.hidden = true; ov.innerHTML = ''; document.body.style.overflow = ''; }
let DETAIL = null;
const chipLinks = (k, arr) => (arr || []).map(v => `<button class="link" data-filter="${k}:${esc(v)}">${esc(v)}</button>`).join('<span>،</span>') || '-';
function openDetail(id) {
  const b = book(id); if (!b) return; DETAIL = id;
  const s = st(id), p = pct(b), ms = marksOf(id, 'all');
  const rel = (t, l) => row(t, l.filter(x => x.id !== id).slice(0, 12));
  const sameS = b.series ? DB.books.filter(x => x.series === b.series).sort((a, c) => (a.volume || 0) - (c.volume || 0)) : [];
  const sameA = (b.author || []).length ? DB.books.filter(x => (x.author || []).some(a => b.author.includes(a))) : [];
  const sameG = DB.books.filter(x => (x.genres || []).some(g => (b.genres || []).includes(g)) && !sameA.includes(x));
  const mins = Math.round((s.readSeconds || 0) / 60);
  modal(`<div class="detail"><div><div class="cover big">${coverInner(b, true)}</div></div><div>
    <h1>${esc(b.title)}</h1>${b.subtitle ? `<div class="sub">${esc(b.subtitle)}</div>` : ''}
    <dl class="kv"><dt>نویسنده</dt><dd>${chipLinks('author', b.author)}</dd>
    ${(b.translator || []).length ? `<dt>مترجم</dt><dd>${chipLinks('translator', b.translator)}</dd>` : ''}
    <dt>کشور</dt><dd>${chipLinks('country', b.country)}</dd><dt>دسته‌بندی</dt><dd>${chipLinks('genres', b.genres)}</dd>
    ${b.series ? `<dt>مجموعه</dt><dd>${chipLinks('series', [b.series])}</dd>` : ''}
    ${b.year ? `<dt>سال انتشار</dt><dd>${fa(b.year)}</dd>` : ''}<dt>صفحات</dt><dd>${b.pages ? fa(b.pages) : '-'}</dd>
    <dt>وضعیت</dt><dd><select id="dStatus">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${s.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></dd>
    ${mins ? `<dt>زمان مطالعه</dt><dd>${fa(mins)} دقیقه</dd>` : ''}
    <dt>فایل</dt><dd class="hint">${b.source === 'idb' ? 'ذخیره‌شده در همین دستگاه' : b.source === 'asset' ? 'ذخیره‌شده در فضای ابری کتابخانه' : HOSTED ? 'هنوز روی این دستگاه نیست' : esc(b.file)}</dd></dl>
    ${p > 0 && s.status !== 'done' ? `<div class="bar"><i style="width:${p}%"></i></div><div class="hint">${fa(p)}٪ · صفحه ${fa(s.page)}</div>` : ''}
    <div class="btns"><button class="btn primary" data-read="${id}">${ic('open')} ${s.lastRead ? `ادامه از صفحه ${fa(s.page)}` : 'شروع مطالعه'}</button>
    <button class="btn" data-fav="${id}" aria-pressed="${s.fav}">${ic('heart')} ${s.fav ? 'حذف از علاقه‌مندی' : 'علاقه‌مندی'}</button>
    <details class="shelfmenu"><summary class="btn">${ic('list')} قفسه</summary><div class="menu">${DB.shelves.map(sh => `<label><input type="checkbox" data-inshelf="${sh.id}" ${sh.books.includes(id) ? 'checked' : ''}> ${esc(sh.name)}</label>`).join('') || '<div class="hint">هنوز قفسه‌ای نساخته‌ای.</div>'}<button class="btn sm" data-newshelf="${id}" style="margin-top:8px">${ic('plus')} قفسه جدید</button></div></details>
    <button class="btn ghost" data-edit="${id}">${ic('edit')} ویرایش</button><button class="btn ghost" data-autofill="${id}">${ic('spark')} تکمیل خودکار اطلاعات</button><button class="btn ghost danger" data-remove="${id}">${ic('trash')} حذف</button></div>
    ${b.description ? `<p class="desc">${esc(b.description)}</p>` : b.review ? `<p class="desc hint">اطلاعات این کتاب هنوز کامل نشده. «تکمیل خودکار اطلاعات» یا «ویرایش» را بزن.</p>` : ''}
  </div></div>
  ${ms.length ? `<section class="sec" style="margin-top:28px"><div class="sec-h"><h2>نشانک‌ها و یادداشت‌ها</h2></div><ul class="marks">${ms.map(m => markLi(id, m)).join('')}</ul></section>` : ''}
  <div style="margin-top:28px">${b.series ? rel('جلدهای دیگر این مجموعه', sameS) : ''}${rel('از همین نویسنده', sameA)}${rel('کتاب‌های مشابه', sameG)}</div>`);
}
function refreshDetail() { if (!ov.hidden && DETAIL && $('.detail', ov)) openDetail(DETAIL); }

function openEdit(id) {
  const b = book(id), dl = (k) => [...new Set(DB.books.flatMap(x => vals(x, k)))];
  const f = (name, label, val, extra = '') => `<label ${extra}>${label}<input name="${name}" value="${esc(val)}" ${name === 'title' ? 'required' : ''} list="dl-${name}"></label>`;
  modal(`<h2 style="margin-top:0">ویرایش اطلاعات کتاب</h2><form class="form" id="editForm">
    ${f('title', 'عنوان', b.title, 'class="full"')}${f('subtitle', 'زیرعنوان', b.subtitle || '', 'class="full"')}
    ${f('author', 'نویسنده(ها) <span class="hint">با ویرگول جدا کن</span>', names(b.author))}${f('translator', 'مترجم(ها)', names(b.translator))}
    ${f('country', 'کشور', names(b.country))}${f('genres', 'دسته‌بندی‌ها', names(b.genres))}
    <div class="full chips">${dl('genres').map(g => `<button type="button" class="chip" data-addgenre="${esc(g)}">+ ${esc(g)}</button>`).join('')}</div>
    ${f('series', 'مجموعه', b.series || '')}<label>شماره جلد<input name="volume" type="number" min="0" value="${b.volume || ''}"></label>
    <label>سال انتشار<input name="year" type="number" value="${b.year || ''}"></label>${f('tags', 'برچسب‌ها', names(b.tags))}
    <label class="full">توضیحات<textarea name="description">${esc(b.description || '')}</textarea></label>
    <div class="full"><b>جلد کتاب</b><div class="btns" style="align-items:center"><span class="cover thumb" style="width:60px">${coverInner(b)}</span>
      <input class="inp" id="coverPage" type="number" min="1" value="1" style="width:80px" aria-label="شماره صفحه برای جلد"><button type="button" class="btn sm" data-coverpage="${id}">جلد از این صفحه</button>
      <button type="button" class="btn sm" data-coverimg="${id}">${ic('upload')} آپلود تصویر</button><button type="button" class="btn sm ghost" data-covergen="${id}">جلد طراحی‌شده</button></div></div>
    <div class="full btns"><button class="btn primary" type="submit">ذخیره</button><button class="btn ghost" type="button" data-book="${id}">انصراف</button></div>
  </form>${['author', 'translator', 'country', 'genres', 'series'].map(k => `<datalist id="dl-${k}">${dl(k === 'genres' ? 'genres' : k).map(v => `<option value="${esc(v)}">`).join('')}</datalist>`).join('')}`, true);
  $('#editForm').onsubmit = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    if (!d.title.trim()) return;
    Object.assign(b, { title: d.title.trim(), subtitle: d.subtitle.trim(), author: split(d.author), translator: split(d.translator), country: split(d.country), genres: split(d.genres), series: d.series.trim(), volume: +d.volume || 0, year: +d.year || 0, tags: split(d.tags), description: d.description.trim(), review: false });
    save(); renderView(); openDetail(id); toast('ذخیره شد');
  };
}

function openAdd() {
  modal(`<h2 style="margin-top:0">افزودن کتاب</h2>
  <div class="drop" id="drop">${ic('upload')}<p><b>فایل PDF را اینجا رها کن</b><br><span class="hint">یا</span></p><button class="btn primary" data-pickpdf>انتخاب فایل</button></div>
  <p class="hint">${HOSTED ? 'فایل PDF را از حافظه گوشی یا OneDrive انتخاب کن. اطلاعات کتاب (نویسنده، مترجم، کشور، دسته‌بندی و معرفی) خودکار پیدا می‌شود. اگر نام فایل با کتابی که در فهرست هست یکی باشد، به همان کتاب وصل می‌شود.' : LOCAL ? 'کتاب داخل برنامه ذخیره می‌شود، جلد از صفحه اول ساخته می‌شود و اطلاعاتش خودکار پیدا می‌شود. اگر می‌خواهی روی لپ‌تاپ دیگر هم باشد، فایل را در پوشه Books بگذار.' : folderOK ? 'فایل‌ها در پوشه Books کپی می‌شوند و جلد از صفحه اول ساخته می‌شود.' : 'پوشه متصل نیست، پس فایل‌ها داخل همین مرورگر ذخیره می‌شوند. برای نگه‌داشتن در پوشه، اول پوشه را متصل کن.'} راه دیگر: فایل را مستقیم در پوشه Books بگذار؛ دفعه بعد خودش اضافه می‌شود.</p>
  <ul class="list-files" id="addList"></ul>`, true);
  const d = $('#drop');
  d.ondragover = e => { e.preventDefault(); d.classList.add('on'); };
  d.ondragleave = () => d.classList.remove('on');
  d.ondrop = e => { e.preventDefault(); d.classList.remove('on'); addFiles([...e.dataTransfer.files]); };
}
async function uniqueName(name) {
  let n = name, i = 2;
  while (true) { try { await dir.getFileHandle(n); n = name.replace(/(\.pdf)?$/i, ` (${i++})$1`); } catch (e) { return n; } }
}
async function storeFile(b, f) { // keeps the PDF somewhere this device can open it again
  if (HOSTED && HOST.assets && f.size <= 32 * 1024 * 1024) {
    try { const r = await HOST.assets.upload(f); b.source = 'asset'; b.asset = r.id; return; } catch (e) { console.warn('asset upload', e); }
  }
  if (folderOK && !HOSTED) {
    b.file = await uniqueName(f.name.replace(/[\\/:*?"<>|]/g, '_'));
    const w = await (await dir.getFileHandle(b.file, { create: true })).createWritable(); await w.write(f); await w.close(); b.source = 'folder'; return;
  }
  await idbPut('blobs', b.id, f); b.source = 'idb';
}
const baseKey = n => pkey(String(n).split('/').pop().replace(/\.pdf$/i, '').replace(/[_\-–]+/g, ' ').replace(/\(\d+\)/g, '').replace(/\s+/g, ' ').trim());
async function addFiles(files, attachTo) {
  files = files.filter(f => /\.pdf$/i.test(f.name) || f.type === 'application/pdf');
  if (!files.length) { toast('فقط فایل PDF قابل افزودن است.'); return; }
  const list = $('#addList'); let last = null, lastHow = null, done = 0;
  for (const f of files) {
    const li = document.createElement('li'); li.innerHTML = `<span>${esc(f.name)}</span><span class="hint">در حال باز کردن…</span>`; list && list.appendChild(li);
    const say = t => { li.lastChild.textContent = t; };
    try {
      const doc = await openPdf(f);
      // a book that is already in the list but whose file is not on this device
      let b = attachTo ? book(attachTo) : HOSTED ? DB.books.find(x => x.source === 'folder' && baseKey(x.file) === baseKey(f.name)) : null;
      const isNew = !b;
      if (isNew) { b = newBook(f.name, 'idb'); b.cover = await pageImage(doc, 1); b.needCover = false; }
      b.pages = doc.numPages;
      say('در حال ذخیره…'); await storeFile(b, f);
      if (isNew) {
        const meta = await doc.getMetadata().catch(() => null), info = meta && meta.info || {};
        if (info.Title && !/microsoft|untitled|\.doc|^\s*$/i.test(info.Title) && info.Title.length < 120) b.title = info.Title.trim();
        if (info.Author && !b.author.length && info.Author.length < 60 && !/admin|user|microsoft/i.test(info.Author)) b.author = [info.Author.trim()];
        DB.books.push(b); save(); renderView();
        say('در حال پیدا کردن اطلاعات کتاب…');
        lastHow = await autoFill(b, doc, { info });
        say(lastHow === 'ai' ? '✓ اضافه شد و اطلاعاتش پیدا شد' : '✓ اضافه شد');
      } else say('✓ به «' + b.title + '» وصل شد');
      doc.destroy(); last = b; done++;
    } catch (e) { console.error(e); say('خطا: فایل خوانده نشد'); }
  }
  save(); renderView(); renderBanner();
  if (attachTo && last) { closeModal(); return openReader(last.id); }
  if (files.length === 1 && last) {
    if (lastHow === 'ai' || !last.review) { openDetail(last.id); toast(lastHow === 'ai' ? 'اطلاعات کتاب خودکار پر شد. اگر چیزی درست نیست، «ویرایش» را بزن.' : 'کتاب اضافه شد'); }
    else openEdit(last.id);
  } else if (done) toast(`${fa(done)} کتاب اضافه شد.`);
}
function askAttach(b) {
  modal(`<h2 style="margin-top:0">${esc(b.title)}</h2><p>فایل این کتاب هنوز روی این دستگاه نیست. فایل PDF آن را از حافظه گوشی، OneDrive یا Google Drive انتخاب کن. فقط یک بار لازم است.</p>
  <div class="btns"><button class="btn primary" data-attach="${b.id}">${ic('upload')} انتخاب فایل PDF</button><button class="btn ghost" data-close>انصراف</button></div><ul class="list-files" id="addList"></ul>`, true);
}

/* ---------- small dialogs (the app window blocks the browser's own prompt boxes) ---------- */
function ask(msg, opt = {}) {
  return new Promise(done => {
    const prev = ov.hidden ? null : ov.innerHTML;
    const box = document.createElement('div'); box.className = 'askbox';
    box.innerHTML = `<div class="modal narrow" role="dialog" aria-modal="true"><div class="modal-body"><p style="margin-top:0">${esc(msg)}</p>${opt.input ? `<input class="inp" style="width:100%" value="${esc(opt.value || '')}">` : ''}<div class="btns"><button class="btn ${opt.danger ? 'danger' : 'primary'}" data-ok>${esc(opt.ok || 'تأیید')}</button>${opt.alt ? `<button class="btn" data-alt>${esc(opt.alt)}</button>` : ''}<button class="btn ghost" data-no>انصراف</button></div></div></div>`;
    document.body.appendChild(box);
    const inp = $('input', box); (inp || $('[data-ok]', box)).focus(); if (inp) inp.select();
    const end = v => { box.remove(); done(v); };
    box.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-ok]')) end(inp ? inp.value : true); else if (e.target.closest('[data-alt]')) end('alt'); else if (e.target.closest('[data-no]') || e.target === box) end(inp ? null : false); });
    box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') end(inp ? inp.value : true); if (e.key === 'Escape') end(inp ? null : false); });
    void prev;
  });
}

/* ---------- automatic book details ---------- */
// With Claude: reads the first pages (cover, title page, publisher page) and fills title, author, translator, country, genres, year and a short description.
// Without it: uses what the PDF itself says (its built-in information and the text on the first pages).
const AI_KEY = 'lib-claude-key', AI_MODEL = 'claude-sonnet-5-5';
const aiKey = () => { try { return localStorage.getItem(AI_KEY) || ''; } catch (e) { return ''; } };
const aiReady = () => !!((HOST && HOST.sample) || aiKey());
async function firstText(doc, n = 8) {
  let out = '';
  for (let i = 1; i <= Math.min(n, doc.numPages); i++) {
    try { const tc = await (await doc.getPage(i)).getTextContent(); out += tc.items.map(x => x.str).join(' ').normalize('NFKC') + '\n'; } catch (e) { /* image-only page */ }
  }
  return out.replace(/[ \t]+/g, ' ').slice(0, 5000);
}
async function firstImages(doc) {
  const out = [];
  for (let i = 1; i <= Math.min(5, doc.numPages); i++) out.push(await pageImage(doc, i, 760));
  return out;
}
function aiPrompt(b, text) {
  const genres = [...new Set(DB.books.flatMap(x => x.genres || []))].join('، ');
  const countries = [...new Set(DB.books.flatMap(x => x.country || []))].join('، ');
  return `You are cataloguing a book for a personal Persian-language library app. The images are the first pages of the book's PDF (cover, title page, publisher/copyright page). The text below was extracted from those pages and may be garbled or reversed. File name: "${b.file}".

Return ONLY a JSON object, no other words:
{"title": string, "subtitle": string|null, "authors": [string], "translators": [string], "country": [string], "genres": [string], "year": number|null, "series": string|null, "volume": number|null, "description": string, "language": "fa"|"en"|"ar"|"other"}

Rules:
- Write title, names and the description in Persian script, exactly as printed in the book for names. For an English book, write them in English.
- "country": the author's country, in Persian, e.g. ${countries || 'ایران، آمریکا، بریتانیا، فرانسه، آلمان'}.
- "genres": one or two, choose from this list when one fits: ${genres || 'رمان، فلسفه، تاریخ، سیاست، اقتصاد، جامعه‌شناسی، روان‌شناسی'}; otherwise a short Persian genre name.
- "year": the year the ORIGINAL work was first published, Gregorian. Convert a Persian solar year only if no original year is known (add 621).
- "volume": only if the book says it is a numbered volume (جلد اول = 1).
- "description": two or three plain sentences in Persian about what the book is about. You may use what you know about well-known books and authors.
- Use null or [] when you cannot tell. Do not invent names.

Extracted text:
${text || '(none)'}`;
}
function parseJson(t) { const a = t.indexOf('{'), z = t.lastIndexOf('}'); if (a < 0 || z <= a) throw new Error('no json'); return JSON.parse(t.slice(a, z + 1)); }
async function askClaude(b, doc) {
  const imgs = await firstImages(doc), text = await firstText(doc), prompt = aiPrompt(b, text);
  if (HOST && HOST.sample) {
    let images;
    try { const lim = await HOST.sample.limits(); if (lim && lim.images) images = await Promise.all(imgs.map(u => fetch(u).then(r => r.blob()))); } catch (e) { /* text only */ }
    const r = await HOST.sample(prompt, Object.assign({ modelTier: 'default' }, images ? { images } : {}));
    return parseJson(r.text);
  }
  const key = aiKey(); if (!key) return null;
  const content = imgs.map(u => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: u.split(',')[1] } })).concat({ type: 'text', text: prompt });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: 1200, messages: [{ role: 'user', content }] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const m = (j.error && j.error.message) || r.status; const er = new Error('api: ' + m); er.status = r.status; throw er; }
  return parseJson((j.content || []).map(c => c.text || '').join(''));
}
function basicGuess(text) { // what the first pages say, without Claude
  const t = text.replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک'), g = {};
  const pick = re => { const m = t.match(re); return m ? m[1].replace(/[«»"().:؛]/g, '').trim().split(/\s+/).slice(0, 4).join(' ') : ''; };
  const tr = pick(/(?:ترجمه|مترجم|برگردان)\s*[:：]?\s*([^\n،,\d|]{3,40})/); if (tr) g.translators = [tr];
  const au = pick(/(?:نوشته|نویسنده|تألیف|تالیف|اثر)\s*[:：]?\s*([^\n،,\d|]{3,40})/); if (au) g.authors = [au];
  const vol = t.match(/جلد\s+(اول|دوم|سوم|چهارم|پنجم|[۱-۹1-9])/); if (vol) g.volume = { اول: 1, دوم: 2, سوم: 3, چهارم: 4, پنجم: 5 }[vol[1]] || +String(vol[1]).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  return g;
}
function applyMeta(b, m, force) {
  const clean = v => String(v == null ? '' : v).trim();
  const arr = v => (Array.isArray(v) ? v : v ? [v] : []).map(clean).filter(x => x && !/^(null|unknown|نامشخص)$/i.test(x));
  const fill = (k, v) => { if (v == null || (Array.isArray(v) && !v.length) || v === '') return; if (force || b.review || !b[k] || (Array.isArray(b[k]) && !b[k].length)) b[k] = v; };
  if (clean(m.title)) fill('title', clean(m.title));
  fill('subtitle', clean(m.subtitle) || null);
  fill('author', arr(m.authors)); fill('translator', arr(m.translators));
  fill('country', arr(m.country)); fill('genres', arr(m.genres).slice(0, 3));
  if (+m.year > 0 && +m.year < 2100) fill('year', +m.year);
  fill('series', clean(m.series) || null); if (+m.volume > 0) fill('volume', +m.volume);
  fill('description', clean(m.description) || null);
  if (m.language === 'en' && !b.descEdited) { b.lang = 'en'; b.dir = 'ltr'; }
}
async function autoFill(b, doc, opt = {}) {
  b.autoTried = true;
  if (aiReady()) {
    try { const m = await askClaude(b, doc); if (m) { applyMeta(b, m, opt.force); b.review = false; b.auto = 'ai'; save(); renderView(); return 'ai'; } }
    catch (e) {
      console.warn('auto details', e);
      if (e.code === 'not_granted') { HOST.sample = null; }
      else if (e.status === 401) toast('کلید Claude درست نیست. از تنظیمات عوضش کن.');
      else if (e.status === 429 || e.code === 'rate_limited') toast('Claude الان شلوغ است. کمی بعد «تکمیل خودکار اطلاعات» را بزن.');
      else if (opt.force) toast('اطلاعات این کتاب پیدا نشد. می‌توانی دستی واردش کنی.');
    }
  }
  try { applyMeta(b, basicGuess(await firstText(doc)), false); save(); } catch (e) { /* nothing readable */ }
  return 'basic';
}
let autoBusy = false;
async function autoFillNew() { // books dropped straight into the Books folder
  if (autoBusy || !aiKey() || HOSTED) return; autoBusy = true;
  for (const b of DB.books.filter(x => x.review && !x.autoTried)) {
    try { const doc = await openPdf(await getBlob(b)); const how = await autoFill(b, doc); doc.destroy(); if (how === 'ai') toast(`اطلاعات «${b.title}» خودکار پیدا شد`); }
    catch (e) { b.autoTried = true; }
  }
  save(); autoBusy = false;
}

/* ---------- phone / browser link (hosted) ---------- */
const HOSTED = location.protocol !== 'file:' && !!(window.claude && window.claude.use);
let HOST = null, cloudReady = false;
const CLOUD_DOC = uid => 'data/users/' + uid + '/main';
const cloudSave = debounce(async () => {
  if (!HOST || !HOST.db || !HOST.uid || !cloudReady) return;
  try { await HOST.db.doc(CLOUD_DOC(HOST.uid)).set({ json: JSON.stringify(DB), at: DB.updatedAt }); }
  catch (e) { console.warn('cloud save', e); }
}, 2500);
async function hostInit() {
  const use = n => window.claude.use(n).catch(() => null);
  const [db, assets, sample, user] = await Promise.all([use('db'), use('assets'), use('sample'), use('user')]);
  HOST = { db, assets, sample, uid: null };
  try { HOST.uid = user ? await user.id() : null; } catch (e) { HOST.uid = null; }
  if (db && HOST.uid) {
    try {
      const snap = await Promise.race([db.doc(CLOUD_DOC(HOST.uid)).get(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 10000))]);
      if (snap.exists) { const d = JSON.parse(snap.data().json || '{}'); if (Array.isArray(d.books) && (d.updatedAt || 0) > (DB.updatedAt || 0)) { DB = Object.assign(fresh(), d); mergeBuiltin(); idbPut('kv', 'data', DB).catch(() => {}); applyTheme(); renderView(); renderBanner(); } }
      if (!snap.metadata || !snap.metadata.fromCache || snap.exists) cloudReady = true;
    } catch (e) { console.warn('cloud load', e); }
  }
  if (cloudReady) cloudSave();
}

function openSettings() {
  const ign = DB.ignored;
  modal(`<h2 style="margin-top:0">تنظیمات</h2>
  <section class="sec"><div class="sec-h"><h2>پوشه کتاب‌ها</h2></div>
    <p>${HOSTED ? 'این نسخه گوشی است. کتاب‌هایی که اینجا اضافه می‌کنی در فضای ابری خصوصی کتابخانه نگه داشته می‌شوند (تا ۳۲ مگابایت برای هر فایل؛ فایل‌های بزرگ‌تر فقط روی همین دستگاه). پیشرفت مطالعه، نشانک‌ها و یادداشت‌ها هم ذخیره و بین دستگاه‌هایی که با همین حساب Claude باز می‌کنی همگام می‌شوند.' : LOCAL ? `✓ کتاب‌ها مستقیم از همین پوشه خوانده می‌شوند. هر PDF که در پوشه Books بگذاری، خودکار اضافه می‌شود. برای نگه‌داشتن پیشرفت و یادداشت‌ها، گاهی «دانلود پشتیبان» را بزن.` : folderOK ? `✓ متصل به پوشه <b>${esc(dir.name)}</b>. اطلاعات و یادداشت‌ها در فایل <code>${MIRROR}</code> همین پوشه هم ذخیره می‌شوند (با OneDrive همگام می‌شود).` : sessionFiles ? 'پوشه برای همین نشست باز شده است.' : 'پوشه متصل نیست.'}</p>
    <div class="btns">${LOCAL || HOSTED ? '' : `<button class="btn" data-connect>${ic('folder')} ${folderOK ? 'انتخاب پوشه دیگر' : 'اتصال پوشه'}</button>`}${folderOK || sessionFiles || LOCAL ? `<button class="btn" data-rescan>${ic('refresh')} جستجوی کتاب‌های تازه</button>` : ''}</div></section>
  <section class="sec"><div class="sec-h"><h2>تکمیل خودکار اطلاعات کتاب</h2></div>
    ${HOSTED ? (HOST && HOST.sample ? '<p>✓ روشن است. وقتی کتابی اضافه می‌کنی، Claude صفحه‌های اول آن را می‌خواند و عنوان، نویسنده، مترجم، کشور، دسته‌بندی، سال و معرفی را پر می‌کند. بار اول یک پیام اجازه نشان داده می‌شود.</p>' : '<p class="hint">در این دستگاه در دسترس نیست. اطلاعاتی که خود فایل PDF دارد استفاده می‌شود.</p>')
    : `<p>${aiKey() ? '✓ روشن است. ' : ''}وقتی کتابی اضافه می‌کنی (با دکمه یا با گذاشتن فایل در پوشه Books)، Claude صفحه‌های اول آن را می‌خواند و عنوان، نویسنده، مترجم، کشور، دسته‌بندی، سال و معرفی کتاب را پر می‌کند.</p>
    <p class="hint">برای این کار یک کلید API از Claude لازم است: در <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a> حساب بساز، کمی اعتبار بخر و یک کلید بساز. هزینه هر کتاب حدود ۲ سنت است. کلید فقط روی همین لپ‌تاپ ذخیره می‌شود. بدون کلید، فقط اطلاعاتی که خود فایل PDF دارد استفاده می‌شود.</p>
    <div class="btns"><input class="inp" id="aiKey" type="password" placeholder="sk-ant-…" value="${aiKey() ? '••••••••••••' : ''}" style="flex:1;min-width:200px" dir="ltr" autocomplete="off"><button class="btn primary" data-savekey>ذخیره کلید</button>${aiKey() ? '<button class="btn ghost" data-delkey>حذف کلید</button>' : ''}</div>`}
  </section>
  <section class="sec"><div class="sec-h"><h2>پشتیبان</h2></div><p class="hint">شامل فهرست کتاب‌ها، پیشرفت، نشانک‌ها، هایلایت‌ها و یادداشت‌ها (نه خود فایل‌های PDF).</p>
    <div class="btns">${HOSTED ? '' : '<button class="btn" data-export>'}${HOSTED ? '' : ic('download') + ' دانلود پشتیبان</button>'}<button class="btn" data-import>${ic('upload')} بازیابی از پشتیبان</button></div></section>
  <section class="sec"><div class="sec-h"><h2>فایل‌های نادیده</h2></div><p class="hint">این فایل‌های پوشه در کتابخانه نشان داده نمی‌شوند (رزومه، نسخه‌های تکراری و کتاب‌هایی که حذف کرده‌ای).</p>
    <ul class="list-files">${ign.map((p, i) => `<li><span>${esc(p)}</span><button class="btn sm ghost" data-unignore="${i}">نمایش در کتابخانه</button></li>`).join('') || '<li class="hint">هیچ</li>'}</ul></section>
  <section class="sec"><div class="sec-h"><h2>میان‌برهای کتاب‌خوان</h2></div><p class="hint">← و → ورق زدن · Space صفحه بعد · B نشانک · H هایلایت · T فهرست · + و − بزرگ‌نمایی · F تمام‌صفحه · Esc بستن</p></section>`, true);
}

/* ---------- reader ---------- */
const R = { open: false };
const RE = $('#reader');
const COLORS = ['#ffe066', '#a8e6a1', '#9ad0ff', '#ffb3c7'];
const rtl = () => R.b.dir !== 'ltr';
async function openReader(id, page) {
  const b = book(id); if (!b) return;
  let blob;
  try { blob = await getBlob(b); }
  catch (e) {
    if (e.message === 'nofile' || (HOSTED && e.message === 'missing')) { askAttach(b); return; }
    if (e.message === 'nofolder') { toast('اول پوشه کتاب‌ها را متصل کن.'); dir ? reconnect().then(() => folderOK && openReader(id, page)) : connectFolder(); }
    else toast('فایل این کتاب پیدا نشد. شاید جابه‌جا یا حذف شده باشد.');
    return;
  }
  closeModal();
  Object.assign(R, { open: true, b, s: st(id), doc: null, cache: new Map(), token: 0, zoom: 1, hl: false, color: COLORS[0], panel: null, ptab: 'toc', outline: null, text: null, mode: 'pages', tv: null, srq: '' });
  RE.className = DB.settings.rtheme === 'day' ? '' : DB.settings.rtheme; RE.hidden = false;
  RE.innerHTML = `<div class="r-top"></div><div class="r-main"><button class="zone l" aria-label="صفحه"></button><div class="stage" tabindex="0"><div class="loading">در حال باز کردن کتاب…</div></div><button class="zone r" aria-label="صفحه"></button></div><div class="r-bot"></div>`;
  document.body.style.overflow = 'hidden';
  try { R.doc = await openPdf(blob); }
  catch (e) { console.error(e); $('.stage', RE).innerHTML = '<div class="loading">این فایل باز نشد. ممکن است PDF خراب باشد.</div>'; return; }
  await buildMap(b);
  if (b.pages !== R.n) { b.pages = R.n; save(); }
  R.s.pages = R.n;
  R.page = Math.min(Math.max(1, page || R.s.page || 1), R.n);
  if (R.s.status === 'unread') R.s.status = 'reading';
  R.s.lastRead = Date.now(); save();
  R.text = await loadText(b.id); R.ocr = null;
  if (!R.text) { const o = await ocrLoad(b.id); if (o && Object.keys(o.pages).length) { R.ocr = o; R.text = ocrBlocks(o); if (o.engine && !o.done) setTimeout(() => ocrRun(b), 800); } }
  R.mode = R.text && R.s.mode !== 'pages' ? 'text' : 'pages'; RE.dataset.mode = R.mode;
  bars(); render(); $('.stage', RE).focus();
  if (R.text && !DB.settings.textTip) { DB.settings.textTip = 1; save(); toast('این کتاب نسخه متنی دارد. با دکمه «متن / صفحه اصلی» بینشان جابه‌جا شو.'); }
  R.timer = setInterval(() => { if (!document.hidden) { R.s.readSeconds = (R.s.readSeconds || 0) + 15; save(); } }, 15000);
  R.doc.getOutline().then(o => { R.outline = o || []; if (R.panel === 'toc') drawPanel(); }).catch(() => R.outline = []);
}
function closeReader() {
  if (!R.open) return;
  clearInterval(R.timer); R.open = false;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (R.doc) R.doc.destroy(); R.cache = new Map();
  RE.hidden = true; RE.innerHTML = ''; document.body.style.overflow = '';
  save(); renderView();
}
function twoUp() {
  const sp = DB.settings.spread; if (sp === 'single') return false; if (sp === 'double') return true;
  const st = $('.stage', RE); return R.n > 2 && DB.settings.fit === 'page' && st.clientWidth > st.clientHeight * 1.25;
}
function visible() {
  if (R.mode === 'text') return [R.page];
  if (!twoUp() || R.page === 1) return [R.page];
  const a = R.page % 2 === 0 ? R.page : R.page - 1; return a + 1 <= R.n ? [a, a + 1] : [a];
}
function goto(p, anim) {
  p = Math.min(Math.max(1, p | 0), R.n); if (p === R.page && !anim) return;
  const dirn = p > R.page ? 'next' : 'prev';
  if (R.mode === 'text') return showView(viewOf(p));
  R.page = p; R.s.page = p; R.s.lastRead = Date.now();
  const lastVis = visible().slice(-1)[0];
  if (lastVis >= R.n && R.s.status !== 'done') { R.s.status = 'done'; toast('تبریک! این کتاب را تمام کردی.'); }
  save(); draw(dirn);
}
const next = () => { if (R.mode === 'text') return showView(R.tv.cur + 1); const v = visible(); goto(v[v.length - 1] + 1); };
const prev = () => { if (R.mode === 'text') return showView(R.tv.cur - 1); if (twoUp() && R.page > 1) { const a = visible()[0]; goto(a - 2 < 1 ? 1 : a - 2); } else goto(R.page - 1); };
function bars() {
  const b = R.b, s = R.s, bm = s.bookmarks.some(m => visible().includes(m.page)), sp = DB.settings.spread;
  $('.r-top', RE).innerHTML = `<button class="r-btn" data-r="close" aria-label="بستن کتاب">${ic('x')}</button>
   <div class="ttl">${esc(b.title)}<small>${esc(names(b.author))}</small></div>
   <button class="r-btn ${R.panel ? 'on' : ''}" data-r="panel" aria-label="فهرست و نشانک‌ها" title="فهرست و نشانک‌ها (T)">${ic('list')}</button>
   <button class="r-btn ${bm ? 'on' : ''}" data-r="bm" aria-label="نشانک" title="نشانک (B)">${ic('bookmark')}</button>
   ${R.text ? `<button class="btn sm" data-r="mode" title="جابه‌جایی بین متن و صفحه اصلی">${ic(R.mode === 'text' ? 'page' : 'type')} ${R.mode === 'text' ? 'صفحه اصلی' : 'متن'}</button>` : `<button class="btn sm" data-r="ocr" title="متن تمیز و مرتب از روی صفحه‌های اسکن‌شده بساز">${ic('type')} متن تمیز</button>`}
   ${OCR.job && OCR.job.b === R.b ? `<span class="ocrp" title="ساختن متن تمیز">${OCR.job.by === 'claude' ? 'Claude' : 'OCR'}: ${fa(OCR.job.done)} از ${fa(R.n)}</span>` : ''}
   ${R.mode === 'text' ? '' : `<button class="r-btn ${R.hl ? 'on' : ''}" data-r="hl" aria-label="هایلایت" title="هایلایت: روی صفحه بکش (H)">${ic('hl')}</button>`}
   ${R.hl ? `<span class="colors">${COLORS.map(c => `<button data-color="${c}" class="${c === R.color ? 'on' : ''}" style="background:${c}" aria-label="رنگ"></button>`).join('')}</span>` : ''}
   <button class="r-btn" data-r="note" aria-label="یادداشت" title="یادداشت برای این صفحه">${ic('note')}</button><span class="r-sep"></span>
   ${R.mode === 'text' ? `<button class="r-btn" data-r="tset" aria-label="تنظیمات متن" title="قلم، اندازه و فاصله خطوط" style="font-weight:800">Aa</button>` : `<button class="r-btn" data-r="zout" aria-label="کوچک‌نمایی">${ic('zout')}</button><span class="zl">${fa(Math.round(R.zoom * 100))}٪</span><button class="r-btn" data-r="zin" aria-label="بزرگ‌نمایی">${ic('zin')}</button>
   <button class="r-btn ${DB.settings.fit === 'width' ? 'on' : ''}" data-r="fit" aria-label="هم‌عرض صفحه" title="هم‌عرض صفحه">${ic('width')}</button>
   <button class="r-btn" data-r="spread" aria-label="یک یا دو صفحه" title="${sp === 'auto' ? 'خودکار' : sp === 'double' ? 'دو صفحه' : 'یک صفحه'}">${ic(twoUp() ? 'two' : 'one')}</button>
   ${R.hasWide ? `<button class="r-btn ${R.b.split !== false ? 'on' : ''}" data-r="split" aria-label="جدا کردن صفحه‌های دوتایی" title="صفحه‌های اسکن‌شده دوتایی را جدا نشان بده">${ic('split')}</button>` : ''}
   <button class="r-btn" data-r="dir" aria-label="جهت ورق زدن" title="جهت ورق زدن: ${rtl() ? 'راست به چپ' : 'چپ به راست'}">${ic('swap')}</button>`}
   <button class="r-btn" data-r="theme" aria-label="روز، کاغذی، شب" title="روز / کاغذی / شب">${ic('contrast')}</button>
   <button class="r-btn" data-r="full" aria-label="تمام‌صفحه" title="تمام‌صفحه (F)">${ic('full')}</button>`;
  const v = visible(), p = R.mode === 'text' && R.tv ? Math.round((R.tv.cur + 1) / R.tv.views * 100) : Math.round(v[v.length - 1] / R.n * 100);
  const bot = $('.r-bot', RE); bot.dir = rtl() ? 'rtl' : 'ltr';
  bot.innerHTML = `<button class="r-btn" data-r="prev" aria-label="صفحه قبل">${ic(rtl() ? 'right' : 'left')}</button>
   <input type="range" min="1" max="${R.n}" value="${R.page}" aria-label="رفتن به صفحه" style="direction:${bot.dir}">
   <span>صفحه <input class="pin" type="number" min="1" max="${R.n}" value="${R.page}" aria-label="شماره صفحه"> از ${fa(R.n)} · ${fa(p)}٪</span>
   <button class="r-btn" data-r="next" aria-label="صفحه بعد">${ic(rtl() ? 'left' : 'right')}</button>`;
  $('.zone.l', RE).dataset.r = rtl() ? 'next' : 'prev'; $('.zone.r', RE).dataset.r = rtl() ? 'prev' : 'next';
  $$('.zone', RE).forEach(z => z.hidden = R.hl);
}

/* ---------- text mode (OCR'd books) ---------- */
function loadText(id) {
  return new Promise(ok => {
    const w = window.BOOK_TEXT || {}; if (w[id]) return ok(w[id]);
    const sc = document.createElement('script'); sc.src = 'library-assets/text/' + encodeURIComponent(id) + '.js';
    sc.onload = () => ok((window.BOOK_TEXT || {})[id] || null); sc.onerror = () => { sc.remove(); ok(null); };
    document.head.appendChild(sc);
  });
}
const render = () => R.mode === 'text' ? drawText() : draw();
const repaint = () => R.mode === 'text' ? drawText(R.tv && R.tv.cur) : overlays();
function segHTML(p, t, H) {
  const hs = H.filter(x => x.h.page === p).map(x => Object.assign(x, { at: t.indexOf(x.h.quote) })).filter(x => x.at >= 0).sort((a, b) => a.at - b.at);
  let out = '', pos = 0;
  for (const x of hs) { if (x.at < pos) continue; out += esc(t.slice(pos, x.at)) + `<mark class="th ${x.h.note ? 'has-note' : ''}" data-hi="${x.i}" style="background:${x.h.color}">${esc(x.h.quote)}</mark>`; pos = x.at + x.h.quote.length; }
  return `<span data-p="${p}">${out}${esc(t.slice(pos))}</span>`;
}
function textHTML() {
  const H = R.s.highlights.map((h, i) => ({ h, i })).filter(x => x.h.t);
  return R.text.map(b => {
    if (b[0] === 'h') return `<h3>${segHTML(b[1], b[2], H)}</h3>`;
    let s = ''; for (let i = 0; i < b.length; i += 2) s += segHTML(b[i], b[i + 1], H) + ' ';
    return `<p>${s}</p>`;
  }).join('');
}
async function drawText(keepView) {
  const stage = $('.stage', RE), S = DB.settings, keep = R.page;
  stage.innerHTML = '<div class="tview"><div class="thead"></div><div class="tclip"><div class="tcol"></div></div><div class="tfoot"></div><div class="ribbon" hidden></div></div>';
  const tv = $('.tview', stage), col = $('.tcol', tv), W = stage.clientWidth;
  const c = W > 1150 ? 2 : 1, G = 72, VW = Math.min(W - 150, c === 2 ? 1260 : 720), CW = (VW - (c - 1) * G) / c;
  col.dir = rtl() ? 'rtl' : 'ltr';
  Object.assign($('.tclip', tv).style, { width: VW + 24 + 'px', left: Math.round((W - VW) / 2) - 12 + 'px' });
  Object.assign(col.style, { width: VW + 'px', left: '12px', columnWidth: CW + 'px', columnGap: G + 'px', columnCount: c,
    fontFamily: S.tfont === 'vazir' ? 'Vazirmatn,Tahoma,sans-serif' : 'Naskh,Vazirmatn,serif', fontSize: (S.tsize || 20) + 'px', lineHeight: S.tlh || 1.95, transition: 'none' });
  col.innerHTML = textHTML() + '<div class="tend">&nbsp;</div>';
  $('.thead', tv).textContent = R.b.title;
  await document.fonts.ready;
  if (!col.isConnected) return;
  // measure the real column pitch from an end marker (browsers round column widths, which adds up over hundreds of pages)
  const base = col.getBoundingClientRect(), end = $('.tend', col).getBoundingClientRect();
  const dist = rtl() ? base.right - end.right : end.left - base.left, k = Math.round(dist / (CW + G)), pitch = k > 0 ? dist / k : CW + G;
  const colOf = r => Math.max(0, Math.floor((rtl() ? base.right - r.right : r.left - base.left) / pitch + .02));
  const anchors = [];
  $$('[data-p]', col).forEach(el => { const r = el.getClientRects()[0]; if (r) anchors.push([+el.dataset.p, Math.floor(colOf(r) / c)]); });
  R.tv = { c, step: pitch * c, views: Math.floor(k / c) + 1, anchors, cur: 0 };
  void col.offsetWidth; col.style.transition = '';
  showView(keepView != null ? keepView : viewOf(keep), true);
}
function viewOf(p) { let v = 0; for (const [pg, vw] of R.tv.anchors) { if (pg <= p) v = vw; else break; } return v; }
function showView(v, quiet) {
  const t = R.tv; if (!t) return;
  v = Math.max(0, Math.min(t.views - 1, v | 0));
  t.cur = v;
  $('.tcol', RE).style.transform = `translateX(${(rtl() ? 1 : -1) * v * t.step}px)`;
  let p = 1; for (const [pg, vw] of t.anchors) { if (vw <= v) p = pg; else break; }
  R.page = Math.min(p, R.n); R.s.page = R.page; R.s.lastRead = Date.now();
  if (!quiet && v === t.views - 1 && R.s.status !== 'done') { R.s.status = 'done'; toast('تبریک! این کتاب را تمام کردی.'); }
  $('.tfoot', RE).textContent = `${fa(v + 1)} از ${fa(t.views)}`;
  $('.tview .ribbon', RE).hidden = !R.s.bookmarks.some(m => m.page === R.page);
  $$('.selbar', RE).forEach(x => x.remove());
  save(); bars(); if (R.panel && R.ptab !== 'sr') drawPanel();
}
/* ---------- clean text for scanned books ---------- */
// Reads every page image and turns it into clean, reflowable text that opens in text mode.
// With Claude (your API key, or the Claude app) each page is read and corrected by Claude; otherwise the free built-in OCR (Tesseract) reads it.
// The text is kept for each book in this browser, so it is made only once.
const OCR = { job: null, tess: null };
const TESS_JS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
const ocrLoad = async id => { try { return (await idbGet('kv', 'ocr:' + id)) || null; } catch (e) { return null; } };
const ocrSave = (id, o) => idbPut('kv', 'ocr:' + id, o).catch(e => console.warn('ocr save', e));
async function ocrCanvas(n, w = 1500) { // one screen page (or half of a double-page scan) as a picture
  const m = pdfOf(n), pg = await R.doc.getPage(m.p), side = halfSide(m), v1 = pg.getViewport({ scale: 1 });
  const s = Math.min(4, (side ? 2 : 1) * w / v1.width), full = pg.getViewport({ scale: s });
  const vp = side ? pg.getViewport({ scale: s, offsetX: side === 'R' ? -full.width / 2 : 0 }) : full, c = document.createElement('canvas');
  c.width = Math.floor(side ? full.width / 2 : full.width); c.height = Math.floor(vp.height);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  await pg.render({ canvasContext: ctx, viewport: vp }).promise; return c;
}
const OCR_PROMPT = `This image is one page of a scanned Persian book. Write out the text of the page as clean text.
- Copy the words exactly as printed. Use the image to repair damage from a bad scan (broken or joined letters, missing dots), but do not reword, modernize or summarize anything.
- Use Persian letters (ی ک), the Persian comma «،» and a zero-width non-joiner (‌) where the book joins parts of a word such as «می‌شود».
- Leave out the running header at the top of the page and the page number.
- Put each paragraph on one line and leave a blank line between paragraphs. Join the lines of a paragraph, even when it continues from the previous page.
- Start a chapter or section title line with "# ". Put footnotes last, each line starting with "> ".
- If the page has no text (blank page, picture or cover), answer only: [empty]
Answer with the page text and nothing else.`;
async function ocrClaude(c) {
  const url = c.toDataURL('image/jpeg', .85);
  if (HOST && HOST.sample) { const r = await HOST.sample(OCR_PROMPT, { modelTier: 'default', images: [await (await fetch(url)).blob()] }); return r.text; }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': aiKey(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: AI_MODEL, max_tokens: 3000, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: url.split(',')[1] } }, { type: 'text', text: OCR_PROMPT }] }] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const er = new Error('api: ' + ((j.error && j.error.message) || r.status)); er.status = r.status; throw er; }
  return (j.content || []).map(x => x.text || '').join('');
}
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.appendChild(s); }); }
async function ocrTess(c) {
  if (!OCR.tess) OCR.tess = (async () => { if (!window.Tesseract) await loadScript(TESS_JS); return Tesseract.createWorker('fas'); })().catch(e => { OCR.tess = null; throw e; });
  const w = await OCR.tess; return (await w.recognize(c)).data.text;
}
const DIGITS = /[0-9۰-۹٠-٩]/;
function ocrNorm(s) {
  return s.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ۀ').replace(/[ٌٍ]/g, '')
    .replace(/\s*,\s*/g, '، ').replace(/\s*;\s*/g, '؛ ').replace(/\?/g, '؟')
    .replace(/([^\sا«(])[»ء](?=\s)/g, '$1،').replace(/(\S)\s+([،؛.:؟!])/g, '$1$2')
    .replace(/\u200c+/g, '\u200c').replace(/[ \t]+/g, ' ').trim();
}
function ocrBlocks(o) { // page texts -> text-mode blocks: ['h', page, text] or [page, text, page, text…]
  const nums = Object.keys(o.pages).map(Number).sort((x, y) => x - y), key = l => l.replace(/[0-9۰-۹٠-٩\s.\-]/g, '').slice(0, 12);
  const firsts = {}; nums.forEach(n => { const p = o.pages[n]; if (p.by !== 'claude') { const f = key((p.t.split('\n').find(l => l.trim()) || '')); firsts[f] = (firsts[f] || 0) + 1; } });
  const END = /[.!؟?:»)…]$/, out = []; let cur = null;
  const push = () => { if (cur) out.push(cur); cur = null; };
  for (const n of nums) {
    const p = o.pages[n]; let paras = [];
    if (p.by === 'claude') {
      if (/^\s*\[empty\]\s*$/.test(p.t)) continue;
      paras = p.t.split(/\n\s*\n|\n(?=#|>)/).map(x => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).map(x => /^#/.test(x) ? { h: ocrNorm(x.replace(/^#+\s*/, '')) } : ocrNorm(x.replace(/^>\s*/, '')));
    } else {
      const ls = p.t.split('\n').map(l => l.trim());
      while (ls.length && !ls[0]) ls.shift(); while (ls.length && !ls[ls.length - 1]) ls.pop();
      if (ls.length && ls[0].length < 60 && ((firsts[key(ls[0])] || 0) >= 4 && key(ls[0]).length >= 3 || DIGITS.test(ls[0]) && key(ls[0]).length < 30)) ls.shift();
      while (ls.length && (/^[0-9۰-۹٠-٩\s\-–.]*$/.test(ls[ls.length - 1]) || ls[ls.length - 1].length <= 2)) ls.pop();
      let buf = []; ls.concat('').forEach(l => { if (l) buf.push(l); else if (buf.length) { paras.push(ocrNorm(buf.join(' '))); buf = []; } });
      if ((paras.join('').match(/[\u0600-\u06FF]/g) || []).length < 40) continue;
      paras = paras.map(t => t.length < 45 && !END.test(t) && paras.length > 1 ? { h: t } : t);
    }
    paras.forEach((t, i) => {
      if (typeof t === 'object') { push(); out.push(['h', n, t.h]); return; }
      if (i === 0 && cur && !END.test(cur[cur.length - 1])) { cur.push(n, t); return; }
      push(); cur = [n, t];
    });
  }
  push(); return out;
}
async function ocrStart() {
  const b = R.b, o = (await ocrLoad(b.id)) || { pages: {} };
  let by = 'tess';
  if (aiReady()) {
    const left = R.n - Object.keys(o.pages).length, cost = Math.max(1, Math.round(left * .02));
    const msg = HOST && HOST.sample
      ? `برای متن تمیز، Claude هر ${fa(left)} صفحه را می‌خواند و غلط‌هایش را درست می‌کند. این کار از سهمیه استفاده Claude تو کم می‌کند. نسخه رایگان سریع‌تر است ولی غلط بیشتری دارد.`
      : `برای متن تمیز، Claude هر ${fa(left)} صفحه را می‌خواند و غلط‌هایش را درست می‌کند؛ با کلید API تو حدود ${fa(cost)} دلار هزینه دارد (هر صفحه حدود ۲ سنت). نسخه رایگان هزینه‌ای ندارد ولی غلط بیشتری دارد.`;
    const a = await ask(msg, { ok: 'با Claude (بهترین کیفیت)', alt: 'رایگان' });
    if (!a) return; by = a === true ? 'claude' : 'tess';
  }
  o.engine = by; o.done = false; await ocrSave(b.id, o); R.ocr = o;
  toast('ساختن متن تمیز شروع شد. از صفحه‌ای که هستی جلو می‌رود و هر صفحه که آماده شود، در حالت متن دیده می‌شود.');
  ocrRun(b);
}
async function ocrRun(b) {
  if (OCR.job) return;
  const o = R.ocr || (await ocrLoad(b.id)); if (!o) return;
  const job = OCR.job = { b, by: o.engine, done: Object.keys(o.pages).length }; bars();
  const order = []; for (let i = R.page; i <= R.n; i++) order.push(i); for (let i = 1; i < R.page; i++) order.push(i);
  let fails = 0, since = 0, shown = !!(R.text && R.text.length);
  const refresh = open => {
    R.text = ocrBlocks(o); if (!R.open || R.b !== b) return;
    if (open && R.text.length && R.mode !== 'text') { R.mode = 'text'; R.s.mode = 'text'; RE.dataset.mode = 'text'; }
    if (R.mode === 'text' && R.text.length) drawText(); bars();
  };
  const todo = order.filter(n => !o.pages[n]), conc = o.engine === 'claude' ? 3 : 1; // Claude reads three pages at a time
  for (let k = 0; k < todo.length; k += conc) {
    if (!R.open || R.b !== b) break;
    const batch = todo.slice(k, k + conc);
    const res = await Promise.allSettled(batch.map(async n => { const c = await ocrCanvas(n); return o.engine === 'claude' ? ocrClaude(c) : ocrTess(c); }));
    const bad = res.find(r => r.status === 'rejected');
    res.forEach((r, x) => { if (r.status === 'fulfilled') { o.pages[batch[x]] = { t: r.value, by: o.engine }; job.done++; since++; } });
    if (bad) {
      const e = bad.reason || {}; console.warn('ocr', e);
      if (e.status === 401 || e.status === 403) { toast('کلید Claude پذیرفته نشد. از تنظیمات بررسی کن.'); break; }
      if (e.message === 'offline') { toast('ابزار OCR بارگیری نشد. اینترنت را بررسی کن.'); break; }
      if (++fails >= 3) { toast('ساختن متن متوقف شد. بعداً دوباره «متن تمیز» را بزن.'); break; }
      await new Promise(r => setTimeout(r, 5000 * fails)); k -= conc; continue; // try the same pages again
    }
    fails = 0;
    if (!shown) { if (ocrBlocks(o).length) { shown = true; await ocrSave(b.id, o); refresh(true); } else bars(); continue; } // first text ready: open it
    if (since >= 6) { since = 0; await ocrSave(b.id, o); if (R.mode !== 'text' || !R.tv || R.tv.cur >= R.tv.views - 2) refresh(); else { R.text = ocrBlocks(o); bars(); } }
    else bars();
  }
  o.done = Object.keys(o.pages).length >= R.n || o.done; await ocrSave(b.id, o);
  OCR.job = null;
  if (R.open && R.b === b) { refresh(); if (o.done) toast('متن تمیز این کتاب کامل شد.'); }
}
function openTset() {
  $$('.tset', RE).forEach(x => x.remove());
  const S = DB.settings, pop = document.createElement('div'); pop.className = 'pop tset';
  pop.innerHTML = `<div class="row2"><span>قلم</span><span><button class="chip ${S.tfont !== 'vazir' ? 'on' : ''}" data-tfont="naskh" style="font-family:Naskh">نسخ</button> <button class="chip ${S.tfont === 'vazir' ? 'on' : ''}" data-tfont="vazir">وزیر</button></span></div>
    <div class="row2"><span>اندازه متن</span><span><button class="btn sm" data-r="fsz-" aria-label="کوچک‌تر">−</button> <b>${fa(S.tsize || 20)}</b> <button class="btn sm" data-r="fsz+" aria-label="بزرگ‌تر">+</button></span></div>
    <div class="row2"><span>فاصله خطوط</span><span><button class="btn sm" data-r="lh-" aria-label="کمتر">−</button> <b>${fa(S.tlh || 1.95)}</b> <button class="btn sm" data-r="lh+" aria-label="بیشتر">+</button></span></div>
    <div class="row2"><span>رنگ صفحه</span><button class="btn sm" data-r="theme">${ic('contrast')} روز / کاغذی / شب</button></div>`;
  $('.r-main', RE).appendChild(pop);
}
function searchHTML() {
  const q = R.srq.trim(); if (q.length < 2) return '<p class="hint">حداقل دو حرف بنویس.</p>';
  const nq = norm(q), res = [];
  for (const b of R.text) for (let i = b[0] === 'h' ? 1 : 0; i < b.length; i += 2) {
    const t = b[i + 1]; if (!norm(t).includes(nq)) continue;
    let at = t.indexOf(q); if (at < 0) at = Math.max(0, norm(t).indexOf(nq));
    res.push([b[i], (at > 45 ? '…' : '') + t.slice(Math.max(0, at - 45), at + q.length + 70) + '…']);
  }
  if (!res.length) return '<p class="hint">چیزی پیدا نشد. ممکن است در اسکن کتاب این کلمه کمی متفاوت خوانده شده باشد.</p>';
  return `<p class="hint">${fa(res.length)} نتیجه</p><ul class="marks">${res.slice(0, 150).map(([p, s]) => `<li><button class="pgn" data-page="${p}">ص ${fa(p)}</button><div class="txt">${esc(s)}</div></li>`).join('')}</ul>`;
}
const srDeb = debounce(() => { const r = $('#srres'); if (r) r.innerHTML = searchHTML(); }, 250);
function addTextHighlight(color) {
  const sel = R.pendingSel; $$('.selbar', RE).forEach(x => x.remove()); if (!sel) return;
  R.s.highlights.push({ page: sel.page, quote: sel.quote, color, note: '', t: 1, at: Date.now() });
  getSelection().removeAllRanges(); R.pendingSel = null; save(); drawText(R.tv.cur); if (R.panel) drawPanel(); toast('هایلایت شد');
}
RE.addEventListener('mouseup', () => setTimeout(() => {
  if (!R.open || R.mode !== 'text') return;
  const sel = getSelection(); $$('.selbar', RE).forEach(x => x.remove());
  if (!sel.rangeCount || sel.isCollapsed) return;
  const r = sel.getRangeAt(0), n = r.startContainer, span = (n.nodeType === 3 ? n.parentElement : n).closest('[data-p]');
  if (!span || !$('.tcol', RE).contains(span)) return;
  let q = sel.toString();
  if (!span.textContent.includes(q)) { const rr = document.createRange(); rr.setStart(r.startContainer, r.startOffset); rr.setEnd(span, span.childNodes.length); q = rr.toString(); } // keep it inside one page segment
  q = q.replace(/\s+/g, ' ').trim(); if (q.length < 2 || !span.textContent.replace(/\s+/g, ' ').includes(q)) return;
  R.pendingSel = { page: +span.dataset.p, quote: q };
  const rect = r.getBoundingClientRect(), m = $('.r-main', RE).getBoundingClientRect(), bar = document.createElement('div');
  bar.className = 'selbar'; bar.innerHTML = COLORS.map(c => `<button data-selcol="${c}" style="background:${c}" aria-label="هایلایت با این رنگ"></button>`).join('');
  bar.style.top = Math.min(m.height - 50, Math.max(4, rect.top - m.top - 46)) + 'px'; bar.style.left = Math.min(m.width - 160, Math.max(8, rect.left - m.left + rect.width / 2 - 70)) + 'px';
  $('.r-main', RE).appendChild(bar);
}, 0));

/* ---------- scanned books with two printed pages on one PDF page ---------- */
// Each screen page is {p: PDF page number, h: null (whole page) | 0 (first half in reading order) | 1 (second half)}.
async function buildMap(b) {
  const n = R.doc.numPages, firstTime = b.wide === undefined;
  if (firstTime) {
    const wide = [];
    for (let i = 1; i <= n; i += 25) {
      const nums = []; for (let k = i; k < Math.min(n + 1, i + 25); k++) nums.push(k);
      const res = await Promise.all(nums.map(k => R.doc.getPage(k).then(pg => { const v = pg.getViewport({ scale: 1 }); return v.width > v.height * 1.15; }).catch(() => false)));
      res.forEach((w, j) => { if (w) wide.push(nums[j]); });
    }
    b.wide = wide.length >= Math.max(3, n * 0.3) ? wide : [];
  }
  R.hasWide = b.wide.length > 0;
  const split = R.hasWide && b.split !== false, W = new Set(b.wide);
  R.map = [];
  for (let i = 1; i <= n; i++) { if (split && W.has(i)) R.map.push({ p: i, h: 0 }, { p: i, h: 1 }); else R.map.push({ p: i, h: null }); }
  R.n = R.map.length;
  if (firstTime && split) movePages(b, p => R.map.findIndex(m => m.p === p) + 1); // keep the reader's place after switching
}
function movePages(b, f) { // re-number saved places when the page layout changes
  const s = st(b.id), fx = p => Math.max(1, f(p) || 1);
  s.page = fx(s.page || 1); s.bookmarks.forEach(m => { m.page = fx(m.page); m.label = 'صفحه ' + fa(m.page); }); s.notes.forEach(m => m.page = fx(m.page));
  s.highlights.forEach(h => { if (h.t) return; const v = fx(h.page), m = R.map[v - 1]; if (m && m.h !== null) { const right = h.x + h.w / 2 >= .5, second = right === rtl() ? 0 : 1; h.page = v + second; h.x = Math.max(0, (h.x - (right ? .5 : 0)) * 2); h.w = Math.min(1, h.w * 2); } else h.page = v; });
  save();
}
const pdfOf = n => (R.map && R.map[n - 1]) || { p: n, h: null };
const halfSide = m => m.h === null ? null : ((m.h === 0) === rtl() ? 'R' : 'L'); // first half is the right one in a Persian book
function renderPage(pg, s, side) {
  const ratio = Math.min(3, Math.max(1.5, window.devicePixelRatio || 1));
  const key = pg.pageNumber + (side || '') + '@' + s.toFixed(4);
  if (R.cache.has(key)) return R.cache.get(key);
  const vp0 = pg.getViewport({ scale: s }); let r = ratio;
  if (vp0.width * vp0.height * r * r > 16e6) r = Math.sqrt(16e6 / (vp0.width * vp0.height));
  const full = pg.getViewport({ scale: s * r }), vp = side ? pg.getViewport({ scale: s * r, offsetX: side === 'R' ? -full.width / 2 : 0 }) : full, c = document.createElement('canvas');
  c.width = Math.floor(side ? full.width / 2 : full.width); c.height = Math.floor(vp.height);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  const pr = pg.render({ canvasContext: ctx, viewport: vp }).promise.then(() => c, e => { R.cache.delete(key); throw e; });
  R.cache.set(key, pr);
  if (R.cache.size > 14) R.cache.delete(R.cache.keys().next().value);
  return pr;
}
async function draw(dirn) {
  if (!R.doc) return;
  const tok = ++R.token, stage = $('.stage', RE), nums = visible();
  const ms = nums.map(pdfOf), pages = await Promise.all(ms.map(m => R.doc.getPage(m.p)));
  if (tok !== R.token) return;
  const vps = pages.map((p, i) => { const v = p.getViewport({ scale: 1 }); return ms[i].h === null ? v : { width: v.width / 2, height: v.height }; });
  const W = stage.clientWidth - 36, H = stage.clientHeight - 36;
  const tw = vps.reduce((a, v) => a + v.width, 0), mh = Math.max(...vps.map(v => v.height));
  const s = (DB.settings.fit === 'width' ? W / tw : Math.min(W / tw, H / mh)) * R.zoom;
  R.scale = s;
  const sp = document.createElement('div');
  sp.className = 'spread' + (nums.length > 1 ? ' two' : '') + (dirn ? ' turn-' + dirn : '');
  sp.dir = rtl() ? 'rtl' : 'ltr'; sp.style.setProperty('--d', rtl() ? -1 : 1);
  nums.forEach((n, i) => {
    const d = document.createElement('div'); d.className = 'pgx' + (R.hl ? ' hl-mode' : ''); d.dataset.p = n;
    d.style.width = Math.floor(vps[i].width * s) + 'px'; d.style.height = Math.floor(vps[i].height * s) + 'px';
    d.innerHTML = '<div class="ov"></div>'; sp.appendChild(d);
  });
  stage.innerHTML = ''; stage.appendChild(sp); stage.scrollTop = 0;
  overlays(); bars(); if (R.panel) drawPanel();
  for (let i = 0; i < pages.length; i++) {
    try { const c = await renderPage(pages[i], s, halfSide(ms[i])); if (tok !== R.token) return; const w = sp.children[i]; w.insertBefore(c, w.firstChild); }
    catch (e) { if (e && e.name !== 'RenderingCancelledException') console.warn(e); }
  }
  // prefetch neighbours so page turns feel instant
  const last = nums[nums.length - 1];
  [last + 1, last + 2, nums[0] - 1, nums[0] - 2].filter(n => n >= 1 && n <= R.n).forEach(n => { const m = pdfOf(n); R.doc.getPage(m.p).then(p => tok === R.token && renderPage(p, s, halfSide(m))).catch(() => {}); });
}
function overlays() {
  $$('.pgx', RE).forEach(w => {
    const p = +w.dataset.p, o = $('.ov', w);
    o.innerHTML = (R.s.bookmarks.some(m => m.page === p) ? '<div class="ribbon"></div>' : '') +
      R.s.highlights.map((h, i) => h.page === p && !h.t ? `<div class="hl ${h.note ? 'has-note' : ''}" data-hi="${i}" title="${esc(h.note || '')}" style="left:${h.x * 100}%;top:${h.y * 100}%;width:${h.w * 100}%;height:${h.h * 100}%;background:${h.color}"></div>` : '').join('');
  });
}
function toggleBookmark() {
  const p = visible()[0], i = R.s.bookmarks.findIndex(m => visible().includes(m.page));
  if (i >= 0) { R.s.bookmarks.splice(i, 1); toast('نشانک برداشته شد'); }
  else { R.s.bookmarks.push({ page: p, label: 'صفحه ' + fa(p), at: Date.now() }); toast('نشانک گذاشته شد'); }
  save(); overlays(); bars(); if (R.panel) drawPanel();
}
function drawPanel() {
  let pn = $('.panel', RE);
  if (!R.panel) { if (pn) pn.remove(); return; }
  if (!pn) { pn = document.createElement('aside'); pn.className = 'panel'; $('.r-main', RE).appendChild(pn); }
  const T = Object.assign({ toc: 'فهرست' }, R.text ? { sr: 'جستجو' } : {}, { bm: 'نشانک‌ها', hl: 'هایلایت‌ها', nt: 'یادداشت‌ها' });
  if (!T[R.ptab]) R.ptab = 'toc';
  const items = R.ptab === 'toc' || R.ptab === 'sr' ? null : marksOf(R.b.id, R.ptab);
  const toc = list => `<ul class="toc">${list.map((it, i) => `<li><button data-toc="${it._p}">${esc(it.title)}</button>${it.items && it.items.length ? toc(it.items) : ''}</li>`).join('')}</ul>`;
  let body;
  if (R.ptab === 'sr') body = `<input class="inp" id="srq" type="search" placeholder="جستجو در متن کتاب…" value="${esc(R.srq)}" style="width:100%;margin:6px 0 10px"><div id="srres">${searchHTML()}</div>`;
  else if (R.ptab === 'toc') {
    if (R.outline === null) body = '<p class="hint">در حال خواندن فهرست…</p>';
    else if (!R.outline.length) body = '<p class="hint">این PDF فهرست داخلی ندارد. از نوار پایین یا نشانک‌ها برای جابه‌جایی استفاده کن.</p>';
    else { R.tocMap = []; const tag = l => l.forEach(it => { it._p = R.tocMap.push(it) - 1; tag(it.items || []); }); tag(R.outline); body = toc(R.outline); }
  } else {
    body = (R.ptab === 'nt' ? `<label class="hint">یادداشت برای صفحه ${fa(visible()[0])}<textarea id="ntText" class="inp" style="width:100%;min-height:80px;margin-top:4px"></textarea></label><button class="btn sm primary" data-r="addnote" style="margin:6px 0 12px">افزودن یادداشت</button>` : '') +
      (items.length ? `<ul class="marks">${items.map(m => markLi(R.b.id, m)).join('')}</ul>` : `<p class="hint">${R.ptab === 'bm' ? 'با دکمه نشانک بالای صفحه، صفحه را علامت بزن.' : R.ptab === 'hl' ? (R.mode === 'text' ? 'بخشی از متن را انتخاب کن و رنگ را بزن.' : 'دکمه هایلایت را بزن و روی متن یک کادر بکش.') : 'هنوز یادداشتی نداری.'}</p>`);
  }
  pn.innerHTML = `<div class="ptabs">${Object.entries(T).map(([k, l]) => `<button data-ptab="${k}" class="${R.ptab === k ? 'on' : ''}">${l}</button>`).join('')}</div><div class="pbody">${body}</div>`;
}
async function tocGo(i) {
  const it = R.tocMap[i]; if (!it || !it.dest) return;
  try { const d = typeof it.dest === 'string' ? await R.doc.getDestination(it.dest) : it.dest; const idx = typeof d[0] === 'object' ? await R.doc.getPageIndex(d[0]) : d[0]; goto(R.map ? R.map.findIndex(m => m.p === idx + 1) + 1 : idx + 1, true); } catch (e) { toast('این مورد فهرست قابل رفتن نیست.'); }
}
function hlPopover(i, anchor) {
  const h = R.s.highlights[i]; $$('.pop', RE).forEach(p => p.remove());
  const pop = document.createElement('div'); pop.className = 'pop';
  const r = anchor.getBoundingClientRect(), m = $('.r-main', RE).getBoundingClientRect();
  pop.style.top = Math.min(r.bottom - m.top + 6, m.height - 190) + 'px'; pop.style.left = Math.max(8, Math.min(r.left - m.left, m.width - 280)) + 'px';
  pop.innerHTML = `<textarea placeholder="یادداشت روی این هایلایت…">${esc(h.note || '')}</textarea><div class="row2"><span class="colors">${COLORS.map(c => `<button data-hcol="${c}" class="${c === h.color ? 'on' : ''}" style="background:${c}" aria-label="رنگ"></button>`).join('')}</span><span><button class="btn sm ghost danger" data-hdel>حذف</button> <button class="btn sm primary" data-hsave>ذخیره</button></span></div>`;
  pop.dataset.hi = i; $('.r-main', RE).appendChild(pop); $('textarea', pop).focus();
}
function setupDrawing() { // highlight rectangles
  let start = null, draft = null, wrap = null;
  RE.addEventListener('pointerdown', e => {
    if (!R.hl) return; const o = e.target.closest('.ov'); if (!o || e.target.closest('.hl')) return;
    wrap = o; const r = o.getBoundingClientRect(); start = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    draft = document.createElement('div'); draft.className = 'hl draft'; draft.style.background = R.color; o.appendChild(draft); o.setPointerCapture(e.pointerId); e.preventDefault();
  });
  RE.addEventListener('pointermove', e => {
    if (!start) return; const r = wrap.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    Object.assign(draft.style, { left: Math.min(x, start.x) * 100 + '%', top: Math.min(y, start.y) * 100 + '%', width: Math.abs(x - start.x) * 100 + '%', height: Math.abs(y - start.y) * 100 + '%' });
    draft._r = { x: Math.min(x, start.x), y: Math.min(y, start.y), w: Math.abs(x - start.x), h: Math.abs(y - start.y) };
  });
  RE.addEventListener('pointerup', () => {
    if (!start) return; const rr = draft._r; start = null; draft.remove();
    if (rr && rr.w > .01 && rr.h > .005) { R.s.highlights.push(Object.assign({ page: +wrap.closest('.pgx').dataset.p, color: R.color, note: '', at: Date.now() }, rr)); save(); overlays(); if (R.panel) drawPanel(); }
  });
}
function readerAction(a, el) {
  const S = DB.settings;
  switch (a) {
    case 'close': closeReader(); break;
    case 'next': next(); break;
    case 'prev': prev(); break;
    case 'bm': toggleBookmark(); break;
    case 'hl': if (R.mode === 'text') { toast('بخشی از متن را با موس انتخاب کن تا هایلایت شود'); break; } R.hl = !R.hl; $$('.pgx', RE).forEach(w => w.classList.toggle('hl-mode', R.hl)); bars(); if (R.hl) toast('روی صفحه یک کادر بکش تا هایلایت شود'); break;
    case 'note': R.panel = true; R.ptab = 'nt'; drawPanel(); bars(); setTimeout(() => $('#ntText') && $('#ntText').focus(), 30); break;
    case 'addnote': { const t = $('#ntText').value.trim(); if (!t) return; R.s.notes.push({ page: visible()[0], text: t, at: Date.now() }); save(); drawPanel(); toast('یادداشت ذخیره شد'); break; }
    case 'panel': R.panel = !R.panel; drawPanel(); bars(); render(); break;
    case 'ocr': ocrStart(); break;
    case 'mode': R.mode = R.mode === 'text' ? 'pages' : 'text'; R.s.mode = R.mode; RE.dataset.mode = R.mode; R.hl = false; $$('.pop', RE).forEach(p => p.remove()); save(); bars(); render(); if (R.panel) drawPanel(); break;
    case 'tset': $('.tset', RE) ? $('.tset', RE).remove() : openTset(); break;
    case 'fsz+': case 'fsz-': S.tsize = Math.min(34, Math.max(14, (S.tsize || 20) + (a === 'fsz+' ? 2 : -2))); save(); drawText(); openTset(); break;
    case 'lh+': case 'lh-': S.tlh = Math.min(2.6, Math.max(1.4, +((S.tlh || 1.95) + (a === 'lh+' ? .15 : -.15)).toFixed(2))); save(); drawText(); openTset(); break;
    case 'zin': if (R.mode === 'text') return readerAction('fsz+'); R.zoom = Math.min(4, +(R.zoom * 1.2).toFixed(2)); draw(); break;
    case 'zout': if (R.mode === 'text') return readerAction('fsz-'); R.zoom = Math.max(.4, +(R.zoom / 1.2).toFixed(2)); draw(); break;
    case 'fit': S.fit = S.fit === 'width' ? 'page' : 'width'; R.zoom = 1; save(); draw(); break;
    case 'spread': S.spread = { auto: twoUp() ? 'single' : 'double', double: 'single', single: 'double' }[S.spread]; save(); draw(); toast(S.spread === 'double' ? 'نمایش دو صفحه‌ای' : 'نمایش تک‌صفحه‌ای'); break;
    case 'split': { const on = R.b.split === false, old = R.map.slice(); R.b.split = on; buildMap(R.b).then(() => {
        const f = v => { const m = old[v - 1]; return m ? Math.max(1, R.map.findIndex(x => x.p === m.p && (x.h === null || m.h === null || x.h === m.h)) + 1) : v; };
        const S2 = R.s; S2.page = f(S2.page || 1); S2.bookmarks.forEach(m => { m.page = f(m.page); m.label = 'صفحه ' + fa(m.page); }); S2.notes.forEach(m => m.page = f(m.page)); S2.highlights.forEach(h => { if (!h.t) h.page = f(h.page); });
        R.page = Math.min(R.n, Math.max(1, S2.page)); save(); R.cache.clear(); draw(); toast(on ? 'هر صفحه کتاب جدا نشان داده می‌شود' : 'صفحه‌ها مثل فایل اصلی نشان داده می‌شوند'); }); break; }
    case 'dir': R.b.dir = rtl() ? 'ltr' : 'rtl'; save(); R.cache.clear(); draw(); toast(rtl() ? 'ورق زدن راست به چپ (فارسی)' : 'ورق زدن چپ به راست (لاتین)'); break;
    case 'theme': S.rtheme = { day: 'sepia', sepia: 'night', night: 'day' }[S.rtheme] || 'day'; RE.className = S.rtheme === 'day' ? '' : S.rtheme; save(); break;
    case 'full': document.fullscreenElement ? document.exitFullscreen() : RE.requestFullscreen().catch(() => {}); break;
  }
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-book]'); if (!t) { if (e.target === ov) closeModal(); return; }
  const d = t.dataset;
  if (R.open && RE.contains(t)) {
    if (d.r) return readerAction(d.r, t);
    if (d.color) { R.color = d.color; bars(); return; }
    if (d.tfont) { DB.settings.tfont = d.tfont; save(); drawText(); openTset(); return; }
    if (d.selcol) return addTextHighlight(d.selcol);
    if (d.ptab) { R.ptab = d.ptab; drawPanel(); return; }
    if (d.toc) return tocGo(+d.toc);
    if (d.page) { goto(+d.page, true); if (innerWidth <= 1000 && R.panel) readerAction('panel'); return; }
    if (d.delmark) return delMark(d.delmark);
    const pop = t.closest('.pop');
    if (pop) { const h = R.s.highlights[+pop.dataset.hi];
      if (d.hcol) { h.color = d.hcol; $$('[data-hcol]', pop).forEach(b => b.classList.toggle('on', b === t)); }
      if (d.hsave) { h.note = $('textarea', pop).value.trim(); pop.remove(); }
      if (d.hdel) { R.s.highlights.splice(+pop.dataset.hi, 1); pop.remove(); }
      save(); repaint(); if (R.panel) drawPanel(); return; }
    return;
  }
  if (d.close !== undefined) return closeModal();
  if (d.read) { closeModal(); return openReader(d.read, +d.page || 0); }
  if (d.book) return openDetail(d.book);
  if (d.go) { closeModal(); return go(d.go); }
  if (d.filter) { const [k, ...v] = d.filter.split(':'); resetF(); Q = ''; $('#q').value = ''; F[k].add(v.join(':')); closeModal(); return go('browse'); }
  if (d.unfilter) { const [k, ...v] = d.unfilter.split(':'); F[k].delete(v.join(':')); return renderView(); }
  if (d.clear !== undefined) { resetF(); Q = ''; $('#q').value = ''; return renderView(); }
  if (d.shelf) { SHELF = d.shelf; return renderView(); }
  if (d.notet) { NOTE_T = d.notet; return renderView(); }
  if (d.newshelf !== undefined) { const n = await ask('نام قفسه جدید:', { input: true, ok: 'ساختن' }); if (!n || !n.trim()) return; const sh = { id: 's' + Date.now().toString(36), name: n.trim(), books: d.newshelf ? [d.newshelf] : [] }; DB.shelves.push(sh); save(); if (d.newshelf) refreshDetail(); else { SHELF = sh.id; renderView(); } return; }
  if (d.renshelf !== undefined) { const sh = DB.shelves.find(s => s.id === SHELF); const n = await ask('نام تازه قفسه:', { input: true, value: sh.name, ok: 'ذخیره' }); if (n && n.trim()) { sh.name = n.trim(); save(); renderView(); } return; }
  if (d.delshelf !== undefined) { if (await ask('این قفسه حذف شود؟ کتاب‌ها حذف نمی‌شوند.', { ok: 'حذف', danger: true })) { DB.shelves = DB.shelves.filter(s => s.id !== SHELF); SHELF = 'reading'; save(); renderView(); } return; }
  if (d.fav) { const s = st(d.fav); s.fav = !s.fav; save(); renderView(); return refreshDetail(); }
  if (d.edit) return openEdit(d.edit);
  if (d.remove) { const b = book(d.remove); if (!(await ask(`«${b.title}» از کتابخانه حذف شود؟ ${HOSTED ? '' : 'فایل PDF در پوشه پاک نمی‌شود.'}`, { ok: 'حذف', danger: true }))) return;
    DB.books = DB.books.filter(x => x !== b); if (b.source === 'folder') DB.ignored.push(b.file); if (b.source === 'idb') idbDel('blobs', b.id); if (/^b\d/.test(b.id)) DB.removed.push(b.id);
    DB.shelves.forEach(s => s.books = s.books.filter(x => x !== b.id)); save(); closeModal(); renderView(); return toast('حذف شد'); }
  if (d.delmark) return delMark(d.delmark);
  if (d.addgenre) { const i = $('#editForm [name=genres]'); const cur = split(i.value); if (!cur.includes(d.addgenre)) i.value = cur.concat(d.addgenre).join('، '); return; }
  if (d.coverpage) { const b = book(d.coverpage); try { const doc = await openPdf(await getBlob(b)); b.cover = await pageImage(doc, Math.min(doc.numPages, Math.max(1, +$('#coverPage').value || 1))); doc.destroy(); save(); renderView(); $('.form .thumb').innerHTML = coverInner(b); toast('جلد عوض شد'); } catch (er) { toast('برای این کار باید فایل در دسترس باشد (پوشه را متصل کن).'); } return; }
  if (d.coverimg) { const p = $('#pickImg'); p.dataset.id = d.coverimg; p.click(); return; }
  if (d.covergen) { const b = book(d.covergen); b.cover = null; b.needCover = false; save(); renderView(); $('.form .thumb').innerHTML = coverInner(b); return; }
  if (d.pickpdf !== undefined) { delete $('#pickPdf').dataset.attach; return $('#pickPdf').click(); }
  if (d.attach) { const p = $('#pickPdf'); p.dataset.attach = d.attach; p.multiple = false; return p.click(); }
  if (d.hideaway !== undefined) { DB.settings.hideAway = 1; save(); return renderBanner(); }
  if (d.savekey !== undefined) { const v = ($('#aiKey').value || '').trim(); if (!/^sk-ant-/.test(v)) return toast('کلید باید با sk-ant- شروع شود.'); try { localStorage.setItem(AI_KEY, v); } catch (er) { return toast('ذخیره نشد.'); } toast('کلید ذخیره شد. از این به بعد اطلاعات کتاب‌های تازه خودکار پیدا می‌شود.'); openSettings(); autoFillNew(); return; }
  if (d.delkey !== undefined) { try { localStorage.removeItem(AI_KEY); } catch (er) { } toast('کلید حذف شد'); return openSettings(); }
  if (d.autofill) { const b = book(d.autofill), btn = e.target.closest('button'); if (!aiReady()) { toast(HOSTED ? 'تکمیل خودکار در این دستگاه در دسترس نیست.' : 'برای تکمیل خودکار، اول کلید Claude را در تنظیمات وارد کن.'); if (!HOSTED) openSettings(); return; }
    let doc; try { doc = await openPdf(await getBlob(b)); } catch (er) { return HOSTED ? askAttach(b) : toast('فایل این کتاب در دسترس نیست.'); }
    btn.disabled = true; btn.innerHTML = ic('spark') + ' در حال خواندن کتاب…'; const how = await autoFill(b, doc, { force: true }); doc.destroy();
    if (how === 'ai') { toast('اطلاعات پیدا شد. بررسی کن و «ذخیره» را بزن.'); openEdit(b.id); } else { btn.disabled = false; refreshDetail(); } return; }
  if (d.connect !== undefined) { closeModal(); return connectFolder(); }
  if (d.reconnect !== undefined) return reconnect();
  if (d.rescan !== undefined) { const n = await scan(); closeModal(); return toast(n ? `${fa(n)} کتاب تازه اضافه شد` : 'کتاب تازه‌ای پیدا نشد'); }
  if (d.unignore) { DB.ignored.splice(+d.unignore, 1); save(); await scan(); return openSettings(); }
  if (d.export !== undefined) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(DB, null, 1)], { type: 'application/json' })); a.download = 'library-backup-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); return; }
  if (d.import !== undefined) return $('#pickJson').click();
});
function delMark(spec) {
  const [id, k, i] = spec.split(':'), s = st(id), arr = { bm: s.bookmarks, hl: s.highlights, nt: s.notes }[k];
  arr.splice(+i, 1); save();
  if (R.open) { repaint(); bars(); drawPanel(); } else { renderView(); refreshDetail(); }
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.facet) { F[t.dataset.facet][t.checked ? 'add' : 'delete'](t.value); return renderView(); }
  if (t.id === 'sort') { SORT = t.value; return renderView(); }
  if (t.id === 'dStatus') { st(DETAIL).status = t.value; if (t.value === 'done') st(DETAIL).lastRead = st(DETAIL).lastRead || Date.now(); save(); renderView(); return; }
  if (t.dataset.inshelf) { const sh = DB.shelves.find(s => s.id === t.dataset.inshelf); sh.books = sh.books.filter(x => x !== DETAIL); if (t.checked) sh.books.push(DETAIL); save(); return; }
  if (R.open && t.type === 'range') return goto(+t.value);
  if (R.open && t.classList.contains('pin')) return goto(+t.value, true);
});
document.addEventListener('input', e => { if (e.target.id === 'srq') { R.srq = e.target.value; srDeb(); return; } if (R.open && e.target.type === 'range') $('.pin', RE).value = e.target.value; });
$('#q').addEventListener('input', debounce(e => { Q = e.target.value.trim(); if (VIEW !== 'browse' && VIEW !== 'videos') go('browse'); else renderView(); }, 200));
$('#addBtn').onclick = openAdd;
$('#setBtn').onclick = openSettings;
$('#themeBtn').onclick = () => { DB.settings.theme = DB.settings.theme === 'dark' ? 'light' : 'dark'; applyTheme(); save(); };
function applyTheme() { document.documentElement.classList.toggle('dark', DB.settings.theme === 'dark'); $('#themeBtn').innerHTML = ic(DB.settings.theme === 'dark' ? 'sun' : 'moon'); }
$('#pickPdf').onchange = e => { const t = e.target, at = t.dataset.attach; delete t.dataset.attach; t.multiple = true; addFiles([...t.files], at); t.value = ''; };
$('#pickImg').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), w = 360, h = Math.round(img.height * w / img.width); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); const b = book(e.target.dataset.id); b.cover = c.toDataURL('image/jpeg', .85); b.needCover = false; save(); renderView(); const th = $('.form .thumb'); if (th) th.innerHTML = coverInner(b); e.target.value = ''; }; img.src = r.result; }; r.readAsDataURL(f); };
$('#pickJson').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (!Array.isArray(d.books)) throw 0; DB = Object.assign(fresh(), d, { updatedAt: Date.now() }); mergeBuiltin(); save(); applyTheme(); closeModal(); renderView(); toast('پشتیبان بازیابی شد'); } catch (er) { toast('این فایل پشتیبان معتبر نیست.'); } e.target.value = ''; };
$('#pickDir').onchange = async e => { // fallback when the folder API is missing
  const files = [...e.target.files].filter(f => /\.pdf$/i.test(f.name)); if (!files.length) return;
  sessionFiles = new Map(); files.forEach(f => { f._rel = f.webkitRelativePath.split('/').slice(1).join('/'); sessionFiles.set(pkey(f._rel), f); });
  renderBanner(); const n = await scan(); renderView(); makeCovers(); toast(n ? `${fa(n)} کتاب تازه پیدا شد` : 'پوشه باز شد');
};
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select')) { if (e.key === 'Escape') e.target.blur(); return; }
  if (!R.open) { if (e.key === 'Escape' && !ov.hidden) closeModal(); if (e.key === '/') { e.preventDefault(); $('#q').focus(); } return; }
  const k = e.key, r = rtl();
  if (k === 'ArrowLeft') r ? next() : prev();
  else if (k === 'ArrowRight') r ? prev() : next();
  else if (k === 'PageDown' || (k === ' ' && !e.shiftKey)) next();
  else if (k === 'PageUp' || (k === ' ' && e.shiftKey)) prev();
  else if (k === 'Home') goto(1); else if (k === 'End') goto(R.n);
  else if (k === '+' || k === '=') readerAction('zin'); else if (k === '-') readerAction('zout'); else if (k === '0') { R.zoom = 1; draw(); }
  else if (/^[bذ]$/i.test(k)) toggleBookmark(); else if (/^[hا]$/i.test(k)) readerAction('hl'); else if (/^[tف]$/i.test(k)) readerAction('panel'); else if (/^[fب]$/i.test(k)) readerAction('full');
  else if (k === 'Escape') { if ($('.pop', RE)) $('.pop', RE).remove(); else if (R.hl) readerAction('hl'); else if (R.panel) readerAction('panel'); else if (!document.fullscreenElement) closeReader(); }
  else return;
  e.preventDefault();
});
RE.addEventListener('click', e => { const h = e.target.closest('.hl,.th'); if (h && !h.classList.contains('draft')) hlPopover(+h.dataset.hi, h); });
let wheelT = 0;
RE.addEventListener('wheel', e => {
  if (!R.open || e.target.closest('.panel,.pop')) return;
  if (e.ctrlKey) { e.preventDefault(); readerAction(e.deltaY < 0 ? 'zin' : 'zout'); return; }
  const s = $('.stage', RE); if (s.scrollHeight > s.clientHeight + 2) return; // zoomed in: scroll normally
  e.preventDefault(); const now = Date.now(); if (now - wheelT < 350 || Math.abs(e.deltaY) < 8) return; wheelT = now; e.deltaY > 0 ? next() : prev();
}, { passive: false });
let touch = null;
RE.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !R.hl) touch = { x: e.clientX, y: e.clientY }; });
RE.addEventListener('pointerup', e => { if (!touch) return; const dx = e.clientX - touch.x, dy = e.clientY - touch.y; touch = null; if (Math.abs(dx) > 60 && Math.abs(dy) < 60) { (dx > 0) === rtl() ? next() : prev(); } });
window.addEventListener('resize', debounce(() => R.open && render(), 150));
let idleT; RE.addEventListener('mousemove', () => { RE.classList.remove('idle'); clearTimeout(idleT); if (document.fullscreenElement) idleT = setTimeout(() => RE.classList.add('idle'), 2500); });
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (['home', 'browse', 'shelves', 'notes', 'videos'].includes(v) && v !== VIEW) go(v); });
setupDrawing();

/* ---------- start ---------- */
(async function init() {
  $('#addBtn').innerHTML = ic('plus') + '<span>افزودن کتاب</span>'; $('#setBtn').innerHTML = ic('gear');
  try { await idbOpen(); DB = await idbGet('kv', 'data'); } catch (e) { console.warn('storage unavailable', e); }
  DB = DB ? Object.assign(fresh(), DB) : fresh();
  mergeBuiltin(); if (DB.settings.spreadV !== 2) { DB.settings.spread = 'single'; DB.settings.spreadV = 2; save(); } applyTheme();
  const h = location.hash.slice(1); if (['home', 'browse', 'shelves', 'notes', 'videos'].includes(h)) VIEW = h;
  renderView();
  LOCAL = await detectLocal();
  if (HOSTED) { renderBanner(); hostInit().then(() => renderBanner()); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { } return; }
  if (LOCAL) { renderBanner(); const n = await scan(); if (n) toast(`${fa(n)} کتاب تازه در پوشه پیدا شد`); await makeCovers(); autoFillNew(); return; }
  if (FS_API && idb) { try { dir = await idbGet('kv', 'dir'); if (dir) folderOK = await hasPerm(false); } catch (e) { dir = null; } }
  renderBanner();
  if (folderOK) { await loadMirror(); renderView(); await scan(); makeCovers(); }
})();
/* ---------- ویدیوها: YouTube videos shown inside the library (links only, nothing downloaded) ---------- */
const VCATS = new Map((window.VIDEO_CATS || []).map(c => [c[0], { code: c[0], name: c[1], about: c[2], color: c[3], icon: c[4] }]));
const VSRC = new Map((window.VIDEO_SOURCES || []).map(s => [s.id, s]));
const VIDS = (window.VIDEOS || []).map((v, i) => ({ id: v[0], title: v[1], secs: v[2], cat: v[3], src: v[4], order: i, year: typeof v[5] === 'number' ? v[5] : null, theme: typeof v[5] === 'string' ? v[5] : '' }));
const VTHEMES = window.VIDEO_THEMES || {};
// periods used to list a category from the oldest subject to the newest
const VERAS = [[-1e9, -3000, 'پیش از تاریخ'], [-3000, 0, 'دوران باستان، پیش از میلاد'], [0, 600, 'سده‌های نخست میلادی'], [600, 1500, 'سده‌های میانه'], [1500, 1800, 'سده‌های ۱۶ تا ۱۸ میلادی'], [1800, 1900, 'سده نوزدهم'], [1900, 1945, 'از ۱۹۰۰ تا پایان جنگ جهانی دوم'], [1945, 1979, 'از ۱۹۴۵ تا ۱۹۷۹'], [1979, 2000, 'از ۱۹۷۹ تا ۲۰۰۰'], [2000, 1e9, 'سده بیست‌ویکم و امروز']];
const vera = y => VERAS.find(e => y >= e[0] && y < e[1]);
const vyear = y => y == null ? '' : y <= -5000 ? `${fa(Math.round((2026 - y) / 1000))} هزار سال پیش` : y < 0 ? `${fa(-y)} پیش از میلاد` : y < 1000 ? `سال ${fa(y)}` : fa(y);
const VBYID = new Map(VIDS.map(v => [v.id, v]));
let VCAT = '', VSORT = 'time';

// watch state lives in its own small store so a playing video never rewrites the whole library
const VKEY = 'lib-videos';
let VS = {}; try { VS = JSON.parse(localStorage.getItem(VKEY) || '{}') || {}; } catch (e) { VS = {}; }
const vSaveNow = () => { try { localStorage.setItem(VKEY, JSON.stringify(VS)); } catch (e) { /* storage unavailable */ } };
let vSaveT = 0; const vSave = () => { clearTimeout(vSaveT); vSaveT = setTimeout(vSaveNow, 400); };
const vs = id => VS[id] || {};
const vset = (id, p) => { VS[id] = Object.assign({}, VS[id], p); vSave(); };

const VI = {
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  scroll: '<path d="M7 4h11a3 3 0 0 1 0 6h-3v8a3 3 0 0 1-3 3H6a3 3 0 0 1 0-6h3V7a3 3 0 0 0-3-3"/><path d="M12 10h3"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h13l-3 4 3 4H5"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  column: '<path d="M3 9l9-5 9 5"/><path d="M4 9h16M6 9v9M10 9v9M14 9v9M18 9v9M3 20h18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.8l-5.5 2.9 1.2-6.1L3.2 9.4l6.1-.8z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.2 3.2 14.8 0 18M12 3c-3.2 3.2-3.2 14.8 0 18"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.4-1-1.6-1.7-3-1.7-1.7 0-3 .9-3 2.2 0 2.9 6 1.5 6 4.6 0 1.3-1.3 2.2-3 2.2-1.5 0-2.7-.7-3.1-1.8M12 6v1.5M12 16.5V18"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/><path d="M8 7h8"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
  later: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  out: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  back: '<path d="M9 6l6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const vic = (n, cls = '') => `<svg class="vi ${cls}" viewBox="0 0 24 24" aria-hidden="true">${VI[n] || ''}</svg>`;
const p2 = n => String(n).padStart(2, '0');
const vdur = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return fa(h ? `${h}:${p2(m)}:${p2(x)}` : `${m}:${p2(x)}`); };
const vhours = list => { const h = list.reduce((a, v) => a + v.secs, 0) / 3600; return fa(h >= 10 ? Math.round(h) : h.toFixed(1)).replace('.', '٫'); };
const vpct = v => { const s = vs(v.id); if (s.done) return 100; return s.t ? Math.min(99, Math.max(1, Math.round(s.t / v.secs * 100))) : 0; };
const vurl = (v, t) => `https://www.youtube.com/watch?v=${v.id}${t ? `&t=${t}s` : ''}`;
const vimg = (id, q) => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
const vcat = v => VCATS.get(v.cat) || { name: '', color: '#777', icon: 'globe', about: '' };
const vNorm = s => String(s || '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u064b-\u065f]/g, '').toLowerCase();

function vthumb(v, q = 'mqdefault') {
  const c = vcat(v);
  if (HOSTED) return `<div class="vph" style="--c:${c.color}">${vic(c.icon)}</div>`; // pages on claude.ai cannot load YouTube pictures
  return `<img loading="lazy" decoding="async" src="${vimg(v.id, q)}" alt="">`;
}
function vcard(v, wide) {
  const s = vs(v.id), p = vpct(v), c = vcat(v);
  const inner = `<span class="vthumb" style="--c:${c.color}">${vthumb(v)}<span class="vdur">${vdur(v.secs)}</span>${v.year != null ? `<span class="vyear">${vyear(v.year)}</span>` : ''}${s.done ? `<span class="vdone">${vic('check')} دیده‌شده</span>` : ''}${p && p < 100 ? `<span class="vprog"><i style="width:${p}%"></i></span>` : ''}<span class="vplay">${vic('play')}</span></span><span class="vt">${esc(v.title)}</span><span class="vm"><i style="background:${c.color}"></i>${esc(c.name)}${s.later ? ` · ${vic('later')}` : ''}</span>`;
  return HOSTED ? `<a class="vcard${wide ? ' wide' : ''}" href="${vurl(v, s.done ? 0 : s.t)}" target="_blank" rel="noopener" data-vopen="${v.id}">${inner}</a>`
    : `<button class="vcard${wide ? ' wide' : ''}" data-vplay="${v.id}" title="${esc(v.title)}">${inner}</button>`;
}
const vrow = (title, list, cat, note) => !list.length ? '' : `<section class="sec vsec"><div class="sec-h"><h2>${cat ? `<i class="vbar" style="background:${VCATS.get(cat).color}"></i>` : ''}${esc(title)}${note ? `<small>${note}</small>` : ''}</h2>${cat ? `<button class="more" data-vcat="${cat}">همه ${fa(VIDS.filter(v => v.cat === cat).length)} ویدیو</button>` : ''}</div><div class="vrow">${list.map(v => vcard(v)).join('')}</div></section>`;

function viewVideos() {
  if (!VIDS.length) return '<p class="hint">هنوز ویدیویی اضافه نشده.</p>';
  const q = (typeof Q === 'string' ? Q : '').trim();
  if (q) {
    const words = vNorm(q).split(/\s+/).filter(Boolean);
    const hits = VIDS.filter(v => { const h = vNorm(v.title + ' ' + vcat(v).name); return words.every(w => h.includes(w)); });
    return `<div class="vtool"><h2 class="vh2">${fa(hits.length)} ویدیو برای «${esc(q)}»</h2><button class="btn sm" data-vclear>پاک کردن جستجو</button></div><div class="vgrid">${hits.map(v => vcard(v)).join('')}</div>`;
  }
  return VCAT ? vCategory(VCAT) : vHome();
}
function vHome() {
  const now = VIDS.filter(v => { const s = vs(v.id); return s.at && !s.done && (s.t || 0) > 20; }).sort((a, b) => vs(b.id).at - vs(a.id).at);
  const later = VIDS.filter(v => vs(v.id).later && !vs(v.id).done).sort((a, b) => (vs(b.id).laterAt || 0) - (vs(a.id).laterAt || 0));
  const feat = now[0] || VIDS[0], fc = vcat(feat), fs = vs(feat.id), src = VSRC.get(feat.src) || {};
  const seen = VIDS.filter(v => vs(v.id).done).length;
  const hero = `<section class="vhero" style="--c:${fc.color}">
    ${HOSTED ? '' : `<div class="vhero-bg" style="background-image:url('${vimg(feat.id, 'hqdefault')}')"></div>`}
    ${HOSTED ? `<a class="vhero-shot" href="${vurl(feat, fs.t)}" target="_blank" rel="noopener" data-vopen="${feat.id}">` : `<button class="vhero-shot" data-vplay="${feat.id}" aria-label="پخش ${esc(feat.title)}">`}
      ${HOSTED ? `<div class="vph big" style="--c:${fc.color}">${vic(fc.icon)}</div>` : `<img src="${vimg(feat.id, 'maxresdefault')}" alt="" data-vfallback="${vimg(feat.id, 'hqdefault')}">`}
      <span class="vbig">${vic('play')}</span>${vpct(feat) && vpct(feat) < 100 ? `<span class="vprog"><i style="width:${vpct(feat)}%"></i></span>` : ''}
    ${HOSTED ? '</a>' : '</button>'}
    <div class="vhero-txt">
      <div class="vkick"><span class="vlogo">B+</span>${esc(src.name || '')} · ${esc(src.host || '')}</div>
      <div class="vlabel">${now[0] ? 'ادامه تماشا' : 'تازه‌ترین ویدیو'}</div>
      <h1>${esc(feat.title)}</h1>
      <div class="vmeta"><span>${vdur(feat.secs)}</span><button class="vtag" data-vcat="${feat.cat}" style="--c:${fc.color}">${esc(fc.name)}</button></div>
      <div class="btns">${HOSTED ? `<a class="btn primary" href="${vurl(feat, fs.t)}" target="_blank" rel="noopener" data-vopen="${feat.id}">${vic('play')} پخش در یوتیوب</a>` : `<button class="btn primary" data-vplay="${feat.id}">${vic('play')} ${now[0] ? 'ادامه پخش' : 'پخش'}</button>`}
        <button class="btn" data-vlater="${feat.id}">${vic('later')} ${fs.later ? 'در فهرست بعداً' : 'بعداً می‌بینم'}</button></div>
      <div class="vstats"><span><b>${fa(VIDS.length)}</b> ویدیو</span><span><b>${vhours(VIDS)}</b> ساعت</span><span><b>${fa(seen)}</b> دیده‌شده</span><a href="${esc(src.url || '#')}" target="_blank" rel="noopener">کانال در یوتیوب ${vic('out')}</a></div>
    </div></section>`;
  const tiles = `<section class="sec"><div class="sec-h"><h2>دسته‌ها</h2></div><div class="vtiles">${[...VCATS.values()].map(c => {
    const l = VIDS.filter(v => v.cat === c.code), d = l.filter(v => vs(v.id).done).length;
    return `<button class="vtile" data-vcat="${c.code}" style="--c:${c.color}"><span class="vtile-ic">${vic(c.icon)}</span><b>${esc(c.name)}</b><small>${esc(c.about)}</small><span class="vtile-n">${fa(l.length)} ویدیو · ${vhours(l)} ساعت${d ? ` · ${fa(d)} دیده‌شده` : ''}</span><span class="vtile-bar"><i style="width:${l.length ? Math.round(d / l.length * 100) : 0}%"></i></span></button>`;
  }).join('')}</div></section>`;
  let h = hero + vrow('ادامه تماشا', now.slice(1, 20)) + vrow('بعداً می‌بینم', later.slice(0, 20)) + tiles + vrow('تازه‌ترین‌ها', VIDS.slice(0, 16));
  [...VCATS.values()].forEach(c => { h += vrow(c.name, VIDS.filter(v => v.cat === c.code && v.secs >= 180).slice(0, 14), c.code); });
  return h;
}
const VSORTS = { new: (a, b) => a.order - b.order, old: (a, b) => b.order - a.order, long: (a, b) => b.secs - a.secs, short: (a, b) => a.secs - b.secs };
function vCategory(code) {
  const c = VCATS.get(code); if (!c) { VCAT = ''; return vHome(); }
  let list = VIDS.filter(v => v.cat === code);
  const all = list.length, d = list.filter(v => vs(v.id).done).length;
  let body;
  if (VSORT === 'time') body = vTimeline(list);
  else { list = VSORT === 'unseen' ? list.filter(v => !vs(v.id).done).sort(VSORTS.new) : list.slice().sort(VSORTS[VSORT] || VSORTS.new); body = `<div class="vgrid">${list.map(v => vcard(v)).join('') || '<p class="hint">همه ویدیوهای این دسته را دیده‌ای.</p>'}</div>`; }
  const sorts = [['time', 'به ترتیب زمان'], ['new', 'تازه‌ترین'], ['old', 'قدیمی‌ترین'], ['long', 'طولانی‌ترین'], ['short', 'کوتاه‌ترین'], ['unseen', 'ندیده‌ها']];
  const others = [...VCATS.values()].map(x => `<button class="chip ${x.code === code ? 'on' : ''}" data-vcat="${x.code}">${esc(x.name)}</button>`).join('');
  return `<section class="vcathead" style="--c:${c.color}"><button class="vback" data-vcat="">${vic('back')} همه ویدیوها</button><span class="vcat-ic">${vic(c.icon)}</span><div><h1>${esc(c.name)}</h1><p>${esc(c.about)}</p><div class="vcat-n">${fa(all)} ویدیو · ${vhours(VIDS.filter(v => v.cat === code))} ساعت · ${fa(d)} دیده‌شده</div></div></section>
  <div class="chips vcats">${others}</div>
  <div class="vtool"><div class="chips">${sorts.map(([k, l]) => `<button class="chip ${VSORT === k ? 'on' : ''}" data-vsort="${k}">${l}</button>`).join('')}</div></div>
  <div style="--c:${c.color}">${body}</div>`;
}
function vTimeline(list) { // oldest subject first, then the videos that are not about one period, by subject
  const dated = list.filter(v => v.year != null).sort((a, b) => a.year - b.year || a.order - b.order);
  let h = '';
  if (dated.length) {
    h += '<div class="vtimeline">';
    VERAS.forEach(e => { const l = dated.filter(v => v.year >= e[0] && v.year < e[1]); if (!l.length) return;
      h += `<section class="vera"><div class="vera-h"><span class="vera-dot"></span><h3>${e[2]}</h3><small>${fa(l.length)} ویدیو</small></div><div class="vgrid">${l.map(v => vcard(v)).join('')}</div></section>`; });
    h += '</div>';
  }
  const tk = Object.keys(VTHEMES), themes = [...new Set(list.filter(v => v.year == null).map(v => v.theme || 'gen'))].sort((x, y) => (tk.indexOf(x) + 99) % 99 - (tk.indexOf(y) + 99) % 99);
  themes.forEach(t => { const l = list.filter(v => v.year == null && (v.theme || 'gen') === t).sort(VSORTS.new);
    h += `<section class="vsub"><div class="sec-h"><h2>${esc(VTHEMES[t] || 'موضوع‌های دیگر')}<small>${fa(l.length)} ویدیو</small></h2></div><div class="vgrid">${l.map(v => vcard(v)).join('')}</div></section>`; });
  return h;
}

/* ----- player: plays inside the library through a small helper on this computer (YouTube refuses pages opened from a file) ----- */
let YTP = null, ytApi = null, vCur = null, vTick = 0, vHello = false;
const VHELPER = 'http://localhost:43117/player.html';
try { localStorage.removeItem('lib-yt-popup'); } catch (e) { }
function loadYtApi() {
  if (ytApi) return ytApi;
  ytApi = new Promise((ok, no) => {
    if (window.YT && window.YT.Player) return ok();
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (prev) prev(); ok(); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytApi = null; no(new Error('offline')); };
    document.head.appendChild(s); setTimeout(() => no(new Error('timeout')), 12000);
  });
  return ytApi;
}
function vPopup(v, t) {
  vset(v.id, { at: Date.now() });
  const w = window.open(vurl(v, t), 'my-library-youtube', 'popup=yes,width=1200,height=740');
  if (!w) toast('پنجره یوتیوب باز نشد. اجازه پنجره بازشو را بده.');
}
function vEnsurePlayer() {
  let el = document.getElementById('vplayer'); if (el) return el;
  el = document.createElement('div'); el.id = 'vplayer'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  document.body.appendChild(el); return el;
}
function vPlayerHtml(v) {
  const c = vcat(v), s = vs(v.id);
  const pool = VIDS.filter(x => x.cat === v.cat && x.id !== v.id && !vs(x.id).done && x.secs >= 180);
  const next = (v.year != null ? pool.filter(x => x.year != null && x.year >= v.year).sort((a, b) => a.year - b.year) : pool.filter(x => x.theme === v.theme)).concat(pool).filter((x, i, arr) => arr.indexOf(x) === i).slice(0, 10);
  return `<div class="vp" style="--c:${c.color}">
    <button class="vp-x" data-vclose aria-label="بستن">${vic('x')}</button>
    <div class="vp-main"><div class="vp-frame"><div id="vpf"></div><div class="vp-fail" hidden></div></div>
      <div class="vp-info"><div class="vlabel">${esc(c.name)} · ${vdur(v.secs)}${v.year != null ? ' · ' + vyear(v.year) : ''}</div><h2>${esc(v.title)}</h2>
        <div class="btns"><button class="btn ${s.done ? 'primary' : ''}" data-vdone="${v.id}">${vic('check')} ${s.done ? 'دیده‌شده' : 'دیدم'}</button>
        <button class="btn" data-vlater="${v.id}">${vic('later')} ${s.later ? 'در فهرست بعداً' : 'بعداً می‌بینم'}</button>
        <button class="btn ghost" data-vpop="${v.id}">${vic('out')} پخش در پنجره یوتیوب</button></div></div></div>
    <aside class="vp-next"><h3>بعدی در «${esc(c.name)}»</h3>${next.map(x => `<button class="vp-item" data-vplay="${x.id}"><span class="vthumb" style="--c:${c.color}">${vthumb(x)}<span class="vdur">${vdur(x.secs)}</span></span><span>${esc(x.title)}${x.year != null ? `<small>${vyear(x.year)}</small>` : ''}</span></button>`).join('') || '<p class="hint">ویدیوی دیگری در این دسته نمانده.</p>'}</aside></div>`;
}
async function vPlay(id) {
  const v = VBYID.get(id); if (!v) return;
  const s = vs(id), start = s.done ? 0 : Math.max(0, (s.t || 0) - 5);
  vStop(); vCur = v; vset(id, { at: Date.now() });
  const el = vEnsurePlayer(); el.innerHTML = vPlayerHtml(v); el.hidden = false; document.body.classList.add('vp-open');
  if (location.protocol === 'file:') { // the library app on this computer
    vHello = false;
    $('#vpf').innerHTML = `<iframe src="${VHELPER}?v=${encodeURIComponent(id)}&t=${start}" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    setTimeout(() => { if (!vHello && vCur === v) vFail(v, start, 'nohelper'); }, 6000);
    return;
  }
  try { await loadYtApi(); } catch (e) { return vFail(v, start, 'offline'); }
  if (vCur !== v) return;
  YTP = new YT.Player('vpf', {
    videoId: id, width: '100%', height: '100%',
    playerVars: { autoplay: 1, rel: 0, start, playsinline: 1, hl: 'fa' },
    events: {
      onReady: e => { try { e.target.playVideo(); } catch (er) { } },
      onStateChange: e => { if (e.data === 0) { vset(id, { done: true, t: 0 }); vMarkButtons(v); } },
      onError: e => vFail(v, start, e.data)
    }
  });
  clearInterval(vTick);
  vTick = setInterval(() => { if (!YTP || !YTP.getCurrentTime || vCur !== v) return; const t = Math.floor(YTP.getCurrentTime() || 0); if (t > 5) vset(id, Object.assign({ t }, t > v.secs * 0.92 ? { done: true } : {})); }, 5000);
}
window.addEventListener('message', e => { // news from the helper's player
  const d = e.data; if (!d || !d.libyt || !vCur || d.id !== vCur.id) return;
  if (d.ev === 'hello' || d.ev === 'ready') vHello = true;
  if (d.ev === 'time' && d.t > 5) { const t = Math.floor(d.t); vset(vCur.id, Object.assign({ t }, t > vCur.secs * 0.92 ? { done: true } : {})); }
  if (d.ev === 'state' && d.s === 0) { vset(vCur.id, { done: true, t: 0 }); vMarkButtons(vCur); }
  if (d.ev === 'error') { vHello = true; vFail(vCur, Math.max(0, (vs(vCur.id).t || 0) - 5), d.code); }
});
function vFail(v, start, why) {
  if (vCur !== v) return;
  const f = document.querySelector('.vp-fail'); if (!f) return;
  const msg = why === 'nohelper' ? 'پخش‌کننده کتابخانه روشن نیست. یک بار «Install My Library» را در پوشه Books اجرا کن و از آن به بعد کتابخانه را با میانبر «My Library» باز کن.'
    : why === 'offline' ? 'به یوتیوب وصل نشد. اینترنت را بررسی کن.'
    : why === 150 || why === 101 ? 'صاحب این ویدیو پخش آن را بیرون از یوتیوب بسته است.'
    : 'یوتیوب پخش این ویدیو را اینجا نپذیرفت.';
  f.hidden = false;
  f.innerHTML = `<div>${vic('out', 'big')}<p>${msg}</p><button class="btn primary" data-vpop="${v.id}">پخش در پنجره یوتیوب</button></div>`;
}
function vMarkButtons(v) { const el = document.getElementById('vplayer'); if (!el || el.hidden || vCur !== v) return; const s = vs(v.id); const b = el.querySelector('[data-vdone]'); if (b) { b.classList.toggle('primary', !!s.done); b.innerHTML = vic('check') + (s.done ? ' دیده‌شده' : ' دیدم'); } const l = el.querySelector('.vp-info [data-vlater]'); if (l) l.innerHTML = vic('later') + (s.later ? ' در فهرست بعداً' : ' بعداً می‌بینم'); }
function vStop() {
  clearInterval(vTick);
  if (YTP && vCur) { try { const t = Math.floor(YTP.getCurrentTime() || 0); if (t > 5 && !vs(vCur.id).done) vset(vCur.id, { t }); } catch (e) { } }
  try { YTP && YTP.destroy && YTP.destroy(); } catch (e) { }
  YTP = null; vCur = null;
}
function vClose() { vStop(); vSaveNow(); const el = document.getElementById('vplayer'); if (el) { el.hidden = true; el.innerHTML = ''; } document.body.classList.remove('vp-open'); if (VIEW === 'videos') renderView(); }

document.addEventListener('click', e => {
  const t = e.target.closest('[data-vplay],[data-vcat],[data-vsort],[data-vlater],[data-vdone],[data-vpop],[data-vclose],[data-vopen],[data-vclear]');
  if (!t) { const pl = document.getElementById('vplayer'); if (pl && !pl.hidden && e.target === pl) vClose(); return; }
  const d = t.dataset;
  if (d.vopen !== undefined) { vset(d.vopen, { at: Date.now() }); return; } // a link to YouTube (phone version): let it open
  e.preventDefault(); e.stopPropagation();
  if (d.vplay) return vPlay(d.vplay);
  if (d.vpop) { const v = VBYID.get(d.vpop); if (v) { const s = vs(v.id); vStop(); const el = document.getElementById('vplayer'); if (el && !el.hidden) vClose(); vPopup(v, s.done ? 0 : s.t); } return; }
  if (d.vclose !== undefined) return vClose();
  if (d.vclear !== undefined) { Q = ''; $('#q').value = ''; return renderView(); }
  if (d.vcat !== undefined) { VCAT = d.vcat; VSORT = 'time'; if (VIEW !== 'videos') { go('videos'); } else { renderView(); window.scrollTo(0, 0); } return; }
  if (d.vsort) { VSORT = d.vsort; return renderView(); }
  if (d.vlater) { const s = vs(d.vlater); vset(d.vlater, { later: !s.later, laterAt: Date.now() }); toast(s.later ? 'از فهرست «بعداً می‌بینم» برداشته شد' : 'به «بعداً می‌بینم» اضافه شد'); vMarkButtons(VBYID.get(d.vlater)); const pl = document.getElementById('vplayer'); if (VIEW === 'videos' && (!pl || pl.hidden)) renderView(); return; }
  if (d.vdone) { const s = vs(d.vdone); vset(d.vdone, { done: !s.done, t: 0 }); vMarkButtons(VBYID.get(d.vdone)); return; }
}, true);
document.addEventListener('keydown', e => { const el = document.getElementById('vplayer'); if (el && !el.hidden && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); vClose(); } }, true);
document.addEventListener('load', e => { const i = e.target; if (i && i.tagName === 'IMG' && i.dataset.vfallback && i.naturalWidth && i.naturalWidth <= 120) i.src = i.dataset.vfallback; }, true);
document.addEventListener('error', e => { const i = e.target; if (i && i.tagName === 'IMG' && i.dataset.vfallback && i.src !== i.dataset.vfallback) i.src = i.dataset.vfallback; }, true);
window.addEventListener('pagehide', () => { vStop(); vSaveNow(); });

window.__lib = { get DB() { return DB; }, get VS() { return VS; }, get VIEW() { return VIEW; }, R, openReader, scan }; // for debugging in the console
})();
