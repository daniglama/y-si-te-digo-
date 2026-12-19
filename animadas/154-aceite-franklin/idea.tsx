// Short 154 · El aceite de Franklin: en 1757 vio estelas lisas tras dos barcos; el capitán le contestó con desprecio
// («los cocineros habrán tirado el agua grasienta»). Llevó aceite en el hueco de su bastón y, en Clapham Common,
// una cucharadita alisó «quizá medio acre». Rayleigh (1890): película de una molécula de grosor.
// Fuentes: Phil. Trans. R. Soc. 64 (1774); Royal Society; Physics Today; RSC Education; The Clapham Society.
// Fondos: estanque, barco, estudio, laboratorio. GANCHO → HISTORIA → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const FRANKLIN: Personaje = { ropa: "#7a5a3a", ropaOscura: "#5e4429", botones: "#e8c860", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#d8d4cc", zapatos: "#2a1a10", fijo: true };
const CAPITAN: Personaje = { ropa: "#2a3a6a", ropaOscura: "#1e2a50", botones: "#e8c860", sombrero: "chistera", colorSombrero: "#1a1a1a", pelo: "#5a3a2a", bigote: "#5a3a2a", zapatos: "#1a1a1a" };
const MARINERO: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d0d0d8", rayas: "#2a4a8a", sombrero: "gorro", colorSombrero: "#c83a3a", pelo: "#3a2a1a", zapatos: "#1a1a1a" };
const COCINERO: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d8d8d8", delantal: "#ffffff", sombrero: "gorro", colorSombrero: "#ffffff", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#1a1a1a" };
const RAYLEIGH: Personaje = { ropa: "#2a2a2a", ropaOscura: "#1a1a1a", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#6a5a4a", bigote: "#6a5a4a", zapatos: "#1a1a1a" };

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

/** Olas en pantalla: filas de ondas entre y0 e y1; dentro del círculo (cx, cy, r) el agua queda lisa. */
const Ondas: React.FC<{ f: number; y0: number; y1: number; cx?: number; cy?: number; r?: number; filas?: number; amp?: number; color?: string }> = ({ f, y0, y1, cx = 0, cy = 0, r = 0, filas = 9, amp = 14, color = "rgba(255,255,255,0.75)" }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
    {r > 0 && <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.35} fill="rgba(255,250,220,0.28)" stroke="rgba(255,255,255,0.6)" strokeWidth={4} />}
    {Array.from({ length: filas }).map((_, i) => {
      const y = y0 + ((y1 - y0) * i) / (filas - 1);
      const esc = 0.6 + (0.6 * i) / filas;
      let d = "";
      for (let x = 0; x <= 1080; x += 12) {
        const dx = (x - cx) / Math.max(1, r);
        const dy = (y - cy) / Math.max(1, r * 0.35);
        const dentro = r > 0 && dx * dx + dy * dy < 1;
        const a = dentro ? 0 : amp * esc;
        d += `${x === 0 ? "M" : "L"} ${x} ${y + Math.sin(x / (22 * esc) + f / 3 + i) * a}`;
      }
      return <path key={i} d={d} fill="none" stroke={color} strokeWidth={3 + esc * 2} />;
    })}
  </svg>
);

