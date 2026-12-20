// Short 157 · Por qué las ventanillas de los aviones son redondas: en 1954 dos de Havilland Comet se rompieron en vuelo;
// Arnold Hall (RAE Farnborough) metió un fuselaje en un tanque de agua y lo presurizó miles de veces hasta que se abrió
// por la esquina de una abertura casi cuadrada: fatiga del metal por concentración de tensiones.
// Fuentes: FAA Lessons Learned (Comet 1); Engineers Ireland; British Movietone (1954).
// Fondos: tanque, pista, cielo, taller. GANCHO → HISTORIA → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const HALL: Personaje = { ropa: "#3a3a44", ropaOscura: "#2a2a34", botones: "#c8c8c8", bufanda: "#8a2a2a", sombrero: "ninguno", pelo: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const INGE: Personaje = { ropa: "#e8e4dc", ropaOscura: "#c8c4bc", delantal: "#d0d0c8", sombrero: "ninguno", pelo: "#6a4a2a", bigote: "#6a4a2a", zapatos: "#1a1a1a" };
const MECA: Personaje = { ropa: "#3a5a8a", ropaOscura: "#2a4a6a", sombrero: "gorra", colorSombrero: "#2a3a5a", pelo: "#2a1a10", zapatos: "#1a1a1a" };
const PASAJERA: Personaje = { ropa: "#c84a5a", ropaOscura: "#a43a4a", botones: "#f2f2f2", sombrero: "bombin", colorSombrero: "#c84a5a", pelo: "#5a3a1a", moño: true, vestido: "#c84a5a", zapatos: "#2a1a10" };
const PASAJERO: Personaje = { ropa: "#4a3a2a", ropaOscura: "#382a1e", botones: "#c8b890", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#2a2018", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#1a1a1a" };

const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const VERDE = "#4aa83a";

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

/** Avión de reacción de perfil (mira a la derecha). `roto` 0..1 separa la cola. */
const Avion: React.FC<{ x: number; y: number; s: number; giro?: number; roto?: number }> = ({ x, y, s, giro = 0, roto = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
      <g transform={`translate(${-roto * 60} ${roto * 40}) rotate(${-roto * 12})`}>
        <path d="M -300 -20 L -360 -140 L -300 -140 L -230 -30 Z" fill="#c8ccd4" />
        <path d="M -330 -30 Q -330 30 -300 40 L -60 40 L -60 -40 L -300 -40 Z" fill="#e8ecf2" />
      </g>
      <path d="M -60 -40 L 260 -40 Q 360 -30 380 0 Q 360 40 260 40 L -60 40 Z" fill="#e8ecf2" />
      <path d="M 40 30 L -40 150 L 30 150 L 140 30 Z" fill="#c8ccd4" />
      {[-20, 40, 100, 160, 220].map((wx) => <rect key={wx} x={wx} y={-22} width={30} height={22} rx={4} fill="#5a7aa8" strokeWidth={5} />)}
      <line x1={-60} y1={-40} x2={-60} y2={40} stroke="#c8ccd4" strokeWidth={roto > 0 ? 0 : 4} />
    </g>
  </Suelto>
);

/** Ventana grande; `redonda` 0 = casi cuadrada, 1 = esquinas redondas. `grieta` 0..1 desde la esquina superior derecha. */
const Ventana: React.FC<{ x: number; y: number; s: number; redonda?: number; grieta?: number; fuerzas?: number; color?: string }> = ({ x, y, s, redonda = 0, grieta = 0, fuerzas = 0, color = ROJO }) => {
  const r = 20 + redonda * 110;
  return (
    <Suelto x={x} y={y} s={s}>
      <rect x={-380} y={-380} width={760} height={760} fill="#d8dde4" stroke={TINTA} strokeWidth={12} rx={30} />
      {[-300, -100, 100, 300].map((ry) => <circle key={ry} cx={-340} cy={ry} r={10} fill="#9aa0a8" />)}
      {[-300, -100, 100, 300].map((ry) => <circle key={ry} cx={340} cy={ry} r={10} fill="#9aa0a8" />)}
      {fuerzas > 0 &&
        [-150, -75, 0, 75, 150].map((dx, i) => {
          // líneas de fuerza que rodean la ventana: en las esquinas en ángulo se aprietan
          const cerca = redonda > 0.5 ? 175 : 165 + Math.abs(dx) * 0.05;
          const d = `M ${dx} -380 L ${dx} ${-cerca - (2 - Math.abs(i - 2)) * 14} Q ${dx < 0 ? -175 - (2 - i) * 18 : 175 + (i - 2) * 18} -175 ${dx < 0 ? -175 - (2 - i) * 18 : 175 + (i - 2) * 18} 0`;
          return <path key={dx} d={d} fill="none" stroke={redonda > 0.5 ? VERDE : color} strokeWidth={10} strokeDasharray="30 18" strokeDashoffset={-fuerzas * 200} opacity={0.9} />;
        })}
      <rect x={-160} y={-160} width={320} height={320} rx={r} fill="#8ab4e0" stroke={TINTA} strokeWidth={14} />
      <path d="M -120 -60 L -60 -120" stroke="#fff" strokeWidth={14} opacity={0.6} />
      {grieta > 0 && (
        <path
          d="M 150 -150 L 190 -190 L 205 -170 L 250 -240 L 270 -225 L 330 -320 L 380 -380"
          fill="none"
          stroke={TINTA}
          strokeWidth={10}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - grieta}
        />
      )}
      {fuerzas > 0 && redonda < 0.5 && <circle cx={160} cy={-160} r={40 + Math.sin(fuerzas * 20) * 8} fill="rgba(229,20,30,0.45)" stroke={ROJO} strokeWidth={8} />}
    </Suelto>
  );
};

/** Manómetro con la aguja que sube y baja. */
const Manometro: React.FC<{ x: number; y: number; s: number; f: number; ritmo?: number }> = ({ x, y, s, f, ritmo = 8 }) => {
  const a = -60 + (Math.sin(f / ritmo) * 0.5 + 0.5) * 120;
  return (
    <Suelto x={x} y={y} s={s}>
      <g stroke={TINTA} strokeWidth={10}>
        <circle cx={0} cy={0} r={150} fill="#f4f0e4" />
        <path d="M -110 60 A 125 125 0 1 1 110 60" fill="none" stroke={ROJO} strokeWidth={14} />
        <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * 110} y2={-Math.cos((a * Math.PI) / 180) * 110} strokeWidth={12} />
        <circle cx={0} cy={0} r={18} fill={TINTA} />
      </g>
    </Suelto>
  );
};

