/* Asistente Musical · exportar a MIDI (archivo estándar tipo 1: pista de acordes, pista de bajo, marcadores con los cifrados). */
(function (root, f) { const m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else (root.AMX = root.AMX || {}).MIDI = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const vlq = n => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
  const str = s => Array.from(unescape(encodeURIComponent(s))).map(c => c.charCodeAt(0));
  const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], u16 = n => [(n >> 8) & 255, n & 255];
  function track(events) { // events: [{t, bytes}] ordenados
    events.sort((a, b) => a.t - b.t || a.o - b.o); const out = []; let last = 0;
    for (const e of events) { out.push(...vlq(e.t - last), ...e.bytes); last = e.t; }
    out.push(0, 0xff, 0x2f, 0); return [...str('MTrk'), ...u32(out.length), ...out];
  }
  const meta = (t, type, data) => ({ t, o: 0, bytes: [0xff, type, ...vlq(data.length), ...data] });
  // song: {bpm, name, ppq, items:[{beats, up:[midi], bass, name}], meter:[4,4]}
  function build(song) {
    const ppq = song.ppq || 480, mpq = Math.round(60000000 / (song.bpm || 90)), [nu, de] = song.meter || [4, 4];
    const t0 = [meta(0, 0x03, str(song.name || 'Progresión')), meta(0, 0x51, [(mpq >> 16) & 255, (mpq >> 8) & 255, mpq & 255]), meta(0, 0x58, [nu, Math.log2(de), 24, 8])];
    const ch = [meta(0, 0x03, str('Acordes')), { t: 0, o: 1, bytes: [0xc0, 0] }], bs = [meta(0, 0x03, str('Bajo')), { t: 0, o: 1, bytes: [0xc1, 32] }];
    let t = 0;
    for (const it of song.items) {
      const len = Math.round(it.beats * ppq), off = t + len - Math.round(ppq / 16);
      t0.push(meta(t, 0x06, str(it.name || '')));
      for (const n of it.up) { ch.push({ t, o: 2, bytes: [0x90, n, 80] }); ch.push({ t: off, o: 1, bytes: [0x80, n, 0] }); }
      if (it.bass != null) { bs.push({ t, o: 2, bytes: [0x91, it.bass, 92] }); bs.push({ t: off, o: 1, bytes: [0x81, it.bass, 0] }); }
      t += len;
    }
    const bytes = [...str('MThd'), ...u32(6), ...u16(1), ...u16(3), ...u16(ppq), ...track(t0), ...track(ch), ...track(bs)];
    return new Uint8Array(bytes);
  }
  // Lector mínimo para pruebas: cuenta notas y lee tempo.
  function parse(u8) {
    const b = Array.from(u8), rd = (i, n) => b.slice(i, i + n).reduce((a, x) => a * 256 + x, 0), out = { format: rd(8, 2), tracks: rd(10, 2), ppq: rd(12, 2), notes: [], tempo: null, markers: [] };
    let i = 14; for (let k = 0; k < out.tracks; k++) {
      const len = rd(i + 4, 4); let p = i + 8, end = p + len, t = 0, run = 0;
      while (p < end) { let v = 0, c; do { c = b[p++]; v = v * 128 + (c & 127); } while (c & 128); t += v; let st = b[p];
        if (st === 0xff) { const ty = b[p + 1]; p += 2; let l = 0; do { c = b[p++]; l = l * 128 + (c & 127); } while (c & 128); const d = b.slice(p, p + l); p += l; if (ty === 0x51) out.tempo = 60000000 / (d[0] * 65536 + d[1] * 256 + d[2]); if (ty === 0x06) out.markers.push(decodeURIComponent(escape(String.fromCharCode(...d)))); continue; }
        if (st & 0x80) { run = st; p++; } st = run; const hi = st & 0xf0;
        if (hi === 0x90 || hi === 0x80) { const n = b[p], vel = b[p + 1]; p += 2; if (hi === 0x90 && vel > 0) out.notes.push({ t, n, ch: st & 15, tr: k }); } else if (hi === 0xc0 || hi === 0xd0) p += 1; else p += 2; }
      i = end;
    }
    return out;
  }
  return { build, parse };
});
