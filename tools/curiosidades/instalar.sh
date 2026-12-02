#!/usr/bin/env bash
# Instala la plantilla Curiosidades Animadas para «¿Y si te digo?» en Linux (sesiones en la nube) y la adapta al canal.
#   bash tools/curiosidades/instalar.sh
# Deja: <repo>/curiosidades-animadas (no se sube al repo: su licencia no permite redistribuirla) y ~/fondos-venv
# (generador local de fondos). Idempotente: si ya está, solo completa lo que falte y vuelve a parchear.
# Red necesaria: yss.ale-ferr.com, huggingface.co (+ CDN), download.pytorch.org, PyPI y npm (ya permitidos en «Default»).
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
PL="$REPO/curiosidades-animadas"

if [ ! -f "$PL/CLAUDE.md" ]; then
  echo "Descargo la plantilla Curiosidades Animadas …"
  mkdir -p "$PL"
  TMP="$(mktemp -d)"
  curl -fsSL https://yss.ale-ferr.com/gratis/curiosidades-animadas/descargar.sh -o "$TMP/descargar.sh"
  (cd "$PL" && bash "$TMP/descargar.sh")
  rm -rf "$TMP" "$PL/.DS_Store"
fi

cd "$PL"
[ -d node_modules/remotion ] || { echo "Instalo el motor de vídeo (npm ci) …"; npm ci --no-audit --no-fund --loglevel=error; }
if [ ! -x .venv/bin/python ]; then
  echo "Preparo Python (faster-whisper) …"
  command -v uv >/dev/null || pip install -q uv
  uv venv .venv --python 3.12 --quiet
  uv pip install --quiet --python .venv/bin/python -r instalar/requirements.txt
fi
cat > curiosidades <<'LANZ'
#!/usr/bin/env bash
cd "$(dirname "$0")"
exec .venv/bin/python herramientas/curiosidades.py "$@"
LANZ
chmod +x curiosidades

if [ ! -x "$HOME/fondos-venv/bin/python" ] || ! "$HOME/fondos-venv/bin/python" -c "import diffusers" 2>/dev/null; then
  echo "Preparo el generador local de fondos (~/fondos-venv) …"
  command -v uv >/dev/null || pip install -q uv
  uv venv "$HOME/fondos-venv" --python 3.12 --quiet --allow-existing
  uv pip install --quiet --python "$HOME/fondos-venv/bin/python" --index-url https://download.pytorch.org/whl/cpu torch==2.10.0
  uv pip install --quiet --python "$HOME/fondos-venv/bin/python" diffusers transformers accelerate pillow safetensors
fi

python3 "$REPO/tools/curiosidades/parche.py" "$PL"
./curiosidades comprobar
