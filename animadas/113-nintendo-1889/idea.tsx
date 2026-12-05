// Short 113 · Nintendo tiene más de 130 años. Fondos: taller, kioto, fabrica, salon (tools/curiosidades/fondos.py).
// Guion: animadas/113-nintendo-1889/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ARTESANO: Personaje = { ropa: "#2c3e6b", ropaOscura: "#223155", botones: null, delantal: "#d8c8a8", sombrero: "ninguno", pelo: "#1a1414", bigote: "#1a1414", zapatos: "#3a2a20" };
const HIROSHI: Personaje = { ropa: "#4a4f58", ropaOscura: "#3a3f48", botones: "#d8d8d8", sombrero: "ninguno", pelo: "#1a1414", zapatos: "#1a1a1a" };
const YOKOI: Personaje = { ropa: "#3a74b8", ropaOscura: "#2d5d94", botones: "#f2f2f2", delantal: "#2d5d94", sombrero: "gorra", colorSombrero: "#e8e8e8", pelo: "#1a1414", zapatos: "#3a2a20" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre de cada fondo (u, v, profundidad).
const TA = { yo: { u: 0.34, v: 0.88, d: 0.76 }, mesa: { u: 0.66, v: 0.9, d: 0.8 } };
const KI = { u: 0.5, v: 0.9, d: 0.54 };
const FA = { a: { u: 0.32, v: 0.88, d: 0.7 }, b: { u: 0.62, v: 0.88, d: 0.72 } };
const SA = { u: 0.5, v: 0.88, d: 0.58 };

const FLORES = ["#e5141e", "#f2a6c8", "#8e4ec6", "#f2c12e"];

/** Carta hanafuda (centro en x,y). */
const Carta: React.FC<{ x: number; y: number; escala: number; giro?: number; i?: number }> = ({ x, y, escala, giro = 0, i = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <rect x={-60} y={-95} width={120} height={190} rx={10} fill="#2a2a2a" />
      <rect x={-50} y={-85} width={100} height={170} rx={6} fill="#f6efe0" />
      {i % 2 === 0 ? <circle cx={0} cy={-30} r={30} fill="#e5141e" /> : <path d="M -40 40 Q 0 -60 40 40" fill="none" stroke="#2f7a3a" strokeWidth={8} />}
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${-25 + k * 25} ${45 - (k % 2) * 20})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-10} rx={7} ry={11} transform={`rotate(${a})`} fill={FLORES[(i + k) % 4]} strokeWidth={3} />)}
          <circle cx={0} cy={0} r={5} fill="#f2c12e" strokeWidth={2} />
        </g>
      ))}
    </g>
  </svg>
);

/** Mesa baja con cartas (patas en x,y). */
const Mesa: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <>
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <ellipse cx={0} cy={4} rx={210} ry={18} fill="rgba(0,0,0,0.3)" stroke="none" />
        <rect x={-180} y={-90} width={18} height={90} fill="#7a4a2a" />
        <rect x={162} y={-90} width={18} height={90} fill="#7a4a2a" />
        <rect x={-200} y={-115} width={400} height={30} rx={6} fill="#9a6a3a" />
      </g>
    </svg>
    {[0, 1, 2].map((i) => <Carta key={i} x={x + (i - 1) * 90 * escala} y={y - 175 * escala} escala={escala * 0.55} giro={(i - 1) * 10} i={i} />)}
  </>
);

/** Torre Eiffel (base en x,y). */
const Torre: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" fill="#8a6a4a">
      <path d="M -110 0 Q -40 -120 -14 -380 L 14 -380 Q 40 -120 110 0 L 60 0 Q 0 -90 -60 0 Z" />
      <rect x={-70} y={-150} width={140} height={20} />
      <rect x={-40} y={-270} width={80} height={16} />
      <path d="M 0 -380 L 0 -430" fill="none" />
    </g>
  </svg>
);

