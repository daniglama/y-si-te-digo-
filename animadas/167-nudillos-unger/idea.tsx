// Short 167 · Donald Unger y los nudillos (Arthritis & Rheumatism, 1998; Ig Nobel 2009; Kawchuk et al., PLOS ONE 2015).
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
const UNGER: Personaje = { ropa: "#f4f6f8", ropaOscura: "#cdd6de", botones: "#5a86b0", bufanda: "#2f7a8a", sombrero: "ninguno", pelo: "#6a4426", zapatos: "#2a2a34", fijo: true };
const NINO: Personaje = { ropa: "#d84a3a", ropaOscura: "#b03a2c", botones: null, rayas: "#f6e8c8", sombrero: "ninguno", pelo: "#6a4426", zapatos: "#3a2a1e", alto: 0.75, fijo: true };
const VIEJO: Personaje = { ...UNGER, pelo: "#e8e8ec", bigote: "#e8e8ec" };
const MADRE: Personaje = { ropa: "#4a8a7a", ropaOscura: "#3a6e62", botones: "#fff", delantal: "#fbf4e0", sombrero: "ninguno", pelo: "#8a4a2a", moño: true, vestido: "#4a8a7a", zapatos: "#5a2a2a", fijo: true };
const TIA1: Personaje = { ropa: "#9a5ab0", ropaOscura: "#7c4490", botones: "#f2e6c8", sombrero: "ninguno", pelo: "#3a2a20", moño: true, vestido: "#9a5ab0", zapatos: "#2a1a2a", fijo: true };
const TIA2: Personaje = { ...TIA1, ropa: "#d88a3a", ropaOscura: "#b46e28", vestido: "#d88a3a", pelo: "#c8a050" };
const SUEGRA: Personaje = { ropa: "#3a3a5a", ropaOscura: "#2a2a44", botones: "#e8d060", bufanda: "#d84a5a", sombrero: "ninguno", pelo: "#d4d4dc", moño: true, vestido: "#3a3a5a", zapatos: "#1a1a1a", fijo: true };

