// Short 174 · El de Havilland Mosquito (1938–1945). Fuentes: IWM; RAF Museum; Smithsonian NASM; Air & Space Forces Magazine.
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
const GEO: Personaje = { ropa: "#7a5a3a", ropaOscura: "#5a4028", botones: "#e8d8a8", sombrero: "ninguno", pelo: "#9a9a9a", bigote: "#9a9a9a", zapatos: "#2a1a10", fijo: true };
const MIN: Personaje = { ropa: "#3a3f4c", ropaOscura: "#272b36", botones: "#d8d8d8", sombrero: "bombin", colorSombrero: "#1e2028", pelo: "#5a4030", bigote: "#5a4030", zapatos: "#111", fijo: true };
const MIN2: Personaje = { ...MIN, ropa: "#5a4a5a", ropaOscura: "#40343f", sombrero: "ninguno", pelo: "#c8c8c8", bigote: null };
const FRE: Personaje = { ropa: "#5a7090", ropaOscura: "#43566f", botones: "#f2d060", sombrero: "gorra", colorSombrero: "#43566f", pelo: "#4a3626", bigote: "#4a3626", zapatos: "#111", fijo: true };
const CAR: Personaje = { ropa: "#d86a3a", ropaOscura: "#b04e24", botones: null, delantal: "#e8d8b0", sombrero: "gorra", colorSombrero: "#3a6a5a", pelo: "#6a3a1a", zapatos: "#3a2414", fijo: true };
const PIL: Personaje = { ropa: "#8a5a30", ropaOscura: "#684020", botones: null, bufanda: "#f6f2e6", sombrero: "gorro", colorSombrero: "#6a4020", pelo: "#3a2414", zapatos: "#111", fijo: true };

