/* Asistente Musical · secciones de la canción: qué hace cada parte, qué pide al motor
   y cómo se conecta con la anterior. Es el "amigo al lado" que orienta paso a paso. Módulo puro. */
(function (root, f) {
  const T = root.AMX && root.AMX.T || (typeof require === 'function' ? require('./theory.js') : null);
  const m = f(T); if (typeof module === 'object' && module.exports) module.exports = m; else (root.AMX = root.AMX || {}).S = m;
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';
  const md = T.md;
  // k = tipo de parte del proyecto (I, B, PC, C, P, S, F). start = función del primer acorde que conviene.
  const SECS = {
    I: { n: 'Intro', bars: 4, res: 'semi', start: 'T', cx: 0,
      ask: 'Para empezar, hagamos la introducción. Elige la tonalidad, el género, la emoción, la complejidad, los compases y el tempo: con eso te propongo ideas.',
      role: 'Presenta el color del tema sin decirlo todo.',
      tip: 'Te sugiero 4 compases que terminen abiertos, en el V: así el verso entra natural, como una puerta que se abre.' },
    B: { n: 'Verso', bars: 8, res: 'abierta', start: 'T',
      ask: 'Ahora el verso: aquí se cuenta la historia.',
      role: 'Cuenta la historia: armonía tranquila que deja espacio a la melodía o la letra.',
      tip: 'Empieza en la tónica para asentar la tonalidad y que el verso pueda repetirse en loop.' },
    PC: { n: 'Pre-coro', bars: 4, res: 'semi', start: 'SD',
      ask: 'Vamos al pre-coro: es la rampa hacia el coro.',
      role: 'Sube la tensión y prepara la llegada del coro.',
      tip: 'Empieza en el IV o el ii (se aleja de casa) y termina en el V: el coro llega como una resolución.' },
    C: { n: 'Coro', bars: 8, res: 'autentica', start: 'T',
      ask: 'Llegó el coro: el momento más fuerte de la canción.',
      role: 'El momento más fuerte: lo que la gente recuerda.',
      tip: 'Empieza en la tónica (o en el IV para que suene más amplio) y cierra con V–I. Un buen truco: usar la misma base del verso y cambiar un solo acorde para el contraste.' },
    P: { n: 'Puente', bars: 8, res: 'semi', start: 'noT',
      ask: 'El puente: aquí cambiamos de paisaje.',
      role: 'Contraste: otro color antes de volver al coro.',
      tip: 'No empieces en la tónica: sal hacia el IV, el relativo o un acorde prestado (bVI, bVII), y termina en el V para volver al coro con fuerza.' },
    S: { n: 'Solo', bars: 8, res: 'abierta', start: 'T',
      ask: 'Una sección para improvisar.',
      role: 'Base para improvisar: acordes estables que se repiten.',
      tip: 'Mejor pocos acordes y largos (un vamp): la mano derecha tiene espacio para la melodía.' },
    F: { n: 'Final', bars: 4, res: 'plagal', start: 'SD',
      ask: 'Cerremos con el final.',
      role: 'Despedida: confirma la tónica.',
      tip: 'Una cadencia plagal (IV–iv–I) o V–I con el último acorde largo. Deja sonar el acorde final.' }
  };
  const ORDER = ['I', 'B', 'PC', 'C', 'P', 'F'];

  // Qué parte conviene después, según lo que ya está en el proyecto.
  function next(done) {
    const has = k => done.includes(k);
    for (const k of ORDER) if (!has(k)) return k;
    return 'C';
  }
  // Parámetros que se proponen para la sección (los que el usuario no fijó).
  function preset(k, base) {
    const s = SECS[k] || SECS.B, o = { ...base, bars: s.bars, res: s.res, start: s.start };
    if (k === 'S') o.cx = Math.min(base.cx || 2, 2);
    return o;
  }

  // Frase de conexión entre el último acorde de la parte anterior y el primero de la nueva.
  // prev y first son acordes por grado {d, q}; key = {t, m}.
  function connect(prev, first, key, lang, prevName) {
    if (!prev || !first) return '';
    const a = T.resolve(prev, key), b = T.resolve(first, key), iv = md(b.r - a.r), pf = T.Q[prev.q].f;
    const pn = T.chordName(prev, key, lang), fn = T.chordName(first, key, lang), from = prevName ? `${pn} (final de ${prevName})` : pn;
    if (pf === 'dom' && (iv === 5 || iv === 11)) return `${from} es un dominante que resuelve en ${fn}: la entrada se siente como llegar a casa.`;
    if (pf === 'dom' && iv === 0) return `Después de ${from} vuelve a empezar sobre el mismo bajo: continuidad total.`;
    if (pf === 'dom') return `${from} deja tensión y ${fn} la desvía: entrada con sorpresa.`;
    if (iv === 0) return `${fn} continúa sobre la misma raíz de ${from}: la nueva parte entra sin corte.`;
    if (iv === 1 || iv === 11 || iv === 2 || iv === 10) return `De ${from} a ${fn} el bajo se mueve por grado conjunto: transición suave.`;
    if (iv === 5) return `De ${from} a ${fn} la raíz sube una 4ª: movimiento fuerte y natural.`;
    return `De ${from} a ${fn} cambia el color: buen contraste para marcar la nueva parte.`;
  }

  // Lectura breve de una idea propuesta (para que el amigo diga cuál recomienda y por qué).
  function verdict(prog, k, lang) {
    const s = SECS[k] || SECS.B, c = prog.chords, key = prog.key, f = c[0], l = c[c.length - 1];
    const fr = T.resolve(f, key), lr = T.resolve(l, key), lf = T.Q[l.q].f;
    const bits = [];
    if (fr.r === key.t && T.Q[f.q].f !== 'dom') bits.push('arranca en la tónica');
    else bits.push('arranca fuera de la tónica (' + T.chordName(f, key, lang) + ')');
    if (lf === 'dom') bits.push('termina abierta en ' + T.chordName(l, key, lang));
    else if (lr.r === key.t) bits.push('cierra en la tónica');
    else bits.push('termina en ' + T.chordName(l, key, lang));
    let fit = '';
    if ((k === 'I' || k === 'PC' || k === 'P') && lf === 'dom') fit = ' Justo lo que pide ' + s.n.toLowerCase() + ': deja la puerta abierta.';
    else if ((k === 'C' || k === 'F') && lr.r === key.t && lf !== 'dom') fit = ' Bien para ' + (k === 'C' ? 'un coro' : 'cerrar') + ': resuelve con firmeza.';
    else if (k === 'B' && fr.r === key.t) fit = ' Ideal para un verso: asienta la tonalidad.';
    return bits.join(' y ') + '.' + fit;
  }

  // Variación tipo "mismo verso, un acorde distinto" (técnica clásica de contraste verso/coro).
  function oneChange(prog, alternatives, R) {
    const n = prog.chords.length; if (n < 2) return null;
    const idx = [...Array(n).keys()].filter(i => i > 0 && i < n - 1); if (!idx.length) return null;
    for (let t = 0; t < idx.length; t++) {
      const i = idx[Math.floor((R ? R() : Math.random()) * idx.length)], A = alternatives(prog, i).filter(a => a.chords.length === 1 && (a.cat === 'oscura' || a.cat === 'jazzy' || a.cat === 'tension'));
      if (A.length) { const a = A[0], chords = prog.chords.map((c, j) => j === i ? { ...a.chords[0], b: c.b } : { ...c }); return { i, label: a.label, chords, why: a.why }; }
    }
    return null;
  }

  return { SECS, ORDER, next, preset, connect, verdict, oneChange };
});
