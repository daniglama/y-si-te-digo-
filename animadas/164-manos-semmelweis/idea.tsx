// Short 164 · Semmelweis y el lavado de manos (Hospital General de Viena, 1847). Fuentes: Science History Institute; National Geographic; PBS NewsHour; Medical Journal of Australia.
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

const SEM: Personaje = { ropa: "#2f4a6a", ropaOscura: "#233850", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#4a3222", bigote: "#4a3222", zapatos: "#1a1a1a", fijo: true };
const DOC: Personaje = { ropa: "#2a2a34", ropaOscura: "#1c1c24", botones: "#d8d8d8", bufanda: "#a83a30", sombrero: "chistera", colorSombrero: "#1a1a22", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a", fijo: true };
const DOC2: Personaje = { ropa: "#5a3a2a", ropaOscura: "#442a1e", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#3a2a20", pelo: "#a8602a", bigote: null, zapatos: "#1a1a1a", fijo: true };
const AMIGO: Personaje = { ropa: "#6a6a3a", ropaOscura: "#52522c", botones: "#f2e6c8", delantal: "#e8e4d8", sombrero: "ninguno", pelo: "#c8a050", zapatos: "#1a1a1a", fijo: true };
const COMADRONA: Personaje = { ropa: "#7a9ab8", ropaOscura: "#62809c", botones: null, delantal: "#fbf8f0", sombrero: "ninguno", pelo: "#8a5a30", vestido: "#62809c", zapatos: "#3a2818", fijo: true };
const COMADRONA2: Personaje = { ...COMADRONA, pelo: "#3a2a20", ropa: "#b88a9a", ropaOscura: "#9c7080", vestido: "#9c7080" };
const CURA: Personaje = { ropa: "#26222c", ropaOscura: "#18151c", botones: "#f2f2f2", bufanda: "#7a4aa0", sombrero: "ninguno", pelo: "#b8b8b8", vestido: "#26222c", zapatos: "#1a1a1a", fijo: true };

const Bebe = <g transform="translate(-6 -30)" stroke={TINTA} strokeWidth={6}><ellipse cx={0} cy={26} rx={44} ry={56} fill="#fbf4e0" /><path d="M -40 30 Q 0 56 40 26" fill="none" stroke="#e0b0b8" strokeWidth={10} /><circle cx={0} cy={-14} r={29} fill="#f7dcc8" /><path d="M -14 -14 q 5 -6 10 0 M 5 -14 q 5 -6 10 0" fill="none" strokeWidth={4} /></g>;
const Bisturi = <g stroke={TINTA} strokeWidth={5}><rect x={-7} y={-40} width={14} height={62} rx={5} fill="#8a6a4a" /><path d="M -7 -40 L -7 -92 Q 12 -80 9 -40 Z" fill="#e4eaf0" /></g>;
const Campana = <g stroke={TINTA} strokeWidth={5}><path d="M -34 8 Q -26 -56 0 -60 Q 26 -56 34 8 Z" fill="#e8b840" transform="translate(6 40)" /><circle cx={6} cy={54} r={9} fill="#7a5a20" /></g>;
const Maleta = <g stroke={TINTA} strokeWidth={6}><path d="M -22 14 Q 0 -14 22 14" fill="none" strokeWidth={9} /><rect x={-62} y={14} width={124} height={86} rx={10} fill="#8a5a30" /><path d="M -34 14 V 100 M 34 14 V 100" /></g>;
const Germen: React.FC<{ x: number; y: number; s: number; f: number; muere?: number; c?: string }> = ({ x, y, s, f, muere = 0, c = "#8ac83a" }) => (
  <Suelto x={x + Math.sin(f / 7 + x) * 9} y={y + Math.cos(f / 6 + y) * 9 - muere * 40} s={s * (1 - muere)} giro={Math.sin(f / 9 + x) * 14 + muere * 200}>
    <g stroke={TINTA} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 46} y1={Math.sin(a) * 40} x2={Math.cos(a + Math.sin(f / 4 + i) * 0.15) * 76} y2={Math.sin(a) * 68} />; })}
      <ellipse rx={54} ry={46} fill={c} /><circle cx={-17} cy={-8} r={11} fill="#fff" strokeWidth={4} /><circle cx={19} cy={-8} r={11} fill="#fff" strokeWidth={4} /><circle cx={-15} cy={-6} r={4} fill={TINTA} stroke="none" /><circle cx={21} cy={-6} r={4} fill={TINTA} stroke="none" /><path d="M -34 -28 L -8 -20 M 36 -28 L 10 -20" /><path d="M -14 18 Q 2 8 18 18" fill="none" />
    </g>
  </Suelto>
);
/** Palangana con agua y cartel de cloro; el origen es el centro de la boca. */
const Palangana: React.FC<{ x: number; y: number; s: number; f: number; mesa?: boolean }> = ({ x, y, s, f, mesa = true }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
      {mesa && <g><path d="M -120 120 L -140 400 M 120 120 L 140 400" strokeWidth={24} /><path d="M -120 120 L -140 400 M 120 120 L 140 400" stroke="#8a5a30" strokeWidth={10} /><rect x={-200} y={96} width={400} height={36} rx={8} fill="#a87040" /></g>}
      <path d="M -175 0 Q -150 106 -70 106 H 70 Q 150 106 175 0 Z" fill="#f4f6f8" />
      <ellipse cx={0} cy={0} rx={175} ry={40} fill="#f4f6f8" /><ellipse cx={0} cy={3} rx={150} ry={29} fill="#a8e4e8" strokeWidth={6} />
      {[-90, -30, 40, 100].map((q, i) => <circle key={q} cx={q} cy={-4 - Math.abs(Math.sin(f / 9 + i)) * 18} r={11 + (i % 2) * 6} fill="rgba(255,255,255,0.85)" strokeWidth={4} />)}
    </g>
    <text x={0} y={74} fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#2a7a8a" textAnchor="middle">CLORO</text>
  </Suelto>
);
/** Mano abierta con la palma hacia nosotros. */
const Mano: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g strokeLinecap="round" strokeLinejoin="round">
      {[[TINTA, 14], ["#f7dcc4", 0]].map(([c, e], k) => (
        <g key={k} stroke={c as string} fill={c as string}>
          <path d="M -96 0 L -130 -250 M -32 -30 L -42 -320 M 34 -30 L 48 -304 M 94 0 L 132 -230" fill="none" strokeWidth={62 + (e as number) * 2} />
          <path d="M 106 130 L 218 -10" fill="none" strokeWidth={66 + (e as number) * 2} />
          <path d="M -108 -10 H 108 Q 128 110 82 216 H -82 Q -128 110 -108 -10 Z" strokeWidth={24 + (e as number) * 2} />
          <path d="M 0 210 V 420" fill="none" strokeWidth={150 + (e as number) * 2} />
        </g>
      ))}
      <path d="M -70 60 Q 0 20 70 70 M -64 120 Q -10 100 30 150" fill="none" stroke="#d8a888" strokeWidth={9} />
      <rect x={-110} y={330} width={220} height={150} rx={12} fill="#2f4a6a" stroke={TINTA} strokeWidth={12} />
    </g>
  </Suelto>
);
const Puerta: React.FC<{ x: number; y: number; s: number; texto: string; c: string }> = ({ x, y, s, texto, c }) => (
  <Suelto x={x} y={y} s={s}><g stroke={TINTA} strokeWidth={10}><rect x={-150} y={-560} width={300} height={560} rx={10} fill="#7a5030" /><rect x={-122} y={-530} width={244} height={530} fill={c} /><rect x={-90} y={-490} width={180} height={200} rx={6} fill="rgba(0,0,0,0.15)" strokeWidth={6} /><rect x={-90} y={-250} width={180} height={200} rx={6} fill="rgba(0,0,0,0.15)" strokeWidth={6} /><circle cx={92} cy={-270} r={14} fill="#e8c040" strokeWidth={6} /><rect x={-190} y={-670} width={380} height={96} rx={14} fill="#f6ecd0" /></g><text x={0} y={-603} fontFamily="Montserrat" fontWeight={900} fontSize={52} fill={TINTA} textAnchor="middle">{texto}</text></Suelto>
);
const Barra: React.FC<{ x: number; h: number; c: string; num: string; pie: string; t: number }> = ({ x, h, c, num, pie, t }) => (
  <Suelto x={x} y={1120} s={1}>
    <rect x={-110} y={-h * t} width={220} height={h * t + 1} rx={10} fill={c} stroke={TINTA} strokeWidth={10} />
    <text x={0} y={-h * t - 28} fontFamily="Montserrat" fontWeight={900} fontSize={76} fill="#fff" stroke={TINTA} strokeWidth={14} paintOrder="stroke" textAnchor="middle" opacity={t}>{num}</text>
    <text x={0} y={72} fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#fff" stroke={TINTA} strokeWidth={12} paintOrder="stroke" textAnchor="middle">{pie}</text>
  </Suelto>
);
const OSC = "rgba(10,14,34,0.55)";

