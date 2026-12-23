/* Rowerowa wyprawa – silnik v2
   Swiaty rejestruja sie przez Rowerek.registerWorld({...}); opis formatu: ROZBUDOWA.md */
(() => {
'use strict';
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const nowS = () => performance.now() / 1000;

const RW = 1.5;                       // half road width, meters
const SEG = 1, DRAWN = 230, CAM_BACK = 3.4, CAM_H = 1.6, STAR_EVERY = 15;
const R = window.Rowerek = { version: '2.0', RW, worlds: {}, order: [], drivers: {}, sprites: {}, _ev: {} };
R.on = (ev, fn) => { (R._ev[ev] = R._ev[ev] || []).push(fn); };
function emit(ev, data) { const l = R._ev[ev]; if (!l) return; for (const fn of l) { try { fn(data); } catch (e) { console.error(e); } } }

/* ================= storage & settings ================= */
const store = {
  get(k, d) { try { const v = localStorage.getItem('rowerek.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('rowerek.' + k, JSON.stringify(v)); } catch (e) {} }
};
const DEFAULTS = {
  name: '', circ: 1270, ratio: 1.75, maxKmh: 35, boost: 50, sound: true, music: true, voice: true, recKmh: 12, world: 'las', milestone: 250,
  collect: 'litery', words: 'TA-TA KU-BA\nMA-MA O-LA', letterGap: 20,
  wordsSrc: 'plansza',  // 06.12.2026: 'plansza' = slowa planszy (pole slowa w swiat.js), gdy plansza je ma; 'wlasne' = zawsze te z pola tekstowego
  pakiet: {},           // 10.12.2026: wybrany pakiet nauki osobno dla kazdej planszy, { 'dzungla-2d5': 'rozszerzony' }
  poziom: 3             // 11.12.2026: poziom liczenia (pakiety Liczenie i Liczby): 3 = do trzech, 5 = do pieciu, 10 = do dziesieciu
};
const settings = Object.assign({}, DEFAULTS, store.get('settings', {}));
if (!settings.pakiet || typeof settings.pakiet !== 'object') settings.pakiet = {};
if (settings.circ === 1200) settings.circ = 1270;   // stary domyslny obwod; KUbikes 16 (Kenda 16 x 1,75, os 20,5 cm nad podloga) ma ok. 1270 mm, zebatki 28/16
const totals = Object.assign({ km: 0, best: 0, rides: 0, words: 0 }, store.get('totals', {}));
const saveSettings = () => store.set('settings', settings);
R.settings = settings;
/* 22.12.2026 (Jakub): KA-JE-TAN nie jest juz slowem w grze. Zapisane wlasne slowa traca te linie; pozostale zostaja bez zmian. */
if (typeof settings.words === 'string' && settings.words.split('\n').some((l) => l.trim().toUpperCase() === 'KA-JE-TAN'))
  settings.words = settings.words.split('\n').filter((l) => l.trim().toUpperCase() !== 'KA-JE-TAN').join('\n');
/* 22.12.2026 (Jakub): imie dziecka, ktore jedzie. Rodzic wpisuje je na starcie; na ekranie jest "Pedałuj, Zosia!" i "Brawo, Zosia!".
   23.12 (Jakub): imion nie czytamy i nie ukladamy z liter ani sylab (nie nagramy wszystkich, a glos przegladarki sie nie nadaje),
   wiec imie jest tylko napisem, a pierwsze slowo to zawsze KA-JO. Imie zostaje tylko na tym urzadzeniu (localStorage rowerek.dziecko), przycisk "Następne dziecko" je czysci.
   Stare pole settings.name ("Imię rowerzysty" w Ustawieniach) nie jest juz uzywane. */
let child = String(store.get('dziecko', '') || '').slice(0, 24);
function childName() {                              // 'zosia' -> 'Zosia', 'Anna-Maria' zostaje; wpis z 22.12 z podzialem na sylaby 'ZO-SIA' -> 'Zosia'
  let s = child.replace(/[^\p{L}\s'-]/gu, '').replace(/\s*-+\s*/g, '-').replace(/\s+/g, ' ').replace(/^[-\s]+|[-\s]+$/g, '');
  if (s.length > 1 && s === s.toLocaleUpperCase('pl-PL')) s = s.replace(/-/g, '').toLocaleLowerCase('pl-PL');
  return s.replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase('pl-PL'));
}
function setChild(v) {
  child = String(v || '').slice(0, 24);
  try { if (child.trim()) localStorage.setItem('rowerek.dziecko', JSON.stringify(child)); else localStorage.removeItem('rowerek.dziecko'); } catch (e) {}
}
R.child = () => ({ wpis: child, imie: childName() });
/* wersja na stronie (holaolastories.com): narzedzia/zbuduj_strone.py wstawia window.ROWEREK_WEB przed silnikiem.
   lazy: grafiki planszy wczytuja sie dopiero po jej wybraniu; thumbs: gotowe miniatury kart; auto: rozdzielczosc pod moc komputera;
   worlds: lista id plansz pokazywanych na stronie (inne swiaty sie nie rejestruja).
   Bez ROWEREK_WEB (START.bat, localhost) wszystko dziala jak dotad. */
const WEB = window.ROWEREK_WEB || null;
R.web = WEB;

/* ================= formatting ================= */
const fmt1 = (x) => x.toLocaleString('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
function fmtDist(m) { return m < 1000 ? Math.floor(m) + ' m' : fmt1(m / 1000) + ' km'; }
/* 03.12.2026: trasa calej sesji (wszystkie jazdy od otwarcia gry w tej karcie; przetrwa odswiezenie, znika po zamknieciu karty).
   Maly licznik pod predkosciomierzem: "razem 1,2 km". */
const SESS_KEY = 'rowerek.sesja';
let sessDist = (() => { try { return +sessionStorage.getItem(SESS_KEY) || 0; } catch (e) { return 0; } })(), sessSaved = 0;
function sessSave() { try { sessionStorage.setItem(SESS_KEY, String(Math.round(sessDist))); } catch (e) {} sessSaved = sessDist; }
addEventListener('pagehide', sessSave);
function niceDist(m) { return m >= 1000 ? (m / 1000).toLocaleString('pl-PL') + ' km' : Math.round(m) + ' m'; }
function plural(n, one, few, many) { const d = n % 10, h = n % 100; return n === 1 ? one : (d >= 2 && d <= 4 && (h < 12 || h > 14)) ? few : many; }
function fmtTime(t) { t = Math.floor(t); const m = Math.floor(t / 60), s = t % 60; return m + ':' + String(s).padStart(2, '0'); }

/* ================= helpers shared with world files ================= */
function hexToRgb(h) { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map((x) => x + x).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(rgb, fog, t) { return 'rgb(' + ((rgb[0] + (fog[0] - rgb[0]) * t) | 0) + ',' + ((rgb[1] + (fog[1] - rgb[1]) * t) | 0) + ',' + ((rgb[2] + (fog[2] - rgb[2]) * t) | 0) + ')'; }
function rnd(i, k) {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(k | 0, 668265263) ^ 0x5bd1e995;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const g = R.g = {
  circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); },
  ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fill(); },
  quad(c, x1, y1, x2, y2, x3, y3, x4, y4) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.lineTo(x4, y4); c.closePath(); c.fill(); },
  tri(c, x1, y1, x2, y2, x3, y3) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); },
  rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); },
  rbox(c, x, y, w, h, r) { g.rrect(c, x, y, w, h, r); c.fill(); },
  star(c, x, y, Ro, Ri) { c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? Ri : Ro; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); }
};
R.rnd = rnd; R.mix = mix; R.hexToRgb = hexToRgb;
const circle = g.circle, quad = g.quad, rrect = g.rrect, starPath = g.star;

/* ================= world registry ================= */
let booted = false, cardsTimer = 0;
function prepRoad(T) {
  T.seed = T.seed || 1;
  T.hillAmp = T.hillAmp == null ? 2 : T.hillAmp;
  T.curveAmp = T.curveAmp == null ? 0.004 : T.curveAmp;
  T.stripe = T.stripe || 2;
  T.sky = T.sky || ['#4fa8ee', '#c4e8ff'];
  T.fog = T.fog || T.sky[1];
  T.ground = T.ground || ['#5aa84b', '#51a043'];
  T.road = T.road || ['#c79c64', '#bd925b'];
  T.edge = T.edge || ['#94703f', '#a07a48'];
  T._ground = T.ground.map(hexToRgb); T._road = T.road.map(hexToRgb); T._edge = T.edge.map(hexToRgb); T._fog = hexToRgb(T.fog); T._fogCss = 'rgb(' + T._fog.join(',') + ')';
  if (T.water) { T.water._c = T.water.colors.map(hexToRgb); T.water._foam = hexToRgb(T.water.foam || '#f6fbff'); }
  T.layers = T.layers || [];
  T.sprites = T.sprites || {};
  T._cache = new Map();
  if (WEB && WEB.lazy) { T._lazy = true; if (T.assets && !T._img) T._img = {}; }   // wczyta sie przy wyborze planszy
  else loadAssets(T);
}
/* ---------- pictures of a world: photo plates, cards, character sprites ---------- */
function loadAssets(T) {
  if (T._assetsReq || !T.assets) return;
  T._assetsReq = true;
  T._img = T._img || {};
  const keys = Object.keys(T.assets), gen = T._gen = (T._gen || 0) + 1;
  let left = keys.length;
  T._prog = { n: left, ok: 0 }; T._pending = [];
  const done = () => {
    if (T._gen !== gen) return;
    T._prog.ok++; if (T._lazy) loadingInfo(T);
    if (--left > 0) return;
    T._loaded = true; T._pending = null;
    texMeans(T); if (booted) { clearTimeout(cardsTimer); cardsTimer = setTimeout(buildWorldCards, 30); }
    if (T._lazy) loadedLazy(T);
  };
  /* 01.12: each picture is kept as an ImageBitmap, decoded once. Chrome keeps decoded <img> pixels in a cache of limited size;
     with more pictures than that (dzungla after partia 5: about 300 Mpx) it decoded PNGs again while drawing, and the game
     stopped for 100-500 ms every few frames. A failed conversion keeps the <img>. */
  const keep = (k, im) => {
    if (T._gen !== gen) return done();
    if (typeof createImageBitmap !== 'function') { T._img[k] = im; return done(); }
    createImageBitmap(im).then((bm) => { if (T._gen === gen) T._img[k] = bm; done(); }, () => { if (T._gen === gen) T._img[k] = im; done(); });
  };
  for (const k of keys) {
    const im = new Image();
    im.onload = () => keep(k, im);
    im.onerror = () => { if (T._gen === gen) console.warn('Brak pliku graficznego: ' + im.src); done(); };
    im.src = (T.base || '') + T.assets[k];
    T._pending.push(im);
  }
}
/* wersja na stronie: w pamieci sa tylko grafiki wybranej planszy; zmiana planszy zwalnia poprzednia */
let lazyStart = null;                                  // plansza, ktora ruszy sama, gdy dojda grafiki (po kliknieciu "Jedziemy!")
function ensureWorld(W) {
  if (!W || !W._lazy) return true;
  for (const id of R.order) { const o = R.worlds[id]; if (o !== W && o._lazy && o._assetsReq) unloadWorld(o); }
  loadAssets(W);
  return !W.assets || !!W._loaded;
}
function unloadWorld(T) {
  T._gen = (T._gen || 0) + 1;
  if (T._pending) for (const im of T._pending) { im.onload = im.onerror = null; im.src = ''; }
  if (T._img) for (const k in T.assets) delete T._img[k];   // zastepstwa malowane w kodzie zostaja
  T._assetsReq = false; T._loaded = false; T._prog = null; T._pending = null;
  if (T._cache) T._cache.clear();
  if (ATL.T === T || WARM.T === T) { gpuZero(); atlasZero(); WARM.T = null; }   // 23.12: kopie na karcie graficznej razem z plansza
}
function loadingInfo(T) {
  if (lazyStart !== T.id || state !== 'menu' || !T._prog) return;
  const sw = $('#startWarn');
  sw.textContent = 'Wczytuję planszę… ' + Math.round(100 * T._prog.ok / Math.max(1, T._prog.n)) + '%';
  sw.hidden = false;
}
/* wersja na stronie: dopoki grafiki wybranej planszy nie przyszly, tlo menu zaslania jej miniatura (inaczej widac zapasowe kolory i zwyklego rowerzyste) */
let veil = null;
function veilUpdate() {
  const W = selectedWorld();
  const show = state === 'menu' && !!W && !!W._lazy && !!W.assets && !W._loaded;
  if (!veil) {
    if (!show) return;
    veil = document.createElement('div');
    veil.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden;background:#cfe0f2;transition:opacity .6s';
    const im = document.createElement('div');
    im.style.cssText = 'position:absolute;inset:-24px;background:center/cover no-repeat;filter:blur(6px)';
    const t = document.createElement('div');
    t.style.cssText = 'position:absolute;right:24px;bottom:24px;padding:8px 18px;border-radius:999px;background:rgba(255,255,255,.88);color:#1d2a44;font:700 16px var(--font-body,sans-serif)';
    veil.append(im, t); veil._im = im; veil._t = t; document.body.append(veil);
  }
  if (show) {
    const th = WEB.thumbs && WEB.thumbs[W.id], bg = th ? 'url("' + th + '")' : 'none';
    if (veil._bg !== bg) { veil._im.style.backgroundImage = bg; veil._bg = bg; }
    veil._t.textContent = 'Wczytuję planszę… ' + (W._prog ? Math.round(100 * W._prog.ok / Math.max(1, W._prog.n)) : 0) + '%';
  }
  veil.style.opacity = show ? '1' : '0';
}
function loadedLazy(T) {
  if (lazyStart !== T.id) return;
  lazyStart = null;
  if (state === 'menu' && selectedWorld() === T) startRide();
}
function texMeans(T) {
  const G = T.tex; if (!G) return;
  const mean = (key) => {
    const im = T._img[key]; if (!im) return null;
    const cv = document.createElement('canvas'); cv.width = cv.height = 8; const cc = cv.getContext('2d');
    cc.drawImage(im, 0, 0, 8, 8);
    const d = cc.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0, a = 0;
    for (let k = 0; k < d.length; k += 4) { const al = d[k + 3] / 255; r += d[k] * al; gg += d[k + 1] * al; b += d[k + 2] * al; a += al; }
    return a ? [r / a | 0, gg / a | 0, b / a | 0] : null;
  };
  let m;
  if (G.ground && (m = mean(G.ground.img))) T._ground = [m, m];
  if (G.road && (m = mean(G.road.img))) { T._road = [m, m]; T._edge = [m, m]; }
  if (G.water && T.water && (m = mean(G.water.img))) T.water._c = [m, m];
}
/* helpers for world files: a photo card standing on the ground, and a flat decal lying on it */
const KARTY = new Set();                               // klucze obrazkow, ktore sa kartami (rozgrzewka szykuje ich kopie na karcie graficznej)
R.card = (key, o) => {
  o = o || {}; KARTY.add(key);
  const fn = function (c, sp, time, T) {
    const im = T && T._img && T._img[key]; if (!im) return;
    const h = sp.h || o.h || 2, w = h * im.width / im.height, x0 = -w * (o.ax == null ? 0.5 : o.ax), y0 = -h * (1 - (o.sink || 0)), fl = (sp.face || 1) < 0;
    if (o.shadow !== false && sp.shadow !== false) R.shadow(c, im, x0, y0, w, h, fl, o.shadowK);
    if (fl) { c.save(); c.scale(-1, 1); c.drawImage(im, x0, y0, w, h); c.restore(); }
    else c.drawImage(im, x0, y0, w, h);
  };
  /* 23.12: gdzie stoi obrazek karty (metry od jej punktu), zeby silnik mogl pominac karte zaslonieta przez blizsze (patrz przeslon).
     Swiat z wlasna funkcja rysujaca jedna nieruchoma karte moze dodac takie samo pole; false = karta nic nie rysuje */
  fn.karta = (sp, T, odl, k, hh) => {
    const im = T && T._img && T._img[key]; if (!im) return false;
    const h = hh || sp.h || o.h || 2, w = h * im.width / im.height;
    k.im = im; k.w = w; k.h = h; k.x0 = -w * (o.ax == null ? 0.5 : o.ax); k.y0 = -h * (1 - (o.sink || 0)); k.fl = (sp.face || 1) < 0; k.pl = null;
    k.sh = o.shadow === false || sp.shadow === false ? 0 : o.shadowK == null ? 1 : o.shadowK; return true;
  };
  return fn;
};
R.decal = (key, o) => { const fn = function () {}; fn.flat = { img: key, w: (o && o.w) || 1.2, d: (o && o.d) || 0.9, under: !!(o && o.under) }; return fn; };   // under: lezy pod wszystkimi obiektami (cien koron), rysowane przed nimi
R.img = (T, key) => (T && T._img && T._img[key]) || null;
R.fog = (T, rgb) => { T._fog = rgb; T._fogCss = 'rgb(' + rgb.join(',') + ')'; };   // kolor mgly w trakcie jazdy (pora dnia), [r, g, b]
R.registerWorld = (w) => {
  if (!w || !w.id) return;
  if (WEB && WEB.worlds && WEB.worlds.indexOf(w.id) < 0) return;   // wersja na stronie: tylko plansze z listy (narzedzia/strona/plansze.json)
  w.type = w.type || 'road';
  if (!w.base) { const cs = document.currentScript; if (cs && cs.src) w.base = cs.src.replace(/[^\/]*$/, ''); }
  if (!R.worlds[w.id]) R.order.push(w.id);
  R.worlds[w.id] = w;
  if (w.type === 'road') prepRoad(w);
  if (w._lazy && booted && selectedWorld() === w) ensureWorld(w);           // takze pierwsza plansza, gdy zapisanej nie ma
  if (booted) { clearTimeout(cardsTimer); cardsTimer = setTimeout(buildWorldCards, 30); if (worldPacks(w).length && selectedWorld() === w) setTimeout(() => { rebuildWords(); showWordsUi(); }, 40); }
};
R.registerDriver = (type, d) => { R.drivers[type] = d; };

/* ================= track (procedural, endless) ================= */
function curveAt(z, T) {
  if (T.curve) return T.curve(z);
  let c = Math.sin(z / 97 + T.seed) * 0.9 + Math.sin(z / 41 + T.seed * 2) * 0.5 + Math.sin(z / 233) * 0.6;
  c /= 2;
  const dead = 0.3;
  c = Math.sign(c) * Math.max(0, Math.abs(c) - dead) / (1 - dead);
  return c * T.curveAmp;
}
function groundAt(z, T) { if (T.height) return T.height(z); return T.hillAmp * (Math.sin(z / 150 + T.seed) + 0.45 * Math.sin(z / 61 + T.seed * 3)); }
const EMPTY = [];
function placeFor(T, i) {
  let l = T._cache.get(i);
  if (l === undefined) {
    l = EMPTY;
    if (i > 2 && T.place) { try { l = T.place(i, rnd, RW) || EMPTY; } catch (e) { console.error('place() w swiecie ' + T.id, e); T.place = null; } }
    T._cache.set(i, l);
    /* 23.12: usuwane sa po trochu najstarsze metry; dawniej co 900 m znikaly wszystkie naraz i gra stawala na chwile, zeby ulozyc 230 m od nowa */
    if (T._cache.size > 900) { let q = 0; for (const j of T._cache.keys()) { T._cache.delete(j); if (++q >= 4) break; } }
  }
  return l;
}

/* ================= collectibles: letters / syllables / stars ================= */
const TILE_COLORS = ['#e8475f', '#2a7fd4', '#2f9e58', '#ff7a1a', '#8a55d6', '#0e9aa0'];
let words = [], cycle = [];
/* 06.12.2026: plansza moze miec wlasne slowa (pole slowa: 'MA-MA O-LA\nKA-JO...', ten sam zapis co w polu tekstowym)
   i obrazki do slow (pole obrazki: { KAJO: { img: 'kajo_macha', podpis: 'PINGWIN_KAJO' } }; img = klucz z assets,
   podpis = nagranie dzwieki/podpisy/<podpis>). Bez tych pol wszystko dziala jak dotad. */
/* 10.12.2026: pakiety nauki (pole pakiety w swiat.js, kolejnosc = kolejnosc przyciskow):
     pakiety: { podstawowy: { rodzaj: 'slowa', jezyk: 'pl', nazwa: 'Słowa', slowa: 'KA-JO\nHU-GO', obrazki: {...} },
                rozszerzony: { rodzaj: 'slowa', jezyk: 'pl', nazwa: 'Więcej słów', slowa: 'BAM-BUS\nPAL-MA' } }
   Rodzic wybiera pakiet w menu (rzad przyciskow nad Litery/Sylaby/Gwiazdki); wybor jest zapamietany osobno dla kazdej planszy.
   obrazki pakietu sa opcjonalne: slowo bez obrazka w pakiecie bierze obrazek z pola obrazki planszy.
   Plansza bez pola pakiety, a z polem slowa, ma jeden pakiet "Słowa" z tych pol (wyspa, starsze plansze): dziala jak dotad.
   Rodzaje inne niz 'slowa' (liczenie, potem jezyki) silnik pomija, dopoki ich nie obsluguje.
   11.12.2026: rodzaje 'liczenie' i 'liczby' (opis nizej, przy NUMW). */
const PACK_KINDS = { slowa: true, liczenie: true, liczby: true };
function worldPacks(W) {
  const out = [];
  if (!W) return out;
  if (W.pakiety && typeof W.pakiety === 'object') {
    for (const k of Object.keys(W.pakiety)) {
      const p = W.pakiety[k]; if (!p) continue;
      const kind = p.rodzaj || 'slowa';
      if (!PACK_KINDS[kind] || (kind === 'slowa' && !p.slowa) || (kind === 'liczenie' && !((p.grupy || []).length || (p.koszyk || []).length || (p.przelot || []).length))) continue;
      out.push(Object.assign({}, p, { key: k, rodzaj: kind, nazwa: p.nazwa || k }));
    }
  } else if (W.slowa) out.push({ key: 'podstawowy', rodzaj: 'slowa', nazwa: 'Słowa', slowa: W.slowa, obrazki: W.obrazki });
  return out;
}
function activePack(W) {
  const l = worldPacks(W); if (!l.length) return null;
  const want = W && settings.pakiet[W.id];
  return l.find((p) => p.key === want) || l[0];
}
function wordsWorld() { const W = selectedWorld(), p = activePack(W); return p && p.rodzaj === 'slowa' && settings.wordsSrc !== 'wlasne' ? W : null; }
function wordsText() { const W = wordsWorld(); return W ? activePack(W).slowa : settings.words; }
function wordExtra(W, label) {
  if (!W) return null;
  const p = activePack(W), k = normKey(label);
  return (p && p.obrazki && p.obrazki[k]) || (W.obrazki && W.obrazki[k]) || null;
}
function parseWords() {
  if (CP) return CP.rodzaj === 'liczby' ? numberWords() : [];                  // 11.12: pakiety liczenia nie maja liter
  const mode = settings.collect, out = [], seen = new Set();
  if (mode === 'gwiazdki') return out;
  for (const raw of ['KA-JO'].concat(String(wordsText() || '').split(/\n+/))) {   // pierwsze slowo zawsze KA-JO (23.12: imie dziecka juz nie jest slowem)
    const line = raw.trim().toLocaleUpperCase('pl-PL');
    if (!line) continue;
    const tokens = [], labels = [];
    line.split(/\s+/).forEach((part, pi) => {
      const units = mode === 'sylaby' ? part.split('-') : Array.from(part.replace(/-/g, ''));
      let first = true, lab = '';
      for (let u of units) {
        u = u.replace(/[^\p{L}\p{N}]/gu, '');
        if (!u) continue;
        tokens.push({ s: u, gap: first && tokens.length > 0 });
        lab += u; first = false;
      }
      if (lab) labels.push(lab);
    });
    const label = labels.join(' ');
    if (tokens.length && tokens.length <= 16 && !seen.has(label)) { seen.add(label); out.push({ label, tokens }); }   // KA-JO tylko raz
    if (out.length >= 30) break;                                    // 06.12: 12 -> 16 slow (Lodowa wyspa ma 13); 08.12: 16 -> 30 (dzungla ma 27)
  }
  return out;
}
function rebuildWords() {
  CP = countPack();
  words = parseWords(); cycle = [];
  words.forEach((w, wi) => w.tokens.forEach((t, ti) => cycle.push({ wi, ti, s: t.s, last: ti === w.tokens.length - 1 })));
}
function collectGap() { return cycle.length ? clamp(Math.round(+settings.letterGap || 20), 8, 200) : STAR_EVERY; }
const STAR = { star: true };
function collectibleAt(i) {
  if (CP && CP.rodzaj === 'liczenie') return null;                               // 11.12: przy liczeniu bez liter i gwiazdek co 15 m
  const gap = collectGap();
  if (i <= 0 || i % gap) return null;
  if (!cycle.length) return STAR;
  const e = cycle[(i / gap - 1) % cycle.length];
  return { s: e.s, color: TILE_COLORS[e.ti % TILE_COLORS.length] };
}
const LATE_DZ = 34;                                 // in a cave: letters nearer than this are drawn again over the darkness
const FONT_D = '"Baloo 2","Trebuchet MS","Segoe UI",sans-serif';
function drawStarAt(c, p, time) {
  c.save(); c.translate(p.sx, p.sy); c.scale(p.s, p.s);
  c.translate(0, -1.05 + Math.sin(time * 3 + p.i) * 0.08);
  c.fillStyle = 'rgba(255,214,64,0.3)'; circle(c, 0, 0, 0.42);
  c.scale(Math.max(0.2, Math.abs(Math.cos(time * 2.2 + p.i * 0.3))), 1);
  starPath(c, 0, 0, 0.3, 0.13);
  c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 0.04; c.strokeStyle = '#e39a00'; c.stroke();
  c.restore();
}
function drawTokenAt(c, p, tok, time) {
  const cx = p.sx, cy = p.sy - (1.74 + Math.sin(time * 3 + p.i) * 0.06) * p.s;   // floats just above the rider's helmet
  const hgt = 0.74 * p.s;
  if (hgt < 5) { c.fillStyle = tok.color; circle(c, cx, cy, Math.max(1.2, hgt * 0.5)); return; }
  c.font = '800 ' + (hgt * 0.84).toFixed(1) + 'px ' + FONT_D;
  const tw = Math.max(hgt, c.measureText(tok.s).width + hgt * 0.42);
  c.fillStyle = 'rgba(255,255,255,0.3)'; circle(c, cx, cy, Math.max(tw, hgt) * 0.78);
  rrect(c, cx - tw / 2, cy - hgt / 2, tw, hgt, hgt * 0.2);
  c.fillStyle = tok.color; c.fill();
  c.lineWidth = Math.max(1, hgt * 0.075); c.strokeStyle = '#ffffff'; c.stroke();
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(tok.s, cx, cy + hgt * 0.05);
}
function drawCollectible(c, p, tok, time) { if (tok.star) drawStarAt(c, p, time); else drawTokenAt(c, p, tok, time); }

/* ================= counting packs (11.12.2026): Liczenie and Liczby =================
   Dwa nowe rodzaje pakietow (pole pakiety w swiat.js), oba dzialaja tylko na planszach typu road:
     liczby:   { rodzaj: 'liczby', nazwa: 'Liczby' }
               Cyfry 1, 2, 3 ... wisza nad sciezka jak litery i ukladaja sie u gory ekranu. Przy kazdej Ola czyta liczbe
               (dzwieki/liczby/JEDEN ...), po ostatniej "Brawo!" (dzwieki/liczenie/BRAWO). Poziom 1-3 i 1-5: zawsze od jedynki;
               1-10: na zmiane od 1 i od innej liczby (liczenie dalej, Laski i Siegler 2014).
     liczenie: { rodzaj: 'liczenie', nazwa: 'Liczenie', strona: -1, bez: [[od, do]], grupy: [...], koszyk: [...], przelot: [...] }
               Co ok. 200 m jedno zdarzenie, na zmiane:
               Policz z Ola (grupy): przy sciezce stoi N zwierzat; mijane zwierze podskakuje, dostaje numer nad glowa i Ola mowi
                 liczbe; na koncu cala fraza "Trzy slonie!" (dzwieki/liczenie/TRZY_SŁONIE).
               Koszyk (koszyk): N rzeczy wisi nad sciezka; kazda zebrana wypelnia ramke na 10 miejsc u gory ekranu
                 i Ola mowi stan: "Jeden banan", "Dwa banany" ...; na koncu "Brawo!".
               Ile ich jest? (przelot): grupa 1-4 ptakow przelatuje po niebie; Ola pyta "Ile papug?", czeka i mowi "Dwie papugi!".
               Zadne zdarzenie nie liczy obrotow korby: liczba pada, gdy rzecz mija Kajtka albo wpada do koszyka.
   Wpis rzeczy (grupy, koszyk, przelot):
     formy: ['SŁOŃ', 'SŁONIE', 'SŁONI']   formy dla 1, dla 2-4 i dla 5 i wiecej; r: 'm' | 'z' | 'n' (jeden/jedna/jedno, dwa/dwie)
     grupy:   sp: { t: 'slon', k: 'a' } obiekt planszy (sprites), warianty: [{ k: 'a' }, { k: 'b' }] na zmiane,
              off: odleglosc od srodka sciezki (m), odstep: co ile metrow (m), h: wysokosc zwierzecia (m, numer nad nim), bez: strefy
     koszyk:  img: klucz obrazka z assets albo rysuj: 'banan' (rysunek w kodzie), h: wysokosc (m)
     przelot: klatki: [klucze obrazkow skrzydel], szer: szerokosc ptaka jako czesc wysokosci ekranu (domyslnie 0.2)
     ikona:   obrazek do kratek ramki (bez niego kolorowa kropka)
   Nagrania (dzwieki/liczenie): <LICZBA>_<FORMA> (JEDNA_PAPUGA, DWIE_PAPUGI, PIĘĆ_PAPUG), ILE_<forma 5+>, POLICZMY_<forma 2-4>,
   ZBIERAMY_DO_KOSZYKA, BRAWO; liczby do liczenia w dzwieki/liczby. Bez nagrania mowi glos przegladarki, a bez niego wszystko
   idzie dalej po cichu. Poziom liczenia (1-3, 1-5, 1-10) jest jeden dla dziecka: settings.poziom (3 | 5 | 10). */
const NUMW = ['', 'JEDEN', 'DWA', 'TRZY', 'CZTERY', 'PIĘĆ', 'SZEŚĆ', 'SIEDEM', 'OSIEM', 'DZIEWIĘĆ', 'DZIESIĘĆ',
  'JEDENAŚCIE', 'DWANAŚCIE', 'TRZYNAŚCIE', 'CZTERNAŚCIE', 'PIĘTNAŚCIE', 'SZESNAŚCIE', 'SIEDEMNAŚCIE', 'OSIEMNAŚCIE', 'DZIEWIĘTNAŚCIE', 'DWADZIEŚCIA'];
