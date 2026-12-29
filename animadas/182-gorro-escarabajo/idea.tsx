// Short 182 · El escarabajo pelotero que se guía por la Vía Láctea (Dacke et al., Current Biology, 2013; Ig Nobel 2013). Fuentes: Science News; National Geographic; Smithsonian Magazine; Scientific American.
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
const JaJa: React.FC<{ f: number; y?: number }> = ({ f, y = 760 }) => <><TextoEscena x={200} y={y} tam={90 + Math.sin(f / 2) * 10} color="#fff" giro={-12}>JA JA</TextoEscena><TextoEscena x={880} y={y - 10} tam={90 - Math.sin(f / 2) * 10} color="#fff" giro={12}>JA JA</TextoEscena></>;
const Li = LUZ_INTERIOR;
const b = "barrido" as const;
const Rot: React.FC<{ x: number; y: number; t?: number; c?: string; children: string }> = ({ x, y, t = 42, c = "#fff", children }) => <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={t} fill={c} stroke={TINTA} strokeWidth={9} paintOrder="stroke fill" strokeLinejoin="round">{children}</text>;
/** Flecha dibujada: apunta hacia +x; giro en grados. */
const Fle: React.FC<{ x: number; y: number; largo: number; giro?: number; color?: string; w?: number }> = ({ x, y, largo, giro = 0, color = ROJO, w = 1 }) => <Suelto x={x} y={y} s={1} giro={giro}><path d={`M 0 ${-18 * w} H ${largo - 48 * w} V ${-44 * w} L ${largo} 0 L ${largo - 48 * w} ${44 * w} V ${18 * w} H 0 Z`} fill={color} stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /></Suelto>;
const Lu: Luz = { ...LUZ_LUNA, tinte: [0.98, 0.94, 1.0] };
const MAR: Personaje = { ropa: "#d8743a", ropaOscura: "#a85426", botones: "#f4e0b0", sombrero: "ninguno", pelo: "#f0d078", moño: true, zapatos: "#5a3a22", fijo: true };
const COL: Personaje = { ropa: "#5a8a6a", ropaOscura: "#40664e", botones: "#e8e0c0", sombrero: "gorra", colorSombrero: "#c8a868", bigote: "#7a4a2a", zapatos: "#3a2a1a", fijo: true };
const PUB: Personaje = { ropa: "#3a4a7a", ropaOscura: "#28345a", botones: "#e8d060", sombrero: "ninguno", pelo: "#5a3a22", zapatos: "#111", fijo: true };
const PUB2: Personaje = { ...PUB, ropa: "#8a3a5a", ropaOscura: "#66283f", pelo: "#c86a2a" };
const Gorro: React.FC<{ x?: number; y?: number; s?: number; g?: number }> = ({ x = 0, y = 0, s = 1, g = 0 }) => <g transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`} {...Trazo}><path d="M -66 0 L -48 -92 Q 0 -112 48 -92 L 66 0 Z" fill="#d2a066" /><path d="M -112 6 Q 0 -26 112 6 Q 0 32 -112 6 Z" fill="#c08c50" /><path d="M -40 -70 L -46 -24 M -8 -82 V -30 M 24 -80 L 30 -28" stroke="#9a6c38" strokeWidth={6} /></g>;
type PEsc = { cara?: "normal" | "susto" | "feliz" | "malo"; andar?: number; mira?: number; gorro?: number; color?: string };
/** Escarabajo de perfil mirando a la derecha: suelo en y=0, ~300 de ancho. gorro: altura a la que está el gorro (0 = puesto). */
const Esc: D<PEsc & { f: number; voltear?: boolean }> = ({ x, y, s = 1, giro = 0, f, voltear, cara = "normal", andar, mira = 0, gorro, color = "#3a3f5c" }) => { const a = andar ?? 0; const bt = andar !== undefined ? Math.sin(a * 2) * 4 : Math.sin(f * 0.13) * 3; const pata = (q: number, i: number) => { const k = andar !== undefined ? Math.sin(a + i * 2.1) * 20 : 0; return <path key={i} d={`M ${q} -62 L ${q - 24 + k * 0.5} -26 L ${q - 34 + k} 0 M ${q - 28 + k * 0.7} -14 l -14 2`} fill="none" strokeWidth={13} />; }; const cierra = (f + 7) % 84 < 3; return <Suelto x={x} y={y} s={1} giro={giro}><g transform={`scale(${(voltear ? -1 : 1) * s} ${s})`}><ellipse cy={5} rx={170} ry={14} fill="rgba(10,6,30,0.4)" /><G>{[-70, 0, 72].map(pata)}<g transform={`translate(0 ${bt})`}>
  <path d="M -160 -72 C -160 -190 -40 -216 50 -178 C 78 -160 84 -90 60 -58 C -20 -34 -130 -34 -160 -72 Z" fill={color} /><path d="M -146 -104 Q -50 -122 60 -116 M -130 -140 Q -60 -160 40 -150" fill="none" stroke="#6a72a0" strokeWidth={8} />
  <path d="M 40 -182 C 100 -196 132 -150 126 -96 C 120 -58 80 -48 52 -58 Z" fill="#2c3048" /><path d="M 96 -156 C 158 -172 200 -126 192 -88 L 206 -70 L 182 -72 L 178 -52 L 158 -66 C 120 -56 96 -80 96 -156 Z" fill={color} />
  {cara === "susto" ? <><circle cx={126} cy={-128} r={25} fill="#fff" strokeWidth={6} /><circle cx={172} cy={-122} r={20} fill="#fff" strokeWidth={6} /><circle cx={130 + mira * 6} cy={-126} r={7} fill={TINTA} strokeWidth={1} /><circle cx={174 + mira * 6} cy={-120} r={7} fill={TINTA} strokeWidth={1} /></> : cara === "feliz" || cierra ? <><circle cx={128} cy={-124} r={22} fill="#fff" strokeWidth={6} /><circle cx={170} cy={-118} r={18} fill="#fff" strokeWidth={6} /><path d="M 114 -120 Q 128 -138 142 -120 M 158 -114 Q 170 -130 182 -114" fill="none" strokeWidth={7} /></> : <><circle cx={128} cy={-124} r={22} fill="#fff" strokeWidth={6} /><circle cx={170} cy={-118} r={18} fill="#fff" strokeWidth={6} /><circle cx={134 + mira * 6} cy={-122} r={9} fill={TINTA} strokeWidth={1} /><circle cx={174 + mira * 6} cy={-116} r={8} fill={TINTA} strokeWidth={1} />{cara === "malo" && <path d="M 100 -156 L 146 -140 M 194 -144 L 158 -138" strokeWidth={10} />}</>}
  {gorro !== undefined && <Gorro x={136} y={-158 - gorro} s={0.86} g={8} />}</g></G></g></Suelto>; };
const Bola: React.FC<{ x: number; y: number; r?: number; a?: number }> = ({ x, y, r = 110, a = 0 }) => <Suelto x={x} y={y} s={r / 110}><ellipse cy={5} rx={100} ry={14} fill="rgba(10,6,30,0.4)" /><g transform={`translate(0 -108) rotate(${(a * 180) / Math.PI})`}><G><circle r={108} fill="#8a5e34" /><path d="M -60 -50 q 30 -24 50 0 M 20 30 q 30 20 54 -8 M -50 40 q 16 20 40 10 M 30 -60 q 24 4 30 24" fill="none" stroke="#5e3c1e" strokeWidth={9} />{[[-20, -10], [60, -14], [-70, 6], [6, 70], [-8, -82]].map(([q, w], i) => <circle key={i} cx={q} cy={w} r={7} fill="#c89a5a" strokeWidth={3} />)}</G></g></Suelto>;
/** Pareja empujando: escarabajo + bola hacia la derecha. */
const Empuja: React.FC<{ x: number; y: number; s?: number; f: number; v?: number; e?: PEsc }> = ({ x, y, s = 1, f, v = 8, e = {} }) => <><Bola x={x + 285 * s} y={y} r={110 * s} a={(f * v) / (110 * s)} /><Esc x={x} y={y} s={s} f={f} andar={f / 2} {...e} /></>;
const Luna: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <><Halo x={x} y={y} r={330 * s} semilla={5} color="220,230,255" /><Suelto x={x} y={y} s={s}><G><circle r={120} fill="#f4f0d8" /><circle cx={-40} cy={-30} r={24} fill="#dcd6b4" strokeWidth={4} /><circle cx={46} cy={24} r={32} fill="#dcd6b4" strokeWidth={4} /><circle cx={-24} cy={56} r={14} fill="#dcd6b4" strokeWidth={4} /></G></Suelto></>;
/** Franja de la Vía Láctea sobre cielo negro, en coordenadas de pantalla. */
const Franja: React.FC<{ f: number; k?: number; estrellas?: number; giro?: number; y?: number }> = ({ f, k = 1, estrellas = 60, giro = -24, y = 640 }) => <div style={{ position: "absolute", inset: 0 }}>{k > 0 && <div style={{ position: "absolute", left: -400, top: y - 170, width: 1880, height: 340, transform: `rotate(${giro}deg)`, opacity: k, background: "radial-gradient(ellipse at center, rgba(255,250,235,0.98), rgba(190,200,255,0.75) 38%, rgba(120,110,220,0.32) 62%, rgba(80,70,180,0) 76%)", filter: "blur(12px)", mixBlendMode: "screen" }} />}<svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>{Array.from({ length: estrellas }, (_, i) => <circle key={i} cx={(i * 397) % 1080} cy={(i * 263) % 1180} r={2.5 + (i % 4)} fill="#fff" opacity={0.35 + 0.4 * Math.abs(Math.sin(f / 9 + i))} />)}</svg></div>;
const Linea: React.FC<{ d: string; k?: number; color?: string }> = ({ d, k = 1, color = "#f2d040" }) => <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}><path d={d} pathLength={100} fill="none" stroke={TINTA} strokeWidth={34} strokeLinecap="round" strokeDasharray={`${k * 100} 200`} /><path d={d} pathLength={100} fill="none" stroke={color} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${k * 100} 200`} /></svg>;

