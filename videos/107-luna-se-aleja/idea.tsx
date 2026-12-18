// Short 107 · La Luna se aleja de la Tierra cada año. Fondos: playa, espacio, observatorio (tools/curiosidades/fondos.py).
// Guion: animadas/107-luna-se-aleja/guion.txt. Cada plano empieza en una palabra de la voz (ver motor/voz.tsx).
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, Niebla, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, LUZ_NOCHE, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

// ——— Ayudante de planos (igual en 105–107): fondo con cámara en movimiento, muñecos y textos anclados a palabras.
type Ef = (t: string, vez?: number) => number;
type Mu = { u: number; v: number; d: number; alto: number; per: Personaje; luz?: Luz; du?: number; voltear?: boolean; pose: (f: number, E: Ef) => Pose };
type Tx = { x: number; y: number; en: string; vez?: number; texto: React.ReactNode; tam: number; color?: string; giro?: number; letra?: "tiza" | "cartel"; golpe?: boolean };
type Def = {
  fondo: string;
  enc: [number, number, number, number, number, number]; // x0, y0, zoom0 → x1, y1, zoom1
  mano?: number;
  bloom?: number;
  desenfoque?: number;
  munecos?: Mu[];
  textos?: Tx[];
  debajo?: (f: number, E: Ef, dur: number, pro: Proyeccion) => React.ReactNode;
  encima?: (f: number, E: Ef, dur: number, pro: Proyeccion) => React.ReactNode;
};
const lineal = (x: number) => x;
const salta = (f: number, a: number) => Easing.out(Easing.back(2))(suave(f, a, a + 8, lineal));
const plano = (def: Def, id: string): React.FC<{ dur: number }> => ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const [x0, y0, z0, x1, y1, z1] = def.enc;
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, zoom: z0 + (z1 - z0) * t };
  };
  const pro = useProyeccion(encuadre, def.mano ?? 1);
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Fondo nombre={def.fondo} encuadre={encuadre} bloom={def.bloom} desenfoque={def.desenfoque} />
      {def.debajo?.(f, E, dur, pro)}
      {(def.textos ?? []).map((x, i) => {
        const a = E(x.en, x.vez ?? 0);
        const k = x.golpe === false ? suave(f, a - 3, a + 4) : salta(f, a);
        return (
          <React.Fragment key={i}>
            <TextoEscena x={x.x} y={x.y} tam={x.golpe === false ? x.tam : x.tam * k + 1} giro={x.giro ?? 0} color={x.color} letra={x.letra} opacidad={x.golpe === false ? k : f >= a - 1 ? 1 : 0}>
              {x.texto}
            </TextoEscena>
            {x.golpe !== false && <Impacto x={x.x} y={x.y} t={(f - a) / 8} tam={x.tam * 1.6} />}
          </React.Fragment>
        );
      })}
      {(def.munecos ?? []).map((m, i) => {
        const p = pro(m.u + (m.du ?? 0) * t, m.v, m.d);
        return <Muneco key={i} id={`${id}${i}`} x={p.x} y={p.y} escala={escalaMuneco(p, m.alto)} personaje={m.per} luz={m.luz ?? LUZ_DIA} pose={m.pose(f, E)} voltear={m.voltear} />;
      })}
      {def.encima?.(f, E, dur, pro)}
    </>
  );
};
/** Primer plano de cara (como «Algo» del ejemplo): susto en la palabra `en`. */
const cerca = (fondo: string, per: Personaje, en: string, vez: number, id: string, luz: Luz = LUZ_DIA): React.FC<{ dur: number }> => ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const pop = E(en, vez);
  const susto = f >= pop;
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre={fondo} encuadre={encuadre} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - pop) / 10} />
      <Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={per} luz={luz} pose={{ cara: susto ? "susto" : "chulo", salto: susto ? Math.max(0, 1 - (f - pop) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};
/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

const ASTRONOMO: Personaje = { ropa: "#3b4f9a", ropaOscura: "#2c3c78", botones: "#ffd23f", bufanda: ROJO, sombrero: "ninguno", pelo: "#5a3a22", zapatos: "#2a2a30" };
const ASTRONAUTA: Personaje = { ropa: "#f4f4f4", ropaOscura: "#cfd3d8", botones: ROJO, sombrero: "gorro", colorSombrero: "#f4f4f4", zapatos: "#9aa0a8", fijo: true };

/** Panel de espejos (retrorreflector) del Apolo, en perspectiva. */
const Espejo: React.FC<{ x: number; y: number; s: number; brillo: number }> = ({ x, y, s, brillo }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <line x1={-60} y1={0} x2={-50} y2={-60} /><line x1={60} y1={0} x2={50} y2={-60} />
      <path d="M -90 -60 L 90 -60 L 70 -150 L -70 -150 Z" fill="#9aa3ad" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-55 + (i % 6) * 22} cy={-125 + Math.floor(i / 6) * 40} r={9} fill={`rgba(120,255,140,${0.25 + brillo * 0.75})`} strokeWidth={3} />)}
    </g>
  </svg>
);

