// Short 106 · El wombat hace caca en forma de cubo. Fondos: bosque, noche, laboratorio (tools/curiosidades/fondos.py).
// Guion: animadas/106-wombat/guion.txt. Cada plano empieza en una palabra de la voz (ver motor/voz.tsx).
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

const EXPLORADORA: Personaje = { ropa: "#b8a165", ropaOscura: "#94814f", botones: "#5a4a2a", sombrero: "gorra", colorSombrero: "#3f7a3a", pelo: "#a0522d", moño: true, zapatos: "#4a3524" };
const CIENTIFICO: Personaje = { ropa: "#f2f2f2", ropaOscura: "#cfcfcf", botones: "#2f6fb0", sombrero: "ninguno", pelo: "#2b2b2b", bigote: "#2b2b2b", zapatos: "#333333" };

/** Wombat dibujado (pies en 0,0; unos 300 de ancho a escala 1). `andar` = fase del paso. */
const Wombat: React.FC<{ x: number; y: number; escala: number; andar?: number; voltear?: boolean; feliz?: boolean }> = ({ x, y, escala, andar, voltear, feliz }) => {
  const b = andar === undefined ? 0 : Math.abs(Math.sin(andar)) * 8;
  const p = andar === undefined ? 0 : Math.sin(andar) * 14;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${(voltear ? -1 : 1) * escala} ${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <ellipse cx={0} cy={6} rx={150} ry={16} fill="rgba(0,0,0,0.35)" stroke="none" />
        <rect x={-110 + p} y={-50} width={42} height={52} rx={14} fill="#6e5238" />
        <rect x={60 - p} y={-50} width={42} height={52} rx={14} fill="#6e5238" />
        <ellipse cx={-10} cy={-95 - b} rx={140} ry={85} fill="#8a6a4a" />
        <ellipse cx={-20} cy={-70 - b} rx={95} ry={40} fill="#a3825e" stroke="none" />
        <circle cx={120} cy={-120 - b} r={62} fill="#8a6a4a" />
        <path d={`M 95 ${-172 - b} l -10 -36 l 30 22 Z`} fill="#6e5238" />
        <path d={`M 140 ${-176 - b} l 6 -36 l 18 30 Z`} fill="#6e5238" />
        <ellipse cx={168} cy={-112 - b} rx={26} ry={20} fill="#2a1f1a" />
        <circle cx={128} cy={-135 - b} r={8} fill={TINTA} stroke="none" />
        {feliz && <path d={`M 140 ${-92 - b} q 14 12 28 0`} fill="none" strokeWidth={5} />}
      </g>
    </svg>
  );
};

/** Cubito de caca en perspectiva (centro de la base en x,y; lado `s`). */
const Cubo: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s / 100})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <path d="M -50 -20 L 0 0 L 0 -90 L -50 -110 Z" fill="#6b4a2e" />
      <path d="M 0 0 L 50 -20 L 50 -110 L 0 -90 Z" fill="#553a23" />
      <path d="M -50 -110 L 0 -90 L 50 -110 L 0 -130 Z" fill="#8a6440" />
    </g>
  </svg>
);

/** Corte del intestino: de círculo (k=0) a cuadrado con esquinas (k=1). Zonas duras en oscuro, blandas en claro. */
const Corte: React.FC<{ x: number; y: number; r: number; k: number; zonas: number }> = ({ x, y, r, k, zonas }) => {
  const pts = Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const sq = 1 / Math.max(Math.abs(c), Math.abs(s));
    const rr = r * (1 - k + k * sq * 0.86);
    return `${(c * rr).toFixed(1)},${(s * rr).toFixed(1)}`;
  });
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g stroke={TINTA} strokeLinejoin="round">
        <polygon points={pts.join(" ")} fill="#e88a8a" strokeWidth={10} />
        <path d={`M ${-r * 0.5} ${-r * 0.5} A ${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.5} ${-r * 0.5}`} fill="none" stroke="#7a1f2a" strokeWidth={26} opacity={zonas} />
        <path d={`M ${-r * 0.5} ${r * 0.5} A ${r * 0.7} ${r * 0.7} 0 0 0 ${r * 0.5} ${r * 0.5}`} fill="none" stroke="#7a1f2a" strokeWidth={26} opacity={zonas} />
        <rect x={-r * 0.42} y={-r * 0.42} width={r * 0.84} height={r * 0.84} rx={r * 0.42 * (1 - k)} fill="#6b4a2e" strokeWidth={6} />
      </g>
    </svg>
  );
};