const hacerGorro = (vuelta: boolean) => plano("noche", [0.5, 0.655, 1.5, 0.5, 0.655, 1.5], ({ f, dur }) => { const g = vuelta ? dur - 1 - f : f; const h = 40 + Math.sin(g / 6) * 16; return (<>{P("a1", 270, 1550, 1.7, MAR, { cara: "chulo", mira: 0.9, manoB: { x: 134, y: -326 - (h - 40) * 0.78 } }, Lu)}<Esc x={765} y={1235} s={1.35} f={g} voltear gorro={h} cara="normal" mira={0.5} /></>); }, { vuelta, mano: 0 });
const Pusieron = plano("noche", [0.54, 0.655, 1.5, 0.47, 0.68, 1.68], ({ f, E }) => { const a = E("gorro") - 1; const t = suave(f, a - 9, a, Easing.in(Easing.quad)); return (<><Esc x={450} y={1235} s={2.35} f={f} gorro={(1 - t) * 330} cara={f >= a ? "susto" : "normal"} /><Pow x={760} y={800} t={(f - a) / 11} tam={420} /><Txt f={f} a={a} y={470} tam={200} color="#f2d040">¡ZAS!</Txt></>); }, { desenfoque: 5 });
const Sud = plano("sabana", [0.4, 0.46, 1.08, 0.58, 0.48, 1.3], ({ f, E }) => (<><Txt f={f} a={0} y={460} tam={160}>SUDÁFRICA</Txt>{f >= E("de noche") - 3 && <Luna x={790} y={760} s={0.9 * pop(f, E("de noche") - 3)} />}{P("a2", 180 + f * 5, 1550, 1.55, MAR, { cara: "normal", andar: f / 4, mira: 0.7 }, Lu)}</>), { tinte: "rgba(16,20,80,0.55)" });
const Marie = plano("noche", [0.45, 0.655, 1.5, 0.55, 0.68, 1.68], ({ f }) => (<><Halo x={860} y={1240} r={330} semilla={2} />{P("a3", 500, 1640, 2.0, MAR, { cara: "feliz", mira: 0.7, manoB: { x: 124, y: -230 }, enMano: <G><rect x={-14} y={-24} width={78} height={40} rx={8} fill="#e8b030" /><path d="M 64 -32 L 92 -44 V 34 L 64 22 Z" fill="#e8b030" /></G> }, Lu)}<Cartel x={540} y={480} s={pop(f, 2)} fondo="#a85426" color="#fff" tam={100}>MARIE DACKE</Cartel></>));
const Pelot = plano("sabana", [0.45, 0.54, 1.45, 0.55, 0.52, 1.62], ({ f, E }) => (<><Esc x={480} y={1220} s={2.2} f={f} cara="feliz" /><Txt f={f} a={E("pelotero") - 4} y={500} tam={140} color="#f2d040">PELOTERO</Txt></>), { desenfoque: 5 });
const Hace = plano("sabana", [0.5, 0.54, 1.3, 0.5, 0.52, 1.46], ({ f, dur, E }) => { const r = 60 + suave(f, 0, dur * 0.7) * 150; return (<><Bola x={760} y={1230} r={r} a={f / 6} /><Esc x={400 - r * 0.25} y={1230} s={1.5} f={f} andar={f / 2} /><Txt f={f} a={E("caca") - 4} y={530} tam={190} color="#d8a060">¡CACA!</Txt></>); }, { desenfoque: 3 });
const Recta = plano("sabana", [0.42, 0.52, 1.12, 0.58, 0.52, 1.26], ({ f, dur, E }) => (<><Linea d="M 40 1195 H 1060" k={suave(f, 0, dur, lineal)} /><Empuja x={60 + f * 9} y={1230} s={1.0} f={f} v={9} /><Txt f={f} a={E("recta") - 5} y={600} tam={170} color="#f2d040">RECTO</Txt></>));
const Roban = plano("sabana", [0.56, 0.54, 1.25, 0.45, 0.52, 1.4], ({ f, E }) => { const a = E("roban") - 7; const t = suave(f, a, a + 22, Easing.in(Easing.quad)); return (<><Esc x={270} y={1230} s={1.25} f={f} cara={f >= a ? "susto" : "normal"} /><Bola x={600 + t * 560} y={1230} r={140} a={t * 5} /><Esc x={860 + t * 560} y={1230} s={1.25} f={f} voltear={f < a} andar={f / 1.6} cara="malo" color="#7a2e3a" /><Txt f={f} a={a} y={560} tam={165} color={ROJO}>¡LADRÓN!</Txt></>); });
const ConLuna = plano("noche", [0.45, 0.655, 1.5, 0.55, 0.68, 1.68], ({ f }) => (<><Luna x={770} y={620} s={1.2} /><Linea d="M 430 1010 L 700 760" k={suave(f, 6, 18)} color="#f4f0d8" /><Empuja x={170 + f * 4} y={1240} s={1.05} f={f} v={4} e={{ mira: 0.5 }} /></>));
const SinLuna = plano("noche", [0.54, 0.655, 1.5, 0.47, 0.68, 1.68], ({ f, E }) => { const a = E("no hay") - 2; return (<>{f < a + 8 && <Luna x={540} y={640} s={1.2 * (1 - suave(f, a, a + 8)) + 0.001} />}<Cartel x={540} y={640} s={pop(f, a + 5)} color={ROJO} tam={130}>SIN LUNA</Cartel><Esc x={480} y={1240} s={1.4} f={f} cara={f >= a ? "susto" : "normal"} /></>); });
const Sigue = plano("noche", [0.45, 0.655, 1.5, 0.55, 0.68, 1.68], ({ f, E }) => (<><Linea d="M 30 1200 H 1070" k={suave(f, 0, 22, lineal)} /><Empuja x={40 + f * 11} y={1235} s={1.1} f={f} v={11} e={{ cara: "feliz" }} /><Txt f={f} a={E("recto") - 4} y={560} tam={190} color="#8ae06a">¡RECTO!</Txt></>));
const Nada = plano("noche", [0.54, 0.655, 1.5, 0.47, 0.68, 1.68], ({ f }) => (<>{P("a5", 310, 1550, 1.7, MAR, { cara: "susto", mira: 0.6, manoA: { x: -110, y: -250 }, manoB: { x: 110, y: -250 } }, Lu)}{P("c1", 780, 1550, 1.7, COL, { cara: "susto", mira: 0.6, manoA: { x: -110, y: -250 }, manoB: { x: 110, y: -250 } }, Lu, true)}<Txt f={f} a={2} y={560} tam={230} color="#f2d040">¿¿??</Txt></>));
const Idea = plano("noche", [0.5, 0.5, 1.4, 0.5, 0.5, 1.56], ({ f, dur, E }) => (<><Cara id="a6" f={f} dur={dur} p={MAR} pose={{ cara: "chulo", mira: Math.sin(f / 7) * 0.7 }} luz={Lu} /><JaJa f={f} y={600} /><Txt f={f} a={E("chiste") - 5} y={410} tam={130} color="#f2d040">¿ES BROMA?</Txt></>), { desenfoque: 7 });
const Carton = plano("sabana", [0.5, 0.5, 1.4, 0.5, 0.5, 1.55], ({ f, E }) => (<><Suelto x={540} y={1010} s={3.6 * pop(f, 0)} giro={Math.sin(f / 7) * 6}><Gorro /></Suelto><Txt f={f} a={E("cartón") - 4} y={500} tam={170} color="#e8b878">¡CARTÓN!</Txt></>), { desenfoque: 7, tinte: "rgba(16,20,80,0.4)" });
const Tapa = plano("noche", [0.54, 0.655, 1.5, 0.47, 0.68, 1.68], ({ f }) => (<><Esc x={440} y={1235} s={1.9} f={f} gorro={0} mira={0.2} /><Suelto x={700} y={560} s={pop(f, 5)}><G><path d="M -150 -150 L 150 150 M 150 -150 L -150 150" strokeWidth={70} /><path d="M -150 -150 L 150 150 M 150 -150 L -150 150" stroke={ROJO} strokeWidth={46} /></G></Suelto></>));
const YQue = plano("noche", [0.54, 0.655, 1.5, 0.47, 0.68, 1.68], ({ f }) => (<Esc x={440} y={1235} s={2.5} f={f} gorro={0} cara="susto" mira={Math.sin(f / 3)} />), { desenfoque: 6 });
const Pierde = plano("sabana", [0.5, 0.56, 1.3, 0.5, 0.56, 1.45], ({ f, dur, E }) => { const t = suave(f, 0, dur, lineal); const a = t * 13; const X = 540 + Math.cos(a) * 225; const Y = 1000 + Math.sin(a) * 190; return (<><Linea d={`M ${540 + 225} 1000 ${Array.from({ length: 60 }, (_, i) => { const q = (i / 59) * 13; return `L ${540 + Math.cos(q) * (225 - i * 0.5)} ${1000 + Math.sin(q) * (190 - i * 0.6)}`; }).join(" ")}`} k={t} color={ROJO} /><Bola x={X - Math.sin(a) * 150} y={Y + 40 + Math.cos(a) * 60} r={74} a={f / 4} /><Esc x={X} y={Y + 40} s={0.85} f={f} andar={f / 1.5} voltear={Math.sin(a) > 0} gorro={0} cara="susto" /><Txt f={f} a={E("pierde") - 4} y={520} tam={165} color={ROJO}>¡PERDIDO!</Txt></>); }, { tinte: "rgba(16,20,80,0.45)" });
const Planet = plano("planetario", [0.5, 0.42, 1.08, 0.5, 0.48, 1.34], ({ f, E }) => (<><Esc x={480} y={1235} s={1.4} f={f} cara="susto" /><Cartel x={540} y={620} s={pop(f, E("planetario") - 5)} fondo="#28306a" color="#fff" tam={104}>¡PLANETARIO!</Cartel></>));
const Apagan = plano("planetario", [0.5, 0.45, 1.25, 0.5, 0.45, 1.35], ({ f }) => { const k = suave(f, 4, 11); return (<><div style={{ position: "absolute", inset: 0, background: `rgba(4,4,16,${k * 0.9})` }} /><Esc x={480} y={1235} s={1.4} f={f} cara="susto" mira={Math.sin(f / 3)} /><Txt f={f} a={6} y={560} tam={210}>¡CLIC!</Txt></>); });
const Solo = plano("planetario", [0.5, 0.45, 1.25, 0.5, 0.45, 1.4], ({ f, E }) => { const r = E("Recto", 1); return (<><div style={{ position: "absolute", inset: 0, background: "rgba(4,4,16,0.86)" }} /><Franja f={f} k={suave(f, 0, 12)} estrellas={0} y={660} />{f >= r - 4 && <Linea d="M 30 1200 H 1070" k={suave(f, r - 4, r + 14, lineal)} />}<Empuja x={120 + Math.max(0, f - r + 4) * 12} y={1235} s={1.1} f={f} v={12} e={{ cara: f >= r - 4 ? "feliz" : "normal" }} /><Txt f={f} a={r - 3} y={470} tam={180} color="#8ae06a">¡RECTO!</Txt></>); });
const Nadie = plano("noche", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => { const a = E("nadie habla"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} /><Cara id="a8" f={f} dur={dur} p={MAR} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} luz={Lu} /></>); }, { desenfoque: 9, bloom: 0.7 });
const Debiles = plano("noche", [0.5, 0.3, 1.5, 0.5, 0.32, 1.7], ({ f, E }) => (<><div style={{ position: "absolute", inset: 0, background: "rgba(6,6,30,0.78)" }} /><svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={60 + ((i * 397) % 960)} cy={330 + ((i * 263) % 640)} r={7 + (i % 3) * 3} fill="#cdd6ff" opacity={(0.75 - suave(f, 8, 40) * 0.45) * (0.7 + 0.3 * Math.sin(f / 4 + i))} />)}</svg><Esc x={440} y={1240} s={1.6} f={f} mira={0.3} /><Txt f={f} a={E("débiles") - 5} y={470} tam={130} color="#cdd6ff">CASI NI SE VEN</Txt></>), { desenfoque: 12 });
const Juntas = plano("noche", [0.5, 0.35, 1.3, 0.5, 0.38, 1.5], ({ f, E }) => (<><div style={{ position: "absolute", inset: 0, background: "rgba(6,6,30,0.72)" }} /><Franja f={f} k={suave(f, 6, 26)} estrellas={30} y={760} /><Esc x={440} y={1240} s={1.5} f={f} cara={f > 24 ? "feliz" : "normal"} /><Txt f={f} a={E("franja") - 4} y={450} tam={120} color="#fff4c8">FRANJA DE LUZ</Txt></>), { desenfoque: 10 });
const Lado = plano("noche", [0.5, 0.35, 1.3, 0.5, 0.38, 1.45], ({ f, dur }) => { const k = suave(f, 0, dur, lineal); return (<><div style={{ position: "absolute", inset: 0, background: "rgba(8,10,40,0.82)" }} /><div style={{ position: "absolute", inset: 0, transform: "translateX(-290px)" }}><Franja f={f} giro={-90} y={760} estrellas={30} /></div><Linea d="M 760 1230 V 400" k={k * 0.9} /><Suelto x={760} y={1210 - k * 640} s={1}><Arriba f={f} /></Suelto><Fle x={650} y={980 - k * 420} largo={200} giro={180} color="#8ad8f8" /></>); }, { desenfoque: 10 });
/** Escarabajo visto desde arriba, avanzando hacia arriba con su bola. */
const Arriba: React.FC<{ f: number }> = ({ f }) => <G>{[-1, 1].map((l) => [-50, 0, 50].map((q, i) => <path key={`${l}${i}`} d={`M ${l * 50} ${q} l ${l * 46} ${-18 + Math.sin(f / 2 + i * 2 + l) * 14} l ${l * 14} 26`} fill="none" strokeWidth={12} />))}<ellipse cy={20} rx={76} ry={92} fill="#3a3f5c" /><path d="M 0 -60 V 110" stroke="#6a72a0" /><path d="M -60 -56 Q 0 -120 60 -56 Q 0 -34 -60 -56 Z" fill="#2c3048" /><circle cy={-185} r={92} fill="#8a5e34" /><path d="M -40 -210 q 30 -24 50 0 M 10 -160 q 26 18 44 -6" fill="none" stroke="#5e3c1e" /></G>;
const Tuerce = plano("noche", [0.45, 0.655, 1.5, 0.55, 0.68, 1.68], ({ f }) => (<><Fle x={90} y={640} largo={900} color="#8ae06a" w={1.8} /><Empuja x={60 + f * 11} y={1235} s={1.1} f={f} v={11} e={{ cara: "feliz" }} /></>));
const Galaxia = plano("noche", [0.54, 0.655, 1.5, 0.47, 0.68, 1.68], ({ f, E }) => (<><Halo x={540} y={1050} r={520} semilla={6} color="200,190,255" /><Empuja x={330} y={1235} s={1.35} f={f} v={7} e={{ cara: "feliz" }} /><Txt f={f} a={E("guiado") - 3} y={520} tam={150} color="#c8b8ff">¡GALÁCTICO!</Txt></>));
const Premio = plano("teatro", [0.5, 0.45, 1.12, 0.5, 0.48, 1.3], ({ f, E }) => (<>{P("a9", 330, 1560, 1.75, MAR, { cara: "feliz", mira: 0.7, manoB: { x: 118, y: -340 }, enMano: <G><path d="M -40 -110 H 40 Q 40 -40 0 -36 Q -40 -40 -40 -110 Z M 0 -36 V 0 M -30 4 H 30" fill="#f2c840" /></G> }, Li)}<Esc x={810} y={1235} s={1.1} f={f} voltear cara="feliz" gorro={0} /><Cartel x={540} y={520} s={pop(f, E("Ig Nobel") - 4)} fondo="#f2c840" tam={140}>IG NOBEL</Cartel></>));
const Reir = plano("teatro", [0.56, 0.45, 1.25, 0.45, 0.48, 1.42], ({ f }) => (<>{P("q1", 230, 1540, 1.55, PUB, { cara: "feliz", mira: 0.6 }, Li)}{P("q2", 540, 1580, 1.65, COL, { cara: "feliz", manoA: { x: -30, y: -170 }, manoB: { x: 34, y: -170 } }, Li)}{P("q3", 850, 1540, 1.55, PUB2, { cara: "feliz", mira: -0.6, manoB: { x: 116, y: -280 } }, Li)}<Copos n={36} velocidad={3} color="#f2c840" tam={9} /><JaJa f={f} y={680} /></>));

