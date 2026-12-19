# Asistente Musical

Asistente para componer instrumentales al piano, con las dos manos: la izquierda hace los acordes y la derecha la melodía. Estilos: jazz, blues, funk, soul, R&B, neo soul, gospel, hip hop, reggae, bossa nova y latino.

Versión 3.0.

## Qué hace

- **⚡ Componer (pantalla de inicio), como un amigo que te orienta:** la app te lleva parte por parte por la canción (Intro → Verso → Pre-coro → Coro → Puente → Final; Solo es opcional). En cada paso te dice qué hace esa parte, con cuántos compases suele ir y cómo suele empezar y cerrar, y te marca con ★ la idea que te recomienda y por qué. Al coro le propone también «tu verso con un cambio» (verso y coro con la misma base y un acorde distinto). Cuando te gusta una idea, **➕ Agregar al Pattern** te pide el nombre de la parte («Intro», «Coro principal»…) y la deja en la canción; al pasar a la siguiente te explica cómo se une con la anterior. La tonalidad, el género y el tempo se fijan con la primera parte (botón «Cambiar» para moverlos). Para cada parte eliges tonalidad y modo (mayor, menor natural, armónica, melódica, dórico, frigio, lidio, mixolidio), género, emoción, complejidad, compases, tempo y tipo de resolución, y el motor arma 4 ideas a partir de **64 moldes** sacados de tus documentos: 20 de *El libro del jazz piano* de Mark Levine (con página y ejemplo), 33 de tu guía de estilos (con su sección) y 11 recetas del asistente, marcadas como «sin fuente en tus documentos». Cada idea dice de qué molde sale y qué técnicas le agregó el motor (sustituto tritonal, ii–V, dominante secundaria, intercambio modal, disminuido de paso, sus, alteradas, lidio, inversiones para que el bajo camine).
- **Línea de acordes:** cada acorde muestra nombre, grado, función (tónica, subdominante, dominante, color), duración y una nota corta propia de ese lugar (qué nota guía baja a cuál, qué notas comparte con el anterior, qué prepara). Tócalo para oírlo y editarlo: cifrado escrito (Dm9, Sib7, G/B…), raíz, calidad, inversión, duración, mover, duplicar, borrar, arrastrar para reordenar, ♭/♯ para transportar y ↶ para deshacer. Lo que se ve es lo que suena: el piano toca exactamente los voicings del motor.
- **Variaciones por acorde:** más suave, más jazzy, más oscura, más tensión u otra resolución, cada una con su explicación; **▶** la oyes en contexto (con el acorde anterior y el siguiente) y **Usar** la cambia.
- **▶ Escuchar** con «Solo acordes» o con uno de tus ritmos; **⬇ MIDI** descarga un .mid (pista de acordes, pista de bajo y marcadores con los nombres) para FL Studio; **Usar en proyecto** la lleva a la parte actual.
- **Tu biblioteca (Navegador → Mis ideas):** 💾 guarda la idea con nombre, ★ favoritas, # etiquetas, 📝 notas e historial de cambios; búsqueda por nombre, acorde, etiqueta o técnica; «lo que más usas» y sugerencias de moldes según tus gustos; exportar/importar. También puedes recorrer los moldes por origen (Libro / Tu guía / Motor) y generar desde uno.
- **Código separado y probado:** `js/theory.js` (notas, grados, ortografía, inversiones), `js/molds.js` (moldes), `js/sections.js` (las partes de la canción y el orientador), `js/engine.js` (generación, voicings, variaciones, validación), `js/explain.js` (explicaciones), `js/library.js` (biblioteca) y `js/midi.js`. Las pruebas (`node --test tests/*.test.js`) corren antes de cada publicación.
- **Pantalla tipo estudio** en vertical u horizontal (celular, tablet y computador), en el orden de trabajo de un DAW:
  1. **Barra de transporte:** PAT / CANCIÓN, ▶, ■, posición, tempo, **compás** (4/4, 3/4, 2/4, 5/4, 6/8, 3/8, 7/8, 9/8, 12/8), MIDI y pantalla completa.
  2. **Playlist:** una pista con las partes de la canción (B1, B2, C1…) y sus acordes alineados en el tiempo. Toca una parte para editarla; mantenla apretada y arrástrala para cambiar el orden.
  3. **Ventanas:** Componer, Patrón, Ritmo, Navegador y Ajustes (los sonidos —piano acústico, eléctrico, etc.— están en Ajustes). La app no se conecta a ninguna inteligencia artificial: todo corre en tu equipo.
