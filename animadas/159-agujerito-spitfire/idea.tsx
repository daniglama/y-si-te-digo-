// Short 159 · El agujerito que salvó a los Spitfire (Beatrice Shilling, RAE restrictor, 1941). Fuentes: Univ. of Manchester; Physics Today; The Engineer.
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


const D_BASE = 0.8;
const D_TAL = 0.8;
const SHILLING: Personaje = { ropa: "#8a5a2a", ropaOscura: "#6a4420", botones: "#e8d8b0", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#5a3420", moño: true, zapatos: "#2a1a10", fijo: true };
const PILOTO: Personaje = { ropa: "#4a5a78", ropaOscura: "#38465e", botones: "#e8d060", bufanda: "#f2ead0", sombrero: "gorra", colorSombrero: "#3a4a68", pelo: "#3a2818", zapatos: "#1a1a1a", fijo: true };
const MECANICO: Personaje = { ropa: "#5a6a4a", ropaOscura: "#465438", botones: "#c8c8a8", bufanda: null, sombrero: "gorra", colorSombrero: "#3a4630", pelo: "#a86a30", zapatos: "#1a1a1a", fijo: true };
const MECANICO2: Personaje = { ropa: "#6a5a4a", ropaOscura: "#54463a", botones: "#c8c8a8", bufanda: "#a83a30", sombrero: "gorra", colorSombrero: "#4a3a2a", pelo: "#2a2018", bigote: "#2a2018", zapatos: "#1a1a1a", fijo: true };

/** Caza de perfil mirando a la derecha. giro > 0 = pica. */
const Caza: React.FC<{ x: number; y: number; s: number; giro?: number; color?: string; panza?: string; escarapela?: boolean; helice?: number; humo?: number; voltear?: boolean }> = ({ x, y, s, giro = 0, color = "#5a7048", panza = "#c8d8d8", escarapela = true, helice = 0, humo = 0, voltear = false }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${voltear ? -s : s} ${s}) rotate(${giro})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      {humo > 0 && Array.from({ length: 6 }, (_, i) => <circle key={i} cx={140 - i * 95 - ((humo * 7) % 95)} cy={-70 - i * 16} r={26 + i * 12} fill="#3a3a3a" stroke="none" opacity={0.6 - i * 0.09} />)}
      <path d="M -300 -30 L -370 -130 L -310 -140 L -230 -45 Z" fill={color} />
      <path d="M -340 -10 Q -200 -62 -60 -66 L 200 -62 Q 290 -50 300 0 Q 290 44 200 52 L -40 52 Q -220 30 -340 -10 Z" fill={color} />
      <path d="M -320 -4 Q -160 20 0 22 L 296 14 Q 280 46 200 52 L -40 52 Q -220 30 -320 -4 Z" fill={panza} strokeWidth={5} />
      <path d="M -60 -66 Q -30 -122 30 -122 Q 80 -120 110 -64 Z" fill="#bfe6f2" />
      <path d="M 10 -120 L 14 -66" strokeWidth={5} fill="none" />
      <path d="M -110 26 Q 0 6 110 26 L 60 74 Q -40 92 -130 66 Z" fill={color} />
      <path d="M -340 -20 L -390 -34 L -380 -4 L -320 -2 Z" fill={color} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={150 + i * 30} y1={-34} x2={166 + i * 30} y2={-34} strokeWidth={9} />)}
      {escarapela && <g strokeWidth={4}><circle cx={-150} cy={-14} r={32} fill="#2a4a8a" /><circle cx={-150} cy={-14} r={20} fill="#f2f2f2" stroke="none" /><circle cx={-150} cy={-14} r={10} fill="#c82a2a" stroke="none" /></g>}
      <path d="M 298 -26 Q 350 -20 356 0 Q 350 20 298 26 Z" fill="#d8b040" />
      {helice > 0 ? <ellipse cx={322} cy={0} rx={16} ry={150} fill={`rgba(230,230,230,${0.35 + 0.15 * Math.sin(helice * 2)})`} strokeWidth={3} /> : <path d="M 314 -10 L 306 -140 Q 324 -156 336 -138 L 328 -10 Z M 314 10 L 306 140 Q 324 156 336 138 L 328 10 Z" fill="#2a2a2a" />}
    </g>
  </svg>
);
const Moto: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
      {[-170, 170].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-85} r={85} fill="#2a2a2a" /><circle cx={cx} cy={-85} r={58} fill="#c8ccd0" />
          {[0, 1, 2].map((i) => { const a = f * 0.7 + (i * Math.PI) / 3; return <line key={i} x1={cx - 56 * Math.cos(a)} y1={-85 - 56 * Math.sin(a)} x2={cx + 56 * Math.cos(a)} y2={-85 + 56 * Math.sin(a)} strokeWidth={5} />; })}
        </g>
      ))}
      <path d="M -170 -85 L -60 -190 L 100 -190 L 20 -80 Z" fill="none" strokeWidth={16} />
      <path d="M 170 -85 L 105 -250" strokeWidth={18} /><path d="M 105 -250 L 70 -290" strokeWidth={16} />
      <rect x={-60} y={-150} width={110} height={90} rx={14} fill="#9aa0a8" />
      <path d="M -70 -215 Q 0 -255 100 -225 L 90 -175 L -60 -175 Z" fill={ROJO} />
      <path d="M -190 -220 Q -130 -245 -70 -215 L -75 -190 L -180 -195 Z" fill="#3a2a20" />
      <path d="M 0 -62 L -260 -50" strokeWidth={16} stroke="#7a8088" />
    </g>
  </Suelto>
);
/** La piececita: arandela de latón con un agujero. */
const Anillo = ({ r, k = 1 }: { r: number; k?: number }) => (
  <g stroke={TINTA} strokeWidth={r * 0.08 + 3}>
    <ellipse cx={r * 0.12 * k} cy={r * 0.12} rx={r} ry={r} fill="#8a6418" />
    <circle cx={0} cy={0} r={r} fill="#e0b040" />
    <circle cx={0} cy={0} r={r * 0.72} fill="none" stroke="#f8e090" strokeWidth={r * 0.06 + 1} />
    <circle cx={0} cy={0} r={r * 0.3} fill="#2a1a10" />
    <path d={`M ${-r * 0.7} ${-r * 0.4} Q ${-r * 0.4} ${-r * 0.8} 0 ${-r * 0.85}`} fill="none" stroke="#fff8d8" strokeWidth={r * 0.08} strokeLinecap="round" />
  </g>
);
const PiezaMano = <g transform="translate(20 -52)"><Anillo r={46} /></g>;
const Llave = <g stroke={TINTA} strokeWidth={5}><rect x={-9} y={-90} width={18} height={90} fill="#a8b0b8" /><path d="M -28 -128 L -28 -96 L 0 -80 L 28 -96 L 28 -128 L 12 -128 L 12 -106 L -12 -106 L -12 -128 Z" fill="#a8b0b8" /></g>;