/** Bastón con el hueco de arriba lleno de aceite (corte). */
const Baston: React.FC<{ x: number; y: number; s: number; aceite: number; giro?: number }> = ({ x, y, s, aceite, giro = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g stroke={TINTA} strokeWidth={7}>
      <rect x={-22} y={-420} width={44} height={840} rx={20} fill="#c8a860" />
      {[-260, -60, 140].map((yy) => <line key={yy} x1={-22} y1={yy} x2={22} y2={yy} strokeWidth={6} />)}
      <rect x={-12} y={-400} width={24} height={130} fill="#fff8e0" strokeWidth={4} />
      <rect x={-12} y={-270 - 130 * aceite} width={24} height={130 * aceite} fill="#e8b828" stroke="none" />
    </g>
  </Suelto>
);

/** Cucharita con una gota de aceite que cae. */
const Cuchara: React.FC<{ x: number; y: number; s: number; gota: number }> = ({ x, y, s, gota }) => (
  <Suelto x={x} y={y} s={s} giro={-25}>
    <g stroke={TINTA} strokeWidth={7}>
      <rect x={-200} y={-10} width={170} height={20} rx={8} fill="#c8ccd4" />
      <ellipse cx={20} cy={0} rx={60} ry={36} fill="#d8dce4" />
      <ellipse cx={24} cy={-4} rx={40} ry={20} fill="#e8b828" strokeWidth={4} />
    </g>
    {gota > 0 && gota < 1 && <g transform={`rotate(25) translate(${70} ${40 + gota * 380})`}><path d="M 0 -30 Q 22 0 0 20 Q -22 0 0 -30 Z" fill="#e8b828" stroke={TINTA} strokeWidth={5} /></g>}
  </Suelto>
);

/** Barquito de vela de perfil. */
const Velero: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -150 0 L 150 0 L 110 50 L -120 50 Z" fill="#7a4a2a" />
      <line x1={0} y1={0} x2={0} y2={-230} strokeWidth={8} />
      <path d="M 8 -220 Q 110 -130 8 -20 Z" fill="#f4ecd8" />
      <path d="M -8 -200 Q -90 -120 -8 -30 Z" fill="#f4ecd8" />
    </g>
  </Suelto>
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

// 1 y último: Franklin en la orilla, cucharita en mano, el agua rizada y una mancha lisa que crece.
const hacerEstanque = (vuelta: boolean) =>
  plano(
    "estanque",
    [0.5, 0.66, 1.1, 0.5, 0.64, 1.22],
    ({ f, pro }) => (
      <>
        <Ondas f={f} y0={1080} y1={1560} cx={700} cy={1300} r={170 + Math.sin(f / 20) * 10} />
        {M("b1", pro, 0.33, 0.96, 0.86, 0.31, FRANKLIN, { cara: "chulo", manoB: { x: 170, y: -260 }, enMano: <g><rect x={0} y={-6} width={90} height={12} rx={5} fill="#c8ccd4" stroke={TINTA} strokeWidth={5} /><ellipse cx={105} cy={0} rx={28} ry={16} fill="#e8b828" stroke={TINTA} strokeWidth={5} /></g>, mira: 0.6, parpadeo: 10 })}
      </>
    ),
    { vuelta, mano: 0 },
  );

const Ano1757 = plano("barco", [0.5, 0.45, 1.05, 0.5, 0.5, 1.15], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={420} tam={180 * pop(f, E("setecientos")) + 1} color="#f2d040" giro={-2}>
      1757
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.12)" });

const Benjamin = plano("barco", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("b3", f, dur, FRANKLIN, { cara: "normal", parpadeo: 5, mira: 0.3, habla: true })}
    <Cartel x={540} y={300} s={pop(f, E("Benjamin"))} tam={56}>
      BENJAMIN FRANKLIN
    </Cartel>
    <Cartel x={540} y={450} s={pop(f, E("convoy"))} fondo="#3a5a8a" color="#fff" tam={40} giro={3}>
      CRUZA EL ATLÁNTICO
    </Cartel>
  </>
), { desenfoque: 8 });

const Estelas = plano("barco", [0.5, 0.3, 1.1, 0.5, 0.34, 1.2], ({ f, E }) => {
  const l = E("lisa");
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 1000, width: 1080, height: 920, background: "linear-gradient(#3a6a9a,#2a4a7a)" }} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <path d="M 250 1040 L 120 1920 L 380 1920 Z" fill="#5a8aba" opacity={suave(f, l - 10, l)} />
        <path d="M 790 1040 L 660 1920 L 920 1920 Z" fill="#5a8aba" opacity={suave(f, l - 10, l)} />
      </svg>
      <Ondas f={f} y0={1080} y1={1880} filas={10} amp={16} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <path d="M 250 1040 L 120 1920 L 380 1920 Z" fill="#4a7aaa" opacity={suave(f, l - 10, l)} />
        <path d="M 790 1040 L 660 1920 L 920 1920 Z" fill="#4a7aaa" opacity={suave(f, l - 10, l)} />
      </svg>
      <Velero x={250} y={1010} s={0.7} />
      <Velero x={790} y={1010} s={0.7} />
      <Cartel x={540} y={330} s={pop(f, E("raro"))} tam={52}>
        ¿AGUA LISA?
      </Cartel>
    </>
  );
});

