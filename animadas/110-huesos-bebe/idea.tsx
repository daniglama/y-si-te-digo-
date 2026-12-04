// Short 110 · Al nacer tenías casi cien huesos más. Fondos: maternidad, anatomia, parque, carretera (tools/curiosidades/fondos.py).
// Guion: animadas/110-huesos-bebe/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const DOCTORA: Personaje = { ropa: "#f4f6f8", ropaOscura: "#cfd8e0", botones: "#2a8f7a", sombrero: "ninguno", pelo: "#6b3a1e", moño: true, bufanda: "#2a8f7a", zapatos: "#2a2a35" };
const NINO: Personaje = { ropa: "#ffb020", ropaOscura: "#d98f10", botones: null, rayas: "#ffffff", sombrero: "gorra", colorSombrero: "#2a6fd8", zapatos: "#c03030", alto: 0.8 };
const CONDUCTOR: Personaje = { ropa: "#2f6fb0", ropaOscura: "#25588c", botones: "#f2f2f2", sombrero: "ninguno", pelo: "#3a2418", zapatos: "#3a2a20" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre de cada fondo (u, v, profundidad) medido en el mapa de profundidad.
const MA = { yo: { u: 0.34, v: 0.88, d: 0.66 }, cuna: { u: 0.66, v: 0.86, d: 0.6 } };
const AN = { u: 0.5, v: 0.9, d: 0.76 };
const PA = { u: 0.5, v: 0.88, d: 0.6 };
const CA = { u: 0.5, v: 0.9, d: 0.79 };

/** Hueso dibujado, centrado en x,y. */
const Hueso: React.FC<{ x: number; y: number; largo: number; giro?: number; color?: string; grosor?: number }> = ({ x, y, largo, giro = 0, color = "#f5ecd6", grosor = 1 }) => {
  const l = largo / 2;
  const r = 34 * grosor;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro})`} stroke={TINTA} strokeWidth={8} fill={color}>
        <circle cx={-l} cy={-r * 0.7} r={r} />
        <circle cx={-l} cy={r * 0.7} r={r} />
        <circle cx={l} cy={-r * 0.7} r={r} />
        <circle cx={l} cy={r * 0.7} r={r} />
        <rect x={-l} y={-r * 0.6} width={largo} height={r * 1.2} stroke="none" />
        <line x1={-l + r * 0.6} y1={-r * 0.6} x2={l - r * 0.6} y2={-r * 0.6} />
        <line x1={-l + r * 0.6} y1={r * 0.6} x2={l - r * 0.6} y2={r * 0.6} />
      </g>
    </svg>
  );
};

/** Cuna con un bebé dormido (pies de la cuna en x,y). */
const Cuna: React.FC<{ x: number; y: number; escala: number; f: number }> = ({ x, y, escala, f }) => {
  const resp = Math.sin(f * 0.12) * 3;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <ellipse cx={0} cy={4} rx={200} ry={18} fill="rgba(0,0,0,0.3)" stroke="none" />
        <rect x={-180} y={-60} width={14} height={60} fill="#e9d7b8" />
        <rect x={166} y={-60} width={14} height={60} fill="#e9d7b8" />
        <rect x={-190} y={-200} width={380} height={150} rx={20} fill="#f7efe0" />
        <path d={`M -120 ${-200 - resp} Q 0 ${-260 - resp} 110 ${-200 - resp} Z`} fill="#9fd3ff" />
        <circle cx={-110} cy={-225} r={52} fill="#f2c4a0" />
        <path d="M -135 -228 q 10 8 20 0 M -100 -228 q 10 8 20 0" fill="none" strokeWidth={5} />
        <circle cx={-110} cy={-282} r={12} fill="#f2c4a0" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={-170 + i * 42} y1={-200} x2={-170 + i * 42} y2={-60} strokeWidth={6} />
        ))}
      </g>
    </svg>
  );
};

/** Señal de obras. */
const Obras: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <rect x={-10} y={-40} width={20} height={240} fill="#888" />
      <path d="M 0 -260 L 170 40 L -170 40 Z" fill="#ffcc00" />
      <path d="M 0 -215 L 128 15 L -128 15 Z" fill="none" stroke={ROJO} strokeWidth={14} />
      <text x={0} y={-10} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill={TINTA} stroke="none">OBRAS</text>
    </g>
  </svg>
);

// 1 y 14. Gancho y bucle: la doctora junto a la cuna en la maternidad.
const hacerCuna = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(MA.yo.u, MA.yo.v, MA.yo.d);
    const c = pro(MA.cuna.u, MA.cuna.v, MA.cuna.d);
    return (
      <>
        <Fondo nombre="maternidad" encuadre={enc} />
        <Cuna x={c.x} y={c.y} escala={escalaMuneco(c, 0.3) * 0.9} f={vuelta ? 0 : f} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={DOCTORA} luz={LUZ_INTERIOR} pose={{ cara: "normal", mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Un bebé nace con entre doscientos setenta y cinco y trescientos huesos.»
const Bebe: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.6, y: 0.62, zoom: 1.4 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const c = pro(MA.cuna.u, MA.cuna.v, MA.cuna.d);
  const a = E("doscientos");
  const b = E("trescientos");
  const n = f < b ? Math.round(interpolate(f, [a, a + 12], [0, 275], clamp)) : 300;
  return (
    <>
      <Fondo nombre="maternidad" encuadre={enc} />
      <Cuna x={c.x} y={c.y} escala={escalaMuneco(c, 0.3) * 0.9} f={f} />
      <TextoEscena x={540} y={480} tam={180 * pop(f, a) + 1} color={ROJO}>
        {f < b ? n : "275–300"}
      </TextoEscena>
      <Impacto x={540} y={480} t={(f - b) / 8} tam={220} />
      <TextoEscena x={540} y={630} tam={70} opacidad={suave(f, E("huesos", 1), E("huesos", 1) + 6)}>
        huesos
      </TextoEscena>
    </>
  );
};

// 3. «Un adulto tiene doscientos seis.»
const Adulto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5, zoom: 1.2 + t * 0.15 };
  };
  const s = E("seis");
  return (
    <>
      <Fondo nombre="anatomia" encuadre={enc} />
      <TextoEscena x={540} y={480} tam={200 * pop(f, s - 6) + 1} color={ROJO} giro={-4}>
        206
      </TextoEscena>
    </>
  );
};

// 4. «Y no es que se pierdan: muchos se van uniendo entre sí mientras creces.» Dos huesos que se sueldan.
const Unen: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const u = E("uniendo");
  const k = suave(f, u, u + 18);
  return (
    <>
      <Fondo nombre="anatomia" encuadre={enc} desenfoque={8} />
      <Hueso x={540 - 220 * (1 - k) - 120 * k} y={760} largo={240} giro={0} />
      <Hueso x={540 + 220 * (1 - k) + 120 * k} y={760} largo={240} giro={0} />
      <Halo x={540} y={760} r={180 * suave(f, u + 14, u + 20) + 1} semilla={5} color="255,240,200" />
      <TextoEscena x={540} y={500} tam={100 * pop(f, u) + 1} giro={3}>
        ¡Se unen!
      </TextoEscena>
    </>
  );
};

// 5. «Por eso el cráneo de un bebé tiene zonas blandas, las fontanelas.» Cabeza de bebé con las zonas blandas.
const Fontanelas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const z = E("zonas");
  const fo = E("fontanelas");
  const brillo = 0.5 + Math.sin(f * 0.3) * 0.5;
  return (
    <>
      <Fondo nombre="maternidad" encuadre={enc} desenfoque={10} />
      <svg style={{ position: "absolute", left: 540, top: 820, overflow: "visible" }} width={1} height={1}>
        <g stroke={TINTA} strokeWidth={10}>
          <ellipse cx={0} cy={0} rx={300} ry={330} fill="#f2c4a0" />
          <path d="M -300 -40 Q 0 -120 300 -40" fill="none" strokeWidth={6} strokeDasharray="22 14" />
          <path d="M 0 -330 L 0 -40" fill="none" strokeWidth={6} strokeDasharray="22 14" />
          <path d="M -120 -250 L 0 -300 L 120 -250 L 0 -170 Z" fill={`rgba(229,20,30,${0.4 + brillo * 0.5})`} opacity={suave(f, z, z + 6)} />
          <circle cx={0} cy={-60} r={40} fill={`rgba(229,20,30,${0.4 + brillo * 0.5})`} opacity={suave(f, z + 4, z + 10)} />
          <path d="M -110 90 q 25 18 50 0 M 60 90 q 25 18 50 0" fill="none" strokeWidth={8} />
          <path d="M -40 200 q 40 30 80 0" fill="none" strokeWidth={8} />
        </g>
      </svg>
      <TextoEscena x={540} y={330} tam={100 * pop(f, fo) + 1} color={ROJO}>
        fontanelas
      </TextoEscena>
    </>
  );
};

// 6. «Le permiten pasar al nacer, y la de delante se cierra entre el año y el año y medio.»
const Cierra: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.15 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(MA.yo.u + 0.05, MA.yo.v, MA.yo.d);
  const c = E("cierra");
  return (
    <>
      <Fondo nombre="maternidad" encuadre={enc} />
      <TextoEscena x={540} y={460} tam={110 * pop(f, c) + 1} color={ROJO} giro={-3}>
        12–18 meses
      </TextoEscena>
      <TextoEscena x={540} y={590} tam={64} letra="tiza" opacidad={suave(f, E("delante"), E("delante") + 6)}>
        la de delante se cierra
      </TextoEscena>
      <Muneco id="y6" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={DOCTORA} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 150, y: -330 }, mira: 0.5, parpadeo: 8 }} />
    </>
  );
};

// 7. «Las rótulas son de cartílago y tardan años en convertirse en hueso.» Niño corriendo en el parque.
const Rotulas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.45 + t * 0.08, y: 0.62, zoom: 1.2 + t * 0.1 };
  };
  const pro = useProyeccion(enc);
  const t = suave(f, 0, dur, lineal);
  const p = pro(PA.u - 0.15 + t * 0.25, PA.v, PA.d);
  const ca = E("cartílago");
  const es = escalaMuneco(p, 0.26);
  return (
    <>
      <Fondo nombre="parque" encuadre={enc} />
      <Muneco id="y7" x={p.x} y={p.y} escala={es} personaje={NINO} luz={LUZ_DIA} pose={{ cara: "feliz", andar: f * 0.45, correr: true, parpadeo: 5 }} />
      <div style={{ position: "absolute", left: p.x - 30, top: p.y - 150 * es - 30, width: 60, height: 60, borderRadius: "50%", border: `8px solid ${ROJO}`, opacity: suave(f, E("rótulas"), E("rótulas") + 5) }} />
      <TextoEscena x={540} y={460} tam={100 * pop(f, ca) + 1} giro={-3}>
        rótula = cartílago
      </TextoEscena>
    </>
  );
};

// 8. «Y en la base de la columna, cinco vértebras se sueldan en un solo hueso: el sacro.»
const Sacro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const c = E("cinco", 1);
  const s = E("sueldan");
  const k = suave(f, s, s + 14);
  return (
    <>
      <Fondo nombre="anatomia" encuadre={enc} desenfoque={8} />
      <svg style={{ position: "absolute", left: 540, top: 560, overflow: "visible" }} width={1} height={1}>
        {Array.from({ length: 5 }, (_, i) => {
          const y = i * (110 - 30 * k);
          const w = 220 - i * 30;
          return <rect key={i} x={-w / 2} y={y} width={w} height={90} rx={30 * (1 - k) + 6} fill={k > 0.95 ? "#ffd9a0" : "#f5ecd6"} stroke={TINTA} strokeWidth={8} opacity={pop(f, c + i * 3)} />;
        })}
      </svg>
      <TextoEscena x={540} y={420} tam={90 * pop(f, c) + 1}>
        5 vértebras
      </TextoEscena>
      <TextoEscena x={540} y={1120} tam={120 * pop(f, E("sacro")) + 1} color={ROJO}>
        = 1 sacro
      </TextoEscena>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="maternidad" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y9" x={540} y={880 + 312 * escala} escala={escala} personaje={DOCTORA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Ese proceso no termina en la infancia, ni en la adolescencia.»
const NoTermina: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(PA.u, PA.v, PA.d);
  const i = E("infancia");
  const a = E("adolescencia");
  const tacha = (desde: number) => (
    <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 14, background: ROJO, border: `4px solid ${TINTA}`, transform: `scaleX(${suave(f, desde + 6, desde + 12)})`, transformOrigin: "left" }} />
  );
  return (
    <>
      <Fondo nombre="parque" encuadre={enc} />
      <div style={{ position: "absolute", left: 540, top: 430, transform: "translate(-50%,-50%)" }}>
        <div style={{ position: "relative" }}>
          <TextoEscena x={0} y={0} tam={100 * pop(f, i) + 1}>infancia</TextoEscena>
          {f > i && <div style={{ position: "absolute", left: -260, width: 520, top: 0 }}>{tacha(i)}</div>}
        </div>
      </div>
      <div style={{ position: "absolute", left: 540, top: 590, transform: "translate(-50%,-50%)" }}>
        <div style={{ position: "relative" }}>
          <TextoEscena x={0} y={0} tam={100 * pop(f, a) + 1}>adolescencia</TextoEscena>
          {f > a && <div style={{ position: "absolute", left: -360, width: 720, top: 0 }}>{tacha(a)}</div>}
        </div>
      </div>
      <Muneco id="y10" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={{ ...NINO, alto: 0.95 }} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "normal", parpadeo: 7 }} />
    </>
  );
};

// 11 y 12. «La clavícula… pasados los veinte años. En algunas personas, hasta los veinticinco.»
const hacerClavicula = (edad: "20" | "25"): React.FC<{ dur: number }> => {
  const Clavicula: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      return edad === "20" ? { x: 0.5, y: 0.55, zoom: 1.15 + t * 0.15 } : { x: 0.52, y: 0.52, zoom: 1.35 + t * 0.12 };
    };
    const pro = useProyeccion(enc);
    const p = pro(AN.u - 0.2, AN.v, AN.d);
    const clav = E("clavícula");
    const n = edad === "20" ? E("veinte") : E("veinticinco");
    const brillo = 0.6 + Math.sin(f * 0.3) * 0.4;
    return (
      <>
        <Fondo nombre="anatomia" encuadre={enc} />
        {edad === "20" && (
          <>
            <Hueso x={640} y={760} largo={300 * pop(f, clav) + 1} giro={-8} color="#ffe6a8" grosor={0.7} />
            <Halo x={640} y={760} r={170 * brillo * suave(f, clav, clav + 8) + 1} semilla={8} color="255,230,160" />
            <TextoEscena x={640} y={600} tam={90 * pop(f, clav) + 1}>clavícula</TextoEscena>
          </>
        )}
        <TextoEscena x={edad === "20" ? 640 : 540} y={edad === "20" ? 960 : 700} tam={(edad === "20" ? 130 : 230) * pop(f, n) + 1} color={ROJO} giro={-4}>
          {edad === "20" ? "+20 años" : "25"}
        </TextoEscena>
        {edad === "25" && <Impacto x={540} y={700} t={(f - n) / 8} tam={260} />}
        <Muneco id={`y11${edad}`} x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={DOCTORA} luz={LUZ_INTERIOR} pose={{ cara: edad === "25" ? "susto" : "chulo", manoB: edad === "20" ? { x: 160, y: -320 } : null, mira: 0.7, parpadeo: 11 }} />
      </>
    );
  };
  return Clavicula;
};

// 13. «O sea, que aunque ya condujeras y votaras, tu esqueleto seguía en obras.»
const EnObras: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5 - t * 0.04, y: 0.62, zoom: 1.12 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.14, CA.v, CA.d);
  const o = E("obras");
  return (
    <>
      <Fondo nombre="carretera" encuadre={enc} />
      <Obras x={780} y={1180} escala={1.2 * pop(f, o - 4) + 0.001} />
      <Muneco id="y13" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CONDUCTOR} luz={LUZ_ATARDECER} pose={{ cara: f >= o ? "susto" : "chulo", manoA: f < o ? { x: -150, y: -300 } : null, mira: 0.7, parpadeo: 6 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys110",
    fondos: ["maternidad", "anatomia", "parque", "carretera"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerCuna(false), empieza: null, entrada: "nada" },
      { C: Bebe, empieza: "Un bebé", entrada: "barrido" },
      { C: Adulto, empieza: "Un adulto", entrada: "barrido" },
      { C: Unen, empieza: "Y no es", entrada: "fundido" },
      { C: Fontanelas, empieza: "Por eso", entrada: "barrido" },
      { C: Cierra, empieza: "Le permiten", entrada: "fundido" },
      { C: Rotulas, empieza: "Las rótulas", entrada: "barrido" },
      { C: Sacro, empieza: "Y en la base", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: NoTermina, empieza: "Ese proceso", entrada: "barrido" },
      { C: hacerClavicula("20"), empieza: "La clavícula", entrada: "barrido" },
      { C: hacerClavicula("25"), empieza: "En algunas", entrada: "fundido" },
      { C: EnObras, empieza: "O sea", entrada: "barrido" },
      { C: hacerCuna(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "trescientos" },
      { archivo: "golpe.wav", en: "seis" },
      { archivo: "pop.wav", en: "uniendo" },
      { archivo: "ding.wav", en: "fontanelas" },
      { archivo: "tictac.wav", en: "cierra", vol: 0.5, corta: 30 },
      { archivo: "pop.wav", en: "cartílago" },
      { archivo: "golpe.wav", en: "sueldan" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "infancia" },
      { archivo: "pop.wav", en: "adolescencia" },
      { archivo: "ding.wav", en: "clavícula" },
      { archivo: "impacto.wav", en: "veinticinco" },
      { archivo: "claxon.wav", en: "condujeras", vol: 0.5 },
    ],
  },
  DOCTORA,
  { bucle: "Así que" },
);
