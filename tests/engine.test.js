const test = require('node:test'), assert = require('node:assert/strict'), G = require('../js/engine.js'), T = require('../js/theory.js');
const GEN = ['jazz', 'bossa', 'soul', 'neo', 'rnb', 'gospel', 'funk', 'blues', 'hiphop', 'latin', 'reggae'];
test('genera progresiones válidas para todos los estilos, modos, complejidades y cadencias', () => {
  let n = 0;
  for (const genre of GEN) for (const m of ['maj', 'min', 'dor', 'mix']) for (const cx of [1, 2, 3]) for (const res of ['auto', 'autentica', 'plagal', 'enganosa', 'semi', 'abierta']) for (const bars of [4, 8, 12]) {
    const o = { key: { t: (n * 5) % 12, m }, genre, cx, res, bars, bpm: 90, seed: n + 3 }; n++;
    const p = G.generate(o); assert.ok(p, JSON.stringify(o));
    assert.equal(G.total(p.chords), bars * 4, 'compases ' + JSON.stringify(o));
    assert.ok(p.valid.ok, JSON.stringify(p.valid.issues) + JSON.stringify(o));
    if (res !== 'auto') assert.ok(G.endsAs(p.chords, res, p.key), 'cadencia ' + JSON.stringify(o));
    for (const c of p.chords) { assert.ok(T.Q[c.q]); T.resolve(c, p.key); }
  }
});
test('misma semilla = misma progresión', () => {
  const o = { key: { t: 7, m: 'maj' }, genre: 'neo', cx: 3, bars: 8, res: 'autentica', seed: 42 };
  assert.deepEqual(G.generate(o).chords.map(c => c.d + c.q + c.b), G.generate(o).chords.map(c => c.d + c.q + c.b));
});
test('reglas de transformación', () => {
  const key = { t: 0, m: 'maj' }, R = () => 0;
  let C = [{ d: 'I', q: 'maj7', b: 4 }, { d: 'vi', q: 'm7', b: 4 }];
  assert.ok(G.TF.secdom(C, key, R)); assert.equal(T.chordName(C[1], key, 'en'), 'E7(b9)'); // V7 del vi = E7
  C = [{ d: 'V', q: '7', b: 4 }, { d: 'I', q: 'maj7', b: 4 }]; assert.ok(G.TF.tri(C, key, R)); assert.equal(T.chordName(C[0], key, 'en'), 'Db7');
  C = [{ d: 'V', q: '7', b: 4 }, { d: 'I', q: 'maj7', b: 4 }]; assert.ok(G.TF.iiv(C, key, R)); assert.equal(C.map(c => T.chordName(c, key, 'en')).join(' '), 'Dm7 G7 Cmaj7');
  C = [{ d: 'I', q: 'maj', b: 4 }, { d: 'ii', q: 'm7', b: 4 }]; assert.ok(G.TF.dim(C, key, R)); assert.equal(T.chordName(C[1], key, 'en'), 'C#°7');
  C = [{ d: 'IV', q: 'maj7', b: 4 }, { d: 'I', q: 'maj7', b: 4 }]; assert.ok(G.TF.borrow(C, key, R)); assert.equal(C.map(c => T.chordName(c, key, 'en')).join(' '), 'Fmaj7 Fm6 Cmaj7');
  C = [{ d: 'I', q: '7', b: 16 }, { d: 'IV', q: '7', b: 4 }]; assert.equal(G.TF.iiv(C, key, R), false, 'no convierte el I7 del blues en ii–V');
});
test('validación detecta errores', () => {
  const key = { t: 0, m: 'maj' };
  assert.equal(G.validate({ key, chords: [{ d: 'X', q: 'maj', b: 4 }] }).ok, false);
  assert.equal(G.validate({ key, chords: [{ d: 'I', q: 'nada', b: 4 }] }).ok, false);
  assert.equal(G.validate({ key, chords: [{ d: 'I', q: 'maj', b: 4 }] }, { bars: 2 }).ok, false);
  const v = G.validate({ key, chords: [{ d: 'V', q: '7', b: 4, src: { k: 'motor' } }, { d: 'iii', q: 'm7', b: 4 }] }); assert.ok(v.issues.some(x => /no resuelve/.test(x.msg)));
});
test('alternativas con sentido respecto al anterior y al siguiente', () => {
  const key = { t: 0, m: 'maj' }, p = { key, chords: [{ d: 'I', q: 'maj7', b: 4 }, { d: 'vi', q: 'm7', b: 4 }, { d: 'ii', q: 'm7', b: 4 }, { d: 'V', q: '7', b: 4 }, { d: 'I', q: 'maj7', b: 8 }] };
  const A = G.alternatives(p, 3), cats = new Set(A.map(a => a.cat));
  for (const c of ['suave', 'jazzy', 'oscura', 'tension', 'resolucion']) assert.ok(cats.has(c), 'falta ' + c);
  const tri = A.find(a => a.label === 'Sustituto tritonal'); assert.equal(T.chordName(tri.chords[0], key, 'en'), 'Db7');
  const iiV = A.find(a => a.label === 'ii–V'); assert.equal(iiV.chords.map(c => T.chordName(c, key, 'en')).join(' '), 'Dm7 G7'); assert.equal(iiV.chords.reduce((a, c) => a + c.b, 0), 4);
  const dark = G.alternatives(p, 0).find(a => a.cat === 'oscura'); assert.ok(dark);
  const ten = G.alternatives(p, 1).find(a => a.cat === 'tension'); assert.equal(T.chordName(ten.chords[0], key, 'en'), 'A7(b9)'); // V7(b9) del ii (destino menor)
  for (let i = 0; i < p.chords.length; i++) for (const a of G.alternatives(p, i)) { assert.ok(a.why.length > 20); for (const c of a.chords) assert.ok(T.Q[c.q]); }
});
test('voicings: bajo según la inversión, 3ª y 7ª presentes, poco movimiento', () => {
  const key = { t: 0, m: 'maj' }, p = { key, chords: [{ d: 'ii', q: 'm7', b: 4 }, { d: 'V', q: '7', b: 4, inv: 1 }, { d: 'I', q: 'maj7', b: 4 }] }, V = G.voicings(p);
  assert.equal(V[1].bass % 12, 11); // G7/B
  p.chords.forEach((c, i) => { const r = T.resolve(c, key); const up = V[i].up.map(n => n % 12); assert.ok(up.includes(r.tones[1].pc), '3ª'); assert.ok(up.includes(r.tones[3].pc), '7ª'); });
  for (let i = 1; i < V.length; i++) { const mv = V[i].up.reduce((a, x) => a + Math.min(...V[i - 1].up.map(y => Math.abs(x - y))), 0); assert.ok(mv <= 6, 'movimiento ' + mv); }
});
