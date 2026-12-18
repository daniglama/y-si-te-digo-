// Short 118 · En el espacio los astronautas crecen. Fondos: estacion, dormitorio, soyuz, clinica.
// Guion: animadas/118-astronautas-crecen/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ASTRONAUTA: Personaje = { ropa: "#f2f2f2", ropaOscura: "#cfd3d8", botones: "#2f6fb0", bufanda: "#2f6fb0", sombrero: "ninguno", pelo: "#2a1a10", zapatos: "#5a5f66", fijo: true };
const KANAI: Personaje = { ...ASTRONAUTA, bufanda: ROJO, botones: ROJO, pelo: "#111111" };
const CHICO: Personaje = { ropa: "#7bc043", ropaOscura: "#5e9a30", botones: null, sombrero: "ninguno", pelo: "#5a3a22", zapatos: "#3a2a20", rayas: "#f2f2f2" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad) medido en los mapas de profundidad.
const ES = { u: 0.42, v: 0.92, d: 0.22 };
const DO = { u: 0.45, v: 0.9, d: 0.73 };
const SO = { u: 0.45, v: 0.92, d: 0.38 };
const CL = { u: 0.42, v: 0.9, d: 0.73 };

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

/** Tallímetro de pared (base en x,y; alto en px). marca = altura (px desde la base) de la raya roja. */
const Regla: React.FC<{ x: number; y: number; alto: number; marca?: number }> = ({ x, y, alto, marca }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <rect x={-40} y={-alto} width={80} height={alto} fill="#f6e7b8" stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: Math.floor(alto / 30) }).map((_, i) => (
      <line key={i} x1={-40} x2={i % 3 === 0 ? 10 : -10} y1={-i * 30} y2={-i * 30} stroke={TINTA} strokeWidth={i % 3 === 0 ? 5 : 3} />
    ))}
    {marca !== undefined && <line x1={-70} x2={70} y1={-marca} y2={-marca} stroke={ROJO} strokeWidth={12} strokeLinecap="round" />}
  </svg>
);

