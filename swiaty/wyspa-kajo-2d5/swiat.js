/* Swiat: Lodowa wyspa Kajo, WERSJA 1 (2.5D: plany i karty), w dwoch wariantach:
   "wyspa-kajo" w dzien i "wyspa-kajo-noc" z zorza (pliki w plany/noc/).
   Grafiki powstaja we wspolpracy ChatGPT i Claude (obieg i lista plikow: strona w Notion "Rowerowa wyprawa: grafiki 2.5D").
   Dopoki ich nie ma, w plany/ sa zastepstwa wyciete z okladek serii. Plik o tej samej nazwie mozna podmienic i nacisnac F5.
   Prototyp z 18.11 lezy osobno w swiaty/wyspa-kajo/, wersja z Unrealem bedzie w swiaty/wyspa-kajo-unreal/. */
(function () {
  const R = Rowerek, g = R.g, RW = R.RW;
  const LOOP = 1800;                                    // dlugosc petli w metrach, potem trasa sie powtarza
  const wrap = (z) => ((z % LOOP) + LOOP) % LOOP;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const INK = '#2a2a3a';                                // kontur postaci, jak w character sheets

  /* strefy trasy [od, do] w metrach petli */
  const Z = { start: [0, 150], wioska: [330, 520], jaskinia: [640, 760], dziury: [880, 1020], gora: [1080, 1480], foki: [1560, 1700] };
  const inZ = (zl, k) => zl >= Z[k][0] && zl < Z[k][1];
  const SZCZYT = [1245, 1320];                          // na szczycie nic nie zaslania widoku

  /* zakrety: [od, do, krzywizna (+ w prawo, - w lewo), co zaslania widok na wewnetrznej stronie]
     Zaslona stoi tuz przy trasie od 4 m przed zakretem, wiec dalszej drogi nie widac, dopoki Kajtek nie wjedzie w luk. */
  const BENDS = [
    [160, 230, 0.011, 'gora'],                          // wybrzeze: gora lodowa wyrzucona na brzeg
    [262, 322, -0.013, 'zaspa'],
    [345, 395, 0.006, null], [420, 470, -0.006, null], // wioska: lagodne S miedzy domkami
    [530, 600, 0.013, 'skala'],                         // za skala chowa sie wejscie do jaskini
    [790, 850, -0.011, 'gora'],
    [895, 935, 0.004, null], [965, 1005, -0.004, null], // dziury w lodzie: tylko lekkie luki
    [1030, 1078, 0.013, 'zaspa'],
    [1110, 1165, -0.012, 'skala'],                       // podjazd na lodowa gore serpentyna
    [1185, 1238, 0.012, 'zaspa'],
    [1325, 1378, -0.011, 'skala'],                      // zjazd
    [1400, 1452, 0.011, 'zaspa'],
    [1490, 1550, 0.012, 'gora'],                        // morze wraca
    [1600, 1650, -0.005, null],
    [1700, 1770, -0.011, 'zaspa']
  ];
  function curve(z) {
    const zl = wrap(z); let c = 0;
    for (const b of BENDS) c += b[2] * (sm(b[0] - 10, b[0] + 10, zl) - sm(b[1] - 10, b[1] + 10, zl));
    return c;
  }
  function height(z) {
    const zl = wrap(z), flat = sm(Z.jaskinia[0] - 30, Z.jaskinia[0], zl) * (1 - sm(Z.jaskinia[1], Z.jaskinia[1] + 30, zl)) + (1 - sm(120, 160, zl));
    const waves = (0.5 * Math.sin(z / 37) + 0.3 * Math.sin(z / 17 + 1)) * (1 - clamp(flat, 0, 1));
    const t = sm(Z.gora[0], Z.gora[1], zl);
    return waves + 16 * (0.5 - 0.5 * Math.cos(2 * Math.PI * t));          // lodowa gora: szczyt w polowie strefy
  }
  /* brzeg morza: ile metrow na prawo od srodka trasy zaczyna sie woda */
  const SHORE = [[0, 7], [150, 7], [240, 8], [300, 9], [330, 15], [500, 22], [560, 120], [1470, 120], [1520, 8], [1800, 7]];
  function shore(z) {
    const zl = wrap(z);
    for (let k = 1; k < SHORE.length; k++) if (zl <= SHORE[k][0]) { const a = SHORE[k - 1], b = SHORE[k]; return a[1] + (b[1] - a[1]) * sm(a[0], b[0], zl); }
    return 7;
  }

  /* ---------- rysunkowe postaci (zastepstwo do czasu wygenerowania wlasciwych) ---------- */
  function outline(c, w) { c.lineWidth = w || 0.022; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function blob(c, pts, fill) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let k = 2; k < pts.length; k += 4) c.quadraticCurveTo(pts[k], pts[k + 1], pts[k + 2], pts[k + 3]);
    c.closePath(); c.fillStyle = fill; c.fill(); outline(c);
  }
  function eye(c, x, y, r) { c.fillStyle = '#16161e'; g.circle(c, x, y, r); c.fillStyle = '#fff'; g.circle(c, x + r * 0.3, y - r * 0.35, r * 0.34); }

  /* zaslona przy zakrecie: wewnetrzna krawedz karty stoi przy trasie, reszta wchodzi w luk.
     Bierze pierwszy wczytany plik z listy, wiec nowe pliki (zaspa.png, skala.png) zastapia zastepstwa same. */
  function kolejnosc(sp, n, len) {                    // wariant wg sp.v sposrod pierwszych n, potem pozostale; pierwszy wczytany wygrywa
    const s0 = (sp.v || 0) % n, out = [];
    for (let j = 0; j < n; j++) out.push((s0 + j) % n);
    for (let j = n; j < len; j++) out.push(j);
    return out;
  }
  function zaslona(keys, n) {
    n = n || 1;
    return function (c, sp, time, T) {
      let im = null; for (const q of kolejnosc(sp, n, keys.length)) { im = R.img(T, keys[q]); if (im) break; }
      if (!im) return;
      const h = sp.h, w = h * im.width / im.height, f = sp.face || 1, inner = sp.side > 0 ? 0 : -w;   // swiat: [inner, inner + w]
      R.shadow(c, im, f > 0 ? inner : -inner - w, -h * 0.97, w, h, f < 0);
      c.save(); c.scale(f, 1);
      c.drawImage(im, f > 0 ? inner : -inner - w, -h * 0.97, w, h);
      c.restore();
    };
  }
  /* cien rzucony przez slonce (z lewej, zza plecow) i ciemniejsza plamka tam, gdzie postac dotyka sniegu */
  function cien(c, im, w, h, flip, sink) { R.shadow(c, im, -w / 2, -h * (1 - (sink || 0)), w, h, flip); }
  function stopa(c, rx, a) { c.fillStyle = 'rgba(30,55,95,' + (a || 0.2) + ')'; g.ell(c, 0, 0, rx, rx * 0.2); }
  /* 15.12 wieczor, partia 9 (Codex, narzedzia/grafiki/obrobka_partia09.py): klatki chodu pingwina i piskla, pingwin zjezdza na brzuchu, foka sunie,
     wydrzyk i petrele, pingwin wyskakuje z wody, pochwodziob, foka w przereblu. H9 = wysokosc pliku w metrach, OX9 = gdzie w szerokosci stoja stopy.
     Rysunki patrza w LEWO. Bez tych plikow zostaje to, co bylo */
  const H9 = { pingwin_idzie: 1.172, piskle_idzie: 0.635, pingwin_zjezdza: 0.66, foka_sunie: 0.96, wydrzyk_leci: 1.226, petrel_leci: 0.819,
    pingwin_wyskok: 1.356, pochwodziob: 0.519, foka_przerebel: 0.538 };
  const OX9 = { pingwin_idzie: 0.499, piskle_idzie: 0.509, pingwin_zjezdza: 0.585, foka_sunie: 0.543, pochwodziob: 0.49, foka_przerebel: 0.624 };
  const k9 = (T, s, n) => R.img(T, n == null ? s : s + '_' + n);
  /* klatka n zestawu s, stopy w (0, 0); w 1 = idzie w prawo (rysunek odbity); st = polowa plamy pod stopami (ulamek szerokosci, 0 = bez) */
  function rys9(c, T, s, n, w1, st, skala) {
    const im = k9(T, s, n); if (!im || im.__zast) return false;
    const h = H9[s] * (skala || 1), w = h * im.width / im.height, ox = OX9[s] == null ? 0.5 : OX9[s];
    R.shadow(c, im, w1 > 0 ? -w * (1 - ox) : -w * ox, -h * 0.99, w, h, w1 > 0);
    if (st !== 0) stopa(c, w * (st || 0.3));
    c.save(); if (w1 > 0) c.scale(-1, 1); c.drawImage(im, -w * ox, -h * 0.99, w, h); c.restore();
    return true;
  }
  function wariant(keys, o) {                         // wariant wg sp.v (np. rozne gory lodowe), a jesli pliku brak, nastepny wczytany
    const cards = keys.map((k) => R.card(k, o));
    return function (c, sp, time, T) {
      const n = keys.length, s0 = (sp.v || 0) % n;
      for (let j = 0; j < n; j++) { const q = (s0 + j) % n; if (R.img(T, keys[q])) return cards[q](c, sp, time, T); }
    };
  }
  function wybor(keys, n, o) {                        // jak wariant, ale tylko pierwsze n to warianty, reszta to zastepstwo
    const cards = keys.map((k) => R.card(k, o));
    return function (c, sp, time, T) { for (const q of kolejnosc(sp, n, keys.length)) if (R.img(T, keys[q])) return cards[q](c, sp, time, T); };
  }
  function karta(keys, o) {                           // pierwszy wczytany plik z listy, np. nowy wariant, a bez niego stary
    const cards = keys.map((k) => R.card(k, o));
    return function (c, sp, time, T) { for (let j = 0; j < keys.length; j++) if (R.img(T, keys[j])) return cards[j](c, sp, time, T); };
  }
  /* 21.11 (Jakub): 3 razy wiecej typow gor lodowych, skal i zasp, nowe foki, slonie morskie, pingwiny z dodatkami.
     Dopoki pliku nie ma, w jego miejscu staje wczytany wariant tego samego rodzaju (albo nic, jak przy sloniach). */
  const GORY = ['gora', 'gora_iglica', 'gora_kopula', 'gora_stolowa_2', 'gora_stolowa_3', 'gora_stolowa_4', 'gora_pochylona', 'gora_schodkowa', 'gora_mala'];
  const NOWE_FOTO = ['gora_stolowa_2', 'gora_stolowa_3', 'gora_stolowa_4', 'gora_pochylona', 'gora_schodkowa', 'gora_mala',
                     'skala_3', 'skala_4', 'skala_5', 'skala_6', 'zaspa_3', 'zaspa_4', 'zaspa_5', 'zaspa_6'];
  const NOWE = NOWE_FOTO.concat(['foka_2', 'foka_3', 'slon_morski_1', 'slon_morski_2', 'slon_morski_3']);
  const PINGWINY = ['okulary', 'usmiech', 'czapka', 'paski'];               // pv 1..4; 0 = zwykly dorosly pingwin z R02
  /* przyciemniona kopia rysunku (luki jaskini widziane z zewnatrz); 9 stopni ciemnosci, liczone raz */
  const CIEMNE = new WeakMap();
  function ciemny(im, a) {
    const q = Math.round(clamp(a, 0, 1) * 8); if (!q) return im;
    let m = CIEMNE.get(im); if (!m) CIEMNE.set(im, m = []);
    if (!m[q]) {
      const w = Math.min(1024, im.width), h = Math.round(im.height * w / im.width), cv = document.createElement('canvas');
      cv.width = w; cv.height = h; const x = cv.getContext('2d');
      x.drawImage(im, 0, 0, w, h); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(8,26,46,' + (q / 8).toFixed(3) + ')'; x.fillRect(0, 0, w, h);
      m[q] = cv;
    }
    return m[q];
  }
  const sprites = {
    zaslona_gora: zaslona(['klif', 'gora']),
    zaslona_zaspa: zaslona(['zaspa', 'zaspa_4', 'zaspa_3', 'plyta'], 3),         // wysokie zaspy (F07, F30, F29)
    zaslona_skala: zaslona(['skala', 'skala_3', 'skala_6', 'bryly'], 3),          // wysokie skaly (F09, F25, F28)
    kajoStart(c, sp, time, T) {                         // Kajo czeka na starcie i macha
      const mach = R.img(T, 'kajo_macha'), wave = mach && Math.floor(time * 2.4) % 2;   // R10: macha skrzydelkiem
      const im = wave ? mach : R.img(T, 'kajo_przod'); if (!im) return;
      const h = 1.0, w = h * im.width / im.height;
      cien(c, im, w, h, false); stopa(c, w * 0.3);
      c.rotate(Math.sin(time * 3) * 0.06); c.translate(0, -Math.abs(Math.sin(time * 3)) * 0.06);
      c.drawImage(im, -w / 2, -h, w, h);
    },
    gora: wariant(GORY, { sink: 0.02 }),
    kra: wariant(['kra_1', 'kra_2'], { sink: 0.3, shadow: false }),       // stare kry stojace (F12, F13 v1), juz nie rozstawiane
    /* kry v2: zdjecia z gory lezace plasko na wodzie; dopoki ich nie ma, na wodzie nie ma kry */
    kraP1: R.decal('kra_plaska_1', { w: 4, d: 2.85 }),                // proporcje jak w pliku (widok z gory)
    kraP2: R.decal('kra_plaska_2', { w: 6.5, d: 4.25 }),
    kraP3: R.decal('kra_plaska_3', { w: 7, d: 4.5 }),                  // grupa malych kier
    skalaNiska: wybor(['skala_2', 'skala_4', 'skala_5', 'plyta'], 3, { sink: 0.04 }),
    bryly: R.card('bryly', { sink: 0.04 }),
    plyta: R.card('plyta', { sink: 0.05 }),
    bryly2: karta(['bryly_2', 'bryly'], { sink: 0.04 }),
    zaspaNiska: wybor(['zaspa_2', 'zaspa_5', 'zaspa_6', 'plyta'], 3, { sink: 0.04 }),
    dziura: R.decal('dziura', { w: 1.3, d: 1.05 }),
    oczko: R.decal('dziura', { w: 1.5, d: 1.2 }),

    /* pingwiny z wyspy: te same arkusze co Kajo, dorosli sa wyzsi */
    pingwin(c, sp, time, T) {
      const dor = sp.h > 0.9 && R.img(T, 'pingwin_przod');            // dorosli: wlasne rysunki (R02), dzieci: arkusze Kajo
      const widok = sp.v === 2 ? 'bok' : sp.v === 1 ? '34' : 'przod', ds = sp.pv ? 'pingwin_' + PINGWINY[sp.pv - 1] + '_' : 'pingwin_';
      const im = dor ? R.img(T, ds + widok) || R.img(T, 'pingwin_' + widok) || R.img(T, 'pingwin_przod')   // dodatek (R16-R19), bez niego zwykly
                     : R.img(T, sp.v === 2 ? 'kajo_bok' : sp.v === 1 ? 'kajo_34' : 'kajo_przod'); if (!im) return;
      if (dor) sp = Object.assign({}, sp, { scarf: null });
      /* warianty (R16-R19) maja ten sam kadr co R02, tylko wyzej siegaja czapki: skala z wysokosci zwyklego pingwina */
      const ref = dor && R.img(T, 'pingwin_' + widok), h = sp.h * (ref && im !== ref ? im.height / ref.height : 1);
      const w = h * im.width / im.height * (sp.h > 0.9 && !dor ? 0.84 : 1);
      const ph = time * (2.2 + sp.c) + sp.c * 40;
      cien(c, im, w, h, (sp.face || 1) < 0); stopa(c, w * 0.32);
      c.rotate(Math.sin(ph) * 0.05);
      if (sp.hop) c.translate(0, -Math.abs(Math.sin(ph * 1.7)) * 0.14);
      c.scale(sp.face || 1, 1);
      c.drawImage(im, -w / 2, -h, w, h);
      if (sp.scarf) { c.fillStyle = sp.scarf; g.rbox(c, -w * 0.3, -h * 0.5, w * 0.6, h * 0.075, h * 0.03); outline(c, 0.014); c.fillStyle = sp.scarf; c.fillRect(w * 0.12, -h * 0.47, w * 0.1, h * 0.17); }
    },
    babcia(c, sp, time, T) {                                           // babcia Rosa (R03); bez rysunku zwykly pingwin w czerwonym szaliku
      const im = R.img(T, 'babcia');
      if (!im) return sprites.pingwin(c, Object.assign({}, sp, { v: 1, scarf: '#e8475f' }), time, T);
      const h = sp.h, w = h * im.width / im.height, ph = time * 1.6 + sp.c * 40;
      cien(c, im, w, h, (sp.face || 1) < 0); stopa(c, w * 0.32);
      c.rotate(Math.sin(ph) * 0.035); c.scale(sp.face || 1, 1); c.drawImage(im, -w / 2, -h, w, h);
    },
    iglo(c, sp, time, T) {
      const dom = R.img(T, 'domek');                                   // rysunek domku (R09), bez niego domek rysowany w kodzie
      if (dom) {
        const h = sp.h * 1.9, w = h * dom.width / dom.height, f = sp.face || 1, SINK = 0.05;
        cien(c, dom, w, h, f < 0, SINK);
        c.fillStyle = 'rgba(30,55,95,0.3)'; g.ell(c, 0, 0, w * 0.47, h * 0.05);              // przy samej podstawie snieg jest w cieniu
        c.save(); c.beginPath(); c.rect(-w, -h * 1.2, 2 * w, h * 1.2); c.clip();               // dolna krawedz rysunku chowa sie w sniegu
        c.scale(f, 1); c.drawImage(dom, -w / 2, -h * (1 - SINK), w, h); c.restore();
        const zs = R.img(T, 'zaspa_2') || R.img(T, 'zaspa');                                  // zaspy nawiane po bokach domku
        if (zs) {
          c.save(); c.scale(f, 1);
          for (const [cx, zw] of [[-0.6, 0.4], [0.55, 0.46]]) { const ww = w * zw, hh = ww * zs.height / zs.width; c.drawImage(zs, w * cx - ww / 2, -hh * 0.82, ww, hh); }
          c.restore();
        }
        return;
      }
      const r = sp.h, door = ['#e8943c', '#e8475f', '#3677df', '#ffd93d'][Math.floor(sp.c * 4) % 4];
      c.fillStyle = 'rgba(20,40,70,0.2)'; g.ell(c, 0, 0, r * 1.25, r * 0.12);
      c.beginPath(); c.moveTo(-r * 1.1, 0); c.bezierCurveTo(-r * 1.1, -r * 1.25, r * 1.1, -r * 1.25, r * 1.1, 0); c.closePath();
      c.fillStyle = '#f4f8fc'; c.fill();
      c.save(); c.clip();
      c.fillStyle = '#d3e1ee'; c.beginPath(); c.ellipse(r * 0.5, 0, r * 0.9, r * 1.15, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(96,120,136,0.55)'; c.lineWidth = 0.018;
      for (let k = 1; k < 4; k++) {
        const y = -r * 0.24 * k, half = r * 1.1 * Math.sqrt(Math.max(0, 1 - Math.pow(k * 0.26, 2)));
        c.beginPath(); c.moveTo(-half, y); c.lineTo(half, y); c.stroke();
        for (let j = -4; j <= 4; j++) { const x = (j + (k & 1) * 0.5) * r * 0.36; c.beginPath(); c.moveTo(x, y); c.lineTo(x * 0.96, y + r * 0.24); c.stroke(); }
      }
      c.restore();
      c.beginPath(); c.moveTo(-r * 1.1, 0); c.bezierCurveTo(-r * 1.1, -r * 1.25, r * 1.1, -r * 1.25, r * 1.1, 0); outline(c, 0.03);
      const dx = (sp.face || 1) * r * 0.1;
      c.beginPath(); c.moveTo(dx - r * 0.36, 0); c.lineTo(dx - r * 0.36, -r * 0.3); c.arc(dx, -r * 0.3, r * 0.36, Math.PI, 0); c.lineTo(dx + r * 0.36, 0); c.closePath();
      c.fillStyle = '#eaf1f8'; c.fill(); outline(c, 0.028);
      c.beginPath(); c.moveTo(dx - r * 0.24, 0); c.lineTo(dx - r * 0.24, -r * 0.27); c.arc(dx, -r * 0.27, r * 0.24, Math.PI, 0); c.lineTo(dx + r * 0.24, 0); c.closePath();
      c.fillStyle = '#31425c'; c.fill(); outline(c, 0.02);
      c.fillStyle = 'rgba(255,214,120,0.85)'; g.ell(c, dx, -r * 0.1, r * 0.17, r * 0.1);
      c.fillStyle = '#6b4a2b'; c.fillRect(-r * 0.7, -r * 1.42, 0.05, r * 0.62);                       // choragiewka z kolorem domku
      c.beginPath(); c.moveTo(-r * 0.7 + 0.05, -r * 1.42); c.lineTo(-r * 0.7 + 0.05 + r * 0.42, -r * 1.3); c.lineTo(-r * 0.7 + 0.05, -r * 1.18); c.closePath(); c.fillStyle = door; c.fill(); outline(c, 0.018);
    },
    /* 15.12 (Jakub: wiecej zycia na planszach): pingwiny i foki przechodza przez sciezke, albatros przelatuje nisko (przejscia) */
    fokaIdzie(c, sp, time, T) {
      const u = time * 2.2 + sp.c * 10, ga = c.globalAlpha, e = sp.u || 0;
      c.globalAlpha = ga * sm(0, 0.08, e) * (1 - sm(0.92, 1, e));
      if (k9(T, 'foka_sunie', 0)) {                                         // partia 9: sunie jak gasienica, 2 klatki
        rys9(c, T, 'foka_sunie', Math.floor(time * 1.5 + sp.c * 2) % 2, sp.do > sp.od ? 1 : -1, 0.34, (sp.k || 0.85) / 0.85);
        c.globalAlpha = ga; return;
      }
      c.translate(0, -Math.max(0, Math.sin(u)) * 0.07); c.rotate(Math.sin(u) * 0.05 * (sp.face || 1));
      sprites.foka(c, sp, time, T); c.globalAlpha = ga;
    },
    pingwinIdzie(c, sp, time, T) {
      const ga = c.globalAlpha, e = sp.u || 0; if (e < 0) return;
      c.globalAlpha = ga * sm(0, 0.08, e) * (1 - sm(0.92, 1, e));
      /* partia 9: dorosly 4 klatki chodu, pisklak 2 klatki kolysania; kolysanie z boku na bok zostaje */
      const dor = sp.h > 0.9, s = dor ? 'pingwin_idzie' : 'piskle_idzie', w1 = sp.do > sp.od ? 1 : -1;
      if (k9(T, s, 0)) {
        const fps = dor ? 5.2 : 4.2, n = Math.floor(time * fps + sp.c * 4) % (dor ? 4 : 2);
        c.rotate(Math.sin(time * fps * Math.PI / (dor ? 2 : 1) + sp.c * 9) * 0.04);
        rys9(c, T, s, n, w1, 0.32, sp.h / (dor ? 1.12 : 0.62));
      } else sprites.pingwin(c, sp, time, T);
      c.globalAlpha = ga;
    },
    /* partia 9: pingwin zjezdza na brzuchu przez sciezke, odpycha sie lapkami (2 klatki) */
    zjezdza(c, sp, time, T) {
      const ga = c.globalAlpha, e = sp.u || 0; if (e < 0) return;
      c.globalAlpha = ga * sm(0, 0.06, e) * (1 - sm(0.94, 1, e));
      c.translate(0, -Math.abs(Math.sin(time * 7 + sp.c * 5)) * 0.01);
      rys9(c, T, 'pingwin_zjezdza', Math.floor(time * 3.5 + sp.c * 2) % 2, sp.do > sp.od ? 1 : -1, 0.4);
      c.fillStyle = 'rgba(245,250,255,0.7)';                                // pyl sniegu za nim
      for (let j = 0; j < 4; j++) g.ell(c, (sp.do > sp.od ? -1 : 1) * (0.55 + j * 0.16), -0.02 - j * 0.015, 0.09 - j * 0.015, 0.04);
      c.globalAlpha = ga;
    },
    /* partia 9: wydrzyk przelatuje nisko (2 klatki skrzydel); stadko 3-5 petreli snieznych nad lodem */
    wydrzyk(c, sp, time, T) {
      const im = k9(T, 'wydrzyk_leci', Math.floor(time * 4.2 + sp.c * 5) % 2); if (!im) return;
      const e = sp.u || 0, h = H9.wydrzyk_leci, w = h * im.width / im.height, ga = c.globalAlpha;
      c.globalAlpha = ga * sm(0, 0.1, e) * (1 - sm(0.9, 1, e));
      c.translate(0, -(sp.y + Math.sin(Math.PI * e) * 0.6)); c.rotate(-(sp.do > sp.od ? 1 : -1) * Math.cos(Math.PI * e) * 0.07);
      if (sp.do > sp.od) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.globalAlpha = ga;
    },
    petrele(c, sp, time, T) {
      const e = sp.u || 0, ga = c.globalAlpha, w1 = sp.do > sp.od ? 1 : -1;
      c.globalAlpha = ga * sm(0, 0.1, e) * (1 - sm(0.9, 1, e));
      for (let j = 0; j < (sp.n || 4); j++) {
        const im = k9(T, 'petrel_leci', Math.floor(time * 6 + j * 1.7 + sp.c * 3) % 2); if (!im) break;
        const h = H9.petrel_leci * 0.8, w = h * im.width / im.height;
        c.save(); c.translate(-w1 * j * 0.9 + Math.sin(j * 2.1) * 0.3, -(sp.y + j * 0.28 * (j % 2 ? 1 : -0.6) + Math.sin(time * 2 + j) * 0.1));
        if (w1 > 0) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
      }
      c.globalAlpha = ga;
    },
    /* partia 9: pingwin wyskakuje z wody na lod przy brzegu (woda po prawej), chwile stoi i odchodzi */
    wyskok(c, sp, time, T) {
      const P = 13, t = (time + sp.c * 50) % P, ga = c.globalAlpha; if (t > 6) return;
      if (t < 0.9) {
        const im = k9(T, 'pingwin_wyskok'); if (!im) return;
        const u = t / 0.9, h = H9.pingwin_wyskok * 0.85, w = h * im.width / im.height, x = 1.6 * (1 - u), y = -Math.sin(Math.PI * u) * 0.9;
        if (u < 0.3) { c.fillStyle = 'rgba(240,248,255,' + (0.6 * (1 - u / 0.3)).toFixed(2) + ')'; g.ell(c, 1.6, 0, 0.35, 0.07); }
        c.save(); c.translate(x, y - h * 0.5 * Math.min(1, u * 3)); c.rotate(-0.5 + u * 0.9); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
        return;
      }
      const u = (t - 0.9) / 5.1, idzie = u > 0.45;
      c.globalAlpha = ga * (1 - sm(0.85, 1, u)); c.translate(idzie ? -(u - 0.45) * 2.6 : 0, 0);
      rys9(c, T, 'pingwin_idzie', idzie ? Math.floor(time * 5.2) % 4 : 0, -1, 0.32, 0.95); c.globalAlpha = ga;
    },
    /* partia 9: pochwodziob drobi przy sciezce tam i z powrotem (2 klatki) */
    pochwodziob(c, sp, time, T) {
      const ph = time * 0.22 + sp.c * 20, w1 = Math.cos(ph) > 0 ? 1 : -1;
      c.translate(Math.sin(ph) * 1.1, -Math.abs(Math.sin(time * 9 + sp.c * 7)) * 0.015);
      rys9(c, T, 'pochwodziob', Math.floor(time * 5 + sp.c * 3) % 2, w1, 0.3);
    },
    albatrosNisko(c, sp, time, T) {
      const im = R.img(T, Math.floor(time * 3.2 + sp.c * 5) % 2 ? 'albatros_2' : 'albatros_1'); if (!im) return;
      const e = sp.u || 0, w = 2.6, h = w * im.height / im.width, ga = c.globalAlpha;
      c.globalAlpha = ga * sm(0, 0.1, e) * (1 - sm(0.9, 1, e));
      c.translate(0, -(sp.y + Math.sin(Math.PI * e) * 0.8)); c.rotate(-(sp.face || 1) * Math.cos(Math.PI * e) * 0.08); c.scale(sp.face || 1, 1);
      c.drawImage(im, -w / 2, -h / 2, w, h); c.globalAlpha = ga;
    },
    foka(c, sp, time, T) {
      const fk = ['foka', 'foka_2', 'foka_3'][(sp.v || 0) % 3];                       // R04, R11, R12; bez nowych plikow foka_lezy
      const im = ((sp.k || 1) < 0.7 && R.img(T, 'foka_maluch')) || R.img(T, fk) || R.img(T, 'foka');   // rysunki fok patrza w lewo, ta z kodu w prawo
      if (im) {
        const k = sp.k || 1, w = 2.0 * k, h = w * im.height / im.width, nod = Math.sin(time * 1.4 + sp.c * 20) * 0.015;
        cien(c, im, w, h, (sp.face || 1) > 0); stopa(c, w * 0.34, 0.18);
        c.scale(-(sp.face || 1), 1); c.rotate(nod); c.drawImage(im, -w / 2, -h, w, h); return;
      }
      const col = sp.c < 0.5 ? '#9aa7b4' : '#b9c3cc', bel = '#e3e9ee', nod = Math.sin(time * 1.4 + sp.c * 20) * 0.05;
      c.scale((sp.face || 1) * (sp.k || 1), sp.k || 1);
      c.fillStyle = 'rgba(20,40,70,0.2)'; g.ell(c, 0, 0, 0.75, 0.07);
      blob(c, [-0.78, -0.06, -0.95, -0.34, -0.62, -0.24, -0.2, -0.5, 0.3, -0.52, 0.52, -0.56, 0.5, -0.86 + nod, 0.72, -0.96 + nod, 0.82, -0.72 + nod, 0.84, -0.4, 0.66, -0.1, 0.3, 0.02, -0.3, 0], col);
      blob(c, [0.34, -0.02, 0.6, -0.3, 0.72, -0.56 + nod, 0.6, -0.2, 0.52, -0.02], bel);
      blob(c, [-0.72, -0.1, -1.08, -0.2, -1.02, -0.44, -0.86, -0.3, -0.7, -0.22], col);                    // ogon
      blob(c, [0.18, -0.12, 0.3, 0.1, 0.52, 0.03, 0.4, -0.06, 0.3, -0.16], col);                           // pletwa
      eye(c, 0.69, -0.8 + nod, 0.045);
      c.fillStyle = '#2a2a3a'; g.ell(c, 0.82, -0.73 + nod, 0.035, 0.026);
      c.strokeStyle = INK; c.lineWidth = 0.008; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(0.8, -0.69 + nod); c.lineTo(0.95, -0.67 + nod + k * 0.04); c.stroke(); }
    },
    /* slonie morskie (R13-R15): samiec ok. 4,4 m, samica ok. 2,8 m; rysunki patrza w lewo. Bez plikow nic nie stoi */
    slon(c, sp, time, T) {
      const keys = ['slon_morski_1', 'slon_morski_2', 'slon_morski_3'];
      let q = (sp.v || 0) % 3, im = null;
      for (let j = 0; j < 3 && !im; j++) { im = R.img(T, keys[(q + j) % 3]); if (im) q = (q + j) % 3; }
      if (!im) return;
      const k = sp.k || 1, w = (q === 2 ? 2.8 : 4.4) * k, h = w * im.height / im.width, nod = Math.sin(time * 0.8 + sp.c * 20) * 0.012;
      cien(c, im, w, h, (sp.face || 1) > 0); stopa(c, w * 0.36, 0.2);
      c.scale(-(sp.face || 1), 1); c.rotate(nod); c.drawImage(im, -w / 2, -h, w, h);
    },
    /* foka wygladajaca z oczka wodnego obok trasy */
    fokaWOczku(c, sp, time, T) {
      const up = clamp(Math.sin(time * 0.7 + sp.c * 30) * 1.6 + 0.3, 0, 1);
      const p9 = k9(T, 'foka_przerebel', up > 0.75 ? 1 : 0);              // partia 9: wynurza sie (0), rozglada z usmiechem (1); dol ucieta prosto
      const im = p9 || R.img(T, 'foka_glowa');                         // glowa foki (R05): 40 cm, wystaje z wody szyja, nie ucieta kreska
      if (p9 && (sp.c > 0.5 ? 1 : -1) > 0) c.scale(-1, 1);
      if (im) {
        const h = p9 ? H9.foka_przerebel * 0.85 : 0.4, w = h * im.width / im.height, y = 0.03 + (1 - up) * 0.4, rr = w * 0.6 + Math.sin(time * 2.2 + sp.c * 9) * 0.02, ra = (0.3 + 0.45 * up).toFixed(2);
        c.strokeStyle = 'rgba(235,245,255,' + ra + ')'; c.lineWidth = 0.022;
        c.beginPath(); c.ellipse(0, 0, rr, 0.06, 0, Math.PI, Math.PI * 2); c.stroke();              // tyl kregu na wodzie
        c.save(); c.beginPath(); c.rect(-1, -2, 2, 2); c.clip(); c.drawImage(im, -w / 2, y - h * 0.82, w, h); c.restore();
        c.fillStyle = 'rgba(40,70,105,0.35)'; c.beginPath(); c.ellipse(0, 0.004, w * 0.42, 0.03, 0, 0, Math.PI); c.fill();   // woda przy szyi
        c.beginPath(); c.ellipse(0, 0, rr, 0.06, 0, 0, Math.PI); c.stroke();                       // przod kregu
        return;
      }
      const y = 0.02 + (1 - up) * 0.5;
      c.save(); c.beginPath(); c.rect(-1, -2, 2, 2.03); c.clip();
      c.translate(0, y);
      blob(c, [-0.22, 0.3, -0.26, -0.3, 0, -0.5, 0.26, -0.3, 0.22, 0.3], '#9aa7b4');
      blob(c, [-0.13, -0.1, -0.15, -0.26, 0, -0.3, 0.15, -0.26, 0.13, -0.1, 0, 0], '#e3e9ee');
      eye(c, -0.1, -0.32, 0.04); eye(c, 0.1, -0.32, 0.04);
      c.fillStyle = INK; g.ell(c, 0, -0.2, 0.04, 0.028);
      c.restore();
    },
    /* mors: do planszy z Borysem (odc. 7, Arktyka); na wyspie Kajo go nie ma, bo morsy zyja tylko na polnocy */
    mors(c, sp, time) {
      const br = '#a9795a', li = '#c79a7c', nod = Math.sin(time * 0.9 + sp.c * 20) * 0.03;
      c.scale(sp.face || 1, 1);
      c.fillStyle = 'rgba(20,40,70,0.22)'; g.ell(c, 0, 0, 1.25, 0.1);
      blob(c, [-1.25, -0.05, -1.45, -0.55, -0.9, -0.5, -0.4, -1.0, 0.3, -1.05, 0.62, -1.2, 0.72, -1.5 + nod, 1.12, -1.55 + nod, 1.2, -1.15 + nod, 1.25, -0.6, 1.0, -0.1, 0.4, 0.03, -0.5, 0], br);
      blob(c, [0.5, -0.02, 0.9, -0.5, 1.05, -0.95 + nod, 0.92, -0.3, 0.8, -0.02], li);
      blob(c, [-1.15, -0.1, -1.65, -0.22, -1.6, -0.6, -1.36, -0.42, -1.12, -0.32], br);
      blob(c, [0.2, -0.16, 0.36, 0.14, 0.72, 0.04, 0.52, -0.08, 0.36, -0.22], br);
      blob(c, [0.86, -1.22 + nod, 0.8, -0.98 + nod, 1.04, -0.9 + nod, 1.28, -0.98 + nod, 1.22, -1.22 + nod], li);            // pysk z wasami
      for (const k of [0.94, 1.12]) blob(c, [k - 0.035, -0.98 + nod, k - 0.05, -0.7 + nod, k, -0.52 + nod, k + 0.045, -0.72 + nod, k + 0.035, -0.98 + nod], '#fbf6ea');   // kly
      eye(c, 0.98, -1.34 + nod, 0.05);
      c.fillStyle = INK; for (let k = 0; k < 6; k++) g.circle(c, 0.9 + (k % 3) * 0.1, -1.12 + nod + Math.floor(k / 3) * 0.07, 0.012);
    },

    /* jaskinia: wejscie widziane z zewnatrz i luki w srodku */
    wejscie(c, sp, time, T) {
      const im = R.img(T, 'wejscie'); if (im) { const w = 28, h = w * im.height / im.width; c.drawImage(im, -w / 2, -h * 0.99, w, h); }   // 28 m: wejscie ma dominowac nad brylami obok
    },
    /* luki jaskini. Z zewnatrz przez wejscie widac te same luki, im glebiej, tym ciemniejsze (przy wyjsciu znow jasniej),
       bez bocznych plyt: wejscie i poprzednie luki zaslaniaja wszystko poza nimi. Plyty po bokach dochodza dopiero w srodku. */
    luk(c, sp, time, T) {
      c.scale((sp.face || 1) * (sp.k || 1), sp.k || 1);
      const im = (sp.v && R.img(T, 'luk_2')) || R.img(T, 'luk');
      if (caveOpen > 0.02) {
        const a0 = c.globalAlpha; c.globalAlpha = a0 * caveOpen;
        c.fillStyle = '#173e5d'; c.fillRect(-22, -10, 14.05, 10.4); c.fillRect(7.95, -10, 14.05, 10.4);
        c.globalAlpha = a0;
      }
      const d = sp.d || 0, L = Z.jaskinia[1] - Z.jaskinia[0];
      const dark = (0.3 + 0.42 * sm(0, 45, d) * (1 - sm(L - 40, L, d))) * (1 - caveOpen);
      if (im) c.drawImage(ciemny(im, dark), -8, -10, 16, 10.02);
      else { c.fillStyle = '#173e5d'; c.fillRect(-8, -10, 16, 5.4); }
    },

    /* Hugo plynie w morzu: polowa pod woda, co jakis czas fontanna */
    hugo(c, sp, time, T) {
      const im = R.img(T, 'hugo'); if (!im) return;
      const h = 4.6, w = h * im.width / im.height, bob = Math.sin(time * 1.1) * 0.12, f = sp.face || 1;
      c.save(); c.beginPath(); c.rect(-9, -12, 18, 12); c.clip();
      c.scale(f, 1);
      c.drawImage(im, -w / 2, -h * 0.66 + bob, w, h);
      const sp0 = (time * 0.22 + 0.3) % 1;                                  // fontanna z otworu na grzbiecie
      if (sp0 < 0.34) {
        const k = sp0 / 0.34, hx = -w * 0.13, hy = -h * 0.64 + bob;
        for (let j = 0; j < 9; j++) {
          const a = (j - 4) * 0.13, t = clamp(k * 1.5 - j % 3 * 0.12, 0, 1), rr = 1.9 * t - 1.5 * t * t;
          c.fillStyle = 'rgba(225,242,255,0.95)'; c.beginPath(); c.ellipse(hx + Math.sin(a) * rr * 1.6, hy - Math.cos(a) * rr * 2.1, 0.11, 0.17, a, 0, Math.PI * 2); c.fill(); outline(c, 0.018);
        }
      }
      c.restore();
      c.strokeStyle = 'rgba(240,248,255,0.9)'; c.lineWidth = 0.09; c.lineCap = 'round';
      for (let j = 0; j < 3; j++) { const rr = w * (0.36 + j * 0.13) + Math.sin(time * 1.6 + j) * 0.12; c.globalAlpha *= 0.8; c.beginPath(); c.ellipse(0, 0.03, rr, 0.11 + j * 0.05, 0, Math.PI * 0.08, Math.PI * 0.92); c.stroke(); }
    },
    /* srebrna rybka wyskakujaca z wody; sp.u = 0..1 przebieg skoku */
    rybka(c, sp, time, T) {
      const u = sp.u, x = (u - 0.5) * 2.4 * (sp.face || 1), y = -4 * 1.5 * u * (1 - u), a = Math.atan2(-(1 - 2 * u) * 6, 2.4) * (sp.face || 1);
      for (const e of [0, 1]) {                                             // kregi na wodzie w miejscu wyskoku i wpadniecia
        const t = e ? (u - 0.92) / 0.5 : u / 0.5; if (t < 0 || t > 1) continue;
        c.strokeStyle = 'rgba(240,248,255,' + (0.9 * (1 - t)).toFixed(2) + ')'; c.lineWidth = 0.05;
        c.beginPath(); c.ellipse((e ? 1.2 : -1.2) * (sp.face || 1), 0, 0.25 + t * 0.7, 0.06 + t * 0.14, 0, 0, Math.PI * 2); c.stroke();
      }
      if (u >= 1) return;
      c.save(); c.translate(x, y); c.rotate(a);
      const ri = R.img(T, 'rybka');                                     // rysunek rybki (R08) patrzy w lewo
      if (ri) { const w = 0.85, h = w * ri.height / ri.width; c.scale(-(sp.face || 1), 1); c.drawImage(ri, -w / 2, -h / 2, w, h); c.restore(); return; }
      c.scale(sp.face || 1, 1);
      blob(c, [-0.34, 0, -0.1, -0.2, 0.36, 0, -0.1, 0.2, -0.34, 0], '#cfd8e0');
      blob(c, [-0.32, 0, -0.56, -0.2, -0.5, 0, -0.56, 0.2, -0.32, 0], '#aebbc7');
      c.fillStyle = '#f4f8fb'; g.ell(c, 0.02, 0.05, 0.2, 0.06);
      eye(c, 0.2, -0.03, 0.035);
      c.restore();
    }
  };

  /* ---------- rozstawienie obiektow: wywolywane raz dla kazdego metra trasy ---------- */
  /* rozrzucone bryly, plyty, niskie zaspy i skaly: co stoi na metrze j po stronie si (0 lewa, 1 prawa), albo nic */
  function rozsyp(j, si, rnd, RW) {
    const zl = wrap(j);
    if (zl >= Z.jaskinia[0] - 1 && zl < Z.jaskinia[1]) return null;          // w jaskini nic nie stoi
    const top = zl > SZCZYT[0] && zl < SZCZYT[1], mount = inZ(zl, 'gora'), dens = top ? 0 : mount ? 0.09 : 0.05;
    if (rnd(j, 11 + si) >= dens) return null;
    const side = si ? 1 : -1, far = rnd(j, 21 + si), off = side * (RW + 4.5 + far * (mount ? 10 : 15));
    if (side > 0 && off > shore(j) - 2.5) return null;
    const t = (far > 0.4 && rnd(j, 31 + si) < 0.45) ? (rnd(j, 131 + si) < 0.4 ? 'zaspaNiska' : rnd(j, 131 + si) < 0.65 ? 'skalaNiska' : 'plyta') : (rnd(j, 141 + si) < 0.4 ? 'bryly2' : 'bryly');
    return { t, off, far, mount };
  }
  /* wariant (0..2) niskiej zaspy lub skaly: inny niz u poprzedniej takiej samej karty po tej stronie w ciagu 60 m
     (23.11 Jakub: te same zaspy jedna po drugiej). Patrzy najwyzej 3 karty wstecz. */
  function wariantRozsyp(j, si, t, rnd, RW, d) {
    let v = Math.floor(rnd(j, 151 + si) * 3);
    if (d >= 3) return v;
    for (let k = 1; k <= 60; k++) {
      const p = rozsyp(j - k, si, rnd, RW); if (!p || p.t !== t) continue;
      const pv = wariantRozsyp(j - k, si, t, rnd, RW, d + 1);
      if (pv === v) v = (pv + 1 + Math.floor(rnd(j, 161 + si) * 2)) % 3;
      break;
    }
    return v;
  }
  function place(i, rnd, RW) {
    const zl = wrap(i), out = [], sh = shore(i);
    const cave = zl >= Z.jaskinia[0] - 1 && zl < Z.jaskinia[1];
    if (cave) {
      const k = zl - Z.jaskinia[0];
      if (k === -1) { out.push({ t: 'bryly', off: -23, h: 9, face: 1, w: 60 }, { t: 'bryly', off: 23, h: 9, face: -1, w: 60 }); }
      else if (k === 0) out.push({ t: 'wejscie', off: 0, w: 30 });
      else if (k % 3 === 0) out.push({ t: 'luk', off: 0, w: 40, face: (k / 3) & 1 ? -1 : 1, v: Math.floor(k / 6) & 1, k: 0.95 + rnd(i, 3) * 0.14, d: k });
      return out;
    }
    const nearCave = zl > Z.jaskinia[0] - 40 && zl < Z.jaskinia[1] + 8;
    if (zl === 24) out.push({ t: 'kajoStart', off: -(RW + 1.3), w: 4 });
    /* zaslony na zakretach: trzy karty od 4 m przed zakretem, wewnetrzna strona luku */
    for (const b of BENDS) {
      if (!b[3]) continue;
      const k = zl - (b[0] - 4);
      if (k < 0 || k > 33 || k % 11) continue;
      const side = b[2] > 0 ? 1 : -1, n = k / 11;
      const h = b[3] === 'gora' ? 5.5 + rnd(i, 201) * 2.5 : b[3] === 'skala' ? 3.8 + rnd(i, 201) * 1.6 : 3.1 + rnd(i, 201) * 1.2;
      out.push({ t: 'zaslona_' + b[3], side, off: side * (RW + 0.6 + n * 0.4), h: h * (1 - n * 0.1), face: (n % 2 ? -1 : 1) * (rnd(i, 202) < 0.5 ? -1 : 1), v: (Math.floor(rnd(b[0], 203) * 3) + n) % 3, w: 80 });   // co druga lustrzanie; trzy karty zakretu to trzy rozne warianty (23.11 Jakub: te same zaspy jedna po drugiej)
    }
    /* gory lodowe: daleko po lewej, a po prawej plywaja w morzu */
    /* 9 typow gor (GORY). 23.11 (Jakub: male gory w tle wygladaja zle): daleko stoja tylko duze gory (bez gora_mala i bez kupek brył),
       mala gora (ostatnia w GORY) plywa blizej brzegu, gdzie widac, ze to odlam, a nie kopczyk na horyzoncie */
    const gv = (r) => Math.floor(r * (GORY.length - 1));
    if (rnd(i, 1) < 0.024 && !nearCave) out.push({ t: 'gora', off: -(28 + rnd(i, 2) * 58), h: 9 + rnd(i, 3) * 9, face: rnd(i, 4) < 0.5 ? -1 : 1, v: gv(rnd(i, 10)), w: 80 });
    if (rnd(i, 5) < 0.014 && sh < 40) out.push({ t: 'gora', off: sh + 30 + rnd(i, 7) * 66, h: 6 + rnd(i, 8) * 6, face: rnd(i, 9) < 0.5 ? -1 : 1, v: gv(rnd(i, 14)), w: 80 });
    if (rnd(i, 19) < 0.008 && sh < 40) out.push({ t: 'gora', off: sh + 7 + rnd(i, 13) * 14, h: 3 + rnd(i, 20) * 1.5, face: rnd(i, 22) < 0.5 ? -1 : 1, v: GORY.length - 1, w: 40 });
    if (rnd(i, 15) < 0.035 && sh < 40) out.push({ t: 'kraP' + (1 + Math.floor(rnd(i, 18) * 3)), off: sh + 4 + rnd(i, 16) * 22, k: 0.6 + rnd(i, 17) * 1.0 });   // kry lezace na wodzie
    /* bryly i plyty lodu blizej trasy; na gorze jest ich wiecej i sa wieksze */
    const mount = inZ(zl, 'gora');
    for (let si = 0; si < 2; si++) {
      const p = rozsyp(i, si, rnd, RW); if (!p) continue;
      /* karta z bliska jest plaska i rozmyta, wiec im blizej trasy, tym mniejsza */
      const v = p.t === 'zaspaNiska' || p.t === 'skalaNiska' ? wariantRozsyp(i, si, p.t, rnd, RW, 0) : Math.floor(rnd(i, 151 + si) * 3);
      out.push({ t: p.t, off: p.off, h: (0.9 + p.far * (p.mount ? 3.4 : 2.2)) * (0.8 + rnd(i, 41 + si) * 0.5), face: rnd(i, 51 + si) < 0.5 ? -1 : 1, v, w: 20 });
    }
    /* dorosly pingwin: w 6 na 10 przypadkow z dodatkiem (okulary, usmiech, czapka, czapka w paski) */
    const pv = (j) => rnd(j, 75) < 0.6 ? 1 + Math.floor(rnd(j, 76) * PINGWINY.length) : 0;
    /* wioska pingwinow: domki po obu stronach, pingwiny przy trasie */
    if (inZ(zl, 'wioska')) {
      const k = zl - Z.wioska[0];
      if (k % 13 === 4) { const side = (Math.floor(k / 13) & 1) ? 1 : -1; out.push({ t: 'iglo', off: side * (RW + 4 + rnd(i, 61) * 3.5), h: 1.5 + rnd(i, 62) * 0.5, c: rnd(i, 63), face: -side, w: 12 }); }
      if (k % 13 === 9) out.push({ t: 'iglo', off: -(RW + 9 + rnd(i, 64) * 6), h: 1.7, c: rnd(i, 65), face: 1, w: 12 });
      if (rnd(i, 66) < 0.16) {
        const side = rnd(i, 67) < 0.5 ? -1 : 1, kid = rnd(i, 68) < 0.4;
        if (!kid && rnd(i, 74) < 0.15) out.push({ t: 'babcia', off: side * (RW + 0.9 + rnd(i, 69) * 3), h: 0.98, face: -side, c: rnd(i, 72) });
        else out.push({ t: 'pingwin', off: side * (RW + 0.7 + rnd(i, 69) * 3), h: kid ? 0.62 : 1.05 + rnd(i, 70) * 0.25, v: Math.floor(rnd(i, 71) * 3), face: -side, c: rnd(i, 72), hop: kid, scarf: kid ? null : ['#e8475f', '#3677df', '#ffd93d', '#2f9e58'][Math.floor(rnd(i, 73) * 4)], pv: kid ? 0 : pv(i) });
      }
    } else if (rnd(i, 66) < 0.012 && !mount) {
      const side = rnd(i, 67) < 0.5 ? -1 : 1, off = side * (RW + 0.9 + rnd(i, 69) * 2.5);
      if (side < 0 || off < sh - 1.5) out.push({ t: 'pingwin', off, h: 1.05 + rnd(i, 70) * 0.2, v: Math.floor(rnd(i, 71) * 3), face: -side, c: rnd(i, 72), scarf: '#e8475f', pv: pv(i) });
    }
    /* dziury w lodzie na trasie (Kajo je omija) i oczka z fokami obok */
    if (inZ(zl, 'dziury')) {
      const k = zl - Z.dziury[0];
      if (k % 12 === 6) out.push({ t: 'dziura', off: ((Math.floor(k / 12) & 1) ? 1 : -1) * 0.72, avoid: 0.6, k: 0.92 + rnd(i, 81) * 0.2 });
      if (k % 17 === 3) { const side = rnd(i, 82) < 0.5 ? -1 : 1, off = side * (RW + 1.6 + rnd(i, 83) * 3); out.push({ t: 'oczko', off, k: 1 }, { t: 'fokaWOczku', off, c: rnd(i, 84) }); }
    }
    /* foki na brzegu; na koncu petli cala kolonia: dorosle, maluchy i glowy wystajace z wody */
    const kolonia = inZ(zl, 'foki');
    if (sh < 12 && rnd(i, 91) < (kolonia ? 0.13 : 0.035)) {
      const pup = kolonia && rnd(i, 99) < 0.35;
      out.push({ t: 'foka', off: Math.max(RW + 1.6, sh - 1.2 - rnd(i, 92) * 2.4), c: rnd(i, 93), face: rnd(i, 94) < 0.5 ? -1 : 1, k: pup ? 0.55 : 0.9 + rnd(i, 95) * 0.25, v: Math.floor(rnd(i, 100) * 3) });
    } else if (sh < 14 && rnd(i, 101) < (kolonia ? 0.05 : 0.01)) {     // slonie morskie: w kolonii fok, rzadko gdzie indziej przy brzegu
      out.push({ t: 'slon', off: Math.max(RW + 3, sh - 2 - rnd(i, 102) * 2.5), c: rnd(i, 103), face: rnd(i, 104) < 0.5 ? -1 : 1, k: 0.9 + rnd(i, 105) * 0.2, v: Math.floor(rnd(i, 106) * 3) });
    }
    if (kolonia && sh < 20 && rnd(i, 96) < 0.05) out.push({ t: 'fokaWOczku', off: sh + 1.5 + rnd(i, 97) * 7, c: rnd(i, 98) });
    /* 15.12 wieczor, partia 9: pingwiny wyskakuja z wody na lod przy brzegu; pochwodzioby drobia przy sciezce */
    if (sh > RW + 3 && sh < 16 && ((kolonia && (zl - Z.foki[0]) % 29 === 7) || (!kolonia && rnd(i, 121) < 0.006))) out.push({ t: 'wyskok', off: sh - 0.3, c: rnd(i, 122), w: 6 });
    if (!mount && rnd(i, 123) < (inZ(zl, 'wioska') || kolonia ? 0.02 : 0.006)) { const side = rnd(i, 124) < 0.5 ? -1 : 1, off = side * (RW + 0.9 + rnd(i, 125) * 2.2); if (side < 0 || off < sh - 1.5) out.push({ t: 'pochwodziob', off, c: rnd(i, 126), w: 4 }); }
    return out;
  }

  /* ---------- to, co sie rusza samo: Hugo i rybki ---------- */
  const hugo = { t: 'hugo', z: 78, off: 30, face: -1, w: 30, on: true, next: 0 };
  const fish = Array.from({ length: 4 }, (_, k) => ({ t: 'rybka', z: 0, off: 0, u: 2, face: 1, w: 12, wait: 1 + k * 1.3 }));
  const dyn = [];
  let caveOpen = 0;                                     // 0 = jaskinia widziana z zewnatrz, 1 = Kajo wjezdza do srodka
  /* 15.12: losowe przejscia przez sciezke co 70-130 m (nie w czasie liczenia): stadko pingwinow gesiego, foka albo nisko albatros */
  const LOS = { next: 80, p: [] };
  R._losW = LOS;
  let SWIAT_W = null;                                   // swiat, ktory teraz jedzie (dzien albo noc): dynamic() wolane jako T.dynamic()
  function przejscia(st) {
    if (LOS.next > st.z + 400 || LOS.next < st.z - 400) LOS.next = st.z + 12;   // skok po trasie
    if (LOS.p.length) {
      let zyje = false;
      for (const p of LOS.p) {
        const u = (st.time - p.t0) / p.czas; p.u = u;
        if (u <= 1 && p.z > st.z - 2) { zyje = true; if (u >= 0) { p.off = p.od + (p.do - p.od) * u; dyn.push(p); } }
      }
      if (!zyje) { LOS.p = []; LOS.next = st.z + 70 + Math.random() * 60; }
      return;
    }
    const lz = R._lz;
    if (st.z < LOS.next || st.dt <= 0 || (lz && lz.ev)) return;
    const v = clamp(st.speed || 0, 0, 8), dir = Math.random() < 0.5 ? 1 : -1, r = Math.random();
    let typ = R._losTypW || (r < 0.45 ? 'pingwiny' : r < 0.58 ? 'zjezdza' : r < 0.76 ? 'foka' : r < 0.86 ? 'albatros' : r < 0.93 ? 'wydrzyk' : 'petrele');   // R._losTypW: do testow
    if ((typ === 'zjezdza' && !R.img(SWIAT_W, 'pingwin_zjezdza_0')) || (typ === 'wydrzyk' && !R.img(SWIAT_W, 'wydrzyk_leci_0')) || (typ === 'petrele' && !R.img(SWIAT_W, 'petrel_leci_0'))) typ = 'albatros';   // partia 9 bez plikow
    const lot = typ === 'albatros' || typ === 'wydrzyk' || typ === 'petrele';
    const czas = typ === 'pingwiny' ? 7 : typ === 'foka' ? 8.5 : typ === 'zjezdza' ? 3.4 : typ === 'petrele' ? 3.8 : 3.2, n = typ === 'pingwiny' ? 2 + Math.floor(Math.random() * 3) : 1;
    const z = st.z + 5 + Math.random() * 3 + v * (czas + (n - 1) * 0.9) * 0.78, zw = wrap(z), sh = shore(z);   // blisko, schodza ze sciezki przed Kajtkiem
    const jaskinia = zw > Z.jaskinia[0] - 25 && zw < Z.jaskinia[1] + 5;
    if (jaskinia || (!lot && sh < 8)) { LOS.next = st.z + 25; return; }
    const t0 = st.time;
    if (!lot && R.polana) R.polana({ z0: z - 3, z1: z + 1, a: 0.9, b: 3 });   // bryly i zaspy nie zaslaniaja przejscia
    if (typ === 'pingwiny') for (let j = 0; j < n; j++) {
      const dor = j === 0 || Math.random() < 0.6, h = dor ? 1.1 : 0.62;
      LOS.p.push({ t: 'pingwinIdzie', z: z + (Math.random() - 0.5) * 0.6, od: -dir * 5, do: dir * 5, off: -dir * 5, czas, t0: t0 + j * 0.9, u: -1, h, v: 2, pv: dor ? Math.floor(Math.random() * 5) : 0, face: dor ? dir : -dir, hop: dor ? 0 : 1, c: Math.random(), w: 6 });
    }
    else if (typ === 'zjezdza') LOS.p.push({ t: 'zjezdza', z, od: -dir * 5.5, do: dir * 5.5, off: -dir * 5.5, czas, t0, u: 0, c: Math.random(), w: 6 });
    else if (typ === 'wydrzyk') LOS.p.push({ t: 'wydrzyk', z, od: -dir * 8, do: dir * 8, off: -dir * 8, czas, t0, u: 0, y: 2.6, c: Math.random(), w: 10 });
    else if (typ === 'petrele') LOS.p.push({ t: 'petrele', z, od: -dir * 9, do: dir * 9, off: -dir * 9, czas, t0, u: 0, y: 3.2, n: 3 + Math.floor(Math.random() * 3), c: Math.random(), w: 12 });
    else if (typ === 'foka') LOS.p.push({ t: 'fokaIdzie', z, od: -dir * 4, do: dir * 4, off: -dir * 4, czas, t0, u: 0, v: Math.floor(Math.random() * 3), k: 0.85, face: dir, c: Math.random(), w: 8 });
    else LOS.p.push({ t: 'albatrosNisko', z, od: -dir * 9, do: dir * 9, off: -dir * 9, czas, t0, u: 0, y: 4.2, face: dir, c: Math.random(), w: 12 });
  }
  function dynamic(st) {
    if (this && this._img) SWIAT_W = this;
    dyn.length = 0; zPasy = st.z;
    przejscia(st);
    const dEnt = Z.jaskinia[0] - wrap(st.z), inside = dEnt <= 3.5 && dEnt > -(Z.jaskinia[1] - Z.jaskinia[0]) - 5;
    caveOpen = st.dt > 0 ? clamp(caveOpen + (inside ? 1 : -1) * st.dt * 3, 0, 1) : (inside ? 1 : 0);
    if (hugo.on) {
      hugo.z += 1.15 * st.dt;                                               // plynie wolniej niz jedzie Kajo, wiec Kajo go mija
      hugo.off = shore(hugo.z) + 17;
      if (hugo.z < st.z - 8 || hugo.z > st.z + 200 || shore(hugo.z) > 60) { hugo.on = false; hugo.next = st.time + 35; }
      else dyn.push(hugo);
    } else if (st.time > hugo.next && shore(st.z + 120) < 30) { hugo.on = true; hugo.z = st.z + 120; }
    for (const f of fish) {
      if (f.u < 1.5) { f.u += st.dt / 0.95; if (f.z > st.z - 4) dyn.push(f); }
      else if ((f.wait -= st.dt) < 0) {
        const z = st.z + 16 + Math.random() * 70, sh = shore(z);
        f.wait = 1.5 + Math.random() * 3.5;
        if (sh < 40) { f.z = z; f.off = sh + 2.5 + Math.random() * 12; f.u = 0; f.face = Math.random() < 0.5 ? -1 : 1; }
      }
    }
    return dyn;
  }

  /* ---------- drugi plan przy horyzoncie (23.11 Jakub): pasy skal i lodu od ChatGPT (F33-F37) ----------
     Kazdy odcinek trasy ma swoj pas; na granicy nowy pas wchodzi na 50 m (najpierw pojawia sie nad starym, potem stary znika pod nim).
     Pas stoi przed tlem i za mgielka, dolem chowa sie za daleka ziemia. Brak pliku: zostaje pas z poprzedniego odcinka, a bez zadnego nic.
     24.11 (Jakub): 10 pasow (F33-F37 i F38-F42), po dwa na kazda czesc wyspy, zeby drugi plan sie nie powtarzal. */
  const PASY = [['pas_lod_1', 0], ['pas_lod_3', 180], ['pas_skaly_1', 300], ['pas_skaly_3', 470], ['pas_lod_2', 590], ['pas_lod_4', 850],
                ['pas_skaly_2', 1050], ['pas_skaly_4', 1250], ['pas_mieszany', 1500], ['pas_mieszany_2', 1680]];
  const PAS = { h: 0.13, y: 0.016, par: 0.12, soft: 0.6, mirror: false };   // pasy lacza sie bez szwu, wiec bez odbic (swiatlo zawsze z lewej)
  let zPasy = 0;
  function pasKlucz(T, k) { const n = PASY.length; for (let j = 0; j < n; j++) { const key = PASY[(k - j + n) % n][0]; if (R.img(T, key)) return key; } return null; }
  function pasy(v, T) {
    if (!R.layer) return;
    const zl = wrap(zPasy); let a = 0;
    for (let k = 0; k < PASY.length; k++) if (zl >= PASY[k][1]) a = k;
    const b = (a + 1) % PASY.length, z1 = b ? PASY[b][1] : LOOP, t = sm(z1 - 50, z1, zl);
    const ka = pasKlucz(T, a), kb = pasKlucz(T, b); if (!ka) return;
    if (kb === ka || t < 0.004) { R.layer(v, T, Object.assign({ img: ka }, PAS)); return; }
    R.layer(v, T, Object.assign({ img: ka, alpha: Math.min(1, 2 - 2 * t) }, PAS));
    R.layer(v, T, Object.assign({ img: kb, alpha: Math.min(1, 2 * t) }, PAS));
  }

  /* ---------- mgielka nad horyzontem: dalekie gory i lodowiec tona w jasnym powietrzu ---------- */
  function mgielka(c, e, noc) {
    const y0 = e.HOR - e.H * 0.24, col = noc ? '156,182,208' : '214,222,236', gr = c.createLinearGradient(0, y0, 0, e.HOR + 2);
    gr.addColorStop(0, 'rgba(' + col + ',' + (noc ? 0.04 : 0.08) + ')'); gr.addColorStop(0.55, 'rgba(' + col + ',' + (noc ? 0.18 : 0.32) + ')');
    gr.addColorStop(0.85, 'rgba(' + col + ',' + (noc ? 0.32 : 0.55) + ')'); gr.addColorStop(1, 'rgba(' + col + ',' + (noc ? 0.45 : 0.72) + ')');
    c.fillStyle = gr; c.fillRect(0, y0, e.W, e.HOR + 2 - y0);
    c.fillStyle = 'rgba(' + col + ',' + (noc ? 0.04 : 0.08) + ')'; c.fillRect(0, 0, e.W, y0);                        // cale niebo i dalekie gory odrobine za mgla
  }

  /* ---------- albatrosy na tle nieba ---------- */
  function albatrosy(c, v, e, T) {
    const a1 = R.img(T, 'albatros_1'), a2 = R.img(T, 'albatros_2');     // R07: dwie klatki skrzydel
    for (let k = 0; k < 3; k++) {
      const x = e.px(0.15 + k * 0.5 + e.time * (0.011 + k * 0.004), 0.1, 1.5), y = e.HOR * (0.3 + 0.13 * k + 0.03 * Math.sin(e.time * 0.5 + k * 2));
      const s = e.H * (0.03 - k * 0.006), fl = Math.sin(e.time * (1.6 + k * 0.3) + k) * 0.22;
      if (a1 && a2) {
        const im = Math.sin(e.time * (2.2 + k * 0.3) + k * 2) > 0 ? a1 : a2, w = 6.2 * s, h = w * im.height / im.width;
        c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(im, -w / 2, -h * 0.55, w, h); c.restore(); continue;   // rysunek patrzy w lewo, ptaki leca w prawo
      }
      c.save(); c.translate(x, y); c.scale(s, s);
      for (const sd of [-1, 1]) {
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sd * 0.9, -0.5 - fl, sd * 2.2, -0.15 - fl * 2.2); c.quadraticCurveTo(sd * 1.1, -0.05 - fl * 0.6, 0, 0.22); c.closePath();
        c.fillStyle = '#f6f8fa'; c.fill(); c.lineWidth = 0.06; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
        c.beginPath(); c.moveTo(sd * 1.5, -0.33 - fl * 1.3); c.quadraticCurveTo(sd * 1.9, -0.3 - fl * 1.9, sd * 2.2, -0.15 - fl * 2.2); c.quadraticCurveTo(sd * 1.8, -0.12 - fl * 1.5, sd * 1.45, -0.12 - fl * 1.0); c.closePath(); c.fillStyle = '#39424f'; c.fill();
      }
      c.beginPath(); c.ellipse(0, 0.08, 0.55, 0.24, 0, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 0.06; c.strokeStyle = INK; c.stroke();
      c.beginPath(); c.moveTo(0.5, 0.04); c.lineTo(0.86, 0.1); c.lineTo(0.5, 0.16); c.closePath(); c.fillStyle = '#f2b23c'; c.fill(); c.stroke();
      c.fillStyle = '#16161e'; g.circle(c, 0.36, 0.02, 0.05);
      c.restore();
    }
  }

  /* ---------- Kajo na rowerku, widziany od tylu ---------- */
  function kajoNaRowerku(c, st, T) {
    const im = R.img(T, 'kajo_tyl'), ph = st.crank, mv = st.moving;
    c.fillStyle = 'rgba(20,40,70,0.28)'; g.ell(c, 0, 0.01, 0.4, 0.075);
    c.rotate(st.lean);
    if (mv) c.translate(0, Math.sin(ph * 2) * 0.008);
    c.fillStyle = '#23232d'; g.rbox(c, -0.04, -0.44, 0.08, 0.45, 0.035);                        // tylne kolo
    c.fillStyle = '#8d97a3'; c.fillRect(-0.014, -0.42, 0.028, 0.4);
    c.strokeStyle = '#e8475f'; c.lineWidth = 0.035; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.045, -0.23); c.lineTo(-0.012, -0.5); c.moveTo(0.045, -0.23); c.lineTo(0.012, -0.5); c.stroke();
    c.strokeStyle = '#23232d'; c.lineWidth = 0.034; c.beginPath(); c.moveTo(-0.39, -0.74); c.lineTo(0.39, -0.74); c.stroke();    // kierownica
    c.strokeStyle = '#e8475f'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.39, -0.74); c.lineTo(-0.31, -0.74); c.moveTo(0.31, -0.74); c.lineTo(0.39, -0.74); c.stroke();
    for (const sd of [-1, 1]) {                                                                // pedaly i pomaranczowe stopy
      const py = -0.22 - Math.sin(ph + (sd > 0 ? Math.PI : 0)) * 0.085, px = sd * 0.15;
      c.strokeStyle = '#555c66'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(sd * 0.04, -0.22); c.lineTo(px, py + 0.02); c.stroke();
      c.beginPath(); c.ellipse(px + sd * 0.015, py, 0.075, 0.036, sd * 0.2, 0, Math.PI * 2); c.fillStyle = '#e89840'; c.fill(); outline(c, 0.014);
    }
    c.fillStyle = '#23232d'; g.ell(c, 0, -0.5, 0.1, 0.035);                                     // siodelko
    if (im) {
      const h = 0.76, w = h * im.width / im.height;
      c.save(); c.translate(0, -0.3); c.rotate(mv ? Math.sin(ph) * 0.035 : 0);
      c.beginPath(); c.rect(-w, -h - 0.2, 2 * w, h * 0.93 + 0.2); c.clip();                    // stopy z arkusza chowamy, rysujemy je na pedalach
      c.drawImage(im, -w / 2, -h, w, h);
      c.restore();
      c.save(); c.translate(0, -0.3); c.rotate(mv ? Math.sin(ph) * 0.035 : 0);
      c.beginPath(); c.ellipse(0, -h * 0.93, w * 0.36, h * 0.15, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#e8475f'; c.fill(); outline(c, 0.016);   // kask
      c.fillStyle = '#ffd93d'; c.fillRect(-0.02, -h * 1.07, 0.04, h * 0.12);
      c.fillStyle = '#b8344a'; for (const k of [-1, 1]) g.rbox(c, k * w * 0.17 - 0.015, -h * 1.045, 0.03, h * 0.09, 0.012);
      c.restore();
    }
  }

  /* ---------- Kajtek na rowerku (R01): klatki obrotu korby z rysunku, widok z tylu ----------
     Pliki kajtek_rower_1.png ... _16.png (albo _1 ... _8, _1 ... _4): 768 x 1024, 768 px = 1 m, opona dotyka ziemi w punkcie (384, 992).
     Klatka k pokazuje korbe obrocona o (k - 1) * 360 / n stopni; klatka 1: prawa stopa na gorze. Kod obraca cala klatke o przechyl
     wokol punktu styku opony i kladzie cien z jej zarysu. Dopoki plikow nie ma, jedzie Kajtek rysowany w kodzie. */
  const KAJTEK_M = 768, KAJTEK_DOL = 32;

  /* Opona Kajtka sie kreci: wnetrze opony (miedzy obrysami) jest raz odczytane z pikseli klatki, a biezniki w jodelke
     rysuje kod. Jada w gore (tyl kola widziany od tylu idzie do gory) i rozmywaja sie w pionie. Prawdziwa predkosc bieznika
     (3 m/s to ok. 80 okresow na sekunde) dalaby tylko jednolita smuge albo kolo krecace sie do tylu, wiec bieznik jedzie
     najwyzej ok. 0,8 m/s i najwyzej 0,38 okresu na klatke, a szybsza jazde pokazuje dluzsza smuga (do 0,7 okresu przy 3 m/s).
     Liczby w pikselach klatki 768 x 1024: os kola y 836, okres bieznika 27,5 px, katy jak na rysunku z R01. Bez dostepu do
     pikseli (plik otwarty z dysku zamiast przez serwer) zostaje opona z rysunku. */
  const OP = { xc: 384, y0: 700, y1: 992, bx: 330, bw: 108, os: 836, R: 210, P: 27.5, hw: 1.9, mark: [36, 36, 48], vmax: 0.8, krok: 0.38, U: 48, Q: 110 };
  const OPONY = new WeakMap(), OPS = { t: null, s: 0, L: 0 };
  const OPTEX = (() => {                                   // pokrycie biezników w (u, q): u 0..1 w poprzek opony, q 0..P wzdluz
    const { U, Q, P, hw } = OP, W = 46, seg = [[0.08, -5, 0.42, 5, 0], [0.58, 5, 0.92, -5, P / 2]];
    const tex = new Float32Array(U * Q), cum = new Float32Array(U * (Q + 1));
    for (let ui = 0; ui < U; ui++) {
      const x = ui / (U - 1) * W;
      for (let k = 0; k < Q; k++) {
        const q = k / Q * P; let d = 1e9;
        for (const [ua, qa, ub, qb, sh] of seg) for (const o of [-P, 0, P]) {
          const ax = ua * W, ay = qa + sh + o, bxx = ub * W, by = qb + sh + o, vx = bxx - ax, vy = by - ay;
          const t = clamp(((x - ax) * vx + (q - ay) * vy) / (vx * vx + vy * vy), 0, 1);
          d = Math.min(d, Math.hypot(x - ax - t * vx, q - ay - t * vy));
        }
        tex[ui * Q + k] = clamp(hw + 0.5 - d, 0, 1);
      }
      for (let k = 0; k < Q; k++) cum[ui * (Q + 1) + k + 1] = cum[ui * (Q + 1) + k] + tex[ui * Q + k];
    }
    return { tex, cum };
  })();
  function oponaZKlatki(im) {
    if (OPONY.has(im)) return OPONY.get(im);
    let o = null;
    try {
      const { bx, bw, y0, y1, xc } = OP, bh = y1 - y0, c0 = xc - bx;
      const cv = document.createElement('canvas'); cv.width = bw; cv.height = bh;
      const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, -bx, -y0);
      const d = cx.getImageData(0, 0, bw, bh).data, at = (x, y) => (y * bw + x) * 4;
      const tyre = (i) => d[i + 3] > 200 && d[i] < 110 && d[i + 1] < 115 && d[i + 2] < 130;
      const fill = (i) => tyre(i) && d[i + 2] > 80 && d[i + 2] - d[i] > 18;
      const L = new Int16Array(bh).fill(-1), Rr = new Int16Array(bh).fill(-1);
      for (let y = 0; y < bh; y++) {
        if (!tyre(at(c0, y))) continue;
        let l = -1, r = -1;
        for (let x = c0; x >= Math.max(0, c0 - 40) && tyre(at(x, y)); x--) if (fill(at(x, y))) l = x;
        for (let x = c0; x <= Math.min(bw - 1, c0 + 40) && tyre(at(x, y)); x++) if (fill(at(x, y))) r = x;
        if (l >= 0 && r - l >= 6) { L[y] = l; Rr[y] = r; }
      }
      const med = (A, y) => {                              // brzeg wygladzony mediana: bieznik przy obrysie nie robi wciec
        const v = []; for (let k = -4; k <= 4; k++) if (A[y + k] >= 0) v.push(A[y + k]);
        if (v.length < 5) return A[y]; v.sort((a, b) => a - b); return v[v.length >> 1];
      };
      const rows = [];
      for (let y = 0; y < bh; y++) {
        if (L[y] < 0) continue;
        const l = med(L, y) + 1, r = med(Rr, y) - 1; if (r - l < 4) continue;
        let n = 0, cr = 0, cg = 0, cb = 0;
        for (let x = l; x <= r; x++) { const i = at(x, y); if (fill(i)) { n++; cr += d[i]; cg += d[i + 1]; cb += d[i + 2]; } }
        rows.push({ y, l, r, n, cr, cg, cb });
      }
      if (rows.length < 40) throw new Error('za malo wierszy opony: ' + rows.length);
      for (const w of rows) {                              // kolor tla opony: srednia z +-6 wierszy (zachowuje cieniowanie z gory na dol)
        let n = 0, cr = 0, cg = 0, cb = 0;
        for (const v of rows) if (Math.abs(v.y - w.y) <= 6) { n += v.n; cr += v.cr; cg += v.cg; cb += v.cb; }
        w.col = n ? [cr / n, cg / n, cb / n] : [67, 75, 96];
        const t = clamp((w.y + y0 - OP.os) / OP.R, -1, 1); w.q = OP.R * Math.asin(t);
      }
      const ox = Math.min(...rows.map((w) => w.l)), ow = Math.max(...rows.map((w) => w.r)) - ox + 1;
      const oy = rows[0].y, oh = rows[rows.length - 1].y - oy + 1;
      const out = document.createElement('canvas'); out.width = ow; out.height = oh;
      const oc = out.getContext('2d'), img = oc.createImageData(ow, oh);
      o = { rows, ox, oy, ow, oh, out, oc, img, sx: (bx + ox) / KAJTEK_M, sy: (y0 + oy) / KAJTEK_M };
    } catch (e) { console.warn('Opona Kajtka zostaje z rysunku:', e.message || e); o = null; }
    OPONY.set(im, o);
    return o;
  }
  function oponaRysuj(c, o, x0, y0, s, L) {
    const { U, Q, P, mark } = OP, { tex, cum } = OPTEX, data = o.img.data;
    const F = (ui, q) => {                                 // calka pokrycia od 0 do q (w probkach), okresowa
      const z = q / P * Q, n = Math.floor(z / Q), f = z - n * Q, k = Math.floor(f), base = ui * (Q + 1);
      return n * cum[base + Q] + cum[base + k] + (f - k) * (cum[base + Math.min(k + 1, Q)] - cum[base + k]);
    };
    const Ls = L / P * Q;
    for (const w of o.rows) {
      const yy = w.y - o.oy, wd = w.r - w.l, q = w.q + s;
      for (let x = w.l; x <= w.r; x++) {
        const ui = Math.round((x - w.l) / wd * (U - 1));
        let a;
        if (Ls < 0.5) { const z = ((q / P * Q) % Q + Q) % Q; a = tex[ui * Q + (Math.floor(z) % Q)]; }
        else a = (F(ui, q) - F(ui, q - L)) / Ls;
        const i = (yy * o.ow + (x - o.ox)) * 4;
        data[i] = w.col[0] + (mark[0] - w.col[0]) * a; data[i + 1] = w.col[1] + (mark[1] - w.col[1]) * a;
        data[i + 2] = w.col[2] + (mark[2] - w.col[2]) * a; data[i + 3] = 255;
      }
    }
    o.oc.putImageData(o.img, 0, 0);
    c.drawImage(o.out, x0 + o.sx, y0 + o.sy, o.ow / KAJTEK_M, o.oh / KAJTEK_M);
  }

  function kajtekNaRowerku(c, st, T) {
    const ims = [];
    for (let k = 1; k <= 16; k++) { const im = R.img(T, 'kajtek_rower_' + k); if (!im) break; ims.push(im); }
    if (ims.length !== 4 && ims.length !== 8 && ims.length !== 16) return R.drawRider(c, 0, 0, 1, st.crank, st.lean, st.moving, T.rider);
    const n = ims.length, u = ((st.crank / (2 * Math.PI)) % 1 + 1) % 1, im = ims[Math.round(u * n) % n];
    const w = im.width / KAJTEK_M, h = im.height / KAJTEK_M, x0 = -w / 2, y0 = -(im.height - KAJTEK_DOL) / KAJTEK_M;
    R.shadow(c, im, x0, y0, w, h, false, 0.9, st.lean * 0.8);
    c.fillStyle = 'rgba(30,55,95,0.25)'; g.ell(c, 0.01, 0, 0.12, 0.035);                 // opona dotyka sniegu
    c.rotate(st.lean);
    if (st.moving) c.translate(0, Math.sin(st.crank * 2) * 0.006);
    c.drawImage(im, x0, y0, w, h);
    if (st.time !== OPS.t) {                              // droga opony w pikselach klatki i smuga na czas tej klatki
      const v = Math.max(0, st.speed || 0), dt = OPS.t == null ? 0 : clamp(st.time - OPS.t, 0, 0.1);
      const ds = Math.min(OP.vmax * Math.tanh(v / OP.vmax) * dt * KAJTEK_M, OP.krok * OP.P);
      OPS.t = st.time; OPS.s += ds; OPS.L = Math.min(0.7 * OP.P, ds * (1.2 + 0.6 * clamp(v / 3, 0, 1)));
      if (OPS.s > 1e6) OPS.s -= Math.floor(OPS.s / OP.P) * OP.P;
    }
    const o = oponaZKlatki(im);
    if (o) oponaRysuj(c, o, x0, y0, OPS.s, OPS.L);
  }

  /* Kajo wjezdza do jaskini: obraz ciemnieje przez pierwsze metry i jasnieje przed wyjazdem */
  function shade(z) {
    const zl = wrap(z), a = Z.jaskinia[0] - 2, b = Z.jaskinia[1] + 2;
    return sm(a, a + 16, zl) * (1 - sm(b - 16, b, zl));
  }
  /* ---------- dzwiek (24.11 Jakub): muzyka z Suno, tla stref i odglosy z ElevenLabs ----------
     Pliki w dzwieki/ obok tego pliku (OGG; tla to petle bez szwu po 27 s, wyrownane do ok. -27 LUFS, odglosy i muzyka do -20 LUFS).
     Wiatr wszedzie poza jaskinia (mocniej na lodowej gorze), morze dopoki woda jest blisko trasy (tez w wiosce, w tle),
     gwar pingwinow w wiosce, kolonia fok, w jaskini echo i kapanie oraz stlumiony rowerek z poglosem.
     Glosnosci (0..1) i czestosc odglosow (ile na sekunde) mozna zmieniac ponizej; F5 wystarczy. */
  function dzwiek(noc) {
    const D = 'dzwieki/';
    const strefa = (k, p, zl) => sm(Z[k][0] - p, Z[k][0], zl) * (1 - sm(Z[k][1], Z[k][1] + p, zl));       // wejscie i wyjscie ze strefy na p metrach
    return {
      music: noc ? [D + 'muzyka_noc_1.ogg', D + 'muzyka_noc_2.ogg'] : [D + 'muzyka_dzien_1.ogg', D + 'muzyka_dzien_2.ogg'], musicVol: 0.32,   // Suno, dwie wersje na zmiane
      beds: { wiatr: D + 'tlo_wiatr.ogg', morze: D + 'tlo_morze.ogg', wioska: D + 'tlo_wioska.ogg', foki: D + 'tlo_foki.ogg', jaskinia: D + 'tlo_jaskinia.ogg' },
      roll: { url: D + 'rowerek.ogg', vol: 0.45 },
      shots: {
        mewa: [D + 'mewa_1.ogg', D + 'mewa_2.ogg', D + 'mewa_3.ogg', D + 'mewa_4.ogg'],
        foka: [D + 'foka_1.ogg', D + 'foka_2.ogg', D + 'foka_3.ogg', D + 'foka_4.ogg'],
        pingwin: [D + 'pingwin_1.ogg', D + 'pingwin_2.ogg', D + 'pingwin_3.ogg'],
        kropla: [D + 'kropla_1.ogg', D + 'kropla_2.ogg']
      },
      mix(st) {
        const zl = wrap(st.z), cave = shade(st.z), out = 1 - cave;
        const sea = (1 - sm(14, 60, shore(st.z))) * out;                                    // brzeg 7-9 m: pelne morze, wioska (15-22 m): w tle, dalej cisza
        const wies = strefa('wioska', 40, zl) * out, kol = strefa('foki', 40, zl) * out;
        const jask = sm(Z.jaskinia[0] - 25, Z.jaskinia[0] + 6, zl) * (1 - sm(Z.jaskinia[1] - 6, Z.jaskinia[1] + 25, zl));   // echo slychac juz przed wejsciem
        const gora = sm(Z.gora[0], Z.gora[0] + 150, zl) * (1 - sm(Z.gora[1] - 150, Z.gora[1], zl));
        return {
          beds: { wiatr: out * (0.5 + 0.5 * gora), morze: 0.85 * sea * (1 - 0.45 * wies), wioska: 0.8 * wies, foki: 0.85 * kol, jaskinia: 1.1 * jask },   // w wiosce morze cichsze, za gwarem
          roll: 0.35 + 0.65 * cave, cave, wind: 0.25 + 0.75 * out,
          shots: {                                                                           // [ile na sekunde, glosnosc, rozrzut lewo/prawo]
            mewa: [(noc ? 0.012 : 0.05) * sea, 0.32, 0.8],
            foka: [0.02 * sea + 0.12 * kol, 0.4, 0.7],
            pingwin: [0.16 * wies, 0.38, 0.8],
            kropla: [0.45 * cave, 0.45, 0.9]
          }
        };
      }
    };
  }
  const NOC = NOWE_FOTO.concat(['tlo', 'snieg', 'szlak', 'kraina', 'gora', 'bryly', 'plyta', 'dziura', 'wejscie', 'klif', 'zaspa', 'skala', 'bryly_2', 'zaspa_2', 'gora_iglica', 'gora_kopula', 'skala_2', 'kra_1', 'kra_2', 'kra_plaska_1', 'kra_plaska_2', 'kra_plaska_3'], PASY.map((p) => p[0]));
  const SLOWA_PODST = 'MA-MA O-LA\nTA-TA KU-BA\nA-DA\nMA-JA\nTAJ-GA\nDO-LAR\nKA-JO\nHU-GO\nFO-KA\nRY-BA\nWO-DA\nRO-WER';
  const SLOWA_WIECEJ = 'PIN-GWIN\nAL-BA-TROS\nDO-MEK\nKRA\nLÓD\nŚNIEG\nSKA-ŁA\nGÓ-RA\nJAS-KI-NIA';
  function wyspa(noc) {
    const assets = {
      tlo: 'plany/tlo.webp', snieg: 'plany/snieg.webp', szlak: 'plany/szlak.webp', woda: 'plany/woda.webp',
      gora: 'plany/gora_stolowa.webp', bryly: 'plany/bryly.webp', plyta: 'plany/plyta.webp',
      dziura: 'plany/dziura.webp', luk: 'plany/luk.webp', wejscie: 'plany/luk_wejscie.webp',
      zaspa: 'plany/zaspa.webp', skala: 'plany/skala.webp',
      kajo_przod: 'plany/kajo_przod.webp', kajo_34: 'plany/kajo_34.webp', kajo_bok: 'plany/kajo_bok.webp', kajo_tyl: 'plany/kajo_tyl.webp',
      hugo: 'plany/hugo_bok.webp', kraina: 'plany/kraina.webp',
      pingwin_przod: 'plany/pingwin_dorosly_przod.webp', pingwin_34: 'plany/pingwin_dorosly_34.webp', pingwin_bok: 'plany/pingwin_dorosly_bok.webp',
      domek: 'plany/domek_pingwina.webp', foka: 'plany/foka_lezy.webp', klif: 'plany/klif_lodowca.webp',
      bryly_2: 'plany/bryly_2.webp', zaspa_2: 'plany/zaspa_2.webp',
      gora_iglica: 'plany/gora_iglica.webp', gora_kopula: 'plany/gora_kopula.webp', kra_1: 'plany/kra_1.webp', kra_2: 'plany/kra_2.webp', kra_plaska_1: 'plany/kra_plaska_1.webp', kra_plaska_2: 'plany/kra_plaska_2.webp', kra_plaska_3: 'plany/kra_plaska_3.webp',
      skala_2: 'plany/skala_2.webp', luk_2: 'plany/luk_2.webp', babcia: 'plany/pingwin_babcia.webp', foka_maluch: 'plany/foka_maluch.webp',
      foka_glowa: 'plany/foka_glowa.webp', rybka: 'plany/rybka.webp', kajo_macha: 'plany/kajo_macha.webp',
      albatros_1: 'plany/albatros_1.webp', albatros_2: 'plany/albatros_2.webp'
    };
    /* 15.12 wieczor: partia 9 (rysunki, w nocy te same pliki) */
    for (const [k, n] of [['pingwin_idzie', 4], ['piskle_idzie', 2], ['pingwin_zjezdza', 2], ['foka_sunie', 2], ['wydrzyk_leci', 2], ['petrel_leci', 2], ['pochwodziob', 2], ['foka_przerebel', 2]])
      for (let q = 0; q < n; q++) assets[k + '_' + q] = 'plany/' + k + '_' + q + '.webp';
    assets.pingwin_wyskok = 'plany/pingwin_wyskok.webp';
    for (let k = 1; k <= 16; k++) assets['kajtek_rower_' + k] = 'plany/kajtek_rower_' + k + '.webp';   // R01, dzien i noc te same
    for (const k of NOWE) assets[k] = 'plany/' + k + '.webp';                                                  // 21.11: warianty od Codexa
    for (const p of PASY) assets[p[0]] = 'plany/' + p[0] + '.webp';                                           // 23.11: pasy przy horyzoncie (F33-F37)
    for (const w of PINGWINY) for (const v of ['przod', '34', 'bok']) assets['pingwin_' + w + '_' + v] = 'plany/pingwin_' + w + '_' + v + '.webp';
    if (noc) for (const k of NOC) assets[k] = assets[k].replace('plany/', 'plany/noc/');
    const swiat = {
      id: noc ? 'wyspa-kajo-2d5-noc' : 'wyspa-kajo-2d5',
      name: noc ? 'Lodowa wyspa Kajo nocą' : 'Lodowa wyspa Kajo',
      blurb: noc ? 'Ta sama wyspa pod zorzą polarną' : 'Dom Kajo: pingwiny, foki, jaskinia i lodowa góra',
      type: 'road', thumbZ: 46, stripe: 2, assets,
      /* kolory zapasowe, zanim wczytaja sie zdjecia; mgla = kolor dolnej krawedzi tla */
      sky: noc ? ['#86a9cf', '#c4d6e8'] : ['#6e9fd6', '#cfe0f2'], fog: noc ? '#9cb6d0' : '#d6deec', sun: false, clouds: false,
      ground: noc ? ['#a9b4c8', '#a4b0c4'] : ['#d6dce8', '#d0d7e4'], road: noc ? ['#98a6bd', '#93a1b9'] : ['#b9c3d3', '#b3bece'], edge: noc ? ['#8493ab', '#8a99b0'] : ['#a6b2c4', '#aab6c8'],
      layers: [
        /* jedno zdjecie, kafelkowane lustrzanie, lekko miekkie. Linia u stop gor jest na 80% wysokosci zdjecia w dzien i na 95% w nocy;
           stoi dokladnie na horyzoncie gry, a plaski snieg ze zdjecia chowa sie pod ziemia (inaczej horyzont wydawal sie za wysoko) */
        noc ? { img: 'tlo', h: 0.47, y: 0.022, par: 0.09, soft: 1.1 } : { img: 'tlo', h: 0.53, y: 0.104, par: 0.09, soft: 1.1 },
        { draw: (c, v, e) => pasy(v, swiat) },                                       // pasy skal i lodu przy horyzoncie (F33-F37)
        { draw: (c, v, e) => mgielka(c, e, noc) },
        { draw: (c, v, e) => albatrosy(c, v, e, swiat) }
      ],
      tex: { ground: { img: 'snieg', m: 7 }, road: { img: 'szlak', m: 5 }, water: { img: 'woda', m: 9, drift: 0.5 } },
      /* z gory: morze z krami miedzy horyzontem a koncem widocznej ziemi, splaszczone i za mgielka jak wszystko tak daleko */
      vista: { img: 'kraina', fit: 1.7, crop: [0.43, 1], haze: noc ? 0.6 : 0.72, sx: 1.8, fadeTop: 0.22, from: 4, full: 10, par: 0.14 },
      haze: { near: 0, pow: 0.7, max: 0.88, soft: 1.8, sharp: 12, blur: 130 },            // mgielka i lekkie rozmycie w glebi
      shadows: noc ? { x: 0.65, z: 0.45, a: 0.18, color: '10,22,45' } : { x: 0.65, z: 0.45, a: 0.3, color: '40,70,115' },   // slonce z lewej, troche zza plecow (21.11: z 0.9 -> 0.45, cienie mijanych gor szly w gore ekranu)
      water: { side: 1, from: shore, colors: ['#3a5676', '#36516f'], foam: '#eef6ff', fade: [60, 120] },   // daleka woda znika, widac morze z krainy (21.11)
      /* w jaskini lod na ziemi jest ciemniejszy; przy wejsciu i wyjsciu przechodzi w swiatlo dnia na 16 m, bez ostrej krawedzi */
      tint(z) { const zl = wrap(z), k = sm(Z.jaskinia[0] - 2, Z.jaskinia[0] + 14, zl) * (1 - sm(Z.jaskinia[1] - 16, Z.jaskinia[1] + 2, zl)); return k > 0.004 ? 'rgba(16,52,86,' + (0.4 * k).toFixed(3) + ')' : null; },
      shade, shadeColor: '8,24,44',
      overlay: noc ? { color: 'rgba(255,255,255,0.8)', vy: 0.04, vx: 0.01, size: 0.8 } : { color: 'rgba(255,255,255,0.75)', vy: 0.035, vx: 0.012, size: 0.7 },
      sound: dzwiek(noc),                                                         // 24.11: muzyka, tla stref, rowerek, mewy, foki, pingwiny, krople
      height, curve, place, dynamic, sprites,
      flats: true, avoid: true,
      /* 06.12.2026: slowa planszy do nauki liter i sylab (kolejnosc: znane imiona, potem nowe) i obrazki do nich.
         Nagrania: dzwieki/litery, sylaby, slowa, podpisy (glos Oli, ElevenLabs 4-6.12). Psy Tajga i Dolar: obrazki zamowione u Codexa. */
      /* 10.12.2026: pakiety nauki (silnik 10.12). Słowa = dotychczasowe 13 słów; Więcej słów = zwierzęta i miejsca wyspy
         (nagrania 10.12, wybór Jakuba). slowa = oba pakiety razem, dla starszego silnika bez pakietów. */
      pakiety: {
        podstawowy: { rodzaj: 'slowa', jezyk: 'pl', nazwa: 'Słowa', slowa: SLOWA_PODST },
        rozszerzony: { rodzaj: 'slowa', jezyk: 'pl', nazwa: 'Więcej słów', slowa: SLOWA_WIECEJ },
        /* 11.12.2026: pakiety Liczenie i Liczby (silnik 11.12, opis w ROZBUDOWA.md). Nagrania Oli 10.12 w dzwieki/liczenie i dzwieki/liczby.
           Grupy stoja po lewej (morze jest po prawej); pingwiny i domki nie w wiosce, foki nie przy kolonii, w jaskini bez liczenia. */
        liczenie: {
          rodzaj: 'liczenie', jezyk: 'pl', nazwa: 'Liczenie', strona: -1, bez: [[620, 780]],
          grupy: [
            { formy: ['PINGWIN', 'PINGWINY', 'PINGWINÓW'], r: 'm', sp: { t: 'pingwin', h: 1.1, v: 0 }, warianty: [{ pv: 0 }, { pv: 1 }, { pv: 2 }, { pv: 3 }, { pv: 4 }], off: 2.4, odstep: 3.6, h: 1.25, ikona: 'pingwin_przod', bez: [[320, 530]], ukryj: ['pingwin'] },
            { formy: ['FOKA', 'FOKI', 'FOK'], r: 'z', sp: { t: 'foka', k: 0.9 }, warianty: [{ v: 0 }, { v: 1 }, { v: 2 }], off: 3.0, odstep: 4.6, h: 0.8, ikona: 'foka', bez: [[1550, 1710]], ukryj: ['foka'] },
            { formy: ['DOMEK', 'DOMKI', 'DOMKÓW'], r: 'm', sp: { t: 'iglo', h: 1.15 }, off: 4.4, odstep: 7.5, h: 2.2, ikona: 'domek', bez: [[320, 530]], ukryj: ['iglo'] }
          ],
          koszyk: [{ formy: ['RYBA', 'RYBY', 'RYB'], r: 'z', img: 'rybka', h: 0.36, ikona: 'rybka' }],
          przelot: [{ formy: ['ALBATROS', 'ALBATROSY', 'ALBATROSÓW'], r: 'm', klatki: ['albatros_1', 'albatros_2'], ikona: 'albatros_1', szer: 0.34 }]
        },
        liczby: { rodzaj: 'liczby', jezyk: 'pl', nazwa: 'Liczby' }
      },
      slowa: SLOWA_PODST + '\n' + SLOWA_WIECEJ,
      obrazki: {
        KAJO: { img: 'kajo_macha', podpis: 'PINGWIN KAJO' },
        HUGO: { img: 'hugo', podpis: 'WIELORYB HUGO' },
        FOKA: { img: 'foka_2' },
        RYBA: { img: 'rybka' },
        TAJGA: { podpis: 'PIES TAJGA' },
        DOLAR: { podpis: 'PIES DOLAR' },
        PINGWIN: { img: 'pingwin_przod' },
        ALBATROS: { img: 'albatros_1' },
        DOMEK: { img: 'domek' },
        KRA: { img: 'kra_1' },
        'LÓD': { img: 'bryly' },
        'ŚNIEG': { img: 'zaspa' },
        'SKAŁA': { img: 'skala' },
        'GÓRA': { img: 'gora' },
        JASKINIA: { img: 'wejscie' }
      },
      /* Kajtek: blondyn w kasku. Kajo na rowerku zostaje w pliku: rider: { draw: kajoNaRowerku, top: 1.05 } */
      rider: { draw: kajtekNaRowerku, top: 1.2, hair: '#f2cd66', hair2: '#d6a840', helmet: '#e8475f', vents: '#ffd93d', shirt: '#3677df', stripe: '#ffffff', pants: '#2b3a5c', gloves: '#2b3a5c', frame: '#e8475f', outline: true },
      zones: Z, loop: LOOP
    };
    Rowerek.registerWorld(swiat);
  }
  wyspa(false);
  wyspa(true);
})();