const POZIOMY = [3, 5, 10];
let CP = null;                                      // aktywny pakiet liczenia albo liczb (null: slowa, wlasne slowa, gwiazdki)
function countPack() {
  const W = selectedWorld(), p = activePack(W);
  return p && (p.rodzaj === 'liczenie' || p.rodzaj === 'liczby') && settings.wordsSrc !== 'wlasne' ? p : null;
}
function poziom() { const v = +settings.poziom; return POZIOMY.indexOf(v) >= 0 ? v : 3; }
function numWord(n, r) { if (n === 1) return r === 'z' ? 'JEDNA' : r === 'n' ? 'JEDNO' : 'JEDEN'; if (n === 2 && r === 'z') return 'DWIE'; return NUMW[n] || String(n); }
function nounForm(n, f) { const d = n % 10, h = n % 100; return n === 1 ? f[0] : (d >= 2 && d <= 4 && (h < 12 || h > 14)) ? f[1] : f[2]; }
function phraseKey(n, it) { return numWord(n, it.r) + ' ' + nounForm(n, it.formy); }
function niceText(s, end) { s = String(s).toLocaleLowerCase('pl-PL'); return s.charAt(0).toLocaleUpperCase('pl-PL') + s.slice(1) + (end || ''); }
function countLabel(n, it) { return n + ' ' + nounForm(n, it.formy).toLocaleLowerCase('pl-PL'); }
/* Liczby: ciagi cyfr jak slowa (parseWords) */
const LICZBY_CIAGI = { 3: [[1, 3]], 5: [[1, 5]], 10: [[1, 10], [4, 10], [1, 10], [6, 10], [1, 10], [2, 10]] };
function numberWords() {
  return (LICZBY_CIAGI[poziom()] || LICZBY_CIAGI[3]).map(([a, b]) => {
    const tokens = []; for (let n = a; n <= b; n++) tokens.push({ s: String(n), gap: false });
    return { label: tokens.map((t) => t.s).join(' '), tokens, liczby: true };
  });
}

/* glos po kolei: kazde nagranie czeka na koniec poprzedniego (liczby nie wchodza sobie w slowo) */
const VQ = { q: [], busy: false, gen: 0 };
function vqSay(kind, key, onStart, onEnd) { VQ.q.push({ kind, key, onStart, onEnd }); if (!VQ.busy) vqNext(); }
function vqPause(ms, onEnd) { VQ.q.push({ wait: ms, onEnd }); if (!VQ.busy) vqNext(); }
function vqReset() { VQ.gen++; VQ.q = []; VQ.busy = false; }
/* 23.12 (Jakub: odglos liczenia bananow jest spozniony): banany co 11 m przy szybkiej jezdzie mijaja co 1,1-1,5 s, a "trzy banany" trwa
   do 1,7 s, wiec kolejka spozniala sie coraz bardziej. Teraz nowy banan ucisza poprzednie zdanie i mowi od razu, wtedy sama liczbe. */
function vqTeraz(kind, key, krotko) {
  const zajete = VQ.busy; if (zajete) { vqReset(); voxStop(); }
  if (zajete && krotko && (sndUrl(krotko[0], krotko[1]) || !sndUrl(kind, key))) vqSay(krotko[0], krotko[1]); else vqSay(kind, key);
}
function vqNext() {
  const it = VQ.q.shift(); if (!it) { VQ.busy = false; return; }
  VQ.busy = true;
  const gen = VQ.gen; let ended = false;
  const end = () => { if (ended || gen !== VQ.gen) return; ended = true; if (it.onEnd) { try { it.onEnd(); } catch (e) { console.error(e); } } setTimeout(() => { if (gen === VQ.gen) vqNext(); }, 120); };
  const start = (sec) => { if (gen !== VQ.gen) return; if (it.onStart) { try { it.onStart(sec); } catch (e) { console.error(e); } } };
  if (it.wait != null) { setTimeout(end, it.wait); return; }
  speak(it.kind, it.key, start, end);
}
function speak(kind, key, onStart, onEnd) {                                               // jak say(), ale zawsze konczy (onEnd), nawet bez dzwieku
  let started = false;
  const go = (sec) => { if (started) return; started = true; onStart(sec); };
  if (!settings.sound || !settings.voice) { go(0.6); setTimeout(onEnd, 650); return; }
  const url = sndUrl(kind, key);
  if (url && actx) {
    const h = voxPlay(url, (sec) => { duckForVoice(sec); go(sec); setTimeout(onEnd, Math.round((sec || 0.8) * 1000)); });
    setTimeout(() => { if (!started) { h.off = true; go(0.6); onEnd(); } }, 1500);     // plik sie nie wczytal: dalej bez niego (i nie zagra juz spozniony)
    return;
  }
  if (plVoice) {
    try {
      const u = new SpeechSynthesisUtterance(String(key).replace(/_/g, ' ').toLocaleLowerCase('pl-PL'));
      u.lang = 'pl-PL'; u.voice = plVoice; u.rate = 0.85; u.pitch = 1.1;
      u.onstart = () => go(1); u.onend = () => { go(1); onEnd(); };
      speechSynthesis.speak(u);
      setTimeout(() => { go(1); onEnd(); }, 5000);
      return;
    } catch (e) {}
  }
  go(0.6); setTimeout(onEnd, 700);
}