/** Papel con un corte que se rasga desde la punta. */
const Papel: React.FC<{ x: number; y: number; s: number; rasga: number }> = ({ x, y, s, rasga }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
      <path d={`M -300 -260 L ${-10 - rasga * 40} -260 L 0 -40 L ${0 + rasga * 10} ${-40 + rasga * 300} L ${-10} 300 L -300 300 Z`} fill="#f8f4ea" />
      <path d={`M ${30 + rasga * 40} -260 L 300 -260 L 300 300 L 20 300 L ${20 + rasga * 10} ${-40 + rasga * 300} L 20 -40 Z`} fill="#f8f4ea" transform={`rotate(${rasga * 8} 300 300)`} />
    </g>
    <circle cx={10} cy={-40 + rasga * 300} r={30} fill="rgba(229,20,30,0.5)" stroke={ROJO} strokeWidth={8} />
  </Suelto>
);

/** Tanque de agua con el fuselaje dentro (dibujado sobre el hangar). `sube` desplaza el agua. */
const TanqueAgua: React.FC<{ f: number; pro: Proyeccion; temblor?: number }> = ({ f, pro, temblor = 0 }) => {
  const c = pro(0.5, 0.9, 0.5);
  const k = 0.95;
  const ola = Math.sin(f / 8) * 6;
  const tx = temblor * Math.sin(f * 2.3) * 10;
  return (
    <Suelto x={540 + (c.x - 540) * 0.3 + tx} y={1430} s={k}>
      <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
        <rect x={-470} y={-420} width={940} height={420} fill="#5a6a7a" />
        <g transform="translate(0 -230) scale(1.25)">
          <path d="M -300 -20 L -360 -140 L -300 -140 L -230 -30 Z" fill="#c8ccd4" />
          <path d="M -330 -30 Q -330 30 -300 40 L 260 40 Q 360 30 380 0 Q 360 -30 260 -40 L -300 -40 Z" fill="#e8ecf2" />
          {[-200, -120, -40, 40, 120, 200].map((wx) => <rect key={wx} x={wx} y={-22} width={30} height={22} rx={4} fill="#5a7aa8" strokeWidth={5} />)}
          <path d="M 40 30 L -60 150 L 10 150 L 140 30 Z" fill="#c8ccd4" />
        </g>
        <path d={`M -470 ${-250 + ola} Q -235 ${-265 - ola} 0 ${-250 + ola} T 470 ${-250 + ola} L 470 0 L -470 0 Z`} fill="rgba(60,140,210,0.55)" />
        <rect x={-470} y={-420} width={940} height={420} fill="none" />
        {[-400, -200, 0, 200, 400].map((px) => <line key={px} x1={px} y1={-420} x2={px} y2={0} stroke="#3a4a5a" strokeWidth={8} />)}
        <rect x={-490} y={-440} width={980} height={30} fill="#8a8a8a" />
      </g>
    </Suelto>
  );
};

