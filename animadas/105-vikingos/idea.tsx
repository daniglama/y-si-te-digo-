// Short 105 · Los vikingos llegaron a América antes que Colón. Fondos: poblado, puerto, mar, taller (tools/curiosidades/fondos.py).
// Guion: animadas/105-vikingos/guion.txt. Cada plano empieza en una palabra de la voz (ver motor/voz.tsx).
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

const VIKINGO: Personaje = { ropa: "#7a4a2a", ropaOscura: "#5c3720", botones: null, bufanda: "#c23b22", sombrero: "gorro", colorSombrero: "#9aa3ad", pelo: "#e0802a", bigote: "#e0802a", zapatos: "#3a2a20" };
const COLON: Personaje = { ropa: "#7b1e2e", ropaOscura: "#5a1520", botones: "#e8c25a", sombrero: "bombin", colorSombrero: "#1d1d22", pelo: "#d8d8d8", zapatos: "#222222" };
const CIENTIFICA: Personaje = { ropa: "#f2f2f2", ropaOscura: "#cfcfcf", botones: "#2f6fb0", sombrero: "ninguno", pelo: "#3a2618", moño: true, zapatos: "#333333" };

/** Rodaja de tronco con anillos dibujada; `n` anillos visibles y `marca` = anillo de la tormenta solar resaltado. */
const Rodaja: React.FC<{ x: number; y: number; r: number; n: number; marca: number }> = ({ x, y, r, n, marca }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeLinejoin="round">
      <circle cx={0} cy={0} r={r} fill="#6b4226" strokeWidth={10} />
      <circle cx={0} cy={0} r={r * 0.93} fill="#e7bf86" strokeWidth={4} />
      {Array.from({ length: 36 }, (_, i) => {
        const rr = r * 0.93 * (1 - (i + 1) / 37);
        const on = i < n;
        const esMarca = i === 28;
        return <circle key={i} cx={0} cy={0} r={rr} fill="none" stroke={esMarca && marca > 0 ? ROJO : on ? "#7a4a22" : "#b8854f"} strokeWidth={esMarca && marca > 0 ? 6 + 8 * marca : on ? 5 : 3} opacity={on || esMarca ? 1 : 0.6} />;
      })}
    </g>
  </svg>
);

