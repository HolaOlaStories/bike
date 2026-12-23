/* Swiat: Dzungla Eda (odcinek 2: Kajo i slon Ed), 2.5D: plany i karty, "dzungla-2d5".
   26.11 (Jakub): jedna wersja z pora dnia w trakcie jazdy: dzien -> zlota godzina -> czerwony zmierzch -> noc -> swit -> dzien.
   W nocy sciezke oswietlaja swietliki i fosforyzujace rosliny, Kajtkowi zapala sie lampka, a z zarosli, lian i drzew patrza swiecace oczy.
   26.11.2026: PROTOTYP. Trasa, strefy, zakrety, zwierzeta i zdarzenia sa gotowe, ale prawie wszystkie grafiki to zastepstwa
   rysowane w kodzie (sekcja ZASTEPSTWA na koncu pliku). Prawdziwe pliki bierze z planszy wyspy: Kajtek na rowerku, Kajo, Hugo, rybka.
   Gdy przyjdzie plik od Codexa: wrzuc go do plany/ i dopisz do GOTOWE ponizej; zastepstwo o tym kluczu zniknie.
   Plan planszy: dokument projektu claude/Rowerowa_Wyprawa_Dzungla_Plan_2026-11-26.md */
(function () {
  const R = Rowerek, g = R.g, RW = R.RW;
  const LOOP = 1800;                                    // dlugosc petli w metrach
  const wrap = (z) => ((z % LOOP) + LOOP) % LOOP;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const INK = '#2a2a3a';                                // kontur postaci, jak w character sheets

  /* pliki od Codexa, ktore juz leza w plany/: klucz -> nazwa pliku (np. palma_1: 'palma_1.webp'). Pusto = same zastepstwa */
  const GOTOWE = {                                      // 30.11: partia 4 dzungla, pierwsza dostawa (tlo = tlo_v3 zatwierdzone przez Jakuba)
    tlo: 'tlo.webp', tlo_zachod: 'tlo_zachod.webp', tlo_noc: 'tlo_noc.webp',
    pas_dzungla_1: 'pas_dzungla_1.webp', pas_dzungla_2: 'pas_dzungla_2.webp', pas_palmy: 'pas_palmy.webp', pas_bambus: 'pas_bambus.webp', pas_skaly: 'pas_skaly.webp',
    podloze: 'podloze.webp', sciezka: 'sciezka.webp', piasek: 'piasek.webp', bloto: 'bloto.webp',          // 30.11: dostawa 2 (60 plikow)
    woda: 'woda_niebieska.webp',                       // 30.11 wieczor (Jakub: woda blekitna, nie zielona): woda.jpg od Codexa przesunieta w odcieniu o 76 st., jasniejsza
    plaza_piasek: 'plaza_piasek.webp',                 // 01.12: cala plaza z piasku z kamieniami (partia 5; do 30.11 zastepstwo plaza_piasek_zast.jpg)
    klif: 'klif.webp', drzewo_galaz: 'drzewo_galaz.webp', nawis_1: 'nawis_1.webp', nawis_2: 'nawis_2.webp', skala_sciana_1: 'skala_sciana_1.webp', skala_sciana_2: 'skala_sciana_2.webp',
    luk_bambus_1: 'luk_bambus_1.webp', luk_bambus_2: 'luk_bambus_2.webp'
  };
  for (const k of ['olbrzym', 'drzewo', 'palma', 'bambus', 'krzak', 'zarosla', 'liany', 'nad', 'liany_nad', 'korona']) for (let n = 1; n <= 3; n++) GOTOWE[k + '_' + n] = k + '_' + n + '.webp';
  for (const k of ['ed', 'mama', 'a', 'b', 'tadzik']) for (let n = 0; n <= 2; n++) GOTOWE['slon_' + k + '_' + n] = 'slon_' + k + '_' + n + '.webp';
  GOTOWE.slon_maly_0 = 'slon_maly_0.webp'; GOTOWE.slon_maly_2 = 'slon_maly_2.webp';
  /* 01.12: partia 5 dzungla (68 plikow od Codexa, Jakub: "sprawdz i implementuj w grze"); korona_3.png = korona_3_v2 */
  for (const k of ['arekowa', 'banan', 'paproc_drzewiasta', 'palma_wachlarz', 'helikonia', 'monstera', 'trawa', 'drobne', 'paproc', 'kwiaty',
                   'skala', 'skala_plaza', 'bambus_mlody', 'las_sciana', 'swiecace']) for (let n = 1; n <= 3; n++) GOTOWE[k + '_' + n] = k + '_' + n + '.webp';
  for (let n = 1; n <= 3; n++) GOTOWE['swiecace_' + n + '_swiatlo'] = 'swiecace_' + n + '_swiatlo.webp';   // nocne swiatlo zrobione z dziennego zdjecia
  for (let n = 1; n <= 4; n++) GOTOWE['woda_spada_' + n] = 'woda_spada_' + n + '.webp';
  for (const k of ['langur', 'langur_wisi', 'makak_wisi', 'paw', 'paw_ogon', 'jelen_1', 'jelen_2']) GOTOWE[k] = k + '.webp';
  for (const k of ['ed', 'mama', 'a', 'b', 'tadzik']) for (let n = 0; n <= 1; n++) GOTOWE['slon_' + k + '_je_' + n] = 'slon_' + k + '_je_' + n + '.webp';
  /* 01.12 po poludniu: partia 6 (trzciny i rumowiska skalne wg zdjecia Jakuba, Jakub: "sprawdz i implementuj") */
  for (let n = 1; n <= 4; n++) { GOTOWE['trzcina_' + n] = 'trzcina_' + n + '.webp'; GOTOWE['rumowisko_' + n] = 'rumowisko_' + n + '.webp'; }
  for (let n = 1; n <= 2; n++) { GOTOWE['trzciny_pas_' + n] = 'trzciny_pas_' + n + '.webp'; GOTOWE['rumowisko_woda_' + n] = 'rumowisko_woda_' + n + '.webp'; }
  /* 01.12 wieczor: partia 7 (zwierzeta rysunkowe od Codexa, Jakub: "implementuj"), przyciete i w skali gry (narzedzia/grafiki/obrobka_partia07.py).
     Bez tych plikow zostaje to, co bylo: pyton, motyle, swietliki, oczy i ptaki na niebie rysowane w kodzie, nowych zwierzat nie ma */
  for (const k of ['pyton_wisi_0', 'pyton_wisi_1', 'pyton_spada_0', 'pyton_spada_1', 'pyton_lezy', 'pyton_pelza_0', 'pyton_pelza_1', 'gaur', 'gaur_je',
                   'tygrysiatko_bawi', 'tygrysiatko_spi', 'krokodyl_brzeg', 'krokodyl_oczy', 'lori', 'makak_lwi', 'mangusta_0', 'mangusta_1', 'sowa',
                   'papuga_leci_0', 'papuga_leci_1', 'papuga_leci_2', 'dziobo_leci_0', 'dziobo_leci_1', 'dziobo_siedzi', 'swietlik_0', 'swietlik_1',
                   'swietlik_ogon', 'wazka_0', 'wazka_1', 'wiewiorka_siedzi', 'wiewiorka_skacze', 'wydra_siedzi', 'wydra_mala', 'wydra_plywa',
                   'zaba_siedzi', 'zaba_skacze', 'zimorodek_siedzi', 'zimorodek_leci', 'zolw_0', 'zolw_1', 'cywetka', 'jezozwierz']) GOTOWE[k] = k + '.webp';
  for (let n = 1; n <= 3; n++) for (let f = 0; f <= 1; f++) GOTOWE['motyl_' + n + '_' + f] = 'motyl_' + n + '_' + f + '.webp';
  for (let n = 1; n <= 4; n++) GOTOWE['oczy_' + n + '_0'] = 'oczy_' + n + '_0.webp';
  /* 02.12: partia 8 (woda pod wodospadem od Codexa, narzedzia/grafiki/obrobka_partia08.py): zaslona, piana i piana_tafla z alfa
     zrobiona z czarnego tla. Bez tych plikow zostaja smugi i piana rysowane w kodzie */
  for (let n = 0; n <= 3; n++) { GOTOWE['kurtyna_wody_' + n] = 'kurtyna_wody_' + n + '.webp'; GOTOWE['piana_' + n] = 'piana_' + n + '.webp'; }
  GOTOWE.piana_tafla = 'piana_tafla.webp';   // oczy_N_1 (powieki) niepotrzebne: w nocnym swietle ciemny luk nic nie dodaje
  /* 15.12 wieczor: partia 9 (zwierzeta od Codexa, narzedzia/grafiki/obrobka_partia09.py): klatki chodu, biegu i skoku, zwierzeta w krzakach,
     ptaki. Bez tych plikow zostaje to, co bylo */
  for (const [k, n] of [['paw_idzie', 4], ['jelen_skok', 2], ['langur_biegnie', 4], ['gibon', 3], ['kur_bankiwa', 2], ['kura_bankiwa', 2], ['dzieciol', 2],
                        ['dudek', 2], ['czapla_leci', 2], ['wezojad_leci', 2], ['luskowiec', 2], ['papuga_siedzi', 2]]) for (let q = 0; q < n; q++) GOTOWE[k + '_' + q] = k + '_' + q + '.webp';
  for (const k of ['langur_skok', 'kurczak_bankiwa', 'czapla_stoi', 'nosorozec_stoi', 'nosorozec_je', 'tygrysiatko_zaglada', 'langur_zaglada', 'jelen_zaglada']) GOTOWE[k] = k + '.webp';
  /* 23.12: partia 10 (szary langur w roznych pozach siedzacych od Codexa, narzedzia/grafiki/obrobka_partia10.py). Bez tych plikow siedzi jak dotad */
  for (const k of ['przod', 'je', 'macha_0', 'macha_1', 'drapie', 'ogon', 'oglada', 'klaszcze_0', 'klaszcze_1', 'spi']) GOTOWE['langur_' + k] = 'langur_' + k + '.webp';
  const GESTOSC = 1;                                   // gestosc dzungli (27.11): 1 = jak teraz; gdyby gra zwalniala na laptopie, np. 0.7
  const WYSPA = '../wyspa-kajo-2d5/plany/';             // wspolne z wyspa: Kajtek, Kajo, Hugo, rybka

  /* strefy trasy [od, do] w metrach petli */
  const Z = { start: [0, 130], sciezka: [130, 430], slonie: [430, 640], plaza: [655, 775], bambusy: [800, 1070],
              wodospad: [1130, 1460], kurtyna: [1372, 1410], powrot: [1460, 1800], kaluze: [1530, 1660] };
  const inZ = (zl, k) => zl >= Z[k][0] && zl < Z[k][1];
  const strefa = (k, p, zl) => sm(Z[k][0] - p, Z[k][0], zl) * (1 - sm(Z[k][1], Z[k][1] + p, zl));   // 0..1, wejscie i wyjscie na p metrach
  const PYTON_Z = 600, WODOSPAD_Z = 1373, HUGO_Z = 752;
  /* 08.12 (Jakub: wodospad sie rozjezdzal, uciekal do srodka ekranu, a duzy w oddali znikal): wodospad stoi tuz za wejsciem pod nawis
     (bylo 1398 i 24,2 m w prawo), lewy brzeg wody na brzegu jeziora przy sciezce, wiec zaslony wody przy sciezce sa jego dalszym ciagiem.
     Zdjecie klif.png 4:3, 30 m wysokosci, czyli 40 m szerokosci; woda zaczyna sie ok. 25% szerokosci od lewej. */
  const KLIF_W = 40, WODA_LEWA = 2.5, KLIF_OFF = WODA_LEWA + KLIF_W * 0.25;

  /* ---------- pora dnia (26.11 Jakub): dzien -> zlota godzina -> czerwony zmierzch -> noc -> swit -> dzien ----------
     Liczona po przejechanej drodze, nie po metrze petli, wiec noc za kazdym okrazeniem wypada w innym miejscu trasy.
     Rowerek.jump(800) pokazuje noc, jump(330) zlota godzine. DOBA = dlugosc calego cyklu w metrach.
     15.12 (Jakub: noc zapada za pozno, Kajtek ciagle pyta, kiedy bedzie noc): cykl 1700 m zamiast 3000 m; zachod od 200 m,
     pelna noc od 620 m (ok. 3 min przy 12 km/h) do 1220 m, swit, dzien od 1560 m.
     Klatki: d = metr cyklu; nak = zaciemnienie [r, g, b, alfa]; gr = [srodek, brzeg] ekranu; niebo = [krycie zachodu, krycie nocy];
     cien = [x, z, alfa, r, g, b]; mgla = [r, g, b]; mg = mgielka nad horyzontem [r, g, b, alfa]; noc = swiatla (swietliki, rosliny, oczy,
     lampka); dz = dzien (motyle, ptaki); hz = [odleglosc w m, przy ktorej mgla jest najgestsza, najwieksza gestosc] (01.12: noca ciemna
     mgla zamyka swiat juz po kilkudziesieciu metrach, kolor mgly = kolor nieba nad horyzontem, wiec dalekie zdjecia nie odstaja od tla).
     Miedzy klatkami plynnie. */
  const DOBA = 1700;
  const DZIEN = { nak: [0, 0, 0, 0], gr: [1, 1], niebo: [0, 0], cien: [0.65, 0.45, 0.46, 26, 40, 14], mgla: [154, 174, 156], mg: [214, 224, 206, 0.66], noc: 0, dz: 1, hz: [230, 0.88] };
  const NOCK = { nak: [5, 9, 24, 0.86], gr: [0.86, 1], niebo: [1, 1], cien: [0.65, 0.45, 0, 8, 10, 30], mgla: [12, 25, 36], mg: [18, 32, 46, 0.5], noc: 1, dz: 0, hz: [110, 0.97] };
  const KLATKI = [
    Object.assign({ d: 0 }, DZIEN), Object.assign({ d: 200 }, DZIEN),
    { d: 340, nak: [150, 72, 12, 0.24], gr: [1, 1], niebo: [1, 0], cien: [1.5, 0.8, 0.5, 66, 34, 12], mgla: [214, 176, 132], mg: [250, 206, 150, 0.6], noc: 0, dz: 0.6, hz: [230, 0.88] },        // zlota godzina
    { d: 480, nak: [100, 22, 40, 0.45], gr: [0.96, 1], niebo: [1, 0.35], cien: [1.9, 1.0, 0.26, 60, 20, 30], mgla: [104, 66, 70], mg: [170, 104, 100, 0.5], noc: 0.35, dz: 0.2, hz: [150, 0.92] },   // czerwony zmierzch
    Object.assign({ d: 620 }, NOCK), Object.assign({ d: 1220 }, NOCK),
    { d: 1420, nak: [70, 50, 90, 0.32], gr: [1, 1], niebo: [0.7, 0], cien: [1.2, 0.8, 0.32, 50, 40, 70], mgla: [200, 186, 196], mg: [225, 200, 215, 0.6], noc: 0.15, dz: 0.5, hz: [200, 0.9] },     // swit
    Object.assign({ d: 1560 }, DZIEN), Object.assign({ d: DOBA }, DZIEN)
  ];
  const mieszaj = (a, b, t) => Array.isArray(a) ? a.map((x, k) => x + (b[k] - x) * t) : a + (b - a) * t;
  const SW = { z: NaN, noc: 0, dz: 1 };                 // swiatlo biezacej klatki
  function swiatlo(z) {
    if (z === SW.z && R.devPora === SW.dp) return SW;
    const d = R.devPora != null ? R.devPora : ((z % DOBA) + DOBA) % DOBA;   // devPora: suwak pory dnia w panelu deweloperskim (klawisz `)
    let k = 1; while (k < KLATKI.length - 1 && KLATKI[k].d <= d) k++;
    const A = KLATKI[k - 1], B = KLATKI[k], t = sm(A.d, B.d, d);
    for (const q of ['nak', 'gr', 'niebo', 'cien', 'mgla', 'mg', 'noc', 'dz', 'hz']) SW[q] = mieszaj(A[q], B[q], t);
    SW.z = z; SW.dp = R.devPora;
    /* zaciemnienie miejsca (las bambusowy, pod wodospadem) i pory dnia laczone w jedno, osobno na srodku i na brzegu ekranu */
    const zl = wrap(z), m = Z.kurtyna, ap = 0.34 * sm(m[0] - 2, m[0] + 14, zl) * (1 - sm(m[1] - 14, m[1] + 2, zl)) + 0.16 * strefa('bambusy', 30, zl);
    const at = SW.nak[3], lacz = (a1, a2) => 1 - (1 - a1) * (1 - a2);
    const ac = lacz(ap * 0.32, at * SW.gr[0]), ae = lacz(ap * 0.78, at * SW.gr[1]);
    const w2 = at * SW.gr[1], w1 = ap * 0.78 * (1 - w2), ws = w1 + w2 || 1;
    SW.kolor = [10, 26, 24].map((x, q) => Math.round((x * w1 + SW.nak[q] * w2) / ws)).join(',');
    SW.k = ae; SW.grad = [ae > 0.001 ? ac / ae : 1, 1];
    return SW;
  }
  /* swiatla: miekkie kropki malowane raz i rysowane trybem 'lighter' (nad zaciemnieniem, silnik: T.glow i fn.glow) */
  const KROPKI = {};
  function kropka(rgb, bialy) {                         // bialy: biale jadro (oczy, swietliki); bez niego kolorowa kulka (straczki)
    const key = rgb + (bialy === false ? '|k' : '');
    if (KROPKI[key]) return KROPKI[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, bialy === false ? 'rgba(' + rgb + ',1)' : 'rgba(255,255,255,1)'); gr.addColorStop(0.16, 'rgba(' + rgb + ',0.95)'); gr.addColorStop(0.45, 'rgba(' + rgb + ',0.32)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return (KROPKI[key] = cv);
  }
  /* 23.12 (Jakub: pionowe kreski w grafice wody): paski po 12 cm rysowane jeden przy drugim nachodzily na siebie i kazdy styk swiecil
     jasniejsza kreska. Teraz kazda klatka zaslony i piany jest raz zlozona w calosc (kafle wzoru + miekkie brzegi) i rysowana jednym
     kawalkiem. Skladaja sie po jednej na klatke zaraz po wczytaniu planszy (wodaGrzej), wiec wjazd pod wodospad nic nie liczy. */
  const WODA = new WeakMap(), RYSUJ = typeof CanvasRenderingContext2D === 'function' ? CanvasRenderingContext2D.prototype.drawImage : null;
  function wodaKarta(im, klucz, szer, wys, tw, sx0, fade, pxm) {
    let m = WODA.get(im); if (!m) WODA.set(im, m = {});
    if (m[klucz]) return m[klucz];
    const w = Math.round(szer * pxm), h = Math.round(wys * pxm), kw = Math.round(tw * pxm);
    const cv = R.plotno ? R.plotno(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }), x = cv.getContext('2d'); x.imageSmoothingQuality = 'high';
    for (let X = -Math.round((sx0 % tw) * pxm); X < w; X += kw) x.drawImage(im, X, 0, kw, h);
    const gr = x.createLinearGradient(0, 0, w, 0), f = Math.min(0.5, fade / szer);
    for (let k = 0; k <= 10; k++) { const t = k / 10, a = t * t * (3 - 2 * t); gr.addColorStop(f * t, 'rgba(0,0,0,' + a.toFixed(4) + ')'); }
    for (let k = 10; k >= 0; k--) { const t = k / 10, a = t * t * (3 - 2 * t); gr.addColorStop(1 - f * t, 'rgba(0,0,0,' + a.toFixed(4) + ')'); }
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = gr; x.fillRect(0, 0, w, h);
    return (m[klucz] = R.gotowe ? R.gotowe(cv) : cv);
  }
  /* wymiary: wejscie 8,5 x 5,1 m (3 kafle), boczne zaslony 3,3 x 6,2 m w 3 przesunieciach; piana 8 m wzoru w 4 przesunieciach */
  const zaslonaKarta = (im, wej, j) => wej ? wodaKarta(im, 'we', 8.5, 5.1, 8.5 / 3, 0, 1.1, 150) : wodaKarta(im, 'b' + j, 3.3, 6.2, 3.3, j * 0.37 * 3.3, 1.32, 170);
  const pianaKarta = (im, wej, j) => wej ? wodaKarta(im, 'pw', 9.3, 1.3, 8, 0, 1.1, 150) : wodaKarta(im, 'p' + j, 4.1, 1.8, 8, (j * 3) % 8, 1.1, 150);
  let wodaN = 0;
  function wodaGrzej(T) {
    const im0 = R.img(T, 'kurtyna_wody_0'); if (!im0 || im0.__zast || !R.img(T, 'piana_3')) return;
    if (!(WODA.get(im0) || {}).we) wodaN = 0;
    if (wodaN >= 36) return;
    const n = wodaN++, a = n % 4, t = Math.floor(n / 4);   // t: 0 wejscie, 1-3 boczne, 4 piana wejscia, 5-8 piana boczna
    const im = R.img(T, (t < 4 ? 'kurtyna_wody_' : 'piana_') + a); if (!im) return;
    if (t < 4) zaslonaKarta(im, t === 0, t - 1); else pianaKarta(im, t === 4, t - 5);
  }
  /* zaslona wody z 4 klatek (8 na sekunde, przenikanie) i piana u stop (5 na sekunde); false = brak plikow, rysuj po staremu */
  function kurtynaFoto(c, sp, time, T) {
    const k0 = R.img(T, 'kurtyna_wody_0'); if (!k0 || k0.__zast) return false;
    const seg = sp.seg || 0, wejscie = sp.szer > 5, a0 = c.globalAlpha, H = sp.h, od = odl(c); if (od > 80) return true;
    /* z daleka 12 bocznych zaslon stoi jedna za druga i dodawaly sie do jasnego bloku: dalsze sa coraz slabsze */
    const A = a0 * (0.8 - 0.48 * SW.noc) * (wejscie ? 0.75 : 1 - 0.85 * sm(10, 30, od)), W2 = sp.szer / 2, sk = 0.95 * c.canvas.height / od;   // noca woda ledwo widoczna
    const rys = (im, x, y, w, h, al) => { if (al < 0.004) return; c.globalAlpha = al; RYSUJ.call(c, R.mip ? R.mip(im, w * sk) : im, x, y, w, h); };
    const u = time * 8 + seg * 1.3, a = Math.floor(u) % 4, t = u - Math.floor(u), j = ((seg - 1) % 3 + 3) % 3;
    const f1 = R.img(T, 'kurtyna_wody_' + a), f2 = R.img(T, 'kurtyna_wody_' + (a + 1) % 4);
    if (f1) rys(zaslonaKarta(f1, wejscie, j), -W2, -H, 2 * W2, H, A * Math.min(1, 1.6 * (1 - t)));
    if (f2) rys(zaslonaKarta(f2, wejscie, j), -W2, -H, 2 * W2, H, A * Math.min(1, 1.6 * t));
    const p0 = R.img(T, 'piana_0');
    if (p0 && !p0.__zast) {                           // piana: obraz 8 m x 2 m; kolejne karty co 3 m biora dalszy kawalek tego samego pasa
      const v = time * 5 + seg * 0.7, b = Math.floor(v) % 4, q = v - Math.floor(v), PW = W2 + 0.4, ph = wejscie ? 1.3 : 1.8, pa = A * (wejscie ? 0.6 : 0.85), jp = seg % 4;
      const g1 = R.img(T, 'piana_' + b), g2 = R.img(T, 'piana_' + (b + 1) % 4);
      if (g1) rys(pianaKarta(g1, wejscie, jp), -PW, -ph * 0.82, 2 * PW, ph, pa * Math.min(1, 1.6 * (1 - q)));
      if (g2) rys(pianaKarta(g2, wejscie, jp), -PW, -ph * 0.82, 2 * PW, ph, pa * Math.min(1, 1.6 * q));
    }
    c.globalAlpha = a0;
    return true;
  }
  function swiec(c, rgb, x, y, r, a, sy, bialy) {       // kropka swiatla o promieniu r metrow (najmniej 2 px); sy splaszcza (poswiata na ziemi)
    if (a < 0.01) return;
    const s = Math.abs(c.getTransform().a) || 1, rr = Math.max(r, 2 / s), ky = sy || 1;
    c.globalAlpha = Math.min(1, a); c.drawImage(kropka(rgb, bialy), x - rr, y - rr * ky, 2 * rr, 2 * rr * ky);
  }
  /* jak daleko (w metrach) jest miejsce, w ktorym rysujemy: daleko swiatla gasna, inaczej przy horyzoncie migocze pas drobnych kropek */
  const odl = (c) => R.odl || 0.95 * c.canvas.height / (Math.abs(c.getTransform().a) || 1);   // R.odl: silnik zna odleglosc rysowanej karty (23.12)
  swiatlo(0);                                           // niebo i Kajtek maja swiatlo, zanim pierwszy raz ruszy dynamic
  const KOL = { cyjan: '110,255,230', ziel: '160,255,120', fiolet: '200,150,255', roz: '255,140,220', zolty: '255,232,120', bursztyn: '255,176,60', czerw: '255,90,60' };

  /* zakrety: [od, do, krzywizna (+ w prawo, - w lewo), co zaslania widok po wewnetrznej stronie] */
  const BENDS = [
    [150, 205, 0.011, 'krzak'],                         // waska sciezka: zielone sciany z obu stron
    [228, 280, -0.012, 'drzewo'],
    [300, 345, 0.010, 'krzak'],
    [368, 415, -0.013, 'skala'],
    [450, 500, 0.008, 'krzak'],                         // za krzakami czeka stado
    [520, 555, -0.005, null],                           // prosto pod drzewo z pytonem: stado i galaz widac z daleka
    [640, 680, 0.006, null],                            // lekko w prawo, do otwarcia na plaze
    [785, 835, -0.012, 'krzak'],
    [860, 910, 0.012, 'bambus'],                        // las bambusowy
    [940, 990, -0.012, 'bambus'],
    [1015, 1062, 0.011, 'bambus'],
    [1090, 1135, -0.011, 'skala'],                      // za skala otwiera sie jezioro z wodospadem
    [1180, 1240, 0.005, null],                          // brzeg jeziora
    [1290, 1345, 0.007, null],                          // w prawo: wodospad zostaje przed Kajtkiem az do nawisu
    [1445, 1500, 0.012, 'skala'],
    [1560, 1610, -0.011, 'krzak'],
    [1650, 1700, 0.012, 'drzewo'],
    [1730, 1778, -0.010, 'krzak']
  ];
  function curve(z) {
    const zl = wrap(z); let c = 0;
    for (const b of BENDS) c += b[2] * (sm(b[0] - 10, b[0] + 10, zl) - sm(b[1] - 10, b[1] + 10, zl));
    return c;
  }
  /* teren: lagodne fale, plasko na starcie, przy plazy i nad jeziorem; jezioro lezy na polce 2 m wyzej */
  function height(z) {
    const zl = wrap(z);
    const flat = clamp((1 - sm(100, 150, zl)) + sm(LOOP - 60, LOOP, zl) + strefa('plaza', 25, zl) + strefa('wodospad', 30, zl), 0, 1);
    const fale = (0.55 * Math.sin(zl / 41) + 0.3 * Math.sin(zl / 19 + 1)) * (1 - flat);
    return fale + 2.2 * sm(1040, 1120, zl) * (1 - sm(1470, 1560, zl)) - 0.8 * strefa('plaza', 30, zl);
  }
  /* woda po prawej: morze w otwarciu na plaze, jezioro pod wodospadem. Gdzie indziej brzeg daleko poza ekranem */
  const DAL = 2000;
  const SHORE = [[0, DAL], [630, DAL], [655, 60], [672, 13], [752, 13], [772, 60], [800, DAL], [1110, DAL], [1135, 60], [1160, 9],
                 [1365, 9], [1373, 2.3], [1409, 2.3], [1420, 9], [1440, 9], [1462, 60], [1490, DAL], [1800, DAL]];
  const WEJSCIE = [[1371, 'zarosla', -8.6, 5.2, 0, 1], [1371, 'zarosla', -13.5, 5.8, 1, -1], [1370, 'skala', -7.6, 1.9, 0, 1], [1369, 'paprocDrzewiasta', -10.4, 4.4, 1, 1], [1368, 'paproc', -6.6, 1.1, 2, 1],
    [1367, 'zarosla', -17, 5, 2, 1], [1366, 'monstera', -9, 1.5, 0, 1], [1365, 'banan', -13, 4.2, 1, 1], [1372, 'drzewo', -17, 13, 1, 1], [1374, 'drzewo', -11.5, 12, 0, -1]];
  function shore(z) {
    const zl = wrap(z);
    for (let k = 1; k < SHORE.length; k++) if (zl <= SHORE[k][0]) { const a = SHORE[k - 1], b = SHORE[k]; return a[1] + (b[1] - a[1]) * sm(a[0], b[0], zl); }
    return DAL;
  }
  /* 30.11 wieczor (Jakub: zamiast plam piasku cala plaza z piasku z kamieniami): od skraju sciezki do wody lezy drugie podloze.
     Wejscie i wyjscie z plazy po skosie na 25 m, poza plaza daleko za woda (czyli nigdzie). */
  function plazaOd(z) {
    const zl = wrap(z), k = sm(Z.plaza[0] - 10, Z.plaza[0] + 15, zl) * (1 - sm(Z.plaza[1] - 15, Z.plaza[1] + 10, zl));
    return k < 0.002 ? 1e4 : RW + 0.5 + (1 - k) * 40;
  }

  /* ---------- pomocnicze do rysowania kart (jak na wyspie) ---------- */
  function outline(c, w) { c.lineWidth = w || 0.022; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function eye(c, x, y, r) { c.fillStyle = '#16161e'; g.circle(c, x, y, r); c.fillStyle = '#fff'; g.circle(c, x + r * 0.3, y - r * 0.35, r * 0.34); }
  function kolejnosc(sp, n, len) {
    const s0 = (sp.v || 0) % n, out = [];
    for (let j = 0; j < n; j++) out.push((s0 + j) % n);
    for (let j = n; j < len; j++) out.push(j);
    return out;
  }
  function zaslona(keys, n) {                           // wewnetrzna krawedz karty stoi przy trasie, reszta wchodzi w luk zakretu
    n = n || 1;
    return function (c, sp, time, T) {
      let im = null; for (const q of kolejnosc(sp, n, keys.length)) { im = R.img(T, keys[q]); if (im) break; }
      if (!im) return;
      const h = sp.h, w = h * im.width / im.height, f = sp.face || 1, inner = sp.side > 0 ? 0 : -w;
      R.shadow(c, im, f > 0 ? inner : -inner - w, -h * 0.97, w, h, f < 0);
      c.save(); c.scale(f, 1);
      c.drawImage(im, f > 0 ? inner : -inner - w, -h * 0.97, w, h);
      c.restore();
    };
  }
  function stopa(c, rx, a) {
    if (R.pass) return;
    const op = c.globalCompositeOperation; if (R.shadowUnder) c.globalCompositeOperation = 'destination-over';   // 01.12: pod dalszymi roslinami
    c.fillStyle = 'rgba(28,40,14,' + (a || 0.22) + ')'; g.ell(c, 0, 0, rx, rx * 0.2); c.globalCompositeOperation = op;
  }
  /* 30.11 wieczor (Jakub: drzewa wisza w powietrzu, brakuje cieni): miekka ciemna plama na ziemi pod podstawa drzewa, krzewu, slonia.
     rx: polowa szerokosci w metrach, rz: polowa glebokosci na ziemi (perspektywa splaszcza ja wg odleglosci), a: krycie */
  let PLAMA = null;
  function plama(c, rx, rz, a, x0) {
    if (!PLAMA) {
      if (typeof document === 'undefined') return;
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const x = cv.getContext('2d');
      x.translate(64, 32); x.scale(1, 0.5);
      const gr = x.createRadialGradient(0, 0, 0, 0, 0, 64);
      gr.addColorStop(0, 'rgba(12,20,6,1)'); gr.addColorStop(0.5, 'rgba(12,20,6,0.72)'); gr.addColorStop(1, 'rgba(12,20,6,0)');
      x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 64, 0, Math.PI * 2); x.fill(); PLAMA = cv;
    }
    if (R.pass) return;                                 // maska swiatel (silnik 01.12): plama na ziemi niczego nie zaslania
    const od = odlC(c); if (od > 65) return;            // 23.12: dalej plama ma mniej niz piksel wysokosci
    const hh = Math.max(0.03, rz * 1.6 / Math.max(2, od)), ga = c.globalAlpha, op = c.globalCompositeOperation;
    /* 01.12 (Jakub: smugi cieni wychodza przed rosliny): plama idzie pod to, co juz narysowane (dalsze rosliny), blizsze ja zaslonia */
    if (R.shadowUnder) c.globalCompositeOperation = 'destination-over';
    c.globalAlpha = ga * a * (1 - 0.45 * SW.noc);
    c.drawImage(PLAMA, (x0 || 0) - rx, -hh, 2 * rx, 2 * hh);
    c.globalAlpha = ga; c.globalCompositeOperation = op;
  }
  /* o.sinks: osobny dolny margines dla kazdego pliku; o.kh: mnoznik wysokosci dla kazdego pliku (np. plaska skala nizsza niz glaz) */
  function wariant(keys, o) {
    const cards = keys.map((k, q) => R.card(k, o && o.sinks ? Object.assign({}, o, { sink: o.sinks[q] }) : o)), pl = o && o.pl, kh = o && o.kh;
    const fn = function (c, sp, time, T) {
      const n = keys.length, s0 = (sp.v || 0) % n;
      for (let j = 0; j < n; j++) {
        const q = (s0 + j) % n, im = R.img(T, keys[q]); if (!im) continue;
        const h0 = sp.h; if (kh && !im.__zast) sp.h = (h0 || 2) * kh[q];
        if (pl) { const w = (sp.h || 2) * im.width / im.height, rx = pl[0] < 0 ? -pl[0] * (sp.h || 2) : pl[0] * w; plama(c, rx, rx * pl[1], pl[2]); }
        cards[q](c, sp, time, T); sp.h = h0; return;
      }
    };
    /* 23.12: te same liczby dla silnika, zeby mogl pominac karte schowana za blizszymi (pole karta, patrz przeslon w silniku) */
    if (cards[0] && cards[0].karta) fn.karta = (sp, T, od, K) => {
      const n = keys.length, s0 = (sp.v || 0) % n;
      for (let j = 0; j < n; j++) { const q = (s0 + j) % n, im = R.img(T, keys[q]); if (im) { cards[q].karta(sp, T, od, K, kh && !im.__zast ? (sp.h || 2) * kh[q] : 0); K.pl = pl || null; return true; } }
      return false;
    };
    return fn;
  }
  const trzy = (k) => [k + '_1', k + '_2', k + '_3'];
  const RUM = [1, 2, 3].map((n) => R.card('skala_plaza_' + n, { sink: 0.06 }));
  const RUM6 = [1, 2, 3, 4].map((n) => R.card('rumowisko_' + n, { sink: 0.012 }));
  const RUM6_H = [3.0, 4.3, 3.0, 3.6], TRZ_H = [2.3, 1.8, 0.85, 1.5];   // wysokosc w metrach wg zamowienia: rumowisko_1-4, trzcina_1-4
  function ukladRumowiska(c0, S) {                      // [{ x, y, h, v, face, pl }] od tylu do przodu
    const r = los(Math.round(c0 * 1e6) + 17), n = 5 + Math.floor(r() * 5), out = [];
    for (let k = 0; k < n; k++) {
      const duzy = k < 2 + (n > 7 ? 1 : 0), t = k / (n - 1);
      const h = S * (duzy ? 0.7 + r() * 0.3 : 0.16 + r() * 0.42 * (1 - 0.5 * t));
      out.push({ x: (r() - 0.5) * S * (duzy ? 1.5 : 3.2), y: duzy ? -r() * 0.1 * S : t * 0.05 * S, h, v: Math.floor(r() * 3), face: r() < 0.5 ? -1 : 1, pl: duzy });
    }
    return out;
  }
  function obrazKarty(T, keys, sp) { const n = keys.length, s0 = (sp.v || 0) % n; for (let j = 0; j < n; j++) { const im = R.img(T, keys[(s0 + j) % n]); if (im) return im; } return null; }
  function male(keys, sink, daleko) {                   // drobne rosliny: bez cienia i rysowane tylko blisko (dalej i tak ich nie widac)
    const cards = keys.map((k) => R.card(k, { sink, shadow: false }));
    const fn = function (c, sp, time, T) {
      if (odlC(c) > daleko) return;
      const n = keys.length, s0 = (sp.v || 0) % n;
      for (let j = 0; j < n; j++) { const q = (s0 + j) % n; if (R.img(T, keys[q])) return cards[q](c, sp, time, T); }
    };
    if (cards[0].karta) fn.karta = (sp, T, od, K) => {
      if (od > daleko) return false;
      const n = keys.length, s0 = (sp.v || 0) % n;
      for (let j = 0; j < n; j++) { const q = (s0 + j) % n; if (R.img(T, keys[q])) return cards[q].karta(sp, T, od, K); }
      return false;
    };
    return fn;
  }
  const odlC = (c) => R.odl || 0.95 * c.canvas.height / (Math.abs(c.getTransform().a) || 1);
  function zasieg(fn, metry) {
    const f = function (c, sp, time, T) { if (odlC(c) <= metry) return fn(c, sp, time, T); };
    if (fn.karta) f.karta = (sp, T, od, K) => od <= metry && fn.karta(sp, T, od, K);
    return f;
  }
  /* postac z rysunku, ktory patrzy w LEWO; f = 1 odwraca ja w prawo. ox: gdzie w szerokosci rysunku stoi punkt (0, 0) */
  function postac(c, im, w, h, ox, f, sink) {
    const x0 = -w * ox, y0 = -h * (1 - (sink || 0));
    R.shadow(c, im, x0, y0, w, h, f > 0);
    c.save(); if (f > 0) c.scale(-1, 1); c.drawImage(im, x0, y0, w, h); c.restore();
  }
  /* rysunki zastepstw maja 100 px na metr; prawdziwe pliki dostana wysokosc z tabeli skali */
  const PXM = 100, SKALA = { slon_ed: 3.2, slon_mama: 2.75, slon_a: 2.85, slon_b: 2.6, slon_tadzik: 2.0, slon_maly: 1.3, langur: 0.75, langur_wisi: 1.15, makak_wisi: 1.0, paw: 1.1, paw_ogon: 2.05, jelen_1: 1.45, jelen_2: 1.1, swiecace: 0.6 };
  /* 01.12: rysunki zwierzat od Codexa przyciete do postaci. OX_POST: gdzie w szerokosci rysunku stoja stopy (srodek dolnych 6% sylwetki),
     HX_WISI: gdzie u gory jest reka trzymajaca liane. paw_ogon 2,05 m: ten sam ptak i ta sama skala co paw (1,1 m bez ogona) */
  const WODA_KADR = [0.2048, 0.2448, 0.6384, 0.6888];   // klatki woda_spada: [x, y, szerokosc, wysokosc] jako ulamki kadru klif.png
  const OX_POST = { langur: 0.314, paw: 0.273, paw_ogon: 0.415, jelen_1: 0.593, jelen_2: 0.605 }, HX_WISI = { langur_wisi: 0.463, makak_wisi: 0.559 };
  /* 30.11: rysunki slonii od Codexa, wspolny kadr trzech poz; wysokosc kadru w metrach tak, zeby w pozie 0 postac miala wysokosc z SKALA,
     OX = gdzie w szerokosci kadru stoja nogi (srodek miedzy przednimi i tylnymi) */
  const SKALA_PLIK = { slon_ed: 3.40, slon_mama: 2.96, slon_a: 3.09, slon_b: 2.74, slon_tadzik: 2.05, slon_maly: 1.36 };
  const OX_SLON = { ed: 0.657, mama: 0.528, a: 0.54, b: 0.637, tadzik: 0.651, maly: 0.652 };
  function wys(im, k) { if (im.__zast) return im.height / PXM; const b = k.replace(/_\d$/, ''); return SKALA_PLIK[b] || SKALA_PLIK[k] || SKALA[b] || SKALA[k] || 1; }
  /* 01.12 wieczor, partia 7 (partia07_meta.json): H7 = wysokosc pliku w metrach, OX7 = gdzie w szerokosci rysunku stoja stopy. Skala wg zamowienia:
     gaur 2,15 m, tygrysiatko 0,6 m, krokodyl 3,5 m dlugosci, wydra 0,75 m, sowa 0,5 m, lori 0,34 m, makak 0,6 m, mangusta 0,55 m z ogonem,
     wiewiorka olbrzymia 0,95 m w skoku, zaba 0,14 m, zimorodek 0,25 m, zolw 0,38 m, cywetka 0,85 m, jezozwierz 0,75 m, dzioborozec 1,1 m */
  const H7 = { gaur: 2.196, gaur_je: 2.196, tygrysiatko_bawi: 0.613, tygrysiatko_spi: 0.387, krokodyl_brzeg: 0.786, krokodyl_oczy: 0.338, lori: 0.348,
    makak_lwi: 0.613, mangusta_0: 0.203, mangusta_1: 0.203, dziobo_siedzi: 0.743, dziobo_leci_0: 1.13, dziobo_leci_1: 1.13, sowa: 0.511,
    wiewiorka_skacze: 0.307, wiewiorka_siedzi: 0.52, wydra_siedzi: 0.767, wydra_mala: 0.384, wydra_plywa: 0.252, zaba_siedzi: 0.127, zaba_skacze: 0.117,
    zimorodek_siedzi: 0.256, zimorodek_leci: 0.282, zolw_0: 0.193, zolw_1: 0.193, cywetka: 0.346, jezozwierz: 0.615, swietlik: 0.0755, wazka: 0.108,
    motyl_1: 0.146, motyl_2: 0.125, motyl_3: 0.107 };
  /* 01.12 wieczor (kadry z gry): w prawdziwej skali male zwierzeta znikaly w zieleni (zolw 0,2 m wys. na 10 m to kilka pikseli). Jak Kajo (1 m
     zamiast 0,6 m) sa w grze wieksze; POW7 = mnoznik wielkosci, 1 = skala z zamowienia */
  const POW7 = { zolw: 1.8, zaba: 2, wiewiorka: 1.4, makak: 1.3, cywetka: 1.4, jezozwierz: 1.3, lori: 1.6, sowa: 1.4, tygrysiatko: 1.5, wydra: 1.3,
    zimorodek: 1.8, mangusta: 1.6, motyl: 1.3, swietlik: 1.5, wazka: 1.6 };
  for (const k in H7) H7[k] *= POW7[k.split('_')[0]] || 1;
  const OX7 = { gaur: 0.609, gaur_je: 0.609, tygrysiatko_bawi: 0.621, tygrysiatko_spi: 0.531, lori: 0.529, makak_lwi: 0.415, dziobo_siedzi: 0.645, sowa: 0.496,
    wiewiorka_siedzi: 0.307, wydra_siedzi: 0.534, wydra_mala: 0.56, zaba_siedzi: 0.539, zimorodek_siedzi: 0.444, zolw_0: 0.625, zolw_1: 0.625, cywetka: 0.476, jezozwierz: 0.474 };
  /* pyton: wysokosc klatek w metrach przy grubosci ciala 0,27 m (wisi ma 2,6 m szerokosci); galaz = wewnetrzny szczyt lukow (ulamek wysokosci od gory),
     glowaX = glowa w wisi, spada0X = glowa w spada_0 (ulamki szerokosci) */
  const PY7 = { wisi: 1.335, galaz: 0.253, glowaX: 0.828, spada0: 3.085, spada0X: 0.483, spada1: 1.681, lezy: 0.592, pelza: 0.934 };
  const OCZY7 = [null, [0.549, 0.491], [0.564, 0.485], [0.529, 0.492], [0.591, 0.492]];   // oczy_N_0: odstep srodkow oczu i ich wysokosc (ulamki pliku)
  const SKALA7 = { 1: [0.491, 0.022], 3: [0.594, 0.024] };                                // skala_1 i skala_3: gdzie na wierzchu siada ptak (x, y od gory)
  const SWIETLIK7 = [0.767, 0.713];                                                      // srodek swiecacego odwloka w pliku swietlik_1
  /* zwierze z partii 7 stojace na ziemi: plik k, stopy w (0, 0); o.st = polowa szerokosci plamy cienia (ulamek szerokosci, 0 = bez), o.cien false = bez cienia */
  function rys7(c, T, k, sp, o) {
    const im = R.img(T, k); if (!im) return false;
    const h = H7[k] || 0.5, w = h * im.width / im.height, ox = OX7[k] == null ? 0.5 : OX7[k], f = (o && o.face) || sp.face || 1;
    if (!o || o.st !== 0) stopa(c, w * ((o && o.st) || 0.28));
    if (o && o.cien === false) { c.save(); if (f > 0) c.scale(-1, 1); c.drawImage(im, -w * ox, -h * (1 - ((o && o.sink) || 0)), w, h); c.restore(); }
    else postac(c, im, w, h, ox, f, (o && o.sink) || 0.01);
    return true;
  }
  /* partia 10: [gdzie w szerokosci rysunku siedzi cialo, polowa szerokosci plamy cienia, dwie klatki?] (partia10_meta.json) */
  const LANGUR10 = { przod: [0.421, 0.379], je: [0.478, 0.291], macha: [0.517, 0.312, 1], drapie: [0.448, 0.364], ogon: [0.507, 0.451], oglada: [0.44, 0.333],
    klaszcze: [0.49, 0.332, 1], spi: [0.542, 0.398] }, POZY10 = ['macha', 'je', '', 'drapie', 'przod', 'ogon', 'oglada'];
  const L10 = (k, p) => ({ t: 'langur', k, wymaga: 'langur_' + k + (p || ''), ikona: 'langur_' + k + (p || '') }), MAKAK = { t: 'makak', h: 0.8, ikona: 'makak_lwi' };
  const nocne = () => clamp((SW.noc - 0.3) / 0.35, 0, 1);  // sowa, lori, cywetka wychodza, gdy robi sie ciemno; jezozwierz juz o zmierzchu
  /* 15.12 (Jakub: dzieci wola plansze, na ktorych jest wiecej zwierzat): zwierzeta przechodza przez sciezke co 70-130 m
     (losowo, z gotowych rysunkow): paw idzie, jelen przeskakuje, makak i cywetka (noca) przebiegaja, papugi i dzioborozec przelatuja nisko */
  function przelotNowy(c, sp, time, T, f, u) {
    const k = sp.k;
    if (przelot9(c, sp, time, T, f, u)) return true;      // partia 9: klatki ruchu i nowe zwierzeta
    if (k === 'paw' || k === 'jelen' || k === 'langurBieg') {
      const key = k === 'paw' ? 'paw' : k === 'jelen' ? (sp.v ? 'jelen_2' : 'jelen_1') : 'langur', im = R.img(T, key); if (!im) return true;
      const h = wys(im, key), w = h * im.width / im.height;
      const skok = k === 'jelen' ? Math.abs(Math.sin(Math.PI * u * 4)) * 0.55 : k === 'langurBieg' ? Math.abs(Math.sin(time * 9)) * 0.12 : Math.abs(Math.sin(time * 4.5)) * 0.025;
      stopa(c, w * 0.25, 0.18 * (1 - skok));
      c.translate(0, -skok); if (k === 'jelen') c.rotate(f * Math.cos(Math.PI * u * 4) * 0.12 * Math.sign(Math.sin(Math.PI * u * 4)));
      postac(c, im, w, h, im.__zast ? 0.5 : OX_POST[key] || 0.5, f, 0.01);
      return true;
    }
    if (k === 'makak' || k === 'cywetka') {
      const key = k === 'makak' ? 'makak_lwi' : 'cywetka';
      c.translate(0, -Math.abs(Math.sin(time * (k === 'makak' ? 8 : 10))) * 0.06);
      rys7(c, T, key, sp, { st: 0.3, face: f });
      return true;
    }
    if (k === 'papugi' || k === 'dziobo') {
      const fr = k === 'papugi' ? ['papuga_leci_0', 'papuga_leci_1', 'papuga_leci_2', 'papuga_leci_1'] : ['dziobo_leci_0', 'dziobo_leci_1'];
      const n = k === 'papugi' ? 3 : 1, hgt = k === 'papugi' ? 0.42 : H7.dziobo_leci_0 || 1.1;
      for (let j = 0; j < n; j++) {
        const im = R.img(T, fr[Math.floor(time * (k === 'papugi' ? 12 : 4) + j * 1.7) % fr.length]); if (!im) return true;
        const h = hgt, w = h * im.width / im.height;
        c.save(); c.translate(-f * j * 0.9, -(sp.y + j * 0.35 + Math.sin(Math.PI * u) * 0.5 + Math.sin(time * 3 + j) * 0.08));
        if ((k === 'papugi') === (f < 0)) c.scale(-1, 1);       // papugi patrza w prawo, dzioborozec w lewo
        c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
      }
      return true;
    }
    return false;
  }
  /* 15.12 wieczor, partia 9 (partia09_meta.json): H9 = wysokosc pliku w metrach (klatki jednego ruchu maja wspolny kadr), OX9 = gdzie
     w szerokosci stoja stopy. Skala wg zamowienia: paw 1,1 m, jelen jak jelen_1, langur 0,75 m, gibon 0,9 m, kur 0,7 m, kura 0,55 m;
     male ptaki i pisklak troche wieksze, zeby ich nie zgubic w zieleni */
  const H9 = { paw_idzie: 1.149, jelen_skok: 1.504, langur_biegnie: 0.971, langur_skok: 0.577, gibon: 1.254, kur_bankiwa: 0.831, kura_bankiwa: 0.649,
    kurczak_bankiwa: 0.328, dzieciol: 0.469, dudek: 0.482, czapla_stoi: 0.97, czapla_leci: 0.904, wezojad_leci: 0.393, nosorozec_stoi: 1.991,
    nosorozec_je: 1.628, luskowiec: 0.369, tygrysiatko_zaglada: 0.543, langur_zaglada: 0.51, jelen_zaglada: 0.869, papuga_siedzi: 0.32 };
  const OX9 = { paw_idzie: 0.314, jelen_skok: 0.62, langur_biegnie: 0.55, kur_bankiwa: 0.443, kura_bankiwa: 0.497, kurczak_bankiwa: 0.63, dudek: 0.632,
    czapla_stoi: 0.584, nosorozec_stoi: 0.585, nosorozec_je: 0.449, luskowiec: 0.333, tygrysiatko_zaglada: 0.48, langur_zaglada: 0.553,
    jelen_zaglada: 0.533, papuga_siedzi: 0.299 };
  const GIBON_HX = 0.627, DZIECIOL9 = [0.99, 0.68];        // gibon: dlon u gory (ulamek szerokosci); dzieciol: pazury przy prawej krawedzi (x, y)
  const k9 = (T, s, n) => R.img(T, n == null ? s : s + '_' + n);
  /* klatka n zestawu s, stopy w (0, 0); rysunki patrza w LEWO, f 1 odwraca w prawo; o.st = polowa plamy cienia (0 = bez), o.ox inny punkt stop */
  function rys9(c, T, s, n, f, o) {
    const im = k9(T, s, n); if (!im || im.__zast) return false;
    const h = H9[s], w = h * im.width / im.height;
    if (!o || o.st !== 0) stopa(c, w * ((o && o.st) || 0.25));
    const ox = o && o.ox != null ? o.ox : OX9[s] == null ? 0.5 : OX9[s], sink = (o && o.sink) || 0.01;
    if (o && o.cien === false) { c.save(); if (f > 0) c.scale(-1, 1); c.drawImage(im, -w * ox, -h * (1 - sink), w, h); c.restore(); }
    else postac(c, im, w, h, ox, f, sink);
    return true;
  }
  /* przejscia przez sciezke z partii 9: paw idzie (4 klatki), jelen skacze susami, langur biegnie, kury z kurczakiem, dudek staje i rozklada czub,
     luskowiec (noca), langur przeskakuje nad sciezka, gibon przechodzi gora na rekach. false: brak pliku albo inne zwierze */
  function przelot9(c, sp, time, T, f, u) {
    const k = sp.k;
    if (k === 'paw' && k9(T, 'paw_idzie', 0)) {
      c.translate(0, -Math.abs(Math.sin(time * 6.8 * Math.PI / 2 + sp.c * 3)) * 0.012);
      return rys9(c, T, 'paw_idzie', Math.floor(time * 6.8 + sp.c * 4) % 4, f, { st: 0.22 });
    }
    if (k === 'jelen' && k9(T, 'jelen_skok', 0)) {        // 4 susy: odbicie z tylnych nog (klatka 0), lot z podkulonymi nogami (klatka 1)
      const p = (u * 4) % 1, lot = p > 0.2, q = lot ? (p - 0.2) / 0.8 : 0, s = Math.sin(Math.PI * q);
      stopa(c, 0.42, 0.18 * (1 - s));
      c.translate(0, -s * 0.6); c.rotate(lot ? -f * Math.cos(Math.PI * q) * 0.1 : -f * 0.05);
      return rys9(c, T, 'jelen_skok', lot ? 1 : 0, f, { st: 0 });
    }
    if (k === 'langurBieg' && k9(T, 'langur_biegnie', 0)) {
      c.translate(0, -Math.abs(Math.sin(time * 11 * Math.PI / 4)) * 0.03);
      return rys9(c, T, 'langur_biegnie', Math.floor(time * 11 + sp.c * 4) % 4, f, { st: 0.25 });
    }
    if (k === 'kury') {                                    // kur prowadzi, za nim kura, czasem za kura kurczak
      if (!k9(T, 'kur_bankiwa', 0)) return false;
      const n = Math.floor(time * 9 + sp.c * 3) % 2, grp = [['kur_bankiwa', 0], ['kura_bankiwa', 1.0]];
      if (sp.v && k9(T, 'kurczak_bankiwa')) grp.push(['kurczak_bankiwa', 1.75]);
      for (let j = grp.length - 1; j >= 0; j--) {
        const [s, d] = grp[j]; c.save(); c.translate(-f * d, -Math.abs(Math.sin(time * 14 + j * 1.3)) * 0.02);
        rys9(c, T, s, s === 'kurczak_bankiwa' ? null : (n + j) % 2, f, { st: 0.3 }); c.restore();
      }
      return true;
    }
    if (k === 'dudek') {                                   // drobi przez sciezke, w polowie staje i rozklada czub w wachlarz
      if (!k9(T, 'dudek', 0)) return false;
      const q = u < 0.42 ? u / 0.42 * 0.5 : u < 0.64 ? 0.5 : 0.5 + (u - 0.64) / 0.36 * 0.5, stoi = u >= 0.42 && u < 0.64;
      c.translate((q - u) * (sp.do - sp.od), stoi ? 0 : -Math.abs(Math.sin(time * 16)) * 0.03);
      return rys9(c, T, 'dudek', stoi && u > 0.45 && u < 0.61 ? 1 : 0, f, { st: 0.3 });
    }
    if (k === 'luskowiec') {                               // noca, powoli, 2 klatki chodu
      if (!k9(T, 'luskowiec', 0)) return false;
      c.translate(0, -Math.abs(Math.sin(time * 5.5)) * 0.008);
      return rys9(c, T, 'luskowiec', Math.floor(time * 3.6 + sp.c * 2) % 2, f, { st: 0.35 });
    }
    if (k === 'langurSkok') {                              // przeskakuje nad sciezka z drzewa na drzewo, ok. 4-5 m nad ziemia
      const im = k9(T, 'langur_skok'); if (!im) return false;
      const h = H9.langur_skok, w = h * im.width / im.height, s = Math.sin(Math.PI * u);
      c.translate(0, -(sp.y + s * 1.3)); c.rotate(-f * Math.cos(Math.PI * u) * 0.3);
      if (f > 0) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h);
      return true;
    }
    if (k === 'gibon') {                                   // gibon hulok idzie gora na rekach: chwyta kolejne liany, cialo kolysze sie pod reka
      const d = 1.7, L = Math.abs(sp.do - sp.od), n = Math.max(1, Math.round(L / d)), x = u * n, kk = Math.floor(x), ph = x - kk;
      const im = k9(T, 'gibon', ph < 0.33 ? 0 : ph < 0.66 ? 1 : 2); if (!im) return false;
      const h = H9.gibon, w = h * im.width / im.height, gx = f * (0.5 - ph) * (L / n), gy = -sp.y, top = -sp.y - 4.5;
      c.strokeStyle = '#5b4a2e'; c.lineWidth = 0.04; c.lineCap = 'round';
      c.beginPath(); c.moveTo(gx - f * 0.3, top); c.quadraticCurveTo(gx - f * 0.15, (top + gy) / 2, gx, gy); c.stroke();
      c.fillStyle = '#3f6a2a'; for (let j = 0; j < 6; j++) g.ell(c, gx + Math.cos(j * 1.1) * 0.45, top + Math.sin(j * 1.9) * 0.16, 0.3, 0.13);
      c.save(); c.translate(gx, gy); c.rotate(f * (0.5 - ph) * 0.9); if (f > 0) c.scale(-1, 1);
      c.drawImage(im, -w * GIBON_HX, -0.03, w, h); c.restore();
      return true;
    }
    return false;
  }

  /* ---------- zdarzenia: pyton i trabienie stada ---------- */
  const PY = { faza: 'wisi', t0: 0, zAbs: PYTON_Z };   // wisi -> spada -> plask -> ucieka -> nie ma (wraca w nastepnej petli)
  const TRAB = { t: -99 };                              // kiedy stado zatrabilo
  const trabi = (sp, time) => { const d = time - TRAB.t - (sp.c || 0) * 0.5; return d > 0 && d < 2.8; };

  const sprites = {
    zaslona_krzak: zaslona(trzy('krzak'), 3),
    zaslona_drzewo: zaslona(trzy('drzewo'), 3),
    zaslona_skala: zaslona(['skala_1', 'skala_3'], 2),   // 01.12: plaska skala_2 (szeroka plyta) nie nadaje sie na zaslone zakretu
    zaslona_bambus: zaslona(trzy('bambus'), 3),
    palma: wariant(trzy('palma'), { sink: 0.01, pl: [-0.09, 1, 0.42] }),
    drzewo: wariant(trzy('drzewo'), { sink: 0.015, pl: [0.26, 0.8, 0.5] }),
    bambus: wariant(trzy('bambus'), { sink: 0.015, pl: [0.38, 0.7, 0.5] }),
    krzak: zasieg(wariant(trzy('krzak'), { sink: 0.05, pl: [0.42, 0.6, 0.45] }), 130),
    paproc: zasieg(wariant(trzy('paproc'), { sink: 0.06 }), 90),
    kwiaty: zasieg(wariant(trzy('kwiaty'), { sink: 0.06 }), 80),
    /* 01.12: skala_1 glaz, skala_2 plaska plyta z paprociami, skala_3 kilka kamieni: plyta i kamienie nizsze niz glaz */
    skala: wariant(trzy('skala'), { sink: 0.05, kh: [1, 0.42, 0.55], pl: [0.44, 0.45, 0.4] }),
    skalaPlaza: wariant(trzy('skala_plaza'), { sink: 0.06, pl: [0.46, 0.4, 0.42] }),
    bambusMlody: wariant(trzy('bambus_mlody'), { sink: 0.03, pl: [0.38, 0.5, 0.45] }),   // 01.12: niska kepa mlodego bambusa przed slonami
    /* 01.12 (Jakub: zamiast bialej linii brzegu rosliny podobne do trzcin): kepy wzdluz brzegu jeziora, czesc w plytkiej wodzie, lekko sie
       kolysza. Od partii 6 zdjecia trzcin (trzcina_1-4: trzcina z pioropuszami, palka, niska turzyca, pochylona); bez nich trawa_1-3 zwezona */
    trzcina(c, sp, time, T) {
      const v = sp.v || 0, im4 = R.img(T, 'trzcina_' + (v % 4 + 1)), im = im4 || obrazKarty(T, trzy('trawa'), sp); if (!im) return;
      const h = sp.h, w = h * im.width / im.height * (im4 ? 1 : 0.72), y0 = -h * (im4 ? 0.985 : 0.95), fl = (sp.face || 1) < 0;
      c.rotate(Math.sin(time * 0.9 + (sp.c || 0) * 30) * 0.025);
      R.shadow(c, im, -w / 2, y0, w, h, fl, 0.6);
      if (fl) { c.save(); c.scale(-1, 1); c.drawImage(im, -w / 2, y0, w, h); c.restore(); } else c.drawImage(im, -w / 2, y0, w, h);
    },
    /* 01.12 partia 6: niski, ciagly pas trzcin na samej linii brzegu jeziora (dol obrazka = linia wody); nizszy niz kamera (1,6 m), wiec
       dalsza czesc jeziora widac nad nim */
    trzcinyPas(c, sp, time, T) {
      const im = R.img(T, 'trzciny_pas_' + ((sp.v || 0) % 2 + 1)); if (!im) return;   // konce pasa (nizsze, nierowne) zrobione w pliku
      const h = sp.h, w = h * im.width / im.height, y0 = -h * 0.99;
      c.rotate(Math.sin(time * 0.7 + (sp.c || 0) * 20) * 0.006);
      if ((sp.face || 1) < 0) { c.save(); c.scale(-1, 1); c.drawImage(im, -w / 2, y0, w, h); c.restore(); } else c.drawImage(im, -w / 2, y0, w, h);
    },
    /* 01.12 (Jakub: skaly na plazy ok, ale za malo zroznicowane; czesc jako wieksze rumowiska skalne): kilka glazow skala_plaza
       roznej wielkosci w jednej karcie, uklad losowany z sp.c (kazde rumowisko inne). Duze z tylu, nizej i blizej male; sp.h = najwiekszy glaz */
    rumowisko(c, sp, time, T) {
      /* partia 6: zdjecia calych rumowisk (rumowisko_1-4, obłe granitowe glazy jak na zdjeciu Jakuba); bez nich uklad z kilku skala_plaza */
      const k = 'rumowisko_' + ((sp.v || 0) % 4 + 1), im6 = R.img(T, k);
      if (im6) { plama(c, sp.h * im6.width / im6.height * 0.46, 0.9, 0.42); return RUM6[(sp.v || 0) % 4](c, sp, time, T); }
      if (!sp._u) sp._u = ukladRumowiska(sp.c || 0.5, sp.h || 3);
      for (const g of sp._u) {
        const im = R.img(T, 'skala_plaza_' + (g.v + 1)); if (!im) continue;
        c.save(); c.translate(g.x, g.y);
        if (g.pl) plama(c, g.h * im.width / im.height * 0.45, 0.6, 0.4);
        RUM[g.v](c, g, time, T); c.restore();
      }
    },
    /* partia 6: rumowisko w plytkim morzu, dol obrazka = linia wody (mokre glazy z glonami) */
    rumowiskoWoda: wariant(['rumowisko_woda_1', 'rumowisko_woda_2'], { sink: 0.03, pl: [0.4, 0.5, 0.25] }),
    liany: wariant(trzy('liany'), { shadowK: 0.45 }),
    zarosla: wariant(trzy('zarosla'), { sink: 0.06, pl: [0.46, 0.4, 0.42] }),   // zielona sciana gaszczu 4-9 m od sciezki
    /* sinks = dolny margines kompozycji (2,7%, 4%, 5,4%); korona_3 od 01.12 z korona_3_v2 (stara miala plasko ucieta gore) */
    korona: wariant(trzy('korona'), { shadowK: 0.5, sinks: [0.027, 0.04, 0.054] }),   // zielony tunel nad waska sciezka
    lukBambus: wariant(['luk_bambus_1', 'luk_bambus_2'], { shadowK: 0.5, sink: 0.045 }),
    skalaSciana: wariant(['skala_sciana_1', 'skala_sciana_2'], { sink: 0.02 }),
    nawis: wariant(['nawis_1', 'nawis_2'], { shadow: false }),
    swiecace: zasieg(wariant(trzy('swiecace'), { sink: 0.05, shadowK: 0.5 }), 70),
    /* 27.11 (Jakub: gesciej, blizej sciezki, nad sciezka, od najmniejszych roslin po ogromne drzewa z lianami) */
    olbrzym: wariant(trzy('olbrzym'), { sink: 0.012, pl: [0.42, 0.5, 0.6] }),  // ogromne drzewo 28-36 m z korzeniami podporowymi i lianami
    arekowa: wariant(trzy('arekowa'), { sink: 0.015, pl: [0.3, 0.7, 0.42] }),  // kepa smuklych palm
    banan: wariant(trzy('banan'), { sink: 0.03, pl: [0.32, 0.7, 0.4] }),
    paprocDrzewiasta: wariant(trzy('paproc_drzewiasta'), { sink: 0.02, pl: [0.3, 0.7, 0.4] }),
    palmaWachlarz: zasieg(wariant(trzy('palma_wachlarz'), { sink: 0.04, pl: [0.3, 0.5, 0.35] }), 130),
    helikonia: zasieg(wariant(trzy('helikonia'), { sink: 0.04 }), 110),
    monstera: zasieg(wariant(trzy('monstera'), { sink: 0.05, shadowK: 0.7 }), 90),
    trawa: male(trzy('trawa'), 0.08, 55),
    drobne: male(trzy('drobne'), 0.08, 40),
    /* liscie palmy i luk rotangu od boku nad sciezke. 30.11 wieczor: nad_2 (konar uciety z lewej) nie stoi juz sam przy sciezce,
       tylko wyrasta z pnia olbrzyma (konar ponizej); sink 0,045 = dolny margines kompozycji */
    nad(c, sp, time, T) {
      const im = obrazKarty(T, ['nad_1', 'nad_3'], sp); if (!im) return;
      const h = sp.h, w = h * im.width / im.height, f = sp.side > 0 ? -1 : 1, y0 = -h * (1 - (im.__zast ? 0 : 0.045));
      c.rotate(Math.sin(time * 0.6 + (sp.c || 0) * 20) * 0.008 * f);
      R.shadow(c, im, 0, y0, w, h, f < 0, 0.55);
      c.save(); if (f < 0) c.scale(-1, 1); c.drawImage(im, 0, y0, w, h); c.restore();
    },
    /* konar olbrzyma nad sciezka (30.11 wieczor, Jakub: galezie maja siegac spoza kadru nad trase, bez widocznego uciecia).
       nad_2: uciety koniec konaru w 3% szerokosci i 34,5% wysokosci od gory; ten punkt stoi w osi pnia olbrzyma
       (karta olbrzyma rysuje sie zaraz potem w tym samym metrze i zakrywa uciecie), konar biegnie w strone sciezki */
    konar(c, sp, time, T) {
      const im = R.img(T, 'nad_2'); if (!im || im.__zast) return;
      const h = sp.h, w = h * im.width / im.height, f = sp.side > 0 ? -1 : 1, x0 = -0.03 * w, y0 = -sp.ya - 0.345 * h;   // sp.ya: wysokosc nasady konaru
      c.save(); if (f < 0) c.scale(-1, 1);
      R.shadow(c, im, x0, y0, w, h, false, 0.6);
      c.translate(0, -sp.ya); c.rotate(Math.sin(time * 0.45 + (sp.c || 0) * 20) * 0.004); c.translate(0, sp.ya);
      c.drawImage(im, x0, y0, w, h); c.restore();
    },
    lianyNad: wariant(trzy('liany_nad'), { shadowK: 0.45 }),                  // kotara lian: od 30.11 tylko pod zielonym lukiem (korona), gorny brzeg w jego lisciach
    oczy() {},                                                                 // swiecace oczy w zaroslach, na lianach i w drzewach: tylko swiatlo
    /* 01.12 (Jakub 30.11: drugi plan drzew, potem trzeci, dopiero tlo): szeroki pas skraju lasu od Codexa (las_sciana, 3:1).
       Wewnetrzna krawedz zdjecia stoi sp.off od osi trasy, reszta biegnie w glab; sp.v: 0 las z olbrzymami, 1 palmy i paprocie, 2 bambus */
    lasSciana(c, sp, time, T) {
      const im = obrazKarty(T, trzy('las_sciana'), sp); if (!im || im.__zast) return;
      const h = sp.h, w = h * im.width / im.height, x0 = sp.side > 0 ? 0 : -w, y0 = -h * 0.995;
      if ((sp.face || 1) < 0) { c.save(); c.scale(-1, 1); c.drawImage(im, -x0 - w, y0, w, h); c.restore(); }
      else c.drawImage(im, x0, y0, w, h);
    },
    piasek: R.decal('piasek', { w: 7, d: 5 }),
    cienKoron: R.decal('cien_koron', { w: 11, d: 7, under: true }),
    bloto: R.decal('bloto', { w: 1.35, d: 1.0 }),
    pianaTafla: R.decal('piana_tafla', { w: 4, d: 8 }),  // 02.12 partia 8: spieniona tafla jeziora pod zaslona wody (pas piany wzdluz sciezki)

    kajoStart(c, sp, time, T) {                         // Kajo czeka na skraju dzungli i macha (rysunki z wyspy)
      const mach = R.img(T, 'kajo_macha'), wave = mach && Math.floor(time * 2.4) % 2;
      const im = wave ? mach : R.img(T, 'kajo_przod'); if (!im) return;
      const h = 1.0, w = h * im.width / im.height;
      R.shadow(c, im, -w / 2, -h, w, h, false); stopa(c, w * 0.3);
      c.rotate(Math.sin(time * 3) * 0.06); c.translate(0, -Math.abs(Math.sin(time * 3)) * 0.06);
      c.drawImage(im, -w / 2, -h, w, h);
    },

    /* drzewo z galezia nad sciezka: pien stoi po lewej, galaz siega 6 m w prawo, na wysokosci ok. 4,5 m lezy pyton */
    drzewoGalaz(c, sp, time, T) {
      const im = R.img(T, 'drzewo_galaz'); if (!im) return;
      const h = im.__zast ? (sp.h || 8) : 8.6, w = h * im.width / im.height, x0 = -w * 0.25;   // zdjecie: wierzch galezi na 52% wysokosci = 4,5 m
      R.shadow(c, im, x0, -h, w, h, false, 0.7);
      c.drawImage(im, x0, -h, w, h);
      /* partia 9: dzieciol na pniu od strony sciezki (prawy brzeg pnia 0,3 m od osi), pazury 3,9 m nad ziemia, pod konarem: z lewej
         zaslanialy go bambusy. Rysunek patrzy w prawo (do pnia), tu odbity. Stuka seriami co 3 s */
      const dzc = k9(T, 'dzieciol', 0);
      if (dzc && !im.__zast) {
        const n = (time % 3.2) < 0.7 ? Math.floor(time * 12) % 2 : 0, fr = k9(T, 'dzieciol', n) || dzc, hz = H9.dzieciol, wz = hz * fr.width / fr.height;
        c.save(); c.translate(0.28, -3.9); c.scale(-1, 1); c.drawImage(fr, -wz * DZIECIOL9[0], -hz * DZIECIOL9[1], wz, hz); c.restore();
      }
      /* partia 7: na koncu galezi siedzi dzioborozec (5,4 m od pnia, wierzch galezi 4,49 m) i patrzy na pytona; gdy pyton spada, odlatuje */
      const ds = R.img(T, 'dziobo_siedzi'); if (!ds || im.__zast) return;
      const X = 5.4, Yg = -4.49;
      if (PY.faza === 'wisi') {
        const hd = H7.dziobo_siedzi, wd = hd * ds.width / ds.height;
        c.save(); c.translate(X, Yg); c.rotate(Math.sin(time * 0.9) * 0.03); c.drawImage(ds, -wd * OX7.dziobo_siedzi, -hd * 0.99, wd, hd); c.restore();
        return;
      }
      const el = time - PY.t0, fr = R.img(T, 'dziobo_leci_' + (Math.floor(time * 5) % 2)); if (!fr || el > 3.2) return;
      const hl = H7.dziobo_leci_0, wl = hl * fr.width / fr.height, ga = c.globalAlpha;
      c.save(); c.globalAlpha = ga * clamp((3.2 - el) / 0.8, 0, 1);
      c.translate(X + el * 3.2, Yg - 0.4 - el * 1.3 - el * el * 0.35); c.scale(-1, 1);   // leci w prawo i w gore: rysunek patrzy w lewo, wiec odbity
      c.drawImage(fr, -wl / 2, -hl / 2, wl, hl); c.restore();
    },
    pyton(c, sp, time, T) { if (!pytonPliki(c, sp, time, T)) pytonRysuj(c, sp, time); },

    /* slonie: rysunki patrza w lewo; poza 0 traba w dol, 1 traba lekko w przod, 2 trabi z traba w gorze */
    /* 01.12: slon z sp.je je bambus (pozy od Codexa na tym samym plotnie): traba z liscmi do pyska (je_0), potem zuje (je_1); co jakis czas
       przerwa, wiec w kazdej chwili je tylko czesc stada (Jakub: niektore); trabi jak inne */
    slon(c, sp, time, T) {
      const k = 'slon_' + sp.k;
      let poza = trabi(sp, time) ? '2' : sp.k === 'maly' ? '0' : (Math.sin(time * 0.7 + sp.c * 30) > 0.35 ? '1' : '0');
      if (sp.je && poza !== '2' && R.img(T, k + '_je_0') && ((time + sp.c * 23) / 13) % 1 < 0.62) poza = ((time + sp.c * 7) / 3.4) % 1 < 0.32 ? 'je_0' : 'je_1';   // je ok. 8 s z 13, potem chwile stoi
      const im = R.img(T, k + '_' + poza) || R.img(T, k + '_0'); if (!im) return;
      const h = wys(im, k), w = h * im.width / im.height;
      plama(c, w * 0.34, 0.9, 0.6);
      c.translate(0, -Math.abs(Math.sin(time * 0.9 + sp.c * 12)) * 0.015 * h);
      postac(c, im, w, h, im.__zast ? 0.56 : (OX_SLON[sp.k] || 0.56), sp.face || 1, 0.01);
    },
    edKajo(c, sp, time, T) {                            // Ed z Kajo na glowie (odcinek: "Climb on")
      sprites.slon(c, Object.assign({}, sp, { k: 'ed' }), time, T);
      const im = R.img(T, Math.floor(time * 1.6) % 3 === 0 ? 'kajo_macha' : 'kajo_przod'); if (!im) return;
      /* 15.12 (Jakub: Kajo nie dotyka Eda): czubek glowy Eda pod Kajo jest na 3,08-3,15 m we wszystkich pozach, wiec stopy na 3,09 m
         (lekko w konturze glowy); kolysanie tylko w dol, zeby nigdy nie wisial w powietrzu */
      const f = sp.face || 1, hk = 0.62, wk = hk * im.width / im.height, x = f * 1.1, y = -3.09;
      c.save(); c.translate(x, y + Math.abs(Math.sin(time * 1.8)) * 0.012); c.rotate(Math.sin(time * 1.3) * 0.04); c.drawImage(im, -wk / 2, -hk, wk, hk); c.restore();
    },
    /* malpy: langur siedzi przy sciezce albo buja sie na lianie; brazowy makak buja sie przy stadzie (to nie Tadzik: Tadzik jest malym sloniem) */
    /* 23.12 (Jakub: szara malpka w roznych pozach): sp.k = poza ('' = dawna). macha: dwie klatki seriami; noca 'ogon' (i co druga malpa
       przy sciezce) spi; policzona (sp.brawo z silnika) klaszcze. O spaniu decyduje chwila, w ktorej malpa sie pojawia, zeby nie zasypiala na oczach */
    langur(c, sp, time, T) {
      if (sp.k !== 'zloty' && R.img(T, 'langur_przod')) {
        if (!(time - sp._t < 2 && time >= sp._t)) sp._spi = SW.noc > 0.55 && (sp.k === 'ogon' || (sp.los && sp.c > 0.5));
        sp._t = time;
        let k = sp._spi ? 'spi' : sp.k || '', kl = 0;
        if (sp.brawo && time - sp.brawo < 6) k = 'klaszcze';
        if (k === 'klaszcze') kl = Math.floor((time - (sp.brawo || 0)) * 7) % 2;
        if (k === 'macha') { const q = (time + sp.c * 7) % 3.2; kl = q < 2.2 ? Math.floor(q * 4.5) % 2 : 0; }
        const D = LANGUR10[k], im = D && R.img(T, 'langur_' + k + (D[2] ? '_' + kl : ''));
        if (im) {
          const h = 0.778, w = h * im.width / im.height;
          stopa(c, w * D[1] * 0.95);
          c.rotate(Math.sin(time * (k === 'spi' ? 0.7 : 1.1) + sp.c * 20) * (k === 'klaszcze' ? 0.012 : k === 'spi' ? 0.015 : 0.025));
          return postac(c, im, w, h, D[0], sp.face || 1, 0.02);
        }
      }
      const im = (sp.k === 'zloty' && R.img(T, 'langur_zloty')) || R.img(T, 'langur'); if (!im) return;   // 23.12: langur zloty = ten sam rysunek, inne futro
      const h = wys(im, 'langur'), w = h * im.width / im.height;
      stopa(c, w * 0.3);
      c.rotate(Math.sin(time * 1.1 + sp.c * 20) * 0.03);
      postac(c, im, w, h, im.__zast ? 0.5 : OX_POST.langur, sp.face || 1, 0.02);
    },
    malpaHusta(c, sp, time, T) {
      const key = sp.k === 'makak' ? 'makak_wisi' : 'langur_wisi', im = R.img(T, key); if (!im) return;
      const top = -7.5, L = 4.0, a = 0.55 * Math.sin(time * 1.5 + sp.c * 10), hx = Math.sin(a) * L, hy = top + Math.cos(a) * L;
      c.strokeStyle = '#5b4a2e'; c.lineWidth = 0.045; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, top); c.quadraticCurveTo(hx * 0.5 + Math.sin(a) * 0.3, (top + hy) / 2, hx, hy); c.stroke();
      c.fillStyle = '#3f6a2a'; for (let k = 0; k < 7; k++) g.ell(c, Math.cos(k * 0.9) * 0.5, top + Math.sin(k * 1.7) * 0.18, 0.32, 0.14);
      const h = wys(im, key), w = h * im.width / im.height;
      c.save(); c.translate(hx, hy); c.rotate(-a * 0.8); if ((sp.face || 1) > 0) c.scale(-1, 1); c.drawImage(im, -w * (im.__zast ? 0.5 : HX_WISI[key]), -0.04, w, h); c.restore();
    },
    paw(c, sp, time, T) {                               // paw: co jakis czas rozklada ogon
      const pokaz = Math.sin(time * 0.3 + sp.c * 20) > 0.55, k = pokaz ? 'paw_ogon' : 'paw';
      const im = R.img(T, k) || R.img(T, 'paw'); if (!im) return;
      const h = wys(im, k), w = h * im.width / im.height;
      stopa(c, w * 0.22);
      if (!pokaz) c.rotate(Math.sin(time * 2 + sp.c * 9) * 0.03);
      postac(c, im, w, h, im.__zast ? 0.4 : OX_POST[k], sp.face || 1, 0.01);
    },
    jelen(c, sp, time, T) {                             // jelen aksis (chital): samiec z porozem albo lania
      const k = sp.v ? 'jelen_2' : 'jelen_1', im = R.img(T, k); if (!im) return;
      const h = wys(im, k), w = h * im.width / im.height;
      stopa(c, w * 0.3);
      c.rotate(Math.sin(time * 0.8 + sp.c * 20) * 0.012);
      postac(c, im, w, h, im.__zast ? 0.5 : OX_POST[k], sp.face || 1, 0.01);
    },

    /* ---------- 01.12 wieczor, partia 7: wiecej zwierzat dzungli (rysunki od Codexa patrza w LEWO, face 1 odwraca je w prawo) ---------- */
    gaur(c, sp, time, T) {                              // gaur: na zmiane stoi z glowa w gorze i skubie trawe
      const je = ((time + sp.c * 31) / 11) % 1 < 0.55;
      plama(c, 0.95, 0.7, 0.45);
      c.translate(0, -Math.abs(Math.sin(time * 0.7 + sp.c * 12)) * 0.01);
      rys7(c, T, je ? 'gaur_je' : 'gaur', sp, { st: 0 });
    },
    tygrys(c, sp, time, T) {                            // tygrysiatka: jedno bawi sie lapka, drugie spi i oddycha
      if (sp.k === 'spi') { c.scale(1, 1 + Math.sin(time * 1.7 + sp.c * 9) * 0.025); rys7(c, T, 'tygrysiatko_spi', sp, { st: 0.4 }); return; }
      c.rotate(Math.sin(time * 2.3 + sp.c * 7) * 0.06); rys7(c, T, 'tygrysiatko_bawi', sp, { st: 0.32 });
    },
    krokodyl(c, sp, time, T) {                          // krokodyl blotny drzemie na brzegu; drugi wystawia z wody tylko oczy i co jakis czas sie zanurza
      if (sp.k !== 'oczy') {
        plama(c, 1.6, 0.55, 0.35); c.scale(1, 1 + Math.sin(time * 0.5 + sp.c * 9) * 0.01);
        rys7(c, T, 'krokodyl_brzeg', sp, { st: 0 }); return;
      }
      const im = R.img(T, 'krokodyl_oczy'); if (!im) return;
      const u = (time * 0.065 + sp.c) % 1, a = sm(0, 0.1, u) * (1 - sm(0.82, 0.92, u)); if (a < 0.02) return;
      const h = H7.krokodyl_oczy, w = h * im.width / im.height, ga = c.globalAlpha;
      c.globalAlpha = ga * a; c.translate(0, Math.sin(time * 0.8 + sp.c * 9) * 0.015 + (1 - a) * h * 0.7);
      if ((sp.face || 1) > 0) c.scale(-1, 1);
      c.drawImage(im, -w / 2, -h, w, h); c.globalAlpha = ga;
    },
    wydra(c, sp, time, T) {                             // wydry: mama z ryba i maluch na brzegu, trzecia plywa tam i z powrotem
      if (sp.k !== 'plywa') { c.translate(0, -Math.abs(Math.sin(time * 1.4 + sp.c * 11)) * 0.01); rys7(c, T, sp.k === 'mala' ? 'wydra_mala' : 'wydra_siedzi', sp, { st: 0.3 }); return; }
      const im = R.img(T, 'wydra_plywa'); if (!im) return;
      const ph = time * 0.17 + sp.c * 20, h = H7.wydra_plywa, w = h * im.width / im.height;
      c.translate(Math.sin(ph) * 2.4, Math.sin(time * 2.1 + sp.c * 7) * 0.012);
      c.fillStyle = 'rgba(235,245,250,0.22)'; g.ell(c, (Math.cos(ph) > 0 ? -1 : 1) * w * 0.45, 0, w * 0.35, 0.03);   // fala za nia
      if (Math.cos(ph) > 0) c.scale(-1, 1);             // plynie w prawo
      c.drawImage(im, -w * 0.5, -h * 0.92, w, h);
    },
    /* ---------- 15.12 wieczor, partia 9: zwierzeta w stalych miejscach (rysunki patrza w LEWO) ---------- */
    /* tygrysiatko, langur albo jelen wyglada zza krzaka przy sciezce: glowa wysuwa sie powoli, chwile patrzy, chowa sie. Krzak przed glowa */
    zaglada(c, sp, time, T) {
      const Z9 = 1.25, s = sp.k + '_zaglada', im = k9(T, s), bh = (sp.k === 'jelen' ? 1.35 : 1.0) * Z9;   // Z9: troche wieksze niz w zamowieniu, zeby je bylo widac z daleka
      if (im && !im.__zast) {
        const P = 9, t = (time + sp.c * 40) % P, v = sm(0.3, 1.4, t) * (1 - sm(5.6, 6.6, t)), h = H9[s] * Z9, w = h * im.width / im.height;
        c.save(); c.translate(sp.dx || 0, -bh * (0.45 + 0.37 * v)); c.rotate(Math.sin(time * 0.9 + sp.c * 7) * 0.05 * v);
        if ((sp.face || 1) > 0) c.scale(-1, 1); c.drawImage(im, -w * OX9[s], -h, w, h); c.restore();
      }
      if (!sp._k) sp._k = { t: 'krzak', h: bh, v: sp.v || 0, face: sp.face, shadow: sp.shadow };
      sprites.krzak(c, sp._k, time, T);
    },
    /* dwie aleksandretty na wierzchu krzaka przy sciezce: siedza, co chwile ktoras przechyla glowe */
    naKrzaku(c, sp, time, T) {
      const bh = 1.15;
      if (!sp._k) sp._k = { t: 'krzak', h: bh, v: sp.v || 0, face: sp.face, shadow: sp.shadow };
      sprites.krzak(c, sp._k, time, T);
      for (let j = 0; j < 2; j++) {
        const n = Math.sin(time * 0.7 + sp.c * 9 + j * 2.3) > 0.4 ? 1 : 0, f = j ? -(sp.face || 1) : (sp.face || 1);
        c.save(); c.translate((j - 0.5) * 0.7, -bh * (0.9 - j * 0.05)); c.scale(1.5, 1.5);    // 1,5 raza: inaczej ginie w lisciach
        rys9(c, T, 'papuga_siedzi', n, f, { st: 0, sink: 0.04, cien: false }); c.restore();
      }
    },
    /* czapla biala stoi na jednej nodze przy brzegu; co jakis czas odlatuje nad wode i wraca */
    czapla(c, sp, time, T) {
      const P = 26, t = (time + sp.c * 60) % P;
      if (t < 5.2 && k9(T, 'czapla_leci', 0)) {
        const u = t / 5.2, s = Math.sin(Math.PI * u), tam = u < 0.5, im = k9(T, 'czapla_leci', Math.floor(time * 3.2) % 2);
        const h = H9.czapla_leci, w = h * im.width / im.height;   // jezioro jest po prawej stronie sciezki: leci w prawo i wraca
        c.save(); c.translate(s * 7, -(0.6 + s * 2.2)); if (tam) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
        return;
      }
      c.rotate(Math.sin(time * 0.5 + sp.c * 9) * 0.015);
      rys9(c, T, 'czapla_stoi', null, sp.face || 1, { st: 0.25 });
    },
    /* nosorozec indyjski na brzegu jeziora: na zmiane stoi z glowa w gorze i skubie trawe (jak gaur) */
    nosorozec(c, sp, time, T) {
      const je = ((time + sp.c * 37) / 13) % 1 < 0.5;
      plama(c, 0.95, 0.7, 0.4);
      c.translate(0, -Math.abs(Math.sin(time * 0.6 + sp.c * 12)) * 0.008);
      rys9(c, T, je ? 'nosorozec_je' : 'nosorozec_stoi', null, sp.face || 1, { st: 0 });
    },
    /* sowa, lori albo zimorodek na glazie (sp.v 0: skala_1, 1: skala_3); sowa i lori tylko po zmroku. Zimorodek co jakis czas
       zrywa sie, zatacza luk nad woda i wraca na kamien */
    naSkale(c, sp, time, T) {
      const v = sp.v ? 3 : 1, im = R.img(T, 'skala_' + v); if (!im) return;
      if (!sp._s) sp._s = { t: 'skala', v: sp.v ? 2 : 0, h: sp.h, face: sp.face, shadow: sp.shadow };
      sprites.skala(c, sp._s, time, T);
      if (im.__zast) return;
      const hk = sp.h * (sp.v ? 0.55 : 1), wk = hk * im.width / im.height, S = SKALA7[v], f = (sp.face || 1) < 0 ? -1 : 1;
      const x = (S[0] - 0.5) * wk * f, y = -hk * (0.95 - S[1]) + 0.03, ga = c.globalAlpha;
      c.save(); c.translate(x, y);
      if (sp.k === 'zimorodek') {
        const u = (time + sp.c * 50) % 13;
        if (u < 2.6) {                                   // luk nad woda: 2,6 s tam i z powrotem
          const fr = R.img(T, 'zimorodek_leci'); if (fr) {
            const s = Math.sin(Math.PI * u / 2.6), hl = H7.zimorodek_leci, wl = hl * fr.width / fr.height, tam = u < 1.3;
            c.translate(s * 2.6, -s * 0.9 - hl * 0.5); if (tam) c.scale(-1, 1); c.scale(1, 0.85 + 0.15 * Math.abs(Math.sin(time * 26)));
            c.drawImage(fr, -wl / 2, -hl / 2, wl, hl);
          }
        } else rys7(c, T, 'zimorodek_siedzi', sp, { st: 0, cien: false, face: -f });
      } else {
        const a = nocne(); if (a > 0.02) {
          c.globalAlpha = ga * a; c.rotate(Math.sin(time * 0.6 + sp.c * 17) * 0.04);
          rys7(c, T, sp.k === 'lori' ? 'lori' : 'sowa', sp, { st: 0, cien: false, face: -f });
        }
      }
      c.restore(); c.globalAlpha = ga;
    },
    makak(c, sp, time, T) {                             // makak wanderu (lwi) siedzi przy sciezce i sie rozglada
      c.rotate(Math.sin(time * 0.9 + sp.c * 15) * 0.03); rys7(c, T, 'makak_lwi', sp, { st: 0.3 });
    },
    wiewiorka(c, sp, time, T) {                         // wiewiorka olbrzymia siedzi na ziemi i chrupie orzech
      c.translate(0, -Math.abs(Math.sin(time * 6 + sp.c * 9)) * 0.008 * (Math.sin(time * 0.8 + sp.c * 5) > 0 ? 1 : 0));
      rys7(c, T, 'wiewiorka_siedzi', sp, { st: 0.25 });
    },
    zolw(c, sp, time, T) {                              // zolw: idzie bardzo powoli tam i z powrotem
      const ph = time * 0.05 + sp.c * 20, f = Math.cos(ph) > 0 ? 1 : -1;
      c.translate(Math.sin(ph) * 0.7, 0);
      rys7(c, T, 'zolw_' + (Math.floor(time * 1.6 + sp.c * 7) % 2), sp, { st: 0.32, face: f });
    },
    /* zaba siedzi, co kilka sekund skacze na zmiane w prawo i z powrotem (0,35 m) */
    zaba(c, sp, time, T) {
      const P = 4.3, tt = time + sp.c * 37, u = tt % P, n = Math.floor(tt / P) % 2, A = n ? 0 : 0.35, B = n ? 0.35 : 0;
      if (u < 0.42) {
        const t = u / 0.42; c.translate(A + (B - A) * t, -0.28 * 4 * t * (1 - t));
        rys7(c, T, 'zaba_skacze', sp, { st: 0, cien: false, face: B > A ? 1 : -1 });
      } else { c.translate(B, 0); rys7(c, T, 'zaba_siedzi', sp, { st: 0.3, face: B > A ? 1 : -1 }); }
    },
    /* cywetka (noc) i jezozwierz (od zmierzchu) spaceruja powoli tam i z powrotem przy sciezce */
    spacer(c, sp, time, T) {
      const a = sp.k === 'jezozwierz' ? clamp((SW.noc - 0.1) / 0.3, 0, 1) : nocne(); if (a < 0.02) return;
      const ph = time * 0.14 + sp.c * 20, ga = c.globalAlpha;
      c.globalAlpha = ga * a; c.translate(Math.sin(ph) * 1.5, -Math.abs(Math.sin(time * 5 + sp.c * 9)) * 0.012);
      rys7(c, T, sp.k, sp, { st: 0.3, face: Math.cos(ph) > 0 ? 1 : -1 }); c.globalAlpha = ga;
    },
    /* przelot przez sciezke (dynamic): mangusta przebiega, wiewiorka olbrzymia przeskakuje miedzy koronami, zimorodek leci nad jeziorem */
    przelot(c, sp, time, T) {
      const f = sp.do > sp.od ? 1 : -1, u = sp.u || 0, ga = c.globalAlpha;
      c.globalAlpha = ga * sm(0, 0.12, u) * (1 - sm(0.88, 1, u));
      if (przelotNowy(c, sp, time, T, f, u)) { c.globalAlpha = ga; return; }   // 15.12: wiecej zwierzat przechodzi przez sciezke
      if (sp.k === 'mangusta') { c.translate(0, -Math.abs(Math.sin(time * 14)) * 0.03); rys7(c, T, 'mangusta_' + (Math.floor(time * 9) % 2), sp, { st: 0.3, face: f }); }
      else {
        const k = sp.k === 'wiewiorka' ? 'wiewiorka_skacze' : 'zimorodek_leci', im = R.img(T, k);
        if (im) {
          const h = H7[k], w = h * im.width / im.height, s = Math.sin(Math.PI * u);
          c.translate(0, -(sp.y + s * (sp.k === 'wiewiorka' ? 1.1 : 0.4)));
          c.rotate(f * Math.cos(Math.PI * u) * (sp.k === 'wiewiorka' ? -0.35 : -0.12));
          if (f > 0) c.scale(-1, 1); if (sp.k !== 'wiewiorka') c.scale(1, 0.85 + 0.15 * Math.abs(Math.sin(time * 24)));
          c.drawImage(im, -w / 2, -h / 2, w, h);
        }
      }
      c.globalAlpha = ga;
    },
    wazka(c, sp, time, T) {                             // wazki nad woda: rysunek z gory, splaszczony, bo widzimy je troche z boku
      const im = R.img(T, 'wazka_' + (Math.floor(time * 30 + sp.c * 7) % 2)); if (!im || odlC(c) > 25) return;
      const h = H7.wazka, w = h * im.width / im.height;
      c.translate(0, -sp.y); c.rotate(Math.sin(time * 0.7 + sp.c * 30) * 0.6); c.scale(1, 0.55);
      c.drawImage(im, -w / 2, -h / 2, w, h);
    },

    /* wodospad "Serce Dzungli": skala z kanalem, woda z 4 klatek, piana i mgielka u stop; rybki skacza w jeziorze ponizej */
    wodospad(c, sp, time, T) {
      const im = R.img(T, 'klif'); if (!im) return;
      const h = 30, w = h * im.width / im.height, a00 = c.globalAlpha;
      c.save();
      if (sp.otwor) {                                   // 08.12: otwor na sciezke (pod nawisem), skala zdjecia zostaje nad nim i po lewej
        /* 23.12 (Jakub: nadal widac wyciete grafiki): otwor z miekkimi brzegami jest juz w plikach klif i woda_spada (narzedzia/grafiki/poprawki_2026_12_23.py) */
        if (im.__zast) { const o = sp.otwor; c.beginPath(); c.rect(-w / 2 - 1, -h * 1.05, w + 2, h * 1.1); c.rect(o[0] - sp.off, -o[2], o[1] - o[0], o[2] + 1); c.clip('evenodd'); }
        c.globalAlpha = a00 * sm(3, 9, odl(c));         // tuz przed wejsciem woda przechodzi w zaslony przy sciezce, bez skoku
      }
      c.drawImage(im, -w / 2, -h * 0.985, w, h);
      const fr = R.img(T, 'woda_spada_' + (1 + Math.floor(time * 9) % 4));
      if (!im.__zast && fr && !fr.__zast) {           // 01.12: 4 klatki wody od Codexa (przyciete do wody, WODA_KADR), przenikanie 5 klatek na sekunde
        const u = time * 5, a = Math.floor(u) % 4, t = u - Math.floor(u), K = WODA_KADR, x = -w / 2 + w * K[0], y = -h * 0.985 + h * K[1], ww = w * K[2], hh = h * K[3];
        const f1 = R.img(T, 'woda_spada_' + (a + 1)), f2 = R.img(T, 'woda_spada_' + ((a + 1) % 4 + 1)), a0 = c.globalAlpha;
        if (f1) c.drawImage(f1, x, y, ww, hh);
        if (f2 && t > 0.02) { c.globalAlpha = a0 * t; c.drawImage(f2, x, y, ww, hh); c.globalAlpha = a0; }
      } else if (fr && im.__zast) c.drawImage(fr, -w / 2, -h * 0.985, w, h);
      else if (!im.__zast) {                            // 30.11: zdjecie wodospadu od Codexa; woda rusza sie delikatnymi smugami (x 38-66%, y 30-88% kadru)
        const a0 = c.globalAlpha; c.globalAlpha = a0 * (1 - 0.6 * SW.noc); c.lineCap = 'butt';
        for (let k = 0; k < 46; k++) {
          const u = (k + 0.5) / 46, x = -w / 2 + w * (0.38 + 0.28 * u) + Math.sin(k * 5.7) * 0.15, e = Math.sin(u * Math.PI);
          c.strokeStyle = 'rgba(255,255,255,' + (0.16 * e).toFixed(3) + ')'; c.lineWidth = 0.12 + (k % 3) * 0.06;
          c.setLineDash([1.2 + (k % 4) * 0.5, 0.9 + (k % 3) * 0.6]); c.lineDashOffset = -(time * (9 + (k % 5)) + k * 1.3);
          c.beginPath(); c.moveTo(x, -h * 0.985 + h * 0.3); c.lineTo(x, -h * 0.985 + h * 0.88); c.stroke();
        }
        c.setLineDash([]); c.globalAlpha = a0;
      }
      for (let k = 0; k < 3; k++) {                     // rybki wyskakujace w spienionej wodzie pod wodospadem
        const u = ((time * 0.45 + k * 0.37) % 1.6) / 1.2; if (u > 1) continue;
        const x = -3 + k * 3 + (u - 0.5) * 1.6, y = -0.2 - 4 * 1.6 * u * (1 - u);
        c.save(); c.translate(x, y); c.rotate((u - 0.5) * 1.6);
        c.fillStyle = '#d8e2ea'; g.ell(c, 0, 0, 0.32, 0.1); c.fillStyle = '#9fb0bf'; g.ell(c, -0.3, 0, 0.1, 0.09); c.restore();
      }
      c.restore(); c.globalAlpha = a00;
    },
    /* zaslona wody, przez ktora przejezdza Kajtek (wejscie) i ktora spada obok sciezki pod nawisem */
    kurtyna(c, sp, time, T) {
      if (kurtynaFoto(c, sp, time, T)) return;           // 02.12: partia 8
      const W2 = sp.szer / 2, H = sp.h, n = Math.round(sp.szer * 5), pas = 14, a0 = c.globalAlpha;
      c.globalAlpha = a0 * (1 - 0.55 * SW.noc);          // noca woda nie swieci jasniej niz reszta
      for (let q = 0; q < pas; q++) {                   // przezroczysta tafla, brzegi znikaja miekko
        const x = -W2 + q * 2 * W2 / pas, e = Math.sin((q + 0.5) / pas * Math.PI), gr = c.createLinearGradient(0, -H, 0, 0);
        gr.addColorStop(0, 'rgba(225,242,248,' + (0.34 * e).toFixed(3) + ')'); gr.addColorStop(0.75, 'rgba(205,232,240,' + (0.22 * e).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(240,250,252,' + (0.45 * e).toFixed(3) + ')');
        c.fillStyle = gr; c.fillRect(x, -H, 2 * W2 / pas + 0.01, H);
      }
      c.lineCap = 'butt';
      for (let k = 0; k < n; k++) {                     // smugi spadajacej wody: przerywane linie przesuwane w dol
        const u = (k + 0.5) / n, x = -W2 + u * 2 * W2 + Math.sin(k * 7.3) * 0.06, e = Math.sin(u * Math.PI);
        c.strokeStyle = k % 3 ? 'rgba(255,255,255,' + (0.42 * e).toFixed(2) + ')' : 'rgba(170,210,225,' + (0.45 * e).toFixed(2) + ')'; c.lineWidth = 0.025 + (k % 4) * 0.012;
        c.setLineDash([0.4 + (k % 5) * 0.18, 0.3 + (k % 3) * 0.2]); c.lineDashOffset = -(time * (7 + (k % 4)) + k * 0.7);
        c.beginPath(); c.moveTo(x, -H); c.lineTo(x + Math.sin(time * 2 + k) * 0.03, 0); c.stroke();
      }
      c.setLineDash([]);
      for (let k = 0; k < n; k++) {                     // piana u dolu: miekkie, nierowne plamy (01.12: twarde biale elipsy wygladaly jak talerze); do czasu partii 8
        const u = (k + 0.5) / n, x = -W2 + u * 2 * W2 + Math.sin(k * 4.1) * 0.08, r = 0.16 + 0.07 * Math.sin(time * 5 + k * 2.1) + 0.05 * Math.sin(k * 7.7);
        swiec(c, '235,245,248', x, -0.05, r * 1.5, 0.42 * Math.sin(u * Math.PI) * (1 - 0.6 * SW.noc), 0.35, false);
      }
      c.globalAlpha = a0;
    },

    /* Hugo czeka w morzu przy plazy (rysunek z wyspy): polowa pod woda, co jakis czas fontanna */
    hugo(c, sp, time, T) {
      const im = R.img(T, 'hugo'); if (!im) return;
      const h = 4.6, w = h * im.width / im.height, bob = Math.sin(time * 1.1) * 0.12, f = sp.face || 1;
      c.save(); c.beginPath(); c.rect(-9, -12, 18, 12); c.clip();
      c.scale(f, 1);
      c.drawImage(im, -w / 2, -h * 0.66 + bob, w, h);
      const sp0 = (time * 0.22 + 0.3) % 1;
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
    /* srebrna rybka wyskakujaca z jeziora (rysunek z wyspy); sp.u = 0..1 przebieg skoku */
    rybka(c, sp, time, T) {
      const u = sp.u, x = (u - 0.5) * 2.4 * (sp.face || 1), y = -4 * 1.5 * u * (1 - u), a = Math.atan2(-(1 - 2 * u) * 6, 2.4) * (sp.face || 1);
      for (const e of [0, 1]) {
        const t = e ? (u - 0.92) / 0.5 : u / 0.5; if (t < 0 || t > 1) continue;
        c.strokeStyle = 'rgba(240,250,245,' + (0.9 * (1 - t)).toFixed(2) + ')'; c.lineWidth = 0.05;
        c.beginPath(); c.ellipse((e ? 1.2 : -1.2) * (sp.face || 1), 0, 0.25 + t * 0.7, 0.06 + t * 0.14, 0, 0, Math.PI * 2); c.stroke();
      }
      if (u >= 1) return;
      const ri = R.img(T, 'rybka'); if (!ri) return;
      c.save(); c.translate(x, y); c.rotate(a);
      const w = 0.85, h = w * ri.height / ri.width; c.scale(-(sp.face || 1), 1); c.drawImage(ri, -w / 2, -h / 2, w, h); c.restore();
    },
    /* motyle wielkosci talerza (z odcinka): ptasie skrzydla (zolto-czarne), niebieski mormon, pomaranczowy */
    motyl(c, sp, time, T) {
      const k = Math.abs(Math.sin(time * 13 + sp.c * 40)), cols = [['#1b1b22', '#f2c933'], ['#15151d', '#3b7fd6'], ['#2a1a10', '#f08a2c']][sp.v % 3];
      c.translate(0, -sp.y);
      c.rotate(Math.sin(time * 2 + sp.c * 9) * 0.25);
      /* partia 7: rysunki od Codexa (1 ptasie skrzydla, 2 niebieski mormon, 3 pomaranczowy), klatka 0 skrzydla rozlozone, 1 zlozone do gory */
      const n = sp.v % 3 + 1, im0 = R.img(T, 'motyl_' + n + '_0');
      if (im0) {
        const im = (k < 0.5 && R.img(T, 'motyl_' + n + '_1')) || im0, h = H7['motyl_' + n], w = h * im.width / im.height;
        c.scale(0.55 + 0.45 * k, 1); c.drawImage(im, -w / 2, -h / 2, w, h); return;
      }
      for (const s of [-1, 1]) {
        c.save(); c.scale(s * (0.25 + 0.75 * k), 1);
        c.fillStyle = cols[0]; c.beginPath(); c.ellipse(0.1, -0.05, 0.11, 0.08, -0.5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(0.07, 0.05, 0.07, 0.06, 0.6, 0, Math.PI * 2); c.fill();
        c.fillStyle = cols[1]; c.beginPath(); c.ellipse(0.11, -0.05, 0.065, 0.045, -0.5, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      c.fillStyle = '#1b1b22'; g.ell(c, 0, 0, 0.015, 0.06);
    },
    /* swietlik: z daleka tylko swiatlo (glow ponizej); partia 7: z bliska (do 9 m) widac owada od Codexa, odwlok swieci w rytm blyskow */
    swietlik(c, sp, time, T) {
      if (odlC(c) > 9) return;
      const b = blysk(sp, time), im = R.img(T, b > 0.25 ? 'swietlik_1' : 'swietlik_0'); if (!im) return;
      const h = H7.swietlik, w = h * im.width / im.height;
      c.translate(0, -sp.y + Math.sin(time * 0.7 + sp.c * 9) * 0.15); c.rotate(Math.sin(time * 3 + sp.c * 20) * 0.2); if (sp.c > 0.5) c.scale(-1, 1);
      c.drawImage(im, -w / 2, -h / 2, w, h);
    }
  };

  /* ---------- swiatla nocy (silnik rysuje je po zaciemnieniu, w kolejnosci glebi) ---------- */
  const blysk = (sp, time) => Math.pow(Math.max(0, Math.sin(time * (1.4 + sp.c) + sp.c * 40)), 3);
  sprites.swietlik.glow = function (c, sp, time, T) {
    const n = clamp(SW.noc * 1.4, 0, 1), b = blysk(sp, time); if (n * b < 0.03) return false;
    const A = c.globalAlpha * (1 - sm(40, 75, odl(c))); c.globalCompositeOperation = 'lighter';
    const y = -sp.y + Math.sin(time * 0.7 + sp.c * 9) * 0.15, og = odl(c) < 9 && R.img(T, 'swietlik_ogon');
    if (og) {                                           // z bliska swiatlo wychodzi z odwloka rysunku (ta sama pozycja co owad wyzej)
      const h = H7.swietlik, w = h * og.width / og.height, r = Math.sin(time * 3 + sp.c * 20) * 0.2, fl = sp.c > 0.5 ? -1 : 1;
      const dx = (SWIETLIK7[0] - 0.5) * w, dy = (SWIETLIK7[1] - 0.5) * h, x = fl * dx * Math.cos(r) - dy * Math.sin(r), yy = y + fl * dx * Math.sin(r) + dy * Math.cos(r);
      swiec(c, KOL.ziel, x, yy, 0.12, A * n * b); swiec(c, KOL.zolty, x, yy, 0.03, A * n * b);
      c.save(); c.translate(0, y); c.rotate(r); c.scale(fl, 1); c.globalAlpha = Math.min(1, A * n * (0.3 + 0.7 * b)); c.drawImage(og, -w / 2, -h / 2, w, h); c.restore();
      return true;
    }
    swiec(c, KOL.ziel, 0, y, 0.2, A * n * b); swiec(c, KOL.zolty, 0, y, 0.05, A * n * b);
    return true;
  };
  sprites.oczy.glow = function (c, sp, time, T) {      // para oczu: miga, rozglada sie; widac je, gdy robi sie ciemno
    const n = clamp((SW.noc - 0.3) / 0.5, 0, 1); if (n < 0.02 || (time * 0.31 + sp.c * 17) % 1 < 0.05) return false;
    const A = c.globalAlpha * n * (1 - sm(55, 110, odl(c))), look = Math.sin(time * 0.4 + sp.c * 30) * sp.r * 0.3, y = -sp.y;
    c.globalCompositeOperation = 'lighter';
    /* partia 7: rysunek oczu od Codexa (1 zolte okragle, 2 zielone kocie, 3 pomaranczowe duze, 4 bursztynowe male); odstep oczu = sp.r */
    const im = sp.k && R.img(T, 'oczy_' + sp.k + '_0');
    if (im) {
      const O = OCZY7[sp.k], w = sp.r / O[0], h = w * im.height / im.width;
      swiec(c, sp.col, look, y, sp.r * 1.1, 0.3 * A);
      c.globalAlpha = Math.min(1, A); c.drawImage(im, look - w / 2, y - h * O[1], w, h);
      return true;
    }
    for (const s of [-1, 1]) { swiec(c, sp.col, s * sp.r / 2 + look, y, sp.r * 0.55, 0.8 * A); swiec(c, '255,255,235', s * sp.r / 2 + look, y, sp.r * 0.16, A); }
    return true;
  };
  /* partia 7: nocne zwierzeta w ciemnosci zdradza odblask oczu (jak swiecace oczy w zaroslach). Punkty oczu jako ulamki rysunku (x, y od gory) */
  const OCZY_Z7 = { sowa: [[0.33, 0.35], [0.67, 0.35]], lori: [[0.2, 0.27], [0.44, 0.27]], cywetka: [[0.15, 0.32]], jezozwierz: [[0.13, 0.59], [0.2, 0.57]] };
  function blyskOczu(c, T, k, f, a, col) {             // ten sam uklad co rys7 (stopy w 0, 0, sink 0,01); f = strona rysunku
    const im = R.img(T, k); if (!im || a < 0.02) return false;
    const h = H7[k], w = h * im.width / im.height, ox = OX7[k] == null ? 0.5 : OX7[k];
    c.globalCompositeOperation = 'lighter';
    for (const p of OCZY_Z7[k]) {
      const x = (p[0] - ox) * w * (f > 0 ? -1 : 1), y = -h * 0.99 + p[1] * h;
      swiec(c, col, x, y, Math.max(0.035, h * 0.06), 0.75 * a); swiec(c, '255,255,235', x, y, Math.max(0.01, h * 0.016), a);
    }
    return true;
  }
  const mruga = (sp, time) => (time * 0.23 + (sp.c || 0) * 13) % 1 < 0.04;
  sprites.naSkale.glow = function (c, sp, time, T) {
    if (sp.k === 'zimorodek') return false;
    const a = nocne() * clamp((SW.noc - 0.45) / 0.3, 0, 1) * c.globalAlpha * (1 - sm(30, 60, odl(c))); if (a < 0.02 || mruga(sp, time)) return false;
    const v = sp.v ? 3 : 1, im = R.img(T, 'skala_' + v); if (!im || im.__zast) return false;
    const hk = sp.h * (sp.v ? 0.55 : 1), wk = hk * im.width / im.height, S = SKALA7[v], f = (sp.face || 1) < 0 ? -1 : 1;
    c.translate((S[0] - 0.5) * wk * f, -hk * (0.95 - S[1]) + 0.03); c.rotate(Math.sin(time * 0.6 + sp.c * 17) * 0.04);
    return blyskOczu(c, T, sp.k === 'lori' ? 'lori' : 'sowa', -f, a, KOL.bursztyn);
  };
  sprites.spacer.glow = function (c, sp, time, T) {
    const a = (sp.k === 'jezozwierz' ? clamp((SW.noc - 0.1) / 0.3, 0, 1) : nocne()) * clamp((SW.noc - 0.45) / 0.3, 0, 1) * c.globalAlpha * (1 - sm(30, 60, odl(c)));
    if (a < 0.02 || mruga(sp, time)) return false;
    const ph = time * 0.14 + sp.c * 20;
    c.translate(Math.sin(ph) * 1.5, -Math.abs(Math.sin(time * 5 + sp.c * 9)) * 0.012);
    return blyskOczu(c, T, sp.k, Math.cos(ph) > 0 ? 1 : -1, a, sp.k === 'cywetka' ? KOL.ziel : KOL.zolty);
  };
  sprites.lasSciana.karta = (sp, T, od, K) => {        // 23.12: jak wyzej, dla silnika; mirror wokol srodka kawalka, nie wokol osi karty
    const im = obrazKarty(T, trzy('las_sciana'), sp); if (!im || im.__zast) return false;
    const h = sp.h, w = h * im.width / im.height, x0 = sp.side > 0 ? 0 : -w;
    K.im = im; K.w = w; K.h = h; K.y0 = -h * 0.995; K.fl = (sp.face || 1) < 0; K.x0 = K.fl ? -x0 - w : x0; K.sh = 0; K.pl = null; return true;
  };
  sprites.swiecace.glow = function (c, sp, time, T) {   // jasne czesci rosliny (osobny rysunek _swiatlo) i poswiata na ziemi wokol niej
    const n = SW.noc; if (n < 0.03) return false;
    const im = obrazKarty(T, trzy('swiecace'), sp); if (!im) return false;
    const q = ((sp.v || 0) % 3) + 1, gl = R.img(T, 'swiecace_' + q + '_swiatlo'), col = [KOL.cyjan, KOL.ziel, KOL.fiolet][q - 1];
    const A = c.globalAlpha * n * (0.8 + 0.2 * Math.sin(time * 1.3 + sp.c * 20)) * (1 - sm(50, 110, odl(c))), h = sp.h, w = h * im.width / im.height;
    c.globalCompositeOperation = 'lighter';
    swiec(c, col, 0, -0.02, h * 1.8, 0.4 * A, 0.22);
    if (gl) { c.globalAlpha = Math.min(1, A); if ((sp.face || 1) < 0) c.scale(-1, 1); c.drawImage(gl, -w / 2, -h * 0.95, w, h); }
    return true;
  };
  function swiatlaPodow(keys, shK) {                    // swiecace strakI na lianach (pozycje zapisane przy malowaniu zastepstwa)
    return function (c, sp, time, T) {
      const n = SW.noc; if (n < 0.03) return false;
      const im = obrazKarty(T, keys, sp); if (!im || !im.__pody) return false;
      const h = sp.h, w = h * im.width / im.height, f = (sp.face || 1) < 0 ? -1 : 1, A = c.globalAlpha * n * (1 - sm(30, 80, odl(c)));
      if (A < 0.02) return false;
      c.globalCompositeOperation = 'lighter';
      for (const [u, v, k] of im.__pody) {
        const a = A * (0.6 + 0.4 * Math.sin(time * (0.8 + k * 0.3) + u * 40 + (sp.c || sp.v || 0) * 7));
        swiec(c, [KOL.cyjan, KOL.ziel, KOL.roz, KOL.fiolet][k % 4], (u - 0.5) * w * f, -h + v * h, 0.09, a, 1, false);
      }
    };
  }
  sprites.liany.glow = swiatlaPodow(trzy('liany'));
  sprites.korona.glow = swiatlaPodow(['korona_1', 'korona_2', 'korona_3']);
  sprites.lianyNad.glow = swiatlaPodow(trzy('liany_nad'));

  /* ---------- pyton: zwisa z galezi, spada jak mokra lina (PLASK!) i ucieka w krzaki ---------- */
  function wazLinia(c, pts, gr, glowaW) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    const sciezka = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length - 1; k++) { const mx = (pts[k][0] + pts[k + 1][0]) / 2, my = (pts[k][1] + pts[k + 1][1]) / 2; c.quadraticCurveTo(pts[k][0], pts[k][1], mx, my); } const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); };
    sciezka(); c.strokeStyle = INK; c.lineWidth = gr + 0.045; c.stroke();
    sciezka(); c.strokeStyle = '#7b7434'; c.lineWidth = gr; c.stroke();
    sciezka(); c.setLineDash([gr * 0.8, gr * 1.2]); c.strokeStyle = '#4a4a22'; c.lineWidth = gr * 0.62; c.stroke(); c.setLineDash([]);
    sciezka(); c.strokeStyle = 'rgba(226,210,150,0.55)'; c.lineWidth = gr * 0.16; c.stroke();
    const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    c.save(); c.translate(b[0], b[1]); c.rotate(ang);
    c.beginPath(); c.ellipse(0.06, 0, glowaW, gr * 0.62, 0, 0, Math.PI * 2); c.fillStyle = '#857d3a'; c.fill(); outline(c, 0.022);
    c.fillStyle = '#f2df6a'; g.circle(c, 0.12, -gr * 0.28, 0.032); c.fillStyle = '#16161e'; g.ell(c, 0.125, -gr * 0.28, 0.008, 0.024);
    c.restore();
  }
  /* 01.12 wieczor, partia 7: pyton z rysunkow od Codexa. wisi: przewieszony przez galaz trzema lukami, glowa po prawej, co 3 s pokazuje jezyk;
     spada: najpierw prosto w dol (spada_0), potem skosem (spada_1); plask: lezy oszolomiony (spirale w oczach); ucieka: pelza w lewo w krzaki */
  function pytonPliki(c, sp, time, T) {
    const iw = R.img(T, 'pyton_wisi_0'); if (!iw || iw.__zast) return false;
    const el = time - PY.t0, Y = -4.55, w0 = PY7.wisi * iw.width / iw.height, xg = (PY7.glowaX - 0.5) * w0;
    if (PY.faza === 'nie') return true;
    if (PY.faza === 'wisi') {
      const im = (((time + 0.3) % 3.1) < 0.7 && R.img(T, 'pyton_wisi_1')) || iw;
      c.drawImage(im, -w0 / 2, Y - PY7.galaz * PY7.wisi + Math.sin(time * 1.3) * 0.012, w0, PY7.wisi);   // wewnetrzny szczyt lukow lezy na galezi
      return true;
    }
    if (PY.faza === 'spada') {
      const t = clamp(el / 0.55, 0, 1);
      if (t < 0.5) {                                    // prosto w dol spod miejsca, gdzie wisiala glowa
        const im = R.img(T, 'pyton_spada_0'); if (!im) return true;
        const h = PY7.spada0, w = h * im.width / im.height, top = Y - 0.2 + 4.6 * t * t;
        c.drawImage(im, xg - PY7.spada0X * w, top, w, h); return true;
      }
      const im = R.img(T, 'pyton_spada_1'); if (!im) return true;   // skosem, glowa (z lewej u dolu) prawie przy ziemi
      const h = PY7.spada1, w = h * im.width / im.height, dol = -(1 - t) * 1.3;
      c.drawImage(im, xg - 0.75 * w, dol - h, w, h); return true;
    }
    const ucieka = PY.faza === 'ucieka';
    const im = ucieka ? R.img(T, 'pyton_pelza_' + (Math.floor(time * 7) % 2)) : R.img(T, 'pyton_lezy'); if (!im) return true;
    const h = ucieka ? PY7.pelza : PY7.lezy, w = h * im.width / im.height;
    plama(c, w * 0.42, 0.5, 0.3);
    c.globalAlpha *= ucieka ? clamp(3.4 - el, 0, 1) : 1;
    if (!ucieka) {                                      // PLASK: przy uderzeniu splaszczony, potem wraca; kreski rozpryskow
      const k = clamp((el - 0.55) / 0.4, 0, 1);
      c.strokeStyle = 'rgba(80,62,34,' + (1 - k).toFixed(2) + ')'; c.lineWidth = 0.05;
      for (let j = 0; j < 9; j++) { const a = Math.PI + j / 8 * Math.PI, r0 = 0.5 + k * 0.4; c.beginPath(); c.moveTo(Math.cos(a) * r0 * 2.6, Math.sin(a) * r0 * 0.6); c.lineTo(Math.cos(a) * (r0 + 0.35) * 2.6, Math.sin(a) * (r0 + 0.35) * 0.6); c.stroke(); }
      c.scale(1 + 0.12 * (1 - k), 1 - 0.3 * (1 - k));
    }
    c.drawImage(im, -w / 2, -h * 0.97, w, h);
    return true;
  }
  function pytonRysuj(c, sp, time) {
    const el = time - PY.t0, Y = -4.55;                 // galaz na wysokosci ok. 4,6 m (rysunek drzewo_galaz)
    if (PY.faza === 'nie') return;
    if (PY.faza === 'wisi') {                           // zwiniety na galezi, glowa zwisa i kolysze sie nad sciezka
      const pts = [];
      for (let k = 0; k <= 10; k++) pts.push([-1.0 + k * 0.2, Y - 0.07 + Math.sin(k * 1.6) * 0.09]);
      const sw = Math.sin(time * 1.3) * 0.25;
      for (let k = 1; k <= 7; k++) pts.push([1.0 + Math.sin(k * 0.8) * 0.18 + sw * k / 7, Y + k * 0.2]);
      wazLinia(c, pts, 0.17, 0.17);
      const fl = Math.floor(time * 3) % 4 === 0, l = pts[pts.length - 1];
      if (fl) { c.strokeStyle = '#d2394f'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(l[0], l[1] + 0.1); c.lineTo(l[0] - 0.03, l[1] + 0.24); c.stroke(); }
      return;
    }
    if (PY.faza === 'spada') {                          // 0,55 s: lina spada i obraca sie na plasko
      const t = clamp(el / 0.55, 0, 1), y0 = Y + 4.3 * t * t, rot = t * 1.35, pts = [];
      for (let k = 0; k <= 12; k++) { const s = k / 12 * 2.8; pts.push([0.6 + Math.sin(rot) * (s - 1.4) + Math.sin(k + time * 9) * 0.06, Math.min(-0.09, y0 + Math.cos(rot) * (s - 1.4))]); }
      wazLinia(c, pts, 0.17, 0.17);
      return;
    }
    const ucieka = PY.faza === 'ucieka', ph = ucieka ? time * 9 : 0, pts = [];
    for (let k = 0; k <= 14; k++) pts.push([-1.5 + k * 0.22, -0.09 - Math.sin(k * 0.75 - ph) * 0.06 + (ucieka ? 0 : Math.sin(k * 0.9) * 0.02)]);
    c.globalAlpha *= ucieka ? clamp(3.4 - el, 0, 1) : 1;
    c.save(); c.scale(1, 0.55); c.translate(0, 0.07);   // lezy na ziemi: splaszczony w glab
    for (const p of pts) p[0] += Math.sin(p[0] * 2.4 - ph) * 0.3;
    wazLinia(c, pts.map((p) => [p[0], p[1] - 0.08]), 0.17, 0.17);
    c.restore();
    if (!ucieka && el < 0.95) {                         // PLASK: kreski rozpryskow
      const k = (el - 0.55) / 0.4; c.strokeStyle = 'rgba(80,62,34,' + (1 - k).toFixed(2) + ')'; c.lineWidth = 0.05;
      for (let j = 0; j < 9; j++) { const a = Math.PI + j / 8 * Math.PI, r0 = 0.5 + k * 0.4; c.beginPath(); c.moveTo(Math.cos(a) * r0 * 2.2, Math.sin(a) * r0 * 0.6); c.lineTo(Math.cos(a) * (r0 + 0.35) * 2.2, Math.sin(a) * (r0 + 0.35) * 0.6); c.stroke(); }
    }
  }

  /* ---------- rozstawienie obiektow: place(i) wolane raz dla kazdego metra trasy ---------- */
  /* co rosnie w danym miejscu: wagi typow */
  function las(zl) {
    if (inZ(zl, 'bambusy')) return { bambus: 7, drobne: 2, trawa: 2, paproc: 2, krzak: 1, skala: 0.6, drzewo: 0.4, liany: 0.8, zarosla: 1, monstera: 0.5, helikonia: 0.3, olbrzym: 0.15 };
    if (zl < Z.start[1] + 20 || zl > 1715) return { palma: 4, palmaWachlarz: 2, arekowa: 1.2, banan: 1.5, paproc: 2, krzak: 1.6, kwiaty: 1.4, helikonia: 1.2, trawa: 2, drobne: 2, skala: 0.4, drzewo: 0.6, liany: 0.4, zarosla: 2, monstera: 0.8, olbrzym: 0.3 };
    if (inZ(zl, 'plaza')) return { palma: 4, palmaWachlarz: 1.5, skala: 1, paproc: 1, krzak: 1, kwiaty: 0.6, drzewo: 0.5, liany: 0.2, zarosla: 1.5, trawa: 2, drobne: 1.5, banan: 1 };
    if (inZ(zl, 'wodospad')) return { drzewo: 2.2, paproc: 2, krzak: 2, skala: 2, liany: 1.2, palma: 0.7, bambus: 0.4, kwiaty: 0.6, zarosla: 3, paprocDrzewiasta: 2, banan: 1, monstera: 1.5, drobne: 2.5, trawa: 1.5, helikonia: 0.8, olbrzym: 0.5, arekowa: 0.8, palmaWachlarz: 1 };
    return { drzewo: 2.4, paproc: 3, krzak: 2.5, liany: 1.8, palma: 0.8, skala: 0.8, bambus: 0.5, kwiaty: 0.8, zarosla: 3, drobne: 3, trawa: 2, monstera: 2, helikonia: 1.2, palmaWachlarz: 1.5, banan: 1.5, paprocDrzewiasta: 1.5, arekowa: 1.5, olbrzym: 0.7 };
  }
  function losujTyp(wag, u, typy) {
    let s = 0; for (const t of typy) s += wag[t] || 0; if (!s) return null;
    let x = u * s; for (const t of typy) { x -= wag[t] || 0; if (x < 0) return t; }
    return typy[typy.length - 1];
  }
  /* piec pasow po kazdej stronie (27.11): na samym skraju sciezki drobnica i paprocie (nachodza na sciezke), przy niej krzewy, helikonie,
     wachlarzowe palmy, potem zielona sciana z bananowcow, paproci drzewiastych i smuklych palm, dalej drzewa, w glebi olbrzymy */
  const PAS_LAS = [
    { p: 0.85, a: -0.55, b: 0.6, typy: ['drobne', 'trawa', 'paproc', 'monstera', 'kwiaty', 'skala', 'helikonia'] },
    { p: 0.6, a: 0.6, b: 3.4, typy: ['paproc', 'krzak', 'kwiaty', 'helikonia', 'monstera', 'palmaWachlarz', 'trawa', 'skala', 'liany', 'banan'] },
    { p: 0.42, a: 3.4, b: 8, typy: ['zarosla', 'banan', 'paprocDrzewiasta', 'arekowa', 'bambus', 'krzak', 'helikonia', 'palmaWachlarz'] },
    { p: 0.28, a: 8, b: 16, typy: ['drzewo', 'palma', 'arekowa', 'bambus', 'zarosla', 'liany', 'banan', 'paprocDrzewiasta', 'olbrzym'] },
    { p: 0.2, a: 17, b: 44, typy: ['drzewo', 'palma', 'bambus', 'olbrzym', 'arekowa'] }
  ];
  const WYS = {
    drobne: [[0.15, 0.35]], trawa: [[0.4, 0.9], [0.5, 1.0]], paproc: [[0.8, 1.4], [1.0, 1.6]], monstera: [[0.9, 1.5], [1.0, 1.8]], kwiaty: [[0.6, 1.0], [0.7, 1.1]],
    skala: [[0.3, 0.6], [0.5, 1.1], [1.3, 2.6]], helikonia: [[1.0, 1.6], [1.2, 2.0], [1.4, 2.2]], palmaWachlarz: [[1.4, 2.4], [1.6, 2.8], [2, 3.2]],
    krzak: [[1.0, 1.6], [1.3, 2.1], [2.3, 3.6]], liany: [[5.5, 7.5], [5.5, 7.5], [6, 8], [6.5, 8.5]], zarosla: [[3, 4.5], [3, 4.5], [3.2, 4.8], [3.5, 5.2], [4, 5.5]],
    banan: [[3, 4.5], [3, 4.5], [3.2, 4.8], [3.5, 5]], paprocDrzewiasta: [[3, 4.5], [3, 4.5], [3.5, 5.5], [4, 6]], arekowa: [[5, 7], [5, 7], [6, 8], [6, 9], [7, 10]],
    bambus: [[6, 8], [6, 8], [7, 10], [8, 11], [10, 14]], palma: [[7, 9], [7, 9], [7, 9], [8, 11], [9, 13]], drzewo: [[9, 13], [9, 13], [9, 13], [12, 17], [15, 23]], olbrzym: [[28, 36]]
  };
  const SZEROKIE = { drzewo: 30, bambus: 30, palma: 30, zarosla: 30, olbrzym: 40, arekowa: 30, banan: 20, paprocDrzewiasta: 20 };
  function gestosc(zl, b) {
    if (inZ(zl, 'bambusy')) return b > 1 ? 1.5 : 1;
    if (inZ(zl, 'sciezka')) return 1.15;
    if (inZ(zl, 'slonie')) return 1.1;
    return 1;
  }
  function rozsyp(j, si, b, rnd) {                      // co stoi na metrze j po stronie si (0 lewa, 1 prawa) w pasie b; albo null
    const zl = wrap(j), B = PAS_LAS[b], side = si ? 1 : -1;
    if (zl > Z.kurtyna[0] - 8 && zl < Z.kurtyna[1] + 3) return null;          // pod nawisem tylko skala i woda
    const polanka = side < 0 && zl > 574 && zl < 624 && b > 0 && b < 4;         // polanka ze stadem: 30.11 wieczor (Jakub: za malo zieleni) za stadem
    if (polanka && b === 2) return null;                                         // od 13 m gaszcz, przed stadem tylko niskie rosliny
    if (side > 0 && zl > 664 && zl < 760) return null;                         // otwarcie na plaze
    if (rnd(j, 300 + b * 10 + si) >= B.p * gestosc(zl, b) * GESTOSC) return null;
    const far = rnd(j, 301 + b * 10 + si), off = side * (RW + B.a + far * (B.b - B.a));
    if (side > 0 && off > shore(j) - (b > 1 ? 3 : 1.6)) return null;           // nic nie stoi w wodzie
    if (side > 0 && b === 4 && zl > 1370 && zl < 1470) return null;           // za skala wodospadu
    if (polanka && b === 3 && Math.abs(off) < RW + 13) return null;
    const t = losujTyp(las(zl), rnd(j, 302 + b * 10 + si), B.typy);
    if (t && okno7(zl, side, b) && t !== 'drobne' && t !== 'trawa') return null;   // partia 7: widok na zwierze
    if (polanka && b === 1 && ['paproc', 'trawa', 'kwiaty', 'skala'].indexOf(t) < 0) return null;
    return t ? { t, off, far } : null;
  }
  /* wariant (0..2) inny niz u poprzedniej takiej samej karty w tym pasie w ciagu 40 m (Jakub: bez powtorek jedna po drugiej) */
  function wariantR(j, si, b, t, rnd, d) {
    let v = Math.floor(rnd(j, 330 + b * 10 + si) * 3);
    if (d >= 8) return v;
    for (let k = 1; k <= 40; k++) {
      const p = rozsyp(j - k, si, b, rnd); if (!p || p.t !== t) continue;
      const pv = wariantR(j - k, si, b, t, rnd, d + 1);
      if (pv === v) v = (pv + 1 + Math.floor(rnd(j, 331 + b * 10 + si) * 2)) % 3;
      break;
    }
    return v;
  }
  /* stado przy drzewie z pytonem: [metr, slon, odleglosc od skraju sciezki po lewej]. Siedem sloni jak w odcinku;
     maluch (wnuk Eda) idzie za mama i trzyma traba jej ogon, Tadzik (maly slon, zartownis) idzie na koncu */
  /* 01.12: czwarte pole = slon je bambus z kepy przed soba (pozy je_0, je_1). Maluch trzyma ogon mamy i nie je */
  const STADO = [[584, 'b', 8, 1], [590, 'a', 4.1, 1], [597, 'mama', 4.9, 1], [597, 'maly', 7.85], [604, 'b', 10.5, 1], [609, 'ed', 3.2, 1], [616, 'tadzik', 5.5, 1]];
  const BAMBUS_STADO = [[591, 2.0, 3.8, 0, 1], [598, 2.7, 4.1, 1, -1], [605, 8.3, 4.4, 2, 1], [610, 1.5, 3.6, 2, -1], [617, 3.3, 3.6, 1, 1], [586, 6.0, 4.2, 2, -1]];   // [metr, od skraju sciezki, wysokosc, wariant, strona rysunku]
  /* 01.12 wieczor, partia 7: [metr petli, sprite, odleglosc od osi (albo funkcja brzegu sh), pola]. face 1 = rysunek odwrocony w prawo.
     Na brzegu jeziora (brzeg 9 m od osi) nie rosna tu trzciny (BRZEG7), zeby wydry i krokodyla bylo widac */
  const ZWIERZETA7 = [
    [40, 'zolw', RW + 0.6, { face: -1, h: 0.35 }], [1752, 'zolw', -(RW + 0.6), { face: 1, h: 0.35 }],
    [140, 'spacer', RW + 1.0, { k: 'jezozwierz', h: 0.8 }], [1726, 'spacer', -(RW + 1.0), { k: 'jezozwierz', h: 0.8 }],
    [176, 'wiewiorka', -(RW + 0.5), { face: 1, h: 0.7 }], [1631, 'wiewiorka', RW + 0.5, { face: -1, h: 0.7 }],
    [212, 'spacer', -(RW + 1.0), { k: 'cywetka', h: 0.5 }], [1657, 'spacer', RW + 1.0, { k: 'cywetka', h: 0.5 }],
    [287, 'naSkale', -(RW + 1.6), { k: 'sowa', v: 0, h: 1.2, face: 1 }], [1702, 'naSkale', RW + 1.5, { k: 'sowa', v: 1, h: 1.5, face: -1 }],
    [322, 'makak', RW + 0.6, { face: -1, h: 0.8 }], [1689, 'makak', -(RW + 0.6), { face: 1, h: 0.8 }],
    [396, 'naSkale', RW + 1.4, { k: 'lori', v: 1, h: 1.4, face: 1 }], [1621, 'naSkale', -(RW + 1.6), { k: 'lori', v: 0, h: 1.0, face: -1 }],
    [466, 'gaur', -(RW + 7), { face: 1, h: 2.2, w: 15 }], [471, 'gaur', -(RW + 10), { face: -1, h: 2.2, w: 15 }], [527, 'gaur', RW + 7.5, { face: -1, h: 2.2, w: 15 }],
    [931, 'tygrys', -(RW + 1.3), { k: 'bawi', face: 1, h: 0.9 }], [933, 'tygrys', -(RW + 2.4), { k: 'spi', face: 1, h: 0.6 }],
    [1172, 'zaba', (sh) => sh - 0.8, { h: 0.3 }], [1302, 'zaba', (sh) => sh - 0.6, { h: 0.3 }],
    [1185, 'wydra', (sh) => sh - 1.3, { k: 'siedzi', face: -1, h: 1.0 }], [1186, 'wydra', (sh) => sh - 0.6, { k: 'mala', face: -1, h: 0.5 }],
    [1199, 'naSkale', (sh) => sh + 0.9, { k: 'zimorodek', v: 0, h: 0.8, face: -1 }],
    [1216, 'krokodyl', (sh) => sh - 2.2, { k: 'brzeg', face: 1, h: 0.8, w: 10 }],
    [1246, 'wydra', (sh) => sh + 3.5, { k: 'plywa', h: 0.4, w: 10 }], [1270, 'krokodyl', (sh) => sh + 4.5, { k: 'oczy', face: -1, h: 0.35, w: 8 }],
    [1549, 'zaba', 1.2, { h: 0.3 }], [1588, 'zaba', -1.2, { h: 0.3 }]
  ];
  /* 15.12 wieczor, partia 9: zwierzeta wygladajace zza krzakow przy sciezce, aleksandretty na krzaku, czaple i nosorozec na brzegu jeziora */
  const ZWIERZETA9 = [
    [168, 'zaglada', RW + 1.1, { k: 'jelen', face: -1, v: 1 }], [238, 'zaglada', -(RW + 1.0), { k: 'langur', face: 1, v: 0 }],
    [270, 'naKrzaku', RW + 1.2, { face: -1, v: 2 }], [352, 'zaglada', RW + 1.0, { k: 'tygrysiatko', face: -1, v: 2 }],
    [1236, 'czapla', (sh) => sh - 0.5, { face: -1, w: 12 }], [1318, 'czapla', (sh) => sh - 0.4, { face: 1, w: 12 }],
    [1342, 'nosorozec', (sh) => Math.max(RW + 3.5, sh - 3.2), { face: -1, w: 15 }],
    [1612, 'zaglada', RW + 1.0, { k: 'langur', face: -1, v: 1 }], [1680, 'naKrzaku', -(RW + 1.2), { face: 1, v: 0 }],
    [1745, 'zaglada', -(RW + 1.1), { k: 'jelen', face: 1, v: 2 }]
  ];
  ZWIERZETA7.push(...ZWIERZETA9);
  const BRZEG7 = [1185, 1216, 1236, 1318, 1342];
  /* przed kazdym zwierzeciem (patrzac od Kajtka) po jego stronie nie rosna wyzsze rosliny z blizszych pasow, inaczej je zaslaniaja:
     [metr, strona, do ktorego pasa, ile metrow przed]; zwierzeta na brzegu jeziora (funkcja brzegu) stoja ok. 7-9 m od osi */
  const OKNA7 = ZWIERZETA7.map((a) => { const off = typeof a[2] === 'function' ? 9 : a[2], d = Math.abs(off); return [a[0], off < 0 ? -1 : 1, d > 4.2 ? 2 : 1, d > 7 ? 18 : d > 4.2 ? 14 : 11]; });
  const okno7 = (zl, side, b) => OKNA7.some((o) => o[1] === side && b <= o[2] && zl > o[0] - o[3] && zl < o[0] + 2);
  /* 01.12: pasy skraju lasu (las_sciana): ciagla sciana drugiego planu co 26 m i trzeciego co 44 m po kazdej stronie, przed nimi
     pojedyncze drzewa z PLANY. [co ile metrow, wewnetrzna krawedz od skraju sciezki od-do, wysokosc od-do] */
  const SCIANY = [{ co: 26, a: 44, b: 52, h: [22, 28] }, { co: 44, a: 92, b: 110, h: [30, 38] }];
  function scianaV(zl, u) {                             // 0 las z olbrzymami, 1 palmy i paprocie drzewiaste, 2 gaj bambusowy
    if (inZ(zl, 'bambusy')) return u < 0.75 ? 2 : 0;
    if (zl < 150 || zl > 1700 || inZ(zl, 'plaza') || inZ(zl, 'wodospad')) return u < 0.6 ? 1 : 0;
    return u < 0.75 ? 0 : 1;
  }
  /* 30.11 wieczor (Jakub: brakuje drugiego planu drzew, potem trzeciego, dopiero tlo): dwie dalsze sciany lasu po obu stronach.
     Gaszcz (zarosla) robi ciagla sciane, nad nia drzewa; w lesie bambusowym bambus. Nic w wodzie i za skala wodospadu. */
  const PLANY = [{ a: 45, b: 70, pw: 0.085, hw: [8, 11], pt: 0.1, ht: [16, 26] }, { a: 90, b: 140, pw: 0.07, hw: [12, 16], pt: 0.07, ht: [22, 34] }];
  function drzewoPlanu(zl, u) {
    if (inZ(zl, 'bambusy')) return u < 0.8 ? 'bambus' : 'drzewo';
    if (zl < 150 || zl > 1700 || inZ(zl, 'plaza')) return u < 0.5 ? 'palma' : u < 0.8 ? 'drzewo' : 'olbrzym';
    return u < 0.55 ? 'drzewo' : u < 0.85 ? 'olbrzym' : 'palma';
  }
  function place(i, rnd, RW) {
    const zl = wrap(i), out = [], sh = shore(i);
    if (zl === 24) out.push({ t: 'kajoStart', off: -(RW + 1.3), w: 4 });
    /* zaslony na zakretach: cztery karty od 4 m przed zakretem, po wewnetrznej stronie luku, kazda w innym wariancie */
    for (const b of BENDS) {
      if (!b[3]) continue;
      const k = zl - (b[0] - 4);
      if (k < 0 || k > 33 || k % 11) continue;
      const side = b[2] > 0 ? 1 : -1, n = k / 11;
      const h = b[3] === 'drzewo' ? 9 + rnd(i, 201) * 4 : b[3] === 'bambus' ? 8 + rnd(i, 201) * 3 : b[3] === 'skala' ? 3.2 + rnd(i, 201) * 1.6 : 2.6 + rnd(i, 201) * 1.0;
      out.push({ t: 'zaslona_' + b[3], side, off: side * (RW + 0.6 + n * 0.4), h: h * (1 - n * 0.08), face: (n % 2 ? -1 : 1) * (rnd(i, 202) < 0.5 ? -1 : 1), v: (Math.floor(rnd(b[0], 203) * 3) + n) % 3, w: 80 });
    }
    /* zielony tunel nad waska sciezka i luki z pochylonych bambusow */
    /* 30.11 wieczor: kotara lian (prosty gorny brzeg zdjecia) wisi tylko pod lukiem korony, w tym samym metrze i za nim,
       gornym brzegiem w lisciach luku; wczesniej wisiala sama i z daleka widac bylo prostokat */
    if (((inZ(zl, 'sciezka') && zl > 140 && zl < 420) || (zl > 440 && zl < 560) || (zl > 1565 && zl < 1760)) && zl % 9 === 7) {
      if (rnd(i, 214) < 0.55) out.push({ t: 'lianyNad', off: (rnd(i, 216) - 0.5) * 0.6, h: 7.6, v: Math.floor(rnd(i, 215) * 3), face: rnd(i, 217) < 0.5 ? -1 : 1, w: 30 });
      out.push({ t: 'korona', off: 0, h: 8.5, v: Math.floor(rnd(i, 211) * 3), w: 30 });
    }
    const dzikie = !inZ(zl, 'bambusy') && !inZ(zl, 'plaza') && !(zl > Z.kurtyna[0] - 30 && zl < Z.kurtyna[1] + 4) && zl > 60 && zl < 1780;
    for (let si = 0; si < 2; si++) {
      const side = si ? 1 : -1, wolne = !(side < 0 && zl > 572 && zl < 626) && !(side > 0 && (inZ(zl, 'plaza') || shore(i) < 40)) && !(zl > Z.kurtyna[0] - 8 && zl < Z.kurtyna[1] + 3);
      if (!wolne) continue;
      /* ogromne drzewa przy sciezce (jak na zdjeciu Jakuba ze sloniem): co 16 m srednio po kazdej stronie, nie blizej niz 9 m od siebie.
         30.11: zdjecia od Codexa maja korzenie podporowe na ok. 70% szerokosci (przy 30 m wysokosci ok. 14 m), wiec pien stoi tak daleko, zeby konce korzeni
         zostaly ok. 1 m od skraju sciezki: RW + 1 m + 1/3 wysokosci (11,7-15,4 m; bylo 3,2-7,2 m dla waskich zastepstw) */
      const pO = inZ(zl, 'bambusy') ? 0.015 : 0.085, jest = (j) => rnd(j, 701 + si) < pO;
      if (jest(i)) { let blisko = false; for (let k = 1; k <= 7 && !blisko; k++) blisko = jest(i - k); if (!blisko) {
        const hO = 28 + rnd(i, 705 + si) * 8, offO = side * (RW + 1 + 0.33 * hO + rnd(i, 703 + si) * 3);
        /* konar nad sciezke z co drugiego olbrzyma: dlugosc tak, zeby koniec siegal nad srodek sciezki (+-1,5 m), nasada 8-11 m nad ziemia */
        if (dzikie && rnd(i, 721 + si) < 0.5) { const L = Math.abs(offO) + (rnd(i, 723 + si) - 0.3) * 3; out.push({ t: 'konar', side, off: offO, h: L / 0.97 / 1.067, ya: 8 + rnd(i, 725 + si) * 3, c: rnd(i, 727 + si), w: 40 }); }
        out.push({ t: 'olbrzym', off: offO, h: hO, v: Math.floor(rnd(i, 707 + si) * 3), face: rnd(i, 709 + si) < 0.5 ? -1 : 1, w: 40 });
      } }
      /* liscie palm, galezie i rotang zwisaja od boku nad sciezke */
      if (dzikie && !(zl > 556 && zl < 601) && rnd(i, 711 + si) < (inZ(zl, 'wodospad') ? 0.04 : 0.14)) out.push({ t: 'nad', side, off: side * (RW + 0.2 + rnd(i, 713 + si) * 1.3), h: 5 + rnd(i, 715 + si) * 2, v: Math.floor(rnd(i, 717 + si) * 3), c: rnd(i, 719 + si), w: 30 });
    }
    if (zl > 840 && zl < 1052 && zl % 13 === 4) out.push({ t: 'lukBambus', off: 0, h: 8.2, v: Math.floor(rnd(i, 212) * 2), face: rnd(i, 213) < 0.5 ? -1 : 1, w: 30 });
    /* rosliny w pieciu pasach po obu stronach */
    for (let si = 0; si < 2; si++) for (let b = 0; b < PAS_LAS.length; b++) {
      const p = rozsyp(i, si, b, rnd); if (!p) continue;
      const r = WYS[p.t][Math.min(b, WYS[p.t].length - 1)], v = wariantR(i, si, b, p.t, rnd, 0);
      out.push({ t: p.t, off: p.off, h: r[0] + (r[1] - r[0]) * rnd(i, 340 + b * 10 + si), face: rnd(i, 341 + b * 10 + si) < 0.5 ? -1 : 1, v, w: SZEROKIE[p.t] || 15 });
    }
    for (let si = 0; si < 2; si++) for (let b = 0; b < PLANY.length; b++) for (let q = 0; q < 2; q++) {
      const P = PLANY[b], side = si ? 1 : -1, n = 800 + b * 40 + si * 20 + q * 5;
      if (rnd(i, n) >= (q ? P.pt : P.pw) * GESTOSC) continue;
      const off = side * (RW + P.a + rnd(i, n + 1) * (P.b - P.a));
      if (side > 0 && (off > sh - 4 || (zl > 1340 && zl < 1480))) continue;
      const hr = q ? P.ht : P.hw, t = q ? drzewoPlanu(zl, rnd(i, n + 2)) : (inZ(zl, 'bambusy') ? 'bambus' : 'zarosla');
      out.push({ t, off, h: hr[0] + (hr[1] - hr[0]) * rnd(i, n + 3), v: Math.floor(rnd(i, n + 4) * 3), face: rnd(i, n + 1) < 0.5 ? -1 : 1, w: 160 });
    }
    for (let si = 0; si < 2; si++) for (let b = 0; b < SCIANY.length; b++) {
      const S = SCIANY[b], side = si ? 1 : -1; if ((zl + si * 13 + b * 7) % S.co) continue;
      const off = side * (RW + S.a + rnd(i, 860 + b * 4 + si) * (S.b - S.a));
      if (side > 0 && (off > sh - 6 || (zl > 1330 && zl < 1490))) continue;   // nic w wodzie i za skala wodospadu
      out.push({ t: 'lasSciana', side, off, h: S.h[0] + (S.h[1] - S.h[0]) * rnd(i, 862 + b * 4 + si), v: scianaV(zl, rnd(i, 864 + b * 4 + si)), face: rnd(i, 866 + b * 4 + si) < 0.5 ? -1 : 1, w: 130 });
    }
    /* cien koron na sciezce i przy niej (30.11 wieczor, Jakub: brakuje cieni): plamy cienia ze swiatlem w dziurach, co ok. 4 m */
    if (zl % 4 === 2 && !inZ(zl, 'plaza') && !(zl > Z.kurtyna[0] - 6 && zl < Z.kurtyna[1] + 2) && zl > 20 && !(zl > 1160 && zl < 1360 && rnd(i, 902) < 0.5))
      out.push({ t: 'cienKoron', off: (rnd(i, 901) - 0.5) * 5, k: 0.8 + rnd(i, 903) * 0.6 });
    /* drzewo z galezia nad sciezka, pyton (w dynamic) i stado */
    if (zl === PYTON_Z) out.push({ t: 'drzewoGalaz', off: -(RW + 1.8), h: 8, w: 40 });
    /* 30.11 wieczor (Jakub: slonie powinny miec przed soba bambusy i niektore je jesc): kepa bambusa metr za sloniem, blizej sciezki,
       na wysokosci traby; bambusy i gaszcz za stadem. Pozy z bambusem w trabie zamowione u Codexa (partia 5) */
    for (const s of BAMBUS_STADO) if (zl === s[0]) out.push({ t: 'bambusMlody', off: -(RW + s[1]), h: s[2], v: s[3], face: s[4], w: 20 });
    if (zl > 578 && zl < 622 && zl % 5 === 1) out.push({ t: 'bambus', off: -(RW + 12.5 + rnd(i, 231) * 4), h: 7 + rnd(i, 232) * 3, v: Math.floor(rnd(i, 233) * 3), face: rnd(i, 234) < 0.5 ? -1 : 1, w: 30 });
    for (const s of STADO) if (zl === s[0]) out.push({ t: 'slon', k: s[1], je: !!s[3], off: -(RW + s[2]), face: 1, c: rnd(i, 221 + Math.round(s[2] * 7)), w: 30 });
    if (zl === 586) out.push({ t: 'malpaHusta', k: 'makak', off: RW + 1.4, face: -1, c: 0.3, w: 20 });
    /* las bambusowy: slonie jedza mlody bambus (kepa metr dalej, blizej sciezki), a Ed niesie Kajo na glowie */
    if (zl === 905) out.push({ t: 'slon', k: 'a', je: true, off: RW + 3.6, face: -1, c: 0.6, w: 30 });
    if (zl === 906) out.push({ t: 'bambusMlody', off: RW + 1.6, h: 3.7, v: 2, face: -1, w: 20 });
    if (zl === 975) out.push({ t: 'slon', k: 'b', je: true, off: -(RW + 3.8), face: 1, c: 0.2, w: 30 });
    if (zl === 976) out.push({ t: 'bambusMlody', off: -(RW + 1.8), h: 3.9, v: 0, face: 1, w: 20 });
    if (zl === 1046) out.push({ t: 'edKajo', off: -(RW + 3.4), face: 1, c: 0.9, w: 30 });
    if (zl === 1054) out.push({ t: 'slon', k: 'tadzik', off: -(RW + 4.6), face: 1, c: 0.45, w: 30 });   // Tadzik idzie za Edem
    /* otwarcie na skalista plaze: piasek, skaly na brzegu i w morzu, palmy na skraju, Hugo czeka w wodzie */
    if (inZ(zl, 'plaza')) {
      /* 30.11 wieczor (Jakub): cala plaza z piasku (drugie podloze, plazaOd), duze glazy wzdluz brzegu, miedzy nimi widac wode */
      if (zl > 666 && zl < 758 && rnd(i, 403) < 0.06) {
        const d = rnd(i, 404) * Math.max(1, sh - RW - 4), off = RW + 2 + d;
        out.push({ t: 'skalaPlaza', off, h: 0.35 + rnd(i, 405) * 0.5, face: rnd(i, 406) < 0.5 ? -1 : 1, v: Math.floor(rnd(i, 407) * 3), w: 15 });
      }
      /* 01.12: glazy wzdluz brzegu od 0,8 do 4,2 m (wczesniej wszystkie 1,6-4 m) i co ok. 17 m rumowisko skalne na brzegu albo w plytkiej wodzie */
      if (zl > 668 && zl < 756 && zl % 3 === 0 && rnd(i, 413) < 0.36)
        out.push({ t: 'skalaPlaza', off: sh - 1.2 + rnd(i, 414) * 3.5, h: 0.8 + Math.pow(rnd(i, 415), 0.8) * 3.4, face: rnd(i, 416) < 0.5 ? -1 : 1, v: Math.floor(rnd(i, 417) * 3), w: 30 });
      /* partia 6: co 13 m rumowisko na piasku przy wodzie albo w plytkiej wodzie przy brzegu; kolejne zawsze w innym wariancie */
      if (zl > 664 && zl < 762 && zl % 13 === 5 && rnd(i, 418) < 0.9) {
        const v = (Math.floor(zl / 13) + (rnd(i, 426) < 0.5 ? 0 : 2)) % 4, f = 0.85 + rnd(i, 420) * 0.45;
        if (rnd(i, 427) < 0.65) out.push({ t: 'rumowisko', off: Math.max(RW + 3, sh - 1.3 - rnd(i, 419) * 4), h: RUM6_H[v] * f, v, c: rnd(i, 421), face: rnd(i, 428) < 0.5 ? -1 : 1, w: 40 });
        else out.push({ t: 'rumowiskoWoda', off: sh + 0.8 + rnd(i, 419) * 3, h: (v & 1 ? 3.4 : 2.5) * f, v: v & 1, face: rnd(i, 428) < 0.5 ? -1 : 1, w: 40 });
      }
      /* 01.12 (Jakub: niektore skaly przy plazy maja dochodzic do sciezki): co ok. 19 m rumowisko, ktorego blizszy brzeg jest przy
         samej sciezce (szerokie niskie albo mala grupa), i pojedyncze nizsze glazy na skraju sciezki */
      if (zl > 672 && zl < 750 && zl % 19 === 11 && rnd(i, 430) < 0.85) {
        const v = rnd(i, 431) < 0.55 ? 0 : 3, h = RUM6_H[v] * (0.7 + rnd(i, 432) * 0.25), w = h * [2.33, 2.04, 2.09, 1.8][v] * 0.96;
        out.push({ t: 'rumowisko', off: RW + 0.15 + w / 2, h, v, c: rnd(i, 433), face: rnd(i, 434) < 0.5 ? -1 : 1, w: 40 });
      }
      if (zl > 668 && zl < 756 && zl % 7 === 2 && rnd(i, 435) < 0.3)
        out.push({ t: 'skalaPlaza', off: RW + 0.35 + rnd(i, 436) * 1.4, h: 0.5 + rnd(i, 437) * 1.1, face: rnd(i, 438) < 0.5 ? -1 : 1, v: Math.floor(rnd(i, 439) * 3), w: 30 });
      if (zl > 670 && zl < 738 && rnd(i, 422) < 0.03)                                    // dalej w morzu
        out.push({ t: 'rumowiskoWoda', off: sh + 7 + rnd(i, 423) * 14, h: 2.6 + rnd(i, 424) * 1.6, v: Math.floor(rnd(i, 425) * 2), face: rnd(i, 429) < 0.5 ? -1 : 1, w: 40 });
      if (zl > 660 && zl < 770 && rnd(i, 408) < 0.035) out.push({ t: 'skalaPlaza', off: sh + 3 + rnd(i, 409) * 16, h: 1.5 + rnd(i, 410) * 3, face: rnd(i, 411) < 0.5 ? -1 : 1, v: Math.floor(rnd(i, 412) * 3), w: 30 });
      if (zl === 663 || zl === 760) out.push({ t: 'palma', off: RW + 2.2, h: 9.5, face: zl === 663 ? 1 : -1, v: zl === 663 ? 0 : 2, w: 30 });
    }
    if (zl === HUGO_Z) out.push({ t: 'hugo', off: 13 + 8, face: -1, w: 40 });
    /* jezioro: drugi brzeg z drzewami i skalami, wodospad, kamienie przy wodzie */
    if (sh < 40 && inZ(zl, 'wodospad')) {
      if (zl < 1372 && zl % 7 === 0) out.push({ t: rnd(i, 425) < 0.7 ? 'drzewo' : 'palma', off: sh + 30 + rnd(i, 426) * 22, h: 14 + rnd(i, 427) * 8, v: Math.floor(rnd(i, 428) * 3), face: rnd(i, 429) < 0.5 ? -1 : 1, w: 80 });
      /* 30.11 wieczor: drzewa drugiego brzegu staly w wodzie jak w powietrzu; teraz przed nimi ciagly pas gaszczu nad woda (ten sam metr,
         rysowany po drzewie, wiec zaslania jego podstawe) */
      if (zl < 1368 && (zl % 7 === 0 || zl % 7 === 4)) out.push({ t: 'zarosla', off: sh + 28 + rnd(i, 435) * 3, h: 4 + rnd(i, 436) * 2.5, v: Math.floor(rnd(i, 437) * 3), face: rnd(i, 438) < 0.5 ? -1 : 1, w: 80 });
      /* 01.12: za drzewami drugiego brzegu ciagly pas lasu (las_sciana) */
      if (zl > 1150 && zl < 1340 && zl % 22 === 9) out.push({ t: 'lasSciana', side: 1, off: sh + 36 + rnd(i, 439) * 6, h: 24 + rnd(i, 440) * 6, v: rnd(i, 442) < 0.6 ? 1 : 0, face: rnd(i, 443) < 0.5 ? -1 : 1, w: 130 });
      if (rnd(i, 430) < 0.06) out.push({ t: 'skala', off: sh + 0.6 + rnd(i, 431) * 5, h: 0.35 + rnd(i, 432) * 0.6, v: Math.floor(rnd(i, 433) * 3), face: 1, w: 12 });
    }
    /* 01.12 (Jakub): trzciny wzdluz brzegu jeziora zaslaniaja linie brzegu; czesc stoi w plytkiej wodzie. Pod nawisem nie */
    if (sh < 40 && inZ(zl, 'wodospad') && !(zl > 1360 && zl < 1418) && !BRZEG7.some((b) => zl > b - 4 && zl < b + 6)) {   // partia 7: wolny brzeg dla wydr i krokodyla
      const kepa = 0.5 + 0.5 * Math.sin(zl * 0.37 + Math.sin(zl * 0.11) * 3);                 // gesto w kepach, rzadziej miedzy nimi
      for (let q = 0; q < 3; q++) {
        if (rnd(i, 950 + q) >= 0.16 + 0.5 * kepa) continue;
        /* v: 0 trzcina z pioropuszami (wysoka, zwarta), 1 palka, 2 niska turzyca (z przodu, na brzegu), 3 pochylona; wysokie dalej w wodzie */
        const u = rnd(i, 962 + q), v = u < 0.2 ? 0 : u < 0.45 ? 1 : u < 0.8 ? 2 : 3, wys = TRZ_H[v] * (0.7 + rnd(i, 959 + q) * 0.45) * (0.85 + 0.3 * kepa);
        const off = v === 2 ? sh - 0.9 + rnd(i, 953 + q) * 1.1 : sh - 0.2 + rnd(i, 953 + q) * (1.4 + 1.4 * kepa);
        out.push({ t: 'trzcina', off, h: wys, v, face: rnd(i, 965 + q) < 0.5 ? -1 : 1, c: rnd(i, 968 + q), w: 6 });
      }
      /* partia 6: odcinki niskiego pasa trzcin na samej linii brzegu (1-1,45 m, ponizej oczu kamery), miedzy nimi przerwy na wode */
      if (zl % 8 === 3 && rnd(i, 970) < 0.7 && sh < 12)
        out.push({ t: 'trzcinyPas', off: sh - 0.3 + rnd(i, 971) * 0.6, h: 1 + rnd(i, 972) * 0.45, v: rnd(i, 973) < 0.5 ? 0 : 1, face: rnd(i, 974) < 0.5 ? -1 : 1, c: rnd(i, 975), w: 12 });
    }
    /* wodospad "Serce Dzungli" na koncu jeziora: widac go z daleka przed soba, sciezka biegnie u jego stop i pod nawisem */
    if (zl === WODOSPAD_Z) out.push({ t: 'wodospad', off: KLIF_OFF, w: 140, otwor: [-(RW + 1.4), WODA_LEWA, 7.0] });   // otwor: [od, do, wysokosc] wyciety na sciezke pod nawisem
    /* 01.12 (Jakub: uciete boki drugiego planu): za prawym brzegiem skaly wodospadu ciagnie sie dalej las, wiec miekki brzeg zdjecia
       przechodzi w las, a nie w niebo */
    if (zl === WODOSPAD_Z + 4) out.push({ t: 'lasSciana', side: 1, off: KLIF_OFF + 8.8, h: 27, v: 0, face: 1, w: 130 });   // 08.12: to samo miejsce wzgledem skaly co 01.12
    /* przejazd pod wodospadem: wejscie przez zaslone wody, potem pod skalnym nawisem, woda spada obok sciezki */
    if (inZ(zl, 'kurtyna')) {
      const k = zl - Z.kurtyna[0];
      if (k === 0) out.push({ t: 'kurtyna', off: 0, szer: 8.5, h: 5.1, seg: 0, w: 20 });
      if (k % 8 === 5 && k < 32) out.push({ t: 'pianaTafla', off: RW + 3.0 });   // 02.12 partia 8: co 8 m, wzor przechodzi w nastepny; 23.12: od 1373 m, gdzie jest juz woda (piana lezala na sciezce)
      /* 23.12 (Jakub: skaly nadal za blisko Kaja): zdjecie sciany ma 4,2-5 m szerokosci, wiec liczy sie jego prawy brzeg (47,5% szerokosci od
         srodka): stoi 1,3 m za brzegiem sciezki. Nawis wiekszy (8,5 m), jego lewa sciana konczy sie 3,3 m od osi. Pas przy sciezce maja male rosliny */
      if (k % 4 === 0 && k < 36) out.push({ t: 'nawis', off: 0.1, h: 8.5, v: (k >> 2) & 1, w: 20 });
      const hs = 6.5 + rnd(i, 441) * 1.2;
      if (k % 2 === 1) out.push({ t: 'drobne', off: -(RW + 0.5 + rnd(i, 442) * 0.7), h: 0.2 + rnd(i, 443) * 0.16, v: Math.floor(rnd(i, 444) * 3), face: 1, w: 4 });
      if (k % 4 === 2) out.push({ t: 'paproc', off: -(RW + 1.25 + rnd(i, 448) * 0.3), h: 0.55 + rnd(i, 449) * 0.3, v: Math.floor(rnd(i, 450) * 3), face: 1, w: 6 });
      if (k % 3 === 0) out.push({ t: 'skalaSciana', off: -(RW + 1.3) - 0.475 * 0.654 * hs, h: hs, v: k % 2, face: 1, w: 20 }, { t: 'kurtyna', off: RW + 2.2, szer: 3.3, h: 6.2, seg: k / 3 + 1, w: 12 });   // 01.12 (Jakub: tam, gdzie woda spada, ma byc woda): spada do jeziora, brzeg 2,3 m od osi
    }
    if (zl > Z.kurtyna[0] - 30 && zl < Z.kurtyna[0] - 2 && zl % 5 === 0) out.push({ t: 'skala', off: -(RW + 1.5 + 0.55 * (4 + rnd(i, 446) * 3) + rnd(i, 445) * 2), h: 4 + rnd(i, 446) * 3, v: Math.floor(rnd(i, 447) * 3), face: 1, w: 30 });
    /* 23.12: lewy koniec skalnej sciany przy wejsciu pod nawis chowa sie w gaszczu (bez niego widac bylo pionowy brzeg zdjecia i pusta ziemie) */
    for (const e of WEJSCIE) if (zl === e[0]) out.push({ t: e[1], off: e[2], h: e[3], v: e[4], face: e[5], w: 30 });
    /* blotniste kaluze na sciezce: Kajtek je omija */
    if (inZ(zl, 'kaluze')) { const k = zl - Z.kaluze[0]; if (k % 13 === 6) out.push({ t: 'bloto', off: ((Math.floor(k / 13) & 1) ? 1 : -1) * 0.7, avoid: 0.6, k: 0.9 + rnd(i, 451) * 0.25 }); }
    /* zwierzeta dzungli: langury, malpy na lianach, pawie, jelenie aksis */
    const woda = (off) => off > 0 && off > sh - 1.5, pod = zl > Z.kurtyna[0] - 8 && zl < Z.kurtyna[1] + 3;
    if (!pod && !inZ(zl, 'plaza') && !(zl > 568 && zl < 630)) {
      const side = rnd(i, 501) < 0.5 ? -1 : 1;
      /* 15.12: wiecej zwierzat (Jakub): langury, malpy na lianach, pawie i jelenie gesciej i w wiekszej czesci trasy */
      if ((inZ(zl, 'sciezka') || inZ(zl, 'bambusy') || inZ(zl, 'powrot') || inZ(zl, 'slonie') || inZ(zl, 'wodospad')) && rnd(i, 502) < 0.02) {
        const off = side * (RW + 0.9 + rnd(i, 503) * 2.2); if (!woda(off)) out.push({ t: 'langur', k: POZY10[Math.floor(rnd(i, 533) * 7)], los: 1, off, face: -side, c: rnd(i, 504), w: 8 });
      }
      if ((inZ(zl, 'sciezka') || inZ(zl, 'bambusy') || inZ(zl, 'powrot') || inZ(zl, 'wodospad')) && rnd(i, 505) < 0.012) {
        const off = side * (RW + 1.0 + rnd(i, 506) * 1.5); if (!woda(off)) out.push({ t: 'malpaHusta', off, face: -side, c: rnd(i, 507), w: 15 });
      }
      if ((zl < 160 || inZ(zl, 'sciezka') || inZ(zl, 'powrot') || inZ(zl, 'wodospad')) && rnd(i, 508) < 0.012) {
        const off = side * (RW + 1.2 + rnd(i, 509) * 4); if (!woda(off)) out.push({ t: 'paw', off, face: -side, c: rnd(i, 510), w: 10 });
      }
      if ((inZ(zl, 'powrot') || inZ(zl, 'sciezka') || (inZ(zl, 'wodospad') && side < 0)) && rnd(i, 511) < 0.012) {
        const n = 1 + Math.floor(rnd(i, 512) * 3), base = side * (RW + 5 + rnd(i, 513) * 7);
        for (let q = 0; q < n; q++) { const off = base + side * q * 1.6; if (!woda(off)) out.push({ t: 'jelen', off, v: q ? 1 : 0, face: rnd(i, 514 + q) < 0.5 ? -1 : 1, c: rnd(i, 517 + q), w: 15 }); }
      }
    }
    /* 01.12 wieczor, partia 7: nowe zwierzeta w stalych miejscach, blisko sciezki albo na brzegu, zeby kazde bylo widac */
    for (const a of ZWIERZETA7) if (zl === a[0]) {
      const o = Object.assign({ t: a[1], off: typeof a[2] === 'function' ? a[2](sh) : a[2], c: rnd(i, 531), w: 6 }, a[3]);
      if (o.t === 'naSkale' && o.k !== 'zimorodek') o.h = o.h || 1.2;
      out.push(o);
    }
    /* noc: fosforyzujace rosliny wzdluz sciezki (w dzien blade) i swiecace oczy w zaroslach, na lianach i w drzewach */
    if (!pod) {
      for (let si = 0; si < 2; si++) {
        if (rnd(i, 601 + si) >= 0.12) continue;
        const side = si ? 1 : -1, v = Math.floor(rnd(i, 607 + si) * 3), off = side * (RW + 0.35 + rnd(i, 603 + si) * 1.9);
        if (woda(off) || (side > 0 && zl > 664 && zl < 760)) continue;
        out.push({ t: 'swiecace', off, h: [0.3, 0.6, 0.85][v] * (0.8 + rnd(i, 605 + si) * 0.5), v, face: rnd(i, 609 + si) < 0.5 ? -1 : 1, c: rnd(i, 611 + si), w: 6 });
      }
      if (rnd(i, 621) < 0.1) {
        const side = rnd(i, 622) < 0.5 ? -1 : 1, wysoko = rnd(i, 623) < 0.4, off = side * (RW + (wysoko ? 2 + rnd(i, 624) * 9 : 1.2 + rnd(i, 624) * 6));
        if (!woda(off) && !(side > 0 && zl > 664 && zl < 760)) {
          const cols = [KOL.zolty, KOL.ziel, KOL.bursztyn, KOL.czerw, KOL.zolty];
          /* partia 7: rodzaj oczu z rysunku: wysoko (sowy, lori) 1 zolte albo 3 pomaranczowe, nisko (koty, cywety) 2 zielone albo 4 bursztynowe */
          const k = wysoko ? (rnd(i, 627) < 0.5 ? 1 : 3) : (rnd(i, 627) < 0.5 ? 2 : 4);
          out.push({ t: 'oczy', off, y: wysoko ? 2.5 + rnd(i, 625) * 5 : 0.25 + rnd(i, 625) * 1.1, r: wysoko ? 0.06 + rnd(i, 626) * 0.05 : 0.05 + rnd(i, 626) * 0.08, k, col: [0, KOL.zolty, KOL.ziel, KOL.bursztyn, KOL.bursztyn][k], c: rnd(i, 628), w: 10 });
        }
      }
    }
    return out;
  }

  /* ---------- to, co sie rusza samo: pyton, rybki, motyle, swietliki, mgielka wodna ---------- */
  const pyton = { t: 'pyton', z: PYTON_Z, off: -(RW + 1.8) + 2.9, w: 20 };
  const fish = Array.from({ length: 4 }, (_, k) => ({ t: 'rybka', z: 0, off: 0, u: 2, face: 1, w: 12, wait: 1 + k * 1.3 }));
  const motyle = Array.from({ length: 6 }, (_, k) => ({ t: 'motyl', z: -999, off: 0, y: 1, v: k, c: k * 0.17, w: 4, vz: 0, vx: 0 }));
  const swietliki = Array.from({ length: 60 }, (_, k) => ({ t: 'swietlik', z: -999, off: 0, y: 1, c: (k * 0.618) % 1, w: 3 }));
  /* partia 7: przeloty przez sciezke [zwierze, metr petli, skad i dokad (m od osi), wysokosc lotu, czas w s] */
  const PRZELOT = [['mangusta', 62, -4.5, 4.5, 0, 2.4], ['wiewiorka', 262, -5, 5, 5.2, 1.5], ['zimorodek', 1228, 21, 7, 1.3, 2.2],
                   ['mangusta', 1522, 4.5, -4.5, 0, 2.4], ['wiewiorka', 1592, 5.5, -5, 5.0, 1.5]]
    .map((p) => ({ t: 'przelot', k: p[0], zl: p[1], od: p[2], do: p[3], y: p[4], czas: p[5], z: 0, off: p[2], u: 0, t0: -99, stan: 0, h: p[4] + 1.5, w: 6 }));
  R._przelot = PRZELOT;                                 // podglad w konsoli: Rowerek._przelot
  /* 15.12: losowe przejscia przez sciezke (przelotNowy); nie w czasie liczenia, zeby nie mylily dziecku liczby */
  const LOS = { next: 90, p: null };
  R._los = LOS;
  const LOS_RODZ = {                                    // [od, do bokiem w m, wysokosc lotu, czas w s]
    paw: [4.5, 3.8, 0, 7], jelen: [5.5, 5.5, 0, 3.6], langurBieg: [4.5, 4.5, 0, 2.8], makak: [4.5, 4.5, 0, 2.8], cywetka: [4.5, 4.5, 0, 3.6],
    papugi: [8, 8, 2.4, 2.6], dziobo: [9, 9, 3.0, 3.4], mangusta: [4.5, 4.5, 0, 2.2], wiewiorka: [5, 5, 5.1, 1.5],
    /* partia 9 */
    kury: [5, 5.5, 0, 3.4], dudek: [4.2, 4.2, 0, 6.5], luskowiec: [4.5, 4.5, 0, 7], langurSkok: [5.5, 5.5, 3.2, 1.7], gibon: [5.5, 5.5, 3.9, 6]
  };
  function przejscia(st, zl, L) {
    const lz = R._lz;
    if (LOS.next > st.z + 400 || LOS.next < st.z - 400) LOS.next = st.z + 12;   // skok po trasie
    if (LOS.p) {
      const p = LOS.p, u = (st.time - p.t0) / p.czas;
      if (u > 1 || p.z < st.z - 2) { LOS.p = null; LOS.next = st.z + 70 + Math.random() * 60; }
      else { p.u = u; p.off = p.od + (p.do - p.od) * u; dyn.push(p); }
      return;
    }
    if (st.z < LOS.next || st.dt <= 0 || !SWIAT || (lz && lz.ev)) return;
    const v = clamp(st.speed || 0, 0, 8), zt = st.z + 5 + v * 3, ztw = wrap(zt), sh = Math.min(shore(zt), shore(zt + 15));
    if (ztw > Z.kurtyna[0] - 30 && ztw < Z.kurtyna[1] + 6) { LOS.next = st.z + 20; return; }
    const ziemia = sh > 9 && !inZ(ztw, 'plaza') && !inZ(wrap(zt + 15), 'plaza');
    let lista;
    if (L.noc > 0.55) lista = ziemia ? ['cywetka', 'luskowiec'] : [];
    else if (L.dz < 0.4) lista = ziemia ? ['jelen', 'makak', 'paw', 'kury'] : [];
    else lista = ziemia ? ['paw', 'jelen', 'langurBieg', 'makak', 'mangusta', 'wiewiorka', 'paw', 'jelen', 'papugi', 'dziobo', 'kury', 'kury', 'dudek', 'langurSkok', 'gibon'] : ['papugi', 'dziobo'];
    lista = lista.filter((k) => R.img(SWIAT, { paw: 'paw', jelen: 'jelen_1', langurBieg: 'langur', makak: 'makak_lwi', cywetka: 'cywetka', papugi: 'papuga_leci_0', dziobo: 'dziobo_leci_0', mangusta: 'mangusta_0', wiewiorka: 'wiewiorka_skacze',
      kury: 'kur_bankiwa_0', dudek: 'dudek_0', luskowiec: 'luskowiec_0', langurSkok: 'langur_skok', gibon: 'gibon_0' }[k]));
    if (!lista.length) { LOS.next = st.z + 40; return; }
    const k = (R._losTyp && lista.includes(R._losTyp)) ? R._losTyp : lista[Math.floor(Math.random() * lista.length)], r = LOS_RODZ[k], dir = Math.random() < 0.5 ? 1 : -1;   // R._losTyp: rodzaj na sile, do testow
    const od = -dir * r[0], dd = dir * r[1], czas = r[3] * (0.9 + Math.random() * 0.15);
    /* blisko: srodek sciezki mija, gdy Kajtek jest kilka metrow przed nim, a schodzi ze sciezki, zanim Kajtek dojedzie */
    const z = st.z + 4 + Math.random() * 2 + v * czas * 0.75;
    if (!r[2] && R.polana) R.polana({ z0: z - 2.5, z1: z + 1, a: 0.9, b: 2.8 });   // drobne rosliny przy samej sciezce nie zaslaniaja przejscia
    LOS.p = { t: 'przelot', k, z, od, do: dd, y: r[2], czas, off: od, u: 0, t0: st.time, h: r[2] + (k === 'gibon' ? 5 : 1.5), w: 9, v: Math.random() < 0.4 ? 1 : 0, c: Math.random() };
  }
  const wazki = Array.from({ length: 3 }, (_, k) => ({ t: 'wazka', z: -999, off: 0, y: 0.8, c: k * 0.31 + 0.1, h: 1.3, w: 2 }));
  const dyn = [];
  const OVL = { color: 'rgba(235,246,250,0)', vy: 0.75, vx: -0.04, size: 0.75 };    // mgielka wodna przy wodospadzie
  let SWIAT = null;
  const CIENIE = { x: 0.65, z: 0.45, a: 0.46, color: '26,40,14', under: true };
  const HAZE = { near: 0, pow: 0.7, max: 0.88, soft: 1.8, sharp: 12, blur: 130, far: 230 };
  function nastepny(z, zl0) { return z + ((zl0 - wrap(z)) % LOOP + LOOP) % LOOP; }   // najblizsze miejsce zl0 przed Kajtkiem
  function dynamic(st) {
    dyn.length = 0; zPasy = st.z;
    const zl = wrap(st.z), L = swiatlo(st.z);
    if (SWIAT) {                                        // pora dnia: zaciemnienie, cienie, mgla
      SWIAT.shadeColor = L.kolor; SWIAT.shadeGrad = L.grad;
      CIENIE.x = L.cien[0]; CIENIE.z = L.cien[1]; CIENIE.a = L.cien[2]; CIENIE.color = L.cien.slice(3).map(Math.round).join(',');
      if (R.fog) R.fog(SWIAT, L.mgla.map(Math.round));
      HAZE.far = L.hz[0]; HAZE.max = L.hz[1];          // silnik 01.12: haze.far
    }
    /* pyton: spada, gdy Kajtek jest 24 m od drzewa; stado trabi. Nowa petla: znow wisi */
    const dPy = ((PYTON_Z - zl) % LOOP + LOOP) % LOOP;
    if (PY.faza === 'nie' && dPy > 200 && dPy < LOOP - 60) PY.faza = 'wisi';
    if (PY.faza === 'wisi') { PY.zAbs = nastepny(st.z, PYTON_Z); if (dPy < 24 && st.dt > 0) { PY.faza = 'spada'; PY.t0 = st.time; TRAB.t = st.time + 0.25;
      zagraj(st.time + 0.5, 'plask', 0.9, -0.1); zagraj(st.time + 0.8, 'trabi', 0.85, -0.5); zagraj(st.time + 1.45, 'trabi', 0.7, -0.7); zagraj(st.time + 2.15, 'trabi', 0.75, -0.35); } }
    const el = st.time - PY.t0;
    if (PY.faza === 'spada' && el > 0.55) PY.faza = 'plask';
    if (PY.faza === 'plask' && el > 1.0) PY.faza = 'ucieka';
    if (PY.faza === 'ucieka' && el > 3.6) PY.faza = 'nie';
    /* partia 7: pyton z rysunkow ucieka w lewo (glowa z lewej), rysowany w kodzie w prawo */
    const lewo = SWIAT && R.img(SWIAT, 'pyton_pelza_0') ? -1 : 1;
    if (PY.faza !== 'nie') { pyton.z = PY.zAbs; pyton.off = -(RW + 1.8) + 2.9 + (PY.faza === 'ucieka' ? lewo * (el - 1.0) * 3.2 : PY.faza === 'wisi' ? 0 : 0.3); dyn.push(pyton); }
    /* partia 7: mangusta przebiega przez sciezke, wiewiorka olbrzymia przeskakuje nad nia miedzy koronami, zimorodek leci nad jeziorem do brzegu.
       Zaczyna sie, gdy Kajtek jest 8-20 m przed tym miejscem; raz na okrazenie */
    for (const p of PRZELOT) {
      const d = ((p.zl - zl) % LOOP + LOOP) % LOOP;
      if (p.stan === 0 && d < 20 && d > 8 && st.dt > 0 && SWIAT && R.img(SWIAT, p.k === 'mangusta' ? 'mangusta_0' : p.k === 'wiewiorka' ? 'wiewiorka_skacze' : 'zimorodek_leci')) { p.stan = 1; p.t0 = st.time; p.z = nastepny(st.z, p.zl); if (p.k !== 'mangusta') zagraj(st.time + 0.1, p.k, 0.5, p.k === 'zimorodek' ? 0.5 : 0); }
      if (p.stan === 1) { const u = (st.time - p.t0) / p.czas; if (u > 1) p.stan = 2; else { p.u = u; p.off = p.od + (p.do - p.od) * u; dyn.push(p); } }
      if (p.stan === 2 && d > 100 && d < LOOP - 40) p.stan = 0;
    }
    przejscia(st, zl, L);
    /* partia 7: trzy wazki nad woda przy brzegu jeziora i plazy (w dzien) */
    const przyWodzie = shore(st.z + 25) < 40 && L.dz > 0.15 && SWIAT && R.img(SWIAT, 'wazka_0');
    if (przyWodzie) for (const m of wazki) {
      if (m.z < st.z + 3 || m.z > st.z + 45) { m.z = st.z + 10 + Math.random() * 30; m.off = shore(m.z) - 0.6 + Math.random() * 3; m.y = 0.4 + Math.random() * 0.9; }
      m.z += Math.sin(st.time * 0.9 + m.c * 30) * 1.3 * st.dt; m.off += Math.cos(st.time * 1.3 + m.c * 20) * 1.1 * st.dt;
      dyn.push(m);
    }
    /* rybki w jeziorze i w morzu przy plazy */
    for (const f of fish) {
      if (f.u < 1.5) { f.u += st.dt / 0.95; if (f.z > st.z - 4) dyn.push(f); }
      else if ((f.wait -= st.dt) < 0) {
        const z = st.z + 16 + Math.random() * 70, sh = shore(z);
        f.wait = 1.2 + Math.random() * 3;
        if (sh < 40) { f.z = z; f.off = sh + 2.5 + Math.random() * 14; f.u = 0; f.face = Math.random() < 0.5 ? -1 : 1; if (z - st.z < 40 && Math.random() < 0.5) zagraj(st.time + 0.75, 'plusk', 0.55 * (1.2 - (z - st.z) / 60), 0.55); }
      }
    }
    /* motyle w dzien, swietliki o zmierzchu i w nocy: zawsze kilka przed Kajtkiem, przy sciezce */
    roj(motyle, Math.round(motyle.length * clamp((L.dz - 0.2) / 0.6, 0, 1)), false, st);
    roj(swietliki, Math.round(swietliki.length * clamp(L.noc * 1.4, 0, 1)), true, st);
    /* mgielka wodna: gesta pod nawisem, rzadsza 30 m przed i za nim; noca ciemniejsza */
    const dk = Math.max(Z.kurtyna[0] - zl, zl - Z.kurtyna[1], 0), mg = 1 - sm(4, 30, dk);
    OVL.color = 'rgba(236,247,250,' + (0.5 * mg * (1 - 0.6 * L.noc)).toFixed(3) + ')';
    return dyn;
  }
  function roj(lista, ile, nocny, st) {
    for (let q = 0; q < ile; q++) {
      const m = lista[q];
      if (m.z < st.z - 2 || m.z > st.z + (nocny ? 75 : 55)) {
        m.z = st.z + (nocny ? 4 + Math.random() * 70 : 10 + Math.random() * 45);
        const side = Math.random() < 0.5 ? -1 : 1;
        m.off = side * (nocny ? 0.4 + Math.random() * 12 : RW + 0.2 + Math.random() * 2.5);
        if (m.off > shore(m.z) - 1) m.off = -Math.abs(m.off);
        m.y = nocny ? 0.3 + Math.random() * 2.8 : 0.7 + Math.random() * 1.6; m.vz = (Math.random() - 0.3) * 0.8; m.vx = (Math.random() - 0.5) * 0.6;
      }
      if (!nocny) { m.z += m.vz * st.dt; m.off += (m.vx + Math.sin(st.time * 1.7 + m.c * 30) * 0.5) * st.dt; m.y = clamp(m.y + Math.sin(st.time * 2.3 + m.c * 20) * 0.6 * st.dt, 0.5, 2.6); }
      dyn.push(m);
    }
  }

  /* ---------- drugi plan przy horyzoncie: pasy dalekiej dzungli (zastepstwa), przejscie miedzy nimi na 50 m ---------- */
  const PASY = [['pas_palmy', 0], ['pas_dzungla_1', 140], ['pas_dzungla_2', 430], ['pas_palmy', 650], ['pas_bambus', 790], ['pas_skaly', 1100], ['pas_dzungla_1', 1480], ['pas_palmy', 1700]];
  const PAS = { h: 0.13, y: 0.016, par: 0.12, soft: 0.6, mirror: false };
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
  /* niebo: zdjecie dnia, na nim zachod i noc z kryciem wg pory dnia (30.11: zdjecia od Codexa, ten sam kadr, tlo = tlo_v3);
     dolne 14% zdjecia (las na pierwszym planie) chowa sie pod horyzontem, reszte przy horyzoncie zaslaniaja pasy i mgielka */
  const NIEBO = { h: 0.5, y: 0.07, par: 0.09, soft: 1.1 };
  /* 30.11: pierwsze uzycie duzego zdjecia (dekodowanie 6144 px, rozmyta kopia na ekran) zatrzymywalo gre w chwili, gdy
     zaczynal sie zachod. Teraz zachod, noc i wszystkie pasy sa przygotowane od razu po wczytaniu, prawie niewidoczne (0,5%). */
  const ROZGRZANE = new WeakSet();
  function rozgrzej(v, T) {
    for (const k of ['tlo_zachod', 'tlo_noc']) { const im = R.img(T, k); if (im && !ROZGRZANE.has(im)) { ROZGRZANE.add(im); R.layer(v, T, Object.assign({ img: k, alpha: 0.005 }, NIEBO)); } }
    for (const p of PASY) { const im = R.img(T, p[0]); if (im && !ROZGRZANE.has(im)) { ROZGRZANE.add(im); R.layer(v, T, Object.assign({ img: p[0], alpha: 0.005 }, PAS)); } }
  }
  function niebo(v, T) {
    R.layer(v, T, Object.assign({ img: 'tlo' }, NIEBO));
    rozgrzej(v, T); wodaGrzej(T);
    if (SW.niebo[0] > 0.004) R.layer(v, T, Object.assign({ img: 'tlo_zachod', alpha: SW.niebo[0] }, NIEBO));
    if (SW.niebo[1] > 0.004) R.layer(v, T, Object.assign({ img: 'tlo_noc', alpha: SW.niebo[1] }, NIEBO));
  }
  /* wilgotna mgielka nad horyzontem: dalekie wzgorza tona w powietrzu w kolorze pory dnia */
  function mgielka(c, e) {
    const m = SW.mg, y0 = e.HOR - e.H * 0.24, col = m.slice(0, 3).map(Math.round).join(','), a = m[3], gr = c.createLinearGradient(0, y0, 0, e.HOR + 2);
    gr.addColorStop(0, 'rgba(' + col + ',' + (a * 0.12).toFixed(3) + ')'); gr.addColorStop(0.55, 'rgba(' + col + ',' + (a * 0.45).toFixed(3) + ')');
    gr.addColorStop(0.85, 'rgba(' + col + ',' + (a * 0.76).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + col + ',' + a.toFixed(3) + ')');
    c.fillStyle = gr; c.fillRect(0, y0, e.W, e.HOR + 2 - y0);
  }
  /* papugi aleksandretty i para dzioborozcow na niebie (w dzien) */
  function ptaki(c, v, e) {
    /* 15.12 (Jakub: ptaki o zachodzie dziwnie polprzezroczyste; wiecej ptakow): ptaki zawsze pelne; o zachodzie leci ich mniej,
       w nocy zadne. Dwa stada papug (w prawo i wyzej w lewo) i para dzioborozcow czesciej. */
    if (SW.dz < 0.15) return;
    const ile = clamp((SW.dz - 0.15) / 0.55, 0, 1);
    c.globalAlpha = 1;
    /* partia 7: rysunki od Codexa; papugi (3 klatki skrzydel) leca w prawo, wiec rysunek odbity; dzioborozce (2 klatki) leca w lewo */
    const P0 = SWIAT && R.img(SWIAT, 'papuga_leci_0'), D0 = SWIAT && R.img(SWIAT, 'dziobo_leci_0');
    if (P0 && D0) {
      const n1 = Math.round(9 * ile), n2 = Math.round(6 * ile);
      for (let k = 0; k < n1; k++) {
        const x = e.px(0.1 + e.time * 0.022 + (k % 3) * 0.012 + Math.floor(k / 3) * 0.02, 0.1, 1.6), y = e.HOR * (0.32 + 0.025 * (k % 3) + 0.04 * Math.sin(e.time * 0.4 + k));
        const im = R.img(SWIAT, 'papuga_leci_' + [0, 1, 2, 1][Math.floor(e.time * 11 + k * 1.7) % 4]) || P0, w = e.H * 0.034, h = w * im.height / im.width;
        c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
      }
      for (let k = 0; k < n2; k++) {                    // drugie stado: wyzej, w lewo, troche mniejsze (dalej)
        let u = (0.7 - e.time * 0.017 - (k % 3) * 0.011 - Math.floor(k / 3) * 0.018) % 1.9; if (u < 0) u += 1.9;
        const x = (u - 0.2) * e.W, y = e.HOR * (0.16 + 0.022 * (k % 3) + 0.03 * Math.sin(e.time * 0.5 + k * 1.3));
        const im = R.img(SWIAT, 'papuga_leci_' + [0, 1, 2, 1][Math.floor(e.time * 12 + k * 2.1) % 4]) || P0, w = e.H * 0.026, h = w * im.height / im.width;
        c.drawImage(im, x - w / 2, y - h / 2, w, h);
      }
      const u = (e.time * 0.03) % 1.6;
      if (u < 1.1 && ile > 0.3) for (let k = 0; k < 2; k++) {
        const im = R.img(SWIAT, 'dziobo_leci_' + (Math.floor(e.time * 2.6 + k * 0.5) % 2)) || D0, w = e.H * 0.075, h = w * im.height / im.width;
        c.drawImage(im, e.W * (1.05 - u) + k * e.H * 0.05 - w / 2, e.HOR * (0.18 + k * 0.05) - h / 2, w, h);
      }
      /* partia 9: wezojad czubaty krazy wysoko (szybuje, co kilka sekund dwa razy machnie skrzydlami), raz na jakis czas */
      const W0 = R.img(SWIAT, 'wezojad_leci_0'), uw = (e.time * 0.011 + 0.4) % 1.5;
      if (W0 && uw < 1 && ile > 0.3) {
        const a = uw * Math.PI * 2, mach = (e.time % 4.3) < 0.9, im = (mach && R.img(SWIAT, 'wezojad_leci_' + (Math.floor(e.time * 5) % 2))) || W0;
        const w = e.H * 0.11, h = w * im.height / im.width, x = e.W * (0.62 + 0.2 * Math.cos(a) - 0.3 * uw), y = e.HOR * (0.42 + 0.08 * Math.sin(a));
        c.save(); c.translate(x, y); c.rotate(Math.cos(a) * 0.08); if (Math.sin(a) < 0) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
      }
      return;
    }
    c.globalAlpha = SW.dz;
    const s = e.H * 0.006;
    for (let k = 0; k < 9; k++) {                       // stadko zielonych papug leci w prawo
      const x = e.px(0.1 + e.time * 0.022 + (k % 3) * 0.012 + Math.floor(k / 3) * 0.02, 0.1, 1.6), y = e.HOR * (0.32 + 0.025 * (k % 3) + 0.04 * Math.sin(e.time * 0.4 + k));
      const fl = Math.sin(e.time * 16 + k * 2) * 0.6;
      c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = '#4caf3c'; c.beginPath(); c.ellipse(0, 0, 1.6, 0.5, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(-1.4, 0); c.lineTo(-3.6, 0.5); c.lineTo(-1.2, 0.35); c.fill();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-0.6, -2 * fl - 0.2); c.lineTo(0.8, 0); c.fill();
      c.fillStyle = '#d83a3a'; c.beginPath(); c.arc(1.6, -0.1, 0.32, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    const u = (e.time * 0.018) % 1.6;                    // dzioborozce: raz na jakis czas przelatuja wysoko
    if (u < 1.1) for (let k = 0; k < 2; k++) {
      const x = e.W * (1.05 - u) + k * e.H * 0.05, y = e.HOR * (0.18 + k * 0.05), fl = Math.sin(e.time * 5 + k) * 0.8, s2 = e.H * 0.011;
      c.save(); c.translate(x, y); c.scale(s2, s2);
      c.fillStyle = '#1d1d24'; c.beginPath(); c.ellipse(0, 0, 1.8, 0.55, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(-0.6, 0); c.lineTo(0.2, -2.6 * fl - 0.3); c.lineTo(0.9, 0); c.fill();
      c.fillStyle = '#f4f2ea'; c.beginPath(); c.moveTo(1.6, 0); c.lineTo(3.4, 0.3); c.lineTo(1.6, 0.5); c.fill();
      c.fillStyle = '#f2c240'; c.beginPath(); c.moveTo(-1.8, -0.1); c.lineTo(-3.3, 0.25); c.lineTo(-1.8, 0.35); c.fill();
      c.restore();
    }
  }

  /* ---------- Kajtek na rowerku (R01 z wyspy): klatki obrotu korby, opona kreci sie (kod bez zmian z wyspy) ---------- */
  const KAJTEK_M = 768, KAJTEK_DOL = 32;
  const OP = { xc: 384, y0: 700, y1: 992, bx: 330, bw: 108, os: 836, R: 210, P: 27.5, hw: 1.9, mark: [36, 36, 48], vmax: 0.8, krok: 0.38, U: 48, Q: 110 };
  const OPONY = new WeakMap(), OPS = { t: null, s: 0, L: 0 };
  const OPTEX = (() => {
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
      const med = (A, y) => {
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
      for (const w of rows) {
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
    const F = (ui, q) => {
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
  /* lampka Kajtka (01.12, Jakub: jeden owalny gradient przechodzacy w przezroczystosc): owalna plama swiatla na ziemi przed
     rowerkiem, liczona w perspektywie kamery silnika (3,4 m za kolem, 1,6 m nad ziemia). Ziemia D m przed kolem lezy na
     y = -1,6 D / (3,4 + D) rysunku Kajtka; owal ma srodek 9 m przed kolem, 11 m wzdluz sciezki i 2,6 m w bok, brzeg przechodzi
     w przezroczystosc. Rysunek jest staly wzgledem Kajtka, wiec liczony raz. */
  let LAMPA = null;
  const LP = { x0: -3.2, x1: 3.2, y0: -1.5, y1: 0.05, pxm: 110 };
  function lampaObraz() {
    const W = Math.round((LP.x1 - LP.x0) * LP.pxm), H = Math.round((LP.y1 - LP.y0) * LP.pxm);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), img = x.createImageData(W, H), d = img.data;
    const CB = 3.4, CH = 1.6, Dc = 9, Rz = 11, Rx = 2.6;
    for (let j = 0; j < H; j++) {
      const y = LP.y0 + (j + 0.5) / LP.pxm; if (y >= 0 || y <= -CH) continue;
      const D = -y * CB / (CH + y), q = (CB + D) / CB, oz = (D - Dc) / Rz, sila = 1 / (1 + 0.06 * Math.max(0, D - 2));
      for (let i = 0; i < W; i++) {
        const xg = (LP.x0 + (i + 0.5) / LP.pxm) * q, r2 = (xg / Rx) * (xg / Rx) + oz * oz; if (r2 >= 1) continue;
        const a = (1 - r2) * (1 - r2) * sila, o = (j * W + i) * 4;
        d[o] = 255; d[o + 1] = 234; d[o + 2] = 192; d[o + 3] = Math.round(255 * a);
      }
    }
    x.putImageData(img, 0, 0); return cv;
  }
  /* 15.12 (Jakub: swiatlo lampki zamazuje szczegoly pod nim): lampka nie dodaje juz szarego swiatla na wierzch, tylko wycina
     nocne zaciemnienie tam, gdzie swieci (silnik: T.shadeCut), wiec sciezka i rosliny w snopie maja swoje kolory i szczegoly.
     Na wierzchu zostaje tylko slaby cieply odcien. */
  function lampaWytnij(x, v, shadeK) {
    const k = clamp((SW.noc - 0.05) / 0.5, 0, 1); if (k < 0.02 || !v.rider || v.rider.gy == null) return;
    if (!LAMPA) LAMPA = lampaObraz();
    x.save(); x.translate(v.rider.gx, v.rider.gy); x.scale(v.rider.s, v.rider.s); x.globalAlpha = 0.68 * k;          // zdejmuje ok. 2/3 zaciemnienia w srodku snopa
    x.drawImage(LAMPA, LP.x0, LP.y0, LP.x1 - LP.x0, LP.y1 - LP.y0);
    x.restore();
  }
  function lampa(c, k) {
    if (!LAMPA) LAMPA = lampaObraz();
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.1 * k;
    c.drawImage(LAMPA, LP.x0, LP.y0, LP.x1 - LP.x0, LP.y1 - LP.y0);
    c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    swiec(c, '255,240,200', 0, -0.66, 0.1, 0.6 * k);    // sama lampka na kierownicy
    c.restore();
  }
  let TMP = null;
  function kajtekNaRowerku(c, st, T) {
    const ims = [];
    for (let k = 1; k <= 16; k++) { const im = R.img(T, 'kajtek_rower_' + k); if (!im) break; ims.push(im); }
    if (ims.length !== 4 && ims.length !== 8 && ims.length !== 16) return R.drawRider(c, 0, 0, 1, st.crank, st.lean, st.moving, T.rider);
    const n = ims.length, u = ((st.crank / (2 * Math.PI)) % 1 + 1) % 1, im = ims[Math.round(u * n) % n];
    const w = im.width / KAJTEK_M, h = im.height / KAJTEK_M, x0 = -w / 2, y0 = -(im.height - KAJTEK_DOL) / KAJTEK_M;
    R.shadow(c, im, x0, y0, w, h, false, 0.9, st.lean * 0.8);
    c.fillStyle = 'rgba(30,40,15,0.28)'; g.ell(c, 0.01, 0, 0.12, 0.035);                 // opona dotyka ziemi
    if (SW.noc > 0.05) lampa(c, clamp((SW.noc - 0.05) / 0.5, 0, 1));
    c.rotate(st.lean);
    if (st.moving) c.translate(0, Math.sin(st.crank * 2) * 0.006);
    if (st.time !== OPS.t) {
      const v = Math.max(0, st.speed || 0), dt = OPS.t == null ? 0 : clamp(st.time - OPS.t, 0, 0.1);
      const ds = Math.min(OP.vmax * Math.tanh(v / OP.vmax) * dt * KAJTEK_M, OP.krok * OP.P);
      OPS.t = st.time; OPS.s += ds; OPS.L = Math.min(0.7 * OP.P, ds * (1.2 + 0.6 * clamp(v / 3, 0, 1)));
      if (OPS.s > 1e6) OPS.s -= Math.floor(OPS.s / OP.P) * OP.P;
    }
    const o = oponaZKlatki(im);
    /* Kajtek jest rysowany po zaciemnieniu, wiec o zmierzchu i w nocy dostaje ten sam kolor co swiat (troche slabiej: swieci mu lampka) */
    const ta = SW.nak[3] * (SW.gr[0] + 0.34 * (SW.gr[1] - SW.gr[0])) * (1 - 0.3 * SW.noc);
    if (ta < 0.01) { c.drawImage(im, x0, y0, w, h); if (o) oponaRysuj(c, o, x0, y0, OPS.s, OPS.L); return; }
    if (!TMP) { TMP = document.createElement('canvas'); TMP.width = 384; TMP.height = 512; }
    const tx = TMP.getContext('2d'), kk = TMP.height / h;
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, TMP.width, TMP.height);
    tx.setTransform(kk, 0, 0, kk, -x0 * kk, -y0 * kk); tx.drawImage(im, x0, y0, w, h); if (o) oponaRysuj(tx, o, x0, y0, OPS.s, OPS.L);
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-atop';
    tx.fillStyle = 'rgba(' + SW.nak.slice(0, 3).map(Math.round).join(',') + ',' + ta.toFixed(3) + ')'; tx.fillRect(0, 0, TMP.width, TMP.height);
    tx.globalCompositeOperation = 'source-over';
    c.drawImage(TMP, x0, y0, w, h);
  }

  /* ciemniej: w lesie bambusowym troche, pod nawisem wodospadu wyraznie; zawsze narasta i znika na 16 m lub wiecej */
  function shade(z) { return swiatlo(z).k; }              // pora dnia razem z ciemnymi miejscami (las bambusowy, pod wodospadem)
  function tint(z) {
    const zl = wrap(z), k = sm(Z.kurtyna[0] - 4, Z.kurtyna[0] + 12, zl) * (1 - sm(Z.kurtyna[1] - 12, Z.kurtyna[1] + 4, zl)), b = strefa('bambusy', 30, zl);
    if (k > 0.004) return 'rgba(12,30,34,' + (0.42 * k).toFixed(3) + ')';
    return b > 0.004 ? 'rgba(24,44,12,' + (0.26 * b).toFixed(3) + ')' : null;
  }

  /* ---------- dzwiek (06.12, faza 7). Jakub: w dzien muzyka bardziej slyszalna, w nocy cala dzungla ozywa (cykady i wszystko, co tam zyje),
     odglosy zwierzat, ktore mija Kajtek (slonie, zucie bambusa), muzyka przyjemna, zapetlona, kojarzaca sie z dzungla.
     Pliki w dzwieki/ (ElevenLabs i Suno przez narzedzia/przygotuj_dzwieki_dzungla.py). Prompty i wybrane warianty:
     _dzwieki_robocze/Rowerowa_Wyprawa_Dzungla_Prompt_Guide_v1.md (wybor Jakuba 08.12; dalekie glosy nocy AMB06b v2 z echem, delikatnie; slowa planszy 08.12). Glosnosc tel zalezy od pory dnia (doba), strefy i wody obok;
     zwierzeta w stalych miejscach slychac z ich strony, glosniej im blizej (GLOSY). Muzyka dnia i nocy przenika sie z pora dnia (silnik 06.12). */
  const MUZYKA = true;                                  // true, gdy w dzwieki/ leza muzyka_dzien_1-2.ogg i muzyka_noc_1-2.ogg (Suno)
  const ZDARZ = [];                                     // odglosy zamowione przez dynamic() na konkretna chwile: [czas, klucz, glosnosc, srodek L/P]
  const zagraj = (t, k, vol, pan) => { if (ZDARZ.length < 24) ZDARZ.push([t, k, vol, pan || 0]); };
  const przed = (m, zl) => ((m - zl) % LOOP + LOOP) % LOOP;        // ile metrow do m przed Kajtkiem
  function blisko(m, zl, a, b) { const d = przed(m, zl); return d < LOOP / 2 ? 1 - sm(a * 0.3, a, d) : 1 - sm(0, b, LOOP - d); }   // 1 przy m, 0 dalej niz a m przed albo b m za
  /* zwierzeta w stalych miejscach: [metr petli, odglos, strona (-1 lewo, 1 prawo), ile razy na sekunde z bliska, glosnosc, kiedy: d w dzien, n w nocy, - zawsze] */
  const GLOSY = [
    [466, 'gaur', -1, 0.14, 0.55, 'd'], [471, 'gaur', -1, 0.1, 0.5, 'd'], [527, 'gaur', 1, 0.14, 0.55, 'd'],
    [322, 'makak', 1, 0.16, 0.5, 'd'], [586, 'makak', 1, 0.16, 0.5, 'd'], [1689, 'makak', -1, 0.16, 0.5, 'd'],
    [176, 'wiewiorka', -1, 0.14, 0.45, 'd'], [1631, 'wiewiorka', 1, 0.14, 0.45, 'd'],
    [932, 'tygrys', -1, 0.22, 0.5, '-'],
    [1185, 'wydra', 1, 0.2, 0.5, 'd'], [1246, 'wydra', 1, 0.2, 0.45, 'd'], [1199, 'zimorodek', 1, 0.1, 0.45, 'd'],
    [1172, 'zaba', 1, 0.3, 0.45, '-'], [1302, 'zaba', 1, 0.3, 0.45, '-'], [1549, 'zaba', 1, 0.3, 0.45, '-'], [1588, 'zaba', -1, 0.3, 0.45, '-'],
    [287, 'sowa', -1, 0.18, 0.5, 'n'], [1702, 'sowa', 1, 0.18, 0.5, 'n'],
    [600, 'trabi', -1, 0.02, 0.5, '-'], [609, 'mruczy', -1, 0.12, 0.6, '-'], [597, 'trzask', -1, 0.18, 0.4, '-'],   // stado: czasem trabi, Ed mruczy, bambus trzaska
    [905, 'mruczy', 1, 0.1, 0.55, '-'], [905, 'trzask', 1, 0.18, 0.4, '-'], [975, 'mruczy', -1, 0.1, 0.55, '-'], [975, 'trzask', -1, 0.18, 0.4, '-'],
    [1046, 'mruczy', -1, 0.12, 0.6, '-'], [1050, 'trabi', -1, 0.025, 0.45, '-']                                  // Ed z Kajo na glowie i Tadzik
  ];
  const OSTATNI = {}, ODSTEP = { sowa: 5, plusk: 4, zaba: 1.2, trzask: 2.5, mruczy: 3, lelek: 4, gekon: 6, nietoperze: 5, cykada: 5, ptak: 3, langur: 5, paw: 6 };   // najkrotszy odstep miedzy odglosami tego samego zwierzecia (s), inne 3 s
  const HUGO = { f: 0 };                                // ktora fontanna Hugo byla ostatnia (rysunek: co 4,5 s, sprites.hugo)
  const JEDZA = STADO.filter((s) => s[3]).map((s) => s[0]).concat([905, 975]);   // slonie, ktore jedza bambus: zucie
  function dzwiek() {
    const D = 'dzwieki/', L = (k, n) => Array.from({ length: n }, (_, i) => D + k + '_' + (i + 1) + '.ogg');
    const shots = {};
    for (const [k, n] of [['trabi', 3], ['mruczy', 3], ['trzask', 3], ['plask', 3], ['langur', 3], ['makak', 3], ['paw', 2], ['papugi', 3], ['dzioborozec', 3],
                          ['ptak', 2], ['jelen', 3], ['gaur', 3], ['tygrys', 3], ['wiewiorka', 3], ['wydra', 2], ['zaba', 3], ['zimorodek', 2], ['plusk', 3],
                          ['hugo', 3], ['sowa', 3], ['lelek', 2], ['gekon', 3], ['nietoperze', 1], ['cykada', 3]]) shots[k] = L(k, n);
    const beds = {};
    for (const k of ['dzien', 'swit', 'cykady', 'noc_owady', 'noc_zaby', 'noc_glosy', 'bambusy', 'plaza', 'jezioro', 'wodospad', 'stado']) beds[k] = D + 'tlo_' + k + '.ogg';
    beds.zucie = D + 'zucie_bambusa.ogg';
    const S = {
      beds, shots, roll: { url: D + 'rowerek.ogg', vol: 0.45 },
      mix(st) {
        const zl = wrap(st.z), Lt = swiatlo(st.z), d = R.devPora != null ? R.devPora : ((st.z % DOBA) + DOBA) % DOBA;
        const dz = clamp(Lt.dz, 0, 1), noc = clamp(Lt.noc, 0, 1);
        const zmierzch = sm(720, 900, d) * (1 - sm(1250, 1480, d)), swit = sm(2300, 2450, d) * (1 - sm(2750, 2900, d));
        const nocM = sm(1000, 1300, d) * (1 - sm(2380, 2650, d));                             // muzyka nocy od zachodu do switu
        const sh = shore(st.z), morze = zl < 900 ? 1 - sm(14, 70, sh) : 0, jez = zl > 1000 ? 1 - sm(10, 55, sh) : 0;
        const wf = zl < 1080 ? 0 : zl < Z.kurtyna[0] ? 0.1 + 0.9 * Math.pow(sm(1080, Z.kurtyna[0], zl), 2) : zl < Z.kurtyna[1] ? 1 : 1 - sm(Z.kurtyna[1], 1500, zl);   // wodospad narasta, pod nawisem pelny
        const pod = sm(Z.kurtyna[0] - 2, Z.kurtyna[0] + 10, zl) * (1 - sm(Z.kurtyna[1] - 10, Z.kurtyna[1] + 2, zl));
        const zag = 1 - 0.7 * wf, bam = strefa('bambusy', 30, zl), kal = strefa('kaluze', 40, zl), stado = sm(515, 570, zl) * (1 - sm(630, 680, zl));
        let zu = 0; for (const m of JEDZA) zu = Math.max(zu, blisko(m, zl, 28, 10));
        /* odglosy w strefach (losowo, bez stalego miejsca): [ile na sekunde, glosnosc, rozrzut L/P, srodek L/P] */
        const dzik = inZ(zl, 'sciezka') || inZ(zl, 'slonie') || inZ(zl, 'bambusy') || inZ(zl, 'powrot') ? 1 : 0.3;
        const ptakiZ = zl < 160 || inZ(zl, 'powrot') || inZ(zl, 'wodospad') ? 1 : 0.25;
        const sh2 = {
          langur: [0.045 * dz * dzik * zag, 0.4, 0.8], makak: [0.01 * dz * dzik, 0.35, 0.8],
          paw: [0.03 * Math.max(dz, swit) * ptakiZ * zag, 0.42, 0.8], papugi: [0.012 * dz * zag, 0.4, 0.6], dzioborozec: [0.01 * dz * zag, 0.4, 0.6],
          ptak: [0.06 * Math.max(dz, swit) * zag, 0.32, 0.9], jelen: [0.025 * dz * (inZ(zl, 'powrot') ? 1 : inZ(zl, 'wodospad') ? 0.5 : 0) * zag, 0.4, 0.5, -0.3],
          sowa: [0.015 * noc * zag, 0.35, 0.8], lelek: [0.04 * noc * zag, 0.38, 0.8], gekon: [0.015 * noc * zag, 0.36, 0.7],
          nietoperze: [0.03 * noc * zag, 0.38, 0.8], cykada: [0.05 * Math.max(zmierzch, 0.6 * noc) * zag, 0.3, 0.9],
          zaba: [0.08 * noc * Math.max(jez, kal) * zag, 0.35, 0.6]
        };
        for (const g of GLOSY) {                                                              // zwierzeta, ktore mija Kajtek: z ich strony, glosniej z bliska
          const w = blisko(g[0], zl, 38, 12); if (w < 0.01) continue;
          const pora = g[5] === 'd' ? Math.max(dz, 0.1) : g[5] === 'n' ? noc : 1, r = g[3] * w * pora * zag;
          if (r > ((sh2[g[1]] && sh2[g[1]][0]) || 0)) sh2[g[1]] = [r, g[4] * (0.55 + 0.45 * w), 0.12, g[2] * (0.3 + 0.4 * w)];
        }
        for (const k in sh2) {                                                               // losowanie tu (nie w silniku), zeby to samo zwierze nie odzywalo sie co chwile
          const q = sh2[k], gap = ODSTEP[k] || 3;
          if (q[0] > 0 && st.dt > 0 && Math.random() < q[0] * st.dt && !(st.time - (OSTATNI[k] || -99) < gap)) { q[0] = Infinity; OSTATNI[k] = st.time; } else q[0] = 0;
        }
        const fz = Math.floor(st.time * 0.22 + 0.3);                                        // Hugo: dzwiek razem z co druga fontanna, gdy Kajtek jest blisko
        if (fz !== HUGO.f) { HUGO.f = fz; const w = blisko(HUGO_Z, zl, 70, 15); if (fz % 2 === 0 && w > 0.05) sh2.hugo = [Infinity, 0.75 * (0.45 + 0.55 * w), 0.05, 0.55]; }
        for (let i = 0; i < ZDARZ.length; i++) {                                              // pyton, trabienie stada, rybki, przeloty: dokladnie w swojej chwili
          const e = ZDARZ[i];
          if (e[0] < st.time - 4) { ZDARZ.splice(i--, 1); continue; }
          if (e[0] <= st.time && !(sh2[e[1]] && sh2[e[1]][0] === Infinity)) {
            ZDARZ.splice(i--, 1);
            if (e[1] === 'plusk' && st.time - (OSTATNI.plusk || -99) < ODSTEP.plusk) continue;               // rybki skacza czesto: nie kazdy plusk slychac
            sh2[e[1]] = [Infinity, e[2], 0.05, e[3]]; OSTATNI[e[1]] = st.time;
          }
        }
        return {
          beds: {
            dzien: 0.9 * dz * (1 - 0.5 * swit) * zag * (1 - 0.35 * morze) * (1 - 0.3 * bam), swit: 0.9 * swit * zag,
            cykady: 0.85 * Math.max(zmierzch, 0.25 * swit) * zag,
            noc_owady: noc * zag * (1 - 0.3 * morze), noc_zaby: noc * (0.3 + 0.8 * Math.max(jez, kal)) * zag, noc_glosy: 0.6 * noc * zag,
            bambusy: 0.9 * bam, plaza: 0.9 * morze, jezioro: 0.8 * jez * (1 - 0.5 * noc) * (1 - 0.6 * wf), wodospad: wf,
            stado: 0.9 * stado, zucie: 0.9 * zu
          },
          roll: 0.9, cave: 0.55 * pod, wind: 0.15,
          music: { dzien: 1 - nocM, noc: 0.5 * nocM },                                       // w dzien muzyka glosniej, noca ciszej pod nocna dzungla
          shots: sh2
        };
      }
    };
    if (MUZYKA) { S.music = { dzien: [D + 'muzyka_dzien_1.ogg', D + 'muzyka_dzien_2.ogg'], noc: [D + 'muzyka_noc_1.ogg', D + 'muzyka_noc_2.ogg'] }; S.musicVol = 0.45; }   // wyspa 0.32: w dzien glosniej, noca 0.45 * 0.5
    return S;
  }

  const SLOWA_PODST = 'MA-MA O-LA\nTA-TA KU-BA\nA-DA\nMA-JA\nTAJ-GA\nDO-LAR\nKA-JO\nHU-GO\nED\nTA-DZIK\nSŁOŃ\nPA-PU-GA\nMAŁ-PA\nŻA-BA\nSO-WA\nPY-TON\nMO-TYL';
  const SLOWA_WIECEJ = 'BAM-BUS\nPAL-MA\nBA-NAN\nTRA-WA\nWO-DO-SPAD\nBŁO-TO\nGÓ-RA\nWO-DA\nRY-BA\nPAW\nJE-LEŃ\nLIA-NA';   // 10.12: + paw, jeleń, liana (nagrania 10.12)
  function dzungla() {
    const assets = { kajo_przod: WYSPA + 'kajo_przod.webp', kajo_macha: WYSPA + 'kajo_macha.webp', hugo: WYSPA + 'hugo_bok.webp', rybka: WYSPA + 'rybka.webp' };
    for (let k = 1; k <= 16; k++) assets['kajtek_rower_' + k] = 'kajtek_lato/kajtek_rower_' + k + '.webp';   // 10.12: R01 lato (v8), wlasny komplet dzungli; wyspa ma swoj zimowy w ../wyspa-kajo-2d5/plany/
    for (const k in GOTOWE) assets[k] = 'plany/' + GOTOWE[k];
    const swiat = {
      id: 'dzungla-2d5',
      name: 'Dżungla Eda',
      blurb: 'Słonie, pyton, bambusy, wodospad; dzień, zachód i noc ze świetlikami',
      type: 'road', thumbZ: 3040, stripe: 2, assets,
      sky: ['#8fb9da', '#e3e8d8'], fog: '#9aae9c', sun: false, clouds: false,
      ground: ['#4d6330', '#495e2d'], road: ['#8b6b47', '#86663f'], edge: ['#6f5636', '#735a3a'],
      layers: [
        { draw: (c, v, e) => niebo(v, swiat) },                                 // dzien, zachod i noc na zmiane
        { draw: (c, v, e) => pasy(v, swiat) },
        { draw: (c, v, e) => mgielka(c, e) },
        { draw: (c, v, e) => ptaki(c, v, e) }
      ],
      tex: { ground: { img: 'podloze', m: 6 }, road: { img: 'sciezka', m: 5 }, water: { img: 'woda', m: 9, drift: 0.4 }, ground2: { img: 'plaza_piasek', m: 3.6 } },
      ground2: plazaOd,                                 // silnik 30.11: od ilu metrow w strone wody lezy drugie podloze (plaza)
      cull: true,                                       // 23.12: silnik pomija karty w calosci schowane za blizszymi
      haze: HAZE,                                       // gestosc i zasieg mgly zmienia pora dnia (dynamic)
      shadows: CIENIE,                                  // slonce z lewej, troche zza plecow; o zachodzie dluzsze i cieplejsze (dynamic); under: pod dalszymi obiektami (01.12)
      water: { side: 1, from: shore, colors: ['#4a7fa6', '#46799e'], foam: false, soft: 0.35, wet: 0.22 },   // 01.12 (Jakub): bez bialej linii brzegu; miekki, mokry brzeg (silnik)
      tint, shade, shadeCut: (x, v, k) => lampaWytnij(x, v, k), shadeColor: '10,26,24', shadeGrad: [0.32, 0.78], glow: true, glowOcclude: true,   // glow: swiatla nocy nad zaciemnieniem (silnik 26.11); glowOcclude: blizsze obiekty je zaslaniaja (01.12)
      overlay: OVL,
      sound: dzwiek(),                                  // 06.12: tla, zwierzeta i muzyka (sekcja dzwiek)
      height, curve, place, dynamic, sprites,
      flats: true, avoid: true,
      /* 08.12.2026: slowa planszy (zaakceptowane przez Jakuba 8.12; kotwice i imiona z wyspy, potem zwierzeta, rosliny i miejsca dzungli)
         i obrazki do nich. Nagrania: dzwieki/litery, sylaby, slowa, podpisy (glos Oli, ElevenLabs 4-8.12). GORA bez obrazka (brak karty). */
      /* 10.12.2026: pakiety nauki (silnik 10.12). Slowa: kotwice i imiona z wyspy, postaci i zwierzeta dzungli; Więcej słów: rosliny, miejsca i zwierzeta spoza listy podstawowej.
         Te same nagrania i obrazki co wczesniej (obrazki planszy nizej). slowa = oba pakiety razem, dla starszego silnika bez pakietow. */
      pakiety: {
        podstawowy: { rodzaj: 'slowa', jezyk: 'pl', nazwa: 'Słowa', slowa: SLOWA_PODST },
        rozszerzony: { rodzaj: 'slowa', jezyk: 'pl', nazwa: 'Więcej słów', slowa: SLOWA_WIECEJ },
        /* 11.12.2026: pakiety Liczenie i Liczby (silnik 11.12, opis w ROZBUDOWA.md). Nagrania Oli 10-11.12 w dzwieki/liczenie i dzwieki/liczby.
           Grupy stoja po lewej (woda jest po prawej); slonie nie przy stadzie planszy, nic pod wodospadem. Banan rysowany w kodzie, dopoki nie ma rysunku. */
        liczenie: {
          rodzaj: 'liczenie', jezyk: 'pl', nazwa: 'Liczenie', strona: -1, bez: [[1340, 1430]],
          grupy: [
            /* 15.12: ukryj = zwierzeta planszy tego rodzaju chowaja sie przy grupie (na ekranie tylko te liczone); wisi = jedna malpa z grupy
               buja sie na lianie i tez jest liczona; zaby przy samej sciezce (widac je takze w nocy) */
            { formy: ['SŁOŃ', 'SŁONIE', 'SŁONI'], r: 'm', sp: { t: 'slon', k: 'a' }, warianty: [{ k: 'a' }, { k: 'b' }], off: 4.6, odstep: 6.5, h: 2.9, ikona: 'slon_a_0', bez: [[420, 650]], ukryj: ['slon'] },
            { formy: ['MAŁPA', 'MAŁPY', 'MAŁP'], r: 'z', sp: { t: 'langur' }, off: 2.5, odstep: 4, h: 0.8, ikona: 'langur', ukryj: ['langur', 'malpaHusta', 'makak', 'zaglada:langur'], mieszaj: true,
              /* 23.12 (Jakub: co najmniej 3 rodzaje, siedzace): langur szary, makak lwi, langur zloty (po zatwierdzeniu rysunku); od 4 malp jedna wisi */
              /* 23.12 po poludniu: szary langur w siedmiu pozach (partia 10), co czwarta malpa to makak lwi */
              warianty: [L10('macha', '_0'), MAKAK, L10('je'), { t: 'langur', k: 'zloty', wymaga: 'langur_zloty', ikona: 'langur_zloty' }, L10('drapie'), { t: 'langur', ikona: 'langur' }, MAKAK, L10('przod'), L10('ogon'), L10('oglada')],
              wisi: { t: 'malpaHusta', k: 'makak', od: 4, dalej: 0.6, przed: 10, badgeY: 3.95, ikona: 'makak_wisi' } },
            { formy: ['ŻABA', 'ŻABY', 'ŻAB'], r: 'z', sp: { t: 'zaba' }, off: RW + 0.35, odstep: 3.2, h: 0.3, ikona: 'zaba_siedzi', ukryj: ['zaba'] }
          ],
          koszyk: [{ formy: ['BANAN', 'BANANY', 'BANANÓW'], r: 'm', rysuj: 'banan' }],
          przelot: [
            { formy: ['PAPUGA', 'PAPUGI', 'PAPUG'], r: 'z', klatki: ['papuga_leci_0', 'papuga_leci_1', 'papuga_leci_2', 'papuga_leci_1'], ikona: 'papuga_leci_0' },
            { formy: ['MOTYL', 'MOTYLE', 'MOTYLI'], r: 'm', klatki: ['motyl_1_0', 'motyl_1_1'], ikona: 'motyl_1_0', szer: 0.16 }
          ]
        },
        liczby: { rodzaj: 'liczby', jezyk: 'pl', nazwa: 'Liczby' }
      },
      slowa: SLOWA_PODST + '\n' + SLOWA_WIECEJ,
      obrazki: {
        KAJO: { img: 'kajo_macha', podpis: 'PINGWIN KAJO' },
        HUGO: { img: 'hugo', podpis: 'WIELORYB HUGO' },
        TAJGA: { podpis: 'PIES TAJGA' },
        DOLAR: { podpis: 'PIES DOLAR' },
        ED: { img: 'slon_ed_0', podpis: 'SŁOŃ ED' },
        TADZIK: { img: 'slon_tadzik_0', podpis: 'SŁONIK TADZIK' },
        'SŁOŃ': { img: 'slon_a_0' },
        PAPUGA: { img: 'papuga_leci_0' },
        'MAŁPA': { img: 'makak_wisi' },
        'ŻABA': { img: 'zaba_siedzi' },
        SOWA: { img: 'sowa' },
        PYTON: { img: 'pyton_wisi_0' },
        MOTYL: { img: 'motyl_1_0' },
        BAMBUS: { img: 'bambus_1' },
        PALMA: { img: 'palma_1' },
        BANAN: { img: 'banan_2' },
        TRAWA: { img: 'trawa_1' },
        WODOSPAD: { img: 'woda_spada_1' },
        'BŁOTO': { img: 'bloto' },
        RYBA: { img: 'rybka' },
        PAW: { img: 'paw' },
        'JELEŃ': { img: 'jelen_1' },
        LIANA: { img: 'liany_1' }
      },
      rider: { draw: kajtekNaRowerku, top: 1.2, hair: '#f2cd66', hair2: '#d6a840', helmet: '#e8475f', vents: '#ffd93d', shirt: '#3677df', stripe: '#ffffff', pants: '#2b3a5c', gloves: '#2b3a5c', frame: '#e8475f', outline: true },
      zones: Z, loop: LOOP,
      doba: DOBA, pory: [[0, 'dzień'], [200, 'złota godzina'], [340, 'zachód'], [480, 'zmierzch'], [620, 'noc'], [1220, 'świt'], [1560, 'dzień']]   // panel deweloperski
    };
    SWIAT = swiat;
    Rowerek.registerWorld(swiat);
    zastepstwa(swiat);
  }

  /* =====================================================================================================================
     ZASTEPSTWA: wszystkie grafiki planszy rysowane w kodzie, dopoki nie ma plikow od Codexa. Klucze = nazwy przyszlych plikow.
     Swiat foto (rosliny, skaly, woda, tlo) jest tu malowany uproszczenie; postaci (slonie, malpy, paw, jelen) w stylu kreskowki
     z konturem #2A2A3A, wszystkie patrza w LEWO. Rysunki maja 100 px na metr (PXM), wiec znaja swoja wielkosc.
     ===================================================================================================================== */
  let ZAST = null;
  function zastepstwa(swiat) {
    if (typeof document === 'undefined' || !swiat._img) return;
    if (!ZAST) { const t0 = performance.now(); ZAST = malujWszystko(); console.info('Dzungla: zastepstwa namalowane w ' + Math.round(performance.now() - t0) + ' ms'); }
    for (const k in ZAST) {
      if (k in swiat.assets) continue;                                         // jest prawdziwy plik
      ZAST[k].__zast = true; swiat._img[k] = ZAST[k];
    }
  }
  function los(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hsl = (h, s, l, a) => 'hsla(' + Math.round(h) + ',' + Math.round(s) + '%,' + Math.round(l) + '%,' + (a == null ? 1 : a) + ')';
  /* plotno w metrach: S px na metr, (0, 0) na dolnej krawedzi w punkcie ox szerokosci, y w gore ujemne */
  function plotno(wm, hm, S, fn, ox) {
    const cv = document.createElement('canvas'); cv.width = Math.round(wm * S); cv.height = Math.round(hm * S);
    const c = cv.getContext('2d'); c.translate(cv.width * (ox == null ? 0.5 : ox), cv.height); c.scale(S, S);
    c.lineJoin = 'round'; c.lineCap = 'round';
    fn(c, wm, hm); return cv;
  }
  function kafel(n, fn) { const cv = document.createElement('canvas'); cv.width = cv.height = n; fn(cv.getContext('2d'), n); return cv; }
  function wsz(c, n, x, y, f) {                         // rysuj z zawijaniem (kafel bez szwu): kopie tylko przy brzegach
    const m = 70, ok = (v, d) => d === 0 || (d < 0 ? v > n - m : v < m);
    for (const dx of [-n, 0, n]) if (ok(x, dx)) for (const dy of [-n, 0, n]) if (ok(y, dy)) f(x + dx, y + dy);
  }
  function lisc(c, x, y, len, ang, wid, fill, zyla) {   // lisc lancetowaty od (x, y) w kierunku ang
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -wid, len, 0); c.quadraticCurveTo(len * 0.45, wid, 0, 0); c.closePath();
    c.fillStyle = fill; c.fill();
    if (zyla) { c.strokeStyle = zyla; c.lineWidth = wid * 0.14; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, 0); c.stroke(); }
    c.restore();
  }
  function pien(c, p, w0, w1, cols) {                   // zwezajacy sie pien wzdluz krzywej p = [x0, y0, cx, cy, x1, y1]; swiatlo z lewej
    const [x0, y0, cx, cy, x1, y1] = p, L = [], Rr = [], n = 22;
    let mn = 1e9, mx = -1e9;
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2;
      L.push([x - dy / d * w, y + dx / d * w]); Rr.push([x + dy / d * w, y - dx / d * w]); mn = Math.min(mn, x - w); mx = Math.max(mx, x + w);
    }
    c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (const q of L) c.lineTo(q[0], q[1]); for (let k = Rr.length - 1; k >= 0; k--) c.lineTo(Rr[k][0], Rr[k][1]); c.closePath();
    const gr = c.createLinearGradient(mn, 0, mx, 0); gr.addColorStop(0, cols[0]); gr.addColorStop(0.45, cols[1]); gr.addColorStop(1, cols[2]);
    c.fillStyle = gr; c.fill();
    return (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; };
  }
  function chmura(c, r, cx, cy, rx, ry, n, hue, l0) {   // korona z kulek lisci, swiatlo z lewej gory
    const kul = [];
    for (let k = 0; k < n; k++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); kul.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, (0.3 + r() * 0.4) * Math.min(rx, ry)]); }
    for (const [x, y, q] of kul) { c.fillStyle = hsl(hue + r() * 16 - 8, 42, l0 - 7 + r() * 4); c.beginPath(); c.arc(x, y, q, 0, Math.PI * 2); c.fill(); }
    for (const [x, y, q] of kul) { c.fillStyle = hsl(hue + r() * 14 - 7, 48, l0 + 3 + r() * 6); c.beginPath(); c.arc(x - q * 0.25, y - q * 0.28, q * 0.68, 0, Math.PI * 2); c.fill(); }
    for (const [x, y, q] of kul) for (let j = 0; j < 7; j++) { const a = r() * Math.PI * 2, d = q * (0.5 + r() * 0.55); lisc(c, x + Math.cos(a) * d, y + Math.sin(a) * d, q * 0.42, a + r() - 0.5, q * 0.12, hsl(hue + r() * 20 - 10, 50, l0 + (Math.cos(a + 2.4) > 0 ? 10 : -6) + r() * 6)); }
  }
  function liana(c, r, x, y0, y1, col, pody) {          // zwisajaca liana z listkami; pody: tu zapisuje miejsca swiecacych strakow (noc)
    c.strokeStyle = col || '#4e4a26'; c.lineWidth = 0.035 + r() * 0.03;
    const sw = (r() - 0.5) * 0.6; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + sw, (y0 + y1) / 2, x + sw * 0.3, y1); c.stroke();
    for (let y = y0 + 0.3; y < y1; y += 0.25 + r() * 0.3) {
      const t = (y - y0) / (y1 - y0), xx = x + sw * 2 * t * (1 - t) + sw * 0.3 * t * t;
      lisc(c, xx, y, 0.16 + r() * 0.1, (r() < 0.5 ? -0.6 : Math.PI + 0.6) + r() * 0.4, 0.05, hsl(95 + r() * 30, 45, 30 + r() * 14));
      if (pody && r() < 0.28) { pody.push([xx, y, Math.floor(r() * 4)]); c.fillStyle = '#9fb58a'; g.ell(c, xx, y + 0.04, 0.035, 0.05); }   // straczek: w dzien blady, w nocy swieci
    }
  }
  function zPodami(cv, pody, wm, hm) { cv.__pody = pody.map(([x, y, k]) => [(x + wm / 2) / wm, (y + hm) / hm, k]); return cv; }
  function faktura(c, r, x0, y0, x1, y1, l0, n) {     // skalna faktura: scianki o roznej jasnosci, szczeliny, mech (rysowac w clipie)
    for (let k = 0; k < n; k++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), rr = 0.25 + r() * 0.9, l = l0 + (r() - 0.5) * 16 + (x - x0) / (x1 - x0) * -10;
      c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + r() * 0.5, q = rr * (0.6 + r() * 0.5); c.lineTo(x + Math.cos(a) * q * 1.3, y + Math.sin(a) * q * 0.8); } c.closePath();
      c.fillStyle = hsl(70 + r() * 30, 6 + r() * 6, l); c.fill();
      c.strokeStyle = 'rgba(255,255,240,0.12)'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(x - rr, y - rr * 0.3); c.lineTo(x, y - rr * 0.75); c.stroke();
    }
    c.strokeStyle = 'rgba(20,22,18,0.5)'; c.lineWidth = 0.05;
    for (let k = 0; k < n / 5; k++) { let x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 0.8; y += 0.3 + r() * 0.5; c.lineTo(x, y); } c.stroke(); }
    for (let k = 0; k < n / 3; k++) { c.fillStyle = hsl(85 + r() * 30, 40, 24 + r() * 14, 0.85); g.ell(c, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 0.15 + r() * 0.4, 0.07 + r() * 0.15); }
  }
  function lisc2(c, x, y, s, a, col, col2) {            // duzy lisc w ksztalcie serca (alokazja), na ogonku
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-0.55, -0.15, -0.5, -0.95, 0, -1.25); c.bezierCurveTo(0.5, -0.95, 0.55, -0.15, 0, 0); c.closePath();
    c.fillStyle = col; c.fill();
    c.strokeStyle = col2; c.lineWidth = 0.035; c.beginPath(); c.moveTo(0, -0.05); c.lineTo(0, -1.15);
    for (let k = 1; k < 5; k++) { const yy = -k * 0.22; c.moveTo(0, yy); c.lineTo(-0.3, yy - 0.18); c.moveTo(0, yy); c.lineTo(0.3, yy - 0.18); }
    c.stroke(); c.restore();
  }

  function malujWszystko() {
    const Z0 = {};
    Z0.tlo = pTlo('dzien'); Z0.tlo_zachod = pTlo('zachod'); Z0.tlo_noc = pTlo('noc');
    Z0.pas_palmy = pPas('palmy', 21); Z0.pas_dzungla_1 = pPas('dzungla', 22); Z0.pas_dzungla_2 = pPas('dzungla', 23); Z0.pas_bambus = pPas('bambus', 24); Z0.pas_skaly = pPas('skaly', 25);
    Z0.podloze = pPodloze(); Z0.sciezka = pSciezka(); Z0.woda = pWoda(); Z0.piasek = pPiasek(); Z0.bloto = pBloto();
    for (let k = 1; k <= 3; k++) {
      Z0['palma_' + k] = pPalma(100 + k); Z0['drzewo_' + k] = pDrzewo(110 + k); Z0['bambus_' + k] = pBambus(120 + k);
      Z0['krzak_' + k] = pKrzak(130 + k); Z0['paproc_' + k] = pPaproc(140 + k); Z0['kwiaty_' + k] = pKwiaty(150 + k);
      Z0['skala_' + k] = pSkala(160 + k, false); Z0['skala_plaza_' + k] = pSkala(170 + k, true); Z0['liany_' + k] = pLiany(180 + k);
      Z0['korona_' + k] = pKorona(190 + k); Z0['zarosla_' + k] = pZarosla(260 + k);
      Z0['olbrzym_' + k] = pOlbrzym(300 + k); Z0['arekowa_' + k] = pArekowa(310 + k); Z0['banan_' + k] = pBanan(320 + k);
      Z0['paproc_drzewiasta_' + k] = pPaprocDrzewiasta(330 + k); Z0['palma_wachlarz_' + k] = pWachlarz(340 + k); Z0['helikonia_' + k] = pHelikonia(350 + k);
      Z0['monstera_' + k] = pMonstera(360 + k); Z0['trawa_' + k] = pTrawa(370 + k); Z0['drobne_' + k] = pDrobne(380 + k, k - 1);
      Z0['nad_' + k] = pNad(390 + k, k - 1); Z0['liany_nad_' + k] = pLianyNad(400 + k);
    }
    Z0.luk_bambus_1 = pLukBambus(201); Z0.luk_bambus_2 = pLukBambus(202);
    Z0.drzewo_galaz = pDrzewoGalaz(211);
    Z0.klif = pKlif(221); for (let k = 1; k <= 4; k++) Z0['woda_spada_' + k] = pWodaSpada(k);
    Z0.skala_sciana_1 = pSciana(231); Z0.skala_sciana_2 = pSciana(232); Z0.nawis_1 = pNawis(241); Z0.nawis_2 = pNawis(242);
    for (const kind of ['ed', 'mama', 'a', 'b']) for (let p = 0; p < 3; p++) Z0['slon_' + kind + '_' + p] = pSlon(kind, p);
    Z0.slon_maly_0 = pSlon('maly', 3); Z0.slon_maly_1 = pSlon('maly', 4); Z0.slon_maly_2 = pSlon('maly', 2);
    Z0.langur = pMalpa(false, false); Z0.langur_wisi = pMalpa(false, true); Z0.makak_wisi = pMalpa(true, true);
    for (let p = 0; p < 3; p++) Z0['slon_tadzik_' + p] = pSlon('tadzik', p);
    for (let k = 1; k <= 3; k++) { const [d, sw] = pSwiecace(270 + k, k - 1); Z0['swiecace_' + k] = d; Z0['swiecace_' + k + '_swiatlo'] = sw; }
    Z0.paw = pPaw(false); Z0.paw_ogon = pPaw(true); Z0.jelen_1 = pJelen(true); Z0.jelen_2 = pJelen(false);
    Z0.cien_koron = pCienKoron(51);                                           // efekt, nie grafika do zamowienia
    return Z0;
  }

  /* ---- cien koron na ziemi (30.11 wieczor): ciemne miekkie plamy z jasnymi dziurami (slonce przez liscie), brzegi zanikaja do zera ---- */
  function pCienKoron(seed) {
    const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), r = los(seed);
    for (let k = 0; k < 26; k++) {
      const x = N * (0.15 + 0.7 * r()), y = N * (0.15 + 0.7 * r()), rr = N * (0.1 + 0.16 * r()), a = 0.22 + 0.2 * r();
      const gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(10,18,6,' + a + ')'); gr.addColorStop(0.6, 'rgba(10,18,6,' + (a * 0.6) + ')'); gr.addColorStop(1, 'rgba(10,18,6,0)');
      c.fillStyle = gr; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 40; k++) {
      const x = N * r(), y = N * r(), rr = N * (0.012 + 0.04 * r());
      const gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, rr * 1.6, rr, r() * 3, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'destination-in';                          // brzegi kafla do zera
    const gr = c.createRadialGradient(N / 2, N / 2, N * 0.25, N / 2, N / 2, N * 0.5); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.fillRect(0, 0, N, N);
    return cv;
  }

  /* ---- tlo: Ghaty Zachodnie, warstwy zalesionych wzgorz we mgle; u stop wzgorz (86% wysokosci) jednolity pas ---- */
  function pTlo(pora) {                                   // 'dzien', 'zachod' (zlota godzina i czerwien), 'noc' (gwiazdy, ksiezyc)
    const W = 2048, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), r = los(pora === 'noc' ? 13 : pora === 'zachod' ? 12 : 11), base = H * 0.86;
    const P = {
      dzien: { nb: [['0', '#86b3d8'], ['0.55', '#c6d8df'], ['1', '#e4e9d9']], sl: [0.14, 0.22, 'rgba(255,248,220,0.6)'], ch: 'rgba(255,255,255,0.32)', pasma: ['#a5b9bd', '#86a091', '#68875f'], lk: '40,70,40', las: '#7f9585' },
      zachod: { nb: [['0', '#3d3a7a'], ['0.38', '#b0507a'], ['0.7', '#f0884a'], ['1', '#ffd08a']], sl: [0.16, 0.74, 'rgba(255,210,120,0.9)'], ch: 'rgba(255,150,120,0.35)', pasma: ['#8a5a78', '#6e4466', '#4e3050'], lk: '40,20,40', las: '#5a3a4a' },
      noc: { nb: [['0', '#16234e'], ['0.6', '#2c4680'], ['1', '#4a6aa0']], sl: [0.8, 0.2, 'rgba(220,230,255,0.35)'], ch: 'rgba(120,140,200,0.12)', pasma: ['#33456e', '#28385c', '#1d2a48'], lk: '10,15,35', las: '#223050' }
    }[pora];
    const gr = c.createLinearGradient(0, 0, 0, base); for (const [o, k] of P.nb) gr.addColorStop(+o, k);
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (pora === 'noc') {                                // gwiazdy i ksiezyc
      for (let k = 0; k < 260; k++) { const a = 0.4 + r() * 0.6, rr = r() < 0.1 ? 1.8 : 0.6 + r() * 0.8; c.fillStyle = 'rgba(255,255,240,' + a.toFixed(2) + ')'; c.beginPath(); c.arc(r() * W, r() * H * 0.62, rr, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#f4f1dc'; c.beginPath(); c.arc(W * 0.8, H * 0.2, 26, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a4174'; c.beginPath(); c.arc(W * 0.8 + 11, H * 0.2 - 6, 23, 0, Math.PI * 2); c.fill();
    }
    const sg = c.createRadialGradient(W * P.sl[0], H * P.sl[1], 0, W * P.sl[0], H * P.sl[1], H * 0.7);
    sg.addColorStop(0, P.sl[2]); sg.addColorStop(1, P.sl[2].replace(/[\d.]+\)$/, '0)'));
    c.fillStyle = sg; c.fillRect(0, 0, W, H);
    if (pora === 'zachod') { c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(W * 0.16, H * 0.74, 30, 0, Math.PI * 2); c.fill(); }   // nisko nad wzgorzami
    for (let k = 0; k < 14; k++) { c.fillStyle = P.ch; c.beginPath(); c.ellipse(r() * W, H * (0.08 + r() * 0.32), 60 + r() * 140, 10 + r() * 16, 0, 0, Math.PI * 2); c.fill(); }
    const pasma = [[0.56, 0.2], [0.68, 0.15], [0.78, 0.1]];
    pasma.forEach(([yb, amp], q) => {
      const linia = (x) => { const t = x / W * Math.PI * 2; return H * yb - H * amp * (0.5 + 0.28 * Math.sin(t * 2 + q * 1.7) + 0.14 * Math.sin(t * 5 + q * 3.1) + 0.06 * Math.sin(t * 13 + q)); };
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, linia(x)); c.lineTo(W, H); c.closePath(); c.fillStyle = P.pasma[q]; c.fill();
      for (let k = 0; k < 420; k++) { const x = r() * W, top = linia(x), y = top + r() * (base - top) * 0.9, rr = (2 + q * 2.2) * (0.6 + r() * 0.8); c.fillStyle = 'rgba(' + P.lk + ',' + (0.06 + q * 0.05) + ')'; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill(); }
    });
    c.fillStyle = P.las;
    for (let x = 0; x < W; x += 9) { c.beginPath(); c.arc(x + r() * 6, base - 2 - r() * 6, 7 + r() * 9, 0, Math.PI * 2); c.fill(); }   // linia lasu u stop
    c.fillRect(0, base, W, H - base);
    return cv;
  }
  /* ---- pasy horyzontu: daleka sciana dzungli, bambusow, palm, skal; dolne 12% pelne, lewy brzeg = prawy ---- */
  function pPas(typ, seed) {
    const W = 2048, H = 320, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), r = los(seed), base = H * 0.88;
    const wr = (x, f) => { f(x); if (x < 120) f(x + W); if (x > W - 120) f(x - W); };
    const kol = (l) => hsl(105 + r() * 25, 22, l + r() * 5);
    if (typ === 'skaly') {
      c.fillStyle = '#7d847c'; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) { const t = x / W * Math.PI * 2; c.lineTo(x, H * (0.34 + 0.12 * Math.sin(t * 3) + 0.06 * Math.sin(t * 11))); }
      c.lineTo(W, H); c.closePath(); c.fill();
      for (let k = 0; k < 60; k++) { c.fillStyle = 'rgba(60,66,60,0.35)'; c.fillRect(120 + r() * (W - 240), H * (0.4 + r() * 0.4), 2 + r() * 3, 20 + r() * 40); }
      c.fillStyle = 'rgba(235,245,245,0.8)'; c.fillRect(W * 0.31, H * 0.32, 6, H * 0.56); c.fillRect(W * 0.78, H * 0.4, 4, H * 0.48);   // dalekie wodospady
    }
    const n = typ === 'bambus' ? 520 : 380;
    for (let k = 0; k < n; k++) {
      const x = r() * W;
      if (typ === 'bambus') {
        const h = H * (0.35 + r() * 0.45), lean = (r() - 0.5) * 30, ks = hsl(80 + r() * 14, 26, 46 + r() * 8), lw = 2 + r() * 2, kf = kol(44), ex = 10 + r() * 10, ey = 6 + r() * 6;
        wr(x, (xx) => { c.strokeStyle = ks; c.lineWidth = lw; c.beginPath(); c.moveTo(xx, base); c.quadraticCurveTo(xx, base - h * 0.6, xx + lean, base - h); c.stroke(); c.fillStyle = kf; c.beginPath(); c.ellipse(xx + lean, base - h, ex, ey, 0, 0, Math.PI * 2); c.fill(); });
      } else if (typ === 'palmy' && r() < 0.35) {
        const h = H * (0.4 + r() * 0.35), lean = (r() - 0.5) * 40, kf = kol(42);
        wr(x, (xx) => { c.strokeStyle = '#8a8c78'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(xx, base); c.quadraticCurveTo(xx, base - h * 0.5, xx + lean, base - h); c.stroke(); c.strokeStyle = kf; c.lineWidth = 2.2; for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; c.beginPath(); c.moveTo(xx + lean, base - h); c.quadraticCurveTo(xx + lean + Math.cos(a) * 14, base - h - 8 + Math.sin(a) * 6, xx + lean + Math.cos(a) * 24, base - h + 6 + Math.abs(Math.sin(a)) * 6); c.stroke(); } });
      } else {
        const top = typ === 'skaly' ? H * (0.3 + r() * 0.25) : H * (0.28 + r() * 0.42), rr = 14 + r() * 22, kf = kol(typ === 'skaly' ? 40 : 44);
        wr(x, (xx) => { c.fillStyle = kf; c.beginPath(); c.arc(xx, top + rr, rr, 0, Math.PI * 2); c.fill(); c.fillRect(xx - rr * 0.8, top + rr, rr * 1.6, base - top); c.fillStyle = 'rgba(210,230,190,0.18)'; c.beginPath(); c.arc(xx - rr * 0.3, top + rr * 0.7, rr * 0.55, 0, Math.PI * 2); c.fill(); });
      }
    }
    c.fillStyle = hsl(110, 20, 44); c.fillRect(0, base - 6, W, H - base + 6);
    return cv;
  }
  /* ---- podloze: sciolka z lisci (kafel bez szwu), sciezka (brzegi w przezroczystosc), woda, piasek, bloto ---- */
  function pPodloze() {
    return kafel(512, (c, n) => {
      const r = los(31); c.fillStyle = '#4f6431'; c.fillRect(0, 0, n, n);
      for (let k = 0; k < 60; k++) { const x = r() * n, y = r() * n, rr = 20 + r() * 50, col = r() < 0.5 ? 'rgba(40,52,22,0.35)' : 'rgba(96,110,52,0.25)'; wsz(c, n, x, y, (a, b) => { c.fillStyle = col; c.beginPath(); c.arc(a, b, rr, 0, Math.PI * 2); c.fill(); }); }
      for (let k = 0; k < 1400; k++) {
        const x = r() * n, y = r() * n, len = 6 + r() * 14, a = r() * Math.PI * 2, br = r() < 0.55;
        const col = br ? hsl(25 + r() * 20, 35 + r() * 20, 22 + r() * 18) : hsl(80 + r() * 30, 35, 22 + r() * 16);
        wsz(c, n, x, y, (xx, yy) => lisc(c, xx, yy, len, a, len * 0.28, col));
      }
    });
  }
  function pSciezka() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
    const c = cv.getContext('2d'), r = los(32), W = 256, H = 512;
    const im = c.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) {                        // waska ubita sciezka: ok. polowy szerokosci trasy, brzegi falujace i miekkie
      const t = y / H * Math.PI * 2, half = W * (0.25 + 0.03 * Math.sin(t * 2) + 0.015 * Math.sin(t * 7)), cx = W / 2 + W * 0.02 * Math.sin(t * 3);
      for (let x = 0; x < W; x++) {
        const a = clamp((1.15 - Math.abs(x - cx) / half) / 0.3, 0, 1); if (a <= 0) continue;
        const l = 38 + 4 * Math.sin(x * 0.11 + y * 0.07) + r() * 5, i = (y * W + x) * 4;
        d[i] = l * 2.3; d[i + 1] = l * 1.75; d[i + 2] = l * 1.15; d[i + 3] = a * 245;
      }
    }
    c.putImageData(im, 0, 0);
    for (let k = 0; k < 220; k++) { const x = W / 2 + (r() - 0.5) * W * 0.45, y = r() * H; c.fillStyle = r() < 0.5 ? 'rgba(70,52,32,0.5)' : 'rgba(176,150,112,0.5)'; c.beginPath(); c.ellipse(x, y, 1.5 + r() * 3, 1 + r() * 2, r() * 3, 0, Math.PI * 2); c.fill(); }
    for (let k = 0; k < 5; k++) {                       // korzenie w poprzek
      const y = r() * H, x0 = W * (0.2 + r() * 0.15), x1 = W * (0.65 + r() * 0.15), lw = 3 + r() * 3, q1 = (r() - 0.5) * 30, q2 = (r() - 0.5) * 20;
      for (const dy of [-H, 0, H]) { c.strokeStyle = 'rgba(82,58,34,0.8)'; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y + dy); c.quadraticCurveTo((x0 + x1) / 2, y + dy + q1, x1, y + dy + q2); c.stroke(); }
    }
    for (let k = 0; k < 80; k++) { const x = W / 2 + (r() - 0.5) * W * 0.55, y = r() * H, ln = 6 + r() * 8, an = r() * 6, wd = 2 + r() * 2, col = hsl(30 + r() * 25, 40, 30 + r() * 15); for (const dy of [-H, 0, H]) lisc(c, x, y + dy, ln, an, wd, col); }
    c.fillStyle = 'rgba(60,44,28,0.28)'; c.fillRect(W / 2 - 5, 0, 10, H);   // jeden slad opony
    return cv;
  }
  function pWoda() {
    return kafel(512, (c, n) => {
      const r = los(33); c.fillStyle = '#2e877c'; c.fillRect(0, 0, n, n);
      for (let k = 0; k < 40; k++) { const x = r() * n, y = r() * n, rr = 30 + r() * 70, col = r() < 0.5 ? 'rgba(30,100,96,0.3)' : 'rgba(70,160,140,0.2)'; wsz(c, n, x, y, (a, b) => { c.fillStyle = col; c.beginPath(); c.ellipse(a, b, rr, rr * 0.5, 0, 0, Math.PI * 2); c.fill(); }); }
      for (let k = 0; k < 500; k++) { const x = r() * n, y = r() * n, len = 8 + r() * 26, col = r() < 0.6 ? 'rgba(150,215,200,0.35)' : 'rgba(20,80,76,0.35)', lw = 1 + r() * 1.5; wsz(c, n, x, y, (a, b) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + len / 2, b - 2, a + len, b); c.stroke(); }); }
    });
  }
  function pPiasek() {
    const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'), r = los(34), gr = c.createRadialGradient(n / 2, n / 2, n * 0.18, n / 2, n / 2, n * 0.5);
    gr.addColorStop(0, 'rgba(222,196,142,0.95)'); gr.addColorStop(0.7, 'rgba(214,188,136,0.7)'); gr.addColorStop(1, 'rgba(210,186,136,0)');
    c.fillStyle = gr; c.fillRect(0, 0, n, n);
    c.globalCompositeOperation = 'source-atop';
    for (let k = 0; k < 2500; k++) { c.fillStyle = r() < 0.5 ? 'rgba(160,130,90,0.35)' : 'rgba(250,236,200,0.4)'; c.fillRect(r() * n, r() * n, 1.5, 1.5); }
    return cv;
  }
  function pBloto() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 190;
    const c = cv.getContext('2d'), r = los(35);
    c.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, rr = 0.42 + 0.05 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 7); c.lineTo(128 + Math.cos(a) * rr * 256, 95 + Math.sin(a) * rr * 190); } c.closePath();
    c.fillStyle = '#4a3a26'; c.fill(); c.strokeStyle = 'rgba(110,86,54,0.9)'; c.lineWidth = 8; c.stroke();
    c.fillStyle = 'rgba(70,58,40,0.9)'; c.beginPath(); c.ellipse(128, 98, 80, 52, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(200,215,220,0.35)'; c.beginPath(); c.ellipse(108, 84, 40, 12, -0.2, 0, Math.PI * 2); c.fill();   // odbicie nieba
    for (let k = 0; k < 6; k++) lisc(c, 60 + r() * 140, 50 + r() * 90, 14 + r() * 10, r() * 6, 4, hsl(30 + r() * 30, 45, 35));
    return cv;
  }
  /* ---- rosliny ---- */
  function pPalma(seed) {
    const r = los(seed);
    return plotno(7, 11.5, 55, (c) => {
      const lean = (r() - 0.5) * 2.4, top = -(9 + r() * 1.6), tx = lean;
      const P = pien(c, [0, 0, -lean * 0.35, top * 0.55, tx, top], 0.42, 0.24, ['#a08b6c', '#837058', '#5e5040']);
      c.strokeStyle = 'rgba(60,48,36,0.45)'; c.lineWidth = 0.025;
      for (let t = 0.04; t < 0.97; t += 0.035) { const [x, y] = P(t), w = 0.21 - 0.08 * t; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 0.05, x + w, y); c.stroke(); }
      for (let k = 0; k < 4; k++) { c.fillStyle = hsl(35, 50, 30 + r() * 8); g.circle(c, tx + (r() - 0.5) * 0.4, top + 0.35 + r() * 0.15, 0.13); }
      const n = 12;
      for (let k = 0; k < n; k++) {                     // liscie palmy: zwisajace pierzaste lodygi
        const a = -Math.PI / 2 + (k / (n - 1) - 0.5) * Math.PI * 1.75 + (r() - 0.5) * 0.2, len = 2.6 + r() * 1.2, droop = 0.6 + r() * 0.9;
        const ex = tx + Math.cos(a) * len, ey = top + Math.sin(a) * len * 0.55 + droop * 1.4, mx = tx + Math.cos(a) * len * 0.5, my = top + Math.sin(a) * len * 0.6 - 0.3;
        const l0 = Math.cos(a) < 0 ? 40 : 30;
        for (let t = 0.12; t <= 1; t += 0.045) {
          const u = 1 - t, x = u * u * tx + 2 * u * t * mx + t * t * ex, y = u * u * top + 2 * u * t * my + t * t * ey;
          const dx = 2 * u * (mx - tx) + 2 * t * (ex - mx), dy = 2 * u * (my - top) + 2 * t * (ey - my), ang = Math.atan2(dy, dx), ll = 0.75 * (1 - t * 0.55);
          for (const s of [-1, 1]) lisc(c, x, y, ll, ang + s * 1.0 + 0.35, 0.05, hsl(95 + r() * 18, 48, l0 + r() * 8));
        }
        c.strokeStyle = '#6c7a32'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(tx, top); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      }
    });
  }
  function pDrzewo(seed) {
    const r = los(seed);
    return plotno(11, 18, 40, (c) => {
      const top = -(10.5 + r() * 2), lean = (r() - 0.5) * 1.2;
      for (let k = 0; k < 5; k++) {                     // korzenie podporowe
        const s = k < 2 ? -1 : 1, x = s * (0.4 + r() * 1.6), hh = 0.8 + r() * 1.4;
        c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(s * 0.4, -hh * 0.3, 0, -hh * 1.6); c.lineTo(s * 0.2, 0); c.closePath(); c.fillStyle = s < 0 ? '#8b8270' : '#5f5848'; c.fill();
      }
      const P = pien(c, [0, 0, lean * 0.2, top * 0.5, lean, top], 1.0, 0.55, ['#9a9180', '#7a7262', '#4f4a3e']);
      for (let k = 0; k < 26; k++) { const [x, y] = P(r()); c.fillStyle = hsl(90 + r() * 25, 40, 28 + r() * 12, 0.75); g.ell(c, x + (r() - 0.6) * 0.4, y, 0.1 + r() * 0.2, 0.18 + r() * 0.3); }   // mech
      for (let k = 0; k < 4; k++) {                     // konary
        const [x, y] = P(0.65 + r() * 0.3), s = k % 2 ? 1 : -1;
        pien(c, [x, y, x + s * 1.2, y - 0.8, x + s * (2 + r() * 1.6), y - 1.6 - r() * 1.4], 0.32, 0.12, ['#8d8574', '#6d6656', '#4a4438']);
      }
      chmura(c, r, lean, top - 1.6, 4.4, 2.6, 34, 100, 30);
      for (let k = 0; k < 7; k++) liana(c, r, lean + (r() - 0.5) * 6, top - 0.2, top + 2.5 + r() * 5);
    });
  }
  function pDrzewoGalaz(seed) {                          // pien w 1/4 szerokosci rysunku (x = 0), galaz w prawo na wysokosci 4,5 m
    const r = los(seed);
    return plotno(9, 8, 60, (c) => {
      for (let k = 0; k < 4; k++) { const s = k < 2 ? -1 : 1, x = s * (0.3 + r() * 0.9); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(s * 0.3, -0.4, 0, -1.4); c.lineTo(s * 0.15, 0); c.closePath(); c.fillStyle = s < 0 ? '#8b8270' : '#5f5848'; c.fill(); }
      const P = pien(c, [0, 0, 0.1, -3.5, -0.2, -8], 0.95, 0.6, ['#9a9180', '#7a7262', '#4f4a3e']);
      pien(c, [0.1, -4.9, 2.4, -4.2, 6.6, -4.7], 0.5, 0.14, ['#8d8574', '#736b5a', '#4f493c']);   // galaz nad sciezka
      for (let k = 0; k < 14; k++) { const x = 0.8 + r() * 5.4; c.fillStyle = hsl(90 + r() * 25, 40, 30 + r() * 10, 0.8); g.ell(c, x, -4.62 - (x > 3 ? 0.02 : 0.1), 0.15 + r() * 0.15, 0.06); }
      for (let k = 0; k < 9; k++) liana(c, r, 1 + r() * 5.2, -4.5, -3.2 - r() * 1.2);
      chmura(c, r, 5.6, -5.0, 1.0, 0.5, 9, 100, 32);
      chmura(c, r, -0.2, -7.0, 2.6, 1.1, 22, 98, 30);
      for (let k = 0; k < 20; k++) { const [x, y] = P(r()); c.fillStyle = hsl(90 + r() * 25, 40, 28 + r() * 12, 0.75); g.ell(c, x + (r() - 0.6) * 0.35, y, 0.08 + r() * 0.18, 0.15 + r() * 0.25); }
    }, 0.25);
  }
  function pBambus(seed) {
    const r = los(seed);
    return plotno(6, 14, 36, (c) => {
      const n = 11 + Math.floor(r() * 6), lod = [];
      for (let k = 0; k < n; k++) { const x0 = (r() - 0.5) * 1.6, h = 9 + r() * 4.5, x1 = x0 * 2 + (r() - 0.5) * 2.6; lod.push([x0, h, x1, 0.09 + r() * 0.06]); }
      lod.sort((a, b) => a[3] - b[3]);
      for (const [x0, h, x1, w] of lod) {
        const l = 44 + r() * 14;
        pien(c, [x0, 0, x0 + (x1 - x0) * 0.2, -h * 0.5, x1, -h], w * 2, w * 1.3, [hsl(72, 40, l + 10), hsl(76, 42, l), hsl(84, 40, l - 14)]);
        c.strokeStyle = 'rgba(60,70,30,0.7)'; c.lineWidth = 0.03;
        for (let y = 0.4 + r() * 0.3; y < h * 0.97; y += 0.38 + r() * 0.12) { const t = y / h, x = x0 + (x1 - x0) * (0.4 * t + 0.6 * t * t); c.beginPath(); c.moveTo(x - w, -y); c.lineTo(x + w, -y); c.stroke(); }
        for (let k = 0; k < 9; k++) { const t = 0.45 + r() * 0.55, x = x0 + (x1 - x0) * (0.4 * t + 0.6 * t * t), y = -h * t; for (let j = 0; j < 5; j++) lisc(c, x, y, 0.45 + r() * 0.25, (r() < 0.5 ? Math.PI - 0.5 : 0.5) + (r() - 0.5) * 0.9, 0.06, hsl(85 + r() * 25, 45, 32 + r() * 14)); }
      }
    });
  }
  function pKrzak(seed) {                                // gesty tropikalny krzak z wielkich lisci (alokazje, filodendrony)
    const r = los(seed);
    return plotno(4.4, 3.4, 90, (c) => {
      for (let k = 0; k < 46; k++) {
        const t = k / 46, a = -Math.PI / 2 + (r() - 0.5) * 2.4 * (1 - t * 0.4), s = 0.55 + r() * 0.55 + t * 0.3, x0 = (r() - 0.5) * 1.6, l = 24 + t * 16 + r() * 8;
        c.strokeStyle = hsl(90, 30, 30); c.lineWidth = 0.035; const ex = x0 + Math.cos(a) * s * 1.1, ey = Math.sin(a) * s * 1.6;
        c.beginPath(); c.moveTo(x0 * 0.3, 0); c.quadraticCurveTo(x0, ey * 0.5, ex, ey); c.stroke();
        lisc2(c, ex, ey, s * 0.85, a + Math.PI / 2 + (r() - 0.5) * 0.8, hsl(100 + r() * 30, 45, l), hsl(90, 40, l + 14));
      }
    });
  }
  function pPaproc(seed) {
    const r = los(seed);
    return plotno(2.6, 1.5, 140, (c) => {
      const n = 10 + Math.floor(r() * 5);
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + (k / (n - 1) - 0.5) * 2.6 + (r() - 0.5) * 0.2, len = 0.9 + r() * 0.5;
        const ex = Math.cos(a) * len, ey = Math.sin(a) * len * 0.9 + (Math.abs(Math.cos(a)) * 0.35), mx = Math.cos(a) * len * 0.45, my = Math.sin(a) * len * 0.9 - 0.25;
        const l = Math.cos(a) < 0 ? 42 : 32;
        for (let t = 0.1; t <= 1; t += 0.05) {
          const u = 1 - t, x = 2 * u * t * mx + t * t * ex, y = 2 * u * t * my + t * t * ey, dx = 2 * u * mx + 2 * t * (ex - mx), dy = 2 * u * my + 2 * t * (ey - my), ang = Math.atan2(dy, dx), ll = 0.2 * (1 - t * 0.7);
          for (const s of [-1, 1]) lisc(c, x, y, ll, ang + s * 1.25, 0.03, hsl(100 + r() * 20, 52, l + r() * 8));
        }
        c.strokeStyle = hsl(95, 40, 28); c.lineWidth = 0.018; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      }
    });
  }
  function pKwiaty(seed) {                               // krzew z czerwonymi kwiatami hibiskusa / pomaranczowej ixory
    const r = los(seed), kol = [['#e2373f', '#ffd24a'], ['#f27a2a', '#ffe08a'], ['#d6336c', '#ffe1ec']][seed % 3];
    return plotno(1.8, 1.3, 150, (c) => {
      chmura(c, r, 0, -0.5, 0.75, 0.48, 16, 110, 30);
      for (let k = 0; k < 9; k++) {
        const x = (r() - 0.5) * 1.3, y = -0.25 - r() * 0.75;
        c.fillStyle = kol[0]; for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; g.ell(c, x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, 0.06, 0.045); }
        c.fillStyle = kol[1]; g.circle(c, x, y, 0.02);
      }
    });
  }
  function pSkala(seed, plaza) {
    const r = los(seed);
    return plotno(3.2, 2.2, 110, (c) => {
      const pts = []; for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI, rr = 1 + (r() - 0.5) * 0.3; pts.push([Math.cos(a) * 1.45 * rr, Math.min(0, Math.sin(a) * (1.4 + r() * 0.5) * rr)]); }
      c.beginPath(); c.moveTo(-1.5, 0); for (const p of pts) c.lineTo(p[0], p[1]); c.lineTo(1.5, 0); c.closePath();
      const gr = c.createLinearGradient(-1.4, -1.6, 1.2, 0);
      if (plaza) { gr.addColorStop(0, '#6d6a66'); gr.addColorStop(0.5, '#47454a'); gr.addColorStop(1, '#2c2b30'); }
      else { gr.addColorStop(0, '#9a988c'); gr.addColorStop(0.5, '#77766a'); gr.addColorStop(1, '#4d4c44'); }
      c.fillStyle = gr; c.fill();
      c.save(); c.clip();
      faktura(c, r, -1.5, -2, 1.5, 0, plaza ? 26 : 44, 26);
      c.strokeStyle = 'rgba(30,30,30,0.35)'; c.lineWidth = 0.025;
      for (let k = 0; k < 6; k++) { c.beginPath(); const x = (r() - 0.5) * 2.4, y = -r() * 1.4; c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 0.6, y + 0.3 + r() * 0.5); c.stroke(); }
      if (plaza) { c.fillStyle = 'rgba(255,255,255,0.18)'; for (let k = 0; k < 10; k++) g.ell(c, -0.8 + r() * 1.2, -0.5 - r() * 1.0, 0.12, 0.04); }   // mokre polyski
      else { for (let k = 0; k < 40; k++) { const x = (r() - 0.5) * 2.8, y = -1.9 + r() * 0.9 + Math.abs(x) * 0.3; c.fillStyle = hsl(85 + r() * 25, 45, 30 + r() * 15, 0.85); g.ell(c, x, y, 0.12 + r() * 0.2, 0.07 + r() * 0.1); } }   // mech na wierzchu
      c.restore();
      if (!plaza) for (let k = 0; k < 4; k++) lisc(c, (r() - 0.5) * 2.4, -0.05, 0.3 + r() * 0.2, -Math.PI / 2 + (r() - 0.5) * 1.2, 0.08, hsl(100, 45, 34));
    });
  }
  function pZarosla(seed) {                              // gaszcz 9 m szerokosci: niskie drzewka, krzewy i wielkie liscie u dolu
    const r = los(seed);
    return plotno(9, 5, 45, (c) => {
      for (let k = 0; k < 5; k++) { const x = -3.5 + r() * 7; pien(c, [x, 0, x + 0.1, -1.5, x + (r() - 0.5) * 0.8, -3.0], 0.16, 0.08, ['#8d8574', '#6d6656', '#4a4438']); }
      for (let x = -3.9; x <= 3.9; x += 0.95) chmura(c, r, x + (r() - 0.5) * 0.4, -1.7 - r() * 1.0, 1.0 + r() * 0.4, 1.0 + r() * 0.3, 8, 100 + r() * 12, 27 + r() * 6);
      for (let k = 0; k < 16; k++) lisc2(c, -4 + r() * 8, -0.05, 0.45 + r() * 0.45, (r() - 0.5) * 1.2, hsl(100 + r() * 30, 45, 26 + r() * 14), hsl(90, 40, 40));
    });
  }
  /* ---- 27.11: wiecej rodzajow roslin, od drobnicy po olbrzymy ---- */
  function kora(c, r, P, n, w) {                         // pionowe bruzdy kory i plamy mchu wzdluz pnia
    c.strokeStyle = 'rgba(30,28,22,0.35)'; c.lineWidth = w * 0.025;
    for (let k = 0; k < n; k++) { const t0 = r() * 0.9, [x, y] = P(t0), dx = (r() - 0.5) * w * 0.8, len = 0.6 + r() * 2.5; c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + dx + (r() - 0.5) * 0.1, y - len); c.stroke(); }
    for (let k = 0; k < n * 0.6; k++) { const [x, y] = P(r()); c.fillStyle = hsl(85 + r() * 30, 40, 26 + r() * 14, 0.8); g.ell(c, x + (r() - 0.7) * w * 0.4, y, 0.12 + r() * w * 0.18, 0.25 + r() * 0.5); }
  }
  function pOlbrzym(seed) {                              // ogromne drzewo: prosty pien 1,5-2,5 m, korzenie podporowe, mech, epifity, grube liany
    const r = los(seed);
    return plotno(11, 36, 36, (c) => {
      const wb = 1.6 + r() * 0.9, top = -(27 + r() * 3), lean = (r() - 0.5) * 0.8;
      for (let k = 0; k < 7; k++) {                    // korzenie podporowe (deski)
        const s = k % 2 ? 1 : -1, x = s * (wb * 0.5 + 0.6 + r() * 2.4), hh = 1.5 + r() * 2.2;
        c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(s * wb * 0.45, -hh * 0.25, s * wb * 0.25, -hh * 1.8); c.lineTo(s * wb * 0.1, 0); c.closePath();
        c.fillStyle = s < 0 ? hsl(40, 10, 46 + r() * 6) : hsl(40, 10, 30 + r() * 6); c.fill();
      }
      const P = pien(c, [0, 0, lean * 0.3, top * 0.5, lean, top], wb, wb * 0.55, ['#6f675a', '#4d473d', '#2a2722']);
      kora(c, r, P, 90, wb); kora(c, r, P, 40, wb);
      for (let k = 0; k < 6; k++) {                    // epifity: paprocie i bromelie na pniu
        const [x, y] = P(0.25 + r() * 0.65), sx = x + (r() < 0.5 ? -1 : 1) * wb * 0.35;
        for (let j = 0; j < 7; j++) lisc(c, sx, y, 0.5 + r() * 0.4, -Math.PI / 2 + (j / 6 - 0.5) * 2.4, 0.09, hsl(100 + r() * 30, 45, 30 + r() * 12));
      }
      for (let k = 0; k < 3; k++) {                    // gruba liana oplatajaca pien
        c.strokeStyle = '#5a4c34'; c.lineWidth = 0.14; c.beginPath();
        for (let t = 0; t <= 1.001; t += 0.02) { const [x, y] = P(t * 0.9), xx = x + Math.sin(t * 9 + k * 2) * wb * 0.55; t ? c.lineTo(xx, y) : c.moveTo(xx, y); }
        c.stroke();
      }
      for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1, [x, y] = P(0.82 + r() * 0.15); pien(c, [x, y, x + s * 2, y - 1.2, x + s * (3.5 + r() * 1.5), y - 2.5 - r() * 1.5], 0.5, 0.18, ['#8a8273', '#69624f', '#45403a']); }
      chmura(c, r, lean, top - 2.5, 5.2, 3.2, 30, 100, 28);
      for (let k = 0; k < 12; k++) liana(c, r, lean + (r() - 0.5) * 9, top - 0.5, top + 6 + r() * 14);   // liany z korony prawie do ziemi
    });
  }
  function frond(c, r, x0, y0, a, len, droop, l0, szer) { // pierzasty lisc palmy z punktu (x0, y0) w kierunku a
    const ex = x0 + Math.cos(a) * len, ey = y0 + Math.sin(a) * len * 0.55 + droop, mx = x0 + Math.cos(a) * len * 0.5, my = y0 + Math.sin(a) * len * 0.6 - 0.25 * len / 3;
    for (let t = 0.1; t <= 1; t += 0.05) {
      const u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * ex, y = u * u * y0 + 2 * u * t * my + t * t * ey;
      const dx = 2 * u * (mx - x0) + 2 * t * (ex - mx), dy = 2 * u * (my - y0) + 2 * t * (ey - my), ang = Math.atan2(dy, dx), ll = (szer || 0.7) * (1 - t * 0.55);
      for (const s of [-1, 1]) lisc(c, x, y, ll, ang + s * 1.05 + 0.3, 0.045 * (szer || 0.7) / 0.7 + 0.01, hsl(95 + r() * 18, 48, l0 + r() * 8));
    }
    c.strokeStyle = '#6c7a32'; c.lineWidth = 0.045; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
  }
  function pArekowa(seed) {                              // kepa smuklych palm (areka, rotang)
    const r = los(seed);
    return plotno(6, 10.5, 40, (c) => {
      const n = 3 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) {
        const x0 = (r() - 0.5) * 1.2, h = 5.5 + r() * 4.2, x1 = x0 + (r() - 0.5) * 2.2;
        const P = pien(c, [x0, 0, x0, -h * 0.6, x1, -h], 0.16, 0.11, ['#a3a68a', '#83876c', '#5b5f4a']);
        c.strokeStyle = 'rgba(60,64,44,0.5)'; c.lineWidth = 0.02; for (let t = 0.05; t < 0.95; t += 0.03) { const [x, y] = P(t); c.beginPath(); c.moveTo(x - 0.08, y); c.lineTo(x + 0.08, y); c.stroke(); }
        c.fillStyle = '#7c9a3c'; g.ell(c, x1, -h + 0.5, 0.11, 0.55);   // zielona pochwa liscia pod korona
        for (let j = 0; j < 7; j++) frond(c, r, x1, -h, -Math.PI / 2 + (j / 6 - 0.5) * 2.6, 1.5 + r() * 0.7, 0.3 + r() * 0.5, Math.cos(-Math.PI / 2 + (j / 6 - 0.5) * 2.6) < 0 ? 40 : 30, 0.45);
      }
    });
  }
  function pBanan(seed) {                                // bananowiec: pseudopien i wielkie podarte liscie
    const r = los(seed);
    return plotno(5, 5.5, 64, (c) => {
      const h = 2.2 + r() * 0.8;
      pien(c, [0, 0, 0.05, -h * 0.5, 0.1, -h], 0.38, 0.26, ['#9aa865', '#7b8a4c', '#56633a']);
      for (let k = 0; k < 8; k++) {
        const a = -Math.PI / 2 + (k / 7 - 0.5) * 2.4 + (r() - 0.5) * 0.2, len = 1.8 + r() * 0.9, droop = 0.2 + Math.abs(Math.cos(a)) * 0.9;
        c.save(); c.translate(0.1, -h + 0.1); c.rotate(a);
        const l0 = Math.cos(a) < 0 ? 42 : 32;
        c.beginPath(); c.moveTo(0.2, 0); c.quadraticCurveTo(len * 0.5, -0.42, len, droop * 0.4); c.quadraticCurveTo(len * 0.5, 0.42 + droop * 0.2, 0.2, 0); c.closePath();
        c.fillStyle = hsl(92 + r() * 12, 50, l0); c.fill();
        c.strokeStyle = 'rgba(255,255,220,0.35)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0.2, 0); c.quadraticCurveTo(len * 0.5, 0.02, len, droop * 0.4); c.stroke();
        c.strokeStyle = 'rgba(40,60,20,0.35)'; c.lineWidth = 0.012; for (let t = 0.15; t < 0.95; t += 0.06) { const x = len * t; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 0.12, -0.3 * Math.sin(t * Math.PI)); c.moveTo(x, 0.02); c.lineTo(x + 0.12, 0.3 * Math.sin(t * Math.PI) + droop * 0.1); c.stroke(); }
        c.globalCompositeOperation = 'destination-out';   // naderwania na brzegach
        for (let j = 0; j < 4; j++) { const x = len * (0.3 + r() * 0.6), sd = r() < 0.5 ? -1 : 1; c.beginPath(); c.moveTo(x, sd * 0.45); c.lineTo(x + 0.04, sd * 0.05); c.lineTo(x + 0.08, sd * 0.45); c.fill(); }
        c.globalCompositeOperation = 'source-over'; c.restore();
      }
      if (r() < 0.7) { c.fillStyle = '#6b2a4a'; g.ell(c, 0.5, -h + 0.7, 0.12, 0.2); c.fillStyle = '#c9c36a'; for (let k = 0; k < 6; k++) g.ell(c, 0.36 + (k % 3) * 0.08, -h + 0.25 + Math.floor(k / 3) * 0.12, 0.05, 0.1); }   // kwiat i kisc bananow
    });
  }
  function pPaprocDrzewiasta(seed) {
    const r = los(seed);
    return plotno(6, 6.5, 56, (c) => {
      const h = 2.6 + r() * 2.2, tx = (r() - 0.5) * 0.6;
      const P = pien(c, [0, 0, tx * 0.2, -h * 0.5, tx, -h], 0.32, 0.24, ['#6a5a48', '#4e4234', '#33291f']);
      c.fillStyle = 'rgba(90,70,50,0.6)'; for (let k = 0; k < 40; k++) { const [x, y] = P(r()); g.ell(c, x + (r() - 0.5) * 0.25, y, 0.05, 0.03); }   // blizny po starych lisciach
      for (let k = 0; k < 11; k++) {
        const a = -Math.PI / 2 + (k / 10 - 0.5) * 3.0, len = 1.8 + r() * 0.7, ex = tx + Math.cos(a) * len, ey = -h + Math.sin(a) * len * 0.5 + Math.abs(Math.cos(a)) * 0.9, mx = tx + Math.cos(a) * len * 0.45, my = -h + Math.sin(a) * len * 0.7 - 0.3;
        const l0 = Math.cos(a) < 0 ? 44 : 34;
        for (let t = 0.08; t <= 1; t += 0.04) {
          const u = 1 - t, x = u * u * tx + 2 * u * t * mx + t * t * ex, y = u * u * -h + 2 * u * t * my + t * t * ey;
          const dx = 2 * u * (mx - tx) + 2 * t * (ex - mx), dy = 2 * u * (my + h) + 2 * t * (ey - my), ang = Math.atan2(dy, dx), ll = 0.32 * (1 - t * 0.6);
          for (const s2 of [-1, 1]) lisc(c, x, y, ll, ang + s2 * 1.3, 0.03, hsl(100 + r() * 16, 52, l0 + r() * 8));
        }
      }
    });
  }
  function pWachlarz(seed) {                             // niska palma wachlarzowa (likuala): okragle plisowane liscie
    const r = los(seed);
    return plotno(3.6, 3.4, 110, (c) => {
      const n = 6 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + (k / (n - 1) - 0.5) * 2.2 + (r() - 0.5) * 0.2, len = 1.4 + r() * 1.2, x = Math.cos(a) * len * 0.75, y = Math.sin(a) * len, R0 = 0.42 + r() * 0.2;
        c.strokeStyle = '#5c6e36'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * 0.4, y * 0.8, x, y); c.stroke();
        const seg = 16, l0 = x < 0 ? 42 : 32;
        for (let j = 0; j < seg; j++) {
          const b0 = Math.PI * (1.02 + j / seg * 0.96) + a + Math.PI / 2, b1 = b0 + Math.PI * 0.96 / seg;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b0) * R0, y + Math.sin(b0) * R0 * 0.8); c.lineTo(x + Math.cos(b1) * R0 * 0.93, y + Math.sin(b1) * R0 * 0.74); c.closePath();
          c.fillStyle = hsl(98 + r() * 10, 50, l0 + (j % 2 ? 6 : 0)); c.fill();
        }
      }
    });
  }
  function pHelikonia(seed) {                            // helikonia: dlugie liscie i zygzakowate czerwono-zolte przykwiatki
    const r = los(seed), kol = [['#d8352c', '#f2c43a'], ['#e5582a', '#f7d65a'], ['#c92a5a', '#f0b23a']][seed % 3];
    return plotno(2.0, 2.4, 120, (c) => {
      for (let k = 0; k < 7; k++) {
        const x = (r() - 0.5) * 0.7, h = 1.2 + r() * 0.9, ln = (r() - 0.5) * 0.5;
        c.strokeStyle = '#557a34'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + ln * 0.4, -h * 0.55); c.stroke();
        c.save(); c.translate(x + ln * 0.4, -h * 0.55); c.rotate(-Math.PI / 2 + ln);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * 0.25, -0.16, h * 0.5, 0); c.quadraticCurveTo(h * 0.25, 0.16, 0, 0); c.fillStyle = hsl(100 + r() * 12, 48, 30 + r() * 10); c.fill(); c.restore();
      }
      for (let k = 0; k < 3; k++) {
        const x = (r() - 0.5) * 0.6, top = -(1.3 + r() * 0.7), n = 5;
        c.strokeStyle = '#557a34'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, top); c.stroke();
        for (let j = 0; j < n; j++) { const y = top + j * 0.12, s = j % 2 ? 1 : -1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.2, y - 0.02, x + s * 0.26, y - 0.12); c.lineTo(x + s * 0.04, y + 0.03); c.closePath(); c.fillStyle = kol[0]; c.fill(); c.fillStyle = kol[1]; g.ell(c, x + s * 0.22, y - 0.1, 0.03, 0.02); }
      }
    });
  }
  function pMonstera(seed) {                             // monstera: wielkie serca z wcieciami
    const r = los(seed);
    return plotno(2.4, 1.9, 110, (c) => {
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI / 2 + (r() - 0.5) * 2.2, len = 0.6 + r() * 0.8, x = Math.cos(a) * len * 0.8, y = Math.sin(a) * len, s0 = 0.45 + r() * 0.3;
        c.strokeStyle = '#4f6e2e'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * 0.3, y * 0.9, x, y); c.stroke();
        const l0 = x < 0 ? 34 : 24;
        lisc2(c, x, y, s0, a + Math.PI / 2 + (r() - 0.5) * 0.6, hsl(110 + r() * 14, 50, l0 + r() * 6), hsl(100, 40, l0 + 14));
        c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.scale(s0, s0); c.globalCompositeOperation = 'destination-out';
        for (let j = 1; j < 5; j++) for (const sd of [-1, 1]) { const yy = -j * 0.22; c.beginPath(); c.moveTo(sd * 0.52, yy - 0.12); c.lineTo(sd * 0.18, yy - 0.05); c.lineTo(sd * 0.52, yy - 0.02); c.fill(); }
        c.globalCompositeOperation = 'source-over'; c.restore();
      }
    });
  }
  function pTrawa(seed) {
    const r = los(seed);
    return plotno(1.4, 1.1, 150, (c) => {
      for (let k = 0; k < 70; k++) {
        const x = (r() - 0.5) * 0.9, h = 0.35 + r() * 0.6, ln = (r() - 0.5) * 0.7;
        c.strokeStyle = hsl(70 + r() * 40, 40 + r() * 15, 28 + r() * 22); c.lineWidth = 0.012 + r() * 0.012;
        c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + ln * 0.2, -h * 0.7, x + ln * 0.6, -h); c.stroke();
      }
    });
  }
  function pDrobne(seed, v) {                            // drobnica przy samej sciezce: siewki z kwiatkami, mech z paprotkami, liscie z rozowymi kwiatkami
    const r = los(seed);
    return plotno(1.0, 0.5, 220, (c) => {
      if (v === 1) { for (let k = 0; k < 14; k++) { c.fillStyle = hsl(85 + r() * 25, 45, 26 + r() * 16); g.ell(c, (r() - 0.5) * 0.8, -0.03 - r() * 0.05, 0.06 + r() * 0.08, 0.03 + r() * 0.04); } }
      for (let k = 0; k < 12; k++) {
        const x = (r() - 0.5) * 0.8, h = 0.08 + r() * 0.22;
        c.strokeStyle = '#4e7a2e'; c.lineWidth = 0.008; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 0.05, -h); c.stroke();
        if (v === 1) { for (let j = 0; j < 5; j++) lisc(c, x, -h * (0.3 + j * 0.15), 0.05, (j % 2 ? -0.4 : Math.PI + 0.4), 0.012, hsl(100, 50, 36 + r() * 10)); }
        else { lisc(c, x, -h, 0.07, -0.5 + (r() - 0.5) * 0.5, 0.025, hsl(100 + r() * 20, 50, 32 + r() * 12)); lisc(c, x, -h, 0.07, Math.PI + 0.5 + (r() - 0.5) * 0.5, 0.025, hsl(100 + r() * 20, 50, 32 + r() * 12)); }
        if (v !== 1 && r() < 0.5) { c.fillStyle = v === 0 ? '#f6f2e6' : '#ef7ab0'; for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; g.circle(c, x + Math.cos(a) * 0.012, -h - 0.02 + Math.sin(a) * 0.012, 0.009); } c.fillStyle = '#f2c933'; g.circle(c, x, -h - 0.02, 0.006); }
      }
    });
  }
  function pNad(seed, v) {                               // od boku nad sciezke: 0 liscie palmy, 1 konar z liscmi i lianami, 2 luki rotangu; punkt (0, 0) to podstawa z boku
    const r = los(seed);
    return plotno(8, 7.5, 60, (c) => {
      if (v === 0) {
        const tx = 0.5 + r() * 0.4, ty = -(5.8 + r() * 1.0);
        pien(c, [0, 0, 0.1, ty * 0.5, tx, ty], 0.3, 0.22, ['#a08b6c', '#837058', '#5e5040']);
        for (let k = 0; k < 15; k++) { const a = -1.1 + k / 14 * 1.9 + (r() - 0.5) * 0.12; frond(c, r, tx, ty, a, 4.2 + r() * 2.8, 1.6 + r() * 1.6, Math.cos(a) > 0.6 ? 32 : 40, 1.0); }
      } else if (v === 1) {
        const y0 = -(5.4 + r() * 1.0);
        pien(c, [0, y0 + 0.4, 2.5, y0 - 0.5, 7.4, y0 + 0.6], 0.42, 0.12, ['#8d8574', '#6d6656', '#4a4438']);
        for (let x = 0.8; x < 7.6; x += 0.6) chmura(c, r, x, y0 + 0.1 + (r() - 0.5) * 0.5, 0.9, 0.75, 8, 100, 28 + r() * 6);
        for (let k = 0; k < 16; k++) liana(c, r, 0.8 + r() * 6.6, y0 + 0.3, y0 + 1.8 + r() * 2.2);
      } else {
        for (let k = 0; k < 7; k++) {                    // rotang: dlugie luki z listkami wiszace nad sciezka
          const x0 = r() * 0.5, y0 = -(3 + r() * 2.6), x1 = 5.4 + r() * 2.4, yc = y0 - 1.5 - r(), y1 = y0 + 0.8 + r();
          c.strokeStyle = '#6c7a32'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, yc, x1, y1); c.stroke();
          for (let t = 0.1; t < 1; t += 0.045) { const u = 1 - t, x = u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1, y = u * u * y0 + 2 * u * t * yc + t * t * y1; for (const sd of [-1, 1]) lisc(c, x, y, 0.45, Math.PI / 2 + sd * 0.7 + (r() - 0.5) * 0.3, 0.05, hsl(95 + r() * 15, 48, 30 + r() * 12)); }
        }
        chmura(c, r, 0.3, -5.8, 0.9, 1.2, 8, 100, 30);
      }
    }, 0);
  }
  function pLianyNad(seed) {                             // kotara lian nad sciezka: pas koron u gory, liany i petle zwisaja nisko
    const r = los(seed), pody = [];
    return zPodami(plotno(12, 9, 45, (c) => {
      for (let x = -5.6; x <= 5.6; x += 1.1) chmura(c, r, x, -8.4 + (r() - 0.5) * 0.4, 1.1, 0.55, 6, 100, 28 + r() * 4);
      for (let k = 0; k < 18; k++) liana(c, r, (r() - 0.5) * 11, -8.2, -3.4 - r() * 2.6, null, pody);
      for (let k = 0; k < 4; k++) { const x0 = (r() - 0.5) * 10, x1 = x0 + 1.5 + r() * 2.5, yl = -4.2 - r() * 1.2; c.strokeStyle = '#5a4c34'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(x0, -8.1); c.quadraticCurveTo((x0 + x1) / 2, yl * 2 + 8.1, x1, -8.1); c.stroke(); }   // petle grubych lian
    }), pody, 12, 9);
  }
  function pSwiecace(seed, v) {                          // dziwne rosliny: [rysunek dzienny, jasne czesci do swiecenia w nocy], ta sama geometria
    const D = [[0.7, 0.45, 300], [1.0, 0.75, 220], [0.8, 1.0, 200]][v];
    const rys = (sw) => plotno(D[0], D[1], D[2], (c) => {
      const r = los(seed);
      if (v === 0) {                                     // grzyby (jak swiecace grzybki z lasow Ghatow Zachodnich)
        for (let k = 0; k < 8; k++) {
          const x = (r() - 0.5) * 0.5, hh = 0.08 + r() * 0.26, cw = 0.04 + r() * 0.05, ln = (r() - 0.5) * 0.06;
          if (!sw) { c.strokeStyle = '#dbe8e2'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -hh * 0.5, x + ln, -hh); c.stroke(); }
          c.beginPath(); c.ellipse(x + ln, -hh, cw, cw * 0.6, 0, Math.PI, 0); c.closePath();
          c.fillStyle = sw ? 'rgba(150,255,235,0.95)' : '#d2e6df'; c.fill();
          if (!sw) { c.strokeStyle = 'rgba(80,110,100,0.6)'; c.lineWidth = 0.006; c.stroke(); }
        }
      } else if (v === 1) {                              // paproc ze swiecacymi zylkami i zwinietymi koncami
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI / 2 + (k / 6 - 0.5) * 2.0, len = 0.42 + r() * 0.25, ex = Math.cos(a) * len * 0.8, ey = Math.sin(a) * len;
          c.strokeStyle = sw ? 'rgba(180,255,140,0.95)' : '#87a866'; c.lineWidth = sw ? 0.01 : 0.02;
          c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(ex * 0.3, ey * 0.8, ex, ey); c.stroke();
          c.beginPath(); c.arc(ex + (ex < 0 ? -0.03 : 0.03), ey, 0.03, 0, Math.PI * 1.6); c.stroke();
          for (let t = 0.25; t < 0.95; t += 0.12) {
            const u = 1 - t, x = 2 * u * t * ex * 0.3 + t * t * ex, y = 2 * u * t * ey * 0.8 + t * t * ey;
            if (sw) { c.fillStyle = 'rgba(200,255,170,0.9)'; g.circle(c, x, y, 0.012); }
            else for (const s2 of [-1, 1]) lisc(c, x, y, 0.09 * (1 - t * 0.5), a + s2 * 1.2, 0.02, hsl(95 + r() * 15, 35, 62 + r() * 8));
          }
        }
      } else {                                           // "latarnie": lodygi z wiszacymi banieczkami
        for (let k = 0; k < 4; k++) {
          const x = (r() - 0.5) * 0.4, hh = 0.55 + r() * 0.35, bx = x + (r() - 0.5) * 0.2;
          if (!sw) { c.strokeStyle = '#4f6a3a'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -hh * 0.6, bx, -hh); c.stroke(); lisc(c, x, -0.05, 0.16, -2.4, 0.04, '#5f7d44'); lisc(c, x, -0.08, 0.16, -0.7, 0.04, '#5f7d44'); }
          for (let j = 0; j < 3; j++) {
            const px = bx + (j - 1) * 0.055, py = -hh + 0.05 + j % 2 * 0.04, rr = 0.035 + r() * 0.02;
            if (!sw) { c.strokeStyle = '#4f6a3a'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(bx, -hh); c.lineTo(px, py - rr); c.stroke(); }
            c.fillStyle = sw ? (j % 2 ? 'rgba(255,150,230,0.95)' : 'rgba(205,160,255,0.95)') : (j % 2 ? '#e6cfe8' : '#d9d0ef'); g.circle(c, px, py, rr);
          }
        }
      }
    });
    return [rys(false), rys(true)];
  }
  function pLiany(seed) {                                // kotara lian zwisajacych z koron; miedzy nimi przezroczysto
    const r = los(seed);
    const pody = [];
    return zPodami(plotno(4.4, 8.5, 48, (c) => {
      for (let k = 0; k < 12; k++) liana(c, r, (r() - 0.5) * 3.8, -8.1, -1.2 - r() * 3.4, null, pody);
      chmura(c, r, 0, -8.0, 2.2, 0.55, 16, 100, 30);
    }), pody, 4.4, 8.5);
  }
  function pKorona(seed) {                               // zielony luk nad sciezka: dwa pnie i korony z lianami, srodek otwarty
    const r = los(seed);
    const pody = [];
    return zPodami(plotno(12, 8.5, 50, (c) => {
      for (const s of [-1, 1]) {
        const x = s * (2.5 + r() * 0.9);
        pien(c, [x, 0, x + s * 0.3, -3.5, x - s * (0.6 + r() * 0.5), -7.2], 0.55, 0.3, ['#9a9180', '#7a7262', '#4f4a3e']);
        chmura(c, r, x + s * 0.6, -6.9, 2.6, 1.1, 22, 100, 30);
      }
      chmura(c, r, 0, -7.7, 3.3, 0.6, 22, 98, 33);
      for (let k = 0; k < 10; k++) liana(c, r, (r() - 0.5) * 7, -7.2, -4.3 - r() * 1.2, null, pody);
    }), pody, 12, 8.5);
  }
  function pLukBambus(seed) {                            // bambusy z obu stron pochylone nad sciezka
    const r = los(seed);
    return plotno(12, 8.5, 45, (c) => {
      for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
        const x0 = s * (2.4 + r() * 2.2), x1 = -s * (r() * 2.5), y1 = -(6.8 + r() * 1.4), l = 46 + r() * 12;
        pien(c, [x0, 0, x0, y1 * 0.7, x1, y1], 0.2, 0.12, [hsl(72, 40, l + 10), hsl(76, 42, l), hsl(84, 40, l - 14)]);
        for (let j = 0; j < 7; j++) { const t = 0.55 + r() * 0.45, u = 1 - t, x = u * u * x0 + 2 * u * t * x0 + t * t * x1, y = 2 * u * t * y1 * 0.7 + t * t * y1; for (let q = 0; q < 5; q++) lisc(c, x, y, 0.45 + r() * 0.3, Math.PI / 2 + (r() - 0.5) * 2.4, 0.06, hsl(85 + r() * 25, 45, 32 + r() * 14)); }
      }
    });
  }
  /* ---- wodospad "Serce Dzungli": skalna sciana 40 x 30 m z kanalem na srodku; woda w osobnych klatkach ---- */
  const KLIF = { W: 40, H: 30, S: 30 };
  function pKlif(seed) {
    const r = los(seed);
    return plotno(KLIF.W, KLIF.H, KLIF.S, (c) => {
      const top = (x) => -24.5 - 3.2 * Math.sin(x * 0.16 + 1) - 1.6 * Math.sin(x * 0.47 + 2) - 0.7 * Math.sin(x * 1.3) + (Math.abs(x) < 3.5 ? 1.3 : 0) + Math.max(0, Math.abs(x) - 14) * 0.9;
      c.beginPath(); c.moveTo(-20, 0); for (let x = -20; x <= 20; x += 0.5) c.lineTo(x, top(x)); c.lineTo(20, 0); c.closePath();
      const gr = c.createLinearGradient(-20, -28, 18, 0); gr.addColorStop(0, '#8d8a7c'); gr.addColorStop(0.5, '#6c6a5e'); gr.addColorStop(1, '#45443c'); c.fillStyle = gr; c.fill();
      c.save(); c.clip();
      faktura(c, r, -20, -29, 20, 0, 44, 700);
      for (let k = 0; k < 14; k++) { const y = -2 - k * 1.9 - r(); c.fillStyle = 'rgba(40,40,34,0.22)'; c.fillRect(-20, y, 40, 0.14 + r() * 0.2); c.fillStyle = 'rgba(200,200,180,0.1)'; c.fillRect(-20, y - 0.3, 40, 0.12); }   // warstwy skaly
      for (let k = 0; k < 60; k++) { const x = (r() - 0.5) * 40, y = -r() * 26; c.fillStyle = hsl(90 + r() * 30, 40, 26 + r() * 14, 0.8); g.ell(c, x, y, 0.4 + r() * 1.0, 0.2 + r() * 0.4); }   // mech i rosliny na polkach
      c.fillStyle = '#2f3a34'; c.beginPath(); c.moveTo(-3.6, top(-3.6)); c.lineTo(-2.6, 0); c.lineTo(2.6, 0); c.lineTo(3.6, top(3.6)); c.closePath(); c.fill();   // mokra skala za woda
      c.restore();
      for (let x = -20; x <= 20; x += 1.3) if (Math.abs(x) > 3.8) chmura(c, r, x, top(x) - 0.6, 1.6, 1.1, 7, 100, 32);   // dzungla na krawedzi
      for (let k = 0; k < 10; k++) { const x = (r() < 0.5 ? -1 : 1) * (4.5 + r() * 14); liana(c, r, x, top(x), top(x) + 3 + r() * 6); }
      for (let k = 0; k < 9; k++) { const x = (r() - 0.5) * 36; c.fillStyle = '#55544c'; g.ell(c, x, -0.3, 1 + r() * 1.5, 0.6 + r() * 0.6); }   // glazy u stop
    });
  }
  function pWodaSpada(k) {                               // klatka spadajacej wody (4 klatki, przesuniete smugi), piana i mgla u stop
    return plotno(KLIF.W, KLIF.H, KLIF.S, (c) => {
      const r = los(500), y0 = -25.6, ph = (k - 1) / 4;
      const gr = c.createLinearGradient(0, y0, 0, 0); gr.addColorStop(0, 'rgba(225,242,248,0.92)'); gr.addColorStop(1, 'rgba(210,235,242,0.75)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(-2.8, y0); c.quadraticCurveTo(-3.4, -12, -3.1, 0); c.lineTo(3.1, 0); c.quadraticCurveTo(3.4, -12, 2.8, y0); c.closePath(); c.fill();
      for (let j = 0; j < 60; j++) {
        const x = -2.9 + r() * 5.8, per = 2.2 + r() * 2.5, dash = 0.8 + r() * 1.6, off = (r() + ph) * per;
        c.strokeStyle = r() < 0.6 ? 'rgba(255,255,255,0.85)' : 'rgba(150,195,210,0.75)'; c.lineWidth = 0.08 + r() * 0.14;
        for (let y = y0 - per + off % per; y < 0; y += per) { c.beginPath(); c.moveTo(x, Math.max(y0, y)); c.lineTo(x + (x * 0.01), Math.min(0, y + dash)); c.stroke(); }
      }
      for (let j = 0; j < 40; j++) { const a = r() * Math.PI, rr = 0.4 + r() * 1.1, x = Math.cos(a) * (2.5 + r() * 4), y = -0.2 - Math.sin(a) * 1.4 * r(); c.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.35 * Math.sin(k * 1.7 + j)).toFixed(2) + ')'; g.ell(c, x, y, rr, rr * 0.55); }   // piana
      const mg = c.createRadialGradient(0, -1.5, 0.5, 0, -1.5, 9); mg.addColorStop(0, 'rgba(240,248,250,0.6)'); mg.addColorStop(1, 'rgba(240,248,250,0)'); c.fillStyle = mg; c.fillRect(-10, -10, 20, 10);   // mgla
    });
  }
  function pSciana(seed) {                               // mokra skalna sciana po lewej pod nawisem
    const r = los(seed);
    return plotno(5, 8, 55, (c) => {
      c.beginPath(); c.moveTo(-2.5, 0); c.lineTo(-2.5, -8); c.lineTo(1.6, -8);
      for (let y = -8; y <= 0; y += 0.5) c.lineTo(1.6 + Math.sin(y * 1.3 + seed) * 0.35 + (r() - 0.5) * 0.25, y);
      c.lineTo(-2.5, 0); c.closePath();
      const gr = c.createLinearGradient(-2.5, 0, 2, 0); gr.addColorStop(0, '#3e4440'); gr.addColorStop(0.7, '#5b625a'); gr.addColorStop(1, '#6f766c'); c.fillStyle = gr; c.fill();
      c.save(); c.clip(); faktura(c, r, -2.5, -8, 2, 0, 34, 90);
      for (let k = 0; k < 30; k++) { c.fillStyle = hsl(95 + r() * 30, 40, 24 + r() * 14, 0.8); g.ell(c, -2 + r() * 3.6, -r() * 8, 0.15 + r() * 0.3, 0.08 + r() * 0.15); }
      c.strokeStyle = 'rgba(210,235,240,0.35)'; c.lineWidth = 0.03; for (let k = 0; k < 14; k++) { const x = -2 + r() * 3.6; c.beginPath(); c.moveTo(x, -8); c.lineTo(x + (r() - 0.5) * 0.2, -r() * 6); c.stroke(); }   // splywajace krople
      c.restore();
      for (let k = 0; k < 4; k++) { const y = -2 - r() * 5; for (let j = 0; j < 4; j++) lisc(c, 1.4, y, 0.35, (r() - 0.3) * 1.4, 0.08, hsl(100, 45, 34)); }
    });
  }
  function pNawis(seed) {                                // skalny nawis nad sciezka: gruba gorna plyta i lewa sciana, prawa strona otwarta na wode
    const r = los(seed);
    return plotno(11, 7.5, 50, (c) => {
      c.beginPath(); c.moveTo(-5.5, 0); c.lineTo(-5.5, -7.5); c.lineTo(5.5, -7.5); c.lineTo(5.5, -6.2);
      for (let x = 5.5; x >= -2.6; x -= 0.4) c.lineTo(x, -5.0 + Math.sin(x * 1.7 + seed) * 0.22 + (r() - 0.5) * 0.15);
      c.quadraticCurveTo(-2.9, -4.2, -2.6, -2.4); c.lineTo(-2.7, 0); c.closePath();
      const gr = c.createLinearGradient(0, -7.5, 0, -4.6); gr.addColorStop(0, '#5c625a'); gr.addColorStop(1, '#2a302d'); c.fillStyle = gr; c.fill();
      c.save(); c.clip(); faktura(c, r, -5.5, -7.5, 5.5, 0, 30, 110); const cien = c.createLinearGradient(0, -6, 0, -4.6); cien.addColorStop(0, 'rgba(10,16,14,0)'); cien.addColorStop(1, 'rgba(10,16,14,0.55)'); c.fillStyle = cien; c.fillRect(-5.5, -6, 11, 1.5); c.restore();
      for (let k = 0; k < 9; k++) { const x = -2 + r() * 7; liana(c, r, x, -5.0, -4.1 - r() * 0.7, '#3c5a2a'); }
      for (let k = 0; k < 10; k++) { const x = -2 + r() * 7.2; c.fillStyle = 'rgba(200,230,235,0.5)'; g.ell(c, x, -4.75 + r() * 0.1, 0.03, 0.06); }   // krople na krawedzi
    });
  }
  /* ---- postaci (kreskowka, kontur #2A2A3A, patrza w lewo). Slonie wg palety Eda: #888888, cien #707070, swiatlo #A0A0A0, kly #E8DCC8 ---- */
  function pSlon(kind, poza) {
    const K = { ed: [1.15, '#888888', '#707070', '#a0a0a0'], mama: [1.0, '#8c8c8c', '#737373', '#a3a3a3'], a: [1.03, '#858585', '#6c6c6c', '#9d9d9d'], b: [0.94, '#909090', '#777777', '#a7a7a7'], tadzik: [0.7, '#9a9a9a', '#7e7e7e', '#b2b2b2'], maly: [0.5, '#979797', '#7c7c7c', '#adadad'] }[kind];
    const s = K[0], body = K[1], dark = K[2], light = K[3], maly = kind === 'maly', mlody = kind === 'tadzik';
    return plotno(4.9 * s, 4.1 * s, PXM, (c) => {
      c.scale(s, s);
      const lw = 0.035 / Math.sqrt(s), obr = (w) => outline(c, w || lw);
      const noga = (x, w, ciem) => { c.beginPath(); c.moveTo(x - w / 2, -1.5); c.lineTo(x - w / 2 - 0.03, -0.08); c.quadraticCurveTo(x - w / 2 - 0.03, 0, x - w / 2 + 0.08, 0); c.lineTo(x + w / 2 - 0.05, 0); c.quadraticCurveTo(x + w / 2 + 0.04, 0, x + w / 2 + 0.03, -0.08); c.lineTo(x + w / 2, -1.5); c.closePath(); c.fillStyle = ciem ? dark : body; c.fill(); obr(); if (!ciem) { c.fillStyle = '#c0c0c0'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x - w * 0.32 + k * w * 0.32, -0.04, 0.06, 0.05, 0, Math.PI, 0); c.fill(); } } };
      const hy = maly ? -2.05 : mlody ? -2.12 : -2.2, hr = maly ? 0.78 : mlody ? 0.75 : 0.66;
      noga(-0.38, 0.4, true); noga(1.08, 0.4, true);
      c.beginPath(); c.moveTo(1.6, -1.95); c.quadraticCurveTo(1.9, -1.6, 1.82, -1.05); c.strokeStyle = INK; c.lineWidth = 0.09; c.stroke(); c.strokeStyle = body; c.lineWidth = 0.05; c.stroke();   // ogon
      c.fillStyle = '#484848'; g.ell(c, 1.82, -1.0, 0.06, 0.1);
      c.beginPath(); c.ellipse(0.35, -1.78, 1.32, 0.86, 0, 0, Math.PI * 2); c.fillStyle = body; c.fill();
      c.save(); c.clip(); c.fillStyle = dark; g.ell(c, 0.4, -1.05, 1.5, 0.42); c.fillStyle = light; g.ell(c, 0.15, -2.42, 1.0, 0.22); c.restore();
      c.beginPath(); c.ellipse(0.35, -1.78, 1.32, 0.86, 0, 0, Math.PI * 2); obr();
      noga(-0.6, 0.44, false); noga(0.86, 0.44, false);
      /* traba: 0 w dol, 1 lekko w przod, 2 w gore (trabi), 3 maluch trzyma przed soba (ogon mamy), 4 maluch w dol */
      const T = { 0: [-1.35, -1.95, -1.8, -1.3, -1.52, -0.32], 1: [-1.35, -1.95, -2.05, -1.6, -2.0, -0.75], 2: [-1.4, -2.15, -2.35, -2.4, -2.05, -3.55], 3: [-1.45, -1.95, -2.1, -2.05, -2.55, -2.1], 4: [-1.45, -1.95, -1.85, -1.4, -1.65, -0.85] }[poza];
      if (poza === 2) { c.fillStyle = '#7b3a3a'; g.ell(c, -1.22, -1.78, 0.14, 0.1); }             // otwarty pyszczek
      pien(c, T, 0.4, 0.15, [body, body, body]); c.beginPath();
      const p = (t) => { const u = 1 - t; return [u * u * T[0] + 2 * u * t * T[2] + t * t * T[4], u * u * T[1] + 2 * u * t * T[3] + t * t * T[5]]; };
      const N = 20, Lp = [], Rp = [];
      for (let k = 0; k <= N; k++) { const t = k / N, [x, y] = p(t), [x2, y2] = p(Math.min(1, t + 0.01)), [x1, y1] = p(Math.max(0, t - 0.01)), d = Math.hypot(x2 - x1, y2 - y1) || 1, w = (0.4 + (0.15 - 0.4) * t) / 2; Lp.push([x - (y2 - y1) / d * w, y + (x2 - x1) / d * w]); Rp.push([x + (y2 - y1) / d * w, y - (x2 - x1) / d * w]); }
      c.moveTo(Lp[0][0], Lp[0][1]); for (const q of Lp) c.lineTo(q[0], q[1]); for (let k = N; k >= 0; k--) c.lineTo(Rp[k][0], Rp[k][1]); obr();
      c.strokeStyle = dark; c.lineWidth = 0.022; for (let k = 3; k < N - 1; k += 3) { c.beginPath(); c.moveTo(Lp[k][0], Lp[k][1]); c.lineTo(Rp[k][0], Rp[k][1]); c.stroke(); }
      c.beginPath(); c.arc(-0.95, hy, hr, 0, Math.PI * 2); c.fillStyle = body; c.fill(); obr();
      c.save(); c.beginPath(); c.arc(-0.95, hy, hr, 0, Math.PI * 2); c.clip(); c.fillStyle = light; g.ell(c, -1.1, hy - hr * 0.6, hr * 0.7, hr * 0.3); c.restore();
      c.beginPath(); c.ellipse(-0.6, hy + 0.05, 0.42 * (maly ? 1.15 : 1), 0.56 * (maly ? 1.15 : 1), 0.15, 0, Math.PI * 2); c.fillStyle = '#989898'; c.fill(); obr();   // ucho
      c.beginPath(); c.ellipse(-0.6, hy + 0.08, 0.26, 0.38, 0.15, 0, Math.PI * 2); c.fillStyle = 'rgba(112,112,112,0.5)'; c.fill();
      if (kind === 'ed') { c.beginPath(); c.moveTo(-1.32, -1.92); c.quadraticCurveTo(-1.62, -1.55, -1.95, -1.42); c.quadraticCurveTo(-1.6, -1.42, -1.2, -1.8); c.closePath(); c.fillStyle = '#e8dcc8'; c.fill(); obr(); }
      eye(c, -1.2, hy - 0.16, maly ? 0.1 : mlody ? 0.09 : 0.075);
      if (mlody) {                                      // Tadzik: czupryna i szeroki usmiech zartownisia
        c.strokeStyle = INK; c.lineWidth = 0.035; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-0.95 + (k - 1) * 0.12, hy - hr + 0.02); c.quadraticCurveTo(-0.98 + (k - 1) * 0.16, hy - hr - 0.2, -0.85 + (k - 1) * 0.2, hy - hr - 0.24); c.stroke(); }
        if (poza === 1) { c.beginPath(); c.arc(-1.12, hy + 0.36, 0.17, 0.1, 1.5); c.closePath(); c.fillStyle = '#7b3a3a'; c.fill(); outline(c, 0.025); }
      }
      c.strokeStyle = INK; c.lineWidth = 0.03; c.beginPath(); c.arc(-1.18, hy - 0.2, 0.17, Math.PI * 1.15, Math.PI * 1.65); c.stroke();   // brew
      if (poza !== 2) { c.beginPath(); c.arc(-1.15, hy + 0.42, 0.14, 0.2, 1.3); c.stroke(); }   // usmiech
    }, 0.56);
  }
  function pMalpa(tadzik, wisi) {                        // langur: szary, czarna twarz, dlugi ogon; Tadzik: brazowa malpka z okladki
    const fur = tadzik ? '#9a6a3e' : '#b8b3a6', fur2 = tadzik ? '#7b5230' : '#99948a', face = tadzik ? '#f0d2ac' : '#24232a';
    const H = wisi ? (tadzik ? 1.0 : 1.15) : 0.75;
    return plotno(wisi ? 1.1 : 1.3, H + 0.05, PXM, (c) => {
      const s = H / (wisi ? 1.15 : 0.75); c.scale(s, s);
      const obr = () => outline(c, 0.022 / s);
      if (wisi) {                                        // wisi na jednej rece: dlon na gorze rysunku (0, -1.15)
        c.translate(0, -1.15);
        c.beginPath(); c.moveTo(0.05, 0.85); c.bezierCurveTo(0.5, 1.05, 0.45, 0.6, 0.3, 0.45); c.strokeStyle = INK; c.lineWidth = 0.06; c.stroke(); c.strokeStyle = fur2; c.lineWidth = 0.035; c.stroke();   // ogon
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0.02, 0.4); c.strokeStyle = INK; c.lineWidth = 0.08; c.stroke(); c.strokeStyle = fur; c.lineWidth = 0.055; c.stroke();   // reka
        c.fillStyle = fur; c.beginPath(); c.ellipse(0.02, 0.62, 0.17, 0.27, 0.1, 0, Math.PI * 2); c.fill(); obr();
        for (const [x, y] of [[-0.12, 0.85], [0.14, 0.86]]) { c.beginPath(); c.moveTo(x * 0.5, 0.78); c.lineTo(x, y + 0.12); c.strokeStyle = INK; c.lineWidth = 0.075; c.stroke(); c.strokeStyle = fur; c.lineWidth = 0.05; c.stroke(); }
        c.beginPath(); c.arc(-0.1, 0.33, 0.15, 0, Math.PI * 2); c.fillStyle = fur; c.fill(); obr();
        c.beginPath(); c.ellipse(-0.15, 0.36, 0.09, 0.08, 0, 0, Math.PI * 2); c.fillStyle = face; c.fill();
        eye(c, -0.18, 0.33, 0.025); c.fillStyle = INK; g.circle(c, -0.2, 0.4, 0.012);
        if (tadzik) { c.beginPath(); c.arc(0.02, 0.3, 0.06, 0, Math.PI * 2); c.fillStyle = '#f0d2ac'; c.fill(); obr(); }
        c.fillStyle = fur2; g.circle(c, 0, 0, 0.04);
        return;
      }
      c.beginPath(); c.moveTo(0.22, -0.12); c.bezierCurveTo(0.65, -0.1, 0.62, -0.7, 0.5, -0.82); c.strokeStyle = INK; c.lineWidth = 0.05; c.stroke(); c.strokeStyle = fur2; c.lineWidth = 0.03; c.stroke();
      c.fillStyle = fur; c.beginPath(); c.ellipse(0.05, -0.27, 0.2, 0.25, 0.15, 0, Math.PI * 2); c.fill(); obr();
      c.beginPath(); c.ellipse(-0.08, -0.06, 0.18, 0.07, 0, 0, Math.PI * 2); c.fill(); obr();
      c.beginPath(); c.moveTo(-0.08, -0.38); c.quadraticCurveTo(-0.22, -0.2, -0.17, -0.06); c.strokeStyle = INK; c.lineWidth = 0.06; c.stroke(); c.strokeStyle = fur; c.lineWidth = 0.04; c.stroke();
      c.beginPath(); c.arc(-0.1, -0.56, 0.15, 0, Math.PI * 2); c.fillStyle = fur; c.fill(); obr();
      c.beginPath(); c.ellipse(-0.15, -0.54, 0.09, 0.08, 0, 0, Math.PI * 2); c.fillStyle = face; c.fill();
      eye(c, -0.18, -0.57, 0.022); c.fillStyle = '#ddd8cc'; c.beginPath(); c.arc(-0.04, -0.68, 0.06, Math.PI, 0); c.fill();
    }, 0.5);
  }
  function pPaw(ogon) {
    return plotno(ogon ? 2.1 : 2.2, ogon ? 1.95 : 1.15, PXM, (c) => {
      if (ogon) {                                        // rozlozony wachlarz z oczkami za cialem
        for (let k = 0; k < 34; k++) {
          const a = Math.PI + 0.15 + k / 33 * (Math.PI - 0.3), x = 0.15 + Math.cos(a) * 0.95, y = -0.55 + Math.sin(a) * 1.25;
          c.strokeStyle = '#5c7a2c'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(0.15, -0.55); c.lineTo(x, y); c.stroke();
          c.fillStyle = '#3f8f4a'; g.ell(c, x, y, 0.1, 0.13); c.fillStyle = '#d7a43a'; g.ell(c, x, y, 0.065, 0.085); c.fillStyle = '#1d4fa0'; g.ell(c, x, y + 0.01, 0.035, 0.045);
        }
      } else {                                           // tren lezy za ptakiem
        for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(0.2, -0.5); c.quadraticCurveTo(0.6 + k * 0.03, -0.42 + k * 0.03, 1.05 + k * 0.02, -0.06 - k * 0.01); c.strokeStyle = '#4f7d34'; c.lineWidth = 0.07; c.stroke(); }
        for (let k = 0; k < 6; k++) { c.fillStyle = '#d7a43a'; g.ell(c, 0.7 + k * 0.06, -0.24 + k * 0.025, 0.04, 0.03); c.fillStyle = '#1d4fa0'; g.ell(c, 0.7 + k * 0.06, -0.24 + k * 0.025, 0.02, 0.016); }
      }
      c.strokeStyle = '#8a7a5a'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0.02, -0.3); c.lineTo(0, 0); c.moveTo(0.12, -0.3); c.lineTo(0.14, 0); c.stroke();
      c.beginPath(); c.ellipse(0.07, -0.45, 0.17, 0.15, 0.3, 0, Math.PI * 2); c.fillStyle = '#2a4fb0'; c.fill(); outline(c, 0.02);
      c.beginPath(); c.moveTo(-0.02, -0.5); c.quadraticCurveTo(-0.12, -0.72, -0.08, -0.85); c.lineTo(0.0, -0.84); c.quadraticCurveTo(0.03, -0.66, 0.1, -0.52); c.closePath(); c.fillStyle = '#2253c8'; c.fill(); outline(c, 0.02);
      c.beginPath(); c.arc(-0.06, -0.88, 0.06, 0, Math.PI * 2); c.fillStyle = '#2253c8'; c.fill(); outline(c, 0.02);
      c.fillStyle = '#f2f2f2'; g.ell(c, -0.08, -0.89, 0.025, 0.012); eye(c, -0.08, -0.89, 0.012);
      c.fillStyle = '#d9c070'; c.beginPath(); c.moveTo(-0.11, -0.88); c.lineTo(-0.17, -0.86); c.lineTo(-0.11, -0.85); c.fill();
      c.strokeStyle = '#2253c8'; c.lineWidth = 0.01; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-0.05, -0.93); c.lineTo(-0.08 + k * 0.03, -1.03); c.stroke(); c.fillStyle = '#2253c8'; g.circle(c, -0.08 + k * 0.03, -1.03, 0.012); }   // czubek
    }, 0.4);
  }
  function pJelen(samiec) {                              // jelen aksis: rudy w biale cetki, bialy brzuch
    const s = samiec ? 1 : 0.85;
    return plotno(1.7 * s, (samiec ? 1.5 : 1.12) * s, PXM, (c) => {
      c.scale(s, s);
      const leg = (x, d) => { c.beginPath(); c.moveTo(x, -0.62); c.lineTo(x + 0.02, -0.04); c.strokeStyle = INK; c.lineWidth = 0.07; c.stroke(); c.strokeStyle = d ? '#9b5527' : '#b5652f'; c.lineWidth = 0.045; c.stroke(); };
      leg(-0.28, true); leg(0.36, true);
      c.beginPath(); c.ellipse(0.05, -0.72, 0.5, 0.22, 0, 0, Math.PI * 2); c.fillStyle = '#b5652f'; c.fill(); outline(c, 0.02);
      c.save(); c.clip(); c.fillStyle = '#f2ebe0'; g.ell(c, 0.05, -0.55, 0.45, 0.1); c.restore();
      c.fillStyle = '#fbf6ee'; for (let k = 0; k < 16; k++) g.circle(c, -0.3 + (k % 8) * 0.09, -0.8 + Math.floor(k / 8) * 0.09 + (k % 2) * 0.03, 0.022);
      leg(-0.35, false); leg(0.3, false);
      c.beginPath(); c.moveTo(-0.32, -0.8); c.quadraticCurveTo(-0.45, -0.98, -0.42, -1.08); c.lineTo(-0.3, -1.06); c.quadraticCurveTo(-0.3, -0.92, -0.2, -0.82); c.closePath(); c.fillStyle = '#b5652f'; c.fill(); outline(c, 0.02);
      c.beginPath(); c.ellipse(-0.46, -1.1, 0.13, 0.07, -0.3, 0, Math.PI * 2); c.fillStyle = '#b5652f'; c.fill(); outline(c, 0.02);
      c.fillStyle = '#3a2a20'; g.circle(c, -0.58, -1.06, 0.022);
      eye(c, -0.45, -1.13, 0.022);
      c.beginPath(); c.ellipse(-0.34, -1.18, 0.07, 0.035, -0.6, 0, Math.PI * 2); c.fillStyle = '#a65a2a'; c.fill(); outline(c, 0.015);
      c.fillStyle = '#f2ebe0'; g.ell(c, 0.52, -0.82, 0.05, 0.07);
      if (samiec) { c.strokeStyle = '#7a6a50'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.4, -1.16); c.quadraticCurveTo(-0.35, -1.35, -0.42, -1.45); c.moveTo(-0.37, -1.28); c.lineTo(-0.48, -1.32); c.moveTo(-0.36, -1.18); c.lineTo(-0.27, -1.3); c.stroke(); }
    }, 0.5);
  }

  dzungla();
})();