/* stan liczenia w jezdzie */
const LZ = { on: false, cfg: null, ev: null, next: 0, typy: [], ti: 0, ni: {}, lastN: {}, sp: [], panel: null, done: 0, clear: null };
/* 15.12 (Jakub: za dlugo sie czeka na kolejne zadania): pierwsze po 35 m, kolejne 70 m po skonczeniu poprzedniego (bylo 60 i 200) */
const LZ_FIRST = 35, LZ_GAP = 70;
const LZ_POOL = { 3: [1, 2, 2, 3, 3, 3], 5: [2, 3, 4, 4, 5, 5], 10: [3, 4, 5, 6, 7, 8, 9, 10] };
const LZ_ILE = { 3: [1, 2, 3, 2, 3], 5: [2, 3, 4, 3, 4, 1], 10: [2, 3, 4, 3, 4, 1] };
function liczStart(W) {
  vqReset();
  const p = CP && CP.rodzaj === 'liczenie' && W && W.type === 'road' ? CP : null;
  LZ.on = !!p; LZ.cfg = p; LZ.ev = null; LZ.sp = []; LZ.panel = null; LZ.done = 0; LZ.ti = 0; LZ.ni = {}; LZ.lastN = {}; LZ.clear = null; LZ.lot = null;
  LZ.next = LZ_FIRST;
  LZ.typy = p ? ['policz', 'koszyk', 'ile'].filter((t) => (p[{ policz: 'grupy', koszyk: 'koszyk', ile: 'przelot' }[t]] || []).length) : [];
  if (!LZ.typy.length) LZ.on = false;
}
function liczStop() { vqReset(); LZ.on = false; LZ.ev = null; LZ.sp = []; LZ.panel = null; LZ.clear = null; LZ.lot = null; }
function lzPick(pool, key) {
  let n = pool[Math.floor(Math.random() * pool.length)];
  if (n === LZ.lastN[key] && pool.length > 1) n = pool[(pool.indexOf(n) + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
  LZ.lastN[key] = n; return n;
}
function lzFree(z0, z1, it) {                         // czy odcinek trasy nie wchodzi w strefe bez liczenia (jaskinia, stado slonii planszy)
  const L = (ride.world && ride.world.loop) || 0;
  const zones = (LZ.cfg.bez || []).concat((it && it.bez) || []);
  for (const zn of zones) for (let z = z0; z <= z1; z += 5) { const m = L ? ((z % L) + L) % L : z; if (m >= zn[0] && m < zn[1]) return false; }
  return true;
}
function lzPanel(it, label, n) { LZ.panel = { it, label, n: n || 0, k: 0, big: '', pops: [], t0: time, tEnd: null, ik: LZ.ev && LZ.ev.ik }; }   // 15.12: n = ile kratek (tyle, ile rzeczy do policzenia)
function lzFill(k) { const P = LZ.panel; if (!P) return; while (P.k < k) { P.k++; P.pops[P.k] = time; } P.big = String(k); }
function lzFinish(Ex) {
  const E = LZ.ev; if (!E || (Ex && Ex !== E)) return;   // 15.12: spozniony koniec glosu nie konczy nastepnego zadania
  if (LZ.panel) LZ.panel.tEnd = time;
  ride.stars++; LZ.done++;
  const box = $('#hStarsBox'); if (box) { box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump'); }
  ding(); sparkleAtRider(); confetti();
  emit('liczenie', { typ: E.typ, n: E.n, co: E.it.formy[1] });
  LZ.ev = null; LZ.next = ride.dist + LZ_GAP;
}
function liczBegin(typ, force) {                      // force: konsola Rowerek.licz('policz'), bez sprawdzania strefy
  const p = LZ.cfg, list = p[{ policz: 'grupy', koszyk: 'koszyk', ile: 'przelot' }[typ]] || [];
  if (!list.length) return false;
  const lvl = poziom(), toGate = ride.nextMile - ride.dist;      // 15.12: zdarzenie musi sie skonczyc przed brama (fanfara)
  for (let a = 0; a < list.length; a++) {
    const ni = ((LZ.ni[typ] || 0) + a) % list.length, it = list[ni];
    if (typ === 'policz') {
      const n = lzPick(LZ_POOL[lvl], typ), od = it.odstep || 4, z0 = riderZ + 48, z1 = z0 + (n - 1) * od;
      if (!force && (!lzFree(z0 - 34, z1 + 4, it) || toGate < z1 - riderZ + 22)) continue;
      const side = it.strona || p.strona || -1, sp = [], off0 = it.off || RW + 1.2;
      /* 15.12 (Jakub: liczymy malpy, a jedna buja sie na drzewie i nie jest policzona): it.wisi = jedno zwierze z grupy wisi na lianie */
      const wOd = it.wisi && it.wisi.od || 2, jw = it.wisi && n >= wOd ? wOd - 1 + Math.floor(Math.random() * (n - wOd + 1)) : -1;
      /* 23.12 (Jakub: co najmniej 3 rodzaje siedzacych malp): warianty ida po kolei od losowego (it.mieszaj), wiszaca nie zabiera miejsca;
         wariant z polem wymaga czeka, az w planszy jest ten obrazek; ikona wariantu trafia do kratki ramki */
      const wl = (it.warianty || []).filter((q) => !q.wymaga || R.img(ride.world, q.wymaga)), w0 = it.mieszaj ? Math.floor(Math.random() * wl.length) : 0, ik = [];
      let js = 0;
      let offMax = 0;
      for (let j = 0; j < n; j++) {
        const wisi = j === jw, war = wl.length && !wisi ? wl[(w0 + js++) % wl.length] : null;
        ik.push(wisi ? it.wisi.ikona : war && war.ikona);
        const inner = Object.assign({ c: Math.random(), face: -side }, wisi ? it.wisi : it.sp, wisi ? {} : war || {});
        const off = side * (off0 + (wisi ? it.wisi.dalej || 0.8 : 0)); offMax = Math.max(offMax, Math.abs(off));
        sp.push({ t: '__liczP', z: z0 + j * od, off, w: wisi ? 15 : 12, przed: wisi ? it.wisi.przed || 11 : 0, inner, num: 0, hopT: -9, hopH: wisi ? 0.1 : Math.min(0.5, (it.h || 1) * 0.18), badgeY: wisi ? it.wisi.badgeY || 4.2 : (it.h || 1) + 0.5 });
      }
      LZ.sp = sp; LZ.ni[typ] = ni + 1;
      LZ.ev = { typ, it, n, k: 0, z0, z1, said: false, total: false, ik, przed: Math.max(3, (it.h || 1) * 2.6 + 1) };
      /* 15.12: zwierzeta stoja w glebi jak inne obiekty (nie na wierzchu). Zeby rosliny ich nie zaslanialy, miedzy sciezka a grupa jest
         polana: rosliny po tej stronie, od 30 m przed kamera do konca grupy, znikaja w 1 s. Zwierzeta planszy tego samego rodzaju (it.ukryj)
         chowaja sie w okolicy grupy, zeby na ekranie byly tylko te, ktore liczymy. */
      LZ.clear = { side, a: 0.9, b: offMax + 1.6, z0: Math.max(z0 - 30, riderZ + 30), z1: z1 + 2, uk: it.ukryj ? new Set(it.ukryj) : null, uz0: z0 - 45, uz1: z1 + 30, t0: time, k: 0 };
      return true;
    }
    if (typ === 'koszyk') {
      const n = lzPick(LZ_POOL[lvl], typ), od = Math.round(clamp(worldV * 2.1, 11, 20)), z0 = riderZ + 42,   // 23.12: szybko = rzadziej, ok. 2 s miedzy bananami
        z1 = z0 + (n - 1) * od;
      if (!force && (!lzFree(z0 - 32, z1 + 4, it) || toGate < z1 - riderZ + 18)) continue;
      const sp = [];
      for (let j = 0; j < n; j++) sp.push({ t: '__liczK', z: z0 + j * od, off: 0, w: 3, img: it.img, rysuj: it.rysuj, h: it.h || 0.5, c: Math.random(), got: false });
      LZ.sp = sp; LZ.ni[typ] = ni + 1;
      LZ.ev = { typ, it, n, k: 0, z0, z1, said: false, total: false };
      return true;
    }
    if (typ === 'ile') {
      if (!force && toGate < 75) continue;
      const n = lzPick(LZ_ILE[lvl].filter((x) => x <= lvl), typ), ptaki = [];
      /* 15.12 (Jakub: papugi przelecialy za szybko): ptaki wlatuja powoli z prawej i zatrzymuja sie w powietrzu; liczymy je po kolei,
         od lewej, a kazdy policzony odlatuje w lewo */
      for (let j = 0; j < n; j++) ptaki.push({ hx: n === 1 ? 0.5 : 0.22 + 0.56 * j / (n - 1), hy: 0.31 + (j % 2 ? 0.06 : 0) + (Math.random() - 0.5) * 0.02, d: j * 0.45, num: 0, tl: null, c: Math.random() });
      LZ.ni[typ] = ni + 1; LZ.sp = [];
      LZ.ev = LZ.lot = { typ, it, n, k: 0, t0: time + 0.3, tin: 3.6, asked: false, ready: false, busy: false, nextT: 0, total: false, ptaki };
      lzPanel(it, niceText('ILE ' + it.formy[2], '?'), n); LZ.panel.big = '?';
      return true;
    }
  }
  return false;
}
function liczTick() {
  if (!LZ.on) return;
  const E = LZ.ev;
  if (LZ.clear) { LZ.clear.k = smooth(LZ.clear.t0, LZ.clear.t0 + 1, time); if (!E && riderZ > Math.max(LZ.clear.z1, LZ.clear.uz1) + 4) LZ.clear = null; }
  if (!E) {
    LZ.sp = LZ.sp.filter((sp) => sp.z > riderZ - 8);                                    // zwierzeta z poprzedniego liczenia znikaja za kamera
    if (LZ.panel && LZ.panel.tEnd != null && time - LZ.panel.tEnd > 4) LZ.panel = null;
    if (ride.dist < LZ.next) return;
    const mile = Math.max(50, settings.milestone | 0), sinceGate = ride.dist - (ride.nextMile - mile);
    if (ride.dist > mile && sinceGate < 18) { LZ.next = ride.dist + 18 - sinceGate; return; }   // tuz po bramie (fanfara): chwile pozniej
    for (let a = 0; a < LZ.typy.length; a++) {
      const typ = LZ.typy[(LZ.ti + a) % LZ.typy.length];
      if (liczBegin(typ)) { LZ.ti = (LZ.ti + a + 1) % LZ.typy.length; return; }
    }
    LZ.next = ride.dist + 25;                                                            // nic tu nie pasuje (np. jaskinia): kawalek dalej
    return;
  }
  const it = E.it;
  if (E.typ === 'policz') {
    if (!E.said && riderZ >= E.z0 - 32) {
      E.said = true; lzPanel(it, niceText('POLICZMY ' + it.formy[1], '!'), E.n);   // 15.12 (Jakub): tyle kratek, ile zwierzat
      vqSay('liczenie', 'POLICZMY ' + it.formy[1]);
    }
    /* duze zwierze liczy sie wczesniej, zeby numer nad nim byl na ekranie; 15.12: najwyzej jedno co 0,8 s (malpa na lianie liczy sie
       z wiekszej odleglosci i wpadala razem z poprzednia) */
    if (E.said && E.k < E.n && time >= (E.tk || 0) + 0.8 && riderZ >= LZ.sp[E.k].z - (LZ.sp[E.k].przed || E.przed)) {
      const sp = LZ.sp[E.k]; E.k++; sp.num = E.k; sp.hopT = time; sp.inner.brawo = time; E.tk = time;   // 23.12: inner.brawo = kiedy policzone (rysunek zwierzecia moze sie ucieszyc)
      lzFill(E.k); if (LZ.panel) LZ.panel.label = niceText(NUMW[E.k], '');
      vqSay('liczby', NUMW[E.k]);
    }
    if (E.k >= E.n && !E.total) {
      E.total = true;
      vqPause(250);
      vqSay('liczenie', phraseKey(E.n, it), () => { if (LZ.panel) LZ.panel.label = countLabel(E.n, it); }, () => lzFinish(E));
    }
  } else if (E.typ === 'koszyk') {
    if (!E.said && riderZ >= E.z0 - 30) {
      E.said = true; lzPanel(it, niceText('ZBIERAMY DO KOSZYKA', '!'), E.n);
      vqSay('liczenie', 'ZBIERAMY DO KOSZYKA');
    }
    for (const sp of LZ.sp) {
      if (sp.got || riderZ < sp.z) continue;
      sp.got = true; E.k++; ding(); sparkleAtRider();
      if (!LZ.panel) lzPanel(it, '', E.n);
      lzFill(E.k); LZ.panel.label = countLabel(E.k, it);
      vqTeraz('liczenie', phraseKey(E.k, it), ['liczby', NUMW[E.k]]);
    }
    if (E.k >= E.n && !E.total) {
      E.total = true;
      vqPause(200);
      vqSay('liczenie', 'BRAWO', null, () => lzFinish(E));
    }
  } else if (E.typ === 'ile') {
    const doleca = E.t0 + (E.n - 1) * 0.45 + E.tin;                                      // ostatni ptak stanal w powietrzu
    if (!E.asked && time >= doleca - 0.8) { E.asked = true; vqSay('liczenie', 'ILE ' + it.formy[2], null, () => { E.ready = true; E.nextT = time + 0.3; }); }
    if (E.ready && !E.busy && E.k < E.n && time >= E.nextT) {
      const b = E.ptaki[E.k]; E.k++; b.num = E.k; b.tl = time; E.busy = true;
      lzFill(E.k); if (LZ.panel) LZ.panel.label = niceText(NUMW[E.k], '');
      const t1 = time; vqSay('liczby', NUMW[E.k], null, () => { E.busy = false; E.nextT = Math.max(time + 0.3, t1 + 1.2); });
    }
    if (E.k >= E.n && !E.busy && !E.total) {
      E.total = true;
      vqPause(250);
      vqSay('liczenie', phraseKey(E.n, it), () => { if (LZ.panel) LZ.panel.label = countLabel(E.n, it); }, () => lzFinish(E));
    }
  }
}
/* obiekty liczenia na trasie: zwierze z planszy (podskok i numer nad glowa) i rzecz do koszyka nad sciezka */
R.sprites.__liczP = function (c, sp, time, T) {
  const fn = T.sprites[sp.inner.t], u = (time - sp.hopT) / 0.5;
  c.save();
  if (u >= 0 && u < 1) c.translate(0, -Math.sin(Math.PI * u) * sp.hopH);
  if (fn) fn(c, sp.inner, time, T);
  c.restore();
  if (sp.num) liczBadge(c, sp.num, sp.badgeY + (u >= 0 && u < 1 ? Math.sin(Math.PI * u) * sp.hopH : 0), time - sp.hopT);
};
R.sprites.__liczK = function (c, sp, time, T) {
  if (sp.got) return;
  const y = 1.45 + Math.sin(time * 3 + sp.c * 6) * 0.06;
  c.save(); c.translate(0, -y);
  c.fillStyle = 'rgba(255,255,255,0.32)'; circle(c, 0, 0, 0.44);
  c.rotate(Math.sin(time * 2 + sp.c * 5) * 0.14);
  const im = sp.img && R.img(T, sp.img);
  if (im) { let h = sp.h, w = h * im.width / im.height; if (w > 0.8) { h *= 0.8 / w; w = 0.8; } c.drawImage(im, -w / 2, -h / 2, w, h); }
  else drawBanan(c, 0.62);
  c.restore();
};
function liczBadge(c, num, y, age) {                   // numer nad policzonym zwierzeciem, w pikselach ekranu
  const m = c.getTransform(), s = Math.hypot(m.a, m.b) || 1;
  const r = clamp(0.3 * s, 10, 64) * (age < 0.3 ? 1 + 0.45 * (1 - age / 0.3) : 1);
  c.save(); c.translate(0, -y); c.scale(1 / s, 1 / s);
  c.fillStyle = 'rgba(255,255,255,0.35)'; circle(c, 0, 0, r * 1.35);
  c.fillStyle = TILE_COLORS[(num - 1) % TILE_COLORS.length]; circle(c, 0, 0, r);
  c.lineWidth = Math.max(1.5, r * 0.14); c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#ffffff'; c.font = '800 ' + (r * 1.25).toFixed(1) + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String(num), 0, r * 0.08);
  c.restore();
}
function drawBanan(c, L) {                            // banan rysowany w kodzie (zastepstwo, dopoki nie ma rysunku), dlugosc L
  const body = () => {
    c.beginPath(); c.moveTo(-L * 0.5, -L * 0.1);
    c.quadraticCurveTo(-L * 0.06, L * 0.5, L * 0.46, -L * 0.16);
    c.quadraticCurveTo(L * 0.02, L * 0.03, -L * 0.5, -L * 0.1); c.closePath();
  };
  c.save(); c.rotate(-0.25); c.lineJoin = 'round';
  body(); c.fillStyle = '#f7d54a'; c.fill();
  c.save(); body(); c.clip();                                                         // jeden ton cienia przy dolnej krawedzi
  c.fillStyle = '#e0b02a'; c.beginPath(); c.moveTo(-L * 0.5, -L * 0.02); c.quadraticCurveTo(-L * 0.06, L * 0.62, L * 0.46, -L * 0.06); c.quadraticCurveTo(-L * 0.06, L * 0.34, -L * 0.5, -L * 0.02); c.fill();
  c.restore();
  body(); c.lineWidth = L * 0.034; c.strokeStyle = '#2a2a3a'; c.stroke();
  c.fillStyle = '#6b4a2b'; c.beginPath(); c.moveTo(L * 0.43, -L * 0.14); c.lineTo(L * 0.53, -L * 0.25); c.lineTo(L * 0.58, -L * 0.2); c.lineTo(L * 0.49, -L * 0.1); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#3a2a1a'; circle(c, -L * 0.49, -L * 0.1, L * 0.035);
  c.restore();
}
function lzIcon(it, T) { return it && it.ikona && T ? R.img(T, it.ikona) : null; }
/* ramka na 10 miejsc (2 rzedy po 5) u gory ekranu: duza cyfra, kratki z obrazkiem rzeczy i podpis */
function liczPanel() {
  const P = LZ.panel; if (!P) return;
  const T = ride.world, c = fxC, W = fxCv.width, H = fxCv.height;
  const a = P.tEnd != null ? 1 - smooth(3.2, 4, time - P.tEnd) : smooth(0, 0.3, time - P.t0); if (a < 0.01) return;
  /* 15.12 (Jakub: 3 slonie albo 3 banany = 3 kratki): tyle kratek, ile rzeczy; do 5 w jednym rzedzie, wiecej w dwoch */
  const N = clamp(P.n || 10, 1, 10), cols = N <= 5 ? N : Math.ceil(N / 2), rows = N <= 5 ? 1 : 2;
  const ph = Math.min(H * 0.2, W * 0.13), cell = ph * 0.3, gp = cell * 0.14, gridW = cell * cols + gp * (cols - 1), numW = ph * 0.7, pad = ph * 0.1;
  const lab = ph * 0.22, gridH = cell * rows + gp * (rows - 1);
  c.font = '800 ' + (lab * 0.82).toFixed(0) + 'px ' + FONT_D;
  const labW = P.label ? c.measureText(P.label).width + pad * 2 : 0;
  const pw = Math.max(pad * 3 + numW + gridW, labW), x0 = (W - pw) / 2, y0 = H * 0.03, hh = pad * 2 + gridH + lab + pad * 0.6;
  c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(255,255,255,0.9)'; rrect(c, x0, y0, pw, hh, ph * 0.14); c.fill();
  c.lineWidth = Math.max(2, ph * 0.025); c.strokeStyle = 'rgba(29,37,52,0.18)'; c.stroke();
  c.fillStyle = '#1d2534'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 ' + (cell * 2.1).toFixed(0) + 'px ' + FONT_D;
  const gx0 = x0 + (pw - (pad * 3 + numW + gridW)) / 2, bx = gx0 + pad + numW / 2, by = y0 + pad + gridH / 2;
  if (P.big) {
    const age = P.pops[P.k] != null ? time - P.pops[P.k] : 9, k = age >= 0 && age < 0.3 ? 1 + 0.3 * (1 - age / 0.3) : 1;
    c.save(); c.translate(bx, by); c.scale(k, k); c.fillStyle = P.big === '?' ? '#2a7fd4' : '#e8475f'; c.fillText(P.big, 0, cell * 0.12); c.restore();
  }
  const gx = gx0 + pad * 2 + numW, gy = y0 + pad, im0 = lzIcon(P.it, T);
  for (let j = 0; j < N; j++) {
    const cx = gx + (j % cols) * (cell + gp), cy = gy + Math.floor(j / cols) * (cell + gp), on = j < P.k, t0 = P.pops[j + 1], im = (P.ik && P.ik[j] && T && R.img(T, P.ik[j])) || im0;
    c.fillStyle = on ? '#fff4c9' : '#eceef3'; rrect(c, cx, cy, cell, cell, cell * 0.18); c.fill();
    c.lineWidth = Math.max(1, cell * 0.05); c.strokeStyle = on ? 'rgba(232,71,95,0.55)' : 'rgba(29,37,52,0.16)'; c.stroke();
    if (!on || t0 == null || time < t0) continue;
    const age = time - t0, k = age < 0.25 ? 0.4 + 0.9 * (age / 0.25) : age < 0.4 ? 1.3 - 0.3 * ((age - 0.25) / 0.15) : 1;
    c.save(); c.translate(cx + cell / 2, cy + cell / 2); c.scale(k, k);
    if (im) { let w = cell * 0.86, h = w * im.height / im.width; if (h > cell * 0.86) { w *= cell * 0.86 / h; h = cell * 0.86; } c.drawImage(im, -w / 2, -h / 2, w, h); }
    else if (P.it && P.it.rysuj === 'banan') { c.scale(cell, cell); drawBanan(c, 0.82); }
    else { c.fillStyle = TILE_COLORS[j % TILE_COLORS.length]; circle(c, 0, 0, cell * 0.32); }
    c.restore();
  }
  if (P.label) { c.fillStyle = '#1d2534'; c.font = '800 ' + (lab * 0.82).toFixed(0) + 'px ' + FONT_D; c.fillText(P.label, x0 + pw / 2, y0 + pad + gridH + lab * 0.55 + pad * 0.3); }
  c.restore();
}
/* Ile ich jest? (15.12) ptaki wlatuja powoli z prawej, staja w powietrzu, a policzony ptak (z numerem) odlatuje w lewo.
   LZ.lot zostaje po koncu zadania, az ostatni ptak zniknie z ekranu. Rysunki patrza w lewo. */
function liczLot() {
  const E = LZ.lot; if (!E) return;
  const T = ride.world, fr = E.it.klatki || [];
  const c = fxC, W = fxCv.width, H = fxCv.height;
  let left = 0;
  for (let j = 0; j < E.n; j++) {
    const b = E.ptaki[j], u = (time - E.t0 - b.d) / E.tin; if (u < 0) { left++; continue; }
    const im = R.img(T, fr[Math.floor(time * 8 + j * 1.3) % Math.max(1, fr.length)]) || R.img(T, fr[0]); if (!im) return;
    const bw = H * (E.it.szer || 0.2), bh = bw * im.height / im.width, hx = b.hx * W - bw / 2, hy = b.hy * H - bh / 2;
    const e = 1 - Math.pow(1 - Math.min(1, u), 3);
    let x = lerp(W + bw * 0.3, hx, e) + Math.sin(time * 0.9 + b.c * 9) * bw * 0.05 * e, y = lerp(hy - H * 0.07, hy, e) + Math.sin(time * 2.6 + b.c * 7) * bh * 0.07;
    if (b.tl != null) {
      const v = time - b.tl; if (v > 3.2) continue;
      x -= (hx + bw * 1.4) * Math.pow(Math.min(1, v / 2.6), 1.7); y -= H * 0.08 * Math.min(1, v / 2.6);
    }
    left++;
    const gr = c.createRadialGradient(x + bw / 2, y + bh / 2, 0, x + bw / 2, y + bh / 2, bw * 0.62);   // jasna poswiata: ptak odcina sie od zieleni
    gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(x - bw * 0.2, y + bh / 2 - bw * 0.65, bw * 1.4, bw * 1.3);
    c.drawImage(im, x, y, bw, bh);
    if (b.num) {                                                // numer nad policzonym ptakiem
      const age = time - b.tl, r = H * 0.032 * (age < 0.3 ? 1 + 0.45 * (1 - age / 0.3) : 1), bx = x + bw / 2, by = y - r * 0.6;
      c.fillStyle = 'rgba(255,255,255,0.4)'; circle(c, bx, by, r * 1.35);
      c.fillStyle = TILE_COLORS[(b.num - 1) % TILE_COLORS.length]; circle(c, bx, by, r);
      c.lineWidth = Math.max(1.5, r * 0.14); c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(bx, by, r, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#ffffff'; c.font = '800 ' + (r * 1.25).toFixed(1) + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(b.num), bx, by + r * 0.08);
    }
  }
  if (!left && LZ.ev !== E) LZ.lot = null;
}
function liczPreloadKeys() {
  const out = [];
  if (!CP) return out;
  for (let n = 1; n <= 10; n++) out.push('liczby/' + normKey(NUMW[n]));
  out.push('liczenie/' + normKey('BRAWO'));
  if (CP.rodzaj !== 'liczenie') return out;
  out.push('liczenie/' + normKey('ZBIERAMY DO KOSZYKA'));
  const top = poziom();
  for (const k of ['grupy', 'koszyk', 'przelot']) for (const it of CP[k] || []) {
    out.push('liczenie/' + normKey('ILE ' + it.formy[2]), 'liczenie/' + normKey('POLICZMY ' + it.formy[1]));
    for (let n = 1; n <= top; n++) out.push('liczenie/' + normKey(phraseKey(n, it)));
  }
  return out;
}
/* obrazek do napisu po ciagu liczb: ramka na 10 miejsc z N kropkami */
function tenFramePic(n) {
  const cell = 60, gp = 10, cv = document.createElement('canvas'); cv.width = cell * 5 + gp * 6; cv.height = cell * 2 + gp * 3;
  const c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; rrect(c, 0, 0, cv.width, cv.height, 16); c.fill();
  for (let j = 0; j < 10; j++) {
    const x = gp + (j % 5) * (cell + gp), y = gp + Math.floor(j / 5) * (cell + gp);
    c.fillStyle = '#eceef3'; rrect(c, x, y, cell, cell, 10); c.fill();
    if (j < n) { c.fillStyle = TILE_COLORS[j % TILE_COLORS.length]; circle(c, x + cell / 2, y + cell / 2, cell * 0.34); }
  }
  return cv;
}

/* ================= views ================= */
function makeView(canvas) { const c = canvas.getContext('2d'); return { cv: canvas, c, bg: c, top: c, layered: false, W: 0, H: 0, F: 0, HOR: 0, rider: { x: 0, y: 0, s: 1 } }; }
function sizeView(v, w, h) {
  w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
  if (v.cv.width !== w) v.cv.width = w;
  if (v.cv.height !== h) v.cv.height = h;
  v.W = w; v.H = h; v.F = Math.min(h * 0.95, w * 0.62); v.HOR = Math.round(h * 0.42);
}
const PTS = Array.from({ length: DRAWN + 1 }, () => ({ i: 0, z: 0, x: 0, y: 0, dz: 1, s: 1, sx: 0, sy: 0, w: 0 }));
const CLOUDS = [
  { x: 0.05, y: 0.22, s: 1.2, v: 1.0 }, { x: 0.38, y: 0.12, s: 0.8, v: 0.7 }, { x: 0.62, y: 0.3, s: 1.0, v: 1.2 },
  { x: 0.9, y: 0.16, s: 1.4, v: 0.9 }, { x: 1.18, y: 0.26, s: 0.9, v: 1.1 }
];
let bgX = 0;
const ENV = {
  time: 0, bgX: 0, W: 0, H: 0, HOR: 0,
  /* screen x (px) of a background feature: base 0..1 across the screen, par = parallax factor */
  px(base, par, span) { span = span || 1.5; let u = (base - this.bgX * (par || 0)) % span; if (u < 0) u += span; return (u - (span - 1) / 2) * this.W; }
};

function drawLayer(v, L) {
  const c = v.c, W = v.W, H = v.H, HOR = v.HOR;
  const kind = L.kind || 'smooth', seed = L.seed || 0, amp = (L.amp || 0.1) * H, offset = bgX * W * (L.par || 0);
  if (kind === 'strip') { const hh = (L.h || 0.008) * H; c.fillStyle = L.color; c.fillRect(0, HOR - hh, W, hh + 3); return; }
  c.fillStyle = L.color;
  c.beginPath();
  c.moveTo(0, HOR + 2);
  if (kind === 'trees') {
    const step = W / 110, base = Math.floor(offset / step), ox = offset - base * step;
    for (let j = -1; j <= 112; j++) {
      const wj = j + base, u = wj * step / W;
      const y = HOR - amp * (0.42 + 0.22 * Math.sin(u * 6.3 + seed) + 0.12 * Math.sin(u * 17 + seed * 2));
      const spike = (wj & 1) ? 0 : amp * (0.25 + 0.3 * rnd(wj, 7));
      c.lineTo(j * step - ox, y - spike);
    }
  } else {
    const n = kind === 'canopy' ? 150 : 90;
    for (let j = 0; j <= n; j++) {
      const x = j / n * W, u = (x + offset) / W;
      let h;
      if (kind === 'peaks') {
        const t = Math.abs(Math.sin(u * Math.PI * 2.3 + seed));
        h = 0.35 + 0.55 * Math.pow(t, 3) + 0.1 * Math.sin(u * 23 + seed);
      } else if (kind === 'dunes') {
        const m = clamp((x / W - 0.45) / 0.25, 0, 1);
        h = m * (0.35 + 0.25 * Math.sin(u * 9 + seed));
      } else if (kind === 'far-right') {
        const m = clamp((x / W - 0.5) / 0.2, 0, 1);
        h = m * (0.4 + 0.3 * Math.sin(u * 4.1 + seed) + 0.15 * Math.sin(u * 11 + seed));
      } else if (kind === 'mesa') {
        const nz = Math.sin(u * 5.1 + seed) + 0.6 * Math.sin(u * 11.3 + seed * 2.1);
        const s1 = clamp((nz + 0.25) / 0.14, 0, 1), s2 = clamp((nz - 0.55) / 0.12, 0, 1);
        h = 0.12 + 0.42 * s1 * s1 * (3 - 2 * s1) + 0.4 * s2 * s2 * (3 - 2 * s2) + 0.03 * Math.sin(u * 47 + seed);
      } else if (kind === 'canopy') {
        h = 0.42 + 0.2 * Math.sin(u * 5 + seed) + 0.34 * Math.abs(Math.sin(u * 33 + seed * 2)) * (0.6 + 0.4 * Math.sin(u * 11 + seed));
      } else {
        h = 0.5 + 0.3 * Math.sin(u * 2 * Math.PI * 1.3 + seed) + 0.15 * Math.sin(u * 2 * Math.PI * 3.7 + seed * 2);
      }
      c.lineTo(x, HOR - amp * h);
    }
  }
  c.lineTo(W, HOR + 2);
  c.closePath();
  c.fill();
}

/* ===== depth for photo cards: smaller copies of each picture (mip chain), one-colour outlines (fog, cast shadows) ===== */
const MIPS = new WeakMap(), SILS = new WeakMap(), SOFTS = new WeakMap();
/* 23.12: male kopie i sylwetki sa ImageBitmap, nie <canvas>: przegladarka rysuje je wyraznie szybciej (z <canvas> za kazdym razem robi migawke) */
const OSC = (() => { try { return typeof OffscreenCanvas === 'function' && !!new OffscreenCanvas(2, 2).getContext('2d') && typeof OffscreenCanvas.prototype.transferToImageBitmap === 'function'; } catch (e) { return false; } })();
function plotno(w, h) { if (OSC) return new OffscreenCanvas(w, h); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
function gotowe(cv) { return cv.transferToImageBitmap ? cv.transferToImageBitmap() : cv; }
R.plotno = plotno; R.gotowe = gotowe; R.mip = (im, px) => mipG(im, px);
function mipList(im) { let L = MIPS.get(im); if (!L) { L = [im]; L.w = [im.width]; L.g = null; L.t = 0; L.q = false; L.a = null; MIPS.set(im, L); } return L; }
function mipLevel(L, tw) {
  const w = L.w; let k = 0;
  while (w[k] * 0.5 >= tw && w[k] > 24) {
    if (!L[k + 1]) {
      const a = L[k], w2 = Math.max(1, Math.round(a.width / 2)), h2 = Math.max(1, Math.round(a.height / 2)), cv = plotno(w2, h2);
      const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, w2, h2); L[k + 1] = gotowe(cv); w[k + 1] = w2;
    }
    k++;
  }
  return k;
}
function mipFor(im, tw) {                         // the smallest halving of the picture that is still at least tw pixels wide
  if (!im || !(im.width > 0) || tw >= im.width * 0.5) return im;
  const L = mipList(im); return L[mipLevel(L, tw)];
}
/* 23.12 (Jakub: jazda nie jest plynna): zdjecia w pelnej rozdzielczosci leza w zwyklej pamieci. Karta graficzna trzyma ich tylko
   czesc, wiec przy bliskich roslinach wysylala je od nowa po kilka na klatke (4 ms kazde) i obraz stawal na 30-130 ms. Tu bliskie
   zdjecia dostaja wlasna kopie w pamieci karty: najwyzej jedna nowa na klatke (do tego czasu rysuje sie kopia o polowe mniejsza,
   na tej odleglosci tak samo ostra), a kopie nieuzywane od 12 s znikaja, gdy razem maja ponad 130 mln pikseli. */
const GPU = { q: [], all: new Set(), px: 0, fr: 0, max: WEB && !(navigator.deviceMemory >= 8) ? 60e6 : 130e6 };   // na stronie: na slabszym sprzecie mniejszy zapas
function gpuZero() { for (const M of GPU.all) { if (M.g) M.g.close(); M.g = null; } GPU.all.clear(); GPU.px = 0; for (const L of GPU.q) L.q = false; GPU.q = []; }
function mipG(im, tw) {
  if (!im || !(im.width > 0)) return im;
  const L = mipList(im), k = tw >= L.w[0] * 0.5 ? 0 : mipLevel(L, tw);
  if (k || !OSC) return L[k];
  L.t = GPU.fr; if (L.g) return L.g;
  if (!L.q) { L.q = true; GPU.q.push(L); }
  return L[1] || im;
}
function gpuTick() {
  GPU.fr++;
  const L = GPU.q.shift();
  if (L) { L.q = false; const im = L[0]; if (!L.g && im.width > 0) { const cv = plotno(im.width, im.height); cv.getContext('2d').drawImage(im, 0, 0); L.g = gotowe(cv); GPU.all.add(L); GPU.px += im.width * im.height; } }
  if (GPU.fr % 60 === 0 && GPU.px > GPU.max) for (const M of GPU.all) if (GPU.fr - M.t > 720) { GPU.px -= M.g.width * M.g.height; M.g.close(); M.g = null; GPU.all.delete(M); if (GPU.px < GPU.max * 0.85) break; }
}
R._gpu = GPU;
/* 23.12: atlas. Dalsze karty to 1500-2500 malych rysunkow na klatke z kilkuset roznych obrazkow (kazda roslina w kilku wielkosciach,
   osobno sylwetka mgly i cienia) i przegladarka traci czas na przelaczanie miedzy nimi. Wszystkie male kopie zdjec planszy (do 160 px) leza
   wiec na jednym duzym obrazku w trzech pietrach: kolor, sylwetki w kolorze mgly, sylwetki w kolorze cienia. Gdy kolor mgly albo cienia
   zmieni sie o 4 stopnie, caly obrazek sklada sie od nowa piecioma ruchami, zamiast przemalowywac kazda sylwetke osobno. */
const ATL = { id: 0, T: null, gen: -1, bm: null, bf: null, bs: null, W: 1024, H: 0, fog: '', sun: '', n: 0, off: false };
R._atl = ATL;
function atlasBuduj(T) {
  ATL.T = T; ATL.gen = T._gen; ATL.id++; for (const k of ['bm', 'bf', 'bs']) { if (ATL[k] && ATL[k].close) ATL[k].close(); ATL[k] = null; } ATL.n = 0;
  if (!OSC) return;
  const l = [];
  for (const k in T.assets) {
    const im = T._img[k], L = im && MIPS.get(im); if (!L) continue;
    for (let j = 0; j < L.length; j++) if (L[j].width <= 72 && L[j].height <= 144 && L[j].width > 2) l.push([L, j, L[j].width, L[j].height]);
  }
  l.sort((a, b) => b[3] - a[3]);
  let x = 2, y = 2, row = 0;
  for (const e of l) { if (x + e[2] + 2 > ATL.W) { x = 2; y += row + 3; row = 0; } e[4] = x; e[5] = y; x += e[2] + 3; row = Math.max(row, e[3]); }
  const H = y + row + 2; if (!l.length || H > 4096) return;
  const cv = plotno(ATL.W, H), c = cv.getContext('2d');
  for (const e of l) { c.drawImage(e[0][e[1]], e[4], e[5]); const L = e[0]; if (!L.a || L.ka !== ATL.id) { L.a = []; L.ka = ATL.id; L.k0 = 99; } L.a[e[1]] = { id: ATL.id, x: e[4], y: e[5], w: e[2], h: e[3] }; if (e[1] < L.k0) L.k0 = e[1]; }
  ATL.bm = gotowe(cv); ATL.H = H; ATL.fog = ATL.sun = ''; ATL.n = l.length;
}
function atlasZero() { for (const k of ['bm', 'bf', 'bs']) { if (ATL[k] && ATL[k].close) ATL[k].close(); ATL[k] = null; } ATL.T = null; }
function atlasTick(T, fog, sun) {
  if (!T.cull || ATL.off) return;
  if (WARM.T !== T || WARM.gen !== T._gen || !WARM.k || WARM.i < WARM.k.length) { if (ATL.T !== T && ATL.bm) atlasZero(); return; }   // dopiero gdy sa wszystkie male kopie
  if (ATL.T !== T || ATL.gen !== T._gen) atlasBuduj(T);
  if (!ATL.bm) return;
  const W = ATL.W, H = ATL.H, farba = (kol) => { const cv = plotno(W, H), c = cv.getContext('2d'); c.drawImage(ATL.bm, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = kol; c.fillRect(0, 0, W, H); return gotowe(cv); };
  if (!ATL.bf || blisko(ATL.fog, fog) >= 4) { if (ATL.bf) ATL.bf.close(); ATL.bf = farba(fog); ATL.fog = fog; }
  if (!ATL.bs || blisko(ATL.sun, sun) >= 4) { if (ATL.bs) ATL.bs.close(); ATL.bs = farba(sun); ATL.sun = sun; }
}
/* obrazek w wielkosci dobranej do ekranu: z atlasu, jesli tam jest, inaczej osobna kopia */
function rysMip(c, im, tw, x, y, w, h) {
  const L = mipList(im);
  if (L.a !== null && ATL.bm && tw < L.w[0] * 0.5) { const e = L.a[mipLevel(L, tw)]; if (e !== undefined && e.id === ATL.id) return DRAW_IMAGE.call(c, ATL.bm, e.x, e.y, e.w, e.h, x, y, w, h); }
  DRAW_IMAGE.call(c, mipG(im, tw), x, y, w, h);
}
function rysSil(c, im, tw, slot, col, x, y, w, h) {
  const L = mipList(im);
  /* sylwetka zawsze z atlasu, takze dla bliskich kart (tam mgla ma 5-30% krycia i miekki brzeg sylwetki jest niewidoczny): nic nie trzeba
     przemalowywac osobno, gdy o zachodzie zmienia sie kolor powietrza */
  if (L.a !== null && ATL.bm && L.ka === ATL.id) { const e = L.a[tw < L.w[0] * 0.5 ? Math.max(L.k0, mipLevel(L, tw)) : L.k0]; if (e !== undefined) return DRAW_IMAGE.call(c, slot === 'f' ? ATL.bf : ATL.bs, e.x, e.y, e.w, e.h, x, y, w, h); }
  DRAW_IMAGE.call(c, silFor(mipFor(im, tw), col, slot), x, y, w, h);
}
/* the picture's outline filled with one colour. One canvas per picture and slot ('f' fog veil, 's' cast shadow), recoloured
   in place when the colour changes. 30.11: a world whose fog and shadow colours follow the time of day (dzungla) asked for
   a new colour almost every second; the old cache made a new canvas per colour for every card on screen (hundreds of
   canvases per step, never freed) and the game stalled through the whole sunset. Recolouring has a per-frame budget
   (SILB, in pixels): over it a card keeps last colour for a frame or two, which nobody can see.
   23.12: the hitches came back with denser jungle: up to 30 recoloured outlines in one frame stalled the graphics card (33-130 ms).
   Now at most 3 a frame, and only when the colour has moved by 5 levels or more (under the veil that is 1-2 levels on screen). */
let SILN = 0;
const RGBS = new Map();
function rgbOf(col) { let a = RGBS.get(col); if (!a) { a = (String(col).match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); if (RGBS.size > 400) RGBS.clear(); RGBS.set(col, a); } return a; }
function blisko(a, b) { const p = rgbOf(a), q = rgbOf(b); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])); }
function silFor(im, col, slot) {
  let m = SILS.get(im); if (!m) { m = {}; SILS.set(im, m); }
  const k = slot || col;
  let e = m[k];
  if (e) { if (e.col === col) return e.cv; const d = blisko(e.col, col); if (d < 5 || SILN >= (d > 60 ? 12 : 3)) return e.cv; SILN++; }
  if (!e) e = m[k] = { cv: null, col: '' };
  const w = im.width, h = im.height, cv = OSC || !e.cv ? plotno(w, h) : e.cv, x = cv.getContext('2d');
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  if (OSC && e.cv && e.cv.close) e.cv.close();
  e.cv = gotowe(cv); e.col = col;
  return e.cv;
}
/* 30.11: the blur used to see transparent pixels past the left and right edges, so every tile had a faint see-through column at
   its edge and a thin vertical line showed where two tiles met (sky, hills). Now the picture gets its neighbours on both sides
   before blurring: mirrored copies (the layer mirrors every other tile) or, for strips drawn with mirror: false, plain copies. */
function softFor(im, w, h, r, top, wrap) {        // the picture at its size on screen, slightly blurred; optional see-through fade at the top
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
  const key = w + 'x' + h + ':' + r + ':' + (top || 0) + ':' + (wrap ? 1 : 0);
  let m = SOFTS.get(im); if (m && m.key === key) return m.cv;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high';
  const src = mipFor(im, w);
  if (r > 0 && 'filter' in x) {
    const p = Math.min(w, Math.ceil(4 * r) + 2), pad = document.createElement('canvas'); pad.width = w + 2 * p; pad.height = h;
    const y = pad.getContext('2d'); y.imageSmoothingQuality = 'high';
    const i0 = src.width > 8 ? 1 : 0, iw = src.width - 2 * i0, ih = src.height;   // 15.12: bez skrajnych kolumn (patrz drawImgLayer)
    y.drawImage(src, i0, 0, iw, ih, p, 0, w, h);
    if (wrap) { y.drawImage(src, i0, 0, iw, ih, p - w, 0, w, h); y.drawImage(src, i0, 0, iw, ih, p + w, 0, w, h); }
    else { y.save(); y.translate(p, 0); y.scale(-1, 1); y.drawImage(src, i0, 0, iw, ih, 0, 0, w, h); y.restore(); y.save(); y.translate(p + 2 * w, 0); y.scale(-1, 1); y.drawImage(src, i0, 0, iw, ih, 0, 0, w, h); y.restore(); }
    x.filter = 'blur(' + r + 'px)'; x.drawImage(pad, -p, 0); x.filter = 'none';
  } else x.drawImage(src, 0, 0, w, h);
  if (top) { x.globalCompositeOperation = 'destination-in'; const gr = x.createLinearGradient(0, 0, 0, h * top); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
  SOFTS.set(im, { key, cv });
  return cv;
}
/* aerial perspective: while a world with haze draws its cards, every picture drawn with drawImage(im, x, y, w, h)
   comes from a copy matched to its size on screen (far = softer) and gets a veil of fog colour over it */
const DRAW_IMAGE = CanvasRenderingContext2D.prototype.drawImage;
const AER = { hz: 0, r: 0, fog: '', s: 0 };          // s: skala rysowanej karty (px na metr), 0 = odczytaj z plotna
function aerDraw(im, x, y, w, h) {
  if (arguments.length !== 5 || !im || !(im.width > 0)) return DRAW_IMAGE.apply(this, arguments);
  let k = AER.s; if (!k) { const t = this.getTransform(); k = Math.hypot(t.a, t.b); }
  const sw = Math.abs(w) * k;
  rysMip(this, im, sw / Math.max(AER.r, 1), x, y, w, h);
  if (AER.hz > 0.01) { const ga = this.globalAlpha; this.globalAlpha = ga * AER.hz; rysSil(this, im, Math.min(sw * 0.6, im.width * 0.24), 'f', AER.fog, x, y, w, h); this.globalAlpha = ga; }
}
/* cast shadows: one sun for the whole world (shadows: { x, z, a, color }); a card's outline is laid on the ground,
   x metres to the right and z metres away from the camera for every metre of height.
   The top of a tall object throws its shadow further away, where perspective makes everything smaller, so the depth (q) and
   the sideways shift both shrink by F / (F + z * height * s). Without that a tall card close to the camera (an iceberg being
   passed) threw a shadow that climbed up the screen. SUN.s, SUN.camH and SUN.F belong to the object being drawn. */
const SUN = { on: false, under: false, kx: 0, kz: 0, q: 0, kxe: 0, s: 1, camH: 1, F: 1, a: 0, a0: 0, col: '', rgb: '' };
/* 01.12: shadows: { under: true } (photo worlds only): a shadow is drawn 'destination-over', i.e. behind everything already on the
   top canvas. Cards are drawn far to near, so the shadow lies on the ground under the farther cards and the nearer ones cover it.
   Before, a shadow falling away from the camera was painted over plants standing further back (dzungla 01.12). */
function sunAt(h) { const f = SUN.F / (SUN.F + SUN.kz * Math.max(0, h) * SUN.s); return [SUN.kz * SUN.camH * SUN.s / SUN.F * f, SUN.kx * f]; }
function sunFor(s, camH, F, h) { SUN.s = s; SUN.camH = Math.max(0.4, camH); SUN.F = F; const r = sunAt(h); SUN.q = r[0]; SUN.kxe = r[1]; }
R.shadow = (c, im, x, y, w, h, flip, k, rot) => {         // rot: the object leans (rider), its shadow leans with it
  if (!SUN.on || !im || SUN.a < 0.01 || R.pass) return;
  const qk = sunAt(Math.abs(h));
  if (qk[0] * Math.abs(h) * SUN.s < (SUN.under ? 1.5 : 0.7) || c.globalAlpha * SUN.a * (k == null ? 1 : k) < 0.012) return;   // 23.12: cien nizszy niz piksel albo prawie niewidoczny
  c.save(); if (SUN.under) c.globalCompositeOperation = 'destination-over';
  c.transform(1, 0, -qk[1], qk[0], 0, 0); if (rot) c.rotate(rot); if (flip) c.scale(-1, 1);
  c.globalAlpha *= SUN.a * (k == null ? 1 : k);
  rysSil(c, im, 40, 's', SUN.col, x, y, w, h);
  c.restore();
};
R.shadowPath = (c, fn, k, blur) => {              // shadow of a shape drawn in code: fn(c) builds the path in the card's own metres
  if (!SUN.on || SUN.a < 0.01 || R.pass) return;
  c.save(); if (SUN.under) c.globalCompositeOperation = 'destination-over';
  if (blur > 0.5 && 'filter' in c) c.filter = 'blur(' + blur.toFixed(1) + 'px)';
  c.transform(1, 0, -SUN.kxe, SUN.q, 0, 0); c.beginPath(); fn(c);
  c.fillStyle = 'rgba(' + SUN.rgb + ',' + (SUN.a * (k == null ? 1 : k)).toFixed(3) + ')'; c.fill(); c.restore();
};

/* photo layer: a wide picture tiled sideways (mirrored every other tile, so it never shows a seam) */
function drawImgLayer(v, T, L) {
  let im = L.im || (T._img && T._img[L.img]); if (!im || (L.alpha != null && L.alpha < 0.004)) return;
  const c = v.c, W = v.W, H = v.H;
  const hh = (L.h || 0.42) * H, ww = L.ww || im.width * hh / im.height * (L.sx || 1), y = v.HOR + (L.y || 0) * H - hh;
  im = (L.soft || L.fadeTop) ? softFor(im, ww, hh, Math.round((L.soft || 0) * H / 72) / 10, L.fadeTop || 0, L.mirror === false) : mipFor(im, ww);
  const per = 2 * ww;
  let off = (bgX * W * (L.par || 0) + (L.drift || 0) * ENV.time * W + (L.x || 0) * W) % per; if (off < 0) off += per;
  if (L.alpha != null) c.globalAlpha = L.alpha;
  /* 15.12 (Jakub: co jakis czas pionowe ciemne migajace kreski od gory ekranu do horyzontu): przy skalowaniu karta graficzna probkuje
     tez piksele spoza obrazka i skrajna kolumna kafla wychodzi ciemna i polprzezroczysta. Kafel bierze obrazek bez skrajnej kolumny
     z kazdej strony, wiec na styku kafli sa tylko piksele ze srodka obrazka. */
  const sx0 = im.width > 8 ? 1 : 0, sw0 = im.width - 2 * sx0, sh0 = im.height;
  for (let x = -off, n = 0; x < W; x += ww, n++) {
    if (x + ww <= 0) continue;
    const xa = Math.round(x), wa = Math.round(x + ww) - xa;        // whole pixels: tiles meet without a gap or a doubled edge
    if (L.mirror !== false && (n & 1)) { c.save(); c.translate(xa + wa, y); c.scale(-1, 1); c.drawImage(im, sx0, 0, sw0, sh0, 0, 0, wa, hh); c.restore(); }
    else c.drawImage(im, sx0, 0, sw0, sh0, xa, y, wa, hh);
  }
  c.globalAlpha = 1;
}

R.layer = (v, T, L) => drawImgLayer(v, T, L);        // for a world's own { draw } layer (e.g. strips that change along the route)

/* a picture of the land and sea below, seen under the horizon when the camera is high up.
   With fit: the picture fills only the strip between the horizon and the far edge of the drawn ground (it is the
   land beyond it), squeezed like everything that far away, faded in at the top and veiled with fog. */
function drawVista(v, T, camY, time) {
  const V = T.vista, im0 = T._img && T._img[V.img]; if (!im0) return;
  const k = clamp((camY - (V.from || 3)) / ((V.full || 10) - (V.from || 3)), 0, 1); if (k <= 0.01) return;
  ENV.time = time;
  if (!V.fit) { V.h = V.h || 0.2; drawImgLayer(v, T, { img: V.img, h: V.h, y: V.y != null ? V.y : V.h, par: V.par || 0.12, alpha: k }); return; }
  let edge = v.H; for (let n = 1; n <= DRAWN; n++) if (PTS[n].sy < edge) edge = PTS[n].sy;
  const gap = edge - v.HOR; if (gap < 2) return;
  if (!T._vista || T._vista.src !== im0) {           // once: cut off the sky part, veil it with fog
    const cr = V.crop || [0, 1], y0 = Math.round(im0.height * cr[0]), y1 = Math.round(im0.height * cr[1]);
    const src = mipFor(im0, 2048), sc = src.width / im0.width, cv = document.createElement('canvas');
    cv.width = src.width; cv.height = Math.max(1, Math.round((y1 - y0) * sc));
    const x = cv.getContext('2d'); x.drawImage(src, 0, y0 * sc, src.width, cv.height, 0, 0, cv.width, cv.height);
    if (V.haze) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = V.haze; x.fillStyle = T._fogCss; x.fillRect(0, 0, cv.width, cv.height); x.globalAlpha = 1; }
    const ft = V.fadeTop == null ? 0.3 : V.fadeTop;
    if (ft) { x.globalCompositeOperation = 'destination-in'; const gr = x.createLinearGradient(0, 0, 0, cv.height * ft); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = gr; x.fillRect(0, 0, cv.width, cv.height); }
    T._vista = { src: im0, cv };
  }
  const hh = gap * (V.fit || 1.6);                    // reaches under the ground, so no strip of sky shows between them
  /* the width stays fixed (V.ww x screen width): when the camera goes down a hill only the height of the strip shrinks.
     With the width tied to the height the whole picture shrank towards the left edge and the floes slid sideways. */
  drawImgLayer(v, T, { im: T._vista.cv, h: hh / v.H, y: (hh - (V.lift || 1)) / v.H, ww: v.W * (V.ww || 0.9), par: V.par || 0.12, alpha: k });
}

function drawFlyers(v, F, time) {
  const c = v.c, W = v.W, H = v.H, HOR = v.HOR, n = F.n || 3;
  for (let k = 0; k < n; k++) {
    let u = (0.2 + k * 0.27 + time * 0.012 * (1 + k * 0.3) - bgX * 0.1) % 1.2; if (u < 0) u += 1.2;
    const gx = (u - 0.1) * W, gy = HOR * (0.35 + 0.12 * Math.sin(time * 0.6 + k * 2));
    if (F.kind === 'ptero') {
      const gw = H * 0.036 * (1 - k * 0.18), fl = Math.sin(time * 3.2 + k * 1.7) * gw * 0.55;
      c.fillStyle = F.color || 'rgba(70,60,80,0.8)';
      g.tri(c, gx - gw * 0.1, gy, gx - gw * 1.1, gy - fl, gx - gw * 0.5, gy + gw * 0.22);
      g.tri(c, gx + gw * 0.1, gy, gx + gw * 1.1, gy - fl, gx + gw * 0.5, gy + gw * 0.22);
      g.ell(c, gx, gy + gw * 0.05, gw * 0.3, gw * 0.12);
      g.tri(c, gx + gw * 0.2, gy - gw * 0.04, gx + gw * 0.75, gy + gw * 0.04, gx + gw * 0.2, gy + gw * 0.12);
      g.tri(c, gx + gw * 0.22, gy - gw * 0.02, gx - gw * 0.1, gy - gw * 0.3, gx + gw * 0.05, gy + gw * 0.04);
    } else {
      const gw = H * 0.016, fl = Math.sin(time * 6 + k) * gw * 0.35;
      c.strokeStyle = F.color || 'rgba(40,60,80,0.75)'; c.lineWidth = Math.max(1, H * 0.003); c.lineCap = 'round';
      c.beginPath(); c.moveTo(gx - gw, gy - fl); c.quadraticCurveTo(gx - gw * 0.4, gy - gw * 0.5, gx, gy); c.quadraticCurveTo(gx + gw * 0.4, gy - gw * 0.5, gx + gw, gy - fl); c.stroke();
    }
  }
}

function drawBackground(v, T, time) {
  const c = v.c, W = v.W, H = v.H, HOR = v.HOR;
  const gr = c.createLinearGradient(0, 0, 0, HOR);
  gr.addColorStop(0, T.sky[0]); gr.addColorStop(1, T.sky[1]);
  c.fillStyle = gr; c.fillRect(0, 0, W, HOR + 2);
  ENV.time = time; ENV.bgX = bgX; ENV.W = W; ENV.H = H; ENV.HOR = HOR;
  if (T.sun !== false) {
    const S = T.sun || {};
    let sx = (W * (S.x || 0.74) - bgX * W * 0.06) % (W * 1.3); if (sx < -W * 0.15) sx += W * 1.3;
    const sy = HOR * (S.y || 0.3), sr = H * (S.r || 0.055), gl = S.glow || '255,250,215';
    const sg = c.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3.2);
    sg.addColorStop(0, 'rgba(' + gl + ',0.85)'); sg.addColorStop(1, 'rgba(' + gl + ',0)');
    c.fillStyle = sg; c.fillRect(sx - sr * 3.2, sy - sr * 3.2, sr * 6.4, sr * 6.4);
    c.fillStyle = S.color || '#fff3c0'; circle(c, sx, sy, sr);
  }
  if (T.clouds !== false) {
    c.fillStyle = (T.clouds && T.clouds.color) || 'rgba(255,255,255,0.9)';
    for (const cl of CLOUDS) {
      let u = (cl.x - bgX * 0.12 + time * cl.v * 0.004) % 1.5; if (u < 0) u += 1.5;
      const cx = (u - 0.25) * W, cy = cl.y * HOR, r = cl.s * H * 0.045;
      circle(c, cx, cy, r); circle(c, cx + r * 1.1, cy + r * 0.2, r * 0.8); circle(c, cx - r * 1.1, cy + r * 0.25, r * 0.7); circle(c, cx + r * 0.3, cy - r * 0.45, r * 0.75);
    }
  }
  for (const L of T.layers) {
    if (L.draw) { c.save(); try { L.draw(c, v, ENV); } catch (e) { console.error('warstwa tla w swiecie ' + T.id, e); L.draw = null; } c.restore(); }
    else if (L.img) drawImgLayer(v, T, L);
    else if (L.kind || L.color) drawLayer(v, L);
  }
  if (T.flyers) drawFlyers(v, T.flyers, time);
}

/* ---------- standard sprite library (meters; origin = ground, up = -y) ---------- */
Object.assign(R.sprites, {
  pine(c, sp) {
    const h = sp.h;
    c.fillStyle = '#6b4a2b'; c.fillRect(-0.13, -h * 0.24, 0.26, h * 0.24);
    const gg = sp.snow ? ['#2e6a52', '#3a7c60'] : ['#1d6a39', '#2a8048'];
    for (let k = 0; k < 3; k++) {
      const y0 = -h * (0.17 + k * 0.24), w = h * (0.34 - k * 0.075), th = h * 0.42;
      c.fillStyle = gg[k & 1]; quad(c, -w, y0, w, y0, 0.02, y0 - th, -0.02, y0 - th);
      if (sp.snow) { c.fillStyle = '#fbfdff'; quad(c, -w * 0.42, y0 - th * 0.58, w * 0.42, y0 - th * 0.58, 0.01, y0 - th, -0.01, y0 - th); c.fillRect(-w, y0 - 0.12, w * 2, 0.12); }
    }
  },
  leafy(c, sp) {
    const h = sp.h;
    c.fillStyle = '#7a5532'; c.fillRect(-0.15, -h * 0.46, 0.3, h * 0.46);
    c.fillStyle = sp.col || '#3b9343'; circle(c, 0, -h * 0.64, h * 0.3); circle(c, -h * 0.21, -h * 0.5, h * 0.22); circle(c, h * 0.21, -h * 0.52, h * 0.22);
    c.fillStyle = sp.col2 || '#4fae52'; circle(c, -h * 0.07, -h * 0.74, h * 0.15);
  },
  birch(c, sp) {
    const h = sp.h;
    c.fillStyle = '#f1efe8'; c.fillRect(-0.1, -h * 0.62, 0.2, h * 0.62);
    c.fillStyle = '#2a2a2a'; for (let k = 1; k < 6; k++) c.fillRect(k % 2 ? -0.1 : 0, -h * 0.1 * k, 0.1, 0.06);
    c.fillStyle = '#8cc24f'; circle(c, 0, -h * 0.72, h * 0.2); circle(c, -h * 0.13, -h * 0.6, h * 0.15); circle(c, h * 0.13, -h * 0.62, h * 0.15);
  },
  bush(c, sp) { const r = sp.h; c.fillStyle = sp.col || '#367f39'; circle(c, -r * 0.6, -r * 0.6, r * 0.65); circle(c, r * 0.6, -r * 0.58, r * 0.6); c.fillStyle = sp.col2 || '#45a047'; circle(c, 0, -r * 0.85, r * 0.75); },
  mound(c, sp) { const r = sp.h; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, r * 1.6, r, 0, Math.PI, 0); c.fill(); c.fillStyle = '#dce8f4'; c.beginPath(); c.ellipse(r * 0.3, 0, r * 1.1, r * 0.45, 0, Math.PI, 0); c.fill(); },
  rock(c, sp) {
    const h = sp.h, w = h * 1.35;
    c.fillStyle = sp.col || '#8d8f96';
    c.beginPath(); c.moveTo(-w * 0.5, 0); c.lineTo(-w * 0.38, -h * 0.6); c.lineTo(-w * 0.1, -h); c.lineTo(w * 0.28, -h * 0.82); c.lineTo(w * 0.5, -h * 0.3); c.lineTo(w * 0.46, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)';
    c.beginPath(); c.moveTo(-w * 0.38, -h * 0.6); c.lineTo(-w * 0.1, -h); c.lineTo(w * 0.06, -h * 0.55); c.lineTo(-w * 0.2, -h * 0.35); c.closePath(); c.fill();
  },
  mushroom(c) {
    c.fillStyle = '#f4ead6'; c.fillRect(-0.06, -0.24, 0.12, 0.24);
    c.fillStyle = '#e0383b'; c.beginPath(); c.ellipse(0, -0.24, 0.21, 0.16, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#fff'; circle(c, -0.09, -0.3, 0.03); circle(c, 0.05, -0.35, 0.032); circle(c, 0.12, -0.28, 0.025);
  },
  flowers(c, sp) {
    const cols = ['#ff5d8f', '#ffd23f', '#ffffff', '#b07cff'];
    for (let k = 0; k < 5; k++) {
      const x = (k - 2) * 0.17 + (rnd(k, (sp.c || 0) * 1000) - 0.5) * 0.08, h = 0.16 + rnd(k, 5) * 0.12;
      c.fillStyle = '#3f8f3a'; c.fillRect(x - 0.01, -h, 0.02, h);
      c.fillStyle = cols[(k + Math.floor((sp.c || 0) * 4)) % 4]; circle(c, x, -h, 0.045);
    }
  },
  rabbit(c, sp) {
    c.save(); c.scale(sp.face || 1, 1);
    const fur = sp.white ? '#f4f6fa' : '#a8896a', ear = sp.white ? '#ffd0d8' : '#c9a88a';
    c.fillStyle = fur; g.ell(c, 0, -0.17, 0.2, 0.15);
    circle(c, 0.17, -0.31, 0.1);
    g.ell(c, 0.13, -0.47, 0.035, 0.12, -0.2); g.ell(c, 0.21, -0.46, 0.035, 0.12, 0.25);
    c.fillStyle = ear; g.ell(c, 0.13, -0.47, 0.015, 0.08, -0.2);
    c.fillStyle = '#fff'; circle(c, -0.2, -0.2, 0.05);
    c.fillStyle = '#222'; circle(c, 0.21, -0.33, 0.018);
    c.restore();
  },
  hedgehog(c, sp) {
    c.save(); c.scale(sp.face || 1, 1);
    c.fillStyle = '#5a4130';
    c.beginPath(); c.moveTo(-0.24, 0);
    for (let k = 0; k <= 10; k++) { const a = Math.PI + k * Math.PI / 10, rr = k % 2 ? 0.27 : 0.2; c.lineTo(Math.cos(a) * rr * 1.05, Math.sin(a) * rr); }
    c.closePath(); c.fill();
    c.fillStyle = '#d9b48a'; g.ell(c, 0.2, -0.06, 0.09, 0.06, 0.2);
    c.fillStyle = '#222'; circle(c, 0.28, -0.07, 0.02); circle(c, 0.19, -0.09, 0.014);
    c.restore();
  },
  snowman(c, sp) {
    c.fillStyle = '#ffffff'; circle(c, 0, -0.38, 0.38); circle(c, 0, -1.0, 0.28); circle(c, 0, -1.44, 0.2);
    c.fillStyle = '#dbe6f2'; circle(c, 0.1, -0.33, 0.22);
    c.fillStyle = '#e33'; c.fillRect(-0.22, -1.27, 0.44, 0.08); c.fillRect(0.06, -1.27, 0.08, 0.3);
    c.fillStyle = '#222'; circle(c, -0.07, -1.5, 0.025); circle(c, 0.07, -1.5, 0.025); circle(c, 0, -0.95, 0.03); circle(c, 0, -0.82, 0.03);
    c.fillRect(-0.16, -1.66, 0.32, 0.05); c.fillRect(-0.1, -1.92, 0.2, 0.27);
    c.fillStyle = '#ff8a1f'; quad(c, 0, -1.47, 0.0, -1.41, 0.16 * (sp.face || 1), -1.43, 0.16 * (sp.face || 1), -1.44);
  },
  lamp(c) {
    c.fillStyle = '#4b5566'; c.fillRect(-0.04, -2.6, 0.08, 2.6); c.fillRect(-0.09, -2.7, 0.18, 0.1);
    c.fillStyle = 'rgba(255,226,140,0.35)'; circle(c, 0, -2.5, 0.32);
    c.fillStyle = '#ffe08c'; circle(c, 0, -2.5, 0.1);
  },
  palm(c, sp) {
    const h = sp.h, l = sp.lean || 0.15, tx = h * l, ty = -h;
    c.strokeStyle = '#9a6b3c'; c.lineWidth = 0.24; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(tx * 0.1, ty * 0.5, tx, ty); c.stroke();
    c.strokeStyle = '#7d5530'; c.lineWidth = 0.05;
    for (let k = 1; k < 7; k++) { const t = k / 7, px = tx * t * t * 0.9 + tx * 0.1 * t, py = ty * t; c.beginPath(); c.moveTo(px - 0.12, py); c.lineTo(px + 0.12, py + 0.05); c.stroke(); }
    c.fillStyle = sp.col || '#2f9a4a';
    for (let k = 0; k < 7; k++) { const a = -Math.PI * 0.95 + k * Math.PI * 0.95 / 3 + 0.1; c.save(); c.translate(tx, ty); c.rotate(a + Math.PI / 2); g.ell(c, 0, -h * 0.17, h * 0.05, h * 0.19); c.restore(); }
    c.fillStyle = '#6b4423'; circle(c, tx - 0.1, ty + 0.12, 0.1); circle(c, tx + 0.1, ty + 0.14, 0.1);
  },
  umbrella(c, sp) {
    const cols = sp.c < 0.33 ? ['#e8475f', '#fff'] : sp.c < 0.66 ? ['#2a7fd4', '#fff'] : ['#ffc531', '#ff7a1a'];
    c.fillStyle = sp.c < 0.5 ? '#ff9bb0' : '#7fd3ff'; c.fillRect(-0.9, -0.03, 1.5, 0.03);
    c.fillStyle = '#8a8a8a'; c.fillRect(-0.03, -2.1, 0.06, 2.1);
    for (let k = 0; k < 6; k++) { c.fillStyle = cols[k & 1]; c.beginPath(); c.moveTo(0, -2.1); c.arc(0, -2.0, 1.05, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); c.closePath(); c.fill(); }
  },
  castle(c) {
    c.fillStyle = '#e4c07c'; c.fillRect(-0.45, -0.35, 0.9, 0.35); c.fillRect(-0.55, -0.6, 0.25, 0.6); c.fillRect(0.3, -0.6, 0.25, 0.6); c.fillRect(-0.14, -0.75, 0.28, 0.4);
    c.fillStyle = '#c99f5c'; c.fillRect(-0.08, -0.2, 0.16, 0.2);
    c.fillStyle = '#e8475f'; g.tri(c, 0, -1.05, 0.18, -0.98, 0, -0.92); c.fillStyle = '#555'; c.fillRect(-0.01, -1.05, 0.02, 0.3);
  },
  crab(c) {
    c.fillStyle = '#e2483a'; g.ell(c, 0, -0.09, 0.16, 0.09);
    circle(c, -0.2, -0.16, 0.05); circle(c, 0.2, -0.16, 0.05);
    c.fillRect(-0.06, -0.24, 0.02, 0.08); c.fillRect(0.04, -0.24, 0.02, 0.08);
    c.fillStyle = '#fff'; circle(c, -0.05, -0.25, 0.025); circle(c, 0.05, -0.25, 0.025);
    c.fillStyle = '#222'; circle(c, -0.05, -0.25, 0.012); circle(c, 0.05, -0.25, 0.012);
  },
  ball(c, sp) {
    const cols = ['#e8475f', '#ffc531', '#2a7fd4', '#ffffff'];
    for (let k = 0; k < 4; k++) { c.fillStyle = cols[(k + Math.floor((sp.c || 0) * 4)) % 4]; c.beginPath(); c.moveTo(0, -0.18); c.arc(0, -0.18, 0.18, k * Math.PI / 2, (k + 1) * Math.PI / 2); c.closePath(); c.fill(); }
  },
  shell(c, sp) { c.fillStyle = sp.c < 0.5 ? '#ffd6c2' : '#fff4e6'; c.beginPath(); c.ellipse(0, -0.05, 0.1, 0.06, 0, Math.PI, 0); c.fill(); },
  boat(c, sp) {
    c.fillStyle = sp.c < 0.5 ? '#16213a' : '#e8475f'; quad(c, -1.6, -0.5, 1.6, -0.5, 1.1, 0.1, -1.1, 0.1);
    c.fillStyle = '#8a6a44'; c.fillRect(-0.05, -3.6, 0.1, 3.1);
    c.fillStyle = '#ffffff'; g.tri(c, 0.08, -3.5, 1.4, -0.75, 0.08, -0.75);
    c.fillStyle = '#f2f2f2'; g.tri(c, -0.08, -3.1, -1.1, -0.75, -0.08, -0.75);
  }
});

/* fog with distance; a world can set its own curve with haze: { near, pow, max } (renderScene picks it up) */
let FOGN = 25, FOGP = 1.35, FOGM = 0.88, FOGF = DRAWN * SEG;   // haze.far (01.12): fog reaches max at this distance (night: darkness closes in)
function fogFor(dz) { const t = clamp((dz - FOGN) / (FOGF - FOGN), 0, 1); return Math.pow(t, FOGP) * FOGM; }

function drawArchAt(c, p) {
  const half = RW + 0.45;
  c.save(); c.translate(p.sx, p.sy); c.scale(p.s, p.s);
  for (const sx of [-half, half]) {
    c.fillStyle = '#ffffff'; c.fillRect(sx - 0.09, -3.2, 0.18, 3.2);
    c.fillStyle = '#e8475f'; for (let k = 0; k < 8; k += 2) c.fillRect(sx - 0.09, -3.2 + k * 0.4, 0.18, 0.4);
  }
  rrect(c, -half - 0.15, -3.35, 2 * half + 0.3, 0.85, 0.15);
  c.fillStyle = '#ffc531'; c.fill(); c.lineWidth = 0.07; c.strokeStyle = '#16213a'; c.stroke();
  c.restore();
  const fs = 0.55 * p.s;
  if (fs > 7) {
    c.font = '800 ' + fs.toFixed(1) + 'px ' + FONT_D;
    c.fillStyle = '#16213a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(niceDist(p.i * SEG), p.sx, p.sy - 2.9 * p.s);
  }
}

const DYN = new Map(), DST = { z: 0, time: 0, speed: 0, dt: 0 };
const SHC = { cv: null, c: null };
/* 15.12: polany na chwile, np. tam, gdzie zwierze przechodzi przez sciezke (swiat wola R.polana): obiekty planszy (nieruchome)
   z odcinka z0..z1, |off| (albo off po stronie side) miedzy a i b, znikaja w 0,6 s; polana konczy sie, gdy Kajtek ja minie */
const POL = [];
R.polana = (o) => { if (state === 'ride' && o && o.z1 > o.z0) POL.push(Object.assign({ side: 0, a: 0.9, b: 6, t0: time, k: 0 }, o)); };
function polanyTick() {
  for (let j = POL.length - 1; j >= 0; j--) { const P = POL[j]; P.k = smooth(P.t0, P.t0 + 0.6, time); if (riderZ > P.z1 + 4) POL.splice(j, 1); }
}                  // 15.12: zaciemnienie z wycietym swiatlem lampki (T.shadeCut)
function collectDynamic(T, rz, time, spd) {
  DYN.clear();
  const add = (sp) => { const i = Math.floor(sp.z / SEG); let b = DYN.get(i); if (!b) DYN.set(i, b = []); b.push(sp); };
  if (LZ.sp.length && state === 'ride' && ride.world === T) for (const sp of LZ.sp) add(sp);   // 15.12: liczenie w glebi, jak inne obiekty
  if (!T.dynamic) return;
  DST.dt = clamp(time - DST.time, 0, 0.1); DST.z = rz; DST.time = time; DST.speed = spd;
  let l; try { l = T.dynamic(DST); } catch (e) { console.error('dynamic() w swiecie ' + T.id, e); T.dynamic = null; return; }
  if (!l) return;
  for (const sp of l) add(sp);
}
/* 15.12: zwierzeta i rzeczy do liczenia rysuja sie w glebi (DYN); ta funkcja rysuje je jeszcze raz nad nocnym zaciemnieniem
   (z kryciem k), tak jak bliskie litery, zeby dziecko widzialo zaby i slonie takze w nocy. */
function drawCountSprites(v, T, time, k) {
  const c = v.c, by = new Map();
  for (const sp of LZ.sp) { const i = Math.floor(sp.z / SEG); let b = by.get(i); if (!b) by.set(i, b = []); b.push(sp); }
  const HZ = T.haze;
  for (let n = DRAWN; n >= 1; n--) {
    const l = by.get(PTS[n].i); if (!l) continue;
    const p = PTS[n], fogT = fogFor(p.dz);
    if (HZ) { c.globalAlpha = k * (1 - smooth(DRAWN * SEG * 0.82, DRAWN * SEG, p.dz)); AER.hz = fogT; AER.r = (HZ.soft || 0) * smooth(HZ.sharp || 14, HZ.blur || 140, p.dz) * v.H / 720; AER.fog = T._fogCss; c.drawImage = aerDraw; }
    else c.globalAlpha = k * (1 - fogT * 0.85);
    const sun = SUN.on; SUN.on = false;              // bez drugiego cienia
    const gw = v.gw; v.gw = false;
    const pass = R.pass; R.pass = true;               // plamy pod stopami i cienie juz sa
    drawSpriteList(v, T, l, n, time, true);
    R.pass = pass; v.gw = gw; SUN.on = sun;
    if (HZ) delete c.drawImage;
    c.globalAlpha = 1;
  }
}
function drawSpriteList(v, T, list, n, time, moving) {
  const c = v.c, p = PTS[n];
  let CL = LZ.clear; if (CL && (state !== 'ride' || ride.world !== T)) CL = null;
  const inC = CL && !moving && p.z >= CL.z0 && p.z <= CL.z1, inU = CL && CL.uk && p.z >= CL.uz0 && p.z <= CL.uz1;
  let inP = null;
  if (POL.length && !moving && state === 'ride' && ride.world === T) for (const P of POL) if (p.z >= P.z0 && p.z <= P.z1) (inP || (inP = [])).push(P);
  const occ = OCC.on && !moving;
  for (const sp of list) {
    if (occ && sp._h === OCC.fr) continue;           // 23.12: zaslonieta w calosci przez blizsze karty albo poza kadrem
    const fn = T.sprites[sp.t] || R.sprites[sp.t];
    if (!fn || fn.flat) continue;
    let hide = 0, ga = -1;                           // 15.12: polana przy grupie do liczenia (LZ.clear)
    if ((inC || inU) && sp.t.charCodeAt(0) !== 95) {
      const o = sp.off * CL.side;
      if ((inU && (CL.uk.has(sp.t) || (sp.k && CL.uk.has(sp.t + ':' + sp.k)))) || (inC && o > CL.a && o < CL.b)) { if (CL.k > 0.99) continue; hide = CL.k; }
    }
    if (inP && sp.t.charCodeAt(0) !== 95) {
      let hk = 0; for (const P of inP) { const o = P.side ? sp.off * P.side : Math.abs(sp.off); if (o > P.a && o < P.b) hk = Math.max(hk, P.k); }
      if (hk > 0.99) continue; hide = Math.max(hide, hk);
    }
    let sx = p.sx, sy = p.sy, s = p.s;
    if (moving && n < DRAWN) { const q = PTS[n + 1], t = clamp(sp.z / SEG - p.i, 0, 1); sx += (q.sx - sx) * t; sy += (q.sy - sy) * t; s += (q.s - s) * t; }
    const x = sx + sp.off * s, reach = s * (sp.w || 8);
    if (x < -reach || x > v.W + reach) continue;
    if (hide > 0) { ga = c.globalAlpha; c.globalAlpha = ga * (1 - hide); }
    if (SUN.on) sunFor(s, v.camY - p.y, v.F, 1);     // the same shadow lies flatter the further away it is; shapes drawn in code are ~1 m tall
    AER.s = fn.karta ? s : 0; R.odl = 0.95 * v.H / s;
    if (occ && !R.debug && fn.karta && hide === 0 && !fn.glow && !R.pass && fn.karta(sp, T, R.odl, KO) && (!KO.pl || R.odl > 65)) {   // 23.12: zwykla nieruchoma karta: bez wywolania rysunku swiata
      kartaRysuj(c, KO, x, sy, s);
      if (v.gw) glowDepth(v, T, fn, sp, x, sy, s, time, c.globalAlpha);
      continue;
    }
    c.save(); c.translate(x, sy); c.scale(s, s);
    try { fn(c, sp, time, T); } catch (e) { console.error('obiekt "' + sp.t + '" w swiecie ' + T.id, e); T.sprites[sp.t] = () => {}; }
    c.restore();
    if (v.gw) glowDepth(v, T, fn, sp, x, sy, s, time, c.globalAlpha);   // 01.12: swiatla w warstwie z glebia (T.glowOcclude)
    else if (fn.glow && v.glow) v.glow.push({ g: fn.glow, sp, x, y: sy, s, a: c.globalAlpha });   // swiatla rysowane po zaciemnieniu (T.glow)
    if (ga >= 0) c.globalAlpha = ga;
    if (R.debug && s > 6) {                          // Rowerek.debug = true: podpisy obiektow, do kadrow dla grafikow
      const lab = String(sp.t).replace(/^zaslona_/, '') + (sp.h ? ' ' + (+sp.h).toFixed(1) + ' m' : ''), ga = c.globalAlpha;
      c.font = '700 13px ' + FONT_D; const tw = c.measureText(lab).width + 10, ly = sy - (sp.h || 1.6) * s - 24;
      c.globalAlpha = 1; c.fillStyle = 'rgba(232,71,95,0.92)'; c.fillRect(x - tw / 2, ly, tw, 19);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(lab, x, ly + 9.5); c.globalAlpha = ga;
    }
  }
  AER.s = 0; R.odl = 0;
}
/* 23.12: karta wprost na ekranie: cien, obrazek, mgla; te same wzory co R.shadow, R.card i aerDraw, ale bez save/translate/scale/restore */
function kartaRysuj(c, K, x, sy, s) {
  const w = K.w * s, h = K.h * s, im = K.im, ga = c.globalAlpha;
  if (SUN.on && K.sh > 0) {
    const qk = sunAt(K.h), a = SUN.a * K.sh;
    if (SUN.a >= 0.01 && qk[0] * h >= 1.5 && ga * a >= 0.012) {
      if (SUN.under) c.globalCompositeOperation = 'destination-over';
      c.globalAlpha = ga * a; c.setTransform(K.fl ? -s : s, 0, -qk[1] * s, qk[0] * s, x, sy);
      rysSil(c, im, 40, 's', SUN.col, K.x0, K.y0, K.w, K.h);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ga; if (SUN.under) c.globalCompositeOperation = 'source-over';
    }
  }
  const Y = sy + K.y0 * s; let X = x + K.x0 * s;
  if (K.fl) { c.setTransform(-1, 0, 0, 1, 0, 0); X = -x + K.x0 * s; }
  rysMip(c, im, w / Math.max(AER.r, 1), X, Y, w, h);
  if (AER.hz > 0.01) { c.globalAlpha = ga * AER.hz; rysSil(c, im, Math.min(w * 0.6, im.width * 0.24), 'f', AER.fog, X, Y, w, h); c.globalAlpha = ga; }
  if (K.fl) c.setTransform(1, 0, 0, 1, 0, 0);
}
/* 23.12 (Jakub: jazda nie jest plynna): pole swiata cull: true. Zanim cokolwiek sie narysuje, silnik idzie od najblizszych kart
   do najdalszych i w 96 kolumnach ekranu notuje, co juz jest na pewno zaslonite pelnym (nieprzezroczystym) kawalkiem zdjecia.
   Karta, ktorej cala tresc miesci sie w zaslonietym polu, nie jest rysowana: w dzungli to wiekszosc dalszych roslin.
   Profil zdjecia (w 32 kolumnach: gdzie jest tresc, gdzie pelne krycie) powstaje raz, z kopii 64 px. Liczy sie tylko dla kart
   z polem karta (R.card i podobne), ktore stoja nieruchomo; rysowane w kodzie, swiecace i ruchome rysuja sie zawsze. */
const OCC = { on: false, fr: 0, nb: 96, t: new Float32Array(96), b: new Float32Array(96), all: 0, hid: 0, off: false };
R._occ = OCC;
const PROFQ = 32, PROFS = new WeakMap(), KO = { im: null, w: 0, h: 0, x0: 0, y0: 0, fl: false, sh: 0, pl: null };
let PROFC = null;
function profil(im) {
  const m = mipFor(im, 64), w = 64, h = Math.max(8, Math.min(256, Math.round(64 * im.height / im.width)));
  if (!PROFC) { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; PROFC = cv.getContext('2d', { willReadFrequently: true }); }
  PROFC.clearRect(0, 0, 64, 256); PROFC.drawImage(m, 0, 0, w, h);
  const d = PROFC.getImageData(0, 0, w, h).data, P = { ot: new Float32Array(PROFQ), ob: new Float32Array(PROFQ), ct: new Float32Array(PROFQ), cb: new Float32Array(PROFQ) };
  for (let q = 0; q < PROFQ; q++) {
    let a0 = -1, a1 = -1, run = -1, bt = 0, bb = 0;
    for (let y = 0; y <= h; y++) {
      const i = (y * w + q * 2) * 4 + 3, a = y < h ? d[i] : 0, b = y < h ? d[i + 4] : 0;
      if (a > 6 || b > 6) { if (a0 < 0) a0 = y; a1 = y + 1; }
      if (a >= 243 && b >= 243) { if (run < 0) run = y; } else if (run >= 0) { if (y - run > bb - bt) { bt = run; bb = y; } run = -1; }
    }
    P.ct[q] = a0 < 0 ? 1 : Math.max(0, a0 - 1) / h; P.cb[q] = a0 < 0 ? 0 : Math.min(h, a1 + 1) / h;
    P.ot[q] = (bt + 0.5) / h; P.ob[q] = (bb - 0.5) / h; if (bb - bt < 3) { P.ot[q] = 1; P.ob[q] = 0; }
  }
  PROFS.set(im, P); return P;
}
function przeslon(v, T) {
  OCC.fr++; OCC.on = !!(T.cull && v.layered) && !OCC.off; if (!OCC.on) return;
  const nb = OCC.nb, W = v.W, H = v.H, bw = W / nb, tt = OCC.t, bb = OCC.b, fr = OCC.fr; tt.fill(1e9); bb.fill(-1e9);
  let CL = LZ.clear; if (CL && (state !== 'ride' || ride.world !== T)) CL = null;
  const pol = POL.length && state === 'ride' && ride.world === T;
  let all = 0, hid = 0;
  for (let n = 1; n <= DRAWN; n++) {
    const p = PTS[n], list = placeFor(T, p.i); if (!list.length) continue;
    const s = p.s, odl = 0.95 * H / s, clip = CLIP[n];
    let zaslania = p.dz < DRAWN * SEG * 0.8;                       // dalej karty robia sie polprzezroczyste
    if (CL && ((p.z >= CL.z0 && p.z <= CL.z1) || (CL.uk && p.z >= CL.uz0 && p.z <= CL.uz1))) zaslania = false;   // polana przy liczeniu: karty znikaja
    if (pol) for (const P of POL) if (p.z >= P.z0 && p.z <= P.z1) zaslania = false;
    for (const sp of list) {
      const fn = T.sprites[sp.t], kf = fn && fn.karta; if (!kf) continue;
      all++;
      if (!kf(sp, T, odl, KO)) { sp._h = fr; hid++; continue; }
      const L = p.sx + (sp.off + (KO.fl ? -(KO.x0 + KO.w) : KO.x0)) * s, ws = KO.w * s, Rr = L + ws, Y = p.sy + KO.y0 * s, hs = KO.h * s;
      /* cien i ciemna plama wysokiej karty wychodza poza nia: gdy cien widac, karta zostaje, inaczej ciemny pas na ziemi znikalby skokiem */
      let cien = false; const kh = KO.h;
      if (SUN.on && KO.sh > 0 && kh > 1.2 && p.dz < 70) { const f = v.F / (v.F + SUN.kz * kh * s), q = SUN.kz * Math.max(0.4, v.camY - p.y) * s / v.F * f * kh * s; cien = q >= 1.5 && Rr + SUN.kx * f * kh * s > 0 && L < W; }
      if (Rr < -2 || L > W + 2) { if (!cien && (p.dz > 12 || !KO.pl)) { sp._h = fr; hid++; } continue; }
      const P = PROFS.get(KO.im); if (!P) continue;
      const i0 = Math.max(0, Math.floor(L / bw)), i1 = Math.min(nb - 1, Math.floor(Rr / bw)), kq = PROFQ / ws, fl = KO.fl;
      let widac = !!fn.glow || cien || (KO.pl !== null && odl < 30);
      if (!widac) for (let i = i0; i <= i1; i++) {
        let q0 = Math.max(0, Math.floor((i * bw - L) * kq)), q1 = Math.min(PROFQ - 1, Math.floor(((i + 1) * bw - L) * kq));
        if (fl) { const t = PROFQ - 1 - q0; q0 = PROFQ - 1 - q1; q1 = t; }
        let ct = 1, cb = 0; for (let q = q0; q <= q1; q++) { if (P.ct[q] < ct) ct = P.ct[q]; if (P.cb[q] > cb) cb = P.cb[q]; }
        if (cb <= ct) continue;
        const y0 = Math.max(0, Y + ct * hs), y1 = Math.min(H, clip, Y + cb * hs); if (y1 <= y0) continue;
        if (tt[i] > y0 || bb[i] < y1 - 1) { widac = true; break; }
      }
      if (!widac) { sp._h = fr; hid++; continue; }
      if (!zaslania || ws < bw) continue;
      for (let i = Math.max(0, Math.ceil(L / bw)); i <= i1 && (i + 1) * bw <= Rr; i++) {
        let q0 = Math.max(0, Math.floor((i * bw - L) * kq)), q1 = Math.min(PROFQ - 1, Math.floor(((i + 1) * bw - L) * kq));
        if (fl) { const t = PROFQ - 1 - q0; q0 = PROFQ - 1 - q1; q1 = t; }
        let ot = 0, ob = 1; for (let q = q0; q <= q1; q++) { if (P.ot[q] > ot) ot = P.ot[q]; if (P.ob[q] < ob) ob = P.ob[q]; }
        const y0 = Y + ot * hs; let y1 = Y + ob * hs; if (y1 >= clip) y1 = H; if (y1 - y0 < 4) continue;
        if (tt[i] > bb[i]) { tt[i] = y0; bb[i] = y1; }
        else if (y0 <= bb[i] + 0.5 && y1 >= tt[i] - 0.5) { if (y0 < tt[i]) tt[i] = y0; if (y1 > bb[i]) bb[i] = y1; }
        else if (y1 - y0 > bb[i] - tt[i]) { tt[i] = y0; bb[i] = y1; }
      }
    }
  }
  OCC.all = all; OCC.hid = hid;
}
/* 23.12: male kopie zdjec i ich profile powstaja po trochu (ok. 3 ms na klatke) zaraz po wczytaniu planszy, a nie w chwili, gdy
   roslina pierwszy raz wjezdza w kadr: to byly pojedyncze zaciecia w czasie jazdy */
const WARM = { T: null, gen: -1, k: null, i: 0, j: 0 };
function rozgrzewka(T) {
  if (!T || !T.haze || !T.assets || T._pending) return;
  if (WARM.T !== T || WARM.gen !== T._gen) { WARM.T = T; WARM.gen = T._gen; WARM.k = Object.keys(T.assets); WARM.i = WARM.j = 0; }
  if (WARM.i >= WARM.k.length) {                       // potem kopie roslin w pelnej rozdzielczosci, po jednej co 5 klatek, do 90 mln pikseli (reszta w jezdzie, gdy bedzie potrzebna)
    if (WARM.j < WARM.k.length && GPU.fr % 5 === 0 && !GPU.q.length && GPU.px < 90e6 && GPU.max > 100e6) {
      while (WARM.j < WARM.k.length) {
        const key = WARM.k[WARM.j++], im = KARTY.has(key) && T._img[key]; if (!im || im.width * im.height > 3e6) continue;
        const L = mipList(im); if (!L.g && !L.q) { L.q = true; L.t = GPU.fr; GPU.q.push(L); break; }
      }
    }
    return;
  }
  const t0 = performance.now();
  let px = 0;
  while (WARM.i < WARM.k.length && performance.now() - t0 < 3 && px < 1.5e6) {
    const im = T._img[WARM.k[WARM.i++]]; if (!im || !(im.width > 48)) continue;
    px += im.width * im.height; mipFor(im, 24); if (T.cull && !PROFS.has(im)) profil(im);
  }
}
/* 01.12: lights with depth (world field glowOcclude: true, photo worlds). The lights (fireflies, glowing plants, eyes) still shine
   above the darkness of the night, but nothing behind a nearer plant or rock shows through it any more. They are drawn at their
   own depth into a half-size layer; every card drawn after them wipes its own outline out of that layer ('destination-out'), and
   the layer goes on the picture after the darkness. Cards that cannot touch any light drawn so far are skipped, and so are cards
   further than 45 m (lights there are faint and small; wiping with every card cost 8 ms a frame at night). R._gw for tests. */
const GW = { cv: null, c: null, s: 0, k: 0.4, dmax: 45, on: false, nx: 32, ny: 18, cw: 1, ch: 1, cells: new Uint8Array(32 * 18) };   // cells: where lights were drawn so far
R._gw = GW;
function mipDraw(im, x, y, w, h) {
  if (arguments.length !== 5 || !im || !(im.width > 0)) return DRAW_IMAGE.apply(this, arguments);
  let k = GW.s; if (!k) { const t = this.getTransform(); k = Math.hypot(t.a, t.b); }
  rysMip(this, im, Math.abs(w) * k, x, y, w, h);
}
function glowStart(v) {
  const k = GW.k, w = Math.max(1, Math.round(v.W * k)), h = Math.max(1, Math.round(v.H * k));
  if (!GW.cv) { GW.cv = document.createElement('canvas'); GW.c = GW.cv.getContext('2d'); GW.c.drawImage = mipDraw; }
  if (GW.cv.width !== w || GW.cv.height !== h) { GW.cv.width = w; GW.cv.height = h; GW.on = true; }
  if (GW.on) { GW.c.setTransform(1, 0, 0, 1, 0, 0); GW.c.clearRect(0, 0, w, h); }
  GW.on = false; GW.cells.fill(0); GW.cw = v.W / GW.nx; GW.ch = v.H / GW.ny;
}
function glowCells(x0, y0, x1, y1, mark) {           // mark: note the cells under a light; else: is any light under this rectangle
  const i0 = Math.max(0, Math.floor(x0 / GW.cw)), i1 = Math.min(GW.nx - 1, Math.floor(x1 / GW.cw));
  const j0 = Math.max(0, Math.floor(y0 / GW.ch)), j1 = Math.min(GW.ny - 1, Math.floor(y1 / GW.ch));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = j * GW.nx + i; if (mark) GW.cells[q] = 1; else if (GW.cells[q]) return true; }
  return false;
}
function glowDepth(v, T, fn, sp, x, sy, s, time, a) {
  const g = GW.c, k = GW.k;
  if (GW.on && v.F / s < GW.dmax) {                 // this card hides the lights behind it (only cards within 45 m: further lights are faint)
    const h = sp.h != null ? sp.h : 0, r = s * (sp.side ? h * 3.2 : Math.min(sp.w || 8, sp.h != null ? h * 1.2 + 1.5 : 12));   // sp.w is only for culling, often far wider
    const top = sy - s * (sp.h != null ? Math.max(1.5, h * 1.3 + (sp.y || 0)) : 30);
    if (glowCells(x - r, top, x + r, sy + s * 0.5, false)) {
      g.save(); g.setTransform(k * s, 0, 0, k * s, k * x, k * sy); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
      R.pass = 'maska'; GW.s = fn.karta ? k * s : 0;
      try { fn(g, sp, time, T); } catch (e) { /* the same card already drew itself on the picture */ }
      R.pass = null; GW.s = 0; g.restore();
    }
  }
  if (!fn.glow) return;
  g.save(); g.setTransform(k * s, 0, 0, k * s, k * x, k * sy); g.globalAlpha = a;
  let drew;
  try { drew = fn.glow(g, sp, time, T); } catch (e) { console.error('swiatlo "' + sp.t + '" w swiecie ' + T.id, e); fn.glow = null; }
  g.restore();
  if (drew === false) return;                        // a light that is off this frame (daytime) does not start the wiping
  GW.on = true;
  const r = s * Math.max(0.6, 1.9 * (sp.h || 0.3)), h = s * ((sp.y || 0) + (sp.h || 0) + 0.6);
  glowCells(x - r, sy - h, x + r, sy + s * 0.3, true);
}
/* decals lie flat on the ground: drawn after the band they sit on, squeezed by perspective */
function drawFlats(v, T, n, time, under) {
  const p = PTS[n], list = placeFor(T, p.i);
  if (!list.length) return;
  const c = v.c, far = PTS[Math.min(n + 1, DRAWN)], near = PTS[n - 1];
  if (v.layered && CLIP[n] < p.sy) return;                      // the ground it lies on is hidden behind a hill
  const syAt = (u) => { const m = clamp(n + u, 0, DRAWN), m0 = Math.min(Math.floor(m), DRAWN - 1), t = m - m0; return PTS[m0].sy + (PTS[m0 + 1].sy - PTS[m0].sy) * t; };
  const HZ = T.haze;
  if (HZ) { AER.hz = fogFor(p.dz); AER.r = (HZ.soft || 0) * smooth(HZ.sharp || 14, HZ.blur || 140, p.dz) * v.H / 720; AER.fog = T._fogCss; c.drawImage = aerDraw; }
  AER.s = 1;
  for (const sp of list) {
    const fn = T.sprites[sp.t]; if (!fn || !fn.flat || !fn.flat.under !== !under) continue;
    const fl = fn.flat, im = T._img && T._img[fl.img]; if (!im) continue;
    const k = sp.k || 1, hd = fl.d * k / 2 / SEG, w = fl.w * k * p.s;
    const yF = hd > 1 ? syAt(hd) : p.sy + (far.sy - p.sy) * hd, yN = hd > 1 ? syAt(-hd) : p.sy + (near.sy - p.sy) * hd;   // big decals: both edges projected properly
    if (yN - yF < 1) continue;
    c.globalAlpha = HZ ? 1 - smooth(DRAWN * SEG * 0.82, DRAWN * SEG, p.dz) : 1 - fogFor(p.dz) * 0.85;
    c.drawImage(im, p.sx + sp.off * p.s - w / 2, yF, w, yN - yF);
    c.globalAlpha = 1;
  }
  AER.s = 0;
  if (HZ) delete c.drawImage;
}
function drawPointSprites(v, T, n, rz, time) {
  const c = v.c, p = PTS[n];
  const hid = v.layered && CLIP[n] < p.sy - 1;                  // a nearer hill covers the lower part of whatever stands here
  if (hid) { if (CLIP[n] <= 0) return; c.save(); c.beginPath(); c.rect(0, 0, v.W, CLIP[n]); c.clip(); }
  drawPointSpritesIn(v, T, n, rz, time);
  if (hid) c.restore();
}
function drawPointSpritesIn(v, T, n, rz, time) {
  const c = v.c, p = PTS[n];
  const fogT = fogFor(p.dz);
  const list = placeFor(T, p.i), dyn = DYN.size ? DYN.get(p.i) : null;
  if (list.length || dyn) {
    const HZ = T.haze;
    if (HZ) {                                       // haze: fog colour over the card instead of making it see-through
      c.globalAlpha = 1 - smooth(DRAWN * SEG * 0.82, DRAWN * SEG, p.dz);
      AER.hz = fogT; AER.r = (HZ.soft || 0) * smooth(HZ.sharp || 14, HZ.blur || 140, p.dz) * v.H / 720; AER.fog = T._fogCss;
      c.drawImage = aerDraw;
    } else c.globalAlpha = 1 - fogT * 0.85;
    if (SUN.on) SUN.a = SUN.a0 * (1 - fogT);
    if (list.length) drawSpriteList(v, T, list, n, time, false);
    if (dyn) drawSpriteList(v, T, dyn, n, time, true);
    if (HZ) delete c.drawImage;
    c.globalAlpha = 1;
  }
  const mile = Math.max(50, settings.milestone | 0);
  if (p.i > 0 && p.i % mile === 0) { c.globalAlpha = 1 - fogT * 0.7; drawArchAt(c, p); c.globalAlpha = 1; }
  if (p.z > rz + 0.01) {                           // letters in depth order, so walls and rocks in front of them hide them;
    const tok = collectibleAt(p.i);                // in a cave the near ones are drawn once more over the darkness (lateTok)
    if (tok) { drawCollectible(c, p, tok, time); if (v.lateTok && p.dz < LATE_DZ) v.lateTok.push(n); }
  }
}

