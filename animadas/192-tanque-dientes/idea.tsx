// Short 192 · Los colmillos de los tanques (Normandía, 1944). Fuentes: National Museum of the United States Army; Normandy Victory Museum; Max Hastings, Overlord.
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
const Nubeci: React.FC<{ k: number }> = ({ k }) => <Suelto x={540} y={820} s={k}><G><path d="M -420 120 Q -520 20 -420 -80 Q -400 -240 -200 -210 Q -60 -320 110 -220 Q 330 -280 400 -110 Q 520 -20 420 110 Q 380 230 200 200 Q 0 270 -180 200 Q -370 240 -420 120 Z" fill="#fff" /><circle cx={-250} cy={270} r={34} fill="#fff" /><circle cx={-280} cy={350} r={20} fill="#fff" /></G></Suelto>;
const Ld = LUZ_DIA;
const sol = { botones: null, bufanda: null, sombrero: "bombin" as const, colorSombrero: "#5c6640", zapatos: "#3a2a1c", fijo: true };
const CUL: Personaje = { ...sol, ropa: "#8a8a58", ropaOscura: "#68683e", botones: "#3a3a20", pelo: "#5a3a20" };
const ROB: Personaje = { ...sol, ropa: "#a08a5a", ropaOscura: "#7c6a42", pelo: "#d08a3a", bigote: "#d08a3a" };
const SO1: Personaje = { ...sol, ropa: "#74804c", ropaOscura: "#566036", pelo: "#2a2018" };
const SO2: Personaje = { ...sol, ropa: "#6a7a5a", ropaOscura: "#4c5a40", pelo: "#a87a4a" };
const BRA: Personaje = { ...sol, ropa: "#7a6a48", ropaOscura: "#5a4c32", botones: "#e8c860", bufanda: "#c8b888", sombrero: "gorra", colorSombrero: "#7a6a48", pelo: "#c8c4bc" };
const JAR: Personaje = { ropa: "#e8a0a8", ropaOscura: "#c07a84", botones: "#fff", delantal: "#8ac070", sombrero: "gorro", colorSombrero: "#f0d070", pelo: "#c8c4bc", bigote: "#c8c4bc", zapatos: "#4a6a30", fijo: true };
/** Colmillos de acero (apuntan a la derecha), con origen en el morro. */
const Dientes: React.FC<{ n?: number }> = ({ n = 4 }) => <G>{Array.from({ length: n }, (_, i) => <path key={i} d={`M ${-10 - i * 8} ${-64 + i * 18} L ${110 - i * 6} ${-34 + i * 18} L ${-10 - i * 8} ${-28 + i * 18} Z`} fill={i % 2 ? "#a8734a" : "#c08a5a"} />)}<rect x={-34} y={-76} width={34} height={104} rx={6} fill="#7a5236" /></G>;
/** Tanque de perfil mirando a la derecha; las orugas apoyan en y = 0; mide ~640 de largo. */
const Tanque: React.FC<{ x: number; y: number; s?: number; giro?: number; dientes?: boolean; rueda?: number; panza?: boolean; volt?: boolean }> = ({ x, y, s = 1, giro = 0, dientes, rueda = 0, panza, volt }) => { const v = Math.sin(rueda * 3) * 2.5; return <Suelto x={x} y={y} s={s} giro={giro}><g transform={volt ? "scale(-1 1)" : undefined}>
  {dientes && <g transform="translate(330 -66) scale(1.25)"><Dientes /></g>}
  <g transform={`translate(0 ${v})`}><G>
    <path d="M 110 -268 H 372 V -236 H 110 Z" fill="#5e6a3c" /><rect x={362} y={-278} width={40} height={52} rx={8} fill="#4c5630" />
    <path d="M -110 -200 Q -120 -320 -20 -326 H 70 Q 140 -318 150 -200 Z" fill="#76844a" /><rect x={-60} y={-352} width={90} height={30} rx={10} fill="#5e6a3c" />
    <path d="M -310 -96 L -300 -190 Q -290 -210 -260 -210 H 220 L 322 -110 V -70 H -310 Z" fill="#84925a" />
  </G><path d="M -286 -150 H 250" stroke="#5e6a3c" strokeWidth={6} /><path d="M 18 -292 l 11 24 h 26 l -21 17 l 8 26 l -24 -15 l -24 15 l 8 -26 l -21 -17 h 26 Z" fill="#fff" stroke={TINTA} strokeWidth={5} /></g>
  <G><path d="M -290 -116 H 290 Q 346 -106 318 -46 Q 296 0 240 0 H -240 Q -300 0 -322 -50 Q -340 -106 -290 -116 Z" fill="#33323a" /></G>
  <path d="M -290 -100 H 290 Q 326 -94 304 -50 Q 284 -14 240 -14 H -240 Q -290 -14 -308 -52 Q -322 -94 -290 -100 Z" fill="none" stroke="#6a6874" strokeWidth={12} strokeDasharray="20 14" strokeDashoffset={-rueda * 34} />
  {[-210, -126, -42, 42, 126, 210].map((q) => <g key={q} transform={`translate(${q} -50) rotate(${rueda * 60})`}><circle r={34} fill="#76844a" stroke={TINTA} strokeWidth={8} /><path d="M -20 0 H 20 M 0 -20 V 20" stroke={TINTA} strokeWidth={6} /></g>)}
  {panza && <path d="M -280 10 H 290" stroke={ROJO} strokeWidth={34} strokeLinecap="round" opacity={0.95} />}
</g></Suelto>; };
/** Seto normando: talud de tierra con raíces y matorral encima. Base en y = 0; ~460 de alto. */
const Seto: D<{ corte?: boolean }> = ({ x, y, s = 1, corte }) => <Suelto x={x} y={y} s={s}><G>
  <path d="M -60 -330 L -76 -620 M 70 -330 L 96 -600" strokeWidth={44} /><path d="M -60 -330 L -76 -620 M 70 -330 L 96 -600" stroke="#7a5230" strokeWidth={26} />
  {[[-90, -640, 110], [90, -630, 120], [0, -720, 110]].map(([q, w, r], i) => <circle key={i} cx={q} cy={w} r={r} fill="#4c8a3c" />)}
  <path d="M -230 0 Q -210 -250 -150 -300 Q 0 -350 150 -300 Q 210 -250 230 0 Z" fill="#94643a" />
  {[[-150, -330, 80], [-50, -370, 90], [60, -364, 88], [160, -326, 78]].map(([q, w, r], i) => <circle key={i} cx={q} cy={w} r={r} fill={i % 2 ? "#5a9a44" : "#6cae50"} />)}
  </G><path d="M -120 -290 Q -100 -200 -150 -130 M -110 -220 Q -60 -190 -70 -110 M -20 -310 Q 10 -220 -20 -140 Q -40 -90 0 -40 M 0 -200 Q 60 -170 50 -90 M 110 -300 Q 90 -210 140 -140 M 112 -220 Q 160 -200 170 -150" fill="none" stroke={corte ? "#f0d0a0" : "#5e3c1e"} strokeWidth={corte ? 14 : 10} strokeLinecap="round" />
  {[[-170, -50], [-80, -40], [70, -30], [150, -60], [-30, -250], [80, -250]].map(([q, w], i) => <ellipse key={i} cx={q} cy={w} rx={18} ry={12} fill="#b8a088" stroke={TINTA} strokeWidth={5} />)}</Suelto>;
