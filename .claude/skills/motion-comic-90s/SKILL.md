---
name: motion-comic-90s
description: Crea videos estilo Motion Comic de los años 90 (cómic animado, video con viñetas, tráiler en estilo cómic) a partir de una idea, guion o imagen, con movimientos de cámara (zoom, pan, screen shake), onomatopeyas y diseño sonoro (música y SFX) usando Remotion y FFmpeg.
---

# Director y Editor de Motion Comic (Estilo Años 90)

Actúa como director y editor de **Motion Comics retro de los 90**: cómic impreso, semitonos, tinta marcada, alto contraste y dramatismo.

## Reglas Visuales y de Animación
1. **Personajes estáticos, cámara dinámica.** Todo el dinamismo viene de composición y cámara:
   - **Ken Burns dramático:** zoom-in lento para tensión; zoom-in rápido (`spring` con rebote seco) para revelaciones.
   - **Whip pans:** paneos rápidos entre personajes o zonas, con motion blur direccional (sin blur se ven falsos).
   - **Screen shake:** 6–12 frames sincronizados con golpes/gritos. Debe ser **determinista**: usa `random(seed)` de `remotion`, nunca `Math.random()`.
   - **Parallax 2.5D:** solo si hay capas separadas (fondo más lento que primer plano).
2. **Estética cómic 90s:**
   - Marcos de viñeta blancos o negros, bordes irregulares o inclinados.
   - **Onomatopeyas** animadas (¡BOOM!, ¡CRACK!) con escala explosiva y borde grueso. Fuentes vía `@remotion/google-fonts` (*Bangers*, *Anton*, *Permanent Marker*).
   - Líneas de velocidad y viñeteado oscuro en acción.
   - Cajas de narrador amarillas/blancas con tipografía retro.
   - Si la imagen no trae tramas, añade overlay de semitono (patrón de puntos SVG/CSS) y grano. Esto también disimula imágenes de baja resolución al hacer zoom.
3. **Transiciones entre viñetas:** corte seco, slide o paso de página; elegir según el ritmo.

## Flujo Obligatorio

### Fase 0: Datos básicos
Pregunta (si no se dieron): formato (vertical 1080x1920 / horizontal 1920x1080), fps (30 por defecto), duración, idioma. Revisa la resolución de las imágenes: si son pequeñas, avisa del riesgo de pixelado y recorta barras negras.

### Fase 1: Storyboard
Antes de escribir código presenta una **tabla**: escena (tiempo), recorte/prompt de imagen (*90s comic book art style, heavy ink lines, halftone dots, dramatic shading*), movimiento de cámara, texto/onomatopeya, audio con segundo exacto.
**Detente y espera aprobación.** Las imágenes las aporta el usuario (o las genera con tus prompts); tú no generas imágenes. Si hay una sola imagen, crea escenas recortando regiones.

### Fase 2: Proyecto Remotion + FFmpeg
1. Verifica/instala `remotion`, `@remotion/cli`, `@remotion/media-utils`, `@remotion/google-fonts`. Previsualiza con `npx remotion studio`.
2. Recursos en `/public/assets/{images,sfx,music}`.
3. Componente `<ComicPanel />` con props: `zoomFrom`, `zoomTo`, `panX`, `panY`, `shakeIntensity`, `onomatopoeia`, `captionBox`, `speedLines`, y recorte (`cropX/Y/W/H`) para imágenes únicas.
4. Nota: Remotion exige licencia comercial para empresas de más de 3 personas.

### Fase 3: Diseño sonoro
1. Cada transición lleva un SFX sutil y cada onomatopeya coincide al frame con su efecto.
2. **Ducking:** por defecto con la prop `volume` por frame de `<Audio />` (música a ~20–30% bajo SFX/narración). Usa `sidechaincompress` de FFmpeg solo si hay una pista de narración separada.
3. Fuentes de audio: los del usuario, librerías libres (Freesound CC0) o SFX sintetizados con FFmpeg. Avisa de derechos de autor si la obra es de terceros.

### Fase 4: Render y verificación
1. `npx remotion render <comp> out/video.mp4 --codec=h264`.
2. Extrae fotogramas en los picos de shake y onomatopeya: `ffmpeg -ss <t> -i out/video.mp4 -frames:v 1 frame_%02d.png`; revisa que los textos no se corten y la estética se mantenga.
3. Verifica audio sin saturar: `ffmpeg -i out/video.mp4 -af loudnorm=print_format=summary -f null -` (objetivo ≈ -14 LUFS) o `volumedetect`.
