#!/usr/bin/env python3
"""Adapta la plantilla Curiosidades Animadas al canal «¿Y si te digo?» y registra los Shorts del repo.

Uso:  python3 tools/curiosidades/parche.py [<carpeta_plantilla>]      (por defecto ./curiosidades-animadas)

Idempotente (se puede repetir). Hace:
  1. Linux en la nube: el motor usa el chrome-headless-shell del contenedor (remotion.media está bloqueado).
  2. Subtítulos: IdeaDef.subtitulosHasta (los quita en el cierre de marca).
  3. Copia tools/curiosidades/marca.tsx a src/marca.tsx.
  4. Registra cada Short de animadas/<carpeta>/ (meta.json, guion.txt, idea.tsx y fondos/):
       idea.tsx → src/ideas/ys<n>.tsx · fondos/* → public/ideas/ys<n>/ · guion.txt → Guiones/<n> - <titulo>.txt
     y genera src/ideas/ysitedigo.ts + herramientas/ideas_ysitedigo.json (que leen lista.ts y curiosidades.py).
"""
import json
import re
import shutil
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
PL = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else REPO / "curiosidades-animadas"
ANIMADAS = REPO / "animadas"
AQUI = Path(__file__).resolve().parent


def cambia(ruta, marca, viejo, nuevo):
    s = ruta.read_text(encoding="utf-8")
    if marca in s:
        return
    if viejo not in s:
        sys.exit(f"✗ No encuentro en {ruta.name} el texto a parchear: {viejo[:60]!r} (¿ha cambiado la plantilla?)")
    ruta.write_text(s.replace(viejo, nuevo, 1), encoding="utf-8")
    print(f"  parcheado {ruta.relative_to(PL)}")


if not (PL / "src" / "motor" / "video.tsx").exists():
    sys.exit(f"✗ No encuentro la plantilla en {PL}. Ejecuta antes tools/curiosidades/instalar.sh")

# 1. navegador en Linux
cfg = PL / "remotion.config.ts"
if "SHELL_LINUX" not in cfg.read_text(encoding="utf-8"):
    with cfg.open("a", encoding="utf-8") as f:
        f.write('''
// «¿Y si te digo?» · Linux en la nube (sin acceso a remotion.media): usa el chrome-headless-shell del contenedor.
import { existsSync } from "fs";
const SHELL_LINUX = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (process.platform === "linux" && existsSync(SHELL_LINUX)) {
  Config.setBrowserExecutable(SHELL_LINUX);
  Config.setChromiumOpenGlRenderer("swangle");
}
''')
    print("  parcheado remotion.config.ts")

# 2. subtítulos hasta una palabra
v = PL / "src" / "motor" / "video.tsx"
cambia(v, "subtitulosHasta", "  musica: string; // public/comun/musica/<archivo>\n};",
       "  musica: string; // public/comun/musica/<archivo>\n  subtitulosHasta?: string; // palabra de la voz desde la que se quitan los subtítulos (cierre de marca)\n};")
cambia(v, "hasta?: number }> = ({ tiempos, hasta })", "const Subtitulos: React.FC<{ tiempos: Tiempos }> = ({ tiempos }) => {",
       "const Subtitulos: React.FC<{ tiempos: Tiempos; hasta?: number }> = ({ tiempos, hasta }) => {")
cambia(v, "t >= hasta - 0.1", "  if (!actual || t > ultima.fin + 0.5) return null;",
       "  if (!actual || t > ultima.fin + 0.5 || (hasta !== undefined && t >= hasta - 0.1)) return null;")
cambia(v, "idea.subtitulosHasta ?", "<Subtitulos tiempos={tiempos} />",
       "<Subtitulos tiempos={tiempos} hasta={idea.subtitulosHasta ? segundoDe(tiempos, idea.subtitulosHasta) : undefined} />")

# 2b. mujeres con moño: el pelo se dibujaba solo por detrás de la cabeza y parecían calvas; se añade el flequillo
cambia(PL / "src" / "motor" / "muneco.tsx", "flequillo", "          {!p.moño && pelo()}\n",
       "          {!p.moño && pelo()}\n          {/* flequillo */}\n"
       "          {p.moño && p.pelo && (p.sombrero ?? \"ninguno\") === \"ninguno\" && (\n"
       "            <path d={`M -97 ${cy + 8} C -108 ${cy - 122}, 108 ${cy - 122}, 97 ${cy + 8} C 84 ${cy - 40}, 40 ${cy - 62}, 6 ${cy - 70} C -36 ${cy - 58}, -82 ${cy - 40}, -97 ${cy + 8} Z`} fill={p.pelo} stroke={TINTA} strokeWidth={LINEA} />\n"
       "          )}\n")

