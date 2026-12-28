// Short 177 · El barómetro del Día D (Blacksod, 3-6 de junio de 1944). Fuentes: IWM; RMetS; National Archives; RTÉ; Smithsonian.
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
const MAU: Personaje = { ropa: "#3f8a5a", ropaOscura: "#2c6843", botones: "#f2e8c8", sombrero: "ninguno", pelo: "#a8502a", moño: true, vestido: "#2f6a86", zapatos: "#3a2414", fijo: true };
const MAUV: Personaje = { ...MAU, ropa: "#8a5a8a", ropaOscura: "#6a406a", vestido: "#5a4a6a", pelo: "#7a4a34" };
const SRA: Personaje = { ropa: "#6a7048", ropaOscura: "#4e5434", botones: "#e8d060", sombrero: "gorra", colorSombrero: "#4e5434", pelo: "#d8b060", vestido: "#5a6040", zapatos: "#222", fijo: true };
const AM1: Personaje = { ropa: "#9a8a5a", ropaOscura: "#786a42", botones: "#f2d060", sombrero: "gorra", colorSombrero: "#786a42", pelo: "#5a3a20", zapatos: "#3a2414", fijo: true };
const AM2: Personaje = { ...AM1, ropa: "#8a8260", sombrero: "ninguno", pelo: "#2a2018", bigote: "#2a2018" };
const STA: Personaje = { ropa: "#5a7090", ropaOscura: "#43566f", botones: "#e8d8a8", sombrero: "ninguno", pelo: "#6a4a2a", bigote: "#6a4a2a", zapatos: "#111", fijo: true };
const EIS: Personaje = { ropa: "#7a7048", ropaOscura: "#5c5434", botones: "#f2d060", sombrero: "gorra", colorSombrero: "#5c5434", pelo: "#d8d0c0", zapatos: "#2a1a10", fijo: true };

/** Barómetro de pared. ang: -120 (tormenta) … 120 (buen tiempo). */
const Baro: D<{ ang: number }> = ({ x, y, s = 1, giro = 0, ang }) => <Suelto x={x} y={y} s={s} giro={giro}><G>
  <circle r={270} fill="#7a4524" /><circle r={228} fill="#d8a848" /><circle r={200} fill="#fbf4e0" />
  <path d="M -98 -170 A 196 196 0 0 0 -170 98 L 0 0 Z" fill="#8aa8c8" strokeWidth={4} /><path d="M 98 -170 A 196 196 0 0 1 170 98 L 0 0 Z" fill="#ffe08a" strokeWidth={4} />
  {Array.from({ length: 13 }, (_, i) => <path key={i} d="M 0 -192 V -164" strokeWidth={i % 3 ? 5 : 10} transform={`rotate(${-120 + i * 20})`} />)}
  <g transform="translate(-112 -10) scale(0.62)"><path d="M -46 18 Q -60 -20 -24 -26 Q 0 -60 32 -30 Q 66 -26 52 18 Z" fill="#fff" /><path d="M -24 36 L -36 64 M 6 36 L -6 64 M 36 36 L 24 64" stroke="#2a5a9a" /></g>
  <g transform="translate(112 -10) scale(0.62)"><circle r={28} fill="#ffb82a" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M 0 -40 V -58" transform={`rotate(${i * 45})`} />)}</g>
  <g transform={`rotate(${ang})`}><path d="M -15 44 L 0 -168 L 15 44 Z" fill={ROJO} strokeWidth={6} /></g><circle r={26} fill="#d8a848" /></G></Suelto>;