/* ================= photo ground: one WebGL pass, shown under the sprite canvas =================
   Drawing the textured ground row by row on a 2D canvas (pattern fills, then drawImage strips) ran at 2-8 fps on a real
   graphics card. Here the CPU only fills a small table (one entry per screen row) and a shader textures every pixel. */
const GLG = { ok: null, lost: false, gen: 0, cv: null, gl: null, sc: null, sctx: null, prog: null, buf: null, data: null, rows: null, loc: null, an: null, anMax: 0, shown: false };
const CLIP = new Float32Array(DRAWN + 2);
const GL_VS = 'attribute vec2 a_p; attribute vec4 a_r; attribute vec3 a_q; varying vec4 v_r; varying vec3 v_q; void main() { v_r = a_r; v_q = a_q; gl_Position = vec4(a_p, 0.0, 1.0); }';
const GL_FS = [
  'precision highp float;',
  'varying vec4 v_r; varying vec3 v_q;',                       // v_r: px per metre, road centre x, fog, valid; v_q: shore distance, tint, where the second ground starts
  'uniform sampler2D u_g, u_rd, u_w, u_g2;',
  'uniform vec4 u_gm; uniform vec3 u_z; uniform float u_F; uniform vec3 u_fog; uniform vec3 u_tint; uniform vec4 u_use; uniform vec3 u_wf; uniform vec3 u_g2m; uniform vec3 u_fm;',
  'void main() {',
  '  if (v_r.w < 0.5) discard;',
  '  float s = v_r.x, xm = (gl_FragCoord.x - v_r.y) / s, dz = u_F / s, px = 1.0 / s;',
  '  vec3 col = texture2D(u_g, vec2(xm * u_gm.x, u_z.x + dz * u_gm.x)).rgb;',
  '  if (u_g2m.y > 0.5) {',                                     // second ground (tex.ground2, e.g. a beach) from v_q.z metres on the water side; ragged edge from its own picture
  '    vec3 c2 = texture2D(u_g2, vec2(xm * u_g2m.x, u_g2m.z + dz * u_g2m.x)).rgb;',
  '    float e2 = xm * u_use.z - v_q.z + (dot(c2, vec3(0.33)) - 0.45) * 2.4;',
  '    col = mix(col, c2, smoothstep(-0.9, 0.9, e2));',
  '  }',
  '  vec3 wat = texture2D(u_w, vec2((xm + u_use.w) * u_gm.z, u_z.z + dz * u_gm.z)).rgb;',
  '  float r = xm / (2.0 * u_gm.w) + 0.5;',
  '  vec4 trk = texture2D(u_rd, vec2(clamp(r, 0.0, 1.0), u_z.y + dz * u_gm.y));',
  '  float e = xm * u_use.z - v_q.x;',
  '  float wm = u_use.y * smoothstep(-px - u_fm.y, px + u_fm.y, e);',   // u_fm: foam strength, soft shore (m), wet band darkness (water: { foam: false })
  '  col *= 1.0 - u_use.y * u_fm.z * smoothstep(-1.6, -0.1, e) * (1.0 - wm);',
  '  col = mix(col, wat, wm);',
  '  col = mix(col, vec3(0.91, 0.953, 0.988), u_use.y * u_fm.x * 0.42 * smoothstep(-0.55 - px, -0.55 + px, e) * (1.0 - smoothstep(0.25 - px, 0.25 + px, e)));',
  '  col = mix(col, vec3(0.965, 0.984, 1.0), u_use.y * u_fm.x * 0.7 * smoothstep(-0.2 - px, -0.2 + px, e) * (1.0 - smoothstep(0.1 - px, 0.1 + px, e)));',
  '  col = mix(col, trk.rgb, u_use.x * trk.a * step(0.0, r) * step(r, 1.0));',
  '  col = mix(col, u_tint, v_q.y);',
  '  col = mix(col, u_fog, v_r.z);',
  '  float fa = wm * u_wf.z * smoothstep(u_wf.x, u_wf.y, dz);',   // far water fades out: the painted sea of the vista shows through
  '  gl_FragColor = vec4(col * (1.0 - fa), 1.0 - fa);',
  '}'].join('\n');
