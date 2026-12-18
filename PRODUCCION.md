# Manual de producción · «¿Y si te digo?»

Canal de YouTube **@ysitedigo-world** (curiosidades, datos increíbles, misterios, ciencia e historias, en español de España).
Este manual lo siguen las tareas programadas. Léelo entero antes de empezar.

## 0. Arranque de cada sesión

- Repo `daniglama/claude-ia`. Trabaja siempre sobre la rama `claude/loving-einstein-gu3393`:
  `git fetch origin claude/loving-einstein-gu3393 && git checkout -B claude/loving-einstein-gu3393 FETCH_HEAD`.
  Al terminar: commit y `git push -u origin claude/loving-einstein-gu3393`. Si se rechaza: `git fetch origin claude/loving-einstein-gu3393 && git merge --no-edit FETCH_HEAD` y vuelve a empujar. Nunca force-push.
- Lee `TEMAS.md` y **no repitas** ningún tema (ni variaciones muy cercanas).
- Telemetría de HyperFrames desactivada: `npx hyperframes@0.10.0 telemetry disable`.
- Instala lo necesario al empezar (en paralelo si quieres): `bash tools/curiosidades/instalar.sh` y `bash tools/instalar_voicestudio.sh`.
- **Organización:** todo vídeo vive en su propia carpeta dentro de `videos/`, en orden cronológico: `001`–`011` son los Shorts HyperFrames del principio, `101` en adelante los de Curiosidades Animadas (`110a`–`110c` son los tres del 2026-12-05). Cada carpeta lleva su `.mp4` dentro.
- Los vídeos renderizados (`*.mp4`, dentro de la carpeta de su vídeo) **sí** se suben al repo; `**/.hyperframes/` y `**/renders/` no (ver `.gitignore`).

## 1. Elegir y verificar temas

- Datos sorprendentes, poco conocidos y **verdaderos**. Verifica cada uno con búsqueda web en fuentes fiables (artículos científicos, NASA, museos, enciclopedias, medios de referencia) y anota la fuente. Si un dato es dudoso o es un mito popular, descártalo.
- **Reparto diario de los 3 Shorts:** **1 de Segunda Guerra Mundial / historia del siglo XX** (sección 1.1) y **2 de otras categorías distintas entre sí**: ciencia, historia, espacio, naturaleza/animales, cuerpo humano, misterios/arqueología, tecnología.

### 1.1 El Short de historia: Segunda Guerra Mundial

Uno de los 3 Shorts de cada día trata de la **Segunda Guerra Mundial** y sus protagonistas (Hitler, Churchill, Stalin, Mussolini, Roosevelt, De Gaulle…), y de vez en cuando de lo que la rodea (entreguerras, Guerra Civil española, inicio de la Guerra Fría). Ideas que funcionan: operaciones y planes secretos (Mincemeat, Fortitude, el ejército fantasma), espías y engaños (Garbo), códigos (Enigma, los navajos), inventos de la guerra, decisiones y errores de los líderes, casualidades que cambiaron la historia, vida cotidiana, objetos y lugares con historia (el búnker, Bletchley Park, Pearl Harbor, Stalingrado, Normandía). Ve rotando entre bandos, frentes, años y personajes; no repitas temas de `TEMAS.md`.

- **Rigor:** la Segunda Guerra Mundial está llena de mitos y bulos. Verifica cada dato en al menos dos fuentes de referencia (Imperial War Museums, The National WWII Museum, United States Holocaust Memorial Museum, Britannica, BBC History, National Archives, historiadores reconocidos) y anótalas en la descripción. Descarta teorías de la conspiración («Hitler huyó a Argentina», etc.) salvo para desmentirlas con pruebas.
- **Tono divulgativo, nunca de glorificación:** cuenta los hechos sin admiración ni humor hacia los nazis ni sus líderes; deja claro el contexto cuando aparezcan (dictador responsable de la guerra y del Holocausto). Nada de chistes ni caras graciosas sobre víctimas, el Holocausto, crímenes de guerra o atrocidades: si el tema los toca, tono serio, música `marty-gots-a-plan.mp3` o la más tranquila, sin efectos de comedia y con respeto. Nunca negacionismo ni relativización.
- **Imagen:** **sin esvásticas, runas de las SS, banderas o saludos nazis**, ni fotos reales. Los muñecos llevan uniformes genéricos (gris, verde oliva, caqui) y los líderes se reconocen por rasgos y ropa (bigote, sombrero, puro), no por símbolos; a los dictadores, nunca con cara `feliz` ni en pose de héroe. En los fondos no escribas «nazi» ni nombres de símbolos en el prompt: describe el lugar y la época («1940s Berlin street», «WWII bunker interior», «English countryside manor 1940s») y revisa que no salgan símbolos ni texto; si salen, repite con otra semilla.
- **YouTube:** sin violencia gráfica, sangre ni cadáveres, y título y miniatura sin morbo. Así se respeta la excepción educativa/documental de YouTube; aun así, estos vídeos pueden tener anuncios limitados. Hashtags con `#historia #SegundaGuerraMundial` (y `#WW2`).
- La estructura GANCHO → SPIKE → PUENTE → BUCLE (sección 2) se aplica igual: el gancho puede ser una decisión o casualidad increíble («¿Y si te digo... que un cadáver engañó a Hitler?»).

