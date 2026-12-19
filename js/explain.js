/* Asistente Musical · explicaciones: análisis funcional de cada acorde en su contexto (anterior y siguiente),
   notas comunes, conducción de voces y una nota breve que no se repite. Módulo puro. */
(function (root, f) { const m = f(root.AMX && root.AMX.T || (typeof require === 'function' ? require('./theory.js') : null)); if (typeof module === 'object' && module.exports) module.exports = m; else (root.AMX = root.AMX || {}).E = m; })(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';
  const { md, Q, MODES } = T;
  const fam = q => Q[q].f;
  const PAR = { maj: 'min', mix: 'min', lyd: 'min', min: 'maj', harm: 'maj', mel: 'maj', dor: 'maj', phr: 'maj' };
  // Los textos de los moldes nombran notas en la tonalidad del documento (p. ej. "C7: V7 del IV" en Do).
  // txText las lleva a la tonalidad actual y al idioma elegido (Do/Re… o C/D…).
  const LPC0 = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const moldsMod = () => (typeof self !== 'undefined' && self.AMX && self.AMX.M) || (typeof require === 'function' ? require('./molds.js') : null);
  function keyPc(name) { const m = /^([A-G])(#|b)?/.exec(name || ''); return m ? md(LPC0[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)) : 0; }
  function txText(s, fromKey, key, lang) {
    if (!s) return ''; const d = md(key.t - keyPc(fromKey)), keep = [], LI = 'CDEFGAB';
    const dl = T.tonicLi(key.t, key.m) - LI.indexOf(String(fromKey)[0]); // misma distancia de letras: una 3ª sigue escrita como 3ª
    const nm = (L, acc, chord) => { const pc = md(LPC0[L] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + d); let sp = T.spell(pc, LI.indexOf(L) + dl); if (Math.abs(sp.acc) >= 2) sp = T.spell(pc, sp.li + (sp.acc > 0 ? 1 : -1)); const sh = chord && T.oddShift ? T.oddShift(sp, key) : 0; if (sh) sp = T.spell(pc, sp.li + sh); return T.noteName(sp, lang); };
    s = s.replace(/posiciones A y B|a la A\b/g, m => { keep.push(m); return '\u0001' + (keep.length - 1) + '\u0002'; });
    s = s.replace(/(^|[^A-Za-zÀ-ÿ#\u0001])([A-G])(#|b)?(?=($|[^A-Za-zÀ-ÿ]|m(?=$|[^A-Za-zÀ-ÿ])|maj|sus|dim|alt|aug|add))(?=([0-9mø°+-]|maj|sus|dim|alt|aug|add)?)/g,
      (all, pre, L, acc, x, suf) => pre + nm(L, acc, !!suf));
    return s.replace(/\u0001(\d+)\u0002/g, (a, k) => keep[+k]);
  }
  function moldText(s, moldId, key, lang) { const M = moldsMod(), m = M && M.MOLDS.find(x => x.id === moldId); return m ? txText(s, m.key, key, lang) : (s || ''); }
  function diatSet(mode) { const L = T.diatonic(mode, true); return L.map(x => ({ semi: x.semi, f: fam(x.q), q: x.q })); }
  // ¿El acorde pertenece al campo armónico? (tríada mayor sobre un dominante cuenta; sus = dominante)
  function inMode(ch, key, mode) {
    const s = T.degSemi(ch.d), f = fam(ch.q); const fams = [mode]; if (MODES[mode].fam === 'min') fams.push('harm', 'mel');
    for (const m of fams) for (const x of diatSet(m)) if (x.semi === s) { if (x.f === f) return m; if (f === 'maj' && x.f === 'dom' && ['maj', '6', '69', 'add9'].includes(ch.q)) return m; if (f === 'dom' && x.f === 'maj' && /sus/.test(ch.q)) return m; if (f === 'min' && x.f === 'min') return m; }
    return null;
  }
  const FN = {
    maj: { 0: 'T', 2: 'SD', 4: 'T', 5: 'SD', 7: 'D', 9: 'T', 11: 'D' },
    min: { 0: 'T', 2: 'SD', 3: 'T', 5: 'SD', 7: 'D', 8: 'SD', 10: 'D', 11: 'D' }
  };
  const FNN = { T: 'tónica', SD: 'subdominante', D: 'dominante', X: 'color' };
  function analyze(ch, key, prev, next) {
    const r = T.resolve(ch, key), f = fam(ch.q), s = T.degSemi(ch.d), fm = MODES[key.m].fam;
    const nx = next ? T.resolve(next, key) : null, rn = d => T.roman({ d, q: next.q }, key).replace(/[^ivIV#b°ø]/g, '');
    const toNext = nx ? md(nx.r - r.r) : null;
    const tonicNext = next && T.degSemi(next.d) === 0;
    const isSus = /sus/.test(ch.q);
    const diat = inMode(ch, key, key.m);
    // Dominante que cae una 5ª
    if (f === 'dom' && nx && toNext === 5) {
      if (s === 7 && tonicNext) return { fn: 'D', kind: isSus ? 'vsus' : 'v', role: isSus ? 'V sus' : 'V7', target: next };
      return { fn: 'D', kind: 'sec', role: 'V7/' + rn(next.d), target: next };
    }
    if (f === 'dom' && nx && toNext === 11 && fam(next.q) !== 'dim') return { fn: 'D', kind: 'sub', role: 'subV7/' + rn(next.d), target: next };
    if (f === 'dim' && nx && toNext === 1) return { fn: 'D', kind: 'pass', role: 'vii°7/' + rn(next.d), target: next };
    if (f === 'dim' && nx && toNext === 11) return { fn: 'D', kind: 'passdn', role: '°7 de paso', target: next };
    if ((f === 'min' || f === 'hdim') && next && fam(next.q) === 'dom' && toNext === 5 && !(diat && s === 2 && T.degSemi(next.d) === 7)) {
      if (!diat) return { fn: 'SD', kind: 'iiof', role: 'ii de ' + T.roman(next, key), target: next };
    }
    if (diat) {
      const fn = (FN[fm] || FN.maj)[s] || 'T';
      if (f === 'dom' && s !== 7 && !(fm === 'min' && s === 10)) return { fn: 'X', kind: 'bluesdom', role: T.roman(ch, key), target: null };
      return { fn, kind: diat === key.m ? 'diat' : 'diatvar', role: T.roman(ch, key), mode: diat };
    }
    if (inMode(ch, key, PAR[key.m])) return { fn: (FN[PAR[key.m] === 'maj' ? 'maj' : 'min'] || {})[s] || 'SD', kind: 'borrow', role: T.roman(ch, key) + ' prestado', from: PAR[key.m] };
    if (f === 'dom') return { fn: 'D', kind: 'chromdom', role: T.roman(ch, key) };
    return { fn: 'X', kind: 'chrom', role: T.roman(ch, key) };
  }
  // ───── texto
  const nm = (sp, L) => T.noteName(sp, L);
  const names = (L, lang) => L.map(t => nm(t, lang)).join('-');
  function motion(a, b) {
    const d = md(b - a); return ({ 0: 'mantiene la raíz', 1: 'sube medio tono', 2: 'sube un tono', 3: 'sube una 3ª menor', 4: 'sube una 3ª mayor', 5: 'cae una 5ª (el movimiento más firme)', 6: 'salta un trítono', 7: 'sube una 5ª', 8: 'baja una 3ª mayor', 9: 'baja una 3ª menor', 10: 'baja un tono', 11: 'baja medio tono' })[d];
  }
  const COLOR = {
    maj9: 'la 9ª le da aire', '69': 'el 6/9 suena cálido y estable', maj7s11: 'la #11 lo vuelve lidio: brillo flotante', m9: 'la 9ª lo suaviza', m11: 'la 11ª lo abre (sonido So What)', m6: 'la 6ª mayor le da un tono nostálgico', mmaj7: 'la 7ª mayor sobre menor suena a suspenso',
    '13': 'la 13ª lo hace más rico sin endurecerlo', '7b9': 'la b9 aumenta la tensión hacia un destino menor', '7s9': 'la #9 choca con la 3ª: tensión con sabor blues', '7alt': 'alterado (b9, #9, b13): máxima tensión antes de resolver', '7s11': 'la #11 lo vuelve lidio dominante', '7b13': 'la b13 lo oscurece',
    '9sus': 'sin 3ª: la tensión queda suspendida', '7sus': 'sin 3ª: suspende la tensión', '13sus': 'sus con 13ª: amplio, sin resolver aún', susb9: 'frigio: oscuro y ambiguo', m7b5: 'semidisminuido: preparación oscura', dim7: 'disminuido: puro movimiento, pide seguir', aug: 'aumentado: inestable, empuja'
  };
  const DEGT = {
    maj: { 0: ['Establece la tonalidad.', 'Vuelve a la tónica: reposo.'], 2: ['Subdominante suave: se aleja sin tensión.'], 4: ['Tónica débil: color suave y algo melancólico.'], 5: ['Subdominante: abre la frase.'], 7: ['Dominante: pide volver al I.'], 9: ['Relativo menor: trae melancolía.'], 11: ['Sensible: tensión dominante sin raíz.'] },
    min: { 0: ['Establece la tonalidad menor.', 'Vuelve al i: reposo oscuro.'], 2: ['iiø: prepara con sombra.'], 3: ['Relativo mayor: un momento de luz.'], 5: ['iv: hondura.'], 7: ['Dominante: pide volver al i.'], 8: ['bVI: calidez épica.'], 10: ['bVII: empuje sin sensible.'], 11: ['Sensible: tensión.'] }
  };
  function note(prog, i, lang) {
    lang = lang || 'es'; const key = prog.key, C = prog.chords, ch = C[i], prev = C[i - 1], next = C[i + 1];
    const r = T.resolve(ch, key), A = analyze(ch, key, prev, next), cn = x => T.chordName(x, key, lang), parts = [];
    const fm = MODES[key.m].fam, s = T.degSemi(ch.d);
    // 1) papel
    let role = '';
    if (A.kind === 'v' || A.kind === 'vsus') role = A.kind === 'vsus' ? `Dominante suspendido: lleva a ${cn(next)} sin la fricción de la 3ª.` : `Dominante: su trítono ${trit(r, lang)} se resuelve en ${cn(next)}.`;
    else if (A.kind === 'sec') role = `Dominante secundaria: es el V7 de ${cn(next)} y lo anuncia con su sensible ${nm(r.tones[1], lang)}.`;
    else if (A.kind === 'sub') role = `Sustituto tritonal: hace de dominante de ${cn(next)} y llega por semitono en el bajo.`;
    else if (A.kind === 'pass') role = `Disminuido de paso: sube por semitono hacia ${cn(next)} (funciona como un V7(b9) sin raíz).`;
    else if (A.kind === 'passdn') role = `Disminuido de paso que baja medio tono hacia ${cn(next)}.`;
    else if (A.kind === 'iiof') role = `ii relativo de ${cn(next)}: arma un ii–V hacia ${T.chordName(A.target, key, lang)} aunque esté fuera de la tonalidad.`;
    else if (A.kind === 'borrow') role = `Prestado del ${A.from === 'min' ? 'menor' : 'mayor'} paralelo: cambia la luz de la frase${borrowNote(ch, key, lang)}.`;
    else if (A.kind === 'bluesdom') role = `Dominante de color (lenguaje blues): no busca resolver, se queda sonando.`;
    else if (A.kind === 'chromdom') role = next ? `Dominante cromático: crea una sorpresa antes de ${cn(next)}.` : 'Dominante cromático: deja la frase en el aire.';
    else if (A.kind === 'chrom') role = 'Acorde cromático: sale del campo armónico para cambiar el color.';
    else {
      const t = (DEGT[fm] || DEGT.maj)[s]; role = t ? (s === 0 ? (i === 0 ? t[0] : (t[1] || t[0])) : t[0]) : 'Parte del campo armónico.';
      if (A.kind === 'diatvar') role = role.replace(/\.$/, '') + ` (de la menor ${A.mode === 'harm' ? 'armónica' : 'melódica'}).`;
    }
    if (ch.src && ch.src.note) { const nt = moldText(ch.src.note, ch.src.mold, key, lang); role = nt.replace(/\.$/, '') + '. ' + (A.kind === 'diat' && nt.length > 40 ? '' : role); }
    parts.push(role.trim());
    // 2) relación con el anterior
    if (prev) {
      const p = T.resolve(prev, key), com = r.tones.filter(t => p.tones.some(u => u.pc === t.pc));
      if (prev.d === ch.d && prev.q === ch.q && (prev.inv || 0) === (ch.inv || 0)) parts.push('Se sostiene el mismo acorde: el ritmo manda.');
      else {
        const gt = guide(p, r, prev, ch, lang, key);
        if (gt) parts.push(gt);
        else if (com.length >= 2) parts.push(`Comparte ${names(com, lang)} con ${cn(prev)}: por eso entra suave.`);
        else if (com.length === 1) parts.push(`Solo ${nm(com[0], lang)} queda de ${cn(prev)}: cambio de color notorio.`);
        else parts.push(`No comparte notas con ${cn(prev)}: contraste fuerte (la raíz ${motion(p.r, r.r)}).`);
        const bm = md(r.bass.pc - p.bass.pc); if ((ch.inv || prev.inv) && (bm === 1 || bm === 2 || bm === 10 || bm === 11)) parts.push(`El bajo ${nm(p.bass, lang)}→${nm(r.bass, lang)} camina por grados gracias a la inversión.`);
      }
    } else if (s !== 0) parts.push('Empezar fuera de la tónica crea expectativa.');
    // 3) hacia dónde va (solo si no se dijo)
    if (next && !['v', 'vsus', 'sec', 'sub', 'pass', 'passdn', 'iiof'].includes(A.kind)) {
      const n = T.resolve(next, key), d = md(n.r - r.r);
      if (d === 5 && fam(next.q) === 'dom') parts.push(`Prepara ${cn(next)}: la raíz cae una 5ª.`);
      else if (!prev && d === 0) { } else if (i === C.length - 2 && T.degSemi(next.d) === 0) parts.push(`Lleva al final en ${cn(next)} (la raíz ${motion(r.r, n.r)}).`);
    }
    if (!next) parts.push(endNote(ch, key, prev));
    // 4) color
    if (COLOR[ch.q]) parts.push(cap(COLOR[ch.q]) + '.');
    const all = parts.filter(Boolean).join(' ');
    return { fn: A.fn, fnName: FNN[A.fn], role: A.role, kind: A.kind, short: parts[0], text: all };
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function trit(r, lang) { const t3 = r.tones.find(t => md(t.pc - r.r) === 4), t7 = r.tones.find(t => md(t.pc - r.r) === 10); return t3 && t7 ? `(${T.noteName(t3, lang)}–${T.noteName(t7, lang)})` : ''; }
  function guide(p, r, prev, ch, lang, key) {
    const p7 = p.tones.find(t => [10, 11].includes(md(t.pc - p.r))), c3 = r.tones.find(t => [3, 4].includes(md(t.pc - r.r)));
    if (!p7 || !c3) return ''; const d = md(p7.pc - c3.pc); if (d === 1 || d === 2) return `La 7ª de ${T.chordName(prev, key, lang)} (${T.noteName(p7, lang)}) baja ${d === 1 ? 'medio tono' : 'un tono'} a ${T.noteName(c3, lang)}, la 3ª: conducción de voces clásica.`;
    if (d === 0) return `${T.noteName(p7, lang)} (7ª del anterior) se queda como 3ª: nota común que une los acordes.`;
    return '';
  }
  function borrowNote(ch, key, lang) {
    const r = T.resolve(ch, key); const s = T.degSemi(ch.d);
    if (MODES[key.m].fam === 'maj') { const dark = r.tones.filter(t => [3, 8, 10].includes(md(t.pc - key.t))); if (dark.length) return ` (${dark.map(t => T.noteName(t, lang)).join(', ')} viene${dark.length > 1 ? 'n' : ''} del modo menor)`; }
    else { const light = r.tones.filter(t => [4, 9, 11].includes(md(t.pc - key.t))); if (light.length && s !== 7) return ` (${light.map(t => T.noteName(t, lang)).join(', ')} viene${light.length > 1 ? 'n' : ''} del modo mayor)`; }
    return '';
  }
  function endNote(ch, key, prev) {
    const s = T.degSemi(ch.d), f = fam(ch.q);
    if (s === 0) return 'Cierra en la tónica: la frase termina.';
    if (f === 'dom' && s === 7) return 'Termina en el V: queda abierta y pide volver al principio.';
    if (s === 9 || s === 8) return 'Termina fuera de la tónica: final engañoso, deja expectativa.';
    return 'Termina abierta: ideal para repetir en loop.';
  }
  // Consejos para componer encima (de tu Guía de estilos) y escala principal.
  const STIP = {
    blues: 'Pentatónica menor + b5 sobre todos los acordes; frases A–A–B (pregunta, la repites, respondes). Deja silencios.',
    jazz: 'Apunta a la 3ª y la 7ª de cada acorde; un motivo de 3 a 5 notas que vas moviendo por los acordes.',
    soul: 'Termina las frases del verso en la 3ª o la 5ª; en el coro ataca la nota más aguda y cae en la tónica o la 9ª.',
    neo: 'Frases cortas y relajadas, detrás del tiempo; termina en la 9ª o la 3ª para que suene cálido.',
    rnb: 'Verso casi hablado y coro con la nota más aguda; en el pre-coro, cambia a 2 acordes por compás.',
    hiphop: 'Un motivo corto que se repite en el loop; deja aire para la voz.',
    funk: 'El tiempo 1 es sagrado: riffs cortos en semicorcheas, mucho silencio entre golpes.',
    gospel: 'Melodía por grados conjuntos que sube con el bajo; para el clímax, modula medio tono arriba.',
    reggae: 'Voz relajada; el bajo hace su propia melodía y entra después de la voz (en el 2 o el 3).',
    bossa: 'Notas largas desfasadas del 1, contra el ritmo sincopado; cierra en la 9ª o la 6ª.',
    latin: 'Que la melodía caiga en la clave; un montuno repetido en la mano derecha.'
  };
  function scaleTip(prog, lang) {
    const k = prog.key, tn = T.noteName(T.spell(k.t, T.tonicLi(k.t, k.m)), lang);
    if (prog.genre === 'blues') return `${tn} pentatónica menor + b5 (escala de blues)`;
    return `${tn} ${MODES[k.m].n.toLowerCase()}` + (MODES[k.m].fam === 'maj' ? ' (o su pentatónica mayor)' : ' (o su pentatónica menor)');
  }
  return { analyze, note, STIP, scaleTip, inMode, motion, txText, moldText };
});