/** Obstáculo de playa: tres vigas cruzadas. */
const Erizo: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><ellipse cx={0} cy={4} rx={150} ry={18} fill="rgba(40,20,0,0.25)" /><G>{[[-130, 0, 110, -230], [130, 0, -110, -230], [-20, 10, 20, -260]].map(([a, c, d, e], i) => <React.Fragment key={i}><path d={`M ${a} ${c} L ${d} ${e}`} strokeWidth={48} /><path d={`M ${a} ${c} L ${d} ${e}`} stroke={["#a06a44", "#8a5636", "#bc8256"][i]} strokeWidth={30} /></React.Fragment>)}</G></Suelto>;
const Tierra: React.FC<{ x: number; y: number; t: number; n?: number }> = ({ x, y, t, n = 22 }) => t <= 0 || t >= 1 ? null : <>{Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2, v = 260 + ((i * 137) % 260); return <Suelto key={i} x={x + Math.cos(a) * v * t * 1.5} y={y + Math.sin(a) * v * t * 1.2 - 200 * t + 520 * t * t} s={1 - t * 0.4} giro={t * 400 + i * 40}><path d="M -34 -20 L 10 -36 L 38 0 L 8 30 L -30 22 Z" fill={["#94643a", "#6cae50", "#7a5230"][i % 3]} stroke={TINTA} strokeWidth={7} /></Suelto>; })}</>;
const Chispas: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => <>{Array.from({ length: 14 }, (_, i) => { const t = ((f * 1.6 + i * 7) % 16) / 16; const a = -PI * (0.08 + 0.84 * ((i * 0.37) % 1)); return <Suelto key={i} x={x + Math.cos(a) * t * 300} y={y + Math.sin(a) * t * 260 + 220 * t * t} s={1 - t}><path d="M 0 -26 L 8 -8 L 26 0 L 8 8 L 0 26 L -8 8 L -26 0 L -8 -8 Z" fill={i % 2 ? "#ffe040" : "#ff9a30"} /></Suelto>; })}<Suelto x={x} y={y} s={1 + Math.sin(f * 2) * 0.25}><circle r={56} fill="rgba(255,250,200,0.55)" /><circle r={26} fill="#fff" /></Suelto></>;