## 2. Guion

- **Todos los vídeos duran entre 35 y 60 s** (duración final del MP4). Con la estructura de abajo, apunta a **50–58 s**: unas **165–190 palabras** en 14–20 frases cortas, **una por línea** en `guion.txt` (la plantilla acelera la voz un 10 %; con VoiceStudio M1 salen unas 3,3 palabras por segundo).
- Comprueba la duración tras `./curiosidades voz <n>` (la línea «Voz preparada: … en X s»; el vídeo dura X + 0,6 s): si queda por debajo de 35 s o por encima de 59 s, alarga o recorta el guion y vuelve a generar la voz **antes** de escribir las escenas. Mira también en `public/voces/<n>/voz.tiempos.json` en qué segundo empieza cada bloque. Ignora el aviso «La voz dura más de 40 s» (es de la plantilla original).

### Estructura obligatoria: GANCHO → SPIKE → PUENTE → BUCLE

| Bloque | Tiempo | Qué va |
|---|---|---|
| **GANCHO** | 0–3 s | La frase más sorprendente, **primero**. Sin introducción ni contexto. Es la primera línea: «¿Y si te digo... que <el dato más impactante>?» en ≤ 10 palabras. |
| **SPIKE** | 4–30 s | **Información nueva cada ~8 s** (3–4 datos o detalles con cifras). Sin relleno: cada frase genera la siguiente (causa → consecuencia, «y eso significa que…», «por eso…»). |
| **PUENTE** | 31–50 s | Empieza **exactamente** con «Pero esto es de lo que nadie habla...» y cuenta lo más desconocido o el giro. Retiene a quien iba a deslizar. |
| **BUCLE** | últimos 5 s | Una frase (~12–16 palabras) que **regresa al gancho** y enlaza con el principio, para que al repetirse el Short la última palabra lleve a «¿Y si te digo...». Ejemplo: «…y la próxima vez que la veas, acuérdate de lo que te dije al principio.» **No digas «Suscríbete»**: la marca lo pone en pantalla. |

- En las escenas: el último plano (el del BUCLE) **repite el escenario, el encuadre y la posición del protagonista del primer plano**, para que el salto del final al principio no se note; `conMarca(…, { bucle: "<primeras palabras de la frase del bucle>" })` pone el botón SUSCRÍBETE y @Ysitedigo-world durante esa frase y, en el último segundo, vuelve la burbuja «¿Y si te digo...?» en el mismo sitio que en el fotograma 0.
- Ancla un plano o efecto a cada dato del SPIKE y al «Pero» del PUENTE (cambio de escena con `barrido` y un sonido).
- Números escritos en palabras («quince centímetros»); en `meta.json` y la descripción sí van en cifras.
- Cada escena se ancla a una palabra que dice la voz: piensa una escena por frase y evita que la palabra de anclaje se repita antes (si se repite, usa `vez`). La frase del BUCLE repite palabras del GANCHO: ánclala con palabras que no estén antes o con `vez`.

## 3. Voz: VoiceStudio

La voz del canal es **VoiceStudio** (motor Supertonic 3, licencia OpenRAIL-M aceptada por el propietario; permite uso comercial), voz **`M1`** (cámbiala aquí si el propietario elige otra: M1, M3, M4 o M5). **No uses ElevenLabs para la voz.**

- `bash tools/instalar_voicestudio.sh` (instala VoiceStudio en `~/VoiceStudio` si no está —unos minutos— y arranca el backend en `http://127.0.0.1:3900`).
- `python3 tools/voz_voicestudio.py videos/<n>-<tema> videos/<n>-<tema>/guion.txt --voz M1` → `assets/voice/vNN.wav`.
- `python3 tools/curiosidades/unir_voz.py videos/<n>-<tema>/assets/voice` → une las frases en «curiosidades-animadas/Pon aquí tu voz».
- Si VoiceStudio falla, último recurso: voz local Kokoro (`pip install kokoro-onnx soundfile`; `python3 tools/narracion_expresiva.py <proyecto> <guion.json>`, formato en `videos/002-arboles-vs-estrellas/assets/voice/guion.json`; genera `lNN.wav`: únelos igual con `unir_voz.py` tras renombrarlos a `vNN.wav`). Explica el error en el resumen.

