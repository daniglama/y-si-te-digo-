// Short 178 · La noria de Ferris (Chicago, 1893). Fuentes: Chicago History Museum; Invention & Technology; Smithsonian; Lemelson-MIT; Linda Hall Library.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, LUZ_NOCHE, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);
const Suelto: React.FC<{ x: number; y: number; s: number; giro?: number; children: React.ReactNode }> = ({ x, y, s, giro = 0, children }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`}>{children}</g>
  </svg>
);

type Ctx = { f: number; E: (t: string, vez?: number) => number; pro: Proyeccion; dur: number };
type Mov = [number, number, number, number, number, number];
const plano = (fondo: string, mov: Mov, dibuja: (c: Ctx) => React.ReactNode, op: { desenfoque?: number; bloom?: number; tinte?: string; vuelta?: boolean; mano?: number; empuje?: number; gris?: (f: number, E: Ctx["E"]) => number } = {}): React.FC<{ dur: number }> => {
  const P: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, op.vuelta === undefined ? Easing.inOut(Easing.quad) : lineal);
      const k = op.vuelta === undefined ? t : op.vuelta ? Math.sin(Math.PI * t) : t;
      return { x: mov[0] + (mov[3] - mov[0]) * k, y: mov[1] + (mov[4] - mov[1]) * k, zoom: mov[2] + (mov[5] - mov[2]) * k };
    };
    const emp = 1 + (op.empuje ?? (op.vuelta === undefined ? 0.07 : 0)) * suave(f, 0, dur, lineal);
    const pro = useProyeccion(enc, op.mano ?? 1);
    return (
      <>
        <div style={{ position: "absolute", inset: 0, filter: op.gris ? `grayscale(${op.gris(f, E)})` : undefined }}><Fondo nombre={fondo} encuadre={enc} desenfoque={op.desenfoque ?? 0} bloom={op.bloom} /></div>
        {op.tinte && <div style={{ position: "absolute", inset: 0, background: op.tinte }} />}
        <div style={{ position: "absolute", inset: 0, transform: `scale(${emp})`, transformOrigin: "540px 1000px" }}>{dibuja({ f, E, pro, dur })}</div>
      </>
    );
  };
  return P;
};
const M = (id: string, pro: Proyeccion, u: number, v: number, d: number, alto: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_DIA, voltear = false) => {
  const p = pro(u, v, d);
  return <Muneco key={id} id={id} x={p.x} y={p.y} escala={escalaMuneco(p, alto)} personaje={personaje} pose={pose} luz={luz} voltear={voltear} />;
};
const primerPlano = (id: string, f: number, dur: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_DIA) => {
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return <Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={personaje} pose={pose} luz={luz} />;
};


const D_S = 0.8;
type D<T extends object = object> = React.FC<{ x: number; y: number; s?: number; giro?: number } & T>;
const Pow: React.FC<{ x: number; y: number; t: number; tam?: number }> = ({ x, y, t, tam = 420 }) => <Impacto x={x} y={y} t={t} tam={tam} />;
/** Muñeco en primer plano (busto). */
const Cara: React.FC<{ id: string; f: number; dur: number; p: Personaje; pose: Pose; luz?: Luz }> = ({ id, f, dur, p, pose, luz }) => primerPlano(id, f, dur, p, pose, luz);
const P = (id: string, x: number, y: number, e: number, p: Personaje, pose: Pose, luz: Luz = LUZ_DIA, voltear = false) => <Muneco key={id} id={id} x={x} y={y} escala={e} personaje={p} pose={pose} luz={luz} voltear={voltear} />;
const golpeado = (f: number, a: number, n = 8) => (f >= a ? Math.max(0, 1 - (f - a) / n) : 0);
const Trazo = { stroke: TINTA, strokeWidth: 9, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <g {...Trazo}>{children}</g>;
const Txt: React.FC<{ f: number; a: number; y?: number; x?: number; tam?: number; color?: string; giro?: number; children: React.ReactNode }> = ({ f, a, y = 400, x = 540, tam = 120, color = "#fff", giro = -4, children }) => <TextoEscena x={x} y={y} tam={tam * pop(f, a) + 1} color={color} giro={giro}>{children}</TextoEscena>;
const JaJa: React.FC<{ f: number; y?: number }> = ({ f, y = 760 }) => <><TextoEscena x={200} y={y} tam={90 + Math.sin(f / 2) * 10} color="#fff" giro={-12}>JA JA</TextoEscena><TextoEscena x={880} y={y - 10} tam={90 - Math.sin(f / 2) * 10} color="#fff" giro={12}>JA JA</TextoEscena></>;
const Li = LUZ_INTERIOR;
const LT: Luz = { tinte: [0.93, 0.93, 1.0], borde: "#ffd08a", lado: -1, fuerza: 0.55 };
const FER: Personaje = { ropa: "#4a5a86", ropaOscura: "#35426a", botones: "#f2d060", sombrero: "ninguno", pelo: "#3a2418", bigote: "#3a2418", zapatos: "#111", fijo: true };
const MUJ: Personaje = { ropa: "#b04a7a", ropaOscura: "#8a3560", botones: "#fff", sombrero: "ninguno", pelo: "#8a5a2a", moño: true, vestido: "#9a3a6a", zapatos: "#3a2414", fijo: true };
const PER: Personaje = { ropa: "#c8a060", ropaOscura: "#a07c40", botones: null, bufanda: "#c83a3a", sombrero: "gorra", colorSombrero: "#8a6a3a", pelo: "#c86a2a", zapatos: "#3a2414", fijo: true };
const JEF: Personaje = { ropa: "#5a4a4a", ropaOscura: "#403434", botones: "#e8c860", sombrero: "chistera", colorSombrero: "#2a2430", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#111", fijo: true };
const JEF2: Personaje = { ...JEF, ropa: "#4a6a5a", ropaOscura: "#34503f", sombrero: "bombin", pelo: "#6a4a2a", bigote: "#6a4a2a" };

const Noria: D<{ a?: number; n?: number; torre?: boolean; fantasma?: boolean }> = ({ x, y, s = 1, giro = 0, a = 0, n = 12, torre = true, fantasma }) => { const R = 330; const c = fantasma ? { fill: "none", stroke: "#fff", strokeWidth: 10, strokeDasharray: "26 22" } : undefined; return <Suelto x={x} y={y} s={s} giro={giro}>
  {fantasma ? <g {...c}><circle r={R} /><circle r={R - 50} /><path d="M -170 470 L 0 0 L 170 470" /></g> : <><G>{torre && <path d="M -170 470 L 0 0 L 170 470 M -120 330 H 120 M -70 190 H 70" fill="none" strokeWidth={30} />}{torre && <path d="M -170 470 L 0 0 L 170 470 M -120 330 H 120 M -70 190 H 70" fill="none" stroke="#c86a4a" strokeWidth={16} />}
  <g transform={`rotate(${a})`}>{Array.from({ length: n * 2 }, (_, i) => <path key={i} d={`M 0 0 V ${-R}`} strokeWidth={4} transform={`rotate(${(i * 180) / n})`} />)}<circle r={R} fill="none" strokeWidth={26} /><circle r={R} fill="none" stroke="#e8c060" strokeWidth={13} /><circle r={R - 50} fill="none" strokeWidth={18} /><circle r={R - 50} fill="none" stroke="#e8c060" strokeWidth={8} /></g><circle r={34} fill="#c86a4a" /></G>
  <G>{Array.from({ length: n }, (_, i) => { const w = ((a + (i * 360) / n) * Math.PI) / 180; const q = R + 6; return <g key={i} transform={`translate(${Math.sin(w) * q} ${-Math.cos(w) * q})`}><path d="M 0 0 V 20" /><rect x={-36} y={14} width={72} height={48} rx={9} fill={i % 2 ? "#d8503a" : "#3a86b8"} strokeWidth={7} /><rect x={-22} y={24} width={44} height={16} fill="#ffe9a8" strokeWidth={4} /></g>; })}</G></>}</Suelto>; };
/** Cabina en primer plano: detrás (fondo) y delante (barandilla), para meter a la gente dentro. */
const CabAtras: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 0 -560 V -700" strokeWidth={34} /><path d="M -430 -420 Q 0 -620 430 -420 Z" fill="#d8503a" /><rect x={-400} y={-420} width={800} height={640} fill="#24304a" fillOpacity={0.35} /></G></Suelto>;
const CabDelante: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -400 -420 V 200 M 400 -420 V 200" strokeWidth={44} /><path d="M -400 -420 V 200 M 400 -420 V 200" stroke="#e8c060" strokeWidth={26} /><rect x={-430} y={20} width={860} height={400} rx={18} fill="#d8503a" /><rect x={-430} y={20} width={860} height={44} rx={14} fill="#e8c060" />{[-300, -100, 100, 300].map((q) => <circle key={q} cx={q} cy={225} r={50} fill="#b83a28" />)}</G></Suelto>;
const Lluvia: React.FC<{ f: number; n?: number }> = ({ f, n = 60 }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{Array.from({ length: n }, (_, i) => { const y = ((f * (44 + (i % 5) * 7) + i * 331) % 2100) - 100; const x = ((i * 197) % 1500) - y * 0.4 + 300; return <path key={i} d={`M ${x} ${y} l -34 78`} stroke="#cfe6ff" strokeWidth={5} opacity={0.6} strokeLinecap="round" />; })}</svg>;
const Viento: React.FC<{ f: number; n?: number; dir?: number }> = ({ f, n = 9 }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{Array.from({ length: n }, (_, i) => { const x = 1300 - ((f * (34 + (i % 4) * 9) + i * 337) % 1900); const y = 520 + ((i * 151) % 660); return <path key={i} d={`M ${x + 300} ${y} H ${x + 60} q -70 0 -70 -44 q 0 -36 36 -36 q 30 0 30 28`} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.7} />; })}</svg>;
const Rayo: D<{ v: boolean }> = ({ x, y, s = 1, giro = 0, v }) => v ? <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 20 -260 L -90 20 H -10 L -70 260 L 100 -50 H 20 L 90 -260 Z" fill="#ffe04a" /></G></Suelto> : null;
const Eiffel: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 0 -520 L 26 -300 L 70 -60 L 190 260 H 110 Q 0 90 -110 260 H -190 L -70 -60 L -26 -300 Z" fill="#a8703e" /><path d="M -96 0 H 96 M -48 -190 H 48" strokeWidth={26} /><path d="M -60 -50 L 60 -180 M 60 -50 L -60 -180" /></G></Suelto>;
const Plano: D<{ children?: React.ReactNode }> = ({ x, y, s = 1, giro = 0, children }) => <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${giro}deg) scale(${s})` }}><Suelto x={0} y={0} s={1}><G><rect x={-360} y={-350} width={720} height={700} rx={10} fill="#2a5a9a" /></G>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-280 + i * 80} -340 V 340 M -350 ${-280 + i * 80} H 350`} stroke="#6a9ad4" strokeWidth={2} />)}</Suelto>{children}</div>;
const Rueda: React.FC<{ r: number; n?: number; a?: number; ancho?: number; radio?: string }> = ({ r, n = 14, a = 0, ancho = 5, radio = TINTA }) => <g transform={`rotate(${a})`}>{Array.from({ length: n }, (_, i) => <path key={i} d={`M 0 0 V ${-r}`} stroke={radio} strokeWidth={ancho} transform={`rotate(${(i * 360) / n})`} />)}<circle r={r} fill="none" stroke={TINTA} strokeWidth={34} /><circle r={r} fill="none" stroke="#e8c060" strokeWidth={18} /><circle r={24} fill="#c86a4a" stroke={TINTA} strokeWidth={9} /></g>;
const Bici: D<{ f: number }> = ({ x, y, s = 1, f }) => <Suelto x={x} y={y} s={s}><g transform="translate(-240 0)"><Rueda r={170} a={f * 6} /></g><g transform="translate(250 0)"><Rueda r={170} a={f * 6} /></g><G><path d="M -240 0 L -120 -210 L 150 -200 L 10 0 Z M 10 0 L -140 -250 M 250 0 L 130 -270 H 190" fill="none" strokeWidth={36} /><path d="M -240 0 L -120 -210 L 150 -200 L 10 0 Z M 10 0 L -140 -250 M 250 0 L 130 -270 H 190" fill="none" stroke={ROJO} strokeWidth={20} /><path d="M -200 -264 H -90" strokeWidth={34} /><circle cx={10} cy={0} r={30} fill="#e8c060" /></G></Suelto>;
const Punta: React.FC<{ g: number; r: number; color?: string }> = ({ g, r, color = ROJO }) => <g transform={`rotate(${g}) translate(0 ${-r})`}><path d="M -14 -64 H 14 V -14 H 40 L 0 40 L -40 -14 H -14 Z" fill={color} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" /></g>;

// 1 y último: Ferris en su cabina, en plena tormenta.
const hacerTormenta = (vuelta: boolean) => plano("tormenta", [0.5, 0.5, 1.16, 0.5, 0.5, 1.16], ({ f, dur }) => { const g = vuelta ? dur - 1 - f : f; const gi = Math.sin(g / 7) * 4; return (<>
  <Rayo x={910} y={680} s={0.8} v={g % 23 > 3 && g % 23 < 9} />
  <CabAtras x={540} y={1030} s={0.98} giro={gi} />
  {P("a1", 540 + gi * 3, 1405, 1.75, FER, { cara: "feliz", manoA: { x: -108, y: -330 + Math.sin(g / 3) * 20 }, manoB: { x: 100, y: -205 }, parpadeo: 40 }, LT)}
  <CabDelante x={540} y={1030} s={0.98} giro={gi} /><Lluvia f={g} />
</>); }, { vuelta, mano: 0 });
const Plena = plano("tormenta", [0.4, 0.5, 1.1, 0.6, 0.48, 1.3], ({ f }) => (<><Rayo x={190} y={620} v={f % 13 < 6} /><Rayo x={900} y={600} s={0.9} giro={10} v={f % 17 > 9} /><Noria x={540} y={880} s={1.05} a={f * 0.8} giro={Math.sin(f / 4) * 2.5} /><Lluvia f={f} n={80} /></>));
const Chicago = plano("feria", [0.42, 0.5, 1.08, 0.57, 0.52, 1.26], ({ f, E }) => (<>{P("a2", 280 + f * 1.8, 1500, 1.35, FER, { cara: "normal", andar: f / 4, mira: 0.8 })}<Txt f={f} a={0} y={400} tam={150}>CHICAGO</Txt><Txt f={f} a={E("ochocientos") - 2} y={580} tam={180} color="#f2d040" giro={2}>1892</Txt></>));
const Busca = plano("feria", [0.58, 0.5, 1.2, 0.44, 0.52, 1.36], ({ f }) => (<>{P("j1", 280, 1520, 1.5, JEF, { cara: "normal", mira: Math.sin(f / 5), manoB: { x: 30, y: -262 } })}{P("j2", 790, 1520, 1.5, JEF2, { cara: "triste", mira: Math.sin(f / 6 + 1), manoB: { x: 50, y: -350 } }, LUZ_DIA, true)}{[0, 1, 2].map((i) => <Txt key={i} f={f} a={3 + i * 7} x={270 + i * 270} y={560 + (i % 2) * 90} tam={230} color="#f2d040" giro={-12 + i * 12}>?</Txt>)}</>));
const Pequena = plano("feria", [0.5, 0.46, 1.1, 0.5, 0.5, 1.28], ({ f, E }) => { const a = E("pequeña") - 3; const t = suave(f, a, a + 12); return (<><Eiffel x={540} y={870 + t * 190} s={1.35 - t * 0.92} /><Cartel x={540} y={420} s={pop(f, E("Torre") - 4)} tam={88}>TORRE EIFFEL</Cartel>{t > 0 && <Pow x={540} y={1060} t={(f - a) / 14} tam={420} />}</>); });
const Ferris = plano("despacho", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, dur }) => (<><Cara id="a3" f={f} dur={dur} p={FER} pose={{ cara: "chulo", parpadeo: 6 }} luz={Li} /><Cartel x={540} y={390} s={pop(f, 1)} fondo="#35426a" color="#fff" tam={90}>GEORGE FERRIS</Cartel></>), { desenfoque: 7 });
const Dibujo = plano("despacho", [0.55, 0.5, 1.2, 0.46, 0.52, 1.36], ({ f, E }) => (<><Plano x={610} y={830} s={1.0 * pop(f, 0)} giro={-3}><Noria x={0} y={-50} s={0.72} a={f} /></Plano>{P("a4", 180, 1560, 1.3, FER, { cara: "feliz", mira: 0.9, manoB: { x: 120, y: -330 } }, Li)}<Txt f={f} a={E("gigante") - 4} y={410} tam={150} color="#f2d040">¡GIGANTE!</Txt></>), { desenfoque: 3 });
const Respuesta = plano("despacho", [0.46, 0.5, 1.2, 0.54, 0.52, 1.36], ({ f }) => (<>{P("j3", 300, 1530, 1.65, JEF, { cara: "enfadado", mira: 0.6, manoB: { x: 118, y: -340 + Math.sin(f / 2) * 20 } }, Li)}{P("j4", 800, 1530, 1.6, JEF2, { cara: "chulo", mira: 0.7, manoA: { x: -30, y: -170 }, manoB: { x: 40, y: -170 } }, Li, true)}<Txt f={f} a={0} y={530} tam={230} color={ROJO}>¡BAH!</Txt></>));
const Soplido = plano("despacho", [0.5, 0.52, 1.35, 0.5, 0.52, 1.5], ({ f, E }) => { const a = E("cae") - 3; const t = suave(f, a, a + 16, Easing.in(Easing.quad)); return (<>{P("j5", 220, 1560, 1.6, JEF, { cara: "susto", mira: 1, manoB: { x: 60, y: -230 } }, Li)}{[0, 1, 2].map((i) => <Suelto key={i} x={390 + ((f * 16 + i * 90) % 270)} y={1010 + i * 40} s={1}><path d="M 0 0 h 110" stroke="#fff" strokeWidth={13} strokeLinecap="round" /></Suelto>)}<Noria x={760 + t * 90} y={870 + t * 200} s={0.72} a={f * 2} giro={t * 84} /><Txt f={f} a={a + 14} y={480} tam={170} color={ROJO}>¡PLOF!</Txt></>); }, { desenfoque: 3 });
const Mote = plano("despacho", [0.5, 0.5, 1.4, 0.5, 0.52, 1.58], ({ f, dur }) => (<><Cara id="j6" f={f} dur={dur} p={{ ...JEF2, sombrero: "ninguno" }} pose={{ cara: "feliz", habla: true, arriba: Math.abs(Math.sin(f / 2.4)) * 10 }} luz={Li} /><JaJa f={f} y={560} /></>), { desenfoque: 7 });
const Cabeza = plano("feria", [0.5, 0.5, 1.3, 0.5, 0.5, 1.48], ({ f, E }) => (<>{P("a5", 540, 1600, 1.95, FER, { cara: "triste", parpadeo: 3 })}{[-150, 0, 150].map((d, i) => <Suelto key={d} x={540 + d * 1.35} y={i === 1 ? 700 : 780} s={0.62 * pop(f, 2 + i * 5)}><Rueda r={110} n={8} a={f * (i % 2 ? -9 : 9)} ancho={9} /></Suelto>)}<Cartel x={540} y={450} s={pop(f, E("cabeza") - 5)} color={ROJO} tam={62}>¡RUEDAS EN LA CABEZA!</Cartel></>), { desenfoque: 5 });
const Paga = plano("taller", [0.44, 0.5, 1.15, 0.56, 0.52, 1.32], ({ f, E }) => (<>{P("a6", 300, 1530, 1.6, FER, { cara: "enfadado", mira: 0.8, manoB: { x: 126, y: -230 } }, Li)}{Array.from({ length: 9 }, (_, i) => { const t = ((f + i * 6) % 40) / 40; return <Suelto key={i} x={500 + t * 330} y={1080 - Math.sin(t * Math.PI) * (260 + (i % 3) * 70) - t * 40} s={0.85} giro={t * 200 + i * 40}><G><rect x={-74} y={-38} width={148} height={76} rx={6} fill="#8ac07a" /><circle r={24} fill="#d8f0c8" strokeWidth={5} /></G></Suelto>; })}<Suelto x={840} y={1110} s={1}><G><rect x={-140} y={-60} width={280} height={180} rx={12} fill="#a8703e" /></G></Suelto><Cartel x={540} y={470} s={pop(f, E("bolsillo") - 5)} tam={76}>¡DE SU BOLSILLO!</Cartel></>));
const Si = plano("despacho", [0.5, 0.5, 1.3, 0.5, 0.5, 1.48], ({ f, E }) => { const a = E("dicen") + 2; const t = suave(f, a, a + 6); return (<><Plano x={540} y={870} s={1.05}><Noria x={0} y={-50} s={0.72} a={0} /></Plano>{f >= a && <Cartel x={540} y={850} s={3 - t * 1.6} giro={-14} color={ROJO} tam={130}>¡SÍ!</Cartel>}<Pow x={540} y={850} t={(f - a - 5) / 12} tam={620} /></>); }, { desenfoque: 6 });
const Abre = plano("feria", [0.4, 0.5, 1.08, 0.58, 0.52, 1.26], ({ f }) => (<><Copos n={40} velocidad={3} tam={12} color="#f2d040" />{[PER, MUJ, JEF2, MUJ].map((p, i) => P(`g${i}`, 130 + i * 260 + f * 1.4, 1500 - (i % 2) * 40, 1.15, i === 3 ? { ...MUJ, ropa: "#3a8a7a", vestido: "#2f7466" } : p, { cara: "feliz", andar: f / 4 + i, mira: 0.8 }))}<Txt f={f} a={0} y={460} tam={140} color="#f2d040">1893</Txt></>));
const NoEsta = plano("feria", [0.5, 0.48, 1.15, 0.5, 0.5, 1.3], ({ f, E }) => (<><Noria x={540} y={850} s={1.0} fantasma />{P("g5", 240, 1540, 1.25, PER, { cara: "susto", mira: 0.8 })}{P("g6", 840, 1540, 1.25, MUJ, { cara: "susto", mira: 0.8 }, LUZ_DIA, true)}<Txt f={f} a={E("no está") - 4} y={830} tam={130} color={ROJO}>¡NO ESTÁ!</Txt></>));
const PorFin = plano("feria", [0.5, 0.44, 1.05, 0.5, 0.5, 1.22], ({ f, E }) => (<><Noria x={540} y={870} s={1.08} a={Math.max(0, f - 10) * 1.1} />{P("a7", 200, 1560, 1.1, FER, { cara: "feliz", manoB: { x: 90, y: -350 + Math.sin(f / 3) * 20 }, manoA: { x: -90, y: -350 } })}<Txt f={f} a={E("por fin") - 4} y={420} tam={150} color="#f2d040">¡POR FIN!</Txt></>));
const Ochenta = plano("feria", [0.56, 0.42, 1.15, 0.48, 0.5, 1.3], ({ f }) => { const t = suave(f, 2, 24); return (<><Noria x={620} y={830} s={1.1} a={f} /><Suelto x={150} y={1330} s={1}><G><path d={`M 0 0 V ${-860 * t} M -50 0 H 50 M -50 ${-860 * t} H 50`} strokeWidth={30} /></G><path d={`M 0 0 V ${-860 * t} M -44 0 H 44 M -44 ${-860 * t} H 44`} stroke={ROJO} strokeWidth={14} /></Suelto><Txt f={f} a={8} y={420} tam={140} color="#f2d040">80 METROS</Txt></>); });
const Cabinas = plano("feria", [0.45, 0.5, 1.3, 0.55, 0.5, 1.45], ({ f }) => (<><CabAtras x={540} y={980} s={1.02} />{[PER, MUJ, JEF2, FER].map((p, i) => P(`c${i}`, 270 + i * 182, 1262, 1.2, { ...p, sombrero: "ninguno" }, { cara: i === 2 ? "susto" : "feliz", parpadeo: i * 17, arriba: Math.abs(Math.sin(f / 5 + i)) * 12 }))}<CabDelante x={540} y={980} s={1.02} /><Txt f={f} a={2} y={400} tam={118} color="#f2d040">36 CABINAS</Txt></>), { desenfoque: 3 });
const Vendaval = plano("tormenta", [0.62, 0.52, 1.2, 0.4, 0.48, 1.4], ({ f, E }) => (<><Rayo x={220} y={720} v={f % 19 < 7} /><Noria x={600} y={900} s={0.95} a={f * 1.4} giro={Math.sin(f / 3) * 2.5} /><Viento f={f} /><Txt f={f} a={E("vendaval") - 5} y={440} tam={122} color={ROJO}>¡VENDAVAL!</Txt></>));
const QueHace = plano("tormenta", [0.5, 0.5, 1.45, 0.5, 0.52, 1.65], ({ f, dur }) => (<><Viento f={f} n={6} /><Cara id="a8" f={f} dur={dur} p={FER} pose={{ cara: "chulo", mira: Math.sin(f / 6), parpadeo: 60 }} luz={LT} /></>), { desenfoque: 6 });
const Sube = plano("tormenta", [0.45, 0.56, 1.2, 0.55, 0.42, 1.36], ({ f, E }) => { const gi = Math.sin(f / 6) * 4; const y = 1070 - f * 0.8; const a = E("periodista") - 5; return (<><CabAtras x={540} y={y} giro={gi} />{P("b1", 310, y + 312, 1.35, FER, { cara: "feliz", mira: 0.8 }, LT)}{P("b2", 550, y + 312, 1.3, MUJ, { cara: "normal", mira: 0.6 }, LT)}{f >= a && P("b3", 770, y + 312 + (1 - pop(f, a)) * 300, 1.3, PER, { cara: "susto", gota: (f % 24) / 24 }, LT)}<CabDelante x={540} y={y} giro={gi} /><Lluvia f={f} n={40} /></>); });
const Tiembla = plano("tormenta", [0.5, 0.5, 1.2, 0.5, 0.48, 1.45], ({ f, E }) => (<><Noria x={540 + Math.sin(f * 2.4) * 11} y={880 + Math.cos(f * 3) * 6} s={1.1} a={f * 0.6} giro={Math.sin(f * 1.3) * 3} /><Rayo x={870} y={640} v={f % 15 < 6} /><Viento f={f} /><Lluvia f={f} n={50} /><Txt f={f} a={E("cruje") - 3} y={480} tam={170} color={ROJO}>¡CRAAAC!</Txt></>));
const Aguanta = plano("tormenta", [0.5, 0.5, 1.25, 0.5, 0.5, 1.42], ({ f }) => { const s = Math.abs(Math.sin(f / 3)) * 26; return (<><CabAtras x={540} y={1050} />{P("d1", 310, 1362, 1.35, FER, { cara: "feliz", arriba: s, manoB: { x: 84, y: -340 } }, LUZ_DIA)}{P("d2", 550, 1362, 1.3, MUJ, { cara: "feliz", manoB: { x: 84, y: -330 } }, LUZ_DIA)}{P("d3", 780, 1362, 1.3, PER, { cara: "feliz", arriba: s, manoA: { x: -84, y: -330 } }, LUZ_DIA)}<CabDelante x={540} y={1050} /><Txt f={f} a={2} y={420} tam={132} color="#f2d040">¡AGUANTA!</Txt></>); }, { tinte: "rgba(255,200,100,0.16)" });
const Nadie = plano("taller", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => { const a = E("nadie habla"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} /><Cara id="a9" f={f} dur={dur} p={FER} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} luz={Li} /></>); }, { desenfoque: 9, bloom: 0.7 });
const Fragil = plano("taller", [0.44, 0.48, 1.25, 0.55, 0.5, 1.42], ({ f, E }) => { const a = E("rueda de una") - 4; const t = suave(f, a, a + 14); return (<>{t < 1 && <Noria x={540 - t * 900} y={850} s={1.05} a={f} />}<Bici x={540 + (1 - t) * 1100} y={940} s={1.0} f={f} /><Txt f={f} a={E("bici") - 4} y={440} tam={150} color="#f2d040">¡UNA BICI!</Txt></>); }, { desenfoque: 5 });
const Tiran = plano("taller", [0.5, 0.48, 1.4, 0.5, 0.5, 1.55], ({ f, E }) => { const a = E("tiran") - 4; const k = f >= a; return (<><Suelto x={540} y={860} s={1.12}><Rueda r={320} n={12} ancho={9} />{Array.from({ length: 6 }, (_, i) => <g key={i}>{k ? <Punta g={i * 60} r={190 - ((f * 5) % 60)} /> : <g transform={`rotate(${i * 60 + 180})`}><Punta g={0} r={-190} color="#9aa4b0" /></g>}</g>)}</Suelto><Txt f={f} a={k ? a : 0} y={400} tam={150} color={k ? ROJO : "#fff"}>{k ? "¡TIRAN!" : "¿EMPUJAN?"}</Txt></>); }, { desenfoque: 7 });
const Barras = plano("taller", [0.45, 0.5, 1.5, 0.55, 0.5, 1.7], ({ f, E }) => { const v = Math.sin(f * 1.8) * 2; return (<><Suelto x={540} y={1330} s={2.5}><Rueda r={300} n={20} ancho={5} a={v} radio="#e8eef4" /></Suelto>{[-1, 0, 1].map((i) => <Suelto key={i} x={540 + i * 260} y={830 + Math.abs(i) * 60 + ((f * 5) % 50)} s={1.2} giro={-i * -22}><Punta g={0} r={0} /></Suelto>)}<Cartel x={540} y={390} s={pop(f, E("finas") - 5)} tam={90}>BARRAS FINAS</Cartel></>); }, { desenfoque: 7 });
const Redondo = plano("feria", [0.5, 0.46, 1.15, 0.5, 0.48, 1.3], ({ f }) => (<><Noria x={540} y={880} s={1.1} a={f * 1.2} /><Suelto x={540} y={880} s={1.1}><circle r={396} fill="none" stroke="#f2d040" strokeWidth={12} strokeDasharray="40 26" strokeDashoffset={-f * 4} /></Suelto><Txt f={f} a={3} y={390} tam={130} color="#f2d040">¡LIGERA!</Txt></>), { desenfoque: 2 });
const Cuela = plano("feria", [0.58, 0.46, 1.4, 0.44, 0.48, 1.55], ({ f }) => (<><Noria x={540} y={880} s={1.35} a={f * 1.2} torre={false} /><svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 1140 ${620 + i * 125} Q 800 ${560 + i * 125} 540 ${620 + i * 125} T -60 ${620 + i * 125}`} fill="none" stroke="#bfe8ff" strokeWidth={17} strokeLinecap="round" strokeDasharray="140 80" strokeDashoffset={-f * 24} />)}</svg><Txt f={f} a={3} y={420} tam={130} color="#bfe8ff">FIUUUU...</Txt></>), { desenfoque: 4 });

