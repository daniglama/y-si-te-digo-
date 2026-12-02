# Especificación del Short (generador de escenas). El estómago renueva su revestimiento cada ~3 días.

def stomach(cx, cy, s, fill='#e5141e', stroke='#fff'):
    # estómago estilizado en forma de «J» (centro cx, cy; escala s)
    p = (f'M{cx-60*s} {cy-150*s} L{cx-60*s} {cy-70*s} C{cx-60*s} {cy-20*s} {cx-130*s} {cy-10*s} {cx-130*s} {cy+50*s} '
         f'C{cx-130*s} {cy+140*s} {cx+20*s} {cy+170*s} {cx+110*s} {cy+110*s} C{cx+150*s} {cy+85*s} {cx+170*s} {cy+60*s} {cx+190*s} {cy+60*s} '
         f'L{cx+190*s} {cy+20*s} C{cx+150*s} {cy+20*s} {cx+120*s} {cy+50*s} {cx+90*s} {cy+60*s} '
         f'C{cx+40*s} {cy+75*s} {cx-10*s} {cy+40*s} {cx+10*s} {cy-20*s} C{cx+25*s} {cy-60*s} {cx-10*s} {cy-80*s} {cx-10*s} {cy-150*s} Z')
    return f'<path d="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{max(4, 10*s):.0f}" stroke-linejoin="round"/>'

def bubbles(cls='bub'):
    return ''.join(f'<circle class="{cls}" cx="{x}" cy="{y}" r="{r}" fill="#9be15d" opacity="0.85"/>' for x, y, r in [(290, 230, 12), (330, 200, 9), (310, 170, 14), (345, 250, 8)])

