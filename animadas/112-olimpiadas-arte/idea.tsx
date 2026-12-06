// Short 112 · Los Juegos Olímpicos daban medallas por pintar. Fondos: parque, estadio, museo, estudio (tools/curiosidades/fondos.py).
// Guion: animadas/112-olimpiadas-arte/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const PINTOR: Personaje = { ropa: "#3d6bb3", ropaOscura: "#2e528a", botones: "#f2f2f2", delantal: "#efe6d2", sombrero: "gorro", colorSombrero: ROJO, bigote: "#3a2418", zapatos: "#3a2a20" };
const ATLETA: Personaje = { ropa: "#f4f4f4", ropaOscura: "#d6d6d6", botones: null, sombrero: "ninguno", pelo: "#2a1a10", zapatos: "#202020" };
const WINANS: Personaje = { ropa: "#4a3a2a", ropaOscura: "#382a1e", botones: "#d9b44a", sombrero: "bombin", colorSombrero: "#2a2a2a", bigote: "#5a3a20", zapatos: "#1e1e1e" };
const COUBERTIN: Personaje = { ropa: "#22252e", ropaOscura: "#171920", botones: "#cfcfcf", bufanda: "#f4f4f4", sombrero: "chistera", colorSombrero: "#16161c", bigote: "#e8e4dc", pelo: "#bdb8ae", zapatos: "#111" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const ORO = "#f2c232";
const PLATA = "#cfd6de";
const BRONCE = "#c77b3a";

// Suelo libre de cada fondo (u, v, profundidad) medido en el mapa de profundidad.
const PQ = { u: 0.5, v: 0.88, d: 0.7 };
const ES = { u: 0.5, v: 0.88, d: 0.76 };
const MU = { u: 0.32, v: 0.9, d: 0.57 };
const EST = { u: 0.3, v: 0.88, d: 0.42 };

/** Medalla dibujada, centrada en x,y. */
const Medalla: React.FC<{ x: number; y: number; r: number; color: string; texto?: string; gris?: number }> = ({ x, y, r, color, texto, gris = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: `grayscale(${gris})` }} width={1} height={1}>
    <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d={`M ${-r * 0.55} ${-r * 2.1} L ${-r * 0.15} ${-r * 0.8} L ${r * 0.15} ${-r * 0.8} L ${r * 0.55} ${-r * 2.1} Z`} fill={ROJO} />
      <circle cx={0} cy={0} r={r} fill={color} />
      <circle cx={0} cy={0} r={r * 0.72} fill="none" strokeWidth={4} />
      {texto && (
        <text x={0} y={r * 0.2} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={r * 0.55} fill={TINTA} stroke="none">
          {texto}
        </text>
      )}
    </g>
  </svg>
);

/** Caballete con un lienzo (pies en x,y). */
const Caballete: React.FC<{ x: number; y: number; escala: number; pintado: number }> = ({ x, y, escala, pintado }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <line x1={-110} y1={0} x2={-20} y2={-520} strokeWidth={14} />
      <line x1={110} y1={0} x2={20} y2={-520} strokeWidth={14} />
      <line x1={0} y1={-30} x2={0} y2={-480} strokeWidth={12} />
      <rect x={-150} y={-470} width={300} height={250} fill="#fbf7ee" />
      <g opacity={pintado}>
        <circle cx={60} cy={-400} r={34} fill={ORO} strokeWidth={4} />
        <path d="M -140 -260 Q -60 -340 10 -280 T 140 -300 L 140 -225 L -140 -225 Z" fill="#5fae5a" strokeWidth={4} />
        <path d="M -70 -330 l 0 -60 l 30 30 z" fill={ROJO} strokeWidth={4} />
      </g>
      <rect x={-160} y={-222} width={320} height={16} fill="#8a5a32" />
    </g>
  </svg>
);