/** Taxi de los años sesenta (ruedas en x,y). */
const Taxi: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <ellipse cx={0} cy={4} rx={230} ry={18} fill="rgba(0,0,0,0.3)" stroke="none" />
      <path d="M -220 -40 L -220 -110 L -130 -120 L -80 -190 L 90 -190 L 140 -120 L 220 -110 L 220 -40 Z" fill="#f2c12e" />
      <path d="M -65 -175 L -110 -120 L -10 -120 L -10 -175 Z M 10 -175 L 10 -120 L 120 -120 L 80 -175 Z" fill="#bfe0f2" />
      <rect x={-40} y={-232} width={80} height={42} rx={6} fill="#ffffff" />
      <text x={0} y={-200} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={26} fill={TINTA} stroke="none">TAXI</text>
      <circle cx={-130} cy={-36} r={40} fill="#2a2a2a" />
      <circle cx={130} cy={-36} r={40} fill="#2a2a2a" />
    </g>
  </svg>
);

/** Cuenco de arroz. */
const Arroz: React.FC<{ x: number; y: number; escala: number; f: number }> = ({ x, y, escala, f }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-50 + i * 50} -150 q 15 ${-30 - Math.sin(f * 0.2 + i) * 10} 0 -70`} fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.7} />)}
      <path d="M -150 -100 Q 0 -190 150 -100 Z" fill="#fbfaf4" />
      <path d="M -160 -100 L 160 -100 Q 140 20 0 30 Q -140 20 -160 -100 Z" fill="#e5141e" />
      <path d="M -100 -60 Q 0 -40 100 -60" fill="none" stroke="#ffffff" strokeWidth={10} />
    </g>
  </svg>
);

/** Brazo extensible de tijera (base en x,y, hacia la derecha; k 0..1). */
const Brazo: React.FC<{ x: number; y: number; escala: number; k: number }> = ({ x, y, escala, k }) => {
  const n = 5;
  const paso = 26 + k * 40;
  const alto = 70 - k * 40;
  const pts = Array.from({ length: n + 1 }, (_, i) => i * paso);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${escala})`} stroke={TINTA} strokeLinecap="round">
        {pts.slice(0, -1).map((px, i) => (
          <g key={i}>
            <line x1={px} y1={-alto / 2} x2={px + paso} y2={alto / 2} stroke="#f2c12e" strokeWidth={14} />
            <line x1={px} y1={alto / 2} x2={px + paso} y2={-alto / 2} stroke="#f2c12e" strokeWidth={14} />
          </g>
        ))}
        {pts.slice(0, -1).map((px, i) => (
          <g key={`b${i}`}>
            <line x1={px} y1={-alto / 2} x2={px + paso} y2={alto / 2} stroke={TINTA} strokeWidth={4} opacity={0.6} />
          </g>
        ))}
        <circle cx={n * paso + 30} cy={0} r={34} fill="#e5141e" strokeWidth={7} />
        <rect x={-50} y={-30} width={50} height={60} rx={10} fill="#e5141e" strokeWidth={7} />
      </g>
    </svg>
  );
};

/** Consola portátil genérica (centro en x,y). */
const Portatil: React.FC<{ x: number; y: number; escala: number; f: number }> = ({ x, y, escala, f }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <rect x={-130} y={-210} width={260} height={420} rx={24} fill="#cfcfc8" />
      <rect x={-100} y={-180} width={200} height={170} rx={10} fill="#5a6a5a" />
      <rect x={-75} y={-155} width={150} height={120} fill="#9bbc0f" strokeWidth={4} />
      <rect x={-50 + ((f * 3) % 100)} y={-80} width={20} height={20} fill="#306230" stroke="none" />
      <path d="M -90 60 h 30 v -30 h 30 v 30 h 30 v 30 h -30 v 30 h -30 v -30 h -30 Z" fill="#2a2a2a" strokeWidth={4} />
      <circle cx={60} cy={95} r={22} fill="#8e1e4e" />
      <circle cx={100} cy={65} r={22} fill="#8e1e4e" />
    </g>
  </svg>
);

