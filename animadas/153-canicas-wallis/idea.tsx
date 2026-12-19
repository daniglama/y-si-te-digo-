// Short 153 · Las canicas de Barnes Wallis: probó la bomba rebotadora disparando canicas sobre una tina (1942);
// Harris la llamó «tripe of the wildest description»; giro hacia atrás (~500 rpm) que la pegaba al muro de la presa.
// Fuentes: Imperial War Museums; RAF Museum; RAF Benevolent Fund; Historic England; IBCC Digital Archive.
// Fondos: jardin, despacho, playa, presa. GANCHO → HISTORIA → PUENTE → BUCLE. Tono serio al final (víctimas).
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const WALLIS: Personaje = { ropa: "#5a5248", ropaOscura: "#433d35", botones: "#c8b890", bufanda: "#7a2a2a", sombrero: "ninguno", pelo: "#e8e4dc", zapatos: "#2a2018", fijo: true };
const HIJO: Personaje = { ropa: "#3a5a8a", ropaOscura: "#2a446a", botones: "#e8e0c8", sombrero: "gorra", colorSombrero: "#5a4a3a", pelo: "#6a4a2a", zapatos: "#2a2018", alto: 0.75 };
const HIJA: Personaje = { ropa: "#b85a6a", ropaOscura: "#94465a", botones: "#f2f2f2", sombrero: "ninguno", pelo: "#8a5a2a", zapatos: "#2a2018", vestido: "#b85a6a", alto: 0.72 };
const HARRIS: Personaje = { ropa: "#4a5a72", ropaOscura: "#36445a", botones: "#e8c860", sombrero: "gorra", colorSombrero: "#36445a", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a" };
const OFICIAL: Personaje = { ropa: "#5a6a82", ropaOscura: "#44526a", botones: "#e8c860", sombrero: "ninguno", pelo: "#3a2a1a", zapatos: "#1a1a1a" };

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

/** Tina de metal con agua y una cuerda tendida por encima. */
const Tina: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -300 -150 L 300 -150 L 260 0 L -260 0 Z" fill="#9aa4ac" />
      <ellipse cx={0} cy={-150} rx={300} ry={40} fill="#5a9ac8" />
      {[0, 1, 2].map((i) => {
        const k = ((f + i * 12) % 36) / 36;
        return <ellipse key={i} cx={-120 + i * 120} cy={-150} rx={20 + k * 60} ry={5 + k * 12} fill="none" stroke="#e8f4ff" strokeWidth={4} opacity={1 - k} />;
      })}
      <line x1={-320} y1={-210} x2={320} y2={-210} stroke="#e8e0c8" strokeWidth={5} />
      <line x1={-320} y1={-230} x2={-320} y2={-120} strokeWidth={6} />
      <line x1={320} y1={-230} x2={320} y2={-120} strokeWidth={6} />
    </g>
  </Suelto>
);

