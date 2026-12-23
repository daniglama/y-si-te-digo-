// Short 163 · Penzias, Wilson y las palomas de la antena de Holmdel (1964): el fondo cósmico de microondas. Fuentes: American Physical Society; IEEE Spectrum; NPR; PBS.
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

const PENZIAS: Personaje = { ropa: "#f2f2f2", ropaOscura: "#cfd4da", botones: "#2a4a8a", bufanda: "#a83a30", sombrero: "ninguno", pelo: "#3a2818", zapatos: "#1a1a1a", fijo: true };
const WILSON: Personaje = { ropa: "#4a7a9a", ropaOscura: "#38607a", botones: "#f2f2f2", bufanda: "#2a3a6a", sombrero: "ninguno", pelo: "#a8743a", zapatos: "#2a1a10", fijo: true };
const DICKE: Personaje = { ropa: "#7a5a3a", ropaOscura: "#5e452c", botones: "#f2e6c8", bufanda: "#3a6a4a", sombrero: "ninguno", pelo: "#8a8a8a", zapatos: "#2a1a10", fijo: true };
const AYUDA: Personaje = { ropa: "#8a3a4a", ropaOscura: "#6c2c3a", botones: "#f2f2f2", sombrero: "ninguno", pelo: "#2a1a14", zapatos: "#2a1a10", fijo: true };

