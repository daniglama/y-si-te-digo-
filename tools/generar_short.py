#!/usr/bin/env python3
"""Genera un Short de «¿Y si te digo?» (HyperFrames) a partir de una especificación.
Uso: python3 tools/generar_short.py <proyecto> <proyecto>/spec.py
Toma hook/bg/giro/outro de ysitedigo-pulpo/ y la voz de <proyecto>/assets/voice/vNN.wav + guion.txt.
"""
import math, os, re, subprocess, sys, runpy

proj = os.path.abspath(sys.argv[1])
spec = runpy.run_path(sys.argv[2])
PULPO = os.path.join(os.path.dirname(proj.rstrip('/')), 'ysitedigo-pulpo')
voice_dir = os.path.join(proj, 'assets/voice')
lines = [l.strip() for l in open(os.path.join(voice_dir, 'guion.txt'), encoding='utf-8') if l.strip()]

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode())
vd = [dur(os.path.join(voice_dir, f'v{i+1:02d}.wav')) for i in range(len(lines))]

STY = {
 'sub': ("font-family:'Inter',sans-serif;font-weight:700;line-height:1.18;color:#d8d8d8;", 50, 1.18, 0.56),
 'white': ("font-family:'Archivo Black',sans-serif;font-style:italic;line-height:1.1;color:#fff;", 58, 1.1, 0.72),
 'big': ("font-family:'Archivo Black',sans-serif;font-style:italic;line-height:1.02;color:#e5141e;-webkit-text-stroke:4px #fff;paint-order:stroke fill;text-shadow:0 0 50px rgba(229,20,30,0.7);letter-spacing:-0.01em;", 100, 1.02, 0.70),
 'pill': ("font-family:'Inter',sans-serif;font-weight:900;line-height:1.3;color:#0a0a0a;", 40, 1.3, 0.58),
}
ANIM = {
 'sub': ('{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: 0.38, ease: "power3.out" }'),
 'white': ('{ opacity: 0, y: 30 }', '{ opacity: 1, y: 0, duration: 0.38, ease: "power3.out" }'),
 'big': ('{ opacity: 0, scale: 1.9 }', '{ opacity: 1, scale: 1, duration: 0.35, ease: "power4.in" }'),
 'pill': ('{ opacity: 0, scale: 0.4 }', '{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.5)" }'),
}

def kw_time(line, d, kw):
    if kw is None:
        return 0.2
    i = line.lower().find(kw.lower())
    assert i >= 0, (kw, line)
    return round(0.18 + d * i / len(line), 2)

def scene_html(sid, D, line, d, els, art, artanim):
    css, divs, anims = [], [], []
    top = 320
    for k, (kind, text, kw, *opt) in enumerate(els):
        style, fs, lh, cw = STY[kind]
        if opt: fs = opt[0]
        width = 720 if kind != 'pill' else 640
        plain = re.sub(r'<[^>]+>', '\n', text)
        maxlen = max(len(s) for s in plain.split('\n'))
        if kind == 'big' and not opt:
            fs = min(100, int(width / (cw * maxlen)))
        cpl = max(1, int(width / (cw * fs)))
        nl = sum(max(1, math.ceil(len(s) / cpl)) for s in plain.split('\n'))
        h = nl * fs * lh + (34 if kind == 'pill' else 0)
        t = kw_time(line, d, kw)
        eid = f'{sid}-e{k}'
        if kind == 'pill':
            css.append(f"#{eid} {{ position:absolute; left:190px; top:{int(top)}px; width:640px; padding:14px 18px 20px; border-radius:20px; background:#fff; text-align:center; {style}font-size:{fs}px; }}")
        else:
            css.append(f"#{eid} {{ position:absolute; left:150px; top:{int(top)}px; width:720px; text-align:center; {style}font-size:{fs}px; }}")
        divs.append(f'<div id="{eid}" class="clip" data-start="{t:.2f}" data-duration="{D - t:.2f}">{text}</div>')
        a, b = ANIM[kind]
        anims.append(f'tl.fromTo("#{eid}", {a}, {b}, {t + 0.02:.2f});')
        top += h + 26
    assert top < 830, (sid, top)
    ids = [f'"#{sid}-e{k}"' for k in range(len(els))]
    artsvg = ''
    if art:
        css.append(f"#{sid}-art {{ position:absolute; left:140px; top:850px; width:640px; height:400px; }}")
        artsvg = f'<svg id="{sid}-art" class="clip" data-start="0" data-duration="{D:.2f}" viewBox="0 0 640 400" data-layout-ignore>{art}</svg>'
        anims.insert(0, f'tl.fromTo("#{sid}-art", {{ opacity: 0, scale: 0.6 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)" }}, 0.3);')
        anims.insert(1, f'tl.fromTo("#{sid}-art", {{ y: 0 }}, {{ y: -20, duration: {D - 1.2:.2f}, ease: "sine.inOut", immediateRender: false }}, 0.8);')
        for a in artanim:
            anims.append(a.replace('{A}', f'#{sid}-art').replace('{D}', f'{D:.2f}'))
        ids.append(f'"#{sid}-art"')
    anims.append(f'tl.to([{", ".join(ids)}], {{ opacity: 0, y: -60, duration: 0.26, stagger: 0.015, ease: "power2.in" }}, {D - 0.3:.2f});')
    nl = '\n    '
    return f'''<template>
  <style>
    #root {{ position: absolute; inset: 0; }}
    {nl.join(css)}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920">
    {artsvg}
    {nl.join(divs)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {nl.join(anims)}
    window.__timelines["{sid}"] = tl;
  </script>
</template>
'''