const Burbujas: React.FC<{ f: number; n?: number }> = ({ f, n = 10 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
    {Array.from({ length: n }).map((_, i) => {
      const x = 120 + ((i * 397) % 840);
      const y = 1700 - ((f * (3 + (i % 3)) + i * 170) % 1300);
      return <circle key={i} cx={x + Math.sin((f + i * 20) / 10) * 14} cy={y} r={10 + (i % 4) * 6} fill="rgba(220,240,255,0.5)" stroke="#fff" strokeWidth={4} />;
    })}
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
const M = (id: string, pro: Proyeccion, u: number, v: number, d: number, alto: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_INTERIOR, voltear = false) => {
  const p = pro(u, v, d);
  return <Muneco key={id} id={id} x={p.x} y={p.y} escala={escalaMuneco(p, alto)} personaje={personaje} pose={pose} luz={luz} voltear={voltear} />;
};
const primerPlano = (id: string, f: number, dur: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_INTERIOR) => {
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return <Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={personaje} pose={pose} luz={luz} />;
};

// Suelo de los fondos: v ≈ 0.93, d ≈ 0.84 (comprobado en la hoja de contacto).
const V = 0.95;
const D = 0.78;

// 1 y último: el fuselaje en el tanque; Arnold Hall con un ingeniero junto al agua.
const hacerTanque = (vuelta: boolean) =>
  plano(
    "tanque",
    [0.5, 0.62, 1.1, 0.5, 0.58, 1.2],
    ({ f, pro }) => (
      <>
        <TanqueAgua f={f} pro={pro} />
        <Burbujas f={f} n={8} />
        {M("a1a", pro, 0.3, 0.96, D, 0.18, HALL, { cara: "chulo", manoB: { x: 150, y: -330 }, mira: 0.4, parpadeo: 9 })}
        {M("a1b", pro, 0.7, 0.96, D, 0.18, INGE, { cara: "susto", gota: 0.6, parpadeo: 4 }, LUZ_INTERIOR, true)}
      </>
    ),
    { vuelta, mano: 0 },
  );

const Inglaterra = plano("pista", [0.5, 0.6, 1.05, 0.5, 0.56, 1.18], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={120 * pop(f, E("Inglaterra")) + 1} color="#fff" giro={-3}>
      INGLATERRA
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("cincuenta")) + 1} color="#f2d040" giro={2}>
      1954
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.1)" });

const Comet = plano("pista", [0.45, 0.62, 1.15, 0.55, 0.6, 1.28], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("Comet"))} fondo="#3a6a9a" color="#fff" tam={60}>
      EL COMET
    </Cartel>
    <Cartel x={540} y={480} s={pop(f, E("reacción"))} tam={44} giro={2}>
      ¡EL PRIMERO A REACCIÓN!
    </Cartel>
    {M("a3a", pro, 0.3 + suave(f, 0, 90) * 0.1, V, D, 0.18, PASAJERA, { cara: "feliz", andar: f / 4, parpadeo: 3 }, LUZ_DIA)}
    {M("a3b", pro, 0.5 + suave(f, 0, 90) * 0.1, V, D, 0.18, PASAJERO, { cara: "chulo", andar: f / 4 + 1, parpadeo: 7 }, LUZ_DIA)}
  </>
));

