const test = require('node:test'), assert = require('node:assert/strict'), E = require('../js/explain.js'), G = require('../js/engine.js'), L = require('../js/library.js'), MIDI = require('../js/midi.js'), T = require('../js/theory.js');
test('explicaciones contextuales: notas comunes, conducción de voces y sin repetir', () => {
  const p = { key: { t: 0, m: 'maj' }, chords: [{ d: 'I', q: 'maj7' }, { d: 'iii', q: 'm7' }, { d: 'vi', q: 'm7' }, { d: 'IV', q: 'maj7' }, { d: 'ii', q: 'm7' }, { d: 'V', q: '7' }, { d: 'I', q: 'maj7' }] };
  const N = p.chords.map((c, i) => E.note(p, i, 'en'));
  assert.match(N[1].text, /E-G-B/); assert.match(N[5].text, /trítono \(B–F\)/); assert.match(N[6].text, /F\) baja medio tono a E/);
  assert.equal(new Set(N.map(n => n.text)).size, N.length);
  assert.equal(N[5].fn, 'D'); assert.equal(N[3].fn, 'SD'); assert.equal(N[0].fn, 'T');
});
test('análisis reconoce dominantes secundarias, sustitutos, disminuidos de paso y préstamos', () => {
  const k = { t: 0, m: 'maj' };
  assert.equal(E.analyze({ d: 'III', q: '7' }, k, null, { d: 'vi', q: 'm7' }).kind, 'sec');
  assert.equal(E.analyze({ d: 'bII', q: '7' }, k, null, { d: 'I', q: 'maj7' }).kind, 'sub');
  assert.equal(E.analyze({ d: '#I', q: 'dim7' }, k, null, { d: 'ii', q: 'm7' }).kind, 'pass');
  assert.equal(E.analyze({ d: 'iv', q: 'm6' }, k, null, { d: 'I', q: 'maj7' }).kind, 'borrow');
});
test('explicaciones de progresiones generadas no se repiten', () => {
  for (let s = 1; s < 40; s++) { const p = G.generate({ key: { t: s % 12, m: s % 2 ? 'maj' : 'min' }, genre: ['neo', 'jazz', 'gospel', 'bossa'][s % 4], cx: 1 + s % 3, bars: 8, res: 'autentica', seed: s });
    const N = p.chords.map((c, i) => E.note(p, i)); N.forEach(n => assert.ok(n.text.length > 15));
    for (let i = 1; i < N.length; i++) { const a = p.chords[i], b = p.chords[i - 1]; if (!(a.d === b.d && a.q === b.q)) assert.notEqual(N[i].text, N[i - 1].text); } }
});
test('biblioteca: guardar, historial, buscar, favoritos, estadísticas y preferencias', () => {
  const lib = L.create(L.memStore()); const p = G.generate({ key: { t: 2, m: 'maj' }, genre: 'neo', cx: 2, bars: 8, seed: 5 });
  const it = lib.save(p, { name: 'Balada para Ana', tags: ['balada'] }); assert.equal(lib.list().length, 1);
  lib.save({ ...p, chords: p.chords.slice(1) }, { id: it.id }); assert.equal(lib.get(it.id).hist.length, 1);
  lib.update(it.id, { fav: true, notes: 'puente lento' }); assert.equal(lib.search('', { fav: true }).length, 1);
  assert.equal(lib.search('ana balada').length, 1); assert.equal(lib.search('puente').length, 1); assert.equal(lib.search('zzz').length, 0);
  const sym = T.chordName(lib.get(it.id).chords[0], p.key, 'es'); assert.equal(lib.search(sym).length, 1);
  const st = lib.stats(); assert.equal(st.total, 1); assert.ok(Object.keys(st.molds).length >= 1);
  assert.ok(Object.keys(lib.prefs().moldW).length >= 1); assert.ok(Array.isArray(lib.suggest(3)));
  const back = L.create(L.memStore()); assert.equal(back.importJSON(lib.exportJSON()), 1);
  lib.remove(it.id); assert.equal(lib.list().length, 0);
});
test('MIDI: cabecera, tempo, pistas y notas exportadas', () => {
  const p = G.generate({ key: { t: 0, m: 'maj' }, genre: 'jazz', cx: 2, bars: 4, seed: 9 }), V = G.voicings(p);
  const u8 = MIDI.build({ bpm: 100, name: 'Prueba', items: p.chords.map((c, i) => ({ beats: c.b, up: V[i].up, bass: V[i].bass, name: T.chordName(c, p.key, 'en') })) });
  assert.equal(String.fromCharCode(...u8.slice(0, 4)), 'MThd'); const r = MIDI.parse(u8);
  assert.equal(r.format, 1); assert.equal(r.tracks, 3); assert.equal(Math.round(r.tempo), 100);
  assert.equal(r.notes.length, V.reduce((a, v) => a + v.up.length + 1, 0)); assert.equal(r.markers.length, p.chords.length);
  const lastBass = r.notes.filter(n => n.tr === 2).pop(); assert.equal(lastBass.t, (G.total(p.chords) - p.chords[p.chords.length - 1].b) * 480);
});
test('los textos de los moldes se transportan a la tonalidad actual con buena ortografía', () => {
  const E = require('../js/explain.js');
  assert.equal(E.txText('E7/B: V7 del vi. Gm7–C7 hacia F.', 'C', { t: 9, m: 'maj' }, 'en'), 'C#7/G#: V7 del vi. Em7–A7 hacia D.');
  assert.equal(E.txText('B (3ª de G7) sube a C.', 'C', { t: 9, m: 'maj' }, 'es'), 'Sol# (3ª de Mi7) sube a La.');
  assert.equal(E.txText('Bajo C–C#–D.', 'C', { t: 9, m: 'maj' }, 'es'), 'Bajo La–La#–Si.');
  assert.equal(E.txText('posiciones A y B; vuelve a la A.', 'C', { t: 2, m: 'maj' }, 'es'), 'posiciones A y B; vuelve a la A.');
  assert.equal(E.txText('El trítono F–Cb de Db7.', 'C', { t: 0, m: 'maj' }, 'en'), 'El trítono F–Cb de Db7.');
});
