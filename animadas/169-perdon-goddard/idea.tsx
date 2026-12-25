// Short 169 · Robert Goddard y el New York Times (1920-1969). Fuentes: NASA; Smithsonian Magazine; Astronomy; Clark University.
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
const plano = (fondo: string, mov: Mov, dibuja: (c: Ctx) => React.ReactNode, op: { desenfoque?: number; bloom?: number; tinte?: string; vuelta?: boolean; mano?: number; empuje?: number } = {}): React.FC<{ dur: number }> => {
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
        <Fondo nombre={fondo} encuadre={enc} desenfoque={op.desenfoque ?? 0} bloom={op.bloom} />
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
const GODDARD: Personaje = { ropa: "#4a5a4a", ropaOscura: "#364436", botones: "#d8c888", bufanda: "#a83a30", sombrero: "gorra", colorSombrero: "#6a5236", pelo: "#3a2a1e", bigote: "#3a2a1e", zapatos: "#2a2018", fijo: true };
const PERIODISTA: Personaje = { ropa: "#d8b048", ropaOscura: "#b48c30", botones: "#5a4020", bufanda: "#3a5a8a", sombrero: "bombin", colorSombrero: "#5a4030", pelo: "#a8602a", zapatos: "#2a2018", fijo: true };
const JEFE: Personaje = { ropa: "#5a3a5a", ropaOscura: "#442a44", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#b8b8b8", bigote: "#b8b8b8", zapatos: "#1a1a1a", fijo: true };
const TIA: Personaje = { ropa: "#7a5a9a", ropaOscura: "#5e4478", botones: "#f2e6c8", bufanda: "#e8dcc0", sombrero: "ninguno", pelo: "#dcdcdc", vestido: "#7a5a9a", zapatos: "#2a2018", fijo: true };
const NINO: Personaje = { ropa: "#c84a3a", ropaOscura: "#a03828", botones: null, sombrero: "ninguno", pelo: "#5a3a20", zapatos: "#2a2018", alto: 0.8, fijo: true };
const NINA: Personaje = { ...NINO, ropa: "#3a8a7a", ropaOscura: "#2a6a5e", pelo: "#c88a3a" };
const SENOR: Personaje = { ropa: "#e8e4d8", ropaOscura: "#c8c4b8", botones: null, bufanda: "#2a4a7a", sombrero: "ninguno", pelo: "#5a3a20", zapatos: "#1a1a1a", fijo: true };
const L = LUZ_INTERIOR;

const Col: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro }) => (
  <Suelto x={x} y={y} s={s} giro={giro}><g {...Trazo}><path d="M -96 -20 Q -120 -90 -56 -104 Q -30 -150 12 -122 Q 70 -140 80 -82 Q 122 -50 84 -10 Q 40 22 0 12 Q -60 24 -96 -20 Z" fill="#5aa04a" /><circle cx={-4} cy={-60} r={50} fill="#a4d47a" /><path d="M -40 -40 Q -20 -96 -4 -108 M 34 -36 Q 26 -90 -4 -108 M -4 -12 V -108" fill="none" stroke="#3e7a34" strokeWidth={6} /></g></Suelto>
);
/** Llama hacia abajo desde (0,0). */
const Llama: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => <g transform={`scale(${s} ${s * (1 + Math.sin(f * 1.7) * 0.16)})`}><path d="M -26 0 Q -50 70 0 170 Q 50 70 26 0 Z" fill="#ff7a20" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" /><path d="M -13 0 Q -22 48 0 100 Q 22 48 13 0 Z" fill="#ffe060" /></g>;
/** Cohete de 1926: motor arriba, dos tubos largos y depósitos abajo. Origen: base del depósito. */
const Nell: React.FC<{ x: number; y: number; s: number; giro?: number; f?: number; fuego?: number; marco?: boolean }> = ({ x, y, s, giro, f = 0, fuego = 0, marco }) => (
  <>
    {marco && <Suelto x={x} y={y} s={s}><g {...Trazo} fill="none">{[[TINTA, 24], ["#a87038", 11]].map(([c, w]) => <path key={c} d="M -190 60 L -120 -600 H 120 L 190 60 M -160 -230 H 160 M -190 60 H 190" stroke={c as string} strokeWidth={w as number} />)}</g></Suelto>}
    <Suelto x={x} y={y} s={s} giro={giro}>
      {fuego > 0 && <g transform="translate(0 -452)"><Llama f={f} s={fuego} /></g>}
      <g {...Trazo}>{[[TINTA, 22], ["#c8a050", 10]].map(([c, w]) => <path key={c} d="M -66 -180 V -560 H 66 V -180" fill="none" stroke={c as string} strokeWidth={w as number} />)}
        <path d="M -17 -590 H 17 V -510 L 34 -452 H -34 L -17 -510 Z" fill="#b8c0c6" /><path d="M -20 -590 Q 0 -640 20 -590 Z" fill={ROJO} />
        <path d="M -78 -180 L 0 -236 L 78 -180 Z" fill="#8a949a" /><rect x={-56} y={-180} width={112} height={180} rx={12} fill="#c4ccd2" /><path d="M -56 -120 H 56 M -56 -60 H 56" strokeWidth={5} /></g>
    </Suelto>
  </>
);
/** Cohete clásico de dibujos, apuntando hacia arriba. Origen: base. */
const Cohete: React.FC<{ x: number; y: number; s: number; giro?: number; f: number; fuego?: number }> = ({ x, y, s, giro, f, fuego = 1 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>{fuego > 0 && <Llama f={f} s={1.4 * fuego} />}
    <g {...Trazo}><path d="M -62 -40 L -122 40 L -62 10 Z M 62 -40 L 122 40 L 62 10 Z" fill={ROJO} /><path d="M -62 0 V -190 Q -56 -310 0 -370 Q 56 -310 62 -190 V 0 Z" fill="#f2f0ea" /><path d="M -48 -270 Q -30 -330 0 -370 Q 30 -330 48 -270 Z" fill={ROJO} /><circle cy={-170} r={33} fill="#8ad0f0" /><path d="M -34 0 H 34 L 44 26 H -44 Z" fill="#6a747c" /></g></Suelto>
);
/** Saturno V. Origen: base. */
const Saturno: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <Suelto x={x} y={y} s={s}><g transform="translate(-38 0)"><Llama f={f} s={1.5} /></g><g transform="translate(38 0)"><Llama f={f + 3} s={1.5} /></g><Llama f={f + 5} s={1.9} />
    <g {...Trazo}><path d="M -80 -30 L -120 20 H -80 Z M 80 -30 L 120 20 H 80 Z" fill="#33333f" /><rect x={-80} y={-330} width={160} height={330} fill="#f6f4ee" /><path d="M -80 -330 L -62 -370 H 62 L 80 -330 Z" fill="#f6f4ee" /><rect x={-62} y={-560} width={124} height={190} fill="#f6f4ee" /><path d="M -62 -560 L -38 -600 H 38 L 62 -560 Z" fill="#33333f" /><rect x={-38} y={-690} width={76} height={90} fill="#f6f4ee" /><path d="M -38 -690 L 0 -780 L 38 -690 Z" fill="#c4ccd2" /><path d="M 0 -780 V -840" /><path d="M -80 -300 H -26 V -210 H -80 M 80 -110 H 26 V -40 H 80 M -62 -540 H -10 V -470 H -62" fill="#33333f" strokeWidth={5} /></g></Suelto>
);
const Periodico: React.FC<{ x: number; y: number; s: number; giro?: number; l1: string; l2?: string; fecha: string; tam?: number; color?: string }> = ({ x, y, s, giro, l1, l2, fecha, tam = 104, color = TINTA }) => (
  <Suelto x={x} y={y} s={s} giro={giro}><rect x={-390} y={-420} width={780} height={840} rx={6} fill="#f2ead4" stroke={TINTA} strokeWidth={13} />
    <text y={-330} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={50} fill={TINTA}>EL PERIÓDICO · {fecha}</text><path d="M -350 -300 H 350 M -350 -286 H 350" stroke={TINTA} strokeWidth={6} />
    <text y={l2 ? -180 : -130} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={tam} fill={color}>{l1}</text>{l2 && <text y={-62} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={tam} fill={color}>{l2}</text>}
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M -345 ${20 + i * 42} H -25 M 25 ${20 + i * 42} H 345`} stroke="#a89c80" strokeWidth={13} />)}
  </Suelto>
);
const Flecha: React.FC<{ x: number; y: number; giro: number; s: number; color?: string }> = ({ x, y, giro, s, color = ROJO }) => <Suelto x={x} y={y} s={s} giro={giro}><path d="M 0 -26 H 150 V -66 L 240 0 L 150 66 V 26 H 0 Z" fill={color} stroke={TINTA} strokeWidth={11} strokeLinejoin="round" /></Suelto>;
const Bocanada: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (t <= 0 || t >= 1 ? null : <Suelto x={x} y={y} s={s}>{Array.from({ length: 14 }, (_, i) => { const a = -Math.PI * (i / 13); const r = 60 + 260 * Easing.out(Easing.cubic)(t); return <circle key={i} cx={Math.cos(a) * r * (0.6 + (i % 3) * 0.25)} cy={Math.sin(a) * r * (0.35 + (i % 4) * 0.12)} r={(40 + (i % 4) * 14) * (0.6 + t * 0.7)} fill={i % 2 ? "#f4f2ee" : "#d4d0cc"} stroke={TINTA} strokeWidth={5} opacity={1 - t * t} />; })}</Suelto>);
const LunaG: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <Suelto x={x} y={y} s={r / 100}><circle r={128} fill="#fff6d8" opacity={0.18} /><circle r={100} fill="#f0ead2" stroke={TINTA} strokeWidth={7} />{[[-36, -30, 22], [30, -46, 13], [38, 24, 26], [-22, 40, 16], [-60, 18, 10], [4, -4, 9]].map(([a, b, c]) => <circle key={a} cx={a} cy={b} r={c} fill="#cfc6a4" stroke="#a89e7c" strokeWidth={3} />)}</Suelto>;
const Coles: React.FC = () => <>{[[110, 1640, 1.0], [330, 1720, 1.15], [760, 1730, 1.15], [985, 1650, 1.0]].map(([x, y, s]) => <Col key={x} x={x} y={y} s={s} />)}</>;

// 1 y último: Goddard acerca una llama en un palo al cacharro, entre coles; su tía mira tapándose los oídos.
const hacerCacharro = (vuelta: boolean) =>
  plano("granja", [0.5, 0.55, 1.1, 0.5, 0.56, 1.2], ({ f, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    return (
      <>
        <Nell x={640} y={1470} s={1.25} marco giro={Math.sin(g / 2) * 0.8} />
        {P("g1", 250, 1600, 1.4, GODDARD, { cara: "chulo", manoA: { x: -70, y: -150 }, manoB: { x: 116, y: -270 }, enMano: <g><path d="M 0 0 L 90 -190" stroke={TINTA} strokeWidth={17} strokeLinecap="round" /><path d="M 0 0 L 90 -190" stroke="#a87038" strokeWidth={7} strokeLinecap="round" /><g transform="translate(92 -196) rotate(180)"><Llama f={g} s={0.42} /></g></g>, mira: 0.8, parpadeo: 40 })}
        {P("a1", 945, 1590, 1.1, TIA, { cara: "susto", manoA: { x: -92, y: -330 }, manoB: { x: 92, y: -330 }, mira: 0.7 }, LUZ_DIA, true)}
        <Coles />
      </>
    );
  }, { vuelta, mano: 0 });
const Perdon = plano("redaccion", [0.45, 0.5, 1.35, 0.52, 0.5, 1.5], ({ f, E }) => (
  <>
    <Periodico x={540} y={800} s={1.1 * pop(f, 0)} giro={-4 + (1 - pop(f, 0)) * 200} l1="PERDÓN" fecha="1969" tam={146} color={ROJO} />
    <Cartel x={540} y={1130} s={pop(f, E("cuarenta"))} fondo="#f2d040" tam={84} giro={4}>¡49 AÑOS TARDE!</Cartel>
  </>
), { desenfoque: 7 });
const Estados = plano("laboratorio", [0.42, 0.45, 1.12, 0.56, 0.48, 1.28], ({ f, E, pro }) => (
  <>
    {M("g2", pro, 0.26 + f * 0.0032, 0.92, D_S, 0.32, GODDARD, { cara: "normal", andar: f / 3.4 }, L)}
    <TextoEscena x={540} y={370} tam={86 * pop(f, E("Estados")) + 1} color="#fff" giro={-3}>ESTADOS UNIDOS</TextoEscena>
    <TextoEscena x={540} y={550} tam={210 * pop(f, E("veinte") - 5) + 1} color="#f2d040" giro={2}>1920</TextoEscena>
  </>
), { empuje: 0 });
const Profesor = plano("laboratorio", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f }) => (
  <>
    {P("g3", 540, 1720, 1.9, GODDARD, { cara: "chulo", manoB: { x: 132, y: -300 }, enMano: <g transform="translate(0 34) scale(0.34)"><Cohete x={0} y={0} s={1} f={f} fuego={0} /></g>, parpadeo: 5 }, L)}
    <Cartel x={540} y={340} s={pop(f, 3)} fondo="#4a5a4a" color="#fff" tam={64}>ROBERT GODDARD</Cartel>
  </>
), { desenfoque: 7 });
const ALuna = plano("espacio", [0.42, 0.6, 1.1, 0.55, 0.45, 1.3], ({ f, E, dur }) => {
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <LunaG x={790} y={560} r={190 + t * 40} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d="M 150 1500 Q 260 900 700 640" fill="none" stroke="#fff" strokeWidth={13} strokeDasharray="8 34" strokeLinecap="round" opacity={0.8} /></svg>
      <Cohete x={200 + t * 330} y={1400 - t * 520} s={0.9} giro={24 + t * 24} f={f} />
      <TextoEscena x={400} y={390} tam={150 * pop(f, E("Luna") - 3) + 1} color="#f2d040" giro={-5}>¡A LA LUNA!</TextoEscena>
    </>
  );
});
const Risa = plano("redaccion", [0.55, 0.55, 1.12, 0.45, 0.55, 1.28], ({ f, E }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 2.8 + k)) * 28;
  return (
    <>
      {P("p1", 220, 1600, 1.3, PERIODISTA, { cara: "feliz", arriba: r(0), manoB: { x: 124, y: -280 } }, L)}
      {P("j1", 545, 1580, 1.4, JEFE, { cara: "feliz", arriba: r(1.2), manoA: { x: -30, y: -170 }, manoB: { x: 30, y: -170 } }, L)}
      {P("p2", 865, 1600, 1.3, SENOR, { cara: "feliz", arriba: r(2.2), manoB: { x: 124, y: -280 } }, L, true)}
      <Cartel x={540} y={350} s={pop(f, E("New") - 2)} fondo="#fff" tam={66}>THE NEW YORK TIMES</Cartel>
      {[[240, 790, -14], [560, 640, 4], [830, 800, 14]].map(([x, y, g], i) => <TextoEscena key={i} x={x} y={y} tam={94 + Math.sin(f / 2 + i) * 12} color="#f2d040" giro={g}>JA JA</TextoEscena>)}
    </>
  );
});
const SinAire = plano("espacio", [0.55, 0.5, 1.2, 0.45, 0.48, 1.36], ({ f, E }) => (
  <>
    <Cohete x={740} y={1130} s={1.05} giro={12 + Math.sin(f / 3) * 6} f={f} fuego={0} />
    {P("j2", 330, 1660 + Math.sin(f / 9) * 16, 1.7, JEFE, { cara: "enfadado", habla: true, manoB: { x: 130, y: -300 + Math.sin(f / 2.5) * 30 }, mira: 0.7 }, LUZ_LUNA)}
    <TextoEscena x={540} y={380} tam={150 * pop(f, E("vacío") - 2) + 1} color="#fff" giro={-4}>¿SIN AIRE?</TextoEscena>
    <Cartel x={740} y={580} s={pop(f, E("empujar"))} fondo={ROJO} color="#fff" tam={64} giro={5}>¡IMPOSIBLE!</Cartel>
  </>
));
const Pupitre: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <Suelto x={x} y={y} s={s}><g {...Trazo}><path d="M -120 0 V -170 M 120 0 V -170" strokeWidth={22} /><rect x={-160} y={-200} width={320} height={44} rx={8} fill="#c8925a" /><rect x={-60} y={-222} width={120} height={22} fill="#f6ecd0" strokeWidth={6} /></g></Suelto>;
const Instituto = plano("laboratorio", [0.45, 0.55, 1.15, 0.55, 0.56, 1.3], ({ f, E }) => (
  <>
    {P("n1", 190, 1550, 1.15, NINO, { cara: "feliz", manoB: { x: 110, y: -260 } }, L)}
    {P("n2", 890, 1550, 1.15, NINA, { cara: "feliz", manoB: { x: 110, y: -260 } }, L, true)}
    {P("g4", 540, 1580, 1.45, GODDARD, { cara: "triste", gota: Math.min(1, f / 20) }, L)}
    <Pupitre x={190} y={1640} s={1} /><Pupitre x={540} y={1690} s={1.15} /><Pupitre x={890} y={1640} s={1} />
    <Cartel x={540} y={390} s={pop(f, E("falta") - 3)} fondo={ROJO} color="#fff" tam={80}>¡AL INSTITUTO!</Cartel>
  </>
));
const Aprieta = plano("laboratorio", [0.5, 0.5, 1.4, 0.5, 0.52, 1.55], ({ f, dur, E }) => (
  <>
    <Cara id="g5" f={f} dur={dur} p={GODDARD} pose={{ cara: f > E("sigue") ? "chulo" : "enfadado", mira: Math.sin(f / 1.5) * 0.14 }} luz={L} />
    {f > 4 && <Suelto x={250 - f * 4} y={600 + f * f * 0.7} s={0.8} giro={-f * 11}><path d="M -90 -40 L -40 -92 L 30 -80 L 92 -34 L 78 44 L 20 88 L -56 74 L -98 20 Z M -40 -92 L -10 -10 L 78 44 M -10 -10 L -56 74" fill="#f2ead4" stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /></Suelto>}
  </>
), { desenfoque: 8 });
const Granja = plano("granja", [0.45, 0.4, 1.12, 0.55, 0.5, 1.28], ({ f, E }) => (
  <>
    {P("a2", 300, 1600, 1.35, TIA, { cara: "feliz", manoB: { x: 118, y: -320 + Math.sin(f / 3) * 22 } })}
    {P("g6", 790, 1610, 1.35, GODDARD, { cara: "feliz", manoB: { x: 80, y: -140 } }, LUZ_DIA, true)}
    <Coles />
    <TextoEscena x={540} y={370} tam={210 * pop(f, E("Seis")) + 1} color="#f2d040" giro={-3}>1926</TextoEscena>
  </>
));
const Planta = plano("granja", [0.5, 0.55, 1.2, 0.5, 0.56, 1.4], ({ f, E }) => (
  <>
    <Nell x={600} y={1490} s={1.45 * Math.max(0.01, pop(f, E("cacharro") - 6))} marco />
    {P("g7", 215, 1620, 1.35, GODDARD, { cara: "feliz", manoB: { x: 128, y: -300 }, mira: 0.7 })}
    <Cartel x={540} y={340} s={pop(f, E("cacharro"))} tam={58}>MOTOR ARRIBA,<br />DEPÓSITO ABAJO</Cartel>
    <Coles />
  </>
));
const Enciende = plano("granja", [0.55, 0.5, 1.35, 0.52, 0.48, 1.6], ({ f }) => (
  <>
    <Nell x={540 + Math.sin(f * 2.1) * 5} y={1640} s={1.9} marco f={f} fuego={0.9 * suave(f, 3, 10)} giro={Math.sin(f * 1.8) * 0.8} />
    <TextoEscena x={540} y={360} tam={150 * pop(f, 4) + 1} color="#ff9a30" giro={-5}>¡FUEGO!</TextoEscena>
  </>
), { desenfoque: 5 });
const NoMueve = plano("granja", [0.5, 0.56, 1.15, 0.5, 0.56, 1.25], ({ f }) => (
  <>
    <Nell x={560} y={1470} s={1.25} marco f={f} fuego={0.45} />
    {P("g8", 230, 1610, 1.35, GODDARD, { cara: "triste", gota: Math.min(1, f / 18), mira: 0.8 })}
    {P("a3", 900, 1600, 1.2, TIA, { cara: "normal", mira: 0.6, manoA: { x: -20, y: -190 }, manoB: { x: 24, y: -180 } }, LUZ_DIA, true)}
    <Coles />
    <TextoEscena x={560} y={370} tam={190 * pop(f, 6) + 1} color="#fff" giro={-3}>{"...".slice(0, 1 + (Math.floor(f / 7) % 3))}</TextoEscena>
  </>
));
const Sube = plano("granja", [0.5, 0.62, 1.2, 0.5, 0.3, 1.3], ({ f }) => {
  const y = 1470 - Easing.in(Easing.quad)(Math.min(1, f / 26)) * 1100;
  return (
    <>
      <Bocanada x={560} y={1560} t={f / 34} s={1.4} />
      <Nell x={560} y={y} s={1.2} f={f} fuego={1.3} giro={Math.sin(f / 3) * 3} />
      {P("g9", 230, 1640, 1.4, GODDARD, { cara: "feliz", arriba: Math.abs(Math.sin(f / 3)) * 40, manoA: { x: -90, y: -390 }, manoB: { x: 90, y: -390 } })}
      <TextoEscena x={700} y={420} tam={170 * pop(f, 5) + 1} color="#f2d040" giro={-7}>¡FIUUU!</TextoEscena>
    </>
  );
});
const Segundos = plano("granja", [0.4, 0.25, 1.2, 0.6, 0.25, 1.35], ({ f, dur, E }) => {
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Nell x={180 + t * 700} y={1080 - Math.sin(t * 2.6) * 260} s={0.85} f={f} fuego={1.1} giro={30 + t * 85} />
      <Suelto x={540} y={1060} s={1.15}><g {...Trazo}><rect x={-20} y={-186} width={40} height={40} fill="#c8a050" /><circle r={150} fill="#c8a050" /><circle r={122} fill="#fbf6e6" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 -106 V -88" transform={`rotate(${i * 30})`} strokeWidth={8} />)}<path d="M 0 0 V -84" stroke={ROJO} transform={`rotate(${Math.min(1, f / (dur * 0.6)) * 150})`} strokeWidth={13} /><circle r={11} fill={TINTA} /></g></Suelto>
      <TextoEscena x={540} y={370} tam={170 * pop(f, E("segundos")) + 1} color="#fff" giro={-3}>2,5 s</TextoEscena>
    </>
  );
});
const Estrella = plano("granja", [0.5, 0.7, 1.2, 0.5, 0.75, 1.42], ({ f, E }) => {
  const a = E("estrella") + 2; const t = suave(f, 0, a, Easing.in(Easing.quad));
  return (
    <>
      {f < a ? <Nell x={250 + t * 290} y={640 + t * 780} s={1.1} giro={140} f={f} /> : <Nell x={330} y={1590} s={1.1} giro={58} f={f} />}
      <Bocanada x={540} y={1500} t={(f - a) / 34} s={1.5} />
      <Coles /><Col x={540} y={1640} s={1.3} />
      {f >= a && Array.from({ length: 6 }, (_, i) => <Col key={i} x={540 + (i - 2.5) * (30 + (f - a) * 9)} y={1380 - Math.sin(Math.min(3.1, (f - a) / 11)) * (430 + (i % 3) * 130)} s={0.65} giro={(f - a) * 13 + i * 60} />)}
      <Pow x={540} y={1400} t={(f - a) / 14} tam={760} />
      <TextoEscena x={540} y={380} tam={190 * pop(f, a) + 1} color={ROJO} giro={-6}>¡CHOF!</TextoEscena>
    </>
  );
});
const Nadie = plano("granja", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Cara id="g10" f={f} dur={dur} p={GODDARD} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} />
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const Prueba = plano("laboratorio", [0.45, 0.5, 1.2, 0.55, 0.5, 1.34], ({ f, E }) => (
  <>
    {P("g11", 400, 1660, 1.7, GODDARD, { cara: "chulo", manoB: { x: 128, y: -330 }, enMano: <g transform="rotate(8) translate(20 -60)"><rect x={-70} y={-90} width={140} height={180} rx={6} fill="#fbf6e6" stroke={TINTA} strokeWidth={8} /><path d="M -46 -56 H 46 M -46 -26 H 46 M -46 4 H 20" stroke="#8a7a58" strokeWidth={9} /><path d="M -30 48 L -10 66 L 34 26" stroke="#2a8a3a" strokeWidth={14} fill="none" strokeLinecap="round" /></g>, parpadeo: 5 }, L)}
    <Cartel x={540} y={390} s={pop(f, E("prueba") - 3)} fondo="#2a8a3a" color="#fff" tam={92}>LA PRUEBA</Cartel>
  </>
), { desenfoque: 5 });
/** Tubo de cristal con un cohete pequeño dentro, tumbado; empuja un muelle con aguja. */
const Tubo: React.FC<{ x: number; y: number; s: number; f: number; fuego: number }> = ({ x, y, s, f, fuego }) => (
  <Suelto x={x} y={y} s={s}><g {...Trazo}><path d="M -300 210 V 130 M 300 210 V 130" strokeWidth={30} /><rect x={-420} y={-150} width={840} height={300} rx={150} fill="rgba(190,224,240,0.35)" strokeWidth={13} />
    <path d={`M ${110 + fuego * 90} 0 ${Array.from({ length: 7 }, (_, i) => `L ${110 + fuego * 90 + (i + 1) * ((250 - fuego * 90) / 7)} ${i % 2 ? 40 : -40}`).join(" ")} L 380 0`} fill="none" stroke="#5a646c" strokeWidth={13} /></g>
    <g transform={`translate(${-110 + fuego * 90 + (fuego > 0 ? Math.sin(f * 2) * 3 : 0)} 0) rotate(90) scale(0.56)`}><Cohete x={0} y={0} s={1} f={f} fuego={fuego} /></g>
    <path d="M -330 -92 Q 0 -128 330 -92" stroke="#fff" strokeWidth={15} fill="none" opacity={0.75} strokeLinecap="round" /></Suelto>
);
const TuboVacio = plano("laboratorio", [0.55, 0.5, 1.3, 0.45, 0.5, 1.45], ({ f, E }) => (
  <>
    <Tubo x={540} y={850} s={1.0} f={f} fuego={0} />
    {P("g12", 200, 1730, 1.25, GODDARD, { cara: "normal", mira: 0.6, manoB: { x: 70, y: -390 } }, L)}
    <Cartel x={540} y={390} s={pop(f, E("aire", 1) - 4)} fondo="#fff" tam={84}>AIRE: 0</Cartel>
  </>
), { desenfoque: 6 });
const Empujaba = plano("laboratorio", [0.45, 0.5, 1.4, 0.5, 0.5, 1.6], ({ f }) => (
  <>
    <Tubo x={540} y={850} s={1.04} f={f} fuego={suave(f, 0, 6)} />
    <Flecha x={400} y={1130} giro={0} s={1.1 * pop(f, 3)} color="#2a8a3a" />
    <TextoEscena x={540} y={400} tam={170 * pop(f, 2) + 1} color="#f2d040" giro={-5}>¡EMPUJA!</TextoEscena>
  </>
), { desenfoque: 6 });
const NoApoya = plano("espacio", [0.45, 0.4, 1.2, 0.55, 0.42, 1.36], ({ f, E }) => {
  const a = E("apoya");
  return (
    <>
      <Cohete x={540} y={920 + Math.sin(f / 5) * 12} s={1.25} f={f} fuego={0.8} />
      <Suelto x={540} y={1190} s={0.9}><path d="M -230 0 Q -250 -56 -180 -58 Q -150 -112 -84 -82 Q -30 -130 34 -86 Q 100 -118 134 -62 Q 220 -70 226 0 Z" fill="#cfe6f4" stroke={TINTA} strokeWidth={11} strokeLinejoin="round" /><text y={-18} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={62} fill={TINTA}>AIRE</text></Suelto>
      <Suelto x={540} y={1150} s={1.3 * pop(f, a)}><path d="M -120 -90 L 120 90 M 120 -90 L -120 90" stroke={TINTA} strokeWidth={56} strokeLinecap="round" /><path d="M -120 -90 L 120 90 M 120 -90 L -120 90" stroke={ROJO} strokeWidth={34} strokeLinecap="round" /></Suelto>
    </>
  );
});
const Gas = plano("espacio", [0.5, 0.5, 1.15, 0.5, 0.35, 1.36], ({ f, E }) => {
  const b = E("hacia", 1);
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => { const t = ((f + i * 2.4) % 34) / 34; return <Suelto key={i} x={540 + Math.sin(i * 5) * 160 * t} y={900 + t * 420} s={1}><circle r={26 + t * 30} fill={i % 2 ? "#ffd080" : "#f4f2ee"} stroke={TINTA} strokeWidth={6} opacity={1 - t * 0.8} /></Suelto>; })}
      <Cohete x={540} y={900 - suave(f, b, b + 20) * 70} s={1.2} f={f} fuego={1} />
      <Flecha x={830} y={870} giro={90} s={1.25 * pop(f, E("gas") - 2)} color="#ff8a20" /><Flecha x={250} y={860} giro={-90} s={1.35 * pop(f, b - 4)} color="#2a8a3a" />
      <TextoEscena x={850} y={790} tam={80 * pop(f, E("gas") - 2) + 1} color="#ff9a30">GAS</TextoEscena><TextoEscena x={250} y={950} tam={64 * pop(f, b - 4) + 1} color="#6ade70">COHETE</TextoEscena>
    </>
  );
});
const Globo = plano("laboratorio", [0.45, 0.45, 1.15, 0.55, 0.45, 1.3], ({ f, E }) => {
  const a = E("soltarlo") - 4; const t = Math.max(0, f - a); const x = f < a ? 610 : 610 + Math.sin(t / 3) * (120 + t * 6); const y = f < a ? 1010 : 1010 - t * 24;
  return (
    <>
      {P("n3", 440, 1640, 1.6, NINO, { cara: "feliz", manoB: { x: 100, y: -330 } }, L)}
      <Suelto x={x} y={y} s={f < a ? 1.2 : Math.max(0.55, 1.2 - t * 0.03)} giro={f < a ? 0 : Math.sin(t / 3) * 40}><g {...Trazo}>{f >= a && [0, 1, 2].map((i) => <path key={i} d={`M ${(i - 1) * 16} 30 V ${76 + Math.sin(f + i) * 14}`} stroke="#fff" />)}<path d="M -14 22 L 0 -4 L 14 22 Z" fill={ROJO} /><path d="M 0 0 Q -110 -80 -100 -180 Q -90 -270 0 -274 Q 90 -270 100 -180 Q 110 -80 0 0 Z" fill={ROJO} /><path d="M -58 -200 Q -50 -232 -24 -240" stroke="#fff" strokeWidth={14} fill="none" /></g></Suelto>
      <TextoEscena x={360} y={390} tam={150 * pop(f, a) + 1} color="#f2d040" giro={-6}>¡PRRRT!</TextoEscena>
    </>
  );
});
const Murio = plano("laboratorio", [0.5, 0.5, 1.15, 0.5, 0.46, 1.25], ({ f }) => (
  <>
    <LunaG x={540} y={690} r={190} />
    <Suelto x={540} y={1500} s={1.3}><g {...Trazo}><path d="M -200 260 V 20 M 200 260 V 20" strokeWidth={28} /><rect x={-280} y={-20} width={560} height={46} rx={8} fill="#8a5a34" /></g><g transform="translate(-30 10)"><g {...Trazo}><path d="M -92 -30 C -96 -112, 86 -122, 94 -46 C 70 -60, -40 -64, -92 -30 Z" fill="#6a5236" /><path d="M 50 -56 C 92 -58, 126 -46, 128 -34 C 100 -36, 70 -40, 44 -44 Z" fill="#6a5236" /></g></g></Suelto>
    <TextoEscena x={540} y={400} tam={150 * pop(f, 4) + 1} color="#fff">1945</TextoEscena>
  </>
), { tinte: "rgba(12,16,54,0.62)" });
const Apolo = plano("espacio", [0.4, 0.65, 1.1, 0.55, 0.45, 1.3], ({ f, E, dur }) => (
  <>
    <LunaG x={800} y={600} r={150} />
    <Saturno x={400} y={1420 - suave(f, 0, dur, lineal) * 330} s={0.95} f={f} />
    <TextoEscena x={600} y={360} tam={210 * pop(f, E("sesenta") - 3) + 1} color="#f2d040" giro={-3}>1969</TextoEscena>
    <Cartel x={740} y={1130} s={pop(f, E("Apolo") - 2)} fondo="#fff" tam={74} giro={4}>APOLO 11</Cartel>
  </>
));
const Error = plano("redaccion", [0.55, 0.5, 1.25, 0.46, 0.5, 1.42], ({ f, E }) => (
  <>
    <Periodico x={540} y={820} s={1.12 * pop(f, 0)} giro={-3 + (1 - pop(f, 0)) * 180} l1="LAMENTAMOS" l2="EL ERROR" fecha="1969" tam={f > E("lamentamos") ? 94 : 88} color={f > E("lamentamos") ? ROJO : TINTA} />
    {P("j3", 880, 1720, 1.25, JEFE, { cara: "triste", gota: Math.min(1, f / 24), mira: 0.5 }, L, true)}
  </>
), { desenfoque: 6 });

export const IDEA: IdeaDef = conMarca({
  id: "ys169", fondos: ["granja", "redaccion", "laboratorio", "espacio"], musica: "mischief-maker.mp3",
  planos: [
    { C: hacerCacharro(false), empieza: null, entrada: "nada" },
    { C: Perdon, empieza: "pidió perdón", entrada: "barrido" },
    { C: Estados, empieza: "Estados", entrada: "barrido" },
    { C: Profesor, empieza: "El profesor", entrada: "barrido" },
    { C: ALuna, empieza: "dice que", entrada: "barrido" },
    { C: Risa, empieza: "Y al New", entrada: "barrido" },
    { C: SinAire, empieza: "En el vacío", entrada: "barrido" },
    { C: Instituto, empieza: "Dicen que", entrada: "barrido" },
    { C: Aprieta, empieza: "Goddard aprieta", entrada: "barrido" },
    { C: Granja, empieza: "Seis años", entrada: "barrido" },
    { C: Planta, empieza: "planta un", entrada: "barrido" },
    { C: Enciende, empieza: "Enciende", entrada: "barrido" },
    { C: NoMueve, empieza: "y el cohete", entrada: "fundido" },
    { C: Sube, empieza: "Y de pronto", entrada: "barrido" },
    { C: Segundos, empieza: "Dos segundos", entrada: "barrido" },
    { C: Estrella, empieza: "y se estrella", entrada: "barrido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
    { C: Prueba, empieza: "Goddard ya", entrada: "barrido" },
    { C: TuboVacio, empieza: "Había encendido", entrada: "barrido" },
    { C: Empujaba, empieza: "Y empujaba", entrada: "barrido" },
    { C: NoApoya, empieza: "Porque un", entrada: "barrido" },
    { C: Gas, empieza: "Lanza gas", entrada: "barrido" },
    { C: Globo, empieza: "Como un globo", entrada: "barrido" },
    { C: Murio, empieza: "Goddard murió", entrada: "fundido" },
    { C: Apolo, empieza: "Pero en mil", entrada: "barrido" },
    { C: Error, empieza: "el periódico publicó", entrada: "barrido" },
    { C: hacerCacharro(true), empieza: "Tú les", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "periódico" }, { archivo: "golpe.wav", en: "perdón" }, { archivo: "pop.wav", en: "cuarenta" }, { archivo: "ding.wav", en: "Estados" }, { archivo: "pop.wav", en: "veinte" }, { archivo: "ding.wav", en: "Goddard" }, { archivo: "whoosh2.wav", en: "podría", vol: 0.6 },
    { archivo: "aplausos.wav", en: "risa", vol: 0.35, corta: 26 }, { archivo: "tok.wav", en: "vacío" }, { archivo: "golpe.wav", en: "empujar" }, { archivo: "silbato.wav", en: "instituto", vol: 0.3 }, { archivo: "tok.wav", en: "dientes" }, { archivo: "ding.wav", en: "Seis años" },
    { archivo: "pop.wav", en: "cacharro", vez: 0 }, { archivo: "whoosh2.wav", en: "Enciende", vol: 0.6 }, { archivo: "tictac.wav", en: "no se mueve", corta: 34 }, { archivo: "whoosh2.wav", en: "sube" }, { archivo: "tictac.wav", en: "segundos", corta: 24 }, { archivo: "impacto.wav", en: "estrella", vol: 0.7 },
    { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "ding.wav", en: "prueba" }, { archivo: "tok.wav", en: "tubo" }, { archivo: "golpe.wav", en: "empujaba" }, { archivo: "golpe.wav", en: "apoya", vol: 0.6 }, { archivo: "whoosh2.wav", en: "Lanza", vol: 0.6 }, { archivo: "pop.wav", en: "delante" },
    { archivo: "balon.wav", en: "globo" }, { archivo: "whoosh2.wav", en: "Apolo", vol: 0.6 }, { archivo: "golpe.wav", en: "lamentamos" },
  ],
}, GODDARD, { bucle: "Tú les" });