- **Patrón = editor, como en FL Studio:** la parte elegida se ve en una rejilla con regla de compases y un mini piano roll con las notas que suenan. Tocas un bloque para elegirlo (Shift = rango, Ctrl = varios); lo **arrastras** para moverlo, **estiras su borde** para cambiar la duración (con ajuste a ⅛, ¼, ½ o 1 compás), y con **✂ Dividir** (o Alt+clic) lo cortas en dos. Barra: ▶ tocar la parte, Copiar / Cortar / Pegar / Duplicar / Borrar, ↶ ↷, ♭/♯ medio tono, zoom, + Acorde, repeticiones y nombre de la parte. Abajo, el inspector: cifrado escrito, raíz, calidad, bajo, duración y por qué ese acorde va ahí. Atajos: Ctrl+C/X/V/D/A/Z/Y, Supr, Espacio, C (cortar) y P (editar), flechas (Alt+flecha mueve) y +/− (duración).
- **Ritmo, solo para llevar el tempo:** BPM con −5/−1/+1/+5, barra deslizante y **👆 Marcar tempo** (o la tecla T), el compás, y qué suena de fondo: solo metrónomo, batería simple, bajo y batería, banda completa o nada. El groove de fondo se puede cambiar (opcional, plegado).
- **Navegador, como el Browser de FL Studio:** una búsqueda para todo (moldes, tus ideas, progresiones, campo armónico y escuela de jazz) y categorías con el número de resultados. Los moldes compatibles con tu modo salen primero y se abren en Componer con un toque.
  4. **Piano al pie** que sigue los acordes de lo que suena.
- **Empieza vacío:** al abrir la app parte un proyecto en blanco, con una guía de tres pasos: el orientador de Componer, que parte por la Intro. La sesión anterior no se pierde: queda en **Abrir → Recuperar la sesión anterior**.
- **Banco de ritmos (Ritmo → Groove de fondo):** 82 grooves base en 9 compases (soul y R&B, hip hop, funk y disco, gospel, jazz y blues, latino, reggae y afro), cada uno con variaciones: básico, ghost notes, con relleno (fill de toms y platillo), hi-hat abierto, ride, medio tiempo, suave y percusión. En total más de 550 ritmos, filtrables por género y por compás. Sin acordes, el ritmo suena solo para que lo pruebes.
- **Progresiones que se adaptan al ritmo:** más de 110 en el Navegador. Con un ritmo elegido, la lista se filtra por su género, la progresión respeta el compás y el tempo del ritmo, los acordes toman el color del estilo y, en compases cortos o tempos rápidos, cada acorde dura el doble.
- **Proyectos:** botones Nuevo, Abrir y Guardar. Guarda en un archivo propio (`.amus`): en el computador eliges dónde (por ejemplo el Escritorio); en el celular queda en Descargas. También sirve Ctrl+S.
- **Modo kiosko:** pantalla completa, que gira con el equipo (vertical u horizontal); en el celular acostado las ventanas pasan a una barra lateral. Se puede desactivar en Ajustes.
- **Partes de la canción:** B1 (verso), B2, C1 (coro), C2, S1 (solo), P1 (puente), F1 (final), más intro y pre-coro. Cada parte tiene su progresión, y el mapa define en qué orden suena la canción.
- **Improvisa (barra sobre el teclado):** para el acorde que suena o el elegido muestra su grado (ii, V7…), la escala para improvisar según el estilo, sus notas con la función de cada una (raíz, 3ª, 7ª, tensiones) y las marca en el teclado. Con ◀ ▶ eliges otra escala. Al tocar con la mano derecha te dice si la nota es del acorde, una tensión, una nota que choca o una nota de paso.
- **Tonalidad y campo armónico (Navegador):** eliges la tónica y el modo (mayor, menor o blues) y aparecen los 7 acordes de la escala en tríadas, con 7ª o extendidos (9, 11, 13), cada uno con su grado (I, ii, V7…), su función (tónica, subdominante, dominante), el modo para improvisar y para qué sirve. En menor puedes ver la menor natural, la armónica y la melódica. Debajo: dominantes secundarias y ii–V secundarios, sustitutos tritonales, acordes prestados, disminuidos de paso y cadencias (ii–V–I, andaluza, backdoor, plagal menor, blues…). Cada acorde se escucha con un toque y se agrega a la parte con ＋. La biblioteca de progresiones muestra solo las de tu modo (mayor o menor).
- **🧭 Guía en vivo (sobre el teclado):** mientras compones, para el acorde que tocas o eliges te sugiere al tiro qué sigue (*Sigue*), cómo llegar con **acordes de paso** (dominante secundaria, sustituto tritonal, ii–V, disminuido de paso, llegada cromática) y las **notas de paso** de la mano derecha (cómo se mueven la 3ª y la 7ª al siguiente acorde). Un toque lo hace sonar y marca en azul las teclas que debes tocar; otro toque lo escribe en la parte. Con **✍ Escribir lo que toco**, cada acorde que tocas con la izquierda queda escrito. Sin acordes, te propone cómo empezar en tu tonalidad.
- **Jazz piano (ideas de *El libro del jazz piano*, de Mark Levine, explicadas con palabras propias):**
  - En **Patrón**, debajo de las escalas, los voicings del acorde elegido: 3 notas, mano izquierda A/B, So What, cuartas, estructura superior, bloque (drop 2) y Bud Powell, con sus notas y función. Un toque lo hace sonar; **Usar** cambia cómo acompaña la banda (se guarda en el proyecto). También las pentatónicas para el solo.
  - En **Navegador**, la **Escuela de jazz piano**: los 22 temas del libro resumidos, con un botón “Pruébalo en tu acorde”.
