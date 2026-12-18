# Especificación del Short (generado con el generador de escenas). Venus: un día dura más que un año.
VENUS = '<circle cx="{x}" cy="{y}" r="{r}" fill="#e9a640"/><ellipse cx="{x}" cy="{y1}" rx="{r2}" ry="{b}" fill="#c9791f" opacity="0.7"/><ellipse cx="{x}" cy="{y2}" rx="{r3}" ry="{b}" fill="#f6cf7a" opacity="0.6"/>'
def venus(x, y, r):
    return VENUS.format(x=x, y=y, r=r, y1=y - r * 0.3, y2=y + r * 0.35, r2=r * 0.95, r3=r * 0.9, b=r * 0.12)
def sun(x, y, r):
    rays = ''.join(f'<line x1="{x}" y1="{y - r - 12}" x2="{x}" y2="{y - r - 40}" transform="rotate({a} {x} {y})"/>' for a in range(0, 360, 45))
    return f'<g class="sun"><circle cx="{x}" cy="{y}" r="{r}" fill="#ffcc33"/><g stroke="#ffcc33" stroke-width="10" stroke-linecap="round">{rays}</g></g>'

HOOK = {
    'icon': f'<g>{venus(110, 80, 70)}</g>',
    'que': 'que en Venus un día dura',
    'name': 'MÁS QUE UN AÑO',
    'name_fs': 68,
    'name_kw': 'dura más',
}
SCENES = [
    {'id': 'imposible', 'els': [('sub', 'Suena imposible...', None), ('big', '¡PERO ES<br>VERDAD!', 'pero es', 96)],
     'art': '<circle cx="320" cy="200" r="150" fill="none" stroke="#fff" stroke-width="14"/><path class="tick" d="M245 205 L300 260 L400 145" fill="none" stroke="#e5141e" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>',
     'anim': ['tl.fromTo("{A} .tick", { strokeDasharray: 300, strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, 1.0);']},
    {'id': 'anio', 'els': [('white', '1 AÑO EN VENUS', None), ('big', '225 DÍAS', 'doscientos', 100), ('sub', 'terrestres, para dar la vuelta al Sol', 'terrestres')],
     'art': sun(320, 200, 55) + '<ellipse cx="320" cy="200" rx="270" ry="150" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 14" opacity="0.7"/><g class="orb">' + venus(590, 200, 30) + '</g>',
     'anim': ['tl.fromTo("{A} .orb", { rotation: 0 }, { rotation: -300, svgOrigin: "320 200", duration: {D}, ease: "none" }, 0);']},
    {'id': 'dia', 'els': [('white', '1 DÍA EN VENUS', None), ('sub', 'girar una vez sobre sí mismo:', 'en girar'), ('big', '243 DÍAS', 'doscientos', 100)],
     'art': venus(320, 200, 130) + '<path class="spin" d="M150 120 A190 120 0 0 1 490 120" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><polygon points="150,120 140,160 180,135" fill="#fff"/>',
     'anim': ['tl.fromTo("{A} .spin", { opacity: 0.2 }, { opacity: 1, duration: 0.6, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.6);']},
    {'id': 'antes', 'pad': 0.95, 'els': [('white', 'su año termina', 'su año'), ('big', 'ANTES QUE<br>SU DÍA', 'antes', 92)],
     'art': '<g font-family="Archivo Black, sans-serif" font-style="italic" font-size="40" fill="#fff"><text x="20" y="130">AÑO</text><text x="20" y="290">DÍA</text></g><rect class="b1" x="140" y="90" width="405" height="55" rx="12" fill="#e9a640"/><rect class="b2" x="140" y="250" width="437" height="55" rx="12" fill="#e5141e"/><g font-family="Inter, sans-serif" font-weight="900" font-size="34" fill="#0a0a0a"><text x="160" y="130">225</text><text x="160" y="290">243</text></g>',
     'anim': ['tl.fromTo("{A} .b1, {A} .b2", { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.9, stagger: 0.25, ease: "power3.out" }, 0.5);']},
    {'id': 'reves', 'els': [('white', 'y además gira', None), ('big', 'AL REVÉS', 'al revés', 100), ('sub', 'que casi todos los planetas', 'que casi')],
     'art': venus(320, 200, 120) + '<g class="arr"><path d="M470 110 A180 180 0 0 1 470 290" fill="none" stroke="#e5141e" stroke-width="16" stroke-linecap="round"/><polygon points="470,300 445,262 495,270" fill="#e5141e"/><path d="M170 290 A180 180 0 0 1 170 110" fill="none" stroke="#e5141e" stroke-width="16" stroke-linecap="round"/><polygon points="170,100 145,138 195,130" fill="#e5141e"/></g>',
     'anim': ['tl.fromTo("{A} .arr", { rotation: 0 }, { rotation: 40, svgOrigin: "320 200", duration: {D}, ease: "sine.inOut" }, 0);']},
    {'id': 'oeste', 'els': [('white', 'allí el Sol sale por el', 'allí'), ('big', 'OESTE', 'oeste', 100), ('pill', 'y se pone por el este', 'y se pone')],
     'art': '<clipPath id="oeste-clip"><rect x="0" y="0" width="640" height="300"/></clipPath><g clip-path="url(#oeste-clip)"><g class="sunr">' + sun(150, 300, 55) + '</g></g><line x1="20" y1="300" x2="620" y2="300" stroke="#fff" stroke-width="8"/><g font-family="Archivo Black, sans-serif" font-size="44" fill="#fff"><text x="115" y="370">O</text><text x="495" y="370">E</text></g>',
     'anim': ['tl.fromTo("{A} .sunr", { y: 120 }, { y: -30, duration: 1.6, ease: "power2.out" }, 0.4);']},
    'giro',
    {'id': 'amanecer', 'els': [('sub', 'de un amanecer...', None), ('white', '...al siguiente pasan', 'al siguiente'), ('big', '117 DÍAS', 'ciento', 100)],
     'art': '<clipPath id="amanecer-clip"><rect x="0" y="0" width="640" height="300"/></clipPath><g clip-path="url(#amanecer-clip)"><g class="sunr">' + sun(320, 300, 70) + '</g></g><line x1="20" y1="300" x2="620" y2="300" stroke="#fff" stroke-width="8"/>',
     'anim': ['tl.fromTo("{A} .sunr", { y: 120 }, { y: -20, duration: 3.6, ease: "sine.inOut" }, 0.4);', 'tl.fromTo("{A} .sun", { rotation: 0 }, { rotation: 45, svgOrigin: "320 300", duration: 5.5, ease: "none" }, 0.3);']},
    {'id': 'menos', 'els': [('white', 'en un año de Venus verías', None), ('big', 'MENOS DE 2', 'menos de', 100), ('sub', 'amaneceres', 'amaneceres')],
     'art': '<g class="s1">' + sun(190, 200, 70) + '</g><clipPath id="menos-clip"><rect x="0" y="0" width="470" height="400"/></clipPath><g clip-path="url(#menos-clip)"><g class="s2">' + sun(450, 200, 70) + '</g></g><line x1="470" y1="90" x2="470" y2="310" stroke="#fff" stroke-width="6" stroke-dasharray="12 10"/>',
     'anim': ['tl.fromTo("{A} .s1, {A} .s2", { scale: 0, transformOrigin: "center" }, { scale: 1, duration: 0.45, stagger: 0.4, ease: "back.out(2)" }, 0.6);']},
]
EXTRA_SFX = [('imposible', 'pop.mp3', 1.0, 0.35), ('antes', 'pop.mp3', 0.6, 0.3), ('oeste', 'sparkle.mp3', 0.5, 0.3), ('amanecer', 'pop.mp3', 3.6, 0.35)]
