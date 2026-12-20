// Short 156 · El médico que pidió lavarse las manos: Ignaz Semmelweis (Viena, 1847) relacionó la fiebre puerperal
// con las autopsias tras la muerte de Kolletschka, impuso lavarse con cal clorada (de ~18 % a ~1 % de mortalidad),
// fue rechazado, dejó Viena y murió en 1865; Pasteur y Lister (teoría de los gérmenes) le dieron la razón.
// Fuentes: Science History Institute; PBS NewsHour; Britannica; PMC2870773.
// Fondos: lavabo, viena, sala, autopsia. GANCHO → HISTORIA → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const SEMMEL: Personaje = { ropa: "#2a2a34", ropaOscura: "#1e1e28", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#4a3020", bigote: "#4a3020", zapatos: "#1a1a1a", fijo: true };
const MEDICO: Personaje = { ropa: "#3a2a24", ropaOscura: "#2a1e1a", botones: "#c8b890", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#1a1a1a", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a" };
const MEDICO2: Personaje = { ropa: "#24303a", ropaOscura: "#1a242c", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#2a1a10", bigote: "#2a1a10", zapatos: "#1a1a1a" };
const KOLLE: Personaje = { ropa: "#e8e4dc", ropaOscura: "#c8c4bc", delantal: "#d8d0c0", sombrero: "ninguno", pelo: "#6a4a2a", zapatos: "#1a1a1a", fijo: true };
const PASTEUR: Personaje = { ropa: "#1e1e24", ropaOscura: "#141418", botones: "#c8c8c8", sombrero: "ninguno", pelo: "#5a5a5a", bigote: "#5a5a5a", zapatos: "#1a1a1a" };
const LISTER: Personaje = { ropa: "#3a3424", ropaOscura: "#2a2618", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#9a9a9a", zapatos: "#1a1a1a" };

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

/** Microbio verde con ojitos. */
const Microbio: React.FC<{ x: number; y: number; s: number; f: number; semilla?: number; color?: string }> = ({ x, y, s, f, semilla = 0, color = VERDE }) => (
  <Suelto x={x + Math.sin(f / 7 + semilla) * 8} y={y + Math.cos(f / 6 + semilla) * 8} s={s} giro={Math.sin(f / 9 + semilla) * 20}>
    <g stroke={TINTA} strokeWidth={6}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 70} y2={Math.sin((a * Math.PI) / 180) * 70} />
      ))}
      <ellipse cx={0} cy={0} rx={52} ry={44} fill={color} />
      <circle cx={-16} cy={-8} r={10} fill="#fff" />
      <circle cx={16} cy={-8} r={10} fill="#fff" />
      <circle cx={-14} cy={-6} r={4} fill={TINTA} stroke="none" />
      <circle cx={18} cy={-6} r={4} fill={TINTA} stroke="none" />
    </g>
  </Suelto>
);