# 3. marca
shutil.copy2(AQUI / "marca.tsx", PL / "src" / "marca.tsx")

# 4. Shorts del canal
lista = PL / "src" / "ideas" / "lista.ts"
cambia(lista, "IDEAS_YS", 'import { IDEA_5 } from "./5";', 'import { IDEA_5 } from "./5";\nimport { IDEAS_YS } from "./ysitedigo";')
cambia(lista, "...IDEAS_YS", '  { n: 5, titulo: "El hielo que viajó a la India", idea: IDEA_5 },\n',
       '  { n: 5, titulo: "El hielo que viajó a la India", idea: IDEA_5 },\n  ...IDEAS_YS,\n')
py = PL / "herramientas" / "curiosidades.py"
cambia(py, "ideas_ysitedigo.json", "\n\ndef fallo(msg):",
       '\n# «¿Y si te digo?»: los Shorts del canal (los genera tools/curiosidades/parche.py)\n'
       '_YS = Path(__file__).resolve().parent / "ideas_ysitedigo.json"\n'
       'if _YS.exists():\n    IDEAS.update({int(k): v for k, v in json.loads(_YS.read_text(encoding="utf-8")).items()})\n'
       '\n\ndef fallo(msg):')

# 5. alineado de la voz: Whisper con el guion entero como «initial_prompt» a veces se salta frases enteras
#    (se quedaba en 6–30 palabras oídas de 90). Se transcribe también sin prompt y se queda el que más casa con el guion.
cambia(py, "_alinear_mejor",
       '    oidas = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in (s.words or []) if w.word.strip()]\n',
       '    oidas = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in (s.words or []) if w.word.strip()]\n'
       '    def _alinear_mejor(o):  # «¿Y si te digo?»: nº de palabras del guion que casan\n'
       '        sm = difflib.SequenceMatcher(None, [normal(w) for w in palabras_guion], [normal(w) for w, _, _ in o], autojunk=False)\n'
       '        return sum(b.size for b in sm.get_matching_blocks())\n'
       '    segs2, _ = modelo.transcribe(str(voz), language="es", word_timestamps=True, vad_filter=False, condition_on_previous_text=False)\n'
       '    oidas2 = [(w.word.strip(), float(w.start), float(w.end)) for s in segs2 for w in (s.words or []) if w.word.strip()]\n'
       '    if _alinear_mejor(oidas2) > _alinear_mejor(oidas):\n'
       '        oidas = oidas2\n')

importes, filas, meta_py = [], [], {}
for carpeta in sorted(ANIMADAS.glob("*/meta.json")) if ANIMADAS.exists() else []:
    d = carpeta.parent
    m = json.loads(carpeta.read_text(encoding="utf-8"))
    n = int(m["n"])
    titulo = m["titulo"]
    fichero = re.sub(r'[\\/:*?"<>|]', "", titulo)
    if (d / "fondos").is_dir():
        destino = PL / "public" / "ideas" / f"ys{n}"
        destino.mkdir(parents=True, exist_ok=True)
        for f in (d / "fondos").iterdir():
            shutil.copy2(f, destino / f.name)
    for viejo in (PL / "Guiones").glob(f"{n} - *.txt"):
        viejo.unlink()
    shutil.copy2(d / "guion.txt", PL / "Guiones" / f"{n} - {fichero}.txt")
    meta_py[n] = {"titulo": fichero, "subir": m["subir"], "descripcion": m.get("descripcion", ""), "tags": m["tags"], "musica": m.get("musica", "sneaky-snitch.mp3")}
    if not (d / "idea.tsx").exists():
        print(f"  · {d.name}: sin idea.tsx todavía (la voz ya se puede preparar; el vídeo aún no)")
        continue
    shutil.copy2(d / "idea.tsx", PL / "src" / "ideas" / f"ys{n}.tsx")
    importes.append(f'import {{ IDEA as YS{n} }} from "./ys{n}";')
    filas.append(f'  {{ n: {n}, titulo: {json.dumps(titulo, ensure_ascii=False)}, idea: YS{n} }},')

(PL / "src" / "ideas" / "ysitedigo.ts").write_text(
    "// Generado por tools/curiosidades/parche.py a partir de animadas/*/ (no editar a mano).\n"
    'import { IdeaDef } from "../motor/video";\n' + "\n".join(importes) +
    "\n\nexport const IDEAS_YS: { n: number; titulo: string; idea: IdeaDef }[] = [\n" + "\n".join(filas) + "\n];\n",
    encoding="utf-8")
(PL / "herramientas" / "ideas_ysitedigo.json").write_text(json.dumps(meta_py, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"✓ Plantilla adaptada; {len(filas)} Short(s) del canal listos para montar: {', '.join(str(k) for k in meta_py) or 'ninguno'}")
