# Manual de producción · «¿Y si te digo?»

Canal de YouTube **@ysitedigo-world** (curiosidades, datos increíbles, misterios, ciencia e historias, en español de España).
Este manual lo siguen las tareas programadas. Léelo entero antes de empezar.

## 0. Arranque de cada sesión

- Repo `daniglama/claude-ia`. Trabaja siempre sobre la rama `claude/loving-einstein-gu3393`:
  `git fetch origin claude/loving-einstein-gu3393 && git checkout -B claude/loving-einstein-gu3393 FETCH_HEAD`.
  Al terminar: commit y `git push -u origin claude/loving-einstein-gu3393`. Si se rechaza: `git fetch origin claude/loving-einstein-gu3393 && git merge --no-edit FETCH_HEAD` y vuelve a empujar. Nunca force-push.
- Lee `TEMAS.md` y **no repitas** ningún tema (ni variaciones muy cercanas).
- Telemetría de HyperFrames desactivada: `npx hyperframes@0.10.0 telemetry disable`.
- Los vídeos renderizados (`*.mp4` en la raíz del repo) **sí** se suben al repo; `**/.hyperframes/` y `**/renders/` no (ver `.gitignore`).

## 1. Elegir y verificar temas

- Datos sorprendentes, poco conocidos y **verdaderos**. Verifica cada uno con búsqueda web en fuentes fiables (artículos científicos, NASA, museos, enciclopedias, medios de referencia) y anota la fuente. Si un dato es dudoso o es un mito popular, descártalo.
- Varía las categorías dentro del mismo día: ciencia, historia, espacio, naturaleza/animales, cuerpo humano, misterios/arqueología, tecnología.

## 2. Guion

- Shorts: 9–12 frases cortas, 35–45 s. Estructura: gancho «¿Y si te digo... que ...?» → desarrollo con cifras → giro («Pero hay algo más...») → «Suscríbete, y descubre algo nuevo cada semana.»
- Números escritos en palabras para la locución.

## 3. Voz

Orden de preferencia: **ElevenLabs → VoiceStudio → voz local Kokoro**. Indica siempre en el resumen cuál se usó.

1. **ElevenLabs** (preferida mientras haya saldo). Comprueba el saldo con `account_get_usage` (conector ElevenLabs) y úsala solo si `character_limit - character_count` supera la longitud del guion + 1.500 caracteres de margen. Prioridad del saldo: vídeo largo semanal > Shorts. `creative_generate_speech`, `model_id: eleven_v4`, `voice_id: BPwS5yO6aXvwg8auqNwS` (Damián), `generations_count: 1`, guion con etiquetas de tono ([intrigued], [excited], [mysterious], [dramatic], [warm]) y línea en blanco entre frases. **Una sola generación por vídeo** (o por parte, en el vídeo largo), nunca reintentes con otra llamada. Sondea `creative_get_flow_run_status` y descarga el MP3 (host `elevenlabsusercontent.com`) a `assets/voice/elevenlabs-narracion.mp3`. Corta en frases con `ffmpeg -af silencedetect=noise=-38dB:d=0.18` (y `d=0.08` dentro de tramos largos) a `assets/voice/eNN.wav`.
2. **VoiceStudio** (gratuita, si ElevenLabs no tiene saldo suficiente o el conector no está). Motor Supertonic 3 (licencia OpenRAIL-M aceptada por el propietario; permite uso comercial). Voz del canal: **`M1`** (cámbiala aquí si el propietario elige otra: M1, M3, M4 o M5).
   - `bash tools/instalar_voicestudio.sh` (instala VoiceStudio en `~/VoiceStudio` si no está —unos minutos— y arranca el backend en `http://127.0.0.1:3900`).
   - Escribe el guion en `<proyecto>/assets/voice/guion.txt` (una frase por línea; sin etiquetas de tono; números en palabras; usa «...», «¿?» y «¡!» para dar entonación).
   - `python3 tools/voz_voicestudio.py <proyecto> <proyecto>/assets/voice/guion.txt --voz M1` → `assets/voice/vNN.wav` con su duración.
   - Si falla la instalación o el motor, pasa a la opción 3 y explica el error en el resumen.
