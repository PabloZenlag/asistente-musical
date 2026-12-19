const test = require('node:test'), assert = require('node:assert/strict'), T = require('../js/theory.js'), { MOLDS, KEYS } = require('../js/molds.js');
test('cada molde reproduce la progresión original del documento en su tonalidad', () => {
  for (const m of MOLDS) { const key = { t: KEYS[m.key], m: m.mode }; const got = m.p.map(s => T.chordName({ d: s[0], q: s[1], ...(s[4] || {}) }, key, 'en')).join(' '); assert.equal(got, m.chk || m.orig, m.id); }
});
test('fuentes: los del libro tienen página; ids únicos; datos completos', () => {
  const ids = new Set();
  for (const m of MOLDS) {
    assert.ok(!ids.has(m.id), 'id repetido ' + m.id); ids.add(m.id);
    assert.ok(['doc', 'guia', 'motor'].includes(m.kind)); assert.ok(m.src && m.src.doc);
    if (m.kind === 'doc') assert.match(m.src.ref, /^p\. \d+/, m.id);
    assert.ok(m.why && m.x && m.emo && m.st && m.tech.length, m.id);
    for (const s of m.p) { assert.ok(T.Q[s[1]], m.id + ' calidad ' + s[1]); assert.ok(s[2] > 0); }
  }
  assert.ok(MOLDS.filter(m => m.kind === 'doc').length >= 15); assert.ok(MOLDS.filter(m => m.kind === 'guia').length >= 20);
});
test('transportar un molde cambia la tonalidad pero no los grados', () => {
  const m = MOLDS.find(x => x.id === 'lv-tuneup'); assert.equal(m.p.map(s => T.chordName({ d: s[0], q: s[1] }, { t: 0, m: 'maj' }, 'en')).join(' '), 'Dm7 G7 Cmaj7 Cm7 F7 Bbmaj7 Bbm7 Eb7 Abmaj7');
});
