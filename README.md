# Asistente Musical

Asistente para componer instrumentales al piano, con las dos manos: la izquierda hace los acordes y la derecha la melodía. Estilos: jazz, blues, funk, soul, R&B, neo soul, gospel, hip hop, reggae, bossa nova y latino.

Versión 3.0.

## Qué hace

- **⚡ Ideas para cada parte, como un amigo que te orienta:** abres una parte del track (Intro, Verso, Coro…) y pides ideas. Para cada parte eliges tonalidad y modo (mayor, menor natural, armónica, melódica, dórico, frigio, lidio, mixolidio), género, emoción, complejidad, compases, tempo y resolución; el motor arma ideas a partir de **64 moldes** de tus documentos: 20 de *El libro del jazz piano* de Mark Levine (con página), 33 de tu guía de estilos y 11 recetas del asistente. Al coro le propone también «tu verso con un cambio». Cada idea dice de qué molde sale y qué técnicas le agregó el motor.
- **Línea de acordes:** cada acorde muestra nombre, grado, función (tónica, subdominante, dominante, color), duración y una nota corta propia de ese lugar (qué nota guía baja a cuál, qué notas comparte con el anterior, qué prepara). Tócalo para oírlo y editarlo: cifrado escrito (Dm9, Sib7, G/B…), raíz, calidad, inversión, duración, mover, duplicar, borrar, arrastrar para reordenar, ♭/♯ para transportar y ↶ para deshacer. Lo que se ve es lo que suena: el piano toca exactamente los voicings del motor.
- **Variaciones por acorde:** más suave, más jazzy, más oscura, más tensión u otra resolución, cada una con su explicación; **▶** la oyes en contexto (con el acorde anterior y el siguiente) y **Usar** la cambia.
- **▶ Escuchar** con «Solo acordes» o con uno de tus ritmos; **⬇ MIDI** descarga un .mid (pista de acordes, pista de bajo y marcadores con los nombres) para FL Studio; **Usar en proyecto** la lleva a la parte actual.
- **Tu biblioteca (Navegador → Mis ideas):** 💾 guarda la idea con nombre, ★ favoritas, # etiquetas, 📝 notas e historial de cambios; búsqueda por nombre, acorde, etiqueta o técnica; «lo que más usas» y sugerencias de moldes según tus gustos; exportar/importar. También puedes recorrer los moldes por origen (Libro / Tu guía / Motor) y generar desde uno.
- **Código separado y probado:** `js/theory.js` (notas, grados, ortografía, inversiones), `js/molds.js` (moldes), `js/sections.js` (las partes de la canción y el orientador), `js/engine.js` (generación, voicings, variaciones, validación), `js/explain.js` (explicaciones), `js/library.js` (biblioteca) y `js/midi.js`. Las pruebas (`node --test tests/*.test.js`) corren antes de cada publicación.
- **Una sola pantalla, como un programa de edición:** arriba el transporte, debajo el **track** con las partes de la canción (siempre a la vista), a la izquierda el **📁 Navegador** por carpetas y a la derecha la **parte abierta**. El piano de abajo se muestra u oculta con 🎹 (en el celular parte oculto).
  1. **Transporte:** Nuevo, Abrir, Guardar, PAT / CANCIÓN, ▶, ■, posición, BPM, **compás** (4/4, 3/4, 2/4, 5/4, 6/8, 3/8, 7/8, 9/8, 12/8), **🥁 Tempo** (BPM −5/−1/+1/+5, 👆 marcar tempo o tecla T, y qué suena de fondo: solo metrónomo, batería simple, bajo y batería, banda completa o nada), ⚙ Ajustes (sonidos: piano acústico, eléctrico…; teclado MIDI, latencia, VST), MIDI y pantalla completa.
  2. **Track:** las partes (Intro, Verso, Pre-coro, Coro, Puente, Solo, Final) y sus acordes alineados en el tiempo. **+ Parte** pide el tipo y el nombre. Toca una parte para abrirla; arrástrala para cambiar el orden.
  3. **Parte abierta:** **✏ Acordes** (editor tipo FL Studio) o **⚡ Ideas** (el motor propone progresiones para esa parte y marca con ★ la recomendada; «✔ Usar en «Intro»» la pone en la parte). **✕ Cerrar** vuelve a la canción, desde donde agregas la siguiente parte. Un aviso de «amigo» dice qué hace la parte, cuántos compases suele tener, cómo se une con la anterior y propone la siguiente.
  4. **📁 Navegador por carpetas:** 🎹 Acordes y campo armónico (tonalidad, los 7 acordes, dominantes secundarias, sustitutos, prestados, cadencias; ＋ agrega el acorde a la parte abierta), 🎼 Progresiones, 🧩 Moldes, ⭐ Mis ideas, 🥁 Ritmos de fondo y 🎷 Escuela de jazz, con un buscador para todo. En el celular se abre encima con 📁.