const Pregunta = plano("barco", [0.45, 0.64, 1.15, 0.55, 0.62, 1.28], ({ f, E, pro }) => {
  const d = E("desprecio");
  return (
    <>
      {M("b5a", pro, 0.36, 0.92, 0.82, 0.31, FRANKLIN, { cara: "normal", manoB: { x: 150, y: -300 }, mira: 0.6, parpadeo: 3, habla: f < E("capitán") + 10 })}
      {M("b5b", pro, 0.66, 0.92, 0.82, 0.31, CAPITAN, { cara: f >= d ? "chulo" : "normal", mira: -0.6, parpadeo: 7 }, LUZ_DIA, true)}
      <Cartel x={540} y={330} s={pop(f, E("capitán"))} tam={50}>
        EL CAPITÁN
      </Cartel>
    </>
  );
});

const Cocineros = plano("barco", [0.5, 0.64, 1.2, 0.5, 0.62, 1.32], ({ f, E, pro }) => {
  const g = E("grasienta");
  const k = suave(f, g, g + 20, lineal);
  const p = pro(0.62, 0.92, 0.82);
  return (
    <>
      {M("b6", pro, 0.45, 0.92, 0.82, 0.31, COCINERO, { cara: "feliz", manoB: { x: 160, y: -260 }, enMano: <path d="M 0 -50 L 70 -50 L 60 30 L 10 30 Z" fill="#9aa4ac" stroke={TINTA} strokeWidth={6} />, parpadeo: 4 })}
      {k > 0 && k < 1 && [0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: p.x + 40 + k * 260 + i * 20, top: p.y - 420 + k * k * 500 + i * 18, width: 34, height: 34, borderRadius: "50%", background: "#e8c850", border: `5px solid ${TINTA}` }} />)}
      <Cartel x={540} y={330} s={pop(f, E("cocineros"))} fondo="#e8c850" tam={46}>
        AGUA GRASIENTA
      </Cartel>
    </>
  );
});

const Sabe = plano("barco", [0.55, 0.62, 1.15, 0.45, 0.62, 1.25], ({ f, E, pro }) => {
  const s = E("sabe");
  const risa = f >= s ? Math.abs(Math.sin((f - s) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, s)} fondo={ROJO} color="#fff" tam={50}>
        «¡LO SABE TODO EL MUNDO!»
      </Cartel>
      {M("b7a", pro, 0.3, 0.92, 0.82, 0.3, CAPITAN, { cara: "feliz", arriba: risa * 0.05, parpadeo: 2 })}
      {M("b7b", pro, 0.5, 0.92, 0.82, 0.29, MARINERO, { cara: "feliz", arriba: risa * 0.07, manoB: { x: 130, y: -240 }, parpadeo: 6 })}
      {M("b7c", pro, 0.71, 0.92, 0.82, 0.31, FRANKLIN, { cara: "enfadado", gota: 0.7, parpadeo: 1 }, LUZ_DIA, true)}
    </>
  );
});

const Convence = plano("estudio", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("b8", f, dur, FRANKLIN, { cara: "enfadado", parpadeo: 5, mira: -0.3 }, LUZ_INTERIOR)}
    <TextoEscena x={540} y={380} tam={200 * pop(f, E("convence")) + 1} color="#f2d040">
      ?
    </TextoEscena>
  </>
), { desenfoque: 8 });

const BastonP = plano("estudio", [0.5, 0.6, 1.3, 0.5, 0.6, 1.42], ({ f, E }) => (
  <>
    <Baston x={540} y={1100} s={1.4} aceite={suave(f, E("aceite", 1), E("bastón") + 6)} giro={8} />
    <Cartel x={540} y={330} s={pop(f, E("bastón"))} tam={50}>
      ACEITE EN EL BASTÓN
    </Cartel>
  </>
), { desenfoque: 10 });

const Llega = plano("estanque", [0.45, 0.62, 1.1, 0.55, 0.66, 1.25], ({ f, E, pro }) => (
  <>
    <Ondas f={f} y0={1080} y1={1560} amp={20} />
    <LineasVelocidad cx={1400} cy={900} t={f / 10} n={14} />
    <Cartel x={540} y={330} s={pop(f, E("Londres"))} tam={50}>
      LONDRES
    </Cartel>
    <Cartel x={540} y={480} s={pop(f, E("viento"))} fondo="#3a5a8a" color="#fff" tam={42} giro={3}>
      DÍA DE VIENTO
    </Cartel>
    {M("b10", pro, 0.33, 0.96, 0.86, 0.31, FRANKLIN, { cara: "normal", andar: f / 4, parpadeo: 3 })}
  </>
));

