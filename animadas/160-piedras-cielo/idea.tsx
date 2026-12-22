// Short 160 · Chladni y las piedras del cielo (libro de 1794; L Aigle 26/04/1803, ~3.000 piedras, informe de Biot). Fuentes: AMNH; Smithsonian; Marvin (MAPS); Linda Hall Library.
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
const CHLADNI: Personaje = { ropa: "#3a5a4a", ropaOscura: "#2a4438", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "peluca", pelo: "#e8e4dc", zapatos: "#2a1a10", fijo: true };
const SABIO: Personaje = { ropa: "#6a2a3a", ropaOscura: "#501e2a", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "peluca", pelo: "#f2f0e8", bigote: null, zapatos: "#1a1a1a", fijo: true };
const SABIO2: Personaje = { ropa: "#2a3a6a", ropaOscura: "#1e2a50", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#1a1a22", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a", fijo: true };
const BIOT: Personaje = { ropa: "#2a4a8a", ropaOscura: "#1e3868", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#5a3a20", zapatos: "#1a1a1a", fijo: true };
const VECINO: Personaje = { ropa: "#a87a40", ropaOscura: "#86602f", botones: null, bufanda: "#a83a30", sombrero: "gorra", colorSombrero: "#5a4a3a", pelo: "#3a2818", zapatos: "#3a2818", fijo: true };
const VECINA: Personaje = { ropa: "#8a4a5a", ropaOscura: "#6c3846", botones: null, delantal: "#f2ead8", sombrero: "ninguno", pelo: "#a8602a", moño: true, vestido: "#6a4a7a", zapatos: "#3a2818", fijo: true };

/** Roca oscura con costra. */
const Roca: React.FC<{ r: number; color?: string }> = ({ r, color = "#6a5a52" }) => (
  <g stroke={TINTA} strokeWidth={Math.max(4, r * 0.07)} strokeLinejoin="round">
    <path d={`M ${-r} ${r * 0.1} L ${-r * 0.7} ${-r * 0.7} L ${-r * 0.1} ${-r} L ${r * 0.65} ${-r * 0.75} L ${r} ${-r * 0.05} L ${r * 0.75} ${r * 0.7} L ${r * 0.05} ${r * 0.95} L ${-r * 0.7} ${r * 0.72} Z`} fill={color} />
    <path d={`M ${-r * 0.62} ${-r * 0.55} L ${-r * 0.1} ${-r * 0.82} L ${r * 0.5} ${-r * 0.62} L ${r * 0.1} ${-r * 0.4} Z`} fill="rgba(255,240,220,0.28)" stroke="none" />
    {[[-0.35, 0.1, 0.17], [0.32, -0.15, 0.14], [0.15, 0.45, 0.2], [-0.45, 0.48, 0.1]].map(([a, b, c], i) => <circle key={i} cx={a * r} cy={b * r} r={c * r} fill="rgba(30,20,20,0.45)" stroke="none" />)}
  </g>
);
/** Bola de fuego: roca con estela hacia arriba-izquierda (o el ángulo dado). */
const Bola: React.FC<{ x: number; y: number; r: number; f: number; ang?: number; largo?: number }> = ({ x, y, r, f, ang = 35, largo = 7 }) => {
  const v = 1 + Math.sin(f * 1.1) * 0.06;
  const L = r * largo * v;
  return (
    <Suelto x={x} y={y} s={1} giro={ang}>
      <path d={`M ${-L} 0 Q ${-r} ${-r * 2} ${r * 0.8} ${-r * 1.15} Q ${r * 1.9} 0 ${r * 0.8} ${r * 1.15} Q ${-r} ${r * 2} ${-L} 0 Z`} fill="rgba(255,110,30,0.75)" />
      <path d={`M ${-L * 0.65} 0 Q ${-r} ${-r * 1.4} ${r * 0.6} ${-r * 0.95} Q ${r * 1.5} 0 ${r * 0.6} ${r * 0.95} Q ${-r} ${r * 1.4} ${-L * 0.65} 0 Z`} fill="rgba(255,220,90,0.9)" />
      <Roca r={r * 0.78} color="#4a3a34" />
    </Suelto>
  );
};
const RocaMano = <g transform="translate(20 -48)"><Roca r={46} /></g>;
const Arco = <g stroke={TINTA} strokeWidth={5}><line x1={-90} y1={-6} x2={120} y2={-60} stroke="#8a5a2a" strokeWidth={12} /><line x1={-90} y1={8} x2={120} y2={-46} stroke="#f2ead8" strokeWidth={5} /></g>;
const Lupa = <g stroke={TINTA} strokeWidth={6}><line x1={0} y1={0} x2={18} y2={-60} stroke="#6a4020" strokeWidth={14} /><circle cx={30} cy={-105} r={42} fill="rgba(180,230,250,0.6)" /></g>;
/** Placa de Chladni: la arena va de estar desordenada (t=0) a formar la figura (t=1). */
const Placa: React.FC<{ x: number; y: number; s: number; t: number; f: number }> = ({ x, y, s, t, f }) => {
  const granos = React.useMemo(() => {
    const out: { a: [number, number]; b: [number, number] }[] = [];
    let k = 1;
    const az = () => { k = (k * 16807) % 2147483647; return k / 2147483647; };
    const g = (u: number, v: number) => Math.cos(3 * Math.PI * u) * Math.cos(Math.PI * v) + Math.cos(Math.PI * u) * Math.cos(3 * Math.PI * v) - 0.0001;
    const h = (u: number, v: number) => Math.cos(4 * Math.PI * u) * Math.cos(2 * Math.PI * v) - Math.cos(2 * Math.PI * u) * Math.cos(4 * Math.PI * v) + g(u, v) * 0;
    let intentos = 0;
    while (out.length < 750 && intentos++ < 60000) { const u = az(), v = az(); if (Math.abs(h(u, v)) < 0.07) out.push({ a: [az(), az()], b: [u, v] }); }
    return out;
  }, []);
  return (
    <Suelto x={x} y={y} s={s}>
      <rect x={-290} y={-290} width={580} height={580} rx={10} fill="#3a4048" stroke={TINTA} strokeWidth={14} />
      {granos.map((q, i) => {
        const tem = t > 0 && t < 1 ? Math.sin(f * 2.3 + i * 1.7) * 7 : 0;
        return <circle key={i} cx={-270 + 540 * (q.a[0] + (q.b[0] - q.a[0]) * t) + tem} cy={-270 + 540 * (q.a[1] + (q.b[1] - q.a[1]) * t) - tem} r={6} fill="#f2dca0" />;
      })}
    </Suelto>
  );
};
const Estrellas: React.FC<{ f: number }> = ({ f }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
    <rect width={1080} height={1920} fill="rgba(6,8,28,0.72)" />
    {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={((i * 397) % 1080)} cy={((i * 733 + f * (0.5 + (i % 3) * 0.6)) % 1920)} r={2 + (i % 4) * 1.4} fill="#fff" opacity={0.45 + 0.5 * Math.abs(Math.sin(f / 14 + i))} />)}
  </svg>
);
const Libro: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <Suelto x={x} y={y} s={s} giro={-4}>
    <g stroke={TINTA} strokeWidth={12} strokeLinejoin="round">
      <rect x={-235} y={-300} width={490} height={620} rx={14} fill="#f2e6c8" />
      <rect x={-255} y={-320} width={490} height={620} rx={14} fill="#7a3a28" />
      <rect x={-222} y={-287} width={424} height={554} rx={8} fill="none" stroke="#e0b040" strokeWidth={6} />
    </g>
    <text x={-10} y={-200} fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#f2d880" textAnchor="middle">ROCAS</text>
    <text x={-10} y={-145} fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#f2d880" textAnchor="middle">DEL CIELO</text>
    <g transform="translate(20 60) rotate(40)"><path d="M -230 0 Q -60 -80 50 -52 Q 100 0 50 52 Q -60 80 -230 0 Z" fill="#f28a30" stroke={TINTA} strokeWidth={7} /><Roca r={48} color="#4a3a34" /></g>
    <text x={-10} y={235} fontFamily="Montserrat" fontWeight={900} fontSize={38} fill="#f2d880" textAnchor="middle">1794</text>
  </Suelto>
);