# --- timeline ---
scenes = []  # (id, start, dur, voice_start)
t = 0.0
H = spec['HOOK']
hook_d = round(0.30 + vd[0] + H.get('pad', 0.55), 2)
scenes.append(('hook', 0.0, hook_d, 0.30)); t = hook_d
for i, sc in enumerate(spec['SCENES']):
    li = i + 1
    if sc == 'giro':
        D = max(2.0, round(vd[li] + 0.75, 2)); sid = 'giro'
    else:
        D = round(0.18 + vd[li] + sc.get('pad', 0.55), 2); sid = sc['id']
    scenes.append((sid, round(t, 2), D, round(t + 0.18, 2))); t += D
li = len(lines) - 1
scenes.append(('outro', round(t, 2), 4.6, round(t + 0.18, 2))); t += 4.6
TOTAL = round(t, 2)
assert len(scenes) == len(lines), (len(scenes), len(lines))

comp = os.path.join(proj, 'compositions')
# hook
hook = open(os.path.join(PULPO, 'compositions/hook.html'), encoding='utf-8').read()
hook = re.sub(r'<svg id="hook-icon" viewBox="0 0 220 160">.*?</svg>', f'<svg id="hook-icon" viewBox="0 0 220 160">{H["icon"]}</svg>', hook, flags=re.S)
hook = hook.replace('<div id="hook-que">que el pulpo tiene</div>', f'<div id="hook-que">{H["que"]}</div>')
hook = hook.replace('<div id="hook-name">3 CORAZONES</div>', f'<div id="hook-name">{H["name"]}</div>')
hook = hook.replace('font-size: 88px; line-height: 1; color: #fff;', f'font-size: {H.get("name_fs", 88)}px; line-height: 1; color: #fff;')
hook = hook.replace('data-duration="3.5"', f'data-duration="{hook_d}"').replace('data-duration="2.30"', f'data-duration="{hook_d - 1.2:.2f}"')
# name appears when spoken
name_t = kw_time(lines[0], vd[0], H['name_kw']) + 0.12
hook = hook.replace('ease: "power4.out" }, 1.75);', f'ease: "power4.out" }}, {name_t:.2f});')
hook = hook.replace('duration: 2.70, ease: "sine.inOut" }, 0.5);', f'duration: {hook_d - 0.8:.2f}, ease: "sine.inOut" }}, 0.5);')
hook = hook.replace('stagger: 0.02, ease: "power2.in" }, 3.20);', f'stagger: 0.02, ease: "power2.in" }}, {hook_d - 0.3:.2f});')
hook = hook.replace('#hook-sub { position: absolute; left: 140px; top: 800px; width: 740px;', '#hook-sub { position: absolute; left: 120px; top: 800px; width: 660px;')
open(os.path.join(comp, 'hook.html'), 'w', encoding='utf-8').write(hook)

