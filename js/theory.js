/* Asistente Musical · teoría: notas, ortografía, acordes, inversiones, grados y transposición.
   Módulo puro (sin DOM). En el navegador queda en window.AMX.T; en Node se importa con require. */
(function (root, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else (root.AMX = root.AMX || {}).T = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const md = n => ((n % 12) + 12) % 12;
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], LES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], LPC = [0, 2, 4, 5, 7, 9, 11];
  const DEG = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 9: 14, 11: 17, 13: 21 };

  // Calidades: notas como grados (1 3 5 b7…) para poder deletrearlas. Las claves coinciden con las de la app.
  const QD = {
    maj: ['1 3 5', '', 'maj'], m: ['1 b3 5', 'm', 'min'], maj7: ['1 3 5 7', 'maj7', 'maj'], maj9: ['1 3 5 7 9', 'maj9', 'maj'],
    '69': ['1 3 5 6 9', '6/9', 'maj'], '6': ['1 3 5 6', '6', 'maj'], add9: ['1 3 5 9', 'add9', 'maj'], maj7s11: ['1 3 5 7 #11', 'maj7(#11)', 'maj'],
    m7: ['1 b3 5 b7', 'm7', 'min'], m9: ['1 b3 5 b7 9', 'm9', 'min'], m11: ['1 b3 5 b7 9 11', 'm11', 'min'], m6: ['1 b3 5 6', 'm6', 'min'], mmaj7: ['1 b3 5 7', 'm(maj7)', 'min'],
    '7': ['1 3 5 b7', '7', 'dom'], '9': ['1 3 5 b7 9', '9', 'dom'], '13': ['1 3 5 b7 9 13', '13', 'dom'], '7b9': ['1 3 5 b7 b9', '7(b9)', 'dom'], '7s9': ['1 3 5 b7 #9', '7(#9)', 'dom'],
    '7s11': ['1 3 5 b7 #11', '7(#11)', 'dom'], '7b13': ['1 3 5 b7 b13', '7(b13)', 'dom'], '7alt': ['1 3 b7 #9 b13', '7alt', 'dom'],
    '9sus': ['1 4 5 b7 9', '9sus4', 'dom'], '7sus': ['1 4 5 b7', '7sus4', 'dom'], '13sus': ['1 4 5 b7 9 13', '13sus4', 'dom'], susb9: ['1 4 5 b7 b9', '7sus4(b9)', 'dom'],
    m7b5: ['1 b3 b5 b7', 'm7(b5)', 'hdim'], dim7: ['1 b3 b5 bb7', '°7', 'dim'], dim: ['1 b3 b5', '°', 'dim'], aug: ['1 3 #5', '+', 'maj'], maj7s5: ['1 3 #5 7', 'maj7(#5)', 'maj']
  };
  const tok = t => { const m = /^(bb|b|##|#)?(\d+)$/.exec(t); const acc = !m[1] ? 0 : m[1] === 'b' ? -1 : m[1] === 'bb' ? -2 : m[1] === '#' ? 1 : 2; const n = +m[2]; return { n, acc, semi: DEG[n] + acc, li: (n - 1) % 7 }; };
  const Q = {}; for (const k in QD) { const t = QD[k][0].split(' ').map(tok); Q[k] = { k, tones: t, i: t.map(x => x.semi), s: QD[k][1], f: QD[k][2] }; }
  // Sufijo para números romanos (en minúscula la calidad ya se ve en el número).
  const RSUF = { maj: '', m: '', dim: '°', aug: '+', maj7: 'maj7', maj9: 'maj9', '69': '6/9', m7: '7', m9: '9', m11: '11', m6: '6', mmaj7: '(maj7)', '7': '7', '9': '9', '13': '13', '7b9': '7(b9)', '7s9': '7(#9)', m7b5: 'ø7', dim7: '°7', maj7s5: '+maj7', '9sus': '9sus4', '7sus': '7sus4', '6': '6', add9: 'add9', maj7s11: 'maj7(#11)', '7s11': '7(#11)', '13sus': '13sus4', '7b13': '7(b13)', '7alt': '7alt', susb9: '7sus4(b9)' };

  // Modos/escalas para el campo armónico.
  const MODES = {
    maj: { n: 'Mayor', i: [0, 2, 4, 5, 7, 9, 11], fam: 'maj' }, min: { n: 'Menor natural', i: [0, 2, 3, 5, 7, 8, 10], fam: 'min' },
    harm: { n: 'Menor armónica', i: [0, 2, 3, 5, 7, 8, 11], fam: 'min' }, mel: { n: 'Menor melódica', i: [0, 2, 3, 5, 7, 9, 11], fam: 'min' },
    dor: { n: 'Dórico', i: [0, 2, 3, 5, 7, 9, 10], fam: 'min' }, phr: { n: 'Frigio', i: [0, 1, 3, 5, 7, 8, 10], fam: 'min' },
    lyd: { n: 'Lidio', i: [0, 2, 4, 6, 7, 9, 11], fam: 'maj' }, mix: { n: 'Mixolidio', i: [0, 2, 4, 5, 7, 9, 10], fam: 'maj' }
  };
  // Letra de la tónica (ortografía convencional de cada tonalidad).
  const TMAJ = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6], TMIN = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6];
  const tonicLi = (t, mode) => ((MODES[mode] || MODES.maj).fam === 'min' ? TMIN : TMAJ)[md(t)];

  function spell(pc, li) { li = ((li % 7) + 7) % 7; let a = md(pc - LPC[li]); if (a > 6) a -= 12; return { pc: md(pc), li, acc: a }; }
  function noteName(sp, lang) { const b = (lang === 'en' ? LET : LES)[sp.li]; const a = sp.acc; return b + (a > 0 ? '#'.repeat(a) : a < 0 ? 'b'.repeat(-a) : ''); }
  // Nombre por defecto de una clase de altura sin contexto de letra (preferencia de la tonalidad).
  function pcName(pc, key, lang) { const kl = tonicLi(key.t, key.m), d = md(pc - key.t); const deg = degFromSemi(d, key.m); return noteName(spell(pc, kl + deg.n - 1), lang); }

  // Grados: "bVII", "#iv", "V", "III=bIV" (lo que va tras = solo cambia la ortografía).
  const RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function parseDeg(s) {
    const [show, sp] = String(s).split('='); const p = x => { const m = /^(bb|b|#|##)?([ivIV]+)$/.exec(x); if (!m) throw new Error('Grado inválido: ' + x); const n = RN.indexOf(m[2].toUpperCase()) + 1; if (n < 1) throw new Error('Grado inválido: ' + x); const acc = !m[1] ? 0 : m[1] === 'b' ? -1 : m[1] === 'bb' ? -2 : m[1] === '#' ? 1 : 2; return { n, acc }; };
    const a = p(show), b = sp ? p(sp) : a; return { n: a.n, acc: a.acc, semi: md(LPC[a.n - 1] + a.acc), sn: b.n };
  }
  // Grado más natural para un intervalo desde la tónica (sin letra conocida).
  function degFromSemi(d, mode) {
    d = md(d); const sc = (MODES[mode] || MODES.maj).i; const k = sc.indexOf(d); if (k >= 0) { const n = k + 1; return { n, acc: md(d - LPC[n - 1]) > 6 ? md(d - LPC[n - 1]) - 12 : md(d - LPC[n - 1]) }; }
    const pref = { 1: [2, -1], 3: [3, -1], 6: [4, 1], 8: [6, -1], 10: [7, -1] }; // bII, bIII, #IV, bVI, bVII
    if (pref[d]) return { n: pref[d][0], acc: pref[d][1] };
    // grado diatónico de la mayor alterado (p. ej. en menor: III=3 → bIII ya cubierto)
    for (let n = 1; n <= 7; n++) { const a = d - LPC[n - 1]; if (a === 1 || a === -1) return { n, acc: a }; }
    return { n: 1, acc: 0 };
  }
  const degStr = (n, acc, lower) => (acc > 0 ? '#'.repeat(acc) : acc < 0 ? 'b'.repeat(-acc) : '') + (lower ? RN[n - 1].toLowerCase() : RN[n - 1]);

  function oddShift(sp, key) {
    const odd = Math.abs(sp.acc) >= 2 || (sp.acc === -1 && (sp.li === 0 || sp.li === 3)) || (sp.acc === 1 && (sp.li === 2 || sp.li === 6));
    if (!odd) return 0; const sc = (MODES[key.m] || MODES.maj).i, k = sc.indexOf(md(sp.pc - key.t));
    // se conserva solo si la escala misma la escribe así (p. ej. Dob en Solb mayor)
    if (Math.abs(sp.acc) < 2 && k >= 0 && sp.li === (tonicLi(key.t, key.m) + k) % 7) return 0;
    return sp.acc < 0 ? -1 : 1;
  }
  // Acorde de la app: {d:'bVII', q:'maj7', b:4, inv:0, pb:null}. La raíz se calcula desde la tonalidad.
  function resolve(ch, key) {
    const g = parseDeg(ch.d), kl = tonicLi(key.t, key.m), r = md(key.t + g.semi); let sp = spell(r, kl + g.sn - 1);
    // Legibilidad: Dob, Fab, Mi#, Si# o dobles alteraciones fuera de la escala se escriben con su enarmónico simple (Si, Mi, Fa, Do).
    const sh = oddShift(sp, key); if (sh) sp = spell(r, sp.li + sh);
    const q = Q[ch.q]; if (!q) throw new Error('Calidad desconocida: ' + ch.q);
    const sh2 = sh || 0, tones = q.tones.map(t => spell(r + t.semi, sp.li + t.li));
    const inv = Math.min(ch.inv || 0, tones.length - 1);
    let bass = tones[inv];
    if (ch.pb != null) { const pg = parseDeg(ch.pb); bass = spell(md(key.t + pg.semi), kl + pg.sn - 1); const sb = oddShift(bass, key); if (sb) bass = spell(bass.pc, bass.li + sb); }
    void sh2;
    return { r, root: sp, q: ch.q, tones, bass, inv, slash: bass.pc !== r };
  }
  function chordName(ch, key, lang) {
    const x = resolve(ch, key); return noteName(x.root, lang) + Q[ch.q].s + (x.slash ? '/' + noteName(x.bass, lang) : '');
  }
  function chordPcs(ch, key) { return resolve(ch, key).tones.map(t => t.pc); }
  function roman(ch, key) {
    const g = parseDeg(ch.d), f = Q[ch.q].f, low = f === 'min' || f === 'hdim' || f === 'dim';
    let s = degStr(g.n, g.acc, low) + (RSUF[ch.q] ?? Q[ch.q].s);
    if (ch.inv) s += ['', '/3ª', '/5ª', '/7ª'][Math.min(ch.inv, 3)]; if (ch.pb) s += '/' + ch.pb;
    return s;
  }
  // Para la app vieja: {r, q, b, bass}.
  function toApp(ch, key) { const x = resolve(ch, key); const o = { r: x.r, q: ch.q, b: ch.b || 4 }; if (x.slash) o.bass = x.bass.pc; return o; }
  // Raíz absoluta (pc) → grado relativo a la tonalidad, con letra si se conoce.
  function degOf(pc, key, li) {
    const d = md(pc - key.t); let n, acc;
    if (li != null) { const kl = tonicLi(key.t, key.m); n = ((li - kl) % 7 + 7) % 7 + 1; acc = d - LPC[n - 1]; if (acc > 6) acc -= 12; if (acc < -6) acc += 12; }
    else ({ n, acc } = degFromSemi(d, key.m));
    return degStr(n, acc, false);
  }
  // Leer un cifrado escrito: "Dm7", "Do#m7(b5)", "G/B", "Bbmaj7", "Sib7".
  const SYMS = Object.keys(Q).map(k => [Q[k].s, k]).concat([['maj', 'maj'], ['M7', 'maj7'], ['Δ', 'maj7'], ['-7', 'm7'], ['-', 'm'], ['ø', 'm7b5'], ['ø7', 'm7b5'], ['m7b5', 'm7b5'], ['dim7', 'dim7'], ['dim', 'dim'], ['o7', 'dim7'], ['7#9', '7s9'], ['7b9', '7b9'], ['9sus', '9sus'], ['7sus', '7sus'], ['sus', '7sus'], ['13sus', '13sus'], ['7#11', '7s11'], ['maj7#11', 'maj7s11'], ['mmaj7', 'mmaj7'], ['69', '69']]).sort((a, b) => b[0].length - a[0].length);
  function parseRoot(s) {
    const m = /^(Do|Re|Mi|Fa|Sol|La|Si|[A-Ga-g])(##|#|bb|b)?/.exec(s); if (!m) return null; const L = m[1].length > 1 ? LES.indexOf(m[1]) : LET.indexOf(m[1].toUpperCase());
    const acc = !m[2] ? 0 : m[2] === '#' ? 1 : m[2] === '##' ? 2 : m[2] === 'b' ? -1 : -2; return { pc: md(LPC[L] + acc), li: L, len: m[0].length };
  }
  function parseChord(str) {
    const s = String(str).trim(); const [main, sl] = s.split('/'); const r = parseRoot(main); if (!r) return null; const rest = main.slice(r.len);
    let q = null; if (rest === '') q = 'maj'; else for (const [sym, k] of SYMS) if (rest === sym) { q = k; break; }
    if (!q) return null; const o = { r: r.pc, li: r.li, q }; if (sl) { const b = parseRoot(sl); if (!b || b.len !== sl.length) return null; o.bass = b.pc; o.bli = b.li; } return o;
  }
  function fromSymbol(str, key) { // cifrado → acorde por grados
    const p = parseChord(str); if (!p) return null; const ch = { d: degOf(p.r, key, p.li), q: p.q, b: 4, inv: 0 };
    if (p.bass != null) { const x = resolve(ch, key); const k = x.tones.findIndex(t => t.pc === p.bass); if (k > 0) ch.inv = k; else if (k < 0) ch.pb = degOf(p.bass, key, p.bli); }
    return ch;
  }
  // Campo armónico del modo (acordes de 7ª o tríadas).
  const TRI = { '4,7': 'maj', '3,7': 'm', '3,6': 'dim', '4,8': 'aug' }, SEV = { '4,7,11': 'maj7', '3,7,10': 'm7', '4,7,10': '7', '3,6,10': 'm7b5', '3,6,9': 'dim7', '3,7,11': 'mmaj7', '4,8,11': 'maj7s5' };
  function diatonic(mode, sevenths = true) {
    const sc = (MODES[mode] || MODES.maj).i; return sc.map((s, k) => { const iv = [2, 4, 6].map(j => md(sc[(k + j) % 7] - s)); const q = sevenths ? SEV[iv.join(',')] : TRI[iv.slice(0, 2).join(',')]; const acc = s - LPC[k]; return { d: degStr(k + 1, acc, false), q, semi: s }; });
  }
  // Mover un grado por letras y semitonos (ortografía correcta: G → Db es +4 letras, +6 semitonos).
  function shiftDeg(d, letters, semis) {
    const g = parseDeg(d), n2 = ((g.sn - 1 + letters) % 7 + 7) % 7 + 1, semi2 = md(g.semi + semis); let acc = semi2 - LPC[n2 - 1]; if (acc > 6) acc -= 12; if (acc < -6) acc += 12;
    return degStr(n2, acc, false);
  }
  const degSemi = d => parseDeg(d).semi;
  const famOf = q => (Q[q] || {}).f;
  const common = (a, b) => a.filter(x => b.includes(x));
  return { md, Q, RSUF, MODES, LET, LES, spell, noteName, pcName, parseDeg, degFromSemi, degStr, resolve, chordName, chordPcs, roman, toApp, degOf, parseChord, fromSymbol, diatonic, tonicLi, famOf, common, shiftDeg, degSemi, oddShift };
});
