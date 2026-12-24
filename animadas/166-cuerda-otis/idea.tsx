// Short 166 · Elisha Otis y el freno de seguridad (Crystal Palace, Nueva York, 1854). Fuentes: American Heritage; ASME; Guinness; TIME.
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
const plano = (fondo: string, mov: Mov, dibuja: (c: Ctx) => React.ReactNode, op: { desenfoque?: number; bloom?: number; tinte?: string; vuelta?: boolean; mano?: number } = {}): React.FC<{ dur: number }> => {
  const P: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, op.vuelta === undefined ? Easing.inOut(Easing.quad) : lineal);
      const k = op.vuelta === undefined ? t : op.vuelta ? Math.sin(Math.PI * t) : t;
      return { x: mov[0] + (mov[3] - mov[0]) * k, y: mov[1] + (mov[4] - mov[1]) * k, zoom: mov[2] + (mov[5] - mov[2]) * k };
    };
    const pro = useProyeccion(enc, op.mano ?? 1);
    return (
      <>
        <Fondo nombre={fondo} encuadre={enc} desenfoque={op.desenfoque ?? 0} bloom={op.bloom} />
        {op.tinte && <div style={{ position: "absolute", inset: 0, background: op.tinte }} />}
        {dibuja({ f, E, pro, dur })}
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
const Circulo: React.FC<{ cx: number; cy: number; r: number; t: number; color?: string }> = ({ cx, cy, r, t, color = ROJO }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={16} strokeDasharray={2 * Math.PI * r} strokeDashoffset={2 * Math.PI * r * (1 - Math.max(0, Math.min(1, t)))} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} /></svg>
);
const OTIS: Personaje = { ropa: "#3a4a6a", ropaOscura: "#2a3850", botones: "#e8c850", bufanda: "#a83a30", sombrero: "chistera", colorSombrero: "#26222c", pelo: "#5a3a20", bigote: "#5a3a20", zapatos: "#1a1a1a", fijo: true };
const AYUDANTE: Personaje = { ropa: "#c88a3a", ropaOscura: "#a87028", botones: null, delantal: "#e8dcc0", sombrero: "gorra", colorSombrero: "#6a5a3a", pelo: "#a8602a", zapatos: "#2a2018", fijo: true };
const SENOR: Personaje = { ropa: "#5a3a2a", ropaOscura: "#442a1e", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#3a2a20", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a", fijo: true };
const SENORA: Personaje = { ropa: "#8a4a6a", ropaOscura: "#6e3854", botones: "#f2e6c8", sombrero: "ninguno", pelo: "#3a2a20", moño: true, vestido: "#8a4a6a", zapatos: "#1a1a1a", fijo: true };
const SENORA2: Personaje = { ...SENORA, ropa: "#4a7a6a", ropaOscura: "#386052", vestido: "#4a7a6a", pelo: "#b87830" };
const GENTE = [SENOR, SENORA, AYUDANTE, SENORA2, { ...SENOR, ropa: "#4a5a3a", ropaOscura: "#38462a", colorSombrero: "#2a2a34" }];

const Hacha = (
  <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"><path d="M 0 30 V -170" strokeWidth={20} /><path d="M 0 30 V -170" stroke="#a87038" strokeWidth={9} /><path d="M -12 -178 L -70 -200 Q -96 -150 -72 -102 L -12 -126 Z" fill="#c4ccd2" /><path d="M -70 -200 Q -96 -150 -72 -102" stroke="#f4f8fa" strokeWidth={7} fill="none" /></g>
);
/** Cuerda trenzada vertical, de y0 a y1. */
const Cuerda: React.FC<{ x: number; y0: number; y1: number; g?: number }> = ({ x, y0, y1, g = 20 }) => (
  <g><path d={`M ${x} ${y0} V ${y1}`} stroke={TINTA} strokeWidth={g + 12} strokeLinecap="round" /><path d={`M ${x} ${y0} V ${y1}`} stroke="#d8b070" strokeWidth={g} strokeLinecap="round" /><path d={`M ${x} ${y0} V ${y1}`} stroke="#a87c40" strokeWidth={g} strokeDasharray="5 17" /></g>
);
const Rail: React.FC<{ x: number; y0: number; y1: number; lado: number; w?: number; paso?: number }> = ({ x, y0, y1, lado, w = 26, paso = 50 }) => {
  let d = `M ${x + lado * w} ${y0} V ${y1} H ${x}`;
  for (let y = y1; y > y0 + paso; y -= paso) d += ` V ${y - paso * 0.45} L ${x + lado * w * 0.62} ${y - paso * 0.45} L ${x + lado * w * 0.62} ${y - paso * 0.8} L ${x} ${y - paso}`;
  return <path d={d + ` V ${y0} Z`} fill="#9a6a3c" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />;
};
/** Plataforma de Otis con raíles. y = suelo de la plataforma; cortada: la cuerda de arriba queda colgando. */
const Torre: React.FC<{ x: number; y: number; s?: number; cortada?: number; hasta?: number; ancho?: number; alto?: number; railes?: boolean; children?: React.ReactNode }> = ({ x, y, cortada = 0, hasta = 1980, ancho = 250, alto = 500, railes = true, children }) => (
  <>
    <Suelto x={x} y={0} s={1}>
      {railes && <><Rail x={-ancho - 14} y0={-60} y1={hasta} lado={-1} w={34} /><Rail x={ancho + 14} y0={-60} y1={hasta} lado={1} w={34} /></>}
      {cortada <= 0 ? <Cuerda x={0} y0={-60} y1={y - alto} /> : <g transform={`rotate(${Math.sin(cortada / 5) * 9} 0 -60)`}><Cuerda x={0} y0={-60} y1={y - alto - 150 - Math.min(60, cortada * 6)} /></g>}
      <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
        <path d={`M ${-ancho + 12} ${y} V ${y - alto} M ${ancho - 12} ${y} V ${y - alto}`} strokeWidth={26} /><path d={`M ${-ancho + 12} ${y} V ${y - alto} M ${ancho - 12} ${y} V ${y - alto}`} stroke="#b8844c" strokeWidth={11} />
        <rect x={-ancho} y={y - alto - 22} width={ancho * 2} height={40} rx={6} fill="#b8844c" />
        <path d={cortada > 0 ? `M ${-ancho - 34} ${y - alto - 34} Q 0 ${y - alto - 50} ${ancho + 34} ${y - alto - 34}` : `M ${-ancho + 14} ${y - alto - 20} Q 0 ${y - alto - 84} ${ancho - 14} ${y - alto - 20}`} fill="none" strokeWidth={24} /><path d={cortada > 0 ? `M ${-ancho - 34} ${y - alto - 34} Q 0 ${y - alto - 50} ${ancho + 34} ${y - alto - 34}` : `M ${-ancho + 14} ${y - alto - 20} Q 0 ${y - alto - 84} ${ancho - 14} ${y - alto - 20}`} fill="none" stroke="#aeb8c0" strokeWidth={10} />
      </g>
    </Suelto>
    {children}
    <Suelto x={x} y={y} s={1}><rect x={-ancho - 8} y={0} width={ancho * 2 + 16} height={44} rx={6} fill="#c8925a" stroke={TINTA} strokeWidth={10} /><path d={`M ${-ancho * 0.6} 0 V 44 M ${-ancho * 0.2} 0 V 44 M ${ancho * 0.2} 0 V 44 M ${ancho * 0.6} 0 V 44`} stroke={TINTA} strokeWidth={4} /></Suelto>
  </>
);
/** El mecanismo de cerca. t: 0 = cuerda tensa y muelle doblado, 1 = muelle abierto y dientes clavados. */
const Mecanismo: React.FC<{ x: number; y: number; s: number; t: number; f: number }> = ({ x, y, s, t, f }) => {
  const k = Math.max(0, Math.min(1.15, t));
  const ex = 232 + 74 * k, my = -190 + 158 * k;
  const hoja = (dy: number, r: number) => `M ${-ex * r} ${10 + dy * 0.4} Q 0 ${my * 1.9 + dy} ${ex * r} ${10 + dy * 0.4}`;
  return (
    <Suelto x={x} y={y} s={s}>
      <Rail x={-316} y0={-560} y1={560} lado={-1} w={80} paso={112} /><Rail x={316} y0={-560} y1={560} lado={1} w={80} paso={112} />
      {t <= 0 ? <Cuerda x={0} y0={-900} y1={my} g={34} /> : <><g transform={`translate(${Math.sin(f / 5) * 20} ${-60 * k})`}><Cuerda x={0} y0={-900} y1={-470} g={34} /></g><Cuerda x={0} y0={my - 60} y1={my} g={34} /></>}
      <g stroke={TINTA} strokeLinejoin="round" strokeLinecap="round">
        <rect x={-270} y={52} width={540} height={66} rx={8} fill="#b8844c" strokeWidth={11} />
        {[[0, 1], [22, 0.74], [44, 0.48]].map(([dy, r]) => <g key={dy} fill="none"><path d={hoja(dy, r)} strokeWidth={34} /><path d={hoja(dy, r)} stroke="#b4bec6" strokeWidth={17} /></g>)}
        {[-1, 1].map((l) => <g key={l} transform={`translate(${l * ex} 10) scale(${l} 1)`}><path d="M -26 -26 H 34 L 74 4 L 34 30 H -26 Z" fill="#6a747c" strokeWidth={10} /><circle r={9} fill="#e4eaee" strokeWidth={5} /></g>)}
        <circle cx={0} cy={my * 0.96 + 8} r={26} fill="none" strokeWidth={24} /><circle cx={0} cy={my * 0.96 + 8} r={26} fill="none" stroke="#d0d8de" strokeWidth={9} />
      </g>
    </Suelto>
  );
};
const Publico: React.FC<{ f: number; cara: Pose["cara"]; y?: number; brazos?: boolean; id: string; e?: number }> = ({ f, cara, y = 1930, brazos, id, e = 1.05 }) => (
  <>{GENTE.map((p, i) => P(`${id}${i}`, 90 + i * 225, y + (i % 2) * 50, e, p, { cara, arriba: brazos ? Math.abs(Math.sin(f / 4 + i)) * 26 : 0, manoA: brazos ? { x: -90, y: -400 } : undefined, manoB: brazos ? { x: 90, y: -400 } : undefined, mira: i < 2 ? 0.6 : i > 2 ? -0.6 : 0, parpadeo: i * 8 }, LUZ_DIA))}</>
);
const Caja: React.FC<{ x: number; y: number; s: number; giro?: number; t?: string }> = ({ x, y, s, giro = 0, t = "FRÁGIL" }) => <Suelto x={x} y={y} s={s} giro={giro}><g stroke={TINTA} strokeWidth={9} strokeLinejoin="round"><rect x={-110} y={-170} width={220} height={170} fill="#c8925a" /><path d="M -110 -130 H 110 M -110 -40 H 110 M -70 -170 V 0 M 70 -170 V 0" strokeWidth={5} /></g><text y={-72} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill={TINTA}>{t}</text></Suelto>;

// 1 y último: Otis sobre la plataforma; a su lado, el ayudante con el hacha levantada junto a la cuerda.
const hacerCorte = (vuelta: boolean) =>
  plano("palacio", [0.5, 0.45, 1.1, 0.5, 0.48, 1.2], ({ f, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    return (
      <>
        <Torre x={400} y={1090} alto={530} ancho={235}>{P("o1", 400, 1092, 0.86, OTIS, { cara: "chulo", manoB: { x: 104, y: -330 }, mira: 0.6, parpadeo: 40 })}</Torre>
        <Suelto x={895} y={1090} s={1}><g stroke={TINTA} strokeWidth={9}><path d="M -120 40 V 900 M 130 40 V 900" strokeWidth={24} /><path d="M -120 40 V 900 M 130 40 V 900" stroke="#b8844c" strokeWidth={9} /><path d="M -120 300 L 130 60 M -120 560 L 130 320" strokeWidth={9} /><rect x={-165} y={0} width={360} height={42} rx={6} fill="#c8925a" /></g></Suelto>
        {P("h1", 890, 1092, 0.86, AYUDANTE, { cara: "susto", manoB: { x: 100, y: -330 - Math.abs(Math.sin(g / 9)) * 50 }, enMano: <g transform="rotate(-14)">{Hacha}</g>, mira: 0.7 }, LUZ_DIA, true)}
        <Publico id="q" f={g} cara="susto" />
      </>
    );
  }, { vuelta, mano: 0 });
const Dentro = plano("palacio", [0.5, 0.4, 1.3, 0.5, 0.42, 1.5], ({ f, E }) => {
  const a = E("ascensor");
  return (
    <>
      <Suelto x={400} y={0} s={1}><Cuerda x={0} y0={-60} y1={1990} g={70} /></Suelto>
      <Suelto x={790} y={1000 + Math.sin(f / 5) * 26} s={2.7} giro={-38 + Math.sin(f / 5) * 8}>{Hacha}</Suelto>
      <TextoEscena x={540} y={400} tam={100 * pop(f, a - 6) + 1} color={ROJO} giro={-4}>¡CON ÉL DENTRO!</TextoEscena>
    </>
  );
}, { desenfoque: 7 });
const NuevaYork = plano("ciudad", [0.42, 0.45, 1.12, 0.57, 0.5, 1.28], ({ f, E, pro }) => (
  <>
    {M("n1", pro, 0.1 + f * 0.0032, 0.86, D_S, 0.23, SENOR, { cara: "chulo", andar: f / 3 })}
    {M("n2", pro, 0.94 - f * 0.003, 0.865, D_S, 0.23, SENORA, { cara: "feliz", andar: f / 3.4 }, LUZ_DIA, true)}
    <TextoEscena x={540} y={380} tam={125 * pop(f, E("Nueva")) + 1} color="#fff" giro={-3}>NUEVA YORK</TextoEscena>
    <TextoEscena x={540} y={570} tam={200 * pop(f, E("cincuenta")) + 1} color="#f2d040" giro={2}>1854</TextoEscena>
  </>
));
const Cuelgan = plano("fabrica", [0.45, 0.5, 1.15, 0.55, 0.52, 1.28], ({ f }) => (
  <>
    <div style={{ position: "absolute", inset: 0, transformOrigin: "540px -60px", transform: `rotate(${Math.sin(f / 9) * 3}deg)` }}>
      <Torre x={540} y={1130 - f * 1.6} railes={false} alto={470} ancho={280}><Caja x={400} y={1130 - f * 1.6} s={1.05} /><Caja x={660} y={1130 - f * 1.6} s={1.15} /><Caja x={530} y={952 - f * 1.6} s={0.95} /></Torre>
    </div>
    {P("w1", 190, 1700, 1.0, AYUDANTE, { cara: "susto", manoB: { x: 90, y: -380 } })}
  </>
));
const Rompe = plano("fabrica", [0.5, 0.45, 1.2, 0.5, 0.62, 1.34], ({ f, E }) => {
  const s = E("suelo");
  const y = 760 + suave(f, 6, s, Easing.in(Easing.quad)) * 680;
  const cae = f >= s;
  return (
    <>
      <Torre x={540} y={y} cortada={Math.max(0.01, f - 3)} railes={false} alto={400} ancho={260}><Caja x={430} y={y} s={1.05} giro={cae ? -16 : f / 2} /><Caja x={660} y={y} s={1.1} giro={cae ? 21 : -f / 3} /></Torre>
      {cae && Array.from({ length: 9 }, (_, i) => <Suelto key={i} x={540 + (i - 4) * (26 + (f - s) * 11)} y={y - 60 - Math.sin((f - s) / 7 + 0.4) * (190 + (i % 3) * 80)} s={1} giro={i * 50 + f * 14}><rect x={-46} y={-11} width={92} height={22} fill="#c8925a" stroke={TINTA} strokeWidth={6} /></Suelto>)}
      <Pow x={540} y={y} t={(f - s) / 14} tam={700} />
      <TextoEscena x={540} y={400} tam={142 * pop(f, s) + 1} color={ROJO} giro={-6}>¡CATAPUM!</TextoEscena>
    </>
  );
});
const NoFia = plano("fabrica", [0.55, 0.62, 1.15, 0.45, 0.61, 1.28], ({ f, pro }) => {
  const no = Math.sin(f / 2.6) * 0.9;
  return (
    <>
      {M("f1", pro, 0.3, 0.93, D_S, 0.34, SENOR, { cara: "enfadado", mira: no, parpadeo: 5 }, LUZ_INTERIOR)}
      {M("f2", pro, 0.7, 0.93, D_S, 0.34, SENORA, { cara: "enfadado", mira: -no, parpadeo: 9 }, LUZ_INTERIOR, true)}
      <Cartel x={540} y={410} s={pop(f, 5)} tam={62}>YO AHÍ NO SUBO</Cartel>
    </>
  );
});
const Elisha = plano("fabrica", [0.5, 0.5, 1.35, 0.5, 0.52, 1.48], ({ f, dur }) => (
  <>
    {P("o2", 540, 1760, 1.9 + (f / dur) * 0.12, OTIS, { cara: "chulo", manoB: { x: 130, y: -260 }, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={340} s={pop(f, 3)} fondo="#3a4a6a" color="#fff" tam={72}>ELISHA OTIS</Cartel>
  </>
), { desenfoque: 7 });
const Arreglado = plano("fabrica", [0.42, 0.62, 1.15, 0.55, 0.61, 1.28], ({ f, E }) => (
  <>
    <Torre x={720} y={1330 - f * 1.2} alto={450} ancho={210} hasta={1640}><Caja x={720} y={1330 - f * 1.2} s={1.15} t="1854" /></Torre>
    {P("o3", 250, 1620, 1.25, OTIS, { cara: "feliz", manoB: { x: 130, y: -300 }, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={400} y={430} s={pop(f, E("arreglado") - 3)} fondo="#2a8a3a" color="#fff" tam={66}>¡ARREGLADO!</Cartel>
  </>
));
const Venga = plano("ciudad", [0.55, 0.62, 1.15, 0.45, 0.61, 1.3], ({ f, E, pro }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 3 + k)) * 26;
  return (
    <>
      {M("v1", pro, 0.3, 0.93, D_S, 0.33, SENOR, { cara: "feliz", arriba: r(0), manoB: { x: 140, y: -270 }, parpadeo: 3 })}
      {M("v2", pro, 0.72, 0.93, D_S, 0.33, SENORA2, { cara: "feliz", arriba: r(1.4), parpadeo: 6 }, LUZ_DIA, true)}
      <TextoEscena x={300} y={620 + Math.sin(f / 3) * 10} tam={92 * pop(f, 6) + 1} color="#fff" giro={-10}>¡JA, JA!</TextoEscena>
      <TextoEscena x={540} y={400} tam={128 * pop(f, E("Venga")) + 1} color="#f2d040" giro={-4}>¡VENGA YA!</TextoEscena>
    </>
  );
});
const Espera = plano("fabrica", [0.5, 0.58, 1.3, 0.5, 0.62, 1.15], ({ f, E }) => {
  const n = E("no viene");
  return (
    <>
      <Suelto x={540} y={1560} s={1}><g stroke={TINTA} strokeWidth={10} strokeLinejoin="round"><path d="M -300 0 V 190 M 300 0 V 190" strokeWidth={28} /><rect x={-360} y={-34} width={720} height={48} rx={8} fill="#a87040" /></g></Suelto>
      {P("o4", 540, 1590, 1.35, OTIS, { cara: f >= n ? "triste" : "normal", manoA: { x: -80, y: -120 }, manoB: f >= n ? { x: 58, y: -215 } : { x: 60 + Math.sin(f / 2) * 12, y: -100 }, mira: f >= n ? 0 : Math.sin(f / 7), parpadeo: 5 }, LUZ_INTERIOR)}
      <Suelto x={540} y={1580} s={1}><rect x={-340} y={-46} width={680} height={150} rx={8} fill="#b8844c" stroke={TINTA} strokeWidth={10} /><text x={0} y={54} fontFamily="Montserrat" fontWeight={900} fontSize={70} fill="#fff" stroke={TINTA} strokeWidth={14} paintOrder="stroke" textAnchor="middle">SE VENDE</text></Suelto>
      <Cartel x={540} y={390} s={pop(f, n)} tam={62}>CLIENTES: CASI CERO</Cartel>
    </>
  );
});
const Feria = plano("palacio", [0.4, 0.35, 1.1, 0.58, 0.55, 1.3], ({ f, E }) => (
  <>
    <Publico id="t" f={f} cara="feliz" brazos y={1780} e={1.15} />
    <Cartel x={540} y={400} s={pop(f, E("feria"))} fondo="#a83a30" color="#fff" tam={62}>LA GRAN FERIA</Cartel>
  </>
));
const Sube = plano("palacio", [0.5, 0.62, 1.15, 0.5, 0.42, 1.25], ({ f, dur }) => {
  const y = 1560 - suave(f, 4, dur, Easing.inOut(Easing.quad)) * 420;
  return (<><Torre x={540} y={y} alto={560} ancho={270}>{P("o5", 540, y + 2, 0.98, OTIS, { cara: "chulo", manoB: { x: 110, y: -330 }, parpadeo: 5 })}</Torre><Publico id="u" f={f} cara="normal" y={1950} /></>);
});
const Orden = plano("palacio", [0.5, 0.42, 1.35, 0.5, 0.44, 1.52], ({ f, E, dur }) => {
  const a = E("cortadla");
  return (
    <>
      <LineasVelocidad cx={540} cy={860} t={(f - a) / 14} />
      {P("o6", 540, 1800, 2.0 + (f / dur) * 0.12, OTIS, { cara: "enfadado", habla: true, manoB: { x: 125, y: -330 }, salto: golpeado(f, a), parpadeo: 5 })}
      <TextoEscena x={540} y={350} tam={140 * pop(f, a - 2) + 1} color={ROJO} giro={-5}>¡CORTADLA!</TextoEscena>
    </>
  );
}, { desenfoque: 7 });
const Zas = plano("palacio", [0.5, 0.4, 1.45, 0.5, 0.42, 1.3], ({ f }) => {
  const k = suave(f, 4, 10, Easing.in(Easing.quad));
  const c = Math.max(0, f - 10);
  return (
    <>
      <Suelto x={400} y={0} s={1}>{f < 10 ? <Cuerda x={0} y0={-60} y1={1990} g={70} /> : <><Cuerda x={-c * 1.2} y0={-60} y1={850 - c * 16} g={70} /><Cuerda x={0} y0={990 + c * 22} y1={2500} g={70} /></>}</Suelto>
      {f >= 10 && Array.from({ length: 9 }, (_, i) => <Suelto key={i} x={400 + Math.cos(i * 0.7) * c * 17} y={920 + Math.sin(i * 0.7) * c * 17 + c * c * 0.5} s={1} giro={i * 40 + c * 9}><path d="M -24 0 Q 0 -13 24 0" stroke="#d8b070" strokeWidth={9} fill="none" /></Suelto>)}
      <Suelto x={960 - k * 180} y={960 - (1 - k) * 260} s={2.7} giro={-20 - k * 62}>{Hacha}</Suelto>
      <Pow x={400} y={920} t={(f - 9) / 14} tam={520} />
      <TextoEscena x={640} y={420} tam={250 * pop(f, 9) + 1} color="#f2d040" giro={-7}>¡ZAS!</TextoEscena>
    </>
  );
}, { desenfoque: 7 });
const Respira = plano("palacio", [0.45, 0.55, 1.3, 0.55, 0.57, 1.42], ({ f }) => (
  <>
    {[0, 1, 2].map((i) => P(`y${i}`, 200 + i * 340, 1660 + (i % 2) * 70, 1.55, GENTE[[0, 1, 4][i]], { cara: "susto", manoA: { x: -58, y: -230 }, manoB: { x: 58, y: -230 }, salto: golpeado(f, 3 + i * 3) }))}
    <TextoEscena x={540} y={430} tam={170 * pop(f, 6) + 1} color="#fff" giro={-4}>¡OOOH!</TextoEscena>
  </>
), { desenfoque: 5 });
const CaePoco = plano("palacio", [0.5, 0.42, 1.15, 0.5, 0.46, 1.32], ({ f, E }) => {
  const c = E("cae", 1) - 2, u = E("centímetros");
  const y = 1080 + suave(f, c, c + 6, Easing.in(Easing.quad)) * 70;
  return (
    <>
      <Torre x={540} y={y} alto={560} ancho={270} cortada={f + 8}>{P("o7", 540, y + 2, 0.98, OTIS, { cara: f >= c && f < u ? "susto" : "chulo", salto: golpeado(f, c + 6), manoA: f >= c && f < u ? { x: -110, y: -330 } : undefined, manoB: f >= c && f < u ? { x: 110, y: -330 } : undefined, parpadeo: 5 })}</Torre>
      <Pow x={270} y={y - 580} t={(f - c - 6) / 14} tam={260} /><Pow x={810} y={y - 580} t={(f - c - 6) / 14} tam={260} />
      <Publico id="z" f={f} cara="susto" y={1960} />
      <Suelto x={905} y={1115} s={pop(f, u - 8)}><path d="M 0 -35 V 35 M -24 -35 H 24 M -24 35 H 24" stroke={TINTA} strokeWidth={24} /><path d="M 0 -35 V 35 M -24 -35 H 24 M -24 35 H 24" stroke={ROJO} strokeWidth={11} /></Suelto>
      <Cartel x={540} y={330} s={pop(f, u - 8)} tam={60}>UNOS CENTÍMETROS</Cartel>
    </>
  );
});
const Seco = plano("palacio", [0.5, 0.5, 1.4, 0.5, 0.5, 1.55], ({ f, E }) => {
  const a = E("seco");
  return (
    <>
      <Suelto x={540} y={940} s={1.15}><Rail x={-150} y0={-900} y1={900} lado={-1} w={110} paso={190} /><g stroke={TINTA} strokeWidth={12} strokeLinejoin="round"><path d={`M ${-120 - suave(f, a - 9, a, Easing.in(Easing.quad)) * 92} 12 L ${-20 - suave(f, a - 9, a, Easing.in(Easing.quad)) * 60} -52 H 420 V 76 H ${-20 - suave(f, a - 9, a, Easing.in(Easing.quad)) * 60} Z`} fill="#7a848c" /><circle cx={130} cy={12} r={24} fill="#e4eaee" /></g></Suelto>
      <Pow x={340} y={950} t={(f - a) / 14} tam={520} />
      <TextoEscena x={600} y={470} tam={210 * pop(f, a - 2) + 1} color="#f2d040" giro={-6}>¡CLAC!</TextoEscena>
    </>
  );
}, { desenfoque: 8 });
const Seguro = plano("palacio", [0.5, 0.45, 1.3, 0.5, 0.48, 1.15], ({ f }) => (
  <>
    <Torre x={540} y={1150} alto={560} ancho={270} cortada={f + 30}>{P("o8", 540, 1152, 0.98, OTIS, { cara: "feliz", manoA: { x: -130, y: -330 }, manoB: { x: 130, y: -330 }, parpadeo: 5 })}</Torre>
    <Publico id="x" f={f} cara="feliz" brazos y={1960} />
    <Cartel x={540} y={350} s={pop(f, 2)} fondo="#2a8a3a" color="#fff" tam={72}>¡TODO SEGURO!</Cartel>
  </>
));
const Nadie = plano("fabrica", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />{P("o9", 540, 1800, 2.05 + (f / dur) * 0.12, OTIS, { cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }, LUZ_INTERIOR)}</>);
}, { desenfoque: 9, bloom: 0.7 });
const Muelle = plano("ciudad", [0.42, 0.6, 1.15, 0.55, 0.6, 1.28], ({ f, E }) => {
  const m = E("muelle");
  const b = Math.sin(f / 4) * 14;
  const lamina = (r: number, d: number) => `M ${-210 * r} ${20 + d * 0.3} Q 0 ${-90 + d + b} ${210 * r} ${20 + d * 0.3}`;
  return (
    <>
      <Suelto x={540} y={1130} s={1.15}>
        <g stroke={TINTA} strokeWidth={11} strokeLinejoin="round"><path d={`M -380 ${-300 + b} H 300 L 360 ${-120 + b} H -380 Z`} fill="#8a3a2a" /><rect x={-300} y={-120 + b} width={600} height={34} fill="#5a3a20" /><path d={`M 300 ${-170 + b} H 470`} strokeWidth={18} />
          {[-260, 260].map((c) => <g key={c} transform={`translate(${c} 100) rotate(${f * 4})`}><circle r={118} fill="none" strokeWidth={34} /><circle r={118} fill="none" stroke="#a87040" strokeWidth={15} />{[0, 45, 90, 135].map((g) => <path key={g} d="M -110 0 H 110" transform={`rotate(${g})`} strokeWidth={12} />)}<circle r={24} fill="#c8a050" /></g>)}</g>
        <g fill="none" strokeLinecap="round">{[[1, 0], [0.74, 24], [0.46, 48]].map(([r, d]) => <g key={d}><path d={lamina(r, d)} stroke={TINTA} strokeWidth={32} /><path d={lamina(r, d)} stroke={f >= m ? "#f2c030" : "#b4bec6"} strokeWidth={16} /></g>)}</g>
      </Suelto>
      <Cartel x={540} y={440} s={pop(f, m)} tam={62}>UN MUELLE DE CARRO</Cartel>
    </>
  );
}, { desenfoque: 4 });
const Tirante = plano("fabrica", [0.5, 0.45, 1.2, 0.5, 0.48, 1.35], ({ f, E }) => (
  <>
    <Mecanismo x={540} y={960} s={1.05} t={0} f={f} />
    <Cartel x={775} y={420} s={0.92 * pop(f, E("tirante"))} tam={48} giro={4}>CUERDA TENSA</Cartel>
    <Cartel x={540} y={1160} s={pop(f, E("doblado") - 4)} fondo="#3a4a6a" color="#fff" tam={48}>MUELLE DOBLADO</Cartel>
  </>
), { desenfoque: 9, tinte: "rgba(10,14,34,0.3)" });
const SeAbre = plano("fabrica", [0.5, 0.48, 1.35, 0.5, 0.5, 1.5], ({ f, E }) => {
  const a = E("abría") - 2;
  return (
    <>
      <Mecanismo x={540} y={960} s={1.05} t={f < a ? 0 : Easing.out(Easing.back(2))(suave(f, a, a + 7, lineal)) + 0.001} f={f} />
      <Pow x={540} y={700} t={(f - a) / 14} tam={420} />
      <TextoEscena x={540} y={390} tam={170 * pop(f, a) + 1} color="#f2d040" giro={-5}>¡PUM!</TextoEscena>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(10,14,34,0.3)" });
const Clava = plano("fabrica", [0.5, 0.5, 1.3, 0.5, 0.52, 1.5], ({ f, E }) => {
  const d = E("dientes");
  return (
    <>
      <Mecanismo x={540} y={930} s={1.05 + suave(f, 0, 40) * 0.1} t={1} f={f} />
      <Circulo cx={185} cy={940} r={105} t={(f - d) / 9} color="#f2d040" /><Circulo cx={895} cy={940} r={105} t={(f - d - 4) / 9} color="#f2d040" />
      <Cartel x={540} y={400} s={pop(f, d)} fondo={ROJO} color="#fff" tam={60}>DIENTES CLAVADOS</Cartel>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(10,14,34,0.3)" });
const Freno = plano("fabrica", [0.45, 0.62, 1.15, 0.53, 0.61, 1.3], ({ f, E }) => (
  <>
    {P("o10", 540, 1620, 1.4, OTIS, { cara: "chulo", manoB: { x: 130, y: -300 }, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={300} y={440} s={pop(f, E("fallo"))} fondo={ROJO} color="#fff" tam={72}>FALLO</Cartel>
    <TextoEscena x={530} y={440} tam={120 * pop(f, E("ponía")) + 1} color="#f2d040">=</TextoEscena>
    <Cartel x={785} y={440} s={pop(f, E("freno"))} fondo="#2a8a3a" color="#fff" tam={72} giro={3}>FRENO</Cartel>
  </>
));
const Primero = plano("ciudad", [0.5, 0.6, 1.1, 0.5, 0.52, 1.28], ({ f, E }) => {
  const y = 1400 - suave(f, 18, 85, lineal) * 260;
  return (
    <>
      <Torre x={540} y={y} alto={520} ancho={330} hasta={1700}>{P("a1", 330, y + 2, 0.95, SENORA, { cara: "feliz", parpadeo: 5 })}{P("a2", 540, y + 2, 0.92, OTIS, { cara: "feliz", manoB: { x: 100, y: -330 }, parpadeo: 9 })}{P("a3", 760, y + 2, 0.95, SENOR, { cara: "feliz", parpadeo: 14 })}</Torre>
      <TextoEscena x={540} y={400} tam={190 * pop(f, E("Tres") + 3) + 1} color="#f2d040" giro={-3}>1857</TextoEscena>
    </>
  );
});
const Crecen = plano("rascacielos", [0.5, 0.75, 1.3, 0.5, 0.35, 1.12], ({ f, E }) => {
  const a = E("crecer");
  return (
    <>
      {[[130, 700, 200, 0], [350, 980, 220, 5], [600, 1240, 240, 10], [870, 860, 230, 3]].map(([x, h, w, r], i) => { const k = Easing.out(Easing.back(1.3))(suave(f, 4 + r, a + 20 + r, lineal)); return <Suelto key={i} x={x} y={1960} s={1}><g stroke={TINTA} strokeWidth={9}><rect x={-w / 2} y={-h * k} width={w} height={h * k + 2} fill={["#b87a5a", "#8a94a8", "#c8a070", "#7a8a9a"][i]} />{Array.from({ length: Math.floor((h * k) / 95) }, (_, j) => [-0.28, 0, 0.28].map((q) => <rect key={`${j}${q}`} x={q * w - 19} y={-h * k + 34 + j * 95} width={38} height={50} fill={(i + j) % 3 ? "#f8e08a" : "#5a6a80"} strokeWidth={5} />))}{i === 2 && <path d={`M 0 ${-h * k} V ${-h * k - 120 * k}`} strokeWidth={14} />}</g></Suelto>; })}
      <TextoEscena x={540} y={400} tam={150 * pop(f, E("arriba") - 6) + 1} color="#fff" giro={-4}>¡ARRIBA!</TextoEscena>
    </>
  );
});
export const IDEA: IdeaDef = conMarca({
  id: "ys166", fondos: ["palacio", "fabrica", "ciudad", "rascacielos"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: hacerCorte(false), empieza: null, entrada: "nada" },
    { C: Dentro, empieza: "la cuerda de su", entrada: "barrido" },
    { C: NuevaYork, empieza: "Nueva", entrada: "barrido" },
    { C: Cuelgan, empieza: "Los montacargas", entrada: "barrido" },
    { C: Rompe, empieza: "Si se rompía", entrada: "barrido" },
    { C: NoFia, empieza: "Y la gente", entrada: "barrido" },
    { C: Elisha, empieza: "Elisha", entrada: "barrido" },
    { C: Arreglado, empieza: "dice que", entrada: "barrido" },
    { C: Venga, empieza: "Un ascensor que", entrada: "barrido" },
    { C: Espera, empieza: "Espera", entrada: "fundido" },
    { C: Feria, empieza: "Entonces", entrada: "barrido" },
    { C: Sube, empieza: "Se sube", entrada: "barrido" },
    { C: Orden, empieza: "Y da", entrada: "barrido" },
    { C: Zas, empieza: "Zas", entrada: "barrido" },
    { C: Respira, empieza: "La gente contiene", entrada: "barrido" },
    { C: CaePoco, empieza: "La plataforma cae", entrada: "barrido" },
    { C: Seco, empieza: "Y se para", entrada: "barrido" },
    { C: Seguro, empieza: "Todo seguro", entrada: "barrido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
    { C: Muelle, empieza: "El truco", entrada: "barrido" },
    { C: Tirante, empieza: "La cuerda tirante", entrada: "barrido" },
    { C: SeAbre, empieza: "Si se rompía", vez: 1, entrada: "fundido" },
    { C: Clava, empieza: "y clavaba", entrada: "barrido" },
    { C: Freno, empieza: "O sea", entrada: "barrido" },
    { C: Primero, empieza: "Tres años", entrada: "barrido" },
    { C: Crecen, empieza: "Y las ciudades", entrada: "barrido" },
    { C: hacerCorte(true), empieza: "Tú te", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "cortar" }, { archivo: "golpe.wav", en: "ascensor" }, { archivo: "ding.wav", en: "Nueva" }, { archivo: "pop.wav", en: "cincuenta" }, { archivo: "tictac.wav", en: "colgaban", vol: 0.5, corta: 30 },
    { archivo: "impacto.wav", en: "suelo", vol: 0.8 }, { archivo: "tok.wav", en: "fiaba" }, { archivo: "ding.wav", en: "Elisha" }, { archivo: "monedas.wav", en: "arreglado", vol: 0.5 }, { archivo: "aplausos.wav", en: "Venga", vol: 0.35, corta: 26 },
    { archivo: "tictac.wav", en: "Espera", corta: 40 }, { archivo: "tok.wav", en: "nadie" }, { archivo: "silbato.wav", en: "feria", vol: 0.35 }, { archivo: "whoosh2.wav", en: "sube", vol: 0.6 }, { archivo: "golpe.wav", en: "cortadla" },
    { archivo: "impacto.wav", en: "Zas", retraso: 0.25, vol: 0.8 }, { archivo: "pop.wav", en: "contiene" }, { archivo: "whoosh2.wav", en: "cae", vez: 1 }, { archivo: "golpe.wav", en: "seco" }, { archivo: "aplausos.wav", en: "Todo seguro", vol: 0.5, corta: 40 },
    { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "pop.wav", en: "muelle" }, { archivo: "tok.wav", en: "tirante" }, { archivo: "tok.wav", en: "doblado" }, { archivo: "impacto.wav", en: "abría", vol: 0.6 }, { archivo: "golpe.wav", en: "dientes" },
    { archivo: "tok.wav", en: "fallo" }, { archivo: "ding.wav", en: "freno" }, { archivo: "ding.wav", en: "Tres años" }, { archivo: "pop.wav", en: "crecer" }, { archivo: "aplausos.wav", en: "arriba", vol: 0.35, corta: 22 },
  ],
}, OTIS, { bucle: "Tú te" });
