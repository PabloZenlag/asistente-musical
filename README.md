# Asistente Musical

Asistente para componer instrumentales al piano, con las dos manos: la izquierda hace los acordes y la derecha la melodía. Estilos: jazz, blues, funk, soul, R&B, neo soul, gospel, hip hop, reggae, bossa nova y latino.

Versión 2.4.

## Qué hace

- **Pantalla tipo estudio, pensada en vertical** (celular y tablet), en el orden de trabajo de un DAW:
  1. **Barra de transporte:** PAT / CANCIÓN, ▶, ■, contador de compás, tempo, tonalidad, género, MIDI y pantalla completa.
  2. **Playlist:** una pista con las partes de la canción (B1, B2, C1…) y sus acordes alineados en el tiempo. Toca una parte para editarla; mantenla apretada y arrástrala para cambiar el orden.
  3. **Ventanas:** Patrón (acordes de la parte, siguiente acorde sugerido y escala para la mano derecha), Ritmo (cuadrícula de pasos para programar la batería), Mezclador (sonidos, volúmenes, ritmo y banda), Navegador (biblioteca de progresiones y círculo armónico) y Ajustes.
  4. **Piano al pie** que sigue los acordes de lo que suena.
- **Ritmo:** cuadrícula de 16 o 32 pasos (bombo, caja, aro, hi-hat, ride, shaker, cencerro, clave, quinto y tumba), con golpes fuertes y suaves y swing. Se puede copiar el ritmo del estilo y modificarlo; cuando "Mi ritmo" está encendido, la banda lo toca en toda la canción. Se guarda con el proyecto.
- **✦ Claude:** una ventanita para pedir ideas (acordes por parte, mano derecha, arreglo, ritmos). Claude ve la canción y lo que propone se aplica con un toque: el ritmo, los acordes de una parte o el tempo. Necesita una clave de la API de Anthropic (console.anthropic.com, se paga por uso); la clave queda guardada solo en el equipo donde se pega.
- **Proyectos:** botones Nuevo, Abrir y Guardar. Guarda en un archivo propio (`.amus`): en el computador eliges dónde (por ejemplo el Escritorio); en el celular queda en Descargas. También sirve Ctrl+S.
- **Modo kiosko:** pantalla completa, vertical en celular y tablet. Se puede desactivar en Ajustes.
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