// 1 y 16. Gancho y bucle: el artesano en su taller de cartas de 1889.
const hacerTaller = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.03, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(TA.yo.u, TA.yo.v, TA.yo.d);
    const m = pro(TA.mesa.u, TA.mesa.v, TA.mesa.d);
    return (
      <>
        <Fondo nombre="taller" encuadre={enc} />
        <Mesa x={m.x} y={m.y} escala={escalaMuneco(m, 0.3) * 0.9} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ARTESANO} luz={LUZ_INTERIOR} pose={{ cara: "normal", mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Nació en Kioto en mil ochocientos ochenta y nueve, el año de la Torre Eiffel.»
const Kioto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.04, zoom: 1.15 + t * 0.15 };
  };
  const ki = E("Kioto");
  const nu = E("nueve");
  const n = Math.round(interpolate(f, [E("mil") - 2, nu + 2], [1800, 1889], clamp));
  const ei = E("Eiffel");
  return (
    <>
      <Fondo nombre="kioto" encuadre={enc} />
      <TextoEscena x={540} y={380} tam={90 * pop(f, ki) + 1}>Kioto</TextoEscena>
      <TextoEscena x={540} y={520} tam={160 * pop(f, E("mil") - 2) + 1} color={ROJO} giro={-3}>{n}</TextoEscena>
      <Torre x={820} y={1180} escala={1.1 * pop(f, ei - 6) + 0.001} />
      <Impacto x={820} y={950} t={(f - ei) / 8} tam={200} />
    </>
  );
};

// 3. «Su fundador, Fusajiro Yamauchi, no hacía videojuegos: hacía cartas.»
const Fundador: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.45, y: 0.6, zoom: 1.25 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(TA.yo.u + 0.04, TA.yo.v, TA.yo.d);
  const vi = E("videojuegos");
  const ca = E("cartas");
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      <TextoEscena x={540} y={360} tam={80 * pop(f, E("Fusajiro")) + 1} letra="tiza">Fusajiro Yamauchi</TextoEscena>
      <div style={{ position: "absolute", left: 540, top: 500, transform: "translate(-50%,-50%)" }}>
        <TextoEscena x={0} y={0} tam={90 * pop(f, vi - 4) + 1}>videojuegos</TextoEscena>
        <div style={{ position: "absolute", left: -280, width: 560, top: -6, height: 16, background: ROJO, border: `4px solid ${TINTA}`, transform: `rotate(-6deg) scaleX(${suave(f, vi + 6, vi + 12)})`, transformOrigin: "left" }} />
      </div>
      <Carta x={780} y={760} escala={1.4 * pop(f, ca) + 0.001} giro={8} i={0} />
      <Muneco id="y3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ARTESANO} luz={LUZ_INTERIOR} pose={{ cara: f >= ca ? "chulo" : "normal", manoB: f >= ca ? { x: 160, y: -330 } : null, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 4. «Cartas japonesas, llamadas hanafuda, pintadas a mano con flores de cada mes.»
const Hanafuda: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ha = E("hanafuda");
  const fl = E("flores");
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} desenfoque={9} />
      {[0, 1, 2, 3, 4].map((i) => <Carta key={i} x={540 + (i - 2) * 150} y={820 + Math.abs(i - 2) * 30} escala={1.5 * pop(f, E("Cartas", 1) + i * 3) + 0.001} giro={(i - 2) * 12} i={i} />)}
      <TextoEscena x={540} y={400} tam={120 * pop(f, ha) + 1} color={ROJO} giro={-3}>hanafuda</TextoEscena>
      <TextoEscena x={540} y={1130} tam={70 * pop(f, fl) + 1} letra="tiza">una flor por mes</TextoEscena>
    </>
  );
};