- **Editor de acordes (✏ Acordes), como en FL Studio:** bloques sobre una regla de compases y un mini piano roll. Arrastra para mover, estira el borde para la duración (ajuste a ⅛, ¼, ½ o 1 compás), ✂ Dividir (o Alt+clic) corta en dos. Copiar / Cortar / Pegar / Duplicar / Borrar, ↶ ↷, ♭/♯, zoom, + Acorde, repeticiones. Inspector con cifrado, raíz, calidad, bajo, duración y por qué el acorde va ahí. Debajo, las ayudas del acorde: qué sigue, mano derecha, voicings de jazz y apuntes. Atajos: Ctrl+C/X/V/D/A/Z/Y, Supr, Espacio, C, P, flechas y +/−.
- **Empieza vacío:** al abrir la app parte un proyecto en blanco y te propone empezar por la Intro. La sesión anterior no se pierde: queda en **Abrir → Recuperar la sesión anterior**.
- **Banco de ritmos (Navegador → 🥁 Ritmos de fondo):** 82 grooves base en 9 compases (soul y R&B, hip hop, funk y disco, gospel, jazz y blues, latino, reggae y afro), cada uno con variaciones: básico, ghost notes, con relleno (fill de toms y platillo), hi-hat abierto, ride, medio tiempo, suave y percusión. En total más de 550 ritmos, filtrables por género y por compás. Sin acordes, el ritmo suena solo para que lo pruebes.
- **Progresiones que se adaptan al ritmo:** más de 110 en el Navegador. Con un ritmo elegido, la lista se filtra por su género, la progresión respeta el compás y el tempo del ritmo, los acordes toman el color del estilo y, en compases cortos o tempos rápidos, cada acorde dura el doble.
- **Proyectos:** botones Nuevo, Abrir y Guardar. Guarda en un archivo propio (`.amus`): en el computador eliges dónde (por ejemplo el Escritorio); en el celular queda en Descargas. También sirve Ctrl+S.
- **Modo kiosko:** pantalla completa, que gira con el equipo (vertical u horizontal). Se puede desactivar en Ajustes.
- **Partes de la canción:** B1 (verso), B2, C1 (coro), C2, S1 (solo), P1 (puente), F1 (final), más intro y pre-coro. Cada parte tiene su progresión, y el mapa define en qué orden suena la canción.
- **Improvisa (barra sobre el teclado):** para el acorde que suena o el elegido muestra su grado (ii, V7…), la escala para improvisar según el estilo, sus notas con la función de cada una (raíz, 3ª, 7ª, tensiones) y las marca en el teclado. Con ◀ ▶ eliges otra escala. Al tocar con la mano derecha te dice si la nota es del acorde, una tensión, una nota que choca o una nota de paso.
- **Tonalidad y campo armónico (Navegador):** eliges la tónica y el modo (mayor, menor o blues) y aparecen los 7 acordes de la escala en tríadas, con 7ª o extendidos (9, 11, 13), cada uno con su grado (I, ii, V7…), su función (tónica, subdominante, dominante), el modo para improvisar y para qué sirve. En menor puedes ver la menor natural, la armónica y la melódica. Debajo: dominantes secundarias y ii–V secundarios, sustitutos tritonales, acordes prestados, disminuidos de paso y cadencias (ii–V–I, andaluza, backdoor, plagal menor, blues…). Cada acorde se escucha con un toque y se agrega a la parte con ＋. La biblioteca de progresiones muestra solo las de tu modo (mayor o menor).
- **🧭 Guía en vivo (sobre el teclado):** mientras compones, para el acorde que tocas o eliges te sugiere al tiro qué sigue (*Sigue*), cómo llegar con **acordes de paso** (dominante secundaria, sustituto tritonal, ii–V, disminuido de paso, llegada cromática) y las **notas de paso** de la mano derecha (cómo se mueven la 3ª y la 7ª al siguiente acorde). Un toque lo hace sonar y marca en azul las teclas que debes tocar; otro toque lo escribe en la parte. Con **✍ Escribir lo que toco**, cada acorde que tocas con la izquierda queda escrito. Sin acordes, te propone cómo empezar en tu tonalidad.
- **Jazz piano (ideas de *El libro del jazz piano*, de Mark Levine, explicadas con palabras propias):**
  - En **✏ Acordes**, en las ayudas del acorde, los voicings del acorde elegido: 3 notas, mano izquierda A/B, So What, cuartas, estructura superior, bloque (drop 2) y Bud Powell, con sus notas y función. Un toque lo hace sonar; **Usar** cambia cómo acompaña la banda (se guarda en el proyecto). También las pentatónicas para el solo.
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