export const IDEA: IdeaDef = conMarca({
  id: "ys182", fondos: ["noche", "sabana", "planetario", "teatro"], musica: "mischief-maker.mp3",
  planos: [
    { C: hacerGorro(false), empieza: null, entrada: "nada" }, { C: Pusieron, empieza: "le pusieron", entrada: b }, { C: Sud, empieza: "Sudáfrica", entrada: b }, { C: Marie, empieza: "Marie Dacke", entrada: b }, { C: Pelot, empieza: "al escarabajo", entrada: b }, { C: Hace, empieza: "Hace una", entrada: b }, { C: Recta, empieza: "y se la", entrada: b }, { C: Roban, empieza: "Por qué", entrada: b }, { C: ConLuna, empieza: "De noche", vez: 1, entrada: b }, { C: SinLuna, empieza: "Pero una", entrada: b }, { C: Sigue, empieza: "y sigue", entrada: b },
    { C: Nada, empieza: "Nadie entiende", entrada: b }, { C: Idea, empieza: "Y Marie", entrada: b }, { C: Carton, empieza: "un gorrito", entrada: b }, { C: Tapa, empieza: "para taparle", entrada: b }, { C: YQue, empieza: "Y qué pasa", entrada: b }, { C: Pierde, empieza: "Se pierde", entrada: b }, { C: Planet, empieza: "Se lo", entrada: b }, { C: Apagan, empieza: "Apagan", entrada: b }, { C: Solo, empieza: "y dejan", entrada: b }, { C: Nadie, empieza: "Pero esto", entrada: b },
    { C: Debiles, empieza: "Casi todas", entrada: b }, { C: Juntas, empieza: "Pero juntas", entrada: b }, { C: Lado, empieza: "El escarabajo", entrada: b }, { C: Tuerce, empieza: "y no se", entrada: b }, { C: Galaxia, empieza: "Un bicho", entrada: b }, { C: Premio, empieza: "El premio", entrada: b }, { C: Reir, empieza: "el de la", entrada: b }, { C: hacerGorro(true), empieza: "Tú le", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "golpe.wav", en: "gorro" }, { archivo: "ding.wav", en: "Sudáfrica", vol: 0.5 }, { archivo: "tok.wav", en: "Marie Dacke" }, { archivo: "pop.wav", en: "pelotero" }, { archivo: "balon.wav", en: "caca", vol: 0.7 }, { archivo: "whoosh.wav", en: "línea recta" }, { archivo: "pop.wav", en: "Por qué" }, { archivo: "whoosh2.wav", en: "roban" }, { archivo: "ding.wav", en: "la Luna", vol: 0.6 }, { archivo: "golpe.wav", en: "no hay", vol: 0.7 }, { archivo: "whoosh.wav", en: "yendo" }, { archivo: "pop.wav", en: "Nadie entiende" }, { archivo: "silbato.wav", en: "chiste", vol: 0.35, corta: 20 }, { archivo: "tok.wav", en: "cartón" }, { archivo: "golpe.wav", en: "taparle", vol: 0.6 }, { archivo: "pop.wav", en: "Y qué pasa" }, { archivo: "whoosh2.wav", en: "Se pierde" },
    { archivo: "paso_1.wav", en: "Se lo llevan" }, { archivo: "impacto.wav", en: "planetario", vol: 0.5 }, { archivo: "tok.wav", en: "Apagan" }, { archivo: "whoosh.wav", en: "Vía Láctea", vol: 0.6 }, { archivo: "ding.wav", en: "Recto", vez: 1 }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "pop.wav", en: "débiles", vol: 0.6 }, { archivo: "ding.wav", en: "franja", vol: 0.7 }, { archivo: "whoosh2.wav", en: "la deja", vol: 0.6 }, { archivo: "whoosh.wav", en: "tuerce" }, { archivo: "ding.wav", en: "guiado", vol: 0.6 }, { archivo: "aplausos.wav", en: "Ig Nobel", vol: 0.4, corta: 60 }, { archivo: "pop.wav", en: "reír" },
  ],
}, MAR, { bucle: "Tú le" });