// 5. «El negocio funcionó tan bien que vivieron de los naipes setenta años.»
const Setenta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.55, y: 0.62, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(TA.yo.u, TA.yo.v, TA.yo.d);
  const se = E("setenta");
  const n = Math.round(interpolate(f, [se - 6, se + 6], [0, 70], clamp));
  const pila = Math.floor(interpolate(f, [0, dur], [1, 12], clamp));
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      {Array.from({ length: pila }, (_, i) => <Carta key={i} x={760 + Math.sin(i * 1.7) * 14} y={1150 - i * 30} escala={1} giro={90 + Math.sin(i * 2.3) * 8} i={i} />)}
      <TextoEscena x={540} y={420} tam={140 * pop(f, se - 6) + 1} color={ROJO} giro={-3}>{n} años</TextoEscena>
      <Muneco id="y5" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ARTESANO} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: { x: -170, y: -300 }, manoB: { x: 170, y: -300 }, parpadeo: 7 }} />
    </>
  );
};

// 6. «En los años sesenta, su bisnieto Hiroshi quiso probar de todo.»
const Sesenta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.66, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(KI.u, KI.v, KI.d);
  return (
    <>
      <Fondo nombre="kioto" encuadre={enc} />
      <TextoEscena x={540} y={380} tam={130 * pop(f, E("sesenta")) + 1} color={ROJO} giro={-3}>años 60</TextoEscena>
      <TextoEscena x={540} y={520} tam={84 * pop(f, E("Hiroshi")) + 1}>Hiroshi</TextoEscena>
      <Muneco id="y6" x={p.x} y={p.y} escala={escalaMuneco(p, 0.32)} personaje={HIROSHI} luz={LUZ_ATARDECER} pose={{ cara: f >= E("todo") ? "chulo" : "normal", manoA: f >= E("todo") ? { x: -170, y: -380 } : null, mira: 0, parpadeo: 7 }} />
    </>
  );
};

// 7. «Montó una empresa de taxis.»
const Taxis: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.66, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(KI.u - 0.2, KI.v, KI.d);
  const ta = E("taxis");
  const tx = interpolate(f, [0, ta + 4], [1400, 640], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <Fondo nombre="kioto" encuadre={enc} />
      <LineasVelocidad cx={tx} cy={1150} t={(f - ta) / 10} n={14} />
      <Taxi x={tx} y={1260} escala={1.3} />
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.32)} personaje={HIROSHI} luz={LUZ_ATARDECER} pose={{ cara: "feliz", manoB: { x: 170, y: -300 }, mira: 0.6, parpadeo: 5 }} />
      <TextoEscena x={540} y={420} tam={130 * pop(f, ta) + 1} color={ROJO} giro={-3}>¡taxis!</TextoEscena>
    </>
  );
};

// 8. «Vendió arroz instantáneo.»
const ArrozPlano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const ar = E("arroz");
  return (
    <>
      <Fondo nombre="fabrica" encuadre={enc} desenfoque={8} />
      <Arroz x={540} y={950} escala={1.6 * pop(f, ar - 3) + 0.001} f={f} />
      <TextoEscena x={540} y={420} tam={100 * pop(f, ar) + 1}>arroz</TextoEscena>
      <TextoEscena x={540} y={540} tam={90 * pop(f, E("instantáneo")) + 1} color={ROJO} giro={-3}>instantáneo</TextoEscena>
    </>
  );
};