## 4. Montaje: Curiosidades Animadas

**Todos los Shorts se hacen con la plantilla Curiosidades Animadas** (muñecos 2D dentro de fondos en 2.5D, cámara en movimiento, subtítulos de 1–2 palabras) con la marca «¿Y si te digo?» (burbuja roja al empezar; en el BUCLE final, botón SUSCRÍBETE y @Ysitedigo-world y vuelta de la burbuja). Ejemplo completo y probado: **`videos/101-torre-eiffel/`** — léelo entero antes de empezar.

**Licencia de la plantilla:** se puede usar para publicar y monetizar, pero **no redistribuirla**: la carpeta `curiosidades-animadas/` está en `.gitignore` y nunca se sube. En el repo solo van nuestros ficheros (`tools/curiosidades/`, `videos/`). Al terminar un Short, cada `.txt` de «Vídeos listos» trae el crédito de la música (Creative Commons BY 4.0, Kevin MacLeod): **tiene que ir en la descripción de YouTube**.

1. **Instalar** (cada sesión empieza de cero, tarda unos minutos): `bash tools/curiosidades/instalar.sh` — descarga la plantilla, la instala para Linux, prepara `~/fondos-venv` (generador de fondos) y aplica `tools/curiosidades/parche.py`. Debe terminar en «Todo listo».
2. **Carpeta del Short:** `videos/<n>-<tema-corto>/`, con `n` = el mayor `n` de `videos/*/meta.json` + 1 (empiezan en 101; las carpetas `0NN-*` de HyperFrames no tienen `n`). Dentro:
   - `guion.txt` (sección 2).
   - `meta.json`: `n`, `titulo` (corto, sin «?» ni «/»), `subir` (título de YouTube < 70 caracteres con emoji y `#shorts`), `descripcion` (dato desarrollado, fuente, «🔔 Suscríbete…», una pregunta), `tags` (6–8 hashtags con `#YSiTeDigo`), `musica` (`sneaky-snitch.mp3`, `mischief-maker.mp3` o `marty-gots-a-plan.mp3`).
3. **Fondos (gratis, en local):** 3–4 escenarios que cuenten la historia (con 35–60 s hacen falta más planos: unos 12–18, uno por frase), verticales y sin personas en primer plano:
   `HF_HUB_DISABLE_XET=1 ~/fondos-venv/bin/python tools/curiosidades/fondos.py videos/<n>-<tema>/fondos <nombre> "<escena en inglés: lugar, época, luz, suelo despejado delante>" --semilla 7`
   (~1 min cada uno; crea `<nombre>.jpg` 1536×2752 y `<nombre>_prof.png`). **Míralos** (haz una hoja de contacto con PIL y ábrela con Read). Si salen texto, caras grandes, deformaciones o no se reconoce el tema, repite con otra `--semilla` o describe mejor la escena. Anota dónde está el suelo libre (u, v) y su profundidad: `d = pixel(<nombre>_prof.png, u, v) / 255` (blanco = cerca).
4. **Voz:** sección 3; luego `python3 tools/curiosidades/parche.py` y `cd curiosidades-animadas && ./curiosidades voz <n>`. Debe oír con claridad ≥ 90 % de las palabras; si no, revisa que `guion.txt` coincide con lo que dice la voz.
5. **Escenas (`videos/<n>-<tema>/idea.tsx`):** copia la estructura de `videos/101-torre-eiffel/idea.tsx` y mira también `curiosidades-animadas/src/ideas/1.tsx` … `5.tsx` (los planos hechos por la plantilla).
   - Importa de `../motor/...` y `../marca`; exporta `IDEA` = `conMarca({ id: "ys<n>", fondos: [...], musica, planos, sonidos }, PROTAGONISTA, { bucle: "<primeras palabras de la frase del bucle>" })`. (Los Shorts 101–107 son del formato anterior, con «Suscríbete» hablado y cierre negro: no copies ese final.)
   - Un plano por frase: `{ C, empieza: "<palabras exactas de la voz>", vez?, entrada: "barrido" | "fundido" }` (el primero `empieza: null`). Dentro, `E("palabra", vez)` = fotograma en que se dice; úsalo para gestos, textos y golpes.
   - Cámara siempre en movimiento: `encuadre(g)` con `x, y, zoom` que cambian con `suave(g, 0, dur, lineal)`; `useProyeccion(encuadre)` y `pro(u, v, d)` para poner muñecos/textos sobre el fondo; tamaño con `escalaMuneco(p, 0.22–0.33)`.
   - Muñecos: `Muneco` con `Personaje` (ropa, sombrero `gorra|chistera|bombin|gorro|peluca|ninguno`, bufanda, bigote, vestido…) y `pose` (`cara`: normal, chulo, susto, feliz, enfadado, triste, dormido; `andar`, `manoA/manoB`, `palo`, `gota`, `salto`, `mira`, `enMano`). Primer plano de cara: `escala` 2.4 con `y = 880 + 312 * escala` (como `Algo` en el ejemplo).
   - Textos sobre la escena con `TextoEscena` (Montserrat; cifras clave en rojo `ROJO`); efectos `Impacto`, `Halo`, `Copos`, `Niebla`, `LineasVelocidad`; flechas con el componente `Flecha` del ejemplo (la fuente no trae flechas ni emojis).
   - Sonidos de `public/comun/sfx/` anclados a palabras (`golpe`, `impacto`, `pop`, `ding`, `whoosh`, `monedas`, `tictac`, `aplausos`…).
   - Solo código nuevo en `videos/`; no edites `curiosidades-animadas/` a mano (se regenera; los cambios del motor van en `tools/curiosidades/parche.py` o `marca.tsx`).
