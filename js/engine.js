/* Asistente Musical · motor armónico: genera progresiones desde los moldes, las transforma con técnicas con fuente,
   asegura la cadencia pedida, valida con reglas verificables, propone alternativas por acorde y calcula voicings. Módulo puro. */
(function (root, f) {
  const req = n => (typeof require === 'function' ? require(n) : null);
  const T = root.AMX && root.AMX.T || req('./theory.js'), Mo = root.AMX && root.AMX.M || req('./molds.js'), E = root.AMX && root.AMX.E || req('./explain.js');
  const m = f(T, Mo, E); if (typeof module === 'object' && module.exports) module.exports = m; else (root.AMX = root.AMX || {}).G = m;
})(typeof self !== 'undefined' ? self : this, function (T, Mo, E) {
  'use strict';
  const { md, Q, MODES } = T, { MOLDS, KEYS } = Mo;
  const fam = q => Q[q].f;
  const LV = 'El libro del jazz piano (Mark Levine)', GU = 'Guía de estilos';
  // Técnicas de transformación: nombre, fuente y por qué (breve).
  const TX = {
    secdom: { n: 'Dominante secundaria', src: LV + ', p. 240 (VI7 del I Got Rhythm) · ' + GU + ' §3' },
    iiv: { n: 'ii–V', src: LV + ', p. 16 y p. 40' },
    tri: { n: 'Sustituto tritonal', src: LV + ', p. 37–40' },
    borrow: { n: 'Intercambio modal', src: GU + ' §2 y §3 (IV–iv–I)' },
    dim: { n: 'Disminuido de paso', src: LV + ', p. 36 · ' + GU + ' §5' },
    sus: { n: 'Sus antes del V', src: LV + ', p. 23 · ' + GU + ' §3' },
    alt: { n: 'Tensiones alteradas', src: LV + ', p. 50' },
    lyd: { n: 'Color lidio (#11)', src: GU + ' §2 (fusión)' },
    inv: { n: 'Inversión para bajo por grados', src: GU + ' §3 y §6 (bajo que camina)' },
    color: { n: 'Color del estilo', src: 'Motor' },
    cad: { n: 'Cadencia', src: GU + ' §8 (fase 3)' },
    join: { n: 'Combinación de moldes', src: 'Motor' }
  };
  const RES = { auto: 'La del molde', autentica: 'Auténtica (V–I)', plagal: 'Plagal (IV–iv–I)', enganosa: 'Engañosa (V–vi)', semi: 'Semicadencia (termina en V)', abierta: 'Abierta (loop)', backdoor: 'Backdoor (iv–bVII–I)', frigia: 'Frigia (bII–i)' };
  const CX = { 1: 'Simple', 2: 'Media', 3: 'Avanzada' };
  function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const famOfMode = m => (MODES[m] || MODES.maj).fam;
  const total = C => C.reduce((a, c) => a + c.b, 0);
  const clone = C => C.map(c => ({ ...c, src: c.src ? { ...c.src } : undefined }));
  const sem = c => T.degSemi(c.d);

  // ───── colores por estilo y complejidad
  const PAL = { // calidad base por familia, para complejidad 2 y 3
    jazz: { maj: ['maj7', 'maj9'], min: ['m7', 'm9'], dom: ['7', '13'] }, bossa: { maj: ['maj7', '69'], min: ['m7', 'm9'], dom: ['7', '13'] },
    soul: { maj: ['maj7', 'maj9'], min: ['m7', 'm9'], dom: ['7', '9'] }, neo: { maj: ['maj9', 'maj9'], min: ['m9', 'm11'], dom: ['9', '13'] },
    rnb: { maj: ['maj9', 'maj9'], min: ['m9', 'm11'], dom: ['9', '13'] }, gospel: { maj: ['maj7', 'maj9'], min: ['m7', 'm11'], dom: ['9', '13'] },
    hiphop: { maj: ['maj7', 'maj9'], min: ['m7', 'm9'], dom: ['7', '9'] }, funk: { maj: ['maj7', 'maj9'], min: ['m7', 'm9'], dom: ['9', '13'] },
    blues: { maj: ['7', '7'], min: ['m7', 'm9'], dom: ['7', '9'] }, latin: { maj: ['maj7', '69'], min: ['m7', 'm9'], dom: ['7', '9'] }, reggae: { maj: ['maj', 'maj'], min: ['m', 'm7'], dom: ['7', '7'] }
  };
  const SIMPLE = { maj9: 'maj7', '69': '6', maj7s11: 'maj7', m9: 'm7', m11: 'm7', '9': '7', '13': '7', '7alt': '7b9', '7s11': '7', '13sus': '9sus', '7b13': '7', susb9: '7sus' };
  function colorize(C, genre, cx, keepDoc) {
    const P = PAL[genre]; if (!P) return C;
    return C.map(c => {
      const f = fam(c.q); let q = c.q;
      if (cx === 1) q = SIMPLE[q] || q;
      else if (!(keepDoc && c.src && c.src.k === 'molde')) {
        const base = { maj7: 'maj', maj: 'maj', m7: 'min', m: 'min', '7': 'dom' }[c.q]; // solo se colorean los acordes "planos"
        if (base && P[base] && !(c.q === 'maj' && genre === 'reggae')) q = P[base][cx === 3 ? 1 : 0];
        if (genre === 'blues' && f === 'maj' && sem(c) !== 0) q = c.q;
      } else if (cx === 3) { const up = { maj7: 'maj9', m7: 'm9', '7': '13' }[c.q]; if (up && genre !== 'reggae' && genre !== 'latin') q = up; }
      if (q !== c.q) return { ...c, q, src: { ...(c.src || {}), color: c.q } };
      return c;
    });
  }
  // ───── transformaciones (cada una devuelve true si se aplicó)
  const isDom = c => fam(c.q) === 'dom' && !/sus/.test(c.q);
  const isFn = (c, key) => isDom(c) && c.b < 16 && !(sem(c) === 0 && famOfMode(key.m) === 'maj');
  const resolvesTo = (C, i) => C[i + 1] && md(sem(C[i + 1]) - sem(C[i])) === 5;
  const mark = (c, k, extra) => ({ ...c, src: { ...(c.src || {}), k: 'motor', tx: k, ...(extra || {}) } });
  const TF = {
    secdom(C, key, R) {
      const cand = []; for (let i = 0; i < C.length - 1; i++) { const n = C[i + 1]; if (C[i].b >= 4 && !isDom(C[i]) && sem(n) !== 0 && ['maj', 'min'].includes(fam(n.q)) && E.inMode(n, key, key.m) && n.b >= 2 && md(sem(n) - sem(C[i])) !== 5) cand.push(i); }
      if (!cand.length) return false; const i = cand[Math.floor(R() * cand.length)], c = C[i], n = C[i + 1], h = c.b / 2;
      const d = T.shiftDeg(n.d, 4, 7); C.splice(i, 1, { ...c, b: h }, mark({ d, q: fam(n.q) === 'min' ? '7b9' : '7', b: h }, 'secdom')); return true;
    },
    iiv(C, key, R) {
      const cand = []; for (let i = 0; i < C.length; i++) { const c = C[i], p = C[i - 1]; if (isFn(c, key) && c.b >= 4 && resolvesTo(C, i) && !(p && md(sem(c) - sem(p)) === 5)) cand.push(i); }
      if (!cand.length) return false; const i = cand[Math.floor(R() * cand.length)], c = C[i], h = c.b / 2, toMin = fam(C[i + 1].q) === 'min';
      C.splice(i, 1, mark({ d: T.shiftDeg(c.d, 4, 7), q: toMin ? 'm7b5' : 'm7', b: h }, 'iiv'), { ...c, b: h }); return true;
    },
    tri(C, key, R) {
      const cand = []; for (let i = 0; i < C.length - 1; i++) if (isFn(C[i], key) && resolvesTo(C, i) && !C[i].inv) cand.push(i);
      if (!cand.length) return false; const i = cand[Math.floor(R() * cand.length)], c = C[i];
      C[i] = mark({ ...c, d: T.shiftDeg(c.d, 4, 6), q: c.q === '13' ? '9' : '7', inv: 0 }, 'tri', { from: c.d + ':' + c.q }); return true;
    },
    borrow(C, key, R) {
      const maj = famOfMode(key.m) === 'maj'; const cand = [];
      for (let i = 0; i < C.length; i++) { const c = C[i], s = sem(c), f = fam(c.q);
        if (maj && s === 5 && f === 'maj' && c.b >= 4 && C[i + 1] && sem(C[i + 1]) === 0) cand.push([i, 'iv']);
        else if (maj && s === 5 && f === 'maj' && c.b >= 4) cand.push([i, 'iv']);
        else if (maj && s === 9 && f === 'min' && i > 0) cand.push([i, 'bVI']);
        else if (!maj && s === 5 && f === 'min' && c.b >= 4) cand.push([i, 'IV']); }
      if (!cand.length) return false; const [i, how] = cand[Math.floor(R() * cand.length)], c = C[i];
      if (how === 'iv') { const h = c.b / 2; C.splice(i, 1, { ...c, b: h }, mark({ d: 'iv', q: 'm6', b: h }, 'borrow')); }
      else if (how === 'bVI') C[i] = mark({ ...c, d: 'bVI', q: 'maj7' }, 'borrow', { from: c.d + ':' + c.q });
      else C[i] = mark({ ...c, d: 'IV', q: '13' }, 'borrow', { from: c.d + ':' + c.q });
      return true;
    },
    dim(C, key, R) {
      const cand = []; for (let i = 0; i < C.length - 1; i++) { const c = C[i], n = C[i + 1]; if (c.b >= 4 && md(sem(n) - sem(c)) === 2 && fam(n.q) !== 'dim' && !isDom(c)) cand.push(i); }
      if (!cand.length) return false; const i = cand[Math.floor(R() * cand.length)], c = C[i], h = c.b / 2;
      C.splice(i, 1, { ...c, b: h }, mark({ d: T.shiftDeg(c.d, 0, 1), q: 'dim7', b: h }, 'dim')); return true;
    },
    sus(C, key, R) {
      const cand = []; for (let i = 0; i < C.length; i++) if (isFn(C[i], key) && C[i].b >= 4 && resolvesTo(C, i)) cand.push(i);
      if (!cand.length) return false; const i = cand[Math.floor(R() * cand.length)], c = C[i], h = c.b / 2;
      C.splice(i, 1, mark({ ...c, q: '9sus', b: h, inv: 0 }, 'sus'), { ...c, b: h }); return true;
    },
    alt(C, key, R) {
      let ok = false; for (let i = 0; i < C.length - 1; i++) { const c = C[i]; if (isFn(c, key) && resolvesTo(C, i) && !['7alt', '7b9', '7s9'].includes(c.q)) { C[i] = mark({ ...c, q: fam(C[i + 1].q) === 'min' ? '7b9' : '7alt' }, 'alt', { from: c.d + ':' + c.q }); ok = true; break; } }
      return ok;
    },
    lyd(C, key, R) {
      if (famOfMode(key.m) !== 'maj') return false; const i = C.findIndex((c, k) => k > 0 && sem(c) === 0 && ['maj7', 'maj9'].includes(c.q));
      if (i < 0) return false; C[i] = mark({ ...C[i], q: 'maj7s11' }, 'lyd', { from: C[i].d + ':' + C[i].q }); return true;
    }
  };
  // ───── cadencias finales
  function cadenceChords(type, key) {
    const maj = famOfMode(key.m) === 'maj', I = maj ? { d: 'I', q: 'maj7' } : { d: 'i', q: 'm7' };
    switch (type) {
      case 'autentica': return [maj ? { d: 'ii', q: 'm7' } : { d: 'ii', q: 'm7b5' }, { d: 'V', q: maj ? '7' : '7b9' }, I];
      case 'plagal': return maj ? [{ d: 'IV', q: 'maj7' }, { d: 'iv', q: 'm6' }, I] : [{ d: 'iv', q: 'm7' }, I];
      case 'enganosa': return [maj ? { d: 'ii', q: 'm7' } : { d: 'ii', q: 'm7b5' }, { d: 'V', q: maj ? '7' : '7b9' }, maj ? { d: 'vi', q: 'm7' } : { d: 'bVI', q: 'maj7' }];
      case 'semi': return [maj ? { d: 'ii', q: 'm7' } : { d: 'iv', q: 'm7' }, { d: 'V', q: '7' }];
      case 'backdoor': return maj ? [{ d: 'iv', q: 'm7' }, { d: 'bVII', q: '7' }, I] : null;
      case 'frigia': return [{ d: 'bII', q: 'maj7' }, maj ? { d: 'I', q: 'maj7' } : { d: 'i', q: 'm7' }];
      default: return null;
    }
  }
  function endsAs(C, type, key) {
    const n = C.length, a = C[n - 1], b = C[n - 2], sa = sem(a), sb = b ? sem(b) : -1, maj = famOfMode(key.m) === 'maj';
    switch (type) {
      case 'autentica': return sa === 0 && b && fam(b.q) === 'dom' && (sb === 7 || sb === 1);
      case 'plagal': return sa === 0 && b && sb === 5;
      case 'enganosa': return b && fam(b.q) === 'dom' && sb === 7 && (maj ? sa === 9 : sa === 8);
      case 'semi': return sa === 7 && fam(a.q) === 'dom';
      case 'backdoor': return sa === 0 && b && sb === 10 && fam(b.q) === 'dom';
      case 'frigia': return sa === 0 && b && sb === 1;
      case 'abierta': { const f = C[0]; const d = md(sem(f) - sa); return d === 5 || d === 11 || (sa === 0 && sem(f) === 0 && n > 1 && fam(b.q) === 'dom') || d === 2 || d === 10 || (d === 0 && n > 2); }
      default: return true;
    }
  }
  function applyCadence(C, type, key, beats) {
    if (type === 'auto' || endsAs(C, type, key)) return C;
    if (type === 'abierta') { const f = C[0], last = C[C.length - 1]; const dom = { d: T.shiftDeg(f.d, 4, 7), q: fam(f.q) === 'min' ? '7b9' : '7' };
      if (last.b >= 4) { const h = last.b / 2; return [...C.slice(0, -1), { ...last, b: h }, mark({ ...dom, b: h }, 'cad', { cad: type })]; }
      return [...C.slice(0, -1), mark({ ...dom, b: last.b }, 'cad', { cad: type })]; }
    let cad = cadenceChords(type, key); if (!cad) return C;
    const tot = total(C), want = Math.min(Math.max(cad.length === 2 ? 8 : 12, 0), Math.floor(tot / 2)); if (want < 4) return C;
    const out = clone(C); let rem = 0; while (out.length > 1 && rem < want) rem += out.pop().b;
    // repartir: el último acorde se lleva la mitad si cabe
    const n = cad.length, durs = []; let left = rem; if (n === 3) { const last = rem >= 12 ? Math.max(4, rem - 8) : Math.max(2, rem / 2); const each = (rem - last) / 2; durs.push(each, each, last); } else { durs.push(rem / 2, rem / 2); }
    if (durs.some(d => d < 1 || d % 1)) return C;
    cad.forEach((c, k) => out.push(mark({ ...c, b: durs[k] }, 'cad', { cad: type })));
    void left; void beats; return out;
  }
  // ───── encaje en compases
  function fitBars(C, beats, R, key, opts, meta) {
    let out = clone(C), t = total(out);
    while (t > beats && out.every(c => c.b >= 4)) { out = out.map(c => ({ ...c, b: c.b / 2 })); t /= 2; }
    while (t > beats && out.every(c => c.b >= 2 && c.b % 2 === 0) && t / 2 >= beats / 2 && out.some(c => c.b >= 4)) { out = out.map(c => ({ ...c, b: Math.max(2, c.b / 2) })); t = total(out); }
    if (t > beats) { const keep = []; let acc = 0; for (const c of out) { if (acc + c.b > beats) { if (beats - acc >= 2) keep.push({ ...c, b: beats - acc }); acc = beats; break; } keep.push(c); acc += c.b; } out = keep; t = total(out); }
    while (t < beats && t * 2 <= beats && opts.bpm > 116 && out.every(c => c.b <= 4)) { out = out.map(c => ({ ...c, b: c.b * 2 })); t *= 2; }
    if (t < beats) {
      // Si el molde cierra en la tónica (V→I), no se le pega nada después: se repite la frase completa
      // y el espacio que sobra se reparte alargando acordes (primero el inicio y la llegada).
      const n0 = out.length, closed = n0 >= 3 && sem(out[n0 - 1]) === 0 && fam(out[n0 - 2].q) === 'dom';
      if (closed) {
        const M = out, tm = total(M), k = Math.max(1, Math.floor(beats / tm)); let rem = beats - k * tm, res = [];
        for (let j = 0; j < k; j++) res = res.concat(M.map(c => j < k - 1 ? { ...c, src: { ...(c.src || {}), rep: 1 } } : { ...c }));
        const order = [0, res.length - 1]; for (let j = 1; j < res.length - 1; j++) order.push(j);
        for (const j of order) { if (rem <= 0) break; const add = Math.min(rem, res[j].b, 4); if (add >= 1) { res[j] = { ...res[j], b: res[j].b + add }; rem -= add; } }
        if (rem === 0 && (k === 1 || opts.cx < 2 || R() >= .6)) return res;
        // Variante: otra idea primero y este molde (que cierra) al final.
        const room = beats - tm, second = room >= 8 ? pickMold({ ...opts, bars: 0 }, R, meta.molds) : null;
        if (second) { const t2 = second.p.reduce((a, x) => a + x[2], 0); let add = moldChords(second, key); add = fitBars(add, Math.min(room, t2), R, key, { ...opts, cx: 1 }, { molds: [] });
          let pre = add.map(c => ({ ...c, src: { ...(c.src || {}), join: second.id } })), r2 = room - total(pre);
          for (let j = 0; j < pre.length && r2 > 0; j++) { const a2 = Math.min(r2, pre[j].b, 4); pre[j] = { ...pre[j], b: pre[j].b + a2 }; r2 -= a2; }
          if (r2 === 0) { meta.molds.push(second.id); return pre.concat(M); } }
        if (rem === 0) return res;
      }
      let guard = 0;
      while (total(out) < beats && guard++ < 6) {
        const room = beats - total(out), second = opts.cx >= 2 && room >= 8 && R() < .65 ? pickMold({ ...opts, bars: 0 }, R, meta.molds) : null;
        if (second) { const t2 = second.p.reduce((a, x) => a + x[2], 0); let add = moldChords(second, key); add = fitBars(add, Math.min(room, t2 <= room ? t2 : room), R, key, { ...opts, cx: 1 }, { molds: [] }); out = out.concat(add.map(c => ({ ...c, src: { ...(c.src || {}), join: second.id } }))); meta.molds.push(second.id); }
        else { let k = 0; while (total(out) < beats && k < C.length) { const c = C[k], r2 = beats - total(out); out.push({ ...c, b: Math.min(c.b, r2), src: { ...(c.src || {}), rep: 1 } }); k++; } }
      }
    }
    return out;
  }
  function mergeSame(C) { const out = []; for (const c of C) { const l = out[out.length - 1]; if (l && l.d === c.d && fam(l.q) === fam(c.q) && (l.inv || 0) === (c.inv || 0) && !(l.src && c.src && l.src.k === 'molde' && c.src.k === 'molde' && l.src.mold === c.src.mold && !c.src.join === !l.src.join)) { out[out.length - 1] = { ...l, b: l.b + c.b }; } else out.push(c); } return out; }
  // ───── moldes
  function moldChords(m, key) { return m.p.map((s, k) => { const o = s[4] || {}; const c = { d: s[0], q: s[1], b: s[2], src: { k: o.e ? 'motor' : 'molde', mold: m.id, step: k, note: s[3] || '' } }; if (o.inv) c.inv = o.inv; if (o.pb) c.pb = o.pb; if (o.e) c.src.tx = 'added'; return c; }); }
  function candidates(o) {
    const f = famOfMode(o.key.m); let L = MOLDS.filter(m => famOfMode(m.mode) === f);
    // Modo pedido explícitamente (dórico, frigio, lidio, mixolidio…): primero los moldes de ese modo.
    if (!o.anyMode && !['maj', 'min'].includes(o.key.m)) { const ex = L.filter(m => m.mode === o.key.m); if (ex.length) L = ex; }
    if (o.genre) { const g = L.filter(m => m.st.split(' ').includes(o.genre)); if (g.length) L = g; }
    const lv = L.filter(m => m.lvl <= (o.cx || 2)); if (lv.length) L = lv;
    if (o.bars) { const B = o.bars * 4, fit = L.filter(m => { const t = m.p.reduce((a, x) => a + x[2], 0); if (t <= B) return true; let k = t; while (k > B) k /= 2; return k === B && m.p.every(x => x[2] * B / t >= 2); }); if (fit.length) L = fit; }
    return L;
  }
  // Función del primer acorde de un molde (para que cada sección empiece donde le corresponde).
  function startFn(m) { const d = m.p[0][0], q = m.p[0][1], x = T.degSemi(d), f = Q[q].f, maj = famOfMode(m.mode) === 'maj';
    if (x === 0 && f !== 'dom') return 'T'; if (x === 0) return 'T'; if (maj && ((x === 9 && f === 'min') || (x === 4 && f === 'min'))) return 'T'; if (!maj && x === 3) return 'T';
    if (x === 7 || x === 11 || (x === 1 && f === 'dom')) return 'D'; return 'SD'; }
  function weight(m, o) {
    let w = 1; if (o.mood && m.emo === o.mood) w += 3; if (m.kind === 'doc' || m.kind === 'guia') w += 1.5; if (o.cx && m.lvl === o.cx) w += 1;
    const P = o.prefs || {}; if (P.moldW && P.moldW[m.id]) w += Math.min(2, P.moldW[m.id] * .5); if (P.techW) for (const t of m.tech) if (P.techW[t]) w += Math.min(1.5, P.techW[t] * .3);
    if (o.start) { const sf = startFn(m), ok = o.start === 'noT' ? sf !== 'T' : sf === o.start; w *= ok ? 4 : .25; }
    return w;
  }
  function pickMold(o, R, avoid) {
    const L = candidates(o).filter(m => !(avoid || []).includes(m.id)); if (!L.length) return null; const W = L.map(m => weight(m, o)); let x = R() * W.reduce((a, b) => a + b, 0);
    for (let k = 0; k < L.length; k++) { x -= W[k]; if (x <= 0) return L[k]; } return L[L.length - 1];
  }
  // ───── voicings con conducción de voces (bajo según la inversión)
  function voicings(prog) {
    const out = []; let prevUp = null, prevBass = null;
    for (const c of prog.chords) {
      const r = T.resolve(c, prog.key), tones = r.tones.map(t => t.pc), iv = Q[c.q].i;
      let up = tones.slice(); if (up.length >= 4) up = up.filter((p, k) => k !== 0); if (up.length >= 5) up = up.filter(p => md(p - r.r) !== 7);
      const req = [1, 3].map(k => tones[k]).filter(x => x != null);
      let best = null;
      for (let rot = 0; rot < up.length; rot++) for (let lo = 52; lo <= 63; lo++) {
        const o = [...up.slice(rot), ...up.slice(0, rot)]; if (md(o[0] - lo) !== 0) continue; const ns = [lo]; for (let k = 1; k < o.length; k++) { let n = ns[k - 1] + 1; while (md(n) !== o[k]) n++; ns.push(n); }
        if (ns[ns.length - 1] > 79) continue;
        let cost = Math.abs(ns.reduce((a, b) => a + b, 0) / ns.length - 64) * .3; if (prevUp) cost += ns.reduce((a, x) => a + Math.min(...prevUp.map(p => Math.abs(p - x))), 0);
        if (!best || cost < best.cost) best = { cost, ns };
      }
      let bass = 36 + md(r.bass.pc - 36); if (prevBass != null) { const cand = [bass - 12, bass, bass + 12].filter(b => b >= 33 && b <= 52); bass = cand.reduce((a, b) => Math.abs(b - prevBass) < Math.abs(a - prevBass) ? b : a, cand[0]); } else if (bass < 38) bass += 12;
      out.push({ bass, up: best.ns, req }); prevUp = best.ns; prevBass = bass;
    }
    return out;
  }
  // ───── inversiones para un bajo más fluido
  function smoothBass(C, key) {
    const out = clone(C);
    for (let i = 1; i < out.length - 1; i++) {
      const c = out[i]; if (c.pb || c.inv || /sus/.test(c.q) || fam(c.q) === 'dim' || c.b >= 8) continue;
      const p = T.resolve(out[i - 1], key), n = T.resolve(out[i + 1], key), r = T.resolve(c, key);
      const leap = x => { const d = md(x - p.bass.pc); return Math.min(d, 12 - d); };
      if (leap(r.r) <= 4) continue;
      for (let k = 1; k <= Math.min(2, r.tones.length - 1); k++) { const b = r.tones[k].pc; const dn = md(n.bass.pc - b), dd = Math.min(dn, 12 - dn); if (leap(b) <= 2 && dd <= 2) { out[i] = mark({ ...c, inv: k }, 'inv'); break; } }
    }
    return out;
  }
  // ───── validación
  function validate(prog, o) {
    const issues = [], C = prog.chords, key = prog.key;
    C.forEach((c, i) => { try { T.parseDeg(c.d); } catch (e) { issues.push({ lvl: 'error', i, msg: 'Grado inválido ' + c.d }); } if (!Q[c.q]) issues.push({ lvl: 'error', i, msg: 'Calidad desconocida ' + c.q }); if (!(c.b > 0)) issues.push({ lvl: 'error', i, msg: 'Duración inválida' }); });
    if (issues.length) return { ok: false, issues };
    if (o && o.bars && total(C) !== o.bars * 4) issues.push({ lvl: 'error', msg: `Duración total ${total(C) / 4} compases, se pidieron ${o.bars}` });
    if (o && o.res && o.res !== 'auto' && !endsAs(C, o.res, key)) issues.push({ lvl: 'error', msg: 'La cadencia final no es ' + RES[o.res] });
    const vamp = (prog.meta && prog.meta.molds || []).some(id => { const m = MOLDS.find(x => x.id === id); return m && m.tech.some(t => ['blues', 'vamp', 'montuno', 'Coltrane', 'modulación'].includes(t)); });
    C.forEach((c, i) => {
      const A = E.analyze(c, key, C[i - 1], C[i + 1]); const fromDoc = c.src && c.src.k === 'molde';
      if (isDom(c) && C[i + 1] && !vamp && !fromDoc) { const d = md(sem(C[i + 1]) - sem(c)); if (![5, 11, 0].includes(d) && !(d === 2 && sem(c) === 7)) issues.push({ lvl: 'aviso', i, msg: T.chordName(c, key, 'es') + ' no resuelve como dominante' }); }
      if (A.kind === 'chrom' && !fromDoc) issues.push({ lvl: 'aviso', i, msg: T.chordName(c, key, 'es') + ' es cromático sin función clara' });
    });
    return { ok: !issues.some(x => x.lvl === 'error'), issues };
  }
  // ───── generación
  function generate(o) {
    o = { key: { t: 0, m: 'maj' }, genre: 'neo', mood: '', cx: 2, bars: 8, bpm: 90, res: 'auto', seed: Date.now() % 100000, ...o };
    let best = null;
    for (let a = 0; a < 16; a++) {
      const R = rng(o.seed * 31 + a * 7919 + 1), meta = { molds: [], tx: [] };
      const m = o.mold ? MOLDS.find(x => x.id === o.mold) : pickMold(o, R); if (!m) break; meta.molds.push(m.id);
      let C = moldChords(m, o.key);
      C = fitBars(C, o.bars * 4, R, o.key, o, meta);
      const nT = o.cx === 1 ? 0 : o.cx === 2 ? 1 : 2 + (R() < .5 ? 1 : 0), keys = Object.keys(TF).filter(k => !(k === 'lyd' && !['jazz', 'neo', 'bossa', 'rnb'].includes(o.genre))).sort(() => R() - .5);
      for (const k of keys) { if (meta.tx.length >= nT) break; const before = clone(C); if (TF[k](C, o.key, R)) { const v = validate({ key: o.key, chords: C, meta }, null); if (v.issues.length > validate({ key: o.key, chords: before, meta }, null).issues.length) C = before; else meta.tx.push(k); } }
      C = applyCadence(C, o.res, o.key, o.bars * 4); if (o.res !== 'auto' && !endsAs(C, o.res, o.key) && o.res !== 'abierta') continue;
      C = colorize(C, o.genre, o.cx, false);
      C = mergeSame(C);
      if (o.cx >= 2) C = smoothBass(C, o.key);
      // la tónica de los modos mayores con molde menor y viceversa ya se filtró; ajustar a total exacto
      const diff = o.bars * 4 - total(C); if (diff) C[C.length - 1] = { ...C[C.length - 1], b: C[C.length - 1].b + diff };
      if (C[C.length - 1].b <= 0) continue;
      meta.molds = [...new Set(C.map(c => c.src && c.src.mold).filter(Boolean))];
      const prog = { key: { ...o.key }, bpm: o.bpm, genre: o.genre, mood: o.mood || m.emo, cx: o.cx, bars: o.bars, res: o.res, chords: C, meta: { ...meta, seed: o.seed, attempt: a } };
      const v = validate(prog, o); prog.valid = v;
      if (v.ok && !v.issues.length) return prog;
      if (v.ok && (!best || v.issues.length < best.valid.issues.length)) best = prog;
    }
    if (!best && !o.anyMode && !o.mold && !['maj', 'min'].includes(o.key.m)) return generate({ ...o, anyMode: true });
    return best;
  }
  function ideas(o, n) { const out = [], seen = new Set(); for (let k = 0; out.length < n && k < n * 6; k++) { const p = generate({ ...o, seed: (o.seed || 1) + k * 101 }); if (p && !seen.has(p.meta.molds.join('+') + p.meta.tx.join())) { seen.add(p.meta.molds.join('+') + p.meta.tx.join()); out.push(p); } } return out; }
  // ───── alternativas para un acorde (respetan anterior y siguiente)
  function alternatives(prog, i, lang) {
    const key = prog.key, C = prog.chords, c = C[i], p = C[i - 1], n = C[i + 1], maj = famOfMode(key.m) === 'maj', out = [], cn = x => T.chordName(x, key, lang || 'es');
    const pcs = x => T.chordPcs(x, key), com = (a, b) => pcs(a).filter(x => pcs(b).includes(x)).length;
    const push = (cat, label, chords, why) => { const k = chords.map(x => x.d + x.q + (x.inv || '')).join(); if (chords.length === 1 && chords[0].d === c.d && chords[0].q === c.q && (chords[0].inv || 0) === (c.inv || 0)) return; if (out.some(o => o.k === k)) return; out.push({ cat, label, chords: chords.map(x => ({ ...x, b: x.b || c.b, src: { k: 'usuario', alt: cat } })), why, k }); };
    const D = T.diatonic(key.m, true);
    // más suave: diatónico con más notas comunes y bajo cercano
    const soft = D.map(x => ({ d: x.d, q: x.q })).filter(x => x.d !== c.d && fam(x.q) !== 'dim').map(x => ({ x, s: com(x, c) * 2 + (p ? com(x, p) : 0) + (n ? com(x, n) : 0) })).sort((a, b) => b.s - a.s);
    if (soft[0]) push('suave', 'Más suave', [soft[0].x], `${cn(soft[0].x)} comparte ${com(soft[0].x, c)} notas con ${cn(c)}${p ? ' y fluye desde ' + cn(p) : ''}: cambia el color sin romper la línea.`);
    const r = T.resolve(c, key); if (p && r.tones.length >= 3 && !/sus/.test(c.q)) { const pb = T.resolve(p, key).bass.pc; for (let k = 1; k < Math.min(3, r.tones.length); k++) { const d = md(r.tones[k].pc - pb); if (Math.min(d, 12 - d) <= 2 && (c.inv || 0) !== k) { push('suave', 'Inversión', [{ ...c, inv: k }], `Con ${T.noteName(r.tones[k], 'es')} en el bajo, el bajo pasa por grados desde ${cn(p)}.`); break; } } }
    // más jazzy
    if (isDom(c) && n && md(sem(n) - sem(c)) === 5) { const h = c.b / 2; if (h >= 1) push('jazzy', 'ii–V', [{ d: T.shiftDeg(c.d, 4, 7), q: fam(n.q) === 'min' ? 'm7b5' : 'm7', b: h }, { ...c, b: h }], `Anteponer su ii convierte ${cn(c)} en un ii–V hacia ${cn(n)} (Levine p. 16).`);
      push('jazzy', 'Sustituto tritonal', [{ d: T.shiftDeg(c.d, 4, 6), q: '7' }], `${cn({ d: T.shiftDeg(c.d, 4, 6), q: '7' })} comparte el trítono con ${cn(c)} y llega a ${cn(n)} por semitono en el bajo (Levine p. 37).`); }
    const UP = { maj: 'maj9', maj7: 'maj9', '6': '69', m: 'm9', m7: 'm9', m9: 'm11', '7': '13', '9': '13', maj9: '69' }; if (UP[c.q]) push('jazzy', 'Con tensiones', [{ ...c, q: UP[c.q] }], `${cn({ ...c, q: UP[c.q] })}: misma función, más color (${E.note({ key, chords: [{ ...c, q: UP[c.q] }] }, 0).text.split('. ').slice(-1)[0].replace(/\.$/, '').toLowerCase()}).`);
    // más oscura: intercambio modal
    const s = sem(c), f = fam(c.q);
    if (maj) { const DK = { 5: { d: 'iv', q: 'm6', w: 'la 3ª baja medio tono (préstamo del menor: IV→iv)' }, 0: { d: 'i', q: 'm7', w: 'la tónica se vuelve menor: cambio brusco de luz' }, 9: { d: 'bVI', q: 'maj7', w: 'bVI prestado: más cálido y épico que el vi' }, 2: { d: 'ii', q: 'm7b5', w: 'iiø prestado: prepara con sombra' }, 7: { d: 'v', q: 'm7', w: 'v menor: dominante sin sensible, más modal' }, 4: { d: 'bIII', q: 'maj7', w: 'bIII prestado: color de rock y soul' } }[s];
      if (DK) push('oscura', 'Más oscura', [{ d: DK.d, q: DK.q }], `${cn({ d: DK.d, q: DK.q })}: ${DK.w}${n ? '; sigue llevando a ' + cn(n) : ''}.`); }
    else { const DK = { 0: { d: 'i', q: 'mmaj7', w: 'la 7ª mayor sobre el i suena a suspenso' }, 5: { d: 'iv', q: 'm6', w: 'iv con 6ª: dórico, profundo' }, 7: { d: 'V', q: '7b9', w: 'V7(b9): la b9 oscurece la llegada' }, 2: { d: 'bII', q: 'maj7', w: 'bII frigio: exótico y oscuro' }, 3: { d: 'bIII', q: 'maj7s5', w: 'bIII aumentado (menor melódica): misterio' }, 10: { d: 'bVII', q: '7', w: 'bVII7: empuje sin sensible' } }[s];
      if (DK) push('oscura', 'Más oscura', [{ d: DK.d, q: DK.q }], `${cn({ d: DK.d, q: DK.q })}: ${DK.w}.`); }
    // más tensión
    if (n && !isDom(c)) { const dd = T.shiftDeg(n.d, 4, 7), q = fam(n.q) === 'min' ? '7b9' : '7'; push('tension', 'Más tensión', [{ d: dd, q }], `${cn({ d: dd, q })} es el V7 de ${cn(n)}: en vez de llegar tranquilo, lo anuncia con su sensible.`);
      if (md(sem(n) - s) === 2 || c.b >= 4) { const h = c.b / 2; const dn = T.shiftDeg(n.d, 6, 11); if (h >= 1) push('tension', 'Disminuido de paso', [{ ...c, b: h }, { d: dn, q: 'dim7', b: h }], `${cn({ d: dn, q: 'dim7' })} sube medio tono hacia ${cn(n)}: tensión cromática breve (Levine p. 36).`); } }
    if (isDom(c) && !['7alt'].includes(c.q)) push('tension', 'Alterado', [{ ...c, q: '7alt' }], `${cn({ ...c, q: '7alt' })}: b9, #9 y b13 aumentan la tensión antes de ${n ? cn(n) : 'resolver'} (Levine p. 50).`);
    // otra resolución
    if (p && isDom(p) && md(s - sem(p)) === 5) { const opts = maj ? [{ d: 'vi', q: 'm7', w: 'cadencia engañosa: el V va al vi y la frase sigue' }, { d: 'bVI', q: 'maj7', w: 'engañosa al bVI: sorpresa cálida' }, { d: 'IV', q: 'maj7', w: 'evita la tónica y queda abierta' }] : [{ d: 'bVI', q: 'maj7', w: 'engañosa: el V va al bVI' }, { d: 'I', q: 'maj9', w: 'picardía: termina en mayor' }];
      for (const x of opts) if (x.d !== c.d) { push('resolucion', 'Otra resolución', [{ d: x.d, q: x.q }], `${cn(x)} después de ${cn(p)}: ${x.w}.`); break; } }
    else if (isDom(c) && n && sem(n) === 0 && maj) push('resolucion', 'Backdoor', [{ d: 'iv', q: 'm7', b: c.b / 2 }, { d: 'bVII', q: '7', b: c.b / 2 }], `Llegar a ${cn(n)} por la puerta de atrás (iv–bVII7), prestado del menor (Guía §2).`);
    else if (!n && s === 0) push('resolucion', 'Final abierto', [{ d: maj ? 'vi' : 'bVI', q: maj ? 'm9' : 'maj7' }], 'Terminar fuera de la tónica deja la frase abierta, ideal para un loop.');
    else if (/sus/.test(c.q) === false && isDom(c)) push('resolucion', 'Retrasar con sus', [{ ...c, q: '9sus', b: c.b / 2 }, { ...c, b: c.b / 2 }], `El sus retiene la tensión y la 3ª entra después (Levine p. 23).`);
    return out;
  }
  function transpose(prog, semis) { return { ...prog, key: { ...prog.key, t: md(prog.key.t + semis) } }; }
  function fromMold(id, key, o) { return generate({ ...(o || {}), key, mold: id, cx: (o && o.cx) || 2, res: 'auto' }); }
  return { generate, ideas, alternatives, validate, voicings, transpose, colorize, TX, RES, CX, TF, cadenceChords, startFn, endsAs, moldChords, candidates, total, rng, fromMold, KEYS };
});