const Vierte = plano("estanque", [0.5, 0.75, 1.4, 0.5, 0.78, 1.55], ({ f, E }) => {
  const v = E("vierte");
  return (
    <>
      <Ondas f={f} y0={1180} y1={1880} amp={24} />
      <Cuchara x={540} y={700} s={2} gota={suave(f, v + 8, v + 26, lineal)} />
      <Cartel x={540} y={330} s={pop(f, E("cucharadita", 1))} fondo="#e8b828" tam={50}>
        UNA CUCHARADITA
      </Cartel>
    </>
  );
}, { desenfoque: 8 });

const Nada = plano("estanque", [0.5, 0.66, 1.15, 0.5, 0.66, 1.2], ({ f, E, pro }) => (
  <>
    <Ondas f={f} y0={1080} y1={1560} cx={700} cy={1300} r={30} amp={20} />
    {M("b12", pro, 0.33, 0.96, 0.86, 0.31, FRANKLIN, { cara: "triste", gota: 0.5, parpadeo: 2 })}
    <TextoEscena x={540} y={380} tam={90 * pop(f, E("nada")) + 1} color="#fff" giro={-3}>
      …NADA
    </TextoEscena>
  </>
));

const Extiende = plano("estanque", [0.5, 0.66, 1.15, 0.5, 0.64, 1.3], ({ f, E, pro }) => {
  const e = E("extiende");
  const r = 30 + 520 * suave(f, e - 6, E("espejo") + 10, Easing.out(Easing.quad));
  const m = E("metros");
  return (
    <>
      <Ondas f={f} y0={1080} y1={1560} cx={680} cy={1320} r={r} amp={20} />
      {M("b13", pro, 0.33, 0.96, 0.86, 0.31, FRANKLIN, { cara: f >= e ? "susto" : "normal", salto: f >= e ? Math.max(0, 1 - (f - e) / 6) : 0, parpadeo: 2, mira: 0.7 })}
      <TextoEscena x={540} y={360} tam={120 * pop(f, m) + 1} color="#f2d040" giro={-3}>
        2.000 m²
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, E("espejo"))} tam={44} giro={3}>
        ¡LISO COMO UN ESPEJO!
      </Cartel>
    </>
  );
});

const Nadie = plano("estanque", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("b14", f, dur, FRANKLIN, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Fina = plano("estanque", [0.5, 0.7, 1.2, 0.5, 0.7, 1.35], ({ f, E }) => {
  const c = E("finísima");
  const k = suave(f, E("tanta"), c, Easing.inOut(Easing.quad));
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={540 - 60 - 420 * k} y={1100 - 60 * (1 - k)} width={120 + 840 * k} height={Math.max(3, 120 * (1 - k))} fill="#e8b828" stroke={TINTA} strokeWidth={6} />
        <rect x={0} y={1100 + Math.max(3, 0)} width={1080} height={820} fill="rgba(60,110,170,0.8)" />
      </svg>
      <Cartel x={540} y={330} s={pop(f, E("poco"))} fondo="#e8b828" tam={46}>
        TAN POCO ACEITE…
      </Cartel>
      <Cartel x={540} y={500} s={pop(f, c)} fondo={ROJO} color="#fff" tam={50} giro={3}>
        ¡CAPA FINÍSIMA!
      </Cartel>
    </>
  );
}, { desenfoque: 10 });

const Rayleigh = plano("laboratorio", [0.5, 0.62, 1.1, 0.5, 0.6, 1.25], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={330} tam={110 * pop(f, E("siglo")) + 1} color="#fff" giro={-3}>
      1890
    </TextoEscena>
    <Cartel x={540} y={490} s={pop(f, E("Rayleigh"))} tam={50}>
      LORD RAYLEIGH
    </Cartel>
    <Cartel x={540} y={640} s={pop(f, E("cuenta"))} fondo="#2a2a2a" color="#fff" tam={42} giro={2}>
      VOLUMEN ÷ SUPERFICIE
    </Cartel>
    {M("b16", pro, 0.5, 0.92, 0.8, 0.31, RAYLEIGH, { cara: "normal", manoB: { x: 150, y: -330 }, parpadeo: 3, habla: true }, LUZ_INTERIOR)}
  </>
));