/** Antena de cuerno. ang: giro del cuerno (0 = boca a la izquierda). El origen es el eje de la rueda. */
const Antena: React.FC<{ x: number; y: number; s?: number; ang?: number }> = ({ x, y, s = 1, ang = 25 }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
      <path d="M 40 0 L -90 290 M 40 0 L 170 290 M -40 180 L 120 180 M -110 292 H 190" fill="none" strokeWidth={24} />
      <path d="M 40 0 L -90 290 M 40 0 L 170 290 M -40 180 L 120 180" fill="none" stroke="#9aa4ac" strokeWidth={9} />
      <g transform={`rotate(${ang})`}>
        <circle cx={40} cy={0} r={165} fill="none" strokeWidth={30} />
        <circle cx={40} cy={0} r={165} fill="none" stroke="#c0c8ce" strokeWidth={13} />
        <path d="M 230 -40 L -270 -215 L -270 215 L 230 40 Z" fill="#d8dee2" />
        <path d="M 230 0 L -270 40 L -270 215 L 230 40 Z" fill="#aab4bc" stroke="none" />
        <path d="M 60 -100 L 60 100 M -100 -156 L -100 156" stroke="#7a868e" strokeWidth={8} fill="none" />
        <path d="M 230 -40 L -270 -215 L -270 215 L 230 40 Z" fill="none" />
        <ellipse cx={-270} cy={0} rx={62} ry={215} fill="#e8d8a8" />
        <ellipse cx={-262} cy={0} rx={42} ry={180} fill="#4a4038" strokeWidth={6} />
        <rect x={215} y={-85} width={170} height={170} rx={12} fill="#c89858" />
        <rect x={262} y={-45} width={70} height={60} rx={6} fill="#ffe9a0" strokeWidth={7} />
      </g>
      <circle cx={40} cy={0} r={20} fill="#7a868e" />
    </g>
  </Suelto>
);
/** Paloma mirando a la derecha. ala: 0 plegada; con vuelo, aletea. */
const Paloma: React.FC<{ x: number; y: number; s?: number; f: number; vuela?: boolean; voltear?: boolean; color?: string; susto?: boolean }> = ({ x, y, s = 1, f, vuela, voltear, color = "#8e9ab0", susto }) => {
  const cab = vuela ? 0 : Math.sin(f / 4) > 0.5 ? 10 : 0;
  const al = Math.sin(f * 0.9) * 55;
  return (
    <Suelto x={x} y={y} s={1}>
      <g transform={`scale(${(voltear ? -1 : 1) * s} ${s})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
        {!vuela && <path d="M -10 78 L -14 118 M 20 78 L 24 118 M -32 120 H 4 M 8 120 H 44" fill="none" stroke="#d8604a" strokeWidth={9} />}
        <path d="M -70 20 L -185 -6 L -178 40 L -70 58 Z" fill="#6c7890" />
        <path d="M -95 30 Q -60 -52 30 -46 Q 100 -20 74 42 Q 30 100 -40 80 Q -88 66 -95 30 Z" fill={color} />
        <g transform={`translate(${cab} 0)`}>
          <path d="M 26 -30 Q 30 -120 82 -122 Q 132 -116 124 -66 Q 112 -20 86 10 Z" fill="#6a8a8c" />
          <path d="M 122 -92 L 172 -74 L 120 -64 Z" fill="#e8b060" />
          <circle cx={92} cy={-88} r={susto ? 18 : 14} fill="#fff" strokeWidth={5} /><circle cx={95} cy={-87} r={6} fill={TINTA} stroke="none" />
        </g>
        {vuela ? <path d={`M -40 0 Q -60 ${-60 - al} -110 ${-110 - al * 1.4} Q 10 ${-110 - al} 50 -8 Z`} fill="#a8b4c8" /> : <path d="M -110 36 Q -50 -34 40 -10 Q 30 50 -50 58 Z" fill="#a8b4c8" />}
      </g>
    </Suelto>
  );
};
const Plasta: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <path d="M -80 -20 Q -96 -70 -40 -66 Q -14 -104 26 -70 Q 84 -76 78 -24 Q 108 14 62 34 L 60 92 Q 48 112 38 92 L 34 48 L 6 52 L 4 130 Q -8 150 -20 130 L -22 48 Q -44 58 -48 74 Q -60 86 -66 70 L -66 36 Q -104 24 -80 -20 Z" fill="#f6f4ea" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={-10} cy={-14} r={20} fill="#8a9270" opacity={0.75} /><circle cx={28} cy={2} r={10} fill="#8a9270" opacity={0.75} />
  </Suelto>
);
const Cepillo = <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round"><rect x={-16} y={-24} width={96} height={30} rx={9} fill="#c88a4a" /><path d="M -10 -24 L -14 -56 L 78 -56 L 74 -24 Z" fill="#f2e6a0" /></g>;
const Cascos: React.FC<{ y: number; e: number }> = ({ y, e }) => (
  <svg style={{ position: "absolute", left: 540, top: y, overflow: "visible" }} width={1} height={1}><g transform={`scale(${e})`} stroke={TINTA} strokeWidth={7}><path d="M -100 0 C -110 -140, 110 -140, 100 0" fill="none" strokeWidth={24} /><path d="M -100 0 C -110 -140, 110 -140, 100 0" fill="none" stroke="#c03a3a" strokeWidth={11} /><rect x={-122} y={-32} width={40} height={72} rx={17} fill="#c03a3a" /><rect x={82} y={-32} width={40} height={72} rx={17} fill="#c03a3a" /></g></svg>
);
/** Ruido: línea que vibra. */
const Ruido: React.FC<{ y: number; f: number; amp?: number; color?: string }> = ({ y, f, amp = 50, color = "#8af28a" }) => {
  const pts = Array.from({ length: 91 }, (_, i) => `${i * 12},${y + Math.sin(i * 12.9 + Math.floor(f / 2) * 7.3) * amp * (0.4 + 0.6 * Math.abs(Math.sin(i * 3.7 + Math.floor(f / 2))))}`).join(" ");
  return <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}><polyline points={pts} fill="none" stroke={TINTA} strokeWidth={20} strokeLinejoin="round" /><polyline points={pts} fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" /></svg>;
};
const Sss: React.FC<{ f: number; y?: number; tam?: number; t: number }> = ({ f, y = 400, tam = 150, t }) => <TextoEscena x={540 + Math.sin(f * 1.7) * 7} y={y + Math.cos(f * 2.1) * 5} tam={tam * t + 1} color="#8af28a" giro={-4}>SSSHHH…</TextoEscena>;
const Ondas: React.FC<{ x: number; y: number; f: number; ang: number; color?: string }> = ({ x, y, f, ang, color = "#8af28a" }) => (
  <Suelto x={x} y={y} s={1} giro={ang}>{[0, 1, 2, 3].map((i) => { const t = ((f * 1.4 + i * 15) % 60) / 60; return <path key={i} d={`M ${-430 + t * 380} -90 Q ${-480 + t * 380} 0 ${-430 + t * 380} 90`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" opacity={Math.sin(Math.PI * t)} />; })}</Suelto>
);
const Tierra: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <Suelto x={x} y={y} s={r / 100}><circle r={100} fill="#3a8ad0" stroke={TINTA} strokeWidth={8} /><path d="M -60 -60 Q -20 -90 0 -62 Q 10 -30 -24 -20 Q -30 10 -52 -4 Q -84 -20 -60 -60 Z M 20 0 Q 60 -20 72 16 Q 60 60 30 68 Q 14 40 20 0 Z M -40 40 Q -14 34 -10 60 Q -26 80 -44 66 Z" fill="#5ab05a" stroke={TINTA} strokeWidth={5} /></Suelto>
);

// 1 y último: Penzias y Wilson, cepillo en mano, bajo la antena donde se han posado dos palomas.
const hacerFregar = (vuelta: boolean) =>
  plano("dia", [0.5, 0.62, 1.1, 0.5, 0.6, 1.2], ({ f, pro, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    const p = pro(0.5, 0.6, 0.5);
    const k = p.px / 1920;
    const r = Math.sin(g / 3) * 26;
    return (
      <>
        <Antena x={p.x + 10 * k} y={p.y - 130 * k} s={1.02 * k} ang={0} />
        <Paloma x={p.x - 60 * k} y={p.y - 402 * k} s={0.62 * k} f={g} />
        <Paloma x={p.x + 250 * k} y={p.y - 285 * k} s={0.55 * k} f={g + 9} voltear color="#b8a8a0" />
        <Plasta x={p.x - 130 * k} y={p.y - 170 * k} s={0.55 * k} />
        <Plasta x={p.x + 60 * k} y={p.y - 110 * k} s={0.42 * k} giro={10} />
        {M("p1", pro, 0.29, 0.945, D_S, 0.33, PENZIAS, { cara: "enfadado", manoB: { x: 110 + r, y: -390 }, enMano: Cepillo, parpadeo: 40 }, LUZ_DIA)}
        {M("w1", pro, 0.71, 0.945, D_S, 0.33, WILSON, { cara: "triste", manoB: { x: 110 - r, y: -390 }, enMano: Cepillo, parpadeo: 44 }, LUZ_DIA, true)}
      </>
    );
  }, { vuelta, mano: 0 });

const Parecia = plano("interior", [0.5, 0.5, 1.2, 0.5, 0.5, 1.4], ({ f, E }) => {
  const c = E("caca");
  const y = f < c ? 400 + (f / c) * (f / c) * 520 : 920;
  return (
    <>
      <Plasta x={540} y={y} s={f < c ? 0.9 : 2.4 - 0.4 * (1 - suave(f, c, c + 5))} />
      <Pow x={540} y={900} t={(f - c) / 14} tam={560} />
      <TextoEscena x={540} y={470} tam={190 * pop(f, c) + 1} color="#f2d040" giro={-6}>¡PLOF!</TextoEscena>
    </>
  );
}, { desenfoque: 5 });
const EEUU = plano("colina", [0.4, 0.5, 1.12, 0.55, 0.54, 1.28], ({ f, E }) => (
  <>
    <Antena x={600} y={940} s={0.8} ang={30 + f * 0.12} />
    <TextoEscena x={540} y={350} tam={86 * pop(f, E("Estados")) + 1} color="#fff" giro={-3}>ESTADOS UNIDOS</TextoEscena>
    <TextoEscena x={540} y={540} tam={200 * pop(f, E("sesenta")) + 1} color="#f2d040" giro={2}>1964</TextoEscena>
  </>
));
const Nombres = plano("control", [0.45, 0.62, 1.15, 0.55, 0.61, 1.26], ({ f, E, pro }) => (
  <>
    {M("p2", pro, 0.33, 0.94, D_S, 0.36, PENZIAS, { cara: "feliz", manoB: { x: 110, y: -390 + Math.sin(f / 3) * 14 }, parpadeo: 5 }, LUZ_INTERIOR)}
    {M("w2", pro, 0.69, 0.94, D_S, 0.36, WILSON, { cara: "normal", manoB: { x: 110, y: -340 - Math.sin(f / 3) * 14 }, parpadeo: 8 }, LUZ_INTERIOR, true)}
    <Cartel x={330} y={400} s={pop(f, E("Penzias"))} tam={58} giro={-5}>PENZIAS</Cartel>
    <Cartel x={760} y={500} s={pop(f, E("Wilson"))} tam={58} giro={4} fondo="#2a4a8a" color="#fff">WILSON</Cartel>
  </>
));
const Gigante = plano("dia", [0.5, 0.62, 1.1, 0.5, 0.58, 1.22], ({ f, E }) => {
  const g = E("gigante");
  return (
    <>
      <Antena x={560} y={860} s={0.55 + 0.72 * pop(f, g - 10)} ang={18} />
      <Muneco id="p3" x={200} y={1235 + 8} escala={0.38} personaje={PENZIAS} pose={{ cara: "susto", manoB: { x: 100, y: -400 }, mira: 0.6 }} luz={LUZ_DIA} />
      <TextoEscena x={540} y={370} tam={150 * pop(f, g) * (f < E("cuerno") - 4 ? 1 : 0) + 1} color={ROJO} giro={-4}>¡GIGANTE!</TextoEscena>
      <Cartel x={540} y={370} s={pop(f, E("cuerno") - 4)} tam={58}>¡COMO UN CUERNO!</Cartel>
    </>
  );
});
const Escuchar = plano("colina", [0.55, 0.42, 1.15, 0.45, 0.36, 1.3], ({ f }) => (
  <>
    <Ondas x={520} y={900} f={f} ang={48} color="#f2e6a0" />
    <Antena x={620} y={990} s={0.95} ang={48} />
  </>
));
const Zumbido = plano("control", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const e = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Ruido y={520} f={f} amp={70} />
      <Cara id="w3" f={f} dur={dur} p={WILSON} pose={{ cara: f >= E("zumbido") - 4 ? "enfadado" : "normal", mira: Math.sin(f / 5) * 0.6, parpadeo: 5 }} luz={LUZ_INTERIOR} />
      <Cascos y={880} e={e} />
      <Sss f={f} t={pop(f, E("zumbido"))} y={360} />
    </>
  );
}, { desenfoque: 7 });
const DiaNoche = plano("dia", [0.4, 0.58, 1.12, 0.6, 0.55, 1.22], ({ f, E }) => {
  const n = suave(f, E("noche") - 6, E("noche") + 4) * (1 - suave(f, E("todo") - 2, E("todo") + 8));
  const t = E("todo");
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(8,12,60,${0.72 * n})` }} />
      <Antena x={560} y={960} s={0.95} ang={20} />
      <Suelto x={840 - f * 2} y={430 + n * 500} s={1 - n * 0.99}><circle r={90} fill="#f8d040" stroke={TINTA} strokeWidth={10} /></Suelto>
      <Suelto x={280} y={430} s={n}><path d="M 20 -85 A 88 88 0 1 0 85 40 A 70 70 0 0 1 20 -85 Z" fill="#f4eec8" stroke={TINTA} strokeWidth={10} /></Suelto>
      <Ruido y={660} f={f} amp={34} />
      <Cartel x={540} y={380} s={pop(f, t)} tam={62}>¡TODO EL AÑO!</Cartel>
    </>
  );
});
const NY = plano("dia", [0.35, 0.5, 1.12, 0.5, 0.48, 1.25], ({ f, E }) => (
  <>
    <Suelto x={250} y={1130} s={1}>
      <g stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        {[[-230, 260, 100, "#8a94a8"], [-130, 400, 90, "#a8a090"], [-40, 330, 80, "#7a88a0"], [130, 300, 90, "#a89a88"]].map(([x, h, w, c], i) => <g key={i}><rect x={x as number} y={-(h as number)} width={w as number} height={h as number} fill={c as string} />{Array.from({ length: 10 }, (_, k) => <rect key={k} x={(x as number) + 16 + (k % 2) * 34} y={-(h as number) + 24 + Math.floor(k / 2) * 46} width={18} height={24} fill="#ffe9a0" strokeWidth={3} />)}</g>)}
        <path d="M 40 0 V -440 H 60 V -500 H 78 V -590 H 86 V -500 H 104 V -440 H 124 V 0 Z" fill="#c0c8d4" />
      </g>
    </Suelto>
    <Ondas x={760} y={960} f={f} ang={-4} />
    <Antena x={820} y={960} s={0.72} ang={-6} />
    <Cartel x={540} y={390} s={pop(f, E("York"))} tam={62}>¿ES LA CIUDAD?</Cartel>
  </>
));
const Todas = plano("colina", [0.5, 0.55, 1.12, 0.5, 0.5, 1.28], ({ f, E }) => {
  const n = E("no cambia");
  return (
    <>
      <Antena x={540} y={920} s={0.95} ang={-10 + suave(f, 0, 50) * 210} />
      <Ruido y={480} f={f} amp={60} />
      <Cartel x={540} y={340} s={pop(f, n - 2)} fondo={ROJO} color="#fff" tam={66}>¡SIGUE IGUAL!</Cartel>
    </>
  );
});
const Miran = plano("interior", [0.5, 0.5, 1.1, 0.5, 0.52, 1.3], ({ f, E }) => {
  const k = suave(f, 2, 16, Easing.out(Easing.back(1.4)));
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${540 + Math.sin(f / 9) * 180}px 640px, rgba(255,240,170,0.35), rgba(10,8,20,0.72) 46%)` }} />
      <Muneco id="p4" x={300} y={2260 - k * 600} escala={1.75} personaje={PENZIAS} pose={{ cara: f > E("antena", 1) - 4 ? "susto" : "normal", mira: 0.4 }} luz={LUZ_INTERIOR} />
      <Muneco id="w4" x={800} y={2300 - k * 600} escala={1.75} personaje={WILSON} pose={{ cara: f > E("antena", 1) ? "susto" : "normal", mira: -0.4 }} luz={LUZ_INTERIOR} />
      <TextoEscena x={540} y={440} tam={200 * pop(f, E("dentro")) + 1} color="#fff" giro={-6}>¿?</TextoEscena>
    </>
  );
}, { desenfoque: 3 });
const Dos = plano("interior", [0.5, 0.55, 1.2, 0.5, 0.58, 1.38], ({ f }) => (
  <>
    <Paloma x={290} y={950} s={1.4} f={f} />
    <Paloma x={810} y={1010} s={1.28} f={f + 7} voltear color="#b8a8a0" />
    <TextoEscena x={540} y={440} tam={106 * pop(f, 3) + 1} color="#f2d040" giro={-4}>¡DOS PALOMAS!</TextoEscena>
  </>
), { desenfoque: 3 });
const Paredes = plano("interior", [0.4, 0.45, 1.15, 0.6, 0.5, 1.35], ({ f, E }) => {
  const c = E("caca", 1);
  return (
    <>
      {[[180, 420], [860, 360], [520, 610], [250, 830], [880, 790], [560, 980], [130, 1130], [930, 1110], [400, 340], [700, 1180], [690, 460], [390, 1140]].map(([x, y], i) => <Plasta key={i} x={x} y={y} s={pop(f, i * 2.6) * (0.75 + (i % 3) * 0.3)} giro={(i * 37) % 30 - 15} />)}
      <TextoEscena x={540} y={760} tam={220 * pop(f, c) + 1} color={ROJO} giro={-7}>¡PUAJ!</TextoEscena>
    </>
  );
}, { desenfoque: 2 });
const Misterio = plano("dia", [0.5, 0.5, 1.3, 0.5, 0.52, 1.45], ({ f, E, dur }) => (
  <>
    <Halo x={540} y={860} r={460} semilla={3} color="255,230,140" />
    <Cara id="p5" f={f} dur={dur} p={PENZIAS} pose={{ cara: "feliz", parpadeo: 5, manoA: { x: -140, y: -380 }, manoB: { x: 140, y: -380 } }} />
    <Cartel x={540} y={350} s={pop(f, E("resuelto") - 4)} fondo="#2a8a3a" color="#fff" tam={64}>¡RESUELTO!</Cartel>
  </>
), { desenfoque: 7 });
const Envian = plano("dia", [0.4, 0.62, 1.15, 0.6, 0.62, 1.2], ({ f, E }) => {
  const x = 420 + Math.pow(Math.max(0, f - 8), 1.9) * 0.9;
  return (
    <Suelto x={x} y={1010 + Math.sin(f) * 4} s={1.15}>
      <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
        <rect x={-190} y={-130} width={380} height={240} rx={8} fill="#d8a868" /><path d="M -190 -20 H 190" stroke="#b88848" strokeWidth={26} /><rect x={-190} y={-130} width={380} height={240} rx={8} fill="none" />
        <circle cx={-90} cy={-68} r={36} fill="#3a2a20" /><circle cx={90} cy={-68} r={36} fill="#3a2a20" />
        {[-90, 90].map((c) => <g key={c}><circle cx={c} cy={-68} r={14} fill="#fff" strokeWidth={4} /><circle cx={c + 3} cy={-67} r={5} fill={TINTA} stroke="none" /></g>)}
        <circle cx={-110} cy={140} r={38} fill="#3a3a3a" /><circle cx={110} cy={140} r={38} fill="#3a3a3a" />
      </g>
      <text x={0} y={64} fontFamily="Montserrat" fontWeight={900} fontSize={54} fill={ROJO} textAnchor="middle">MUY LEJOS</text>
      <TextoLejos t={pop(f, E("lejos"))} />
    </Suelto>
  );
});
const TextoLejos: React.FC<{ t: number }> = ({ t }) => <text x={0} y={-190} fontFamily="Montserrat" fontWeight={900} fontSize={90 * t + 1} fill="#fff" stroke={TINTA} strokeWidth={14} paintOrder="stroke" textAnchor="middle">¡ADIÓS!</text>;
const Vuelven = plano("dia", [0.6, 0.45, 1.15, 0.45, 0.4, 1.25], ({ f, E, dur }) => {
  const t = suave(f, 0, dur - 8, Easing.out(Easing.quad));
  return (
    <>
      <Antena x={640} y={990} s={0.9} ang={12} />
      <Paloma x={-150 + t * 470} y={480 + t * 260} s={1.15} f={f} vuela />
      <Paloma x={-330 + t * 990} y={380 + t * 180} s={0.95} f={f + 3} vuela color="#b8a8a0" />
      <Cartel x={540} y={360} s={pop(f, E("vuelven") - 3)} fondo={ROJO} color="#fff" tam={60}>¡YA ESTAMOS AQUÍ!</Cartel>
    </>
  );
});
const Friegan = plano("interior", [0.42, 0.6, 1.12, 0.57, 0.6, 1.25], ({ f, E }) => {
  const n = E("Nobel");
  const l = Math.max(0, 1 - Math.max(0, f - 40) / 60);
  return (
    <>
      {[[150, 560], [540, 640], [930, 540], [360, 820], [750, 850]].map(([x, y], i) => <Plasta key={i} x={x} y={y} s={(0.6 + (i % 2) * 0.2) * l + 0.01} giro={i * 11 - 20} />)}
      <Muneco id="p6" x={300} y={1590} escala={1.35} personaje={PENZIAS} pose={{ cara: "enfadado", gota: 0.6, manoB: { x: 130 + Math.sin(f / 2) * 40, y: -420 + Math.cos(f / 2) * 24 }, enMano: Cepillo, parpadeo: 5 }} luz={LUZ_INTERIOR} />
      <Muneco id="w6" x={790} y={1590} escala={1.35} voltear personaje={WILSON} pose={{ cara: "triste", gota: 0.5, manoB: { x: 130 + Math.cos(f / 2) * 40, y: -420 + Math.sin(f / 2) * 24 }, enMano: Cepillo, parpadeo: 9 }} luz={LUZ_INTERIOR} />
      {Array.from({ length: 12 }, (_, i) => <Suelto key={i} x={340 + ((i * 83) % 420)} y={1000 - ((f * 3 + i * 47) % 420)} s={1}><circle r={14 + (i % 4) * 7} fill="rgba(220,245,255,0.75)" stroke={TINTA} strokeWidth={4} /></Suelto>)}
      <Cartel x={540} y={360} s={pop(f, n - 8)} fondo="#e8b020" tam={56}>FUTUROS PREMIOS NOBEL</Cartel>
    </>
  );
}, { desenfoque: 2 });
const Encienden = plano("control", [0.5, 0.45, 1.3, 0.5, 0.42, 1.55], ({ f, E }) => {
  const a = E("antena", 2);
  const g = -45 + suave(f, a - 4, a + 3) * 90;
  return (
    <>
      <Suelto x={540} y={860} s={1.2}>
        <g stroke={TINTA} strokeWidth={11} strokeLinejoin="round"><rect x={-210} y={-250} width={420} height={470} rx={26} fill="#9aa8b0" /><rect x={-46} y={-130} width={92} height={260} rx={40} fill="#3a4248" /><g transform={`rotate(${-g} 0 0)`}><line x1={0} y1={0} x2={150} y2={0} strokeWidth={48} strokeLinecap="round" /><line x1={0} y1={0} x2={150} y2={0} stroke="#d8dee2" strokeWidth={26} strokeLinecap="round" /><circle cx={165} cy={0} r={40} fill={ROJO} /></g><circle cx={-130} cy={-170} r={32} fill={f >= a ? "#6af26a" : "#4a5a4a"} /></g>
      </Suelto>
      {f >= a && <Halo x={384} y={656} r={170} semilla={2} color="120,255,120" />}
      <TextoEscena x={540} y={400} tam={150 * pop(f, a) + 1} color="#fff" giro={-4}>¡CLAC!</TextoEscena>
    </>
  );
}, { desenfoque: 8 });
const SigueAhi = plano("control", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => (
  <>
    <Ruido y={600} f={f} amp={95} />
    <Cara id="p7" f={f} dur={dur} p={PENZIAS} pose={{ cara: "susto", salto: Math.max(0, 1 - f / 8), parpadeo: 5, manoA: { x: -120, y: -330 }, manoB: { x: 120, y: -330 } }} luz={LUZ_INTERIOR} />
    <Sss f={f} t={pop(f, E("zumbido", 1))} y={360} tam={160} />
  </>
), { desenfoque: 7 });
const Nadie = plano("espacio", [0.5, 0.5, 1.3, 0.5, 0.5, 1.45], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Cara id="w7" f={f} dur={dur} p={WILSON} pose={{ cara: f >= a ? "susto" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} luz={LUZ_NOCHE} />
    </>
  );
}, { bloom: 0.7 });
const Princeton = plano("control", [0.55, 0.6, 1.15, 0.45, 0.6, 1.28], ({ f, E, pro }) => (
  <>
    <Suelto x={540} y={650} s={1}><rect x={-400} y={-190} width={800} height={400} rx={12} fill="#2c4a3e" stroke="#7a5230" strokeWidth={24} /><text x={0} y={-40} fontFamily="Caveat" fontWeight={700} fontSize={96} fill="#f5f2ea" textAnchor="middle">Big Bang → ¿eco?</text><text x={0} y={90} fontFamily="Caveat" fontWeight={700} fontSize={90} fill="#f2d040" textAnchor="middle">buscar: SSSHHH</text></Suelto>
    {M("d1", pro, 0.35, 0.95, D_S, 0.32, DICKE, { cara: "chulo", manoB: { x: 120, y: -400 }, parpadeo: 5 }, LUZ_INTERIOR)}
    {M("a1", pro, 0.68, 0.95, D_S, 0.32, AYUDA, { cara: "normal", mira: 0.5, manoB: { x: 100, y: -270 }, parpadeo: 9 }, LUZ_INTERIOR, true)}
    <Cartel x={540} y={350} s={pop(f, E("Princeton"))} fondo="#e87a20" color="#fff" tam={66}>PRINCETON</Cartel>
  </>
));
const Telefono = plano("control", [0.5, 0.6, 1.3, 0.5, 0.6, 1.5], ({ f }) => {
  const v = Math.sin(f * 2.4) * (Math.floor(f / 11) % 2 ? 1 : 7);
  return (
    <>
      <Suelto x={540 + v} y={900} s={1.5} giro={v}>
        <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round"><path d="M -170 130 Q -160 -20 -70 -40 H 70 Q 160 -20 170 130 Z" fill={ROJO} /><circle cx={0} cy={50} r={62} fill="#f2ead8" />{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.6) * 42} cy={50 + Math.sin(i * 0.6) * 42} r={8} fill={TINTA} stroke="none" />)}<g transform={`translate(0 ${-Math.abs(v)})`}><path d="M -190 -60 Q -190 -130 0 -130 Q 190 -130 190 -60 L 110 -50 Q 110 -84 0 -84 Q -110 -84 -110 -50 Z" fill="#c0141c" /></g></g>
      </Suelto>
      <TextoEscena x={540} y={440} tam={150 * pop(f, 3) + 1} color="#f2d040" giro={-6 + v}>¡RIIING!</TextoEscena>
    </>
  );
}, { desenfoque: 7 });
const Jefe = plano("control", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => (
  <>
    <Cara id="d2" f={f} dur={dur} p={DICKE} pose={{ cara: "triste", habla: true, gota: Math.min(1, f / 40), parpadeo: 5 }} luz={LUZ_INTERIOR} />
    <Cartel x={540} y={350} s={pop(f, E("chicos"))} fondo="#fff" tam={52}>«CHICOS, SE NOS HAN<br />ADELANTADO»</Cartel>
  </>
), { desenfoque: 7, tinte: "rgba(20,20,60,0.2)" });
const NoSuciedad = plano("interior", [0.5, 0.5, 1.25, 0.5, 0.5, 1.4], ({ f, E }) => {
  const t = pop(f, E("suciedad"));
  return (
    <>
      <Plasta x={540} y={860} s={2.3} />
      <Suelto x={540} y={880} s={t}><g stroke={TINTA} strokeWidth={76} strokeLinecap="round"><path d="M -230 -230 L 230 230 M 230 -230 L -230 230" /><path d="M -230 -230 L 230 230 M 230 -230 L -230 230" stroke={ROJO} strokeWidth={52} /></g></Suelto>
    </>
  );
}, { desenfoque: 6 });
const LuzAntigua = plano("espacio", [0.5, 0.5, 1.1, 0.5, 0.5, 1.5], ({ f, E }) => {
  const u = E("universo");
  return (
    <>
      <Halo x={540} y={860} r={180 + f * 11} semilla={2} color="255,236,170" />
      <Halo x={540} y={860} r={120 + f * 5} semilla={7} color="255,255,235" />
      <LineasVelocidad cx={540} cy={860} t={Math.min(0.98, f / 50)} n={40} />
      <TextoEscena x={540} y={400} tam={104 * pop(f, E("antigua") - 6) + 1} color="#fff" giro={-3}>LA LUZ MÁS</TextoEscena>
      <TextoEscena x={540} y={530} tam={146 * pop(f, E("antigua")) + 1} color="#f2d040" giro={-3}>ANTIGUA</TextoEscena>
      <Pow x={540} y={860} t={(f - u) / 16} tam={600} />
    </>
  );
}, { bloom: 0.9 });
const Viajo = plano("espacio", [0.35, 0.4, 1.2, 0.65, 0.55, 1.35], ({ f, E, dur }) => {
  const x = 120 + suave(f, 0, dur, lineal) * 640;
  const m = E("trece");
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={x - 420 + i * 30} y1={880 + (i - 2) * 24} x2={x - 40} y2={880 + (i - 2) * 9} stroke="#ffe9a0" strokeWidth={9} strokeLinecap="round" opacity={0.7} />)}</svg>
      <Halo x={x} y={880} r={210} semilla={3} color="255,240,170" />
      <Suelto x={x} y={880} s={1}><circle r={46} fill="#fff6d0" stroke="#f2c030" strokeWidth={12} /></Suelto>
      <Tierra x={970} y={980} r={90} />
      <TextoEscena x={540} y={400} tam={170 * pop(f, m) + 1} color="#f2d040" giro={-3}>+13.000</TextoEscena>
      <Cartel x={540} y={560} s={pop(f, m + 12)} tam={52} giro={2}>MILLONES DE AÑOS</Cartel>
    </>
  );
});
const Estira = plano("espacio", [0.6, 0.45, 1.25, 0.4, 0.5, 1.35], ({ f, E }) => {
  const e = suave(f, E("estiró") - 4, E("microondas") + 6);
  const largo = 46 + e * 420;
  const col = `rgb(${255},${Math.round(236 - 130 * e)},${Math.round(120 - 40 * e)})`;
  const pts = Array.from({ length: 200 }, (_, i) => `${i * 5.6 - 10},${860 + Math.sin((i * 5.6 - f * 9) * ((2 * Math.PI) / largo)) * 150}`).join(" ");
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}><polyline points={pts} fill="none" stroke={TINTA} strokeWidth={34} strokeLinejoin="round" /><polyline points={pts} fill="none" stroke={col} strokeWidth={18} strokeLinejoin="round" /></svg>
      <Cartel x={540} y={400} s={pop(f, 4) * (f < E("microondas") ? 1 : 0)} fondo="#fff6d0" tam={66}>LUZ</Cartel>
      <Cartel x={540} y={400} s={pop(f, E("microondas"))} fondo={ROJO} color="#fff" tam={70}>¡MICROONDAS!</Cartel>
    </>
  );
}, { desenfoque: 3 });
const DeTodas = plano("espacio", [0.5, 0.5, 1.12, 0.5, 0.5, 1.4], ({ f, E }) => (
  <>
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const t = ((f * 1.3 + i * 11) % 44) / 44; const d = 820 - t * 600; return <Suelto key={i} x={540 + Math.cos(a) * d} y={860 + Math.sin(a) * d} s={1} giro={(a * 180) / Math.PI}><path d="M 60 -34 Q 26 0 60 34 M 100 -46 Q 56 0 100 46" fill="none" stroke="#f2a040" strokeWidth={14} strokeLinecap="round" opacity={Math.sin(Math.PI * Math.min(1, t + 0.05))} /></Suelto>; })}
    <Tierra x={540} y={860} r={170} />
    <Cartel x={540} y={370} s={pop(f, E("partes", 1))} tam={62}>DE TODAS PARTES</Cartel>
  </>
));

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys163",
    fondos: ["dia", "colina", "control", "interior", "espacio"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerFregar(false), empieza: null, entrada: "nada" },
      { C: Parecia, empieza: "parecía", entrada: "barrido" },
      { C: EEUU, empieza: "Estados", entrada: "barrido" },
      { C: Nombres, empieza: "Arno", entrada: "barrido" },
      { C: Gigante, empieza: "tienen", entrada: "barrido" },
      { C: Escuchar, empieza: "Quieren", entrada: "barrido" },
      { C: Zumbido, empieza: "pero solo", entrada: "barrido" },
      { C: DiaNoche, empieza: "De día", entrada: "barrido" },
      { C: NY, empieza: "Apuntan", entrada: "barrido" },
      { C: Todas, empieza: "apuntan a todas", entrada: "barrido" },
      { C: Miran, empieza: "Hasta que", entrada: "barrido" },
      { C: Dos, empieza: "Dos", entrada: "barrido" },
      { C: Paredes, empieza: "Y las paredes", entrada: "fundido" },
      { C: Misterio, empieza: "Misterio", entrada: "barrido" },
      { C: Envian, empieza: "Las envían", entrada: "barrido" },
      { C: Vuelven, empieza: "y las palomas", entrada: "barrido" },
      { C: Friegan, empieza: "Así que", entrada: "barrido" },
      { C: Encienden, empieza: "Encienden", entrada: "barrido" },
      { C: SigueAhi, empieza: "y el zumbido", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Princeton, empieza: "En Princeton", entrada: "barrido" },
      { C: Telefono, empieza: "Suena", entrada: "barrido" },
      { C: Jefe, empieza: "y su jefe", entrada: "barrido" },
      { C: NoSuciedad, empieza: "No era", entrada: "barrido" },
      { C: LuzAntigua, empieza: "Era la luz", entrada: "fundido" },
      { C: Viajo, empieza: "Viajó", entrada: "barrido" },
      { C: Estira, empieza: "y se", entrada: "fundido" },
      { C: DeTodas, empieza: "Y llega", entrada: "barrido" },
      { C: hacerFregar(true), empieza: "Tú habrías", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "chapuzon.wav", en: "caca", vol: 0.6 },
      { archivo: "pop.wav", en: "sesenta" },
      { archivo: "pop.wav", en: "Penzias" },
      { archivo: "pop.wav", en: "Wilson" },
      { archivo: "golpe.wav", en: "gigante" },
      { archivo: "ding.wav", en: "cielo" },
      { archivo: "tok.wav", en: "zumbido" },
      { archivo: "tictac.wav", en: "De día", corta: 48 },
      { archivo: "claxon.wav", en: "York", vol: 0.4 },
      { archivo: "tok.wav", en: "no cambia" },
      { archivo: "paso_1.wav", en: "miran" },
      { archivo: "golpe.wav", en: "Dos" },
      { archivo: "pop.wav", en: "paredes" },
      { archivo: "chapuzon.wav", en: "caca", vez: 1, vol: 0.5 },
      { archivo: "aplausos.wav", en: "Misterio", vol: 0.35, corta: 36 },
      { archivo: "whoosh2.wav", en: "lejos" },
      { archivo: "ding.wav", en: "vuelven" },
      { archivo: "tok.wav", en: "Nobel" },
      { archivo: "tok.wav", en: "fregar" },
      { archivo: "golpe.wav", en: "Encienden", retraso: 0.9 },
      { archivo: "impacto.wav", en: "sigue", vol: 0.5 },
      { archivo: "impacto.wav", en: "nadie", vol: 0.5 },
      { archivo: "pop.wav", en: "Princeton" },
      { archivo: "despertador.wav", en: "Suena", vol: 0.5, corta: 24 },
      { archivo: "tok.wav", en: "chicos" },
      { archivo: "golpe.wav", en: "suciedad" },
      { archivo: "impacto.wav", en: "Era la luz", vol: 0.7 },
      { archivo: "whoosh2.wav", en: "Viajó" },
      { archivo: "pop.wav", en: "trece" },
      { archivo: "ding.wav", en: "microondas" },
      { archivo: "pop.wav", en: "partes", vez: 1 },
    ],
  },
  PENZIAS,
  { bucle: "Tú habrías" },
);