const Vuelo = plano("cielo", [0.5, 0.5, 1.1, 0.5, 0.46, 1.25], ({ f, E }) => {
  const r = E("rompen");
  const k = suave(f, r, r + 25);
  return (
    <>
      <Avion x={300 + f * 4} y={900 - f * 1.2} s={1.2} giro={-5} roto={k} />
      {f >= r && <Impacto x={300 + r * 4 - 60} y={900 - r * 1.2} t={(f - r) / 14} tam={300} />}
      <Cartel x={540} y={330} s={pop(f, E("elegante"))} tam={50}>
        RÁPIDO Y ELEGANTE...
      </Cartel>
      <Cartel x={540} y={1450} s={pop(f, E("dos"))} fondo={ROJO} color="#fff" tam={50} giro={3}>
        ¡DOS SE ROMPEN!
      </Cartel>
    </>
  );
});

const Nadie = plano("taller", [0.55, 0.64, 1.15, 0.45, 0.62, 1.28], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("bombas"))} tam={52}>
      ¿BOMBAS? ¿FUEGO?
    </Cartel>
    {M("a5a", pro, 0.3, V, D, 0.18, INGE, { cara: "susto", gota: 0.8, manoB: { x: 80, y: -380 }, parpadeo: 3 })}
    {M("a5b", pro, 0.5, V, D, 0.18, MECA, { cara: "triste", gota: 0.5, parpadeo: 8 })}
    {M("a5c", pro, 0.72, V, D, 0.18, PASAJERO, { cara: "susto", parpadeo: 1 }, LUZ_INTERIOR, true)}
  </>
));

const Hall = plano("taller", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a6", f, dur, HALL, { cara: f >= E("idea") ? "chulo" : "normal", parpadeo: 5, mira: 0.3, habla: true })}
    <Cartel x={540} y={300} s={pop(f, E("Arnold"))} tam={52}>
      ARNOLD HALL
    </Cartel>
    <Cartel x={540} y={440} s={pop(f, E("rarísima"))} fondo={ROJO} color="#fff" tam={44} giro={2}>
      UNA IDEA RARÍSIMA
    </Cartel>
  </>
), { desenfoque: 8 });

const AlAgua = plano("tanque", [0.45, 0.6, 1.15, 0.55, 0.56, 1.3], ({ f, E, pro }) => (
  <>
    <TanqueAgua f={f} pro={pro} />
    <Burbujas f={f} n={14} />
    <Cartel x={540} y={330} s={pop(f, E("agua"))} fondo="#3a8ad8" color="#fff" tam={56}>
      ¡UN AVIÓN AL AGUA!
    </Cartel>
    {M("a7", pro, 0.5, 0.96, D, 0.18, MECA, { cara: "feliz", manoB: { x: 150, y: -360 }, parpadeo: 4 })}
  </>
));

