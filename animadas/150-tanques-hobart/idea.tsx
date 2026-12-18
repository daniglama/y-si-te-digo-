// Short 150 · Los tanques «de risa» de Percy Hobart (Segunda Guerra Mundial): jubilado en 1940, cabo de la Home Guard,
// rescatado por Churchill; sus «Funnies» (Crab, AVRE con puente o fajina, DD nadador) abrieron camino el Día D.
// Fuentes: Imperial War Museums; Winston Churchill Society (Finest Hour 137); The Tank Museum; UCL Discovery.
// Fondos: taller, pueblo, despacho, playa. GANCHO → HISTORIA → PUENTE → BUCLE. Tono divulgativo, sin símbolos ni violencia gráfica.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const HOBART: Personaje = { ropa: "#9a8a58", ropaOscura: "#7c6e44", botones: "#e8c860", sombrero: "gorra", colorSombrero: "#6a5a38", pelo: "#a8a8a8", zapatos: "#3a2a1a", fijo: true };
const HOBART_CABO: Personaje = { ropa: "#7a7a50", ropaOscura: "#5e5e3c", botones: "#9a8a58", sombrero: "gorro", colorSombrero: "#5e5e3c", pelo: "#a8a8a8", zapatos: "#3a2a1a", fijo: true };
const JEFE: Personaje = { ropa: "#a89060", ropaOscura: "#8a7448", botones: "#f2d040", sombrero: "gorra", colorSombrero: "#a03030", pelo: "#bcbcbc", bigote: "#bcbcbc", zapatos: "#3a2a1a", fijo: true };
const VECINO: Personaje = { ropa: "#6a5a4a", ropaOscura: "#4e4236", botones: null, sombrero: "gorra", colorSombrero: "#4a4038", pelo: "#3a2a1a", zapatos: "#2a2a2a" };
const AMIGO: Personaje = { ropa: "#4a4a5a", ropaOscura: "#363646", botones: "#d8d8d8", sombrero: "bombin", colorSombrero: "#2a2a2a", pelo: "#3a3a3a", zapatos: "#1a1a1a" };
const CHURCHILL: Personaje = { ropa: "#2a2a34", ropaOscura: "#1c1c24", botones: "#d8d8d8", bufanda: "#3a5a8a", sombrero: "bombin", colorSombrero: "#1a1a1a", pelo: "#d8c8b0", zapatos: "#1a1a1a", fijo: true };
const SOLDADO: Personaje = { ropa: "#6a7048", ropaOscura: "#535838", botones: "#c8b060", sombrero: "gorro", colorSombrero: "#5a6040", pelo: "#3a2a1a", zapatos: "#3a2a1a" };

const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const VERDE = "#5e6a3c";