/** Reloj con la aguja girando a velocidad `v`. */
const Reloj: React.FC<{ x: number; y: number; r: number; giro: number; horas?: number }> = ({ x, y, r, giro, horas = 12 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeLinejoin="round">
      <circle r={r} fill="#fff7e0" strokeWidth={10} />
      {Array.from({ length: horas }, (_, i) => { const a = (i / horas) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * r * 0.82} y1={-Math.cos(a) * r * 0.82} x2={Math.sin(a) * r * 0.94} y2={-Math.cos(a) * r * 0.94} strokeWidth={6} />; })}
      <line x1={0} y1={0} x2={Math.sin(giro) * r * 0.7} y2={-Math.cos(giro) * r * 0.7} stroke={ROJO} strokeWidth={12} strokeLinecap="round" />
      <circle r={14} fill={TINTA} />
    </g>
  </svg>
);

/** La Tierra dibujada; `gira` desplaza los continentes (rotación). */
const Tierra: React.FC<{ x: number; y: number; r: number; gira: number; id: string }> = ({ x, y, r, gira, id }) => {
  const o = ((gira % 1) + 1) % 1;
  const blobs = [0, 1].map((k) => (k - o) * 2 * r);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <defs><clipPath id={`tierra-${id}`}><circle r={r} /></clipPath></defs>
      <circle r={r * 1.12} fill="rgba(110,170,255,0.25)" />
      <circle r={r} fill="#2f7fd0" stroke={TINTA} strokeWidth={8} />
      <g clipPath={`url(#tierra-${id})`} stroke={TINTA} strokeWidth={5} strokeLinejoin="round">
        {blobs.map((bx, i) => (
          <g key={i} transform={`translate(${bx} 0)`}>
            <path d={`M ${-r * 0.6} ${-r * 0.5} q ${r * 0.4} ${-r * 0.3} ${r * 0.7} ${r * 0.05} q ${-r * 0.05} ${r * 0.45} ${-r * 0.45} ${r * 0.4} Z`} fill="#4caf50" />
            <path d={`M ${r * 0.2} ${r * 0.05} q ${r * 0.45} ${-r * 0.1} ${r * 0.6} ${r * 0.25} q ${-r * 0.2} ${r * 0.45} ${-r * 0.5} ${r * 0.35} Z`} fill="#4caf50" />
            <path d={`M ${r * 0.6} ${-r * 0.7} q ${r * 0.3} 0 ${r * 0.4} ${r * 0.2} q ${-r * 0.2} ${r * 0.2} ${-r * 0.4} 0 Z`} fill="#4caf50" />
          </g>
        ))}
        <ellipse cx={-r * 0.2} cy={-r * 0.1} rx={r * 0.5} ry={r * 0.08} fill="rgba(255,255,255,0.7)" stroke="none" />
      </g>
    </svg>
  );
};

