// Short 179 · David Greybeard y Jane Goodall (Gombe, 1960). Fuentes: Jane Goodall Institute; National Geographic; History.com; PBS Nature; Live Science.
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
const JAN: Personaje = { ropa: "#c8b078", ropaOscura: "#a08a58", botones: "#7a5a30", sombrero: "ninguno", pelo: "#e8c060", moño: true, zapatos: "#6a4a2a", fijo: true };
const LEA: Personaje = { ropa: "#8a9a6a", ropaOscura: "#68764e", botones: "#e8e0c0", sombrero: "ninguno", pelo: "#e8e8e8", bigote: "#d8d8d8", zapatos: "#4a3020", fijo: true };
const PRO: Personaje = { ropa: "#3a3444", ropaOscura: "#26222e", botones: "#d8b860", bufanda: "#8a2a3a", sombrero: "ninguno", pelo: "#a8a8a8", bigote: "#a8a8a8", zapatos: "#111", fijo: true };
const PRO2: Personaje = { ...PRO, ropa: "#4a5a6a", ropaOscura: "#34424e", bufanda: "#c8a040", pelo: "#6a4a2a", bigote: null };

type PoseCh = { cara?: "feliz" | "susto" | "normal"; a?: Punto2; b?: Punto2; andar?: number; mira?: number; arriba?: number; enMano?: React.ReactNode; mastica?: boolean };
type Punto2 = { x: number; y: number };
/** Chimpancé: pies en (0,0), unas 400 unidades de alto. gris = barba de David. */
const Chimp: D<{ pose?: PoseCh; gris?: boolean; f: number; voltear?: boolean; pelo?: string; extra?: React.ReactNode }> = ({ x, y, s = 1, pose = {}, gris = false, f, voltear, pelo = "#4a342a", extra }) => {
  const q = pose; const cara = q.cara ?? "normal"; const mx = (q.mira ?? 0) * 7; const an = q.andar; const bote = an !== undefined ? -Math.abs(Math.sin(an)) * 16 : Math.sin(f * 0.11) * 3; const yy = bote - (q.arriba ?? 0);
  const a = q.a ?? { x: -112, y: -60 + (an !== undefined ? Math.sin(an) * 26 : 0) }; const c = q.b ?? { x: 112, y: -60 - (an !== undefined ? Math.sin(an) * 26 : 0) };
  const pie = (l: number) => (an !== undefined ? Math.sin(an + (l > 0 ? 0 : Math.PI)) * 34 : 0); const cierra = (f + 11) % 82 < 3; const abre = q.mastica ? Math.abs(Math.sin(f / 2)) * 16 : 0;
  const brazo = (l: number, m: Punto2) => `M ${l * 58} ${-190 + yy} Q ${(l * 58 + m.x) / 2 + l * 36} ${(-190 + yy + m.y) / 2 + 24} ${m.x} ${m.y}`;
  const limbo = (d: string, w: number, k: string) => <g key={k} fill="none"><path d={d} strokeWidth={w + 14} /><path d={d} stroke={pelo} strokeWidth={w} /></g>;
  return <Suelto x={x} y={y} s={1}><g transform={`scale(${(voltear ? -1 : 1) * s} ${s})`}><ellipse cy={6} rx={100} ry={15} fill="rgba(10,6,30,0.4)" /><G>
    {limbo(`M -34 ${-90 + yy} Q -56 -50 ${-42 + pie(-1)} -14`, 30, "p1")}{limbo(`M 34 ${-90 + yy} Q 56 -50 ${42 + pie(1)} -14`, 30, "p2")}
    <ellipse cx={-52 + pie(-1)} cy={-8} rx={32} ry={14} fill="#c89a78" strokeWidth={7} /><ellipse cx={52 + pie(1)} cy={-8} rx={32} ry={14} fill="#c89a78" strokeWidth={7} />
    {limbo(brazo(-1, a), 28, "b1")}
    <path d={`M -70 ${-190 + yy} C -96 ${-110 + yy} -76 ${-64 + yy} 0 ${-64 + yy} C 76 ${-64 + yy} 96 ${-110 + yy} 70 ${-190 + yy} C 56 ${-236 + yy} -56 ${-236 + yy} -70 ${-190 + yy} Z`} fill={pelo} /><ellipse cy={-128 + yy} rx={44} ry={50} fill="#7a5a48" stroke="none" />
    <g transform={`translate(0 ${-296 + yy})`}><circle cx={-104} cy={0} r={34} fill="#d8a888" /><circle cx={104} cy={0} r={34} fill="#d8a888" /><circle r={98} fill={pelo} />
      <path d="M -70 -14 Q -72 -58 -34 -56 Q 0 -46 34 -56 Q 72 -58 70 -14 Q 88 26 66 58 Q 30 84 0 84 Q -30 84 -66 58 Q -88 26 -70 -14 Z" fill="#e2b896" strokeWidth={7} />
      {gris && <path d="M -78 34 Q -84 92 -40 104 L -26 122 L -10 108 L 4 128 L 18 108 L 34 120 L 46 102 Q 84 88 78 34 Q 60 70 0 74 Q -60 70 -78 34 Z" fill="#e4e4e8" strokeWidth={7} />}
      {cara === "susto" ? <g><circle cx={-30} cy={-14} r={24} fill="#fff" strokeWidth={6} /><circle cx={30} cy={-14} r={24} fill="#fff" strokeWidth={6} /><circle cx={-30 + mx} cy={-12} r={8} fill={TINTA} strokeWidth={1} /><circle cx={30 + mx} cy={-12} r={8} fill={TINTA} strokeWidth={1} /></g> : cara === "feliz" || cierra ? <path d="M -46 -10 Q -30 -28 -14 -10 M 14 -10 Q 30 -28 46 -10" fill="none" strokeWidth={8} /> : <g><ellipse cx={-30 + mx} cy={-12} rx={8} ry={11} fill={TINTA} strokeWidth={1} /><ellipse cx={30 + mx} cy={-12} rx={8} ry={11} fill={TINTA} strokeWidth={1} /><path d="M -48 -40 L -16 -36 M 48 -40 L 16 -36" strokeWidth={8} /></g>}
      <path d="M -10 14 L -4 20 M 10 14 L 4 20" strokeWidth={6} />{q.mastica ? <ellipse cy={48} rx={26} ry={6 + abre} fill="#7a1f2b" strokeWidth={7} /> : cara === "susto" ? <ellipse cy={50} rx={18} ry={22} fill="#7a1f2b" strokeWidth={7} /> : cara === "feliz" ? <path d="M -40 36 Q 0 84 40 36 Z" fill="#7a1f2b" strokeWidth={7} /> : <path d="M -34 46 Q 0 58 34 46" fill="none" strokeWidth={7} />}{extra}</g>
    {q.enMano && <g transform={`translate(${c.x} ${c.y})`}>{q.enMano}</g>}{limbo(brazo(1, c), 28, "b2")}<circle cx={a.x} cy={a.y} r={18} fill="#c89a78" strokeWidth={7} /><circle cx={c.x} cy={c.y} r={18} fill="#c89a78" strokeWidth={7} />
  </G></g></Suelto>; };
