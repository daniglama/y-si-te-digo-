// Short 175 · Darwin y la orquídea de Madagascar (1862–1903–1992). Fuentes: Arditti et al. 2012 (Bot. J. Linn. Soc.); NOVA; Live Science; Cornell.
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
const Li = LUZ_INTERIOR, Ln = LUZ_LUNA;
const DAR: Personaje = { ropa: "#3a3a44", ropaOscura: "#26262e", botones: "#d8c890", sombrero: "ninguno", pelo: null, bigote: "#d8d4cc", zapatos: "#111", fijo: true };
const EX1: Personaje = { ropa: "#6a4a7a", ropaOscura: "#4c3458", botones: "#f2e6c8", sombrero: "chistera", colorSombrero: "#22222a", pelo: "#5a3a20", bigote: "#5a3a20", zapatos: "#111", fijo: true };
const EX2: Personaje = { ropa: "#3a6a5a", ropaOscura: "#284c40", botones: "#f2e6c8", sombrero: "bombin", colorSombrero: "#4a3626", pelo: "#c86a30", bigote: "#c86a30", zapatos: "#111", fijo: true };
const CI1: Personaje = { ropa: "#8a6a3a", ropaOscura: "#665028", botones: "#f2e6c8", sombrero: "ninguno", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#111", fijo: true };
const CI2: Personaje = { ropa: "#4a6a9a", ropaOscura: "#345074", botones: "#f2e6c8", sombrero: "bombin", colorSombrero: "#2a2a34", pelo: "#a87038", zapatos: "#111", fijo: true };
/** La barba de Darwin, pegada a la cabeza del muñeco (pies en x, y; escala e). */
const Barba: React.FC<{ x: number; y: number; e: number }> = ({ x, y, e }) => <Suelto x={x} y={y + Math.sin(useCurrentFrame() * 0.11) * 2.5 * e} s={e}><path d="M -74 -306 Q -78 -214 0 -186 Q 78 -214 74 -306 Q 52 -258 30 -256 Q 0 -246 -30 -256 Q -52 -258 -74 -306 Z" fill="#e6e2d8" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" /><path d="M -30 -236 Q -26 -216 -16 -206 M 28 -236 Q 24 -216 14 -206 M 0 -232 V -206" fill="none" stroke="#b8b2a4" strokeWidth={5} strokeLinecap="round" /></Suelto>;
const Dar = (id: string, x: number, y: number, e: number, pose: Pose, luz: Luz = Li, voltear = false) => <React.Fragment key={id}>{P(id, x, y, e, DAR, pose, luz, voltear)}<Barba x={x} y={y - (pose.arriba ?? 0) * e} e={e} /></React.Fragment>;
const DarCara: React.FC<{ id: string; f: number; dur: number; pose: Pose; luz?: Luz }> = ({ id, f, dur, pose, luz = Li }) => { const e = 2.4 + suave(f, 0, dur, lineal) * 0.2; return <>{primerPlano(id, f, dur, DAR, pose, luz)}<Barba x={540} y={880 + 312 * e} e={e} /></>; };

/** Orquídea de Madagascar de frente: estrella blanca con el tubo colgando. */
const Orq: D<{ largo?: number; tubo?: boolean }> = ({ x, y, s = 1, giro = 0, largo = 520, tubo = true }) => <Suelto x={x} y={y} s={s} giro={giro}><G>
  {tubo && <><path d={`M 0 40 Q 50 ${largo * 0.4} 14 ${largo}`} fill="none" strokeWidth={42} /><path d={`M 0 40 Q 50 ${largo * 0.4} 14 ${largo}`} fill="none" stroke="#a8c860" strokeWidth={25} /></>}
  {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M -34 -20 Q -58 -130 0 -230 Q 58 -130 34 -20 Z" fill="#fffef4" />)}{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M 0 -60 V -170" stroke="#d4dcb0" strokeWidth={5} />)}
  <path d="M -56 -6 Q -70 90 0 120 Q 70 90 56 -6 Q 0 -44 -56 -6 Z" fill="#fff" /><ellipse cy={26} rx={20} ry={26} fill="#6a8a3a" /><path d="M -18 -22 Q 0 -44 18 -22 L 12 2 H -12 Z" fill="#f2d040" /></G></Suelto>;
/** Polilla de perfil mirando a la derecha; lengua recta (px) o enrollada. */
const Pol: D<{ f?: number; lengua?: number; rollo?: boolean; polen?: boolean }> = ({ x, y, s = 1, giro = 0, f = 0, lengua = 0, rollo = false, polen = false }) => { const a = Math.sin(f * 1.3); return <Suelto x={x} y={y} s={s} giro={giro}>
  {lengua > 0 && <><path d={`M 128 14 H ${128 + lengua}`} stroke={TINTA} strokeWidth={19} strokeLinecap="round" /><path d={`M 128 14 H ${128 + lengua}`} stroke="#f08a7a" strokeWidth={9} strokeLinecap="round" /></>}
  {rollo && <><path d="M 126 14 Q 210 10 206 66 Q 196 112 152 100 Q 124 84 142 58 Q 164 44 176 64 Q 178 80 162 78" fill="none" stroke={TINTA} strokeWidth={21} strokeLinecap="round" /><path d="M 126 14 Q 210 10 206 66 Q 196 112 152 100 Q 124 84 142 58 Q 164 44 176 64 Q 178 80 162 78" fill="none" stroke="#f08a7a" strokeWidth={10} strokeLinecap="round" /></>}
  <G><g transform={`translate(20 -20) scale(1 ${0.55 + 0.45 * a})`}><path d="M 40 0 Q -30 -260 -230 -250 Q -210 -110 -50 0 Z" fill="#8a6238" /><path d="M -10 -50 Q -80 -160 -170 -200 M 10 -90 Q -40 -180 -100 -224" fill="none" stroke="#e0b878" strokeWidth={9} /></g>
  <path d="M -190 20 Q -120 -52 40 -44 Q 90 -30 80 24 Q 20 70 -80 58 Z" fill="#b88850" /><path d="M -120 -24 Q -104 20 -116 48 M -66 -40 Q -46 10 -60 58 M -10 -44 Q 10 10 -4 60" fill="none" stroke="#e8a8a0" strokeWidth={10} />
  <g transform={`translate(24 0) scale(1 ${0.6 + 0.4 * a})`}><path d="M 30 0 Q -10 -220 -170 -210 Q -170 -70 -50 10 Z" fill="#a87a48" /><path d="M -6 -40 Q -60 -130 -130 -166" fill="none" stroke="#e8c890" strokeWidth={9} /></g>
  <circle cx={96} cy={0} r={48} fill="#c89a60" /><path d="M 106 -44 Q 130 -110 180 -110 M 84 -46 Q 90 -120 140 -140" fill="none" /></G><circle cx={112} cy={-8} r={19} fill="#1a1010" /><circle cx={118} cy={-14} r={6} fill="#fff" />
  {polen && <G><circle cx={138} cy={-36} r={24} fill="#f2d040" strokeWidth={6} /><circle cx={112} cy={-54} r={19} fill="#f2d040" strokeWidth={6} /></G>}</Suelto>; };
/** Flor cortada de perfil: la boca a la izquierda, el tubo hacia la derecha y el néctar al fondo. */
const Corte: D<{ largo: number; polen?: boolean }> = ({ x, y, s = 1, largo, polen = true }) => <Suelto x={x} y={y} s={s}><G><path d="M 40 -30 Q 60 -190 -50 -250 Q -70 -120 0 -34 Z M 40 40 Q 60 190 -50 250 Q -70 130 0 44 Z M 50 -20 Q 170 -160 120 -240 Q 30 -180 10 -30 Z M 50 30 Q 170 170 120 240 Q 30 180 10 40 Z" fill="#fffef4" /><path d={`M 0 -34 Q 40 -26 60 -26 H ${largo} Q ${largo + 34} 5 ${largo} 36 H 60 Q 40 36 0 44 Z`} fill="#e2eeb4" /><path d={`M ${largo - 84} -14 H ${largo - 6} Q ${largo + 14} 5 ${largo - 6} 24 H ${largo - 84} Z`} fill="#f2a820" strokeWidth={4} />{polen && <><circle cx={-6} cy={-58} r={22} fill="#f2d040" strokeWidth={6} /><circle cx={16} cy={-88} r={18} fill="#f2d040" strokeWidth={6} /></>}</G></Suelto>;
const Caja: D<{ ab?: number }> = ({ x, y, s = 1, ab = 0 }) => <Suelto x={x} y={y} s={s}><G><g transform={`rotate(${-ab * 70} -210 -90)`}><rect x={-220} y={-120} width={440} height={44} fill="#c88a4a" /></g><rect x={-210} y={-80} width={420} height={230} fill="#b87838" /><path d="M -210 -6 H 210 M -210 74 H 210" strokeWidth={5} /></G></Suelto>;
const Lupa: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 0 90 V 240" strokeWidth={44} /><path d="M 0 90 V 236" stroke="#8a4e28" strokeWidth={26} /><circle r={92} fill="rgba(190,235,250,0.35)" strokeWidth={30} /><circle r={92} fill="none" stroke="#e8c050" strokeWidth={14} /></G></Suelto>;
const Regla: D<{ k?: number }> = ({ x, y, s = 1, k = 1 }) => <Suelto x={x} y={y} s={s}><G><rect x={0} y={0} width={110} height={Math.max(1, 620 * k)} fill="#f2c860" />{Array.from({ length: 30 }, (_, i) => i * 20 + 20 < 620 * k && <path key={i} d={`M 0 ${i * 20 + 20} H ${i % 5 === 4 ? 60 : 30}`} strokeWidth={5} />)}</G></Suelto>;
const Cajones: D<{ n?: number }> = ({ x, y, s = 1, n = 9 }) => <Suelto x={x} y={y} s={s}><G><rect x={-370} y={-330} width={740} height={640} rx={12} fill="#7a4a28" />{Array.from({ length: n }, (_, i) => <rect key={i} x={-335 + (i % 3) * 232} y={-298 + Math.floor(i / 3) * 200} width={205} height={172} fill="#f8f0da" />)}</G></Suelto>;
const Anos: React.FC<{ f: number; n: string; k: number }> = ({ f, n, k }) => <><Suelto x={540} y={860} s={1.25 * pop(f, 0)} giro={k}><G><rect x={-230} y={-230} width={460} height={480} rx={18} fill="#fbf6e6" /><rect x={-230} y={-230} width={460} height={110} rx={18} fill={ROJO} /><path d="M -120 -270 V -200 M 120 -270 V -200" strokeWidth={24} /></G></Suelto><TextoEscena x={540} y={890} tam={250 * pop(f, 0) + 1} color={TINTA} giro={k}>{n}</TextoEscena><TextoEscena x={540} y={1070} tam={92 * pop(f, 3) + 1} color="#fff" giro={k}>AÑOS</TextoEscena></>;

// 1 y último: Darwin mira la orquídea con la lupa.
const hacerFlor = (vuelta: boolean) => plano("invernadero", [0.5, 0.5, 1.12, 0.5, 0.51, 1.2], ({ f, dur }) => { const g = vuelta ? dur - 1 - f : f; const m = Math.sin(g / 10) * 24; return (<>
  <Orq x={760} y={760} s={0.92} giro={Math.sin(g / 16) * 2} />{Dar("d1", 330, 1490, 1.65, { cara: "susto", mira: 0.9, manoB: { x: 128 + m / 3, y: -300 }, parpadeo: 40 }, LUZ_DIA)}<Lupa x={620 + m} y={830} s={0.95} giro={-14} />
</>); }, { vuelta, mano: 0 });
const Mirando = plano("invernadero", [0.55, 0.48, 1.4, 0.5, 0.5, 1.65], ({ f }) => (<><Orq x={540} y={830} s={1.45} largo={420} giro={f / 6} /><Lupa x={760 - f * 4} y={860} s={1.9} giro={-20} /></>), { desenfoque: 6 });
const Ingla = plano("estudio", [0.42, 0.5, 1.1, 0.57, 0.52, 1.28], ({ f, E }) => (<>{Dar("d2", 300 + f * 1.8, 1490, 1.35, { cara: "normal", andar: f / 4, mira: 0.8 })}<Txt f={f} a={0} y={370} tam={148}>INGLATERRA</Txt><Txt f={f} a={E("mil") - 2} y={560} tam={190} color="#f2d040" giro={2}>1862</Txt></>));
const Presenta = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.52, 1.46], ({ f, dur }) => (<><DarCara id="d3" f={f} dur={dur} pose={{ cara: "chulo", parpadeo: 5 }} /><Cartel x={540} y={380} s={pop(f, 0)} fondo="#3a3a44" color="#fff" tam={78}>CHARLES DARWIN</Cartel></>), { desenfoque: 7 });
const LaCaja = plano("estudio", [0.45, 0.52, 1.15, 0.55, 0.54, 1.32], ({ f, E }) => { const a = E("orquídea") - 5; const t = suave(f, a, a + 12, Easing.out(Easing.back(1.6))); return (<><Halo x={620} y={900} r={420 * t + 1} semilla={3} /><Orq x={620} y={1130 - t * 400} s={0.75 * t + 0.01} largo={300} /><Caja x={620} y={1130} s={1.2} ab={suave(f, a - 4, a + 6)} /><Cartel x={620} y={1180} s={pop(f, E("Madagascar") - 4)} color="#2a7a4a" tam={58}>MADAGASCAR</Cartel>{Dar("d4", 200, 1540, 1.35, { cara: f > a ? "feliz" : "normal", mira: 0.9 })}</>); });
const Estrella = plano("invernadero", [0.5, 0.45, 1.3, 0.5, 0.47, 1.5], ({ f }) => (<><Halo x={540} y={840} r={560} semilla={4} color="255,250,210" /><Orq x={540} y={860} s={1.6 * pop(f, 0)} tubo={false} giro={f / 3} />{[0, 1, 2, 3].map((i) => <Suelto key={i} x={[190, 890, 230, 860][i]} y={[600, 560, 1130, 1100][i]} s={0.7 + 0.35 * Math.sin(f / 4 + i * 2)}><path d="M 0 -60 L 14 -14 L 60 0 L 14 14 L 0 60 L -14 14 L -60 0 L -14 -14 Z" fill="#fff6c0" stroke={TINTA} strokeWidth={7} /></Suelto>)}</>), { desenfoque: 6 });
const Cuelga = plano("invernadero", [0.5, 0.4, 1.4, 0.5, 0.6, 1.5], ({ f, dur }) => { const t = suave(f, 2, dur * 0.85); return (<><Orq x={540} y={640 - t * 130} s={1.05} largo={120 + t * 560} /><Txt f={f} a={dur * 0.5} y={400} x={300} tam={104} color="#f2d040">¡LAAAARGO!</Txt></>); }, { desenfoque: 5 });
const Mide = plano("estudio", [0.55, 0.5, 1.2, 0.46, 0.52, 1.36], ({ f, E }) => { const a = E("casi") - 3; return (<><Orq x={640} y={560} s={1} largo={640} /><Regla x={715} y={600} s={1} k={suave(f, 3, a)} />{Dar("d5", 240, 1500, 1.5, { cara: f > a ? "susto" : "normal", mira: 0.9, salto: golpeado(f, a), manoB: { x: 130, y: -250 } })}<Txt f={f} a={a} y={410} tam={190} color={ROJO}>29 CM</Txt></>); }, { desenfoque: 3 });
const Nectar = plano("invernadero", [0.5, 0.55, 1.5, 0.5, 0.58, 1.75], ({ f, E }) => { const a = E("fondo") - 5; return (<><Suelto x={540} y={600} s={1}><G><path d="M -70 -260 Q -40 200 -80 420 Q -70 560 0 560 Q 70 560 80 420 Q 60 200 70 -260 Z" fill="#cfe08a" /><path d={`M -74 ${330 + Math.sin(f / 5) * 8} Q 0 ${350 - Math.sin(f / 5) * 12} 74 ${330 + Math.sin(f / 5) * 8} L 78 420 Q 66 546 0 546 Q -66 546 -78 420 Z`} fill="#f2a820" strokeWidth={6} /></G></Suelto><Halo x={540} y={1040} r={260} semilla={5} color="255,190,60" /><Cartel x={800} y={820} s={pop(f, 2)} fondo="#f2a820" tam={74}>NÉCTAR</Cartel><Suelto x={300} y={1010} s={pop(f, a)} giro={-90}><G><path d="M 0 -90 L 70 0 H 28 V 100 H -28 V 0 H -70 Z" fill={ROJO} transform="rotate(180)" /></G></Suelto></>); }, { desenfoque: 7 });
const Quien = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.5], ({ f, dur }) => (<><DarCara id="d6" f={f} dur={dur} pose={{ cara: "normal", mira: Math.sin(f / 5), manoB: { x: 34, y: -190 } }} />{[0, 1, 2].map((i) => <TextoEscena key={i} x={[180, 900, 540][i]} y={[560, 600, 400][i]} tam={210 * pop(f, i * 5) + 1} color="#f2d040" giro={[-14, 12, 4][i]}>?</TextoEscena>)}</>), { desenfoque: 7 });
const Suelta = plano("estudio", [0.46, 0.5, 1.2, 0.55, 0.5, 1.4], ({ f, E }) => { const a = E("locura") - 4; return (<>{Dar("d7", 540, 1520, 1.8, { cara: "feliz", manoB: { x: 100, y: -390 }, arriba: f > a ? Math.abs(Math.sin(f / 3)) * 26 : 0 })}<LineasVelocidad cx={540} cy={880} t={(f - a) / 12} /><Txt f={f} a={a} y={430} tam={180} color={ROJO}>¡YA LO SÉ!</Txt></>); });
const Dibujo = plano("estudio", [0.5, 0.48, 1.35, 0.5, 0.5, 1.5], ({ f, E }) => { const L = 60 + suave(f, 8, E("larga") + 4) * 470; return (<><Suelto x={540} y={860} s={1} giro={-2}><G><rect x={-450} y={-330} width={900} height={620} rx={10} fill="#fbf6e6" /></G></Suelto><Pol x={250} y={870} s={0.95} lengua={L} f={4} giro={-2} /><Cartel x={540} y={450} s={pop(f, 2)} color={ROJO} tam={84}>¡UNA POLILLA!</Cartel></>); }, { desenfoque: 6 });
const Expertos = plano("museo", [0.45, 0.5, 1.15, 0.55, 0.52, 1.32], ({ f }) => { const j = Math.abs(Math.sin(f / 2.5)) * 22; return (<>{P("e1", 300, 1500, 1.55, EX1, { cara: "feliz", habla: true, arriba: j, mira: 0.7, manoB: { x: 20, y: -170 } }, Li)}{P("e2", 790, 1500, 1.55, EX2, { cara: "feliz", habla: true, arriba: 22 - j, mira: 0.7, manoB: { x: 110, y: -320 } }, Li, true)}<JaJa f={f} y={560} /></>); });
const Vacios = plano("museo", [0.55, 0.48, 1.25, 0.46, 0.5, 1.42], ({ f, E }) => (<><Cajones x={540} y={880} s={1.15} />{Array.from({ length: 9 }, (_, i) => <TextoEscena key={i} x={540 + (-232 + (i % 3) * 232) * 1.15} y={880 + (-212 + Math.floor(i / 3) * 200) * 1.15} tam={150 * pop(f, i * 2) + 1} color="#c8b88a">?</TextoEscena>)}<Txt f={f} a={E("bicho") - 4} y={400} tam={130} color={ROJO}>¡NI UNA!</Txt></>), { desenfoque: 4 });
const Diez = plano("estudio", [0.45, 0.5, 1.25, 0.55, 0.5, 1.4], ({ f }) => <Anos f={f} n="10" k={-4} />, { desenfoque: 6 });
const Veinte = plano("invernadero", [0.55, 0.5, 1.25, 0.46, 0.5, 1.4], ({ f, E }) => (<><Anos f={f} n="20" k={4} /><Txt f={f} a={E("Nada") - 3} y={440} tam={200} color={ROJO}>¡NADA!</Txt></>), { desenfoque: 6 });
const Silla = plano("estudio", [0.5, 0.5, 1.15, 0.5, 0.52, 1.3], ({ f }) => (<><Suelto x={420} y={1130} s={1.35}><G><path d="M -120 60 V 190 M 120 60 V 190" strokeWidth={28} /><path d="M -130 -290 Q 0 -350 130 -290 V 0 H -130 Z" fill="#7a3a34" /><rect x={-160} y={-20} width={320} height={90} rx={22} fill="#8e4640" /><path d="M -175 -90 H -120 V 40 H -175 Z M 120 -90 H 175 V 40 H 120 Z" fill="#6a302c" /></G></Suelto><Suelto x={420} y={1050} s={1}><G><path d="M -110 40 H 110 M -66 34 V -90 H 66 V 34 Z" fill="#26262e" /><path d="M -66 10 H 66" stroke="#8a8a94" strokeWidth={16} /></G></Suelto><Orq x={830} y={830} s={0.7} giro={Math.sin(f / 14) * 2} /></>), { tinte: "rgba(20,30,70,0.38)", gris: (f) => suave(f, 0, 30) * 0.6 });
const En1903 = plano("museo", [0.44, 0.5, 1.12, 0.56, 0.52, 1.3], ({ f, E }) => (<>{P("s1", 280, 1500, 1.5, CI1, { cara: "feliz", mira: 0.8, manoB: { x: 120, y: -230 } }, Li)}{P("s2", 810, 1500, 1.5, CI2, { cara: "feliz", mira: 0.8, manoB: { x: 120, y: -230 } }, Li, true)}<Caja x={545} y={1110} s={0.72} /><Txt f={f} a={E("mil") - 2} y={450} tam={220} color="#f2d040">1903</Txt></>));
const Presentan = plano("museo", [0.5, 0.5, 1.35, 0.5, 0.5, 1.55], ({ f, E }) => (<><Halo x={540} y={880} r={560} semilla={6} /><Pol x={520} y={960} s={1.65 * pop(f, 0)} f={f / 3} rollo /><Cartel x={540} y={450} s={pop(f, E("Madagascar", 1) - 5)} color="#2a7a4a" tam={84}>DE MADAGASCAR</Cartel></>), { desenfoque: 6 });
const Rollo = plano("museo", [0.5, 0.5, 1.6, 0.5, 0.5, 1.85], ({ f, E }) => (<><Pol x={80} y={840} s={3.2} f={4} rollo /><Suelto x={620} y={1060} s={pop(f, E("enrollado") - 3)}><circle r={190} fill="none" stroke={ROJO} strokeWidth={20} strokeDasharray="60 24" strokeDashoffset={f * 4} /></Suelto><Txt f={f} a={E("cara") - 3} y={420} tam={150} color="#f2d040">¿Y ESO?</Txt></>), { desenfoque: 7 });
const Estiran = plano("museo", [0.45, 0.5, 1.3, 0.56, 0.5, 1.45], ({ f, dur }) => { const L = 60 + suave(f, 2, dur) * 520; return (<><Pol x={210} y={900} s={1.1} f={4} lengua={L} /><Suelto x={350 + L * 1.1} y={915} s={1.1} giro={20}><G><path d="M -4 0 L 60 -260 L 90 -250 L 16 6 Z" fill="#c8d0d8" /><path d="M -4 6 L 110 -230 L 134 -212 L 18 12 Z" fill="#a8b4bc" /></G></Suelto></>); }, { desenfoque: 5 });
const Lengua = plano("museo", [0.55, 0.5, 1.4, 0.46, 0.5, 1.55], ({ f, E }) => (<><LineasVelocidad cx={540} cy={900} t={f / 14} /><Pol x={190} y={930} s={1.1} f={4} lengua={610} /><Txt f={f} a={E("lengua", 1) - 5} y={540} tam={190} color={ROJO}>¡LA LENGUA!</Txt></>), { desenfoque: 5 });
const Nadie = plano("estudio", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => { const a = E("nadie habla"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} /><DarCara id="d8" f={f} dur={dur} pose={{ cara: f >= a ? "susto" : "chulo", parpadeo: 4 }} /></>); }, { desenfoque: 9, bloom: 0.7 });
const Corto = plano("selva", [0.45, 0.45, 1.2, 0.55, 0.47, 1.36], ({ f, E }) => { const t = suave(f, 0, 16); return (<><Corte x={640} y={880} s={1.15} largo={210} /><Pol x={40 + t * 160} y={870 + Math.sin(f / 5) * 5} s={1.05} f={f} lengua={410} /><Cartel x={540} y={440} s={pop(f, 3)} tam={84}>TUBO CORTO</Cartel><Txt f={f} a={E("sin") - 3} y={1190} tam={120} color={ROJO}>POLEN: 0</Txt></>); }, { desenfoque: 3 });
const Largo = plano("selva", [0.5, 0.45, 1.25, 0.5, 0.47, 1.42], ({ f, E }) => { const a = E("pegar") - 4; const t = suave(f, 2, a + 6); const y = 880; return (<><Corte x={440} y={y} s={1.15} largo={490} /><Pol x={-70 + t * 325} y={y - 10} s={1.05} f={f} lengua={Math.min(540, 300 + t * 250)} /><Pow x={420} y={y - 60} t={(f - a - 4) / 12} tam={460} /><Cartel x={540} y={440} s={pop(f, 3)} tam={84}>TUBO LARGO</Cartel></>); }, { desenfoque: 3 });
const Lleva = plano("selva", [0.55, 0.45, 1.3, 0.45, 0.42, 1.45], ({ f, dur }) => { const t = suave(f, 0, dur); return (<><Pol x={360 + t * 200} y={930 - t * 120} s={1.6} f={f} rollo polen giro={-8} /><Txt f={f} a={5} y={470} tam={150} color="#f2d040">¡POLEN!</Txt></>); }, { desenfoque: 5 });
const Juntas = plano("selva", [0.45, 0.42, 1.25, 0.55, 0.44, 1.4], ({ f, E }) => { const n = Math.min(2, Math.floor(suave(f, 0, E("juntas") + 4, lineal) * 3)); return (<>{[0, 1, 2].map((i) => i <= n && <React.Fragment key={i}><Pol x={190} y={610 + i * 235} s={0.62} f={f} lengua={150 + i * 215} /><Corte x={440 + i * 0} y={660 + i * 235} s={0.0001} largo={100} /><Suelto x={0} y={0} s={1}><G><path d={`M 330 ${666 + i * 235} H ${400 + i * 133} `} strokeWidth={44} /><path d={`M 330 ${666 + i * 235} H ${400 + i * 133}`} stroke="#cfe08a" strokeWidth={27} /></G></Suelto><Orq x={345} y={665 + i * 235} s={0.26} tubo={false} /></React.Fragment>)}<Txt f={f} a={2} y={430} tam={112} color="#f2d040">CADA VEZ MÁS</Txt></>); }, { desenfoque: 4 });
const Pillarla = plano("selva", [0.55, 0.5, 1.12, 0.45, 0.5, 1.3], ({ f, E }) => { const a = E("masa") - 5; return (<><Orq x={760} y={640} s={0.72} largo={560} giro={4} /><Pol x={420} y={650 + Math.sin(f / 4) * 8} s={0.95} f={f} lengua={170} />{P("s3", 240, 1530, 1.3, { ...CI1, ropa: "#c8b078", ropaOscura: "#a08a58", sombrero: "gorra", colorSombrero: "#a08a58" }, { cara: f > a ? "susto" : "normal", mira: 0.8, salto: golpeado(f, a), manoB: { x: 100, y: -290 } }, Ln)}<Halo x={400} y={1120} r={260} semilla={7} color="255,230,150" /><Txt f={f} a={a} y={430} tam={150} color="#f2d040">¡TE PILLÉ!</Txt></>); });
const Ciento = plano("selva", [0.5, 0.45, 1.35, 0.5, 0.45, 1.55], ({ f, E }) => (<><Suelto x={540} y={880} s={1.2 * pop(f, 0)} giro={-3}><G><rect x={-330} y={-250} width={660} height={540} rx={10} fill="#fbf6e6" /><rect x={-295} y={-215} width={590} height={400} fill="#16324a" /></G></Suelto><Orq x={740} y={760} s={0.55} largo={420} /><Pol x={420} y={770} s={0.8} f={6} lengua={150} /><Txt f={f} a={E("ciento") - 3} y={430} tam={170} color={ROJO}>130 AÑOS</Txt><div style={{ position: "absolute", inset: "-200px", background: "#fff", opacity: 1 - suave(f, 2, 14) }} /></>), { desenfoque: 6 });