# bg, giro, outro
bg = open(os.path.join(PULPO, 'compositions/bg.html'), encoding='utf-8').read().replace('49.12', f'{TOTAL}')
open(os.path.join(comp, 'bg.html'), 'w', encoding='utf-8').write(bg)
gd = [s for s in scenes if s[0] == 'giro'][0][2]
giro = open(os.path.join(PULPO, 'compositions/giro.html'), encoding='utf-8').read()
giro = giro.replace('data-duration="1.84"', f'data-duration="{gd - 0.16:.2f}"').replace('}, 1.70);', f'}}, {gd - 0.3:.2f});')
open(os.path.join(comp, 'giro.html'), 'w', encoding='utf-8').write(giro)
outro = open(os.path.join(PULPO, 'compositions/outro.html'), encoding='utf-8').read().replace('data-duration="3.99"', 'data-duration="4.6"').replace('data-duration="3.49"', 'data-duration="4.1"').replace('data-duration="3.09"', 'data-duration="3.7"').replace('data-duration="2.89"', 'data-duration="3.5"')
open(os.path.join(comp, 'outro.html'), 'w', encoding='utf-8').write(outro)

for i, sc in enumerate(spec['SCENES']):
    if sc == 'giro': continue
    sid, st, D, vs = scenes[i + 1]
    html = scene_html(sid, D, lines[i + 1], vd[i + 1], sc['els'], sc.get('art', ''), sc.get('anim', []))
    open(os.path.join(comp, f'{sid}.html'), 'w', encoding='utf-8').write(html)

# index
z = 2
sc_divs = []
for sid, st, D, vs in scenes:
    sc_divs.append(f'''      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html"
        data-start="{st}" data-duration="{D}" data-track-index="1" data-track-kind="graphics"
        data-width="1080" data-height="1920" style="z-index: {z}"></div>'''); z += 1
vo = [f'      <audio id="vo-v{i+1:02d}" class="clip" src="assets/voice/v{i+1:02d}.wav" data-start="{s[3]:.2f}" data-duration="{vd[i]:.3f}" data-track-index="2" data-volume="1"></audio>' for i, s in enumerate(scenes)]
sfx = [('impact-bass-2.mp3', 0.0, 2.5, 0.45)]
for k, s in enumerate(scenes[1:]):
    sfx.append(('whoosh.mp3' if k % 2 else 'whoosh-short.mp3', round(s[1] - 0.08, 2), 0.57, 0.4))
    if s[0] in ('giro', 'outro'):
        sfx.append(('impact-bass-1.mp3', round(s[1] + 0.2, 2), 2.1, 0.45))
sfx.append(('sparkle.mp3', round(name_t, 2), 1.8, 0.3))
for x in spec.get('EXTRA_SFX', []):
    sid, f, rel, vol = x
    s = [q for q in scenes if q[0] == sid][0]
    sfx.append((f, round(s[1] + rel, 2), 1.0 if 'pop' in f else 1.8, vol))
lens = {'impact-bass-2.mp3': 2.5, 'impact-bass-1.mp3': 2.1, 'pop.mp3': 0.7, 'sparkle.mp3': 1.8}
sfx_html = []
for k, (f, st, d_, vol) in enumerate(sfx):
    d_ = lens.get(f, d_)
    sfx_html.append(f'      <audio id="sfx-{k:02d}" class="clip" src="assets/sfx/{f}" data-start="{st:.2f}" data-duration="{d_}" data-track-index="{3 + k % 2}" data-volume="{vol}"></audio>')
idx = open(os.path.join(PULPO, 'index.html'), encoding='utf-8').read()
head = idx.split('<!-- Fondo persistente')[0].replace('data-duration="49.12"', f'data-duration="{TOTAL}"')
nl = '\n'
out = head + f'''<!-- Fondo persistente (textura, brillos rojos, interrogaciones) -->
      <div id="bg" data-composition-id="bg" data-composition-src="compositions/bg.html"
        data-start="0" data-duration="{TOTAL}" data-track-index="0" data-track-kind="graphics"
        data-width="1080" data-height="1920" style="z-index: 1"></div>

      <!-- Escenas, una detrás de otra -->
{nl.join(sc_divs)}

      <!-- Narración (VoiceStudio, Supertonic 3, voz M1), una frase por clip -->
{nl.join(vo)}

      <!-- Efectos de sonido (Pixabay, incluidos con HyperFrames), por debajo de la voz -->
{nl.join(sfx_html)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
open(os.path.join(proj, 'index.html'), 'w', encoding='utf-8').write(out)
print('TOTAL', TOTAL)
for s in scenes: print(s)