function glSetup() {
  const gl = GLG.gl;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const fs = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? GL_FS : GL_FS.replace('highp', 'mediump');
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, GL_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  GLG.prog = pr; GLG.buf = gl.createBuffer(); GLG.loc = {};
  for (const n of ['u_g', 'u_rd', 'u_w', 'u_g2', 'u_gm', 'u_z', 'u_F', 'u_fog', 'u_tint', 'u_use', 'u_wf', 'u_g2m', 'u_fm']) GLG.loc[n] = gl.getUniformLocation(pr, n);
  for (const n of ['a_p', 'a_r', 'a_q']) GLG.loc[n] = gl.getAttribLocation(pr, n);
  GLG.an = gl.getExtension('EXT_texture_filter_anisotropic'); GLG.anMax = GLG.an ? Math.min(8, gl.getParameter(GLG.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;
  GLG.gen++;
}
function glInit() {
  if (GLG.ok !== null) return GLG.ok;
  GLG.ok = false;
  try {
    const css = 'position:fixed;inset:0;width:100%;height:100%;display:none;z-index:0;pointer-events:none';
    const cv = document.createElement('canvas'); cv.id = 'ground'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = css;
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    GLG.cv = cv; GLG.gl = gl; glSetup();
    const sc = document.createElement('canvas'); sc.id = 'sprites'; sc.setAttribute('aria-hidden', 'true'); sc.style.cssText = css;
    GLG.sc = sc; GLG.sctx = sc.getContext('2d');
    mainCv.after(cv); cv.after(sc);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); GLG.lost = true; });
    cv.addEventListener('webglcontextrestored', () => { try { glSetup(); GLG.lost = false; } catch (er) { GLG.ok = false; } });
    GLG.ok = true;
  } catch (e) { console.warn('WebGL niedostepny, podloze bez tekstur: ' + e.message); GLG.ok = false; }
  return GLG.ok;
}
function glPot(im) {                                          // WebGL 1 repeats and mip-maps only power-of-two pictures
  const p2 = (n) => Math.min(2048, Math.pow(2, Math.round(Math.log2(n))));
  const w = p2(im.width), h = p2(im.height);
  if (w === im.width && h === im.height && !(typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap)) return im;   // WebGL ignores pixelStorei for an ImageBitmap: copy it through a canvas
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); return cv;
}
/* 01.12: textures are made as soon as the ground picture is there; the road, water and second ground join when their pictures
   arrive. Before, the set was made once: a ride started while a big road picture was still loading had no road all the way. */
function glTextures(T) {
  const X = T._gl;
  if (X && X.gen === GLG.gen) { if (!X.full) glTexMore(T, X); return X; }
  const G = T.tex, im = T._img || {}, gl = GLG.gl;
  if (!G || !G.ground || !im[G.ground.img]) return null;
  const mk = (img, clampS) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glPot(img));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, clampS ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    if (GLG.an) gl.texParameterf(gl.TEXTURE_2D, GLG.an.TEXTURE_MAX_ANISOTROPY_EXT, GLG.anMax);
    return t;
  };
  T._gl = { gen: GLG.gen, mk, g: mk(im[G.ground.img], false), r: null, w: null, g2: null, full: false };
  glTexMore(T, T._gl);
  return T._gl;
}
function glTexMore(T, X) {
  const G = T.tex, im = T._img || {};
  if (!X.r && G.road && im[G.road.img]) X.r = X.mk(im[G.road.img], true);
  if (!X.w && G.water && T.water && im[G.water.img]) X.w = X.mk(im[G.water.img], false);
  if (!X.g2 && G.ground2 && T.ground2 && im[G.ground2.img]) X.g2 = X.mk(im[G.ground2.img], false);
  X.full = (!G.road || !!X.r) && (!G.water || !T.water || !!X.w) && (!G.ground2 || !T.ground2 || !!X.g2);
}
function glReady(T) { return !!(T.tex && glInit() && !GLG.lost && glTextures(T)); }
function setLayered(on) {
  if (GLG.shown === on || !GLG.cv) return;
  GLG.shown = on; GLG.cv.style.display = GLG.sc.style.display = on ? 'block' : 'none';
}
const COLC = new Map(); let colCtx = null;
function cssRgba(str) {                                       // any CSS colour -> [r, g, b, a] in 0..1
  let v = COLC.get(str);
  if (!v) {
    if (!colCtx) { const cv = document.createElement('canvas'); cv.width = cv.height = 1; colCtx = cv.getContext('2d', { willReadFrequently: true }); }
    colCtx.clearRect(0, 0, 1, 1); colCtx.fillStyle = str; colCtx.fillRect(0, 0, 1, 1);
    const d = colCtx.getImageData(0, 0, 1, 1).data, a = d[3] / 255;
    v = a ? [d[0] / 255, d[1] / 255, d[2] / 255, a] : [0, 0, 0, 0];
    if (COLC.size > 64) COLC.clear(); COLC.set(str, v);
  }
  return v;
}
function glGround(v, T, time) {
  const gl = GLG.gl, cv = GLG.cv, W = v.W, H = v.H, F = v.F, G = T.tex, tx = T._gl;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  if (!GLG.rows || GLG.rows.length < H * 7) { GLG.rows = new Float32Array(H * 7); GLG.data = new Float32Array((H + 2) * 18); }
  const R6 = GLG.rows, D = GLG.data; R6.fill(0, 0, H * 7);
  const g2 = tx.g2 ? T.ground2 : null;                         // second ground: where it starts across the road, per row
  const wd = tx.w ? T.water : null, wf = wd && typeof wd.from === 'function';
  let topY = H, tint = null;
  for (let n = 1; n <= DRAWN && topY > 0; n++) {              // near to far; a row belongs to the nearest band that covers it
    const a = PTS[n - 1], b = PTS[n];
    if (a.sy <= b.sy) continue;
    const yLo = Math.min(a.sy, topY), yHi = Math.max(b.sy, 0);
    if (yHi >= yLo) continue;
    const fa = wd ? (wf ? wd.from(a.z) : wd.from) : 0, fb = wd ? (wf ? wd.from(b.z) : wd.from) : 0;
    const tn = T.tint ? T.tint(b.z) : null, ta = tn ? (tint = cssRgba(tn))[3] : 0, hB = a.sy - b.sy;
    const ga = g2 ? g2(a.z) : 1e4, gb = g2 ? g2(b.z) : 1e4;
    for (let j = Math.ceil(yHi - 0.5), je = Math.min(H, Math.ceil(yLo - 0.5)); j < je; j++) {
      const t = (j + 0.5 - b.sy) / hB, s = b.s + (a.s - b.s) * t, o = j * 7;
      R6[o] = s; R6[o + 1] = b.sx + (a.sx - b.sx) * t; R6[o + 2] = fogFor(F / s); R6[o + 3] = 1; R6[o + 4] = fb + (fa - fb) * t; R6[o + 5] = ta; R6[o + 6] = gb + (ga - gb) * t;
    }
    topY = Math.min(topY, b.sy);
  }
  for (let j = -1, o = 0; j <= H; j++) {                        // two vertices per screen row, plus one extra row above and below
    const jj = j < 0 ? 0 : j >= H ? H - 1 : j, y = j < 0 ? 1 : j >= H ? -1 : 1 - 2 * (j + 0.5) / H, r = jj * 7;
    for (let k = 0; k < 2; k++) { D[o++] = k ? 1 : -1; D[o++] = y; D[o++] = R6[r]; D[o++] = R6[r + 1]; D[o++] = R6[r + 2]; D[o++] = R6[r + 3]; D[o++] = R6[r + 4]; D[o++] = R6[r + 5]; D[o++] = R6[r + 6]; }
  }
  const L = GLG.loc, camZ = v.camZ, fr = (x) => x - Math.floor(x);
  const mg = G.ground.m || 6, mr = (G.road && G.road.m) || 4, mw = (G.water && G.water.m) || 8;
  gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(GLG.prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, GLG.buf); gl.bufferData(gl.ARRAY_BUFFER, D.subarray(0, (H + 2) * 18), gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(L.a_p); gl.vertexAttribPointer(L.a_p, 2, gl.FLOAT, false, 36, 0);
  gl.enableVertexAttribArray(L.a_r); gl.vertexAttribPointer(L.a_r, 4, gl.FLOAT, false, 36, 8);
  gl.enableVertexAttribArray(L.a_q); gl.vertexAttribPointer(L.a_q, 3, gl.FLOAT, false, 36, 24);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.g); gl.uniform1i(L.u_g, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx.r || tx.g); gl.uniform1i(L.u_rd, 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tx.w || tx.g); gl.uniform1i(L.u_w, 2);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, tx.g2 || tx.g); gl.uniform1i(L.u_g2, 3);
  const m2 = (G.ground2 && G.ground2.m) || mg;
  gl.uniform3f(L.u_g2m, 1 / m2, g2 ? 1 : 0, fr(camZ / m2));
  gl.uniform4f(L.u_gm, 1 / mg, 1 / mr, 1 / mw, RW);
  gl.uniform3f(L.u_z, fr(camZ / mg), fr(camZ / mr), fr((camZ + ((G.water && G.water.drift) || 0) * time) / mw));
  gl.uniform1f(L.u_F, F);
  gl.uniform3f(L.u_fog, T._fog[0] / 255, T._fog[1] / 255, T._fog[2] / 255);
  gl.uniform3f(L.u_tint, tint ? tint[0] : 0, tint ? tint[1] : 0, tint ? tint[2] : 0);
  gl.uniform4f(L.u_use, tx.r ? 1 : 0, wd ? 1 : 0, wd && wd.side < 0 ? -1 : 1, Math.sin(time * 0.5) * 0.15);
  const wfd = wd && wd.fade;                                   // water: { fade: [from m, to m] } far water goes transparent
  gl.uniform3f(L.u_wf, wfd ? wfd[0] : 1, wfd ? wfd[1] : 2, wfd ? 1 : 0);
  const bez = wd && wd.foam === false;                        // 01.12: water: { foam: false } no white lines; soft wet shore instead (dzungla)
  gl.uniform3f(L.u_fm, bez ? 0 : 1, bez ? (wd.soft != null ? wd.soft : 0.3) : 0, bez ? (wd.wet != null ? wd.wet : 0.25) : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, (H + 2) * 2);
}
function drawBand(v, T, a, b, time) {
  const c = v.c;
  if (a.sy <= b.sy) return;
  const fogT = fogFor(b.dz);
  const yA = a.sy + 0.6, yB = b.sy;
  c.fillStyle = mix(T._ground[((b.i / 3) | 0) & 1], T._fog, fogT);
  c.fillRect(0, yB, v.W, yA - yB);
  if (T.water) {
    const wd = T.water, sg = wd.side < 0 ? -1 : 1, X = sg < 0 ? 0 : v.W;
    const wf = typeof wd.from === 'function';
    const ea = a.sx + sg * (wf ? wd.from(a.z) : wd.from) * a.s, eb = b.sx + sg * (wf ? wd.from(b.z) : wd.from) * b.s;
    c.fillStyle = mix(wd._c[((b.i + Math.floor(time * 2)) >> 1) & 1], T._fog, fogT);
    quad(c, X, yA, ea, yA, eb, yB, X, yB);
    if (wd.foam !== false) { c.fillStyle = mix(wd._foam, T._fog, fogT); quad(c, ea, yA, ea - sg * 0.35 * a.s, yA, eb - sg * 0.35 * b.s, yB, eb, yB); }
  }
  const alt = T.stripe === 1 ? (b.i & 1) : ((b.i >> 1) & 1);
  c.fillStyle = mix(T._road[alt], T._fog, fogT);
  quad(c, a.sx - a.w, yA, a.sx + a.w, yA, b.sx + b.w, yB, b.sx - b.w, yB);
  const ea2 = a.w * 0.12, eb2 = b.w * 0.12;
  c.fillStyle = mix(T._edge[(b.i >> 1) & 1], T._fog, fogT);
  quad(c, a.sx - a.w, yA, a.sx - a.w + ea2, yA, b.sx - b.w + eb2, yB, b.sx - b.w, yB);
  quad(c, a.sx + a.w - ea2, yA, a.sx + a.w, yA, b.sx + b.w, yB, b.sx + b.w - eb2, yB);
}

function drawLeg(c, side, ph, col) {
  const hipX = side * 0.07, hipY = -0.6, footY = -0.2 - ph * 0.11, footX = side * 0.13;
  const kneeY = (hipY + footY) / 2 - 0.03, kneeX = side * (0.13 + Math.max(0, ph) * 0.05);
  c.strokeStyle = '#444'; c.lineWidth = 0.022;
  c.beginPath(); c.moveTo(side * 0.05, -0.2); c.lineTo(footX, footY + 0.03); c.stroke();
  c.strokeStyle = col; c.lineWidth = 0.085; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(hipX, hipY); c.lineTo(kneeX, kneeY); c.lineTo(footX, footY); c.stroke();
  c.fillStyle = '#2b2b2b'; g.ell(c, footX, footY + 0.02, 0.055, 0.032);
}
function drawRider(c, x, y, s, crank, lean, moving, look) {
  look = look || {};
  const shirt = look.shirt || '#ff7a1a', stripe = look.stripe || '#ffd23f', pants = look.pants || '#2c4a8c', helmet = look.helmet || '#2a7fd4', vents = look.vents || '#9fd0ff';
  const ink = look.outline ? (look.ink || '#2a2a3a') : null;          // cartoon contour, like the character sheets
  const line = (w) => { if (!ink) return; c.lineWidth = w || 0.02; c.strokeStyle = ink; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  c.save(); c.translate(x, y); c.scale(s, s);
  if (SUN.on) {                                    // shadow cast by the sun: the rider's outline laid on the snow, tilted with him
    R.shadowPath(c, (cc) => {
      const L = lean * 0.8, el = (x, y, rx, ry, a) => { cc.moveTo(x + rx * Math.cos(a), y + rx * Math.sin(a)); cc.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); };
      el(0, -0.22, 0.055, 0.23, 0); el(0.74 * L, -0.74, 0.4, 0.04, L); el(0.78 * L, -0.78, 0.2, 0.3, L); el(1.22 * L, -1.22, 0.15, 0.15, 0);
    }, 0.85, Math.hypot(c.getTransform().a, c.getTransform().b) * 0.012);
    c.fillStyle = 'rgba(' + SUN.rgb + ',0.22)'; g.ell(c, 0.02, 0, 0.13, 0.035);
  } else { c.fillStyle = 'rgba(0,0,0,0.22)'; g.ell(c, 0, 0, 0.36, 0.07); }
  c.rotate(lean);
  if (moving) c.translate(0, Math.sin(crank * 2) * 0.008);
  c.fillStyle = '#111'; g.rrect(c, -0.035, -0.41, 0.07, 0.41, 0.03); c.fill(); line(0.016);
  c.fillStyle = '#5b5b5b'; c.fillRect(-0.065, -0.218, 0.13, 0.032);
  c.strokeStyle = look.frame || '#1b1b1f'; c.lineWidth = 0.036; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-0.05, -0.2); c.lineTo(-0.012, -0.53); c.moveTo(0.05, -0.2); c.lineTo(0.012, -0.53); c.stroke();
  c.strokeStyle = '#1b1b1f'; c.lineWidth = 0.032; c.beginPath(); c.moveTo(-0.25, -0.8); c.lineTo(0.25, -0.8); c.stroke();
  drawLeg(c, -1, Math.sin(crank), pants); drawLeg(c, 1, Math.sin(crank + Math.PI), pants);
  c.fillStyle = '#222'; g.ell(c, 0, -0.565, 0.075, 0.035);
  c.fillStyle = shirt; g.rrect(c, -0.155, -1.0, 0.31, 0.45, 0.09); c.fill(); line(0.02);
  c.fillStyle = stripe; c.fillRect(-0.155, -0.83, 0.31, 0.05);
  if (ink) { c.strokeStyle = ink; c.lineWidth = 0.104; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.12, -0.93); c.lineTo(-0.22, -0.81); c.moveTo(0.12, -0.93); c.lineTo(0.22, -0.81); c.stroke(); }
  c.strokeStyle = shirt; c.lineWidth = 0.078; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-0.12, -0.93); c.lineTo(-0.22, -0.81); c.moveTo(0.12, -0.93); c.lineTo(0.22, -0.81); c.stroke();
  c.fillStyle = look.gloves || '#f2c39b'; c.beginPath(); c.arc(-0.235, -0.8, 0.036, 0, Math.PI * 2); c.fill(); line(0.014); c.beginPath(); c.arc(0.235, -0.8, 0.036, 0, Math.PI * 2); c.fill(); line(0.014);
  const skin = look.skin || '#f2c39b';
  if (look.hair) {                                    // seen from behind: back of the head is hair, ears stick out at the sides
    c.fillStyle = skin; c.fillRect(-0.042, -1.01, 0.084, 0.05); line(0.012);
    for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * 0.104, -1.07, 0.024, 0.034, 0, 0, Math.PI * 2); c.fillStyle = skin; c.fill(); line(0.012); }
    c.beginPath(); c.moveTo(-0.118, -1.11);                // hair mass: helmet rim down to a soft, ragged edge over the neck
    c.quadraticCurveTo(-0.122, -1.04, -0.088, -1.0);
    const tips = [[-0.088, -1.0], [-0.058, -0.982], [-0.03, -0.998], [0, -0.976], [0.03, -0.998], [0.058, -0.982], [0.088, -1.0]];
    for (let k = 1; k < tips.length; k++) { const a = tips[k - 1], b = tips[k]; c.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.012, b[0], b[1]); }
    c.quadraticCurveTo(0.122, -1.04, 0.118, -1.11); c.closePath();
    c.fillStyle = look.hair; c.fill(); line(0.016);
    c.strokeStyle = look.hair2 || 'rgba(160,110,30,0.5)'; c.lineWidth = 0.01;       // two soft strands for volume
    for (const k of [-0.045, 0.045]) { c.beginPath(); c.moveTo(k * 1.2, -1.1); c.quadraticCurveTo(k * 1.5, -1.05, k, -1.0); c.stroke(); }
  } else { c.fillStyle = skin; circle(c, 0, -1.08, 0.1); }
  c.fillStyle = helmet; c.beginPath(); c.ellipse(0, -1.1, 0.135, 0.125, 0, Math.PI, 0); c.closePath(); c.fill(); line(0.018);
  c.fillRect(-0.135, -1.11, 0.27, 0.035);
  c.fillStyle = vents; c.fillRect(-0.06, -1.2, 0.025, 0.07); c.fillRect(0.035, -1.2, 0.025, 0.07);
  if (look.bubble) {
    c.fillStyle = 'rgba(205,235,255,0.26)'; circle(c, 0, -1.09, 0.185);
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 0.014; c.beginPath(); c.arc(0, -1.09, 0.185, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 0.02; c.beginPath(); c.arc(0, -1.09, 0.145, -2.5, -1.9); c.stroke();
  }
  c.restore();
}

