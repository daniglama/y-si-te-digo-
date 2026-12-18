// Short 103 · Una abeja hace menos de una cucharadita de miel. Fondos: prado, colmenas, cocina (tools/curiosidades/fondos.py).
// Guion: animadas/103-abeja-miel/guion.txt. Cada plano empieza en una palabra de la voz (ver motor/voz.tsx).
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const APICULTOR: Personaje = { ropa: "#f1efe6", ropaOscura: "#d6d2c2", botones: "#c9a227", sombrero: "chistera", colorSombrero: "#e9e4d0", zapatos: "#3a2a20", fijo: true };
const lineal = (x: number) => x;
const salta = (f: number, a: number) => Easing.out(Easing.back(2))(suave(f, a, a + 8, lineal));

/** Abeja dibujada (la fuente no trae emojis). */
const Abeja: React.FC<{ x: number; y: number; tam?: number; giro?: number; f: number }> = ({ x, y, tam = 1, giro = 0, f }) => {
  const ala = Math.sin(f * 2.4) * 0.5 + 0.5;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${tam})`} stroke={TINTA} strokeWidth={5} strokeLinejoin="round">
        <ellipse cx={-8} cy={-34} rx={20} ry={30 * (0.4 + ala * 0.6)} fill="rgba(230,245,255,0.85)" transform="rotate(-25)" />
        <ellipse cx={12} cy={-34} rx={20} ry={30 * (0.4 + ala * 0.6)} fill="rgba(230,245,255,0.85)" transform="rotate(25)" />
        <ellipse cx={0} cy={0} rx={38} ry={26} fill="#f6c21c" />
        <path d="M -12 -24 L -12 24 M 6 -25 L 6 25" stroke={TINTA} strokeWidth={9} />
        <circle cx={38} cy={-4} r={15} fill={TINTA} />
        <circle cx={43} cy={-8} r={4} fill="#fff" stroke="none" />
        <path d="M -38 0 L -52 0" strokeWidth={5} />
      </g>
    </svg>
  );
};

/** Cucharita con una gota de miel. */
const Cuchara: React.FC<{ x: number; y: number; escala: number; miel: number }> = ({ x, y, escala, miel }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(-20) scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <rect x={-14} y={40} width={28} height={230} rx={12} fill="#cfd6de" />
      <ellipse cx={0} cy={0} rx={70} ry={52} fill="#e4eaf0" />
      <ellipse cx={0} cy={6} rx={60 * miel + 0.1} ry={40 * miel + 0.1} fill="#f0a316" strokeWidth={4} />
    </g>
  </svg>
);

// 1. Gancho: apicultor en el prado, una abeja revolotea a su lado.
const Prado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5 - t * 0.02, zoom: 1.1 + t * 0.12 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.43, 0.6, 0.42);
  const a = E("cucharadita");
  return (
    <>
      <Fondo nombre="prado" encuadre={encuadre} />
      <Muneco id="a1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={APICULTOR} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "feliz", manoB: { x: 170, y: -330 }, mira: 0.6, parpadeo: 12 }} />
      <Abeja x={p.x + 260 + Math.sin(f * 0.13) * 90} y={p.y - 620 + Math.cos(f * 0.21) * 70} tam={1.3} giro={Math.sin(f * 0.13) * 15} f={f} />
    </>
  );
};

// 2. «En concreto, la doceava parte de una cucharadita.» Cuchara en la cocina con una gotita y «1/12».
const Doceava: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55, zoom: 1.35 + t * 0.2 };
  };
  const a = E("doceava");
  const k = salta(f, a);
  const miel = interpolate(f, [0, a, a + 10], [1, 1, 0.29], clamp);
  return (
    <>
      <Fondo nombre="cocina" encuadre={encuadre} desenfoque={4} />
      <Cuchara x={560} y={900} escala={1.7} miel={miel} />
      <Halo x={540} y={480} r={190 * k + 1} semilla={2} color="255,200,90" />
      <TextoEscena x={540} y={480} tam={200 * k + 1} giro={-5} color={ROJO}>1/12</TextoEscena>
      <Impacto x={540} y={480} t={(f - a) / 8} tam={220} />
    </>
  );
};

// 3. «Una obrera vive solo unas seis semanas en verano.» Colmenas; cuenta atrás «6 semanas».
const Vida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48 + t * 0.04, y: 0.56, zoom: 1.15 + t * 0.2 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.62, 0.86, 0.75);
  const a = E("seis");
  const k = salta(f, a);
  const cartel = { x: 540, y: 540 };
  return (
    <>
      <Fondo nombre="colmenas" encuadre={encuadre} />
      <TextoEscena x={cartel.x} y={cartel.y} tam={130 * k + 1} giro={4} color={ROJO}>6 semanas</TextoEscena>
      <Impacto x={cartel.x} y={cartel.y} t={(f - a) / 8} tam={200} />
      <Muneco id="a3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={APICULTOR} luz={LUZ_DIA} pose={{ cara: f >= a ? "triste" : "normal", mira: 0.5, parpadeo: 20 }} />
      {[0, 1, 2].map((i) => (
        <Abeja key={i} x={cartel.x - 200 + i * 180 + Math.sin(f * 0.15 + i * 2) * 50} y={cartel.y + 260 + Math.cos(f * 0.2 + i) * 60} tam={0.8} f={f + i * 5} />
      ))}
    </>
  );
};

// 4. «Y se pasa la vida volando de flor en flor.» Muchas abejas cruzando el prado en zigzag.
const Vuelo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.42 + t * 0.12, y: 0.62, zoom: 1.3 };
  };
  return (
    <>
      <Fondo nombre="prado" encuadre={encuadre} />
      {Array.from({ length: 7 }, (_, i) => {
        const x = ((f * (9 + i) + i * 260) % 1400) - 160;
        const y = 600 + i * 120 + Math.sin(f * 0.25 + i) * 60;
        return <Abeja key={i} x={x} y={y} tam={0.7 + (i % 3) * 0.2} giro={Math.cos(f * 0.25 + i) * 20} f={f + i * 3} />;
      })}
    </>
  );
};

// 5. «Pero hay algo más.» Primer plano del apicultor.
const Algo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const pop = E("algo");
  const susto = f >= pop;
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="colmenas" encuadre={encuadre} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - pop) / 10} />
      <Muneco id="a5" x={540} y={880 + 312 * escala} escala={escala} personaje={APICULTOR} luz={LUZ_DIA} pose={{ cara: susto ? "susto" : "chulo", salto: susto ? Math.max(0, 1 - (f - pop) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 6. «Para medio kilo de miel, las abejas visitan unos dos millones de flores.» Contador.
const Millones: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.05, zoom: 1.2 + t * 0.25 };
  };
  const a = E("medio");
  const ka = salta(f, a);
  const n = Math.round(interpolate(f, [E("dos") - 6, E("flores") + 4], [0, 2000000], clamp));
  return (
    <>
      <Fondo nombre="prado" encuadre={encuadre} />
      <TextoEscena x={540} y={430} tam={110 * ka + 1} giro={-4}>medio kilo</TextoEscena>
      <TextoEscena x={540} y={700} tam={130} color={ROJO} opacidad={suave(f, E("dos") - 6, E("dos"))}>
        {n.toLocaleString("de-DE")}
      </TextoEscena>
      <TextoEscena x={540} y={830} tam={80} opacidad={suave(f, E("flores") - 4, E("flores") + 2)}>flores</TextoEscena>
      {Array.from({ length: 6 }, (_, i) => (
        <Abeja key={i} x={540 + Math.cos(f * 0.08 + i) * (300 + i * 20)} y={1000 + Math.sin(f * 0.11 + i * 1.7) * 150} tam={0.7} giro={Math.sin(f * 0.1 + i) * 25} f={f + i * 4} />
      ))}
    </>
  );
};

// 7. «Así que cada gota de tu tostada es trabajo en equipo.» Cocina: apicultor feliz, abejas alrededor.
const Tostada: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(encuadre);
  const p = pro(0.38, 0.88, 0.4);
  const eq = E("equipo");
  return (
    <>
      <Fondo nombre="cocina" encuadre={encuadre} />
      <TextoEscena x={700} y={520} tam={90} giro={-5} letra="tiza" opacidad={suave(f, eq - 4, eq + 2)}>¡en equipo!</TextoEscena>
      <Muneco id="a7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.23)} personaje={APICULTOR} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: f >= eq ? { x: -170, y: -320 } : null, manoB: f >= eq ? { x: 170, y: -320 } : null, parpadeo: 2 }} />
      {[0, 1, 2, 3].map((i) => (
        <Abeja key={i} x={p.x + Math.cos(f * 0.1 + i * 1.6) * 300} y={p.y - 500 + Math.sin(f * 0.13 + i * 1.6) * 160} tam={0.75} f={f + i * 4} />
      ))}
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys103",
    fondos: ["prado", "colmenas", "cocina"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: Prado, empieza: null, entrada: "nada" },
      { C: Doceava, empieza: "En concreto", entrada: "barrido" },
      { C: Vida, empieza: "Una obrera", entrada: "fundido" },
      { C: Vuelo, empieza: "Y se pasa", entrada: "barrido" },
      { C: Algo, empieza: "Pero", entrada: "barrido" },
      { C: Millones, empieza: "Para medio", entrada: "barrido" },
      { C: Tostada, empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "doceava" },
      { archivo: "tictac.wav", en: "seis", vol: 0.5, corta: 30 },
      { archivo: "whoosh.wav", en: "volando" },
      { archivo: "pop.wav", en: "algo" },
      { archivo: "monedas.wav", en: "millones", vol: 0.6 },
      { archivo: "ding.wav", en: "equipo" },
    ],
  },
  APICULTOR,
);