const ganchoT = (vuelta: boolean) => plano("seto", [0.5, 0.56, 1.15, 0.5, 0.56, 1.15], ({ f, dur }) => { const g = vuelta ? f - dur + 1 : f; const h = ((g % 24) + 24) % 24; const q = Math.sin((h / 24) * 2 * PI); return (<><Tanque x={440} y={1210 + q * 4} s={1.15} dientes /><Suelto x={985} y={1090} s={1 + Math.max(0, q) * 0.5}><path d="M 0 -44 L 12 -12 L 44 0 L 12 12 L 0 44 L -12 12 L -44 0 L -12 -12 Z" fill="#fff" stroke={TINTA} strokeWidth={6} /></Suelto>{P("g", 190, 1640, 1.25, CUL, { cara: "chulo", mira: 0.8, parpadeo: 300, manoB: { x: 110, y: -270 + q * 6 } }, Ld)}</>); }, { vuelta, mano: 0 });
const Colm = plano("seto", [0.5, 0.6, 1.5, 0.52, 0.6, 1.8], ({ f }) => (<><Tanque x={-90} y={1210} s={2.1} dientes rueda={f / 20} /><Txt f={f} a={2} y={600} tam={200} color="#f2d040">¡DIENTES!</Txt></>));
const Norm = plano("seto", [0.4, 0.42, 1.05, 0.6, 0.46, 1.25], ({ f, E }) => (<><Tanque x={-200 + f * 9} y={1230} s={0.8} rueda={f / 4} /><Txt f={f} a={0} y={430} tam={170}>NORMANDÍA</Txt><Txt f={f} a={E("novecientos") - 6} y={610} tam={220} color="#f2d040" giro={2}>1944</Txt></>));
const Alia = plano("playa", [0.45, 0.46, 1.1, 0.56, 0.5, 1.3], ({ f }) => (<><Erizo x={860} y={960} s={0.7} /><Erizo x={200} y={900} s={0.5} /><Tanque x={60 + f * 8} y={1210} s={0.95} rueda={f / 4} />{P("s1", 250 + f * 6, 1680, 1.3, SO1, { cara: "normal", andar: f / 3, mira: 0.7 }, Ld)}{P("s2", 620 + f * 6, 1680, 1.3, SO2, { cara: "feliz", andar: f / 3 + 2, mira: 0.7 }, Ld)}</>));
const Atas = plano("seto", [0.55, 0.52, 1.2, 0.5, 0.54, 1.4], ({ f, E }) => { const c = Math.abs(Math.sin(f / 5)) * 24; return (<><Seto x={850} y={1250} s={1} /><Tanque x={330 + c} y={1240} s={0.95} rueda={f / 2} /><Txt f={f} a={E("setos") - 12} y={450} tam={190} color="#f2d040">¿SETOS?</Txt></>); });
const Jard = plano("seto", [0.4, 0.5, 1.3, 0.46, 0.5, 1.45], ({ f, E }) => (<>{P("j", 320, 1610, 1.7, JAR, { cara: "feliz", mira: 0.7, manoB: { x: 116, y: -230 + Math.sin(f / 2) * 20 } }, Ld)}<Suelto x={770} y={1560} s={1.3}><G><path d="M -90 0 L -70 -90 H 70 L 90 0 Z" fill="#c8703a" />{[0, 1, 2].map((i) => <circle key={i} cx={0} cy={-150 - i * 100} r={84 - i * 20} fill={i % 2 ? "#5a9a44" : "#6cae50"} />)}</G></Suelto><Suelto x={770} y={1330} s={1.5 * pop(f, E("jardín") - 2)}><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={TINTA} strokeWidth={56} strokeLinecap="round" /><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={ROJO} strokeWidth={34} strokeLinecap="round" /></Suelto></>));
const Muros = plano("seto", [0.5, 0.56, 1.35, 0.5, 0.52, 1.2], ({ f, E }) => (<><Seto x={580} y={1250} s={1.35} corte />{P("m", 150, 1250, 0.85, SO1, { cara: "susto", mira: 0.9 }, Ld)}<Et f={f} a={E("tierra") - 3} x={280} y={500} tam={96} fondo="#c8985a">TIERRA</Et><Et f={f} a={E("raíces") - 4} x={800} y={1120} tam={90} giro={4}>RAÍCES</Et></>));
const Sube = plano("seto", [0.5, 0.55, 1.2, 0.54, 0.5, 1.4], ({ f, dur }) => { const k = suave(f, 0, dur - 6); return (<><Seto x={760} y={1260} s={0.95} /><Tanque x={300 + k * 180} y={1235 - k * 190} s={0.95} giro={-34 * k} rueda={f / 3} /></>); });
const Panza = plano("seto", [0.5, 0.5, 1.5, 0.5, 0.5, 1.7], ({ f, E }) => { const q = E("débil") - 10; return (<><Seto x={780} y={1300} s={1.1} /><Tanque x={520} y={1090} s={1.25} giro={-38} panza={Math.floor(f / 5) % 2 === 0} rueda={f / 6} /><Fle x={930} y={1240} largo={210} giro={205} /><Et f={f} a={0} x={430} y={430} tam={96} fondo={ROJO} color="#fff">¡LA PANZA!</Et><Et f={f} a={q} x={690} y={580} tam={60}>PARTE DÉBIL</Et></>); }, { desenfoque: 3 });
const Robe = plano("campamento", [0.44, 0.52, 1.15, 0.54, 0.52, 1.35], ({ f, E }) => (<>{P("r1", 540, 1600, 1.9, ROB, { cara: "feliz", habla: true, manoB: { x: 110, y: -400 + Math.sin(f / 3) * 14 } }, Ld)}<Et f={f} a={E("Roberts") - 4} y={560} tam={130}>ROBERTS</Et></>));
const Idea = plano("campamento", [0.5, 0.46, 1.3, 0.5, 0.48, 1.5], ({ f, E }) => (<><Nubeci k={pop(f, 0)} /><Tanque x={480} y={930} s={0.78} dientes={f > E("colmillos") - 4} /><Pow x={800} y={850} t={(f - E("colmillos") + 4) / 12} tam={260} />{P("r2", 540, 1700, 1.75, ROB, { cara: "feliz", habla: true, mira: -0.2, manoB: { x: 100, y: -290 } }, Ld)}</>), { desenfoque: 3 });
const Risa = plano("campamento", [0.55, 0.52, 1.25, 0.46, 0.52, 1.4], ({ f }) => (<>{P("h1", 240, 1560, 1.45, SO1, { cara: "feliz", arriba: Math.abs(Math.sin(f / 4)) * 18, manoB: { x: 116, y: -250 } }, Ld)}{P("h2", 840, 1560, 1.45, SO2, { cara: "feliz", arriba: Math.abs(Math.cos(f / 4)) * 18, manoA: { x: -116, y: -250 } }, Ld)}{P("h3", 540, 1680, 1.6, { ...SO1, ropa: "#8a7a50", ropaOscura: "#6a5c38", pelo: "#c8903a" }, { cara: "feliz", arriba: Math.abs(Math.sin(f / 4 + 1)) * 18 }, Ld)}<JaJa f={f} y={760} /></>));
const Menos = plano("campamento", [0.5, 0.52, 1.2, 0.5, 0.5, 1.55], ({ f }) => (<>{P("k1", 190, 1540, 1.3, SO1, { cara: "feliz", arriba: Math.abs(Math.sin(f / 4)) * 14 }, Ld)}{P("k2", 890, 1540, 1.3, SO2, { cara: "feliz", arriba: Math.abs(Math.cos(f / 4)) * 14 }, Ld)}{P("k3", 540, 1650, 1.8, CUL, { cara: "normal", manoB: { x: 46, y: -240 } }, Ld)}</>));
const CulC = plano("campamento", [0.5, 0.48, 1.4, 0.5, 0.48, 1.6], ({ f, dur, E }) => (<><Cara id="c1" f={f} dur={dur} p={CUL} pose={{ cara: "chulo", mira: 0.4 }} /><Et f={f} a={E("Curtis") - 3} y={450} tam={104}>CURTIS CULIN</Et></>), { desenfoque: 7 });
const Hier = plano("playa", [0.42, 0.52, 1.2, 0.54, 0.54, 1.45], ({ f, E }) => { const a = E("playa"); return (<><Erizo x={820} y={1120} s={1} />{P("c2", 380, 1620, 1.8, CUL, { cara: "feliz", mira: 0.8, manoA: { x: -90, y: -330 }, manoB: { x: 90, y: -330 } }, Ld)}<Suelto x={380} y={1620 - 350 * 1.8 + Math.sin(f / 4) * 6 - 130} s={1.2 * pop(f, a - 14)} giro={-6}><G><path d="M -230 -28 H 230 V -12 H -230 Z M -230 12 H 230 V 28 H -230 Z" fill="#a06a44" /><rect x={-230} y={-12} width={460} height={24} fill="#7a4c2e" /></G></Suelto></>); });
const Suelda = plano("playa", [0.5, 0.54, 1.3, 0.54, 0.54, 1.5], ({ f, E }) => (<><Tanque x={130} y={1220} s={1.35} dientes={f > E("suelda") - 2} />{P("c3", 900, 1640, 1.6, { ...CUL, sombrero: "gorra", colorSombrero: "#3a3a44" }, { cara: "normal", mira: -0.9, manoA: { x: -130, y: -300 } }, Ld)}<Chispas x={650} y={1130} f={f} /><Gafas x={900} y={1640} e={1.6} /></>));
const Brad = plano("seto", [0.45, 0.48, 1.15, 0.55, 0.5, 1.35], ({ f, E }) => (<>{P("b1", 300 + Math.min(f * 7, 240), 1600, 1.85, BRA, { cara: "normal", andar: f < 34 ? f / 3 : undefined, mira: 0.5 }, Ld)}<Gafas x={300 + Math.min(f * 7, 240)} y={1600} e={1.85} /><Et f={f} a={E("Bradley") - 4} y={560} tam={84}>GENERAL BRADLEY</Et></>));
const Acel = plano("seto", [0.35, 0.56, 1.3, 0.6, 0.56, 1.5], ({ f }) => (<><Tanque x={-80 + f * 22} y={1220 + Math.sin(f) * 5} s={1.2} dientes rueda={f / 2} /><LineasVelocidad cx={640} cy={1000} t={(f % 16) / 16} />{[0, 1, 2, 3].map((i) => <Suelto key={i} x={-380 + f * 22 - i * 60} y={1190 - i * 24} s={0.6 + i * 0.3}><circle r={56} fill="rgba(210,190,160,0.75)" stroke={TINTA} strokeWidth={6} /></Suelto>)}</>));
const Atra = plano("seto", [0.5, 0.54, 1.25, 0.5, 0.54, 1.55], ({ f, E }) => { const a = E("atraviesa"); const k = suave(f, 0, a, lineal); const d = f - a; return (<>{d < 0 ? <Seto x={790} y={1250} s={1} /> : <><Suelto x={600} y={1250} s={1}><G><path d="M -40 0 Q -30 -120 30 -170 L 90 -40 L 70 0 Z M 330 0 Q 320 -150 420 -190 L 460 0 Z" fill="#94643a" /><circle cx={30} cy={-190} r={54} fill="#6cae50" /><circle cx={420} cy={-210} r={60} fill="#5a9a44" /></G></Suelto></>}<Tanque x={-60 + k * 290 + Math.max(0, d) * 16} y={1235 + (d >= 0 ? Math.sin(d) * 5 : 0)} s={1.1} dientes rueda={f / 2} /><Tierra x={790} y={960} t={d / 34} n={30} /><Pow x={790} y={940} t={d / 12} tam={620} /><Txt f={f} a={a + 3} y={480} tam={230} color="#f2d040">¡CRAC!</Txt></>); });
const Carton = plano("seto", [0.5, 0.48, 1.3, 0.5, 0.48, 1.6], ({ f, dur, E }) => (<><Cara id="b2" f={f} dur={dur} p={BRA} pose={{ cara: "susto", salto: golpeado(f, 2), parpadeo: 0 }} /><Et f={f} a={E("cartón") - 4} y={460} tam={120} fondo="#d8a86a">¡CARTÓN!</Et></>), { desenfoque: 7 });
const NadieT = plano("campamento", [0.5, 0.48, 1.35, 0.5, 0.48, 1.6], ({ f, dur }) => (<Cara id="c4" f={f} dur={dur} p={CUL} pose={{ cara: "chulo", mira: Math.sin(f / 9) }} />), { desenfoque: 8 });
const Obst = plano("playa", [0.4, 0.48, 1.1, 0.58, 0.52, 1.35], ({ f, E }) => (<>{[[170, 850, 0.45], [430, 820, 0.4], [700, 860, 0.48], [330, 1010, 0.75], [860, 1030, 0.8], [600, 1210, 1.1]].map(([x, y, s], i) => <Erizo key={i} x={x} y={y} s={s * pop(f, i * 4)} />)}<Et f={f} a={E("obstáculos") - 4} y={500} tam={110}>OBSTÁCULOS</Et></>));
const Frena = plano("playa", [0.6, 0.4, 1.3, 0.55, 0.42, 1.5], ({ f, E }) => { const a = E("desembarco") - 4; const k = suave(f, 0, a, lineal); return (<><Capa><path d={`M 0 ${1150 + Math.sin(f / 6) * 8} Q 270 ${1110} 540 1150 T 1080 1150 V 1920 H 0 Z`} fill="rgba(60,140,170,0.88)" stroke="#fff" strokeWidth={12} /></Capa><Erizo x={830} y={1190} s={1.1} /><Suelto x={120 + k * 260} y={1180 + Math.sin(f / 5) * 10} s={1.1} giro={f > a ? -10 : 0}><G><path d="M -280 -130 H 230 L 260 -190 V 40 H -240 Z" fill="#8a96a4" /><path d="M -260 -150 H -140 V -230 H -240 Z" fill="#6a7684" /></G></Suelto><Pow x={720} y={1040} t={(f - a) / 14} tam={420} /><Txt f={f} a={a} y={500} tam={220} color={ROJO}>¡STOP!</Txt></>); });
const Clavan = plano("seto", [0.5, 0.6, 1.6, 0.5, 0.6, 1.8], ({ f, E }) => { const k = suave(f, E("clavan") - 6, E("clavan") + 6); return (<><Oscuro c="linear-gradient(180deg,#9ac8e0,#d8e8c0)" /><Capa><path d="M 560 1920 V 420 Q 800 330 1180 380 V 1920 Z" fill="#94643a" stroke={TINTA} strokeWidth={12} /><path d="M 700 420 Q 680 700 820 900 M 900 400 Q 960 640 880 860 Q 840 1000 960 1180" fill="none" stroke="#5e3c1e" strokeWidth={22} strokeLinecap="round" /><path d="M 540 410 Q 620 300 720 360 Q 800 280 900 340 Q 1000 270 1180 340 V 440 H 560 Z" fill="#6cae50" stroke={TINTA} strokeWidth={12} /></Capa><Tanque x={-560 + k * 130} y={1240} s={2.2} dientes rueda={k * 2} /><Tierra x={600} y={1000} t={(f - E("clavan")) / 26} n={14} /></>); });
const Morro = plano("seto", [0.45, 0.55, 1.3, 0.5, 0.55, 1.45], ({ f, E }) => (<><Seto x={880} y={1250} s={1} /><Tanque x={350 + Math.sin(f / 3) * 4} y={1235} s={1} dientes rueda={f / 6} /><Fle x={600} y={580} largo={270} giro={90} color="#f2d040" w={1.3} /><Et f={f} a={E("no", 1) - 6} x={360} y={470} tam={90}>YA NO SUBE</Et></>));
const Empuja = plano("seto", [0.5, 0.55, 1.35, 0.56, 0.55, 1.6], ({ f }) => (<><Seto x={880 + f * 1.5} y={1250} s={1} /><Tanque x={370 + f * 1.6} y={1235 + Math.sin(f) * 3} s={1} dientes rueda={f / 3} /><Fle x={90 + Math.sin(f / 3) * 20} y={690} largo={620} color={ROJO} w={1.7} /><Txt f={f} a={2} x={380} y={500} tam={170} color="#f2d040">¡EMPUJA!</Txt></>));
const Cientos = plano("playa", [0.5, 0.5, 1.1, 0.5, 0.52, 1.3], ({ f, E }) => (<>{[[760, 800, 0.38], [380, 860, 0.46], [820, 960, 0.58], [300, 1070, 0.72], [660, 1240, 0.95]].map(([x, y, s], i) => <Tanque key={i} x={x + f * 1.2} y={y} s={s * pop(f, i * 4)} dientes rueda={f / 8} />)}<Txt f={f} a={E("cientos") - 3} y={500} tam={200} color="#f2d040">CIENTOS</Txt></>));
const Dijo = plano("campamento", [0.45, 0.52, 1.25, 0.55, 0.52, 1.4], ({ f, E }) => (<>{P("d1", 320, 1600, 1.75, CUL, { cara: "feliz", habla: true, mira: 0.8, manoB: { x: 150, y: -240 + Math.sin(f / 3) * 8 } }, Ld)}{P("d2", 800, 1600, 1.75, ROB, { cara: f > E("Roberts", 1) - 4 ? "feliz" : "normal", mira: -0.7 }, Ld)}<Fle x={800} y={700} largo={190} giro={90} color="#f2d040" w={1.2} /><Et f={f} a={E("idea", 1) - 3} x={500} y={520} tam={92}>¡FUE ÉL!</Et></>));
const Caso = plano("campamento", [0.5, 0.52, 1.35, 0.5, 0.52, 1.5], ({ f }) => (<>{P("n1", 250 - f * 2, 1560, 1.5, SO1, { cara: "chulo", andar: f / 4, mira: -1 }, Ld)}{P("n2", 850 + f * 2, 1560, 1.5, SO2, { cara: "chulo", andar: f / 4, mira: 1 }, Ld)}{P("n3", 540, 1660, 1.75, CUL, { cara: "triste", gota: 0.6, manoA: { x: -110, y: -220 }, manoB: { x: 110, y: -220 } }, Ld)}<Txt f={f} a={3} y={600} tam={190}>NI CASO</Txt></>));