/** Canica que rebota de izquierda a derecha (ciclo `per` fotogramas). */
const Canica: React.FC<{ x0: number; x1: number; y: number; f: number; per?: number; alto?: number; r?: number; color?: string; gira?: boolean }> = ({ x0, x1, y, f, per = 45, alto = 90, r = 18, color = "#3a8ad8", gira = false }) => {
  const k = (f % per) / per;
  const x = x0 + (x1 - x0) * k;
  const fase = (k * 3) % 1;
  const yy = y - Math.sin(Math.PI * fase) * alto * (1 - k * 0.6);
  return (
    <svg style={{ position: "absolute", left: x, top: yy, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${gira ? -f * 12 : 0})`}>
        <circle r={r} fill={color} stroke={TINTA} strokeWidth={5} />
        <path d={`M ${-r * 0.6} 0 Q 0 ${-r * 0.7} ${r * 0.6} 0`} fill="none" stroke="#fff" strokeWidth={4} />
      </g>
    </svg>
  );
};

const Tirachinas = (
  <g stroke={TINTA} strokeWidth={6}>
    <path d="M 0 0 L 0 -50 M 0 -50 L -22 -95 M 0 -50 L 22 -95" fill="none" stroke="#7a4a20" strokeWidth={12} />
    <path d="M -22 -95 L 0 -60 L 22 -95" fill="none" stroke="#c84a3a" strokeWidth={4} />
  </g>
);

/** Bomba «Upkeep»: un cilindro visto de lado, con marcas que giran. */
const Bomba: React.FC<{ x: number; y: number; s: number; giro?: number; f: number; vel?: number; rota?: number }> = ({ x, y, s, giro = 0, f, vel = 0, rota = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g stroke={TINTA} strokeWidth={8}>
      <rect x={-120} y={-90} width={240} height={180} rx={30} fill="#4a5a3a" />
      <ellipse cx={120} cy={0} rx={30} ry={90} fill="#5a6a4a" />
      {[0, 1, 2, 3].map((i) => {
        const yy = (((f * vel + i * 45) % 180) + 180) % 180 - 90;
        return <line key={i} x1={-110} y1={yy} x2={100} y2={yy} stroke="#2a3420" strokeWidth={6} opacity={Math.cos((yy / 90) * (Math.PI / 2))} />;
      })}
      {rota > 0 && <path d="M -10 -140 A 150 150 0 1 0 150 -40" fill="none" stroke={ROJO} strokeWidth={10} strokeDasharray={`${rota * 800} 900`} />}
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

// 1 y último: Wallis en el jardín con el tirachinas, la tina delante y una canica rebotando.
const hacerJardin = (vuelta: boolean) =>
  plano(
    "jardin",
    [0.5, 0.64, 1.1, 0.5, 0.62, 1.22],
    ({ f, pro }) => {
      const t = pro(0.62, 0.93, 0.85);
      return (
        <>
          <Tina x={t.x} y={t.y} s={0.95} f={f} />
          <Canica x0={t.x - 260} x1={t.x + 280} y={t.y - 175} f={f} per={40} alto={110} />
          {M("w1", pro, 0.27, 0.92, 0.82, 0.31, WALLIS, { cara: "chulo", manoB: { x: 170, y: -260 }, enMano: Tirachinas, mira: 0.6, parpadeo: 10 })}
        </>
      );
    },
    { vuelta, mano: 0 },
  );

const Ano1942 = plano("jardin", [0.5, 0.5, 1.05, 0.5, 0.58, 1.15], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={120 * pop(f, E("Inglaterra")) + 1} color="#fff" giro={-3}>
      INGLATERRA
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={2}>
      1942
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.15)" });

const Ingeniero = plano("jardin", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("w3", f, dur, WALLIS, { cara: "chulo", parpadeo: 5, mira: 0.3, habla: true })}
    <Cartel x={540} y={300} s={pop(f, E("Barnes"))} tam={56}>
      BARNES WALLIS
    </Cartel>
    <Cartel x={540} y={450} s={pop(f, E("ingeniero"))} fondo="#3a5a8a" color="#fff" tam={40} giro={3}>
      INGENIERO
    </Cartel>
    {f >= E("dispara") && <Canica x0={100} x1={1000} y={700} f={f - E("dispara")} per={30} alto={140} r={30} />}
  </>
), { desenfoque: 8 });

const Tina2 = plano("jardin", [0.55, 0.66, 1.4, 0.5, 0.66, 1.55], ({ f, E }) => (
  <>
    <Tina x={540} y={1500} s={1.6} f={f} />
    <Canica x0={80} x1={1000} y={1200} f={f} per={36} alto={160} r={30} />
    <Cartel x={540} y={340} s={pop(f, E("tina"))} tam={52}>
      ¡PLAF, PLAF, PLAF!
    </Cartel>
  </>
));

const Hijos = plano("jardin", [0.45, 0.64, 1.15, 0.55, 0.62, 1.25], ({ f, E, pro }) => {
  const r = E("rebotes");
  const t = pro(0.5, 0.94, 0.86);
  return (
    <>
      <Tina x={t.x} y={t.y} s={0.8} f={f} />
      <Canica x0={t.x - 220} x1={t.x + 240} y={t.y - 150} f={f} per={40} alto={100} />
      {M("w4a", pro, 0.24, 0.93, 0.84, 0.31, HIJO, { cara: "feliz", manoB: { x: 120, y: -230 }, parpadeo: 4 })}
      {M("w4b", pro, 0.76, 0.93, 0.84, 0.31, HIJA, { cara: "feliz", manoA: { x: -120, y: -230 }, parpadeo: 9 }, LUZ_DIA, true)}
      {["1", "2", "3"].map((n, i) => (
        <TextoEscena key={n} x={300 + i * 240} y={420 - i * 30} tam={130 * pop(f, r + i * 8) + 1} color={i === 2 ? ROJO : "#fff"} giro={-6 + i * 6}>
          {n}
        </TextoEscena>
      ))}
    </>
  );
});

const Idea = plano("presa", [0.5, 0.75, 1.1, 0.5, 0.72, 1.22], ({ f, E }) => {
  const i = E("salte");
  const k = suave(f, i, i + 50, lineal);
  const x = 80 + k * 900;
  const fase = (k * 4) % 1;
  const y = 1650 - Math.sin(Math.PI * fase) * 220 * (1 - k * 0.5);
  return (
    <>
      <Bomba x={x} y={y} s={0.5} f={f} vel={-6} />
      {[0.25, 0.5, 0.75].map((q) => k > q && <Impacto key={q} x={80 + q * 900} y={1660} t={(k - q) * 8} tam={90} color="#e8f4ff" />)}
      <Cartel x={540} y={340} s={pop(f, E("idea"))} tam={50}>
        UNA BOMBA QUE REBOTA
      </Cartel>
      <Cartel x={540} y={500} s={pop(f, E("piedra"))} fondo="#3a5a8a" color="#fff" tam={42} giro={3}>
        COMO UNA PIEDRA PLANA
      </Cartel>
    </>
  );
}, { tinte: "rgba(10,20,40,0.1)" });

const Objetivo = plano("presa", [0.5, 0.5, 1.15, 0.5, 0.58, 1.3], ({ f, E }) => (
  <>
    <Cartel x={540} y={360} s={pop(f, E("presas"))} fondo={ROJO} color="#fff" tam={60}>
      LAS PRESAS
    </Cartel>
    <Cartel x={540} y={540} s={pop(f, E("fábricas"))} tam={42} giro={3}>
      AGUA Y LUZ PARA LAS FÁBRICAS
    </Cartel>
  </>
), { tinte: "rgba(10,10,30,0.2)" });

const Jefe = plano("despacho", [0.5, 0.64, 1.1, 0.5, 0.62, 1.25], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("Arthur"))} tam={50}>
      ARTHUR HARRIS
    </Cartel>
    <Cartel x={540} y={480} s={pop(f, E("bombarderos"))} fondo="#4a5a72" color="#fff" tam={36} giro={3}>
      JEFE DE LOS BOMBARDEROS
    </Cartel>
    {M("w7", pro, 0.5, 0.9, 0.8, 0.31, HARRIS, { cara: "normal", manoB: { x: 130, y: -300 }, enMano: <rect x={-10} y={-90} width={80} height={100} fill="#f4ecd8" stroke={TINTA} strokeWidth={6} />, mira: 0.5, parpadeo: 3 }, LUZ_INTERIOR)}
  </>
));

const Tonteria = plano("despacho", [0.45, 0.62, 1.2, 0.55, 0.6, 1.32], ({ f, E, pro }) => {
  const t = E("tontería");
  const risa = f >= t ? Math.abs(Math.sin((f - t) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={340} s={pop(f, t)} fondo={ROJO} color="#fff" tam={56}>
        «¡TONTERÍA DISPARATADA!»
      </Cartel>
      {M("w8a", pro, 0.32, 0.9, 0.8, 0.31, HARRIS, { cara: f >= t ? "enfadado" : "chulo", manoA: { x: -160, y: -250 }, parpadeo: 6 }, LUZ_INTERIOR)}
      {M("w8b", pro, 0.7, 0.9, 0.8, 0.3, OFICIAL, { cara: f >= t ? "feliz" : "normal", arriba: risa * 0.06, parpadeo: 8 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Playa = plano("playa", [0.5, 0.74, 1.1, 0.5, 0.72, 1.25], ({ f, E }) => {
  const r = E("rompían");
  const caida = suave(f, E("playa") + 5, r, Easing.in(Easing.quad));
  const roto = f >= r;
  return (
    <>
      {!roto && <Bomba x={200 + caida * 400} y={500 + caida * 1100} s={0.6} f={f} />}
      {roto && (
        <>
          <Impacto x={600} y={1620} t={(f - r) / 4} tam={260} color="#e8f4ff" />
          {[0, 1, 2, 3].map((i) => (
            <Suelto key={i} x={600 + (i - 1.5) * (60 + (f - r) * 10)} y={1600 - (f - r) * 8 + (f - r) ** 2 * 0.4} s={0.4} giro={(f - r) * 15 * (i - 1.5)}>
              <rect x={-40} y={-30} width={80} height={60} fill="#4a5a3a" stroke={TINTA} strokeWidth={8} />
            </Suelto>
          ))}
        </>
      )}
      <Cartel x={540} y={330} s={pop(f, r)} fondo={ROJO} color="#fff" tam={56}>
        ¡SE ROMPEN!
      </Cartel>
    </>
  );
});

const Triste = plano("playa", [0.5, 0.66, 1.2, 0.5, 0.64, 1.3], ({ pro }) => (
  <>{M("w10", pro, 0.5, 0.92, 0.82, 0.31, WALLIS, { cara: "triste", gota: 0.6, parpadeo: 2 })}</>
));

const Fijo = plano("jardin", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => {
  const c = E("canicas", 2);
  return (
    <>
      {primerPlano("w11", f, dur, WALLIS, { cara: f >= c ? "chulo" : "normal", mira: 0.2, salto: f >= c ? Math.max(0, 1 - (f - c) / 6) : 0, parpadeo: 4 })}
      <TextoEscena x={540} y={380} tam={200 * pop(f, c) + 1} color="#f2d040">
        !
      </TextoEscena>
    </>
  );
}, { desenfoque: 8 });

const Giro = plano("jardin", [0.5, 0.66, 1.45, 0.5, 0.66, 1.6], ({ f, E }) => {
  const g = E("girando");
  return (
    <>
      <Tina x={540} y={1650} s={1.8} f={f} />
      <Canica x0={60} x1={1020} y={1310} f={f} per={50} alto={260} r={50} gira />
      <Suelto x={540} y={820} s={pop(f, g)}>
        <path d="M 120 0 A 120 120 0 1 1 0 -120" fill="none" stroke={ROJO} strokeWidth={18} />
        <path d="M -30 -150 L 10 -120 L -30 -90 Z" fill={ROJO} />
      </Suelto>
      <Cartel x={540} y={330} s={pop(f, E("atrás"))} tam={50}>
        GIRO HACIA ATRÁS
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, E("saltaban"))} fondo="#2a8a3a" color="#fff" tam={46} giro={3}>
        ¡MÁS SALTOS!
      </Cartel>
    </>
  );
}, { desenfoque: 9 });

const Quinientas = plano("playa", [0.5, 0.5, 1.2, 0.5, 0.55, 1.35], ({ f, E }) => (
  <>
    <Bomba x={540} y={1000} s={1.8} f={f} vel={-12} rota={suave(f, E("girar"), E("girar") + 15)} />
    <TextoEscena x={540} y={380} tam={150 * pop(f, E("quinientas")) + 1} color="#f2d040" giro={-3}>
      500
    </TextoEscena>
    <Cartel x={540} y={540} s={pop(f, E("minuto"))} tam={44} giro={3}>
      VUELTAS POR MINUTO
    </Cartel>
  </>
), { desenfoque: 9, tinte: "rgba(10,10,30,0.15)" });

const Nadie = plano("jardin", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("w14", f, dur, WALLIS, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

/** Corte de la presa: agua a la izquierda, muro a la derecha. `bomba` = progreso del descenso (0..1). */
const Corte: React.FC<{ f: number; llega: number; baja: number; explota?: number; flechas?: number }> = ({ f, llega, baja, explota = -1, flechas = 0 }) => {
  const xB = 120 + llega * 520;
  const yB = 960 + baja * 640;
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={0} y={900} width={760} height={900} fill="rgba(60,120,180,0.75)" />
        <path d="M 0 900 Q 190 880 380 900 T 760 900" fill="none" stroke="#e8f4ff" strokeWidth={6} />
        <path d="M 760 760 L 900 760 L 1080 1800 L 760 1800 Z" fill="#a8a094" stroke={TINTA} strokeWidth={10} />
        {flechas > 0 && [0, 1, 2].map((i) => (
          <g key={i} opacity={flechas}>
            <line x1={420} y1={1420 + i * 120} x2={690} y2={1420 + i * 120} stroke={ROJO} strokeWidth={18} />
            <path d={`M 740 ${1420 + i * 120} L 680 ${1385 + i * 120} L 680 ${1455 + i * 120} Z`} fill={ROJO} />
          </g>
        ))}
      </svg>
      {explota < 0 && <Bomba x={xB} y={yB} s={0.5} f={f} vel={-10} />}
      {explota >= 0 && <Impacto x={640} y={1600} t={explota} tam={300} />}
    </>
  );
};

const Choca = plano("presa", [0.5, 0.5, 1.1, 0.5, 0.52, 1.18], ({ f, E }) => {
  const c = E("chocar");
  const llega = suave(f, c, E("presa"));
  const baja = suave(f, E("bajar"), E("muro") + 10);
  return (
    <>
      <Corte f={f} llega={llega} baja={baja} />
      <Cartel x={540} y={330} s={pop(f, E("pegada"))} tam={50}>
        BAJA PEGADA AL MURO
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(10,20,40,0.35)" });

const Fondo2 = plano("presa", [0.5, 0.52, 1.18, 0.5, 0.54, 1.26], ({ f, E }) => {
  const e = E("estallaba");
  const a = E("empujaba");
  return (
    <>
      <Corte f={f} llega={1} baja={1} explota={f >= e ? (f - e) / 5 : -1} flechas={suave(f, a, a + 10)} />
      <Cartel x={540} y={330} s={pop(f, E("fondo"))} fondo={ROJO} color="#fff" tam={50}>
        EN EL FONDO
      </Cartel>
      <Cartel x={540} y={490} s={pop(f, E("pared"))} tam={42} giro={3}>
        EL AGUA EMPUJA CONTRA EL MURO
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(10,20,40,0.35)" });

const Mayo = plano("presa", [0.5, 0.62, 1.05, 0.5, 0.6, 1.2], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={150 * pop(f, E("mayo")) + 1} color="#fff" giro={-2}>
      MAYO 1943
    </TextoEscena>
    <Cartel x={540} y={560} s={pop(f, E("cedieron"))} tam={46} giro={2}>
      DOS PRESAS ROTAS
    </Cartel>
  </>
), { tinte: "rgba(10,10,30,0.3)" });

const Vidas = plano("presa", [0.5, 0.75, 1.15, 0.5, 0.78, 1.3], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={760} tam={130 * suave(f, E("trescientas"), E("trescientas") + 12) + 1} color="#fff">
      +1.300 VIDAS
    </TextoEscena>
  </>
), { desenfoque: 10, tinte: "rgba(0,0,10,0.55)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys153",
    fondos: ["jardin", "despacho", "playa", "presa"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerJardin(false), empieza: null, entrada: "nada" },
      { C: Ano1942, empieza: "Inglaterra", entrada: "barrido" },
      { C: Ingeniero, empieza: "El ingeniero", entrada: "barrido" },
      { C: Tina2, empieza: "sobre una", entrada: "fundido" },
      { C: Hijos, empieza: "Sus hijos", entrada: "barrido" },
      { C: Idea, empieza: "Su idea", entrada: "barrido" },
      { C: Objetivo, empieza: "El objetivo", entrada: "barrido" },
      { C: Jefe, empieza: "El jefe", entrada: "barrido" },
      { C: Tonteria, empieza: "lo llamó", entrada: "fundido" },
      { C: Playa, empieza: "Y en la playa", entrada: "barrido" },
      { C: Triste, empieza: "al tocar", entrada: "fundido" },
      { C: Fijo, empieza: "Pero Wallis", entrada: "barrido" },
      { C: Giro, empieza: "girando", entrada: "fundido" },
      { C: Quinientas, empieza: "Así que", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Choca, empieza: "Al chocar", entrada: "barrido" },
      { C: Fondo2, empieza: "Y estallaba", entrada: "fundido" },
      { C: Mayo, empieza: "En mayo", entrada: "barrido" },
      { C: Vidas, empieza: "y la riada", entrada: "fundido" },
      { C: hacerJardin(true), empieza: "Te habrías", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Inglaterra" },
      { archivo: "ding.wav", en: "Barnes" },
      { archivo: "chapuzon.wav", en: "tina", vol: 0.6 },
      { archivo: "pop.wav", en: "rebotes" },
      { archivo: "whoosh.wav", en: "salte" },
      { archivo: "tok.wav", en: "presas" },
      { archivo: "whoosh.wav", en: "El jefe" },
      { archivo: "golpe.wav", en: "tontería" },
      { archivo: "chapuzon.wav", en: "rompían" },
      { archivo: "ding.wav", en: "canicas", vez: 2 },
      { archivo: "whoosh.wav", en: "girando" },
      { archivo: "tictac.wav", en: "quinientas", corta: 1 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "tok.wav", en: "chocar" },
      { archivo: "impacto.wav", en: "estallaba", vol: 0.7 },
      { archivo: "whoosh.wav", en: "En mayo", vol: 0.5 },
    ],
  },
  WALLIS,
  { bucle: "Te habrías" },
);
