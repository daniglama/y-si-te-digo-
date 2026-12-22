// Short 161 · Spallanzani, Griffin y la ecolocalización de los murciélagos (1793 y 1938). Fuentes: AAAS; Physics Today; Oxford University Press.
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
const CURA: Personaje = { ropa: "#2a2a34", ropaOscura: "#1c1c26", botones: "#d8d8d8", bufanda: "#f2f2f2", sombrero: "peluca", pelo: "#e8e4dc", vestido: "#2a2a34", zapatos: "#1a1a1a", fijo: true };
const SABIO: Personaje = { ropa: "#6a2a3a", ropaOscura: "#501e2a", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "peluca", pelo: "#f2f0e8", zapatos: "#1a1a1a", fijo: true };
const SABIO2: Personaje = { ropa: "#2a5a4a", ropaOscura: "#1e4438", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#1a1a22", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a", fijo: true };
const GRIFFIN: Personaje = { ropa: "#a83a30", ropaOscura: "#842c24", botones: "#f2e8c8", bufanda: null, sombrero: "ninguno", pelo: "#c8904a", zapatos: "#3a2818", fijo: true };

/** Murciélago de frente. tubo: tubitos en las orejas (abierto o con cera). */
const Murci: React.FC<{ x: number; y: number; s: number; f: number; giro?: number; tubo?: "abierto" | "cera"; boca?: number; ojos?: "abiertos" | "mareado" | "cerrados"; oreja?: number }> = ({ x, y, s, f, giro = 0, tubo, boca = 0, ojos = "abiertos", oreja = 1 }) => {
  const a = 0.45 + Math.sin(f * 0.75) * 0.6;
  const ala = (l: number) => `M ${l * 30} -10 Q ${l * 110} ${-110 * a - 30} ${l * 215} ${-60 * a} Q ${l * 180} ${8} ${l * 158} 34 Q ${l * 124} 6 ${l * 98} 44 Q ${l * 64} 16 ${l * 30} 32 Z`;
  return (
    <Suelto x={x} y={y} s={s} giro={giro}>
      <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <path d={ala(-1)} fill="#5a4258" /><path d={ala(1)} fill="#5a4258" />
        <ellipse cx={0} cy={18} rx={44} ry={54} fill="#8a6a72" />
        {[-1, 1].map((l) => (
          <g key={l} transform={`translate(${l * 26} -34) scale(${oreja})`}>
            <path d={`M ${l * -16} 8 Q ${l * -14} -62 ${l * 14} -84 Q ${l * 40} -40 ${l * 18} 12 Z`} fill="#8a6a72" />
            <path d={`M ${l * -4} -2 Q ${l * -4} -44 ${l * 13} -62 Q ${l * 25} -34 ${l * 12} 0 Z`} fill="#e8a8a8" strokeWidth={4} />
            {tubo && <g transform={`translate(${l * 12} -40) rotate(${l * 32})`}><rect x={-11} y={-34} width={22} height={46} fill="#e0b040" strokeWidth={5} /><ellipse cx={0} cy={-34} rx={14} ry={8} fill={tubo === "cera" ? "#f6f0dc" : "#2a1a10"} strokeWidth={5} />{tubo === "cera" && <circle cx={0} cy={-40} r={13} fill="#f6f0dc" strokeWidth={4} />}</g>}
          </g>
        ))}
        {[-15, 15].map((cx) => ojos === "abiertos" ? <g key={cx}><circle cx={cx} cy={0} r={11} fill="#fff" strokeWidth={4} /><circle cx={cx} cy={1} r={5} fill={TINTA} stroke="none" /></g> : ojos === "mareado" ? <path key={cx} d={`M ${cx - 8} -8 L ${cx + 8} 8 M ${cx + 8} -8 L ${cx - 8} 8`} strokeWidth={5} /> : <path key={cx} d={`M ${cx - 9} 0 Q ${cx} 8 ${cx + 9} 0`} fill="none" strokeWidth={5} />)}
        {boca > 0 ? <ellipse cx={0} cy={30} rx={13} ry={6 + 13 * boca} fill="#5a1a1a" strokeWidth={5} /> : <path d="M -11 26 Q 0 35 11 26" fill="none" strokeWidth={5} />}
        <path d="M -9 28 L -5 38 L -1 30 Z M 9 28 L 5 38 L 1 30 Z" fill="#fff" strokeWidth={2} />
      </g>
    </Suelto>
  );
};
const Buho: React.FC<{ x: number; y: number; s: number; giro?: number; f: number; mareado?: boolean }> = ({ x, y, s, giro = 0, f, mareado }) => {
  const a = Math.sin(f * 0.6) * 40;
  return (
    <Suelto x={x} y={y} s={s} giro={giro}>
      <g stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <path d={`M -60 0 Q -150 ${-60 - a} -230 ${-20 - a} Q -170 50 -60 60 Z`} fill="#8a6038" /><path d={`M 60 0 Q 150 ${-60 - a} 230 ${-20 - a} Q 170 50 60 60 Z`} fill="#8a6038" />
        <path d="M -80 -70 L -84 -130 L -36 -102 Q 0 -112 36 -102 L 84 -130 L 80 -70 Q 100 90 0 116 Q -100 90 -80 -70 Z" fill="#a87848" />
        <ellipse cx={0} cy={50} rx={46} ry={52} fill="#e8d0a0" strokeWidth={5} />
        {[-36, 36].map((cx) => <g key={cx}><circle cx={cx} cy={-46} r={34} fill="#fff" />{mareado ? <path d={`M ${cx - 16} -62 L ${cx + 16} -30 M ${cx + 16} -62 L ${cx - 16} -30`} /> : <circle cx={cx} cy={-46} r={15} fill={TINTA} />}</g>)}
        <path d="M -13 -22 L 13 -22 L 0 6 Z" fill="#f2a030" />
      </g>
    </Suelto>
  );
};
const vela = (encendida: number, f: number) => (
  <g stroke={TINTA} strokeWidth={5}>
    <path d="M -38 0 L 38 0 L 28 14 L -28 14 Z" fill="#c8a040" /><rect x={-14} y={-84} width={28} height={84} fill="#f6f0dc" /><line x1={0} y1={-84} x2={0} y2={-96} />
    {encendida > 0 && <g transform={`translate(0 -96) scale(${encendida * (1 + Math.sin(f * 0.9) * 0.07)})`}><circle cx={0} cy={-22} r={70} fill="rgba(255,210,90,0.28)" stroke="none" /><path d="M 0 -66 Q 28 -22 0 4 Q -28 -22 0 -66 Z" fill="#ffb030" /><path d="M 0 -36 Q 11 -14 0 2 Q -11 -14 0 -36 Z" fill="#fff4b0" stroke="none" /></g>}
  </g>
);
const TuboMano = <g transform="translate(16 -60) rotate(25)" stroke={TINTA} strokeWidth={6}><rect x={-15} y={-46} width={30} height={76} fill="#e0b040" /><ellipse cx={0} cy={-46} rx={19} ry={10} fill="#2a1a10" /></g>;
/** Arcos de sonido que salen de (x,y) hacia `ang` grados. */
const Ondas: React.FC<{ x: number; y: number; f: number; ang?: number; color?: string; max?: number; n?: number; abre?: number }> = ({ x, y, f, ang = 0, color = "#ffd860", max = 520, n = 5, abre = 38 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
    {Array.from({ length: n }, (_, i) => {
      const r = (f * 14 + (i * max) / n) % max;
      const p = (g: number) => `${x + Math.cos(((ang + g) * Math.PI) / 180) * r} ${y + Math.sin(((ang + g) * Math.PI) / 180) * r}`;
      return <path key={i} d={`M ${p(-abre)} A ${r} ${r} 0 0 1 ${p(abre)}`} fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" opacity={(1 - r / max) * Math.min(1, r / 60)} />;
    })}
  </svg>
);
const Hilos: React.FC = () => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
    {[130, 330, 540, 750, 950].map((x) => <g key={x}><line x1={x} y1={0} x2={x} y2={1180} stroke="#f2ead8" strokeWidth={6} opacity={0.85} /><circle cx={x} cy={1190} r={17} fill="#e0b040" stroke={TINTA} strokeWidth={5} /></g>)}
  </svg>
);
const Aparato: React.FC<{ x: number; y: number; s: number; aguja: number; f: number }> = ({ x, y, s, aguja, f }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={11} strokeLinejoin="round">
      <rect x={-250} y={-400} width={500} height={400} rx={22} fill="#7a4a2a" /><rect x={-215} y={-365} width={430} height={215} rx={14} fill="#f6ecd0" />
      <path d="M -160 -190 A 170 170 0 0 1 160 -190" fill="none" strokeWidth={8} /><path d="M 95 -315 A 170 170 0 0 1 160 -190" fill="none" stroke={ROJO} strokeWidth={18} />
      <line x1={0} y1={-172} x2={Math.sin(aguja) * 165} y2={-172 - Math.cos(aguja) * 165} stroke={ROJO} strokeWidth={13} strokeLinecap="round" /><circle cx={0} cy={-172} r={16} fill="#2a2a2a" />
      {[-150, 0, 150].map((cx, i) => <g key={cx}><circle cx={cx} cy={-75} r={38} fill="#2a2a2a" /><line x1={cx} y1={-75} x2={cx + Math.cos(i + f * (aguja > 0.6 ? 0.3 : 0)) * 28} y2={-75 + Math.sin(i + f * (aguja > 0.6 ? 0.3 : 0)) * 28} stroke="#f2ead8" strokeWidth={8} /></g>)}
      <path d="M -170 -400 L -170 -450 M -250 -560 L -90 -560 L -140 -450 L -200 -450 Z" fill="#c8a040" />
    </g>
  </Suelto>
);

// 1 y último: Spallanzani con la vela y el murciélago volando encima.
const hacerCamara = (vuelta: boolean) =>
  plano("camara", [0.5, 0.64, 1.1, 0.5, 0.6, 1.2], ({ f, E, pro, dur }) => {
    const k = suave(f, 0, dur, lineal);
    const t = vuelta ? Math.sin(Math.PI * k) : k;
    const luz = vuelta ? suave(f, E("encender") - 30, E("encender") - 14) : 1;
    return (
      <>
        {vuelta && luz < 1 && <div style={{ position: "absolute", inset: 0, background: `rgba(8,10,40,${0.42 * (1 - luz)})` }} />}
        <Murci x={290 + t * 180} y={690 - Math.sin(t * 3) * 50} s={1.0} f={vuelta ? dur - 1 - f : f} />
        {M("c1", pro, 0.5, 0.965, D_S, 0.43, CURA, { cara: "chulo", manoB: { x: 150, y: -300 }, enMano: vela(luz, 0), mira: -0.5, parpadeo: 4 }, LUZ_NOCHE)}
      </>
    );
  }, { vuelta, mano: 0 });

const Orejas = plano("bosque", [0.5, 0.45, 1.2, 0.5, 0.48, 1.36], ({ f, E }) => {
  const o = E("orejas");
  return (
    <>
      <Murci x={540} y={900} s={2.3 + f / 220} f={f * 0.8} oreja={1 + 0.35 * pop(f, o)} />
      <LineasVelocidad cx={540} cy={860} t={(f - o) / 12} />
    </>
  );
}, { desenfoque: 5 });
const Italia = plano("camara", [0.4, 0.42, 1.12, 0.58, 0.5, 1.26], ({ f, E, dur }) => (
  <>
    <Murci x={-150 + suave(f, 0, dur, lineal) * 1300} y={900 + Math.sin(f / 6) * 60} s={0.7} f={f} giro={8} />
    <TextoEscena x={540} y={380} tam={150 * pop(f, E("Italia")) + 1} color="#fff" giro={-3}>ITALIA</TextoEscena>
    <TextoEscena x={540} y={580} tam={180 * pop(f, E("noventa")) + 1} color="#f2d040" giro={2}>1793</TextoEscena>
  </>
));
const Lazzaro = plano("camara", [0.5, 0.5, 1.35, 0.5, 0.52, 1.48], ({ f, E, dur }) => (
  <>
    {primerPlano("c2", f, dur, CURA, { cara: "chulo", parpadeo: 5, mira: 0.3, manoB: { x: 150, y: -270 }, enMano: vela(1, f) }, LUZ_NOCHE)}
    <Cartel x={540} y={340} s={pop(f, E("Spallanzani") - 8)} tam={54}>LAZZARO SPALLANZANI</Cartel>
    <Cartel x={540} y={495} s={pop(f, E("cura"))} fondo={ROJO} color="#fff" tam={48} giro={3}>CURA Y CIENTÍFICO</Cartel>
  </>
), { desenfoque: 6 });
const Apaga = plano("camara", [0.5, 0.62, 1.2, 0.5, 0.6, 1.35], ({ f, E, pro }) => {
  const v = E("vela");
  const o = suave(f, v, v + 5);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(6,8,34,${0.5 * o})` }} />
      {M("c3", pro, 0.5, 0.965, D_S, 0.43, CURA, { cara: f >= v - 8 && f < v + 4 ? "susto" : "chulo", manoB: { x: 130, y: -290 }, enMano: vela(1 - o, f), parpadeo: 6 }, LUZ_NOCHE)}
      <TextoEscena x={540} y={430} tam={150 * pop(f, v) + 1} color="#9ad4ff" giro={-4}>¡FFFU!</TextoEscena>
    </>
  );
});
const ElBuho = plano("camara", [0.45, 0.45, 1.2, 0.58, 0.5, 1.36], ({ f, E }) => {
  const c = E("choca");
  const t = suave(f, 0, c, Easing.in(Easing.quad));
  const g = Math.max(0, f - c);
  return (
    <>
      <Hilos />
      <Buho x={180 + t * 560 - Math.min(g, 12) * 5} y={860 - Math.sin(t * 3) * 90 + g * g * 0.35} s={1.35} f={g ? 0 : f} giro={g ? -Math.min(80, g * 7) : 6} mareado={g > 0} />
      <Impacto x={800} y={840} t={g / 16 - (g ? 0 : 1)} tam={420} />
      <TextoEscena x={540} y={400} tam={170 * pop(f, c) + 1} color={ROJO} giro={-7}>¡PUM!</TextoEscena>
    </>
  );
}, { tinte: "rgba(6,8,34,0.42)" });
const Tranquilo = plano("camara", [0.58, 0.45, 1.2, 0.42, 0.5, 1.34], ({ f, dur }) => {
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Hilos />
      <Murci x={60 + t * 960} y={820 + Math.sin(t * 15) * 190} s={1.25} f={f} giro={Math.cos(t * 15) * 22} />
      <TextoEscena x={540} y={400} tam={110 * pop(f, 22) + 1} color="#8ae070" giro={-4}>¡NI UNO!</TextoEscena>
    </>
  );
}, { tinte: "rgba(6,8,34,0.42)" });
const Como = plano("camara", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    {primerPlano("c4", f, dur, CURA, { cara: "susto", parpadeo: 5, mira: Math.sin(f / 8) }, LUZ_NOCHE)}
    <TextoEscena x={300} y={430} tam={210 * pop(f, 3) + 1} color="#f2d040" giro={-12}>?</TextoEscena>
    <TextoEscena x={790} y={400} tam={250 * pop(f, E("luz")) + 1} color="#f2d040" giro={12}>?</TextoEscena>
  </>
), { desenfoque: 7 });
const Rarisimo = plano("camara", [0.45, 0.62, 1.2, 0.55, 0.61, 1.34], ({ f, E, pro }) => (
  <>
    {M("c5", pro, 0.48, 0.965, D_S, 0.43, CURA, { cara: "chulo", manoB: { x: 150, y: -330 }, enMano: TuboMano, mira: 0.6, parpadeo: 5 }, LUZ_NOCHE)}
    <Cartel x={540} y={360} s={pop(f, E("rarísimo"))} fondo={ROJO} color="#fff" tam={62}>¡RARÍSIMO!</Cartel>
  </>
));
const Tubitos = plano("camara", [0.5, 0.45, 1.25, 0.5, 0.48, 1.4], ({ f, E }) => {
  const t = E("tubitos");
  return (
    <>
      <Murci x={540} y={930} s={2.5} f={f * 0.6} tubo={f >= t ? "abierto" : undefined} oreja={1.2} ojos={f >= t && f < t + 10 ? "cerrados" : "abiertos"} />
      <Cartel x={540} y={360} s={pop(f, t)} tam={56}>TUBITOS DE LATÓN</Cartel>
    </>
  );
}, { desenfoque: 8 });
const Abierto = plano("camara", [0.42, 0.45, 1.2, 0.58, 0.5, 1.34], ({ f, E, dur }) => {
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Hilos />
      <Murci x={100 + t * 880} y={840 + Math.sin(t * 13) * 180} s={1.3} f={f} tubo="abierto" giro={Math.cos(t * 13) * 20} />
      <Cartel x={540} y={340} s={pop(f, E("abierto"))} tam={56}>TUBO ABIERTO</Cartel>
      <TextoEscena x={540} y={510} tam={110 * pop(f, E("perfectos")) + 1} color="#8ae070" giro={-3}>¡PERFECTO!</TextoEscena>
    </>
  );
});
const Cera = plano("camara", [0.58, 0.45, 1.2, 0.42, 0.52, 1.34], ({ f, E }) => {
  const c = E("estrellan");
  const t = suave(f, 0, c, lineal);
  const g = Math.max(0, f - c);
  return (
    <>
      <Hilos />
      <Murci x={150 + t * 580 - Math.min(g, 12) * 5} y={820 + Math.sin(t * 9) * 110 + g * g * 0.3} s={1.35} f={g ? 0 : f * 1.4} tubo="cera" giro={g ? Math.min(150, g * 9) : Math.sin(f / 3) * 24} ojos={g ? "mareado" : "abiertos"} />
      <Impacto x={800} y={840} t={g / 16 - (g ? 0 : 1)} tam={420} />
      <Cartel x={540} y={340} s={pop(f, E("cera"))} tam={56}>TUBO CON CERA</Cartel>
      <TextoEscena x={540} y={510} tam={125 * pop(f, c) + 1} color={ROJO} giro={-6}>¡CATAPUM!</TextoEscena>
    </>
  );
});
const Oido = plano("camara", [0.5, 0.62, 1.18, 0.5, 0.6, 1.32], ({ f, E, pro }) => {
  const o = E("oído");
  return (
    <>
      <Halo x={540} y={800} r={420 * pop(f, o) + 1} semilla={6} color="255,230,140" />
      {M("c6", pro, 0.5, 0.965, D_S, 0.43, CURA, { cara: "feliz", arriba: Math.abs(Math.sin(f / 4)) * 0.05, manoA: { x: -150, y: -400 }, manoB: { x: 150, y: -400 }, parpadeo: 5 }, LUZ_INTERIOR)}
      <Cartel x={540} y={370} s={pop(f, o)} fondo="#2a8a3a" color="#fff" tam={64}>¡POR EL OÍDO!</Cartel>
    </>
  );
});
const NoCreen = plano("salon", [0.45, 0.62, 1.15, 0.55, 0.61, 1.3], ({ f, E, pro }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 3 + k)) * 0.06;
  return (
    <>
      {M("s1", pro, 0.3, 0.905, D_S, 0.35, SABIO, { cara: "feliz", arriba: r(0), parpadeo: 3 }, LUZ_INTERIOR)}
      {M("s2", pro, 0.7, 0.905, D_S, 0.35, SABIO2, { cara: "feliz", arriba: r(1.3), parpadeo: 7 }, LUZ_INTERIOR, true)}
      <TextoEscena x={540} y={420} tam={150 * pop(f, E("ningún")) + 1} color={ROJO} giro={-6}>¡BAH!</TextoEscena>
    </>
  );
});
const Oir = plano("salon", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    {primerPlano("s3", f, dur, SABIO, { cara: "chulo", habla: true, parpadeo: 5, manoB: { x: 140, y: -330 } }, LUZ_INTERIOR)}
    <Cartel x={540} y={340} s={pop(f, E("Oír"))} tam={64}>«¿OÍR QUÉ?»</Cartel>
    <Cartel x={540} y={500} s={pop(f, E("silencio"))} fondo={ROJO} color="#fff" tam={50} giro={3}>¡SI NO SUENAN!</Cartel>
  </>
), { desenfoque: 7 });
const Tacto = plano("salon", [0.55, 0.62, 1.2, 0.45, 0.6, 1.34], ({ f, E, pro }) => {
  const t = E("tacto");
  return (
    <>
      <Murci x={240} y={740 + Math.sin(f / 6) * 20} s={1.2} f={f} />
      {M("s4", pro, 0.6, 0.95, D_S, 0.42, SABIO2, { cara: "chulo", habla: true, manoB: { x: 170, y: -330 }, parpadeo: 5 }, LUZ_INTERIOR, true)}
      <Cartel x={540} y={360} s={pop(f, t)} tam={64}>¡ES EL TACTO!</Cartel>
      <Cartel x={540} y={520} s={pop(f, t + 12)} fondo={ROJO} color="#fff" tam={48} giro={-5}>FALSO</Cartel>
    </>
  );
});
const Olvida = plano("camara", [0.5, 0.6, 1.32, 0.5, 0.58, 1.12], ({ f, pro }) => (
  <>
    <TextoEscena x={540} y={410} tam={200} color="#fff" giro={-2}>{Math.min(1937, 1800 + Math.floor(f * 3.6))}</TextoEscena>
    {M("c7", pro, 0.5, 0.965, D_S, 0.43, CURA, { cara: "triste", gota: 0.5, parpadeo: 2, manoB: { x: 140, y: -250 }, enMano: TuboMano }, LUZ_LUNA)}
  </>
), { tinte: "rgba(20,20,50,0.4)" });
const Nadie = plano("bosque", [0.5, 0.5, 1.2, 0.5, 0.5, 1.36], ({ f, E }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={860} t={(f - a) / 10} />
      <Murci x={540} y={900 + Math.sin(f / 7) * 20} s={2.1 + suave(f, a, a + 8) * 0.6} f={f} />
    </>
  );
}, { desenfoque: 6, bloom: 0.7 });
const Lab = plano("laboratorio", [0.4, 0.5, 1.12, 0.58, 0.56, 1.26], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={400} tam={210 * pop(f, E("treinta")) + 1} color="#f2d040" giro={-3}>1938</TextoEscena>
    <Aparato x={540} y={1210} s={1.05} aguja={-0.8 + Math.sin(f / 9) * 0.06} f={f} />
  </>
));
const Griffin = plano("laboratorio", [0.55, 0.62, 1.16, 0.45, 0.61, 1.3], ({ f, E, pro }) => (
  <>
    <Murci x={250} y={700 + Math.sin(f / 6) * 25} s={0.75} f={f} /><Murci x={820} y={620 + Math.sin(f / 5 + 2) * 25} s={0.6} f={f + 4} />
    {M("g1", pro, 0.15 + suave(f, 0, 45) * 0.32, 0.95, D_S, 0.42, GRIFFIN, { cara: "feliz", andar: f < 45 ? f / 3 : undefined, manoB: { x: 140, y: -290 }, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={350} s={pop(f, E("Donald"))} tam={58}>DONALD GRIFFIN</Cartel>
    <Cartel x={540} y={500} s={pop(f, E("estudiante"))} fondo={ROJO} color="#fff" tam={46} giro={3}>ESTUDIANTE</Cartel>
  </>
));
const Loco = plano("laboratorio", [0.5, 0.52, 1.2, 0.5, 0.55, 1.4], ({ f, E }) => {
  const l = E("vuelve");
  const v = f >= l ? 1 : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${v * Math.sin(f * 2.6) * 9}px, ${v * Math.cos(f * 2.1) * 7}px)` }}>
      <Aparato x={540} y={1210} s={1.3} aguja={v ? 0.85 + Math.sin(f * 1.9) * 0.25 : -0.8 + suave(f, 0, l) * 1.2} f={f} />
      <TextoEscena x={540} y={330} tam={140 * pop(f, l) + 1} color={ROJO} giro={-5}>¡PIII! ¡PIII!</TextoEscena>
    </div>
  );
}, { desenfoque: 4 });
const Gritando = plano("bosque", [0.5, 0.48, 1.25, 0.5, 0.5, 1.4], ({ f, E }) => {
  const g = E("gritando");
  return (
    <>
      {f >= g - 12 && <Ondas x={540} y={960} f={f} ang={90} abre={175} max={700} n={6} />}
      <Murci x={540 + (f >= g ? Math.sin(f * 2) * 6 : 0)} y={880} s={2.2} f={f} boca={f >= g - 12 ? 1 : 0} />
      <Cartel x={540} y={360} s={pop(f, g)} fondo={ROJO} color="#fff" tam={68}>¡GRITANDO!</Cartel>
    </>
  );
}, { desenfoque: 5 });
const Agudos = plano("laboratorio", [0.45, 0.62, 1.2, 0.55, 0.6, 1.32], ({ f, E, pro }) => (
  <>
    <Ondas x={250} y={740} f={f} ang={40} max={620} n={6} />
    <Murci x={250} y={700} s={1.0} f={f} boca={1} giro={-12} />
    {M("g2", pro, 0.66, 0.95, D_S, 0.42, GRIFFIN, { cara: f >= E("oímos") ? "susto" : "normal", manoA: { x: -135, y: -330 }, mira: -0.7, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={350} s={pop(f, E("agudos"))} tam={56}>ULTRASONIDOS</Cartel>
    <TextoEscena x={770} y={560} tam={110 * pop(f, E("nosotros")) + 1} color="#fff" giro={6}>¿...?</TextoEscena>
  </>
));
const Polilla: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => {
  const a = 0.6 + 0.4 * Math.sin(f * 1.4);
  return <Suelto x={x} y={y} s={s}><g stroke={TINTA} strokeWidth={7}><path d={`M 0 0 Q ${-110 * a} -110 ${-130 * a} -10 Q ${-90 * a} 70 0 24 Z M 0 0 Q ${110 * a} -110 ${130 * a} -10 Q ${90 * a} 70 0 24 Z`} fill="#e8d8b0" /><ellipse cx={0} cy={12} rx={17} ry={46} fill="#a08050" /><path d="M -6 -30 L -26 -66 M 6 -30 L 26 -66" fill="none" strokeWidth={5} /></g></Suelto>;
};
const Rebota = plano("bosque", [0.45, 0.5, 1.15, 0.55, 0.52, 1.25], ({ f, E }) => {
  const r = E("rebota");
  return (
    <>
      <Ondas x={270} y={860} f={f} ang={0} max={560} n={5} abre={30} />
      {f >= r && <Ondas x={820} y={860} f={f} ang={180} max={520} n={4} color="#8ae0ff" abre={30} />}
      <Murci x={230} y={860} s={1.15} f={f} boca={1} />
      <Polilla x={860} y={860 + Math.sin(f / 5) * 14} s={1.05} f={f} />
      <Cartel x={390} y={380} s={pop(f, 4)} fondo="#ffd860" tam={58}>GRITO</Cartel>
      <Cartel x={720} y={520} s={pop(f, r)} fondo="#8ae0ff" tam={58} giro={3}>¡REBOTA!</Cartel>
    </>
  );
}, { desenfoque: 3, tinte: "rgba(6,8,34,0.3)" });
const Mapa = plano("bosque", [0.5, 0.48, 1.2, 0.5, 0.46, 1.34], ({ f, E }) => {
  const m = E("dibuja");
  const t = suave(f, m - 6, m + 24, lineal);
  const linea = { fill: "none", stroke: "#8ae0ff", strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - t };
  return (
    <>
      <Ondas x={540} y={620} f={f} ang={90} color="#8ae0ff" max={620} n={6} abre={70} />
      <svg style={{ position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 0 14px #4ac0ff)" }} width={1080} height={1920}>
        <path d="M 60 1200 L 60 520 Q 160 420 240 540 L 200 1200 M 200 760 L 330 660" {...linea} /><path d="M 1020 1200 L 1000 480 Q 900 420 850 560 L 890 1200 M 880 800 L 760 700" {...linea} />
        <path d="M 60 1200 Q 540 1100 1020 1200 M 160 1130 L 920 1130 M 260 1060 L 820 1060" {...linea} /><path d="M 540 900 Q 440 800 430 890 Q 450 960 540 924 Q 630 960 650 890 Q 640 800 540 900 Z" {...linea} stroke="#ffd860" />
      </svg>
      <Murci x={540} y={600} s={0.95} f={f} boca={0.7} ojos="cerrados" oreja={1.25} />
      <Cartel x={540} y={350} s={pop(f, E("mapa"))} fondo="#8ae0ff" tam={60}>¡UN MAPA!</Cartel>
    </>
  );
}, { desenfoque: 8, tinte: "rgba(4,6,30,0.68)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys161",
    fondos: ["camara", "salon", "laboratorio", "bosque"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerCamara(false), empieza: null, entrada: "nada" },
      { C: Orejas, empieza: "ven con", entrada: "barrido" },
      { C: Italia, empieza: "Italia", entrada: "barrido" },
      { C: Lazzaro, empieza: "Lazzaro", entrada: "barrido" },
      { C: Apaga, empieza: "apaga", entrada: "fundido" },
      { C: ElBuho, empieza: "A oscuras", entrada: "barrido" },
      { C: Tranquilo, empieza: "Pero el", entrada: "barrido" },
      { C: Como, empieza: "Cómo", entrada: "barrido" },
      { C: Rarisimo, empieza: "Entonces", entrada: "barrido" },
      { C: Tubitos, empieza: "les pone", entrada: "fundido" },
      { C: Abierto, empieza: "Con el", entrada: "barrido" },
      { C: Cera, empieza: "Con el", vez: 1, entrada: "barrido" },
      { C: Oido, empieza: "Se guían", entrada: "barrido" },
      { C: NoCreen, empieza: "Pero casi", entrada: "barrido" },
      { C: Oir, empieza: "Oír", entrada: "fundido" },
      { C: Tacto, empieza: "Deciden", entrada: "barrido" },
      { C: Olvida, empieza: "y su idea", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Lab, empieza: "En mil", entrada: "barrido" },
      { C: Griffin, empieza: "el estudiante", entrada: "fundido" },
      { C: Loco, empieza: "Y el aparato", entrada: "barrido" },
      { C: Gritando, empieza: "No iban", entrada: "barrido" },
      { C: Agudos, empieza: "Gritos", entrada: "barrido" },
      { C: Rebota, empieza: "El grito", entrada: "barrido" },
      { C: Mapa, empieza: "y el eco", entrada: "fundido" },
      { C: hacerCamara(true), empieza: "Qué más", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "ven con" },
      { archivo: "pop.wav", en: "Italia" },
      { archivo: "ding.wav", en: "Spallanzani" },
      { archivo: "whoosh2.wav", en: "vela", vol: 0.8 },
      { archivo: "golpe.wav", en: "choca" },
      { archivo: "whoosh.wav", en: "murciélago" },
      { archivo: "tok.wav", en: "Cómo" },
      { archivo: "pop.wav", en: "rarísimo" },
      { archivo: "tok.wav", en: "tubitos" },
      { archivo: "ding.wav", en: "perfectos" },
      { archivo: "impacto.wav", en: "estrellan", vol: 0.5 },
      { archivo: "aplausos.wav", en: "oído", vol: 0.35, corta: 0.8 },
      { archivo: "golpe.wav", en: "ningún" },
      { archivo: "tok.wav", en: "Oír" },
      { archivo: "pop.wav", en: "tacto" },
      { archivo: "tictac.wav", en: "olvida", corta: 1.2 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "treinta" },
      { archivo: "paso_1.wav", en: "estudiante" },
      { archivo: "despertador.wav", en: "vuelve", vol: 0.4, corta: 0.9 },
      { archivo: "silbato.wav", en: "gritando", vol: 0.3, corta: 0.6 },
      { archivo: "tok.wav", en: "agudos" },
      { archivo: "whoosh.wav", en: "grito" },
      { archivo: "tok.wav", en: "rebota" },
      { archivo: "ding.wav", en: "mapa" },
    ],
  },
  CURA,
  { bucle: "Qué más" },
);