// 9. «Y casi todo fracasó: la compañía estuvo al borde de la quiebra.»
const Quiebra: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.45, y: 0.62, zoom: 1.15 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(FA.a.u + 0.1, FA.a.v, FA.a.d);
  const fr = E("fracasó");
  const qu = E("quiebra");
  return (
    <>
      <Fondo nombre="fabrica" encuadre={enc} />
      <TextoEscena x={540} y={400} tam={100 * pop(f, fr) + 1}>fracaso</TextoEscena>
      <TextoEscena x={540} y={560} tam={150 * pop(f, qu) + 1} color={ROJO} giro={-5}>¡QUIEBRA!</TextoEscena>
      <Impacto x={540} y={560} t={(f - qu) / 8} tam={300} />
      <Muneco id="y9" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={HIROSHI} luz={LUZ_INTERIOR} pose={{ cara: "triste", gota: suave(f, fr, dur, lineal), manoA: { x: -60, y: -380 }, manoB: { x: 60, y: -380 }, parpadeo: 6 }} />
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="fabrica" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y10" x={540} y={880 + 312 * escala} escala={escala} personaje={HIROSHI} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «La salvó un empleado de mantenimiento, Gunpei Yokoi.»
const Yokoi: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.15 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(FA.b.u - 0.1, FA.b.v, FA.b.d);
  const yo = E("Yokoi");
  const llave = (
    <svg style={{ overflow: "visible" }} width={1} height={1}>
      <g stroke={TINTA} strokeWidth={6} fill="#b8bec6">
        <rect x={-10} y={-90} width={20} height={90} rx={6} />
        <path d="M -26 -90 a 26 26 0 1 1 52 0 l -12 0 l 0 -14 l -28 0 l 0 14 Z" />
      </g>
    </svg>
  );
  return (
    <>
      <Fondo nombre="fabrica" encuadre={enc} />
      <TextoEscena x={540} y={400} tam={80 * pop(f, E("mantenimiento")) + 1} letra="tiza">mantenimiento</TextoEscena>
      <TextoEscena x={540} y={540} tam={120 * pop(f, yo) + 1} color={ROJO} giro={-3}>Gunpei Yokoi</TextoEscena>
      <Halo x={p.x} y={p.y - 200} r={200 * suave(f, yo, yo + 8) + 1} semilla={3} color="255,230,160" />
      <Muneco id="y11" x={p.x} y={p.y} escala={escalaMuneco(p, 0.32)} personaje={YOKOI} luz={LUZ_INTERIOR} pose={{ cara: f >= yo ? "feliz" : "normal", manoB: { x: 150, y: -250 }, enMano: llave, mira: 0, parpadeo: 8 }} />
    </>
  );
};

// 12. «En sus ratos libres se había fabricado un brazo extensible para jugar.»
const BrazoPlano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.45, y: 0.62, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(FA.a.u - 0.04, FA.a.v, FA.a.d);
  const ex = E("extensible");
  const es = escalaMuneco(p, 0.32);
  const k = Math.abs(Math.sin(suave(f, ex - 4, dur, lineal) * Math.PI * 2.5));
  return (
    <>
      <Fondo nombre="fabrica" encuadre={enc} />
      <Brazo x={p.x + 120 * es} y={p.y - 250 * es} escala={es * 0.72} k={f >= ex - 4 ? k : 0} />
      <TextoEscena x={540} y={420} tam={90 * pop(f, E("brazo")) + 1} color={ROJO} giro={-3}>brazo extensible</TextoEscena>
      <Muneco id="y12" x={p.x} y={p.y} escala={es} personaje={YOKOI} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 120, y: -250 }, mira: 0.6, parpadeo: 8 }} />
    </>
  );
};

// 13. «El jefe lo convirtió en juguete, y vendió más de un millón.»
const Millon: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const a = pro(FA.a.u, FA.a.v, FA.a.d);
  const b = pro(FA.b.u + 0.06, FA.b.v, FA.b.d);
  const mi = E("millón");
  const n = Math.round(interpolate(f, [E("vendió", 1) - 2, mi + 4], [0, 1000000], clamp));
  return (
    <>
      <Fondo nombre="fabrica" encuadre={enc} />
      <TextoEscena x={540} y={400} tam={90 * pop(f, E("juguete")) + 1}>¡juguete!</TextoEscena>
      <TextoEscena x={540} y={540} tam={120 * pop(f, E("vendió", 1) - 2) + 1} color={ROJO} giro={-3}>{n.toLocaleString("es-ES")}</TextoEscena>
      <Impacto x={540} y={540} t={(f - mi) / 8} tam={300} />
      <Muneco id="y13a" x={a.x} y={a.y} escala={escalaMuneco(a, 0.32)} personaje={HIROSHI} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: { x: -170, y: -380 }, manoB: { x: 170, y: -380 }, parpadeo: 6 }} />
      <Muneco id="y13b" x={b.x} y={b.y} escala={escalaMuneco(b, 0.32)} personaje={YOKOI} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: -0.6, parpadeo: 9 }} />
    </>
  );
};