const b = "barrido" as const;
export const IDEA: IdeaDef = conMarca({
  id: "ys178", fondos: ["feria", "tormenta", "despacho", "taller"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: hacerTormenta(false), empieza: null, entrada: "nada" }, { C: Plena, empieza: "en plena", entrada: b }, { C: Chicago, empieza: "Chicago", entrada: b }, { C: Busca, empieza: "La feria", entrada: b }, { C: Pequena, empieza: "que deje", entrada: b }, { C: Ferris, empieza: "George", entrada: b }, { C: Dibujo, empieza: "una rueda gigante", entrada: b },
    { C: Respuesta, empieza: "La respuesta", entrada: b }, { C: Soplido, empieza: "Eso se", entrada: b }, { C: Mote, empieza: "Y le", entrada: b }, { C: Cabeza, empieza: "el hombre", entrada: b }, { C: Paga, empieza: "Ferris paga", entrada: b }, { C: Si, empieza: "y al final", entrada: b }, { C: Abre, empieza: "Pero abre", entrada: b }, { C: NoEsta, empieza: "y la rueda", entrada: b },
    { C: PorFin, empieza: "Siete semanas", entrada: "fundido" }, { C: Ochenta, empieza: "Ochenta", entrada: b }, { C: Cabinas, empieza: "Treinta", entrada: b }, { C: Vendaval, empieza: "Y en julio", entrada: "fundido" }, { C: QueHace, empieza: "Qué hace", entrada: b }, { C: Sube, empieza: "Sube con", entrada: b }, { C: Tiembla, empieza: "La rueda tiembla", entrada: b }, { C: Aguanta, empieza: "y aguanta", entrada: b },
    { C: Nadie, empieza: "Pero esto", entrada: b }, { C: Fragil, empieza: "Parecía", entrada: b }, { C: Tiran, empieza: "Sus radios", entrada: b }, { C: Barras, empieza: "Son barras", entrada: b }, { C: Redondo, empieza: "Así sigue", entrada: b }, { C: Cuela, empieza: "y el aire", entrada: b }, { C: hacerTormenta(true), empieza: "Tú te", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "impacto.wav", en: "en plena", vol: 0.6 }, { archivo: "ding.wav", en: "Chicago", vol: 0.6 }, { archivo: "tok.wav", en: "busca" }, { archivo: "golpe.wav", en: "pequeña" }, { archivo: "tok.wav", en: "George" }, { archivo: "whoosh.wav", en: "una rueda gigante" }, { archivo: "golpe.wav", en: "respuesta", vol: 0.6 }, { archivo: "whoosh2.wav", en: "Eso se" }, { archivo: "golpe.wav", en: "soplido" }, { archivo: "balon.wav", en: "mote", vol: 0.6 }, { archivo: "pop.wav", en: "ruedas" }, { archivo: "monedas.wav", en: "paga", vol: 0.6 }, { archivo: "golpe.wav", en: "que sí" }, { archivo: "aplausos.wav", en: "abre", vol: 0.3, corta: 40 }, { archivo: "silbato.wav", en: "no está", vol: 0.25, corta: 18 },
    { archivo: "ding.wav", en: "por fin" }, { archivo: "whoosh.wav", en: "Ochenta" }, { archivo: "pop.wav", en: "cabinas" }, { archivo: "impacto.wav", en: "vendaval" }, { archivo: "tictac.wav", en: "Qué hace", vol: 0.6, corta: 24 }, { archivo: "whoosh2.wav", en: "Sube con", vol: 0.6 }, { archivo: "pop.wav", en: "periodista" }, { archivo: "impacto.wav", en: "La rueda tiembla", vol: 0.6 }, { archivo: "golpe.wav", en: "cruje" }, { archivo: "aplausos.wav", en: "aguanta", vol: 0.4, corta: 40 }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 },
    { archivo: "claxon.wav", en: "bici", vol: 0.25, corta: 18 }, { archivo: "tok.wav", en: "empujan" }, { archivo: "golpe.wav", en: "tiran" }, { archivo: "tok.wav", en: "finas" }, { archivo: "ding.wav", en: "redondo" }, { archivo: "whoosh.wav", en: "se cuela", vol: 0.7 },
  ],
}, FER, { bucle: "Tú te" });