/** Drakkar vikingo dibujado (centro de la quilla en x,y), balanceándose con las olas. */
const Drakkar: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <svg style={{ position: "absolute", left: x, top: y + Math.sin(f * 0.12) * 10, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${Math.sin(f * 0.1) * 3}) scale(${s})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <line x1={0} y1={-40} x2={0} y2={-330} strokeWidth={10} />
      <path d="M -120 -310 L 120 -310 L 130 -90 L -130 -90 Z" fill="#f4efe4" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-120 + i * 80 + 20} -310 L ${-120 + i * 80 + 60} -310 L ${-130 + i * 87 + 65} -90 L ${-130 + i * 87 + 22} -90 Z`} fill={ROJO} strokeWidth={4} />)}
      {[-150, -90, -30, 30, 90, 150].map((ox) => <line key={ox} x1={ox} y1={-20} x2={ox - 40} y2={60} strokeWidth={6} />)}
      <path d="M -260 -70 Q -230 20 0 20 Q 230 20 260 -70 L 220 -40 L -220 -40 Z" fill="#7a4a2a" />
      <path d="M 250 -60 Q 300 -120 280 -170 Q 320 -180 330 -150 Q 320 -120 290 -110" fill="#7a4a2a" />
      <path d="M -250 -60 Q -300 -110 -290 -150" fill="none" strokeWidth={12} />
      {[-180, -120, -60, 0, 60, 120, 180].map((ox) => <circle key={ox} cx={ox} cy={-45} r={18} fill={ox % 120 === 0 ? "#e8c25a" : "#c23b22"} strokeWidth={4} />)}
    </g>
  </svg>
);

const P1 = plano({ fondo: "poblado", enc: [0.5, 0.62, 1.1, 0.48, 0.58, 1.25], munecos: [{ u: 0.62, du: -0.12, v: 0.86, d: 0.8, alto: 0.3, per: VIKINGO, pose: (f, E) => (f >= E("Colón") - 3 ? { cara: "chulo", manoB: { x: 120, y: -400 }, mira: 0.5, parpadeo: 12 } : { cara: "normal", andar: f * 0.3, mira: -0.4, parpadeo: 12 }) }] }, "v1");
const P2 = plano({ fondo: "puerto", enc: [0.5, 0.62, 1.1, 0.5, 0.56, 1.25], textos: [{ x: 720, y: 430, en: "mil", texto: "1492", tam: 130, color: ROJO, giro: -6 }], munecos: [{ u: 0.36, v: 0.92, d: 0.65, alto: 0.3, per: COLON, pose: (f, E) => ({ cara: "chulo", manoB: f >= E("Atlántico") ? { x: 130, y: -420 } : null, mira: 0.5, parpadeo: 20 }) }] }, "v2");
const P3 = plano({ fondo: "mar", enc: [0.42, 0.55, 1.15, 0.58, 0.5, 1.3], encima: (f, E, dur) => <Drakkar x={300 + suave(f, 0, dur, lineal) * 300} y={1150} s={1.3} f={f} />, textos: [{ x: 540, y: 380, en: "Terranova", texto: "TERRANOVA", tam: 110, color: ROJO, giro: -4 }, { x: 540, y: 520, en: "Canadá", texto: "Canadá", tam: 80, golpe: false }] }, "v3");
const P4 = plano({ fondo: "poblado", enc: [0.55, 0.45, 1.3, 0.5, 0.5, 1.5], textos: [{ x: 540, y: 380, en: "turba", texto: "casas de turba", tam: 90, golpe: false }], munecos: [{ u: 0.42, v: 0.72, d: 0.7, alto: 0.2, per: VIKINGO, pose: (f) => ({ cara: "feliz", palo: { x: 120, y: -380 + Math.abs(Math.sin(f * 0.25)) * 120 }, parpadeo: 5 }) }] }, "v4");
const P5 = plano({ fondo: "mar", enc: [0.6, 0.45, 1.3, 0.45, 0.5, 1.15], debajo: (f, E, dur) => <><Drakkar x={720 - suave(f, 0, dur, lineal) * 200} y={1120} s={1.1} f={f} /><Niebla y={1100} opacidad={0.55} color="200,205,215" /></>, textos: [{ x: 540, y: 420, en: "sagas", texto: "SAGAS", tam: 140, color: ROJO, giro: -4 }, { x: 540, y: 570, en: "después", texto: "escritas 200 años después", tam: 56, golpe: false }] }, "v5");
const P6 = plano({ fondo: "taller", enc: [0.5, 0.6, 1.1, 0.5, 0.56, 1.25], munecos: [{ u: 0.7, du: -0.16, v: 0.9, d: 0.71, alto: 0.3, per: CIENTIFICA, luz: LUZ_INTERIOR, pose: (f, E) => (f >= E("madera") - 4 ? { cara: "chulo", mira: -0.6, parpadeo: 9 } : { cara: "normal", andar: f * 0.3, mira: -0.6, parpadeo: 9 }) }] }, "v6");
const P7 = plano({ fondo: "taller", enc: [0.5, 0.5, 1.25, 0.5, 0.48, 1.45], encima: (f, E) => <Rodaja x={540} y={720} r={250 * suave(f, 0, 10) + 1} n={30} marca={0} />, textos: [{ x: 540, y: 360, en: "metal", texto: "METAL", tam: 140, color: ROJO, giro: -5 }, { x: 540, y: 1080, en: "hachas", texto: "marcas de hacha", tam: 64, golpe: false }] }, "v7");
const P8 = cerca("taller", CIENTIFICA, "algo", 1, "v8", LUZ_INTERIOR);
const P9 = plano({
  fondo: "mar", enc: [0.5, 0.35, 1.2, 0.5, 0.42, 1.35], bloom: 0.9,
  debajo: (f, E) => {
    const s = suave(f, E("tormenta") - 6, E("tormenta") + 8);
    return (<><Drakkar x={420} y={1260} s={1.1} f={f} /><div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 70% 18%, rgba(255,200,80,0.9), rgba(255,120,40,0.4) 35%, rgba(255,90,40,0) 65%)", mixBlendMode: "screen", opacity: s }} /><Halo x={760} y={340} r={260 * s * (1 + Math.sin(f * 0.3) * 0.06) + 1} semilla={5} color="255,200,90" /></>);
  },
  textos: [{ x: 360, y: 520, en: "novecientos", texto: "año 993", tam: 110, color: ROJO, giro: -5 }, { x: 540, y: 660, en: "huella", texto: "huella en todos los árboles", tam: 54, golpe: false }],
}, "v9");
const P10 = plano({
  fondo: "taller", enc: [0.5, 0.5, 1.3, 0.5, 0.5, 1.45],
  encima: (f, E) => {
    const n = Math.round(interpolate(f, [E("anillos"), E("corteza")], [0, 29], clamp));
    return (<><Rodaja x={540} y={720} r={300} n={n} marca={suave(f, E("huella", 1) - 4, E("huella", 1) + 6)} /><TextoEscena x={540} y={330} tam={110} color={ROJO} opacidad={suave(f, E("anillos") - 3, E("anillos") + 3)}>{n} anillos</TextoEscena></>);
  },
}, "v10");
const P11 = plano({ fondo: "taller", enc: [0.5, 0.6, 1.15, 0.5, 0.56, 1.3], textos: [{ x: 540, y: 420, en: "veintiuno", texto: "1021", tam: 190, color: ROJO, giro: -5 }], munecos: [{ u: 0.5, v: 0.9, d: 0.71, alto: 0.3, per: CIENTIFICA, luz: LUZ_INTERIOR, pose: (f, E) => ({ cara: f >= E("veintiuno") ? "feliz" : "normal", salto: f >= E("veintiuno") ? Math.max(0, 1 - (f - E("veintiuno")) / 8) : 0, manoA: f >= E("veintiuno") ? { x: -170, y: -380 } : null, manoB: f >= E("veintiuno") ? { x: 170, y: -380 } : null, parpadeo: 3 }) }] }, "v11");
const P12 = plano({ fondo: "puerto", enc: [0.5, 0.56, 1.25, 0.5, 0.6, 1.1], textos: [{ x: 540, y: 400, en: "setenta", texto: "471 años", tam: 130, color: ROJO, giro: -4 }, { x: 540, y: 540, en: "antes", vez: 1, texto: "antes", tam: 80, golpe: false }], munecos: [{ u: 0.5, v: 0.92, d: 0.65, alto: 0.3, per: COLON, pose: () => ({ cara: "triste", gota: 0.8, parpadeo: 14 }) }] }, "v12");
const P13 = plano({ fondo: "poblado", enc: [0.48, 0.6, 1.15, 0.52, 0.56, 1.3], textos: [{ x: 540, y: 380, en: "primera", texto: "AMÉRICA", tam: 110, color: ROJO, giro: -4 }, { x: 540, y: 510, en: "europeos", texto: "año 1021", tam: 80, golpe: false }], munecos: [{ u: 0.42, v: 0.82, d: 0.72, alto: 0.22, per: VIKINGO, pose: () => ({ cara: "feliz", palo: { x: 60, y: -520 }, bandera: ROJO, parpadeo: 6 }) }] }, "v13");

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys105",
    fondos: ["poblado", "puerto", "mar", "taller"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: P1, empieza: null, entrada: "nada" },
      { C: P2, empieza: "Colón cruzó", entrada: "barrido" },
      { C: P3, empieza: "Pero en Terranova", entrada: "fundido" },
      { C: P4, empieza: "Tiene casas", entrada: "barrido" },
      { C: P5, empieza: "Durante siglos", entrada: "fundido" },
      { C: P6, empieza: "Hasta que", entrada: "barrido" },
      { C: P7, empieza: "Esa madera", entrada: "barrido" },
      { C: P8, empieza: "Pero hay", entrada: "barrido" },
      { C: P9, empieza: "En el año", entrada: "fundido" },
      { C: P10, empieza: "Contando", entrada: "barrido" },
      { C: P11, empieza: "Fue en", entrada: "barrido" },
      { C: P12, empieza: "Cuatrocientos setenta", entrada: "fundido" },
      { C: P13, empieza: "Es la primera", entrada: "barrido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "Colón" },
      { archivo: "impacto.wav", en: "mil" },
      { archivo: "pop.wav", en: "Terranova" },
      { archivo: "golpe.wav", en: "metal" },
      { archivo: "pop.wav", en: "algo", vez: 1 },
      { archivo: "impacto.wav", en: "tormenta" },
      { archivo: "tictac.wav", en: "anillos", vol: 0.5, corta: 60 },
      { archivo: "ding.wav", en: "veintiuno" },
      { archivo: "aplausos.wav", en: "primera", vol: 0.5, corta: 60 },
    ],
  },
  VIKINGO,
);
