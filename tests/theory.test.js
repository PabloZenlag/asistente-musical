const test = require('node:test'), assert = require('node:assert/strict'), T = require('../js/theory.js');
const C = { t: 0, m: 'maj' }, en = (c, k) => T.chordName(c, k || C, 'en'), notes = (c, k) => T.resolve(c, k || C).tones.map(t => T.noteName(t, 'en')).join(' ');
test('notas de los acordes (deletreo correcto)', () => {
  assert.equal(notes({ d: 'I', q: 'maj7' }), 'C E G B');
  assert.equal(notes({ d: 'ii', q: 'm7b5' }), 'D F Ab C');
  assert.equal(notes({ d: 'bII', q: '7' }), 'Db F Ab Cb');
  assert.equal(notes({ d: '#IV', q: 'dim7' }), 'F# A C Eb');
  assert.equal(notes({ d: 'V', q: '13' }), 'G B D F A E');
  assert.equal(notes({ d: 'I', q: 'maj7' }, { t: 3, m: 'maj' }), 'Eb G Bb D');
  assert.equal(notes({ d: 'V', q: '7' }, { t: 2, m: 'maj' }), 'A C# E G');
  assert.equal(notes({ d: 'V', q: '7alt' }), 'G B F A# Eb');
});
test('intervalos coinciden con las calidades de la app', () => {
  assert.deepEqual(T.Q.m11.i, [0, 3, 7, 10, 14, 17]); assert.deepEqual(T.Q['13'].i, [0, 4, 7, 10, 14, 21]); assert.deepEqual(T.Q.dim7.i, [0, 3, 6, 9]); assert.deepEqual(T.Q['9sus'].i, [0, 5, 7, 10, 14]);
});
test('inversiones: el bajo es la nota del acorde que corresponde', () => {
  assert.equal(en({ d: 'I', q: 'maj', inv: 1 }), 'C/E'); assert.equal(en({ d: 'I', q: 'maj', inv: 2 }), 'C/G');
  assert.equal(en({ d: 'III', q: '7', inv: 2 }), 'E7/B'); assert.equal(en({ d: 'V', q: '7', inv: 3 }), 'G7/F');
  assert.equal(en({ d: 'bII', q: 'maj', pb: 'I' }, { t: 4, m: 'phr' }), 'F/E');
  assert.equal(T.resolve({ d: 'I', q: 'maj7', inv: 1 }, C).bass.pc, 4);
});
test('transposición: los grados se mantienen y el deletreo sigue a la tonalidad', () => {
  const P = [{ d: 'ii', q: 'm7' }, { d: 'V', q: '7' }, { d: 'I', q: 'maj7' }];
  assert.equal(P.map(c => en(c, { t: 3, m: 'maj' })).join(' '), 'Fm7 Bb7 Ebmaj7');
  assert.equal(P.map(c => en(c, { t: 6, m: 'maj' })).join(' '), 'Abm7 Db7 Gbmaj7');
  assert.equal(P.map(c => en(c, { t: 11, m: 'maj' })).join(' '), 'C#m7 F#7 Bmaj7');
  assert.equal(en({ d: 'bVI', q: 'maj7' }, { t: 9, m: 'min' }), 'Fmaj7');
});
test('grados romanos y lectura de cifrados', () => {
  assert.equal(T.roman({ d: 'ii', q: 'm7b5' }, C), 'iiø7'); assert.equal(T.roman({ d: 'bVII', q: '9' }, C), 'bVII9'); assert.equal(T.roman({ d: 'V', q: '7', inv: 1 }, C), 'V7/3ª');
  assert.deepEqual(T.fromSymbol('E7/B', C), { d: 'III', q: '7', b: 4, inv: 2 });
  assert.deepEqual(T.fromSymbol('Sib7', { t: 2, m: 'maj' }), { d: 'bVI', q: '7', b: 4, inv: 0 });
  assert.equal(T.parseChord('Do#m7(b5)').q, 'm7b5'); assert.equal(T.parseChord('Dm9').r, 2); assert.equal(T.parseChord('Xyz'), null);
  assert.equal(T.shiftDeg('V', 4, 6), 'bII');
});
test('campo armónico de los modos', () => {
  assert.equal(T.diatonic('maj').map(x => x.q).join(' '), 'maj7 m7 m7 maj7 7 m7 m7b5');
  assert.equal(T.diatonic('harm').map(x => x.q).join(' '), 'mmaj7 m7b5 maj7s5 m7 7 maj7 dim7');
  assert.equal(T.diatonic('dor').map(x => x.d).join(' '), 'I II bIII IV V VI bVII');
});
