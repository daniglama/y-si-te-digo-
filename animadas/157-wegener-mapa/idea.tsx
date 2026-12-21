// Short 157 · El hombre que recortó el mapa: Alfred Wegener (meteorólogo) propuso la deriva continental en 1912
// (encaje de África y Sudamérica, fósiles de Mesosaurus a ambos lados); los geólogos lo rechazaron por no tener un
// mecanismo; murió en Groenlandia en 1930; en los años 50 se cartografió la dorsal mesoatlántica (Marie Tharp) y en
// 1963 las bandas magnéticas simétricas (Vine y Matthews) confirmaron la expansión del fondo oceánico.
// Fuentes: USGS («This Dynamic Earth»); NASA Earth Observatory; Geological Society of London; Smithsonian Magazine.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const WEGENER: Personaje = { ropa: "#5a4a3a", ropaOscura: "#46382a", botones: "#d8c8a0", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const WEGENER_FRIO: Personaje = { ropa: "#8a5a3a", ropaOscura: "#6a442a", botones: "#d8c8a0", bufanda: "#c84a3a", sombrero: "gorro", colorSombrero: "#c84a3a", pelo: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const PROFESOR: Personaje = { ropa: "#2a2a3a", ropaOscura: "#1e1e2a", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#1a1a1a", pelo: "#9a9a9a", bigote: "#9a9a9a", zapatos: "#1a1a1a" };
const PROFESOR2: Personaje = { ropa: "#3a2a2a", ropaOscura: "#2a1e1e", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#2a2a2a", pelo: "#5a4a3a", bigote: "#5a4a3a", zapatos: "#1a1a1a" };
const THARP: Personaje = { ropa: "#3a6a9a", ropaOscura: "#2a5a8a", botones: "#f2f2f2", sombrero: "ninguno", pelo: "#6a4a2a", moño: true, vestido: "#3a6a9a", zapatos: "#2a1a10", fijo: true };
const MARINO: Personaje = { ropa: "#e8e8e0", ropaOscura: "#c8c8c0", botones: "#3a3a3a", sombrero: "gorra", colorSombrero: "#2a3a5a", pelo: "#3a2a1a", zapatos: "#1a1a1a" };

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


const SUDAMERICA = "M 150 -30 L 210 40 L 240 120 L 190 210 L 130 330 L 90 430 L 60 330 L 20 200 L -30 110 L 20 10 Z";
const AFRICA = "M 150 -30 L 300 -80 L 480 -40 L 540 60 L 460 180 L 400 330 L 330 420 L 270 330 L 190 210 L 240 120 L 210 40 Z";
const Reptil: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={4} fill="#f4ecd8">
    <path d="M -60 0 Q -30 -14 0 -10 Q 30 -14 50 -4 L 70 0 L 50 6 Q 20 12 -10 8 Q -40 10 -60 0 Z" />
    {[-25, 20].map((lx) => <path key={lx} d={`M ${lx} 6 L ${lx - 8} 22 M ${lx} -8 L ${lx - 8} -24`} fill="none" />)}
  </g>
);
/** Mapa de papel con Sudamérica y África. sep: separación (px locales); fosiles: 0..1. */
const Mapa: React.FC<{ x: number; y: number; s: number; sep: number; fosiles?: number; papel?: boolean; flechas?: number }> = ({ x, y, s, sep, fosiles = 0, papel = true, flechas = 0 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
    <g transform={`translate(${x} ${y}) scale(${s + 0.001})`}>
      {papel && <rect x={-470} y={-330} width={940} height={660} rx={20} fill="#3a7aa8" stroke="#e8dcb8" strokeWidth={30} />}
      <g transform="translate(-255 -170)" strokeLinejoin="round">
        <path d={SUDAMERICA} transform={`translate(${-sep} 0)`} fill="#7ab05a" stroke={TINTA} strokeWidth={8} />
        <path d={AFRICA} transform={`translate(${sep} 0)`} fill="#d8b060" stroke={TINTA} strokeWidth={8} />
        {fosiles > 0 && <Reptil x={150 - sep} y={150} s={fosiles} />}
        {fosiles > 0 && <Reptil x={330 + sep} y={260} s={fosiles} />}
        {flechas > 0 && (
          <g stroke={ROJO} strokeWidth={14} fill={ROJO} opacity={flechas}>
            <line x1={60 - sep} y1={-120} x2={-40 - sep} y2={-120} /><path d={`M ${-70 - sep} -120 L ${-30 - sep} -145 L ${-30 - sep} -95 Z`} />
            <line x1={420 + sep} y1={-120} x2={520 + sep} y2={-120} /><path d={`M ${550 + sep} -120 L ${510 + sep} -145 L ${510 + sep} -95 Z`} />
          </g>
        )}
      </g>
    </g>
  </svg>
);
const Tijeras = (
  <g stroke={TINTA} strokeWidth={5}>
    <circle cx={-14} cy={10} r={14} fill="none" /><circle cx={14} cy={10} r={14} fill="none" />
    <path d="M -6 -2 L 20 -90 M 6 -2 L -20 -90" stroke="#9aa2ac" strokeWidth={10} />
  </g>
);

// 1 y último: estudio, Wegener recorta el mapa (pieza de Sudamérica en la mano).
const hacerEstudio = (vuelta: boolean) =>
  plano(
    "estudio",
    [0.5, 0.64, 1.1, 0.5, 0.6, 1.2],
    ({ f, pro }) => (
      <>
        <Mapa x={540} y={640} s={0.62} sep={60 + Math.sin(f / 10) * 10} />
        {M("w1", pro, 0.45, 0.93, 0.85, 0.31, WEGENER, { cara: "chulo", manoB: { x: 150, y: -300 + Math.sin(f / 3) * 20 }, enMano: Tijeras, mira: 0.4, parpadeo: 4 }, LUZ_INTERIOR)}
      </>
    ),
    { vuelta, mano: 0 },
  );

const Burla = plano("aula", [0.5, 0.66, 1.12, 0.5, 0.63, 1.25], ({ f, pro }) => {
  const risa = Math.abs(Math.sin(f / 3));
  return (
    <>
      {M("w2a", pro, 0.3, 0.93, 0.85, 0.3, PROFESOR, { cara: "feliz", arriba: risa * 0.06, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("w2b", pro, 0.7, 0.93, 0.85, 0.3, PROFESOR2, { cara: "feliz", arriba: risa * 0.07, manoB: { x: 100, y: -260 }, parpadeo: 7 }, LUZ_INTERIOR, true)}
      <TextoEscena x={540} y={380} tam={110} color="#fff" giro={-4}>
        ¡JA, JA!
      </TextoEscena>
    </>
  );
});

const Alemania = plano("estudio", [0.5, 0.5, 1.05, 0.5, 0.58, 1.2], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={120 * pop(f, E("Alemania")) + 1} color="#fff" giro={-3}>
      ALEMANIA
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("doce")) + 1} color="#f2d040" giro={2}>
      1912
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.15)" });

const Alfred = plano("estudio", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("w4", f, dur, WEGENER, { cara: "normal", parpadeo: 5, mira: 0.4, habla: true }, LUZ_INTERIOR)}
    <Cartel x={540} y={300} s={pop(f, E("Alfred"))} tam={54}>
      ALFRED WEGENER
    </Cartel>
  </>
), { desenfoque: 8 });

