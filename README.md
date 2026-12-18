# Asistente Musical

Asistente para componer instrumentales al piano, con las dos manos: la izquierda hace los acordes y la derecha la melodía. Estilos: jazz, blues, funk, soul, R&B, neo soul, gospel, hip hop, reggae, bossa nova y latino.

Versión 2.5.

## Qué hace

- **Pantalla tipo estudio** en vertical u horizontal (celular, tablet y computador), en el orden de trabajo de un DAW:
  1. **Barra de transporte:** PAT / CANCIÓN, ▶, ■, posición, tempo, **compás** (4/4, 3/4, 2/4, 5/4, 6/8, 3/8, 7/8, 9/8, 12/8), tonalidad, género, MIDI y pantalla completa.
  2. **Playlist:** una pista con las partes de la canción (B1, B2, C1…) y sus acordes alineados en el tiempo. Toca una parte para editarla; mantenla apretada y arrástrala para cambiar el orden.
  3. **Ventanas:** Patrón (acordes de la parte, siguiente acorde sugerido y escala para la mano derecha), Ritmo (cuadrícula de pasos para programar la batería), Mezclador (sonidos, volúmenes, ritmo y banda), Navegador (biblioteca de progresiones y círculo armónico) y Ajustes.
  4. **Piano al pie** que sigue los acordes de lo que suena.
- **Ritmos de banda:** más de 50 estilos agrupados por género (soul y R&B, hip hop, funk y disco, gospel, jazz y blues, latino, reggae), cada uno en su compás: vals jazz, gospel 6/8, doo-wop, blues 12/8, cueca, afro 6/8, cumbia, samba, jazz en 5/4, fusión en 7/8 y más. Al cambiar el compás, la lista muestra solo los ritmos de ese compás.
- **Progresiones:** más de 110 en el Navegador, con filtro por género y uno para "3/4 · 6/8 · otros". Las que están en otro compás lo cambian solas al usarlas.
- **Ritmo:** cuadrícula de 1 o 2 compases del compás elegido (bombo, caja, aro, hi-hat, ride, shaker, cencerro, clave, quinto y tumba), con golpes fuertes y suaves y swing. Se puede copiar el ritmo del estilo y modificarlo; cuando "Mi ritmo" está encendido, la banda lo toca en toda la canción. Se guarda con el proyecto.
- **✦ Claude:** una ventanita para pedir ideas (acordes por parte, mano derecha, arreglo, ritmos). Claude ve la canción y lo que propone se aplica con un toque: el ritmo, los acordes de una parte o el tempo. Necesita una clave de la API de Anthropic (console.anthropic.com, se paga por uso); la clave queda guardada solo en el equipo donde se pega.
- **Proyectos:** botones Nuevo, Abrir y Guardar. Guarda en un archivo propio (`.amus`): en el computador eliges dónde (por ejemplo el Escritorio); en el celular queda en Descargas. También sirve Ctrl+S.
- **Modo kiosko:** pantalla completa, que gira con el equipo (vertical u horizontal); en el celular acostado las ventanas pasan a una barra lateral. Se puede desactivar en Ajustes.
- **Partes de la canción:** B1 (verso), B2, C1 (coro), C2, S1 (solo), P1 (puente), F1 (final), más intro y pre-coro. Cada parte tiene su progresión, y el mapa define en qué orden suena la canción.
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