/** Mano grande abierta (palma hacia nosotros). */
const Mano: React.FC<{ x: number; y: number; s: number; giro?: number; limpia?: number }> = ({ x, y, s, giro = 0, limpia = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g stroke={TINTA} strokeWidth={10} fill="#f0c8a0" strokeLinejoin="round">
      {[-105, -38, 30, 95].map((dx, i) => (
        <rect key={dx} x={dx - 28} y={-300 + (i === 0 || i === 3 ? 50 : 0)} width={56} height={220} rx={28} />
      ))}
      <rect x={-210} y={-60} width={56} height={170} rx={28} transform="rotate(-40 -180 30)" />
      <rect x={-140} y={-130} width={270} height={300} rx={90} />
      <rect x={-90} y={150} width={180} height={160} fill="#2a2a34" />
    </g>
    {limpia > 0 && (
      <g opacity={limpia}>
        {[[-60, -40, 40], [40, 30, 30], [-20, 90, 26], [80, -120, 22], [-110, -180, 24]].map(([bx, by, r], i) => (
          <circle key={i} cx={bx} cy={by - limpia * 40} r={r} fill="rgba(220,240,255,0.8)" stroke="#7ab0d8" strokeWidth={5} />
        ))}
      </g>
    )}
  </Suelto>
);

const Lavabo = (
  <g stroke={TINTA} strokeWidth={6}>
    <rect x={-20} y={-90} width={40} height={90} fill="#f2f2f2" />
    <path d="M -50 -90 Q 0 -130 50 -90 Z" fill="#dde8f2" />
  </g>
);
const Bisturi = (
  <g stroke={TINTA} strokeWidth={5}>
    <rect x={-6} y={-90} width={12} height={70} fill="#8a6a4a" />
    <path d="M -6 -90 L 0 -140 L 6 -90 Z" fill="#d8d8e0" />
  </g>
);
const Lupa = (
  <g stroke={TINTA} strokeWidth={6}>
    <line x1={0} y1={0} x2={0} y2={-70} strokeWidth={12} />
    <circle cx={0} cy={-110} r={42} fill="rgba(200,230,255,0.6)" />
  </g>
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

// 1 y último: Semmelweis se lava las manos en la palangana; un colega con chistera se ríe.
const hacerLavabo = (vuelta: boolean) =>
  plano(
    "lavabo",
    [0.5, 0.62, 1.1, 0.5, 0.58, 1.2],
    ({ f, pro }) => {
      const frota = Math.sin(f / 3) * 30;
      return (
        <>
          {M("a1a", pro, 0.36, V, D, 0.18, SEMMEL, { cara: "normal", manoA: { x: 40 + frota, y: -250 }, manoB: { x: 90 - frota, y: -260 }, mira: 0.3, parpadeo: 9 })}
          {M("a1b", pro, 0.7, V, D, 0.18, MEDICO, { cara: "feliz", arriba: Math.abs(Math.sin(f / 3)) * 8, manoB: { x: 120, y: -330 }, parpadeo: 4 }, LUZ_INTERIOR, true)}
        </>
      );
    },
    { vuelta, mano: 0 },
  );

const Viena = plano("viena", [0.5, 0.62, 1.05, 0.5, 0.58, 1.18], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={130 * pop(f, E("Viena")) + 1} color="#fff" giro={-3}>
      VIENA
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={2}>
      1847
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.12)" });

const Ignaz = plano("sala", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a3", f, dur, SEMMEL, { cara: "normal", parpadeo: 5, mira: 0.3, habla: true })}
    <Cartel x={540} y={300} s={pop(f, E("Ignaz"))} tam={50}>
      IGNAZ SEMMELWEIS
    </Cartel>
    <Cartel x={540} y={440} s={pop(f, E("maternidad"))} fondo="#3a6a9a" color="#fff" tam={42} giro={2}>
      MATERNIDAD
    </Cartel>
  </>
), { desenfoque: 8 });

/** Dos barras: su sala (alta, roja) y la de al lado (baja). */
const Barras: React.FC<{ f: number; a: number; b: number; alta: number; baja: number; t1: string; t2: string }> = ({ f, a, b, alta, baja, t1, t2 }) => {
  const k1 = suave(f, a, a + 20);
  const k2 = suave(f, b, b + 20);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
      <rect x={180} y={1150 - alta * k1} width={260} height={alta * k1} fill={ROJO} stroke={TINTA} strokeWidth={10} rx={12} />
      <rect x={640} y={1150 - baja * k2} width={260} height={baja * k2} fill="#5a9ad8" stroke={TINTA} strokeWidth={10} rx={12} />
      <text x={310} y={1230} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={52} fill="#fff" stroke={TINTA} strokeWidth={10} paintOrder="stroke">{t1}</text>
      <text x={770} y={1230} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={52} fill="#fff" stroke={TINTA} strokeWidth={10} paintOrder="stroke">{t2}</text>
    </svg>
  );
};

const SuSala = plano("sala", [0.45, 0.6, 1.1, 0.55, 0.58, 1.22], ({ f, E }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("mueren"))} fondo={ROJO} color="#fff" tam={52}>
      ¿POR QUÉ AQUÍ MÁS?
    </Cartel>
    <Barras f={f} a={E("sala")} b={E("lado")} alta={520} baja={150} t1="SU SALA" t2="AL LADO" />
  </>
), { desenfoque: 6, tinte: "rgba(0,0,0,0.15)" });