6. **Comprobar:** `python3 tools/curiosidades/parche.py`, `./curiosidades tsc` hasta «El código está bien». Luego un fotograma por escena: `npx remotion still src/index.ts short-<n> <ruta>.png --props '{"n":<n>,"sinVoz":true,"variante":0}' --frame=<f> --scale=0.34` (fotogramas = segundo de la palabra × 30, de `public/voces/<n>/voz.tiempos.json`), júntalos en una hoja y **mírala**. Corrige muñecos cortados por los bordes, caras tapadas por los brazos, textos fuera de pantalla o sobre los subtítulos (y ≈ 1290) y flechas cortadas.
7. **Montar:** `./curiosidades montar <n> --variante 0` (siempre `--variante 0`: nuestros fondos tienen una sola versión). Tarda unos 40 s de render por cada segundo de vídeo (CPU): 25–40 min por Short. Lánzalo en segundo plano y mientras tanto prepara el Short siguiente (guion, fondos, voz y escenas); monta de uno en uno, no dos a la vez. Sale en `curiosidades-animadas/Vídeos listos/<n> - <titulo> (0).mp4` con su `.txt`. Cópialo a su carpeta como `videos/<n>-<tema-corto>/ysitedigo-<tema-corto>.mp4` y comprueba el audio con `npx hyperframes@0.10.0 audio <mp4> --json` (sin clipping).
8. **Guardar:** commit de `videos/<n>-<tema>/` (guion, meta, idea.tsx, fondos y `assets/voice/`) y del `.mp4`.

**Respaldo:** si la plantilla no se puede instalar o el montaje falla y no lo puedes arreglar, haz ese Short con HyperFrames como antes (plantilla `videos/002-arboles-vs-estrellas/`, su `CLAUDE.md`, `npx hyperframes@0.10.0 check/snapshot/render`, zona segura y 288–1248 / x 120–888) y explica el motivo en el resumen.

## 5. Publicación (vidIQ)

- Canal YouTube: `platformAccountId` **UC-z9_4NAkNl2HVwscexbE6w** (compruébalo con `vidiq_social_account_list`).
- Sube con `vidiq_video_upload` (`localFile` → ejecuta su comando de subida → vuelve a llamar con `uploadId` hasta `ready`).
- Un borrador por vídeo con `vidiq_social_post_draft_create`: `privacyStatus: "public"`, `categoryId: 27`, título < 70 caracteres con emoji (Shorts con `#shorts`), descripción con el dato desarrollado, la fuente, llamada a suscribirse, una pregunta para comentarios, **la línea «Música: …» del `.txt` de la plantilla** y 6–8 hashtags (`#YSiTeDigo` …), 8–12 etiquetas, y `publishAt` en la franja indicada por la tarea (zona horaria Europe/Madrid, siempre en el futuro).
- **Límite del plan gratuito de vidIQ: 3 subidas a YouTube al día.** No lo superes.
- **No publiques sin aprobación.** Muestra al usuario cada borrador (cuenta, título, descripción, hora, coste) y pregunta. Solo cuando responda aprobándolo en la sesión, llama a `vidiq_social_post_publish` (programa la publicación a su hora) y comprueba con `vidiq_social_post_status`.
- Tras publicar: añade cada vídeo a `TEMAS.md` (fecha, tema, fuente, carpeta `videos/<n>-<tema>/`, enlace) y haz push.

## 6. Si algo bloquea

Conector ausente, límite de vidIQ, red bloqueada: no improvises alternativas de pago. Deja hecho todo lo que puedas (vídeo renderizado y subido al repo) y explica en el resumen final qué falta y cómo resolverlo.