/** Mano abierta, palma hacia nosotros. izq: es la izquierda de quien la enseña (pulgar a la izquierda). dobla: 0..1 dedos que se cierran. */
const Mano: React.FC<{ x: number; y: number; s: number; giro?: number; izq?: boolean; dobla?: number; manga?: string }> = ({ x, y, s, giro = 0, izq, dobla = 0, manga = "#f4f6f8" }) => {
  const q = 1 - dobla * 0.42;
  return (
    <Suelto x={x} y={y} s={s} giro={giro}>
      <g transform={`scale(${izq ? -1 : 1} 1)`} strokeLinecap="round" strokeLinejoin="round">
        {[[TINTA, 14], ["#f7dcc4", 0]].map(([c, e], k) => (
          <g key={k} stroke={c as string} fill={c as string}>
            <path d={`M -96 0 L ${-96 - 34 * q} ${-250 * q} M -32 -30 L ${-32 - 10 * q} ${-30 - 290 * q} M 34 -30 L ${34 + 14 * q} ${-30 - 274 * q} M 94 0 L ${94 + 38 * q} ${-230 * q}`} fill="none" strokeWidth={62 + (e as number) * 2} />
            <path d="M 106 130 L 218 -10" fill="none" strokeWidth={66 + (e as number) * 2} />
            <path d="M -108 -10 H 108 Q 128 110 82 216 H -82 Q -128 110 -108 -10 Z" strokeWidth={24 + (e as number) * 2} />
            <path d="M 0 210 V 420" fill="none" strokeWidth={150 + (e as number) * 2} />
          </g>
        ))}
        {[[-113, -125], [-37, -175], [41, -167], [113, -115]].map(([a, b]) => <path key={a} d={`M ${a - 18} ${b * q} q 18 9 36 0`} fill="none" stroke="#d8a888" strokeWidth={8} />)}
        <path d="M -70 60 Q 0 20 70 70 M -64 120 Q -10 100 30 150" fill="none" stroke="#d8a888" strokeWidth={9} />
        <rect x={-116} y={330} width={232} height={620} rx={12} fill={manga} stroke={TINTA} strokeWidth={12} />
      </g>
    </Suelto>
  );
};
const Crac: React.FC<{ x: number; y: number; t: number; tam?: number; giro?: number }> = ({ x, y, t, tam = 90, giro = -8 }) => {
  if (t < 0 || t > 1) return null;
  const e = Math.min(1, t * 5) * (t > 0.75 ? (1 - t) * 4 : 1);
  return <><Impacto x={x} y={y} t={Math.min(0.99, t * 1.6 + 0.01)} tam={tam * 3.4} color="#f2d040" /><TextoEscena x={x} y={y} tam={tam * e + 1} color="#f2d040" giro={giro}>¡CRAC!</TextoEscena></>;
};
const Calendario: React.FC<{ x: number; y: number; s: number; num: string; pie: string; f: number }> = ({ x, y, s, num, pie, f }) => (
  <Suelto x={x} y={y} s={s} giro={Math.sin(f / 9) * 2}>
    <g stroke={TINTA} strokeWidth={11} strokeLinejoin="round"><rect x={-250} y={-250} width={500} height={540} rx={20} fill="#fff" /><path d="M -250 -130 V -230 Q -250 -250 -230 -250 H 230 Q 250 -250 250 -230 V -130 Z" fill={ROJO} />{[-140, 0, 140].map((q) => <path key={q} d={`M ${q} -290 V -210`} strokeWidth={24} />)}</g>
    {[0, 1, 2].map((i) => { const t = ((f + i * 5) % 15) / 15; return <path key={i} d="M -238 -118 H 238 V 278 H -238 Z" fill="#f4efe0" stroke={TINTA} strokeWidth={6} transform={`translate(${t * 420} ${-t * 260}) rotate(${t * 70})`} opacity={(1 - t) * 0.8} />; })}
    <text x={0} y={150} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={260} fill={TINTA}>{num}</text>
    <text x={0} y={250} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={74} fill={ROJO}>{pie}</text>
  </Suelto>
);
/** Articulación en corte: dos huesos, cápsula con líquido y burbuja. sep: separación extra; b: tamaño de la burbuja. */
const Articulacion: React.FC<{ x: number; y: number; s: number; sep: number; b: number; f: number; liquido?: number; capsula?: boolean }> = ({ x, y, s, sep, b, f, liquido = 1, capsula = true }) => (
  <Suelto x={x} y={y} s={s}>
    {capsula && <><path d={`M -200 ${-620 - sep} H 200 Q 215 -260 ${250 - sep * 0.4} 0 Q 215 260 200 ${620 + sep} H -200 Q -215 260 ${-250 + sep * 0.4} 0 Q -215 -260 -200 ${-620 - sep} Z`} fill="#f7dcc4" stroke={TINTA} strokeWidth={14} />
      <path d={`M -168 ${-150 - sep} Q ${-222 + sep * 0.4} 0 -168 ${150 + sep} H 168 Q ${222 - sep * 0.4} 0 168 ${-150 - sep} Z`} fill="#5ac0e0" opacity={0.25 + 0.75 * liquido} stroke={TINTA} strokeWidth={9} /></>}
    <g fill="#fbf6e6" stroke={TINTA} strokeWidth={12} strokeLinejoin="round">
      <path d={`M -70 ${-640 - sep} V ${-300 - sep} Q -150 ${-240 - sep} -140 ${-130 - sep} Q -120 ${-34 - sep} 0 ${-34 - sep} Q 120 ${-34 - sep} 140 ${-130 - sep} Q 150 ${-240 - sep} 70 ${-300 - sep} V ${-640 - sep} Z`} />
      <path d={`M -70 ${640 + sep} V ${300 + sep} Q -150 ${240 + sep} -146 ${120 + sep} Q -130 ${26 + sep} 0 ${50 + sep} Q 130 ${26 + sep} 146 ${120 + sep} Q 150 ${240 + sep} 70 ${300 + sep} V ${640 + sep} Z`} />
    </g>
    {capsula && [[-150, -20], [150, 30], [-120, 10], [128, -36]].map(([q, w], i) => <circle key={i} cx={q} cy={w + Math.sin(f / 7 + i) * 9} r={7} fill="#d8f4fc" opacity={liquido} />)}
    {b > 0 && <g transform={`translate(0 6) scale(${b * (1 + Math.sin(f / 5) * 0.03)})`}><ellipse rx={104} ry={46} fill="#f4fcff" stroke={TINTA} strokeWidth={9} /><path d="M -66 -14 Q -40 -30 -8 -31" stroke="#8ad0e8" strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
  </Suelto>
);
const Tacha: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <Suelto x={x} y={y} s={s}><g strokeLinecap="round"><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={TINTA} strokeWidth={56} /><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={ROJO} strokeWidth={34} /></g></Suelto>;
const Bien: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <Suelto x={x} y={y} s={s}><path d="M -80 0 L -20 65 L 95 -80" fill="none" stroke={TINTA} strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" /><path d="M -80 0 L -20 65 L 95 -80" fill="none" stroke="#3ab04a" strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" /></Suelto>;
const Trofeo = <g transform="translate(0 -20)" stroke={TINTA} strokeWidth={7} strokeLinejoin="round"><path d="M -58 -150 Q -110 -150 -96 -100 Q -84 -66 -46 -70 M 58 -150 Q 110 -150 96 -100 Q 84 -66 46 -70" fill="none" strokeWidth={13} /><path d="M -62 -166 H 62 Q 60 -56 0 -40 Q -60 -56 -62 -166 Z" fill="#f2c030" /><path d="M -10 -42 H 10 V -8 H -10 Z" fill="#d8a020" /><rect x={-46} y={-8} width={92} height={28} rx={5} fill="#6a4a30" /><circle cx={-18} cy={-122} r={7} fill={TINTA} /><circle cx={18} cy={-122} r={7} fill={TINTA} /><path d="M -22 -98 Q 0 -74 22 -98" fill="none" /></g>;
const OSC = "rgba(10,14,34,0.45)";
const ciclo = (f: number, per: number, des = 0) => ((f + des) % per) / 26;

// 1 y último: Unger enseña las dos manos y se cruje solo la izquierda (a la derecha de la pantalla).
const hacerManos = (vuelta: boolean) =>
  plano("consulta", [0.5, 0.55, 1.12, 0.5, 0.53, 1.22], ({ f, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    const c = (g + 4) % 30;
    return (
      <>
        {P("u1", 540, 1450, 1.55, UNGER, { cara: "chulo", manoA: { x: -165, y: -190 }, manoB: { x: 165, y: -190 }, mira: 0.7, parpadeo: 40 }, LUZ_INTERIOR)}
        <Mano x={235} y={1290} s={0.62} giro={-6} />
        <Mano x={845} y={1290} s={0.62} giro={6} izq dobla={c < 10 ? Math.sin((c / 10) * Math.PI) : 0} />
        <Crac x={850} y={960} t={(c - 5) / 22} tam={70} giro={8} />
      </>
    );
  }, { vuelta, mano: 0 });
const Sola = plano("consulta", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E }) => {
  const a = E("mano") - 4;
  return (<><Mano x={540} y={1060} s={1.25} izq dobla={f > a - 6 && f < a + 6 ? 1 - Math.abs(f - a) / 6 : 0} giro={Math.sin(f / 8) * 2} /><Crac x={540} y={470} t={(f - a) / 34} tam={190} /></>);
}, { desenfoque: 8 });
const Sesenta = plano("consulta", [0.5, 0.5, 1.45, 0.5, 0.48, 1.25], ({ f, E }) => <Calendario x={540} y={820} s={1.3 * pop(f, 1)} num={String(Math.round(suave(f, 3, E("años") + 4, lineal) * 60))} pie="AÑOS" f={f} />, { desenfoque: 9, tinte: OSC });
const DeNino = plano("cocina", [0.42, 0.62, 1.15, 0.54, 0.62, 1.28], ({ f, pro }) => {
  const c = f % 24;
  return (
    <>
      {M("k1", pro, 0.5, 0.94, D_S, 0.34, NINO, { cara: "feliz", manoA: { x: -22 - (c < 6 ? 8 : 0), y: -150 }, manoB: { x: 22 + (c < 6 ? 8 : 0), y: -150 }, arriba: c < 6 ? 10 : 0, parpadeo: 5 })}
      <Crac x={300} y={760} t={ciclo(f, 48)} tam={80} /><Crac x={800} y={680} t={ciclo(f, 48, 24)} tam={92} giro={9} />
      <Cartel x={540} y={390} s={pop(f, 6)} fondo="#d84a3a" color="#fff" tam={56}>DONALD UNGER</Cartel>
    </>
  );
});
const Avisa = plano("cocina", [0.55, 0.62, 1.15, 0.45, 0.61, 1.3], ({ f, pro }) => (
  <>
    {M("m1", pro, 0.66, 0.93, D_S, 0.42, MADRE, { cara: "enfadado", habla: true, manoB: { x: 110, y: -320 + Math.sin(f / 2) * 24 }, parpadeo: 5 }, LUZ_DIA, true)}
    {M("k2", pro, 0.28, 0.89, D_S, 0.27, NINO, { cara: "susto", mira: 0.8 })}
  </>
));
const Artritis = plano("cocina", [0.5, 0.5, 1.4, 0.5, 0.52, 1.55], ({ f, E, dur }) => (
  <>
    <Cara id="m2" f={f} dur={dur} p={MADRE} pose={{ cara: "enfadado", habla: true, manoB: { x: 130, y: -330 + Math.sin(f / 2) * 16 }, parpadeo: 5 }} />
    <TextoEscena x={540} y={350} tam={142 * pop(f, E("artritis") - 3) + 1} color={ROJO} giro={-5}>¡ARTRITIS!</TextoEscena>
  </>
), { desenfoque: 7 });
const Tias = plano("cocina", [0.45, 0.62, 1.15, 0.55, 0.61, 1.3], ({ f, pro }) => (
  <>
    {M("i1", pro, 0.28, 0.93, D_S, 0.36, TIA1, { cara: "enfadado", habla: true, manoB: { x: 120, y: -320 + Math.sin(f / 2) * 20 }, parpadeo: 5 })}
    {M("i2", pro, 0.73, 0.93, D_S, 0.36, TIA2, { cara: "enfadado", habla: true, manoB: { x: 120, y: -320 - Math.sin(f / 2) * 20 }, parpadeo: 9 }, LUZ_DIA, true)}
    {P("k3", 520, 1700, 0.95, NINO, { cara: "triste", mira: Math.sin(f / 4), parpadeo: 5 })}
    <Cartel x={540} y={400} s={pop(f, 5)} fondo="#9a5ab0" color="#fff" tam={66}>¡ARTRITIS!</Cartel>
  </>
));
const Suegra = plano("consulta", [0.5, 0.5, 1.35, 0.5, 0.52, 1.55], ({ f, E, dur }) => (
  <>
    <LineasVelocidad cx={540} cy={860} t={f / 16} />
    <Cara id="e1" f={f} dur={dur} p={SUEGRA} pose={{ cara: "enfadado", habla: true, manoB: { x: 130, y: -340 }, salto: golpeado(f, 2), parpadeo: 5 }} luz={LUZ_INTERIOR} />
    <Cartel x={540} y={350} s={pop(f, E("suegra") - 5)} fondo="#3a3a5a" color="#fff" tam={72}>¡LA SUEGRA!</Cartel>
  </>
), { desenfoque: 7 });
const Dejado = plano("consulta", [0.55, 0.62, 1.15, 0.47, 0.61, 1.28], ({ f, pro }) => (
  <>{M("u2", pro, 0.5, 0.94, D_S, 0.42, UNGER, { cara: "triste", manoA: { x: -60, y: -190 }, manoB: { x: 60, y: -190 }, mira: Math.sin(f / 6), parpadeo: 5 }, LUZ_INTERIOR)}<TextoEscena x={540} y={410} tam={150 * pop(f, 6) + 1} color="#fff" giro={-4}>¿PARAR?</TextoEscena></>
));
const Experimento = plano("consulta", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    <LineasVelocidad cx={540} cy={860} t={f / 14} />
    <Cara id="u3" f={f} dur={dur} p={UNGER} pose={{ cara: "chulo", manoB: { x: 130, y: -390 }, salto: golpeado(f, 2), parpadeo: 5 }} luz={LUZ_INTERIOR} />
    <Cartel x={540} y={350} s={pop(f, E("experimento") - 4)} fondo="#2f7a8a" color="#fff" tam={70}>¡EXPERIMENTO!</Cartel>
  </>
), { desenfoque: 7 });
const Izquierda = plano("consulta", [0.55, 0.5, 1.3, 0.45, 0.52, 1.45], ({ f, E }) => {
  const c = f % 26;
  return (<><Mano x={540} y={1060} s={1.15} izq dobla={c < 9 ? Math.sin((c / 9) * Math.PI) : 0} /><Crac x={760} y={640} t={ciclo(f, 26)} tam={92} giro={8} /><Cartel x={400} y={390} s={pop(f, 3)} fondo="#2a8a3a" color="#fff" tam={64}>IZQUIERDA</Cartel><TextoEscena x={840} y={400} tam={150 * pop(f, E("dos veces")) + 1} color="#f2d040" giro={6}>×2</TextoEscena></>);
}, { desenfoque: 8 });
const Derecha = plano("consulta", [0.45, 0.5, 1.3, 0.55, 0.52, 1.45], ({ f, E }) => (
  <><Mano x={540} y={1060} s={1.15} giro={Math.sin(f / 9) * 2} /><Tacha x={540} y={860} s={1.4 * pop(f, E("prohibido") - 2)} /><Cartel x={540} y={390} s={pop(f, 3)} fondo={ROJO} color="#fff" tam={64}>DERECHA: PROHIBIDO</Cartel></>
), { desenfoque: 8 });
const UnAno = plano("consulta", [0.5, 0.5, 1.2, 0.5, 0.5, 1.35], ({ f, E }) => (
  <><Calendario x={540} y={740} s={1.0 * pop(f, 1)} num="1" pie="AÑO" f={f} />{P("u4", 540, 1850, 1.0, UNGER, { cara: "normal", manoA: { x: -110, y: -290 }, manoB: { x: 110, y: -290 }, mira: Math.sin(f / 4), parpadeo: 5 }, LUZ_INTERIOR)}<Cartel x={540} y={390} s={pop(f, E("nada") - 2)} tam={70}>NADA</Cartel></>
), { desenfoque: 5 });
const DiezAnos = plano("consulta", [0.5, 0.5, 1.35, 0.5, 0.5, 1.2], ({ f, E }) => (
  <><Calendario x={540} y={740} s={1.0 * pop(f, 1)} num="10" pie="AÑOS" f={f} />{P("u5", 540, 1850, 1.0, { ...UNGER, bigote: "#6a4426" }, { cara: "normal", manoA: { x: -110, y: -290 }, manoB: { x: 110, y: -290 }, mira: -Math.sin(f / 4), parpadeo: 5 }, LUZ_INTERIOR)}<Cartel x={540} y={390} s={pop(f, E("nada", 1) - 2)} tam={70} giro={3}>TAMPOCO NADA</Cartel></>
), { desenfoque: 5 });
const Mayor = plano("consulta", [0.42, 0.62, 1.15, 0.56, 0.61, 1.3], ({ f, E, pro }) => {
  const a = E("crac"), b = E("crac", 1);
  return (
    <>
      {M("u6", pro, 0.5, 0.94, D_S, 0.42, VIEJO, { cara: "chulo", manoA: { x: -24, y: -170 }, manoB: { x: 24 + (golpeado(f, a) + golpeado(f, b)) * 20, y: -170 }, salto: golpeado(f, a) + golpeado(f, b), parpadeo: 5 }, LUZ_INTERIOR)}
      <Crac x={270} y={720} t={(f - a) / 34} tam={110} /><Crac x={810} y={620} t={(f - b) / 34} tam={120} giro={9} />
    </>
  );
});
const Cuentas = plano("consulta", [0.5, 0.5, 1.2, 0.5, 0.52, 1.4], ({ f, E }) => {
  const k = suave(f, 4, E("crujidos"), Easing.out(Easing.quad));
  return (
    <>
      <Mano x={540} y={1130} s={1.0} izq dobla={Math.abs(Math.sin(f / 2.2)) * 0.8} />
      <TextoEscena x={540} y={400} tam={215 + Math.sin(f / 2) * 5} color="#f2d040" giro={-3}>{Math.round(k * 36500).toLocaleString("de-DE")}</TextoEscena>
      <Cartel x={540} y={580} s={pop(f, E("mil") - 3)} fondo={ROJO} color="#fff" tam={64} giro={2}>CRUJIDOS</Cartel>
    </>
  );
}, { desenfoque: 8, tinte: OSC });
const Encuentra = plano("consulta", [0.5, 0.5, 1.35, 0.5, 0.52, 1.55], ({ f, dur }) => (
  <><Cara id="u7" f={f} dur={dur} p={VIEJO} pose={{ cara: "normal", mira: Math.sin(f / 3), parpadeo: 5 }} luz={LUZ_INTERIOR} />
    <Suelto x={740 - f * 6} y={880} s={1}><circle r={165} fill="rgba(190,230,245,0.35)" stroke={TINTA} strokeWidth={34} /><circle r={165} fill="none" stroke="#c8a050" strokeWidth={16} /><path d="M 120 120 L 260 270" stroke={TINTA} strokeWidth={50} strokeLinecap="round" /><path d="M 120 120 L 260 270" stroke="#7a4a28" strokeWidth={28} strokeLinecap="round" /></Suelto></>
), { desenfoque: 7 });
const NiRastro = plano("consulta", [0.5, 0.5, 1.3, 0.5, 0.52, 1.45], ({ f, E }) => {
  const a = E("rastro");
  return (<><Mano x={285} y={1080} s={0.85} giro={-4} /><Mano x={795} y={1080} s={0.85} giro={4} izq /><Bien x={285} y={1100} s={1.1 * pop(f, a)} /><Bien x={795} y={1100} s={1.1 * pop(f, a + 6)} />
    <Cartel x={540} y={410} s={pop(f, E("artritis", 1) - 4)} fondo="#2a8a3a" color="#fff" tam={78}>¡CERO ARTRITIS!</Cartel></>);
}, { desenfoque: 8 });
const Nadie = plano("consulta", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (<><LineasVelocidad cx={540} cy={880} t={(f - a) / 10} /><Cara id="u8" f={f} dur={dur} p={UNGER} pose={{ cara: f >= a ? "susto" : "normal", salto: golpeado(f, a, 6), parpadeo: 4 }} luz={LUZ_INTERIOR} /></>);
}, { desenfoque: 9, bloom: 0.7 });
const Huesos = plano("laboratorio", [0.5, 0.5, 1.25, 0.5, 0.52, 1.4], ({ f, E }) => {
  const c = Math.abs(Math.sin(f / 3.5)) * 60;
  return (<><Articulacion x={540} y={850} s={0.85} sep={c - 36} b={0} f={f} capsula={false} /><Impacto x={540} y={855} t={(f % 11) / 11} tam={420} /><Tacha x={540} y={850} s={2.2 * pop(f, E("chocando") - 3)} /></>);
}, { desenfoque: 9, tinte: OSC });
const Liquido = plano("laboratorio", [0.45, 0.5, 1.2, 0.55, 0.52, 1.35], ({ f, E }) => (
  <><Articulacion x={540} y={850} s={0.95} sep={0} b={0} f={f} liquido={suave(f, 6, 18)} /><Cartel x={540} y={400} s={pop(f, E("líquido") - 3)} fondo="#2a8aaa" color="#fff" tam={72}>LÍQUIDO</Cartel></>
), { desenfoque: 9, tinte: OSC });
const Bisagra = plano("cocina", [0.5, 0.45, 1.3, 0.5, 0.47, 1.5], ({ f }) => {
  const g = Math.sin(f / 7) * 20;
  const t = (f % 22) / 22;
  return (
    <>
      <Suelto x={540} y={900} s={1.5}><g stroke={TINTA} strokeWidth={10} strokeLinejoin="round"><path d="M -30 -190 H -250 V 190 H -30 Z" fill="#8a9aa4" /><g transform={`scale(${1 - Math.abs(g) / 90} 1)`}><path d="M 30 -190 H 250 V 190 H 30 Z" fill="#a4b2bc" />{[-120, 0, 120].map((q) => <circle key={q} cx={150} cy={q} r={20} fill="#5a666e" />)}</g>{[-120, 0, 120].map((q) => <circle key={q} cx={-150} cy={q} r={20} fill="#5a666e" />)}{[-190, -114, -38, 38, 114].map((q, i) => <rect key={q} x={-34} y={q} width={68} height={76} rx={10} fill={i % 2 ? "#c0ccd4" : "#74828c"} />)}</g></Suelto>
      <Suelto x={540} y={430 + t * t * 190} s={1.3 * (1 - t * 0.3)}><path d="M 0 -44 C 16 -16 28 0 28 16 C 28 36 -28 36 -28 16 C -28 0 -16 -16 0 -44 Z" fill="#f2c030" stroke={TINTA} strokeWidth={7} /></Suelto>
      <Suelto x={640} y={380} s={1.25} giro={-26}><g stroke={TINTA} strokeWidth={9} strokeLinejoin="round"><path d="M -20 -20 L -90 30" strokeWidth={22} /><rect x={-26} y={-60} width={170} height={110} rx={14} fill="#d84a3a" /><path d="M 144 -40 Q 200 -10 144 34" fill="none" /></g></Suelto>
    </>
  );
}, { desenfoque: 8 });
const Estirar = plano("laboratorio", [0.5, 0.52, 1.2, 0.5, 0.5, 1.35], ({ f, E }) => {
  const k = suave(f, E("estirar"), E("presión"), Easing.inOut(Easing.quad));
  const fl = (y: number, r: number) => <Suelto x={905} y={y} s={1.25 * pop(f, E("estirar"))} giro={r}><path d="M -26 60 V -20 H -62 L 0 -90 L 62 -20 H 26 V 60 Z" fill="#f2d040" stroke={TINTA} strokeWidth={11} strokeLinejoin="round" /></Suelto>;
  return (<><Articulacion x={520} y={850} s={0.95} sep={k * 40} b={0} f={f} />{fl(680 - k * 40, 0)}{fl(1050 + k * 40, 180)}<Cartel x={540} y={390} s={pop(f, E("presión"))} tam={64}>MENOS PRESIÓN</Cartel></>);
}, { desenfoque: 9, tinte: OSC });
const Burbuja1 = plano("laboratorio", [0.5, 0.5, 1.35, 0.5, 0.5, 1.6], ({ f, E }) => {
  const a = E("burbuja") - 2;
  return (<><Articulacion x={540} y={840} s={1.2} sep={40} b={pop(f, a) * 1.1} f={f} /><Impacto x={540} y={845} t={(f - a) / 14} tam={560} color="#f2d040" /><TextoEscena x={540} y={400} tam={210 * pop(f, a) + 1} color="#f2d040" giro={-6}>¡CRAC!</TextoEscena></>);
}, { desenfoque: 9, tinte: OSC });
const Veinte = plano("laboratorio", [0.45, 0.5, 1.4, 0.55, 0.5, 1.25], ({ f, E }) => {
  const k = suave(f, 6, 80, lineal);
  return (
    <>
      <Articulacion x={330} y={860} s={0.8} sep={36} b={1.05} f={f} />
      <Suelto x={780} y={830} s={1.0}><circle r={205} fill="#fff" stroke={TINTA} strokeWidth={18} /><path d={`M 0 0 V -182 A 182 182 0 0 1 ${Math.sin(k * 2.094) * 182} ${-Math.cos(k * 2.094) * 182} Z`} fill={ROJO} opacity={0.85} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 -184 V -158" transform={`rotate(${i * 30})`} stroke={TINTA} strokeWidth={10} />)}<path d="M 0 0 V -150" transform={`rotate(${k * 120})`} stroke={TINTA} strokeWidth={15} strokeLinecap="round" /><circle r={15} fill={TINTA} /></Suelto>
      <Cartel x={540} y={400} s={pop(f, E("veinte"))} fondo={ROJO} color="#fff" tam={72}>~20 MINUTOS</Cartel>
    </>
  );
}, { desenfoque: 9, tinte: OSC });
const UnCaso = plano("consulta", [0.55, 0.62, 1.12, 0.47, 0.61, 1.26], ({ f, E, pro }) => (
  <>{M("u9", pro, 0.5, 0.94, D_S, 0.4, VIEJO, { cara: "normal", manoB: { x: 100, y: -390 }, mira: Math.sin(f / 8), parpadeo: 5 }, LUZ_INTERIOR)}<Cartel x={540} y={390} s={pop(f, E("demuestra") - 4)} tam={58}>1 PERSONA NO BASTA</Cartel></>
));
const Estudios = plano("laboratorio", [0.45, 0.6, 1.1, 0.56, 0.6, 1.25], ({ f, E }) => (
  <>
    {Array.from({ length: 15 }, (_, i) => { const fila = Math.floor(i / 5); return <React.Fragment key={i}>{P(`g${i}`, 120 + (i % 5) * 205 + (fila % 2) * 40, 1130 + fila * 220, (0.62 + fila * 0.12) * pop(f, i * 0.8), [TIA1, UNGER, MADRE, NINO, TIA2, SUEGRA, VIEJO][(i * 3) % 7], { cara: "feliz", manoB: { x: 85, y: -390 }, parpadeo: i * 7 }, LUZ_DIA)}</React.Fragment>; })}
    <Cartel x={540} y={420} s={pop(f, E("estudios"))} fondo="#2f7a8a" color="#fff" tam={60}>MÁS ESTUDIOS: LO MISMO</Cartel>
  </>
));
const Premio = plano("teatro", [0.5, 0.45, 1.1, 0.5, 0.6, 1.3], ({ f, E, pro }) => (
  <><Halo x={540} y={860} r={520} semilla={3} color="255,236,170" />{M("u10", pro, 0.5, 0.93, D_S, 0.4, VIEJO, { cara: "feliz", manoB: { x: 142, y: -215 }, enMano: Trofeo, arriba: Math.abs(Math.sin(f / 5)) * 12, parpadeo: 5 })}<Cartel x={540} y={400} s={pop(f, E("Ig") - 3)} fondo="#e8b020" tam={76}>IG NOBEL</Cartel></>
));
const DaRisa = plano("teatro", [0.55, 0.6, 1.3, 0.45, 0.6, 1.45], ({ f }) => (
  <>
    {[SUEGRA, MADRE, TIA2].map((p, i) => P(`b${i}`, 200 + i * 340, 1650 + (i % 2) * 60, 1.45, p, { cara: "feliz", arriba: Math.abs(Math.sin(f / 3 + i)) * 26, manoA: { x: -40 - Math.sin(f * 1.1) * 18, y: -200 }, manoB: { x: 40 + Math.sin(f * 1.1) * 18, y: -200 }, parpadeo: i * 8 }))}
    <TextoEscena x={320} y={420} tam={110 * pop(f, 4) + 1} color="#f2d040" giro={-9}>¡JA, JA!</TextoEscena><TextoEscena x={780} y={540} tam={110 * pop(f, 14) + 1} color="#fff" giro={8}>¡JA, JA!</TextoEscena>
  </>
));
export const IDEA: IdeaDef = conMarca({
  id: "ys167", fondos: ["cocina", "consulta", "teatro", "laboratorio"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: hacerManos(false), empieza: null, entrada: "nada" },
    { C: Sola, empieza: "una sola", entrada: "barrido" },
    { C: Sesenta, empieza: "durante", entrada: "barrido" },
    { C: DeNino, empieza: "De niño", entrada: "barrido" },
    { C: Avisa, empieza: "Y su madre", entrada: "barrido" },
    { C: Artritis, empieza: "te va", entrada: "barrido" },
    { C: Tias, empieza: "Luego", entrada: "barrido" },
    { C: Suegra, empieza: "Y después", entrada: "barrido" },
    { C: Dejado, empieza: "Cualquiera", entrada: "barrido" },
    { C: Experimento, empieza: "Él montó", entrada: "barrido" },
    { C: Izquierda, empieza: "La izquierda", entrada: "barrido" },
    { C: Derecha, empieza: "La derecha", entrada: "barrido" },
    { C: UnAno, empieza: "Pasa un", entrada: "barrido" },
    { C: DiezAnos, empieza: "Pasan", entrada: "barrido" },
    { C: Mayor, empieza: "Se hace", entrada: "fundido" },
    { C: Cuentas, empieza: "Tras", entrada: "barrido" },
    { C: Encuentra, empieza: "Y qué", entrada: "barrido" },
    { C: NiRastro, empieza: "Ni rastro", entrada: "barrido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
    { C: Huesos, empieza: "No son", entrada: "barrido" },
    { C: Liquido, empieza: "Entre ellos", entrada: "barrido" },
    { C: Bisagra, empieza: "como el", entrada: "barrido" },
    { C: Estirar, empieza: "Al estirar", entrada: "barrido" },
    { C: Burbuja1, empieza: "y aparece", entrada: "fundido" },
    { C: Veinte, empieza: "Y mientras", entrada: "barrido" },
    { C: UnCaso, empieza: "Un solo", entrada: "barrido" },
    { C: Estudios, empieza: "pero otros", entrada: "barrido" },
    { C: Premio, empieza: "Y a Unger", entrada: "barrido" },
    { C: DaRisa, empieza: "el premio", entrada: "barrido" },
    { C: hacerManos(true), empieza: "Tú también", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "crujió" }, { archivo: "golpe.wav", en: "mano" }, { archivo: "tictac.wav", en: "sesenta", corta: 28 }, { archivo: "tok.wav", en: "encantaba" }, { archivo: "tok.wav", en: "dedos" }, { archivo: "pop.wav", en: "madre" },
    { archivo: "golpe.wav", en: "artritis" }, { archivo: "pop.wav", en: "tías" }, { archivo: "impacto.wav", en: "suegra", vol: 0.5 }, { archivo: "pop.wav", en: "dejado" }, { archivo: "ding.wav", en: "experimento" },
    { archivo: "tok.wav", en: "crujir" }, { archivo: "tok.wav", en: "veces" }, { archivo: "claxon.wav", en: "prohibido", vol: 0.4, corta: 16 }, { archivo: "tictac.wav", en: "Pasa un", corta: 30 }, { archivo: "tictac.wav", en: "Pasan", corta: 30 },
    { archivo: "tok.wav", en: "crac" }, { archivo: "tok.wav", en: "crac", vez: 1 }, { archivo: "ding.wav", en: "crujidos" }, { archivo: "pop.wav", en: "encuentra" }, { archivo: "aplausos.wav", en: "rastro", vol: 0.45, corta: 40 },
    { archivo: "impacto.wav", en: "nadie", vol: 0.5 }, { archivo: "golpe.wav", en: "chocando" }, { archivo: "chapuzon.wav", en: "líquido", vol: 0.4 }, { archivo: "tok.wav", en: "bisagra" }, { archivo: "whoosh2.wav", en: "estirar" }, { archivo: "golpe.wav", en: "burbuja" },
    { archivo: "tictac.wav", en: "veinte", corta: 36 }, { archivo: "tok.wav", en: "demuestra" }, { archivo: "pop.wav", en: "estudios" }, { archivo: "ding.wav", en: "Nobel" }, { archivo: "aplausos.wav", en: "ciencia", vol: 0.4, corta: 36 },
  ],
}, UNGER, { bucle: "Tú también" });