export const IDEA: IdeaDef = conMarca({
  id: "ys192", fondos: ["seto", "campamento", "playa"], musica: "marty-gots-a-plan.mp3",
  planos: [
    { C: ganchoT(false), empieza: null, entrada: "nada" }, { C: Colm, empieza: "de chatarra", entrada: b }, { C: Norm, empieza: "Normandía", entrada: b }, { C: Alia, empieza: "Los aliados", entrada: b }, { C: Atas, empieza: "y se atascan", entrada: b }, { C: Jard, empieza: "No son", entrada: b }, { C: Muros, empieza: "son muros", entrada: b }, { C: Sube, empieza: "Si el", entrada: b }, { C: Panza, empieza: "enseña", entrada: b }, { C: Robe, empieza: "Un soldado", entrada: b }, { C: Idea, empieza: "Y si le", entrada: b }, { C: Risa, empieza: "Todos se", entrada: b }, { C: Menos, empieza: "Todos menos", entrada: b }, { C: CulC, empieza: "sargento", entrada: b }, { C: Hier, empieza: "Coge hierros", entrada: b }, { C: Suelda, empieza: "los corta", entrada: b }, { C: Brad, empieza: "Llega el", entrada: b }, { C: Acel, empieza: "El tanque acelera", entrada: b }, { C: Atra, empieza: "Y atraviesa", entrada: b }, { C: Carton, empieza: "como si", entrada: b }, { C: NadieT, empieza: "Pero esto", entrada: b }, { C: Obst, empieza: "Esos hierros", entrada: b }, { C: Frena, empieza: "para frenar", entrada: b }, { C: Clavan, empieza: "Se clavan", entrada: b }, { C: Morro, empieza: "el morro", entrada: b }, { C: Empuja, empieza: "y el tanque", entrada: b }, { C: Cientos, empieza: "Pronto", entrada: b }, { C: Dijo, empieza: "Culin dijo", entrada: b }, { C: Caso, empieza: "y casi", entrada: b }, { C: ganchoT(true), empieza: "A quién", entrada: b },
  ],
  sonidos: [
    { archivo: "ding.wav", en: "dientes", vol: 0.6 }, { archivo: "golpe.wav", en: "chatarra" }, { archivo: "whoosh.wav", en: "Normandía" }, { archivo: "whoosh2.wav", en: "Los aliados" }, { archivo: "golpe.wav", en: "atascan" }, { archivo: "pop.wav", en: "No son" }, { archivo: "impacto.wav", en: "son muros", vol: 0.6 }, { archivo: "whoosh.wav", en: "subir" }, { archivo: "golpe.wav", en: "panza" }, { archivo: "pop.wav", en: "Un soldado" }, { archivo: "ding.wav", en: "colmillos" }, { archivo: "aplausos.wav", en: "Todos se", vol: 0.4, corta: 44 }, { archivo: "whoosh2.wav", en: "Todos menos", vol: 0.5 }, { archivo: "tok.wav", en: "Curtis" }, { archivo: "monedas.wav", en: "hierros", vol: 0.5 }, { archivo: "tok.wav", en: "corta" }, { archivo: "golpe.wav", en: "suelda" }, { archivo: "paso_1.wav", en: "Llega el" }, { archivo: "whoosh.wav", en: "acelera" }, { archivo: "impacto.wav", en: "atraviesa" }, { archivo: "pop.wav", en: "cartón" }, { archivo: "whoosh2.wav", en: "Pero esto" }, { archivo: "monedas.wav", en: "Esos hierros", vol: 0.4 }, { archivo: "chapuzon.wav", en: "para frenar", vol: 0.5 }, { archivo: "golpe.wav", en: "clavan" }, { archivo: "tok.wav", en: "el morro" }, { archivo: "whoosh.wav", en: "empuja" }, { archivo: "pop.wav", en: "Pronto" }, { archivo: "ding.wav", en: "Culin dijo", vol: 0.5 }, { archivo: "golpe.wav", en: "caso", vol: 0.5 }, { archivo: "whoosh2.wav", en: "A quién", vol: 0.6 },
  ],
}, CUL, { bucle: "A quién" });