/* the rider steers round obstacles (ice holes) like a spring with damping, counted along the track, not in time:
   the same smooth line at any speed (a slow rider no longer slides sideways faster than he rides forward).
   x: sideways position (m), v: slope of the line dx/dz. The rider is drawn from behind and cannot turn, so he leans
   the way the line heads (right while moving right, upright when passing the hole). Leaning into the sideways
   acceleration, like the physics says, looked wrong: next to a hole he leaned towards it. */
const DODGE = { x: 0, v: 0, z: -1e9 };
const DODGE_W = 0.75, DODGE_LEAN = 0.5, LEAN_MAX = 0.1;
const RST = { crank: 0, lean: 0, moving: false, speed: 0, time: 0 };
R.drawRider = drawRider;                           // a world's own rider can fall back to the one drawn in code
function dodgeTarget(T, rz) {                     // blend of the sidesteps for the holes ahead; each fades in from 12 m and out 3.5 m behind
  const i0 = Math.floor(rz / SEG);
  let sum = 0, wsum = 0;
  for (let i = i0 - 5; i <= i0 + 12; i++) {
    for (const sp of placeFor(T, i)) {
      if (!sp.avoid) continue;
      const d = i * SEG - rz, wgt = smooth(-3.5, -0.6, d) * (1 - smooth(5, 12, d));
      if (wgt <= 0) continue;
      sum += wgt * clamp(sp.off + (sp.off >= 0 ? -1 : 1) * (sp.avoid + 0.5), -(RW - 0.3), RW - 0.3); wsum += wgt;
    }
  }
  return wsum > 1 ? sum / wsum : sum;
}
function renderScene(v, T, rz, spd, time, crank) {
  const W = v.W, H = v.H, F = v.F, HOR = v.HOR, lay = v.layered;
  let c = v.c = v.bg;                                // sky and far planes always go to the bottom canvas
  const camZ = rz - CAM_BACK;
  const camY = groundAt(camZ, T) * 0.4 + groundAt(rz, T) * 0.6 + CAM_H;
  v.camZ = camZ; v.camY = camY;
  const HZ = T.haze; FOGN = HZ ? (HZ.near != null ? HZ.near : 8) : 25; FOGP = HZ ? (HZ.pow || 1) : 1.35; FOGM = HZ ? (HZ.max || 0.8) : 0.88; FOGF = Math.max(FOGN + 1, (HZ && HZ.far) || DRAWN * SEG);
  SILN = 0;                                          // recolour budget of silFor, per frame
  const SH = T.shadows; SUN.on = !!SH;
  if (SH) { SUN.kx = SH.x != null ? SH.x : 0.6; SUN.kz = SH.z != null ? SH.z : 0.9; SUN.a0 = SH.a || 0.28; SUN.rgb = SH.color || '30,55,95'; SUN.col = 'rgb(' + SUN.rgb + ')'; SUN.a = SUN.a0; SUN.kxe = SUN.kx; }
  SUN.under = R.shadowUnder = !!(SH && SH.under && lay);   // a world's own ground shadows (plama) follow it: Rowerek.shadowUnder
  collectDynamic(T, rz, time, spd);
  drawBackground(v, T, time);
  if (T.tex) {                                     // photo worlds: the haze at the horizon melts into the far ground
    const gg = c.createLinearGradient(0, HOR, 0, HOR + H * 0.16);
    gg.addColorStop(0, 'rgb(' + T._fog.join(',') + ')'); gg.addColorStop(1, mix(T._ground[0], T._fog, 0.6));
    c.fillStyle = gg;
  } else c.fillStyle = mix(T._ground[0], T._fog, 0.6);
  c.fillRect(0, HOR, W, H - HOR);
  const base = Math.floor(camZ / SEG), frac = camZ / SEG - base;
  /* the road bends as a parabola around the camera: x = c/2 * u^2, u = distance from the camera in segments.
     Starting from x = 0 and slope -c*frac made everything near jump sideways by c/2 at every segment on a bend. */
  const c0 = curveAt(base * SEG, T);
  let x = c0 * frac * frac / 2, dx = c0 * (0.5 - frac);
  for (let n = 0; n <= DRAWN; n++) {
    const i = base + n, z = i * SEG, p = PTS[n];
    p.i = i; p.z = z; p.x = x; p.y = groundAt(z, T);
    const dz = Math.max(z - camZ, 0.3);
    p.dz = dz; p.s = F / dz; p.sx = W / 2 + x * p.s; p.sy = HOR + (camY - p.y) * p.s; p.w = RW * p.s;
    x += dx; dx += curveAt(z, T);
  }
  if (T.vista) drawVista(v, T, camY, time);
  const flats = !!T.flats;
  let shadeK = 0;                                    // darkness over the picture (a cave); letters and the rider stay bright on top of it
  if (T.shade) { try { shadeK = clamp(+T.shade(rz) || 0, 0, 1); } catch (e) { T.shade = null; } }
  if (SUN.on) SUN.a0 *= 1 - shadeK;                  // no sun in a cave
  v.shade = shadeK;                                  // the snow overlay stops in a cave too
  v.lateTok = shadeK > 0.01 ? [] : null;
  v.glow = T.glow ? [] : null;                       // swiat ze swiatlami: obiekty z fn.glow swieca nad zaciemnieniem
  v.gw = !!(T.glow && T.glowOcclude && lay); if (v.gw) glowStart(v);
  if (lay) {                                         // photo world: ground in WebGL, everything standing on it on the top canvas
    c = v.c = v.top; c.clearRect(0, 0, W, H);
    glGround(v, T, time);
    let m = PTS[0].sy; for (let n = 1; n <= DRAWN; n++) { CLIP[n] = m; if (PTS[n].sy < m) m = PTS[n].sy; }
    gpuTick(); rozgrzewka(T); atlasTick(T, T._fogCss, SUN.col || 'rgb(0,0,0)'); przeslon(v, T);
  } else OCC.on = false;
  if (flats && lay) for (let n = DRAWN; n >= 1; n--) drawFlats(v, T, n, time, true);   // decals that lie under everything (30.11)
  for (let n = DRAWN; n >= 1; n--) {
    drawPointSprites(v, T, n, rz, time);
    if (!lay) drawBand(v, T, PTS[n - 1], PTS[n], time);
    if (flats) drawFlats(v, T, n, time);
  }
  if (v.lateTok) {
    const sc = T.shadeColor || '8,24,44', sg = T.shadeGrad || [0.32, 0.78];
    if (T.shadeCut) {                                 // 15.12: swiat wycina w zaciemnieniu miejsce oswietlone lampka (zamiast rozjasniac je na szaro)
      const k = 0.5, sw = Math.ceil(W * k), sh = Math.ceil(H * k);
      if (!SHC.cv) { SHC.cv = document.createElement('canvas'); SHC.c = SHC.cv.getContext('2d'); }
      if (SHC.cv.width !== sw || SHC.cv.height !== sh) { SHC.cv.width = sw; SHC.cv.height = sh; }
      const x = SHC.c, g2 = x.createRadialGradient(W / 2 * k, HOR * k, H * 0.08 * k, W / 2 * k, HOR * k, Math.max(W, H) * 0.75 * k);
      g2.addColorStop(0, 'rgba(' + sc + ',' + (shadeK * sg[0]).toFixed(3) + ')'); g2.addColorStop(1, 'rgba(' + sc + ',' + (shadeK * sg[1]).toFixed(3) + ')');
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.fillStyle = g2; x.fillRect(0, 0, sw, sh);
      x.globalCompositeOperation = 'destination-out'; x.setTransform(k, 0, 0, k, 0, 0);
      try { T.shadeCut(x, v, shadeK, time); } catch (e) { console.error('shadeCut w swiecie ' + T.id, e); T.shadeCut = null; }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      c.drawImage(SHC.cv, 0, 0, W, H);
    } else {
      const gr = c.createRadialGradient(W / 2, HOR, H * 0.08, W / 2, HOR, Math.max(W, H) * 0.75);
      gr.addColorStop(0, 'rgba(' + sc + ',' + (shadeK * sg[0]).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + sc + ',' + (shadeK * sg[1]).toFixed(3) + ')');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
    }
    if (LZ.sp.length && state === 'ride' && ride.world === T && shadeK > 0.05) drawCountSprites(v, T, time, clamp(shadeK * 1.15, 0, 0.85));
    for (const n of v.lateTok) {                     // near letters stay bright; from 22 to 34 m they fade into the darkened ones
      const tok = collectibleAt(PTS[n].i); if (!tok) continue;
      c.globalAlpha = 1 - smooth(LATE_DZ - 12, LATE_DZ, PTS[n].dz); drawCollectible(c, PTS[n], tok, time); c.globalAlpha = 1;
    }
    v.lateTok = null;
  }
  if (v.gw) {                                        // 01.12: warstwa swiatel z glebia, nad zaciemnieniem
    if (GW.on) { c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(GW.cv, 0, 0, W, H); c.restore(); }
    v.gw = false; v.glow = null;
  }
  if (v.glow) {                                      // swiatla (swietliki, swiecace rosliny, oczy): nad zaciemnieniem, w kolejnosci glebi
    for (const e of v.glow) {
      c.save(); c.globalAlpha = e.a; c.translate(e.x, e.y); c.scale(e.s, e.s);
      try { e.g(c, e.sp, time, T); } catch (er) { console.error('swiatlo "' + e.sp.t + '" w swiecie ' + T.id, er); }
      c.restore();
    }
    v.glow = null;
  }
  const k = CAM_BACK / SEG + frac, n0 = Math.floor(k), t = k - n0;
  const xr = lerp(PTS[n0].x, PTS[n0 + 1].x, t);
  const s = F / CAM_BACK;
  const rx = W / 2 + xr * s, ry = HOR + (camY - groundAt(rz, T)) * s;
  /* lean in a bend like a real bike, tan(lean) = v^2 * curvature / g, shown 2.5 times larger and at most LEAN_MAX (~6 deg).
     It used to be curvature * speed * 15 up to 0.22 rad (13 deg): far too much for a child riding at 10-15 km/h. */
  let lean = clamp(Math.atan(spd * spd * curveAt(rz, T) / 9.81) * 2.5, -LEAN_MAX, LEAN_MAX), rxx = rx;
  if (T.avoid) {                                   // the rider steers round obstacles by himself
    const D = DODGE, tgt = dodgeTarget(T, rz);
    if (Math.abs(rz - D.z) > 25) { D.x = tgt; D.v = 0; D.z = rz; }   // a jump along the track: start in place
    let dz = Math.max(0, rz - D.z); D.z = rz;
    while (dz > 1e-6) {                              // critically damped spring along the track, 5 cm steps
      const h = Math.min(dz, 0.05), acc = DODGE_W * DODGE_W * (tgt - D.x) - 2 * DODGE_W * D.v;
      D.v += acc * h; D.x += D.v * h; dz -= h;
    }
    rxx += D.x * s;
    lean = clamp(lean + clamp(DODGE_LEAN * Math.atan(D.v), -LEAN_MAX, LEAN_MAX) * smooth(0.2, 1.5, spd), -1.2 * LEAN_MAX, 1.2 * LEAN_MAX);
  }
  if (SUN.on) { sunFor(s, camY - groundAt(rz, T), F, 1.2); SUN.a = SUN.a0; }
  if (T.rider && T.rider.draw) {
    c.save(); c.translate(rxx, ry); c.scale(s, s);
    RST.crank = crank; RST.lean = lean; RST.moving = spd > 0.2; RST.speed = spd; RST.time = time;
    try { T.rider.draw(c, RST, T); } catch (e) { console.error('rider.draw w swiecie ' + T.id, e); T.rider.draw = null; }
    c.restore();
  } else drawRider(c, rxx, ry, s, crank, lean, spd > 0.2, T.rider);
  v.rider.x = rxx; v.rider.y = ry - (T.rider && T.rider.top || 1.15) * s; v.rider.s = s; v.rider.gx = rxx; v.rider.gy = ry;   // gx, gy: punkt pod kolem (15.12, T.shadeCut)
}

/* ================= particle overlay (snow, dust) ================= */
const FLAKES = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, k: Math.random(), w: Math.random() * 6 }));
function updateParticles(o, dt, time, spd) {
  const vy = o.vy == null ? 0.05 : o.vy, vx = o.vx || 0, side = Math.abs(vx) > vy;
  for (const f of FLAKES) {
    f.y += (vy * (0.5 + f.k) + spd * 0.012 * (side ? 0.25 : 1)) * dt;
    f.x += (vx * (0.5 + f.k) + Math.sin(time * 0.8 + f.w) * 0.01 + (f.x - 0.5) * spd * 0.035) * dt;
    if (f.y > 1.03 || f.y < -0.03 || f.x < -0.03 || f.x > 1.03) {
      if (side) { f.x = vx > 0 ? -0.02 : 1.02; f.y = Math.random(); } else { f.y = -0.02; f.x = Math.random(); }
    }
  }
}
function drawParticles(v, o) {                     // no snow falls in a cave: the flakes fade with the cave's darkness (T.shade)
  const a = 1 - (v.shade || 0); if (a < 0.02) return;
  const c = v.c; c.fillStyle = o.color || 'rgba(255,255,255,0.9)'; c.globalAlpha = a;
  const k = v.H / 650 * (o.size || 1);
  for (const f of FLAKES) circle(c, f.x * v.W, f.y * v.H, f.r * k);
  c.globalAlpha = 1;
}

/* ================= fx particles ================= */
const fxCv = $('#fx'), fxC = fxCv.getContext('2d');
let parts = [];
function sparkle(x, y, scale) {
  for (let k = 0; k < 20; k++) {
    const a = Math.random() * Math.PI * 2, sp = (0.4 + Math.random()) * scale * 2.2;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - scale, life: 0.8, max: 0.8, r: scale * (0.03 + Math.random() * 0.03), col: k % 3 ? '#ffd23f' : '#ffffff', kind: 's', g: scale * 2 });
  }
}
function confetti() {
  const cols = ['#e8475f', '#ffc531', '#2a7fd4', '#33c06a', '#ff7a1a', '#b07cff'];
  for (let k = 0; k < 150; k++) {
    parts.push({ x: Math.random() * fxCv.width, y: -Math.random() * fxCv.height * 0.3, vx: (Math.random() - 0.5) * fxCv.width * 0.08, vy: fxCv.height * (0.15 + Math.random() * 0.25), life: 3.4, max: 3.4, r: fxCv.height * (0.006 + Math.random() * 0.006), col: cols[k % cols.length], kind: 'c', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, g: 0 });
  }
}
function updateFx(dt) {
  if (!parts.length) return;
  const keep = [];
  for (const p of parts) {
    p.life -= dt; if (p.life <= 0) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
    fxC.globalAlpha = clamp(p.life / p.max * 1.6, 0, 1);
    fxC.fillStyle = p.col;
    if (p.kind === 'c') { p.rot += p.vr * dt; p.x += Math.sin(p.rot) * 0.6; fxC.save(); fxC.translate(p.x, p.y); fxC.rotate(p.rot); fxC.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); fxC.restore(); }
    else { starPath(fxC, p.x, p.y, p.r * 2, p.r * 0.9); fxC.fill(); }
    keep.push(p);
  }
  fxC.globalAlpha = 1;
  parts = keep;
}
/* collectibles flying toward the viewer; used by worlds that do not draw their own road (video) */
function drawOverlayTokens(time) {
  const W = fxCv.width, H = fxCv.height, F = Math.min(H * 0.95, W * 0.62), HOR = H * 0.44, gap = collectGap();
  const k0 = Math.floor(ride.dist / gap);
  for (let k = k0 + 3; k >= k0; k--) {
    const i = (k + 1) * gap, d = i - ride.dist;
    if (d > 75) continue;
    const s = F / (d + 2.4);
    const p = { i, sx: W / 2, sy: HOR + 1.5 * s, s };
    const tok = collectibleAt(i);
    if (!tok) continue;
    fxC.globalAlpha = clamp((75 - d) / 20, 0, 1);
    drawCollectible(fxC, p, tok, time);
  }
  fxC.globalAlpha = 1;
}

/* ================= audio ================= */
let actx = null, windGain = null;
const Snd = { files: {}, buffers: {}, ambient: null, ambientGain: null };
function normKey(s) { return String(s).toLocaleUpperCase('pl-PL').replace(/[\s_]+/g, '_'); }
async function loadSoundList() {
  try {
    const r = await fetch('dzwieki/lista.json', { cache: 'no-store' });
    if (!r.ok) return;
    const list = await r.json();
    for (const path of list) {
      const m = /^([^/]+)\/([^/]+)\.(mp3|wav|ogg|m4a)$/i.exec(String(path).replace(/\\/g, '/'));
      if (m) Snd.files[m[1].toLowerCase() + '/' + normKey(m[2])] = 'dzwieki/' + m[1] + '/' + encodeURIComponent(m[2]) + '.' + m[3];
    }
    updateSoundInfo();
  } catch (e) {}
}
function sndUrl(kind, key) { return Snd.files[kind + '/' + normKey(key)]; }
function audioInit() {
  if (actx || !settings.sound) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const len = actx.sampleRate * 2, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    let lastv = 0; for (let k = 0; k < len; k++) { lastv = lastv * 0.97 + (Math.random() * 2 - 1) * 0.03; d[k] = lastv * 6; }
    const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    windGain = actx.createGain(); windGain.gain.value = 0;
    src.connect(lp).connect(windGain).connect(actx.destination); src.start();
  } catch (e) { actx = null; }
}
function getBuffer(url) {
  if (!Snd.buffers[url]) Snd.buffers[url] = fetch(url).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then((b) => actx.decodeAudioData(b)).catch((e) => { delete Snd.buffers[url]; throw e; });   // 23.12: po bledzie sieci nastepna proba od nowa
  return Snd.buffers[url];
}
function playUrl(url, vol, onStart) {
  if (!actx || !settings.sound) return false;
  getBuffer(url).then((buf) => { const s = actx.createBufferSource(); s.buffer = buf; const gn = actx.createGain(); gn.gain.value = vol == null ? 1 : vol; s.connect(gn).connect(actx.destination); s.start(); if (onStart) onStart(buf.duration); }).catch(() => {});
  return true;
}
/* glos liczenia (23.12): jeden naraz, z uchwytem, zeby dalo sie go uciszyc; plik, ktory doszedl za pozno (off), nie gra wcale */
let VOX = null;
function voxPlay(url, onStart) {
  const h = VOX = { off: false, s: null, gn: null };
  getBuffer(url).then((buf) => {
    if (h.off || !actx) return;
    h.s = actx.createBufferSource(); h.s.buffer = buf; h.gn = actx.createGain(); h.s.connect(h.gn).connect(actx.destination); h.s.start();
    onStart(buf.duration);
  }).catch(() => {});
  return h;
}
function voxStop() {
  const h = VOX; if (!h) return; VOX = null; h.off = true;
  if (h.s) { try { h.gn.gain.setTargetAtTime(0, actx.currentTime, 0.02); h.s.stop(actx.currentTime + 0.12); } catch (e) {} }
}
function preloadSounds(worldId) {
  if (!actx) return;
  const want = liczPreloadKeys().concat(['efekty/' + normKey('zebrane'), 'efekty/' + normKey('brama'), 'efekty/' + normKey('slowo'), 'tlo/' + normKey(worldId)]);   // 11.12: liczby i frazy liczenia; 23.12: jako pierwsze
  const kind = settings.collect === 'sylaby' ? 'sylaby' : 'litery';
  for (const e of cycle) want.push(kind + '/' + normKey(e.s));
  for (const w of words) want.push('slowa/' + normKey(w.label));
  const WW = wordsWorld();
  for (const w of words) { const x = wordExtra(WW, w.label); if (x && x.podpis) want.push('podpisy/' + normKey(x.podpis)); }
  for (const key of want) { const url = Snd.files[key]; if (url) getBuffer(url).catch(() => {}); }
}
function startAmbient(worldId) {
  stopAmbient();
  const url = sndUrl('tlo', worldId);
  if (!url || !actx || !settings.sound) return;
  const token = {}; Snd.ambientToken = token;
  getBuffer(url).then((buf) => {
    if (Snd.ambientToken !== token || state !== 'ride') return;
    const s = actx.createBufferSource(); s.buffer = buf; s.loop = true;
    const gn = actx.createGain(); gn.gain.value = 0;
    gn.gain.setTargetAtTime(0.5, actx.currentTime, 0.8);
    s.connect(gn).connect(actx.destination); s.start();
    Snd.ambient = s; Snd.ambientGain = gn;
  }).catch(() => {});
}
function stopAmbient() {
  Snd.ambientToken = null;
  if (Snd.ambient) { try { Snd.ambientGain.gain.setTargetAtTime(0, actx.currentTime, 0.2); Snd.ambient.stop(actx.currentTime + 1); } catch (e) {} }
  Snd.ambient = null; Snd.ambientGain = null;
}
function tone(freq, t0, dur, type, vol) {
  const o = actx.createOscillator(), gn = actx.createGain();
  o.type = type; o.frequency.value = freq;
  gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(gn).connect(actx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
function ding() {
  if (!actx || !settings.sound) return;
  const url = sndUrl('efekty', 'zebrane'); if (url && playUrl(url, 0.8)) return;
  const t = actx.currentTime; tone(988, t, 0.25, 'sine', 0.22); tone(1480, t + 0.07, 0.35, 'sine', 0.18);
}
function fanfare(kind) {
  if (!actx || !settings.sound) return;
  const url = sndUrl('efekty', kind || 'brama'); if (url && playUrl(url, 0.9)) return;
  const t = actx.currentTime; [523, 659, 784, 1047].forEach((f, k) => tone(f, t + k * 0.12, k === 3 ? 0.7 : 0.18, 'triangle', 0.25));
}
function setWind(spd) { if (!actx || !windGain) return; windGain.gain.setTargetAtTime(settings.sound ? Math.min(0.09, spd / 9 * 0.09) * (WS.W ? WS.windK : 1) : 0, actx.currentTime, 0.3); }

/* ---------- dzwiek swiata (24.11): muzyka, tla stref, rowerek i pojedyncze odglosy ----------
   Swiat moze miec pole sound: { music, musicVol, beds: { klucz: plik }, roll: { url, vol }, shots: { klucz: [pliki] }, mix(st) }.
   Pliki sa wzgledem folderu swiata. mix(st) dostaje { z, speed, dt, time } co klatke i zwraca:
   { beds: { klucz: 0..1 }, roll: 0..1, cave: 0..1 (poglos i stlumienie), wind: 0..1 (szum wiatru z silnika), shots: { klucz: [ile na sekunde, glosnosc, rozrzut L/P 0..1] } }.
   music to plik albo lista plikow (graja po kolei w kolko). Muzyka gra z dwoch elementow audio, ktore zachodza na siebie
   na koncu utworu (WS_XF s), wiec przejscie do nastepnego utworu albo powrot do pierwszego nie ma dziury.
   06.12: music moze byc tez obiektem { klucz: lista } (np. { dzien: [...], noc: [...] }). Kazda lista gra osobno, a mix(st) zwraca
   music: { klucz: 0..1 } (glosnosc listy, zmiana plynna); lista z 0 dluzej niz 4 s staje i rusza dalej od tego miejsca, gdy znow ma glos.
   shots: { klucz: [ile na sekunde, glosnosc, rozrzut, srodek L/P -1..1] }; czwarte pole opcjonalne (zwierze po lewej albo po prawej),
   Infinity jako pierwsze pole = zagraj raz teraz.
   Gdy czytany jest glos (litera, slowo), muzyka i tla cichna na chwile. Swiat bez pola sound gra jak dotad tlo/<id> z folderu dzwieki. */
const WS = { W: null, windK: 1, beds: {}, last: {} };
const WS_XF = 8;
function wsImpulse(sec, decay) {
  const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(2, n, actx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / n, decay); }
  return b;
}
function wsLoop(url, out, tok, rate) {
  getBuffer(url).then((buf) => {
    if (WS.tok !== tok) return;
    const s = actx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(out); s.start(actx.currentTime, Math.random() * buf.duration);
    if (rate) rate.src = s;
  }).catch(() => { console.warn('Brak pliku dzwieku: ' + url); });
}
function startWorldSound(W) {
  stopWorldSound();
  const S = W && W.sound; if (!S || !actx || !settings.sound) return false;
  const t = actx.currentTime, tok = WS.tok = {}, url = (f) => (W.base || '') + f;
  WS.W = W; WS.S = S; WS.windK = 1; WS.beds = {}; WS.last = {};
  WS.out = actx.createGain(); WS.out.gain.value = 0; WS.out.gain.setTargetAtTime(1, t, 0.8); WS.out.connect(actx.destination);
  WS.duck = actx.createGain(); WS.duck.connect(WS.out);                                   // przyciszenie pod glos
  WS.rev = actx.createConvolver(); WS.rev.buffer = wsImpulse(2.4, 3.2);
  WS.wet = actx.createGain(); WS.wet.gain.value = 0; WS.rev.connect(WS.wet).connect(WS.duck);
  for (const k in (S.beds || {})) { const g = actx.createGain(); g.gain.value = 0; g.connect(WS.duck); WS.beds[k] = g; wsLoop(url(S.beds[k]), g, tok); }
  if (S.roll) {                                                                            // rowerek: glosnosc i tempo od predkosci, w jaskini stlumiony z poglosem
    const R0 = WS.roll = { g: actx.createGain(), lp: actx.createBiquadFilter(), send: actx.createGain(), src: null };
    R0.g.gain.value = 0; R0.lp.type = 'lowpass'; R0.lp.frequency.value = 16000; R0.send.gain.value = 0;
    R0.g.connect(R0.lp); R0.lp.connect(WS.duck); R0.lp.connect(R0.send).connect(WS.rev);
    wsLoop(url(S.roll.url), R0.g, tok, R0);
  }
  if (S.music) {
    WS.mus = actx.createGain(); WS.mus.gain.value = settings.music ? (S.musicVol == null ? 0.3 : S.musicVol) : 0; WS.mus.connect(WS.duck);
    const grupy = (typeof S.music === 'object' && !Array.isArray(S.music)) ? S.music : { _: S.music };   // jedna lista: klucz '_', gra zawsze
    const mk = (src, out) => { const a = new Audio(src); a.preload = 'auto'; const g = actx.createGain(); g.gain.value = 0; g.connect(out);
      try { actx.createMediaElementSource(a).connect(g); } catch (e) { console.warn('Muzyka bez WebAudio', e); } return { a, g }; };
    WS.mm = {};
    for (const key in grupy) {
      const list = (Array.isArray(grupy[key]) ? grupy[key] : [grupy[key]]).map(url);
      const gk = actx.createGain(); gk.gain.value = key === '_' ? 1 : 0; gk.connect(WS.mus);
      const M = WS.mm[key] = { key, list, k: 0, g: gk, p: [mk(list[0], gk), mk(list[1 % list.length], gk)], i: 0, xf: false, on: true, zero: null };
      const first = M.p[0]; first.g.gain.setTargetAtTime(1, t, 1.5); first.a.play().catch(() => {});
    }
    WS.m = WS.mm[Object.keys(WS.mm)[0]];
  }
  if (S.shots) for (const k in S.shots) for (const f of S.shots[k]) getBuffer(url(f)).catch(() => {});
  return true;
}
function stopWorldSound() {
  if (!WS.W) return;
  WS.tok = null;
  const out = WS.out, mm = WS.mm || {};
  try { out.gain.setTargetAtTime(0, actx.currentTime, 0.25); } catch (e) {}
  setTimeout(() => { try { out.disconnect(); } catch (e) {} for (const k in mm) for (const p of mm[k].p) { try { p.a.pause(); p.a.removeAttribute('src'); p.a.load(); } catch (e) {} } }, 1500);
  WS.W = null; WS.S = null; WS.m = null; WS.mm = null; WS.roll = null; WS.beds = {}; WS.windK = 1;
}
function wsEqualPower(g, from, to, t, sec) {                                              // przenikanie o stalej mocy
  const n = 64, c = new Float32Array(n);
  for (let k = 0; k < n; k++) { const x = k / (n - 1); c[k] = from > to ? Math.cos(x * Math.PI / 2) * from : Math.sin(x * Math.PI / 2) * to; }
  g.gain.cancelScheduledValues(t); g.gain.setValueCurveAtTime(c, t, sec);
}
function wsMusicTick(M) {
  if (!M || M.xf) return;
  const cur = M.p[M.i], a = cur.a;
  if (!a.duration || !isFinite(a.duration) || a.duration < WS_XF * 3) return;
  if (a.currentTime < a.duration - WS_XF) return;
  const nx = M.p[1 - M.i], t = actx.currentTime;
  M.xf = true; M.i = 1 - M.i; M.k = (M.k + 1) % M.list.length;
  try { nx.a.currentTime = 0; } catch (e) {}
  nx.a.play().catch(() => {});
  wsEqualPower(nx.g, 0, 1, t, WS_XF); wsEqualPower(cur.g, 1, 0, t, WS_XF);
  setTimeout(() => {
    try { cur.a.pause(); } catch (e) {}
    if (!WS.mm || WS.mm[M.key] !== M) return;
    const after = M.list[(M.k + 1) % M.list.length];                                     // wolny element czeka juz na kolejny utwor
    if (M.list.length > 1) { try { cur.a.src = after; cur.a.load(); } catch (e) {} }
    M.xf = false;
  }, WS_XF * 1000 + 300);
}
function wsShot(k, vol, spread, pan) {
  const S = WS.S, list = S.shots && S.shots[k]; if (!list || !list.length) return;
  let j = Math.floor(Math.random() * list.length); if (list.length > 1 && j === WS.last[k]) j = (j + 1) % list.length; WS.last[k] = j;
  const W = WS.W;
  getBuffer((W.base || '') + list[j]).then((buf) => {
    if (WS.W !== W) return;
    const s = actx.createBufferSource(); s.buffer = buf; s.playbackRate.value = 0.94 + Math.random() * 0.12;
    const g = actx.createGain(); g.gain.value = vol;
    let node = s.connect(g);
    if (actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.value = clamp((pan || 0) + (Math.random() * 2 - 1) * (spread || 0), -1, 1); node = node.connect(p); }
    node.connect(WS.duck);
    if (WS.cave > 0.02) { const sg = actx.createGain(); sg.gain.value = 0.9 * WS.cave; node.connect(sg).connect(WS.rev); }
    s.start();
  }).catch(() => {});
}
function worldSoundTick(z, speed, dt, time) {
  const S = WS.S; if (!S || !actx) return;
  let mx = null; try { mx = S.mix ? S.mix({ z, speed, dt, time }) : null; } catch (e) { console.error('sound.mix()', e); S.mix = null; }
  mx = mx || {};
  const t = actx.currentTime, cave = WS.cave = clamp(mx.cave || 0, 0, 1);
  WS.windK = mx.wind == null ? 1 : clamp(mx.wind, 0, 1);
  for (const k in WS.beds) WS.beds[k].gain.setTargetAtTime(clamp((mx.beds && mx.beds[k]) || 0, 0, 1.5), t, 0.5);
  if (WS.roll) {
    const r = WS.roll, v = clamp(speed / 6, 0, 1), base = S.roll.vol == null ? 0.4 : S.roll.vol;
    r.g.gain.setTargetAtTime(base * (mx.roll == null ? 1 : mx.roll) * Math.min(1, v * 1.6), t, 0.15);
    if (r.src) r.src.playbackRate.setTargetAtTime(0.75 + 0.5 * v, t, 0.3);
    r.lp.frequency.setTargetAtTime(16000 - 14200 * cave, t, 0.3);
    r.send.gain.setTargetAtTime(0.8 * cave, t, 0.3);
  }
  WS.wet.gain.setTargetAtTime(0.75 * cave, t, 0.3);
  if (WS.mus) WS.mus.gain.setTargetAtTime(settings.music ? (S.musicVol == null ? 0.3 : S.musicVol) : 0, t, 0.4);
  if (WS.mm) for (const key in WS.mm) {                                                  // 06.12: kilka list muzyki (np. dzien i noc) przenika sie wedlug mix(st).music
    const M = WS.mm[key], w = key === '_' ? 1 : clamp((mx.music && mx.music[key]) || 0, 0, 1.5);
    if (key !== '_') M.g.gain.setTargetAtTime(w, t, 1.2);
    if (w > 0.003) { M.zero = null; if (!M.on) { M.on = true; M.p[M.i].a.play().catch(() => {}); } }
    else if (M.on) { if (M.zero == null) M.zero = t; else if (t - M.zero > 4) { M.on = false; for (const p of M.p) { try { p.a.pause(); } catch (e) {} } } }   // zegar audio, nie klatki
    if (M.on) wsMusicTick(M);
  }
  if (mx.shots && dt > 0) for (const k in mx.shots) { const q = mx.shots[k]; if (q && q[0] > 0 && Math.random() < q[0] * dt) wsShot(k, q[1] == null ? 0.5 : q[1], q[2], q[3]); }
}
function duckForVoice(sec) {                                                             // glos ma pierwszenstwo: muzyka i tla cichna na czas nagrania
  if (!WS.duck || !actx) return;
  const t = actx.currentTime, d = WS.duck.gain;
  d.cancelScheduledValues(t); d.setTargetAtTime(0.5, t, 0.06); d.setTargetAtTime(1, t + Math.max(0.3, sec || 1), 0.5);
}

/* speech: a recorded file from dzwieki/ wins; otherwise the browser's Polish voice, if there is one */
let plVoice = null;
function findVoice() {
  try {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    plVoice = vs.find((v) => /^pl/i.test(v.lang) && /natural|online/i.test(v.name)) || vs.find((v) => /^pl/i.test(v.lang)) || null;
  } catch (e) { plVoice = null; }
  updateSoundInfo();
}
function say(kind, text, after) {                                                       // 06.12: after = co zrobic, gdy nagranie sie skonczy
  if (!settings.sound || !settings.voice) return;
  const url = sndUrl(kind, text);
  if (url && playUrl(url, 1, (sec) => { duckForVoice(sec); if (after) setTimeout(after, Math.round((sec || 0.8) * 1000) + 250); })) return;
  if (!plVoice) return;
  try {
    const u = new SpeechSynthesisUtterance(String(text).toLocaleLowerCase('pl-PL'));
    u.lang = 'pl-PL'; u.voice = plVoice; u.rate = 0.85; u.pitch = 1.1;
    if (after) u.onend = () => setTimeout(after, 250);
    speechSynthesis.speak(u);
  } catch (e) {}
}
function updateSoundInfo() {
  const el = $('#soundInfo'); if (!el) return;
  const n = Object.keys(Snd.files).length;
  el.textContent = (n ? 'Własne nagrania w folderze dzwieki: ' + n + '. ' : 'Brak własnych nagrań w folderze dzwieki. ') + (plVoice ? 'Głos zapasowy: ' + plVoice.name + '.' : 'Ta przeglądarka nie ma polskiego głosu, więc bez nagrań litery nie będą czytane.');
}

/* ================= Bluetooth sensor ================= */
const SVC_CSC = 0x1816, CH_CSC = 0x2a5b, SVC_FTMS = 0x1826, CH_IBD = 0x2ad2, SVC_BATT = 0x180f, CH_BATT = 0x2a19;
const BT = { device: null, status: 'off', msg: 'Nie połączono', name: '', battery: null, mode: '', src: '', prevW: null, prevC: null, lastWheel: 0, lastCrank: 0, lastMsg: 0, wheelV: 0, cadence: 0, ftmsV: 0, tries: 0, cStale: 0, wStale: 0, cadRef: 0, wheelRef: 0,
  gen: 0, timer: 0, discT: 0, idleNotify: false, log: [] };   // 03.12: ponowne laczenie bez konca (gen = numer jedynej petli), dziennik zdarzen
function btLog(t) { BT.log.push(new Date().toLocaleTimeString('pl-PL') + ' ' + t); if (BT.log.length > 100) BT.log.shift(); }
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('przekroczony czas ' + ms / 1000 + ' s')), ms))]);
const inIframe = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();