/** Corte del carburador. nivel 0..1 llenado; techo 0..1 el combustible sube al techo; pieza: aparece la arandela en el tubo. */
const Carburador: React.FC<{ f: number; nivel: number; techo?: number; giro?: number; pieza?: number; chorro?: number }> = ({ f, nivel, techo = 0, giro = 0, pieza = 0, chorro = 1 }) => {
  const ola = (x: number) => Math.sin(x / 60 + f / 4) * 9;
  const h = 420 * nivel;
  const pts = Array.from({ length: 13 }, (_, i) => 290 + i * 41.7);
  const abajo = `M 290 1160 ${pts.map((x) => `L ${x} ${1160 - h + ola(x)}`).join(" ")} L 790 1160 Z`;
  const arriba = `M 290 740 ${pts.map((x) => `L ${x} ${740 + h + ola(x)}`).join(" ")} L 790 740 Z`;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
      <g transform={`rotate(${giro} 540 950)`} stroke={TINTA} strokeWidth={12} strokeLinejoin="round">
        <rect x={20} y={1010} width={270} height={110} fill="#8a929c" />
        <rect x={20} y={1032} width={270} height={66} fill="#e8a020" strokeWidth={5} />
        {Array.from({ length: Math.round(6 * chorro) }, (_, i) => { const p = ((f * 9 * (0.5 + chorro / 2) + (i * 250) / Math.max(1, Math.round(6 * chorro))) % 250); return <circle key={i} cx={36 + p} cy={1065 + (i % 2 ? 12 : -12)} r={10} fill="#fff0b0" stroke="none" />; })}
        <rect x={290} y={740} width={500} height={420} rx={12} fill="#d8dce0" />
        <path d={techo > 0.5 ? arriba : abajo} fill="#e8a020" strokeWidth={6} />
        <rect x={480} y={(techo > 0.5 ? 740 + h : 1160 - h) - 30} width={130} height={56} rx={26} fill="#b84030" />
        <rect x={290} y={740} width={500} height={420} rx={12} fill="none" />
        <rect x={790} y={1060} width={270} height={70} fill="#8a929c" />
        {pieza > 0 && <g transform={`translate(262 ${1065 - 260 * (1 - pieza)})`}><rect x={-20} y={-75} width={40} height={52} fill="#e0b040" strokeWidth={8} /><rect x={-20} y={23} width={40} height={52} fill="#e0b040" strokeWidth={8} /></g>}
      </g>
    </svg>
  );
};