// 1 y último: Chladni con una piedra en la mano y una bola de fuego en el cielo.
const hacerNoche = (vuelta: boolean) =>
  plano("noche", [0.5, 0.62, 1.1, 0.5, 0.58, 1.2], ({ f, pro, dur }) => {
    const k = suave(f, 0, dur, lineal);
    const t = vuelta ? Math.sin(Math.PI * k) : k;
    return (
      <>
        <Bola x={260 + t * 260} y={620 + t * 130} r={44} f={vuelta ? dur - 1 - f : f} ang={27} />
        {M("c1", pro, 0.5, 0.965, D_S, 0.43, CHLADNI, { cara: "chulo", manoB: { x: 150, y: -330 }, enMano: RocaMano, mira: 0.4, parpadeo: 4 }, LUZ_NOCHE)}
      </>
    );
  }, { vuelta, mano: 0 });

const NoCreen = plano("salon", [0.45, 0.62, 1.15, 0.55, 0.61, 1.28], ({ f, pro }) => {
  const no = Math.sin(f / 3) * 0.7;
  return (
    <>
      {M("s1", pro, 0.3, 0.905, D_S, 0.35, SABIO, { cara: "enfadado", mira: no, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("s2", pro, 0.7, 0.905, D_S, 0.35, SABIO2, { cara: "chulo", mira: -no, parpadeo: 7 }, LUZ_INTERIOR, true)}
      <TextoEscena x={540} y={620} tam={150 * pop(f, 6) + 1} color={ROJO} giro={-6}>¡BAH!</TextoEscena>
    </>
  );
});
const Alemania = plano("noche", [0.35, 0.45, 1.12, 0.6, 0.5, 1.25], ({ f, E, dur }) => (
  <>
    <Bola x={-100 + suave(f, 0, dur, lineal) * 1300} y={760 + suave(f, 0, dur, lineal) * 260} r={26} f={f} ang={11} />
    <TextoEscena x={540} y={380} tam={125 * pop(f, E("Alemania")) + 1} color="#fff" giro={-3}>ALEMANIA</TextoEscena>
    <TextoEscena x={540} y={570} tam={180 * pop(f, E("noventa")) + 1} color="#f2d040" giro={2}>1794</TextoEscena>
  </>
));
const Ernst = plano("estudio", [0.5, 0.55, 1.35, 0.5, 0.56, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("c2", f, dur, CHLADNI, { cara: "feliz", parpadeo: 5, manoB: { x: 150, y: -250 + Math.sin(f / 4) * 25 }, enMano: Arco }, LUZ_INTERIOR)}
    <Cartel x={540} y={340} s={pop(f, E("Ernst"))} tam={60}>ERNST CHLADNI</Cartel>
  </>
), { desenfoque: 7 });
const Arena = plano("estudio", [0.5, 0.6, 1.25, 0.5, 0.6, 1.4], ({ f, E }) => {
  const b = E("bailar");
  const v = Math.sin(f / 3) * 60;
  return (
    <>
      <Placa x={540} y={840} s={1.15} t={suave(f, b, b + 34)} f={f} />
      <Suelto x={930} y={840 + v} s={1} giro={88}><g stroke={TINTA} strokeWidth={6}><line x1={-300} y1={0} x2={300} y2={0} stroke="#8a5a2a" strokeWidth={24} /><line x1={-290} y1={22} x2={290} y2={22} stroke="#f2ead8" strokeWidth={9} /></g></Suelto>
      <Cartel x={540} y={350} s={pop(f, E("arena"))} tam={54}>¡LA ARENA BAILA!</Cartel>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(0,0,0,0.2)" });
const ElLibro = plano("estudio", [0.55, 0.55, 1.2, 0.45, 0.55, 1.35], ({ f, E }) => (
  <>
    <Halo x={540} y={880} r={430 * pop(f, E("publica")) + 1} semilla={4} color="255,220,140" />
    <Libro x={540} y={860} s={pop(f, E("publica"))} />
    <Cartel x={540} y={350} s={pop(f, E("raro"))} fondo={ROJO} color="#fff" tam={56} giro={3}>¡MUY RARO!</Cartel>
  </>
), { desenfoque: 9, tinte: "rgba(0,0,0,0.25)" });
const Bolas = plano("noche", [0.4, 0.4, 1.12, 0.6, 0.46, 1.25], ({ f, E, dur }) => {
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Bola x={-50 + t * 900} y={560 + t * 420} r={52} f={f} ang={25} />
      <Bola x={300 + t * 900} y={480 + t * 380} r={28} f={f + 5} ang={23} />
      <Cartel x={540} y={350} s={pop(f, E("bolas"))} tam={56}>BOLAS DE FUEGO</Cartel>
    </>
  );
});
const Espacio = plano("noche", [0.5, 0.3, 1.3, 0.5, 0.36, 1.45], ({ f, E }) => (
  <>
    <Estrellas f={f} />
    <Suelto x={540} y={850} s={1 + f / 180} giro={f * 0.9}><Roca r={220} /></Suelto>
    <Cartel x={540} y={350} s={pop(f, E("rocas"))} tam={64}>¡ROCAS!</Cartel>
    <Cartel x={540} y={510} s={pop(f, E("espacio"))} fondo={ROJO} color="#fff" tam={52} giro={3}>DEL ESPACIO</Cartel>
  </>
), { desenfoque: 9 });
const Ridiculo = plano("salon", [0.55, 0.62, 1.15, 0.45, 0.61, 1.3], ({ f, E, pro }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 3 + k)) * 0.07;
  return (
    <>
      {M("s3", pro, 0.3, 0.905, D_S, 0.35, SABIO, { cara: "feliz", arriba: r(0), manoB: { x: 130, y: -210 }, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("s4", pro, 0.7, 0.905, D_S, 0.35, SABIO2, { cara: "feliz", arriba: r(1.3), parpadeo: 6 }, LUZ_INTERIOR, true)}
      <TextoEscena x={280} y={440 + Math.sin(f / 3) * 10} tam={95 * pop(f, E("muchos")) + 1} color="#f2d040" giro={-10}>¡JA, JA!</TextoEscena>
      <TextoEscena x={780} y={390 - Math.sin(f / 3) * 10} tam={95 * pop(f, E("ridículo")) + 1} color="#f2d040" giro={9}>¡JA, JA!</TextoEscena>
    </>
  );
});
const Nada = plano("salon", [0.5, 0.5, 1.35, 0.5, 0.52, 1.48], ({ f, E, dur }) => (
  <>
    {primerPlano("s5", f, dur, SABIO, { cara: f >= E("nada") - 4 ? "enfadado" : "chulo", habla: true, parpadeo: 5, manoB: { x: 150, y: -330 } }, LUZ_INTERIOR)}
    <Cartel x={540} y={340} s={pop(f, E("Rocas en"))} tam={54}>¿ROCAS EN EL ESPACIO?</Cartel>
    <Cartel x={540} y={490} s={pop(f, E("nada"))} fondo={ROJO} color="#fff" tam={56} giro={3}>¡NO HAY NADA!</Cartel>
  </>
), { desenfoque: 7 });
const Testigos = plano("pueblo", [0.42, 0.64, 1.15, 0.58, 0.63, 1.27], ({ f, E, pro }) => (
  <>
    {M("v1", pro, 0.32, 0.905, D_S, 0.34, VECINO, { cara: "susto", manoB: { x: 140, y: -420 }, habla: true, parpadeo: 3 }, LUZ_DIA)}
    {M("v2", pro, 0.7, 0.905, D_S, 0.34, VECINA, { cara: "susto", manoB: { x: 130, y: -400 }, habla: true, parpadeo: 6 }, LUZ_DIA, true)}
    <Cartel x={540} y={350} s={pop(f, E("testigos"))} tam={52}>«¡LO HE VISTO!»</Cartel>
  </>
));
const Pocos = plano("salon", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, dur }) => (
  <>
    {primerPlano("s6", f, dur, SABIO, { cara: "chulo", mira: Math.sin(f / 3) * 0.8, parpadeo: 8 }, LUZ_INTERIOR)}
    <TextoEscena x={540} y={380} tam={110 * pop(f, 4) + 1} color={ROJO} giro={-5}>¡CUENTOS!</TextoEscena>
  </>
), { desenfoque: 7 });
const Pasan = plano("estudio", [0.5, 0.62, 1.25, 0.5, 0.6, 1.12], ({ f, pro }) => (
  <>
    <TextoEscena x={540} y={400} tam={190} color="#fff" giro={-2}>{1795 + Math.min(7, Math.floor(f / 7))}</TextoEscena>
    {M("c3", pro, 0.5, 0.95, D_S, 0.42, CHLADNI, { cara: "triste", gota: 0.5, parpadeo: 2, manoB: { x: 140, y: -250 }, enMano: RocaMano }, LUZ_INTERIOR)}
  </>
), { tinte: "rgba(20,20,50,0.3)" });
const Estruendo = plano("pueblo", [0.4, 0.58, 1.12, 0.55, 0.62, 1.28], ({ f, E, pro }) => {
  const e = E("estruendo");
  const b = f >= e ? Math.sin(f * 2.4) * 16 * Math.max(0, 1 - (f - e) / 22) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${b}px, ${-b}px)` }}>
      {M("v3", pro, 0.35, 0.905, D_S, 0.32, VECINO, { cara: f >= e ? "susto" : "normal", salto: f >= e ? Math.max(0, 1 - (f - e) / 8) : 0, parpadeo: 3 }, LUZ_DIA)}
      {M("v4", pro, 0.68, 0.905, D_S, 0.32, VECINA, { cara: f >= e ? "susto" : "feliz", parpadeo: 6 }, LUZ_DIA, true)}
      <TextoEscena x={540} y={380} tam={160 * pop(f, E("tres")) * (f >= e ? 0 : 1) + 1} color="#f2d040" giro={-3}>1803</TextoEscena>
      <Impacto x={540} y={480} t={(f - e) / 16} tam={420} />
      <TextoEscena x={540} y={480} tam={170 * pop(f, e) + 1} color={ROJO} giro={-6}>¡BUUUM!</TextoEscena>
    </div>
  );
});
const Llueven = plano("pueblo", [0.55, 0.52, 1.15, 0.42, 0.6, 1.3], ({ f, pro }) => (
  <>
    {M("v5", pro, 0.3 + f * 0.003, 0.905, D_S, 0.3, VECINO, { cara: "susto", andar: f / 1.7, correr: true, manoA: { x: -90, y: -420 }, manoB: { x: 90, y: -420 } }, LUZ_DIA)}
    {M("v6", pro, 0.75 - f * 0.002, 0.905, D_S, 0.3, VECINA, { cara: "susto", andar: f / 1.7, manoA: { x: -90, y: -420 }, manoB: { x: 90, y: -420 } }, LUZ_DIA, true)}
    {Array.from({ length: 16 }, (_, i) => { const t = ((f * 1.6 + i * 17) % 60) / 60; return <Suelto key={i} x={60 + ((i * 271) % 960) + t * 90} y={-60 + t * 1700} s={1} giro={f * 6 + i * 40}><Roca r={22 + (i % 4) * 9} color="#4a3e3a" /></Suelto>; })}
  </>
));
const TresMil = plano("pueblo", [0.5, 0.7, 1.35, 0.5, 0.68, 1.22], ({ f, E }) => {
  const m = E("tres mil");
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => <Suelto key={i} x={90 + ((i * 211) % 900)} y={980 + ((i * 97) % 620)} s={pop(f, i * 0.5) * (0.8 + ((i * 97) % 620) / 900)} giro={i * 50}><Roca r={34 + (i % 3) * 12} color="#4a3e3a" /></Suelto>)}
      <TextoEscena x={540} y={480} tam={230 * pop(f, m) + 1} color="#f2d040" giro={-4}>3.000</TextoEscena>
      <Cartel x={540} y={690} s={pop(f, m + 5)} tam={54} giro={2}>PIEDRAS</Cartel>
    </>
  );
});
const Francia = plano("salon", [0.45, 0.62, 1.2, 0.55, 0.61, 1.34], ({ f, E, pro }) => (
  <>
    {M("b1", pro, 0.15 + suave(f, 0, 45) * 0.35, 0.95, D_S, 0.37, BIOT, { cara: "chulo", andar: f < 45 ? f / 3 : undefined, manoB: { x: 150, y: -290 }, enMano: Lupa, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={350} s={pop(f, E("joven"))} tam={50}>JOVEN CIENTÍFICO</Cartel>
    <Cartel x={540} y={510} s={pop(f, E("Biot"))} fondo="#2a4a8a" color="#fff" tam={54} giro={3}>JEAN-BAPTISTE BIOT</Cartel>
  </>
));
const Interroga = plano("pueblo", [0.55, 0.64, 1.18, 0.45, 0.63, 1.3], ({ f, E, pro }) => (
  <>
    {M("b2", pro, 0.32, 0.905, D_S, 0.35, BIOT, { cara: "normal", habla: true, mira: 0.7, manoB: { x: 120, y: -270 }, enMano: Pluma, parpadeo: 5 }, LUZ_DIA)}
    {M("v7", pro, 0.72, 0.905, D_S, 0.35, VECINO, { cara: "susto", habla: true, mira: 0.6, manoB: { x: 130, y: -420 }, parpadeo: 2 }, LUZ_DIA, true)}
    <TextoEscena x={300} y={430} tam={170 * pop(f, E("Interroga")) + 1} color="#fff" giro={-8}>¿?</TextoEscena>
    <TextoEscena x={780} y={430} tam={170 * pop(f, E("vecinos")) + 1} color="#f2d040" giro={8}>¡!</TextoEscena>
  </>
));
const Pluma = <g stroke={TINTA} strokeWidth={5}><path d="M 0 0 Q 20 -70 60 -120 Q 66 -60 12 -6 Z" fill="#f2f2f2" /></g>;
const Tacha: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s + 0.001})`} stroke={ROJO} strokeWidth={30} strokeLinecap="round"><line x1={-100} y1={-90} x2={100} y2={90} /><line x1={100} y1={-90} x2={-100} y2={90} /></g>;
const Busca = plano("pueblo", [0.5, 0.5, 1.2, 0.5, 0.52, 1.32], ({ f, E }) => {
  const a = [E("fábricas"), E("minas"), E("volcanes")];
  const nombre = ["FÁBRICAS", "MINAS", "VOLCANES"];
  const dib = [
    <g key="0"><rect x={-90} y={-20} width={180} height={90} fill="#a85a40" /><rect x={-70} y={-100} width={34} height={90} fill="#7a4030" /><rect x={10} y={-80} width={34} height={70} fill="#7a4030" /><circle cx={-40} cy={-118} r={22} fill="#c8c8c8" /></g>,
    <g key="1"><path d="M -110 70 L -40 -80 L 60 -70 L 110 70 Z" fill="#8a7a5a" /><path d="M -45 70 L -45 -10 Q 0 -50 45 -10 L 45 70 Z" fill="#1a1a1a" /></g>,
    <g key="2"><path d="M -120 70 L -35 -60 L 35 -60 L 120 70 Z" fill="#6a5048" /><path d="M -35 -60 Q 0 -30 35 -60 L 50 -20 L 10 -10 L -10 20 L -48 -20 Z" fill="#f26a20" /><circle cx={0} cy={-100} r={26} fill="#8a8a8a" /></g>,
  ];
  return (
    <>
      {a.map((t, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: 140, top: 270 + i * 310, width: 800, height: 280, background: "#f6ecd0", border: `10px solid ${TINTA}`, borderRadius: 28, transform: `scale(${pop(f, t - 3) + 0.001}) rotate(${i % 2 ? 1.5 : -1.5}deg)` }} />
          <Suelto x={320} y={415 + i * 310} s={pop(f, t - 2)}><g stroke={TINTA} strokeWidth={8} strokeLinejoin="round">{dib[i]}</g><Tacha s={pop(f, t + 10)} /></Suelto>
          <div style={{ position: "absolute", left: 670, top: 412 + i * 310, transform: `translate(-50%,-50%) scale(${pop(f, t) + 0.001})`, fontFamily: "Montserrat", fontWeight: 900, fontSize: 62, color: TINTA }}>{nombre[i]}</div>
        </React.Fragment>
      ))}
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.25)" });
const Nadie = plano("pueblo", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("b3", f, dur, BIOT, { cara: f >= a ? "susto" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }, LUZ_DIA)}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const NadaZona = plano("estudio", [0.45, 0.6, 1.2, 0.55, 0.6, 1.34], ({ f, E }) => (
  <>
    <Suelto x={540} y={870} s={1} giro={Math.sin(f / 20) * 10}><Roca r={230} /></Suelto>
    <Suelto x={540 + Math.sin(f / 14) * 130} y={830 + Math.cos(f / 17) * 70} s={1}><circle r={150} fill="rgba(180,230,250,0.35)" stroke={TINTA} strokeWidth={22} /><line x1={106} y1={106} x2={250} y2={250} stroke="#6a4020" strokeWidth={40} strokeLinecap="round" /></Suelto>
    <TextoEscena x={540} y={420} tam={200 * pop(f, E("explicar")) + 1} color="#f2d040" giro={-5}>¿¿??</TextoEscena>
  </>
), { desenfoque: 10, tinte: "rgba(0,0,0,0.25)" });
const Arriba = plano("pueblo", [0.5, 0.7, 1.3, 0.5, 0.42, 1.15], ({ f, E }) => {
  const a = E("arriba", 1);
  const y = 1100 - pop(f, a) * 40 + Math.sin(f / 4) * 12;
  return (
    <>
      <Suelto x={540} y={y} s={pop(f, a - 8)}><path d="M 0 -380 L 170 -170 L 75 -170 L 75 120 L -75 120 L -75 -170 L -170 -170 Z" fill={ROJO} stroke={TINTA} strokeWidth={14} strokeLinejoin="round" /></Suelto>
      <TextoEscena x={540} y={450} tam={140 * pop(f, a) + 1} color="#fff" giro={-3}>¡DE ARRIBA!</TextoEscena>
    </>
  );
});
const Razon = plano("estudio", [0.5, 0.55, 1.3, 0.5, 0.56, 1.42], ({ f, E, dur }) => {
  const r = E("razón");
  return (
    <>
      <Halo x={540} y={860} r={460 * pop(f, r) + 1} semilla={6} color="255,230,140" />
      {primerPlano("c4", f, dur, CHLADNI, { cara: "feliz", arriba: Math.abs(Math.sin(f / 5)) * 0.04, manoA: { x: -150, y: -390 }, manoB: { x: 150, y: -390 }, parpadeo: 5 }, LUZ_INTERIOR)}
      <Cartel x={540} y={350} s={pop(f, r)} fondo="#2a8a3a" color="#fff" tam={64}>¡TENÍA RAZÓN!</Cartel>
    </>
  );
}, { desenfoque: 7 });
const Asteroides = plano("noche", [0.5, 0.3, 1.3, 0.5, 0.36, 1.45], ({ f, E }) => {
  const c = E("asteroides");
  const t = suave(f, 0, c, Easing.in(Easing.quad));
  const g = Math.max(0, f - c);
  return (
    <>
      <Estrellas f={f} />
      {f < c ? (
        <>
          <Suelto x={120 + t * 270} y={760 + t * 90} s={1} giro={f * 2}><Roca r={150} /></Suelto>
          <Suelto x={980 - t * 260} y={960 - t * 80} s={1} giro={-f * 3}><Roca r={125} color="#7a6a5a" /></Suelto>
        </>
      ) : (
        <>
          <Halo x={550} y={870} r={Math.max(1, 420 - g * 9)} semilla={8} color="255,200,110" />
          {Array.from({ length: 13 }, (_, i) => { const a = (i * 2 * Math.PI) / 13; const d = 60 + g * (7 + (i % 4) * 2.4); return <Suelto key={i} x={550 + Math.cos(a) * d} y={870 + Math.sin(a) * d} s={1} giro={g * 5 + i * 30}><Roca r={34 + (i % 4) * 18} color={i % 2 ? "#6a5a52" : "#7a6a5a"} /></Suelto>; })}
        </>
      )}
      <Impacto x={550} y={870} t={(f - c) / 16} tam={520} />
      <Cartel x={540} y={350} s={pop(f, c)} tam={62}>ASTEROIDES ROTOS</Cartel>
    </>
  );
}, { desenfoque: 9 });
const Entran = plano("noche", [0.5, 0.35, 1.3, 0.5, 0.42, 1.5], ({ f, E }) => {
  const c = E("comprime");
  const q = E("calienta");
  const k = suave(f, c - 8, c + 12);
  const h = suave(f, q - 6, q + 14);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {Array.from({ length: 22 }, (_, i) => { const p = (f * 26 + i * 97) % 1500; return <line key={i} x1={60 + ((i * 173) % 980)} y1={1500 - p} x2={60 + ((i * 173) % 980)} y2={1420 - p} stroke="rgba(190,225,255,0.55)" strokeWidth={7} strokeLinecap="round" />; })}
        {h > 0 && <path d={`M 350 950 Q 380 ${560 - 180 * h} 540 ${420 - 160 * h} Q 700 ${560 - 180 * h} 730 950 Z`} fill={`rgba(255,120,40,${0.75 * h})`} />}
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${300 - i * 22} ${900 + i * (46 - 24 * k)} Q 540 ${1240 + i * (46 - 24 * k)} ${780 + i * 22} ${900 + i * (46 - 24 * k)}`} fill="none" stroke={h > 0.4 ? "#ffd860" : "#9ad4ff"} strokeWidth={14 - i} opacity={k * (1 - i * 0.14)} strokeLinecap="round" />)}
      </svg>
      <Suelto x={540 + Math.sin(f * 1.8) * 5} y={880} s={1} giro={f}><Roca r={170} color={h > 0.5 ? "#8a4a30" : "#5a4a44"} /></Suelto>
      <Cartel x={540} y={330} s={pop(f, c) * (f < q ? 1 : 0)} tam={56}>AIRE COMPRIMIDO</Cartel>
      <Cartel x={540} y={330} s={pop(f, q)} fondo={ROJO} color="#fff" tam={60}>¡Y ARDIENDO!</Cartel>
    </>
  );
}, { desenfoque: 6, tinte: "rgba(10,20,60,0.35)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys160",
    fondos: ["noche", "estudio", "salon", "pueblo"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerNoche(false), empieza: null, entrada: "nada" },
      { C: NoCreen, empieza: "no creían", entrada: "barrido" },
      { C: Alemania, empieza: "Alemania", entrada: "barrido" },
      { C: Ernst, empieza: "Ernst", entrada: "barrido" },
      { C: Arena, empieza: "por hacer", entrada: "barrido" },
      { C: ElLibro, empieza: "Pero ahora", entrada: "barrido" },
      { C: Bolas, empieza: "Dice", entrada: "barrido" },
      { C: Espacio, empieza: "son rocas", entrada: "fundido" },
      { C: Ridiculo, empieza: "Y a muchos", entrada: "barrido" },
      { C: Nada, empieza: "Rocas en", entrada: "barrido" },
      { C: Testigos, empieza: "Sus pruebas", entrada: "barrido" },
      { C: Pocos, empieza: "y pocos", entrada: "barrido" },
      { C: Pasan, empieza: "Pasan", entrada: "barrido" },
      { C: Estruendo, empieza: "Hasta", entrada: "barrido" },
      { C: Llueven, empieza: "Y empiezan", entrada: "fundido" },
      { C: TresMil, empieza: "Unas", entrada: "barrido" },
      { C: Francia, empieza: "Francia", entrada: "barrido" },
      { C: Interroga, empieza: "Interroga", entrada: "barrido" },
      { C: Busca, empieza: "y busca", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: NadaZona, empieza: "Nada en", entrada: "barrido" },
      { C: Arriba, empieza: "Solo", entrada: "barrido" },
      { C: Razon, empieza: "Chladni tenía", entrada: "barrido" },
      { C: Asteroides, empieza: "Casi", entrada: "barrido" },
      { C: Entran, empieza: "Entran", entrada: "barrido" },
      { C: hacerNoche(true), empieza: "Tú le", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "golpe.wav", en: "no creían" },
      { archivo: "pop.wav", en: "Alemania" },
      { archivo: "ding.wav", en: "Ernst" },
      { archivo: "tictac.wav", en: "bailar", corta: 0.9 },
      { archivo: "tok.wav", en: "publica" },
      { archivo: "whoosh.wav", en: "bolas" },
      { archivo: "impacto.wav", en: "rocas", vol: 0.4 },
      { archivo: "aplausos.wav", en: "muchos", vol: 0.35, corta: 1.2 },
      { archivo: "tok.wav", en: "Rocas en" },
      { archivo: "golpe.wav", en: "nada" },
      { archivo: "pop.wav", en: "testigos" },
      { archivo: "tok.wav", en: "pocos" },
      { archivo: "tictac.wav", en: "Pasan", corta: 1.4 },
      { archivo: "impacto.wav", en: "estruendo", vol: 0.7 },
      { archivo: "golpe.wav", en: "llover" },
      { archivo: "pop.wav", en: "tres mil" },
      { archivo: "paso_1.wav", en: "Francia" },
      { archivo: "ding.wav", en: "Biot" },
      { archivo: "pop.wav", en: "Interroga" },
      { archivo: "tok.wav", en: "fábricas" },
      { archivo: "tok.wav", en: "minas" },
      { archivo: "tok.wav", en: "volcanes" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "tictac.wav", en: "Nada en", corta: 1 },
      { archivo: "whoosh.wav", en: "Solo" },
      { archivo: "aplausos.wav", en: "razón", vol: 0.45, corta: 1 },
      { archivo: "impacto.wav", en: "asteroides", vol: 0.5 },
      { archivo: "whoosh.wav", en: "Entran" },
      { archivo: "ding.wav", en: "brillan" },
    ],
  },
  CHLADNI,
  { bucle: "Tú le" },
);