const b = "barrido" as const;
export const IDEA: IdeaDef = conMarca({
  id: "ys175", fondos: ["invernadero", "estudio", "museo", "selva"], musica: "mischief-maker.mp3",
  planos: [
    { C: hacerFlor(false), empieza: null, entrada: "nada" }, { C: Mirando, empieza: "mirando", entrada: b }, { C: Ingla, empieza: "Inglaterra", entrada: b }, { C: Presenta, empieza: "A Charles", entrada: b }, { C: LaCaja, empieza: "le llega", entrada: b }, { C: Estrella, empieza: "Parece", entrada: b }, { C: Cuelga, empieza: "y le cuelga", entrada: b },
    { C: Mide, empieza: "Darwin saca", entrada: b }, { C: Nectar, empieza: "Y el néctar", entrada: b }, { C: Quien, empieza: "Quién puede", entrada: b }, { C: Suelta, empieza: "Y suelta", entrada: b }, { C: Dibujo, empieza: "existe", entrada: b }, { C: Expertos, empieza: "Algunos", entrada: b }, { C: Vacios, empieza: "nadie ha", entrada: b },
    { C: Diez, empieza: "Pasan diez", entrada: b }, { C: Veinte, empieza: "Pasan veinte", entrada: b }, { C: Silla, empieza: "Darwin muere", entrada: "fundido" }, { C: En1903, empieza: "Hasta que", entrada: "fundido" }, { C: Presentan, empieza: "presentan", entrada: b }, { C: Rollo, empieza: "con algo", entrada: b }, { C: Estiran, empieza: "Lo estiran", entrada: b }, { C: Lengua, empieza: "y es la", entrada: b },
    { C: Nadie, empieza: "Pero esto", entrada: b }, { C: Corto, empieza: "Si el", entrada: b }, { C: Largo, empieza: "Como es", entrada: b }, { C: Lleva, empieza: "y se lo", entrada: b }, { C: Juntas, empieza: "Así flor", entrada: b }, { C: Pillarla, empieza: "Y pillarla", entrada: "fundido" }, { C: Ciento, empieza: "costó", entrada: "nada" }, { C: hacerFlor(true), empieza: "Tú habrías", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "pop.wav", en: "adivinó" }, { archivo: "whoosh2.wav", en: "mirando", vol: 0.6 }, { archivo: "ding.wav", en: "Inglaterra", vol: 0.6 }, { archivo: "tok.wav", en: "Charles" }, { archivo: "pop.wav", en: "orquídea" }, { archivo: "ding.wav", en: "estrella" }, { archivo: "whoosh.wav", en: "cuelga" }, { archivo: "golpe.wav", en: "treinta" }, { archivo: "chapuzon.wav", en: "néctar", vol: 0.35, corta: 22 }, { archivo: "tictac.wav", en: "Quién", vol: 0.5, corta: 36 }, { archivo: "ding.wav", en: "locura" }, { archivo: "whoosh2.wav", en: "larga", vol: 0.6 }, { archivo: "aplausos.wav", en: "ríen", vol: 0.25, corta: 26 }, { archivo: "balon.wav", en: "bicho", vol: 0.6 },
    { archivo: "tok.wav", en: "diez" }, { archivo: "tok.wav", en: "veinte" }, { archivo: "golpe.wav", en: "Nada" }, { archivo: "tictac.wav", en: "muere", vol: 0.3, corta: 40 }, { archivo: "tok.wav", en: "tres" }, { archivo: "ding.wav", en: "presentan" }, { archivo: "pop.wav", en: "enrollado" }, { archivo: "whoosh.wav", en: "estiran" }, { archivo: "impacto.wav", en: "lengua", vez: 1, vol: 0.7 }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "pop.wav", en: "corto" }, { archivo: "golpe.wav", en: "pegar" }, { archivo: "monedas.wav", en: "puesto", vol: 0.4 }, { archivo: "whoosh2.wav", en: "alargando", vol: 0.6 }, { archivo: "impacto.wav", en: "masa", vol: 0.5 }, { archivo: "silbato.wav", en: "ciento", vol: 0.2, corta: 18 },
  ],
}, DAR, { bucle: "Tú habrías" });