/** Intestino: tubo ondulante con el último tramo resaltado y un cubo saliendo. */
const Tubo: React.FC<{ f: number; resalta: number }> = ({ f, resalta }) => {
  const d = Array.from({ length: 41 }, (_, i) => `${i === 0 ? "M" : "L"} ${140 + i * 20} ${720 + Math.sin(i * 0.5 - f * 0.15) * 40}`).join(" ");
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      <path d={d} fill="none" stroke={TINTA} strokeWidth={110} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#e88a8a" strokeWidth={90} strokeLinecap="round" />
      <path d={d} fill="none" stroke={ROJO} strokeWidth={90} strokeLinecap="round" strokeDasharray={`0 ${660} 140 400`} opacity={resalta} />
    </svg>
  );
};

const P1 = plano({
  fondo: "bosque", enc: [0.5, 0.62, 1.1, 0.5, 0.58, 1.25],
  encima: (f, E, dur, pro) => { const a = E("cubo"); const c = pro(0.6, 0.9, 0.75); const k = salta(f, a); return f >= a ? <><Cubo x={c.x} y={c.y} s={110 * k + 1} /><Impacto x={c.x} y={c.y - 60} t={(f - a) / 8} tam={180} /></> : null; },
  munecos: [{ u: 0.3, du: 0.05, v: 0.9, d: 0.75, alto: 0.3, per: EXPLORADORA, luz: LUZ_ATARDECER, pose: (f, E) => (f >= E("cubo") ? { cara: "susto", salto: Math.max(0, 1 - (f - E("cubo")) / 8), mira: 0.7, parpadeo: 8 } : { cara: "normal", andar: f * 0.3, mira: 0.4, parpadeo: 8 }) }],
}, "w1");
const P2 = plano({
  fondo: "bosque", enc: [0.5, 0.65, 1.2, 0.5, 0.62, 1.35],
  encima: (f, E, dur, pro) => { const t = suave(f, 0, dur, (x) => x); const p = pro(0.7 - t * 0.25, 0.88, 0.7); return <Wombat x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} andar={f * 0.35} voltear />; },
  textos: [{ x: 540, y: 400, en: "wombat", texto: "WOMBAT", tam: 140, color: ROJO, giro: -5 }, { x: 540, y: 540, en: "Australia", texto: "Australia", tam: 80, golpe: false }],
}, "w2");
const P3 = plano({
  fondo: "noche", enc: [0.5, 0.66, 1.15, 0.5, 0.62, 1.3],
  encima: (f, E, dur, pro) => {
    const a = E("ochenta");
    const n = Math.round(interpolate(f, [E("noche") , E("perfectos")], [0, 9], clamp));
    const w = pro(0.62, 0.86, 0.5);
    return (<>
      {Array.from({ length: n }, (_, i) => { const c = pro(0.2 + (i % 5) * 0.075, 0.89 + Math.floor(i / 5) * 0.035, 0.69); return <Cubo key={i} x={c.x} y={c.y} s={70} giro={(i * 37) % 14 - 7} />; })}
      <Wombat x={w.x} y={w.y} escala={escalaMuneco(w, 0.28)} feliz />
      <TextoEscena x={540} y={420} tam={120 * salta(f, a) + 1} color={ROJO} giro={-4}>80–100</TextoEscena>
      <TextoEscena x={540} y={550} tam={70} opacidad={suave(f, a + 4, a + 10)}>cada noche</TextoEscena>
    </>);
  },
}, "w3");
const P4 = plano({ fondo: "bosque", enc: [0.48, 0.6, 1.2, 0.52, 0.6, 1.35], textos: [{ x: 760, y: 420, en: "nadie", texto: "?", tam: 220, letra: "tiza" }], munecos: [{ u: 0.45, v: 0.9, d: 0.75, alto: 0.32, per: EXPLORADORA, luz: LUZ_ATARDECER, pose: (f) => ({ cara: "triste", manoB: { x: 170, y: -400 + Math.sin(f * 0.6) * 15 }, mira: 0.5, parpadeo: 11 }) }] }, "w4");
const P5 = plano({
  fondo: "bosque", enc: [0.5, 0.62, 1.3, 0.5, 0.6, 1.45],
  encima: (f, E, dur, pro) => { const p = pro(0.5, 0.88, 0.63); const a = E("redondo"); const k = suave(f, a - 4, a + 10); return (<>
    <Wombat x={p.x} y={p.y} escala={escalaMuneco(p, 0.34)} andar={f * 0.3} />
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><circle cx={p.x - 40 * escalaMuneco(p, 0.34)} cy={p.y - 95 * escalaMuneco(p, 0.34)} r={110 * escalaMuneco(p, 0.34)} fill="none" stroke={ROJO} strokeWidth={14} strokeDasharray={`${k * 720} 2000`} /></svg>
  </>); },
  textos: [{ x: 540, y: 420, en: "redondo", texto: "¡redondo!", tam: 110, letra: "tiza" }],
}, "w5");
const P6 = plano({ fondo: "laboratorio", enc: [0.5, 0.62, 1.1, 0.48, 0.58, 1.25], textos: [{ x: 540, y: 400, en: "Georgia", texto: "Georgia Tech", tam: 100, color: ROJO, giro: -4 }], munecos: [{ u: 0.66, du: -0.16, v: 0.9, d: 0.6, alto: 0.3, per: CIENTIFICO, luz: LUZ_INTERIOR, pose: (f, E) => (f >= E("investigarlo") - 2 ? { cara: "chulo", manoB: { x: 110, y: -420 }, parpadeo: 13 } : { cara: "normal", andar: f * 0.3, mira: -0.4, parpadeo: 13 }) }] }, "w6");
const P7 = plano({
  fondo: "laboratorio", enc: [0.5, 0.5, 1.2, 0.5, 0.5, 1.3], desenfoque: 6,
  encima: (f, E) => { const a = E("final"); const k = salta(f, E("cubos", 0) + 4); return (<>
    <Tubo f={f} resalta={suave(f, a - 4, a + 6)} />
    <Cubo x={980} y={790} s={90 * k + 1} />
    <TextoEscena x={540} y={420} tam={90} opacidad={suave(f, a - 2, a + 4)} color={ROJO}>último 17 %</TextoEscena>
    <TextoEscena x={540} y={1000} tam={70} opacidad={suave(f, E("intestino") - 2, E("intestino") + 4)}>intestino</TextoEscena>
  </>); },
}, "w7");
const P8 = plano({
  fondo: "laboratorio", enc: [0.5, 0.5, 1.25, 0.5, 0.5, 1.4], desenfoque: 6,
  encima: (f, E) => (<>
    <Corte x={540} y={720} r={260} k={0} zonas={suave(f, E("duras") - 4, E("duras") + 4)} />
    <TextoEscena x={540} y={360} tam={80} color={ROJO} opacidad={suave(f, E("duras") - 2, E("duras") + 4)}>zonas duras</TextoEscena>
    <TextoEscena x={540} y={1080} tam={80} opacidad={suave(f, E("blandas") - 2, E("blandas") + 4)}>zonas blandas</TextoEscena>
  </>),
}, "w8");
const P9 = plano({
  fondo: "laboratorio", enc: [0.5, 0.5, 1.4, 0.5, 0.5, 1.25], desenfoque: 6,
  encima: (f, E) => { const k = suave(f, E("apretar"), E("esquinas") + 6); return (<>
    <Corte x={540} y={720} r={260 - k * 20} k={k} zonas={1} />
    <TextoEscena x={540} y={340} tam={120 * salta(f, E("esquinas")) + 1} color={ROJO} giro={-5}>¡esquinas!</TextoEscena>
  </>); },
}, "w9");
const P10 = cerca("laboratorio", CIENTIFICO, "algo", 0, "w10", LUZ_INTERIOR);
const P11 = plano({
  fondo: "noche", enc: [0.5, 0.64, 1.2, 0.5, 0.6, 1.35],
  encima: (f, E, dur, pro) => { const r = pro(0.34, 0.88, 0.62); const w = pro(0.6, 0.9, 0.69); const a = E("piedras"); return (<>
    <svg style={{ position: "absolute", left: r.x, top: r.y, overflow: "visible" }} width={1} height={1}><path d="M -150 0 Q -160 -90 -60 -110 Q 60 -130 140 -80 Q 170 -30 150 0 Z" fill="#7d7f86" stroke={TINTA} strokeWidth={8} /></svg>
    <Cubo x={r.x} y={r.y - 105} s={80 * salta(f, a) + 1} />
    <Wombat x={w.x} y={w.y} escala={escalaMuneco(w, 0.26)} voltear feliz />
  </>); },
  textos: [{ x: 540, y: 420, en: "territorio", texto: "¡Esto es mío!", tam: 90, letra: "tiza", giro: -4 }],
}, "w11");
const P12 = plano({
  fondo: "bosque", enc: [0.5, 0.62, 1.25, 0.5, 0.62, 1.4],
  encima: (f, E, dur, pro) => { const a = E("ruedan"); const t = Math.max(0, f - a); const c = pro(0.38, 0.88, 0.69); const b = pro(0.62, 0.88, 0.69); return (<>
    <Cubo x={c.x} y={c.y} s={150} />
    <svg style={{ position: "absolute", left: b.x + t * 14, top: b.y - 75, overflow: "visible" }} width={1} height={1}><g transform={`rotate(${t * 20})`}><circle r={75} fill="#6b4a2e" stroke={TINTA} strokeWidth={7} /><line x1={-45} y1={0} x2={45} y2={0} stroke={TINTA} strokeWidth={5} /></g></svg>
    <TextoEscena x={c.x} y={c.y - 260} tam={110} color="#3fae4a" opacidad={suave(f, a - 2, a + 4)}>¡quieto!</TextoEscena>
  </>); },
  textos: [{ x: 540, y: 400, en: "forma", vez: 1, texto: "no rueda", tam: 100, color: ROJO, giro: -4, golpe: false }],
}, "w12");
const P13 = plano({ fondo: "laboratorio", enc: [0.5, 0.62, 1.15, 0.5, 0.58, 1.3], textos: [{ x: 540, y: 400, en: "Nobel", texto: "Ig Nobel", tam: 130, color: ROJO, giro: -5 }, { x: 540, y: 530, en: "inspirar", texto: "2019", tam: 80, golpe: false }], munecos: [{ u: 0.5, v: 0.9, d: 0.6, alto: 0.3, per: CIENTIFICO, luz: LUZ_INTERIOR, pose: (f, E) => ({ cara: f >= E("Nobel") ? "feliz" : "chulo", manoA: f >= E("Nobel") ? { x: -170, y: -380 } : null, manoB: f >= E("Nobel") ? { x: 170, y: -380 } : null, salto: f >= E("Nobel") ? Math.max(0, 1 - (f - E("Nobel")) / 8) : 0, parpadeo: 3 }) }] }, "w13");

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys106",
    fondos: ["bosque", "noche", "laboratorio"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: P1, empieza: null, entrada: "nada" },
      { C: P2, empieza: "Es el wombat", entrada: "barrido" },
      { C: P3, empieza: "Cada noche", entrada: "fundido" },
      { C: P4, empieza: "Durante años", entrada: "barrido" },
      { C: P5, empieza: "Porque su", entrada: "barrido" },
      { C: P6, empieza: "Así que", entrada: "fundido" },
      { C: P7, empieza: "Descubrieron", entrada: "barrido" },
      { C: P8, empieza: "Sus paredes", entrada: "barrido" },
      { C: P9, empieza: "Al apretar", entrada: "barrido" },
      { C: P10, empieza: "Pero hay", entrada: "barrido" },
      { C: P11, empieza: "Los wombats", entrada: "fundido" },
      { C: P12, empieza: "Y con esa", entrada: "barrido" },
      { C: P13, empieza: "Este hallazgo", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "cubo" },
      { archivo: "whoosh.wav", en: "wombat" },
      { archivo: "pop.wav", en: "ochenta" },
      { archivo: "ding.wav", en: "Georgia" },
      { archivo: "golpe.wav", en: "esquinas" },
      { archivo: "pop.wav", en: "algo" },
      { archivo: "tok.wav", en: "piedras" },
      { archivo: "aplausos.wav", en: "Nobel", vol: 0.5, corta: 60 },
    ],
  },
  EXPLORADORA,
);
