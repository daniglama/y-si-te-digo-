#!/usr/bin/env python3
"""Genera la narración de un vídeo con VoiceStudio (motor Supertonic 3), una frase por archivo.

Uso:
    python3 tools/voz_voicestudio.py <proyecto> <guion.txt> [--voz M1] [--velocidad 1.0]

<guion.txt>: una frase por línea (líneas vacías se ignoran). Escribe los números en palabras.
Crea <proyecto>/assets/voice/vNN.wav (48 kHz mono, con ecualización de narrador) e imprime
la duración de cada uno para colocarlos como <audio> en index.html.

Requiere el backend en marcha: bash tools/instalar_voicestudio.sh
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
import urllib.request

API = os.environ.get("VOICESTUDIO_API", "http://127.0.0.1:3900")
CHAIN = ("highpass=f=70,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=2,"
         "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2,"
         "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
         "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
         "alimiter=limit=0.89")


def speak(text, voice, speed, out):
    # «lang»/«supertonic-3»: servidor `supertonic serve` de PyPI (respaldo si no se puede clonar VoiceStudio).
    body = json.dumps({"model": os.environ.get("VOICESTUDIO_MODEL", "supertonic3"), "voice": voice,
                       "language": "es", "lang": "es", "input": text,
                       "speed": speed, "response_format": "wav"}).encode()
    req = urllib.request.Request(f"{API}/v1/audio/speech", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r, open(out, "wb") as f:
        f.write(r.read())
    with open(out, "rb") as f:
        if f.read(4) != b"RIFF":
            raise RuntimeError(f"VoiceStudio no devolvió audio para: {text!r}")


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", path]).strip())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("proyecto")
    ap.add_argument("guion")
    ap.add_argument("--voz", default=os.environ.get("VOICESTUDIO_VOZ", "M1"))
    ap.add_argument("--velocidad", type=float, default=1.0)
    a = ap.parse_args()
    lines = [l.strip() for l in open(a.guion, encoding="utf-8") if l.strip()]
    out_dir = os.path.join(a.proyecto, "assets", "voice")
    os.makedirs(out_dir, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="vs-")
    for i, text in enumerate(lines, 1):
        raw = os.path.join(tmp, f"v{i:02d}_raw.wav")
        final = os.path.join(out_dir, f"v{i:02d}.wav")
        speak(text, a.voz, a.velocidad, raw)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", CHAIN, "-ar", "48000", "-ac", "1", final],
                       check=True)
        print(f"v{i:02d} {duration(final):.3f} | {text}")


if __name__ == "__main__":
    sys.exit(main())
