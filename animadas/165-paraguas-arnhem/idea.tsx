// Short 165 · Digby Tatham-Warter y su paraguas (Arnhem, 1944). Fuentes: Pegasus Archive; SOFO Museum; Sky HISTORY.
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
const Humo: React.FC<{ x: number; y: number; f: number; color?: string; dx?: number; dy?: number }> = ({ x, y, f, color = "rgba(50,46,52,0.6)", dx = -14, dy = -7 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    {Array.from({ length: 13 }, (_, i) => { const t = (f + i * 3) % 39; return <circle key={i} cx={x + dx * t + Math.sin(i * 9) * t} cy={y + dy * t} r={14 + t * 2.5} fill={color} opacity={1 - t / 39} />; })}
  </svg>
);

const DIGBY: Personaje = { ropa: "#7a7a48", ropaOscura: "#5e5e36", botones: "#d8c888", sombrero: "gorra", colorSombrero: "#8a2a34", pelo: "#6a4426", bigote: "#6a4426", zapatos: "#2a2018", fijo: true };
const PARA: Personaje = { ropa: "#6b6f3e", ropaOscura: "#53562f", botones: "#c8b878", sombrero: "gorra", colorSombrero: "#7a2630", pelo: "#a8602a", zapatos: "#2a2018", fijo: true };
const PARA2: Personaje = { ...PARA, ropa: "#7d7a50", pelo: "#3a2a1e" };
const CAPELLAN: Personaje = { ropa: "#3a3a30", ropaOscura: "#2a2a22", botones: null, bufanda: "#f4f4f0", sombrero: "ninguno", pelo: "#8a8a8a", zapatos: "#2a2018", fijo: true };
const SOLDADO: Personaje = { ropa: "#7c8288", ropaOscura: "#62686e", botones: "#c8ccd0", sombrero: "gorra", colorSombrero: "#62686e", pelo: "#c8a050", zapatos: "#1a1a1a", fijo: true };
const HOLANDES: Personaje = { ropa: "#2f5a7a", ropaOscura: "#23465e", botones: "#e8d8a8", bufanda: "#d87a30", sombrero: "gorra", colorSombrero: "#3a3a44", pelo: "#c8a050", zapatos: "#6a4a28", fijo: true };
const CIVIL: Personaje = { ropa: "#c8b890", ropaOscura: "#a89870", botones: "#6a5a40", bufanda: "#5a7a4a", sombrero: "gorra", colorSombrero: "#5a4a3a", pelo: "#6a4426", bigote: "#6a4426", zapatos: "#4a3420", fijo: true };

/** Paraguas en la mano (origen = la mano). */
const Abierto = (
  <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
    <path d="M 0 -250 V 22 Q 0 46 -20 42" fill="none" strokeWidth={16} /><path d="M 0 -250 V 22 Q 0 46 -20 42" fill="none" stroke="#a87038" strokeWidth={6} />
    <path d="M -205 -165 Q -180 -300 0 -312 Q 180 -300 205 -165 Q 170 -196 137 -165 Q 102 -196 68 -165 Q 34 -196 0 -165 Q -34 -196 -68 -165 Q -102 -196 -137 -165 Q -170 -196 -205 -165 Z" fill="#33333f" />
    <path d="M 0 -312 Q -70 -250 -68 -165 M 0 -312 Q 70 -250 68 -165" fill="none" strokeWidth={4} />
    <path d="M 98 -262 l 34 8 l -6 30 l -34 -8 Z" fill="#8a6a4a" strokeWidth={4} /><path d="M 0 -312 V -336" />
  </g>
);
const Cerrado = (
  <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
    <path d="M 0 0 Q -4 -34 -26 -26 Q -38 -14 -28 -4" fill="none" strokeWidth={15} /><path d="M 0 0 Q -4 -34 -26 -26 Q -38 -14 -28 -4" fill="none" stroke="#a87038" strokeWidth={6} />
    <path d="M -9 8 L -21 40 L -5 200 H 5 L 21 40 L 9 8 Z" fill="#33333f" /><path d="M 0 200 V 226" /><path d="M -14 100 H 14" stroke="#8a6a4a" strokeWidth={9} />
  </g>
);
const PolvoBomba: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (t <= 0 || t >= 1 ? null : (
  <Suelto x={x} y={y} s={s}>
    {Array.from({ length: 12 }, (_, i) => { const a = -Math.PI * (0.08 + 0.84 * (i / 11)); const r = 60 + 210 * Easing.out(Easing.cubic)(t); return <circle key={i} cx={Math.cos(a) * r * (0.5 + (i % 3) * 0.25)} cy={Math.sin(a) * r * (0.6 + (i % 4) * 0.18)} r={(34 + (i % 4) * 12) * (0.6 + t * 0.7)} fill={["#b8a890", "#988872", "#d8c8a8"][i % 3]} stroke={TINTA} strokeWidth={5} opacity={1 - t * t} />; })}
    {Array.from({ length: 7 }, (_, i) => { const a = -Math.PI * (0.15 + 0.7 * (i / 6)); const r = 90 + 380 * t; return <rect key={`r${i}`} x={Math.cos(a) * r - 11} y={Math.sin(a) * r + 320 * t * t - 11} width={22} height={22} fill="#7a4a34" stroke={TINTA} strokeWidth={4} transform={`rotate(${t * 400} ${Math.cos(a) * r} ${Math.sin(a) * r + 320 * t * t})`} />; })}
  </Suelto>
));
/** Coche blindado genérico, sin símbolos; morro a la izquierda. Origen: suelo, centro. */
const Blindado: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <Suelto x={x} y={y + Math.sin(f / 1.7) * 3} s={s}>
    <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
      <path d="M -60 -300 L -20 -372 H 130 L 170 -300 Z" fill="#7a8084" /><path d="M -40 -345 H -240" strokeWidth={24} /><path d="M -40 -345 H -236" stroke="#5a6064" strokeWidth={9} />
      <path d="M -330 -110 L -290 -190 L -150 -215 L -110 -300 H 210 L 330 -190 L 340 -80 H -320 Z" fill="#8a9094" />
      <path d="M -290 -190 L 330 -190" strokeWidth={5} /><rect x={-92} y={-276} width={120} height={44} rx={6} fill="#6a7074" /><rect x={-80} y={-262} width={96} height={15} rx={5} fill="#141018" strokeWidth={4} />
      <circle cx={-262} cy={-150} r={20} fill="#f6ecb0" strokeWidth={7} />
      {[-215, 30, 225].map((c) => <g key={c} transform={`translate(${c} -66) rotate(${-f * 9})`}><circle r={66} fill="#2e2e32" /><circle r={28} fill="#8a9094" strokeWidth={7} /><path d="M -28 0 H 28 M 0 -28 V 28" strokeWidth={5} /></g>)}
    </g>
  </Suelto>
);
const Paracaidas: React.FC<{ x: number; y: number; s: number; id: string; f: number; p: Personaje; paraguas?: boolean }> = ({ x, y, s, id, f, p, paraguas }) => (
  <g>
    <Suelto x={x} y={y} s={s} giro={Math.sin(f / 14 + x) * 5}>
      <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round"><path d="M -170 -340 L -30 -60 M 170 -340 L 30 -60 M -58 -345 L -10 -60 M 58 -345 L 10 -60" fill="none" strokeWidth={4} /><path d="M -185 -335 Q -180 -520 0 -530 Q 180 -520 185 -335 Q 150 -368 120 -335 Q 88 -368 58 -335 Q 28 -368 0 -335 Q -28 -368 -58 -335 Q -88 -368 -120 -335 Q -150 -368 -185 -335 Z" fill="#d8d2b0" /><path d="M 0 -530 Q -66 -440 -58 -335 M 0 -530 Q 66 -440 58 -335" fill="none" strokeWidth={4} /></g>
    </Suelto>
  </g>
);
const Bici: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <Suelto x={x} y={y} s={s}><g stroke={TINTA} strokeLinecap="round" strokeLinejoin="round" fill="none">
    {[-140, 140].map((c) => <g key={c} transform={`translate(${c} -84) rotate(${f * 10})`}><circle r={82} strokeWidth={15} /><circle r={82} strokeWidth={5} stroke="#888" /><path d="M -78 0 H 78 M 0 -78 V 78 M -55 -55 L 55 55 M 55 -55 L -55 55" strokeWidth={3} /></g>)}
    {[[TINTA, 20], ["#3a7a5a", 9]].map(([c, w]) => <path key={c} d="M -140 -84 L -60 -190 L 10 -84 L -140 -84 M 10 -84 L 108 -200 L -60 -190 M 140 -84 L 100 -240 L 70 -250" stroke={c as string} strokeWidth={w as number} />)}
    <path d="M -100 -212 H -26" strokeWidth={22} />
  </g></Suelto>
);
const Barca: React.FC<{ x: number; y: number; s: number; f: number; id: string }> = ({ x, y, s, f, id }) => (
  <>
    {[-150, -20, 110].map((q, i) => P(`${id}${i}`, x + q * s, y + 40 * s + Math.sin(f / 9) * 6, s * 0.8, [PARA, CIVIL, PARA2][i], { cara: i === 1 ? "feliz" : "normal", mira: 0.6, parpadeo: i * 9 }, LUZ_LUNA))}
    <Suelto x={x} y={y + Math.sin(f / 9) * 6} s={s}><path d="M -270 -90 H 270 Q 250 40 170 50 H -190 Q -250 30 -270 -90 Z" fill="#6a4a30" stroke={TINTA} strokeWidth={11} strokeLinejoin="round" /><path d="M -258 -50 H 258" stroke={TINTA} strokeWidth={5} /><path d={`M 150 -170 L ${230 + Math.sin(f / 5) * 40} 90`} stroke={TINTA} strokeWidth={20} strokeLinecap="round" /><path d={`M 150 -170 L ${230 + Math.sin(f / 5) * 40} 90`} stroke="#a87848" strokeWidth={8} strokeLinecap="round" /></Suelto>
  </>
);
const Carne: React.FC<{ x: number; y: number; s: number; giro?: number; sello: number }> = ({ x, y, s, giro = -4, sello }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <rect x={-340} y={-210} width={680} height={420} rx={18} fill="#e8dcb4" stroke={TINTA} strokeWidth={11} /><rect x={-300} y={-165} width={220} height={270} fill="#c8d4d8" stroke={TINTA} strokeWidth={7} />
    <circle cx={-190} cy={-50} r={58} fill="#f7ead8" stroke={TINTA} strokeWidth={7} /><path d="M -270 105 Q -260 25 -190 22 Q -120 25 -110 105 Z" fill="#c8b890" stroke={TINTA} strokeWidth={7} /><circle cx={-208} cy={-52} r={6} fill={TINTA} /><circle cx={-172} cy={-52} r={6} fill={TINTA} /><path d="M -216 -28 Q -190 -40 -164 -28" fill="none" stroke="#6a4426" strokeWidth={10} strokeLinecap="round" />
    {[-130, -75, -20].map((q) => <path key={q} d={`M -40 ${q} H 290`} stroke="#8a7a58" strokeWidth={11} />)}
    <g transform={`translate(120 100) rotate(-8) scale(${sello + 0.001})`}><rect x={-200} y={-46} width={400} height={92} rx={12} fill="#f6ecd0" stroke={ROJO} strokeWidth={10} /><text y={20} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill={ROJO}>SORDOMUDO</text></g>
  </Suelto>
);
/** Gran puente de arco de acero (como el de Arnhem). Origen: centro del tablero. */
const Puente: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const arco = (q: number) => -330 * (1 - (q / 560) ** 2);
  return (
    <Suelto x={x} y={y} s={s}>
      <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
        {[-600, 600].map((c) => <path key={c} d={`M ${c - 70} 30 H ${c + 70} L ${c + 85} 300 H ${c - 85} Z`} fill="#b89a78" />)}
        {Array.from({ length: 13 }, (_, i) => { const q = -480 + i * 80; return <path key={i} d={`M ${q} ${arco(q)} V 0`} strokeWidth={10} />; })}
        {[[0, 40], [48, 28]].map(([d, w]) => <g key={d} fill="none"><path d={`M -580 ${d * 0.4} Q 0 ${-690 + d * 2} 580 ${d * 0.4}`} strokeWidth={w} /><path d={`M -580 ${d * 0.4} Q 0 ${-690 + d * 2} 580 ${d * 0.4}`} stroke="#5f8a80" strokeWidth={w - 16} /></g>)}
        <rect x={-1200} y={-12} width={2400} height={46} fill="#6f9a90" /><path d="M -1200 -44 H 1200" strokeWidth={7} />
        {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${-1170 + i * 60} -44 V -12`} strokeWidth={5} />)}
      </g>
    </Suelto>
  );
};
const NOCHE = "rgba(14,18,54,0.35)";

// 1 y último: Digby pasea tan tranquilo con su paraguas abierto mientras alrededor vuela el polvo.
const hacerPaseo = (vuelta: boolean) =>
  plano("calle", [0.5, 0.62, 1.1, 0.5, 0.61, 1.2], ({ f, pro, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    return (
      <>
        <PolvoBomba x={170} y={1080} t={((g + 14) % 44) / 44} s={1} />
        <PolvoBomba x={930} y={1040} t={((g + 34) % 44) / 44} s={0.9} />
        {M("a1", pro, 0.18, 0.80, 0.66, 0.24, PARA, { cara: "susto", manoA: { x: -70, y: -330 }, manoB: { x: 70, y: -330 } }, LUZ_DIA)}
        {M("a2", pro, 0.84, 0.80, 0.66, 0.24, PARA2, { cara: "susto", manoA: { x: -70, y: -330 }, manoB: { x: 70, y: -330 }, parpadeo: 40 }, LUZ_DIA, true)}
        {M("d1", pro, 0.49, 0.875, D_S, 0.32, DIGBY, { cara: "chulo", andar: g / 4, manoB: { x: 88, y: -235 }, enMano: Abierto, parpadeo: 40 }, LUZ_DIA)}
      </>
    );
  }, { vuelta, mano: 0 });
const ConParaguas = plano("calle", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E }) => (
  <>
    {P("d2", 480, 1690, 1.95, DIGBY, { cara: "chulo", manoB: { x: 120, y: -190 }, enMano: Abierto, parpadeo: 5 })}
    <TextoEscena x={540} y={330} tam={104 * pop(f, E("paraguas") - 3) + 1} color="#f2d040" giro={-4}>¿¿PARAGUAS??</TextoEscena>
  </>
), { desenfoque: 7 });
const Arnhem = plano("puente", [0.4, 0.45, 1.1, 0.58, 0.5, 1.26], ({ f, E, pro }) => (
  <>
    <Puente x={pro(0.5, 0.56, 0.35).x} y={pro(0.5, 0.56, 0.35).y} s={0.85 * pro(0.5, 0.56, 0.35).px / 1920} />
    <TextoEscena x={540} y={380} tam={175 * pop(f, E("Arnhem")) + 1} color="#fff" giro={-3}>ARNHEM</TextoEscena>
    <TextoEscena x={540} y={580} tam={200 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={2}>1944</TextoEscena>
  </>
));
const Saltan = plano("campo", [0.45, 0.3, 1.15, 0.55, 0.5, 1.3], ({ f }) => (
  <>
    {[[150, 300, 0.4], [520, 180, 0.42], [900, 330, 0.4], [330, 640, 0.6], [800, 700, 0.65], [120, 900, 0.55]].map(([x, y, s], i) => { const yy = y + f * (2.2 + s * 3); return <React.Fragment key={i}><Paracaidas id={`k${i}`} x={x} y={yy} s={s} f={f} p={PARA} />{P(`j${i}`, x, yy + 190 * s, s * 0.85, i === 4 ? DIGBY : i % 2 ? PARA : PARA2, { cara: i === 4 ? "chulo" : i % 2 ? "normal" : "susto", manoA: { x: -45, y: -330 }, manoB: i === 4 ? { x: 110, y: -230 } : { x: 45, y: -330 }, enMano: i === 4 ? Cerrado : undefined, parpadeo: i * 7 })}</React.Fragment>; })}
  </>
));
const Objetivo = plano("puente", [0.5, 0.45, 1.3, 0.5, 0.5, 1.5], ({ f, E, pro }) => (
  <>
    <Puente x={pro(0.5, 0.56, 0.35).x} y={pro(0.5, 0.56, 0.35).y} s={0.85 * pro(0.5, 0.56, 0.35).px / 1920} />
    {[0, 1, 2].map((i) => M(`o${i}`, pro, 0.22 + i * 0.28, 0.95, D_S, 0.28, [PARA, PARA2, PARA][i], { cara: "enfadado", andar: f / 2.6 + i, mira: 0.4, parpadeo: i * 8 }))}
    <Cartel x={540} y={400} s={pop(f, E("puente"))} fondo={ROJO} color="#fff" tam={62}>OBJETIVO: EL PUENTE</Cartel>
  </>
));
const Comandante = plano("calle", [0.42, 0.62, 1.15, 0.56, 0.61, 1.28], ({ f, E, pro }) => (
  <>
    {M("d3", pro, 0.28 + f * 0.0032, 0.94, D_S, 0.36, DIGBY, { cara: "chulo", andar: f / 3.6, manoB: { x: 115, y: -190 }, enMano: <g transform={`rotate(${Math.sin(f / 6) * 26})`}>{Cerrado}</g>, parpadeo: 5 })}
    <Cartel x={540} y={370} s={pop(f, E("comandante"))} tam={50}>COMANDANTE</Cartel>
    <Cartel x={540} y={510} s={pop(f, E("Tatham"))} fondo="#8a2a34" color="#fff" tam={56} giro={2}>DIGBY TATHAM-WARTER</Cartel>
  </>
));
const EnSerio = plano("campo", [0.55, 0.62, 1.15, 0.45, 0.61, 1.3], ({ f, E, pro }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 3 + k)) * 24;
  return (
    <>
      {M("r1", pro, 0.32, 0.92, D_S, 0.35, PARA, { cara: "feliz", arriba: r(0), manoB: { x: 140, y: -270 }, parpadeo: 3 })}
      {M("r2", pro, 0.7, 0.92, D_S, 0.35, PARA2, { cara: "feliz", arriba: r(1.3), parpadeo: 6 }, LUZ_DIA, true)}
      <TextoEscena x={540} y={420} tam={118 * pop(f, E("en serio", 0) - 4) + 1} color="#f2d040" giro={-5}>¿EN SERIO?</TextoEscena>
    </>
  );
});
const Caen = plano("calle", [0.5, 0.6, 1.12, 0.5, 0.58, 1.3], ({ f, pro }) => (
  <>
    <PolvoBomba x={240} y={1060} t={(f - 6) / 34} s={1.15} />
    <PolvoBomba x={860} y={1120} t={(f - 18) / 34} s={1.2} />
    {M("c1", pro, 0.3 + f * 0.004, 0.87, D_S, 0.33, CAPELLAN, { cara: "susto", andar: f / 1.8, correr: true, manoA: { x: -80, y: -320 }, manoB: { x: 80, y: -320 } })}
    <TextoEscena x={540} y={400} tam={150 * pop(f, 7) + 1} color={ROJO} giro={-5}>¡BUUUM!</TextoEscena>
  </>
));
const Capellan = plano("calle", [0.45, 0.62, 1.2, 0.54, 0.61, 1.35], ({ f, E, dur }) => (
  <>
    <PolvoBomba x={960} y={900} t={(f - 20) / 34} s={0.9} />
    {P("c2", 700, 1520, 1.35, CAPELLAN, { cara: "susto", manoA: { x: -60, y: -160 }, manoB: { x: 60, y: -160 } })}
    {P("d4", 350, 1520, 1.35, DIGBY, { cara: "feliz", manoB: { x: 165, y: -345 }, enMano: <g transform={`scale(${0.3 + 0.7 * pop(f, 4)})`}>{Abierto}</g>, parpadeo: 5 })}
    <Cartel x={540} y={330} s={pop(f, E("capellán") - 4)} tam={54}>EL CAPELLÁN</Cartel>
  </>
));
const Tranquilo = plano("calle", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, dur }) => (
  <>
    {f >= 0 && P("d5", 540, 1830, 2.15 + (f / dur) * 0.12, DIGBY, { cara: "feliz", manoA: { x: -140, y: -250 }, parpadeo: 5 })}
    <Cartel x={540} y={400} s={pop(f, 3)} fondo="#fff" tam={56}>«TENGO UN PARAGUAS»</Cartel>
  </>
), { desenfoque: 7 });
const Locura = plano("calle", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    <Cara id="c3" f={f} dur={dur} p={CAPELLAN} pose={{ cara: "normal", mira: Math.sin(f / 4), gota: Math.min(1, f / 20), parpadeo: 5 }} />
    <TextoEscena x={540} y={380} tam={150 * pop(f, E("locura") - 3) + 1} color="#fff" giro={-4}>¡LOCURA!</TextoEscena>
  </>
), { desenfoque: 7 });
const Aparece = plano("calle", [0.55, 0.6, 1.12, 0.47, 0.6, 1.28], ({ f, dur }) => (
  <>
    <Humo x={960 - suave(f, 0, dur, lineal) * 300} y={1020} f={f + 40} dx={10} color="rgba(120,110,100,0.5)" />
    <Blindado x={1050 - suave(f, 0, 40) * 470} y={1470} s={1.2} f={f} />
    <TextoEscena x={540} y={440} tam={170 * pop(f, 12) + 1} color={ROJO} giro={-5}>¡OH, OH!</TextoEscena>
  </>
));
const Punta = plano("calle", [0.45, 0.55, 1.3, 0.55, 0.55, 1.45], ({ f, E }) => {
  const a = E("rendija");
  const k = suave(f, a - 12, a + 2, Easing.in(Easing.quad));
  return (
    <>
      <Suelto x={760} y={860} s={1}>
        <path d="M -310 -330 H 420 V 520 H -390 Z" fill="#8a9094" stroke={TINTA} strokeWidth={13} strokeLinejoin="round" /><rect x={-230} y={-120} width={460} height={190} rx={18} fill="#6a7074" stroke={TINTA} strokeWidth={11} /><rect x={-190} y={-62} width={380} height={72} rx={14} fill="#141018" />
        {f < a + 3 && [-52, 52].map((q) => <g key={q}><circle cx={q} cy={-26} r={27} fill="#fff" /><circle cx={q - 8 - k * 5} cy={-24} r={11} fill={TINTA} /></g>)}
        {[[-290, 440], [-100, 440], [90, 440], [280, 440], [-270, -285], [280, -285]].map(([q, w]) => <circle key={`${q}${w}`} cx={q} cy={w} r={15} fill="#b8bec2" stroke={TINTA} strokeWidth={6} />)}
      </Suelto>
      <Suelto x={250 + k * 170} y={1010 - k * 60} s={1.9} giro={-108}>{Cerrado}</Suelto>
      {P("d6", 160 + k * 110, 1700, 1.75, DIGBY, { cara: "chulo", mira: 1, manoB: { x: 75, y: -385 }, parpadeo: 5 })}
      <Pow x={700} y={830} t={(f - a) / 14} tam={420} />
      <TextoEscena x={600} y={380} tam={190 * pop(f, a) + 1} color="#f2d040" giro={-6}>¡ZAS!</TextoEscena>
    </>
  );
}, { desenfoque: 5 });
const Fuera = plano("calle", [0.5, 0.6, 1.2, 0.5, 0.6, 1.34], ({ f, E }) => (
  <>
    {P("s1", 640, 1240, 1.05, SOLDADO, { cara: "susto", manoA: { x: -110, y: -370 }, manoB: { x: 110, y: -370 }, mira: Math.sin(f / 3) })}
    <Blindado x={560} y={1500} s={1.15} f={0} />
    {[0, 1, 2, 3].map((i) => <Suelto key={i} x={640 + Math.cos(f / 6 + i * 1.57) * 170} y={860 + Math.sin(f / 6 + i * 1.57) * 40} s={0.9}><path d="M 0 -34 L 10 -10 L 34 -8 L 15 8 L 22 32 L 0 18 L -22 32 L -15 8 L -34 -8 L -10 -10 Z" fill="#f2d040" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" /></Suelto>)}
    <Cartel x={540} y={420} s={pop(f, E("fuera"))} fondo={ROJO} color="#fff" tam={62}>¡FUERA DE COMBATE!</Cartel>
  </>
));
const Captura = plano("calle", [0.55, 0.62, 1.15, 0.46, 0.61, 1.28], ({ f, E, pro }) => {
  const c = E("capturan") - 8;
  return (
    <>
      {M("s2", pro, 0.18, 0.92, D_S, 0.33, SOLDADO, { cara: "normal", mira: 0.7, parpadeo: 3 })}
      {M("s3", pro, 0.82, 0.92, D_S, 0.33, { ...SOLDADO, pelo: "#5a3a20" }, { cara: "normal", mira: 0.7, parpadeo: 9 }, LUZ_DIA, true)}
      {M("d7", pro, 0.5, 0.95, D_S, 0.35, DIGBY, { cara: "triste", manoA: f >= c ? { x: -90, y: -380 } : { x: -20, y: -170 }, manoB: f >= c ? { x: 90, y: -380 } : { x: 30, y: -170 }, parpadeo: 5 })}
      <Cartel x={540} y={390} s={pop(f, c)} fondo="#33333f" color="#fff" tam={68}>PRISIONERO</Cartel>
    </>
  );
}, { tinte: "rgba(40,40,70,0.25)" });
const Nadie = plano("campo", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Cara id="d8" f={f} dur={dur} p={DIGBY} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} />
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const Ventana = plano("rio", [0.5, 0.45, 1.15, 0.5, 0.55, 1.3], ({ f, dur }) => {
  const y = 1000 + suave(f, 4, dur, lineal) * 330;
  return (
    <>
      <Suelto x={540} y={0} s={1}>
        <g stroke={TINTA} strokeWidth={10}><rect x={-330} y={250} width={660} height={1700} fill="#9a5a44" />{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M -330 ${300 + i * 90} H 330`} strokeWidth={3} opacity={0.35} />)}
          <rect x={-160} y={430} width={320} height={330} fill="#f6d890" /><path d="M -160 430 L -290 470 V 800 L -160 760 Z M 160 430 L 290 470 V 800 L 160 760 Z" fill="#e8e4d8" /><rect x={-185} y={756} width={370} height={34} fill="#d8d0c0" />
          <rect x={-190} y={292} width={380} height={92} rx={12} fill="#f4f6f8" /></g>
        <text x={0} y={358} fontFamily="Montserrat" fontWeight={900} fontSize={60} fill={ROJO} textAnchor="middle">HOSPITAL</text>
        <path d={`M 0 760 V ${y - 230}`} stroke={TINTA} strokeWidth={34} /><path d={`M 0 760 V ${y - 230}`} stroke="#f4f0e4" strokeWidth={20} strokeDasharray="70 8" />
      </Suelto>
      {P("d9", 540, y + 130, 1.0, DIGBY, { cara: "chulo", manoA: { x: -8, y: -370 - Math.sin(f / 3) * 14 }, manoB: { x: 8, y: -330 + Math.sin(f / 3) * 14 }, mira: Math.sin(f / 7), andar: f / 3 }, LUZ_LUNA)}
    </>
  );
}, { tinte: NOCHE });
const Papeles = plano("campo", [0.42, 0.62, 1.15, 0.55, 0.61, 1.28], ({ f, E, pro }) => (
  <>
    {M("h1", pro, 0.3, 0.93, D_S, 0.35, HOLANDES, { cara: "feliz", manoB: { x: 130, y: -240 }, enMano: <g transform="translate(20 -20)"><rect x={-44} y={-30} width={88} height={60} rx={5} fill="#e8dcb4" stroke={TINTA} strokeWidth={6} /></g>, parpadeo: 5 })}
    {M("d10", pro, 0.71, 0.93, D_S, 0.35, CIVIL, { cara: "chulo", manoB: { x: 110, y: -230 }, parpadeo: 9 }, LUZ_DIA, true)}
    <Cartel x={540} y={390} s={pop(f, E("resistencia"))} fondo="#d87a30" color="#fff" tam={56}>RESISTENCIA HOLANDESA</Cartel>
  </>
));
const Sordomudo = plano("campo", [0.5, 0.5, 1.35, 0.5, 0.5, 1.5], ({ f, E }) => (
  <>
    <Carne x={540} y={790} s={1.35} giro={-4 + Math.sin(f / 12) * 1.5} sello={pop(f, E("sordomudo") - 3)} />
    <Pow x={690} y={930} t={(f - E("sordomudo")) / 12} tam={520} />
  </>
), { desenfoque: 9, tinte: "rgba(20,20,40,0.3)" });
const Bicicleta = plano("campo", [0.4, 0.6, 1.12, 0.6, 0.6, 1.25], ({ f, E, pro }) => {
  const x = 120 + f * 7.2;
  return (
    <>
      {M("s4", pro, 0.3, 0.84, 0.66, 0.29, SOLDADO, { cara: "normal", mira: 0.6, parpadeo: 5 })}
      {M("s5", pro, 0.74, 0.84, 0.66, 0.29, { ...SOLDADO, pelo: "#5a3a20" }, { cara: "normal", mira: 0.6, parpadeo: 9 }, LUZ_DIA, true)}
      {P("d11", x - 60, 1440, 1.05, CIVIL, { cara: "chulo", andar: f / 3, manoA: { x: 120, y: -150 }, manoB: { x: 140, y: -150 }, mira: 0.6, parpadeo: 5 })}
      <Bici x={x} y={1560} s={1.2} f={f} />
    </>
  );
});
const Reune = plano("campo", [0.55, 0.62, 1.2, 0.45, 0.62, 1.32], ({ f }) => {
  const sale = (a: number) => (1 - pop(f, a)) * 330;
  return (
    <>
      {[[190, 3], [540, 9], [890, 15]].map(([x, a], i) => <React.Fragment key={i}>{P(`e${i}`, x, 1400 + sale(a), 1.05, [PARA, PARA2, PARA][i], { cara: "feliz", manoB: { x: 100, y: -390 }, parpadeo: i * 8 })}
        <Suelto x={x} y={1400} s={1.05}><path d="M -190 130 Q -220 20 -130 0 Q -120 -90 -30 -70 Q 30 -130 90 -60 Q 180 -60 170 20 Q 220 60 190 130 V 800 H -190 Z" fill={["#5a8a3a", "#6a9a44", "#4f7d34"][i]} stroke={TINTA} strokeWidth={10} strokeLinejoin="round" /></Suelto></React.Fragment>)}
      <TextoEscena x={540} y={430} tam={130 * pop(f, 6) + 1} color="#fff" giro={-4}>¡PSST!</TextoEscena>
    </>
  );
});
const Noche = plano("rio", [0.42, 0.55, 1.12, 0.55, 0.56, 1.25], ({ f, E }) => (
  <>
    <Barca id="b1" x={240 + f * 2.4} y={1010} s={0.6} f={f} /><Barca id="b2" x={620 + f * 2} y={1200} s={0.85} f={f + 9} />
    <TextoEscena x={540} y={430} tam={92 * pop(f, E("octubre") - 5) + 1} color="#fff" giro={-3}>OCTUBRE DE 1944</TextoEscena>
  </>
), { tinte: NOCHE });
const Cruzan = plano("rio", [0.5, 0.56, 1.3, 0.5, 0.54, 1.45], ({ f, E }) => (
  <>
    <Barca id="b3" x={420 + f * 2.6} y={1210} s={1.45} f={f} />
    <TextoEscena x={540} y={390} tam={210 * pop(f, E("treinta") - 6) + 1} color="#f2d040" giro={-4}>~130</TextoEscena>
    <Cartel x={540} y={560} s={pop(f, E("cruzaron"))} fondo="#2a8a3a" color="#fff" tam={64} giro={2}>¡A SALVO!</Cartel>
  </>
), { tinte: NOCHE });
const PorQue = plano("calle", [0.5, 0.5, 1.35, 0.5, 0.5, 1.5], ({ f, E }) => (
  <>
    <Halo x={540} y={860} r={460} semilla={4} />
    <Suelto x={540} y={1130} s={2.1 * pop(f, 2)} giro={Math.sin(f / 8) * 7}>{Abierto}</Suelto>
    <TextoEscena x={540} y={360} tam={140 * pop(f, E("por qué") + 2) + 1} color="#f2d040" giro={-4}>¿POR QUÉ?</TextoEscena>
  </>
), { desenfoque: 9, tinte: "rgba(10,10,40,0.3)" });
const Contrasena = plano("calle", [0.45, 0.62, 1.15, 0.55, 0.61, 1.28], ({ f, E, pro }) => (
  <>
    {M("p1", pro, 0.28, 0.93, D_S, 0.35, PARA, { cara: "enfadado", manoB: { x: 120, y: -290 }, mira: 0.6, parpadeo: 3 })}
    {M("d12", pro, 0.71, 0.93, D_S, 0.35, DIGBY, { cara: "triste", gota: Math.min(1, f / 18), mira: Math.sin(f / 4), manoB: { x: 66, y: -350 }, parpadeo: 9 }, LUZ_DIA, true)}
    <Cartel x={400} y={390} s={pop(f, E("olvidaba") - 6)} fondo="#fff" tam={58}>¿CONTRASEÑA?</Cartel>
    <TextoEscena x={800} y={540} tam={120 * pop(f, E("contraseña")) + 1} color="#f2d040" giro={8}>EHH...</TextoEscena>
  </>
));
const Ingles = plano("calle", [0.5, 0.6, 1.2, 0.5, 0.6, 1.35], ({ f, E }) => (
  <>
    {P("p2", 250, 1500, 1.2, PARA, { cara: "feliz", manoB: { x: 110, y: -390 }, parpadeo: 3 })}
    {P("d13", 700, 1520, 1.3, DIGBY, { cara: "feliz", manoB: { x: 100, y: -240 }, enMano: Abierto, parpadeo: 9 })}
    <Cartel x={540} y={410} s={pop(f, E("inglés") - 10)} fondo="#2a4a8a" color="#fff" tam={66}>¡ES INGLÉS, SEGURO!</Cartel>
  </>
));
export const IDEA: IdeaDef = conMarca({
  id: "ys165", fondos: ["calle", "puente", "campo", "rio"], musica: "mischief-maker.mp3",
  planos: [
    { C: hacerPaseo(false), empieza: null, entrada: "nada" },
    { C: ConParaguas, empieza: "con un paraguas", entrada: "barrido" },
    { C: Arnhem, empieza: "Arnhem", entrada: "barrido" },
    { C: Saltan, empieza: "Miles", entrada: "barrido" },
    { C: Objetivo, empieza: "para tomar", entrada: "barrido" },
    { C: Comandante, empieza: "Y el comandante", entrada: "barrido" },
    { C: EnSerio, empieza: "Un paraguas", vez: 2, entrada: "barrido" },
    { C: Caen, empieza: "Empiezan", entrada: "barrido" },
    { C: Capellan, empieza: "y lo abre", entrada: "barrido" },
    { C: Tranquilo, empieza: "Tranquilo", entrada: "barrido" },
    { C: Locura, empieza: "Parece", entrada: "barrido" },
    { C: Aparece, empieza: "Hasta que", entrada: "barrido" },
    { C: Punta, empieza: "Digby mete", entrada: "barrido" },
    { C: Fuera, empieza: "y deja", entrada: "barrido" },
    { C: Captura, empieza: "Aun así", entrada: "fundido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
    { C: Ventana, empieza: "Se escapó", entrada: "barrido" },
    { C: Papeles, empieza: "La resistencia", entrada: "barrido" },
    { C: Sordomudo, empieza: "ahora era", entrada: "barrido" },
    { C: Bicicleta, empieza: "Y en bicicleta", entrada: "barrido" },
    { C: Reune, empieza: "fue reuniendo", entrada: "barrido" },
    { C: Noche, empieza: "Una noche", entrada: "fundido" },
    { C: Cruzan, empieza: "unos ciento", entrada: "fundido" },
    { C: PorQue, empieza: "Y por", entrada: "barrido" },
    { C: Contrasena, empieza: "Porque", entrada: "barrido" },
    { C: Ingles, empieza: "Así nadie", entrada: "barrido" },
    { C: hacerPaseo(true), empieza: "Tú qué", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "impacto.wav", en: "batalla", vol: 0.4 }, { archivo: "pop.wav", en: "paraguas" }, { archivo: "ding.wav", en: "Arnhem" }, { archivo: "pop.wav", en: "cuarenta" },
    { archivo: "tok.wav", en: "puente" }, { archivo: "paso_1.wav", en: "pasea" }, { archivo: "paso_2.wav", en: "viejo" }, { archivo: "aplausos.wav", en: "en serio", vol: 0.35, corta: 26 },
    { archivo: "impacto.wav", en: "proyectiles", vol: 0.6 }, { archivo: "pop.wav", en: "abre" }, { archivo: "ding.wav", en: "Tranquilo" }, { archivo: "tok.wav", en: "locura" },
    { archivo: "claxon.wav", en: "blindado", vol: 0.5, corta: 24 }, { archivo: "golpe.wav", en: "rendija" }, { archivo: "impacto.wav", en: "fuera", vol: 0.6 }, { archivo: "golpe.wav", en: "capturan", vol: 0.6 },
    { archivo: "impacto.wav", en: "nadie", vol: 0.5 }, { archivo: "tok.wav", en: "ventana" }, { archivo: "pop.wav", en: "papeles" }, { archivo: "golpe.wav", en: "sordomudo" },
    { archivo: "ding.wav", en: "bicicleta" }, { archivo: "pop.wav", en: "escondidos" }, { archivo: "chapuzon.wav", en: "noche", vol: 0.4 }, { archivo: "ding.wav", en: "cruzaron" },
    { archivo: "pop.wav", en: "por qué" }, { archivo: "tok.wav", en: "contraseña" }, { archivo: "aplausos.wav", en: "inglés", vol: 0.35, corta: 22 },
  ],
}, DIGBY, { bucle: "Tú qué" });