const Monticulo: D<{ corte?: boolean }> = ({ x, y, s = 1, corte }) => <Suelto x={x} y={y} s={s}><G><path d="M -270 0 Q -250 -170 -170 -250 Q -150 -400 -70 -420 Q -40 -540 20 -530 Q 80 -500 90 -390 Q 180 -340 190 -210 Q 260 -130 280 0 Z" fill="#b8653a" /><path d="M -150 -230 Q -120 -200 -130 -120 M -30 -400 Q 10 -340 0 -260 M 120 -300 Q 90 -220 130 -150 M -200 -60 Q -160 -90 -110 -60 M 60 -80 Q 110 -110 170 -70" fill="none" stroke="#8a4424" strokeWidth={10} />{!corte && <><ellipse cx={-110} cy={-300} rx={24} ry={30} fill="#3a1a10" /><ellipse cx={70} cy={-190} rx={20} ry={25} fill="#3a1a10" /><ellipse cx={-60} cy={-130} rx={18} ry={22} fill="#3a1a10" /></>}</G></Suelto>;
const Bicho: React.FC<{ x: number; y: number; g?: number; s?: number; f: number; sold?: boolean }> = ({ x, y, g = 0, s = 1, f, sold = true }) => { const m = Math.abs(Math.sin(f / 2.5 + x)) * 9; return <g transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`} stroke={TINTA} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"><path d={`M 6 16 L ${-6 + m} 44 M 34 18 L ${38 - m} 46 M 60 16 L ${70 + m} 42 M 6 -16 L ${-6 + m} -44 M 34 -18 L ${38 - m} -46 M 60 -16 L ${70 + m} -42`} fill="none" /><ellipse cx={62} cy={0} rx={56} ry={26} fill="#f4e4c0" /><path d="M 34 -20 V 20 M 60 -25 V 25 M 86 -22 V 22" strokeWidth={4} fill="none" /><ellipse cx={-20} cy={0} rx={36} ry={28} fill="#d8782a" />{sold && <path d={`M -48 -14 Q -84 ${-26 - m} -92 -4 M -48 14 Q -84 ${26 + m} -92 4`} fill="none" strokeWidth={11} />}<circle cx={-26} cy={-10} r={6} fill={TINTA} strokeWidth={1} /></g>; };
const Tallo: React.FC<{ d: string; w?: number; color?: string }> = ({ d, w = 13, color = "#8ac04a" }) => <g fill="none" strokeLinecap="round"><path d={d} stroke={TINTA} strokeWidth={w + 11} /><path d={d} stroke={color} strokeWidth={w} /></g>;
const HojaV: React.FC<{ x: number; y: number; g: number; s?: number }> = ({ x, y, g, s = 1 }) => <g transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round"><path d="M 0 0 Q 40 -50 110 0 Q 40 50 0 0 Z" fill="#5ab04a" /><path d="M 6 0 H 88" strokeWidth={4} /></g>;
const Prisma: React.ReactNode = <G><rect x={-62} y={-26} width={50} height={64} rx={12} fill="#2a2a34" /><rect x={12} y={-26} width={50} height={64} rx={12} fill="#2a2a34" /><rect x={-16} y={-10} width={32} height={22} fill="#4a4a58" /><circle cx={-37} cy={6} r={17} fill="#9ad4f0" strokeWidth={5} /><circle cx={37} cy={6} r={17} fill="#9ad4f0" strokeWidth={5} /></G>;
const Dicc: D<{ palabra: string; tacha: number }> = ({ x, y, s = 1, giro = 0, palabra, tacha }) => <Suelto x={x} y={y} s={s} giro={giro}><G><path d="M 0 -200 Q -200 -260 -440 -210 V 210 Q -200 160 0 220 Q 200 160 440 210 V -210 Q 200 -260 0 -200 Z" fill="#8a2a3a" /><path d="M 0 -200 Q -200 -240 -410 -200 V 180 Q -200 140 0 200 Q 200 140 410 180 V -200 Q 200 -240 0 -200 Z" fill="#fffaf0" /><path d="M 0 -200 V 200" />{[20, 70, 120].map((q) => <path key={q} d={`M -350 ${q} H -60 M 60 ${q} H 350`} stroke="#b8b0a0" strokeWidth={11} />)}</G><text x={0} y={-62} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={palabra.length > 9 ? 78 : 104} fill={TINTA} stroke="#fffaf0" strokeWidth={22} paintOrder="stroke fill">{palabra}</text>{tacha > 0 && <path d={`M -350 -70 L ${-350 + 700 * tacha} ${-70 - 40 * tacha}`} stroke={ROJO} strokeWidth={30} strokeLinecap="round" />}</Suelto>;
const Rot: React.FC<{ x: number; y: number; t?: number; c?: string; children: string }> = ({ x, y, t = 42, c = "#fff", children }) => <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={t} fill={c} stroke={TINTA} strokeWidth={9} paintOrder="stroke fill" strokeLinejoin="round">{children}</text>;

// 1 y último: David pescando termitas.
const hacerPesca = (vuelta: boolean) => plano("termitero", [0.5, 0.5, 1.16, 0.5, 0.5, 1.16], ({ f, dur }) => { const g = vuelta ? dur - 1 - f : f; const m = Math.sin(g / 6) * 26; return (<>
  <Monticulo x={760} y={1500} s={1.2} />
  <Chimp x={330} y={1500} s={1.55} f={g} gris pose={{ cara: "normal", mira: 0.9, b: { x: 128 + m * 0.4, y: -232 }, enMano: <Tallo d="M -26 -6 Q 60 -34 150 4" w={9} /> }} />
</>); }, { vuelta, mano: 0 });
const Cambio = plano("cambridge", [0.5, 0.48, 1.3, 0.5, 0.5, 1.46], ({ f, E }) => { const a = E("ciencia") - 3; return (<><Dicc x={540} y={880 + golpeado(f, a) * 26} s={1.0} palabra="CIENCIA" tacha={suave(f, a, a + 7)} /><Pow x={540} y={800} t={(f - a) / 12} tam={700} /></>); }, { desenfoque: 6 });
const Africa = plano("selva", [0.42, 0.5, 1.08, 0.58, 0.52, 1.3], ({ f, E }) => (<><Txt f={f} a={0} y={420} tam={180}>ÁFRICA</Txt><Txt f={f} a={E("mil") - 2} y={610} tam={180} color="#f2d040" giro={2}>1960</Txt></>));
const Llega = plano("campamento", [0.42, 0.5, 1.12, 0.57, 0.52, 1.28], ({ f, E }) => (<>{P("a1", 300 + f * 2, 1520, 1.55, JAN, { cara: "feliz", andar: f / 4, mira: 0.8 })}<Cartel x={540} y={430} s={pop(f, E("Goodall") - 5)} fondo="#a08a58" color="#fff" tam={90}>JANE GOODALL</Cartel></>));
const Prismaticos = plano("selva", [0.5, 0.5, 1.4, 0.5, 0.5, 1.56], ({ f }) => (<>{P("a2", 540, 1700, 2.2, JAN, { cara: "normal", manoA: { x: -72, y: -300 }, manoB: { x: 72, y: -300 } })}<Suelto x={540 + Math.sin(f / 7) * 12} y={1010} s={2.2}>{Prisma}</Suelto></>), { desenfoque: 6 });
const SinTitulo = plano("campamento", [0.5, 0.5, 1.35, 0.5, 0.5, 1.5], ({ f, E }) => { const a = E("título") - 3; return (<><Suelto x={540} y={860} s={1.35 * pop(f, 0)} giro={-4}><G><rect x={-290} y={-200} width={580} height={400} rx={12} fill="#fbf0d0" /><rect x={-256} y={-166} width={512} height={332} fill="none" stroke="#c8a050" strokeWidth={8} /><path d="M -170 0 H 170 M -170 50 H 170 M -170 100 H 60" stroke="#8a7a5a" strokeWidth={10} /><circle cx={170} cy={110} r={42} fill={ROJO} /></G><Rot x={0} y={-60} t={76} c="#fff">TÍTULO</Rot></Suelto>{f >= a && <G2 t={pop(f, a)} />}</>); }, { desenfoque: 6 });
const G2: React.FC<{ t: number }> = ({ t }) => <Suelto x={540} y={860} s={t * 1.3}><G><path d="M -190 -190 L 190 190 M 190 -190 L -190 190" strokeWidth={76} /><path d="M -190 -190 L 190 190 M 190 -190 L -190 190" stroke={ROJO} strokeWidth={52} /></G></Suelto>;
const Laven = plano("selva", [0.45, 0.5, 1.2, 0.55, 0.52, 1.36], ({ f }) => (<><Chimp x={250} y={1420} s={1.25} f={f} pose={{ cara: "susto", mira: 0.9 }} /><Chimp x={560} y={1500} s={1.55} f={f + 20} gris pelo="#3e2c24" pose={{ cara: "susto", mira: 0.9 }} /><Chimp x={870} y={1410} s={1.15} f={f + 40} pose={{ cara: "susto", mira: 0.9 }} /><Txt f={f} a={5} y={620} tam={260} color={ROJO}>¡!</Txt></>));
const Corren = plano("selva", [0.62, 0.5, 1.2, 0.38, 0.52, 1.36], ({ f }) => (<>{[0, 1, 2].map((i) => <React.Fragment key={i}><Chimp x={760 - i * 260 - f * 15 + 200} y={1500 - i * 40} s={1.3} f={f} pose={{ cara: "susto", andar: f / 1.7 + i, a: { x: -80, y: -380 }, b: { x: 80, y: -390 } }} /><Suelto x={900 - i * 260 - f * 14 + 200} y={1470} s={1}><circle r={34 + (f % 9) * 4} fill="#e8d8b8" opacity={0.7} /><circle cx={60} cy={-16} r={24 + (f % 7) * 4} fill="#e8d8b8" opacity={0.55} /></Suelto></React.Fragment>)}{P("a3", 890, 1560, 1.35, JAN, { cara: "triste", mira: -0.9, manoA: { x: -110, y: -330 } })}<Txt f={f} a={3} y={520} tam={160} color="#f2d040">¡ÑIAAAU!</Txt></>));
const Meses = plano("campamento", [0.5, 0.5, 1.15, 0.5, 0.5, 1.32], ({ f, dur }) => { const m = Math.min(4, 1 + Math.floor((f / dur) * 4.4)); return (<>{P("a4", 540, 1540, 1.65, JAN, { cara: m > 2 ? "dormido" : "triste", manoA: { x: -30, y: -190 }, manoB: { x: 34, y: -190 } })}<Suelto x={540} y={640} s={1} giro={-4 + golpeado(f % Math.ceil(dur / 4.4), 0, 5) * 6}><G><rect x={-230} y={-150} width={460} height={290} rx={20} fill="#fffaf0" /><rect x={-230} y={-150} width={460} height={70} rx={20} fill={ROJO} /></G><Rot x={0} y={86} t={140} c="#f2d040">{`MES ${m}`}</Rot></Suelto></>); }, { tinte: "rgba(40,30,80,0.16)" });
const David = plano("selva", [0.5, 0.5, 1.4, 0.5, 0.52, 1.6], ({ f, E }) => (<><Halo x={540} y={860} r={520} semilla={2} /><Chimp x={540} y={1700} s={2.6 + f * 0.003} f={f} gris pose={{ cara: "normal", mira: Math.sin(f / 9) * 0.6 }} /><Txt f={f} a={E("gris") - 3} y={420} tam={130} color="#e4e4e8">BARBA GRIS</Txt></>), { desenfoque: 6 });
const Nombre = plano("selva", [0.44, 0.5, 1.2, 0.56, 0.52, 1.36], ({ f, E }) => (<><Chimp x={690} y={1510} s={1.6} f={f} gris pose={{ cara: "feliz" }} />{P("a5", 250, 1540, 1.45, JAN, { cara: "feliz", mira: 0.9, manoB: { x: 120, y: -270 } })}<Cartel x={600} y={620} s={pop(f, E("David") - 4)} color={ROJO} tam={150} giro={-5}>DAVID</Cartel></>));
const Pilla = plano("selva", [0.46, 0.5, 1.3, 0.55, 0.5, 1.46], ({ f, E }) => { const a = E("rarísimo") - 6; return (<>{P("a6", 540, 1700, 2.2, JAN, { cara: "susto", salto: golpeado(f, a), manoA: { x: -110, y: -200 }, manoB: { x: 110, y: -200 } })}<Suelto x={540} y={1310 - 330 * suave(f, a - 12, a - 13, lineal)} s={1.7}>{f < a - 10 && Prisma}</Suelto><Txt f={f} a={a} y={540} tam={240} color="#f2d040">¿¡QUÉ!?</Txt></>); }, { desenfoque: 5 });
const Mete = plano("termitero", [0.5, 0.52, 1.5, 0.52, 0.52, 1.7], ({ f }) => { const t = suave(f, 2, 22); return (<><Monticulo x={760} y={1640} s={2.1} /><Suelto x={290 + t * 150} y={1010} s={1}><Tallo d="M -100 20 Q 30 -40 150 0" w={18} /><G><path d="M -420 160 Q -220 120 -90 20" stroke={TINTA} strokeWidth={96} fill="none" /><path d="M -420 160 Q -220 120 -90 20" stroke="#4a342a" strokeWidth={78} fill="none" /><circle cx={-80} cy={16} r={48} fill="#c89a78" /></G></Suelto></>); }, { desenfoque: 4 });
const Saca = plano("termitero", [0.55, 0.52, 1.5, 0.46, 0.5, 1.7], ({ f, E }) => (<><Suelto x={560} y={880 + Math.sin(f / 4) * 8} s={1.1 * pop(f, 0)} giro={-8}><Tallo d="M -460 60 Q 0 -60 420 0" w={26} />{[-170, -20, 130, 280].map((q, i) => <Bicho key={q} x={q} y={(i % 2 ? -56 : 34) - (i < 1 ? -10 : 0)} g={i % 2 ? 80 : -80} s={0.95} f={f + i * 7} />)}</Suelto><Txt f={f} a={E("bichos") - 4} y={440} tam={140} color="#f2d040">¡TERMITAS!</Txt></>), { desenfoque: 6 });
const Come = plano("termitero", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E }) => (<><Chimp x={520} y={1660} s={2.4} f={f} gris pose={{ cara: "feliz", mastica: true, b: { x: 86, y: -236 }, enMano: <Tallo d="M 10 0 Q -30 -10 -78 -14" w={9} /> }} /><Txt f={f} a={E("come") - 3} y={430} tam={200} color={ROJO}>¡ÑAM ÑAM!</Txt></>), { desenfoque: 5 });
const Ramita = plano("termitero", [0.45, 0.5, 1.4, 0.55, 0.5, 1.56], ({ f, E }) => { const a = E("quita") - 3; return (<><Suelto x={540} y={860} s={1.25 * pop(f, 0)} giro={-10}><Tallo d="M -380 40 Q 0 -40 380 10" w={22} color="#9a6a3a" />{[-250, -130, 0, 130, 250].map((q, i) => { const t = suave(f, a + i * 4, a + i * 4 + 16, Easing.in(Easing.quad)); return <HojaV key={q} x={q + t * 60} y={(i % 2 ? 6 : -8) + t * 620} g={(i % 2 ? 60 : -60) + t * 200} s={0.95} />; })}</Suelto><Txt f={f} a={a} y={440} tam={140} color="#8ae06a">¡FUERA HOJAS!</Txt></>); }, { desenfoque: 6 });
const Herramienta = plano("termitero", [0.5, 0.5, 1.2, 0.5, 0.5, 1.42], ({ f, E }) => (<><Halo x={620} y={760} r={420} semilla={4} /><Chimp x={520} y={1540} s={1.85} f={f} gris pose={{ cara: "feliz", b: { x: 110, y: -390 }, enMano: <Tallo d="M -10 60 Q 6 -20 0 -130" w={12} color="#9a6a3a" /> }} /><Txt f={f} a={E("herramienta") - 5} y={420} tam={126} color="#f2d040">¡HERRAMIENTA!</Txt></>));
const Expertos = plano("cambridge", [0.44, 0.5, 1.15, 0.56, 0.52, 1.32], ({ f, E }) => (<>{P("p1", 280, 1530, 1.6, PRO, { cara: "chulo", mira: 0.6, manoB: { x: 112, y: -300 }, enMano: <G><path d="M 0 60 V -90" strokeWidth={26} /><path d="M 0 60 V -90" stroke="#a8703e" strokeWidth={13} /><rect x={-62} y={-140} width={124} height={56} rx={8} fill="#9aa4b0" /></G> }, Li)}{P("p2", 800, 1530, 1.6, PRO2, { cara: "chulo", mira: 0.6, manoA: { x: -30, y: -175 }, manoB: { x: 40, y: -175 } }, Li, true)}<Cartel x={540} y={470} s={pop(f, E("humanos") - 9)} color={ROJO} tam={92}>¡SOLO HUMANOS!</Cartel></>));
const Cambridge = plano("cambridge", [0.56, 0.44, 1.1, 0.46, 0.5, 1.3], ({ f, E }) => (<>{P("a7", 250, 1530, 1.45, JAN, { cara: "normal", mira: 0.9 }, Li)}{f > E("profesores") - 4 && [0, 1].map((i) => P(`q${i}`, 620 + i * 260, 1530 - i * 30, 1.5, i ? PRO2 : PRO, { cara: "susto", mira: 0.9, salto: golpeado(f, E("escandalizan") - 3), manoB: { x: 80, y: -370 } }, Li, true))}<Cartel x={540} y={430} s={pop(f, E("Cambridge") - 4)} fondo="#8a2a3a" color="#fff" tam={92}>CAMBRIDGE</Cartel></>));
const Bronca = plano("cambridge", [0.5, 0.5, 1.4, 0.5, 0.52, 1.6], ({ f, dur, E }) => (<><Cara id="p3" f={f} dur={dur} p={PRO} pose={{ cara: "enfadado", gota: (f % 20) / 20 }} luz={Li} /><Txt f={f} a={E("nombre") - 4} y={430} tam={170} color={ROJO}>¿¿NOMBRE??</Txt></>), { desenfoque: 7 });
const Numero = plano("selva", [0.45, 0.5, 1.25, 0.55, 0.52, 1.42], ({ f, E }) => { const a = E("número") - 5; return (<><Chimp x={540} y={1580} s={2.0} f={f} gris pose={{ cara: f >= a ? "susto" : "normal", a: { x: -92, y: -150 }, b: { x: 92, y: -150 } }} /><Cartel x={540} y={510} s={pop(f, a)} tam={170} color={ROJO}>Nº 17</Cartel></>); }, { desenfoque: 3 });
const Nadie = plano("campamento", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => { const a = E("nadie habla"); return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} /><Cara id="a8" f={f} dur={dur} p={JAN} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} /></>); }, { desenfoque: 9, bloom: 0.7 });
const Tunel: React.FC<{ f: number; k: number }> = ({ f, k }) => <Suelto x={540} y={860} s={1}><G><rect x={-700} y={-560} width={1400} height={1500} fill="#a8582e" /><path d="M -700 -90 Q -300 -150 60 -60 Q 260 -10 330 150 Q 380 330 560 380 V 560 Q 300 520 190 300 Q 130 130 -60 90 Q -300 50 -700 90 Z" fill="#4a2214" /><path d="M -700 -380 Q -420 -420 -200 -330 T 300 -400 T 700 -330" fill="none" stroke="#8a4424" strokeWidth={16} /></G><Tallo d={`M -720 0 Q -400 -30 ${-420 + k * 460} 0`} w={24} color="#8ac04a" />{[0, 1, 2, 3, 4].map((i) => <Bicho key={i} x={150 + i * 74 - k * 40 + Math.sin(f / 3 + i) * 8} y={10 + i * i * 21} g={i * 14} s={0.95} f={f + i * 5} />)}</Suelto>;
const Truco = plano("termitero", [0.5, 0.5, 1.6, 0.5, 0.5, 1.8], ({ f, E }) => (<><Tunel f={f} k={suave(f, 0, 26)} /><Txt f={f} a={E("termitas") - 4} y={420} tam={120} color="#f2d040">DENTRO DEL NIDO</Txt></>));
const Defienden = plano("termitero", [0.5, 0.5, 1.5, 0.5, 0.5, 1.7], ({ f, E }) => (<><div style={{ position: "absolute", inset: "-200px", background: "rgba(74,34,20,0.72)" }} />{[[720, 1090, 0.9], [300, 1080, 0.8]].map(([x, y, s], i) => <Suelto key={i} x={x} y={y} s={1}><Bicho x={0} y={0} s={s * 1.3} f={f + i * 9} /></Suelto>)}<Suelto x={560 - suave(f, 0, 14) * 60} y={820} s={1} giro={Math.sin(f / 2) * 3}><Bicho x={0} y={0} s={3.6} f={f * 1.2} /></Suelto><Txt f={f} a={E("mordiscos") - 5} y={430} tam={180} color={ROJO}>¡ÑACA!</Txt></>), { desenfoque: 6 });
const Muerden = plano("termitero", [0.45, 0.5, 1.5, 0.55, 0.5, 1.7], ({ f, E }) => { const a = E("sueltan") - 4; return (<><div style={{ position: "absolute", inset: "-200px", background: "rgba(74,34,20,0.6)" }} /><Suelto x={540 + golpeado(f, a) * Math.sin(f * 2) * 20} y={850} s={1.25}><Tallo d="M -600 -40 H -20 " w={36} /><Bicho x={86} y={-36} s={2.5} f={0} /></Suelto><Txt f={f} a={a} y={470} tam={130} color="#f2d040">¡NO SUELTA!</Txt></>); }, { desenfoque: 6 });
const Enganchadas = plano("termitero", [0.55, 0.52, 1.25, 0.46, 0.5, 1.42], ({ f }) => { const t = suave(f, 0, 18); return (<><Monticulo x={830} y={1540} s={1.35} /><Suelto x={700 - t * 260} y={990 - t * 90} s={1} giro={-t * 8}><Tallo d="M -520 60 Q -100 -40 250 0" w={20} />{[-80, 50, 180].map((q, i) => <Bicho key={q} x={q} y={i % 2 ? -46 : 44} g={i % 2 ? 82 : -82} s={0.8} f={f + i * 6} />)}</Suelto><Txt f={f} a={5} y={470} tam={170} color="#f2d040">¡PLOP!</Txt></>); }, { desenfoque: 2 });
const Jefe = plano("campamento", [0.5, 0.5, 1.3, 0.5, 0.52, 1.46], ({ f, dur }) => (<><Cara id="l1" f={f} dur={dur} p={LEA} pose={{ cara: "chulo", habla: true, parpadeo: 9 }} /><Cartel x={540} y={390} s={pop(f, 2)} fondo="#68764e" color="#fff" tam={90}>LOUIS LEAKEY</Cartel></>), { desenfoque: 7 });
const Def = (palabra: string, z: number) => plano("cambridge", [0.5, 0.5, 1.3 + z, 0.5, 0.5, 1.46 + z], ({ f, dur }) => (<><Dicc x={540} y={870} s={1.05 * pop(f, 0)} giro={z ? 3 : -3} palabra={palabra} tacha={suave(f, dur * 0.45, dur * 0.45 + 8)} /></>), { desenfoque: 6 });
const Aceptamos = plano("cambridge", [0.45, 0.5, 1.2, 0.55, 0.52, 1.36], ({ f }) => (<><Chimp x={690} y={1540} s={1.7} f={f} gris voltear pose={{ cara: "feliz", b: { x: 118, y: -190 + Math.sin(f / 2.5) * 14 } }} extra={<g><path d="M -66 -78 C -68 -176 68 -176 66 -78 Z" fill="#2a2430" /><path d="M -106 -74 Q 0 -98 106 -74 Q 0 -60 -106 -74 Z" fill="#2a2430" /></g>} />{P("a9", 290, 1550, 1.6, JAN, { cara: "feliz", mira: 0.9, manoB: { x: 124, y: -200 + Math.sin(f / 2.5) * 14 } }, Li)}<Txt f={f} a={4} y={520} tam={130} color="#f2d040">¡ENCANTADO!</Txt></>));

const b = "barrido" as const;
export const IDEA: IdeaDef = conMarca({
  id: "ys179", fondos: ["selva", "termitero", "campamento", "cambridge"], musica: "mischief-maker.mp3",
  planos: [
    { C: hacerPesca(false), empieza: null, entrada: "nada" }, { C: Cambio, empieza: "cambió", entrada: b }, { C: Africa, empieza: "África", entrada: b }, { C: Llega, empieza: "Jane Goodall", entrada: b }, { C: Prismaticos, empieza: "con unos", entrada: b }, { C: SinTitulo, empieza: "y sin", entrada: b }, { C: Laven, empieza: "Los chimpancés", entrada: b }, { C: Corren, empieza: "y salen", entrada: b },
    { C: Meses, empieza: "Pasan", entrada: "fundido" }, { C: David, empieza: "Hasta", entrada: b }, { C: Nombre, empieza: "Jane lo", entrada: b }, { C: Pilla, empieza: "Y un", entrada: b }, { C: Mete, empieza: "Mete", entrada: b }, { C: Saca, empieza: "la saca", entrada: b }, { C: Come, empieza: "y se los", entrada: b }, { C: Ramita, empieza: "Luego", entrada: b }, { C: Herramienta, empieza: "Está fabricando", entrada: b },
    { C: Expertos, empieza: "Eso", entrada: b }, { C: Cambridge, empieza: "Y encima", entrada: b }, { C: Bronca, empieza: "Les has", entrada: b }, { C: Numero, empieza: "A los animales", entrada: b }, { C: Nadie, empieza: "Pero esto", entrada: b }, { C: Truco, empieza: "El truco", entrada: b }, { C: Defienden, empieza: "defienden", entrada: b }, { C: Muerden, empieza: "Muerden", entrada: b }, { C: Enganchadas, empieza: "y salen", vez: 1, entrada: b },
    { C: Jefe, empieza: "Su jefe", entrada: b }, { C: Def("HERRAMIENTA", 0), empieza: "o redefinimos", entrada: b }, { C: Def("HOMBRE", 0.15), empieza: "o redefinimos", vez: 1, entrada: b }, { C: Aceptamos, empieza: "o aceptamos", entrada: b }, { C: hacerPesca(true), empieza: "Tú les", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "golpe.wav", en: "ciencia" }, { archivo: "ding.wav", en: "África", vol: 0.6 }, { archivo: "paso_1.wav", en: "llega" }, { archivo: "tok.wav", en: "prismáticos" }, { archivo: "golpe.wav", en: "título" }, { archivo: "pop.wav", en: "la ven" }, { archivo: "whoosh2.wav", en: "corriendo" }, { archivo: "tictac.wav", en: "Pasan", vol: 0.6, corta: 40 }, { archivo: "ding.wav", en: "gris" }, { archivo: "tok.wav", en: "David" }, { archivo: "pop.wav", en: "rarísimo" }, { archivo: "whoosh.wav", en: "Mete", vol: 0.6 }, { archivo: "pop.wav", en: "bichos" }, { archivo: "balon.wav", en: "come", vol: 0.6 }, { archivo: "whoosh.wav", en: "quita" }, { archivo: "aplausos.wav", en: "herramienta", vol: 0.4, corta: 40 },
    { archivo: "tok.wav", en: "expertos" }, { archivo: "impacto.wav", en: "Cambridge", vol: 0.5 }, { archivo: "golpe.wav", en: "nombre" }, { archivo: "golpe.wav", en: "número" }, { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "whoosh.wav", en: "truco", vol: 0.6 }, { archivo: "golpe.wav", en: "mordiscos" }, { archivo: "tok.wav", en: "sueltan" }, { archivo: "pop.wav", en: "enganchadas" }, { archivo: "tok.wav", en: "Su jefe" }, { archivo: "whoosh2.wav", en: "herramienta", vez: 1, vol: 0.6 }, { archivo: "whoosh2.wav", en: "al hombre", vol: 0.6 }, { archivo: "aplausos.wav", en: "son humanos", vol: 0.35, corta: 40 },
  ],
}, JAN, { bucle: "Tú les" });
