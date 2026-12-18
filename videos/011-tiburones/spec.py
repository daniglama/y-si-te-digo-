# Especificación del Short (generador de escenas). Los tiburones son más antiguos que los árboles.

def shark(x, y, s, fill='#9aa7b4'):
    # silueta de tiburón mirando a la derecha (centro aprox. x, y)
    p = (f'M{x-150*s} {y} C{x-90*s} {y-40*s} {x+40*s} {y-55*s} {x+150*s} {y-5*s} '
         f'C{x+120*s} {y+25*s} {x+40*s} {y+45*s} {x-60*s} {y+35*s} L{x-80*s} {y+75*s} L{x-100*s} {y+30*s} '
         f'L{x-150*s} {y+10*s} L{x-200*s} {y+60*s} L{x-185*s} {y} L{x-205*s} {y-60*s} Z '
         f'M{x-10*s} {y-42*s} L{x+20*s} {y-110*s} L{x+50*s} {y-40*s} Z')
    return f'<path d="{p}" fill="{fill}" stroke="#fff" stroke-width="{max(3, 6*s):.0f}" stroke-linejoin="round"/><circle cx="{x+95*s}" cy="{y-12*s}" r="{6*s}" fill="#0a0a0a"/>'

def tree(x, y, s):
    return (f'<rect x="{x-14*s}" y="{y-20*s}" width="{28*s}" height="{120*s}" fill="#8a5a2b"/>'
            f'<circle cx="{x}" cy="{y-70*s}" r="{75*s}" fill="#3fa34d"/><circle cx="{x-60*s}" cy="{y-30*s}" r="{50*s}" fill="#358a41"/><circle cx="{x+60*s}" cy="{y-30*s}" r="{50*s}" fill="#358a41"/>')

