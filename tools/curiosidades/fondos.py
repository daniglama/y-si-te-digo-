#!/usr/bin/env python3
"""Genera los fondos de un Short animado (Curiosidades Animadas) gratis y en local (CPU).

Uso:
    ~/fondos-venv/bin/python tools/curiosidades/fondos.py <carpeta_destino> <nombre> "<descripción de la escena>" [--semilla 1] [--pasos 6]

Crea <carpeta_destino>/<nombre>.jpg (1536×2752, 9:16) y <nombre>_prof.png (mapa de profundidad en grises,
blanco = cerca) que el motor usa para el efecto 3D. Modelos: LCM Dreamshaper v7 (MIT) para la imagen y
Depth Anything V2 Small (Apache-2.0) para la profundidad. Unos 1-2 min por fondo con 4 CPU.
La primera vez descarga los modelos de huggingface.co (~2,2 GB).
"""
import argparse
import os
import time

import torch
from PIL import Image, ImageFilter, ImageOps

ANCHO, ALTO = 1536, 2752  # tamaño que esperan los fondos de la plantilla
ESTILO = ("storybook cartoon illustration background, painterly digital art, rich warm colors, soft cinematic light, "
          "detailed environment, clear foreground floor area, depth, wide establishing shot, empty scene, no people, no text")
NEGATIVO = "people, person, character, face, text, letters, watermark, logo, signature, blurry, lowres, deformed, frame, border"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("destino")
    ap.add_argument("nombre")
    ap.add_argument("escena")
    ap.add_argument("--semilla", type=int, default=1)
    ap.add_argument("--pasos", type=int, default=6)
    a = ap.parse_args()
    os.makedirs(a.destino, exist_ok=True)
    torch.set_num_threads(os.cpu_count() or 4)
    t0 = time.time()

    from diffusers import DiffusionPipeline
    pipe = DiffusionPipeline.from_pretrained("SimianLuo/LCM_Dreamshaper_v7", torch_dtype=torch.float32, safety_checker=None)
    pipe.set_progress_bar_config(disable=True)
    g = torch.Generator().manual_seed(a.semilla)
    img = pipe(prompt=f"{a.escena}, {ESTILO}", negative_prompt=NEGATIVO, width=512, height=912,
               num_inference_steps=a.pasos, guidance_scale=8.0, generator=g).images[0]
    img = img.resize((ANCHO, ALTO), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    ruta = os.path.join(a.destino, f"{a.nombre}.jpg")
    img.save(ruta, quality=92)

    from transformers import pipeline as tpipe
    prof = tpipe("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf")(img.resize((768, 1376)))["depth"]
    # mismo convenio que los fondos de la plantilla: blanco = cerca, negro = lejos, usando todo el rango
    prof = ImageOps.autocontrast(prof.convert("L"), cutoff=1).resize((ANCHO, ALTO), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
    prof.save(os.path.join(a.destino, f"{a.nombre}_prof.png"))
    print(f"✓ {ruta} y su profundidad en {time.time() - t0:.0f} s")

if __name__ == "__main__":
    main()
