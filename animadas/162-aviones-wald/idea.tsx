// Short 162 · Abraham Wald y los agujeros que faltan (Statistical Research Group, Columbia, 1943). Fuentes: CNA (reedición de 1980 de los informes de 1943); AMS; MacTutor.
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

const WALD: Personaje = { ropa: "#6a5a4a", ropaOscura: "#50443a", botones: "#e8d8b0", bufanda: "#a83a30", sombrero: "ninguno", pelo: "#3a2a1e", zapatos: "#2a1a10", fijo: true };
const GENERAL: Personaje = { ropa: "#6b6f3e", ropaOscura: "#53562f", botones: "#e8c850", sombrero: "gorra", colorSombrero: "#53562f", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#2a2018", fijo: true };
const OFICIAL: Personaje = { ropa: "#8a7a4e", ropaOscura: "#6e613c", botones: "#e8c850", sombrero: "gorra", colorSombrero: "#6e613c", pelo: "#5a3a20", zapatos: "#2a2018", fijo: true };
const MECANICO: Personaje = { ropa: "#4a6a8a", ropaOscura: "#38526c", botones: null, delantal: "#c8b890", sombrero: "gorra", colorSombrero: "#38526c", pelo: "#a8602a", zapatos: "#2a2018", fijo: true };

const VERDE = "#7d8a5a";
const VERDE2 = "#66724a";
/** Agujero de bala. */
const Agujero: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s + 0.001})`}>
    <path d="M -17 -4 L -8 -9 L -4 -19 L 4 -9 L 17 -8 L 10 3 L 14 15 L 2 10 L -10 17 L -9 5 Z" fill="#d8d2b8" stroke={TINTA} strokeWidth={3} strokeLinejoin="round" />
    <circle r={8.5} fill="#181014" />
  </g>
);
const EN_ALAS: [number, number][] = [[-350, -95], [-290, -40], [-230, -90], [-385, -50], [340, -95], [280, -45], [385, -50], [225, -85], [-255, -65], [315, -65]];
const EN_COLA: [number, number][] = [[-95, 300], [90, 305], [-50, 325], [55, 335], [4, 290]];
const EN_FUSELAJE: [number, number][] = [[-14, 40], [18, 90], [-10, 145], [14, 200], [-4, 0], [10, -190]];
/** Bombardero visto desde arriba (morro arriba). holes: escala de cada grupo de agujeros. */
const Planta: D<{ f: number; alas?: number; cola?: number; fus?: number; motor?: string; helice?: boolean }> = ({ x, y, s = 1, giro = 0, f, alas = 1, cola = 1, fus = 1, motor = "#5a6048", helice = true }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
      <path d="M -40 -110 L -420 -65 Q -440 -50 -420 -25 L -40 30 Z" fill={VERDE} />
      <path d="M 40 -110 L 420 -65 Q 440 -50 420 -25 L 40 30 Z" fill={VERDE} />
      <path d="M -22 265 L -150 300 Q -160 325 -140 340 L -18 345 Z" fill={VERDE} />
      <path d="M 22 265 L 150 300 Q 160 325 140 340 L 18 345 Z" fill={VERDE} />
      <path d="M 0 -270 Q 50 -262 50 -170 L 46 60 Q 38 250 14 375 Q 0 392 -14 375 Q -38 250 -46 60 L -50 -170 Q -50 -262 0 -270 Z" fill={VERDE2} />
      <path d="M 0 -262 Q 36 -252 38 -205 Q 0 -190 -38 -205 Q -36 -252 0 -262 Z" fill="#a8d8ea" />
      <path d="M -30 -165 Q 0 -182 30 -165 L 28 -125 Q 0 -138 -28 -125 Z" fill="#a8d8ea" />
      {[-165, 165].map((mx) => (
        <g key={mx}>
          <path d={`M ${mx - 32} -150 Q ${mx} -176 ${mx + 32} -150 L ${mx + 28} -30 Q ${mx} 0 ${mx - 28} -30 Z`} fill={motor} />
          <circle cx={mx} cy={-165} r={12} fill="#d8c060" strokeWidth={6} />
          {helice && <ellipse cx={mx} cy={-172} rx={74} ry={9} fill="rgba(230,240,250,0.55)" strokeWidth={4} opacity={0.6 + 0.4 * Math.abs(Math.sin(f * 1.3 + mx))} />}
        </g>
      ))}
    </g>
    {EN_ALAS.map(([a, b], i) => <Agujero key={`a${i}`} x={a} y={b} s={Math.max(0, Math.min(1, alas * 3 - i * 0.2))} />)}
    {EN_COLA.map(([a, b], i) => <Agujero key={`c${i}`} x={a} y={b} s={Math.max(0, Math.min(1, cola * 2 - i * 0.2))} />)}
    {EN_FUSELAJE.map(([a, b], i) => <Agujero key={`f${i}`} x={a} y={b} s={Math.max(0, Math.min(1, fus * 2 - i * 0.2))} />)}
  </Suelto>
);
/** Bombardero de lado (morro a la derecha), sobre el eje del fuselaje. */
const Lado: D<{ f: number; agujeros?: boolean; vuela?: boolean; ruedas?: boolean; placa?: number; voltear?: boolean }> = ({ x, y, s = 1, giro = 0, f, agujeros = true, vuela = true, ruedas = false, placa = 0, voltear }) => (
  <Suelto x={x} y={y} s={1} giro={giro}>
    <g transform={`scale(${(voltear ? -1 : 1) * s} ${s})`}>
      <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
        {ruedas && <g><line x1={95} y1={60} x2={95} y2={150} strokeWidth={14} /><circle cx={95} cy={165} r={40} fill="#3a3a3a" /><circle cx={95} cy={165} r={14} fill="#aaa" /><line x1={-330} y1={35} x2={-330} y2={80} strokeWidth={10} /><circle cx={-330} cy={92} r={18} fill="#3a3a3a" /></g>}
        <path d="M -400 -30 L -430 -190 Q -385 -205 -355 -185 L -270 -45 Z" fill={VERDE} />
        <path d="M 400 0 Q 400 -72 290 -82 L -60 -80 Q -260 -62 -420 -32 Q -436 -10 -418 2 Q -230 66 40 74 L 290 66 Q 392 60 400 0 Z" fill={VERDE2} />
        <path d="M 400 0 Q 400 -66 312 -80 Q 300 0 312 62 Q 392 56 400 0 Z" fill="#a8d8ea" />
        <path d="M 190 -82 Q 205 -128 255 -124 Q 285 -118 290 -82 Z" fill="#a8d8ea" />
        <path d="M -390 -30 L -300 -22 L -330 0 L -440 -4 Z" fill={VERDE} />
        <path d="M 175 -20 Q 190 22 140 34 L -90 40 Q -120 26 -96 6 Z" fill={VERDE} />
        <path d="M 30 -14 L 190 -22 Q 232 0 190 40 L 40 44 Q 6 14 30 -14 Z" fill="#5a6048" />
        <circle cx={226} cy={8} r={13} fill="#d8c060" strokeWidth={6} />
        {vuela ? <ellipse cx={232} cy={8} rx={9} ry={104} fill="rgba(230,240,250,0.6)" strokeWidth={4} opacity={0.55 + 0.45 * Math.abs(Math.sin(f * 1.4))} /> : <path d="M 226 -88 Q 244 -50 230 8 Q 212 60 230 104 Q 206 60 222 8 Q 236 -46 226 -88 Z" fill="#8a6a3a" strokeWidth={5} />}
        {placa > 0 && <g transform={`translate(115 10) scale(${placa})`}><rect x={-62} y={-42} width={124} height={84} rx={8} fill="#b8c4cc" />{[[-46, -27], [46, -27], [-46, 27], [46, 27]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={6} fill="#5a666e" strokeWidth={3} />)}</g>}
      </g>
      {agujeros && [[-370, -130], [-395, -165], [-330, -110], [-250, -25], [-190, 5], [-150, -45], [-90, -20], [-300, -10], [-40, 22], [-20, -50], [60, -52]].map(([a, b], i) => <Agujero key={i} x={a} y={b} s={1} />)}
    </g>
  </Suelto>
);
const Humo: React.FC<{ x: number; y: number; f: number; color?: string; dx?: number; dy?: number }> = ({ x, y, f, color = "rgba(50,46,52,0.6)", dx = -14, dy = -7 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    {Array.from({ length: 13 }, (_, i) => { const t = (f + i * 3) % 39; return <circle key={i} cx={x + dx * t + Math.sin(i * 9) * t} cy={y + dy * t} r={14 + t * 2.5} fill={color} opacity={1 - t / 39} />; })}
  </svg>
);
const Martillo = <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round"><line x1={0} y1={10} x2={26} y2={-86} stroke="#8a5a2a" strokeWidth={15} /><rect x={-14} y={-116} width={88} height={40} rx={8} fill="#8a949c" transform="rotate(14 26 -96)" /></g>;
const Tiza = <rect x={-6} y={-32} width={13} height={40} rx={5} fill="#fff" stroke={TINTA} strokeWidth={4} />;
const PlacaMano = <g transform="translate(26 -70)" stroke={TINTA} strokeWidth={7}><rect x={-70} y={-54} width={140} height={108} rx={10} fill="#b8c4cc" />{[[-52, -36], [52, -36], [-52, 36], [52, 36]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={7} fill="#5a666e" strokeWidth={3} />)}</g>;
const Pizarra: React.FC<{ y?: number; alto?: number; children?: React.ReactNode }> = ({ y = 760, alto = 760, children }) => (
  <Suelto x={540} y={y} s={1}>
    <rect x={-470} y={-alto / 2} width={940} height={alto} rx={14} fill="#2c4a3e" stroke="#7a5230" strokeWidth={26} />
    <rect x={-483} y={-alto / 2 - 13} width={966} height={alto + 26} rx={18} fill="none" stroke={TINTA} strokeWidth={6} />
    {children}
  </Suelto>
);
const Circulo: React.FC<{ cx: number; cy: number; r: number; t: number; color?: string }> = ({ cx, cy, r, t, color = ROJO }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={16} strokeDasharray={2 * Math.PI * r} strokeDashoffset={2 * Math.PI * r * (1 - Math.max(0, Math.min(1, t)))} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} /></svg>
);

// 1 y último: el mecánico atornilla una placa en el motor, que está intacto; el resto del avión, lleno de agujeros.
const hacerPista = (vuelta: boolean) =>
  plano("campo", [0.5, 0.64, 1.1, 0.5, 0.62, 1.2], ({ f, pro, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    const p = pro(0.5, 0.72, 0.6);
    const k = p.px / 1920;
    const golpe = Math.abs(Math.sin(g / 4));
    return (
      <>
        <Lado x={p.x - 20 * k} y={p.y - 215} s={1.08 * k} f={g} vuela={false} ruedas placa={1} />
        {M("m1", pro, 0.72, 0.945, D_S, 0.33, MECANICO, { cara: "chulo", manoB: { x: 110, y: -300 - golpe * 60 }, enMano: Martillo, mira: 0.4, parpadeo: 4 }, LUZ_DIA, true)}
        {M("w1", pro, 0.27, 0.945, D_S, 0.35, WALD, { cara: "chulo", manoB: { x: 150, y: -330 }, mira: 0.7, parpadeo: 40 }, LUZ_DIA)}
      </>
    );
  }, { vuelta, mano: 0 });

const SinAgujeros = plano("campo", [0.4, 0.4, 1.3, 0.5, 0.42, 1.45], ({ f, E }) => {
  const a = E("agujeros");
  return (
    <>
      <Planta x={150} y={1120} s={2.3} giro={-4} f={f} helice={false} />
      <Circulo cx={540} cy={905} r={210} t={f / 14} color="#f2d040" />
      <TextoEscena x={620} y={600} tam={130 * pop(f, a - 4) + 1} color="#fff" giro={-5}>¿¿AQUÍ??</TextoEscena>
    </>
  );
}, { desenfoque: 6 });
const NuevaYork = plano("cielo", [0.4, 0.45, 1.12, 0.6, 0.5, 1.25], ({ f, E, dur }) => (
  <>
    <Lado x={-300 + suave(f, 0, dur, lineal) * 1500} y={980 - f * 1.4} s={0.62} giro={-5} f={f} agujeros={false} />
    <TextoEscena x={540} y={400} tam={122 * pop(f, E("Nueva")) + 1} color="#fff" giro={-3}>NUEVA YORK</TextoEscena>
    <TextoEscena x={540} y={600} tam={200 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={2}>1943</TextoEscena>
  </>
));
const Vuelven = plano("cielo", [0.62, 0.5, 1.2, 0.42, 0.44, 1.32], ({ f, E }) => {
  const c = E("colador");
  return (
    <>
      <Humo x={330} y={640} f={f + 60} color="rgba(90,84,90,0.45)" dy={-4} />
      <Lado x={330 + f * 1.2} y={660 + Math.sin(f / 9) * 14} s={0.6} giro={4} f={f} />
      <Humo x={500} y={985} f={f + 40} color="rgba(90,84,90,0.5)" dy={-4} />
      <Lado x={490 + f * 2} y={1000 + Math.sin(f / 8 + 2) * 16} s={1.0} giro={5} f={f + 3} />
      <TextoEscena x={540} y={410} tam={100 * pop(f, c - 6) + 1} color={ROJO} giro={-4}>¡UN COLADOR!</TextoEscena>
    </>
  );
});
const Agujeros = plano("campo", [0.5, 0.45, 1.25, 0.5, 0.42, 1.4], ({ f, E }) => {
  const a = E("alas"), c = E("cola"), u = E("fuselaje");
  const t = (k: number) => suave(f, k - 3, k + 12, lineal);
  return (
    <>
      <Planta x={540} y={810} s={1.08} f={f} helice={false} alas={t(a)} cola={t(c)} fus={t(u)} />
      <Cartel x={230} y={460} s={pop(f, a)} tam={56} giro={-6}>ALAS</Cartel>
      <Cartel x={850} y={1080} s={pop(f, c)} tam={56} giro={5}>COLA</Cartel>
      <Cartel x={780} y={460} s={pop(f, u)} tam={52} giro={4}>FUSELAJE</Cartel>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(20,30,50,0.25)" });
const Militares = plano("cuartel", [0.45, 0.62, 1.15, 0.55, 0.61, 1.28], ({ f, E, pro }) => (
  <>
    {M("g1", pro, 0.35, 0.92, D_S, 0.35, GENERAL, { cara: "enfadado", habla: true, manoB: { x: 130, y: -330 }, enMano: PlacaMano, parpadeo: 3 }, LUZ_INTERIOR)}
    {M("o1", pro, 0.73, 0.92, D_S, 0.35, OFICIAL, { cara: "chulo", mira: 0.6, manoB: { x: 105, y: -230 }, parpadeo: 7 }, LUZ_INTERIOR, true)}
    <Cartel x={540} y={390} s={pop(f, E("blindaje"))} tam={60}>¡MÁS BLINDAJE!</Cartel>
  </>
));
const Pesa = plano("cielo", [0.5, 0.4, 1.2, 0.5, 0.55, 1.3], ({ f, E }) => {
  const a = E("mucho");
  const h = E("elegir");
  const cae = suave(f, a - 4, a + 40, Easing.in(Easing.quad));
  return (
    <>
      <Suelto x={520} y={740 + cae * 230} s={1} giro={cae * 9}>
        {[[-200, -130], [-60, -140], [80, -138], [-130, -215], [20, -222], [-60, -300]].map(([q, w], i) => <g key={i} transform={`translate(${q} ${w}) scale(${pop(f, i * 3)})`} stroke={TINTA} strokeWidth={7}><rect x={-66} y={-36} width={132} height={72} rx={8} fill="#b8c4cc" /><circle cx={-48} cy={0} r={6} fill="#5a666e" /><circle cx={48} cy={0} r={6} fill="#5a666e" /></g>)}
      </Suelto>
      <Lado x={520} y={740 + cae * 230} s={1} giro={cae * 9} f={f} agujeros={false} />
      <TextoEscena x={540} y={380} tam={170 * pop(f, a) * (f < h ? 1 : 0) + 1} color={ROJO} giro={-5}>¡PESA!</TextoEscena>
      <Cartel x={540} y={370} s={pop(f, h)} fondo={ROJO} color="#fff" tam={62}>HAY QUE ELEGIR</Cartel>
    </>
  );
});
const Respuesta = plano("cuartel", [0.5, 0.5, 1.35, 0.5, 0.52, 1.48], ({ f, E, dur }) => (
  <>
    <Cara id="g2" f={f} dur={dur} p={GENERAL} pose={{ cara: "chulo", habla: true, parpadeo: 5, manoB: { x: 150, y: -360 } }} luz={LUZ_INTERIOR} />
    <Cartel x={540} y={360} s={pop(f, E("fácil"))} tam={70}>¡FÁCIL!</Cartel>
  </>
), { desenfoque: 7 });
const DondeMas = plano("cuartel", [0.5, 0.5, 1.3, 0.5, 0.5, 1.45], ({ f }) => (
  <>
    <Planta x={540} y={830} s={1.12} f={f} helice={false} />
    <Circulo cx={205} cy={755} r={170} t={f / 9} />
    <Circulo cx={875} cy={755} r={170} t={(f - 5) / 9} />
    <Circulo cx={540} cy={1175} r={150} t={(f - 10) / 9} />
    <TextoEscena x={540} y={380} tam={120 * pop(f, 6) + 1} color="#f2d040" giro={-4}>¡AQUÍ, CLARO!</TextoEscena>
  </>
), { desenfoque: 9, tinte: "rgba(0,0,0,0.25)" });
const Preguntan = plano("despacho", [0.45, 0.62, 1.2, 0.53, 0.61, 1.34], ({ f, E, pro }) => (
  <>
    {M("w2", pro, 0.5, 0.95, D_S, 0.42, WALD, { cara: "normal", manoB: { x: 130, y: -290 }, enMano: Tiza, mira: Math.sin(f / 12) * 0.6, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("matemático"))} tam={50}>MATEMÁTICO</Cartel>
    <Cartel x={540} y={480} s={pop(f, E("Abraham"))} fondo="#2a4a8a" color="#fff" tam={64} giro={3}>ABRAHAM WALD</Cartel>
  </>
));
const Contrario = plano("despacho", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    <Cara id="w3" f={f} dur={dur} p={WALD} pose={{ cara: "chulo", habla: true, parpadeo: 5, manoB: { x: 150, y: -390 } }} luz={LUZ_INTERIOR} />
    <Cartel x={540} y={360} s={pop(f, E("contrario"))} fondo={ROJO} color="#fff" tam={72}>¡AL REVÉS!</Cartel>
  </>
), { desenfoque: 7 });
const Motor = plano("despacho", [0.5, 0.5, 1.3, 0.5, 0.5, 1.45], ({ f, E }) => {
  const m = E("motor");
  return (
    <>
      <Halo x={362} y={735} r={210 * pop(f, m) + 1} semilla={2} color="255,220,90" />
      <Halo x={718} y={735} r={210 * pop(f, m) + 1} semilla={5} color="255,220,90" />
      <Planta x={540} y={830} s={1.08} f={f} helice={false} motor={f >= m ? "#f2c030" : undefined} />
      <TextoEscena x={540} y={390} tam={150 * pop(f, m) + 1} color="#f2d040" giro={-4}>¡EL MOTOR!</TextoEscena>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(0,0,0,0.3)" });
const Intacto = plano("cuartel", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const i = E("intacto");
  return (
    <>
      <Cara id="g3" f={f} dur={dur} p={GENERAL} pose={{ cara: f >= i - 8 ? "enfadado" : "susto", habla: true, salto: Math.max(0, 1 - f / 8), parpadeo: 5 }} luz={LUZ_INTERIOR} />
      <Cartel x={540} y={360} s={pop(f, i - 8)} tam={60}>¡SI ESTÁ INTACTO!</Cartel>
    </>
  );
}, { desenfoque: 7 });
const Broma = plano("cuartel", [0.55, 0.62, 1.15, 0.45, 0.61, 1.3], ({ f, E, pro }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 3 + k)) * 26;
  return (
    <>
      {M("g4", pro, 0.3, 0.92, D_S, 0.35, GENERAL, { cara: "feliz", arriba: r(0), manoB: { x: 130, y: -210 }, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("o4", pro, 0.72, 0.92, D_S, 0.35, OFICIAL, { cara: "feliz", arriba: r(1.3), parpadeo: 6 }, LUZ_INTERIOR, true)}
      <TextoEscena x={300} y={470 + Math.sin(f / 3) * 10} tam={100 * pop(f, 5) + 1} color="#f2d040" giro={-10}>¡JA, JA!</TextoEscena>
      <TextoEscena x={770} y={380 - Math.sin(f / 3) * 10} tam={100 * pop(f, E("broma")) + 1} color="#f2d040" giro={9}>¡JA, JA!</TextoEscena>
    </>
  );
});
const Equivocado = plano("despacho", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, dur }) => (
  <>
    <Cara id="w4" f={f} dur={dur} p={WALD} pose={{ cara: "triste", gota: Math.min(1, f / 24), mira: Math.sin(f / 5) * 0.8, parpadeo: 5 }} luz={LUZ_INTERIOR} />
    <TextoEscena x={300} y={400} tam={210 * pop(f, 4) + 1} color="#fff" giro={-10}>¿?</TextoEscena>
    <TextoEscena x={790} y={400} tam={210 * pop(f, 11) + 1} color="#f2d040" giro={10}>¿?</TextoEscena>
  </>
), { desenfoque: 7, tinte: "rgba(20,20,60,0.25)" });
const NoDiscute = plano("despacho", [0.55, 0.62, 1.18, 0.47, 0.61, 1.3], ({ f, E, pro }) => (
  <>
    <Pizarra y={690} alto={560}>
      <text x={0} y={60} fontFamily="Caveat" fontWeight={700} fontSize={300 * pop(f, E("pregunta")) + 1} fill="#f5f2ea" textAnchor="middle">¿?</text>
      {["Σ  p = n / N", "x² + y²", "∫ f(x) dx"].map((t, i) => <text key={i} x={[-250, 270, 260][i]} y={[-170, -170, 190][i]} fontFamily="Caveat" fontWeight={700} fontSize={64} fill="rgba(245,242,234,0.7)" textAnchor="middle">{t}</text>)}
    </Pizarra>
    {M("w5", pro, 0.27 + suave(f, 0, 20) * 0.06, 0.95, D_S, 0.36, WALD, { cara: "chulo", andar: f < 20 ? f / 3 : undefined, manoB: { x: 150, y: -330 + Math.sin(f / 4) * 14 }, enMano: Tiza, parpadeo: 5 }, LUZ_INTERIOR)}
  </>
));
const DondeEstan = plano("despacho", [0.5, 0.5, 1.3, 0.5, 0.5, 1.5], ({ f, E }) => {
  const a = E("faltan");
  return (
    <>
      <Planta x={540} y={840} s={1.12} f={f} helice={false} />
      {[-165, 165].map((m, i) => (
        <React.Fragment key={m}>
          <Circulo cx={540 + m * 1.12} cy={735} r={110} t={(f - a + 22 - i * 4) / 10} color="#f2d040" />
          <TextoEscena x={540 + m * 1.12} y={735} tam={150 * pop(f, a - 8 + i * 4) + 1} color={ROJO}>?</TextoEscena>
        </React.Fragment>
      ))}
      <Cartel x={540} y={380} s={pop(f, a)} tam={62}>¿Y LOS QUE FALTAN?</Cartel>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(0,0,0,0.35)" });
const Nadie = plano("cuartel", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Cara id="g5" f={f} dur={dur} p={GENERAL} pose={{ cara: f >= a ? "susto" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} luz={LUZ_INTERIOR} />
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const Miraban = plano("campo", [0.42, 0.62, 1.12, 0.56, 0.6, 1.25], ({ f, E, pro }) => (
  <>
    <Lado x={520} y={905} s={0.98} f={f} vuela={false} ruedas />
    {M("g6", pro, 0.33, 0.955, D_S, 0.3, GENERAL, { cara: "normal", manoB: { x: 130, y: -330 }, mira: 0.8, parpadeo: 3 }, LUZ_DIA)}
    {M("o6", pro, 0.77, 0.955, D_S, 0.3, OFICIAL, { cara: "normal", manoB: { x: 130, y: -310 }, mira: 0.8, parpadeo: 9 }, LUZ_DIA, true)}
    <Cartel x={540} y={400} s={pop(f, E("vuelto"))} fondo="#2a8a3a" color="#fff" tam={64}>HAN VUELTO</Cartel>
  </>
));
const Recibian = plano("cielo", [0.4, 0.38, 1.15, 0.6, 0.62, 1.4], ({ f, E }) => {
  const m = E("motor", 2);
  const n = E("no regresaban");
  const c = suave(f, m, n + 40, Easing.in(Easing.quad));
  const x = 430 + f * 2 + c * 200, y = 700 + c * 620;
  return (
    <>
      {f >= m && <Humo x={x + 100} y={y} f={f - m + 39} color="rgba(40,36,42,0.85)" />}
      <div style={{ opacity: 1 - suave(f, n + 8, n + 30) }}><Lado x={x} y={y} s={0.95 - c * 0.35} giro={c * 28} f={f} agujeros={false} /></div>
      <Pow x={x + 110} y={y} t={(f - m) / 14} tam={300} />
      <Cartel x={540} y={390} s={pop(f, n)} fondo={ROJO} color="#fff" tam={64}>NO REGRESABAN</Cartel>
    </>
  );
});
const Cada = plano("campo", [0.55, 0.4, 1.3, 0.45, 0.42, 1.45], ({ f, E }) => {
  const a = E("aquí");
  return (
    <>
      <Planta x={1010} y={1130} s={2.4} giro={3} f={f} helice={false} />
      <Suelto x={430} y={690} s={pop(f, a - 6)}>
        <path d="M -350 -150 H 350 Q 380 -150 380 -120 V 80 Q 380 110 350 110 H -90 L -150 210 L -190 110 H -350 Q -380 110 -380 80 V -120 Q -380 -150 -350 -150 Z" fill="#fff" stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
        <text x={0} y={-45} fontFamily="Montserrat" fontWeight={900} fontSize={66} fill={TINTA} textAnchor="middle">«¡AQUÍ PUEDO</text>
        <text x={0} y={45} fontFamily="Montserrat" fontWeight={900} fontSize={66} fill="#2a8a3a" textAnchor="middle">AGUANTAR!»</text>
      </Suelto>
    </>
  );
}, { desenfoque: 6 });
const Sesgo = plano("despacho", [0.47, 0.62, 1.2, 0.53, 0.61, 1.33], ({ f, E, pro }) => (
  <>
    <Pizarra y={640} alto={580}>
      <text x={0} y={-90} fontFamily="Caveat" fontWeight={700} fontSize={170 * pop(f, E("sesgo")) + 1} fill="#f5f2ea" textAnchor="middle">Sesgo del</text>
      <text x={0} y={80} fontFamily="Caveat" fontWeight={700} fontSize={170 * pop(f, E("superviviente")) + 1} fill="#f2d040" textAnchor="middle">superviviente</text>
    </Pizarra>
    {M("w6", pro, 0.68, 0.955, D_S, 0.33, WALD, { cara: "feliz", manoB: { x: 130, y: -380 }, enMano: Tiza, parpadeo: 5 }, LUZ_INTERIOR, true)}
  </>
));
const Hoy = plano("despacho", [0.5, 0.5, 1.35, 0.5, 0.52, 1.55], ({ f, E, dur }) => {
  const a = E("ti");
  return (
    <>
      <LineasVelocidad cx={540} cy={860} t={(f - a) / 12} />
      <Cara id="w7" f={f} dur={dur} p={WALD} pose={{ cara: "chulo", habla: true, parpadeo: 5, manoB: { x: 60, y: -170 }, salto: f >= a ? Math.max(0, 1 - (f - a) / 7) : 0 }} luz={LUZ_INTERIOR} />
      <TextoEscena x={540} y={390} tam={190 * pop(f, a - 3) + 1} color={ROJO} giro={-5}>¡A TI!</TextoEscena>
    </>
  );
}, { desenfoque: 8 });
const FAMA: Personaje = { ropa: "#d8a020", ropaOscura: "#b08018", botones: "#fff", sombrero: "ninguno", pelo: "#5a3a20", zapatos: "#2a1a10", fijo: true };
const Pocos = plano("campo", [0.5, 0.6, 1.2, 0.5, 0.64, 1.1], ({ f, E }) => {
  const n = E("no a");
  const p = pop(f, E("triunfaron"));
  const gris = { ropa: "#8a8a92", ropaOscura: "#74747c", botones: null, sombrero: "ninguno" as const, pelo: "#66666e", piel: "#c4c4c8", zapatos: "#4a4a50", fijo: true };
  return (
    <>
      {Array.from({ length: 21 }, (_, i) => { const fila = Math.floor(i / 7); return <div key={i} style={{ opacity: suave(f, n + i * 0.7, n + i * 0.7 + 7) }}><Muneco id={`x${i}`} x={90 + (i % 7) * 150 + (fila % 2) * 40} y={1130 + fila * 210} escala={0.42 + fila * 0.08} personaje={gris} pose={{ cara: "triste", parpadeo: i * 7 }} luz={LUZ_DIA} /></div>; })}
      <Suelto x={540} y={985} s={1}><g stroke={TINTA} strokeWidth={9}><rect x={-130} y={-120} width={260} height={150} fill="#f2ead8" /><rect x={-370} y={-60} width={240} height={90} fill="#e4d8c0" /><rect x={130} y={-30} width={240} height={60} fill="#e4d8c0" /></g></Suelto>
      {[[540, 868, 0], [300, 925, 9], [780, 955, 21]].map(([x, y, q], i) => <Muneco key={i} id={`t${i}`} x={x} y={y} escala={0.75} personaje={FAMA} pose={{ cara: "feliz", manoA: { x: -110, y: -400 }, manoB: { x: 110, y: -400 }, arriba: Math.abs(Math.sin(f / 5 + i)) * 12, parpadeo: q }} luz={LUZ_DIA} />)}
      <Cartel x={540} y={360} s={p * (f < n ? 1 : 0)} fondo="#e8b020" tam={64}>TRIUNFARON</Cartel>
      <Cartel x={540} y={360} s={pop(f, n + 6)} fondo="#55555c" color="#fff" tam={58}>¿Y TODOS ESTOS?</Cartel>
    </>
  );
});

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys162",
    fondos: ["campo", "cielo", "cuartel", "despacho"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerPista(false), empieza: null, entrada: "nada" },
      { C: SinAgujeros, empieza: "donde no", entrada: "barrido" },
      { C: NuevaYork, empieza: "Nueva", entrada: "barrido" },
      { C: Vuelven, empieza: "En plena", entrada: "barrido" },
      { C: Agujeros, empieza: "Agujeros en", entrada: "barrido" },
      { C: Militares, empieza: "Los militares", entrada: "barrido" },
      { C: Pesa, empieza: "pero pesa", entrada: "barrido" },
      { C: Respuesta, empieza: "La respuesta", entrada: "barrido" },
      { C: DondeMas, empieza: "donde hay", entrada: "barrido" },
      { C: Preguntan, empieza: "Preguntan", entrada: "barrido" },
      { C: Contrario, empieza: "Y según", entrada: "barrido" },
      { C: Motor, empieza: "Proteged", entrada: "barrido" },
      { C: Intacto, empieza: "El motor", vez: 1, entrada: "barrido" },
      { C: Broma, empieza: "Suena", entrada: "barrido" },
      { C: Equivocado, empieza: "Se ha", entrada: "fundido" },
      { C: NoDiscute, empieza: "Wald no", entrada: "barrido" },
      { C: DondeEstan, empieza: "Dónde", vez: 2, entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Miraban, empieza: "Todos miraban", entrada: "barrido" },
      { C: Recibian, empieza: "Los que", entrada: "barrido" },
      { C: Cada, empieza: "Cada", entrada: "barrido" },
      { C: Sesgo, empieza: "Se llama", entrada: "barrido" },
      { C: Hoy, empieza: "y hoy", entrada: "barrido" },
      { C: Pocos, empieza: "Ves", entrada: "barrido" },
      { C: hacerPista(true), empieza: "Tú habrías", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "tok.wav", en: "blindar" },
      { archivo: "golpe.wav", en: "agujeros" },
      { archivo: "pop.wav", en: "cuarenta" },
      { archivo: "impacto.wav", en: "colador", vol: 0.5 },
      { archivo: "tok.wav", en: "alas" },
      { archivo: "tok.wav", en: "cola" },
      { archivo: "tok.wav", en: "fuselaje" },
      { archivo: "golpe.wav", en: "blindaje" },
      { archivo: "impacto.wav", en: "mucho", vol: 0.5 },
      { archivo: "ding.wav", en: "fácil" },
      { archivo: "pop.wav", en: "más agujeros" },
      { archivo: "ding.wav", en: "Abraham" },
      { archivo: "golpe.wav", en: "contrario" },
      { archivo: "pop.wav", en: "motor" },
      { archivo: "tok.wav", en: "intacto" },
      { archivo: "aplausos.wav", en: "Suena", vol: 0.35, corta: 38 },
      { archivo: "pop.wav", en: "equivocado" },
      { archivo: "tictac.wav", en: "Wald no", corta: 40 },
      { archivo: "golpe.wav", en: "faltan" },
      { archivo: "impacto.wav", en: "nadie", vol: 0.5 },
      { archivo: "ding.wav", en: "vuelto" },
      { archivo: "impacto.wav", en: "motor", vez: 2, vol: 0.7 },
      { archivo: "golpe.wav", en: "no regresaban" },
      { archivo: "pop.wav", en: "aquí" },
      { archivo: "tok.wav", en: "sesgo" },
      { archivo: "golpe.wav", en: "ti" },
      { archivo: "aplausos.wav", en: "triunfaron", vol: 0.4, corta: 26 },
      { archivo: "pop.wav", en: "miles" },
    ],
  },
  WALD,
  { bucle: "Tú habrías" },
);
