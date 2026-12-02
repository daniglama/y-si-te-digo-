// Short 104 · El Chimborazo está más cerca del espacio que el Everest. Fondos: everest, chimborazo, cumbre (tools/curiosidades/fondos.py).
// Guion: animadas/104-chimborazo/guion.txt. Cada plano empieza en una palabra de la voz (ver motor/voz.tsx).
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ALPINISTA: Personaje = { ropa: "#e0662a", ropaOscura: "#b44e1c", botones: "#ffd23f", bufanda: "#2f6fb0", sombrero: "gorro", colorSombrero: ROJO, zapatos: "#2a2a30" };
const lineal = (x: number) => x;
const salta = (f: number, a: number) => Easing.out(Easing.back(2))(suave(f, a, a + 8, lineal));

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

/** La Tierra achatada (exagerado) con el ecuador. `rayos` 0..1 dibuja los radios al Everest y al Chimborazo. */
const Tierra: React.FC<{ x: number; y: number; r: number; achate: number; rayos: number; f: number }> = ({ x, y, r, achate, rayos, f }) => {
  const rx = r * (1 + achate * 0.18);
  const ry = r * (1 - achate * 0.12);
  const ev = { x: rx * Math.cos(-1.05) * 0.98, y: ry * Math.sin(-1.05) * 0.98 }; // Everest: ~28° N (exagerado hacia arriba)
  const ch = { x: rx, y: 0 }; // Chimborazo: en el ecuador
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="#2f7fd0" />
        <path d={`M ${-rx * 0.5} ${-ry * 0.55} q ${rx * 0.3} ${-ry * 0.2} ${rx * 0.55} ${ry * 0.1} q ${-rx * 0.1} ${ry * 0.35} ${-rx * 0.4} ${ry * 0.3} Z`} fill="#4caf50" strokeWidth={6} />
        <path d={`M ${rx * 0.25} ${ry * 0.1} q ${rx * 0.4} ${-ry * 0.15} ${rx * 0.55} ${ry * 0.2} q ${-rx * 0.2} ${ry * 0.45} ${-rx * 0.45} ${ry * 0.35} Z`} fill="#4caf50" strokeWidth={6} />
        <line x1={-rx} y1={0} x2={rx} y2={0} stroke="#ffd23f" strokeWidth={6} strokeDasharray="22 14" strokeDashoffset={-f * 2} />
        {rayos > 0 && (
          <>
            <line x1={0} y1={0} x2={ev.x * rayos} y2={ev.y * rayos} stroke="#fff" strokeWidth={10} />
            <line x1={0} y1={0} x2={ch.x * rayos * 1.06} y2={0} stroke={ROJO} strokeWidth={12} />
            <circle cx={ev.x} cy={ev.y} r={16} fill="#fff" />
            <circle cx={ch.x * 1.06} cy={0} r={18} fill={ROJO} />
          </>
        )}
        <circle cx={0} cy={0} r={12} fill={TINTA} />
      </g>
    </svg>
  );
};

// 1. Gancho: alpinista en la nieve del Everest, mira hacia la cima.
const Everest: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.03, zoom: 1.1 + t * 0.1 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.45, 0.9, 0.6);
  const no = f >= E("no") - 2;
  return (
    <>
      <Fondo nombre="everest" encuadre={encuadre} />
      <Muneco id="c1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={ALPINISTA} luz={LUZ_DIA} pose={{ cara: no ? "susto" : "chulo", manoB: no ? null : { x: 80, y: -430 }, salto: no ? Math.max(0, 1 - (f - E("no")) / 8) : 0, mira: 0.4, parpadeo: 12 }} />
      <Copos n={50} velocidad={1.6} color="#ffffff" tam={5} />
    </>
  );
};

// 2. «El Everest es la montaña más alta sobre el mar: 8.849 metros.» Flecha hacia arriba y la cifra.
const Alta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.4 - t * 0.06, zoom: 1.4 + t * 0.2 };
  };
    const a = E("alta");
  const sube = Easing.out(Easing.back(2.5))(suave(f, a, a + 10, lineal));
  const n = Math.round(interpolate(f, [E("ocho") - 2, E("metros") + 2], [0, 8849], clamp));
  return (
    <>
      <Fondo nombre="everest" encuadre={encuadre} />
      <LineasVelocidad cx={540} cy={700} t={(f - a) / 12} />
      <Flecha x={900} y={1100 - sube * 40} largo={320 * sube + 1} giro={0} />
      <TextoEscena x={500} y={560} tam={130} color={ROJO} opacidad={suave(f, E("ocho") - 4, E("ocho") + 2)}>
        {String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} m
      </TextoEscena>
    </>
  );
};

