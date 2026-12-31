// Short 187 · El gato de Marey (París, 1894). Fuentes: Science Museum Group; Public Domain Review; Scientific American; Kane y Scher (1969).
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
const Txt: React.FC<{ f: number; a: number; y?: number; x?: number; tam?: number; color?: string; giro?: number; children: React.ReactNode }> = ({ f, a, y = 400, x = 540, tam = 120, color = "#fff", giro = -4, children }) => <TextoEscena x={x} y={y} tam={Math.min(tam, typeof children === "string" ? 1060 / children.length : tam) * pop(f, a) + 1} color={color} giro={giro}>{children}</TextoEscena>;
const JaJa: React.FC<{ f: number; y?: number }> = ({ f, y = 760 }) => <><TextoEscena x={225} y={y} tam={80 + Math.sin(f / 2) * 10} color="#fff" giro={-12}>JA JA</TextoEscena><TextoEscena x={850} y={y - 10} tam={80 - Math.sin(f / 2) * 10} color="#fff" giro={12}>JA JA</TextoEscena></>;
const Li = LUZ_INTERIOR;
const b = "barrido" as const;
const Rot: React.FC<{ x: number; y: number; t?: number; c?: string; children: string }> = ({ x, y, t = 42, c = "#fff", children }) => <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={t} fill={c} stroke={TINTA} strokeWidth={9} paintOrder="stroke fill" strokeLinejoin="round">{children}</text>;
/** Flecha dibujada: apunta hacia +x; giro en grados. */
const Fle: React.FC<{ x: number; y: number; largo: number; giro?: number; color?: string; w?: number }> = ({ x, y, largo, giro = 0, color = ROJO, w = 1 }) => <Suelto x={x} y={y} s={1} giro={giro}><path d={`M 0 ${-18 * w} H ${largo - 48 * w} V ${-44 * w} L ${largo} 0 L ${largo - 48 * w} ${44 * w} V ${18 * w} H 0 Z`} fill={color} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /></Suelto>;
const Lu: Luz = { ...LUZ_LUNA, tinte: [0.98, 0.94, 1.0] };
const Ondas: React.FC<{ x: number; y: number; f: number; color?: string; r?: number; medio?: boolean }> = ({ x, y, f, color = ROJO, r = 300, medio }) => <Suelto x={x} y={y} s={1}>{[0, 1, 2].map((i) => { const t = ((f + i * 8) % 24) / 24; const q = 30 + t * r; return <path key={i} d={medio ? `M ${-q} 0 A ${q} ${q * 0.8} 0 0 0 ${q} 0` : `M ${-q} 0 A ${q} ${q} 0 1 1 ${q} 0 A ${q} ${q} 0 1 1 ${-q} 0`} fill="none" stroke={color} strokeWidth={14 * (1 - t) + 3} opacity={1 - t} />; })}</Suelto>;
const Tumba: React.FC<{ children: React.ReactNode; x: number; y: number; giro: number }> = ({ children, x, y, giro }) => <div style={{ position: "absolute", inset: 0, transform: `rotate(${giro}deg)`, transformOrigin: `${x}px ${y}px` }}>{children}</div>;
const Equis: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <Suelto x={x} y={y} s={s}><path d="M -80 -80 L 80 80 M 80 -80 L -80 80" stroke={TINTA} strokeWidth={56} strokeLinecap="round" /><path d="M -80 -80 L 80 80 M 80 -80 L -80 80" stroke={ROJO} strokeWidth={36} strokeLinecap="round" /></Suelto>;
const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>{children}</svg>;
const Gafas: React.FC<{ x: number; y: number; e: number }> = ({ x, y, e }) => <Suelto x={x} y={y - 316 * e} s={e}><g fill="rgba(200,230,255,0.25)" stroke={TINTA} strokeWidth={7}><circle cx={-32} cy={0} r={28} /><circle cx={36} cy={0} r={28} /><path d="M -4 -2 H 8" /></g></Suelto>;
const MRY: Personaje = { ropa: "#2e3448", ropaOscura: "#1e2232", botones: "#d8c890", sombrero: "ninguno", pelo: "#d8d4cc", bigote: "#d8d4cc", bufanda: "#8a2a30", zapatos: "#14141a", fijo: true };
const SA1: Personaje = { ropa: "#4a3a30", ropaOscura: "#342820", botones: "#d8c890", sombrero: "chistera", colorSombrero: "#24202a", bigote: "#5a3a24", pelo: "#5a3a24", zapatos: "#14141a", fijo: true };
const SA2: Personaje = { ropa: "#3a4a3e", ropaOscura: "#28342c", botones: "#e8d8a0", sombrero: "bombin", colorSombrero: "#28342c", bigote: "#a8a49c", pelo: "#a8a49c", zapatos: "#14141a", fijo: true };
const SA3: Personaje = { ropa: "#5a3448", ropaOscura: "#402432", botones: "#e8d8a0", sombrero: "ninguno", pelo: "#8a4a26", zapatos: "#14141a", fijo: true };
const NAP: Personaje = { ropa: "#e8e0d0", ropaOscura: "#c0b8a4", botones: null, rayas: "#c8443a", sombrero: "gorra", colorSombrero: "#3a5a7a", bigote: "#2a1c14", pelo: "#2a1c14", zapatos: "#3a2a20", fijo: true };
const NA2: Personaje = { ...NAP, rayas: "#3a7a9a", sombrero: "ninguno", bigote: null };
const PELA = "#ee9a44", PELB = "#c46e22", CREM = "#fff0d8";
/** Gato de lado. rf/rb = giro (radianes) de la mitad delantera/trasera sobre su eje (0 = de pie, PI = patas arriba);
 *  lf/lb = largo de patas; dobla = grados de doblez del lomo; cara: susto | feliz | ofendido. */