const P1 = plano({ fondo: "playa", enc: [0.5, 0.62, 1.1, 0.5, 0.5, 1.2], munecos: [{ u: 0.35, du: 0.12, v: 0.9, d: 0.84, alto: 0.3, per: ASTRONOMO, luz: LUZ_LUNA, pose: (f, E) => (f >= E("aleja") - 3 ? { cara: "susto", manoB: { x: 120, y: -430 }, mira: 0.6, parpadeo: 12 } : { cara: "normal", andar: f * 0.3, mira: 0.5, parpadeo: 12 }) }] }, "l1");
const P2 = plano({ fondo: "espacio", enc: [0.5, 0.4, 1.2, 0.5, 0.5, 1.35], debajo: (f) => <><div style={{ position: "absolute", inset: 0, background: "#808080", mixBlendMode: "saturation" }} /><Tierra x={760} y={360} r={170} gira={f * 0.004} id="a" /></>, textos: [{ x: 540, y: 820, en: "trescientos", texto: "384.000 km", tam: 120, color: ROJO, giro: -4 }] }, "l2");
const P3 = plano({
  fondo: "espacio", enc: [0.5, 0.5, 1.35, 0.5, 0.45, 1.2],
  debajo: (f) => <><div style={{ position: "absolute", inset: 0, background: "#808080", mixBlendMode: "saturation" }} /><Tierra x={800} y={300} r={130} gira={f * 0.004} id="b" /></>,
  encima: (f, E) => { const a = E("separa"); const k = Easing.out(Easing.back(2))(suave(f, a, a + 12, lineal)); return <Flecha x={540} y={1060} largo={260 * k + 1} giro={0} />; },
  textos: [{ x: 540, y: 520, en: "tres", texto: "+3,8 cm", tam: 150, color: ROJO, giro: -5 }, { x: 540, y: 660, en: "año", vez: 1, texto: "cada año", tam: 80, golpe: false }],
}, "l3");
const P4 = plano({ fondo: "playa", enc: [0.5, 0.62, 1.25, 0.5, 0.6, 1.4], textos: [{ x: 540, y: 420, en: "uñas", texto: "como tus uñas", tam: 100, giro: -4 }], munecos: [{ u: 0.5, v: 0.9, d: 0.84, alto: 0.33, per: ASTRONOMO, luz: LUZ_LUNA, pose: (f, E) => ({ cara: f >= E("uñas") ? "feliz" : "chulo", manoA: { x: -150, y: -330 }, manoB: { x: 150, y: -330 }, parpadeo: 7 }) }] }, "l4");
const P5 = plano({ fondo: "observatorio", enc: [0.5, 0.62, 1.1, 0.5, 0.58, 1.25], textos: [{ x: 760, y: 430, en: "sabemos", texto: "?", tam: 220, letra: "tiza", golpe: false }, { x: 540, y: 600, en: "espejos", texto: "ESPEJOS", tam: 130, color: ROJO, giro: -5 }], munecos: [{ u: 0.33, v: 0.92, d: 0.7, alto: 0.28, per: ASTRONOMO, luz: LUZ_LUNA, pose: (f, E) => ({ cara: f >= E("espejos") ? "chulo" : "triste", manoB: f >= E("espejos") ? { x: 120, y: -430 } : { x: 170, y: -400 }, mira: 0.5, parpadeo: 4 }) }] }, "l5");
const P6 = plano({
  fondo: "espacio", enc: [0.5, 0.62, 1.15, 0.5, 0.58, 1.3],
  debajo: (f) => <><div style={{ position: "absolute", inset: 0, background: "#808080", mixBlendMode: "saturation" }} /><Tierra x={800} y={250} r={110} gira={f * 0.004} id="c" /></>,
  encima: (f, E, dur, pro) => { const e = pro(0.64, 0.9, 0.5); return <Espejo x={e.x} y={e.y} s={escalaMuneco(e, 0.3) * 0.9} brillo={0.3} />; },
  textos: [{ x: 540, y: 420, en: "Apolo", texto: "Apolo 11", tam: 120, color: ROJO, giro: -4 }, { x: 540, y: 550, en: "sesenta", texto: "1969", tam: 90, golpe: false }],
  munecos: [{ u: 0.34, v: 0.9, d: 0.47, alto: 0.28, per: ASTRONAUTA, luz: LUZ_DIA, pose: (f, E) => ({ cara: "feliz", manoB: f >= E("dejaron") ? { x: 170, y: -260 } : null, salto: Math.abs(Math.sin(f * 0.12)) * 0.3, parpadeo: 9 }) }],
}, "l6");
const P7 = plano({
  fondo: "observatorio", enc: [0.5, 0.55, 1.15, 0.5, 0.45, 1.3],
  encima: (f, E) => { const a = E("láser"); const k = suave(f, a - 2, a + 6); return (<svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><line x1={560} y1={430} x2={560 + (1000 - 560) * k} y2={430 + (-60 - 430) * k} stroke="#6dff7a" strokeWidth={14 + Math.sin(f) * 3} strokeLinecap="round" opacity={0.95} /><line x1={560} y1={430} x2={560 + (1000 - 560) * k} y2={430 + (-60 - 430) * k} stroke="#ffffff" strokeWidth={4} /></svg>); },
  textos: [{ x: 320, y: 300, en: "láser", texto: "LÁSER", tam: 130, color: "#6dff7a", giro: -5 }],
}, "l7");
const P8 = plano({
  fondo: "espacio", enc: [0.5, 0.45, 1.2, 0.5, 0.5, 1.3],
  debajo: (f) => <><div style={{ position: "absolute", inset: 0, background: "#808080", mixBlendMode: "saturation" }} /><Tierra x={540} y={260} r={120} gira={f * 0.004} id="d" /><Espejo x={540} y={1110} s={0.9} brillo={0.6} /></>,
  encima: (f, E) => { const a = E("va"); const t = ((f - a) / 30) % 2.5; const ida = t < 1.25 ? t / 1.25 : 2 - t / 1.25; const y = 300 + ida * 700; return (<>
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><line x1={540} y1={300} x2={540} y2={1000} stroke="#6dff7a" strokeWidth={6} strokeDasharray="20 18" opacity={0.6} /><circle cx={540} cy={f >= a ? y : 300} r={26} fill="#6dff7a" stroke={TINTA} strokeWidth={6} /></svg>
    <TextoEscena x={780} y={640} tam={130 * salta(f, E("dos")) + 1} color={ROJO} giro={-5}>2,5 s</TextoEscena>
  </>); },
}, "l8");
const P9 = plano({ fondo: "observatorio", enc: [0.5, 0.62, 1.2, 0.5, 0.6, 1.35], textos: [{ x: 540, y: 430, en: "milímetros", texto: "± milímetros", tam: 100, color: ROJO, giro: -4 }], munecos: [{ u: 0.32, v: 0.92, d: 0.7, alto: 0.28, per: ASTRONOMO, luz: LUZ_LUNA, pose: (f, E) => ({ cara: f >= E("milímetros") ? "feliz" : "chulo", manoA: f >= E("milímetros") ? { x: -170, y: -380 } : null, manoB: f >= E("milímetros") ? { x: 170, y: -380 } : null, parpadeo: 2 }) }] }, "l9");
const P10 = plano({
  fondo: "playa", enc: [0.5, 0.35, 1.25, 0.5, 0.45, 1.4],
  encima: (f, E) => { const a = E("tira"); const k = suave(f, a, a + 10); return <Flecha x={540} y={1000} largo={200 * k + 1} giro={0} color="#7fb6ff" />; },
  textos: [{ x: 540, y: 560, en: "mareas", texto: "MAREAS", tam: 140, color: ROJO, giro: -4 }, { x: 540, y: 1100, en: "empujón", texto: "¡empujón!", tam: 80, letra: "tiza", golpe: false }],
}, "l10");
const P11 = cerca("playa", ASTRONOMO, "algo", 0, "l11", LUZ_LUNA);
const P12 = plano({
  fondo: "espacio", enc: [0.5, 0.4, 1.15, 0.5, 0.45, 1.3],
  debajo: () => <div style={{ position: "absolute", inset: 0, background: "#808080", mixBlendMode: "saturation" }} />,
  encima: (f, E) => { const a = E("despacio"); const fr = f < a ? f : a + (f - a) * 0.3; return <><Tierra x={540} y={760} r={230} gira={fr * 0.012} id="e" /><Reloj x={820} y={1040} r={110} giro={fr * 0.25} /></>; },
  textos: [{ x: 540, y: 480, en: "despacio", texto: "más despacio", tam: 100, color: ROJO, giro: -4 }],
}, "l12");
const P13 = plano({
  fondo: "playa", enc: [0.5, 0.5, 1.2, 0.5, 0.58, 1.35],
  encima: (f, E) => { const a = E("dieciocho"); return <Reloj x={540} y={820} r={180} giro={f * 0.08} horas={18} />; },
  textos: [{ x: 540, y: 420, en: "millones", texto: "hace 1.400 M años", tam: 70, golpe: false }, { x: 540, y: 550, en: "dieciocho", texto: "día de 18 h", tam: 130, color: ROJO, giro: -5 }],
}, "l13");

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys107",
    fondos: ["playa", "espacio", "observatorio"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: P1, empieza: null, entrada: "nada" },
      { C: P2, empieza: "Está a unos", entrada: "barrido" },
      { C: P3, empieza: "Y cada año", entrada: "barrido" },
      { C: P4, empieza: "Más o menos", entrada: "fundido" },
      { C: P5, empieza: "Cómo lo sabemos", entrada: "barrido" },
      { C: P6, empieza: "Los astronautas", entrada: "fundido" },
      { C: P7, empieza: "Desde la Tierra", entrada: "barrido" },
      { C: P8, empieza: "La luz va", entrada: "barrido" },
      { C: P9, empieza: "Y midiendo", entrada: "fundido" },
      { C: P10, empieza: "La culpa", entrada: "barrido" },
      { C: P11, empieza: "Pero hay", entrada: "barrido" },
      { C: P12, empieza: "Al alejarse", entrada: "fundido" },
      { C: P13, empieza: "Hace mil", entrada: "barrido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "aleja" },
      { archivo: "impacto.wav", en: "trescientos" },
      { archivo: "pop.wav", en: "tres" },
      { archivo: "ding.wav", en: "espejos" },
      { archivo: "whoosh2.wav", en: "láser" },
      { archivo: "tictac.wav", en: "va", vol: 0.5, corta: 60 },
      { archivo: "golpe.wav", en: "mareas" },
      { archivo: "pop.wav", en: "algo" },
      { archivo: "despertador.wav", en: "dieciocho", vol: 0.5, corta: 45 },
    ],
  },
  ASTRONOMO,
);
