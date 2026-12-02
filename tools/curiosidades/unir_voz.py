#!/usr/bin/env python3
"""Une las frases de VoiceStudio (assets/voice/vNN.wav) en un solo MP3 para la plantilla.

Uso:  python3 tools/curiosidades/unir_voz.py <carpeta_con_vNN.wav> [--pausa 0.28]
Deja el resultado en curiosidades-animadas/Pon aquí tu voz/voz-<carpeta>.mp3 (el más reciente es el que usa
«./curiosidades voz N»). La plantilla ya acelera la voz un 10 % y la nivela.
"""
import argparse
import subprocess
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser()
ap.add_argument("carpeta")
ap.add_argument("--pausa", type=float, default=0.28)
a = ap.parse_args()
d = Path(a.carpeta)
frases = sorted(d.glob("v[0-9][0-9].wav"))
if not frases:
    raise SystemExit(f"✗ No hay vNN.wav en {d}")
entradas, filtro = [], ""
for i, f in enumerate(frases):
    entradas += ["-i", str(f)]
    filtro += f"[{i}:a]aresample=44100,aformat=channel_layouts=mono,apad=pad_dur={a.pausa}[a{i}];"
filtro += "".join(f"[a{i}]" for i in range(len(frases))) + f"concat=n={len(frases)}:v=0:a=1[out]"
destino = REPO / "curiosidades-animadas" / "Pon aquí tu voz" / f"voz-{d.resolve().parent.parent.name}.mp3"
destino.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", filtro, "-map", "[out]", "-b:a", "192k", str(destino)], check=True)
destino.touch()
print(f"✓ {len(frases)} frases unidas en «{destino.relative_to(REPO)}»")
