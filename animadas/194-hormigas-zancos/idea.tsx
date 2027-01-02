// Short 194 · Hormigas con zancos (Cataglyphis). Fuentes: Wittlinger et al., Science 2006 y JEB 2007; Ronacher et al., JEB 2000; Science News.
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
/** Peluca blanca azulada encima de la de la plantilla (que con luz cálida parece una calva). */
const Peluca: React.FC<{ x: number; y: number; e: number; pose: Pose }> = ({ x, y, e, pose }) => { const f = useCurrentFrame(); const a = pose.andar; const cy = -312 - (pose.salto ?? 0) * 18 - (pose.arriba ?? 0) + (a !== undefined ? -Math.abs(Math.sin(a)) * 10 : Math.sin(f * 0.11) * 2.5); return <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}><g transform={`scale(${e}) translate(0 ${cy})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round"><path d="M -101 10 C -122 -142 122 -142 101 10 C 92 -40 -92 -40 -101 10 Z" fill="#dfe6f2" /><path d="M -84 -44 Q 0 -84 84 -44 M -62 -76 Q 0 -104 62 -76" fill="none" stroke="#9aa6bc" strokeWidth={5} />{[-1, 1].map((l) => <g key={l} fill="#dfe6f2"><circle cx={l * 104} cy={6} r={21} /><circle cx={l * 100} cy={38} r={18} /></g>)}</g></svg>; };
const primerPlano = (id: string, f: number, dur: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_DIA) => {
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return <><Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={personaje} pose={pose} luz={luz} />{personaje.sombrero === "peluca" && <Peluca x={540} y={880 + 312 * escala} e={escala} pose={pose} />}</>;
};


const D_S = 0.8;
type D<T extends object = object> = React.FC<{ x: number; y: number; s?: number; giro?: number } & T>;
const Pow: React.FC<{ x: number; y: number; t: number; tam?: number }> = ({ x, y, t, tam = 420 }) => <Impacto x={x} y={y} t={t} tam={tam} />;
/** Muñeco en primer plano (busto). */
const Cara: React.FC<{ id: string; f: number; dur: number; p: Personaje; pose: Pose; luz?: Luz }> = ({ id, f, dur, p, pose, luz }) => primerPlano(id, f, dur, p, pose, luz);
const P = (id: string, x: number, y: number, e: number, p: Personaje, pose: Pose, luz: Luz = LUZ_DIA, voltear = false) => <React.Fragment key={id}><Muneco id={id} x={x} y={y} escala={e} personaje={p} pose={pose} luz={luz} voltear={voltear} />{p.sombrero === "peluca" && <Peluca x={x} y={y} e={e} pose={pose} />}</React.Fragment>;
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
const Capa: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>{children}</svg>;
const Gafas: React.FC<{ x: number; y: number; e: number }> = ({ x, y, e }) => <Suelto x={x} y={y - 316 * e} s={e}><g fill="rgba(200,230,255,0.25)" stroke={TINTA} strokeWidth={7}><circle cx={-32} cy={0} r={28} /><circle cx={36} cy={0} r={28} /><path d="M -4 -2 H 8" /></g></Suelto>;
const PI = Math.PI;
/** Etiqueta con marco. */
const Et: React.FC<{ f: number; a: number; x?: number; y?: number; tam?: number; fondo?: string; color?: string; giro?: number; children: React.ReactNode }> = ({ f, a, x = 540, y = 440, tam = 84, fondo = "#f6ecd0", color = TINTA, giro = -3, children }) => <Cartel x={x} y={y} s={pop(f, a)} tam={tam} fondo={fondo} color={color} giro={giro}>{children}</Cartel>;
const Oscuro: React.FC<{ c?: string }> = ({ c = "linear-gradient(180deg,#23304e,#3a4a74)" }) => <div style={{ position: "absolute", inset: -80, background: c }} />;
const Rayos: React.FC<{ x: number; y: number; f: number; color?: string }> = ({ x, y, f, color = "rgba(255,226,120,0.35)" }) => <Suelto x={x} y={y} s={1} giro={f * 0.7}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 0 L -110 -1300 L 110 -1300 Z" fill={color} transform={`rotate(${i * 30})`} />)}</Suelto>;
const Ld = LUZ_DIA;
const WIT: Personaje = { ropa: "#c8a860", ropaOscura: "#a08440", botones: "#6a4a20", bufanda: "#c84a3a", sombrero: "gorra", colorSombrero: "#e0c88a", pelo: "#6a4226", zapatos: "#4a3420", fijo: true };
const EQ1: Personaje = { ropa: "#4a86a8", ropaOscura: "#346480", botones: "#f4f0e6", bufanda: null, sombrero: "bombin", colorSombrero: "#e8dcb8", pelo: "#c8c4bc", bigote: "#c8c4bc", zapatos: "#4a3420", fijo: true };
const EQ2: Personaje = { ropa: "#7a9a50", ropaOscura: "#5a7638", botones: "#f4f0e6", bufanda: null, sombrero: "ninguno", pelo: "#2a2024", zapatos: "#4a3420", fijo: true };
type Ho = { x: number; y: number; s?: number; fase?: number; tipo?: "normal" | "zancos" | "cortas"; volt?: boolean; cara?: "normal" | "susto" | "feliz"; miga?: boolean; extra?: React.ReactNode; venda?: number };
/** Hormiga de perfil; patas apoyadas en (0,0) y mirando a la derecha. `extra` se dibuja sobre el tórax. */
const Horm: React.FC<Ho> = ({ x, y, s = 1, fase, tipo = "normal", volt, cara = "normal", miga, extra, venda = 0 }) => {
  const f = useCurrentFrame();
  const a = fase ?? 0;
  const anda = fase !== undefined;
  const H = (tipo === "zancos" ? 200 : tipo === "cortas" ? 46 : 92) + (anda ? Math.abs(Math.sin(a)) * 8 : Math.sin(f * 0.12) * 3);
  const c = "#a04a28", o = "#7c3419";
  const paso = tipo === "zancos" ? 46 : tipo === "cortas" ? 16 : 30;
  const pata = (i: number, atras: boolean) => {
    const q = a + (i % 2 ? PI : 0) + (atras ? PI : 0);
    const fx = -105 + i * 100 + (atras ? 22 : 0) + (anda ? Math.sin(q) * paso : 0);
    const fy = anda ? -Math.max(0, Math.cos(q)) * 20 : 0;
    const hx = -30 + i * 30, hy = -H - 12;
    const ty = tipo === "zancos" ? fy - 112 : fy;
    const kx = (hx + fx) / 2 + (i - 1) * 34, ky = hy - (tipo === "cortas" ? 12 : 30);
    return <g key={`${i}${atras}`}>
      {tipo === "zancos" && <><path d={`M ${fx} ${fy} L ${fx} ${ty - 16}`} stroke={TINTA} strokeWidth={24} /><path d={`M ${fx} ${fy} L ${fx} ${ty - 16}`} stroke={atras ? "#d8a070" : "#ffd69a"} strokeWidth={12} /></>}
      <path d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${ty}`} fill="none" stroke={TINTA} strokeWidth={26} /><path d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${ty}`} fill="none" stroke={atras ? o : c} strokeWidth={13} />
      {tipo === "cortas" && <circle cx={fx} cy={ty} r={12} fill="#fff" stroke={TINTA} strokeWidth={6} />}
    </g>;
  };
  const hy = -H - 62;
  return <Suelto x={x} y={y} s={1}><g transform={`scale(${volt ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={0} cy={6} rx={170} ry={20} fill="rgba(60,20,0,0.28)" />
    {[0, 1, 2].map((i) => pata(i, true))}
    <G><path d={`M ${112} ${hy - 30} Q 130 ${hy - 110} 190 ${hy - 86 + Math.sin(f / 4) * 10} M 90 ${hy - 36} Q 100 ${hy - 130} 158 ${hy - 128 - Math.sin(f / 4) * 10}`} fill="none" /><ellipse cx={-122} cy={-H - 52} rx={84} ry={58} fill={c} transform={`rotate(14 -122 ${-H - 52})`} /><path d={`M -160 ${-H - 98} Q -140 ${-H - 60} -158 ${-H - 14} M -116 ${-H - 108} Q -92 ${-H - 60} -112 ${-H + 2}`} fill="none" stroke={o} strokeWidth={8} /><ellipse cx={4} cy={-H - 30} rx={58} ry={34} fill={c} /><ellipse cx={104} cy={hy} rx={56} ry={50} fill={c} /></G>
    {cara === "feliz" ? <path d={`M 100 ${hy - 6} q 14 -20 28 0`} fill="none" stroke={TINTA} strokeWidth={9} /> : <><circle cx={118} cy={hy - 12} r={cara === "susto" ? 27 : 21} fill="#fff" stroke={TINTA} strokeWidth={7} /><circle cx={124} cy={hy - 10} r={8} fill={TINTA} /></>}
    <path d={cara === "susto" ? `M 130 ${hy + 28} a 8 9 0 1 0 1 0` : `M 112 ${hy + 24} q 16 12 32 -4`} fill="none" stroke={TINTA} strokeWidth={8} />
    {miga && <path d={`M 150 ${hy + 4} l 40 -16 l 34 26 l -14 34 l -44 4 Z`} fill="#ffe7a8" stroke={TINTA} strokeWidth={8} />}
    {venda > 0 && <g transform={`translate(112 ${hy - 10}) scale(${venda})`}><circle r={36} fill="#2c2a3a" stroke={TINTA} strokeWidth={8} /><path d="M -30 -20 L -76 -34" stroke={TINTA} strokeWidth={10} /></g>}
    {[0, 1, 2].map((i) => pata(i, false))}
    <g transform={`translate(4 ${-H - 60})`}>{extra}</g>
  </g></Suelto>;
};
const Nido: D = ({ x, y, s = 1 }) => <Suelto x={x} y={y} s={s}><G><path d="M -170 10 Q -110 -90 -50 -84 Q 0 -60 50 -84 Q 110 -90 170 10 Q 0 50 -170 10 Z" fill="#d89050" /><ellipse cx={0} cy={-62} rx={54} ry={17} fill="#3a1c10" /></G></Suelto>;
const Casa: D = ({ x, y, s = 1 }) => <><Nido x={x} y={y} s={s} /><Suelto x={x + 120 * s} y={y - 40 * s} s={s}><path d="M 0 30 V -150" stroke={TINTA} strokeWidth={22} /><path d="M 0 30 V -150" stroke="#9a6434" strokeWidth={10} /><G><rect x={-90} y={-226} width={180} height={90} rx={10} fill="#f6ecd0" /></G><text x={0} y={-162} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={56} fill={TINTA}>CASA</text></Suelto></>;
const Equis: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => <Suelto x={x} y={y} s={k}><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={TINTA} strokeWidth={56} strokeLinecap="round" /><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={ROJO} strokeWidth={34} strokeLinecap="round" /></Suelto>;
const Bombilla: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => <Suelto x={x} y={y} s={k}><G><circle r={80} fill="#ffe040" /><rect x={-34} y={70} width={68} height={50} rx={8} fill="#c0c8d4" /><path d="M -30 30 L -12 -20 L 12 -20 L 30 30" fill="none" /></G>{[0, 45, 90, 135, 180, 225, 270, 315].map((g) => <path key={g} d="M 0 -110 V -150" transform={`rotate(${g + 22})`} stroke="#ffe040" strokeWidth={16} strokeLinecap="round" />)}</Suelto>;
/** Huellas de pasos iguales: n pasos de ancho w. */
const Pasos: React.FC<{ x: number; y: number; n: number; w: number; f: number; a: number; c: string }> = ({ x, y, n, w, f, a, c }) => <Capa>{Array.from({ length: n }, (_, i) => f > a + i * 3 && <path key={i} d={`M ${x + i * w} ${y} q ${w / 2} ${-w * 0.9} ${w} 0`} fill="none" stroke={TINTA} strokeWidth={16} strokeLinecap="round" />)}{Array.from({ length: n }, (_, i) => f > a + i * 3 && <path key={`c${i}`} d={`M ${x + i * w} ${y} q ${w / 2} ${-w * 0.9} ${w} 0`} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" />)}</Capa>;

const ganchoH = (vuelta: boolean) => plano("desierto", [0.5, 0.5, 1.15, 0.5, 0.5, 1.15], ({ f, dur }) => { const g = vuelta ? f - dur + 1 : f; const h = ((g % 24) + 24) % 24; return (<>{P("g", 210, 1240, 1.0, WIT, { cara: "susto", mira: 0.8, parpadeo: 300, manoB: { x: 100, y: -250 + Math.sin((h / 12) * PI) * 8 } }, Ld)}<Horm x={650} y={1215} s={1.55} tipo="zancos" fase={(h / 24) * 2 * PI} cara="normal" /></>); }, { vuelta, mano: 0 });
const Zanc = plano("desierto", [0.5, 0.6, 1.5, 0.52, 0.6, 1.8], ({ f }) => (<><Horm x={420} y={1230} s={2.9} tipo="zancos" fase={f / 5} /><Txt f={f} a={1} y={560} tam={200} color="#f2d040">¡ZANCOS!</Txt></>));
const Sahara = plano("desierto", [0.4, 0.4, 1.05, 0.6, 0.42, 1.25], ({ f }) => (<><Rayos x={860} y={330} f={f} /><Suelto x={860} y={330} s={1 + Math.sin(f / 6) * 0.04}><circle r={110} fill="#ffd040" stroke={TINTA} strokeWidth={9} /></Suelto><Txt f={f} a={E0} y={640} tam={210}>SÁHARA</Txt></>));
const E0 = 3;
const Busca = plano("desierto", [0.4, 0.52, 1.2, 0.6, 0.54, 1.5], ({ f }) => (<><Horm x={140 + f * 9} y={1190} s={1.7} fase={f / 2.2} /><Txt f={f} a={12} y={560} tam={130}>¿COMIDA?</Txt></>));
const CAM: [number, number][] = [[170, 1130], [330, 960], [210, 790], [420, 700], [560, 880], [440, 1040], [680, 1120], [800, 930], [660, 740], [860, 560]];
const camino = (t: number) => { const q = Math.min(0.9999, Math.max(0, t)) * (CAM.length - 1); const i = Math.floor(q); const k = q - i; return { i, x: CAM[i][0] + (CAM[i + 1][0] - CAM[i][0]) * k, y: CAM[i][1] + (CAM[i + 1][1] - CAM[i][1]) * k }; };
const Ruta: React.FC<{ t: number; recta?: number }> = ({ t, recta }) => { const p = camino(t); const d = `M ${CAM[0][0]} ${CAM[0][1]} ${CAM.slice(1, p.i + 1).map((c) => `L ${c[0]} ${c[1]}`).join(" ")} L ${p.x} ${p.y}`; const fin = CAM[CAM.length - 1]; const rx = fin[0] + (CAM[0][0] - fin[0]) * (recta ?? 0), ry = fin[1] + (CAM[0][1] - fin[1]) * (recta ?? 0); return <><Capa><path d={d} fill="none" stroke="#fff" strokeWidth={14} strokeDasharray="6 30" strokeLinecap="round" strokeLinejoin="round" opacity={recta === undefined ? 1 : 0.55} />{recta !== undefined && <><path d={`M ${fin[0]} ${fin[1]} L ${rx} ${ry}`} stroke={TINTA} strokeWidth={34} strokeLinecap="round" /><path d={`M ${fin[0]} ${fin[1]} L ${rx} ${ry}`} stroke={ROJO} strokeWidth={20} strokeLinecap="round" /></>}</Capa><Nido x={CAM[0][0]} y={CAM[0][1] + 50} s={0.8} /><Horm x={recta === undefined ? p.x : rx} y={(recta === undefined ? p.y : ry) + 40} s={0.62} fase={recta === undefined ? t * 90 : recta * 50} volt={recta !== undefined} miga={recta !== undefined} /></>; };
const Vueltas = plano("desierto", [0.5, 0.62, 1.5, 0.5, 0.6, 1.7], ({ f, dur }) => <Ruta t={f / (dur - 4)} />);
const Recta = plano("desierto", [0.5, 0.6, 1.7, 0.5, 0.62, 1.45], ({ f, E }) => <><Ruta t={1} recta={suave(f, E("casa") - 8, E("recta") + 6)} /></>);
const Clav = plano("nido", [0.5, 0.55, 1.2, 0.5, 0.58, 1.5], ({ f }) => (<><Nido x={540} y={1230} s={2} /><Horm x={520} y={1115} s={1.35} cara="feliz" miga /><Pow x={540} y={820} t={f / 12} /><Txt f={f} a={0} y={520} tam={190} color="#f2d040">¡CLAVADA!</Txt></>));
const SinMapa = plano("desierto", [0.5, 0.58, 1.5, 0.5, 0.58, 1.7], ({ f, E }) => (<><Suelto x={300} y={800} s={1.3 * pop(f, 0)} giro={-5}><G><path d="M -160 -110 L -54 -140 L 54 -110 L 160 -140 V 110 L 54 140 L -54 110 L -160 140 Z" fill="#f6ecd0" /><path d="M -54 -140 V 110 M 54 -110 V 140" strokeWidth={5} /><path d="M -120 60 Q -60 -60 20 20 T 120 -60" fill="none" stroke={ROJO} strokeDasharray="14 18" /></G></Suelto><Equis x={300} y={800} k={1.1 * pop(f, E("mapa") - 2)} />{f > E("sin", 1) - 6 && <><Suelto x={780} y={940} s={1.3 * pop(f, E("sin", 1) - 5)}>{[-90, 0, 90].map((q) => <g key={q}><path d={`M ${q} 120 q -50 -60 0 -120 q 50 -60 0 -120`} fill="none" stroke={TINTA} strokeWidth={36} strokeLinecap="round" /><path d={`M ${q} 120 q -50 -60 0 -120 q 50 -60 0 -120`} fill="none" stroke="#9ad06a" strokeWidth={20} strokeLinecap="round" /></g>)}</Suelto><Equis x={780} y={940} k={1.1 * pop(f, E("olor") - 2)} /></>}</>));
const ComoS = plano("desierto", [0.5, 0.5, 1.5, 0.5, 0.52, 1.8], ({ f }) => (<><Horm x={380} y={1500} s={2.7} cara="normal" /><Txt f={f} a={0} x={240} y={600} tam={300} color="#f2d040" giro={-12}>?</Txt><Txt f={f} a={5} x={860} y={560} tam={360} color="#f2d040" giro={12}>?</Txt></>), { desenfoque: 4 });
const Cansa = plano("desierto", [0.45, 0.54, 1.3, 0.5, 0.54, 1.45], ({ f }) => (<><Horm x={500} y={1200} s={1.9} cara="susto" fase={f / 7} /><Suelto x={860} y={690 + ((f * 5) % 60)} s={1.5}><path d="M 0 -40 Q 30 0 0 20 Q -30 0 0 -40" fill="#7ac8f0" stroke={TINTA} strokeWidth={8} /></Suelto><Et f={f} a={2} y={500} tam={110}>¿CANSANCIO?</Et></>));
const Carga = plano("desierto", [0.5, 0.56, 1.45, 0.5, 0.56, 1.65], ({ f, E }) => { const a = E("peso") - 3; const cae = suave(f, a - 7, a); const ig = E("igual") - 4; return (<><Horm x={500} y={1200 + golpeado(f, a) * 10} s={1.9} cara={f < a ? "normal" : f > ig ? "feliz" : "susto"} fase={f > a + 8 ? f / 3 : undefined} extra={<g transform={`translate(0 ${-(1 - cae) * 420})`}><G><path d="M -44 -92 a 44 40 0 0 1 88 0" fill="none" strokeWidth={18} /><path d="M -62 -96 H 62 L 92 10 H -92 Z" fill="#5a6274" /></G><text x={0} y={-24} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={56} fill="#fff">KG</text></g>} /><Txt f={f} a={ig} y={500} tam={150} color="#f2d040">¡ACIERTA!</Txt></>); });
const Mira = plano("campo", [0.5, 0.4, 1.3, 0.56, 0.4, 1.5], ({ f }) => (<><Horm x={420} y={1330} s={2.2} /><Et f={f} a={2} y={500} tam={110} fondo="#9cc8e4">¿EL PAISAJE?</Et></>));
const Tapan = plano("desierto", [0.5, 0.52, 1.6, 0.5, 0.52, 1.8], ({ f, E }) => (<><Horm x={360} y={1420} s={2.5} venda={pop(f, E("tapan") - 1)} fase={f > E("casi") ? f / 3 : undefined} /><Txt f={f} a={E("casi") - 2} y={520} tam={170} color="#f2d040">NI SE ENTERA</Txt></>), { desenfoque: 3 });
const Nada = plano("campo", [0.5, 0.45, 1.4, 0.5, 0.45, 1.6], ({ f, dur, E }) => (<><Cara id="w1" f={f} dur={dur} p={WIT} pose={{ cara: "triste", gota: 0.7 }} /><Et f={f} a={E("funciona") - 3} y={480} tam={170} fondo={ROJO} color="#fff" giro={-6}>¡NADA!</Et></>), { desenfoque: 7 });
const Bio = plano("campo", [0.4, 0.5, 1.15, 0.56, 0.5, 1.35], ({ f, E }) => (<>{P("w2", 260 + f * 3.2, 1600, 1.7, WIT, { cara: "normal", andar: f / 4, mira: 0.5, manoB: { x: 40, y: -235 } }, Ld)}<Et f={f} a={E("Matthias") - 3} y={520} tam={66}>MATTHIAS WITTLINGER</Et></>));
const Ocurre = plano("campo", [0.5, 0.5, 1.3, 0.5, 0.48, 1.5], ({ f, E }) => { const k = E("disparate") - 6; return (<>{P("e1", 200, 1620, 1.35, EQ1, { cara: f > k ? "susto" : "normal", mira: 0.6 }, Ld)}{P("e2", 880, 1620, 1.35, EQ2, { cara: f > k ? "susto" : "normal", mira: -0.6 }, Ld)}{P("w3", 540, 1620, 1.65, WIT, { cara: "feliz", manoB: { x: 100, y: -400 } }, Ld)}<Bombilla x={540} y={720} k={1.3 * pop(f, 2)} /></>); });
const Pelo = plano("campo", [0.5, 0.6, 1.7, 0.5, 0.6, 1.9], ({ f, E }) => { const a = E("pelo"); const k = suave(f, a - 4, a + 10); return (<><Capa><G><path d="M -40 500 L 420 560 L 540 840" fill="none" strokeWidth={90} /><path d="M -40 500 L 420 560 L 540 840" fill="none" stroke="#a04a28" strokeWidth={64} /></G></Capa><Suelto x={540 + (1 - k) * 420} y={790} s={1}><path d="M 0 0 L 6 400" stroke={TINTA} strokeWidth={54} strokeLinecap="round" /><path d="M 0 0 L 6 400" stroke="#ffd6b0" strokeWidth={34} strokeLinecap="round" /></Suelto>{k >= 1 && <Suelto x={540} y={830} s={pop(f, a + 10)}><path d="M -60 -20 Q -70 50 0 50 Q 70 50 60 -20 Q 0 -50 -60 -20 Z" fill="#d8f0ff" stroke={TINTA} strokeWidth={9} opacity={0.92} /></Suelto>}<Et f={f} a={E("cerdo") - 3} x={540} y={430} tam={84}>PELO DE CERDO</Et></>); }, { desenfoque: 6 });
const Cada = plano("desierto", [0.5, 0.58, 1.3, 0.5, 0.56, 1.55], ({ f }) => (<><Horm x={500} y={1215} s={1.5 + pop(f, 0) * 0.3} tipo="zancos" cara="susto" /><Txt f={f} a={5} x={800} y={500} tam={240} color="#f2d040">×6</Txt></>));
const Chiste = plano("campo", [0.55, 0.5, 1.25, 0.46, 0.5, 1.4], ({ f }) => (<>{P("e3", 290, 1590, 1.7, EQ1, { cara: "feliz", arriba: Math.abs(Math.sin(f / 4)) * 18, manoB: { x: 116, y: -250 } }, Ld)}{P("e4", 790, 1590, 1.7, EQ2, { cara: "feliz", arriba: Math.abs(Math.cos(f / 4)) * 18, manoA: { x: -116, y: -250 } }, Ld)}<JaJa f={f} y={760} /></>));
const Circo = plano("desierto", [0.5, 0.5, 1.2, 0.5, 0.5, 1.35], ({ f }) => (<><Oscuro c="linear-gradient(180deg,#3a1030,#7a1a3a)" /><Capa>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M 540 120 L ${-240 + i * 180} 520 L ${-150 + i * 180} 520 Z`} fill={i % 2 ? "#fff" : ROJO} stroke={TINTA} strokeWidth={8} />)}<path d="M 540 300 L 80 1240 H 1000 Z" fill="rgba(255,240,170,0.28)" /><ellipse cx={540} cy={1225} rx={430} ry={60} fill="#f2c860" stroke={TINTA} strokeWidth={9} /></Capa><Horm x={510} y={1215 - Math.abs(Math.sin(f / 4)) * 26} s={1.5} tipo="zancos" cara="feliz" fase={f / 4} /><Txt f={f} a={2} y={480} tam={170} color="#f2d040">¡ALEHOP!</Txt></>));
const Coge = plano("campo", [0.5, 0.56, 1.35, 0.54, 0.58, 1.6], ({ f, E }) => { const a = E("comida", 1) - 2; return (<><Horm x={440} y={1215} s={1.7} tipo="zancos" miga={f > a} cara={f > a ? "feliz" : "normal"} />{f <= a && <Suelto x={800} y={1190} s={1.6}><path d="M -40 0 l 20 -40 l 40 4 l 24 36 Z" fill="#ffe7a8" stroke={TINTA} strokeWidth={8} /></Suelto>}<Pow x={790} y={780} t={(f - a) / 12} tam={300} /></>); });
const Anda = plano("desierto", [0.4, 0.5, 1.15, 0.62, 0.52, 1.4], ({ f }) => (<><Horm x={60 + f * 13} y={1215} s={1.6} tipo="zancos" fase={f / 2.6} miga /><LineasVelocidad cx={540} cy={900} t={(f % 20) / 20} /></>));
const NadieH = plano("campo", [0.5, 0.48, 1.35, 0.5, 0.48, 1.6], ({ f, dur }) => (<Cara id="w4" f={f} dur={dur} p={WIT} pose={{ cara: "chulo", mira: Math.sin(f / 9) }} />), { desenfoque: 8 });
const Largo = plano("nido", [0.4, 0.55, 1.2, 0.6, 0.55, 1.35], ({ f }) => (<><Casa x={480} y={1180} s={1.3} /><Horm x={160 + f * 20} y={1235} s={1.5} tipo="zancos" fase={f / 2.4} miga /><Txt f={f} a={6} y={520} tam={170} color="#f2d040">¡SE PASA!</Txt></>));
const Regla: React.FC<{ f: number; lleg: number; tipo: "zancos" | "cortas"; a: number; rot: string; miga?: boolean }> = ({ f, lleg, tipo, a, rot }) => { const k = suave(f, 0, 16); const X = 60 + (lleg - 60) * k; const izq = Math.min(lleg, 560), der = Math.max(lleg, 560); return <><Casa x={560} y={1030} s={0.95} /><Horm x={X} y={1120} s={0.85} tipo={tipo} fase={k < 1 ? f / 2 : undefined} miga cara={k < 1 ? "normal" : "susto"} /><Capa><path d={`M ${izq} 1190 H ${izq + (der - izq) * suave(f, a - 4, a + 6)} M ${izq} 1160 V 1220`} stroke={TINTA} strokeWidth={30} strokeLinecap="round" /><path d={`M ${izq} 1190 H ${izq + (der - izq) * suave(f, a - 4, a + 6)} M ${izq} 1160 V 1220`} stroke={ROJO} strokeWidth={14} strokeLinecap="round" /></Capa><Txt f={f} a={a} y={560} tam={250} color="#f2d040">{rot}</Txt></>; };
const Cinco = plano("nido", [0.5, 0.58, 1.35, 0.5, 0.58, 1.5], ({ f, E }) => <Regla f={f} lleg={850} tipo="zancos" a={E("cinco") - 2} rot="+5 M" />);
const Cortas = plano("campo", [0.5, 0.56, 1.4, 0.5, 0.58, 1.65], ({ f, E }) => (<><Horm x={500} y={1200} s={2} tipo={f < E("acortan") ? "normal" : "cortas"} cara="susto" /><Pow x={500} y={1120} t={(f - E("acortan")) / 12} tam={360} /><Et f={f} a={E("acortan")} y={520} tam={92}>PATAS CORTAS</Et></>));
const Quedan = plano("nido", [0.5, 0.58, 1.5, 0.5, 0.58, 1.35], ({ f, E }) => <Regla f={f} lleg={250} tipo="cortas" a={E("cortas") - 4} rot="−5 M" />);
const Sabes = plano("campo", [0.5, 0.48, 1.4, 0.5, 0.48, 1.55], ({ f, dur }) => (<Cara id="w5" f={f} dur={dur} p={WIT} pose={{ cara: "feliz", salto: golpeado(f, 2) }} />), { desenfoque: 7 });
const Cuenta = plano("desierto", [0.4, 0.55, 1.35, 0.55, 0.55, 1.5], ({ f }) => { const n = Math.floor(f / 6) + 1; return (<><Horm x={470} y={1210} s={1.9} fase={(f / 6) * PI} /><Txt f={100} a={0} x={270 + ((n * 197) % 560)} y={480 + ((n * 83) % 160)} tam={250} color={n % 2 ? "#f2d040" : "#fff"} giro={n % 2 ? -8 : 8}>{String(n)}</Txt></>); });
const Mismos = plano("desierto", [0.5, 0.6, 1.6, 0.5, 0.6, 1.75], ({ f, E }) => { const b2 = E("pero más") - 4; const t1 = Math.min(1, f / 30), t2 = Math.min(1, Math.max(0, f - b2) / 30); return (<><Pasos x={80} y={760} n={10} w={52} f={f} a={0} c="#fff" /><Horm x={80 + 520 * t1} y={750} s={0.6} fase={t1 < 1 ? f / 2 : undefined} /><Et f={f} a={6} x={800} y={600} tam={62}>10 PASOS</Et><Pasos x={80} y={1180} n={10} w={82} f={f} a={b2} c="#f2d040" />{f > b2 - 6 && <><Horm x={80 + 820 * t2} y={1170} s={0.6} tipo="zancos" fase={t2 < 1 ? f / 2 : undefined} /><Et f={f} a={b2} x={470} y={900} tam={56} fondo="#f2d040">10 PASOS... LARGOS</Et></>}</>); }, { desenfoque: 3, tinte: "rgba(120,50,10,0.25)" });
const Lejos = plano("nido", [0.6, 0.55, 1.2, 0.5, 0.5, 1.5], ({ f }) => (<><Casa x={190} y={860} s={0.6} /><Horm x={600} y={1215} s={1.7} tipo="zancos" cara="susto" miga volt={Math.floor(f / 10) % 2 === 1} /><Txt f={f} a={3} y={500} tam={170}>¿Y MI CASA?</Txt></>));
const Podo = plano("desierto", [0.5, 0.55, 1.45, 0.5, 0.55, 1.65], ({ f, E }) => (<><Rayos x={540} y={850} f={f} /><Horm x={490} y={1210} s={1.9} cara="feliz" fase={f / 3} extra={<g transform={`translate(0 -40) scale(${0.95 * pop(f, 3)})`}><G><rect x={-110} y={-70} width={220} height={110} rx={18} fill="#2c3448" /><rect x={-90} y={-52} width={180} height={74} rx={8} fill="#b8f0a0" /></G><text x={0} y={6} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={58} fill={TINTA}>{String(100 + Math.floor(f / 3)).padStart(4, "0")}</text></g>} /><Et f={f} a={E("pilas") - 4} y={500} tam={104} fondo="#f2d040">¡SIN PILAS!</Et></>));

export const IDEA: IdeaDef = conMarca({
  id: "ys194", fondos: ["desierto", "campo", "nido"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: ganchoH(false), empieza: null, entrada: "nada" }, { C: Zanc, empieza: "zancos a", entrada: b }, { C: Sahara, empieza: "Desierto", entrada: b }, { C: Busca, empieza: "Esta hormiga", entrada: b }, { C: Vueltas, empieza: "dando", entrada: b }, { C: Recta, empieza: "Y luego", entrada: b }, { C: Clav, empieza: "Clavada", entrada: b }, { C: SinMapa, empieza: "Sin mapa", entrada: b }, { C: ComoS, empieza: "Cómo sabe", entrada: b }, { C: Cansa, empieza: "Medirá", entrada: b }, { C: Carga, empieza: "Le cargan", entrada: b }, { C: Mira, empieza: "Mirará", entrada: b }, { C: Tapan, empieza: "Le tapan", entrada: b }, { C: Nada, empieza: "Nada funciona", entrada: b }, { C: Bio, empieza: "Entonces", entrada: b }, { C: Ocurre, empieza: "se les ocurre", entrada: b }, { C: Pelo, empieza: "Le pegan", entrada: b }, { C: Cada, empieza: "en cada", entrada: b }, { C: Chiste, empieza: "Suena", entrada: b }, { C: Circo, empieza: "Hormigas de", entrada: b }, { C: Coge, empieza: "La hormiga coge", entrada: b }, { C: Anda, empieza: "y echa", entrada: b }, { C: NadieH, empieza: "Pero esto", entrada: b }, { C: Largo, empieza: "Se pasa", entrada: b }, { C: Cinco, empieza: "Unos cinco", entrada: b }, { C: Cortas, empieza: "A otras", entrada: b }, { C: Quedan, empieza: "y se quedan", entrada: b }, { C: Sabes, empieza: "Sabes por", entrada: b }, { C: Cuenta, empieza: "Porque", entrada: b }, { C: Mismos, empieza: "Da los", entrada: b }, { C: Lejos, empieza: "Y llega", entrada: b }, { C: Podo, empieza: "Lleva un", entrada: b }, { C: ganchoH(true), empieza: "Y tú", entrada: b },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "científicos" }, { archivo: "pop.wav", en: "zancos" }, { archivo: "whoosh.wav", en: "Desierto" }, { archivo: "paso_1.wav", en: "Esta hormiga" }, { archivo: "whoosh2.wav", en: "dando" }, { archivo: "whoosh.wav", en: "recta" }, { archivo: "ding.wav", en: "Clavada" }, { archivo: "golpe.wav", en: "mapa", vol: 0.5 }, { archivo: "golpe.wav", en: "olor", vol: 0.5 }, { archivo: "pop.wav", en: "Cómo sabe" }, { archivo: "whoosh2.wav", en: "Medirá", vol: 0.6 }, { archivo: "impacto.wav", en: "peso", vol: 0.7 }, { archivo: "ding.wav", en: "igual", vol: 0.6 }, { archivo: "whoosh.wav", en: "Mirará", vol: 0.6 }, { archivo: "pop.wav", en: "tapan" }, { archivo: "golpe.wav", en: "funciona" }, { archivo: "tictac.wav", en: "Entonces", vol: 0.5, corta: 50 }, { archivo: "ding.wav", en: "se les ocurre" }, { archivo: "whoosh2.wav", en: "Le pegan" }, { archivo: "tok.wav", en: "cerdo" }, { archivo: "pop.wav", en: "en cada" }, { archivo: "aplausos.wav", en: "Suena", vol: 0.35, corta: 60 }, { archivo: "silbato.wav", en: "Hormigas de", vol: 0.2, corta: 14 }, { archivo: "pop.wav", en: "La hormiga coge" }, { archivo: "paso_2.wav", en: "andar" }, { archivo: "whoosh2.wav", en: "Pero esto" }, { archivo: "whoosh.wav", en: "Se pasa" }, { archivo: "golpe.wav", en: "cinco" }, { archivo: "tok.wav", en: "acortan" }, { archivo: "golpe.wav", en: "cortas", vol: 0.7 }, { archivo: "pop.wav", en: "Sabes por" }, { archivo: "tictac.wav", en: "cuenta sus", vol: 0.7, corta: 40 }, { archivo: "tok.wav", en: "Da los" }, { archivo: "whoosh.wav", en: "largos", vol: 0.6 }, { archivo: "claxon.wav", en: "lejos", vol: 0.25, corta: 16 }, { archivo: "ding.wav", en: "pilas" }, { archivo: "whoosh2.wav", en: "Y tú", vol: 0.6 },
  ],
}, WIT, { bucle: "Y tú" });