const Tel: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -170 120 Q -150 -20 -80 -50 H 80 Q 150 -20 170 120 Z" fill="#2a2a34" /><circle cy={40} r={66} fill="#e8dcc0" />{Array.from({ length: 9 }, (_, i) => <circle key={i} cy={-4} r={9} fill={TINTA} strokeWidth={2} transform={`translate(0 40) rotate(${i * 36 - 140})`} />)}<circle cy={40} r={20} fill="#2a2a34" /><path d="M -200 -60 Q -210 -140 -130 -140 H 130 Q 210 -140 200 -60 H 110 Q 110 -96 80 -96 H -80 Q -110 -96 -110 -60 Z" fill="#3a3a48" /></G></Suelto>;
const Barco: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -220 0 H 230 L 180 74 H -180 Z" fill="#6a7684" /><path d="M -110 0 V -60 H 80 V 0 Z" fill="#8a96a4" /><path d="M -50 -60 V -110 H 30 V -60 Z" fill="#9aa8b4" /><path d="M 60 -60 V -130 H 100 V -30" fill="#5a6470" /><path d="M -10 -110 V -180" /><path d="M -160 0 V -24 L -210 -44" strokeWidth={14} />{[-60, -10, 40].map((q) => <circle key={q} cx={q} cy={34} r={11} fill="#d8ecf6" strokeWidth={5} />)}</G></Suelto>;
const Olas: React.FC<{ f: number; y: number; alto?: number; color?: string; op?: number }> = ({ f, y, alto = 24, color = "#2f6a94", op = 1 }) => { const onda = (yy: number, h: number, v: number) => `M -200 ${yy} ${Array.from({ length: 12 }, (_, i) => { const x = -200 + i * 130; return `Q ${x + 65} ${yy - h * (1 + Math.sin(f / v + i * 1.7))} ${x + 130} ${yy + Math.sin(f / (v + 2) + i) * h * 0.4}`; }).join(" ")}`; return <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d={`${onda(y, alto, 7)} V 2200 H -200 Z`} fill={color} opacity={op} stroke={TINTA} strokeWidth={8} />{[1, 2, 3, 4, 5].map((k) => <g key={k} transform={`translate(${Math.sin(f / 11 + k * 2) * 40} 0)`}><path d={`${onda(y + 50 + k * k * 24 + k * 40, alto + k * 5, 8 + k)} V 2200 H -200 Z`} fill={k % 2 ? "#0c2c4c" : "#7ac0e4"} opacity={0.2} /><path d={onda(y + 50 + k * k * 24 + k * 40, alto + k * 5, 8 + k)} fill="none" stroke="#e6f6ff" strokeWidth={5 + k} strokeDasharray={`${90 + k * 30} ${130 + k * 20}`} strokeLinecap="round" opacity={0.75} /></g>)}</svg>; };
const Lluvia: React.FC<{ f: number; n?: number }> = ({ f, n = 60 }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{Array.from({ length: n }, (_, i) => { const y = ((f * (44 + (i % 5) * 7) + i * 331) % 2100) - 100; const x = ((i * 197) % 1300) - y * 0.22 + 200; return <path key={i} d={`M ${x} ${y} l -18 80`} stroke="#cfe6ff" strokeWidth={5} opacity={0.6} strokeLinecap="round" />; })}</svg>;
const Nube: D<{ color?: string; rayo?: boolean }> = ({ x, y, s = 1, color = "#5a6478", rayo }) => <Suelto x={x} y={y} s={s}><G>{rayo && <path d="M 0 50 L -50 150 H -8 L -40 250 L 70 120 H 22 L 56 50 Z" fill="#ffe04a" />}<path d="M -200 60 Q -260 -30 -150 -60 Q -110 -160 10 -120 Q 110 -170 160 -70 Q 260 -40 200 60 Z" fill={color} /></G></Suelto>;
const Sol: D<{ f: number }> = ({ x, y, s = 1, f }) => <Suelto x={x} y={y} s={s} giro={f * 1.2}><G>{Array.from({ length: 10 }, (_, i) => <path key={i} d="M -26 -124 L 0 -190 L 26 -124 Z" fill="#ffb82a" transform={`rotate(${i * 36})`} />)}<circle r={110} fill="#ffd84a" /></G></Suelto>;
const Hoja: D<{ mes?: string; dia: string; tacha?: number }> = ({ x, y, s = 1, giro = 0, mes = "JUNIO", dia, tacha = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><rect x={-190} y={-210} width={380} height={430} rx={22} fill="#fffaf0" /><path d="M -190 -188 Q -190 -210 -168 -210 H 168 Q 190 -210 190 -188 V -100 H -190 Z" fill={ROJO} /></G><text y={-132} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={64} fill="#fff">{mes}</text><text y={150} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={dia.length > 2 ? 150 : 270} fill={TINTA}>{dia}</text>{tacha > 0 && <path d={`M -150 -60 L ${-150 + 300 * tacha} ${-60 + 250 * tacha} M 150 -60 L ${150 - 300 * tacha} ${-60 + 250 * tacha}`} stroke={ROJO} strokeWidth={36} strokeLinecap="round" />}</Suelto>;
/** Mapa sencillo: Irlanda, Gran Bretaña y el norte de Francia. */
const Mapa: React.FC<{ s?: number; children?: React.ReactNode }> = ({ s = 1, children }) => <Suelto x={540} y={860} s={s}><G><rect x={-470} y={-400} width={940} height={770} rx={26} fill="#6fb4d8" />
  <path d="M -330 -130 Q -290 -190 -230 -170 Q -170 -160 -180 -100 Q -150 -40 -180 20 Q -230 70 -300 60 Q -350 50 -330 0 Q -370 -40 -330 -130 Z" fill="#5aa85a" />
  <path d="M -80 -340 Q -20 -380 40 -350 Q 20 -300 70 -280 Q 60 -220 100 -170 Q 130 -110 160 -60 Q 230 -60 220 0 Q 200 60 210 90 Q 120 110 40 100 Q -40 130 -110 140 Q -60 90 -10 80 Q -80 70 -100 40 Q -50 10 -60 -40 Q -20 -60 -30 -120 Q -70 -150 -60 -200 Q -120 -260 -80 -340 Z" fill="#8ac070" />
  <path d="M -200 370 Q -210 290 -110 300 Q -40 310 -30 250 Q 0 240 20 280 Q 90 290 130 250 Q 200 220 250 170 Q 330 170 470 120 V 344 Q 470 370 444 370 Z" fill="#e0c070" /></G>
  {children}</Suelto>;
const Rot: React.FC<{ x: number; y: number; t?: number; c?: string; children: string }> = ({ x, y, t = 42, c = "#fff", children }) => <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={t} fill={c} stroke={TINTA} strokeWidth={9} paintOrder="stroke fill" strokeLinejoin="round">{children}</text>;
const Borrasca: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-f * 5})`}><path d="M 0 0 Q 50 -10 40 -56 Q 10 -110 -56 -80 Q -120 -30 -90 50 M 0 0 Q -50 10 -40 56 Q -10 110 56 80 Q 120 30 90 -50" fill="none" stroke={TINTA} strokeWidth={40} strokeLinecap="round" /><path d="M 0 0 Q 50 -10 40 -56 Q 10 -110 -56 -80 Q -120 -30 -90 50 M 0 0 Q -50 10 -40 56 Q -10 110 56 80 Q 120 30 90 -50" fill="none" stroke="#e8eef8" strokeWidth={24} strokeLinecap="round" /></g>;
const Flecha: React.FC<{ d: string; k: number; color?: string; punta: [number, number, number] }> = ({ d, k, color = ROJO, punta }) => <g fill="none" strokeLinecap="round"><path d={d} pathLength={1} strokeDasharray={`${k} 2`} stroke={TINTA} strokeWidth={34} opacity={k > 0.02 ? 1 : 0} /><path d={d} pathLength={1} strokeDasharray={`${k} 2`} stroke={color} strokeWidth={20} opacity={k > 0.02 ? 1 : 0} />{k > 0.9 && <path d="M -34 -40 L 34 0 L -34 40 Z" fill={color} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" transform={`translate(${punta[0]} ${punta[1]}) rotate(${punta[2]})`} />}</g>;

// 1 y último: Maureen pegada al barómetro que se cae.
const hacerInicio = (vuelta: boolean) => plano("oficina", [0.5, 0.5, 1.16, 0.5, 0.5, 1.16], ({ f, dur }) => { const g = vuelta ? dur - 1 - f : f; return (<>
  <Baro x={715} y={860} s={0.98} ang={-70 + Math.sin(g / 2.5) * 14} giro={Math.sin(g / 5) * 1.5} />
  {P("a1", 300, 1530, 1.55, MAU, { cara: "susto", mira: 1, manoB: { x: 118, y: -270 + Math.sin(g / 4) * 10 }, parpadeo: 40 }, Li)}
</>); }, { vuelta, mano: 0 });
const Frena = plano("canal", [0.44, 0.5, 1.1, 0.56, 0.52, 1.3], ({ f, E }) => { const t = suave(f, 0, 14); return (<><Barco x={260 + t * 60} y={880} s={0.7} giro={-3} /><Barco x={760 - (1 - t) * 90} y={960} s={0.95} giro={4 * Math.sin(f / 5)} /><Olas f={f} y={1060} /><Cartel x={540} y={620} s={pop(f, E("Día") - 5)} color={ROJO} tam={150}>DÍA D</Cartel></>); });
const Irlanda = plano("costa", [0.4, 0.48, 1.08, 0.58, 0.52, 1.28], ({ f, E }) => (<>{P("a2", 250 + f * 2.2, 1500, 1.25, MAU, { cara: "feliz", andar: f / 4, mira: 0.8 })}<Txt f={f} a={0} y={400} tam={150}>IRLANDA</Txt><Cartel x={540} y={570} s={pop(f, E("tres") - 3)} color={ROJO} tam={66} giro={2}>3 DE JUNIO DE 1944</Cartel></>));
const Tarta: D<{ f: number }> = ({ x, y, s = 1, f }) => <Suelto x={x} y={y} s={s}><G><path d="M -240 110 H 240" strokeWidth={26} /><rect x={-190} y={-20} width={380} height={120} rx={16} fill="#f6d8a0" /><path d="M -190 10 V -10 Q -190 -40 -160 -40 H 160 Q 190 -40 190 -10 V 10 Q 150 50 110 10 Q 70 50 30 10 Q -10 50 -50 10 Q -90 50 -130 10 Q -160 40 -190 10 Z" fill="#f28aa0" /></G><text x={0} y={-60} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={170} fill="#5ac0e8" stroke={TINTA} strokeWidth={12} paintOrder="stroke fill">21</text><G>{[-52, 52].map((q) => <path key={q} d={`M ${q} -190 q -26 -34 0 -${74 + Math.sin(f / 2 + q) * 12} q 26 40 0 74 Z`} fill="#ffb82a" strokeWidth={6} />)}</G></Suelto>;
const Cumple = plano("oficina", [0.55, 0.5, 1.3, 0.46, 0.52, 1.45], ({ f, E }) => (<><Copos n={26} velocidad={2.4} tam={11} color="#f2d040" />{P("a3", 300, 1530, 1.5, MAU, { cara: "feliz", mira: 0.8, manoB: { x: 110, y: -330 + Math.sin(f / 3) * 26 } }, Li)}<Tarta x={730} y={1010} s={0.95} f={f} /><Txt f={f} a={E("veintiún") - 4} y={440} tam={130} color="#f2d040">¡21 AÑOS!</Txt></>), { desenfoque: 3 });
const LeToca = plano("oficina", [0.42, 0.45, 1.25, 0.56, 0.48, 1.42], ({ f, E }) => (<><Baro x={720} y={800} s={0.85} ang={60} />{P("a4", 270 + suave(f, 0, 20) * 60, 1530, 1.5, MAU, { cara: "chulo", mira: 1, andar: f < 20 ? f / 3 : undefined }, Li)}<Cartel x={540} y={430} s={pop(f, E("barómetro") - 5)} tam={78}>EL BARÓMETRO</Cartel></>), { desenfoque: 3 });
const Picado = plano("oficina", [0.5, 0.45, 1.6, 0.5, 0.45, 1.8], ({ f, E }) => { const a = E("cae") - 3; const t = suave(f, a, a + 12); return (<><Baro x={540 + golpeado(f, a + 10) * Math.sin(f * 3) * 22} y={870} s={1.6} ang={60 - t * 150 + (t >= 1 ? Math.sin(f) * 5 : 0)} /><Txt f={f} a={a + 8} y={430} tam={170} color={ROJO}>¡ZAS!</Txt></>); }, { desenfoque: 8 });
const Apunta = plano("oficina", [0.56, 0.5, 1.25, 0.46, 0.52, 1.4], ({ f, E }) => { const a = E("dato") - 2; const v = suave(f, a, a + 14); return (<>{P("a5", 320, 1530, 1.55, MAU, { cara: "normal", mira: 0.8, manoB: { x: 128 + Math.sin(f / 1.6) * 14, y: -190 }, enMano: <G><path d="M -8 22 L 46 -74 L 66 -62 L 14 32 L -14 44 Z" fill="#f2c040" strokeWidth={6} /></G> }, Li)}<Suelto x={700 + v * 560} y={1010 - v * 360} s={1} giro={-6 + v * 30}><G><rect x={-170} y={-210} width={340} height={400} rx={10} fill="#fffaf0" />{[-130, -70, -10, 50].map((q, i) => <path key={q} d={`M -120 ${q} H ${-120 + Math.min(240, Math.max(1, f * 12 - i * 60))}`} stroke="#3a5a8a" strokeWidth={13} />)}</G></Suelto></>); }, { desenfoque: 2 });
const Riing = plano("oficina", [0.5, 0.52, 1.5, 0.5, 0.52, 1.7], ({ f, E }) => (<><Tel x={540} y={930 - Math.abs(Math.sin(f / 1.5)) * 26} s={1.7} giro={Math.sin(f * 1.7) * 6} /><Txt f={f} a={2} y={520} tam={190 + Math.sin(f) * 8} color="#f2d040">¡RIIING!</Txt></>), { desenfoque: 7 });
const Senora = plano("cuartel", [0.45, 0.5, 1.2, 0.54, 0.52, 1.4], ({ f, E }) => (<>{P("s1", 420, 1540, 1.75, SRA, { cara: f >= E("compruébelo") - 3 ? "enfadado" : "normal", habla: true, mira: 0.6, manoB: { x: 100, y: -292 }, enMano: <G><path d="M -20 -44 Q -40 -50 -40 -20 V 40 Q -40 66 -14 58 L 0 40 V -26 Z" fill="#2a2a34" /></G> }, Li)}<Cartel x={540} y={470} s={pop(f, E("compruébelo") - 4)} color={ROJO} tam={80}>¡COMPRUÉBELO!</Cartel><Cartel x={560} y={680} s={pop(f, E("repita") - 4)} tam={100} giro={4}>¡Y REPITA!</Cartel></>));
const OtraVez = plano("oficina", [0.48, 0.48, 1.5, 0.54, 0.5, 1.68], ({ f, dur }) => (<><Cara id="a7" f={f} dur={dur} p={MAU} pose={{ cara: "susto", mira: Math.sin(f / 5) }} luz={Li} /></>), { desenfoque: 8 });
const Bajando = plano("oficina", [0.5, 0.45, 1.8, 0.5, 0.45, 2.0], ({ f }) => (<><Baro x={540} y={870} s={1.75} ang={-90 - suave(f, 0, 24) * 34 + Math.sin(f) * 3} /><Txt f={f} a={6} y={400} tam={125} color={ROJO}>¡Y BAJANDO!</Txt></>), { desenfoque: 8 });
const Miles = plano("canal", [0.35, 0.5, 1.1, 0.62, 0.5, 1.25], ({ f, E }) => (<>{[0, 1, 2, 3].map((i) => <Barco key={`l${i}`} x={90 + i * 300 - f * 0.6} y={800} s={0.4} />)}{[0, 1, 2].map((i) => <Barco key={i} x={170 + i * 370 + f * 0.8} y={910} s={0.62} giro={Math.sin(f / 8 + i) * 2} />)}<Olas f={f} y={960} color="#3a7aa4" /><Barco x={540} y={1100} s={1.1} giro={Math.sin(f / 9) * 2} /><Olas f={f + 20} y={1190} /><Txt f={f} a={E("miles") - 4} y={500} tam={88} color="#f2d040">MILES DE BARCOS</Txt></>));
const Invadir = plano("cuartel", [0.5, 0.45, 1.4, 0.5, 0.48, 1.55], ({ f, E }) => { const k = suave(f, 2, 20); return (<Mapa s={1.02}><Rot x={70} y={40} t={40}>INGLATERRA</Rot><Flecha d="M 60 110 Q 30 170 20 220" k={k} punta={[18, 232, 100]} />{f >= E("Normandía") - 4 && <Rot x={80} y={345} t={56} c="#ffe04a">NORMANDÍA</Rot>}</Mapa>); }, { desenfoque: 7 });
const Cuando = plano("cuartel", [0.5, 0.5, 1.5, 0.5, 0.5, 1.7], ({ f, E }) => { const a = 6; return (<><Hoja x={540} y={860} s={1.45 * pop(f, 0)} dia={f >= a ? "5" : "3"} giro={-4 + golpeado(f, a) * 9} /><Txt f={f} a={a} y={440} tam={130} color="#f2d040">¡EN 2 DÍAS!</Txt></>); }, { desenfoque: 7 });
const Americanos = plano("cuartel", [0.45, 0.5, 1.15, 0.55, 0.52, 1.3], ({ f, E }) => (<><Sol x={540} y={700} s={1.05 * pop(f, 5)} f={f} />{P("u1", 270, 1540, 1.55, AM1, { cara: "feliz", mira: 0.7, manoB: { x: 100, y: -350 + Math.sin(f / 3) * 18 } }, Li)}{P("u2", 810, 1540, 1.55, AM2, { cara: "chulo", mira: 0.7, manoB: { x: 100, y: -330 } }, Li, true)}<Cartel x={540} y={430} s={pop(f, E("bueno") - 8)} tam={92}>¡HARÁ BUENO!</Cartel></>));
const Stagg = plano("cuartel", [0.5, 0.5, 1.4, 0.5, 0.52, 1.58], ({ f, dur, E }) => (<><Cara id="t1" f={f} dur={dur} p={STA} pose={{ cara: f >= E("datos") - 4 ? "enfadado" : "normal", mira: -0.4, parpadeo: 8 }} luz={Li} /><Cartel x={540} y={390} s={pop(f, E("James") - 4)} fondo="#43566f" color="#fff" tam={88}>JAMES STAGG</Cartel></>), { desenfoque: 7 });
const Viene = plano("cuartel", [0.5, 0.45, 1.4, 0.5, 0.48, 1.55], ({ f }) => { const t = suave(f, 0, 40, lineal); return (<><Mapa s={1.02}><Borrasca x={-400 + t * 280} y={-190 + t * 130} f={f} s={1.35} /></Mapa><Txt f={f} a={4} y={410} tam={128} color={ROJO}>¡TORMENTA!</Txt></>); }, { desenfoque: 7 });
const Duda = plano("cuartel", [0.5, 0.5, 1.35, 0.5, 0.52, 1.52], ({ f, dur }) => (<><Cara id="e1" f={f} dur={dur} p={EIS} pose={{ cara: "triste", mira: Math.sin(f / 6), gota: (f % 30) / 30 }} luz={Li} /><Cartel x={540} y={380} s={pop(f, 2)} fondo="#5c5434" color="#fff" tam={92}>EISENHOWER</Cartel></>), { desenfoque: 7 });
const Retrasa = plano("cuartel", [0.5, 0.5, 1.5, 0.5, 0.5, 1.7], ({ f, E }) => { const a = E("retrasa") - 2; return (<><Hoja x={310} y={870} s={1.05} dia="5" giro={-6} tacha={suave(f, a, a + 7)} /><Hoja x={780} y={870} s={1.05 * pop(f, a + 8)} dia="6" giro={5} /><Txt f={f} a={a + 8} y={500} tam={135} color="#f2d040">+24 HORAS</Txt></>); }, { desenfoque: 7 });
const Temporal = plano("canal", [0.6, 0.52, 1.35, 0.42, 0.48, 1.5], ({ f, E }) => (<><Nube x={270} y={560} s={1.1} rayo={f % 14 < 8} /><Nube x={830} y={500} s={1.25} color="#454e62" rayo={f % 17 > 10} /><Olas f={f * 1.6} y={930} alto={70} color="#3a6a8a" /><Barco x={540} y={1010 + Math.sin(f / 5) * 46} s={1.05} giro={Math.sin(f / 5 + 1) * 17} /><Olas f={f * 1.8 + 30} y={1130} alto={80} color="#28587c" /><Lluvia f={f} /><Txt f={f} a={E("temporal") - 5} y={420} tam={120} color={ROJO}>¡5 DE JUNIO!</Txt></>), { tinte: "rgba(10,16,50,0.42)" });
const Nadie = plano("oficina", [0.5, 0.5, 1.45, 0.5, 0.52, 1.58], ({ f, E, dur }) => { const a = E("nadie habla"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} /><Cara id="a8" f={f} dur={dur} p={MAU} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} luz={Li} /></>); }, { desenfoque: 9, bloom: 0.7 });
const Oeste = plano("cuartel", [0.44, 0.45, 1.4, 0.54, 0.48, 1.55], ({ f, E }) => { const k = suave(f, 4, E("oeste") + 6); return (<><Mapa s={1.02}><Flecha d="M -430 -230 Q -240 -300 -90 -230 T 250 -150" k={k} color="#ffe04a" punta={[262, -146, 24]} /></Mapa><Txt f={f} a={E("oeste") - 4} y={400} tam={120} color="#f2d040">DEL OESTE</Txt></>); }, { desenfoque: 7 });
const Primero = plano("cuartel", [0.42, 0.45, 1.6, 0.4, 0.46, 1.8], ({ f, E }) => { const a = E("primero") - 5; return (<><Mapa s={1.02}><Borrasca x={-400 + suave(f, 0, a + 6) * 110} y={-60} f={f} s={1.2} /><circle cx={-318} cy={-90} r={18 + Math.abs(Math.sin(f / 4)) * 10} fill={ROJO} stroke="#fff" strokeWidth={7} /></Mapa><Cartel x={540} y={400} s={pop(f, a)} color={ROJO} tam={70}>¡IRLANDA, PRIMERO!</Cartel></>); }, { desenfoque: 7 });
const Presion = plano("costa", [0.5, 0.45, 1.35, 0.5, 0.48, 1.5], ({ f, E }) => { const t = suave(f, E("baja") - 6, E("menos") + 8); return (<>{[-1, 0, 1].map((i) => <Suelto key={i} x={540 + i * 210} y={610 + Math.sin(f / 4) * 12} s={1}><G><path d={`M ${-58 + t * 34} -170 H ${58 - t * 34} V 20 H ${96 - t * 50} L 0 ${110 - t * 40} L ${-96 + t * 50} 20 H ${-58 + t * 34} Z`} fill={t > 0.5 ? "#bfe0f6" : "#4a8ad0"} /></G></Suelto>)}<Baro x={540} y={985} s={0.92} ang={70 - t * 150} /><Txt f={f} a={0} y={380} tam={92}>{t > 0.6 ? "PESA MENOS" : "PESO DEL AIRE"}</Txt></>); }, { desenfoque: 5 });
const Acerca = plano("costa", [0.45, 0.5, 1.12, 0.56, 0.46, 1.32], ({ f }) => { const t = suave(f, 0, 30); return (<><Nube x={-150 + t * 420} y={560} s={1.25} rayo={f > 16 && f % 12 < 7} /><Nube x={-420 + t * 1160} y={690} s={1.05} color="#454e62" rayo={f > 24 && f % 15 > 7} /><Lluvia f={f} n={Math.round(t * 60)} />{P("a9", 540, 1530, 1.4, MAU, { cara: "susto", mira: -0.9, manoA: { x: -80, y: -350 } }, LUZ_LUNA)}</>); }, { tinte: "rgba(10,20,60,0.36)" });
const Respiro = plano("canal", [0.42, 0.52, 1.15, 0.58, 0.48, 1.32], ({ f, E }) => { const t = suave(f, 2, 26); return (<><Sol x={540} y={690} s={0.95 * t} f={f} /><Nube x={330 - t * 330} y={650} s={1.15} color="#aab4c4" /><Nube x={760 + t * 330} y={640} s={1.15} color="#aab4c4" /><Olas f={f * 0.7} y={1010} alto={14} color="#3a86b4" /><Barco x={240 + f * 2} y={1080} s={0.8} /><Barco x={690 + f * 2} y={1130} s={0.95} /><Olas f={f * 0.7 + 20} y={1190} alto={14} /><Cartel x={540} y={420} s={pop(f, E("seis") - 6)} color={ROJO} tam={96}>6 DE JUNIO</Cartel></>); }, { tinte: "rgba(255,220,130,0.14)" });
const Diez = plano("oficina", [0.46, 0.5, 1.25, 0.55, 0.52, 1.42], ({ f, E }) => { const a = E("diez") - 6; return (<>{P("b1", 330, 1540, 1.65, MAUV, { cara: f >= a ? "susto" : "normal", salto: golpeado(f, a), mira: 0.9, manoB: { x: 124, y: -250 } }, Li)}<Suelto x={700} y={980} s={1} giro={5}><G><rect x={-150} y={-180} width={300} height={360} rx={10} fill="#fffaf0" /></G><Rot x={0} y={-90} t={56} c={ROJO}>DÍA D</Rot><G><path d="M -100 -30 H 100 M -100 30 H 100 M -100 90 H 40" stroke="#3a5a8a" strokeWidth={12} /></G></Suelto><Cartel x={540} y={440} s={pop(f, a)} tam={70}>+10 AÑOS DESPUÉS</Cartel></>); });

const b = "barrido" as const;
export const IDEA: IdeaDef = conMarca({
  id: "ys177", fondos: ["costa", "oficina", "cuartel", "canal"], musica: "marty-gots-a-plan.mp3",
  planos: [
    { C: hacerInicio(false), empieza: null, entrada: "nada" }, { C: Frena, empieza: "ayudó", entrada: b }, { C: Irlanda, empieza: "Irlanda", entrada: b }, { C: Cumple, empieza: "Maureen cumple", entrada: b }, { C: LeToca, empieza: "y le toca", entrada: b }, { C: Picado, empieza: "La aguja", entrada: b }, { C: Apunta, empieza: "Ella manda", entrada: b },
    { C: Riing, empieza: "Suena", entrada: b }, { C: Senora, empieza: "Una señora", entrada: b }, { C: OtraVez, empieza: "Maureen mira", entrada: b }, { C: Bajando, empieza: "Y sigue", entrada: b }, { C: Miles, empieza: "En Inglaterra", entrada: "fundido" }, { C: Invadir, empieza: "para invadir", entrada: b }, { C: Cuando, empieza: "en dos", entrada: b }, { C: Americanos, empieza: "Los expertos", entrada: b },
    { C: Stagg, empieza: "El británico", entrada: b }, { C: Viene, empieza: "viene una", entrada: b }, { C: Duda, empieza: "Eisenhower", entrada: b }, { C: Retrasa, empieza: "y lo retrasa", entrada: b }, { C: Temporal, empieza: "Y qué", entrada: b },
    { C: Nadie, empieza: "Pero esto", entrada: b }, { C: Oeste, empieza: "El tiempo", entrada: b }, { C: Primero, empieza: "Irlanda lo", entrada: b }, { C: Presion, empieza: "Si la", entrada: b }, { C: Acerca, empieza: "y se acerca", entrada: b }, { C: Respiro, empieza: "Y detrás", entrada: "fundido" }, { C: Diez, empieza: "Y Maureen", entrada: b }, { C: hacerInicio(true), empieza: "Tú habrías", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "whoosh2.wav", en: "ayudó", vol: 0.6 }, { archivo: "ding.wav", en: "Irlanda", vol: 0.6 }, { archivo: "aplausos.wav", en: "cumple", vol: 0.3, corta: 36 }, { archivo: "tictac.wav", en: "barómetro", vol: 0.6, corta: 30 }, { archivo: "whoosh.wav", en: "aguja" }, { archivo: "golpe.wav", en: "picado" }, { archivo: "tok.wav", en: "Ella manda" }, { archivo: "whoosh2.wav", en: "tranquila", vol: 0.6 }, { archivo: "despertador.wav", en: "suena", vol: 0.45, corta: 30 }, { archivo: "tok.wav", en: "compruébelo" }, { archivo: "tok.wav", en: "repita" }, { archivo: "whoosh.wav", en: "Maureen mira", vol: 0.6 }, { archivo: "impacto.wav", en: "sigue", vol: 0.5 },
    { archivo: "chapuzon.wav", en: "En Inglaterra", vol: 0.4, corta: 30 }, { archivo: "claxon.wav", en: "miles", vol: 0.25, corta: 24 }, { archivo: "whoosh2.wav", en: "invadir" }, { archivo: "pop.wav", en: "dos días" }, { archivo: "ding.wav", en: "bueno" }, { archivo: "tok.wav", en: "James" }, { archivo: "impacto.wav", en: "viene una" }, { archivo: "tictac.wav", en: "duda", vol: 0.6, corta: 30 }, { archivo: "golpe.wav", en: "retrasa" }, { archivo: "impacto.wav", en: "Un temporal" }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 },
    { archivo: "whoosh.wav", en: "oeste" }, { archivo: "pop.wav", en: "primero" }, { archivo: "pop.wav", en: "menos", vol: 0.7 }, { archivo: "impacto.wav", en: "borrasca", vol: 0.6 }, { archivo: "ding.wav", en: "respiro" }, { archivo: "tok.wav", en: "seis" }, { archivo: "pop.wav", en: "diez" },
  ],
}, MAU, { bucle: "Tú habrías" });
