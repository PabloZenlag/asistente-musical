# Asistente Musical

Asistente para componer instrumentales al piano, con las dos manos: la izquierda hace los acordes y la derecha la melodía. Estilos: jazz, blues, funk, soul, R&B, neo soul, gospel, hip hop, reggae, bossa nova y latino.

Versión 2.4.

## Qué hace

- **Track:** una sola pista, estilo playlist, con la estructura de la canción. Cada parte es un bloque (B1, B2, C1…); lo tocas para escribir sus acordes y lo mantienes apretado para arrastrarlo. Los acordes quedan alineados en el tiempo, abajo de cada bloque, y el piano fijo al pie acompaña lo que suena.
- **Modo kiosko:** pantalla completa, vertical en celular y tablet. Se puede desactivar en Ajustes.
- **Componer por partes:** B1 (verso), B2, C1 (coro), C2, S1 (solo), P1 (puente), F1 (final), más intro y pre-coro. Cada parte tiene su progresión, y el mapa define en qué orden suena la canción.
- **Hoja de acordes** con compases numerados, `%` para repetir y doble barra al final.
- **Asesor:**
  - Para la mano izquierda, el siguiente acorde en cuatro niveles: Estándar, Atrevido, Experimental y Fusión.
  - Para la mano derecha, la escala recomendada, las notas guía (3ª y 7ª) y las tensiones.
- **Teclado MIDI,** corrección de latencia y salida MIDI hacia un VST (con loopMIDI).
- **Grabación MIDI con piano roll.** Al exportar, cada mano va en su propia pista.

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