// 1 y último: la ingeniera enseña la piececita delante del caza.
const hacerBase = (vuelta: boolean) =>
  plano("base", [0.5, 0.66, 1.1, 0.5, 0.63, 1.2], ({ f, pro }) => {
    const p = pro(0.52, 0.8, 0.6);
    return (
      <>
        <Caza x={p.x} y={p.y - 40} s={(p.px / 1000) * 0.66} />
        {M("s1", pro, 0.5, 0.965, D_BASE, 0.43, SHILLING, { cara: "chulo", manoB: { x: 150, y: -330 }, enMano: PiezaMano, mira: 0.5, parpadeo: 4 }, LUZ_DIA)}
      </>
    );
  }, { vuelta, mano: 0 });

const Cazas = plano("cielo", [0.45, 0.5, 1.1, 0.55, 0.48, 1.25], ({ f, dur }) => {
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Caza x={300 + t * 260} y={640 + Math.sin(f / 7) * 12} s={0.85} helice={f + 1} giro={-6} />
      <Caza x={200 + t * 420} y={940 + Math.sin(f / 6 + 2) * 14} s={1.1} helice={f + 1} giro={-8} />
    </>
  );
});
const Inglaterra = plano("base", [0.35, 0.5, 1.15, 0.6, 0.52, 1.25], ({ f, E, dur }) => (
  <>
    <TextoEscena x={540} y={380} tam={110 * pop(f, E("Inglaterra")) + 1} color="#fff" giro={-3}>INGLATERRA</TextoEscena>
    <TextoEscena x={540} y={570} tam={180 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={2}>1940</TextoEscena>
    <Caza x={-300 + suave(f, 0, dur, lineal) * 1500} y={860} s={0.6} helice={f + 1} giro={-5} />
  </>
));
const Fallo = plano("cielo", [0.4, 0.45, 1.15, 0.6, 0.5, 1.28], ({ f, E }) => {
  const a = E("fallo");
  return (
    <>
      <Caza x={520 + (f >= a ? Math.sin(f * 1.6) * 8 : 0)} y={860 + Math.sin(f / 7) * 16} s={1.25} helice={f + 1} humo={f >= a ? f - a + 1 : 0} />
      <Cartel x={540} y={330} s={pop(f, E("Spitfire"))} tam={64}>SPITFIRE</Cartel>
      <Cartel x={540} y={500} s={pop(f, a)} fondo={ROJO} color="#fff" tam={52} giro={3}>¡FALLO TERRIBLE!</Cartel>
    </>
  );
});
const Corta = plano("cielo", [0.5, 0.4, 1.2, 0.5, 0.6, 1.35], ({ f, E }) => {
  const m = E("morro");
  const c = E("corta");
  return (
    <>
      <Caza x={500 + suave(f, m, m + 30) * 60} y={800 + suave(f, m, m + 40) * 130} s={1.2} giro={suave(f, m, m + 18) * 38} helice={f < c ? f + 1 : 0} humo={f >= c ? f - c + 1 : 0} />
      <TextoEscena x={540} y={400} tam={150 * pop(f, c) + 1} color={ROJO} giro={-6}>¡CLONC!</TextoEscena>
    </>
  );
});
const Picado = plano("cielo", [0.6, 0.4, 1.15, 0.45, 0.62, 1.35], ({ f, E, dur }) => {
  const p = E("caen");
  const t = suave(f, p, dur, Easing.in(Easing.quad));
  return (
    <>
      <Caza x={250} y={620 + Math.sin(f / 6) * 12} s={0.8} helice={f + 1} giro={-2} />
      <Caza x={730 + t * 200} y={780 + t * 700} s={0.95} giro={suave(f, p, p + 12) * 50} color="#8a9096" panza="#b8c4d0" escarapela={false} helice={f + 1} />
      <Cartel x={540} y={340} s={pop(f, E("alemanes"))} tam={48}>EL ENEMIGO LO SABE</Cartel>
    </>
  );
});
const Escapan = plano("cielo", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, dur }) => (
  <>
    {primerPlano("p1", f, dur, PILOTO, { cara: "enfadado", gota: 0.9, parpadeo: 2, mira: 0.7 }, LUZ_DIA)}
    <TextoEscena x={540} y={360} tam={110 * pop(f, 2) + 1} color={ROJO} giro={-4}>¡SE ESCAPA!</TextoEscena>
  </>
), { desenfoque: 7 });
const Ingeniera = plano("taller", [0.45, 0.62, 1.15, 0.55, 0.62, 1.3], ({ f, E, pro }) => (
  <>
    {M("s2", pro, 0.5, 0.95, D_TAL, 0.36, SHILLING, { cara: "chulo", manoB: { x: 150, y: -300 + Math.sin(f / 4) * 20 }, enMano: Llave, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={350} s={pop(f, E("ingeniera"))} tam={62}>INGENIERA</Cartel>
    <Cartel x={540} y={510} s={pop(f, E("moto"))} fondo={ROJO} color="#fff" tam={50} giro={3}>¡Y PILOTO DE MOTOS!</Cartel>
  </>
));
const Carrera = plano("circuito", [0.3, 0.62, 1.2, 0.7, 0.62, 1.3], ({ f, E }) => {
  const y = 1230 + Math.sin(f * 1.3) * 5;
  return (
    <>
      <LineasVelocidad cx={540} cy={900} t={(f % 14) / 14} />
      <Muneco id="s3" x={430} y={y - 110} escala={1.0} personaje={SHILLING} pose={{ cara: "feliz", manoB: { x: 165, y: -160 }, manoA: { x: 120, y: -150 }, mira: 0.8 }} luz={LUZ_DIA} />
      <Moto x={480} y={y} s={1.45} f={f} />
      <Cartel x={540} y={340} s={pop(f, E("Beatrice"))} tam={54}>BEATRICE SHILLING</Cartel>
      <TextoEscena x={540} y={510} tam={120 * pop(f, E("sesenta")) + 1} color="#f2d040" giro={-3}>+160 km/h</TextoEscena>
    </>
  );
});
const Circuito2 = plano("circuito", [0.65, 0.55, 1.1, 0.35, 0.58, 1.2], ({ f, E, dur }) => {
  const x = -350 + suave(f, 0, dur, lineal) * 1750;
  const y = 1180 - Math.sin(f / 9) * 14;
  return (
    <>
      <Muneco id="s4" x={x - 25} y={y - 50} escala={0.52} personaje={SHILLING} pose={{ cara: "feliz", manoB: { x: 165, y: -160 }, manoA: { x: 120, y: -150 } }} luz={LUZ_DIA} />
      <Moto x={x} y={y} s={0.75} f={f} />
      <Cartel x={540} y={350} s={pop(f, E("Brooklands"))} tam={54} giro={2}>BROOKLANDS</Cartel>
    </>
  );
});
const Invento = plano("taller", [0.5, 0.55, 1.2, 0.5, 0.55, 1.35], ({ f, E }) => {
  const a = E("piececita");
  return (
    <>
      <Halo x={540} y={860} r={430 * pop(f, a) + 1} semilla={3} color="255,220,120" />
      <Suelto x={540} y={860} s={pop(f, a)} giro={Math.sin(f / 14) * 12}><Anillo r={250} /></Suelto>
      <Cartel x={540} y={350} s={pop(f, E("latón"))} tam={52}>UNA PIEZA DE LATÓN</Cartel>
      <Cartel x={540} y={500} s={pop(f, E("un agujero"))} fondo={ROJO} color="#fff" tam={46} giro={3}>¡CON UN AGUJERO!</Cartel>
    </>
  );
}, { desenfoque: 11, tinte: "rgba(0,0,0,0.25)" });
const YaEsta = plano("taller", [0.55, 0.62, 1.15, 0.45, 0.62, 1.28], ({ f, E, pro }) => (
  <>
    {M("s5", pro, 0.28, 0.91, D_TAL, 0.33, SHILLING, { cara: "chulo", manoB: { x: 150, y: -290 }, enMano: PiezaMano, parpadeo: 5 }, LUZ_INTERIOR)}
    {M("m1", pro, 0.76, 0.91, D_TAL, 0.33, MECANICO, { cara: "susto", mira: 0.8, parpadeo: 3 }, LUZ_INTERIOR, true)}
    <TextoEscena x={540} y={400} tam={130 * pop(f, E("Nada más")) + 1} color="#fff" giro={-4}>¿Y YA?</TextoEscena>
  </>
));
const Chiste = plano("taller", [0.42, 0.62, 1.2, 0.58, 0.61, 1.32], ({ f, E, pro }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 3 + k)) * 0.07;
  return (
    <>
      {M("m2", pro, 0.3, 0.91, D_TAL, 0.33, MECANICO, { cara: "feliz", arriba: r(0), manoB: { x: 130, y: -200 }, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("m3", pro, 0.68, 0.91, D_TAL, 0.33, MECANICO2, { cara: "feliz", arriba: r(1.3), manoA: { x: -130, y: -210 }, parpadeo: 6 }, LUZ_INTERIOR, true)}
      <TextoEscena x={270} y={430 + Math.sin(f / 3) * 10} tam={90 * pop(f, E("chiste")) + 1} color="#f2d040" giro={-10}>¡JA, JA!</TextoEscena>
      <TextoEscena x={790} y={390 - Math.sin(f / 3) * 10} tam={90 * pop(f, E("mote")) + 1} color="#f2d040" giro={9}>¡JA, JA!</TextoEscena>
    </>
  );
});
const Eso = plano("taller", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => (
  <>
    {primerPlano("m4", f, dur, MECANICO2, { cara: "chulo", habla: true, parpadeo: 5, mira: -0.4 }, LUZ_INTERIOR)}
    <Cartel x={540} y={340} s={pop(f, E("Eso"))} tam={64}>¿ESO?</Cartel>
  </>
), { desenfoque: 8 });
const Bases = plano("base", [0.35, 0.64, 1.12, 0.62, 0.64, 1.25], ({ f, E, pro }) => {
  const a = pro(0.35, 0.79, 0.55);
  const b = pro(0.85, 0.77, 0.5);
  const n = Math.max(0, Math.floor((f - E("caza por")) / 4) + 1);
  return (
    <>
      <Caza x={a.x} y={a.y} s={(a.px / 1000) * 0.5} /><Caza x={b.x} y={b.y} s={(b.px / 1000) * 0.45} />
      {M("s6", pro, 0.3 + suave(f, 0, 100, lineal) * 0.25, 0.965, D_BASE, 0.42, SHILLING, { cara: "normal", andar: f / 3, manoB: { x: 130, y: -260 }, enMano: PiezaMano }, LUZ_DIA)}
      <Cartel x={540} y={340} s={pop(f, E("base en"))} tam={54}>DE BASE EN BASE</Cartel>
      {n > 0 && <TextoEscena x={540} y={510} tam={90} color="#8ae070" giro={-2}>¡LISTO! x{Math.min(n, 9)}</TextoEscena>}
    </>
  );
});
const Prueba = plano("cielo", [0.5, 0.35, 1.15, 0.5, 0.65, 1.4], ({ f, E }) => {
  const p = E("lanza");
  const g = suave(f, p, p + 16);
  return (
    <>
      <LineasVelocidad cx={600} cy={1000} t={f >= p ? ((f - p) % 14) / 14 : 0} />
      <Caza x={470 + g * 90} y={720 + g * 200 + Math.sin(f / 3) * 6} s={1.2} giro={g * 48} helice={f + 1} />
    </>
  );
});
const Ruge = plano("cielo", [0.55, 0.6, 1.25, 0.45, 0.4, 1.35], ({ f, E }) => {
  const r = E("rugiendo");
  return (
    <>
      <Halo x={560} y={860} r={420 * pop(f, r) + 1} semilla={5} color="255,240,160" />
      <Caza x={540 + Math.sin(f * 1.9) * 5} y={870} s={1.35} giro={12 - suave(f, 0, 30) * 26} helice={f + 1} />
      <TextoEscena x={540} y={400} tam={150 * pop(f, r) + 1} color="#8ae070" giro={-5}>¡BRRRUM!</TextoEscena>
    </>
  );
});
const Nadie = plano("taller", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("s7", f, dur, SHILLING, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }, LUZ_INTERIOR)}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const Peor = plano("taller", [0.5, 0.55, 1.15, 0.5, 0.55, 1.22], ({ f, E }) => {
  const s = E("sino");
  return (
    <>
      <Carburador f={f} nivel={0.15 + suave(f, s, s + 40) * 0.8} chorro={f < s ? 0.35 : 1} />
      <Cartel x={540} y={350} s={pop(f, E("sin gasolina"))} tam={48}>¿SIN GASOLINA?</Cartel>
      <Cartel x={540} y={510} s={pop(f, E("demasiada"))} fondo={ROJO} color="#fff" tam={56} giro={3}>¡DEMASIADA!</Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.35)" });
const Inunda = plano("cielo", [0.5, 0.5, 1.15, 0.5, 0.55, 1.25], ({ f, E }) => {
  const c = E("carburador");
  return (
    <>
      <Carburador f={f} nivel={0.35 + suave(f, c, E("inundaba") + 10) * 0.6} techo={1} giro={suave(f, 0, 14) * 14} />
      <Cartel x={540} y={350} s={pop(f, c)} tam={54}>CARBURADOR</Cartel>
      <TextoEscena x={540} y={520} tam={100 * pop(f, E("inundaba")) + 1} color={ROJO} giro={-4}>¡GLU, GLU!</TextoEscena>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.35)" });
const Medida = plano("taller", [0.5, 0.55, 1.15, 0.5, 0.55, 1.22], ({ f, E }) => {
  const j = E("justo");
  return (
    <>
      <Suelto x={540} y={860} s={1.0}><Anillo r={260} /></Suelto>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <g stroke={ROJO} strokeWidth={14} strokeLinecap="round" opacity={suave(f, E("medía"), E("medía") + 6)}>
          <line x1={462} y1={860} x2={618} y2={860} /><line x1={462} y1={830} x2={462} y2={890} /><line x1={618} y1={830} x2={618} y2={890} />
        </g>
      </svg>
      <Cartel x={540} y={350} s={pop(f, j)} fondo="#2a8a3a" color="#fff" tam={64}>¡LO JUSTO!</Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.3)" });
const Pasa = plano("taller", [0.5, 0.55, 1.22, 0.5, 0.55, 1.15], ({ f, E }) => (
  <>
    <Carburador f={f} nivel={0.42} pieza={suave(f, 0, 10)} chorro={0.35} />
    <Cartel x={540} y={350} s={pop(f, E("dejaba"))} tam={48}>PASA SOLO LO QUE</Cartel>
    <Cartel x={540} y={500} s={pop(f, E("quemar"))} fondo="#2a8a3a" color="#fff" tam={48} giro={2}>EL MOTOR QUEMA</Cartel>
  </>
), { desenfoque: 12, tinte: "rgba(0,0,0,0.35)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys159",
    fondos: ["base", "cielo", "taller", "circuito"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerBase(false), empieza: null, entrada: "nada" },
      { C: Cazas, empieza: "salvó", entrada: "barrido" },
      { C: Inglaterra, empieza: "Inglaterra", entrada: "barrido" },
      { C: Fallo, empieza: "Los Spitfire", entrada: "barrido" },
      { C: Corta, empieza: "Si bajan", entrada: "fundido" },
      { C: Picado, empieza: "Los pilotos", entrada: "barrido" },
      { C: Escapan, empieza: "y se escapan", entrada: "barrido" },
      { C: Ingeniera, empieza: "La solución", entrada: "barrido" },
      { C: Carrera, empieza: "Beatrice", entrada: "barrido" },
      { C: Circuito2, empieza: "en el circuito", entrada: "barrido" },
      { C: Invento, empieza: "Su invento", entrada: "barrido" },
      { C: YaEsta, empieza: "Ya está", entrada: "barrido" },
      { C: Chiste, empieza: "Suena", entrada: "fundido" },
      { C: Eso, empieza: "Eso va", entrada: "barrido" },
      { C: Bases, empieza: "Pero su", entrada: "barrido" },
      { C: Prueba, empieza: "Un piloto", entrada: "barrido" },
      { C: Ruge, empieza: "y el motor", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Peor, empieza: "Lo peor", entrada: "barrido" },
      { C: Inunda, empieza: "Al picar", entrada: "barrido" },
      { C: Medida, empieza: "El agujero", entrada: "barrido" },
      { C: Pasa, empieza: "dejaba", entrada: "fundido" },
      { C: hacerBase(true), empieza: "Tú te", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "salvó" },
      { archivo: "pop.wav", en: "Inglaterra" },
      { archivo: "tok.wav", en: "fallo" },
      { archivo: "whoosh2.wav", en: "bajan" },
      { archivo: "golpe.wav", en: "corta" },
      { archivo: "whoosh.wav", en: "caen" },
      { archivo: "tok.wav", en: "escapan" },
      { archivo: "ding.wav", en: "ingeniera" },
      { archivo: "whoosh2.wav", en: "Beatrice" },
      { archivo: "claxon.wav", en: "circuito", vol: 0.35, corta: 0.6 },
      { archivo: "ding.wav", en: "piececita" },
      { archivo: "tok.wav", en: "Ya está" },
      { archivo: "aplausos.wav", en: "chiste", vol: 0.35, corta: 1.4 },
      { archivo: "pop.wav", en: "Eso va" },
      { archivo: "paso_1.wav", en: "equipo" },
      { archivo: "tok.wav", en: "montándola" },
      { archivo: "whoosh.wav", en: "lanza" },
      { archivo: "impacto.wav", en: "rugiendo", vol: 0.5 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "demasiada" },
      { archivo: "chapuzon.wav", en: "inundaba", vol: 0.6 },
      { archivo: "ding.wav", en: "justo" },
      { archivo: "pop.wav", en: "dejaba" },
    ],
  },
  SHILLING,
  { bucle: "Tú te" },
);