const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Sello en diagonal. */
const Sello: React.FC<{ x: number; y: number; s: number; texto: string; color?: string }> = ({ x, y, s, texto, color = ROJO }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${(2 - s) * (s > 0 ? 1 : 0) + 0.001})`, opacity: s, border: `12px solid ${color}`, borderRadius: 14, padding: "8px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 96, color, letterSpacing: 4, background: "rgba(255,255,255,0.15)" }}>
    {texto}
  </div>
);

type Tipo = "normal" | "cangrejo" | "puente" | "haz" | "nadador";
/** Tanque de dibujo (pies en x,y). `t` = fotograma para animar cadenas/ruedas; `suelta` 0..1 deja caer el puente o el haz. */
const Tanque: React.FC<{ x: number; y: number; s: number; tipo?: Tipo; t?: number; suelta?: number; voltear?: boolean; agua?: boolean }> = ({ x, y, s, tipo = "normal", t = 0, suelta = 0, voltear = false, agua = false }) => {
  const g = (t * 18) % 360;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${(voltear ? -1 : 1) * (s + 0.001)} ${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        {tipo === "nadador" && <path d="M -300 -60 L -290 -250 L 290 -250 L 300 -60 Z" fill="#d8c8a0" />}
        {tipo === "nadador" && [-200, -100, 0, 100, 200].map((k) => <line key={k} x1={k} y1={-250} x2={k + 4} y2={-60} stroke="#a8986e" strokeWidth={6} />)}
        {/* orugas */}
        <rect x={-270} y={-110} width={540} height={110} rx={55} fill="#3a3a36" />
        {[-200, -100, 0, 100, 200].map((k) => (
          <g key={k} transform={`translate(${k} -55) rotate(${g})`}>
            <circle r={38} fill="#6a6a60" />
            <line x1={-30} y1={0} x2={30} y2={0} strokeWidth={6} />
          </g>
        ))}
        {/* casco y torreta */}
        <path d="M -250 -110 L -220 -190 L 220 -190 L 260 -110 Z" fill={VERDE} />
        <rect x={-110} y={-270} width={200} height={84} rx={20} fill={VERDE} />
        <rect x={86} y={-246} width={210} height={26} rx={10} fill="#4a5430" />
        <circle cx={-40} cy={-150} r={10} fill="#c8c8a0" strokeWidth={4} />
        {tipo === "cangrejo" && (
          <g>
            <line x1={200} y1={-170} x2={400} y2={-70} strokeWidth={16} />
            <circle cx={400} cy={-70} r={34} fill="#6a6a60" />
            {Array.from({ length: 9 }).map((_, i) => {
              const a = ((g * 2 + i * 40) * Math.PI) / 180;
              return <line key={i} x1={400} y1={-70} x2={400 + Math.cos(a) * 90} y2={-70 + Math.sin(a) * 90} strokeWidth={7} />;
            })}
          </g>
        )}
        {tipo === "puente" && (
          <g transform={`translate(220 -200) rotate(${suelta * 72})`}>
            <rect x={-20} y={-24} width={360} height={36} fill="#9a7a4a" />
            {[40, 120, 200, 280].map((k) => <line key={k} x1={k} y1={-24} x2={k} y2={12} strokeWidth={5} />)}
          </g>
        )}
        {tipo === "haz" && (
          <g transform={`translate(${suelta * 300} ${-330 + suelta * 290})`}>
            <rect x={-150} y={-60} width={300} height={120} rx={60} fill="#8a6a3a" />
            {[-30, 0, 30].map((k) => <line key={k} x1={-140} y1={k} x2={140} y2={k} strokeWidth={5} stroke="#5a4020" />)}
            <line x1={-60} y1={-60} x2={-60} y2={60} strokeWidth={9} />
            <line x1={60} y1={-60} x2={60} y2={60} strokeWidth={9} />
          </g>
        )}
        {agua && <rect x={-420} y={-120} width={840} height={200} fill="rgba(60,120,170,0.85)" stroke="none" />}
        {agua && <path d={`M -420 -120 ${Array.from({ length: 14 }).map((_, i) => `Q ${-390 + i * 60} ${-140 + Math.sin(t / 5 + i) * 8} ${-360 + i * 60} -120`).join(" ")}`} fill="none" stroke="#e8f4ff" strokeWidth={8} />}
      </g>
    </svg>
  );
};

/** Mina (disco) en la arena. */
const Mina: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s})`} stroke={TINTA} strokeWidth={6}>
      <ellipse rx={46} ry={16} fill="#5a5a50" />
      <rect x={-10} y={-26} width={20} height={14} fill="#8a8a80" />
    </g>
  </svg>
);

/** Zanja. */
const Zanja: React.FC<{ x: number; y: number; ancho: number; relleno?: number }> = ({ x, y, ancho, relleno = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <path d={`M ${-ancho / 2} 0 L ${-ancho / 2 + 40} 90 L ${ancho / 2 - 40} 90 L ${ancho / 2} 0 Z`} fill="#4a3a28" stroke={TINTA} strokeWidth={8} />
    {relleno > 0 && <rect x={-ancho / 2 + 40} y={90 - 90 * relleno} width={ancho - 80} height={90 * relleno} fill="#8a6a3a" stroke={TINTA} strokeWidth={6} />}
  </svg>
);

/** Periódico. */
const Periodico: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = -6 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 300, height: 380, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: "#f4efe2", border: `7px solid ${TINTA}`, borderRadius: 6, padding: 18, boxSizing: "border-box", fontFamily: "Montserrat", fontWeight: 900, color: TINTA }}>
    <div style={{ fontSize: 40, borderBottom: `6px solid ${TINTA}`, paddingBottom: 6 }}>¡HOBART!</div>
    {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ height: 14, background: "#b8b0a0", marginTop: 18, width: `${90 - (i % 3) * 15}%` }} />)}
  </div>
);