3. **Voz local Kokoro** (último recurso): `pip install kokoro-onnx soundfile`, luego `python3 tools/narracion_expresiva.py <proyecto> <guion.json>`. El guion JSON es una lista de frases; cada frase, una lista de tramos `[texto, velocidad, semitonos, pausa]` (ejemplo: `ysitedigo-arboles/assets/voice/guion.json`). Genera `assets/voice/lNN.wav`.

## 4. Montaje (HyperFrames)

- Plantilla Shorts: copia los ficheros de `ysitedigo-arboles/` (sin `.hyperframes/` ni `assets/voice/`) a `ysitedigo-<tema-corto>/`. Lee su `CLAUDE.md`. CLI: `npx hyperframes@0.10.0`.
- Estilo: fondo negro con textura y brillos rojos `#e5141e`, interrogaciones decorativas; titulares Archivo Black cursiva (blanco, o rojo con contorno blanco), textos Inter; burbuja «¿Y si te digo...?» visible en el frame 0; cierre con logo, «Descubre algo nuevo cada semana», botón SUSCRÍBETE y @Ysitedigo-world. Una escena por sub-composición; iconos e ilustraciones en SVG propio.
- Shorts: 1080×1920. Texto dentro de la zona segura (y 288–1248, x 120–888; a la izquierda de x≈780 por debajo de y 840).
- Coloca cada clip de voz como `<audio>` y programa las escenas para que cada texto/número clave aparezca cuando la voz lo dice. Efectos de `assets/sfx/` por debajo de la voz (volumen 0.15–0.6).
- `npx hyperframes check` hasta 0 errores; revisa avisos. `npx hyperframes snapshot --at ...` en cada escena y **mira** las imágenes; corrige solapes y textos cortados.
- Render: `npx hyperframes render -o ../ysitedigo-<tema-corto>.mp4 --quiet`. Comprueba el audio con `npx hyperframes audio <mp4> --json` (sin clipping, true peak ≤ −1 dB).

## 5. Publicación (vidIQ)

- Canal YouTube: `platformAccountId` **UC-z9_4NAkNl2HVwscexbE6w** (compruébalo con `vidiq_social_account_list`).
- Sube con `vidiq_video_upload` (`localFile` → ejecuta su comando de subida → vuelve a llamar con `uploadId` hasta `ready`).
- Un borrador por vídeo con `vidiq_social_post_draft_create`: `privacyStatus: "public"`, `categoryId: 27`, título < 70 caracteres con emoji (Shorts con `#shorts`), descripción con el dato desarrollado, la fuente, llamada a suscribirse, una pregunta para comentarios y 6–8 hashtags (`#YSiTeDigo` …), 8–12 etiquetas, y `publishAt` en la franja indicada por la tarea (zona horaria Europe/Madrid, siempre en el futuro).
- **Límite del plan gratuito de vidIQ: 3 subidas a YouTube al día.** No lo superes.
- **No publiques sin aprobación.** Muestra al usuario cada borrador (cuenta, título, descripción, hora, coste) y pregunta. Solo cuando responda aprobándolo en la sesión, llama a `vidiq_social_post_publish` (programa la publicación a su hora) y comprueba con `vidiq_social_post_status`.
- Tras publicar: añade cada vídeo a `TEMAS.md` (fecha, tema, fuente, carpeta, enlace) y haz push.

## 6. Si algo bloquea

Conector ausente, saldo agotado, límite de vidIQ, red bloqueada: no improvises alternativas de pago. Deja hecho todo lo que puedas (vídeo renderizado y subido al repo) y explica en el resumen final qué falta y cómo resolverlo.
