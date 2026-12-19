/* Asistente Musical · biblioteca personal: guardar, buscar, favoritos, etiquetas, notas, historial de cambios,
   estadísticas de recursos usados y preferencias para el motor. Persistencia inyectable (localStorage o memoria). */
(function (root, f) { const req = n => (typeof require === 'function' ? require(n) : null); const m = f(root.AMX && root.AMX.T || req('./theory.js'), root.AMX && root.AMX.M || req('./molds.js')); if (typeof module === 'object' && module.exports) module.exports = m; else (root.AMX = root.AMX || {}).L = m; })(typeof self !== 'undefined' ? self : this, function (T, Mo) {
  'use strict';
  const KEY = 'am-biblioteca';
  function memStore() { const d = {}; return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); } }; }
  function create(store) {
    store = store || (typeof localStorage !== 'undefined' ? localStorage : memStore());
    const read = () => { try { return JSON.parse(store.getItem(KEY) || '[]'); } catch (e) { return []; } };
    const write = L => store.setItem(KEY, JSON.stringify(L));
    const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const snap = p => ({ key: p.key, chords: p.chords.map(c => ({ d: c.d, q: c.q, b: c.b, inv: c.inv || 0, pb: c.pb || null })), at: Date.now() });
    function save(prog, info) {
      const L = read(); info = info || {}; let it = info.id ? L.find(x => x.id === info.id) : null; const now = Date.now();
      if (it) { if (JSON.stringify(snap(it).chords) !== JSON.stringify(snap(prog).chords) || it.key.t !== prog.key.t) { it.hist = [snap(it), ...(it.hist || [])].slice(0, 12); } }
      else { it = { id: uid(), created: now, fav: false, tags: [], notes: '', hist: [] }; L.unshift(it); }
      Object.assign(it, { name: info.name || it.name || 'Idea ' + new Date(now).toLocaleDateString('es'), key: prog.key, bpm: prog.bpm, genre: prog.genre, mood: prog.mood, cx: prog.cx, res: prog.res, chords: snap(prog).chords, meta: { molds: (prog.meta && prog.meta.molds) || [], tx: (prog.meta && prog.meta.tx) || [] }, updated: now });
      if (info.tags) it.tags = info.tags; if (info.notes != null) it.notes = info.notes; if (info.fav != null) it.fav = info.fav;
      write(L); return it;
    }
    function update(id, patch) { const L = read(), it = L.find(x => x.id === id); if (!it) return null; Object.assign(it, patch, { updated: Date.now() }); write(L); return it; }
    function remove(id) { write(read().filter(x => x.id !== id)); }
    function get(id) { return read().find(x => x.id === id) || null; }
    function toProg(it) { return { key: it.key, bpm: it.bpm, genre: it.genre, mood: it.mood, cx: it.cx, res: it.res, chords: it.chords.map(c => ({ ...c })), meta: { ...it.meta }, libId: it.id, name: it.name }; }
    function names(it) { try { return it.chords.map(c => T.chordName(c, it.key, 'es') + ' ' + T.chordName(c, it.key, 'en')).join(' '); } catch (e) { return ''; } }
    function search(q, flt) {
      flt = flt || {}; const words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
      return read().filter(it => {
        if (flt.fav && !it.fav) return false; if (flt.tag && !(it.tags || []).includes(flt.tag)) return false; if (flt.genre && it.genre !== flt.genre) return false;
        const hay = [it.name, it.notes, (it.tags || []).join(' '), it.genre, it.mood, names(it), (it.meta.molds || []).map(id => (Mo.MOLDS.find(m => m.id === id) || {}).n).join(' '), (it.meta.tx || []).join(' ')].join(' ').toLowerCase();
        return words.every(w => hay.includes(w));
      });
    }
    function stats() {
      const L = read(), S = { total: L.length, fav: 0, molds: {}, tech: {}, genres: {}, qualities: {}, kinds: {}, tags: {} };
      for (const it of L) {
        const w = it.fav ? 2 : 1; if (it.fav) S.fav++; S.genres[it.genre] = (S.genres[it.genre] || 0) + 1;
        for (const id of it.meta.molds || []) { S.molds[id] = (S.molds[id] || 0) + w; const m = Mo.MOLDS.find(x => x.id === id); if (m) { S.kinds[m.kind] = (S.kinds[m.kind] || 0) + 1; for (const t of m.tech) S.tech[t] = (S.tech[t] || 0) + w; } }
        for (const t of it.meta.tx || []) S.tech['tx:' + t] = (S.tech['tx:' + t] || 0) + w;
        for (const c of it.chords) S.qualities[c.q] = (S.qualities[c.q] || 0) + 1; for (const t of it.tags || []) S.tags[t] = (S.tags[t] || 0) + 1;
      }
      return S;
    }
    function prefs() { const s = stats(); return { moldW: s.molds, techW: s.tech }; }
    function suggest(n) {
      const s = stats(), top = Object.entries(s.tech).filter(([k]) => !k.startsWith('tx:')).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
      if (!top.length) return [];
      return Mo.MOLDS.filter(m => !s.molds[m.id] && m.tech.some(t => top.includes(t))).map(m => ({ m, why: 'Usas mucho «' + m.tech.find(t => top.includes(t)) + '»' })).slice(0, n || 4);
    }
    const exportJSON = () => JSON.stringify({ app: 'asistente-musical', v: 1, items: read() }, null, 1);
    function importJSON(txt) { const o = JSON.parse(txt); if (!o || !Array.isArray(o.items)) throw new Error('Archivo de biblioteca inválido'); const L = read(), ids = new Set(L.map(x => x.id)); let n = 0; for (const it of o.items) if (it && it.id && Array.isArray(it.chords) && !ids.has(it.id)) { L.push(it); n++; } write(L); return n; }
    return { list: read, save, update, remove, get, toProg, search, stats, prefs, suggest, exportJSON, importJSON };
  }
  return { create, memStore };
});
