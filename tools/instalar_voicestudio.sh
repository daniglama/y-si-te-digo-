#!/usr/bin/env bash
# Instala (si hace falta) y arranca VoiceStudio en modo servidor (solo backend, CPU)
# con el motor Supertonic 3, para generar voz en español cuando ElevenLabs no tiene saldo.
#
# Uso:  bash tools/instalar_voicestudio.sh
# Deja el backend escuchando en http://127.0.0.1:3900 (log en /tmp/voicestudio-backend.log).
#
# Requisitos de red del entorno: github.com, PyPI, download.pytorch.org,
# download-r2.pytorch.org, huggingface.co y us.aws.cdn.hf.co (ya permitidos en «Default").
# Licencia: Supertonic 3 = SDK MIT + pesos OpenRAIL-M (uso comercial permitido con
# restricciones de uso responsable). Aceptada por el propietario del canal el 2026-11-30.
set -euo pipefail

VS_DIR="${VS_DIR:-$HOME/VoiceStudio}"
VS_COMMIT="f78adcdaf6ec06054d2b7adfe7a72561544a18e3"   # versión probada (0.5.9-beta.11)
API="http://127.0.0.1:3900"
LOG="/tmp/voicestudio-backend.log"

if curl -s -m 2 "$API/health" | grep -q '"status":"ok"'; then
  curl -s -X POST "$API/api/settings/license" -H 'Content-Type: application/json' \
    -d '{"engine_id":"supertonic3","accepted":true}' >/dev/null
  echo "VoiceStudio ya está en marcha en $API"; exit 0
fi

if [ ! -x "$VS_DIR/.venv/bin/python" ]; then
  echo "Instalando VoiceStudio en $VS_DIR …"
  if [ ! -d "$VS_DIR/.git" ]; then
    git clone -q https://github.com/debpalash/VoiceStudio.git "$VS_DIR"
  fi
  git -C "$VS_DIR" fetch -q origin "$VS_COMMIT" 2>/dev/null || git -C "$VS_DIR" fetch -q origin
  git -C "$VS_DIR" checkout -q "$VS_COMMIT"
  command -v uv >/dev/null || pip install -q uv
  # PyTorch solo-CPU + extra de Supertonic (sin --group cpu, uv instalaría la build CUDA).
  (cd "$VS_DIR" && uv sync --locked --no-group cuda --group cpu --extra supertonic \
     && uv run --no-sync python scripts/setup.py)
fi

echo "Arrancando el backend …"
(cd "$VS_DIR" && OMNIVOICE_DEVICE=cpu OMNIVOICE_TTS_BACKEND=supertonic3 HF_HUB_DISABLE_XET=1 \
   nohup .venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 3900 >"$LOG" 2>&1 &)

for _ in $(seq 1 120); do
  curl -s -m 2 "$API/health" | grep -q '"status":"ok"' && break
  sleep 3
done
curl -s -m 2 "$API/health" | grep -q '"status":"ok"' || { echo "El backend no arrancó; mira $LOG"; tail -20 "$LOG"; exit 1; }

# Licencia OpenRAIL-M de Supertonic 3, aceptada por el propietario del canal.
curl -s -X POST "$API/api/settings/license" -H 'Content-Type: application/json' \
  -d '{"engine_id":"supertonic3","accepted":true}' >/dev/null

if curl -s "$API/engines/tts" | python3 -c "import json,sys; d=json.load(sys.stdin); e=[b for b in d['backends'] if b['id']=='supertonic3'][0]; sys.exit(0 if e['available'] else 1)"; then
  echo "VoiceStudio listo con Supertonic 3 en $API"
else
  echo "Supertonic 3 no está disponible; mira $LOG"; exit 1
fi