function btEnv() {
  if (!('bluetooth' in navigator)) return { ok: false, why: 'Ta przeglądarka nie ma Bluetooth dla stron. Otwórz aplikację w Chrome lub Edge na komputerze (albo w Chrome na Androidzie).' };
  if (!window.isSecureContext) return { ok: false, why: 'Otwórz aplikację przez START.bat (adres zaczyna się od http://localhost), wtedy Bluetooth zadziała.' };
  if (inIframe) return { ok: false, soft: true, why: 'W tym podglądzie przeglądarka może blokować Bluetooth. Jeśli „Połącz czujnik” nie zadziała, uruchom START.bat z paczki. Spacją przetestujesz jazdę od razu.' };
  return { ok: true };
}
function setBt(status, msg) { BT.status = status; BT.msg = msg; updateBtUi(); }
function updateBtUi() {
  const cls = 'dot ' + (BT.status === 'on' ? 'on' : BT.status === 'busy' ? 'busy' : BT.status === 'error' ? 'error' : '');
  $('#mDot').className = cls; $('#hDot').className = cls;
  let m = BT.msg;
  if (BT.status === 'on') m += BT.src ? ' · ' + BT.src : '';
  if (BT.status === 'on' && BT.battery != null) m += ' · bateria ' + BT.battery + '%';
  $('#mStatus').textContent = m;
  $('#hStatus').textContent = BT.status === 'on' ? (BT.name + (BT.src ? ' · ' + BT.src : '')) : (BT.status === 'off' ? 'Bez czujnika: spacja' : BT.msg);
  $('#btnConnect').textContent = BT.status === 'on' ? 'Połącz inny czujnik' : 'Połącz czujnik';
}
function showBtWarn(text) { const w = $('#btWarn'); if (text) { w.textContent = text; w.hidden = false; } else w.hidden = true; }

async function btConnect() {
  const env = btEnv();
  if (!env.ok && !env.soft) { setBt('error', 'Bluetooth niedostępny'); showBtWarn(env.why); return; }
  try {
    setBt('busy', 'Wybierz czujnik z listy…');
    BT.gen++; clearTimeout(BT.timer);                       // zatrzymaj petle ponownego laczenia
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [SVC_CSC] }, { services: [SVC_FTMS] }], optionalServices: [SVC_BATT] });
    attachDevice(dev);
    await withTimeout(btSetup(), 20000);
    showBtWarn('');
  } catch (e) { btError(e); }
}
function btError(e) {
  const n = e && e.name;
  const live = BT.device && BT.device.gatt && BT.device.gatt.connected;
  if (n === 'NotFoundError') {
    if (!live && BT.device) { BT.discT = BT.discT || nowS(); scheduleReconnect(500); return; }   // 03.12: okno zamkniete bez wyboru, a stary czujnik jest: lacz dalej z nim
    setBt(live ? 'on' : 'off', live ? 'Połączono: ' + BT.name : 'Nie połączono'); showBtWarn('Nie wybrano czujnika. Zakręć kołem albo korbą (to budzi czujnik) i spróbuj jeszcze raz.'); return;
  }
  if (n === 'SecurityError' || n === 'NotAllowedError') { setBt('error', 'Bluetooth zablokowany'); showBtWarn('Przeglądarka nie pozwala tej stronie użyć Bluetooth (tak jest w podglądzie na claude.ai). Uruchom START.bat z paczki i otwórz aplikację w Chrome lub Edge.'); return; }
  setBt('error', 'Błąd połączenia'); showBtWarn('Nie udało się połączyć: ' + (e && e.message ? e.message : e) + '. Sprawdź, czy Bluetooth w komputerze jest włączony.');
}
function attachDevice(dev) {
  if (BT.device && BT.device !== dev) { try { BT.device.removeEventListener('gattserverdisconnected', onBtDisc); if (BT.device.gatt.connected) BT.device.gatt.disconnect(); } catch (e) {} }
  BT.device = dev; BT.name = dev.name || 'Czujnik'; BT.idleNotify = false; BT.discT = 0; BT.tries = 0;
  dev.addEventListener('gattserverdisconnected', onBtDisc);
  btLog('czujnik: ' + BT.name);
}
async function btSetup(cicho) {
  if (!cicho) setBt('busy', 'Łączę: ' + BT.name + '…');
  const server = await BT.device.gatt.connect();
  BT.prevW = null; BT.prevC = null; BT.src = '';
  let ok = false;
  try {
    const s = await server.getPrimaryService(SVC_CSC);
    const ch = await s.getCharacteristic(CH_CSC);
    ch.addEventListener('characteristicvaluechanged', onCSC);
    await ch.startNotifications(); BT.mode = 'csc'; ok = true;
  } catch (e) {}
  if (!ok) {
    const s = await server.getPrimaryService(SVC_FTMS);
    const ch = await s.getCharacteristic(CH_IBD);
    ch.addEventListener('characteristicvaluechanged', onIBD);
    await ch.startNotifications(); BT.mode = 'ftms'; BT.src = 'trenażer';
  }
  BT.tries = 0; BT.lastMsg = nowS(); BT.gen++; clearTimeout(BT.timer); showBtWarn('');
  if (BT.discT) { btLog('połączono znowu po ' + Math.round(nowS() - BT.discT) + ' s'); BT.discT = 0; } else btLog('połączono');
  setBt('on', 'Połączono: ' + BT.name);
  try { const bs = await server.getPrimaryService(SVC_BATT); const bc = await bs.getCharacteristic(CH_BATT); const val = await bc.readValue(); BT.battery = val.getUint8(0); updateBtUi(); } catch (e) {}
}
/* 03.12.2026: czujnik po kilku minutach bez ruchu zasypia i sie rozlacza, a laptop gubi polaczenie na chwile.
   Dawniej gra probowala 20 razy co 2 s i sie poddawala. Teraz probuje bez konca: przez pierwsze 30 s co 1,5 s, potem co 4 s,
   kazda proba najwyzej 30 s (connect potrafi wisiec; na laptopie Jakuba samo connect trwa 5,2 s, a szukanie uslug 3,7-10 s). Jedna petla naraz (BT.gen). Po 10 s napis: zakrec pedalem.
   Gdy polaczenie wisi bez danych 12 s (a czujnik zwykle wysyla tez w spoczynku), gra laczy sie od nowa (na laptopie Jakuba
   laczenie trwa ok. 9 s, a przerwy w danych do 3,8 s, wiec prog musi byc wysoko). Dziennik: Rowerek.btLog() */
function onBtDisc() {
  if (!BT.device) return;
  BT.wheelV = 0; BT.cadence = 0; BT.ftmsV = 0;
  if (!BT.discT) { BT.discT = nowS(); btLog('rozłączony'); }
  setBt('busy', 'Czujnik się rozłączył, łączę ponownie…');
  scheduleReconnect(300);
}
function scheduleReconnect(delay) {
  const gen = ++BT.gen; clearTimeout(BT.timer);
  BT.timer = setTimeout(() => reconnectTry(gen), delay);
}
async function reconnectTry(gen) {
  if (gen !== BT.gen || !BT.device || BT.status === 'on') return;
  BT.tries++;
  const off = nowS() - (BT.discT || nowS());
  setBt('busy', off > 10 ? 'Czujnik śpi albo jest za daleko. Zakręć pedałem, łączę dalej…' : 'Czujnik się rozłączył, łączę ponownie…');
  try { await withTimeout(btSetup(true), 30000); }
  catch (e) {
    if (BT.tries <= 3 || BT.tries % 10 === 0) btLog('próba ' + BT.tries + ': ' + ((e && (e.message || e.name)) || e));
    try { if (BT.device) BT.device.gatt.disconnect(); } catch (_) {}   // przerywa tez wiszace connect()
    if (gen !== BT.gen || BT.status === 'on') return;
    scheduleReconnect(off < 30 ? 1500 : 4000);
  }
}
function btWatch() {                       // co sekunde: polaczenie wisi bez danych?
  if (BT.status !== 'on' || !BT.device || BT.mode !== 'csc' || !BT.idleNotify) return;
  if (nowS() - BT.lastMsg > 12) {
    btLog('brak danych od 12 s, łączę od nowa');
    BT.discT = nowS(); BT.status = 'busy';
    try { BT.device.gatt.disconnect(); } catch (_) {}
    onBtDisc();
  }
}
setInterval(btWatch, 1000);
function circM() { return clamp(+settings.circ || 1270, 300, 3000) / 1000; }
function gearRatio() { return clamp(+settings.ratio || 1.75, 0.5, 5); }
/* Doladowanie (2.12.2026): powyzej 8 km/h predkosc z czujnika rosnie szybciej niz liniowo, v * (v / 8 km/h)^(boost / 100).
   0% = jak wczesniej. Nogi Kajtka na ekranie dalej kreca sie z prawdziwa kadencja. */
function boostV(v) { const p = clamp(+settings.boost || 0, 0, 150) / 100, v0 = 8 / 3.6; return (p > 0 && v > v0) ? v * Math.pow(v / v0, p) : v; }
function onCSC(ev) {
  const dv = ev.target.value, now = nowS();
  let o = 0; const f = dv.getUint8(o); o += 1;
  BT.lastMsg = now;
  if (f & 1) {
    const revs = dv.getUint32(o, true), t = dv.getUint16(o + 4, true); o += 6;
    if (BT.prevW) {
      const dr = (revs - BT.prevW.revs) >>> 0, dtt = ((t - BT.prevW.t) & 0xffff) / 1024;
      if (dr > 0 && dr < 60 && dtt > 0) { BT.wheelV = BT.wheelRef = dr * circM() / dtt; BT.lastWheel = now; BT.wStale = 0; }
      else if (dr === 0) { if (BT.lastWheel) BT.wStale = now - BT.lastWheel; BT.idleNotify = true; }   // powiadomienie bez nowego obrotu
    }
    BT.prevW = { revs, t };
    if (!BT.src || BT.src === 'kadencja') BT.src = 'obroty koła';
  }
  if (f & 2) {
    const crev = dv.getUint16(o, true), ct = dv.getUint16(o + 2, true); o += 4;
    if (BT.prevC) {
      const dr = (crev - BT.prevC.revs) & 0xffff, dtt = ((ct - BT.prevC.t) & 0xffff) / 1024;
      if (dr > 0 && dr < 20 && dtt > 0) { BT.cadence = BT.cadRef = dr * 60 / dtt; BT.lastCrank = now; BT.cStale = 0; }
      else if (dr === 0) { if (BT.lastCrank) BT.cStale = now - BT.lastCrank; BT.idleNotify = true; }   // powiadomienie bez nowego obrotu
    }
    BT.prevC = { revs: crev, t: ct };
    if (!(f & 1)) BT.src = 'kadencja';
  }
}
function onIBD(ev) {
  const dv = ev.target.value, flags = dv.getUint16(0, true);
  BT.lastMsg = nowS();
  if (!(flags & 1)) BT.ftmsV = dv.getUint16(2, true) * 0.01 / 3.6;
}
function sensorSpeed(now) {
  if (BT.status !== 'on') return 0;
  if (BT.mode === 'ftms') return now - BT.lastMsg < 3 ? BT.ftmsV : 0;
  const wheelAge = now - BT.lastWheel, crankAge = now - BT.lastCrank;
  const hasWheel = BT.prevW !== null && wheelAge < 6;
  /* Szybkie hamowanie (2.12.2026): czujnik wysyla powiadomienie co ok. 0,6 s, tez bez nowego obrotu. Takie powiadomienie
     dowodzi, ze od ostatniego obrotu minelo co najmniej cStale s, wiec kadencja nie moze byc wieksza niz 60 / cStale.
     Zgubione powiadomienia nie daja falszywych spadkow. Stara regula (stoj po 2,2 s): Rowerek.sensorFast = false. */
  const fast = R.sensorFast !== false, silent = now - BT.lastMsg > 4.5;   // 03.12: laptop gubi powiadomienia na 2,5-3,8 s; 2,5 s dawalo zatrzymania w jezdzie
  if (!hasWheel && BT.prevC) {
    if (!fast) { if (crankAge > 2.2) BT.cadence = 0; }
    else if (BT.cadence > 0) {
      if (BT.cStale > 0) BT.cadence = Math.min(BT.cadence, 60 / BT.cStale);
      if (silent || BT.cadence < 12 || BT.cadence < 0.6 * BT.cadRef) BT.cadence = 0;
    }
    return BT.cadence / 60 * gearRatio() * circM();
  }
  if (!fast) { if (wheelAge > 1.8) { const bound = circM() / (wheelAge - 0.6); if (bound < BT.wheelV) BT.wheelV = bound; if (BT.wheelV < 0.4) BT.wheelV = 0; } }
  else if (BT.wheelV > 0) {
    if (BT.wStale > 0) BT.wheelV = Math.min(BT.wheelV, circM() / BT.wStale);
    if (silent || BT.wheelV < 0.4 || BT.wheelV < 0.6 * BT.wheelRef) BT.wheelV = 0;
  }
  return BT.wheelV;
}
async function btTryRemembered() {
  try {
    if (btEnv().ok !== true || !navigator.bluetooth.getDevices) return;
    const devs = await navigator.bluetooth.getDevices();
    if (!devs.length) return;
    attachDevice(devs[0]);
    await withTimeout(btSetup(), 15000);
  } catch (e) { if (BT.status !== 'on') { BT.gen++; clearTimeout(BT.timer); setBt('off', 'Nie połączono'); } }
}

/* ================= app state ================= */
const mainCv = $('#world'), vid = $('#vid');
const mainView = makeView(mainCv);
let state = 'menu';
let riderZ = 40, worldV = 0, time = 0, crank = 0, simV = 0, simFixed = 0, pedalHeld = false, idleT = 0, hudT = 0, wakeLock = null;
const ride = { dist: 0, t: 0, got: 0, stars: 0, words: 0, letters: 0, nextMile: 250, holdUntil: 0, holdWi: 0, world: null };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = window.innerWidth * dpr, h = window.innerHeight * dpr;
  const maxPx = WEB && WEB.auto ? AQ.px : 2.4e6;
  if (w * h > maxPx) { const k = Math.sqrt(maxPx / (w * h)); w *= k; h *= k; }
  sizeView(mainView, w, h);
  fxCv.width = mainView.W; fxCv.height = mainView.H;
  if (GLG.sc) { GLG.sc.width = mainView.W; GLG.sc.height = mainView.H; }
}
window.addEventListener('resize', resize);
/* wersja na stronie: gdy komputer nie nadaza (ponizej ok. 26 kl./s przez 2 s jazdy), obraz liczy sie w mniejszej rozdzielczosci;
   gdy dlugo idzie plynnie, rozdzielczosc wraca w gore. Poziom zapamietany na tym komputerze (localStorage rowerek.jakosc). */
const AQ = { px: clamp(+store.get('jakosc', 2.4e6) || 2.4e6, 0.6e6, 2.4e6), ema: 0, slow: 0, fast: 0, t: 0 };
function autoQuality(dt) {
  AQ.t += dt; if (AQ.t < 3) return;                    // poczatek jazdy pomijamy (dekodowanie grafik, rozgrzewka)
  AQ.ema = AQ.ema ? AQ.ema + (dt - AQ.ema) * 0.05 : dt;
  AQ.slow = AQ.ema > 1 / 26 ? AQ.slow + dt : 0;
  AQ.fast = AQ.ema < 1 / 50 ? AQ.fast + dt : 0;
  let k = 0;
  if (AQ.slow > 2 && AQ.px > 0.6e6) k = 0.7;
  else if (AQ.fast > 20 && AQ.px < 2.4e6) k = 1.25;
  if (!k) return;
  AQ.px = clamp(AQ.px * k, 0.6e6, 2.4e6); AQ.slow = AQ.fast = 0; AQ.t = 1.5; AQ.ema = 0;
  store.set('jakosc', Math.round(AQ.px)); resize();
  console.info('Rowerek: rozdzielczosc obrazu ' + mainView.W + ' x ' + mainView.H);
}
R.btLog = () => BT.log.join('\n');
R.quality = () => ({ px: Math.round(AQ.px), w: mainView.W, h: mainView.H, fps: AQ.ema ? Math.round(10 / AQ.ema) / 10 : null });

function firstRoad() { for (const id of R.order) if (R.worlds[id].type === 'road') return R.worlds[id]; return null; }
function selectedWorld() { return R.worlds[settings.world] || firstRoad(); }

/* ================= drivers ================= */
let roadErr = false;
R.registerDriver('road', {
  preview: true,
  enter() { mainCv.style.display = 'block'; },
  frame(W, e) {
    try {
      const lay = glReady(W);
      if (lay && GLG.sc.width !== mainView.W) { GLG.sc.width = mainView.W; GLG.sc.height = mainView.H; }
      mainView.layered = lay; mainView.top = lay ? GLG.sctx : mainView.bg; setLayered(lay);
      renderScene(mainView, W, e.z, e.speed, e.time, e.crank);
      if (W.overlay) { updateParticles(W.overlay, e.dt, e.time, e.speed); drawParticles(mainView, W.overlay); }
    } catch (err) { if (!roadErr) { roadErr = true; console.error('render swiata ' + W.id, err); } }
  },
  leave() {},
  thumb(W, cv) {
    const v = makeView(cv); sizeView(v, 480, 270);
    const saved = bgX; bgX = 0;
    try { renderScene(v, W, W.thumbZ || 75, 2, 1.2, 0.8); if (W.overlay) drawParticles(v, W.overlay); } catch (e) { console.error(e); }
    bgX = saved;
  }
});

let vFiles = [], vList = [], vIdx = 0, vBlobs = [], vLastUpd = 0, vRec = 12;
function vLoad(k) { if (!vList.length) return; vid.src = vList[k]; vid.load(); }
vid.addEventListener('ended', () => { if (vList.length > 1) { vIdx = (vIdx + 1) % vList.length; vLoad(vIdx); vid.play().catch(() => {}); } else { vid.currentTime = 0; vid.play().catch(() => {}); } });
R.registerDriver('video', {
  overlayTokens: true,
  ready(W) { return W.user ? (vFiles.length ? '' : 'Najpierw wybierz plik wideo (punkt 2) albo wybierz inny świat.') : ((W.src && W.src.length) ? '' : 'Ten świat nie ma pliku wideo.'); },
  enter(W) {
    vid.style.display = 'block'; mainCv.style.display = 'none'; setLayered(false);
    if (W.user) { vBlobs = vFiles.map((f) => URL.createObjectURL(f)); vList = vBlobs; vRec = clamp(+settings.recKmh || 12, 1, 80); }
    else { vList = [].concat(W.src); vRec = clamp(+W.speedKmh || 12, 1, 80); }
    vid.loop = false; vIdx = 0; vLoad(0); vid.pause();
  },
  frame(W, e) {
    if (e.now - vLastUpd < 0.12) return; vLastUpd = e.now;
    const kmh = e.speed * 3.6;
    if (kmh < 0.8) { if (!vid.paused) vid.pause(); return; }
    const rate = clamp(kmh / vRec, 0.1, 4);
    if (Math.abs(vid.playbackRate - rate) > 0.03) { try { vid.playbackRate = rate; } catch (er) {} }
    if (vid.paused) vid.play().catch(() => {});
  },
  leave() {
    vid.pause(); vid.removeAttribute('src'); try { vid.load(); } catch (e) {}
    vid.style.display = 'none'; mainCv.style.display = 'block';
    for (const u of vBlobs) URL.revokeObjectURL(u); vBlobs = []; vList = [];
  }
});
R.registerWorld({ id: 'wideo', name: 'Twój film', blurb: 'Nagranie trasy z kamerki lub telefonu', type: 'video', user: true });

/* ================= ride ================= */
/* 09.12 (prosba Jakuba): w czasie jazdy kursor myszy znika po 2,5 s bez ruchu i wraca przy ruchu albo kliknieciu.
   Klasa nocursor na body; styl w index.html (bez niego nic sie nie zmienia). */
let curT = 0;
function cursorWake() {
  document.body.classList.remove('nocursor'); clearTimeout(curT);
  if (state === 'ride') curT = setTimeout(() => { if (state === 'ride') document.body.classList.add('nocursor'); }, 2500);
}
function startRide() {
  const W = selectedWorld(); if (!W) return;
  const drv = R.drivers[W.type];
  const sw = $('#startWarn');
  if (!drv) { sw.textContent = 'Ten świat wymaga dodatku „' + W.type + '”, którego nie ma w tej wersji.'; sw.hidden = false; return; }
  const why = drv.ready ? drv.ready(W) : '';
  if (why) { sw.textContent = why; sw.hidden = false; return; }
  if (W._lazy && !ensureWorld(W)) {                    // wersja na stronie: grafiki jeszcze ida, ruszamy sami po wczytaniu
    lazyStart = W.id; audioInit(); if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    loadingInfo(W); return;
  }
  lazyStart = null;
  sw.hidden = true;
  AQ.t = 0; AQ.ema = 0; AQ.slow = AQ.fast = 0;
  rebuildWords();
  liczStart(W);                                       // 11.12: pakiet Liczenie (zdarzenia co ok. 200 m)
  POL.length = 0;
  audioInit(); if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
  state = 'ride'; document.body.classList.add('riding'); cursorWake();
  riderZ = 0; simV = 0; simFixed = 0; idleT = 0; worldV = 0; bgX = 0;
  ride.dist = 0; ride.t = 0; ride.got = 0; ride.stars = 0; ride.words = 0; ride.letters = 0; ride.holdUntil = 0; ride.world = W;
  ride.nextMile = Math.max(50, settings.milestone | 0);
  drv.enter(W);
  preloadSounds(W.id); if (!startWorldSound(W)) startAmbient(W.id);
  requestWake();
  $('#hWord').dataset.key = '';
  $('#hStarsLbl').textContent = cycle.length && !(CP && CP.rodzaj === 'liczby') ? 'słowa' : 'gwiazdki';   // liczby: gwiazdka za kazdy ciag
  updateHud();
  $('#hMenu').focus({ preventScroll: true });
  emit('start', { world: W.id });
}
function endRide() {
  if (state !== 'ride') return;
  const W = ride.world, drv = W && R.drivers[W.type];
  state = 'menu'; document.body.classList.remove('riding'); cursorWake();
  if (drv && drv.leave) drv.leave(W);
  mainCv.style.display = 'block';
  setWind(0); stopAmbient(); stopWorldSound(); liczStop();
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  $('#nudge').classList.remove('show');
  if (ride.dist > 5) {
    totals.km += ride.dist / 1000; totals.best = Math.max(totals.best, ride.dist); totals.rides++; totals.words += ride.words;
    store.set('totals', totals);
    const lb = CP && CP.rodzaj === 'liczby', ns = lb ? ride.words : ride.stars;
    const what = cycle.length && !lb ? '<b>' + ride.words + '</b> ' + plural(ride.words, 'ułożone słowo', 'ułożone słowa', 'ułożonych słów') : '<b>' + ns + '</b> ' + plural(ns, 'gwiazdka', 'gwiazdki', 'gwiazdek');
    $('#tLast').innerHTML = 'Ostatnio: <b>' + fmtDist(ride.dist) + '</b>, ' + what + ', <b>' + fmtTime(ride.t) + '</b>';
  }
  updateTotals();
  releaseWake();
  emit('stop', { dist: ride.dist, time: ride.t, words: ride.words, stars: ride.stars });
  riderZ = 40; ride.world = null;
}
async function requestWake() { try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {} }
function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) {} wakeLock = null; }
function updateTotals() { $('#tTotal').textContent = fmtDist(totals.km * 1000); $('#tBest').textContent = fmtDist(totals.best); $('#tWords').textContent = totals.words; }

function showCelebrate(big, small, pic) {
  const el = $('#celebrate');
  el.textContent = '';
  /* 06.12: obrazek do slowa (ImageBitmap albo <img> z assets planszy) nad slowem; napis trzyma sie wtedy dluzej */
  let long = false;
  if (pic && pic.width && pic.height) {
    try {
      const h = Math.min(420, pic.height), w = Math.round(pic.width * h / pic.height), cv = document.createElement('canvas');
      cv.width = w; cv.height = h; cv.className = 'pic'; cv.getContext('2d').drawImage(pic, 0, 0, w, h);
      el.append(cv); long = true;
    } catch (e) {}
  }
  const tx = long ? document.createElement('span') : el;                 // z obrazkiem: obrazek z lewej, napis z prawej (nie zaslania slowa u gory)
  if (long) { tx.className = 'tx'; el.append(tx); }
  tx.append(document.createTextNode(big));
  if (small) { const sm = document.createElement('small'); sm.textContent = small; tx.append(sm); }
  el.classList.toggle('long', long);
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(showCelebrate.tm); showCelebrate.tm = setTimeout(() => el.classList.remove('show'), long ? 5600 : 3500);
}
function bravo() { const name = childName(); return name ? 'Brawo, ' + name + '!' : 'Brawo!'; }
function sparkleAtRider() {
  const W = ride.world;
  if (W && W.type === 'road') sparkle(mainView.rider.x, mainView.rider.y, mainView.rider.s);
  else sparkle(fxCv.width * 0.5, fxCv.height * 0.62, fxCv.height * 0.12);
}
function onCollect(k) {
  if (CP && CP.rodzaj === 'liczenie') return;          // 11.12: przy liczeniu nic nie wisi co 15 m
  ding(); sparkleAtRider();
  if (!cycle.length) {
    ride.stars++;
    const box = $('#hStarsBox'); box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
    emit('collect', { star: true });
    return;
  }
  const e = cycle[k % cycle.length], w = words[e.wi];
  ride.letters++;
  if (w.liczby) say('liczby', NUMW[+e.s] || e.s);     // 11.12: pakiet Liczby, Ola czyta liczbe
  else say(settings.collect === 'sylaby' ? 'sylaby' : 'litery', e.s);
  emit('collect', { token: e.s, word: w.label, index: e.ti });
  if (e.last && w.liczby) {                            // koniec ciagu liczb: ramka z kropkami i "Brawo!"
    ride.words++; ride.holdUntil = ride.t + 3; ride.holdWi = e.wi;
    const box = $('#hStarsBox'); box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
    fanfare('slowo'); confetti();
    showCelebrate(w.label, bravo(), tenFramePic(+e.s));
    setTimeout(() => { if (state === 'ride') say('liczenie', 'BRAWO'); }, 900);
    emit('word', { word: w.label, liczby: true });
    return;
  }
  if (e.last) {
    const WW = wordsWorld(), x = wordExtra(WW, w.label), pic = x && x.img ? R.img(WW, x.img) : null;   // 06.12: obrazek i podpis do slowa
    ride.words++; ride.holdUntil = ride.t + (pic ? 5 : 3); ride.holdWi = e.wi;
    const box = $('#hStarsBox'); box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
    fanfare('slowo'); confetti();
    showCelebrate(w.label, bravo(), pic);
    const podpis = x && x.podpis ? () => { if (state === 'ride') say('podpisy', x.podpis); } : null;   // np. "Pies Tajga!" po "Tajga"
    setTimeout(() => { if (state === 'ride') say('slowa', w.label, podpis); }, 900);
    emit('word', { word: w.label, podpis: x ? x.podpis || null : null });
  }
}
function onMilestone(m) {
  fanfare('brama'); confetti();
  showCelebrate(bravo(), (m % 1000 === 0 ? 'Już ' : 'Przejechane: ') + niceDist(m) + (m % 1000 === 0 ? '! Super!' : ''));
  emit('gate', { dist: m });
}