const Molecula = plano("laboratorio", [0.5, 0.6, 1.3, 0.5, 0.6, 1.45], ({ f, E }) => {
  const m = E("molécula");
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={0} y={1050} width={1080} height={870} fill="rgba(60,110,170,0.85)" />
        {Array.from({ length: 9 }).map((_, i) => {
          const s = pop(f, E("grosor") + i * 2);
          return (
            <g key={i} transform={`translate(${80 + i * 115} 1050) scale(${s + 0.001})`}>
              <line x1={0} y1={-20} x2={0} y2={-170} stroke={TINTA} strokeWidth={12} />
              <circle cx={0} cy={0} r={26} fill="#e8b828" stroke={TINTA} strokeWidth={6} />
            </g>
          );
        })}
      </svg>
      <Halo x={540} y={950} r={260 * pop(f, m) + 1} semilla={3} />
      <Cartel x={540} y={330} s={pop(f, m)} fondo={ROJO} color="#fff" tam={56}>
        UNA SOLA MOLÉCULA
      </Cartel>
    </>
  );
}, { desenfoque: 10 });

const Truco = plano("estanque", [0.5, 0.72, 1.25, 0.5, 0.72, 1.4], ({ f, E }) => {
  const b = E("borra");
  return (
    <>
      <Ondas f={f} y0={1150} y1={1800} cx={810} cy={1470} r={300 + 260 * suave(f, b, b + 25)} amp={22} />
      <LineasVelocidad cx={-400} cy={1300} t={f / 8} n={12} />
      <Cartel x={540} y={330} s={pop(f, E("ondas"))} tam={50}>
        ONDAS DIMINUTAS
      </Cartel>
      <Cartel x={540} y={490} s={pop(f, E("agarrar"))} fondo="#3a5a8a" color="#fff" tam={40} giro={3}>
        SIN ELLAS, EL VIENTO RESBALA
      </Cartel>
    </>
  );
}, { desenfoque: 6 });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys154",
    fondos: ["estanque", "barco", "estudio", "laboratorio"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerEstanque(false), empieza: null, entrada: "nada" },
      { C: Ano1757, empieza: "Mil setecientos", entrada: "barrido" },
      { C: Benjamin, empieza: "Benjamin", entrada: "barrido" },
      { C: Estelas, empieza: "Y ve", entrada: "barrido" },
      { C: Pregunta, empieza: "Se lo", entrada: "barrido" },
      { C: Cocineros, empieza: "Será", entrada: "barrido" },
      { C: Sabe, empieza: "Lo sabe", entrada: "fundido" },
      { C: Convence, empieza: "Franklin no", entrada: "barrido" },
      { C: BastonP, empieza: "empieza", entrada: "fundido" },
      { C: Llega, empieza: "En un estanque", entrada: "barrido" },
      { C: Vierte, empieza: "vierte", entrada: "fundido" },
      { C: Nada, empieza: "Al principio", entrada: "barrido" },
      { C: Extiende, empieza: "Pero el aceite", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Fina, empieza: "Tan poco", entrada: "barrido" },
      { C: Rayleigh, empieza: "Un siglo", entrada: "barrido" },
      { C: Molecula, empieza: "el grosor", entrada: "fundido" },
      { C: Truco, empieza: "Y el truco", entrada: "barrido" },
      { C: hacerEstanque(true), empieza: "Tú le", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "setecientos" },
      { archivo: "ding.wav", en: "Benjamin" },
      { archivo: "whoosh.wav", en: "raro" },
      { archivo: "tok.wav", en: "capitán" },
      { archivo: "chapuzon.wav", en: "grasienta", vol: 0.6 },
      { archivo: "golpe.wav", en: "sabe" },
      { archivo: "pop.wav", en: "bastón" },
      { archivo: "whoosh.wav", en: "Londres" },
      { archivo: "pop.wav", en: "cucharadita", vez: 1 },
      { archivo: "tictac.wav", en: "principio", corta: 1 },
      { archivo: "whoosh.wav", en: "extiende" },
      { archivo: "ding.wav", en: "espejo" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "tok.wav", en: "finísima" },
      { archivo: "ding.wav", en: "Rayleigh" },
      { archivo: "impacto.wav", en: "molécula", vol: 0.6 },
      { archivo: "whoosh.wav", en: "borra" },
    ],
  },
  FRANKLIN,
  { bucle: "Tú le" },
);