HOOK = {
    'icon': f'<g>{stomach(95, 80, 0.55)}</g>',
    'que': 'que tu estómago se renueva',
    'name': 'CADA POCOS DÍAS',
    'name_fs': 66,
    'name_kw': 'estrena',
}
SCENES = [
    {'id': 'acido', 'els': [('white', 'dentro de tu estómago hay', None), ('big', 'ÁCIDO<br>CLORHÍDRICO', 'ácido', 86)],
     'art': '<path d="M270 40 L370 40 L370 60 L355 60 L355 150 L450 330 Q460 360 430 360 L210 360 Q180 360 190 330 L285 150 L285 60 L270 60 Z" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="M240 270 L400 270 L440 345 Q445 352 430 352 L210 352 Q195 352 200 345 Z" fill="#9be15d" opacity="0.9"/>' + bubbles(),
     'anim': ['tl.fromTo("{A} .bub", { y: 40, opacity: 0 }, { y: -40, opacity: 1, duration: 1.0, stagger: { each: 0.25, repeat: 3 }, ease: "none" }, 0.5);']},
    {'id': 'ph', 'els': [('white', 'su pH puede bajar hasta', None), ('big', 'pH 1,5', 'uno coma', 100), ('pill', 'más ácido que el zumo de limón', 'más ácido')],
     'art': '<defs><linearGradient id="ph-grad" x1="0" x2="1"><stop offset="0" stop-color="#e5141e"/><stop offset="0.35" stop-color="#ffcc33"/><stop offset="0.5" stop-color="#4cc552"/><stop offset="1" stop-color="#3a5bff"/></linearGradient></defs><rect x="40" y="180" width="560" height="50" rx="25" fill="url(#ph-grad)"/><g font-family="Inter, sans-serif" font-weight="900" font-size="30" fill="#fff"><text x="35" y="275">0</text><text x="305" y="275">7</text><text x="575" y="275">14</text></g><g class="mk"><polygon points="100,170 85,130 115,130" fill="#fff"/><text x="60" y="115" font-family="Archivo Black, sans-serif" font-size="34" fill="#fff">1,5</text></g><g class="lim"><ellipse cx="135" cy="335" rx="40" ry="28" fill="#ffe14d"/><line x1="135" y1="240" x2="135" y2="305" stroke="#ffe14d" stroke-width="6" stroke-dasharray="8 8"/><text x="190" y="348" font-family="Inter, sans-serif" font-weight="900" font-size="32" fill="#ffe14d">limón ≈ 2,3</text></g>',
     'anim': ['tl.fromTo("{A} .mk", { x: 220, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 1.4);', 'tl.fromTo("{A} .lim", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 3.2);']},
    {'id': 'porque', 'pad': 1.0, 'els': [('sub', 'Entonces...', None), ('big', '¿POR QUÉ NO SE<br>DIGIERE A SÍ<br>MISMO?', 'por qué', 74)],
     'art': stomach(300, 200, 1.0) + '<text class="q" x="300" y="250" text-anchor="middle" font-family="Archivo Black, sans-serif" font-style="italic" font-size="150" fill="#fff">?</text>',
     'anim': ['tl.fromTo("{A} .q", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, 1.0);']},
    {'id': 'moco', 'els': [('white', 'lo protege una capa de', None), ('big', 'MOCO', 'moco', 100), ('pill', '+ bicarbonato', 'bicarbonato')],
     'art': '<rect x="40" y="290" width="560" height="90" rx="10" fill="#d9475a"/><g fill="#f08a9a">' + ''.join(f'<circle cx="{x}" cy="335" r="30"/>' for x in range(90, 600, 70)) + '</g><rect class="capa" x="40" y="230" width="560" height="60" rx="10" fill="#bfe9ff" opacity="0.75"/><g class="gotas" fill="#9be15d">' + ''.join(f'<circle cx="{x}" cy="{y}" r="14"/>' for x, y in [(110, 60), (230, 110), (350, 50), (470, 100), (560, 40)]) + '</g>',
     'anim': ['tl.fromTo("{A} .capa", { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.8, ease: "power3.out" }, 1.2);', 'tl.fromTo("{A} .gotas circle", { y: 0 }, { y: 95, duration: 0.6, yoyo: true, repeat: 3, stagger: 0.12, ease: "power2.in" }, 0.6);']},
    {'id': 'neutra', 'els': [('sub', 'bajo esa capa, la pared queda', None), ('big', 'CASI NEUTRA', 'casi neutra', 92), ('pill', 'pH ≈ 7', 'cercano')],
     'art': '<path class="esc" d="M320 30 L500 90 L500 200 Q500 320 320 380 Q140 320 140 200 L140 90 Z" fill="#0a0a0a" stroke="#fff" stroke-width="14" stroke-linejoin="round"/><path d="M245 205 L300 260 L400 150" fill="none" stroke="#4cc552" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" class="tick"/>',
     'anim': ['tl.fromTo("{A} .tick", { strokeDasharray: 300, strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, 1.0);']},
    'giro',
    {'id': 'desgaste', 'els': [('white', 'las células de la superficie', None), ('sub', 'trabajan en primera línea...', 'trabajan'), ('big', 'Y SE DESGASTAN', 'se desgastan', 84)],
     'art': ''.join(f'<rect class="cel c{i}" x="{40 + i * 112}" y="150" width="100" height="130" rx="22" fill="#f08a9a" stroke="#fff" stroke-width="6"/><circle class="cel c{i}" cx="{90 + i * 112}" cy="215" r="18" fill="#9b2335"/>' for i in range(5)),
     'anim': ['tl.to("{A} .c1, {A} .c3", { opacity: 0.25, y: 30, duration: 0.8, ease: "power2.in" }, 3.2);', 'tl.to("{A} .c0, {A} .c4", { opacity: 0.5, y: 15, duration: 0.8, ease: "power2.in" }, 3.8);']},
    {'id': 'tres', 'pad': 0.9, 'els': [('white', 'por eso se renuevan', None), ('sub', 'más o menos, cada', 'renuevan'), ('big', '3 DÍAS', 'tres días', 100)],
     'art': '<g class="rot"><path d="M190 200 A130 130 0 0 1 430 130" fill="none" stroke="#e5141e" stroke-width="22" stroke-linecap="round"/><polygon points="455,105 445,170 395,135" fill="#e5141e"/><path d="M450 200 A130 130 0 0 1 210 270" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><polygon points="185,295 195,230 245,265" fill="#fff"/></g><text x="320" y="235" text-anchor="middle" font-family="Archivo Black, sans-serif" font-style="italic" font-size="110" fill="#fff">3</text>',
     'anim': ['tl.fromTo("{A} .rot", { rotation: 0 }, { rotation: 360, svgOrigin: "320 200", duration: {D}, ease: "none" }, 0);']},
    {'id': 'rapido', 'pad': 0.9, 'els': [('white', 'es uno de los tejidos', None), ('big', 'MÁS RÁPIDOS', 'más rápido', 90), ('sub', 'en renovarse de todo tu cuerpo', 'que más')],
     'art': '<path class="rayo" d="M350 20 L210 220 L310 220 L270 380 L440 150 L335 150 L380 20 Z" fill="#ffcc33" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>',
     'anim': ['tl.fromTo("{A} .rayo", { opacity: 0.5 }, { opacity: 1, duration: 0.15, yoyo: true, repeat: 7, ease: "none" }, 0.9);']},
]
EXTRA_SFX = [('acido', 'pop.mp3', 1.1, 0.3), ('ph', 'pop.mp3', 3.3, 0.35), ('moco', 'pop.mp3', 2.6, 0.35), ('neutra', 'sparkle.mp3', 1.0, 0.3), ('tres', 'pop.mp3', 1.9, 0.35)]
