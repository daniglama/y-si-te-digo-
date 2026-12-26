// Short 172 · Santorio Santorio y su silla-balanza (Ars de statica medicina, 1614). Fuentes: PMC5993855; arXiv 1702.05211; StatPearls.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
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
const SANT: Personaje = { ropa: "#8a2a3a", ropaOscura: "#681c2a", botones: "#e8c850", bufanda: "#f4f0e4", sombrero: "ninguno", pelo: "#5a4030", bigote: "#5a4030", zapatos: "#2a1a10", fijo: true };
const SANTV: Personaje = { ...SANT, pelo: "#e4e4e4", bigote: "#e4e4e4" };
const DORMILON: Personaje = { ...SANT, ropa: "#e8e4f4", ropaOscura: "#c8c0dc", botones: null, bufanda: null, sombrero: "gorro", colorSombrero: "#4a6ab0" };
const VISITA: Personaje = { ropa: "#2f6a5a", ropaOscura: "#1f4c40", botones: "#e8d8a8", sombrero: "bombin", colorSombrero: "#4a2a5a", pelo: "#a8602a", bigote: "#a8602a", zapatos: "#1a1a1a", fijo: true };
const DAMA: Personaje = { ropa: "#c89a2a", ropaOscura: "#a07818", botones: "#fff", sombrero: "ninguno", pelo: "#3a2018", moño: true, vestido: "#c89a2a", fijo: true };
const HOY: Personaje = { ropa: "#2f7ae8", ropaOscura: "#205cb4", botones: null, sombrero: "ninguno", pelo: "#2a1a14", zapatos: "#f4f4f4", fijo: true };
const Li = LUZ_INTERIOR;