type Ctx = { f: number; E: (t: string, vez?: number) => number; pro: Proyeccion; dur: number };
type Mov = [number, number, number, number, number, number]; // x0 y0 zoom0 → x1 y1 zoom1
/** Plano genérico: fondo con la cámara moviéndose de un encuadre a otro (vuelta: va y vuelve al de inicio). */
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
/** Muñeco sobre el fondo en (u, v, d). */
const M = (id: string, pro: Proyeccion, u: number, v: number, d: number, alto: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_INTERIOR, voltear = false) => {
  const p = pro(u, v, d);
  return <Muneco key={id} id={id} x={p.x} y={p.y} escala={escalaMuneco(p, alto)} personaje={personaje} pose={pose} luz={luz} voltear={voltear} />;
};
const primerPlano = (id: string, f: number, dur: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_INTERIOR) => {
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return <Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={personaje} pose={pose} luz={luz} />;
};

// 1 y último: Hobart en su taller junto al Cangrejo, con las cadenas girando (acción rara sin contexto).
const hacerTaller = (vuelta: boolean) =>
  plano(
    "taller",
    [0.5, 0.62, 1.1, 0.53, 0.6, 1.24],
    ({ f, pro }) => {
      const p = pro(0.62, 0.92, 0.8);
      return (
        <>
          <Tanque x={p.x - 120} y={p.y - 20} s={0.95} tipo="cangrejo" t={f} voltear />
          {M("t1", pro, 0.74, 0.93, 0.82, 0.3, HOBART, { cara: "chulo", manoA: { x: -160, y: -300 }, mira: -0.6, parpadeo: 10 })}
        </>
      );
    },
    { vuelta, mano: 0 },
  );

const Presenta = plano("taller", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("t2", f, dur, HOBART, { cara: "chulo", parpadeo: 5, mira: 0.3 })}
    <Cartel x={540} y={300} s={pop(f, E("Percy"))} tam={58}>
      GRAL. PERCY HOBART
    </Cartel>
  </>
), { desenfoque: 8 });

const Inventa = plano("taller", [0.4, 0.62, 1.2, 0.55, 0.6, 1.3], ({ f, E, pro }) => {
  const r = E("raros");
  return (
    <>
      <Halo x={300} y={560} r={200} semilla={2} />
      <TextoEscena x={300} y={560} tam={160 * pop(f, E("inventar")) + 1} color="#f2d040">
        ?!
      </TextoEscena>
      <Cartel x={720} y={420} s={pop(f, r)} fondo="#3a5a8a" color="#fff" tam={46} giro={4}>
        PLANOS SECRETOS
      </Cartel>
      {M("t3", pro, 0.52, 0.92, 0.8, 0.3, HOBART, { cara: "feliz", manoB: { x: 160, y: -380 }, manoA: { x: -150, y: -320 }, salto: f >= r ? Math.max(0, 1 - (f - r) / 8) : 0, parpadeo: 2 })}
    </>
  );
});

const TresInventos = plano("taller", [0.5, 0.6, 1.35, 0.5, 0.6, 1.5], ({ f, E }) => {
  const a = E("nadaban");
  const b = E("limpiaban");
  const c = E("puentes");
  return (
    <>
      <Tanque x={540} y={560} s={0.7 * pop(f, a)} tipo="nadador" t={f} agua />
      <Tanque x={540} y={940} s={0.7 * pop(f, b)} tipo="cangrejo" t={f} />
      <Tanque x={540} y={1650} s={0.7 * pop(f, c)} tipo="puente" t={f} />
    </>
  );
}, { desenfoque: 10, tinte: "rgba(20,20,30,0.25)" });