/** Columna vertebral (centro x,y); sep = separación extra entre vértebras. */
const Columna: React.FC<{ x: number; y: number; k: number; sep: number; dolor?: number }> = ({ x, y, k, sep, dolor = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      {Array.from({ length: 7 }).map((_, i) => {
        const yy = (i - 3) * (70 + sep);
        return (
          <g key={i}>
            <rect x={-70} y={yy - 26} width={140} height={52} rx={18} fill="#f4efe2" />
            <path d={`M -95 ${yy} L -70 ${yy - 10} M 95 ${yy} L 70 ${yy - 10}`} fill="none" />
            {i < 6 && <rect x={-55} y={yy + 26} width={110} height={18 + sep} rx={8} fill={i === 4 && dolor > 0 ? ROJO : "#8fc6e8"} opacity={0.9} />}
          </g>
        );
      })}
    </g>
  </svg>
);

/** Sello rojo con texto. */
const Sello: React.FC<{ x: number; y: number; k: number; texto: string }> = ({ x, y, k, texto }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-10deg) scale(${k})`, padding: "14px 36px", border: `12px solid ${ROJO}`, borderRadius: 18, color: ROJO, fontFamily: "Montserrat", fontWeight: 900, fontSize: 90, whiteSpace: "nowrap", background: "rgba(255,255,255,0.8)" }}>
    {texto}
  </div>
);

// 1 y 14. Gancho y bucle: el astronauta flota en la estación, junto a un tallímetro.
const hacerEstacion = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(ES.u, ES.v, ES.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="estacion" encuadre={enc} />
        <Regla x={p.x + e * 260} y={p.y} alto={e * 560} marca={e * 470} />
        <Muneco id="a1" x={p.x} y={p.y - 30} escala={e} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: "susto", manoB: { x: 200, y: -430 }, arriba: 0.15 + (vuelta ? 0 : Math.sin(f * 0.08) * 0.05), mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Hasta cinco centímetros más, según la NASA.»
const Cinco: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("cinco");
  const sube = pop(f, ci);
  return (
    <>
      <Fondo nombre="estacion" encuadre={enc} desenfoque={8} />
      <Flecha x={540} y={1150 - sube * 60} largo={420 * sube + 1} giro={0} />
      <TextoEscena x={540} y={420} tam={170 * sube + 1} color={ROJO} giro={-4}>
        +5 cm
      </TextoEscena>
      <Impacto x={540} y={420} t={(f - ci) / 8} tam={320} />
      <TextoEscena x={540} y={1180} tam={90 * pop(f, E("NASA")) + 1} color="#ffffff">
        según la NASA
      </TextoEscena>
    </>
  );
};

// 3 y 4. En casa: la gravedad aprieta la columna; por la noche, un poco más bajo.
const hacerCasa = (noche: boolean): React.FC<{ dur: number }> => {
  const C: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.15 + (noche ? 0.06 : 0) + suave(g, 0, dur, lineal) * 0.1 });
    const pro = useProyeccion(enc);
    const p = pro(DO.u - 0.08, DO.v, DO.d);
    const e = escalaMuneco(p, 0.3);
    const a = noche ? E("bajo") : E("gravedad");
    const baja = noche ? suave(f, E("noche"), E("noche") + 20) : 0;
    return (
      <>
        <Fondo nombre="dormitorio" encuadre={enc} />
        {noche && <div style={{ position: "absolute", inset: 0, background: "rgba(20,30,80,0.45)" }} />}
        <Regla x={p.x + e * 240} y={p.y} alto={e * 560} marca={e * (440 - baja * 30)} />
        {!noche &&
          [0, 1, 2].map((i) => (
            <Flecha key={i} x={p.x - 120 + i * 120} y={p.y - e * 560 + 60 * pop(f, a + i * 3)} largo={170 * pop(f, a + i * 3) + 1} giro={180} />
          ))}
        <TextoEscena x={540} y={340} tam={110 * pop(f, a) + 1} color={noche ? "#f2d040" : ROJO} giro={-3}>
          {noche ? "un poco más bajo" : "gravedad"}
        </TextoEscena>
        <Muneco id={noche ? "a4" : "a3"} x={p.x} y={p.y} escala={e * (1 - baja * 0.04)} personaje={CHICO} luz={noche ? LUZ_NOCHE : LUZ_DIA} pose={{ cara: noche ? "dormido" : "triste", gota: noche ? 0 : suave(f, a, dur, lineal), parpadeo: 5 }} />
      </>
    );
  };
  return C;
};

// 5. «En el espacio, en cambio, no hay nada que la aplaste.» Flota.
const Flota: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.15 });
  const pro = useProyeccion(enc);
  const p = pro(ES.u, ES.v, ES.d);
  const ap = E("aplaste");
  return (
    <>
      <Fondo nombre="estacion" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={110 * pop(f, E("cambio")) + 1} color="#f2d040" giro={-3}>
        sin gravedad
      </TextoEscena>
      <Muneco id="a5" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: f >= ap ? "feliz" : "normal", arriba: 0.3 + Math.sin(f * 0.07) * 0.1, manoA: { x: -200, y: -380 }, manoB: { x: 200, y: -380 }, parpadeo: 3 }} />
    </>
  );
};

// 6. «Sin peso encima, la columna se descomprime y la espalda se estira.»
const Estira: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const es = E("estira");
  const sep = 28 * suave(f, E("descomprime"), es + 8);
  return (
    <>
      <Fondo nombre="estacion" encuadre={enc} desenfoque={10} />
      <Columna x={540} y={880} k={1.1} sep={sep} />
      <Flecha x={820} y={880} largo={240 * pop(f, es) + 1} giro={0} />
      <Flecha x={820} y={880} largo={240 * pop(f, es) + 1} giro={180} />
      <TextoEscena x={540} y={340} tam={120 * pop(f, es) + 1} color={ROJO} giro={-3}>
        ¡se estira!
      </TextoEscena>
    </>
  );
};

// 7, 8 y 9. Kanai: se mide, teme por la Soyuz, vuelve a medirse y pide perdón.
const hacerKanai = (paso: 0 | 1 | 2): React.FC<{ dur: number }> => {
  const C: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const fondo = paso === 1 ? "soyuz" : "estacion";
    const S = paso === 1 ? SO : ES;
    const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.15 + paso * 0.04 + suave(g, 0, dur, lineal) * 0.12 });
    const pro = useProyeccion(enc);
    const p = pro(S.u - 0.08, S.v, S.d);
    const e = escalaMuneco(p, 0.3);
    let cara: "susto" | "chulo" | "triste" | "normal" = "normal";
    let textos: React.ReactNode = null;
    if (paso === 0) {
      const nu = E("nueve");
      cara = f >= nu ? "susto" : "chulo";
      textos = (
        <>
          <TextoEscena x={600} y={300} tam={100 * pop(f, E("dieciocho")) + 1} color="#f2d040">2018</TextoEscena>
          <TextoEscena x={600} y={400} tam={70 * pop(f, E("Kanai")) + 1}>Norishige Kanai</TextoEscena>
          <TextoEscena x={600} y={540} tam={160 * pop(f, nu) + 1} color={ROJO} giro={-4}>
            +9 cm
          </TextoEscena>
          <Impacto x={600} y={500} t={(f - nu) / 8} tam={300} />
        </>
      );
    } else if (paso === 1) {
      const er = E("eran");
      cara = f >= er ? "triste" : "susto";
      textos = (
        <>
          <TextoEscena x={600} y={330} tam={110 * pop(f, E("caber")) + 1} color="#f2d040" giro={-3}>
            ¿cabré?
          </TextoEscena>
          <TextoEscena x={600} y={500} tam={140 * pop(f, er) + 1} color={ROJO} giro={3}>
            solo +2 cm
          </TextoEscena>
        </>
      );
    } else {
      const pe = E("perdón");
      cara = "triste";
      textos = (
        <>
          <TextoEscena x={600} y={330} tam={120 * pop(f, pe) + 1} giro={-3}>
            ¡perdón!
          </TextoEscena>
          <Sello x={600} y={540} k={1.6 - 0.6 * pop(f, E("falsas"))} texto="NOTICIA FALSA" />
          <Impacto x={600} y={540} t={(f - E("falsas") - 6) / 8} tam={300} />
        </>
      );
    }
    return (
      <>
        <Fondo nombre={fondo} encuadre={enc} />
        {paso !== 1 && <Regla x={p.x + e * 240} y={p.y} alto={e * 560} marca={e * 470} />}
        {textos}
        <Muneco id={`k${paso}`} x={p.x} y={p.y - 20} escala={e} personaje={KANAI} luz={paso === 1 ? LUZ_INTERIOR : LUZ_DIA} pose={{ cara, arriba: paso === 1 ? 0 : 0.12 + Math.sin(f * 0.08) * 0.04, manoB: paso === 0 ? { x: 200, y: -430 } : null, manoA: paso === 2 ? { x: -60, y: -300 } : null, mira: 0.5, parpadeo: 7 + paso }} />
      </>
    );
  };
  return C;
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano del astronauta.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="estacion" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="a10" x={540} y={880 + 312 * escala} escala={escala} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11, 12 y 13. En la clínica: músculos débiles, dolor de espalda, hernia ×4.
const hacerClinica = (paso: 0 | 1 | 2): React.FC<{ dur: number }> => {
  const C: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + paso * 0.05 + suave(g, 0, dur, lineal) * 0.1 });
    const pro = useProyeccion(enc);
    const p = pro(CL.u - 0.12, CL.v, CL.d);
    const a = paso === 0 ? E("debilitan") : paso === 1 ? E("dolor") : E("cuatro");
    return (
      <>
        <Fondo nombre="clinica" encuadre={enc} />
        <Columna x={760} y={900} k={0.55} sep={6} dolor={paso > 0 ? 1 : 0} />
        {paso === 1 && <Halo x={760} y={940} r={160 * suave(f, a, a + 8) + 1} semilla={3} color="255,80,80" />}
        {paso === 0 && (
          <>
            <TextoEscena x={560} y={330} tam={100 * pop(f, E("precio")) + 1} color="#f2d040" giro={-3}>
              tiene un precio
            </TextoEscena>
            <TextoEscena x={560} y={490} tam={100 * pop(f, a) + 1} color={ROJO} giro={3}>
              músculos débiles
            </TextoEscena>
          </>
        )}
        {paso === 1 && (
          <>
            <TextoEscena x={560} y={330} tam={150 * pop(f, E("mitad")) + 1} color={ROJO} giro={-4}>
              +50 %
            </TextoEscena>
            <TextoEscena x={560} y={500} tam={90 * pop(f, a) + 1}>dolor de espalda</TextoEscena>
          </>
        )}
        {paso === 2 && (
          <>
            <TextoEscena x={560} y={330} tam={90 * pop(f, E("hernia")) + 1}>hernia discal</TextoEscena>
            <TextoEscena x={560} y={520} tam={200 * pop(f, a) + 1} color={ROJO} giro={-4}>
              ×4
            </TextoEscena>
            <Impacto x={560} y={520} t={(f - a) / 8} tam={340} />
          </>
        )}
        <Muneco id={`c${paso}`} x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONAUTA} luz={LUZ_INTERIOR} pose={{ cara: paso === 2 && f >= a ? "susto" : "triste", manoA: paso === 1 ? { x: -120, y: -180 } : null, gota: paso === 1 ? suave(f, a, dur, lineal) : 0, mira: 0.6, parpadeo: 9 + paso }} />
      </>
    );
  };
  return C;
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys118",
    fondos: ["estacion", "dormitorio", "soyuz", "clinica"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerEstacion(false), empieza: null, entrada: "nada" },
      { C: Cinco, empieza: "Hasta cinco", entrada: "barrido" },
      { C: hacerCasa(false), empieza: "En la Tierra", entrada: "barrido" },
      { C: hacerCasa(true), empieza: "Por eso", entrada: "fundido" },
      { C: Flota, empieza: "En el espacio", vez: 1, entrada: "barrido" },
      { C: Estira, empieza: "Sin peso", entrada: "barrido" },
      { C: hacerKanai(0), empieza: "En dos mil", entrada: "barrido" },
      { C: hacerKanai(1), empieza: "Temía", entrada: "barrido" },
      { C: hacerKanai(2), empieza: "Y pidió", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: hacerClinica(0), empieza: "Ese estirón", entrada: "barrido" },
      { C: hacerClinica(1), empieza: "Más de la mitad", entrada: "fundido" },
      { C: hacerClinica(2), empieza: "Y al volver", entrada: "fundido" },
      { C: hacerEstacion(true), empieza: "Así que si", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "cinco" },
      { archivo: "golpe.wav", en: "gravedad" },
      { archivo: "tictac.wav", en: "noche", vol: 0.5, corta: 30 },
      { archivo: "whoosh.wav", en: "cambio" },
      { archivo: "pop.wav", en: "estira" },
      { archivo: "impacto.wav", en: "nueve" },
      { archivo: "pop.wav", en: "eran" },
      { archivo: "golpe.wav", en: "falsas" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "debilitan" },
      { archivo: "pop.wav", en: "mitad" },
      { archivo: "impacto.wav", en: "cuatro" },
    ],
  },
  ASTRONAUTA,
  { bucle: "Así que si" },
);