const Diferencia = plano("sala", [0.55, 0.64, 1.15, 0.45, 0.62, 1.28], ({ f, E, pro }) => {
  const m = E("médicos");
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("diferencia"))} tam={52}>
        LA DIFERENCIA...
      </Cartel>
      {M("a5a", pro, 0.3, V, D, 0.18, MEDICO, { cara: "chulo", andar: f >= m ? f / 4 : undefined, parpadeo: 3 })}
      {M("a5b", pro, 0.52, V, D, 0.18, MEDICO2, { cara: "normal", andar: f >= m ? f / 4 + 1 : undefined, parpadeo: 7 })}
      {M("a5c", pro, 0.74, V, D, 0.18, SEMMEL, { cara: "normal", mira: -0.5, parpadeo: 2 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Autopsias = plano("autopsia", [0.45, 0.62, 1.1, 0.55, 0.6, 1.24], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("autopsias"))} fondo="#5a3a2a" color="#fff" tam={50}>
      ...VIENEN DE AUTOPSIAS
    </Cartel>
    {M("a6a", pro, 0.36, V, D, 0.18, MEDICO, { cara: "normal", manoB: { x: 130, y: -260 }, enMano: Bisturi, parpadeo: 5 })}
    {M("a6b", pro, 0.66, V, D, 0.18, MEDICO2, { cara: "chulo", andar: f / 4, parpadeo: 1 }, LUZ_INTERIOR, true)}
  </>
));

const Kolle = plano("autopsia", [0.55, 0.6, 1.2, 0.48, 0.58, 1.32], ({ f, E, pro }) => {
  const c = E("cortarse");
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("Kolletschka"))} tam={50}>
        SU AMIGO KOLLETSCHKA
      </Cartel>
      {M("a7", pro, 0.5, V, D, 0.18, KOLLE, { cara: f >= c ? "susto" : "normal", salto: f >= c ? Math.max(0, 1 - (f - c) / 6) : 0, manoB: { x: 120, y: -280 }, enMano: Bisturi, gota: f >= c ? 0.8 : 0, parpadeo: 4 })}
      <Cartel x={540} y={490} s={pop(f, c)} fondo={ROJO} color="#fff" tam={46} giro={3}>
        ¡UN CORTE!
      </Cartel>
    </>
  );
});

const Sintomas = plano("sala", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a8", f, dur, SEMMEL, { cara: "susto", salto: Math.max(0, 1 - (f - E("mismos")) / 6) * (f >= E("mismos") ? 1 : 0), parpadeo: 5 })}
    <Cartel x={540} y={330} s={pop(f, E("síntomas"))} fondo={ROJO} color="#fff" tam={46}>
      ¡LOS MISMOS SÍNTOMAS!
    </Cartel>
  </>
), { desenfoque: 8 });