const Pollo: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><ellipse cy={34} rx={120} ry={24} fill="#e8e8ee" /><path d="M -80 20 Q -90 -70 0 -74 Q 90 -70 84 20 Z" fill="#d88a3a" /><path d="M 60 -10 Q 110 -50 130 -30 Q 120 0 70 14 Z" fill="#c4742a" /><circle cx={138} cy={-34} r={13} fill="#fff" /><path d="M -50 -40 Q -20 -60 10 -56" stroke="#ffd28a" fill="none" /></G></Suelto>;
const Jarra: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 56 -60 Q 124 -50 60 40" fill="none" strokeWidth={26} /><path d="M 56 -60 Q 124 -50 60 40" fill="none" stroke="#b86a3a" strokeWidth={11} /><path d="M -44 -110 H 50 L 40 -70 Q 90 0 56 80 H -56 Q -90 0 -36 -70 Z" fill="#b86a3a" /><path d="M -64 0 Q 0 24 66 0" stroke="#f4e0b0" fill="none" /><ellipse cx={3} cy={-110} rx={47} ry={13} fill="#7a1f3b" /></G></Suelto>;
const Orinal: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 96 -30 Q 170 -20 92 40" fill="none" strokeWidth={28} /><path d="M 96 -30 Q 170 -20 92 40" fill="none" stroke="#f4f4f8" strokeWidth={12} /><path d="M -110 -50 Q -110 80 -50 84 H 50 Q 110 80 110 -50 Z" fill="#f4f4f8" /><ellipse cy={-50} rx={122} ry={26} fill="#d8dce8" /><ellipse cy={-48} rx={92} ry={15} fill="#e8d050" strokeWidth={5} /><path d="M -56 20 Q 0 44 56 20" stroke="#4a7ac8" fill="none" /></G></Suelto>;
/** Balanza romana: brazo con pesa; el gancho cuelga en (0,0) relativo. */
const Romana: D<{ peso?: number; ancho?: number }> = ({ x, y, s = 1, giro = 0, peso = 0.5, ancho = 420 }) => <Suelto x={x} y={y} s={s}><G><path d="M 0 -40 V -420" strokeWidth={16} /><g transform={`rotate(${giro})`}><rect x={-150} y={-16} width={150 + ancho} height={32} rx={10} fill="#c89a3a" />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M ${50 + i * ((ancho - 60) / 11)} -14 V 4`} strokeWidth={5} />)}<circle r={34} fill="#e8c860" /><g transform={`translate(${60 + peso * (ancho - 90)} 0) rotate(${-giro})`}><path d="M 0 0 V 60" /><path d="M -46 60 H 46 L 60 150 H -60 Z" fill="#6a727a" /></g></g></G></Suelto>;
/** Silla colgada con su ocupante. (x,y) = asiento. */
const Silla: React.FC<{ x: number; y: number; e?: number; f: number; id: string; p?: Personaje; pose: Pose; mesa?: React.ReactNode; amp?: number; luz?: Luz; largo?: number }> = ({ x, y, e = 1.3, f, id, p = SANT, pose, mesa, amp = 1.6, luz = Li, largo = 900 }) => <div style={{ position: "absolute", inset: 0, transform: `rotate(${Math.sin(f / 13) * amp}deg)`, transformOrigin: `${x}px ${y - largo}px` }}>
  <Suelto x={x} y={y} s={e}><G><path d={`M -120 -20 L 0 ${-largo / e} L 120 -20`} fill="none" strokeWidth={15} /><path d={`M -120 -20 L 0 ${-largo / e} L 120 -20`} fill="none" stroke="#d8b070" strokeWidth={6} /><path d="M -112 0 V -230 Q 0 -300 112 -230 V 0 Z" fill="#7a4e28" /><path d="M -84 -10 V -210 Q 0 -260 84 -210 V -10 Z" fill="#b84a4a" strokeWidth={6} /></G></Suelto>
  {P(id, x, y + 74 * e, e, p, pose, luz)}
  <Suelto x={x} y={y} s={e}><G><rect x={-136} y={-34} width={272} height={42} rx={12} fill="#a87038" /><path d="M -112 8 V 56 M 112 8 V 56" strokeWidth={22} /></G></Suelto>{mesa}</div>;
const Tabla: D<{ children?: React.ReactNode }> = ({ x, y, s = 1, children }) => <><Suelto x={x} y={y} s={s}><G><path d="M -230 14 L -260 330 M 230 14 L 260 330" strokeWidth={30} /><path d="M -230 14 L -260 330 M 230 14 L 260 330" stroke="#7a4e28" strokeWidth={13} /><path d="M -270 -18 H 270 V 34 Q 0 74 -270 34 Z" fill="#f4eee0" /></G></Suelto>{children}</>;
const Vapor: React.FC<{ x: number; y: number; f: number; n?: number; r?: number; alto?: number }> = ({ x, y, f, n = 9, r = 200, alto = 420 }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{Array.from({ length: n }, (_, i) => { const t = ((f * 1.1 + i * 13) % 46) / 46; return <path key={i} transform={`translate(${x - r + (2 * r * ((i * 5) % n)) / (n - 1) + Math.sin(f / 7 + i) * 14} ${y - t * alto}) scale(${0.7 + t * 0.7})`} d="M 0 60 q -26 -30 0 -60 t 0 -60" stroke="#e8f8ff" strokeWidth={17} fill="none" strokeLinecap="round" opacity={Math.sin(t * Math.PI) * 0.85} />; })}</svg>;

// 1 y último: Santorio cena en la silla colgada.
const hacerCena = (vuelta: boolean) => plano("estudio", [0.5, 0.52, 1.1, 0.5, 0.53, 1.2], ({ f, dur }) => { const g = vuelta ? dur - 1 - f : f; return (<>
  <Romana x={540} y={560} s={0.85} giro={Math.sin(g / 13) * 3} peso={0.6} />
  <Silla id="s1" x={540} y={1120} e={1.35} f={g} largo={540} pose={{ cara: "feliz", manoA: { x: -96, y: -160 }, manoB: { x: 110, y: -220 + Math.sin(g / 4) * 26 }, enMano: <g {...Trazo}><path d="M 0 10 V -60 M -16 -84 V -60 H 16 V -84 M 0 -84 V -60" fill="none" strokeWidth={8} /></g>, parpadeo: 40 }} mesa={<Tabla x={540} y={1130} s={0.92}><Pollo x={490} y={1086} s={0.85} /><Jarra x={690} y={1066} s={0.62} /></Tabla>} />
</>); }, { vuelta, mano: 0 });
const Clonc = plano("estudio", [0.45, 0.4, 1.4, 0.55, 0.4, 1.6], ({ f, E }) => { const a = E("balanza") - 2; return (<>
  <Romana x={270} y={760} s={1.5} giro={-9 + Math.sin(f / 3) * 5 * (1 - suave(f, 0, 30))} peso={suave(f, 0, a) * 0.8} /><Pow x={760} y={960} t={(f - a) / 12} tam={480} />
  <Suelto x={120} y={1000} s={1}><G><path d="M 0 -240 V 60" strokeWidth={14} /></G></Suelto><Pollo x={150} y={1090} s={1.1} /><Txt f={f} a={a} y={430} tam={150} color="#f2d040">¿LA CENA?</Txt>
</>); }, { desenfoque: 6 });
const Italia = plano("plaza", [0.42, 0.48, 1.1, 0.56, 0.5, 1.26], ({ f, E, pro }) => (<>
  {M("i1", pro, 0.2 + f * 0.003, 0.9, D_S, 0.27, VISITA, { cara: "chulo", andar: f / 3.2 })}{M("i2", pro, 0.82 - f * 0.0028, 0.92, D_S, 0.27, DAMA, { cara: "feliz", andar: f / 3.4 }, LUZ_DIA, true)}
  <Txt f={f} a={0} y={370} tam={190}>ITALIA</Txt><Txt f={f} a={E("cuatrocientos") - 3} y={560} tam={150} color="#f2d040" giro={2}>AÑO 1614</Txt>
</>), { empuje: 0 });
const Presenta = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.52, 1.46], ({ f, dur }) => (<>{primerPlano("s2", f, dur, SANT, { cara: "chulo", parpadeo: 5 }, Li)}<Cartel x={540} y={370} s={pop(f, 0)} fondo="#8a2a3a" color="#fff" tam={62}>SANTORIO SANTORIO</Cartel></>), { desenfoque: 7 });
const Cuelga = plano("estudio", [0.45, 0.5, 1.12, 0.55, 0.5, 1.28], ({ f, dur }) => { const t = suave(f, 0, dur * 0.8); const y = 1280 - t * 330; return (<>
  <Romana x={680} y={430} s={0.8} giro={-4 + t * 8} peso={0.3 + t * 0.4} ancho={330} />
  <Suelto x={680} y={y} s={1.3}><G><path d={`M -120 -20 L 0 ${(430 - y) / 1.3} L 120 -20`} fill="none" strokeWidth={12} /><path d="M -112 0 V -230 Q 0 -300 112 -230 V 0 Z" fill="#7a4e28" /><path d="M -84 -10 V -210 Q 0 -260 84 -210 V -10 Z" fill="#b84a4a" strokeWidth={6} /><rect x={-136} y={-34} width={272} height={42} rx={12} fill="#a87038" /><path d="M -112 8 V 90 M 112 8 V 90" strokeWidth={22} /></G></Suelto>
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d={`M 680 430 L 330 ${900 + Math.sin(f / 2.5) * 50}`} stroke={TINTA} strokeWidth={14} /><path d={`M 680 430 L 330 ${900 + Math.sin(f / 2.5) * 50}`} stroke="#d8b070" strokeWidth={6} /></svg>
  {P("s3", 260, 1500, 1.45, SANT, { cara: "enfadado", mira: 0.6, manoA: { x: 30, y: -350 + Math.sin(f / 2.5) * 30 }, manoB: { x: 50, y: -410 + Math.sin(f / 2.5) * 34 }, gota: (f % 40) / 40 }, Li)}
</>); });
const Come = plano("estudio", [0.5, 0.55, 1.35, 0.5, 0.55, 1.5], ({ f }) => (<><Silla id="s4" x={540} y={1110} e={1.6} f={f} largo={1000} pose={{ cara: "feliz", manoA: { x: -92, y: -165 }, manoB: { x: 96, y: -222 + Math.sin(f / 2.2) * 20 }, enMano: <g {...Trazo} transform="rotate(24) scale(0.85)"><path d="M 0 0 V -40" strokeWidth={16} /><ellipse cy={-70} rx={30} ry={40} fill="#d88a3a" /></g>, habla: true }} mesa={<Tabla x={540} y={1150} s={1.05}><Pollo x={470} y={1100} s={0.9} /></Tabla>} /><Txt f={f} a={2} y={400} tam={170} color="#f2d040">COME</Txt></>), { desenfoque: 4 });
const Trabaja = plano("estudio", [0.55, 0.5, 1.3, 0.47, 0.5, 1.45], ({ f }) => (<><Silla id="s5" x={540} y={1110} e={1.6} f={f} largo={1000} pose={{ cara: "chulo", manoA: { x: -80, y: -150 }, manoB: { x: 70 + Math.sin(f / 2) * 18, y: -165 }, enMano: <g {...Trazo}><path d="M 0 0 Q 30 -80 80 -120 Q 70 -40 0 0 Z" fill="#fff" strokeWidth={6} /></g> }} mesa={<Tabla x={540} y={1150} s={1.05}><Suelto x={520} y={1120} s={1}><G><path d="M 0 0 Q -80 -40 -170 -10 V 30 Q -80 0 0 34 Q 80 0 170 30 V -10 Q 80 -40 0 0 Z" fill="#fbf4e0" /></G></Suelto></Tabla>} /><Txt f={f} a={2} y={400} tam={150} color="#f2d040" giro={4}>TRABAJA</Txt></>), { desenfoque: 4 });
const Duerme = plano("alcoba", [0.45, 0.5, 1.2, 0.54, 0.5, 1.36], ({ f }) => (<><Silla id="s6" x={540} y={1130} e={1.6} f={f} largo={1000} amp={3} p={DORMILON} luz={LUZ_LUNA} pose={{ cara: "dormido" }} />{[0, 1, 2].map((i) => <TextoEscena key={i} x={730 + i * 80} y={720 - i * 100 - (f % 20)} tam={90 + i * 26} color="#fff">Z</TextoEscena>)}<Txt f={f} a={2} y={370} x={440} tam={150} color="#8cc0ff">DUERME</Txt></>), { desenfoque: 3 });
const antes = (id: string, txt: string, peso: number, gordo: boolean, color: string) => plano("estudio", gordo ? [0.55, 0.45, 1.3, 0.47, 0.47, 1.45] : [0.45, 0.45, 1.2, 0.53, 0.47, 1.34], ({ f }) => (<>
  <Romana x={420} y={640} s={0.95} giro={gordo ? -6 : 4} peso={peso} /><Silla id={id} x={400} y={1190} e={1.35} f={f} largo={560} pose={{ cara: gordo ? "feliz" : "triste", manoA: { x: -50, y: -150 }, manoB: { x: 50, y: -150 } }} mesa={gordo ? <Suelto x={400} y={1070} s={1.05 * pop(f, 0)}><ellipse rx={104} ry={82} fill="#8a2a3a" stroke={TINTA} strokeWidth={9} /><circle cx={0} cy={-20} r={8} fill="#e8c850" stroke={TINTA} strokeWidth={4} /><circle cx={0} cy={26} r={8} fill="#e8c850" stroke={TINTA} strokeWidth={4} /></Suelto> : undefined} />
  <Pollo x={820} y={1190} s={gordo ? 0.001 : 1.1} />{gordo && <Suelto x={820} y={1210} s={1.1}><G><ellipse cy={20} rx={120} ry={26} fill="#e8e8ee" /><path d="M -50 6 H 40 M -30 -14 V 20 M -4 -18 V 22 M 22 -14 V 20" stroke="#fff" strokeWidth={12} /></G></Suelto>}<Cartel x={620} y={380} s={pop(f, 2)} color={color} tam={100}>{txt}</Cartel>
</>), { desenfoque: 3 });
const cosa = (txt: string, dibuja: (f: number) => React.ReactNode, lado: number, color = "#f2d040") => plano("estudio", [0.5 - lado * 0.05, 0.45, 1.35, 0.5 + lado * 0.05, 0.45, 1.52], ({ f }) => { const b = Math.sin(f / 4) * 14 * (1 - suave(f, 0, 30)); return (<>
  <Romana x={540} y={620} s={1.1} giro={b} peso={0.35} ancho={400} /><Suelto x={540} y={1080 + b * 3} s={1.2}><G><path d="M -200 0 L 0 -370 L 200 0" fill="none" /><path d="M -230 0 H 230 Q 190 90 0 90 Q -190 90 -230 0 Z" fill="#c89a3a" /></G></Suelto><div style={{ position: "absolute", inset: 0, transform: `translateY(${b * 3}px)` }}>{dibuja(f)}</div>
  <Txt f={f} a={0} y={390} tam={140} color={color}>{txt}</Txt></>); }, { desenfoque: 5 });
const PesaPollo = cosa("EL POLLO", () => <Pollo x={530} y={1030} s={1.6} />, 1);
const PesaVino = cosa("EL VINO", () => <Jarra x={530} y={985} s={1.35} />, -1);
const PesaOrinal = cosa("¡PUAJ!", (f) => <><Orinal x={530} y={980} s={1.4} /><Vapor x={530} y={880} f={f} n={5} r={110} alto={200} /></>, 1, "#a8d838");
const Visitas = plano("estudio", [0.45, 0.5, 1.12, 0.54, 0.52, 1.26], ({ f }) => (<>
  <Silla id="s7" x={250} y={1080} e={1.15} f={f} largo={900} pose={{ cara: "feliz", mira: 0.6, manoB: { x: 130, y: -290 + Math.sin(f / 3) * 30 } }} />
  {P("v1", 650, 1490, 1.35, VISITA, { cara: "susto", mira: 0.7, salto: golpeado(f, 4, 12) }, Li, true)}{P("v2", 900, 1500, 1.3, DAMA, { cara: "susto", mira: 0.7, manoA: { x: -30, y: -250 }, salto: golpeado(f, 8, 12) }, Li, true)}
  <Txt f={f} a={5} x={780} y={620} tam={170} color={ROJO}>¿¿??</Txt>
</>));
const Doctor = plano("estudio", [0.5, 0.5, 1.35, 0.5, 0.5, 1.5], ({ f, dur, E }) => (<>{primerPlano("v3", f, dur, VISITA, { cara: "susto", habla: true, gota: (f % 40) / 40 }, Li)}<Cartel x={540} y={390} s={pop(f, E("encuentra") - 4)} fondo="#fff" tam={74}>¿SE ENCUENTRA BIEN?</Cartel></>), { desenfoque: 8 });
const Meses = plano("alcoba", [0.5, 0.45, 1.15, 0.5, 0.47, 1.32], ({ f, dur, E }) => { const v = f > E("años", 1) - 4; return (<>
  <Silla id="s8" x={540} y={1130} e={1.5} f={f * 2} largo={1000} p={v ? SANTV : SANT} luz={LUZ_LUNA} pose={{ cara: v ? "triste" : "normal", manoA: { x: -80, y: -150 }, manoB: { x: 80, y: -150 } }} />
  {Array.from({ length: 9 }, (_, i) => { const t = ((f * 1.3 + i * 9) % 50) / 50; return <Suelto key={i} x={-80 + t * 1250} y={520 + ((i * 173) % 640) + Math.sin(t * 9 + i) * 50} s={0.8} giro={t * 300 + i * 30}><G><rect x={-52} y={-60} width={104} height={120} rx={6} fill="#fbf6e6" /><rect x={-52} y={-60} width={104} height={32} fill={ROJO} /><path d="M -30 0 H 30 M -30 28 H 20" strokeWidth={6} /></G></Suelto>; })}
  <Txt f={f} a={v ? E("años", 1) - 4 : 0} y={380} tam={150} color="#f2d040">{v ? "AÑOS" : "MESES"}</Txt></>); });
const Cuentas = plano("estudio", [0.55, 0.48, 1.25, 0.47, 0.5, 1.4], ({ f, E }) => (<>
  <Suelto x={640} y={690} s={1}><G><rect x={-370} y={-250} width={740} height={500} rx={12} fill="#2f4a3c" stroke="#7a4e28" strokeWidth={30} /></G></Suelto><TextoEscena x={640} y={590} tam={150} letra="tiza" giro={-3}>8 - 3 = ?</TextoEscena><TextoEscena x={640} y={790} tam={120} letra="tiza" color="#ff9a8a" giro={2} opacidad={suave(f, E("salen") - 3, E("salen") + 3)}>¡no cuadra!</TextoEscena>
  {P("s9", 270, 1520, 1.5, SANTV, { cara: "triste", mira: 0.6, manoB: { x: 70, y: -390 } }, Li)}
</>), { desenfoque: 4 });
const Pesas: React.FC<{ n: number; f: number; x: number; y: number; color: string; paso?: number; col?: number }> = ({ n, f, x, y, color, paso = 3, col = 4 }) => <>{Array.from({ length: n }, (_, i) => <Suelto key={i} x={x + (i % col) * 150} y={y + Math.floor(i / col) * 150} s={0.95 * pop(f, 2 + i * paso)}><G><circle cy={-52} r={20} fill="none" strokeWidth={12} /><path d="M -46 -36 H 46 L 62 56 H -62 Z" fill={color} /><text y={34} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill="#fff" stroke="none">1</text></G></Suelto>)}</>;
const Ocho = plano("estudio", [0.45, 0.5, 1.3, 0.55, 0.5, 1.46], ({ f, E }) => (<><Pesas n={8} f={f} x={315} y={740} color="#d8842a" /><Pollo x={360} y={1120} s={1} /><Jarra x={720} y={1090} s={0.9} /><Txt f={f} a={E("ocho") - 3} y={430} tam={150} color="#f2d040">ENTRAN 8</Txt></>), { desenfoque: 7 });
const Tres = plano("alcoba", [0.55, 0.5, 1.3, 0.46, 0.5, 1.46], ({ f, E }) => (<><Orinal x={530} y={1080} s={1.7} /><Pesas n={3} f={f} x={390} y={800} color="#5a7ac8" paso={5} /><Txt f={f} a={E("tres") - 4} y={430} tam={150} color="#8cc0ff">SALEN 3</Txt></>), { desenfoque: 7 });
const Cinco = plano("estudio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.46], ({ f, E }) => { const a = E("desaparecido") - 2; return (<>
  <div style={{ position: "absolute", inset: 0, opacity: 1 - suave(f, a, a + 8), transform: `translateY(${-suave(f, a, a + 8) * 120}px)` }}><Pesas n={5} f={f + 20} x={240} y={760} color={ROJO} paso={1} col={5} /></div>
  <Pow x={540} y={760} t={(f - a) / 14} tam={760} />{P("s10", 540, 1560, 1.4, SANTV, { cara: "susto", manoA: { x: -130, y: -320 }, manoB: { x: 130, y: -320 }, salto: golpeado(f, a) }, Li)}
  <Txt f={f} a={f < a ? 0 : a} y={430} tam={f < a ? 170 : 180} color={ROJO}>{f < a ? "¿Y ESTAS 5?" : "¡PUF!"}</Txt></>); }, { desenfoque: 5 });
const Nadie = plano("alcoba", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => { const a = E("nadie"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />{primerPlano("s11", f, dur, SANTV, { cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }, Li)}</>); }, { desenfoque: 9, bloom: 0.7 });
const Evapora = plano("estudio", [0.5, 0.5, 1.2, 0.5, 0.48, 1.4], ({ f, E }) => (<><Silla id="s12" x={540} y={1130} e={1.6} f={f} largo={1000} p={SANTV} pose={{ cara: "susto", mira: Math.sin(f / 6), manoA: { x: -110, y: -260 }, manoB: { x: 110, y: -260 } }} /><Vapor x={540} y={960} f={f} n={13} r={300} alto={560} /><Txt f={f} a={E("evaporando") - 4} y={380} tam={108} color="#a8e0ff">SE EVAPORABA</Txt></>), { desenfoque: 3 });
const TuTambien = plano("plaza", [0.5, 0.5, 1.3, 0.5, 0.5, 1.5], ({ f, dur, E }) => (<>{primerPlano("t1", f, dur, HOY, { cara: "susto", salto: golpeado(f, 3) })}<Vapor x={540} y={760} f={f} n={9} r={320} alto={380} /><Txt f={f} a={0} y={370} tam={190} color={ROJO}>¡Y TÚ!</Txt></>), { desenfoque: 8 });
const Piel = plano("plaza", [0.5, 0.5, 1.4, 0.5, 0.5, 1.55], ({ f, E }) => (<>
  <Suelto x={540} y={960} s={1}><G><path d="M -700 0 Q -560 -40 -420 0 T -140 0 T 140 0 T 420 0 T 700 0 V 160 H -700 Z" fill="#f7d8bc" /><path d="M -700 130 Q 0 170 700 130 V 1200 H -700 Z" fill="#f0a08a" />{[-330, 0, 330].map((q, i) => <g key={q}><path d={`M ${q} -8 q 24 60 0 110 t 0 110`} fill="none" strokeWidth={26} /><path d={`M ${q} -8 q 24 60 0 110 t 0 110`} fill="none" stroke="#8ad0f4" strokeWidth={12} /><circle cx={q} cy={250} r={44} fill="#8ad0f4" /></g>)}</G></Suelto>
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{Array.from({ length: 21 }, (_, i) => { const t = ((f * 1.2 + i * 7) % 40) / 40; return <circle key={i} cx={210 + (i % 3) * 330 + Math.sin(i * 3 + t * 5) * 60} cy={940 - t * 420} r={15 * (1 - t * 0.5)} fill="#a8e4ff" stroke={TINTA} strokeWidth={5} opacity={1 - t} />; })}</svg>
  <Cartel x={540} y={390} s={pop(f, E("agua") - 3)} color="#2a7ab8" tam={92}>TU PIEL</Cartel></>), { desenfoque: 7 });
const Respira = plano("alcoba", [0.45, 0.45, 1.25, 0.55, 0.47, 1.4], ({ f }) => { const c = (f % 36) / 36; return (<>
  {P("t2", 330, 1520, 1.9, HOY, { cara: "normal", mira: 0.8, habla: true, salto: Math.max(0, Math.sin(c * 6.28)) * 0.7 }, LUZ_LUNA)}
  {[0, 1, 2, 3, 4].map((i) => { const t = (c + i * 0.14) % 1; return <div key={i} style={{ position: "absolute", left: 480 + t * 420, top: 900 - t * 90 + (i % 2) * 50, width: 130 + t * 190, height: 110 + t * 130, borderRadius: "50%", background: "rgba(235,248,255,0.8)", filter: "blur(22px)", opacity: Math.sin(t * Math.PI) }} />; })}
  <Txt f={f} a={3} y={390} tam={150} color="#a8e0ff">¡FUUU!</Txt></>); }, { desenfoque: 4 });
const Espejo = plano("alcoba", [0.5, 0.45, 1.3, 0.5, 0.45, 1.45], ({ f, E }) => { const a = E("Eso") - 2; const k = suave(f, a, a + 8); return (<>
  <Suelto x={540} y={850} s={1}><G><ellipse rx={330} ry={420} fill="#c89a3a" strokeWidth={14} /><ellipse rx={286} ry={374} fill="#7a9ab8" /></G></Suelto>
  <div style={{ position: "absolute", left: 254, top: 476, width: 572, height: 748, borderRadius: "50%", overflow: "hidden" }}><div style={{ position: "absolute", left: 60, top: 120, width: 450, height: 480, borderRadius: "50%", background: "rgba(240,250,255,0.88)", filter: "blur(34px)", transform: `scale(${0.6 + suave(f, 0, 20) * 0.6})` }} /></div>
  <Suelto x={540} y={850} s={k * 1.5}><g stroke="#4a6a88" strokeWidth={16} strokeLinecap="round" fill="none"><circle r={120} /><path d="M -42 -30 V -10 M 42 -30 V -10 M -50 34 Q 0 84 50 34" /></g></Suelto>
  <Txt f={f} a={a} y={370} tam={150} color="#f2d040">¡ERES TÚ!</Txt></>); }, { desenfoque: 5 });
const Botella = plano("plaza", [0.45, 0.5, 1.3, 0.54, 0.5, 1.45], ({ f, E, dur }) => { const k = suave(f, 2, dur * 0.7); return (<>
  <Suelto x={360} y={920} s={1.35}><G><clipPath id="bot"><path d="M -40 -250 H 40 V -190 Q 100 -150 100 -80 V 200 Q 100 230 70 230 H -70 Q -100 230 -100 200 V -80 Q -100 -150 -40 -190 Z" /></clipPath><path d="M -40 -250 H 40 V -190 Q 100 -150 100 -80 V 200 Q 100 230 70 230 H -70 Q -100 230 -100 200 V -80 Q -100 -150 -40 -190 Z" fill="rgba(230,246,255,0.75)" /><rect clipPath="url(#bot)" x={-110} y={230 - k * 330} width={220} height={340} fill="#4ab0ec" /><rect x={-48} y={-290} width={96} height={44} rx={8} fill={ROJO} /></G></Suelto>
  {P("t3", 780, 1500, 1.35, HOY, { cara: "susto", mira: 0.8, manoB: { x: 110, y: -300 } }, LUZ_DIA, true)}<Txt f={f} a={E("medio") - 3} y={400} tam={118} color="#8ad8ff">+0,5 LITROS</Txt></>); }, { desenfoque: 4 });
const Manana = plano("alcoba", [0.55, 0.5, 1.2, 0.46, 0.5, 1.36], ({ f, E }) => { const a = E("acostarte") - 14; return (<>
  {P("t4", 540, 1330, 1.55, HOY, { cara: "feliz", manoA: { x: -120, y: -390 }, manoB: { x: 120, y: -390 } }, LUZ_ATARDECER)}
  <Suelto x={540} y={1220} s={1.3}><G><path d="M -170 0 H 170 L 200 70 H -200 Z" fill="#f4f4f8" /></G></Suelto>
  <Cartel x={280} y={440} s={pop(f, 3)} fondo="#26305a" color="#fff" tam={64}>NOCHE<br />70,5 kg</Cartel><Cartel x={800} y={440} s={pop(f, 14)} fondo="#ffd86a" tam={64} giro={3}>MAÑANA<br />70,1 kg</Cartel>
</>); }, { desenfoque: 3 });
const Treinta = plano("estudio", [0.5, 0.48, 1.15, 0.5, 0.5, 1.3], ({ f, E }) => (<><Halo x={540} y={900} r={480} semilla={6} />{P("s13", 540, 1500, 1.6, SANTV, { cara: "feliz", manoB: { x: 120, y: -230 }, manoA: { x: -120, y: -380 }, enMano: <g {...Trazo}><rect x={-20} y={-110} width={120} height={150} rx={8} fill="#7a2a1a" /><text x={40} y={-24} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#f2d040" stroke="none">1614</text></g> }, Li)}<Txt f={f} a={E("treinta") - 3} y={390} tam={170} color="#f2d040">30 AÑOS</Txt></>));

export const IDEA: IdeaDef = conMarca({
  id: "ys172", fondos: ["estudio", "alcoba", "plaza"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: hacerCena(false), empieza: null, entrada: "nada" }, { C: Clonc, empieza: "cenaba", entrada: "barrido" }, { C: Italia, empieza: "Italia", entrada: "barrido" }, { C: Presenta, empieza: "Santorio", entrada: "barrido" }, { C: Cuelga, empieza: "cuelga", entrada: "barrido" },
    { C: Come, empieza: "Y ahí come", entrada: "barrido" }, { C: Trabaja, empieza: "Ahí trabaja", entrada: "barrido" }, { C: Duerme, empieza: "Y ahí duerme", entrada: "fundido" }, { C: antes("a1", "ANTES", 0.35, false, TINTA), empieza: "Se pesa", entrada: "barrido" }, { C: antes("a2", "DESPUÉS", 0.8, true, ROJO), empieza: "y se pesa", entrada: "barrido" },
    { C: PesaPollo, empieza: "Pesa el", entrada: "barrido" }, { C: PesaVino, empieza: "pesa el vino", entrada: "barrido" }, { C: PesaOrinal, empieza: "y pesa hasta", entrada: "barrido" }, { C: Visitas, empieza: "Imagínate", entrada: "barrido" }, { C: Doctor, empieza: "doctor", entrada: "barrido" },
    { C: Meses, empieza: "Pasan", entrada: "fundido" }, { C: Cuentas, empieza: "Y las cuentas", entrada: "barrido" }, { C: Ocho, empieza: "Entran", entrada: "barrido" }, { C: Tres, empieza: "y al orinal", entrada: "barrido" }, { C: Cinco, empieza: "Y las otras", entrada: "barrido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" }, { C: Evapora, empieza: "Santorio se", entrada: "barrido" }, { C: TuTambien, empieza: "Y tú también", entrada: "barrido" }, { C: Piel, empieza: "Tu piel", entrada: "barrido" }, { C: Respira, empieza: "Y cada", entrada: "barrido" }, { C: Espejo, empieza: "Ves el", entrada: "barrido" },
    { C: Botella, empieza: "Más de", entrada: "barrido" }, { C: Manana, empieza: "Por eso", entrada: "barrido" }, { C: Treinta, empieza: "Santorio lo", entrada: "barrido" }, { C: hacerCena(true), empieza: "Tú aguantarías", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "médico" }, { archivo: "golpe.wav", en: "balanza" }, { archivo: "ding.wav", en: "Italia" }, { archivo: "ding.wav", en: "Santorio" }, { archivo: "paso_1.wav", en: "cuelga" }, { archivo: "pop.wav", en: "come" }, { archivo: "tok.wav", en: "trabaja" }, { archivo: "balon.wav", en: "duerme", vol: 0.4 }, { archivo: "ding.wav", en: "antes" }, { archivo: "pop.wav", en: "después" },
    { archivo: "tok.wav", en: "pollo" }, { archivo: "tok.wav", en: "vino" }, { archivo: "chapuzon.wav", en: "orinal", vol: 0.4, corta: 24 }, { archivo: "golpe.wav", en: "visitas" }, { archivo: "silbato.wav", en: "bien", vol: 0.25, corta: 20 }, { archivo: "tictac.wav", en: "Pasan", corta: 60 }, { archivo: "balon.wav", en: "salen", vol: 0.5 }, { archivo: "monedas.wav", en: "ocho", vol: 0.6 }, { archivo: "golpe.wav", en: "tres" }, { archivo: "impacto.wav", en: "desaparecido" },
    { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "whoosh2.wav", en: "evaporando", vol: 0.6 }, { archivo: "impacto.wav", en: "también", vol: 0.6 }, { archivo: "pop.wav", en: "agua" }, { archivo: "whoosh2.wav", en: "respiras", vol: 0.6 }, { archivo: "ding.wav", en: "eras" }, { archivo: "chapuzon.wav", en: "medio", vol: 0.4, corta: 30 }, { archivo: "despertador.wav", en: "levantas", vol: 0.25, corta: 22 }, { archivo: "aplausos.wav", en: "treinta", vol: 0.4, corta: 40 },
  ],
}, SANT, { bucle: "Tú aguantarías" });