- **Mástil de guitarra (🎹 Piano / 🎸 Guitarra, al pie):** cambia el piano por un mástil. Lo que tocas en el teclado MIDI aparece en la guitarra: el acorde con una digitación real (en amarillo, con la función de cada nota: R, 3, 7, 9…; ✕ = cuerda que no se toca), las notas del solo en verde en su cuerda y traste, cerca de la posición del acorde, y la escala para improvisar en rosado. Con ◀ ▶ ves otras formas del mismo acorde más arriba en el mástil.
- **Guardar:** proyecto (.amus), **canción completa a MIDI** (acordes, bajo y batería en pistas, con las partes marcadas) o **hoja de acordes** en texto para compartir.
- **Transportar:** al cambiar la tonalidad pregunta si también se mueven todos los acordes.
- **Apuntes por parte:** un cuadro para ideas o letra en cada parte; se guarda en el proyecto.
- **Menú de cada parte y acorde:** clic derecho en el computador, o mantener apretado y soltar en el celular (también el botón **⋯ Más** de la parte). Copiar y pegar acordes entre partes (al final, después de un acorde o reemplazando), duplicar, cambiar el nombre (por ejemplo "Intro de piano"), cambiar el tipo (Verso → Coro) y quitar.
- **Asesor:**
  - Para la mano izquierda, el siguiente acorde en cuatro niveles: Estándar, Atrevido, Experimental y Fusión.
  - Para la mano derecha, la escala recomendada, las notas guía (3ª y 7ª) y las tensiones.
- **Teclado MIDI,** corrección de latencia y salida MIDI hacia un VST (con loopMIDI).

## Archivos

| Ruta | Qué es |
|---|---|
| `index.html` | La aplicación completa: HTML, CSS y JavaScript en un solo archivo. |
| `sf/` | Sonidos sampleados (FluidR3 GM, CC-BY 3.0, vía midi-js-soundfonts, MIT). |
| `desktop/` | Proyecto Electron que la convierte en programa de Windows, con su instalador NSIS. |
| `descarga/` | Página de descarga del instalador. Solo funciona dentro de Claude, porque las partes del instalador están guardadas ahí. |

## Probarla en el navegador

Abre `index.html` desde un servidor local, por ejemplo:

```bash
python3 -m http.server 8000
```

Luego entra a http://localhost:8000. El MIDI funciona en Chrome o Edge.

## Armar el instalador de Windows

Se necesitan Node.js y NSIS (`makensis`). Desde la carpeta `desktop`:

```bash
npm ci
```

```bash
python3 prep.py
```

```bash
npx electron-builder --win dir --x64
```

```bash
makensis -V2 installer.nsi
```

El instalador queda en `desktop/dist/AsistenteMusical-Instalador.exe`. Se instala solo para tu usuario y se desinstala desde Configuración → Aplicaciones.