HOOK = {
    'icon': '<g transform="translate(-5 0) scale(0.66)"><path d="M60 150 Q110 60 170 30 Q175 90 215 150 Z" fill="#9aa7b4" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M20 150 Q70 135 120 150 T220 150 T320 150" fill="none" stroke="#3a8bff" stroke-width="10" stroke-linecap="round"/></g>',
    'que': 'que los tiburones son más antiguos',
    'name': 'QUE LOS ÁRBOLES',
    'name_fs': 60,
    'pad': 0.95,
    'name_kw': 'que los árboles',
}
SCENES = [
    {'id': 'escamas', 'els': [('white', 'sus escamas más antiguas', None), ('big', '450 MILLONES', 'cuatrocientos', 84), ('sub', 'de años', 'de años')],
     'art': shark(340, 200, 1.25),
     'anim': ['tl.fromTo("{A} path", { x: -60 }, { x: 40, duration: {D}, ease: "sine.inOut" }, 0);']},
    {'id': 'arboles', 'els': [('white', 'los primeros árboles', None), ('sub', 'aparecieron hace unos', 'aparecieron'), ('big', '385 MILLONES', 'trescientos', 84)],
     'art': '<g class="tr">' + tree(320, 270, 1.3) + '</g><line x1="60" y1="398" x2="580" y2="398" stroke="#fff" stroke-width="6"/>',
     'anim': ['tl.fromTo("{A} .tr", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 1.0, ease: "back.out(1.4)" }, 0.5);']},
    {'id': 'ventaja', 'pad': 0.8, 'els': [('white', 'los tiburones les sacan', None), ('big', '+65 MILLONES', 'sesenta', 84), ('sub', 'de años de ventaja', 'de años')],
     'art': '<line x1="40" y1="250" x2="600" y2="250" stroke="#fff" stroke-width="8" stroke-linecap="round"/><rect class="gap" x="90" y="225" width="200" height="50" rx="10" fill="#e5141e"/><g font-family="Archivo Black, sans-serif" font-size="30" fill="#fff"><text x="45" y="320">450</text><text x="245" y="320">385</text><text x="515" y="320">hoy</text></g>' + shark(110, 150, 0.45) + tree(290, 190, 0.45),
     'anim': ['tl.fromTo("{A} .gap", { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 1.0, ease: "power3.out" }, 1.2);']},
    {'id': 'musgo', 'els': [('white', 'en tierra solo había', None), ('big', 'PLANTAS<br>DIMINUTAS', 'plantas', 86), ('pill', 'de pocos centímetros', 'de pocos')],
     'art': '<line x1="40" y1="330" x2="600" y2="330" stroke="#8a5a2b" stroke-width="14" stroke-linecap="round"/>' + ''.join(f'<g class="br"><path d="M{x} 330 Q{x - 6} 300 {x + 4} 280" fill="none" stroke="#4cc552" stroke-width="7" stroke-linecap="round"/><ellipse cx="{x + 6}" cy="278" rx="10" ry="6" fill="#4cc552"/></g>' for x in range(80, 600, 55)),
     'anim': ['tl.fromTo("{A} .br", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, 1.0);']},
    {'id': 'indiscutibles', 'pad': 0.8, 'els': [('sub', 'incluso con los fósiles indiscutibles', None), ('big', '420 MILLONES', 'cuatrocientos', 84), ('pill', '...siguen ganando', 'siguen')],
     'art': '<g class="cup"><path d="M230 60 L410 60 L400 170 Q390 240 320 250 Q250 240 240 170 Z" fill="#ffcc33" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><path d="M235 90 Q170 90 180 150 Q190 190 245 190" fill="none" stroke="#ffcc33" stroke-width="16"/><path d="M405 90 Q470 90 460 150 Q450 190 395 190" fill="none" stroke="#ffcc33" stroke-width="16"/><rect x="300" y="250" width="40" height="60" fill="#ffcc33"/><rect x="250" y="310" width="140" height="40" rx="8" fill="#ffcc33" stroke="#fff" stroke-width="6"/></g>',
     'anim': ['tl.fromTo("{A} .cup", { scale: 0.5, opacity: 0, transformOrigin: "50% 100%" }, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2)" }, 2.4);']},
    'giro',
    {'id': 'extinciones', 'els': [('white', 'han sobrevivido a', None), ('big', '5 EXTINCIONES', 'cinco', 74), ('sub', 'masivas', 'masivas')],
     'art': ''.join(f'<g class="x"><circle cx="{80 + i * 120}" cy="200" r="48" fill="none" stroke="#fff" stroke-width="8"/><path d="M{55 + i * 120} 175 L{105 + i * 120} 225 M{105 + i * 120} 175 L{55 + i * 120} 225" stroke="#e5141e" stroke-width="12" stroke-linecap="round"/></g>' for i in range(5)),
     'anim': ['tl.fromTo("{A} .x", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3, stagger: 0.25, ease: "back.out(3)" }, 1.0);']},
    {'id': 'dinos', 'pad': 0.8, 'els': [('white', 'incluida la que acabó con', None), ('big', 'LOS<br>DINOSAURIOS', 'dinosaurios', 86)],
     'art': '<g class="met"><circle cx="420" cy="140" r="45" fill="#ff7a1a" stroke="#fff" stroke-width="6"/><path d="M450 105 L600 0 M465 130 L630 40 M430 95 L540 -10" stroke="#ffcc33" stroke-width="12" stroke-linecap="round"/></g><path d="M40 380 Q320 330 600 380" fill="#3a2a1a" stroke="#fff" stroke-width="6"/>',
     'anim': ['tl.fromTo("{A} .met", { x: 160, y: -140 }, { x: -60, y: 160, duration: 2.2, ease: "power2.in" }, 0.3);']},
    {'id': 'primer', 'pad': 0.8, 'els': [('white', 'ya eran antiquísimos', None), ('sub', 'cuando apareció', 'cuando'), ('big', 'EL PRIMER<br>DINOSAURIO', 'el primer', 86)],
     'art': '<g class="dino"><path d="M120 300 Q140 200 260 200 L380 200 Q420 120 470 110 L540 110 Q560 130 540 150 L480 160 Q450 220 420 260 L430 340 L400 340 L390 280 L300 290 L300 340 L270 340 L260 290 Q180 300 60 260 Q100 300 120 300 Z" fill="#4cc552" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><circle cx="510" cy="128" r="7" fill="#0a0a0a"/></g>',
     'anim': ['tl.fromTo("{A} .dino", { x: -40 }, { x: 30, duration: {D}, ease: "sine.inOut" }, 0);']},
]
EXTRA_SFX = [('escamas', 'pop.mp3', 2.3, 0.35), ('ventaja', 'pop.mp3', 1.9, 0.35), ('indiscutibles', 'sparkle.mp3', 2.4, 0.3), ('dinos', 'impact-bass-2.mp3', 2.4, 0.35)]