// 1 y último: Semmelweis se lava las manos y dos médicos lo miran escandalizados.
const hacerLavado = (vuelta: boolean) =>
  plano("sala", [0.5, 0.63, 1.1, 0.5, 0.61, 1.2], ({ f, pro, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    const p = pro(0.5, 0.925, D_S);
    const k = p.px / 1920;
    const r = Math.sin(g / 2.4) * 14;
    return (
      <>
        {M("d1", pro, 0.21, 0.83, 0.62, 0.31, DOC, { cara: "susto", manoB: { x: 95, y: -390 }, mira: 0.6 }, LUZ_INTERIOR)}
        {M("d2", pro, 0.79, 0.83, 0.62, 0.31, DOC2, { cara: "enfadado", manoB: { x: 130, y: -330 }, mira: 0.6, parpadeo: 40 }, LUZ_INTERIOR, true)}
        {M("s1", pro, 0.5, 0.925, D_S, 0.42, SEM, { cara: "feliz", manoA: { x: -22 + r, y: -158 }, manoB: { x: 22 - r, y: -154 }, parpadeo: 40 }, LUZ_INTERIOR)}
        <Palangana x={p.x} y={p.y - 268 * k} s={0.8 * k} f={g} />
      </>
    );
  }, { vuelta, mano: 0 });

const Escandalo = plano("sala", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    <Cara id="d3" f={f} dur={dur} p={DOC2} pose={{ cara: "susto", salto: Math.max(0, 1 - f / 8), manoA: { x: -110, y: -300 }, manoB: { x: 110, y: -300 } }} luz={LUZ_INTERIOR} />
    <TextoEscena x={540} y={370} tam={104 * pop(f, E("escándalo") - 3) + 1} color={ROJO} giro={-5}>¡ESCÁNDALO!</TextoEscena>
  </>
), { desenfoque: 7 });
const Viena = plano("viena", [0.4, 0.45, 1.12, 0.58, 0.5, 1.28], ({ f, E, pro }) => (
  <>
    {M("v1", pro, 0.15 + f * 0.0042, 0.87, D_S, 0.31, DOC, { cara: "chulo", andar: f / 3 }, LUZ_DIA)}
    {M("v2", pro, 0.95 - f * 0.0042, 0.88, D_S, 0.31, COMADRONA, { cara: "feliz", andar: f / 3.4 }, LUZ_DIA, true)}
    <TextoEscena x={540} y={360} tam={190 * pop(f, E("Viena")) + 1} color="#fff" giro={-3}>VIENA</TextoEscena>
    <TextoEscena x={540} y={560} tam={190 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={2}>1847</TextoEscena>
  </>
));
const Doctor = plano("despacho", [0.5, 0.55, 1.3, 0.5, 0.56, 1.42], ({ f, E, dur }) => (
  <>
    <Cara id="s2" f={f} dur={dur} p={SEM} pose={{ cara: "normal", parpadeo: 5, manoB: { x: 130, y: -300 } }} luz={LUZ_INTERIOR} />
    <Cartel x={540} y={350} s={pop(f, E("Semmelweis") - 3)} fondo="#2f4a6a" color="#fff" tam={58}>IGNAZ SEMMELWEIS</Cartel>
  </>
), { desenfoque: 7 });
const DosSalas = plano("sala", [0.5, 0.55, 1.12, 0.5, 0.58, 1.26], ({ f, E, pro }) => {
  const d = E("dos salas");
  return (
    <>
      <Puerta x={285} y={1130} s={pop(f, d - 4)} texto="SALA 1" c="#a86a50" />
      <Puerta x={795} y={1130} s={pop(f, d + 4)} texto="SALA 2" c="#5a8a9a" />
      {M("s3", pro, 0.5, 0.95, D_S, 0.40, SEM, { cara: "normal", mira: Math.sin(f / 9), parpadeo: 5 }, LUZ_INTERIOR)}
    </>
  );
}, { desenfoque: 5 });
const Comadronas = plano("sala", [0.42, 0.62, 1.15, 0.55, 0.61, 1.28], ({ f, E, pro }) => (
  <>
    {M("c1", pro, 0.32, 0.93, D_S, 0.35, COMADRONA, { cara: "feliz", manoB: { x: 70, y: -190 + Math.sin(f / 6) * 8 }, enMano: Bebe, parpadeo: 5 }, LUZ_DIA)}
    {M("c2", pro, 0.7, 0.93, D_S, 0.35, COMADRONA2, { cara: "feliz", manoB: { x: 70, y: -190 - Math.sin(f / 6) * 8 }, enMano: Bebe, parpadeo: 9 }, LUZ_DIA, true)}
    <Cartel x={540} y={390} s={pop(f, E("comadronas"))} fondo="#5a8a9a" color="#fff" tam={62}>COMADRONAS</Cartel>
  </>
));
const Medicos = plano("sala", [0.58, 0.62, 1.15, 0.45, 0.61, 1.28], ({ f, E, pro }) => (
  <>
    {M("d4", pro, 0.32, 0.93, D_S, 0.33, DOC, { cara: "chulo", manoB: { x: 120, y: -230 }, parpadeo: 5 }, LUZ_INTERIOR)}
    {M("d5", pro, 0.69, 0.93, D_S, 0.33, DOC2, { cara: "chulo", manoB: { x: 120, y: -280 }, parpadeo: 9 }, LUZ_INTERIOR, true)}
    <Cartel x={540} y={390} s={pop(f, E("médicos"))} fondo="#a83a30" color="#fff" tam={66}>MÉDICOS</Cartel>
  </>
));
const Doble = plano("sala", [0.5, 0.5, 1.2, 0.5, 0.52, 1.35], ({ f, E }) => (
  <>
    <Barra x={310} h={560} c="#a83a30" num="98" pie="MÉDICOS" t={suave(f, 3, 22)} />
    <Barra x={770} h={206} c="#5a8a9a" num="36" pie="COMADRONAS" t={suave(f, 10, 26)} />
    <Cartel x={540} y={330} s={pop(f, E("doble") - 4)} tam={42}>MUERTES POR CADA 1.000 PARTOS</Cartel>
  </>
), { desenfoque: 9, tinte: OSC });
const Tacha: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <Suelto x={x} y={y} s={s}><g strokeLinecap="round"><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={TINTA} strokeWidth={56} /><path d="M -110 -110 L 110 110 M 110 -110 L -110 110" stroke={ROJO} strokeWidth={34} /></g></Suelto>;
const Posturas = plano("sala", [0.45, 0.6, 1.15, 0.55, 0.6, 1.28], ({ f, E, pro, dur }) => (
  <>
    <Suelto x={650} y={960} s={1.15} giro={0}>
      <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round" transform={`scale(${Math.cos(suave(f, 14, 30) * Math.PI) >= 0 ? 1 : -1} 1)`}>
        <path d="M -250 -130 V 130 M 250 -40 V 130" strokeWidth={26} /><rect x={-250} y={10} width={500} height={70} rx={14} fill="#f4efe0" /><rect x={-230} y={-44} width={130} height={60} rx={22} fill="#fff" /><path d="M -90 10 Q 60 -60 240 10 V 60 H -90 Z" fill="#8ab0c8" />
      </g>
    </Suelto>
    {M("s4", pro, 0.32, 0.95, D_S, 0.34, SEM, { cara: "normal", manoB: { x: 130, y: -300 }, mira: 0.7, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={380} s={pop(f, E("posturas") - 4)} tam={60}>¿LA POSTURA?</Cartel>
    <Tacha x={680} y={900} s={pop(f, dur - 18)} />
  </>
));
const Cura = plano("sala", [0.35, 0.62, 1.15, 0.6, 0.62, 1.25], ({ f, E, pro, dur }) => (
  <>
    {M("k1", pro, 0.14 + f * 0.0085, 0.95, D_S, 0.38, CURA, { cara: "susto", andar: f / 2.6, manoB: { x: 120, y: -300 + Math.sin(f / 2) * 20 }, enMano: Campana }, LUZ_INTERIOR)}
    <Cartel x={540} y={380} s={pop(f, E("camino") - 4)} tam={60}>¿LA CAMPANA?</Cartel>
    <Tacha x={540} y={640} s={pop(f, dur - 18)} />
  </>
));
const YNada = plano("despacho", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, dur }) => (
  <>
    <Cara id="s5" f={f} dur={dur} p={SEM} pose={{ cara: "triste", parpadeo: 5 }} luz={LUZ_INTERIOR} />
    <TextoEscena x={540} y={370} tam={150 * pop(f, 7) + 1} color="#fff" giro={-4}>NADA</TextoEscena>
  </>
), { desenfoque: 7, tinte: "rgba(20,20,60,0.3)" });
const Amigo = plano("despacho", [0.4, 0.62, 1.15, 0.52, 0.61, 1.22], ({ f, pro }) => (
  <>
    {M("k2", pro, 0.33, 0.94, D_S, 0.36, AMIGO, { cara: "feliz", manoB: { x: 110, y: -380 }, parpadeo: 5 }, LUZ_INTERIOR)}
    {M("s6", pro, 0.69, 0.94, D_S, 0.36, SEM, { cara: "feliz", manoB: { x: 110, y: -300 }, parpadeo: 9 }, LUZ_INTERIOR, true)}
    <Cartel x={540} y={390} s={pop(f, 8)} tam={54}>SU AMIGO KOLLETSCHKA</Cartel>
  </>
));
const Corte = plano("despacho", [0.5, 0.5, 1.35, 0.5, 0.53, 1.5], ({ f, E, dur }) => {
  const b = E("bisturí");
  return (
    <>
      <Cara id="k3" f={f} dur={dur} p={AMIGO} pose={{ cara: f >= b ? "susto" : "normal", salto: f >= b ? Math.max(0, 1 - (f - b) / 8) : 0, manoB: { x: 115, y: -240 }, enMano: Bisturi }} luz={LUZ_INTERIOR} />
      <Pow x={820} y={870} t={(f - b) / 14} tam={260} />
      <Cartel x={540} y={360} s={pop(f, E("autopsia"))} fondo="#26222c" color="#fff" tam={60}>EN UNA AUTOPSIA</Cartel>
    </>
  );
}, { desenfoque: 7 });
const Enferma = plano("sala", [0.5, 0.55, 1.15, 0.5, 0.58, 1.3], ({ f, E, pro }) => {
  const v = 1 - suave(f, E("muere") - 6, E("muere") + 16) * 0.95;
  return (
    <>
      {M("s7", pro, 0.31, 0.93, D_S, 0.38, SEM, { cara: "triste", mira: 0.7, parpadeo: 5 }, LUZ_LUNA)}
      <Suelto x={690} y={1010} s={1.1}><g stroke={TINTA} strokeWidth={10} strokeLinejoin="round"><path d="M -230 -150 V 130 M 250 -40 V 130" strokeWidth={26} /><rect x={-230} y={10} width={480} height={70} rx={14} fill="#f4efe0" /><rect x={-215} y={-50} width={160} height={66} rx={24} fill="#fff" /><path d="M -70 10 Q 60 -70 240 10 V 60 H -70 Z" fill="#8a9ab0" /></g></Suelto>
      <Halo x={960} y={760} r={330 * v} semilla={3} color="255,190,110" />
      <Suelto x={960} y={860} s={1}><g stroke={TINTA} strokeWidth={8}><rect x={-60} y={60} width={150} height={26} rx={6} fill="#8a5a30" /><path d="M -40 86 V 300 M 70 86 V 300" strokeWidth={20} /><rect x={-22} y={-60} width={44} height={120} rx={6} fill="#f6efd8" />{v > 0.4 ? <path d={`M 0 -${130 + Math.sin(f) * 6} Q 26 -84 0 -66 Q -26 -84 0 -130 Z`} fill="#f8b030" strokeWidth={5} /> : <path d={`M 0 -66 q 14 -30 0 -60 q -14 -30 0 -60`} fill="none" stroke="rgba(230,230,240,0.8)" strokeWidth={7} />}</g></Suelto>
    </>
  );
}, { tinte: "rgba(12,16,50,0.5)" });
const Pista = plano("despacho", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => (
  <>
    <LineasVelocidad cx={540} cy={860} t={f / 14} />
    <Cara id="s8" f={f} dur={dur} p={SEM} pose={{ cara: "susto", salto: Math.max(0, 1 - f / 8), manoB: { x: 130, y: -390 } }} luz={LUZ_INTERIOR} />
    <TextoEscena x={540} y={370} tam={150 * pop(f, E("pista") - 4) + 1} color="#f2d040" giro={-4}>¡LA PISTA!</TextoEscena>
  </>
), { desenfoque: 7 });
const Van = plano("sala", [0.45, 0.58, 1.12, 0.55, 0.6, 1.24], ({ f, E, dur }) => {
  const x = 230 + suave(f, 6, dur - 10, lineal) * 560;
  return (
    <>
      <Puerta x={250} y={1080} s={0.98} texto="AUTOPSIAS" c="#5a5a66" />
      <Puerta x={830} y={1080} s={0.98 * pop(f, E("al parto") - 14)} texto="PARTOS" c="#5a8a9a" />
      <Muneco id="d6" x={x} y={1500} escala={1.3} personaje={DOC} pose={{ cara: "chulo", andar: f / 2.8, manoA: { x: -100, y: -190 }, manoB: { x: 100, y: -190 } }} luz={LUZ_INTERIOR} />
      <Germen x={x - 130} y={1240} s={0.62} f={f} /><Germen x={x + 130} y={1240} s={0.62} f={f + 9} /><Germen x={x + 175} y={1175} s={0.45} f={f + 20} /><Germen x={x - 180} y={1180} s={0.45} f={f + 31} />
    </>
  );
}, { desenfoque: 4 });
const Cloro = plano("sala", [0.5, 0.55, 1.2, 0.5, 0.58, 1.38], ({ f, E }) => {
  const c = E("palangana") - 6;
  const y = 860 - (1 - suave(f, c, c + 8, Easing.in(Easing.quad))) * 1100;
  return (
    <>
      <Palangana x={540} y={y} s={1.75} f={f} mesa={false} />
      <Pow x={540} y={1000} t={(f - c - 8) / 14} tam={640} />
      <Cartel x={540} y={420} s={pop(f, E("cloro"))} fondo="#2a7a8a" color="#fff" tam={64}>AGUA CON CLORO</Cartel>
    </>
  );
}, { desenfoque: 6 });
const Todos = plano("sala", [0.42, 0.62, 1.12, 0.58, 0.61, 1.22], ({ f }) => {
  const r = Math.sin(f / 2) * 14;
  return (
    <>
      {[DOC2, SEM, DOC].map((p, i) => <Muneco key={i} id={`q${i}`} x={210 + i * 330} y={1500 - (i === 1 ? 60 : 0)} escala={1.25} personaje={p} pose={i === 1 ? { cara: "enfadado", habla: true, manoB: { x: 120, y: -400 } } : { cara: "triste", manoA: { x: -22 + r, y: -150 }, manoB: { x: 22 - r, y: -146 }, parpadeo: i * 9 }} luz={LUZ_INTERIOR} />)}
      <Palangana x={210} y={1330} s={0.8} f={f} mesa={false} /><Palangana x={870} y={1330} s={0.8} f={f + 8} mesa={false} />
      <TextoEscena x={540} y={420} tam={124 * pop(f, 3) + 1} color="#fff" giro={-4}>¡A LAVARSE!</TextoEscena>
    </>
  );
});
const Ofenden = plano("sala", [0.58, 0.62, 1.15, 0.45, 0.61, 1.3], ({ f, pro }) => {
  const no = Math.sin(f / 3) * 0.8;
  return (
    <>
      {M("d7", pro, 0.32, 0.93, D_S, 0.33, DOC, { cara: "enfadado", habla: true, mira: no, manoB: { x: 130, y: -330 }, parpadeo: 5 }, LUZ_INTERIOR)}
      {M("d8", pro, 0.69, 0.93, D_S, 0.33, DOC2, { cara: "enfadado", mira: -no, parpadeo: 9 }, LUZ_INTERIOR, true)}
      <TextoEscena x={540} y={410} tam={104 * pop(f, 5) + 1} color={ROJO} giro={-5}>¡QUÉ INSULTO!</TextoEscena>
    </>
  );
});
const Sucias = plano("sala", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => (
  <>
    {f >= 0 && <Muneco id="d9" x={540} y={1850} escala={2.05 + (f / dur) * 0.15} personaje={DOC} pose={{ cara: "enfadado", habla: true, manoA: { x: -140, y: -330 }, manoB: { x: 140, y: -330 }, parpadeo: 5 }} luz={LUZ_INTERIOR} />}
    <Cartel x={540} y={330} s={pop(f, E("caballero") - 6)} tam={58}>¡SOY UN CABALLERO!</Cartel>
  </>
), { desenfoque: 7 });
const Nadie = plano("viena", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Cara id="s9" f={f} dur={dur} p={SEM} pose={{ cara: f >= a ? "susto" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const Funciono = plano("sala", [0.45, 0.62, 1.15, 0.55, 0.61, 1.28], ({ f, pro }) => (
  <>
    <Halo x={540} y={860} r={430} semilla={5} color="255,236,170" />
    {M("s10", pro, 0.5, 0.95, D_S, 0.4, SEM, { cara: "feliz", manoA: { x: -130, y: -400 }, manoB: { x: 130, y: -400 }, arriba: Math.abs(Math.sin(f / 5)) * 16, parpadeo: 5 }, LUZ_DIA)}
    <Cartel x={540} y={380} s={pop(f, 3)} fondo="#2a8a3a" color="#fff" tam={76}>¡FUNCIONÓ!</Cartel>
  </>
));
const Bajan = plano("sala", [0.5, 0.5, 1.2, 0.5, 0.52, 1.35], ({ f, E }) => {
  const c = E("casi");
  return (
    <>
      <Barra x={310} h={580} c="#a83a30" num="11,4 %" pie="1846" t={suave(f, 6, 26)} />
      <Barra x={770} h={65} c="#3a9a4a" num="1,3 %" pie="1848" t={suave(f, c - 4, c + 10)} />
      <svg style={{ position: "absolute", left: 0, top: 0, opacity: suave(f, c - 14, c - 4) }} width={1080} height={1920}><path d="M 450 640 Q 660 660 752 860" fill="none" stroke={TINTA} strokeWidth={34} strokeLinecap="round" /><path d="M 450 640 Q 660 660 752 860" fill="none" stroke="#f2d040" strokeWidth={18} strokeLinecap="round" /><path d="M 700 850 L 772 910 L 792 815 Z" fill="#f2d040" stroke={TINTA} strokeWidth={9} strokeLinejoin="round" /></svg>
      <Cartel x={540} y={340} s={pop(f, 4)} tam={54}>MUERTES EN SU SALA</Cartel>
    </>
  );
}, { desenfoque: 9, tinte: OSC });
const Puesto = plano("viena", [0.55, 0.6, 1.12, 0.47, 0.58, 1.25], ({ f, E, pro }) => (
  <>
    {M("s11", pro, 0.3 + f * 0.0036, 0.95, D_S, 0.42, SEM, { cara: "triste", andar: f / 4, manoB: { x: 80, y: -150 }, enMano: Maleta, parpadeo: 5 }, LUZ_ATARDECER)}
    <Cartel x={540} y={390} s={pop(f, E("puesto") - 6)} fondo={ROJO} color="#fff" tam={64}>A LA CALLE</Cartel>
  </>
), { tinte: "rgba(30,24,70,0.28)" });
const PorQue = plano("despacho", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    <Cara id="s12" f={f} dur={dur} p={SEM} pose={{ cara: "triste", mira: Math.sin(f / 7) * 0.8, manoA: { x: -140, y: -250 }, manoB: { x: 140, y: -250 }, parpadeo: 5 }} luz={LUZ_INTERIOR} />
    <TextoEscena x={540} y={370} tam={140 * pop(f, E("explicar")) + 1} color="#f2d040" giro={-4}>¿POR QUÉ?</TextoEscena>
  </>
), { desenfoque: 7 });
const DEDOS: [number, number, number][] = [[400, 560, 0.85], [492, 470, 0.7], [595, 500, 0.8], [690, 590, 0.7], [540, 830, 1.0], [440, 900, 0.7], [660, 930, 0.75], [770, 800, 0.7]];
const Eran = plano("sala", [0.5, 0.5, 1.3, 0.5, 0.52, 1.5], ({ f }) => (
  <>
    <Germen x={540} y={830} s={2.7 * pop(f, 2)} f={f} /><Germen x={220} y={620} s={1.2 * pop(f, 8)} f={f + 20} c="#b86ad0" /><Germen x={860} y={1060} s={1.2 * pop(f, 12)} f={f + 40} c="#e88a3a" />
    <TextoEscena x={540} y={390} tam={122 * pop(f, 8) + 1} color="#a8f04a" giro={-4}>¡BACTERIAS!</TextoEscena>
  </>
), { desenfoque: 11, tinte: OSC });
const Dedos = plano("sala", [0.5, 0.5, 1.3, 0.5, 0.52, 1.45], ({ f }) => (
  <>
    <Mano x={540} y={850} s={1.1} giro={Math.sin(f / 9) * 2} />
    {DEDOS.map(([x, y, s], i) => <Germen key={i} x={x} y={y} s={s * pop(f, 2 + i * 2)} f={f + i * 13} c={["#8ac83a", "#b86ad0", "#e88a3a"][i % 3]} />)}
  </>
), { desenfoque: 11, tinte: "rgba(10,14,34,0.4)" });
const Mata = plano("sala", [0.5, 0.52, 1.45, 0.5, 0.5, 1.3], ({ f, E }) => {
  const m = E("mataba") - 6;
  return (
    <>
      <Mano x={540} y={850} s={1.1} giro={Math.sin(f / 9) * 2} />
      {DEDOS.map(([x, y, s], i) => <Germen key={i} x={x} y={y} s={s} f={f + i * 13} muere={suave(f, m + i * 1.5 - 8, m + i * 1.5 + 3)} c={["#8ac83a", "#b86ad0", "#e88a3a"][i % 3]} />)}
      {Array.from({ length: 22 }, (_, i) => { const t = ((f * 2 + i * 13) % 50) / 50; return <Suelto key={i} x={120 + ((i * 197) % 860)} y={180 + t * 1000} s={0.9}><path d="M 0 -40 C 14 -14 24 0 24 14 C 24 32 -24 32 -24 14 C -24 0 -14 -14 0 -40 Z" fill="#8ae0ec" stroke={TINTA} strokeWidth={6} /></Suelto>; })}
      <Cartel x={540} y={350} s={pop(f, E("cloro", 1))} fondo="#2a7a8a" color="#fff" tam={72}>¡CLORO!</Cartel>
    </>
  );
}, { desenfoque: 11, tinte: "rgba(10,14,34,0.4)" });
const PIEDRA: Personaje = { piel: "#d4d4d0", ropa: "#bcbcb8", ropaOscura: "#a0a09c", botones: "#d4d4d0", bufanda: "#c8c8c4", sombrero: "ninguno", pelo: "#a8a8a4", bigote: "#a8a8a4", zapatos: "#a0a09c", fijo: true };
const Razon = plano("viena", [0.5, 0.62, 1.1, 0.5, 0.52, 1.28], ({ f, E }) => (
  <>
    <Halo x={540} y={820} r={480} semilla={6} color="255,236,170" />
    <Suelto x={540} y={1190} s={1}><g stroke={TINTA} strokeWidth={10}><rect x={-190} y={0} width={380} height={330} fill="#c8c4b8" /><rect x={-225} y={-34} width={450} height={50} rx={6} fill="#d8d4c8" /><rect x={-225} y={310} width={450} height={50} rx={6} fill="#d8d4c8" /></g></Suelto>
    <Muneco id="e1" x={540} y={1160} escala={1.45} personaje={PIEDRA} pose={{ cara: "normal", manoB: { x: 120, y: -400 } }} luz={LUZ_DIA} />
    <Cartel x={540} y={350} s={pop(f, E("razón"))} fondo="#2a8a3a" color="#fff" tam={68}>¡TENÍA RAZÓN!</Cartel>
  </>
));

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys164",
    fondos: ["sala", "viena", "despacho"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerLavado(false), empieza: null, entrada: "nada" },
      { C: Escandalo, empieza: "fue un", entrada: "barrido" },
      { C: Viena, empieza: "Viena", entrada: "barrido" },
      { C: Doctor, empieza: "El doctor", entrada: "barrido" },
      { C: DosSalas, empieza: "en un hospital", entrada: "barrido" },
      { C: Comadronas, empieza: "En una atienden", entrada: "barrido" },
      { C: Medicos, empieza: "En la otra", entrada: "barrido" },
      { C: Doble, empieza: "Y con los", entrada: "fundido" },
      { C: Posturas, empieza: "Cambia las", entrada: "barrido" },
      { C: Cura, empieza: "Cambia hasta", entrada: "barrido" },
      { C: YNada, empieza: "Y nada", entrada: "fundido" },
      { C: Amigo, empieza: "un amigo", entrada: "barrido" },
      { C: Corte, empieza: "con un", entrada: "barrido" },
      { C: Enferma, empieza: "Enferma", entrada: "fundido" },
      { C: Pista, empieza: "Ahí está", entrada: "barrido" },
      { C: Van, empieza: "Los médicos van", entrada: "barrido" },
      { C: Cloro, empieza: "Así que", entrada: "barrido" },
      { C: Todos, empieza: "todos a", entrada: "barrido" },
      { C: Ofenden, empieza: "Muchos", entrada: "barrido" },
      { C: Sucias, empieza: "Sucias", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Funciono, empieza: "Funcionó", entrada: "barrido" },
      { C: Bajan, empieza: "Las muertes", entrada: "barrido" },
      { C: Puesto, empieza: "Y aun", entrada: "barrido" },
      { C: PorQue, empieza: "No sabía", entrada: "barrido" },
      { C: Eran, empieza: "Eran", entrada: "barrido" },
      { C: Dedos, empieza: "Viajaban", entrada: "fundido" },
      { C: Mata, empieza: "y el cloro", entrada: "fundido" },
      { C: Razon, empieza: "Años", entrada: "barrido" },
      { C: hacerLavado(true), empieza: "Tú le", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "chapuzon.wav", en: "lavarse", vol: 0.5 },
      { archivo: "golpe.wav", en: "escándalo" },
      { archivo: "pop.wav", en: "cuarenta" },
      { archivo: "ding.wav", en: "Semmelweis" },
      { archivo: "tok.wav", en: "dos salas" },
      { archivo: "pop.wav", en: "comadronas" },
      { archivo: "tok.wav", en: "médicos" },
      { archivo: "golpe.wav", en: "doble", vol: 0.6 },
      { archivo: "tok.wav", en: "posturas" },
      { archivo: "ding.wav", en: "camino" },
      { archivo: "tok.wav", en: "nada" },
      { archivo: "golpe.wav", en: "bisturí", vol: 0.6 },
      { archivo: "ding.wav", en: "pista" },
      { archivo: "paso_1.wav", en: "van" },
      { archivo: "paso_2.wav", en: "autopsia", vez: 1 },
      { archivo: "chapuzon.wav", en: "palangana", vol: 0.7 },
      { archivo: "silbato.wav", en: "todos", vol: 0.4 },
      { archivo: "golpe.wav", en: "ofenden" },
      { archivo: "tok.wav", en: "caballero" },
      { archivo: "impacto.wav", en: "nadie", vol: 0.5 },
      { archivo: "aplausos.wav", en: "Funcionó", vol: 0.4, corta: 40 },
      { archivo: "pop.wav", en: "diez" },
      { archivo: "ding.wav", en: "cien" },
      { archivo: "golpe.wav", en: "puesto", vol: 0.6 },
      { archivo: "tok.wav", en: "explicar" },
      { archivo: "impacto.wav", en: "bacterias", vol: 0.5 },
      { archivo: "pop.wav", en: "dedos" },
      { archivo: "chapuzon.wav", en: "cloro", vez: 1, vol: 0.6 },
      { archivo: "aplausos.wav", en: "razón", vol: 0.4, corta: 26 },
    ],
  },
  SEM,
  { bucle: "Tú le" },
);