const Puzle = plano("estudio", [0.5, 0.42, 1.25, 0.5, 0.4, 1.4], ({ f, E }) => {
  const e = E("encajan");
  const sep = 160 * (1 - suave(f, e - 5, e + 20));
  return (
    <>
      <Mapa x={540} y={900} s={0.95} sep={sep} />
      <Cartel x={540} y={330} s={pop(f, E("puzle"))} fondo={ROJO} color="#fff" tam={56}>
        ¡COMO UN PUZLE!
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const Fosiles = plano("estudio", [0.5, 0.42, 1.3, 0.5, 0.4, 1.4], ({ f, E }) => (
  <>
    <Mapa x={540} y={900} s={0.95} sep={140} fosiles={pop(f, E("reptil")) * 2.2} />
    <Cartel x={540} y={330} s={pop(f, E("fósiles"))} tam={50}>
      EL MISMO REPTIL
    </Cartel>
    <Cartel x={540} y={1500} s={pop(f, E("ambos"))} tam={42} giro={2}>
      ¡A AMBOS LADOS!
    </Cartel>
  </>
), { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const Unidos = plano("estudio", [0.5, 0.42, 1.25, 0.5, 0.42, 1.35], ({ f, E }) => {
  const u = E("unidos");
  return (
    <>
      <Mapa x={540} y={900} s={0.95} sep={140 * (1 - suave(f, E("continentes") - 5, u + 10))} papel />
      <Halo x={540} y={900} r={300 * pop(f, u) + 1} semilla={3} />
      <Cartel x={540} y={330} s={pop(f, u)} fondo="#2a8a3a" color="#fff" tam={50}>
        UN SOLO CONTINENTE
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const SeMueven = plano("estudio", [0.5, 0.42, 1.35, 0.5, 0.42, 1.2], ({ f, E }) => {
  const m = E("mueven");
  return (
    <>
      <Mapa x={540} y={900} s={0.95} sep={130 * suave(f, 0, 50)} flechas={suave(f, m - 4, m + 4)} />
      <Cartel x={540} y={330} s={pop(f, m)} fondo={ROJO} color="#fff" tam={60}>
        ¡SE MUEVEN!
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const Rien = plano("aula", [0.45, 0.66, 1.15, 0.55, 0.64, 1.28], ({ f, E, pro }) => {
  const r = E("ríen");
  const risa = f >= r ? Math.abs(Math.sin((f - r) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("geólogos"))} tam={50}>
        LOS GEÓLOGOS
      </Cartel>
      {M("w9a", pro, 0.27, 0.93, 0.85, 0.3, PROFESOR, { cara: f >= r ? "feliz" : "chulo", arriba: risa * 0.06, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("w9b", pro, 0.47, 0.93, 0.85, 0.3, PROFESOR2, { cara: f >= r ? "feliz" : "normal", arriba: risa * 0.07, manoB: { x: 120, y: -240 }, parpadeo: 8 }, LUZ_INTERIOR)}
      {M("w9c", pro, 0.76, 0.93, 0.85, 0.31, WEGENER, { cara: f >= r ? "triste" : "normal", gota: f >= r ? 0.7 : 0, parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Fuerza = plano("aula", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("w10", f, dur, PROFESOR, { cara: "chulo", parpadeo: 5, habla: true, manoB: { x: 150, y: -260 } }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("fuerza"))} fondo={ROJO} color="#fff" tam={42}>
      «¿Y QUÉ FUERZA LOS EMPUJA?»
    </Cartel>
  </>
), { desenfoque: 8 });

const NoSabe = plano("aula", [0.5, 0.62, 1.25, 0.5, 0.6, 1.4], ({ f, E, pro }) => (
  <>
    {M("w11", pro, 0.5, 0.93, 0.85, 0.32, WEGENER, { cara: "triste", gota: 0.9, manoA: { x: -150, y: -260 }, manoB: { x: 150, y: -260 }, parpadeo: 2 }, LUZ_INTERIOR)}
    <TextoEscena x={540} y={400} tam={150 * pop(f, E("contestar")) + 1} color="#fff" giro={-3}>
      ...
    </TextoEscena>
  </>
));

const Groenlandia = plano("hielo", [0.5, 0.64, 1.1, 0.5, 0.6, 1.22], ({ f, E, pro }) => (
  <>
    <Copos n={60} velocidad={1.4} color="#ffffff" tam={6} />
    <TextoEscena x={540} y={360} tam={160 * pop(f, E("treinta")) + 1} color="#fff" giro={-2}>
      1930
    </TextoEscena>
    <Cartel x={540} y={560} s={pop(f, E("Groenlandia"))} tam={50} giro={2}>
      GROENLANDIA
    </Cartel>
    {M("w12", pro, 0.5 - suave(f, 0, 80, lineal) * 0.08, 0.92, 0.85, 0.3, WEGENER_FRIO, { cara: "triste", andar: f / 4, parpadeo: 2 }, LUZ_DIA)}
  </>
), { tinte: "rgba(30,40,80,0.3)" });

const Nadie = plano("barco", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("w13", f, dur, THARP, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Barcos = plano("barco", [0.45, 0.66, 1.15, 0.55, 0.64, 1.28], ({ f, E, pro }) => {
  const s = E("barcos");
  const onda = ((f - s) % 30) / 30;
  const p = pro(0.5, 0.95, 0.9);
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("Décadas"))} tam={50}>
        AÑOS 50
      </Cartel>
      {M("w14a", pro, 0.32, 0.93, 0.85, 0.3, THARP, { cara: "normal", manoB: { x: 130, y: -300 }, parpadeo: 3 })}
      {M("w14b", pro, 0.68, 0.93, 0.85, 0.3, MARINO, { cara: "normal", palo: { x: -90, y: -40 }, parpadeo: 6 }, LUZ_DIA, true)}
      {f >= s && (
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
          <path d={`M ${p.x - 200 * onda} ${p.y + 60 + 300 * onda} Q ${p.x} ${p.y + 120 + 300 * onda} ${p.x + 200 * onda} ${p.y + 60 + 300 * onda}`} fill="none" stroke="#fff" strokeWidth={10} opacity={1 - onda} />
        </svg>
      )}
      <Cartel x={540} y={480} s={pop(f, E("fondo"))} fondo="#3a6a9a" color="#fff" tam={44} giro={3}>
        EL FONDO DEL OCÉANO
      </Cartel>
    </>
  );
});

const Cordillera = plano("fondo", [0.5, 0.62, 1.05, 0.5, 0.56, 1.25], ({ f, E }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("Atlántico"))} fondo="#3a6a9a" color="#fff" tam={52}>
      EN MEDIO DEL ATLÁNTICO
    </Cartel>
    <Cartel x={540} y={490} s={pop(f, E("cordillera"))} fondo={ROJO} color="#fff" tam={52} giro={3}>
      ¡UNA CORDILLERA!
    </Cartel>
  </>
));

/** Corte del fondo: dos placas que se separan y roca fundida que sube por el centro. */
const Magma = plano("fondo", [0.5, 0.6, 1.1, 0.5, 0.6, 1.16], ({ f, E }) => {
  const r = E("roca");
  const k = suave(f, r - 10, r + 40);
  const sep = 30 + 50 * suave(f, E("separa"), E("separa") + 40);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={0} y={1150} width={1080} height={770} fill="#c8501e" />
        <path d={`M 540 1150 Q ${500 + Math.sin(f / 4) * 20} ${1100 - 300 * k} 540 ${1000 - 300 * k} Q ${580 + Math.sin(f / 5) * 20} ${1100 - 300 * k} 540 1150 Z`} fill="#ff9a2a" stroke={TINTA} strokeWidth={8} />
        <rect x={-20 - sep} y={850} width={560} height={300} fill="#6a5a4a" stroke={TINTA} strokeWidth={10} />
        <rect x={540 + sep} y={850} width={560} height={300} fill="#6a5a4a" stroke={TINTA} strokeWidth={10} />
        <g stroke={ROJO} strokeWidth={16} fill={ROJO} opacity={suave(f, E("separa"), E("separa") + 6)}>
          <line x1={360} y1={760} x2={180} y2={760} /><path d="M 150 760 L 200 730 L 200 790 Z" />
          <line x1={720} y1={760} x2={900} y2={760} /><path d="M 930 760 L 880 730 L 880 790 Z" />
        </g>
      </svg>
      <Cartel x={540} y={330} s={pop(f, E("fundida"))} fondo={ROJO} color="#fff" tam={50}>
        ROCA FUNDIDA
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, E("suelo"))} tam={44} giro={3}>
        SUELO NUEVO
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,30,0.35)" });

const Rayas = plano("fondo", [0.5, 0.6, 1.12, 0.5, 0.6, 1.2], ({ f, E }) => {
  const a = E("rayas");
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {Array.from({ length: 8 }, (_, i) => {
          const op = suave(f, a + i * 4, a + i * 4 + 6);
          const w = 56;
          const c = i % 2 ? "#f4ecd8" : "#2a2a3a";
          return (
            <g key={i} opacity={op}>
              <rect x={540 + 20 + i * w} y={700} width={w} height={560} fill={c} stroke={TINTA} strokeWidth={4} />
              <rect x={540 - 20 - (i + 1) * w} y={700} width={w} height={560} fill={c} stroke={TINTA} strokeWidth={4} />
            </g>
          );
        })}
        <rect x={520} y={680} width={40} height={600} fill="#ff9a2a" stroke={TINTA} strokeWidth={6} />
      </svg>
      <Cartel x={540} y={330} s={pop(f, E("magnéticas"))} tam={46}>
        RAYAS MAGNÉTICAS
      </Cartel>
      <Cartel x={540} y={1460} s={pop(f, E("código"))} fondo={ROJO} color="#fff" tam={46} giro={2}>
        ¡IGUALES A AMBOS LADOS!
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,30,0.35)" });

const Hoy = plano("estudio", [0.5, 0.42, 1.3, 0.5, 0.42, 1.42], ({ f, E }) => {
  const c = E("centímetros");
  return (
    <>
      <Mapa x={540} y={900} s={0.95} sep={120 + 30 * suave(f, 0, 100, lineal)} flechas={1} />
      <Halo x={540} y={420} r={240 * pop(f, c) + 1} semilla={6} />
      <TextoEscena x={540} y={420} tam={120 * pop(f, c) + 1} color="#fff" giro={-2}>
        2,5 CM/AÑO
      </TextoEscena>
      <Cartel x={540} y={1500} s={pop(f, E("uñas"))} fondo="#2a8a3a" color="#fff" tam={46} giro={2}>
        ¡COMO TUS UÑAS!
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys157",
    fondos: ["estudio", "aula", "hielo", "barco", "fondo"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerEstudio(false), empieza: null, entrada: "nada" },
      { C: Burla, empieza: "todos se", entrada: "barrido" },
      { C: Alemania, empieza: "Alemania", entrada: "barrido" },
      { C: Alfred, empieza: "Alfred", entrada: "barrido" },
      { C: Puzle, empieza: "África", entrada: "barrido" },
      { C: Fosiles, empieza: "Además", entrada: "barrido" },
      { C: Unidos, empieza: "Su idea", entrada: "barrido" },
      { C: SeMueven, empieza: "Y desde", entrada: "fundido" },
      { C: Rien, empieza: "Los geólogos", entrada: "barrido" },
      { C: Fuerza, empieza: "Continentes que", entrada: "barrido" },
      { C: NoSabe, empieza: "Él no", entrada: "barrido" },
      { C: Groenlandia, empieza: "En mil", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Barcos, empieza: "Décadas", entrada: "barrido" },
      { C: Cordillera, empieza: "En medio", entrada: "barrido" },
      { C: Magma, empieza: "Por ella", entrada: "barrido" },
      { C: Rayas, empieza: "El fondo", vez: 1, entrada: "fundido" },
      { C: Hoy, empieza: "Hoy", entrada: "barrido" },
      { C: hacerEstudio(true), empieza: "Tú te", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "aplausos.wav", en: "rieron", vol: 0.4, corta: 1 },
      { archivo: "pop.wav", en: "Alemania" },
      { archivo: "ding.wav", en: "Alfred" },
      { archivo: "tok.wav", en: "encajan" },
      { archivo: "pop.wav", en: "reptil" },
      { archivo: "ding.wav", en: "unidos" },
      { archivo: "whoosh.wav", en: "mueven" },
      { archivo: "aplausos.wav", en: "ríen", vol: 0.4, corta: 1 },
      { archivo: "golpe.wav", en: "fuerza" },
      { archivo: "tictac.wav", en: "contestar", corta: 1 },
      { archivo: "whoosh.wav", en: "Groenlandia", vol: 0.5 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "chapuzon.wav", en: "barcos" },
      { archivo: "impacto.wav", en: "cordillera", vol: 0.6 },
      { archivo: "golpe.wav", en: "fundida" },
      { archivo: "pop.wav", en: "magnéticas" },
      { archivo: "ding.wav", en: "código" },
      { archivo: "monedas.wav", en: "centímetros", vol: 0.5 },
      { archivo: "pop.wav", en: "uñas" },
    ],
  },
  WEGENER,
  { bucle: "Tú te" },
);