const Presion = plano("tanque", [0.5, 0.56, 1.3, 0.5, 0.6, 1.4], ({ f, E }) => (
  <>
    <Burbujas f={f} n={10} />
    <Manometro x={540} y={950} s={1.6 * pop(f, E("presión"))} f={f} ritmo={5} />
    <Cartel x={540} y={330} s={pop(f, E("presión"))} tam={50}>
      PRESIÓN... Y FUERA
    </Cartel>
    <Cartel x={540} y={1400} s={pop(f, E("otra"))} fondo="#f2d040" tam={46} giro={3}>
      ¡UNA Y OTRA VEZ!
    </Cartel>
  </>
), { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const Absurdo = plano("taller", [0.45, 0.64, 1.15, 0.55, 0.62, 1.28], ({ f, E, pro }) => {
  const r = E("absurdo");
  const risa = f >= r ? Math.abs(Math.sin((f - r) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("nunca"))} fondo={ROJO} color="#fff" tam={44}>
        ¿UN AVIÓN QUE NO VUELA?
      </Cartel>
      {M("a9a", pro, 0.28, V, D, 0.18, PASAJERO, { cara: "feliz", arriba: risa * 10, parpadeo: 3 })}
      {M("a9b", pro, 0.46, V, D, 0.18, MECA, { cara: "feliz", arriba: risa * 12, manoB: { x: 120, y: -250 }, parpadeo: 8 })}
      {M("a9c", pro, 0.74, V, D, 0.18, HALL, { cara: "enfadado", parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Ciclos = plano("tanque", [0.55, 0.6, 1.15, 0.45, 0.6, 1.25], ({ f, E, pro }) => {
  const m = E("miles");
  const n = Math.min(3000, Math.max(0, Math.round(((f - m) / 45) * 3000)));
  return (
    <>
      <TanqueAgua f={f} pro={pro} />
      <Burbujas f={f} n={8} />
      <TextoEscena x={540} y={360} tam={140 * pop(f, m) + 1} color="#fff" giro={-2}>
        {n.toLocaleString("es-ES")}
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, E("nada", 1))} tam={44} giro={2}>
        ...Y NO PASA NADA
      </Cartel>
      {M("a10", pro, 0.5, 0.96, D, 0.18, HALL, { cara: f >= E("nada", 1) ? "dormido" : "normal", parpadeo: 4 })}
    </>
  );
});

const Golpe = plano("tanque", [0.5, 0.58, 1.1, 0.5, 0.57, 1.22], ({ f, E, pro }) => {
  const g = E("golpe");
  return (
    <>
      <TanqueAgua f={f} pro={pro} temblor={f >= g ? 1 : 0} />
      <Burbujas f={f} n={18} />
      {f >= g && <Impacto x={540} y={760} t={(f - g) / 14} tam={420} />}
      <Cartel x={540} y={330} s={pop(f, g)} fondo={ROJO} color="#fff" tam={70}>
        ¡CRACK!
      </Cartel>
      {M("a11a", pro, 0.3, 0.96, D, 0.18, HALL, { cara: f >= g ? "susto" : "dormido", salto: f >= g ? Math.max(0, 1 - (f - g) / 6) : 0, parpadeo: 4 })}
      {M("a11b", pro, 0.7, 0.96, D, 0.18, INGE, { cara: f >= g ? "susto" : "normal", salto: f >= g ? Math.max(0, 1 - (f - g) / 6) : 0, parpadeo: 2 }, LUZ_INTERIOR, true)}
    </>
  );
});

const PorDonde = plano("tanque", [0.5, 0.5, 1.3, 0.5, 0.52, 1.45], ({ f, E }) => (
  <>
    <Ventana x={540} y={1000} s={1.05 * pop(f, E("dónde") - 4)} grieta={suave(f, E("esquina"), E("esquina") + 20)} />
    <Cartel x={540} y={330} s={pop(f, E("esquina"))} fondo={ROJO} color="#fff" tam={46}>
      ¡LA ESQUINA DE UNA VENTANA!
    </Cartel>
  </>
), { desenfoque: 12, tinte: "rgba(0,0,0,0.3)" });

const Pero = plano("taller", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie", 1);
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("a13", f, dur, HALL, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Cuadradas = plano("cielo", [0.5, 0.5, 1.2, 0.5, 0.48, 1.32], ({ f, E }) => (
  <>
    <Ventana x={540} y={980} s={1.1 * pop(f, E("ventanas", 0) - 4)} />
    <Cartel x={540} y={330} s={pop(f, E("cuadradas"))} tam={52}>
      CASI CUADRADAS
    </Cartel>
  </>
), { desenfoque: 12, tinte: "rgba(0,0,0,0.2)" });

const Fuerza = plano("cielo", [0.5, 0.5, 1.25, 0.5, 0.52, 1.35], ({ f, E }) => {
  const fz = E("fuerza");
  return (
    <>
      <Ventana x={540} y={980} s={1.1} fuerzas={suave(f, fz - 10, fz + 60)} />
      <Halo x={540 + 176} y={980 - 176} r={200 * pop(f, E("punto")) + 1} semilla={3} color="255,90,80" />
      <Cartel x={540} y={330} s={pop(f, fz)} fondo={ROJO} color="#fff" tam={44}>
        LA FUERZA SE CONCENTRA
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.2)" });

const Rasgar = plano("taller", [0.5, 0.5, 1.25, 0.5, 0.52, 1.35], ({ f, E }) => (
  <>
    <Papel x={540} y={980} s={1.2} rasga={suave(f, E("rasgar"), E("corte") + 12)} />
    <Cartel x={540} y={330} s={pop(f, E("papel"))} tam={50}>
      COMO UN PAPEL
    </Cartel>
  </>
), { desenfoque: 12, tinte: "rgba(0,0,0,0.25)" });

const Fatiga = plano("cielo", [0.5, 0.5, 1.3, 0.5, 0.45, 1.6], ({ f, E }) => {
  const v = E("Vuelo", 2);
  return (
    <>
      <Ventana x={540} y={980} s={1.1} grieta={suave(f, v, E("raja") + 6)} />
      <Cartel x={540} y={330} s={pop(f, E("fatiga"))} tam={50}>
        EL METAL SE FATIGA
      </Cartel>
      <TextoEscena x={540} y={1540} tam={90 * pop(f, v) + 1} color="#f2d040" giro={-2}>
        {`VUELO ${Math.max(1, Math.round(suave(f, v, E("raja")) * 1200))}`}
      </TextoEscena>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.2)" });

const Redondas = plano("pista", [0.5, 0.5, 1.2, 0.5, 0.52, 1.32], ({ f, E }) => {
  const r = E("redondas");
  return (
    <>
      <Ventana x={540} y={980} s={1.1} redonda={suave(f, E("ventanillas") - 5, E("ventanillas") + 15)} fuerzas={suave(f, r - 30, r + 60)} />
      <Cartel x={540} y={330} s={pop(f, r)} fondo="#2a8a3a" color="#fff" tam={46}>
        ESQUINAS REDONDAS
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.2)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys157",
    fondos: ["tanque", "pista", "cielo", "taller"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerTanque(false), empieza: null, entrada: "nada" },
      { C: Inglaterra, empieza: "Inglaterra", entrada: "barrido" },
      { C: Comet, empieza: "El Comet", entrada: "barrido" },
      { C: Vuelo, empieza: "Rápido", entrada: "barrido" },
      { C: Nadie, empieza: "Nadie", entrada: "barrido" },
      { C: Hall, empieza: "Arnold", entrada: "barrido" },
      { C: AlAgua, empieza: "Mete", entrada: "barrido" },
      { C: Presion, empieza: "Y le", entrada: "barrido" },
      { C: Absurdo, empieza: "Suena", entrada: "barrido" },
      { C: Ciclos, empieza: "Pasan", entrada: "barrido" },
      { C: Golpe, empieza: "Hasta", entrada: "barrido" },
      { C: PorDonde, empieza: "Por dónde", entrada: "barrido" },
      { C: Pero, empieza: "Pero esto", entrada: "barrido" },
      { C: Cuadradas, empieza: "Las ventanas", entrada: "barrido" },
      { C: Fuerza, empieza: "Y en una", entrada: "barrido" },
      { C: Rasgar, empieza: "como al", entrada: "barrido" },
      { C: Fatiga, empieza: "Vuelo", vez: 2, entrada: "barrido" },
      { C: Redondas, empieza: "Por eso", entrada: "barrido" },
      { C: hacerTanque(true), empieza: "Te habías", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Inglaterra" },
      { archivo: "ding.wav", en: "Comet" },
      { archivo: "whoosh.wav", en: "Rápido" },
      { archivo: "impacto.wav", en: "rompen", vol: 0.6 },
      { archivo: "tok.wav", en: "bombas" },
      { archivo: "ding.wav", en: "Arnold" },
      { archivo: "chapuzon.wav", en: "agua" },
      { archivo: "pop.wav", en: "presión" },
      { archivo: "aplausos.wav", en: "absurdo", vol: 0.4, corta: 1 },
      { archivo: "tictac.wav", en: "miles", corta: 1 },
      { archivo: "golpe.wav", en: "golpe" },
      { archivo: "whoosh.wav", en: "esquina" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "cuadradas" },
      { archivo: "golpe.wav", en: "punto" },
      { archivo: "tok.wav", en: "rasgar" },
      { archivo: "impacto.wav", en: "raja", vol: 0.5 },
      { archivo: "ding.wav", en: "redondas" },
    ],
  },
  HALL,
  { bucle: "Te habías" },
);