// 14. «Años después, ese mismo hombre creó la Game Boy, en mil novecientos ochenta y nueve.»
const Consola: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(SA.u - 0.18, SA.v, SA.d);
  const ga = E("Game");
  const nu = E("nueve", 1);
  return (
    <>
      <Fondo nombre="salon" encuadre={enc} />
      <Portatil x={720} y={800} escala={1.2 * pop(f, ga - 3) + 0.001} f={f} />
      <Halo x={720} y={800} r={240 * suave(f, ga, ga + 8) + 1} semilla={7} color="200,255,160" />
      <TextoEscena x={540} y={400} tam={150 * pop(f, nu - 6) + 1} color={ROJO} giro={-3}>1989</TextoEscena>
      <Muneco id="y14" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={YOKOI} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 160, y: -330 }, mira: 0.7, parpadeo: 7 }} />
    </>
  );
};

// 15. «Justo cien años después de aquellas cartas.»
const Cien: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("cien");
  return (
    <>
      <Fondo nombre="salon" encuadre={enc} desenfoque={9} />
      <Carta x={300} y={800} escala={1.6 * pop(f, 0) + 0.001} giro={-8} i={0} />
      <Portatil x={780} y={800} escala={0.8 * pop(f, 4) + 0.001} f={f} />
      <TextoEscena x={300} y={1060} tam={80 * pop(f, 0) + 1}>1889</TextoEscena>
      <TextoEscena x={780} y={1060} tam={80 * pop(f, 4) + 1}>1989</TextoEscena>
      <TextoEscena x={540} y={430} tam={140 * pop(f, ci) + 1} color={ROJO} giro={-3}>100 años</TextoEscena>
      <Impacto x={540} y={430} t={(f - ci) / 8} tam={300} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys113",
    fondos: ["taller", "kioto", "fabrica", "salon"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerTaller(false), empieza: null, entrada: "nada" },
      { C: Kioto, empieza: "Nació", entrada: "barrido" },
      { C: Fundador, empieza: "Su fundador", entrada: "barrido" },
      { C: Hanafuda, empieza: "Cartas japonesas", entrada: "fundido" },
      { C: Setenta, empieza: "El negocio", entrada: "barrido" },
      { C: Sesenta, empieza: "En los años", entrada: "barrido" },
      { C: Taxis, empieza: "Montó", entrada: "barrido" },
      { C: ArrozPlano, empieza: "Vendió arroz", entrada: "barrido" },
      { C: Quiebra, empieza: "Y casi", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Yokoi, empieza: "La salvó", entrada: "barrido" },
      { C: BrazoPlano, empieza: "En sus", entrada: "fundido" },
      { C: Millon, empieza: "El jefe", entrada: "barrido" },
      { C: Consola, empieza: "Años después", entrada: "barrido" },
      { C: Cien, empieza: "Justo", entrada: "fundido" },
      { C: hacerTaller(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "nueve" },
      { archivo: "pop.wav", en: "Eiffel" },
      { archivo: "pop.wav", en: "cartas" },
      { archivo: "ding.wav", en: "hanafuda" },
      { archivo: "monedas.wav", en: "setenta" },
      { archivo: "claxon.wav", en: "taxis", vol: 0.5 },
      { archivo: "pop.wav", en: "arroz" },
      { archivo: "impacto.wav", en: "quiebra" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "Yokoi" },
      { archivo: "whoosh.wav", en: "extensible" },
      { archivo: "monedas.wav", en: "millón" },
      { archivo: "pop.wav", en: "Game" },
      { archivo: "impacto.wav", en: "cien" },
    ],
  },
  ARTESANO,
  { bucle: "Así que" },
);