const Disparate = plano("despacho", [0.45, 0.62, 1.15, 0.55, 0.6, 1.28], ({ f, E, pro }) => {
  const d = E("disparate");
  const risa = f >= d ? Math.abs(Math.sin((f - d) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, d)} fondo={ROJO} color="#fff" tam={64}>
        ¡QUÉ DISPARATE!
      </Cartel>
      {M("t5a", pro, 0.3, 0.92, 0.8, 0.29, JEFE, { cara: f >= d ? "feliz" : "chulo", arriba: risa * 0.06, manoA: { x: -120, y: -240 }, parpadeo: 4 })}
      {M("t5b", pro, 0.48, 0.92, 0.8, 0.29, JEFE, { cara: f >= d ? "feliz" : "chulo", arriba: risa * 0.05, manoB: { x: 140, y: -200 }, parpadeo: 9 })}
      {M("t5c", pro, 0.75, 0.93, 0.82, 0.3, HOBART, { cara: f >= d ? "enfadado" : "normal", gota: suave(f, d, d + 20), parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Jubilado = plano("despacho", [0.55, 0.6, 1.3, 0.5, 0.58, 1.18], ({ f, E, pro }) => {
  const j = E("jubilaron");
  return (
    <>
      <TextoEscena x={540} y={300} tam={170 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={-3}>
        1940
      </TextoEscena>
      <Sello x={540} y={620} s={suave(f, j, j + 6)} texto="JUBILADO" />
      {M("t6", pro, 0.5, 0.92, 0.8, 0.3, HOBART, { cara: f >= j ? "triste" : "susto", parpadeo: 6 })}
    </>
  );
});

const Cabo = plano("pueblo", [0.35, 0.62, 1.15, 0.6, 0.6, 1.2], ({ f, E, pro }) => {
  const c = E("cabo");
  const g = E("guardias");
  const paso = suave(f, g, g + 60, lineal);
  return (
    <>
      <Cartel x={540} y={300} s={pop(f, c)} tam={64}>
        CABO
      </Cartel>
      <Cartel x={540} y={450} s={pop(f, g)} fondo="#3a5a8a" color="#fff" tam={40} giro={3}>
        MILICIA DE VOLUNTARIOS
      </Cartel>
      {M("t7a", pro, 0.38 + paso * 0.12, 0.92, 0.8, 0.3, HOBART_CABO, { cara: "triste", palo: { x: 60, y: -520 }, andar: f >= g ? f / 4 : undefined, parpadeo: 3 }, LUZ_DIA)}
      {f >= g - 3 && M("t7b", pro, 0.62 + paso * 0.12, 0.92, 0.8, 0.28, VECINO, { cara: "feliz", andar: f / 4, parpadeo: 8 }, LUZ_DIA)}
    </>
  );
});

const NadaPasa = plano("pueblo", [0.5, 0.58, 1.05, 0.5, 0.6, 1.12], ({ f, E, pro }) => {
  const n = E("nada");
  return (
    <>
      <TextoEscena x={540} y={360} tam={120 * pop(f, E("meses")) + 1} color="#fff" giro={-3}>
        MESES…
      </TextoEscena>
      {M("t8", pro, 0.5, 0.92, 0.8, 0.3, HOBART_CABO, { cara: f >= n ? "dormido" : "triste", palo: { x: 60, y: -520 }, parpadeo: 2 }, LUZ_DIA)}
      {f >= n && <TextoEscena x={700} y={820} tam={90} color="#bfe6ff" giro={-8}>Zzz</TextoEscena>}
    </>
  );
}, { tinte: "rgba(30,40,70,0.15)" });

const Amigo = plano("pueblo", [0.6, 0.6, 1.2, 0.45, 0.6, 1.3], ({ f, E, pro }) => {
  const p = E("periódico");
  const q = pro(0.42, 0.92, 0.8);
  return (
    <>
      {M("t9", pro, 0.42, 0.92, 0.8, 0.3, AMIGO, { cara: "chulo", manoB: { x: 170, y: -330 }, parpadeo: 5, habla: true }, LUZ_DIA)}
      <Periodico x={q.x + 230} y={q.y - 520} s={pop(f, p)} />
      <Cartel x={540} y={300} s={pop(f, E("amigo"))} tam={46}>
        UN EXPERTO MILITAR
      </Cartel>
    </>
  );
});

const LeeChurchill = plano("despacho", [0.5, 0.62, 1.2, 0.5, 0.6, 1.4], ({ f, E, pro }) => {
  const c = E("Churchill");
  const q = pro(0.5, 0.92, 0.8);
  return (
    <>
      <Periodico x={q.x + 220} y={q.y - 520} s={1} giro={8} />
      {M("t10", pro, 0.5, 0.92, 0.8, 0.31, CHURCHILL, { cara: f >= c + 8 ? "susto" : "normal", manoB: { x: 170, y: -330 }, salto: f >= c + 8 ? Math.max(0, 1 - (f - c - 8) / 6) : 0, parpadeo: 7 })}
      <Cartel x={540} y={300} s={pop(f, c)} fondo="#3a5a8a" color="#fff" tam={56}>
        WINSTON CHURCHILL
      </Cartel>
    </>
  );
});

const Devuelve = plano("despacho", [0.42, 0.6, 1.2, 0.58, 0.6, 1.25], ({ f, E, pro }) => {
  const m = E("mando");
  return (
    <>
      {M("t11a", pro, 0.36, 0.92, 0.8, 0.3, CHURCHILL, { cara: "feliz", manoB: { x: 190, y: -230 }, parpadeo: 2 })}
      {M("t11b", pro, 0.64, 0.92, 0.8, 0.3, HOBART, { cara: f >= m ? "feliz" : "susto", manoA: { x: -190, y: -230 }, parpadeo: 6 }, LUZ_INTERIOR, true)}
      <Cartel x={540} y={330} s={pop(f, m)} fondo="#2a8a3a" color="#fff" tam={52}>
        ¡VUELVE AL MANDO!
      </Cartel>
    </>
  );
});

const Ano43 = plano("taller", [0.5, 0.6, 1.4, 0.5, 0.62, 1.2], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={760} tam={230 * pop(f, E("tres")) + 1} color="#f2d040" giro={-3}>
      1943
    </TextoEscena>
  </>
), { desenfoque: 8, tinte: "rgba(10,10,20,0.3)" });

const Encargo = plano("taller", [0.45, 0.62, 1.15, 0.55, 0.6, 1.25], ({ f, E, pro }) => {
  const s = E("secreto");
  const d = E("desembarco");
  return (
    <>
      <Sello x={540} y={320} s={suave(f, s, s + 6)} texto="SECRETO" />
      <Cartel x={540} y={520} s={pop(f, d)} fondo="#3a5a8a" color="#fff" tam={48} giro={3}>
        DESEMBARCO: NORMANDÍA
      </Cartel>
      {M("t13", pro, 0.5, 0.92, 0.8, 0.3, HOBART, { cara: f >= d ? "chulo" : "susto", manoB: { x: 150, y: -360 }, parpadeo: 4 })}
    </>
  );
});

const Graciosos = plano("taller", [0.62, 0.6, 1.1, 0.4, 0.6, 1.2], ({ f, E, pro }) => {
  const g = E("graciosos");
  const risa = f >= g ? Math.abs(Math.sin((f - g) / 3)) : 0;
  const p = pro(0.5, 0.92, 0.8);
  return (
    <>
      <Tanque x={p.x} y={p.y - 160} s={0.7} tipo="haz" t={f} />
      {M("t14a", pro, 0.2, 0.93, 0.82, 0.29, SOLDADO, { cara: "feliz", arriba: risa * 0.06, parpadeo: 3 })}
      {M("t14b", pro, 0.82, 0.93, 0.82, 0.29, SOLDADO, { cara: "feliz", arriba: risa * 0.05, manoA: { x: -140, y: -250 }, parpadeo: 7 }, LUZ_INTERIOR, true)}
      <Cartel x={540} y={330} s={pop(f, g)} fondo={ROJO} color="#fff" tam={58}>
        «LOS GRACIOSOS»
      </Cartel>
    </>
  );
});

const Nadie = plano("taller", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("t15", f, dur, HOBART, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const DiaD = plano("playa", [0.5, 0.6, 1.05, 0.5, 0.62, 1.2], ({ f, E, pro }) => {
  const d = E("Día", 1);
  const av = suave(f, d, d + 80, lineal);
  const p = { ...pro(0.5, 0.9, 0.75), y: 1720 };
  return (
    <>
      <TextoEscena x={540} y={300} tam={110 * pop(f, d) + 1} color="#fff" giro={-3}>
        6 JUNIO 1944
      </TextoEscena>
      <Tanque x={p.x - 300 + av * 160} y={p.y} s={0.75} tipo="cangrejo" t={f} />
      <Tanque x={p.x + 260 + av * 80} y={p.y - 200} s={0.5} tipo="normal" t={f} />
    </>
  );
});

const Camino = plano("playa", [0.4, 0.6, 1.2, 0.6, 0.6, 1.3], ({ f, E }) => (
  <>
    <Cartel x={330} y={560} s={pop(f, E("británicas"))} fondo="#3a5a8a" color="#fff" tam={44} giro={-4}>
      PLAYAS BRITÁNICAS
    </Cartel>
    <Cartel x={740} y={760} s={pop(f, E("canadienses"))} fondo={ROJO} color="#fff" tam={44} giro={4}>
      Y CANADIENSES
    </Cartel>
    <Tanque x={540} y={1650} s={0.8} tipo="normal" t={f} />
    <TextoEscena x={540} y={330} tam={90 * pop(f, E("abrieron")) + 1} color="#f2d040">
      ¡ABREN CAMINO!
    </TextoEscena>
  </>
));

const Minas = plano("playa", [0.5, 0.62, 1.25, 0.5, 0.64, 1.4], ({ f, E, pro }) => {
  const m = E("minas", 1);
  const z = E("zanjas");
  const p = { ...pro(0.5, 0.9, 0.75), y: 1720 };
  return (
    <>
      {[[-300, 30], [-120, 80], [80, 20], [260, 70]].map(([dx, dy], i) => (
        <Mina key={i} x={p.x + dx} y={p.y + dy - 260} s={2 * pop(f, m + i * 3)} />
      ))}
      <Zanja x={p.x} y={p.y - 80} ancho={620 * pop(f, z) + 90} />
      <Cartel x={300} y={330} s={pop(f, m)} fondo={ROJO} color="#fff" tam={52}>
        MINAS
      </Cartel>
      <Cartel x={770} y={460} s={pop(f, z)} tam={52} giro={4}>
        ZANJAS
      </Cartel>
    </>
  );
});

const Cangrejo = plano("playa", [0.42, 0.62, 1.3, 0.55, 0.62, 1.45], ({ f, E, pro }) => {
  const c = E("Cangrejo");
  const p = { ...pro(0.45, 0.9, 0.75), y: 1720 };
  return (
    <>
      <Tanque x={p.x - 60} y={p.y} s={0.95} tipo="cangrejo" t={f * 1.5} />
      <Cartel x={540} y={300} s={pop(f, c)} fondo="#e07a2a" color="#fff" tam={60}>
        EL CANGREJO
      </Cartel>
      <Cartel x={540} y={470} s={pop(f, E("cadenas"))} tam={44} giro={3}>
        CADENAS QUE GIRAN
      </Cartel>
    </>
  );
});

const Estallan = plano("playa", [0.55, 0.62, 1.3, 0.45, 0.62, 1.4], ({ f, E, pro }) => {
  const e = E("estallar");
  const av = suave(f, 0, 90, lineal);
  const p = { ...pro(0.45, 0.9, 0.75), y: 1720 };
  const tx = p.x - 380 + av * 260;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const mx = p.x + 120 + i * 170;
        const t0 = e + i * 9;
        return f < t0 ? <Mina key={i} x={mx} y={p.y - 20} s={1.2} /> : <Impacto key={i} x={mx} y={p.y - 60} t={(f - t0) / 10} tam={260} color="#ffd070" />;
      })}
      <Tanque x={tx} y={p.y} s={0.8} tipo="cangrejo" t={f * 1.5} />
      <Cartel x={540} y={330} s={pop(f, E("antes"))} fondo="#2a8a3a" color="#fff" tam={48}>
        ¡ANTES DE PASAR!
      </Cartel>
    </>
  );
});

const PuenteHaz = plano("playa", [0.5, 0.6, 1.2, 0.5, 0.62, 1.32], ({ f, E, pro }) => {
  const pu = E("puente");
  const ha = E("haz");
  const p = { ...pro(0.5, 0.9, 0.75), y: 1720 };
  const segundo = f >= ha - 6;
  return (
    <>
      <Zanja x={p.x + 260} y={p.y - 10} ancho={420} relleno={segundo ? suave(f, ha + 6, ha + 20) : 0} />
      {!segundo ? (
        <Tanque x={p.x - 160} y={p.y} s={0.75} tipo="puente" t={f} suelta={suave(f, pu, pu + 14)} />
      ) : (
        <Tanque x={p.x - 160} y={p.y} s={0.75} tipo="haz" t={f} suelta={suave(f, ha, ha + 14)} />
      )}
      <Cartel x={540} y={300} s={pop(f, segundo ? ha : pu)} fondo="#3a5a8a" color="#fff" tam={52}>
        {segundo ? "HAZ DE RAMAS" : "PUENTE"}
      </Cartel>
    </>
  );
});

const Nadador = plano("playa", [0.5, 0.58, 1.25, 0.52, 0.62, 1.4], ({ f, E, pro }) => {
  const n = E("nadador");
  const p = pro(0.5, 0.86, 0.6);
  return (
    <>
      <Tanque x={p.x} y={p.y + Math.sin(f / 8) * 10} s={0.85} tipo="nadador" t={f} agua />
      <Cartel x={540} y={300} s={pop(f, n)} fondo="#3a8ac8" color="#fff" tam={56}>
        EL NADADOR
      </Cartel>
      <Cartel x={540} y={470} s={pop(f, E("lona"))} tam={44} giro={3}>
        FALDA DE LONA
      </Cartel>
    </>
  );
});

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys150",
    fondos: ["taller", "pueblo", "despacho", "playa"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerTaller(false), empieza: null, entrada: "nada" },
      { C: Presenta, empieza: "El general", entrada: "barrido" },
      { C: Inventa, empieza: "no paraba", entrada: "fundido" },
      { C: TresInventos, empieza: "Tanques que", entrada: "barrido" },
      { C: Disparate, empieza: "A sus", entrada: "barrido" },
      { C: Jubilado, empieza: "En mil", entrada: "barrido" },
      { C: Cabo, empieza: "Y acabó", entrada: "barrido" },
      { C: NadaPasa, empieza: "Durante meses", entrada: "fundido" },
      { C: Amigo, empieza: "Hasta que", entrada: "barrido" },
      { C: LeeChurchill, empieza: "y lo leyó", entrada: "barrido" },
      { C: Devuelve, empieza: "Churchill le", entrada: "barrido" },
      { C: Ano43, empieza: "Y en mil", entrada: "barrido" },
      { C: Encargo, empieza: "un encargo", entrada: "fundido" },
      { C: Graciosos, empieza: "Los soldados", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: DiaD, empieza: "El Día", vez: 1, entrada: "barrido" },
      { C: Camino, empieza: "abrieron camino", entrada: "fundido" },
      { C: Minas, empieza: "Las playas estaban", entrada: "barrido" },
      { C: Cangrejo, empieza: "El Cangrejo", entrada: "barrido" },
      { C: Estallan, empieza: "que hacían", entrada: "fundido" },
      { C: PuenteHaz, empieza: "Otros soltaban", entrada: "barrido" },
      { C: Nadador, empieza: "Y el nadador", entrada: "barrido" },
      { C: hacerTaller(true), empieza: "Tú te", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "Percy" },
      { archivo: "pop.wav", en: "raros" },
      { archivo: "pop.wav", en: "nadaban" },
      { archivo: "pop.wav", en: "limpiaban" },
      { archivo: "pop.wav", en: "puentes" },
      { archivo: "tok.wav", en: "disparate" },
      { archivo: "golpe.wav", en: "jubilaron" },
      { archivo: "paso_1.wav", en: "guardias" },
      { archivo: "tictac.wav", en: "meses", corta: 1.2 },
      { archivo: "tok.wav", en: "periódico" },
      { archivo: "ding.wav", en: "Churchill" },
      { archivo: "aplausos.wav", en: "mando", vol: 0.6, corta: 1.4 },
      { archivo: "golpe.wav", en: "secreto" },
      { archivo: "pop.wav", en: "graciosos" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "silbato.wav", en: "Día", vez: 1, vol: 0.6 },
      { archivo: "golpe.wav", en: "minas", vez: 1 },
      { archivo: "impacto.wav", en: "estallar", vol: 0.7 },
      { archivo: "tok.wav", en: "puente" },
      { archivo: "chapuzon.wav", en: "nadador" },
    ],
  },
  HOBART,
  { bucle: "Tú te" },
);