const EnLasManos = plano("autopsia", [0.5, 0.5, 1.4, 0.5, 0.52, 1.55], ({ f, E }) => {
  const m = E("manos", 1);
  return (
    <>
      <Mano x={540} y={1050} s={1.3 + suave(f, 0, 60) * 0.1} giro={-6} />
      {[[420, 820], [640, 900], [520, 1080], [700, 1140], [380, 1180]].map(([x, y], i) => (
        <Microbio key={i} x={x} y={y} s={0.7 * pop(f, m - 18 + i * 4)} f={f} semilla={i * 2} />
      ))}
      <Cartel x={540} y={330} s={pop(f, E("viaja"))} tam={50}>
        ¡VIAJA EN LAS MANOS!
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.3)" });

const Obliga = plano("lavabo", [0.55, 0.62, 1.15, 0.45, 0.6, 1.28], ({ f, E, pro }) => {
  const frota = Math.sin(f / 3) * 30;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("cloro"))} fondo="#3a8ad8" color="#fff" tam={56}>
        ¡CON CLORO!
      </Cartel>
      {M("a10a", pro, 0.3, V, D, 0.18, SEMMEL, { cara: "enfadado", manoB: { x: 150, y: -330 }, parpadeo: 4, habla: true })}
      {M("a10b", pro, 0.62, V, D, 0.18, MEDICO2, { cara: "triste", manoA: { x: 40 + frota, y: -240 }, manoB: { x: 90 - frota, y: -250 }, gota: 0.5, parpadeo: 7 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Caen = plano("sala", [0.5, 0.58, 1.1, 0.5, 0.6, 1.2], ({ f, E }) => {
  const d = E("dieciocho");
  const u = E("uno");
  const k = suave(f, u - 25, u + 5);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={400} y={1150 - 600 * (1 - k * 0.93) * suave(f, d - 10, d + 10)} width={280} height={600 * (1 - k * 0.93) * suave(f, d - 10, d + 10)} fill={k > 0.5 ? VERDE : ROJO} stroke={TINTA} strokeWidth={10} rx={12} />
      </svg>
      <TextoEscena x={540} y={420} tam={170 * pop(f, d) + 1} color={k > 0.5 ? "#8ae070" : "#ff6a5a"} giro={-2}>
        {k > 0.5 ? "1 %" : "18 %"}
      </TextoEscena>
    </>
  );
}, { desenfoque: 7, tinte: "rgba(0,0,0,0.2)" });

const Ofenden = plano("sala", [0.45, 0.64, 1.15, 0.55, 0.62, 1.28], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("sucias"))} fondo={ROJO} color="#fff" tam={46}>
      «¿UN CABALLERO, SUCIO?»
    </Cartel>
    {M("a12a", pro, 0.28, V, D, 0.18, MEDICO, { cara: "enfadado", manoB: { x: 140, y: -300 }, parpadeo: 3, habla: true })}
    {M("a12b", pro, 0.48, V, D, 0.18, MEDICO2, { cara: "enfadado", parpadeo: 8 })}
    {M("a12c", pro, 0.76, V, D, 0.18, SEMMEL, { cara: "susto", gota: 0.6, parpadeo: 1 }, LUZ_INTERIOR, true)}
  </>
));

const Burlan = plano("viena", [0.55, 0.64, 1.15, 0.45, 0.62, 1.25], ({ f, E, pro }) => {
  const b = E("burlan");
  const risa = f >= b ? Math.abs(Math.sin((f - b) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("Viena", 1))} tam={50}>
        ADIÓS, VIENA
      </Cartel>
      {M("a13a", pro, 0.26, V, D, 0.18, MEDICO, { cara: "feliz", arriba: risa * 10, parpadeo: 3 }, LUZ_ATARDECER)}
      {M("a13b", pro, 0.42, V, D, 0.18, MEDICO2, { cara: "feliz", arriba: risa * 12, manoB: { x: 120, y: -250 }, parpadeo: 8 }, LUZ_ATARDECER)}
      {M("a13c", pro, 0.72 + suave(f, E("marchándose"), E("marchándose") + 40) * 0.12, V, D, 0.18, SEMMEL, { cara: "triste", andar: f >= E("marchándose") ? f / 4 : undefined, parpadeo: 1 }, LUZ_ATARDECER)}
    </>
  );
});

const Nadie = plano("lavabo", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("a14", f, dur, SEMMEL, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Murio = plano("viena", [0.5, 0.66, 1.1, 0.5, 0.62, 1.22], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={360} tam={160 * pop(f, E("sesenta")) + 1} color="#fff" giro={-2}>
      1865
    </TextoEscena>
    <Cartel x={540} y={560} s={pop(f, E("infección"))} tam={42} giro={2}>
      SIN QUE LE DIERAN LA RAZÓN
    </Cartel>
    {M("a15", pro, 0.5, V, D, 0.18, SEMMEL, { cara: "triste", parpadeo: 2 }, LUZ_ATARDECER)}
  </>
), { tinte: "rgba(30,10,40,0.4)" });

const Razon = plano("autopsia", [0.45, 0.64, 1.15, 0.55, 0.62, 1.28], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("Pasteur"))} fondo="#2a8a3a" color="#fff" tam={50}>
      PASTEUR Y LISTER
    </Cartel>
    {M("a16a", pro, 0.32, V, D, 0.18, PASTEUR, { cara: "chulo", manoB: { x: 130, y: -300 }, enMano: Lupa, parpadeo: 3 })}
    {M("a16b", pro, 0.66, V, D, 0.18, LISTER, { cara: "feliz", manoB: { x: 140, y: -330 }, parpadeo: 6, habla: f >= E("razón") }, LUZ_INTERIOR, true)}
  </>
));