const esc = (r: number) => { const c = Math.cos(r); return Math.abs(c) < 0.28 ? (c < 0 ? -0.28 : 0.28) : c; };
const Gato: D<{ rf?: number; rb?: number; lf?: number; lb?: number; dobla?: number; f?: number; cara?: "susto" | "feliz" | "ofendido"; tf?: string; tb?: string }> = ({ x, y, s = 1, giro = 0, rf = 0, rb = 0, lf = 70, lb = 70, dobla = 0, f = 0, cara = "susto", tf = PELA, tb = PELA }) => {
  const pata = (q: number, l: number, c: string, i: number) => <g key={q}><path d={`M ${q} 20 L ${q + Math.sin(f / 3 + i) * 5} ${40 + l}`} stroke={TINTA} strokeWidth={42} strokeLinecap="round" /><path d={`M ${q} 20 L ${q + Math.sin(f / 3 + i) * 5} ${40 + l}`} stroke={c} strokeWidth={26} strokeLinecap="round" /><circle cx={q + Math.sin(f / 3 + i) * 5} cy={42 + l} r={13} fill={CREM} /></g>;
  return (
    <Suelto x={x} y={y} s={s} giro={giro}>
      <g transform={`rotate(${dobla}) scale(1 ${esc(rb)})`}>
        <path d={`M -140 -20 Q -220 -30 -216 -110 Q ${-214 + Math.sin(f / 4) * 14} -150 -186 -168`} fill="none" stroke={TINTA} strokeWidth={44} strokeLinecap="round" />
        <path d={`M -140 -20 Q -220 -30 -216 -110 Q ${-214 + Math.sin(f / 4) * 14} -150 -186 -168`} fill="none" stroke={tb} strokeWidth={28} strokeLinecap="round" />
        {pata(-118, lb, tb, 0)}{pata(-70, lb, tb, 2)}
        <G><path d="M 14 -58 H -90 Q -164 -52 -160 6 Q -156 56 -90 56 H 14 Z" fill={tb} /></G><path d="M 10 30 H -90 Q -130 30 -142 12 Q -138 50 -90 51 H 10 Z" fill={CREM} /><path d="M -112 -54 V -22 M -76 -57 V -26 M -40 -57 V -26" stroke={PELB} strokeWidth={13} strokeLinecap="round" />
      </g>
      <g transform={`rotate(${-dobla}) scale(1 ${esc(rf)})`}>
        {pata(66, lf, tf, 1)}{pata(112, lf, tf, 3)}
        <G><path d="M -14 -58 H 90 Q 150 -52 150 6 Q 146 56 90 56 H -14 Z" fill={tf} /></G><path d="M -10 30 H 90 Q 122 30 134 12 Q 130 50 90 51 H -10 Z" fill={CREM} /><path d="M 40 -57 V -26 M 4 -57 V -28" stroke={PELB} strokeWidth={13} strokeLinecap="round" />
        {dobla === 0 && rf === rb && <g><rect x={-22} y={-53.5} width={44} height={84} fill={tf} /><rect x={-22} y={30} width={44} height={21.5} fill={CREM} /></g>}
        <CabGato x={176} y={-58} s={0.72} cara={cara} f={f} c={tf} />
      </g>
    </Suelto>
  );
};
const CabGato: React.FC<{ x: number; y: number; s: number; cara: "susto" | "feliz" | "ofendido"; f: number; c?: string }> = ({ x, y, s, cara, f, c = PELA }) => <g transform={`translate(${x} ${y}) scale(${s})`}><G><path d="M -92 -40 L -86 -136 L -22 -88 Z M 92 -40 L 86 -136 L 22 -88 Z" fill={c} /><path d="M -76 -66 L -74 -106 L -46 -86 Z M 76 -66 L 74 -106 L 46 -86 Z" fill="#f2b3a8" stroke="none" /><ellipse rx={108} ry={94} fill={c} /></G><path d="M 0 -90 V -56 M -30 -86 L -24 -58 M 30 -86 L 24 -58" stroke={PELB} strokeWidth={13} strokeLinecap="round" /><ellipse cy={40} rx={52} ry={36} fill={CREM} />
  {cara === "susto" ? <g><circle cx={-40} cy={-8} r={28} fill="#fff" stroke={TINTA} strokeWidth={7} /><circle cx={40} cy={-8} r={28} fill="#fff" stroke={TINTA} strokeWidth={7} /><circle cx={-38} cy={-6} r={10} fill={TINTA} /><circle cx={42} cy={-6} r={10} fill={TINTA} /></g> : cara === "feliz" ? <path d="M -60 -4 Q -40 -26 -20 -4 M 20 -4 Q 40 -26 60 -4" fill="none" stroke={TINTA} strokeWidth={9} strokeLinecap="round" /> : <g stroke={TINTA} strokeWidth={9} strokeLinecap="round"><path d="M -66 -14 H -16 M 16 -14 H 66" /><circle cx={-34 + Math.sin(f / 9) * 6} cy={-4} r={7} fill={TINTA} /><circle cx={46 + Math.sin(f / 9) * 6} cy={-4} r={7} fill={TINTA} /></g>}
  <path d="M -11 20 H 11 L 0 33 Z" fill="#d86a6a" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" /><path d={cara === "ofendido" ? "M -24 58 Q 0 40 24 58" : "M -24 44 Q -12 58 0 42 Q 12 58 24 44"} fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" /><path d="M -62 32 L -128 22 M -62 46 L -126 54 M 62 32 L 128 22 M 62 46 L 126 54" stroke={TINTA} strokeWidth={5} strokeLinecap="round" /></g>;