const Helice: React.FC<{ x: number; y: number; f: number; r?: number }> = ({ x, y, f, r = 130 }) => <g transform={`translate(${x} ${y})`}><ellipse rx={20} ry={r} fill="#ffffff" opacity={0.35} stroke="none" /><ellipse rx={9} ry={Math.abs(Math.cos(f * 1.1)) * r + 8} fill="#3a3a44" strokeWidth={4} /><path d="M -14 -24 Q 34 0 -14 24 Z" fill="#c83a3a" strokeWidth={7} /></g>;
const Escarapela: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 38 }) => <g transform={`translate(${x} ${y})`} stroke="none"><circle r={r} fill="#2a4a8a" /><circle r={r * 0.68} fill="#fff" /><circle r={r * 0.36} fill="#c8303a" /></g>;
/** Bimotor de madera, de perfil, mirando a la derecha. */
const Mosq: D<{ f?: number }> = ({ x, y, s = 1, giro = 0, f = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G>
  <path d="M -400 -10 L -470 -190 Q -390 -215 -300 -50 Z" fill="#b87838" />
  <path d="M 130 -84 Q 180 -165 260 -146 Q 320 -118 334 -62 Z" fill="#bfe8f6" /><path d="M 214 -150 V -84" strokeWidth={7} />
  <path d="M -430 -20 Q -200 -84 120 -92 Q 340 -82 408 0 Q 340 74 100 78 Q -200 54 -430 14 Z" fill="#dba45a" />
  <path d="M -380 -14 Q -120 -52 180 -58 M -350 8 Q -100 -18 120 -24 M -260 26 Q -40 50 180 48" fill="none" stroke="#a86a2c" strokeWidth={6} />
  <Escarapela x={-150} y={0} /><path d="M -460 -14 H -330 Q -310 0 -330 12 H -460 Z" fill="#c88a44" />
  <path d="M -60 50 Q 60 26 180 44 L 160 72 Q 40 84 -70 70 Z" fill="#c88a44" /><path d="M -30 56 Q 120 4 300 26 Q 326 56 296 90 Q 120 118 -30 84 Z" fill="#b87838" /></G><G><Helice x={322} y={56} f={f} /></G></Suelto>;
const Spit: D<{ f?: number }> = ({ x, y, s = 1, giro = 0, f = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G>
  <path d="M -320 -10 L -370 -140 Q -310 -160 -240 -36 Z" fill="#5a7a48" /><path d="M -30 -62 Q 10 -124 60 -116 Q 100 -104 116 -56 Z" fill="#bfe8f6" />
  <path d="M -340 -16 Q -160 -62 60 -64 Q 260 -60 320 0 Q 260 52 60 56 Q -160 42 -340 12 Z" fill="#6f8f58" /><path d="M -200 -36 Q -100 -20 -60 -52 M 60 50 Q 110 0 200 -44" fill="none" stroke="#8a6a44" strokeWidth={26} />
  <Escarapela x={-140} y={0} r={30} /><path d="M -60 26 Q 40 6 140 24 Q 120 60 0 58 Q -60 52 -60 26 Z" fill="#5a7a48" /></G><G><Helice x={334} y={0} f={f} r={110} /></G></Suelto>;
const Nubes: React.FC<{ g: number; v?: number }> = ({ g, v = 26 }) => <>{[0, 1, 2, 3, 4].map((i) => { const x = 1500 - ((g * v * (1 + (i % 3) * 0.35) + i * 420) % 2000); return <Suelto key={i} x={x} y={[600, 1210, 760, 1130, 520][i]} s={0.8 + (i % 3) * 0.3}><path d="M -110 30 Q -130 -20 -70 -26 Q -40 -80 20 -50 Q 80 -70 90 -16 Q 140 0 110 30 Z" fill="#fff" opacity={0.75} /></Suelto>; })}</>;
const Rayas: React.FC<{ g: number; color?: string }> = ({ g, color = "#fff" }) => <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{Array.from({ length: 12 }, (_, i) => { const x = 1300 - ((g * (60 + (i % 4) * 14) + i * 310) % 1700); return <path key={i} d={`M ${x} ${540 + ((i * 137) % 700)} h ${160 + (i % 3) * 80}`} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={0.6} />; })}</svg>;
const Aspa: D = ({ x, y, s = 1 }) => <Suelto x={x} y={y} s={s}><G><path d="M -190 -190 L 190 190 M 190 -190 L -190 190" strokeWidth={76} /><path d="M -190 -190 L 190 190 M 190 -190 L -190 190" stroke={ROJO} strokeWidth={52} /></G></Suelto>;
const Canon: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><rect x={-60} y={-44} width={330} height={62} rx={10} fill="#6a727c" /><rect x={250} y={-54} width={50} height={82} rx={10} fill="#4a525c" /><path d="M -220 -70 H -40 V 60 H -220 Q -260 -5 -220 -70 Z" fill="#7c8690" /><circle cx={-120} cy={90} r={70} fill="#5a4a3a" /><circle cx={-120} cy={90} r={22} fill="#c8a050" /></G></Suelto>;
const Metra: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G>{[-40, 30].map((d) => <g key={d}><rect x={-200} y={d - 26} width={200} height={52} rx={8} fill="#5a626c" /><rect x={0} y={d - 14} width={260} height={28} fill="#8a949e" />{[40, 90, 140, 190].map((q) => <circle key={q} cx={q} cy={d} r={5} fill={TINTA} strokeWidth={2} />)}</g>)}<path d="M -120 60 L -170 190 M -80 60 L -30 190" strokeWidth={20} /></G></Suelto>;
const Plano: D<{ children?: React.ReactNode }> = ({ x, y, s = 1, giro = 0, children }) => <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${giro}deg) scale(${s})` }}><Suelto x={0} y={0} s={1}><G><rect x={-400} y={-250} width={800} height={500} rx={10} fill="#2a5a9a" /></G>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-320 + i * 80} -240 V 240`} stroke="#6a9ad4" strokeWidth={2} />)}{[-160, -80, 0, 80, 160].map((q) => <path key={q} d={`M -390 ${q} H 390`} stroke="#6a9ad4" strokeWidth={2} />)}</Suelto>{children}</div>;
const Mansion: D = ({ x, y, s = 1 }) => <Suelto x={x} y={y} s={s}><G><path d="M -330 -180 L -200 -300 L -70 -180 Z M 70 -180 L 200 -300 L 330 -180 Z M -150 -190 L 0 -260 L 150 -190 Z" fill="#7a3a34" /><rect x={-330} y={-185} width={660} height={330} fill="#c8845a" /><path d="M -280 -290 V -240 M 280 -290 V -240" strokeWidth={44} /><path d="M -280 -290 V -240 M 280 -290 V -240" stroke="#a85a40" strokeWidth={28} />{[-250, -140, 90, 200].flatMap((q) => [-140, 0].map((w) => <rect key={`${q}${w}`} x={q} y={w} width={56} height={84} fill="#ffe08a" />))}<path d="M -44 145 V 40 Q 0 -10 44 40 V 145 Z" fill="#5a3420" /></G></Suelto>;
const Piano: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><rect x={-260} y={-260} width={520} height={270} rx={14} fill="#8a4a24" /><rect x={-220} y={-220} width={440} height={120} rx={10} fill="#a85e30" /><rect x={-290} y={-10} width={580} height={66} rx={8} fill="#fbf8ee" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${-248 + i * 41} -8 V 54`} strokeWidth={4} />)}{[0, 1, 3, 4, 5, 7, 8, 10, 11].map((i) => <rect key={i} x={-262 + i * 41} y={-10} width={24} height={38} fill={TINTA} strokeWidth={2} />)}<path d="M -290 56 H 290 V 90 H -290 Z" fill="#8a4a24" /><path d="M -250 90 V 230 M 250 90 V 230" strokeWidth={44} /><path d="M -250 90 V 226 M 250 90 V 226" stroke="#8a4a24" strokeWidth={26} /></G></Suelto>;
const Nota: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 26 0 V -110 L 90 -90 V -60 L 26 -80" fill="#fff" /><ellipse cx={0} cy={0} rx={32} ry={24} fill="#fff" /></G></Suelto>;
const Capa: D<{ color: string; veta: string; h?: number }> = ({ x, y, s = 1, color, veta, h = 60 }) => <Suelto x={x} y={y} s={s}><G><path d="M -300 -70 L -200 -170 H 380 L 300 -70 Z" fill={color} /><rect x={-300} y={-70} width={600} height={h} fill={color} /><path d={`M 300 -70 L 380 -170 V ${-170 + h} L 300 ${-70 + h} Z`} fill={veta} /><path d="M -190 -96 Q -40 -140 120 -100 T 320 -130 M -120 -146 H 90" fill="none" stroke={veta} strokeWidth={6} /></G></Suelto>;
const Sierra: D = ({ x, y, s = 1, giro = 0 }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M -60 -40 L 280 -14 V 20 L -60 50 Z" fill="#d4dce2" /><path d="M -60 50 L 280 20" strokeDasharray="4 18" strokeWidth={16} /><path d="M -190 -60 H -50 V 64 H -190 Q -220 0 -190 -60 Z M -160 -20 H -90 V 26 H -160 Z" fill="#a85e30" fillRule="evenodd" /></G></Suelto>;

// 1 y último: el carpintero, a caballo de su avión de madera, junto al Spitfire.
const hacerCarrera = (vuelta: boolean) => plano("cielo", [0.5, 0.5, 1.12, 0.5, 0.5, 1.12], ({ f, dur }) => { const g = vuelta ? dur - 1 - f : f; const b = Math.sin(g / 8) * 16; return (<>
  <Nubes g={g} /><Spit x={330 - g * 0.5} y={730 + Math.sin(g / 7) * 14} s={0.62} f={g} />
  {P("c1", 500, 1165 + b, 1.15, CAR, { cara: "feliz", manoB: { x: 128, y: -330 + Math.sin(g / 3) * 26 }, manoA: { x: -90, y: -190 }, mira: 0.7, parpadeo: 40, enMano: <G><path d="M 0 20 V -80" strokeWidth={22} /><rect x={-44} y={-112} width={88} height={44} rx={6} fill="#8a949e" /></G> })}
  <Mosq x={560} y={1080 + b} s={1.02} f={g} giro={Math.sin(g / 10) * 2} />
</>); }, { vuelta, mano: 0 });
const Adelanta = plano("cielo", [0.4, 0.5, 1.2, 0.6, 0.5, 1.35], ({ f }) => { const t = suave(f, 0, 26); return (<><Rayas g={f} /><Spit x={640 - t * 330} y={700} s={0.8} f={f} /><Mosq x={-100 + t * 690} y={1020} s={1.15} f={f} giro={-3} /><Txt f={f} a={12} y={480} tam={170} color="#f2d040">¡ÑIAAU!</Txt></>); }, { desenfoque: 3 });
const Ingla = plano("pista", [0.42, 0.5, 1.1, 0.57, 0.52, 1.28], ({ f, E }) => (<>{P("g1", 300 + f * 1.6, 1490, 1.35, GEO, { cara: "normal", andar: f / 4, mira: 0.8 })}<Txt f={f} a={0} y={370} tam={148}>INGLATERRA</Txt><Txt f={f} a={E("mil") - 2} y={560} tam={190} color="#f2d040" giro={2}>1938</Txt></>));
const Presenta = plano("taller", [0.5, 0.5, 1.3, 0.5, 0.52, 1.46], ({ f, dur }) => (<>{primerPlano("g2", f, dur, GEO, { cara: "chulo", parpadeo: 5 }, Li)}<Cartel x={540} y={370} s={pop(f, 0)} fondo="#7a5a3a" color="#fff" tam={58}>GEOFFREY DE HAVILLAND</Cartel></>), { desenfoque: 7 });
const Propone = plano("taller", [0.55, 0.5, 1.15, 0.46, 0.52, 1.3], ({ f, E }) => { const a = E("madera") - 4; return (<><Plano x={560} y={790} s={1.08 * pop(f, 0)} giro={-2}><Mosq x={10} y={20} s={0.76} f={0} /></Plano>{P("g3", 220, 1560, 1.35, GEO, { cara: "feliz", mira: 0.9, manoB: { x: 130, y: -330 } }, Li)}<Txt f={f} a={a} y={430} tam={170} color="#f2d040">¡DE MADERA!</Txt></>); }, { desenfoque: 3 });
const quita = (C: D, txt: string, z: number) => plano("taller", [0.45, 0.5, 1.3 + z, 0.55, 0.5, 1.45 + z], ({ f }) => (<><C x={520} y={870} s={1.35 * pop(f, 0)} giro={-8} /><Aspa x={540} y={880} s={1.2 * pop(f, 12)} /><Txt f={f} a={12} y={440} tam={112} color="#fff">{txt}</Txt></>), { desenfoque: 7 });
const Prisa = plano("cielo", [0.45, 0.45, 1.3, 0.6, 0.45, 1.5], ({ f, E }) => (<><Rayas g={f} /><Mosq x={300 + f * 9} y={900} s={1.15} f={f} giro={-5} /><Txt f={f} a={E("prisa") - 4} y={480} tam={210} color={ROJO}>¡PRISA!</Txt></>), { desenfoque: 3 });
const Ministerio = plano("ministerio", [0.44, 0.5, 1.1, 0.56, 0.52, 1.26], ({ f, E }) => (<>{P("m1", 290, 1500, 1.5, MIN, { cara: "enfadado", mira: 0.8, manoA: { x: -30, y: -175 }, manoB: { x: 40, y: -175 } }, Li)}{P("m2", 800, 1500, 1.5, MIN2, { cara: "susto", mira: 0.8, salto: golpeado(f, 8) }, Li, true)}<Cartel x={540} y={470} s={pop(f, E("ministerio") - 6)} tam={70}>MINISTERIO DEL AIRE</Cartel></>));
const Burla = plano("ministerio", [0.5, 0.5, 1.4, 0.5, 0.52, 1.6], ({ f, dur, E }) => (<>{primerPlano("m3", f, dur, MIN, { cara: "feliz", habla: true, arriba: Math.abs(Math.sin(f / 2.4)) * 10 }, Li)}<JaJa f={f} y={620} /><Cartel x={540} y={400} s={pop(f, E("otra") - 4)} color={ROJO} tam={82}>¡QUÉ ANTIGUO!</Cartel></>), { desenfoque: 7 });
const Freeman = plano("ministerio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.46], ({ f, dur, E }) => (<>{primerPlano("r1", f, dur, FRE, { cara: "chulo", parpadeo: 9 }, Li)}<Cartel x={540} y={380} s={pop(f, E("jefe") - 4)} fondo="#43566f" color="#fff" tam={78}>WILFRID FREEMAN</Cartel></>), { desenfoque: 7 });
const Mote = plano("taller", [0.45, 0.52, 1.15, 0.55, 0.54, 1.34], ({ f, E }) => { const a = E("locura") - 4; return (<><Mosq x={540} y={930} s={1.15} f={0} /><Cartel x={540} y={620} s={pop(f, a)} giro={-5} color={ROJO} tam={74}>LA LOCURA DE FREEMAN</Cartel><Pow x={540} y={620} t={(f - a) / 12} tam={620} /></>); }, { desenfoque: 3 });
const Escondidas = plano("ministerio", [0.5, 0.52, 1.35, 0.5, 0.54, 1.55], ({ f }) => (<><div style={{ position: "absolute", inset: "-200px", background: "radial-gradient(circle at 50% 50%, rgba(10,10,40,0) 15%, rgba(6,6,30,0.85) 62%)" }} /><Halo x={800} y={960} r={330} semilla={3} />{P("g4", 420, 1500, 1.6, GEO, { cara: "normal", mira: Math.sin(f / 6), manoB: { x: 22, y: -262 } }, Li)}<Plano x={790} y={1120} s={0.5} giro={6}><Mosq x={0} y={20} s={0.7} /></Plano><Txt f={f} a={5} y={480} tam={190}>¡CHSSS!</Txt></>));
const LaMansion = plano("pista", [0.5, 0.44, 1.1, 0.5, 0.47, 1.28], ({ f, E }) => (<><Suelto x={540} y={1130} s={1}><ellipse rx={560} ry={130} fill="#3a78b0" stroke={TINTA} strokeWidth={9} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${-430 + i * 160 + Math.sin(f / 8 + i) * 18} ${76 - (i % 2) * 22} q 30 -14 60 0 t 60 0`} fill="none" stroke="#bfe4fa" strokeWidth={7} strokeLinecap="round" />)}<ellipse cy={-10} rx={400} ry={66} fill="#5a8a4a" stroke={TINTA} strokeWidth={7} /></Suelto><Mansion x={540} y={985} s={1.02} /><Txt f={f} a={E("agua") - 6} y={460} tam={118} color="#8cd0ff">¡CON FOSO!</Txt></>), { tinte: "rgba(10,20,80,0.42)" });
const GranDia = plano("pista", [0.44, 0.5, 1.1, 0.56, 0.52, 1.28], ({ f, E }) => (<><Spit x={730} y={840} s={0.72} f={f} /><Mosq x={440} y={1090} s={0.98} f={f} /><Cartel x={540} y={410} s={pop(f, 3)} color={ROJO} tam={86}>FEBRERO DE 1941</Cartel><Txt f={f} a={E("contra") - 3} y={600} tam={130} color="#f2d040">CONTRA</Txt></>));
const Despegan = plano("pista", [0.45, 0.62, 1.3, 0.55, 0.38, 1.3], ({ f }) => (<><Spit x={250 + f * 13} y={900 - f * 9} s={0.75} f={f} giro={-20} /><Mosq x={160 + f * 13} y={1180 - f * 8} s={0.95} f={f} giro={-18} /></>));
const Aceleran = plano("cielo", [0.5, 0.5, 1.4, 0.5, 0.5, 1.65], ({ f, dur }) => (<><Rayas g={f} />{primerPlano("p1", f, dur, PIL, { cara: "enfadado", mira: 0.9, gota: (f % 24) / 24, manoA: { x: -70, y: -120 }, manoB: { x: 70, y: -120 } })}<Txt f={f} a={0} y={400} tam={150} color={ROJO}>¡A FONDO!</Txt></>), { desenfoque: 6 });
const Escapa = plano("cielo", [0.4, 0.5, 1.15, 0.62, 0.5, 1.35], ({ f, E }) => { const t = suave(f, 0, E("escapa") + 6); return (<><Rayas g={f} />{P("p2", 270 - t * 90, 1005, 0.8, PIL, { cara: "susto", mira: 1 })}<Spit x={260 - t * 90} y={960} s={0.8} f={f} /><Mosq x={300 + t * 470} y={720 - t * 40} s={0.95} f={f} giro={-4} /><Txt f={f} a={E("escapa") - 4} y={450} tam={150} color="#f2d040">¡ADIÓÓÓS!</Txt></>); });
const Veloz = plano("cielo", [0.5, 0.45, 1.4, 0.5, 0.45, 1.55], ({ f }) => { const a = -120 + suave(f, 2, 26) * 215 + Math.sin(f) * 3; return (<><Suelto x={540} y={890} s={1.05}><G><circle r={330} fill="#22242e" /><circle r={330} fill="none" stroke="#dba45a" strokeWidth={26} />{Array.from({ length: 11 }, (_, i) => <path key={i} d="M 0 -290 V -240" stroke={i > 7 ? ROJO : "#fff"} strokeWidth={14} transform={`rotate(${-120 + i * 24})`} />)}<g transform={`rotate(${a})`}><path d="M -16 40 L 0 -230 L 16 40 Z" fill={ROJO} strokeWidth={5} /></g><circle r={34} fill="#dba45a" /></G></Suelto><Txt f={f} a={8} y={470} tam={170} color="#f2d040">+30 KM/H</Txt></>); }, { desenfoque: 6 });
const Nadie = plano("taller", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => { const a = E("nadie habla"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />{primerPlano("c2", f, dur, CAR, { cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }, Li)}</>); }, { desenfoque: 9, bloom: 0.7 });
const Ebanistas = plano("taller", [0.44, 0.5, 1.12, 0.56, 0.52, 1.28], ({ f, E }) => { const k = Math.sin(f / 2.2) * 46; return (<>{P("c3", 270, 1500, 1.5, CAR, { cara: "feliz", mira: 0.8, manoB: { x: 130 + k / 2, y: -190 }, manoA: { x: 60, y: -230 } }, Li)}<Suelto x={680} y={1180} s={1}><G><rect x={-250} y={-40} width={560} height={50} rx={6} fill="#dba45a" /><path d="M -200 10 V 260 M 260 10 V 260" strokeWidth={34} /></G></Suelto><Sierra x={600 + k} y={1075} s={0.95} giro={14} /><Cartel x={540} y={450} s={pop(f, E("ebanistas") - 4)} tam={88}>¡EBANISTAS!</Cartel></>); });
const Pianos = plano("taller", [0.56, 0.5, 1.2, 0.46, 0.52, 1.36], ({ f }) => (<><Piano x={620} y={950} s={1.1} />{P("c4", 230, 1540, 1.4, { ...CAR, ropa: "#4a7a9a", ropaOscura: "#345a74", bigote: "#6a3a1a" }, { cara: "feliz", mira: 0.9, manoB: { x: 130, y: -330 + Math.sin(f / 2) * 20 } }, Li)}{[0, 1, 2].map((i) => <Nota key={i} x={440 + i * 190} y={600 - ((f * 5 + i * 40) % 130)} s={0.9} giro={Math.sin(f / 5 + i) * 16} />)}</>), { desenfoque: 2 });
const Sandwich = plano("taller", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E }) => { const a = E("abedul") - 5; const c = suave(f, a, a + 12); const d = suave(f, a + 6, a + 18); return (<><Capa x={510} y={1140 + (1 - c) * 500} s={1.1} color="#c07a3a" veta="#8a5020" h={40} /><Capa x={510} y={830 - (1 - d) * 700} s={1.1} color="#c07a3a" veta="#8a5020" h={40} /><Txt f={f} a={E("sándwich") - 4} y={430} tam={150} color="#f2d040">SÁNDWICH</Txt></>); }, { desenfoque: 6 });
const Balsa = plano("taller", [0.5, 0.52, 1.5, 0.5, 0.52, 1.65], ({ f, E }) => { const t = suave(f, 0, 14); const j = suave(f, E("dentro") - 2, E("dentro") + 8); return (<><Capa x={510} y={1140 - j * 20} s={1.1} color="#c07a3a" veta="#8a5020" h={40} /><Capa x={510 + (1 - t) * 700} y={985 + j * 40 + Math.sin(f / 5) * 10 * (1 - j)} s={1.1} color="#f6e2b0" veta="#d4b878" h={90} /><Capa x={510} y={810 + j * 130} s={1.1} color="#c07a3a" veta="#8a5020" h={40} /><Cartel x={540} y={460} s={pop(f, 3)} fondo="#f6e2b0" tam={86}>BALSA: LIGERÍSIMA</Cartel></>); }, { desenfoque: 6 });
const Rigido = plano("taller", [0.45, 0.52, 1.2, 0.55, 0.54, 1.36], ({ f }) => { const k = Math.abs(Math.sin(f / 5)); return (<>{P("c5", 440, 990, 1.0, CAR, { cara: "feliz", arriba: k * 70, manoA: { x: -110, y: -300 }, manoB: { x: 110, y: -300 } }, Li)}<Mosq x={540} y={1080} s={1.12} /><Txt f={f} a={3} y={430} tam={150}>¡NI CRUJE!</Txt></>); }, { desenfoque: 3 });
const Aire = plano("cielo", [0.45, 0.5, 1.3, 0.55, 0.5, 1.45], ({ f }) => (<><Mosq x={540} y={920} s={1.12} f={f} /><svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>{[0, 1, 2, 3, 4].map((i) => { const h = i < 3 ? 610 + i * 55 : 1090 + (i - 3) * 60; const c = i < 3 ? -60 + i * 10 : 40; return <path key={i} d={`M 1120 ${h + 60 * (i < 3 ? 1 : -1)} Q 820 ${h + c} 540 ${h} T -40 ${h + 40}`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeDasharray="120 60" strokeDashoffset={-f * 22} />; })}</svg><Txt f={f} a={4} y={450} tam={150} color="#8cd0ff">FSSSSS...</Txt></>), { desenfoque: 3 });
const Pesa = plano("pista", [0.55, 0.5, 1.2, 0.46, 0.52, 1.35], ({ f, E }) => { const g = -suave(f, 4, 20) * 13 + Math.sin(f / 6) * 1.2; const r = (g * Math.PI) / 180; const L = 340; const c = Math.cos(r), z = Math.sin(r); return (<><Suelto x={540} y={760} s={1}><G><path d="M 0 0 V 470 M -140 470 H 140" strokeWidth={30} /><g transform={`rotate(${g})`}><rect x={-L - 10} y={-14} width={2 * L + 20} height={28} rx={10} fill="#c8a050" /></g><circle r={30} fill="#c8a050" /><path d={`M ${L * c} ${L * z} V ${L * z + 160} M ${-L * c} ${-L * z} V ${-L * z + 90}`} /><path d={`M ${L * c - 150} ${L * z + 160} H ${L * c + 150} M ${-L * c - 150} ${-L * z + 90 + 70} H ${-L * c + 150}`} strokeWidth={26} /></G></Suelto><Mosq x={540 + L * c} y={760 + L * z + 80} s={0.34} f={f} /><Canon x={540 - L * c} y={760 - L * z + 40} s={0.45} /><Metra x={540 - L * c} y={760 - L * z - 60} s={0.4} /><Txt f={f} a={E("menos") - 4} y={440} tam={130} color="#f2d040">¡LIGERO!</Txt></>); }, { desenfoque: 3 });
const Vuelve = plano("pista", [0.45, 0.46, 1.1, 0.56, 0.5, 1.28], ({ f, E }) => { const t = suave(f, 0, 34); return (<><Mosq x={300 + t * 280} y={700 + t * 240} s={0.95} f={f} giro={8 * (1 - t)} />{f > 30 && P("p3", 300, 1520, 1.25, PIL, { cara: "feliz", manoB: { x: 110, y: -340 + Math.sin(f / 3) * 24 }, mira: 0.5 })}{f > 30 && P("p4", 790, 1520, 1.25, FRE, { cara: "feliz", mira: 0.5, manoB: { x: 50, y: -330 } }, LUZ_DIA, true)}<Cartel x={540} y={420} s={pop(f, E("menos", 1) - 4)} tam={84}>VOLVÍAN A CASA</Cartel></>); }, { tinte: "linear-gradient(180deg, rgba(255,150,80,0.32), rgba(255,200,150,0))" });

const b = "barrido" as const;
export const IDEA: IdeaDef = conMarca({
  id: "ys174", fondos: ["pista", "taller", "ministerio", "cielo"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: hacerCarrera(false), empieza: null, entrada: "nada" }, { C: Adelanta, empieza: "adelantó", entrada: b }, { C: Ingla, empieza: "Inglaterra", entrada: b }, { C: Presenta, empieza: "Geoffrey", entrada: b }, { C: Propone, empieza: "propone", entrada: b },
    { C: quita(Canon, "SIN CAÑONES", 0), empieza: "Sin cañones", entrada: b }, { C: quita(Metra, "SIN AMETRALLADORAS", 0.15), empieza: "Sin ametralladoras", entrada: b }, { C: Prisa, empieza: "Solo con", entrada: b }, { C: Ministerio, empieza: "En el", entrada: b }, { C: Burla, empieza: "Madera Eso", entrada: b },
    { C: Freeman, empieza: "Solo un", entrada: b }, { C: Mote, empieza: "y al", entrada: b }, { C: Escondidas, empieza: "Así que", entrada: "fundido" }, { C: LaMansion, empieza: "en una", entrada: b }, { C: GranDia, empieza: "Y llega", entrada: b }, { C: Despegan, empieza: "Despegan", entrada: b }, { C: Aceleran, empieza: "aceleran", entrada: b }, { C: Escapa, empieza: "y el de", entrada: b }, { C: Veloz, empieza: "Treinta", entrada: b },
    { C: Nadie, empieza: "Pero esto", entrada: b }, { C: Ebanistas, empieza: "Muchas", entrada: b }, { C: Pianos, empieza: "y fabricantes", entrada: b }, { C: Sandwich, empieza: "El truco", entrada: b }, { C: Balsa, empieza: "y balsa", entrada: "fundido" }, { C: Rigido, empieza: "Queda", entrada: b }, { C: Aire, empieza: "y el aire", entrada: b }, { C: Pesa, empieza: "Y sin", entrada: b }, { C: Vuelve, empieza: "Acabó", entrada: "fundido" }, { C: hacerCarrera(true), empieza: "Tú habrías", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "whoosh.wav", en: "carpinteros", vol: 0.6 }, { archivo: "whoosh2.wav", en: "adelantó" }, { archivo: "ding.wav", en: "Inglaterra", vol: 0.6 }, { archivo: "tok.wav", en: "Geoffrey" }, { archivo: "tok.wav", en: "madera" }, { archivo: "golpe.wav", en: "cañones" }, { archivo: "golpe.wav", en: "ametralladoras" }, { archivo: "whoosh2.wav", en: "prisa" }, { archivo: "tok.wav", en: "ministerio" }, { archivo: "balon.wav", en: "otra", vol: 0.6 }, { archivo: "ding.wav", en: "jefe" }, { archivo: "golpe.wav", en: "locura" }, { archivo: "tictac.wav", en: "escondidas", vol: 0.5, corta: 30 }, { archivo: "chapuzon.wav", en: "agua", vol: 0.4, corta: 24 }, { archivo: "silbato.wav", en: "prueba", vol: 0.3, corta: 20 },
    { archivo: "whoosh.wav", en: "Despegan" }, { archivo: "whoosh2.wav", en: "aceleran" }, { archivo: "aplausos.wav", en: "escapa", vol: 0.4, corta: 40 }, { archivo: "ding.wav", en: "Treinta" }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "tok.wav", en: "ebanistas" }, { archivo: "ding.wav", en: "pianos" }, { archivo: "pop.wav", en: "sándwich" }, { archivo: "golpe.wav", en: "abedul", vol: 0.6 }, { archivo: "pop.wav", en: "balsa" }, { archivo: "tok.wav", en: "Queda" }, { archivo: "whoosh.wav", en: "resbala", vol: 0.7 }, { archivo: "tok.wav", en: "pesa" }, { archivo: "aplausos.wav", en: "pérdidas", vol: 0.25, corta: 40 },
  ],
}, CAR, { bucle: "Tú habrías" });
