const test = require('node:test'), assert = require('node:assert/strict');
const S = require('../js/sections.js'), G = require('../js/engine.js'), T = require('../js/theory.js');
test('orden de partes sugerido y presets por sección', () => {
  assert.equal(S.next([]), 'I'); assert.equal(S.next(['I']), 'B'); assert.equal(S.next(['I', 'B']), 'PC');
  assert.equal(S.next(['I', 'B', 'PC', 'C', 'P', 'F']), 'C');
  assert.equal(S.preset('PC', { cx: 2 }).res, 'semi'); assert.equal(S.preset('I', {}).bars, 4);
});
test('cada sección empieza con la función que le corresponde la mayoría de las veces', () => {
  for (const [k, want] of [['B', 'T'], ['C', 'T'], ['PC', 'SD']]) {
    let ok = 0, n = 0;
    for (let seed = 1; seed <= 40; seed++) { const o = S.preset(k, { key: { t: 0, m: 'maj' }, genre: 'soul', cx: 2, seed }); const p = G.generate(o); n++;
      const f = p.chords[0], x = T.degSemi(f.d), fq = T.Q[f.q].f; const fn = x === 0 || (x === 9 && fq === 'min') ? 'T' : (x === 7 ? 'D' : 'SD'); if (fn === want) ok++; }
    assert.ok(ok / n >= 0.6, k + ' empieza bien solo ' + ok + '/' + n);
  }
});
test('el pre-coro termina abierto (en el V) para preparar el coro', () => {
  for (let seed = 1; seed <= 20; seed++) { const p = G.generate(S.preset('PC', { key: { t: 7, m: 'maj' }, genre: 'gospel', cx: 2, seed })); assert.ok(G.endsAs(p.chords, 'semi', p.key)); }
});
test('conexión entre partes: un V que resuelve se explica como llegada', () => {
  const key = { t: 0, m: 'maj' };
  assert.match(S.connect({ d: 'V', q: '7' }, { d: 'I', q: 'maj7' }, key, 'es', 'Pre-coro'), /resuelve en Domaj7/);
  assert.match(S.connect({ d: 'I', q: 'maj7' }, { d: 'ii', q: 'm7' }, key, 'en'), /grado conjunto/);
});
test('variación del verso con un solo acorde distinto', () => {
  const p = G.generate({ key: { t: 0, m: 'maj' }, genre: 'neo', cx: 2, bars: 8, seed: 4 }); const v = S.oneChange(p, (q, i) => G.alternatives(q, i), () => .3);
  assert.ok(v); const diff = v.chords.filter((c, i) => c.d !== p.chords[i].d || c.q !== p.chords[i].q).length; assert.equal(diff, 1);
  assert.equal(G.total(v.chords), G.total(p.chords));
});
