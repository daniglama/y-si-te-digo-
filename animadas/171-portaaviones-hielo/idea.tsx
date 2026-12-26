// Short 171 · Proyecto Habakkuk: el portaaviones de hielo (1942-1943). Fuentes: combinedops.com, UCL Chemistry, Cabinet Magazine, MRS Bulletin.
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
const PYKE: Personaje = { ropa: "#8a6a3a", ropaOscura: "#6a4f28", botones: "#f2e6c8", bufanda: "#c8402a", sombrero: "ninguno", pelo: "#3a2a20", bigote: "#3a2a20", zapatos: "#2a1a10", fijo: true };
const MARINO: Personaje = { ropa: "#24385c", ropaOscura: "#182844", botones: "#f2c830", sombrero: "gorra", colorSombrero: "#f4f4f0", pelo: "#8a5a34", zapatos: "#1a1a1a", fijo: true };
const MARINO2: Personaje = { ...MARINO, pelo: "#c8c8c8", bigote: "#c8c8c8" };
const CHURCHILL: Personaje = { piel: "#f9d8c4", ropa: "#2a2a30", ropaOscura: "#1a1a20", botones: "#e8d8a8", sombrero: "bombin", colorSombrero: "#1e1e24", pelo: "#c8c8c8", zapatos: "#111", fijo: true };
const CIENTIFICO: Personaje = { ropa: "#f4f4f0", ropaOscura: "#cfd4d8", botones: "#3a6ea8", sombrero: "ninguno", pelo: "#a8602a", bufanda: "#3a6ea8", zapatos: "#2a2a2a", fijo: true };
const HIELO = "#bfe8f8", HIELO2 = "#8cc8e6", PULPA = "#d8c49a";
const Li = LUZ_INTERIOR;