const Microbios = plano("autopsia", [0.5, 0.5, 1.5, 0.5, 0.48, 1.7], ({ f, E }) => {
  const m = E("microbios");
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <circle cx={540} cy={960} r={420 * pop(f, m - 6)} fill="rgba(230,245,255,0.92)" stroke={TINTA} strokeWidth={16} />
      </svg>
      {[[420, 860], [640, 820], [540, 1000], [700, 1060], [380, 1060], [560, 760]].map(([x, y], i) => (
        <Microbio key={i} x={x} y={y} s={0.85 * pop(f, m + i * 3)} f={f} semilla={i * 3} color={i % 2 ? VERDE : "#9a5ac8"} />
      ))}
      <Halo x={540} y={960} r={480 * pop(f, m) + 1} semilla={4} color="160,220,255" />
      <Cartel x={540} y={330} s={pop(f, E("invisibles"))} tam={50}>
        MICROBIOS INVISIBLES
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.3)" });

const Jabon = plano("lavabo", [0.5, 0.5, 1.4, 0.5, 0.52, 1.5], ({ f, E }) => {
  const c = E("cloro", 1);
  const j = E("jabón");
  return (
    <>
      <Mano x={540} y={1080} s={1.25} giro={4} limpia={suave(f, j, j + 20)} />
      {[[430, 860], [630, 930], [520, 1100], [690, 1160]].map(([x, y], i) => {
        const muere = suave(f, c + 8 + i * 4, c + 20 + i * 4);
        const vuela = suave(f, j + 5, j + 35);
        return <Microbio key={i} x={x + (i % 2 ? 1 : -1) * vuela * 300} y={y - vuela * 500} s={0.7 * (1 - muere * 0.35)} f={f} semilla={i} color={muere > 0.5 ? "#8a8a7a" : VERDE} />;
      })}
      <Cartel x={540} y={330} s={pop(f, c)} fondo="#3a8ad8" color="#fff" tam={50}>
        CLORO: LOS MATA
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, j)} fondo="#f2f2f2" tam={46} giro={3}>
        JABÓN: LOS ARRANCA
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.25)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys156",
    fondos: ["lavabo", "viena", "sala", "autopsia"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerLavabo(false), empieza: null, entrada: "nada" },
      { C: Viena, empieza: "Viena", entrada: "barrido" },
      { C: Ignaz, empieza: "Ignaz", entrada: "barrido" },
      { C: SuSala, empieza: "En su", entrada: "barrido" },
      { C: Diferencia, empieza: "La diferencia", entrada: "barrido" },
      { C: Autopsias, empieza: "que vienen", entrada: "barrido" },
      { C: Kolle, empieza: "Entonces", entrada: "barrido" },
      { C: Sintomas, empieza: "Con los", entrada: "barrido" },
      { C: EnLasManos, empieza: "Semmelweis", vez: 1, entrada: "barrido" },
      { C: Obliga, empieza: "Obliga", entrada: "barrido" },
      { C: Caen, empieza: "Y las", entrada: "barrido" },
      { C: Ofenden, empieza: "Pero los", entrada: "barrido" },
      { C: Burlan, empieza: "Se burlan", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Murio, empieza: "Murió", entrada: "barrido" },
      { C: Razon, empieza: "Años", entrada: "barrido" },
      { C: Microbios, empieza: "eran", entrada: "fundido" },
      { C: Jabon, empieza: "El cloro", entrada: "barrido" },
      { C: hacerLavabo(true), empieza: "Tú te", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Viena" },
      { archivo: "ding.wav", en: "Ignaz" },
      { archivo: "golpe.wav", en: "mueren" },
      { archivo: "whoosh.wav", en: "diferencia" },
      { archivo: "tok.wav", en: "autopsias" },
      { archivo: "impacto.wav", en: "cortarse", vol: 0.6 },
      { archivo: "golpe.wav", en: "síntomas" },
      { archivo: "whoosh.wav", en: "viaja" },
      { archivo: "pop.wav", en: "cloro" },
      { archivo: "ding.wav", en: "uno" },
      { archivo: "tok.wav", en: "sucias" },
      { archivo: "aplausos.wav", en: "burlan", vol: 0.4, corta: 1 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "sesenta", vol: 0.5 },
      { archivo: "ding.wav", en: "Pasteur" },
      { archivo: "pop.wav", en: "microbios" },
      { archivo: "whoosh.wav", en: "cloro", vez: 1 },
      { archivo: "pop.wav", en: "jabón" },
    ],
  },
  SEMMEL,
  { bucle: "Tú te" },
);