/** Mano enguantada que sujeta algo desde arriba. */
const Camara: D<{ f?: number }> = ({ x, y, s = 1, giro = 0, f = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -20 60 L -110 330 M 20 60 L 110 330 M 0 60 V 330" stroke={TINTA} strokeWidth={26} /><path d="M -20 60 L -110 330 M 20 60 L 110 330 M 0 60 V 330" stroke="#8a5c2e" strokeWidth={12} /><rect x={-110} y={-90} width={220} height={160} rx={10} fill="#a8703a" /><path d="M -110 -50 H 110 M -110 36 H 110" stroke="#6a4420" strokeWidth={6} /><path d="M -110 -40 L -170 -62 V 46 L -110 24 Z" fill="#c8a040" /><g transform={`translate(60 -10) rotate(${f * 14})`}><path d="M 0 0 L 0 -62" stroke={TINTA} strokeWidth={14} /><circle cy={-62} r={14} fill={ROJO} /></g></G></Suelto>;
const FusilFoto: React.FC = () => <G><path d="M -80 34 Q -20 0 40 0 V 26 Q -10 30 -60 74 Z" fill="#8a5c2e" /><rect x={90} y={-14} width={170} height={36} rx={8} fill="#6a7480" /><circle cx={66} cy={4} r={54} fill="#c8a040" /><circle cx={66} cy={4} r={30} fill="#8a7030" strokeWidth={6} /><rect x={250} y={-24} width={34} height={56} rx={6} fill="#24202a" /></G>;
const Pajaro: D<{ f?: number }> = ({ x, y, s = 1, giro = 0, f = 0 }) => { const a = Math.sin(f / 2) * 60; return <Suelto x={x} y={y} s={s} giro={giro}><G><path d={`M -10 -10 Q -50 ${-60 - a} -96 ${-30 - a} Q -60 0 0 14 Z`} fill="#dfe6ec" /><path d="M -74 6 Q -20 -36 50 -18 Q 82 -10 74 10 Q 30 44 -40 26 L -96 34 Z" fill="#fff" /><path d="M 74 -8 L 106 4 L 72 12 Z" fill="#f0a030" /><path d={`M 10 -10 Q -10 ${-70 - a} -46 ${-60 - a} Q -40 0 20 14 Z`} fill="#eef2f6" /></G><circle cx={52} cy={-4} r={6} fill={TINTA} /></Suelto>; };
const Foto: D<{ children?: React.ReactNode }> = ({ x, y, s = 1, giro = 0, children }) => <Suelto x={x} y={y} s={s} giro={giro}><G><rect x={-150} y={-170} width={300} height={360} rx={8} fill="#fffaf0" /><rect x={-126} y={-146} width={252} height={260} fill="#5a6a78" /></G>{children}</Suelto>;
/** Tira de película con un fotograma grande. */
const Peli: React.FC<{ x: number; y: number; s: number; n: string; children?: React.ReactNode }> = ({ x, y, s, n, children }) => <Suelto x={x} y={y} s={s}><G><rect x={-430} y={-330} width={860} height={660} fill="#1c1a22" /><rect x={-390} y={-250} width={780} height={500} fill="#d8c8a0" /></G>{[-360, -240, -120, 0, 120, 240, 360].map((q) => <g key={q}><rect x={q - 26} y={-312} width={52} height={40} rx={8} fill="#f4ecd6" /><rect x={q - 26} y={272} width={52} height={40} rx={8} fill="#f4ecd6" /></g>)}{children}<Rot x={-330} y={-186} t={64} c="#f2d040">{n}</Rot></Suelto>;
/** Pizarra de explicación. */
const Pizarra: React.FC = () => <Capa><rect x={40} y={380} width={1000} height={860} rx={26} fill="#1f4a44" stroke="#8a5c2e" strokeWidth={26} />{[1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${40 + i * 143} 394 V 1226 M 54 ${380 + i * 123} H 1026`} stroke="#fff" strokeWidth={2} opacity={0.14} />)}</Capa>;
/** Flecha circular (giro) alrededor de un eje horizontal. */
const Curva: React.FC<{ x: number; y: number; s: number; c: string; inv?: boolean }> = ({ x, y, s, c, inv }) => <Suelto x={x} y={y} s={s}><g transform={inv ? "scale(-1 1)" : undefined} strokeLinejoin="round" strokeLinecap="round"><path d="M -90 40 A 96 96 0 1 1 70 66" fill="none" stroke={TINTA} strokeWidth={44} /><path d="M -90 40 A 96 96 0 1 1 70 66" fill="none" stroke={c} strokeWidth={24} /><path d="M 104 20 L 88 108 L 14 60 Z" fill={c} stroke={TINTA} strokeWidth={9} /></g></Suelto>;
const PI = Math.PI;

const ganchoG = (vuelta: boolean) => plano("jardin", [0.5, 0.52, 1.12, 0.5, 0.52, 1.12], ({ f, dur }) => { const g = vuelta ? f - dur + 1 : f; const m = Math.sin((g / 36) * PI * 2); return (<>{P("a1", 540, 1500, 1.75, MRY, { cara: "chulo", parpadeo: 300, manoA: { x: -104, y: -128 }, manoB: { x: 104, y: -128 } })}<Tumba x={540} y={1190} giro={m * 5}><Gato x={550} y={1390} s={1.15} rf={PI} rb={PI} lf={110} lb={110} f={g} /></Tumba></>); }, { vuelta, mano: 0 });
const Ridi = plano("academia", [0.42, 0.5, 1.2, 0.56, 0.5, 1.38], ({ f, E }) => { const a = E("ridículo") - 3; const c = f >= a ? "susto" : "enfadado"; return (<>{P("b1", 230, 1540, 1.55, SA1, { cara: c, salto: golpeado(f, a) }, Li)}{P("b2", 850, 1540, 1.55, SA2, { cara: c, salto: golpeado(f, a) }, Li, true)}{P("b3", 540, 1620, 1.75, SA3, { cara: c, salto: golpeado(f, a), gota: (f % 20) / 20 }, Li)}</>); });
const Paris = plano("jardin", [0.36, 0.5, 1.08, 0.58, 0.5, 1.26], ({ f, E }) => (<>{P("a2", 160 + f * 5, 1540, 1.65, MRY, { cara: "normal", andar: f / 4, mira: 0.6 })}<Txt f={f} a={0} y={430} tam={200}>PARÍS</Txt><Txt f={f} a={E("noventa") - 4} y={600} tam={190} color="#f2d040" giro={2}>1894</Txt></>));
const Sujeta = plano("jardin", [0.55, 0.52, 1.3, 0.48, 0.52, 1.46], ({ f }) => (<>{P("a3", 540, 1330, 1.6, MRY, { cara: "normal", manoA: { x: -106, y: -150 }, manoB: { x: 106, y: -150 } })}<Tumba x={540} y={1070} giro={Math.sin(f / 5) * 4}><Gato x={550} y={1245} s={1.15} rf={PI} rb={PI} lf={110} lb={110} f={f} /></Tumba><Cartel x={540} y={470} s={pop(f, 3)} fondo="#2e3448" color="#fff" tam={66}>ÉTIENNE-JULES MAREY</Cartel></>), { desenfoque: 2 });
const Suelta = plano("jardin", [0.5, 0.36, 1.4, 0.5, 0.56, 1.5], ({ f, dur }) => { const t = f / dur; return (<><LineasVelocidad cx={540} cy={880} t={(f % 12) / 12} /><Gato x={540} y={660 + t * t * 460} s={1.75} rf={PI} rb={PI} lf={100} lb={100} f={f * 2} giro={Math.sin(f / 2) * 4} /><Txt f={f} a={2} y={440} tam={220} color={ROJO}>¡ZAS!</Txt></>); }, { desenfoque: 5 });
const DePie = plano("jardin", [0.46, 0.55, 1.2, 0.54, 0.56, 1.36], ({ f, E }) => { const a = E("pie") - 5; const t = suave(f, a - 8, a, Easing.in(Easing.quad)); return (<><Gato x={540} y={600 + t * 450} s={1.5} rf={(1 - t) * PI} rb={(1 - t) * PI} lf={70} lb={70} f={f < a ? f : 0} cara={f >= a ? "feliz" : "susto"} /><Pow x={540} y={1210} t={(f - a) / 11} tam={380} /><Txt f={f} a={a} y={500} tam={180} color="#8ae06a">¡DE PIE!</Txt></>); });
const Como = plano("jardin", [0.5, 0.5, 1.4, 0.5, 0.5, 1.6], ({ f }) => (<><Suelto x={540} y={930} s={2.7 + f * 0.006}><CabGato x={0} y={0} s={1} cara="ofendido" f={f} /></Suelto><Txt f={f} a={2} y={470} tam={230} color="#f2d040">¿CÓMO?</Txt></>), { desenfoque: 7 });
const Girar = plano("academia", [0.45, 0.46, 1.2, 0.55, 0.46, 1.36], ({ f }) => (<><Tumba x={540} y={840} giro={Math.sin(f / 5) * 28}>{P("b4", 540, 1130, 1.5, SA3, { cara: "susto", manoA: { x: -170, y: -230 + Math.sin(f) * 40 }, manoB: { x: 170, y: -230 - Math.sin(f) * 40 }, andar: f / 1.5, correr: true, gota: (f % 18) / 18 }, Li)}</Tumba><Curva x={870} y={620} s={0.9 * pop(f, 5)} c="#f2d040" /></>));
const Impos = plano("academia", [0.55, 0.5, 1.3, 0.48, 0.5, 1.48], ({ f, E }) => { const a = E("imposible") - 3; return (<>{P("b5", 290, 1580, 1.75, SA1, { cara: "enfadado", manoB: { x: 120, y: -360 + Math.sin(f / 2) * 24 }, salto: golpeado(f, a) }, Li)}{P("b6", 800, 1580, 1.75, SA2, { cara: "enfadado", manoB: { x: 110, y: -340 - Math.sin(f / 2) * 24 } }, Li, true)}<Cartel x={540} y={500} s={pop(f, a)} tam={120} color={ROJO} giro={-7}>¡IMPOSIBLE!</Cartel></>); });
const Trampa = plano("academia", [0.5, 0.5, 1.4, 0.5, 0.5, 1.56], ({ f, dur, E }) => (<><Cara id="b7" f={f} dur={dur} p={SA2} pose={{ cara: "enfadado", salto: golpeado(f, E("trampa") - 3), mira: 0.4 }} luz={Li} /></>), { desenfoque: 7 });
const Empuja = plano("jardin", [0.5, 0.45, 1.4, 0.5, 0.45, 1.55], ({ f, E }) => { const m = Math.abs(Math.sin(f / 4)); return (<><Capa>{[-1, 1].map((q) => <g key={q}><path d={`M ${540 + q * 110} 380 V ${640 - m * 20}`} stroke={TINTA} strokeWidth={66} strokeLinecap="round" /><path d={`M ${540 + q * 110} 380 V ${600 - m * 20}`} stroke="#2e3448" strokeWidth={46} strokeLinecap="round" /><circle cx={540 + q * 110} cy={640 - m * 20} r={44} fill="#f7ead8" stroke={TINTA} strokeWidth={9} /></g>)}</Capa><Gato x={540} y={860 + m * 40} s={1.4} rf={PI} rb={PI} lf={110} lb={110} f={f} /><Fle x={910} y={640} largo={300} giro={90} color="#f2d040" w={1.2} /><Fle x={150} y={640} largo={300} giro={90} color="#f2d040" w={1.2} /><Txt f={f} a={E("mano") - 4} y={1205} tam={140} color={ROJO}>¿TRAMPA?</Txt></>); }, { desenfoque: 6 });
const Napo = plano("jardin", [0.42, 0.34, 1.15, 0.58, 0.34, 1.3], ({ f }) => (<><Cartel x={400} y={460} s={pop(f, 2)} fondo="#3a7a9a" color="#fff" tam={92}>NÁPOLES</Cartel><Pajaro x={560 + f * 4} y={640 - f} s={1.3} f={f} /><Pajaro x={300 + f * 5} y={790 - f} s={0.9} f={f + 3} />{P("a5", 300, 1580, 1.8, MRY, { cara: "enfadado", mira: 0.9, manoA: { x: 60, y: -200 }, manoB: { x: 86, y: -210 }, enMano: <g transform="rotate(-34) scale(0.85)"><FusilFoto /></g> })}</>), { tinte: "rgba(90,190,240,0.18)" });
const Escop = plano("jardin", [0.5, 0.4, 1.5, 0.5, 0.4, 1.66], ({ f, E }) => { const a = E("disparaba") - 3; return (<><Suelto x={330} y={900} s={2.4} giro={-12 + Math.sin(f / 5) * 3}><FusilFoto /></Suelto>{f >= a && <Txt f={f} a={a} y={500} tam={170} color="#f2d040">¿CLIC?</Txt>}</>); }, { desenfoque: 6, tinte: "rgba(90,190,240,0.18)" });
const Fotos = plano("jardin", [0.5, 0.5, 1.4, 0.5, 0.5, 1.6], ({ f }) => (<>{[[270, 760, -9], [790, 720, 8], [420, 1090, 5], [840, 1090, -7]].map(([q, w, g], i) => <Foto key={i} x={q} y={w} s={1.15 * pop(f, i * 3)} giro={g}><Pajaro x={0} y={-10} s={1.05} f={i * 2.6} /></Foto>)}<div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 1 - suave(f, 0, 7) }} /></>), { desenfoque: 6, tinte: "rgba(90,190,240,0.18)" });
const Tonto = plano("jardin", [0.55, 0.5, 1.2, 0.46, 0.5, 1.36], ({ f, E }) => (<>{P("n1", 280, 1560, 1.7, NAP, { cara: "feliz", mira: 0.6, manoB: { x: 130, y: -240 } })}{P("n2", 800, 1560, 1.7, NA2, { cara: "feliz", manoA: { x: -30, y: -160 }, manoB: { x: 34, y: -160 } }, LUZ_DIA, true)}<JaJa f={f} y={760} /><Txt f={f} a={E("tonto") - 3} y={510} tam={190} color="#f2d040">¡EL TONTO!</Txt></>), { tinte: "rgba(90,190,240,0.18)" });
const Graba = plano("estudio", [0.42, 0.52, 1.12, 0.56, 0.52, 1.3], ({ f }) => (<><Camara x={350} y={960} s={1.1} f={f} />{P("a6", 690, 1540, 1.6, MRY, { cara: "chulo", mira: -0.8, manoA: { x: -140 + Math.sin(f / 3) * 18, y: -330 + Math.cos(f / 3) * 18 } }, Li)}</>));
const Fot1 = plano("estudio", [0.5, 0.5, 1.4, 0.5, 0.5, 1.5], ({ f }) => <Peli x={540} y={830} s={1.1 * pop(f, 0)} n="1"><Gato x={0} y={-60} s={1.15} rf={PI} rb={PI} lf={100} lb={100} /></Peli>, { desenfoque: 7 });
const Fot2 = plano("estudio", [0.5, 0.5, 1.4, 0.5, 0.5, 1.55], ({ f }) => <Peli x={540} y={830} s={1.1 * pop(f, 0)} n="2"><Gato x={0} y={40} s={1.15} rf={PI} rb={PI} lf={100} lb={100} /></Peli>, { desenfoque: 7 });
const Piedra = plano("jardin", [0.5, 0.4, 1.4, 0.5, 0.56, 1.5], ({ f, dur }) => { const t = f / dur; return (<><LineasVelocidad cx={540} cy={900} t={(f % 12) / 12} /><Gato x={400} y={600 + t * 500} s={1.25} rf={PI} rb={PI} lf={100} lb={100} f={f} /><Suelto x={860} y={620 + t * 500} s={1.3} giro={f * 3}><G><path d="M -90 30 L -70 -60 L 10 -90 L 86 -40 L 94 40 L 20 86 L -60 76 Z" fill="#8a929c" /><path d="M -40 -30 L 10 -50 L 40 -20" fill="none" stroke="#b8c0c8" /></G></Suelto></>); }, { desenfoque: 5 });
const Retuer = plano("jardin", [0.5, 0.45, 1.3, 0.5, 0.52, 1.6], ({ f, E }) => { const a = E("retuerce") - 4; const t = suave(f, a - 4, a + 12, lineal); const u = suave(f, a + 6, a + 24, lineal); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 12} /><Gato x={540} y={900} s={1.7} rf={PI * (1 - t)} rb={PI * (1 - u)} lf={40} lb={100} dobla={18 * Math.sin(PI * suave(f, a - 6, a + 26, lineal))} f={f * 2} giro={Math.sin(f / 3) * 5} /><Txt f={f} a={a} y={470} tam={210} color="#f2d040">¡SOLITO!</Txt></>); }, { desenfoque: 5 });
const Lio = plano("academia", [0.4, 0.5, 1.2, 0.58, 0.5, 1.4], ({ f }) => { const m = Math.sin(f / 2); return (<>{P("b8", 230, 1540, 1.55, SA1, { cara: "enfadado", mira: 0.8, manoB: { x: 130, y: -310 + m * 40 }, manoA: { x: -110, y: -330 - m * 40 } }, Li)}{P("b9", 850, 1540, 1.55, SA2, { cara: "enfadado", manoB: { x: 130, y: -310 - m * 40 }, manoA: { x: -110, y: -330 + m * 40 } }, Li, true)}{P("b10", 540, 1640, 1.75, SA3, { cara: "susto", manoA: { x: -92, y: -300 }, manoB: { x: 92, y: -300 } }, Li)}<Capa>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-34} y={-44} width={68} height={88} fill="#fffaf0" stroke={TINTA} strokeWidth={6} transform={`translate(${(i * 197) % 1080} ${((i * 131 + f * 11) % 900) + 330}) rotate(${f * 6 + i * 40})`} />)}</Capa></>); });
const Nadie = plano("jardin", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E }) => { const a = E("nadie habla"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} /><Suelto x={540} y={920 - golpeado(f, a, 6) * 40} s={2.8 + f * 0.005}><CabGato x={0} y={0} s={1} cara={f >= a ? "susto" : "ofendido"} f={f} /></Suelto></>); }, { desenfoque: 9, bloom: 0.7 });
const Entero = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.4], ({ f }) => (<><Pizarra /><Gato x={540} y={860} s={1.6} rf={PI} rb={PI} lf={90} lb={90} f={f} /><Equis x={540} y={860} s={1.6 * pop(f, 14)} /></>), { desenfoque: 7 });
const VERDE = "#58b86a", AZUL = "#5a9ae0";
const Dobla = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.44], ({ f, E }) => { const t = Easing.out(Easing.back(2))(suave(f, E("dobla") - 3, E("dobla") + 8, lineal)); return (<><Pizarra /><Gato x={540} y={820} s={1.6} rf={PI} rb={PI} lf={90} lb={90} dobla={-24 * t} f={f} tf={t > 0.2 ? VERDE : PELA} tb={t > 0.2 ? AZUL : PELA} /><Capa><path d="M 540 440 V 1180" stroke="#fff" strokeWidth={9} strokeDasharray="28 22" opacity={t} /></Capa></>); }, { desenfoque: 7 });
const Delante = plano("estudio", [0.5, 0.5, 1.3, 0.52, 0.5, 1.46], ({ f, E }) => { const a = E("gira deprisa") - 6; const e = suave(f, 4, 14); const t = suave(f, a, a + 16, lineal); return (<><Pizarra /><Gato x={530} y={860} s={1.4} rf={PI * (1 - t)} rb={PI * (1 + 0.1 * t)} lf={90 - e * 76} lb={90} dobla={-20} f={f} tf={VERDE} tb={AZUL} /><Curva x={800} y={540} s={1.15 * pop(f, a - 3)} c={VERDE} /></>); }, { desenfoque: 7 });
const Atras = plano("estudio", [0.5, 0.5, 1.3, 0.48, 0.5, 1.46], ({ f }) => { const l = suave(f, 0, 12); return (<><Pizarra /><Gato x={550} y={880} s={1.4} rf={0} rb={PI * 1.1} lf={14} lb={70 + l * 60} dobla={-16} f={f} tf={VERDE} tb={AZUL} /><Curva x={260} y={500} s={0.6 * pop(f, 10)} c={AZUL} inv /></>); }, { desenfoque: 7 });
const Reves = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.46], ({ f, E }) => { const a = E("revés") - 6; const t = suave(f, a, a + 14, lineal); return (<><Pizarra /><Gato x={550} y={870} s={1.4} rf={0.1 * PI * t} rb={PI * 1.1 * (1 - t)} lf={14 + t * 100} lb={130 - 110 * t} dobla={-16 + 16 * t} f={f} tf={VERDE} tb={AZUL} /><Curva x={280} y={540} s={1.15 * pop(f, a - 3)} c={AZUL} /></>); }, { desenfoque: 7 });
const Aterri = plano("jardin", [0.46, 0.55, 1.2, 0.54, 0.56, 1.36], ({ f, E }) => { const a = E("aterriza") + 3; const t = suave(f, 0, a, Easing.in(Easing.quad)); return (<><Gato x={540} y={600 + t * 440} s={1.6} lf={75} lb={75} f={f < a ? f : 0} cara={f >= a ? "ofendido" : "susto"} /><Pow x={540} y={1250} t={(f - a) / 11} tam={440} /><Txt f={f} a={a} y={500} tam={210} color="#8ae06a">¡TACHÁN!</Txt></>); });
const Compensa = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.44], ({ f, E }) => { const a = E("compensa") - 3; return (<><Pizarra /><Curva x={280} y={740} s={1.25 * pop(f, 0)} c={VERDE} /><Curva x={800} y={740} s={1.25 * pop(f, 5)} c={AZUL} inv /><Txt f={f} a={5} y={740} tam={180} giro={0}>+</Txt><Txt f={f} a={a} y={1050} tam={260} color="#f2d040" giro={0}>= 0</Txt></>); }, { desenfoque: 7 });
const Salvo = plano("academia", [0.55, 0.5, 1.2, 0.46, 0.5, 1.36], ({ f }) => (<>{P("b11", 230, 1540, 1.55, SA1, { cara: "feliz", manoA: { x: -110, y: -330 }, manoB: { x: 110, y: -330 - Math.sin(f / 3) * 20 } }, Li)}{P("b12", 850, 1540, 1.55, SA2, { cara: "feliz", manoB: { x: 110, y: -330 + Math.sin(f / 3) * 20 } }, Li, true)}<Gato x={540} y={1190} s={1.0} cara="ofendido" f={0} /><Txt f={f} a={4} y={500} tam={170} color="#8ae06a">¡A SALVO!</Txt></>));

export const IDEA: IdeaDef = conMarca({
  id: "ys187", fondos: ["jardin", "academia", "estudio"], musica: "mischief-maker.mp3",
  planos: [
    { C: ganchoG(false), empieza: null, entrada: "nada" }, { C: Ridi, empieza: "dejó en", entrada: b }, { C: Paris, empieza: "París", entrada: b }, { C: Sujeta, empieza: "Étienne", entrada: b }, { C: Suelta, empieza: "y lo suelta", entrada: b }, { C: DePie, empieza: "Tranquilo", entrada: b }, { C: Como, empieza: "Pero cómo", entrada: b }, { C: Girar, empieza: "Girar", entrada: b }, { C: Impos, empieza: "imposible", entrada: b }, { C: Trampa, empieza: "Trampa", entrada: b }, { C: Empuja, empieza: "Se empuja", entrada: b }, { C: Napo, empieza: "En Nápoles", entrada: b }, { C: Escop, empieza: "una escopeta", entrada: b }, { C: Fotos, empieza: "Hacía", entrada: b }, { C: Tonto, empieza: "Y lo llamaban", entrada: b }, { C: Graba, empieza: "Así que", entrada: b }, { C: Fot1, empieza: "Primera", entrada: b }, { C: Fot2, empieza: "Segunda", entrada: b }, { C: Piedra, empieza: "Cae como", entrada: b }, { C: Retuer, empieza: "Y de pronto", entrada: b }, { C: Lio, empieza: "En la Academia", entrada: b }, { C: Nadie, empieza: "Pero esto", entrada: b }, { C: Entero, empieza: "El gato no", entrada: b }, { C: Dobla, empieza: "se dobla", entrada: b }, { C: Delante, empieza: "Encoge", entrada: b }, { C: Atras, empieza: "Las de atrás", entrada: b }, { C: Reves, empieza: "Luego", entrada: b }, { C: Aterri, empieza: "y aterriza", entrada: b }, { C: Compensa, empieza: "Un giro", entrada: b }, { C: Salvo, empieza: "y la física", entrada: b }, { C: ganchoG(true), empieza: "Tu gato", entrada: b },
  ],
  sonidos: [
    { archivo: "golpe.wav", en: "ridículo", vol: 0.7 }, { archivo: "ding.wav", en: "París", vol: 0.5 }, { archivo: "tok.wav", en: "Étienne" }, { archivo: "whoosh.wav", en: "suelta" }, { archivo: "golpe.wav", en: "de pie", vol: 0.8 }, { archivo: "pop.wav", en: "Pero cómo" }, { archivo: "whoosh2.wav", en: "Girar" }, { archivo: "impacto.wav", en: "imposible", vol: 0.6 }, { archivo: "silbato.wav", en: "trampa", vol: 0.35, corta: 20 }, { archivo: "whoosh.wav", en: "empuja" }, { archivo: "tok.wav", en: "Nápoles" }, { archivo: "whoosh2.wav", en: "escopeta" }, { archivo: "tok.wav", en: "disparaba" }, { archivo: "pop.wav", en: "Hacía" }, { archivo: "aplausos.wav", en: "tonto", vol: 0.4, corta: 30 }, { archivo: "tictac.wav", en: "graba", vol: 0.6, corta: 36 }, { archivo: "tok.wav", en: "Primera" }, { archivo: "tok.wav", en: "Segunda" }, { archivo: "whoosh.wav", en: "piedra" }, { archivo: "whoosh2.wav", en: "retuerce" }, { archivo: "golpe.wav", en: "lío", vol: 0.7 }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "tok.wav", en: "entero" }, { archivo: "pop.wav", en: "dobla" }, { archivo: "whoosh.wav", en: "gira deprisa" }, { archivo: "tok.wav", en: "estiradas" }, { archivo: "whoosh2.wav", en: "revés" }, { archivo: "golpe.wav", en: "aterriza", retraso: 0.1 }, { archivo: "ding.wav", en: "compensa" }, { archivo: "aplausos.wav", en: "a salvo", vol: 0.35, corta: 26 },
  ],
}, MRY, { bucle: "Tu gato" });