const Olas: React.FC<{ y: number; f: number; color?: string; amp?: number }> = ({ y, f, color = "#2a6f9e", amp = 22 }) => {
  const linea = (dy: number, fase: number) => `M -200 ${2200} L -200 ${y + dy} ` + Array.from({ length: 25 }, (_, i) => `L ${-200 + i * 62} ${y + dy + Math.sin(i * 0.9 + f / 9 + fase) * amp}`).join(" ") + ` L 1400 2200 Z`;
  return <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d={linea(0, 0)} fill={color} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /><path d={linea(70, 2)} fill="#1f5880" stroke="#e8f8ff" strokeWidth={6} /><path d={linea(190, 4)} fill="#184868" stroke="#8cc8e6" strokeWidth={5} /></svg>;
};
const Avion: D<{ color?: string }> = ({ x, y, s = 1, giro = 0, color = "#6a8a5a" }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -100 -8 L -128 -58 H -98 L -66 -16 Z" fill={color} /><path d="M -108 -14 Q 0 -44 92 -14 Q 116 0 92 14 Q 0 34 -96 12 Z" fill={color} /><path d="M 4 -30 Q 28 -62 60 -24 Z" fill="#cdeefa" /><path d="M -34 4 H 48 L 14 34 H -28 Z" fill="#4e6a42" /><path d="M 112 -52 V 52" strokeWidth={8} /></G></Suelto>;
/** Portaaviones de hielo de perfil: cubierta en y=0, 1000 de largo. */
const Portaaviones: D<{ aviones?: number; corte?: string }> = ({ x, y, s = 1, giro = 0, aviones = 2 }) => <Suelto x={x} y={y} s={s} giro={giro}><G>
  <path d="M -500 0 H 520 L 430 230 H -450 Z" fill={HIELO} /><path d="M -486 60 H 495 L 482 96 H -478 Z" fill={HIELO2} stroke="none" /><path d="M -380 0 L -330 70 L -360 140 M 60 0 L 20 80 L 70 150 M 330 10 L 300 90" stroke="#fff" strokeWidth={7} fill="none" />
  <path d="M 150 0 V -90 H 190 V -160 H 280 V -90 H 330 V 0 Z" fill="#dff5fd" /><path d="M 235 -160 V -240" /><path d="M 206 -128 H 264 M 176 -52 H 304" stroke="#3a6ea8" strokeWidth={14} />
  {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M ${-440 + i * 78} -4 H ${-400 + i * 78}`} stroke="#3a6ea8" strokeWidth={8} />)}
  {[-420, -260, -60, 110, 380].map((q, i) => <path key={q} d={`M ${q} 6 l 14 ${34 + i * 5} l 14 ${-34 - i * 5} Z`} fill="#eefbff" strokeWidth={5} />)}</G>
  {Array.from({ length: aviones }, (_, i) => <g key={i} transform={`translate(${-370 + i * 210} -34)`}><Avion x={0} y={0} s={0.8} /></g>)}</Suelto>;
const Carguero: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -210 0 H 220 L 180 100 H -180 Z" fill="#8a4a3a" /><path d="M -198 32 H 206" stroke="#e8e0d0" strokeWidth={10} /><path d="M -150 0 V -80 H -50 V 0 Z" fill="#e8e0d0" /><path d="M -120 -80 V -150 H -80 V -80 Z" fill="#c8402a" /><path d="M 0 0 V -44 H 70 V 0 M 80 0 V -44 H 150 V 0" fill="#b88a4a" /></G></Suelto>;
const Submarino: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -250 0 Q -230 -46 -130 -48 H 170 Q 250 -40 270 0 Q 230 46 150 48 H -140 Q -230 44 -250 0 Z" fill="#5a6470" /><path d="M -50 -48 L -36 -120 H 60 L 76 -48 Z" fill="#6c7884" /><path d="M 10 -120 V -190 H 44" fill="none" /><path d="M -250 0 L -290 -44 V 44 Z" fill="#48525c" /><circle cx={-100} cy={0} r={13} fill="#2a323a" /><circle cx={0} cy={0} r={13} fill="#2a323a" /><circle cx={100} cy={0} r={13} fill="#2a323a" /></G></Suelto>;
/** Bloque de hielo (o de pulpa y hielo) en perspectiva. grieta 0..1. */
const Bloque: D<{ pulpa?: boolean; grieta?: number; cara?: boolean }> = ({ x, y, s = 1, giro = 0, pulpa, grieta = 0, cara }) => <Suelto x={x} y={y} s={s} giro={giro}><G>
  <path d="M -170 -120 L -110 -190 H 230 L 170 -120 Z" fill={pulpa ? "#ece0c0" : "#e6f8fe"} /><path d="M 170 -120 L 230 -190 V 70 L 170 140 Z" fill={pulpa ? "#b8a274" : HIELO2} /><rect x={-170} y={-120} width={340} height={260} fill={pulpa ? PULPA : HIELO} />
  {pulpa && Array.from({ length: 26 }, (_, i) => <path key={i} d={`M ${-150 + ((i * 97) % 290)} ${-100 + ((i * 61) % 220)} l ${14 + (i % 3) * 7} ${(i % 5) * 6 - 12}`} stroke="#8a6a3a" strokeWidth={6} />)}
  {!pulpa && <path d="M -140 -90 L -90 -90 M -140 -90 V -30" stroke="#fff" strokeWidth={14} />}
  {cara && <><circle cx={-50} cy={0} r={12} fill={TINTA} /><circle cx={50} cy={0} r={12} fill={TINTA} /><path d="M -26 40 Q 0 66 26 40" fill="none" /></>}
  {grieta > 0 && <path d="M 10 -120 L -30 -60 L 24 -20 L -24 40 L 20 80 L -10 140 M -30 -60 L -100 -30 M 24 -20 L 110 10 M -24 40 L -120 80" fill="none" strokeWidth={13} strokeDasharray={900} strokeDashoffset={900 * (1 - grieta)} />}</G></Suelto>;
const Charco: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => <Suelto x={x} y={y} s={1}><ellipse rx={290 * k + 1} ry={46 * k + 1} fill="#7cc6ee" stroke={TINTA} strokeWidth={8} /><ellipse cx={-60} cy={-8} rx={90 * k} ry={9 * k} fill="#fff" opacity={0.7} /></Suelto>;
const Gotas: React.FC<{ x: number; y: number; f: number; n?: number; ancho?: number; caida?: number }> = ({ x, y, f, n = 5, ancho = 320, caida = 220 }) => <>{Array.from({ length: n }, (_, i) => { const t = ((f * 1.4 + i * 11) % 30) / 30; return <Suelto key={i} x={x - ancho / 2 + (ancho * i) / (n - 1)} y={y + t * caida} s={0.6}><path d="M 0 -50 C 20 -16, 34 0, 34 20 C 34 44, -34 44, -34 20 C -34 0, -20 -16, 0 -50 Z" fill="#7cc6ee" stroke={TINTA} strokeWidth={8} /></Suelto>; })}</>;
const Mesa: React.FC<{ y: number }> = ({ y }) => <Suelto x={540} y={y} s={1}><G><path d="M -330 40 V 500 M 330 40 V 500" strokeWidth={50} /><path d="M -330 40 V 500 M 330 40 V 500" stroke="#7a4e28" strokeWidth={30} /><rect x={-460} y={-8} width={920} height={62} rx={10} fill="#a87038" /></G></Suelto>;
const Puro = <g {...Trazo} transform="rotate(-24)"><rect x={-6} y={-13} width={84} height={24} rx={10} fill="#7a4a26" strokeWidth={6} /><rect x={62} y={-13} width={20} height={24} rx={8} fill="#ff8a3a" strokeWidth={5} /></g>;
const Martillo = <g {...Trazo} transform="rotate(24)"><path d="M 0 30 V -110" strokeWidth={22} /><path d="M 0 30 V -110" stroke="#a87038" strokeWidth={10} /><rect x={-48} y={-150} width={96} height={48} rx={8} fill="#8a949c" /></g>;

// 1 y último: Pyke en la cubierta del barco de hielo.
const hacerBarco = (vuelta: boolean) => plano("mar", [0.5, 0.45, 1.1, 0.5, 0.47, 1.2], ({ f, dur }) => {
  const g = vuelta ? dur - 1 - f : f; const m = Math.sin(g / 14) * 8;
  return (<>
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${m}px) rotate(${Math.sin(g / 18) * 1.2}deg)`, transformOrigin: "540px 1200px" }}>
      <Portaaviones x={540} y={1130} s={1.02} aviones={1} />
      {P("p1", 520, 1136, 1.05, PYKE, { cara: "feliz", manoA: { x: -120, y: -330 + Math.sin(g / 4) * 24 }, manoB: { x: 112, y: -250 }, enMano: Martillo, parpadeo: 40 })}
    </div>
    <Olas y={1330} f={g} />
  </>);
}, { vuelta, mano: 0 });
const Cincel = plano("mar", [0.45, 0.5, 1.3, 0.54, 0.5, 1.5], ({ f }) => { const g = Math.abs(Math.sin(f / 3.4)); return (<>
  <Bloque x={760} y={1090} s={1.5} grieta={0} />
  {P("p2", 330, 1500, 1.75, PYKE, { cara: "chulo", mira: 0.8, manoB: { x: 150 - g * 10, y: -300 + g * 90 }, enMano: Martillo })}
  <Pow x={610} y={1080} t={(f % 11) / 11} tam={240} /><Copos n={30} velocidad={2} color="#fff" tam={8} />
</>); }, { desenfoque: 6 });
const Atlantico = plano("mar", [0.4, 0.42, 1.12, 0.58, 0.44, 1.28], ({ f, E }) => (<>
  <Carguero x={260 + f * 1.4} y={1130} s={1.1} giro={Math.sin(f / 10) * 2} /><Carguero x={760 + f * 1.4} y={1070} s={0.75} giro={Math.cos(f / 10) * 2} /><Olas y={1200} f={f} />
  <Txt f={f} a={0} y={360} tam={140}>ATLÁNTICO</Txt><Txt f={f} a={E("cuarenta") - 4} y={540} tam={180} color="#f2d040" giro={2}>1942</Txt>
</>), { empuje: 0 });
const Subs = plano("mar", [0.56, 0.45, 1.15, 0.46, 0.47, 1.32], ({ f, E }) => { const a = E("hunden") - 2; const t = suave(f, a, a + 34); return (<>
  <Carguero x={330} y={950 + t * 190} s={1.05} giro={-t * 26} /><Carguero x={800} y={960 + suave(f, a + 12, a + 46) * 190} s={0.9} giro={suave(f, a + 12, a + 46) * 24} />
  <Pow x={330} y={980} t={(f - a) / 12} tam={520} /><Pow x={800} y={980} t={(f - a - 12) / 12} tam={460} />
  <div style={{ position: "absolute", inset: 0, opacity: 0.93 }}><Olas y={1070} f={f} /></div>
  <Submarino x={940 - f * 5} y={1240} s={0.85} /><Txt f={f} a={a} y={400} tam={100} color={ROJO}>¡NOS HUNDEN!</Txt>
</>); });
const Hueco = plano("despacho", [0.5, 0.4, 1.3, 0.5, 0.42, 1.42], ({ f, E }) => { const t = suave(f, 4, 34); const v = suave(f, 34, 58); return (<>
  <Suelto x={540} y={860} s={1.02}><G><rect x={-470} y={-330} width={940} height={690} rx={16} fill="#7ab8dc" /><path d="M -470 -330 H -270 Q -210 -230 -300 -130 Q -210 -50 -280 60 Q -350 150 -250 260 L -290 360 H -470 Z" fill="#e2c98a" /><path d="M 470 -330 H 330 Q 250 -250 310 -170 Q 230 -90 330 -20 Q 270 90 350 160 L 300 360 H 470 Z" fill="#e2c98a" /><ellipse cx={20} cy={20} rx={170} ry={230} fill={ROJO} opacity={0.35 + Math.sin(f / 4) * 0.12} strokeDasharray="26 20" /></G></Suelto>
  <Avion x={850 - t * 230 + v * 260} y={700} s={v > 0 ? 0.8 : 0.8} giro={v > 0 ? 0 : 180} /><Carguero x={540} y={900} s={0.55} giro={Math.sin(f / 6) * 5} />
  <Txt f={f} a={E("no llegan") - 3} y={390} tam={108} color={ROJO}>¡NO LLEGAN!</Txt>
</>); }, { desenfoque: 7 });
const Presenta = plano("despacho", [0.5, 0.5, 1.3, 0.5, 0.52, 1.46], ({ f, dur, E }) => (<>
  {primerPlano("p3", f, dur, PYKE, { cara: "chulo", parpadeo: 5 }, Li)}<Cartel x={540} y={370} s={pop(f, 0)} fondo="#c8402a" color="#fff" tam={72}>GEOFFREY PYKE</Cartel>
</>), { desenfoque: 7 });
const Idea = plano("despacho", [0.45, 0.5, 1.15, 0.55, 0.52, 1.3], ({ f, E }) => { const a = E("idea") - 4; return (<>
  {P("p4", 540, 1540, 1.65, PYKE, { cara: f > a ? "feliz" : "normal", manoB: { x: 100, y: -400 }, manoA: f > a ? { x: -110, y: -400 } : null, salto: golpeado(f, a) }, Li)}
  <Halo x={540} y={560} r={300 * suave(f, a, a + 4) + 1} semilla={2} /><Suelto x={540} y={560} s={1.5 * pop(f, a)}><G><path d="M -56 0 A 62 62 0 1 1 56 0 Q 30 26 28 56 H -28 Q -30 26 -56 0 Z" fill="#ffe25a" /><rect x={-28} y={56} width={56} height={34} rx={6} fill="#9aa4ac" /></G></Suelto>
</>); });
const Gigante = plano("mar", [0.4, 0.44, 1.12, 0.6, 0.44, 1.3], ({ f, E }) => (<>
  <Portaaviones x={1000 - f * 7} y={1040} s={1.5} aviones={2} /><Olas y={1290} f={f} /><Carguero x={250} y={1300} s={0.4} />
  <Avion x={-60 + f * 15} y={640 - f} s={1} giro={-6} /><Txt f={f} a={E("gigante") - 3} y={400} tam={120} color="#f2d040">600 METROS</Txt>
</>));
const Derrite = plano("despacho", [0.55, 0.5, 1.15, 0.45, 0.52, 1.3], ({ f, E }) => { const k = suave(f, 0, 44); return (<>
  {P("m1", 260, 1500, 1.5, MARINO, { cara: "susto", mira: 0.8, manoB: { x: 130, y: -260 }, salto: golpeado(f, 2) }, Li)}
  <Charco x={760} y={1190} k={0.35 + k * 0.75} /><Bloque x={760} y={1090 + k * 20} s={1.05 - k * 0.4} /><Gotas x={760} y={940} f={f} />
  <Txt f={f} a={E("derrite") - 6} y={400} tam={120} color={ROJO}>¡SE DERRITE!</Txt>
</>); });
const Risas = plano("despacho", [0.42, 0.5, 1.15, 0.56, 0.52, 1.3], ({ f }) => { const r = (k: number) => Math.abs(Math.sin(f / 2.8 + k)) * 28; return (<>
  {P("m2", 280, 1500, 1.45, MARINO, { cara: "feliz", arriba: r(0), manoB: { x: 126, y: -280 } }, Li)}{P("m3", 800, 1500, 1.45, MARINO2, { cara: "feliz", arriba: r(1.3), manoB: { x: 126, y: -280 } }, Li, true)}
  <JaJa f={f} y={740} /><Txt f={f} a={3} y={400} tam={112} color="#f2d040">¿ESTÁ LOCO?</Txt>
</>); });
const Winston = plano("despacho", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, dur, E }) => (<>
  {P("c1", 540, 880 + 312 * 2.1, 2.1 + (f / dur) * 0.12, CHURCHILL, { cara: f > E("encanta") - 4 ? "feliz" : "chulo", manoB: { x: 128, y: -300 }, enMano: Puro, parpadeo: 5 }, Li)}
  <Txt f={f} a={E("encanta") - 3} y={390} tam={108} color="#f2d040">¡ME ENCANTA!</Txt>
</>), { desenfoque: 7 });
const Rompe = plano("camara", [0.5, 0.55, 1.2, 0.5, 0.57, 1.4], ({ f, E }) => { const a = E("parte") - 2; const g = f > a; const k = suave(f, a, a + 5); const q = suave(f, a + 7, a + 24); return (<>
  <Mesa y={1150} /><g />
  {q <= 0 ? <Bloque x={520} y={990} s={1.15} grieta={k} /> : <>{[-1, 1].map((l) => <Bloque key={l} x={520 + l * (90 + q * 130)} y={1050} s={0.62} giro={l * q * 28} grieta={1} />)}<Bloque x={540} y={1080} s={0.4} giro={q * 60} /></>}
  <Pow x={540} y={940} t={(f - a - 4) / 13} tam={620} /><Txt f={f} a={g ? a : 9999} y={410} tam={190} color={ROJO}>¡CRAC!</Txt>
  <Cartel x={540} y={410} s={g ? 0 : pop(f, 2)} tam={66}>PROBLEMA N.º 1</Cartel>
</>); });
const Prueban = plano("camara", [0.45, 0.52, 1.12, 0.55, 0.54, 1.3], ({ f, E }) => { const n = f < E("otra") - 2 ? 1 : f < E("y nada") - 2 ? 2 : 3; const h = f % 18; return (<>
  {P("p5", 220, 1520, 1.35, PYKE, { cara: "triste", mira: 0.8, gota: (f % 40) / 40 }, Li)}{P("k1", 860, 1520, 1.35, CIENTIFICO, { cara: "enfadado", mira: 0.8, manoB: { x: 130, y: -300 + Math.sin(f / 3) * 70 }, enMano: Martillo }, Li, true)}
  <Mesa y={1200} /><Bloque x={540} y={1075} s={0.85} grieta={suave(h, 6, 10)} /><Pow x={540} y={1030} t={(h - 6) / 9} tam={400} />
  <Txt f={f} a={0} y={420} tam={130} color={n === 3 ? ROJO : "#fff"}>{n === 3 ? "NADA" : `PRUEBA ${n}`}</Txt>
</>); });
const Cubo: D<{ children?: React.ReactNode }> = ({ x, y, s = 1, children }) => <Suelto x={x} y={y} s={s}><G><ellipse cy={-150} rx={210} ry={48} fill="#8a949c" /><ellipse cy={-146} rx={184} ry={36} fill="#8cd0f0" strokeWidth={6} />{children}<path d="M -210 -150 L -160 160 Q 0 200 160 160 L 210 -150 Q 0 -56 -210 -150 Z" fill="#a8b4bc" /><path d="M -190 -40 Q 0 40 190 -40" fill="none" strokeWidth={7} /></G></Suelto>;
const Echan = plano("camara", [0.52, 0.56, 1.3, 0.48, 0.58, 1.5], ({ f }) => (<>
  <Cubo x={540} y={1100} s={1.25} />
  <Suelto x={760} y={560} s={1.15} giro={-52 + Math.sin(f / 4) * 6}><G><path d="M -100 -130 H 100 L 120 130 H -120 Z" fill="#c8a468" /><path d="M -100 -130 Q 0 -90 100 -130" fill="#8a6a3a" /><path d="M -60 20 H 60" strokeWidth={6} /></G></Suelto>
  {Array.from({ length: 24 }, (_, i) => { const t = ((f * 1.6 + i * 7) % 26) / 26; return <Suelto key={i} x={590 - t * 60 + ((i * 37) % 110)} y={610 + t * 330} s={1} giro={i * 40 + f * 8}><rect x={-18} y={-6} width={36} height={12} rx={4} fill={i % 2 ? "#d8b878" : "#a87a40"} stroke={TINTA} strokeWidth={4} /></Suelto>; })}
  <Cartel x={500} y={350} s={pop(f, 3)} tam={64}>¿SERÁ UNA BROMA?</Cartel>
</>), { desenfoque: 6 });
const Pulpa = plano("camara", [0.5, 0.52, 1.25, 0.5, 0.54, 1.42], ({ f }) => (<>
  <Halo x={540} y={930} r={460} semilla={3} /><Mesa y={1170} /><Bloque x={520} y={1000} s={1.25 * pop(f, 0)} pulpa />
  <Txt f={f} a={3} y={380} tam={92} color="#f2d040">HIELO + PULPA</Txt><Cartel x={540} y={550} s={pop(f, 10)} tam={60} giro={3}>86 % + 14 %</Cartel>
</>), { desenfoque: 3 });
const Tiro = plano("camara", [0.45, 0.52, 1.15, 0.55, 0.54, 1.32], ({ f, E }) => { const a = E("tiro") - 1; return (<>
  {P("m4", 260, 1500, 1.45, MARINO2, { cara: "chulo", mira: 0.9, manoB: { x: 160, y: -215 }, enMano: <g {...Trazo}><path d="M -6 26 L 2 -14 H 92 V 8 H 26 L 16 34 Z" fill="#5a626a" strokeWidth={7} /></g> }, Li)}
  <Mesa y={1230} /><Bloque x={810} y={1100} s={0.85} pulpa /><Pow x={650} y={1190} t={(f - a) / 10} tam={380} />
  <Txt f={f} a={a} y={440} tam={190} color="#f2d040">¡PUM!</Txt>
</>); });
const Rebota = plano("camara", [0.55, 0.52, 1.2, 0.46, 0.52, 1.36], ({ f, E }) => { const a = E("rebotó") - 6; const pts = [[760, 1030], [140, 640], [900, 480], [240, 880], [980, 700], [1400, 200]]; const t = Math.max(0, Math.min(4.99, (f - 2) / 6)); const i = Math.floor(t), k = t - i; const bx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, by = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k; return (<>
  {P("m5", 200, 1530, 1.25, MARINO2, { cara: "susto", manoA: { x: -60, y: -420 }, manoB: { x: 60, y: -420 }, salto: golpeado(f, 4, 14) }, Li)}{P("p6", 480, 1570, 1.2, PYKE, { cara: "susto", manoA: { x: -60, y: -420 }, manoB: { x: 60, y: -420 } }, Li)}
  <Bloque x={820} y={1120} s={0.95} pulpa cara />
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d={`M ${pts[0].join(" ")} ` + pts.slice(1, i + 1).map((q) => `L ${q.join(" ")}`).join(" ") + ` L ${bx} ${by}`} stroke="#fff2a0" strokeWidth={9} strokeDasharray="26 18" fill="none" /><circle cx={bx} cy={by} r={17} fill="#e8b830" stroke={TINTA} strokeWidth={8} /></svg>
  <Txt f={f} a={a} y={350} tam={150} color="#f2d040">¡REBOTA!</Txt>
</>); });
const Nadie = plano("camara", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => { const a = E("nadie"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />{primerPlano("p7", f, dur, PYKE, { cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }, Li)}</>); }, { desenfoque: 9, bloom: 0.7 });
/** Interior del material: cristales de hielo y fibras. */
const Dentro: React.FC<{ f: number; fibras: number; grieta: number }> = ({ f, fibras, grieta }) => <Suelto x={540} y={860} s={1}><G><clipPath id="lupa"><circle r={400} /></clipPath><circle r={400} fill={HIELO} /><g clipPath="url(#lupa)">{Array.from({ length: 49 }, (_, i) => { const r = Math.floor(i / 7), c = i % 7; return <polygon key={i} points="0,-76 66,-38 66,38 0,76 -66,38 -66,-38" transform={`translate(${(c - 3) * 134 + (r % 2 ? 67 : 0)} ${(r - 3) * 116})`} fill={["#d8f3fc", "#bfe8f8", "#a8daf0"][i % 3]} stroke="#6ab0d4" strokeWidth={5} />; })}
  {grieta > 0 && <path d="M 20 -420 L -30 -300 L 40 -220 L -20 -130 L 10 -86" fill="none" strokeWidth={22} strokeDasharray={420} strokeDashoffset={420 * (1 - grieta)} />}
  {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M ${-420} ${-330 + i * 72} q 210 ${i % 2 ? 90 : -80} 420 ${i % 3 ? 20 : -30} t 420 ${i % 2 ? -40 : 50}`} stroke="#8a5a2a" strokeWidth={i % 2 ? 24 : 18} fill="none" strokeDasharray={1000} strokeDashoffset={1000 * (1 - Math.max(0, Math.min(1, fibras * 2 - i * 0.09)))} />)}</g><circle r={400} fill="none" stroke="#e8c850" strokeWidth={26} /><circle r={414} fill="none" /></G></Suelto>;
const Fibras = plano("camara", [0.5, 0.5, 1.4, 0.5, 0.5, 1.55], ({ f, E }) => (<><Dentro f={f} fibras={suave(f, 3, 34)} grieta={0} /><Txt f={f} a={E("esqueleto") - 5} y={350} tam={98}>UN ESQUELETO</Txt></>), { desenfoque: 8 });
const Frenan = plano("camara", [0.5, 0.5, 1.5, 0.5, 0.5, 1.62], ({ f, E }) => { const a = E("grietas") - 4; return (<><Dentro f={f} fibras={1} grieta={suave(f, 2, a)} /><Pow x={550} y={775} t={(f - a) / 12} tam={380} /><Txt f={f} a={a} y={360} tam={150} color={ROJO}>¡ALTO!</Txt></>); }, { desenfoque: 8 });
const Funde = plano("lago", [0.45, 0.55, 1.2, 0.55, 0.55, 1.35], ({ f }) => (<>
  <Halo x={860} y={440} r={260} semilla={5} /><Suelto x={860} y={440} s={1}><G><circle r={96} fill="#ffd23a" />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M 122 0 H 164" transform={`rotate(${i * 36 + f * 2})`} strokeWidth={15} />)}</G></Suelto>
  <Charco x={500} y={1190} k={0.7 + f * 0.004} /><Bloque x={480} y={1000} s={1.3} pulpa /><Gotas x={480} y={900} f={f} ancho={420} caida={270} />
</>), { desenfoque: 3 });
const Abrigo = plano("lago", [0.5, 0.55, 1.3, 0.5, 0.56, 1.45], ({ f, E }) => { const a = E("abrigo") - 6; const k = pop(f, a); return (<>
  <Bloque x={530} y={980} s={1.45} pulpa cara />
  <Suelto x={530} y={980} s={1.45 * k}><G><path d="M -190 -40 Q 0 20 190 -40 L 186 6 Q 0 66 -186 6 Z" fill="#c8402a" transform="translate(0 74)" /><path d="M 90 90 L 130 210 L 74 220 L 50 104 Z" fill="#c8402a" /><path d="M -130 -130 Q 20 -330 190 -130 Z" fill="#3a6ea8" /><path d="M -140 -130 H 200" stroke="#fff" strokeWidth={34} /><circle cx={30} cy={-246} r={30} fill="#fff" /></G></Suelto>
  <Txt f={f} a={a} y={390} tam={112} color="#f2d040">¡ABRIGADITO!</Txt>
</>); }, { desenfoque: 6 });
const Modelo: D = ({ x, y, s = 1 }) => <Suelto x={x} y={y} s={s}><G><path d="M -330 0 H 330 L 300 130 H -300 Z" fill={HIELO} /><path d="M -300 -120 H 300 V 0 H -300 Z" fill="#b88a5a" /><path d="M -340 -116 L 0 -210 L 340 -116 Z" fill="#8a5a34" />{[-200, -70, 60, 190].map((q) => <rect key={q} x={q - 26} y={-84} width={52} height={50} fill="#ffe9a0" strokeWidth={7} />)}</G></Suelto>;
const Lago = plano("lago", [0.42, 0.45, 1.1, 0.56, 0.47, 1.26], ({ f, E }) => (<>
  <Modelo x={540} y={1030 + Math.sin(f / 9) * 6} s={1.15} /><Olas y={1130} f={f} color="#3aa8b0" amp={12} />
  <Txt f={f} a={E("Canadá") - 3} y={360} tam={140}>CANADÁ</Txt><Txt f={f} a={E("mil toneladas") - 3} y={530} tam={84} color="#f2d040" giro={2}>1.000 TONELADAS</Txt>
</>));
const Verano = plano("lago", [0.56, 0.45, 1.2, 0.46, 0.47, 1.36], ({ f, dur }) => { const m = ["JUNIO", "JULIO", "AGOSTO"][Math.min(2, Math.floor((f / dur) * 3.4))]; return (<>
  <Halo x={870} y={420} r={300} semilla={5} /><Modelo x={700} y={1060} s={0.85} />{P("p8", 230, 1400, 1.35, PYKE, { cara: "feliz", manoA: { x: -110, y: -390 }, manoB: { x: 110, y: -390 }, arriba: Math.abs(Math.sin(f / 3)) * 30 }, LUZ_ATARDECER)}<Olas y={1130} f={f} color="#3aa8b0" amp={12} />
  <Cartel x={540} y={420} s={pop(f, 0)} tam={110} color={ROJO}>{m}</Cartel>
</>); });
const Cancelado = plano("despacho", [0.5, 0.5, 1.25, 0.5, 0.5, 1.4], ({ f, E }) => { const a = E("nunca zarpó"); const k = 1 + (1 - suave(f, a, a + 5)) * 2; return (<>
  <Suelto x={540} y={830} s={1} giro={-2}><G><rect x={-450} y={-300} width={900} height={640} rx={8} fill="#2a5a9a" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M -440 ${-230 + i * 80} H 440 M ${-360 + i * 104} -292 V 332`} stroke="#5a8ac8" strokeWidth={3} />)}</G></Suelto><div style={{ position: "absolute", inset: 0, filter: "grayscale(0.4) brightness(1.15)" }}><Portaaviones x={540} y={850} s={0.78} aviones={2} /></div>
  {f >= a && <Cartel x={540} y={880} s={k} giro={-14} fondo="rgba(255,240,235,0.92)" color={ROJO} tam={104}>CANCELADO</Cartel>}
