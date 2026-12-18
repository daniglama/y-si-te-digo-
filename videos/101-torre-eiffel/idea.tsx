// Short 101 · La Torre Eiffel crece en verano. Fondos: verano, invierno, hierro (generados con tools/curiosidades/fondos.py).
// Guion: animadas/101-torre-eiffel/guion.txt. Cada plano empieza en una palabra de la voz (ver motor/voz.tsx).
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, Niebla, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const TURISTA: Personaje = { ropa: "#2f6fb0", ropaOscura: "#25588c", botones: "#f2f2f2", sombrero: "gorra", colorSombrero: ROJO, zapatos: "#3a2a20" };
const TURISTA_FRIO: Personaje = { ...TURISTA, bufanda: ROJO, sombrero: "gorro", colorSombrero: "#e9e2f2" };
const lineal = (x: number) => x;

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 1. Gancho: paseando por París en verano, señala la torre al decir «alta».
const Paseo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48, y: 0.58 - t * 0.04, zoom: 1.08 + t * 0.18 };
  };
  const pro = useProyeccion(encuadre);
  const t = suave(f, 0, dur, lineal);
  const p = pro(0.56 - t * 0.04, 0.9, 0.45);
  const senala = f >= E("alta") - 3;
  return (
    <>
      <Fondo nombre="verano" encuadre={encuadre} />
      <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={TURISTA} luz={LUZ_DIA} pose={{ cara: senala ? "chulo" : "normal", andar: senala ? undefined : f * 0.3, manoB: senala ? { x: -60, y: -420 } : null, mira: -0.6, parpadeo: 12 }} />
    </>
  );
};

// 2. «Está hecha de hierro: más de siete mil toneladas.» Mira hacia arriba; aparece el peso.
const Hierro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.55, y: 0.5 - t * 0.05, zoom: 1.15 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.4, 0.84, 0.2);
  const peso = E("siete");
  const k = Easing.out(Easing.back(2))(suave(f, peso, peso + 8, lineal));
  const cartel = pro(0.62, 0.42, 0.15);
  return (
    <>
      <Fondo nombre="hierro" encuadre={encuadre} />
      <TextoEscena x={cartel.x} y={cartel.y} tam={130 * k} giro={-6} color={ROJO}>
        +7.000 t
      </TextoEscena>
      <Impacto x={cartel.x} y={cartel.y} t={(f - peso) / 8} tam={180} />
      <Muneco id="y2" x={p.x} y={p.y} escala={escalaMuneco(p, 0.24)} personaje={TURISTA} luz={LUZ_DIA} pose={{ cara: f > peso ? "susto" : "normal", mira: 0.4, salto: f > peso ? Math.max(0, 1 - (f - peso) / 8) : 0, parpadeo: 30 }} />
    </>
  );
};

// 3. «Con el calor del sol, el hierro se dilata.» Sol enorme y el turista sudando.
const Calor: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.3 + t * 0.15 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.5, 0.88, 0.43);
  const sol = suave(f, E("sol") - 6, E("sol") + 6);
  const latido = 1 + Math.sin(f * 0.3) * 0.06;
  return (
    <>
      <Fondo nombre="verano" encuadre={encuadre} bloom={0.9} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 85% 12%, rgba(255,200,80,0.85), rgba(255,140,40,0.35) 30%, rgba(255,120,40,0) 60%)", mixBlendMode: "screen", opacity: sol }} />
      <Halo x={900} y={260} r={230 * latido * sol + 1} semilla={3} color="255,210,90" />
      <Muneco id="y3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.32)} personaje={TURISTA} luz={LUZ_ATARDECER} pose={{ cara: "triste", gota: suave(f, E("dilata") - 10, dur, lineal), manoB: { x: 90, y: -330 }, parpadeo: 7 }} />
    </>
  );
};

// 4. «Y la torre crece hasta quince centímetros.» Acercón a la torre y «+15 cm» con flecha hacia arriba.
const Crece: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.42, y: 0.32 - t * 0.06, zoom: 1.7 + t * 0.25 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const crece = E("crece");
  const quince = E("quince");
  const sube = Easing.out(Easing.back(2.5))(suave(f, crece, crece + 10, lineal));
  const n = Math.round(interpolate(f, [quince - 4, quince + 10], [0, 15], clamp));
  const cima = pro(0.38, 0.08, 0);
  return (
    <>
      <Fondo nombre="verano" encuadre={encuadre} />
      <LineasVelocidad cx={cima.x} cy={cima.y} t={(f - crece) / 12} />
      <Flecha x={cima.x + 210} y={cima.y + 360 - sube * 60} largo={260 * sube + 1} giro={0} />
      <TextoEscena x={cima.x + 210} y={cima.y + 470} tam={120} opacidad={suave(f, quince - 4, quince + 2)}>
        +{n} cm
      </TextoEscena>
    </>
  );
};