function renderWordChip() {
  const el = $('#hWord');
  if (!cycle.length) { el.classList.remove('show'); return; }
  let wi, filled, done = false;
  if (ride.t < ride.holdUntil) { wi = ride.holdWi; filled = 99; done = true; }
  else { const e = cycle[ride.got % cycle.length]; wi = e.wi; filled = e.ti; }
  const key = wi + '|' + filled + '|' + done;
  if (key === el.dataset.key) return;
  el.dataset.key = key;
  el.textContent = ''; el.classList.add('show'); el.classList.toggle('done', done);
  const w = words[wi];
  let em = 0.5;
  w.tokens.forEach((t, i) => {
    if (t.gap) { const sp = document.createElement('i'); sp.className = 'gap'; el.append(sp); em += 0.45; }
    const b = document.createElement('b');
    b.textContent = t.s;
    b.style.setProperty('--tc', TILE_COLORS[i % TILE_COLORS.length]);
    if (i < filled) b.className = 'on'; else if (i === filled) b.className = 'next';
    el.append(b);
    em += Math.max(1.15, 0.62 * t.s.length + 0.5) + 0.3;
  });
  el.style.fontSize = 'min(7vh, ' + (54 / em).toFixed(2) + 'vw)';   // fits between the speed chip and the star chip
}
function updateHud() {
  const kmh = worldV * 3.6;
  $('#hSpeed').textContent = Math.round(kmh);
  $('#hBar').style.width = clamp(kmh / 25 * 100, 0, 100) + '%';
  $('#hDist').textContent = fmtDist(ride.dist);
  const hs = $('#hSess'); if (hs) hs.textContent = 'razem ' + fmtDist(sessDist);
  if (sessDist - sessSaved > 20) sessSave();
  $('#hStars').textContent = cycle.length ? ride.words : ride.stars;
  $('#hTime').textContent = fmtTime(ride.t);
  const mile = Math.max(50, settings.milestone | 0);
  const left = ride.nextMile - ride.dist;
  $('#hGate').style.width = clamp((1 - left / mile) * 100, 0, 100) + '%';
  $('#hGateLbl').textContent = 'brama za ' + fmtDist(Math.max(0, left));
  renderWordChip();
}

/* ================= main loop ================= */
let lastMs = performance.now();
const FR = { dt: 0, time: 0, now: 0, speed: 0, z: 0, dist: 0, crank: 0, state: 'menu' };
function frame(ms) {
  let dt = (ms - lastMs) / 1000; lastMs = ms;
  if (!(dt > 0)) dt = 0.016;
  if (WEB && WEB.auto && state === 'ride' && dt < 1) autoQuality(dt);
  dt = Math.min(dt, 0.05);
  time += dt;
  const now = nowS();
  let target;
  if (BT.status === 'on') target = boostV(sensorSpeed(now));
  else {
    if (simFixed > 0) simV += (simFixed / 3.6 - simV) * Math.min(1, dt * 2);
    else if (pedalHeld) simV += (16 / 3.6 - simV) * Math.min(1, dt * 1.3);
    else simV = Math.max(0, simV - 1.3 * dt);
    target = simV;
  }
  target = Math.min(target, clamp(+settings.maxKmh || 35, 5, 80) / 3.6);
  const tau = (BT.status === 'on' && R.sensorFast !== false) ? 0.25 : (target > worldV ? 0.35 : 0.7);   // czujnik: szybsza reakcja w obie strony
  worldV += (target - worldV) * (1 - Math.exp(-dt / tau));
  if (target === 0 && worldV < 0.05) worldV = 0;

  fxC.clearRect(0, 0, fxCv.width, fxCv.height);
  let W, drv, drawV;
  if (state === 'ride') {
    W = ride.world; drv = R.drivers[W.type];
    const d = worldV * dt;
    riderZ += d; ride.dist += d; ride.t += dt; sessDist += d;
    const got = Math.floor(ride.dist / collectGap());
    while (ride.got < got) { onCollect(ride.got); ride.got++; }
    liczTick(); polanyTick();
    if (ride.dist >= ride.nextMile) { onMilestone(ride.nextMile); ride.nextMile += Math.max(50, settings.milestone | 0); }
    idleT = worldV < 0.3 ? idleT + dt : 0;
    const nudge = $('#nudge');
    const wantNudge = idleT > 5 && ride.t > 3;
    if (wantNudge !== nudge.classList.contains('show')) { nudge.textContent = 'Pedałuj' + (childName() ? ', ' + childName() : '') + '!'; nudge.classList.toggle('show', wantNudge); }
    drawV = worldV;
    worldSoundTick(riderZ, worldV, dt, time);
    setWind(worldV);
  } else {
    W = selectedWorld(); drv = W && R.drivers[W.type];
    if (!drv || !drv.preview) { W = firstRoad(); drv = W && R.drivers.road; }
    drawV = 3.2;
    riderZ += drawV * dt;
  }
  const rpm = (BT.status === 'on' && BT.src === 'kadencja' && state === 'ride') ? BT.cadence : drawV / circM() / gearRatio() * 60;
  crank += rpm / 60 * Math.PI * 2 * dt;
  if (W && W.type === 'road') bgX += curveAt(riderZ, W) * drawV * dt * 3;

  FR.dt = dt; FR.time = time; FR.now = now; FR.speed = drawV; FR.z = riderZ; FR.dist = ride.dist; FR.crank = crank; FR.state = state;
  if (W && drv) drv.frame(W, FR);
  if (state === 'ride' && drv && drv.overlayTokens) drawOverlayTokens(time);
  if (state === 'ride' && LZ.on) { liczLot(); liczPanel(); }
  updateFx(dt);
  if (R._ev.tick) emit('tick', FR);

  hudT += dt;
  if (hudT > 0.1) {
    hudT = 0;
    if (WEB && WEB.lazy) veilUpdate();
    if (state === 'ride') updateHud();
    else {
      const live = $('#mLive');
      if (BT.status === 'on') live.textContent = 'Teraz: ' + Math.round(target * 3.6) + ' km/h' + (BT.src === 'kadencja' ? ' (' + Math.round(BT.cadence) + ' obr./min)' : '');
      else live.textContent = '';
    }
  }
  requestAnimationFrame(frame);
}

/* ================= menu ================= */
function buildWorldCards() {
  const box = $('#worlds'); if (!box) return;
  box.textContent = '';
  const ids = R.order.filter((id) => id !== 'wideo').concat(R.worlds.wideo ? ['wideo'] : []);
  for (const id of ids) {
    const W = R.worlds[id], drv = R.drivers[W.type];
    const b = document.createElement('button');
    b.className = 'world'; b.type = 'button'; b.dataset.world = id;
    const th = W._lazy && !W._loaded && W.assets && WEB.thumbs && WEB.thumbs[id];   // wersja na stronie: gotowa miniatura, dopoki plansza sie nie wczyta
    if (th) { const im = document.createElement('img'); im.src = th; im.alt = ''; b.append(im); }
    else if (drv && drv.thumb) { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 270; b.append(cv); drv.thumb(W, cv); }
    else if (W.thumb) { const im = document.createElement('img'); im.src = W.thumb; im.alt = ''; b.append(im); }
    else { const d = document.createElement('div'); d.className = 'vidthumb'; b.append(d); }
    const sp = document.createElement('span'); sp.textContent = W.name || id;
    if (W.blurb) { const em = document.createElement('em'); em.textContent = W.blurb; sp.append(em); }
    b.append(sp);
    b.addEventListener('click', () => selectWorld(id));
    box.append(b);
  }
  if (!R.worlds[settings.world] && extrasDone) settings.world = (firstRoad() || {}).id || 'wideo';   // zapisana plansza z swiaty.json moze jeszcze sie wczytywac
  markWorld();
}
function markWorld() {
  document.querySelectorAll('.world').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.world === settings.world)));
  $('#videoOpts').classList.toggle('show', settings.world === 'wideo');
}
function selectWorld(id) { settings.world = id; saveSettings(); markWorld(); $('#startWarn').hidden = true; lazyStart = null; if (WEB && WEB.lazy) ensureWorld(R.worlds[id]); rebuildWords(); showWordsUi(); }
/* 06.12: pole ze slowami pokazuje slowa, ktore beda zbierane: planszy (gdy je ma i zaznaczono "Slowa z planszy") albo wlasne */
function wordsNote() {
  markPack();
  const n = $('#wordsSrcNote'); if (!n) return;
  const W = selectedWorld(), p = activePack(W), has = !!p;
  n.hidden = !has;
  const pn = has && worldPacks(W).length > 1 ? ', pakiet „' + p.nazwa + '”' : '';
  if (has) n.textContent = wordsWorld() ? 'Słowa planszy „' + W.name + '”' + pn + '. Żeby wpisać własne, odznacz albo zacznij pisać w polu.' : 'Własne słowa. Zaznacz „Słowa z planszy” albo wybierz pakiet, żeby wrócić do słów tej planszy.';
}
/* 10.12.2026: rzad przyciskow z pakietami planszy (Słowa, Więcej słów, potem Liczenie). Widoczny, gdy plansza ma co najmniej dwa pakiety.
   Element tworzy silnik, wiec strona (holaolastories.com) i START.bat nie potrzebuja zmian w index.html. */
function packSeg() {
  let seg = $('#segPack');
  if (!seg) {
    const col = $('#segCollect'); if (!col) return null;
    seg = document.createElement('div'); seg.className = 'seg'; seg.id = 'segPack';
    seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Pakiet nauki');
    col.parentNode.insertBefore(seg, col);
  }
  return seg;
}
function markPack() {
  const seg = packSeg(); if (!seg) return;
  const W = selectedWorld(), l = worldPacks(W), p = activePack(W);
  seg.style.display = l.length > 1 ? '' : 'none';
  const sig = (W ? W.id : '') + '|' + l.map((x) => x.key + ':' + x.nazwa).join(',');
  if (seg.dataset.sig !== sig) {
    seg.dataset.sig = sig; seg.textContent = '';
    for (const x of l) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.pack = x.key; b.textContent = x.nazwa;
      b.addEventListener('click', () => selectPack(x.key));
      seg.append(b);
    }
  }
  const on = settings.wordsSrc !== 'wlasne';
  seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(on && !!p && b.dataset.pack === p.key)));
  markLevel();
}
/* 11.12.2026: przy pakietach Liczenie i Liczby zamiast Litery/Sylaby/Gwiazdki i pola ze slowami jest poziom: 1-3, 1-5, 1-10.
   Poziom jest jeden dla dziecka (settings.poziom), nie dla planszy. Rzad tworzy silnik, bez zmian w index.html. */
function levelSeg() {
  let seg = $('#segLevel');
  if (!seg) {
    const col = $('#segCollect'); if (!col) return null;
    seg = document.createElement('div'); seg.className = 'seg'; seg.id = 'segLevel';
    seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Poziom liczenia');
    for (const v of POZIOMY) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.poziom = String(v); b.textContent = '1–' + v;
      b.addEventListener('click', () => { settings.poziom = v; saveSettings(); rebuildWords(); markLevel(); refreshThumbs(); });
      seg.append(b);
    }
    col.parentNode.insertBefore(seg, col.nextSibling);
  }
  return seg;
}
function markLevel() {
  const seg = levelSeg(); if (!seg) return;
  const on = !!CP, col = $('#segCollect'), box = $('#wordsBox'), hint = $('#wordsHint');
  seg.style.display = on ? '' : 'none';
  if (col) col.style.display = on ? 'none' : '';
  if (box) box.style.display = on ? 'none' : '';
  const v = poziom();
  seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.poziom === v)));
  if (on && hint) hint.textContent = CP.rodzaj === 'liczby'
    ? 'Cyfry wiszą nad ścieżką po kolei, od 1 do ' + v + '. Ola czyta każdą liczbę, a po ostatniej mówi „Brawo!”.' + (v === 10 ? ' Na tym poziomie co drugi ciąg zaczyna się od innej liczby.' : '')
    : 'Co około 70 metrów Ola liczy z dzieckiem: zwierzęta przy drodze, rzeczy do koszyka albo ptaki na niebie, do ' + (v === 3 ? 'trzech' : v === 5 ? 'pięciu' : 'dziesięciu') + '. Nie ma złych odpowiedzi: każde liczenie kończy się wynikiem Oli.';
}
function selectPack(key) {
  const W = selectedWorld(); if (!W || !worldPacks(W).some((x) => x.key === key)) return;
  settings.pakiet[W.id] = key; settings.wordsSrc = 'plansza'; saveSettings();
  rebuildWords(); showWordsUi(); refreshThumbs();
}
function showWordsUi() {
  const ta = $('#sWords'); if (!ta) return;
  const W = selectedWorld(), has = !!activePack(W), row = $('#sWordsWorldRow'), cb = $('#sWordsWorld');
  if (row) row.hidden = !has;
  if (cb) cb.checked = settings.wordsSrc !== 'wlasne';
  if (document.activeElement !== ta) ta.value = wordsText();
  wordsNote();
}
function markCollect() {
  document.querySelectorAll('#segCollect button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.collect === settings.collect)));
  $('#wordsBox').classList.toggle('off', settings.collect === 'gwiazdki');
  $('#wordsHint').textContent = settings.collect === 'sylaby' ? 'Myślnik dzieli słowo na sylaby: KA-JO. Po ostatniej sylabie aplikacja czyta całe słowo.' : settings.collect === 'litery' ? 'Litery po kolei układają słowo na górze ekranu. Po ostatniej literze aplikacja czyta całe słowo. Myślniki są pomijane.' : 'Gwiazdka co 15 metrów, bez liter.';
  markLevel();
}
function refreshThumbs() { buildWorldCards(); }
function childNote() {                              // 22.12: pod polem imienia: co bedzie na ekranie
  const n = $('#childNote'); if (!n) return;
  const s = childName();
  n.textContent = s ? 'Na ekranie: „Pedałuj, ' + s + '!”' : 'Bez imienia na ekranie jest samo „Pedałuj!”';
  const nu = $('#nudge'); if (nu) nu.textContent = 'Pedałuj' + (childName() ? ', ' + childName() : '') + '!';
}
function bindNum(id, key, min, max) {
  const el = $(id); el.value = settings[key];
  el.addEventListener('change', () => { const v = parseFloat(String(el.value).replace(',', '.')); if (isFinite(v)) { settings[key] = clamp(v, min, max); saveSettings(); } el.value = settings[key]; if (key === 'letterGap' || key === 'milestone') refreshThumbs(); });
}
function toggleFull() {
  try {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  } catch (e) {}
}
function bindUi() {
  $('#vidFiles').addEventListener('change', (e) => {
    vFiles = Array.from(e.target.files || []).filter((f) => f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|mkv)$/i.test(f.name));
    $('#vidInfo').textContent = vFiles.length ? (vFiles.length === 1 ? 'Wybrano: ' + vFiles[0].name : 'Wybrano plików: ' + vFiles.length) : 'Nie wybrano filmu.';
    if (vFiles.length) $('#startWarn').hidden = true;
  });
  bindNum('#sCirc', 'circ', 600, 2400); bindNum('#sRatio', 'ratio', 0.8, 4); bindNum('#sMax', 'maxKmh', 10, 60); bindNum('#sBoost', 'boost', 0, 150); bindNum('#sMile', 'milestone', 50, 2000); bindNum('#recKmh', 'recKmh', 2, 60); bindNum('#sGap', 'letterGap', 8, 200);
  const sc = $('#sChild'), nx = $('#btnNextChild');   // 22.12: imie dziecka (index.html bez tych pol dziala jak dotad, bez imienia)
  if (sc) {
    sc.value = child;
    sc.addEventListener('input', () => { setChild(sc.value); childNote(); });
    sc.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sc.blur(); startRide(); } });
  }
  if (nx) nx.addEventListener('click', () => { setChild(''); if (sc) { sc.value = ''; sc.focus(); } childNote(); });
  childNote();
  $('#sSound').checked = !!settings.sound;
  $('#sSound').addEventListener('change', () => { settings.sound = $('#sSound').checked; saveSettings(); if (settings.sound) { audioInit(); if (state === 'ride' && ride.world && ride.world.sound) startWorldSound(ride.world); } else { setWind(0); stopWorldSound(); } });
  $('#sMusic').checked = !!settings.music;
  $('#sMusic').addEventListener('change', () => { settings.music = $('#sMusic').checked; saveSettings(); });
  $('#sVoice').checked = !!settings.voice;
  $('#sVoice').addEventListener('change', () => { settings.voice = $('#sVoice').checked; saveSettings(); });
  showWordsUi();
  $('#sWords').addEventListener('input', () => {
    if (wordsWorld()) { settings.wordsSrc = 'wlasne'; const cb = $('#sWordsWorld'); if (cb) cb.checked = false; }   // pisanie w polu = wlasne slowa
    settings.words = $('#sWords').value.slice(0, 600); saveSettings(); rebuildWords(); wordsNote();
    clearTimeout(bindUi.tm); bindUi.tm = setTimeout(refreshThumbs, 400);
  });
  const cbW = $('#sWordsWorld');
  if (cbW) cbW.addEventListener('change', () => { settings.wordsSrc = cbW.checked ? 'plansza' : 'wlasne'; saveSettings(); rebuildWords(); showWordsUi(); refreshThumbs(); });
  document.querySelectorAll('#segCollect button').forEach((b) => b.addEventListener('click', () => { settings.collect = b.dataset.collect; saveSettings(); rebuildWords(); markCollect(); refreshThumbs(); }));
  $('#btnConnect').addEventListener('click', btConnect);
  $('#btnStart').addEventListener('click', startRide);
  $('#hMenu').addEventListener('click', endRide);
  $('#btnFull').addEventListener('click', toggleFull);
  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA';
    if (e.code === 'Space' && !typing) { e.preventDefault(); pedalHeld = true; if (state === 'ride') audioInit(); return; }
    if (typing) return;
    if (e.key === 'ArrowUp') { e.preventDefault(); simFixed = clamp(simFixed + 2, 0, 40); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); simFixed = clamp(simFixed - 2, 0, 40); }
    else if (e.key === 'f' || e.key === 'F') toggleFull();
    else if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') endRide();
    else if (e.key === 'Enter' && state === 'menu' && !(e.target && e.target.closest && e.target.closest('button,summary'))) startRide();
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') pedalHeld = false; });
  const press = (e) => { if (state === 'ride') { pedalHeld = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {} } };
  const release = () => { pedalHeld = false; };
  for (const el of [mainCv, vid]) { el.addEventListener('pointerdown', press); el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release); }
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && state === 'ride') requestWake(); });
  for (const ev of ['pointermove', 'pointerdown', 'wheel']) window.addEventListener(ev, cursorWake, { passive: true });
}

/* extra worlds: files listed in swiaty/swiaty.json that index.html did not load itself */
let extrasDone = false;
function extrasFinished() {
  extrasDone = true;
  if (!R.worlds[settings.world]) { settings.world = (firstRoad() || {}).id || 'wideo'; markWorld(); }
  if (WEB && WEB.lazy) ensureWorld(selectedWorld());
}
async function loadExtraWorlds() {
  try { await loadExtraList(); } finally { extrasFinished(); }
}
async function loadExtraList() {
  let list;
  try { const r = await fetch('swiaty/swiaty.json', { cache: 'no-store' }); if (!r.ok) return; list = await r.json(); } catch (e) { return; }
  const have = new Set(Array.from(document.scripts).map((s) => (s.getAttribute('src') || '').replace(/^\.\//, '')));
  for (const f of list) {
    const src = 'swiaty/' + String(f).replace(/\\/g, '/');
    if (have.has(src) || /(^|\/)_/.test(String(f))) continue;
    await new Promise((res) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { console.error('Nie udalo sie wczytac swiata: ' + src); res(); }; document.body.append(s); });
  }
}

/* ================= public API ================= */
R.sound = () => WS.W ? {                                                                  // podglad dzwieku swiata (konsola: Rowerek.sound())
  world: WS.W.id, cave: +(WS.cave || 0).toFixed(2), wind: +WS.windK.toFixed(2), ctx: actx && actx.state,
  beds: Object.fromEntries(Object.entries(WS.beds).map(([k, g]) => [k, +g.gain.value.toFixed(3)])),
  roll: WS.roll ? +WS.roll.g.gain.value.toFixed(3) : null,
  music: WS.mm ? Object.fromEntries(Object.entries(WS.mm).map(([k, M]) => [k, { track: M.list[M.k].split('/').pop(), t: +M.p[M.i].a.currentTime.toFixed(1), dur: M.p[M.i].a.duration, vol: +M.g.gain.value.toFixed(3), on: M.on, err: M.p[M.i].a.error && M.p[M.i].a.error.code }])) : null
} : null;
function wsGlosna() { let b = null; for (const k in (WS.mm || {})) { const M = WS.mm[k]; if (M.on && (!b || M.g.gain.value > b.g.gain.value)) b = M; } return b; }
R.musicSeek = (sec, key) => { const M = key ? WS.mm && WS.mm[key] : wsGlosna(); if (!M) return; const a = M.p[M.i].a; a.currentTime = sec < 0 ? Math.max(0, a.duration + sec) : sec; };   // test petli muzyki: Rowerek.musicSeek(-12), Rowerek.musicSeek(-12, 'noc')
R.state = () => ({ state, kmh: worldV * 3.6, cad: BT.cadence, src: BT.src, dist: ride.dist, stars: ride.stars, words: ride.words, letters: ride.letters, world: settings.world, bt: BT.status, worlds: R.order.slice(), sounds: Object.keys(Snd.files).length, pack: (activePack(selectedWorld()) || {}).key || null,
  poziom: poziom(), liczenie: LZ.on ? { ev: LZ.ev && LZ.ev.typ, n: LZ.ev && LZ.ev.n, k: LZ.ev && LZ.ev.k, done: LZ.done, next: Math.round(LZ.next), sp: LZ.sp.length } : null });
R._lz = LZ; R._dyn = DYN;                                           // do testow liczenia
R.licz = (typ) => (state === 'ride' && LZ.on && !LZ.ev) ? liczBegin(typ || LZ.typy[LZ.ti % LZ.typy.length], true) : false;   // konsola: Rowerek.licz('policz' | 'koszyk' | 'ile')
R.poziom = (v) => { if (POZIOMY.indexOf(+v) >= 0) { settings.poziom = +v; saveSettings(); rebuildWords(); markLevel(); } return poziom(); };
R.sim = (kmh) => { simFixed = clamp(+kmh || 0, 0, 60); };
R.jump = (m) => { riderZ = Math.max(0, +m || 0); };   // podglad dowolnego miejsca trasy przy budowaniu planszy

/* ===== panel deweloperski (30.11, prosba Jakuba): suwak calej trasy zamiast dojezdzania do miejsca =====
   Klawisz ` (nad Tab) albo Rowerek.dev() w konsoli; ?dev w adresie otwiera go od razu po starcie jazdy.
   Suwak "Miejsce" przestawia Kajtka na dowolny metr petli (to samo okrazenie). Swiat z polem doba (dlugosc cyklu pory dnia
   w metrach) dostaje drugi suwak "Pora dnia": ustawia R.devPora, a swiat bierze ja zamiast pory liczonej z drogi.
   Strefy (zones) sa przyciskami pod suwakiem. Plansze bez tych pol maja sam suwak miejsca. */
R.devPora = null;
const DEV = { el: null, drag: false, W: null };
function devZones(T) {
  const out = [];
  if (T && T.zones) for (const k in T.zones) { const v = T.zones[k]; if (Array.isArray(v) && v.length >= 2 && isFinite(v[0])) out.push([k, +v[0], +v[1]]); }
  return out.sort((a, b) => a[1] - b[1]);
}
function devBuild() {
  const T = ride.world || selectedWorld(); DEV.W = T;
  const L = (T && T.loop) || 3000, D = T && T.doba;
  if (DEV.el) DEV.el.remove();
  const el = DEV.el = document.createElement('div'); el.id = 'devPanel';
  el.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:60;background:rgba(20,26,30,.95);color:#f2f2ea;font:13px/1.3 system-ui,sans-serif;padding:10px 14px 8px;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.35)';
  const zb = devZones(T).map(([k, a]) => '<button data-z="' + a + '" style="position:absolute;left:' + (a / L * 100).toFixed(2) + '%;top:0;transform:translateX(-2px);font:11px system-ui;padding:1px 5px;border:0;border-radius:5px;background:#3c4a52;color:#fff;cursor:pointer;white-space:nowrap">' + k + '</button>').join('');
  const pory = (T && T.pory) || [];
  el.innerHTML =
    '<div style="display:flex;gap:12px;align-items:center;margin-bottom:6px"><b style="font-weight:600">Podgląd trasy</b><span id="devInfo" style="opacity:.85"></span>' +
    '<span style="margin-left:auto;display:flex;gap:6px;align-items:center">prędkość <button data-v="0">0</button><button data-v="8">8</button><button data-v="15">15</button><button data-v="25">25</button> km/h ' +
    '<label style="margin-left:8px"><input type="checkbox" id="devDbg"> podpisy</label><button id="devX" style="margin-left:8px">✕</button></span></div>' +
    '<input type="range" id="devZ" min="0" max="' + L + '" step="1" style="width:100%">' +
    '<div style="position:relative;height:22px;margin:0 0 4px">' + zb + '</div>' +
    (D ? '<div style="display:flex;gap:10px;align-items:center"><label><input type="checkbox" id="devAuto" checked> pora z trasy</label>' +
         '<input type="range" id="devP" min="0" max="' + D + '" step="5" style="flex:1" disabled><span id="devPI" style="min-width:150px"></span></div>' : '');
  for (const b of el.querySelectorAll('button')) if (!b.style.cssText) b.style.cssText = 'font:12px system-ui;padding:2px 7px;border:0;border-radius:6px;background:#56656d;color:#fff;cursor:pointer';
  document.body.append(el);
  const zr = el.querySelector('#devZ');
  const go = (m) => { const base = riderZ - (((riderZ % L) + L) % L); R.jump(base + clamp(m, 0, L - 0.01)); };
  zr.addEventListener('input', () => { DEV.drag = true; go(+zr.value); });
  zr.addEventListener('change', () => { DEV.drag = false; });
  el.querySelectorAll('button[data-z]').forEach((b) => b.addEventListener('click', () => { go(+b.dataset.z); zr.value = b.dataset.z; }));
  el.querySelectorAll('button[data-v]').forEach((b) => b.addEventListener('click', () => R.sim(+b.dataset.v)));
  el.querySelector('#devX').addEventListener('click', () => R.dev(false));
  const dbg = el.querySelector('#devDbg'); dbg.checked = !!R.debug; dbg.addEventListener('change', () => { R.debug = dbg.checked; });
  if (D) {
    const au = el.querySelector('#devAuto'), pr = el.querySelector('#devP');
    const nazwa = (d) => { let n = ''; for (const p of pory) if (d >= p[0]) n = p[1]; return n; };
    const show = () => { const d = R.devPora != null ? R.devPora : (((riderZ % D) + D) % D); el.querySelector('#devPI').textContent = Math.round(d) + ' m cyklu' + (nazwa(d) ? ', ' + nazwa(d) : ''); };
    DEV.showP = show;
    au.addEventListener('change', () => { pr.disabled = au.checked; R.devPora = au.checked ? null : +pr.value; show(); });
    pr.addEventListener('input', () => { R.devPora = +pr.value; show(); });
    pr.value = ((riderZ % D) + D) % D;
  } else DEV.showP = null;
  R.sim(0);
}
function devTick() {
  if (!DEV.el) return;
  if (state !== 'ride') { R.dev(false); return; }
  const T = DEV.W, L = (T && T.loop) || 3000, m = ((riderZ % L) + L) % L;
  if (!DEV.drag) DEV.el.querySelector('#devZ').value = m;
  let zn = ''; for (const [k, a, b] of devZones(T)) if (m >= a && m < b) zn = zn ? zn + ', ' + k : k;
  DEV.el.querySelector('#devInfo').textContent = Math.round(m) + ' m' + (zn ? ' (' + zn + ')' : '') + ', okrążenie ' + (Math.floor(riderZ / L) + 1) + ', ' + Math.round(worldV * 3.6) + ' km/h';
  if (DEV.showP) DEV.showP();
}
R.dev = (on) => {
  if (on === undefined) on = !DEV.el;
  if (!on) { if (DEV.el) DEV.el.remove(); DEV.el = null; R.devPora = null; return false; }
  if (state !== 'ride') startRide();
  devBuild(); return true;
};
setInterval(devTick, 150);
window.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) || '';
  if (e.code === 'Backquote' && tag !== 'TEXTAREA' && !(tag === 'INPUT' && e.target.type === 'text')) { e.preventDefault(); R.dev(); }
});
if (/[?&]dev\b/.test(location.search)) R.on && R.on('tick', function devAuto() { if (state === 'ride' && !DEV.el && !devAuto.done) { devAuto.done = true; R.dev(true); } });
R.select = selectWorld;
R.pack = (key) => { if (key != null) selectPack(key); const W = selectedWorld(), p = activePack(W); return { world: W && W.id, pack: p && p.key, packs: worldPacks(W).map((x) => x.key), words: words.map((w) => w.label) }; };   // konsola: Rowerek.pack('rozszerzony')
R.startRide = startRide; R.endRide = endRide;
R.start = () => {
  if (booted) return;
  booted = true;
  resize();
  rebuildWords();
  bindUi();
  buildWorldCards();
  if (WEB && WEB.lazy) ensureWorld(selectedWorld());
  markCollect();
  updateTotals();
  updateBtUi();
  const env = btEnv();
  if (!env.ok) showBtWarn(env.why);
  findVoice();
  try { if (window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', findVoice); } catch (e) {}
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshThumbs).catch(() => {});
  loadExtraWorlds();
  loadSoundList();
  btTryRemembered();
  requestAnimationFrame((ms) => { lastMs = ms; frame(ms); });
};
})();