/** Pincel en la mano. */
const Pincel = (
  <svg style={{ overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeWidth={5}>
      <rect x={-6} y={-80} width={12} height={90} fill="#c9893c" />
      <path d="M -8 -80 L 0 -112 L 8 -80 Z" fill={ROJO} />
    </g>
  </svg>
);

/** Rifle (palo) del tirador. */
const Rifle = (
  <svg style={{ overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeWidth={5}>
      <rect x={-8} y={-150} width={16} height={190} fill="#5a3a20" />
      <rect x={-4} y={-230} width={8} height={90} fill="#444" />
    </g>
  </svg>
);

/** Tarjeta con un nombre. */
const Tarjeta: React.FC<{ x: number; y: number; k: number; texto: string; giro: number; tachado: number }> = ({ x, y, k, texto, giro, tachado }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${k})`, background: "#fbf7ee", border: `7px solid ${TINTA}`, borderRadius: 14, padding: "18px 34px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 62, color: TINTA, whiteSpace: "nowrap" }}>
    {texto}
    <div style={{ position: "absolute", left: -10, right: -10, top: "46%", height: 16, background: ROJO, border: `4px solid ${TINTA}`, transform: `scaleX(${tachado})`, transformOrigin: "left" }} />
  </div>
);

// 1 y 13. Gancho y bucle: el pintor en el parque, delante de su caballete.
const hacerParque = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(PQ.u - 0.14, PQ.v, PQ.d);
    const c = pro(PQ.u + 0.16, PQ.v - 0.02, PQ.d - 0.05);
    const pinta = vuelta ? 0 : Math.sin(f * 0.35) * 18;
    return (
      <>
        <Fondo nombre="parque" encuadre={enc} />
        <Caballete x={c.x} y={c.y} escala={escalaMuneco(c, 0.3) * 0.95} pintado={1} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={PINTOR} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 170, y: -330 + pinta }, enMano: Pincel, mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «De mil novecientos doce a mil novecientos cuarenta y ocho, el arte fue deporte olímpico.»
const Fechas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.04, zoom: 1.15 + t * 0.18 };
  };
  const pro = useProyeccion(enc);
  const p = pro(ES.u, ES.v, ES.d);
  const a = E("doce");
  const b = E("ocho");
  const o = E("olímpico");
  const anio = f < b ? Math.round(interpolate(f, [a, b], [1912, 1948], clamp)) : 1948;
  return (
    <>
      <Fondo nombre="estadio" encuadre={enc} />
      <TextoEscena x={540} y={430} tam={150 * pop(f, a) + 1} color={ROJO} giro={-3}>
        1912 – {anio}
      </TextoEscena>
      <TextoEscena x={540} y={590} tam={80 * pop(f, o - 4) + 1} giro={2}>
        arte = deporte
      </TextoEscena>
      <Muneco id="y2" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={PINTOR} luz={LUZ_DIA} pose={{ cara: f >= o ? "feliz" : "normal", manoA: f >= o ? { x: -150, y: -420 } : null, manoB: f >= o ? { x: 150, y: -420 } : null, enMano: Pincel, parpadeo: 5 }} />
    </>
  );
};

// 3. «Había cinco disciplinas: arquitectura, literatura, música, pintura y escultura.»
const DISCIPLINAS = ["arquitectura", "literatura", "música", "pintura", "escultura"];
const Disciplinas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.14 });
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={6} />
      <TextoEscena x={540} y={300} tam={110 * pop(f, E("cinco") - 3) + 1} color={ROJO}>
        5 artes
      </TextoEscena>
      {DISCIPLINAS.map((d, i) => (
        <TextoEscena key={d} x={540} y={470 + i * 140} tam={84 * pop(f, E(d)) + 1} giro={i % 2 ? 2 : -2}>
          {d}
        </TextoEscena>
      ))}
    </>
  );
};

// 4. «La única condición: que la obra tratara sobre el deporte.» Atleta corriendo por la pista.
const Condicion: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.45 + t * 0.1, y: 0.62, zoom: 1.2 + t * 0.1 };
  };
  const pro = useProyeccion(enc);
  const t = suave(f, 0, dur, lineal);
  const p = pro(ES.u - 0.2 + t * 0.4, ES.v, ES.d);
  const de = E("deporte", 1);
  return (
    <>
      <Fondo nombre="estadio" encuadre={enc} />
      <TextoEscena x={540} y={430} tam={74 * pop(f, E("condición") - 2) + 1} letra="tiza">
        única condición:
      </TextoEscena>
      <TextoEscena x={540} y={570} tam={120 * pop(f, de) + 1} color={ROJO} giro={-3}>
        el deporte
      </TextoEscena>
      <Muneco id="y4" x={p.x} y={p.y} escala={escalaMuneco(p, 0.28)} personaje={ATLETA} luz={LUZ_DIA} pose={{ cara: "feliz", andar: f * 0.5, correr: true, parpadeo: 3 }} />
    </>
  );
};

// 5. «Se repartieron más de ciento cuarenta medallas, de oro, plata y bronce.»
const Medallas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.52, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.12 });
  const c = E("cuarenta", 1);
  const n = Math.round(interpolate(f, [c - 8, c + 6], [0, 140], clamp));
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={7} />
      <TextoEscena x={540} y={420} tam={190 * pop(f, c - 8) + 1} color={ROJO}>
        +{n}
      </TextoEscena>
      <Impacto x={540} y={420} t={(f - c - 6) / 8} tam={240} />
      <Medalla x={300} y={900} r={95 * pop(f, E("oro")) + 1} color={ORO} />
      <Medalla x={540} y={900} r={95 * pop(f, E("plata")) + 1} color={PLATA} />
      <Medalla x={780} y={900} r={95 * pop(f, E("bronce")) + 1} color={BRONCE} />
    </>
  );
};

// 6. «El estadounidense Walter Winans ganó el oro en tiro en mil novecientos ocho,» Tirador en el estadio.
const Tirador: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.18 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(ES.u - 0.12, ES.v, ES.d);
  const ti = E("tiro");
  const ocho = E("ocho", 1);
  return (
    <>
      <Fondo nombre="estadio" encuadre={enc} />
      <TextoEscena x={540} y={360} tam={90 * pop(f, E("Winans") - 2) + 1}>
        Walter Winans
      </TextoEscena>
      <TextoEscena x={700} y={560} tam={110 * pop(f, ocho) + 1} color={ROJO} giro={-4}>
        1908
      </TextoEscena>
      <Medalla x={720} y={820} r={90 * pop(f, ti) + 1} color={ORO} texto="TIRO" />
      <Impacto x={p.x + 60} y={p.y - 520} t={(f - ti) / 6} tam={120} />
      <Muneco id="y6" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={WINANS} luz={LUZ_DIA} pose={{ cara: f >= ti ? "chulo" : "normal", manoB: { x: 170, y: -330 }, enMano: Rifle, mira: 0.5, parpadeo: 9 }} />
    </>
  );
};

// 7. «y cuatro años después, otro oro en escultura, con un caballo de bronce.» En el museo, con su escultura.
const Caballo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48 + t * 0.04, y: 0.6, zoom: 1.15 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(MU.u, MU.v, MU.d);
  const es = E("escultura", 1);
  const ca = E("caballo");
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} />
      <TextoEscena x={540} y={360} tam={110 * pop(f, E("cuatro")) + 1} color={ROJO} giro={3}>
        1912
      </TextoEscena>
      <Medalla x={720} y={700} r={95 * pop(f, es) + 1} color={ORO} texto="ARTE" />
      <Halo x={720} y={700} r={170 * suave(f, es, es + 8) + 1} semilla={4} color="255,220,120" />
      <TextoEscena x={720} y={900} tam={66} letra="tiza" opacidad={suave(f, ca, ca + 6)}>
        caballo de bronce
      </TextoEscena>
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={WINANS} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 160, y: -340 }, mira: 0.6, parpadeo: 2 }} />
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano del pintor, sorprendido.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="parque" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y8" x={540} y={880 + 312 * escala} escala={escala} personaje={PINTOR} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9. «En mil novecientos doce, el oro de literatura fue para una Oda al deporte.»
const Oda: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.45, y: 0.6, zoom: 1.15 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const o = E("Oda");
  return (
    <>
      <Fondo nombre="estudio" encuadre={enc} />
      <TextoEscena x={540} y={380} tam={90 * pop(f, E("literatura", 1)) + 1}>
        Oro de literatura
      </TextoEscena>
      <div style={{ position: "absolute", left: 540, top: 720, transform: `translate(-50%,-50%) rotate(-3deg) scale(${pop(f, o)})`, background: "#fbf7ee", border: `8px solid ${TINTA}`, borderRadius: 8, padding: "40px 50px", width: 560, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 80, color: TINTA, lineHeight: 1.05 }}>
        «Oda al deporte»
        <div style={{ height: 10, margin: "26px 20px 0", background: "#d8cfbd" }} />
        <div style={{ height: 10, margin: "16px 40px 0", background: "#d8cfbd" }} />
      </div>
      <Medalla x={800} y={560} r={70 * pop(f, o + 6) + 1} color={ORO} />
    </>
  );
};

// 10 y 11. «La firmaban dos autores desconocidos, Georges Hohrod y Martin Eschbach.» «Y no existían.»
const hacerAutores = (tachar: boolean): React.FC<{ dur: number }> => {
  const Autores: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      return tachar ? { x: 0.42, y: 0.58, zoom: 1.35 + t * 0.1 } : { x: 0.45, y: 0.6, zoom: 1.2 + t * 0.15 };
    };
    const pro = useProyeccion(enc);
    const p = pro(EST.u, EST.v, EST.d);
    const g1 = tachar ? -100 : E("Georges");
    const g2 = tachar ? -100 : E("Martin");
    const ex = tachar ? E("existían") : 9999;
    return (
      <>
        <Fondo nombre="estudio" encuadre={enc} desenfoque={tachar ? 6 : 0} />
        <Tarjeta x={540} y={440} k={pop(f, g1)} texto="Georges Hohrod" giro={-4} tachado={suave(f, ex, ex + 8)} />
        <Tarjeta x={560} y={640} k={pop(f, g2)} texto="Martin Eschbach" giro={3} tachado={suave(f, ex + 6, ex + 14)} />
        {tachar && <Impacto x={540} y={540} t={(f - ex) / 8} tam={260} />}
        <Muneco id={`y10${tachar}`} x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={PINTOR} luz={LUZ_INTERIOR} pose={{ cara: tachar ? "susto" : "normal", salto: tachar ? Math.max(0, 1 - (f - ex) / 6) : 0, mira: 0.6, parpadeo: 8 }} />
      </>
    );
  };
  return Autores;
};

// 12. «Era Pierre de Coubertin, el fundador de los Juegos modernos, con seudónimo.»
const Coubertin: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.45 + t * 0.03, y: 0.6, zoom: 1.15 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(EST.u + 0.06, EST.v, EST.d);
  const c = E("Coubertin");
  const s = E("seudónimo");
  return (
    <>
      <Fondo nombre="estudio" encuadre={enc} />
      <TextoEscena x={620} y={380} tam={100 * pop(f, c - 4) + 1} color={ROJO} giro={-3}>
        Coubertin
      </TextoEscena>
      <TextoEscena x={620} y={520} tam={58} letra="tiza" opacidad={suave(f, E("fundador"), E("fundador") + 6)}>
        fundador de los Juegos
      </TextoEscena>
      <Medalla x={760} y={800} r={85 * pop(f, s) + 1} color={ORO} />
      <Muneco id="y12" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={COUBERTIN} luz={LUZ_INTERIOR} pose={{ cara: f >= s ? "chulo" : "normal", manoB: f >= s ? { x: 150, y: -330 } : null, mira: 0.5, parpadeo: 6 }} />
    </>
  );
};

// 13. «Y hoy esas medallas ni siquiera están en la lista oficial del Comité Olímpico.»
const Lista: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(MU.u, MU.v, MU.d);
  const l = E("lista");
  const gris = suave(f, l, l + 12);
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} />
      <Medalla x={720} y={640} r={110} color={ORO} gris={gris} />
      <TextoEscena x={600} y={380} tam={86 * pop(f, l) + 1} color={ROJO} giro={-3}>
        fuera de la lista
      </TextoEscena>
      <Muneco id="y13" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={PINTOR} luz={LUZ_INTERIOR} pose={{ cara: f >= l ? "triste" : "normal", mira: 0.6, parpadeo: 10 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys112",
    fondos: ["parque", "estadio", "museo", "estudio"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerParque(false), empieza: null, entrada: "nada" },
      { C: Fechas, empieza: "De mil", entrada: "barrido" },
      { C: Disciplinas, empieza: "Había", entrada: "barrido" },
      { C: Condicion, empieza: "La única", entrada: "fundido" },
      { C: Medallas, empieza: "Se repartieron", entrada: "barrido" },
      { C: Tirador, empieza: "El estadounidense", entrada: "barrido" },
      { C: Caballo, empieza: "y cuatro", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Oda, empieza: "En mil", vez: 1, entrada: "barrido" },
      { C: hacerAutores(false), empieza: "La firmaban", entrada: "fundido" },
      { C: hacerAutores(true), empieza: "Y no existían", entrada: "nada" },
      { C: Coubertin, empieza: "Era Pierre", entrada: "barrido" },
      { C: Lista, empieza: "Y hoy", entrada: "barrido" },
      { C: hacerParque(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "doce" },
      { archivo: "pop.wav", en: "arquitectura" },
      { archivo: "pop.wav", en: "literatura" },
      { archivo: "pop.wav", en: "música" },
      { archivo: "pop.wav", en: "pintura" },
      { archivo: "pop.wav", en: "escultura" },
      { archivo: "silbato.wav", en: "deporte", vez: 1, vol: 0.5 },
      { archivo: "monedas.wav", en: "cuarenta", vez: 1 },
      { archivo: "golpe.wav", en: "tiro" },
      { archivo: "ding.wav", en: "escultura", vez: 1 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "Oda" },
      { archivo: "impacto.wav", en: "existían" },
      { archivo: "aplausos.wav", en: "seudónimo", vol: 0.4, corta: 45 },
      { archivo: "golpe.wav", en: "lista" },
    ],
  },
  PINTOR,
  { bucle: "Así que" },
);