// 5. «En invierno, con el frío, vuelve a encogerse.» Nieve, tiritando; flecha hacia abajo.
const Invierno: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55, zoom: 1.12 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.5, 0.9, 0.58);
  const tirita = f >= E("frío") ? Math.sin(f * 2.2) * 4 : 0;
  const encoge = suave(f, E("encogerse"), E("encogerse") + 8);
  const torre = pro(0.55, 0.25, 0.21);
  return (
    <>
      <Fondo nombre="invierno" encuadre={encuadre} />
      <Niebla y={1200} opacidad={0.4} color="210,220,255" />
      <Flecha x={torre.x + 230} y={torre.y + 330 + encoge * 40} largo={200} giro={180} escala={encoge + 0.001} color="#7fb6ff" />
      <TextoEscena x={p.x + 170} y={p.y - 560} tam={90} giro={8} letra="tiza" opacidad={suave(f, E("frío"), E("frío") + 5)}>
        ¡Brrr!
      </TextoEscena>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${tirita}px)` }}>
        <Muneco id="y5" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={TURISTA_FRIO} luz={LUZ_NOCHE} pose={{ cara: "triste", manoA: { x: -60, y: -230 }, manoB: { x: 60, y: -230 }, parpadeo: 20 }} />
      </div>
      <Copos n={110} velocidad={1.3} color="#ffffff" tam={6} />
    </>
  );
};

// 6. «Pero hay algo más.» Primer plano con susto.
const Algo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const pop = E("más", 2); // «más» sale 3 veces: «es más alta», «más de siete», «algo más»
  const susto = f >= pop;
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="verano" encuadre={encuadre} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - pop) / 10} />
      <Muneco id="y6" x={540} y={880 + 312 * escala} escala={escala} personaje={TURISTA} luz={LUZ_DIA} pose={{ cara: susto ? "susto" : "chulo", salto: susto ? Math.max(0, 1 - (f - pop) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 7. «El sol solo calienta un lado… se inclina un poco, alejándose del sol.» Sol a la derecha, flecha inclinada.
const Inclina: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.42, y: 0.4, zoom: 1.35 + t * 0.12 };
  };
  const pro = useProyeccion(encuadre, 0.6);
  const lado = suave(f, E("lado") - 6, E("lado") + 4);
  const inclina = Easing.out(Easing.back(1.8))(suave(f, E("inclina"), E("inclina") + 12, lineal));
  const cima = pro(0.38, 0.12, 0);
  const p = pro(0.55, 0.74, 0.2);
  return (
    <>
      <Fondo nombre="verano" encuadre={encuadre} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(270deg, rgba(255,190,80,0.75), rgba(255,170,60,0.2) 35%, rgba(255,150,60,0) 60%)", mixBlendMode: "screen", opacity: lado }} />
      <Halo x={1020} y={420} r={200 * lado + 1} semilla={9} color="255,210,90" />
      <Flecha x={cima.x - 40} y={cima.y + 330} largo={260} giro={-28 * inclina} escala={inclina + 0.001} />
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={TURISTA} luz={LUZ_ATARDECER} pose={{ cara: "chulo", manoA: { x: -160, y: -420 }, mira: -0.7, parpadeo: 25 }} />
    </>
  );
};

// 8. «Y nadie lo nota.» Turista encogiéndose de hombros, feliz.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.15 });
  const pro = useProyeccion(encuadre);
  const p = pro(0.55, 0.92, 0.21);
  const hombros = f >= E("nadie") ? 1 : 0;
  return (
    <>
      <Fondo nombre="hierro" encuadre={encuadre} />
      <Muneco id="y8" x={p.x} y={p.y} escala={escalaMuneco(p, 0.33)} personaje={TURISTA} luz={LUZ_DIA} pose={{ cara: hombros ? "feliz" : "normal", manoA: hombros ? { x: -170, y: -300 } : null, manoB: hombros ? { x: 170, y: -300 } : null, parpadeo: 2 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys101",
    fondos: ["verano", "invierno", "hierro"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: Paseo, empieza: null, entrada: "nada" },
      { C: Hierro, empieza: "Está", entrada: "barrido" },
      { C: Calor, empieza: "Con el calor", entrada: "fundido" },
      { C: Crece, empieza: "Y la torre", entrada: "barrido" },
      { C: Invierno, empieza: "En invierno", entrada: "fundido" },
      { C: Algo, empieza: "Pero", entrada: "barrido" },
      { C: Inclina, empieza: "El sol solo", entrada: "barrido" },
      { C: Nadie, empieza: "Y nadie", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "golpe.wav", en: "hierro" },
      { archivo: "impacto.wav", en: "siete" },
      { archivo: "pop.wav", en: "crece" },
      { archivo: "ding.wav", en: "quince" },
      { archivo: "tictac.wav", en: "frío", vol: 0.5, corta: 30 },
      { archivo: "pop.wav", en: "más", vez: 2 },
    ],
  },
  TURISTA,
);