</>); }, { desenfoque: 6 });
const Lejos = plano("mar", [0.42, 0.42, 1.12, 0.58, 0.42, 1.3], ({ f, E }) => (<>
  <Olas y={1180} f={f} />{[0, 1, 2].map((i) => <Avion key={i} x={-320 + i * 230 + f * 11} y={780 + i * 130 - f * 1.2} s={1.25} giro={-5} color={["#6a8a5a", "#8a949c", "#6a8a5a"][i]} />)}
  <Cartel x={540} y={370} s={pop(f, 0)} color={ROJO} tam={92}>¡CARÍSIMO!</Cartel><Txt f={f} a={E("lejos") - 6} y={540} tam={96} color="#f2d040" giro={3}>YA LLEGAN</Txt>
</>));

export const IDEA: IdeaDef = conMarca({
  id: "ys171", fondos: ["mar", "despacho", "camara", "lago"], musica: "mischief-maker.mp3",
  planos: [
    { C: hacerBarco(false), empieza: null, entrada: "nada" }, { C: Cincel, empieza: "un barco", entrada: "barrido" }, { C: Atlantico, empieza: "Océano", entrada: "barrido" }, { C: Subs, empieza: "Los submarinos", entrada: "barrido" },
    { C: Hueco, empieza: "Y en medio", entrada: "barrido" }, { C: Presenta, empieza: "Geoffrey", entrada: "barrido" }, { C: Idea, empieza: "tiene una", entrada: "fundido" }, { C: Gigante, empieza: "Un portaaviones", entrada: "barrido" },
    { C: Derrite, empieza: "De hielo pero", entrada: "barrido" }, { C: Risas, empieza: "Muchos", entrada: "barrido" }, { C: Winston, empieza: "A Churchill", entrada: "barrido" }, { C: Rompe, empieza: "Primer", entrada: "barrido" },
    { C: Prueban, empieza: "Prueban", entrada: "fundido" }, { C: Echan, empieza: "Hasta que", entrada: "barrido" }, { C: Pulpa, empieza: "pulpa de", entrada: "barrido" }, { C: Tiro, empieza: "Y cuentan", entrada: "barrido" }, { C: Rebota, empieza: "y la bala", entrada: "barrido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" }, { C: Fibras, empieza: "Las fibras", entrada: "barrido" }, { C: Frenan, empieza: "y frenan", entrada: "fundido" }, { C: Funde, empieza: "Y cuando", entrada: "barrido" }, { C: Abrigo, empieza: "la pulpa se", entrada: "barrido" },
    { C: Lago, empieza: "En un lago", entrada: "barrido" }, { C: Verano, empieza: "Y aguanta", entrada: "barrido" }, { C: Cancelado, empieza: "Pero el", entrada: "barrido" }, { C: Lejos, empieza: "Era", entrada: "barrido" }, { C: hacerBarco(true), empieza: "Tú te", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "construir" }, { archivo: "tok.wav", en: "barco" }, { archivo: "chapuzon.wav", en: "Atlántico", vol: 0.5, corta: 40 }, { archivo: "impacto.wav", en: "hunden", vol: 0.7 }, { archivo: "balon.wav", en: "no llegan", vol: 0.5 }, { archivo: "ding.wav", en: "Geoffrey" }, { archivo: "ding.wav", en: "idea" },
    { archivo: "claxon.wav", en: "gigante", vol: 0.35, corta: 30 }, { archivo: "chapuzon.wav", en: "derrite", vol: 0.5, corta: 30 }, { archivo: "aplausos.wav", en: "Muchos", vol: 0.3, corta: 40 }, { archivo: "pop.wav", en: "encanta" }, { archivo: "impacto.wav", en: "parte" }, { archivo: "golpe.wav", en: "vez" }, { archivo: "golpe.wav", en: "otra" }, { archivo: "balon.wav", en: "nada", vol: 0.5 },
    { archivo: "whoosh2.wav", en: "ingrediente", vol: 0.6 }, { archivo: "ding.wav", en: "madera" }, { archivo: "impacto.wav", en: "tiro" }, { archivo: "golpe.wav", en: "bala" }, { archivo: "ding.wav", en: "rebotó" }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "pop.wav", en: "esqueleto" }, { archivo: "golpe.wav", en: "grietas" },
    { archivo: "chapuzon.wav", en: "funde", vol: 0.35, corta: 24 }, { archivo: "pop.wav", en: "abrigo" }, { archivo: "ding.wav", en: "Canadá" }, { archivo: "aplausos.wav", en: "verano", vol: 0.4, corta: 36 }, { archivo: "golpe.wav", en: "zarpó" }, { archivo: "monedas.wav", en: "carísimo" }, { archivo: "whoosh2.wav", en: "lejos", vol: 0.6 },
  ],
}, PYKE, { bucle: "Tú te" });