// 3. «La Tierra no es una bola perfecta: se ensancha en el ecuador.» La Tierra se achata.
const Bola: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.35, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const achate = suave(f, E("ensancha") - 4, E("ensancha") + 12);
  const ec = E("ecuador");
  return (
    <>
      <Fondo nombre="cumbre" encuadre={encuadre} desenfoque={3} />
      <Tierra x={540} y={760} r={300} achate={achate} rayos={0} f={f} />
      <TextoEscena x={540} y={300} tam={90} letra="tiza" opacidad={suave(f, 0, 8)}>no es una bola</TextoEscena>
      <TextoEscena x={540} y={1150} tam={100} color="#ffd23f" opacidad={suave(f, ec - 4, ec + 2)}>ecuador</TextoEscena>
    </>
  );
};

// 4. «Y justo ahí, en Ecuador, se alza el volcán Chimborazo.»
const Volcan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.03, zoom: 1.1 + t * 0.1 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.36, 0.9, 0.57);
  const a = E("Chimborazo");
  const k = salta(f, a);
  return (
    <>
      <Fondo nombre="chimborazo" encuadre={encuadre} />
      <TextoEscena x={540} y={360} tam={110 * k + 1} giro={-4} color={ROJO}>Chimborazo</TextoEscena>
      <TextoEscena x={540} y={480} tam={70} opacidad={suave(f, a + 6, a + 12)}>6.268 m</TextoEscena>
      <Impacto x={540} y={360} t={(f - a) / 8} tam={240} />
      <Muneco id="c4" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={ALPINISTA} luz={LUZ_DIA} pose={{ cara: "feliz", andar: f < a ? f * 0.3 : undefined, manoB: f >= a ? { x: 120, y: -420 } : null, mira: 0.6, parpadeo: 7 }} />
    </>
  );
};

// 5. «Pero hay algo más.» Primer plano del alpinista.
const Algo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const pop = E("algo");
  const susto = f >= pop;
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="chimborazo" encuadre={encuadre} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - pop) / 10} />
      <Muneco id="c5" x={540} y={880 + 312 * escala} escala={escala} personaje={ALPINISTA} luz={LUZ_DIA} pose={{ cara: susto ? "susto" : "chulo", salto: susto ? Math.max(0, 1 - (f - pop) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 6. «Su cima está unos dos kilómetros más lejos del centro de la Tierra que la del Everest.» Radios y «+2 km».
const Radios: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.35, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const rayos = suave(f, E("centro") - 6, E("centro") + 10);
  const a = E("dos");
  const k = salta(f, a);
  const ev = E("Everest", 2);
  return (
    <>
      <Fondo nombre="cumbre" encuadre={encuadre} desenfoque={3} />
      <Tierra x={500} y={780} r={290} achate={1} rayos={rayos} f={f} />
      <TextoEscena x={820} y={960} tam={110 * k + 1} giro={-6} color={ROJO}>+2 km</TextoEscena>
      <Impacto x={820} y={960} t={(f - a) / 8} tam={200} />
      <TextoEscena x={640} y={450} tam={64} opacidad={suave(f, ev - 4, ev + 2)}>Everest</TextoEscena>
      <TextoEscena x={500} y={1150} tam={64} opacidad={suave(f, E("centro") - 4, E("centro") + 2)}>centro</TextoEscena>
    </>
  );
};

// 7. «Así que, allí arriba, estás más cerca de las estrellas que nadie.» Cumbre de noche, alpinista feliz.
const Estrellas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.04, zoom: 1.1 + t * 0.1 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.5, 0.9, 0.55);
  const es = E("estrellas");
  return (
    <>
      <Fondo nombre="cumbre" encuadre={encuadre} bloom={0.9} />
      <Halo x={760} y={330} r={160 * suave(f, es - 6, es + 6) + 1} semilla={11} color="220,230,255" />
      <Muneco id="c7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={ALPINISTA} luz={LUZ_LUNA} pose={{ cara: "feliz", manoB: { x: 160, y: -470 }, manoA: f >= es ? { x: -160, y: -470 } : null, mira: 0.3, parpadeo: 2 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys104",
    fondos: ["everest", "chimborazo", "cumbre"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: Everest, empieza: null, entrada: "nada" },
      { C: Alta, empieza: "El Everest es", entrada: "barrido" },
      { C: Bola, empieza: "La Tierra no", entrada: "fundido" },
      { C: Volcan, empieza: "Y justo", entrada: "barrido" },
      { C: Algo, empieza: "Pero", entrada: "barrido" },
      { C: Radios, empieza: "Su cima", entrada: "barrido" },
      { C: Estrellas, empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "alta" },
      { archivo: "ding.wav", en: "metros" },
      { archivo: "pop.wav", en: "ensancha" },
      { archivo: "impacto.wav", en: "Chimborazo" },
      { archivo: "pop.wav", en: "algo" },
      { archivo: "golpe.wav", en: "dos" },
      { archivo: "aplausos.wav", en: "estrellas", vol: 0.35, corta: 45 },
    ],
  },
  ALPINISTA,
);
