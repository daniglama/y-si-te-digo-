// Short 120 · La gran inundación de melaza de Boston (15/01/1919). Fondos: puerto (depósito), calle, juzgado.
// Guion: animadas/120-melaza-boston/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Niebla, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const VECINO: Personaje = { ropa: "#3a5a8a", ropaOscura: "#2c4670", botones: "#e8c04a", bufanda: "#c8401a", sombrero: "gorra", colorSombrero: "#4a3a2a", pelo: "#3a2418", bigote: "#3a2418", zapatos: "#2a1a10" };
const VECINA: Personaje = { ropa: "#7a3a5a", ropaOscura: "#5e2c46", botones: null, delantal: "#efe6d0", sombrero: "ninguno", pelo: "#6a4a2a", moño: true, vestido: "#7a3a5a", zapatos: "#3a2a20" };
const PINTOR: Personaje = { ropa: "#d8d0c0", ropaOscura: "#b8b0a0", botones: null, delantal: "#8a5a3a", sombrero: "gorra", colorSombrero: "#8a5a3a", pelo: "#111111", zapatos: "#3a2a20" };
const JUEZ: Personaje = { ropa: "#1c1c24", ropaOscura: "#101016", botones: null, bufanda: "#f2f2f2", sombrero: "peluca", colorSombrero: "#e8e8e8", pelo: "#e8e8e8", zapatos: "#1a1a1a", fijo: true };
const MELAZA = "#5a2e0e";
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad) medido en los mapas de profundidad.
const PU = { u: 0.42, v: 0.9, d: 0.8 };
const CA = { u: 0.5, v: 0.9, d: 0.49 };
const JU = { u: 0.5, v: 0.9, d: 0.69 };

/** Tarro de melaza (base en x,y). */
const Tarro: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -60 0 L -70 -150 C -70 -180 70 -180 70 -150 L 60 0 Z" fill={MELAZA} />
      <rect x={-62} y={-200} width={124} height={34} rx={8} fill="#c89a4a" />
      <rect x={-48} y={-120} width={96} height={60} fill="#f6e7b8" />
      <path d="M -40 -100 h 80 M -40 -80 h 50" strokeWidth={5} />
    </g>
  </svg>
);

/** Ola de melaza que sube desde abajo (alto en px, ondula con f). */
const Ola: React.FC<{ alto: number; f: number }> = ({ alto, f }) => {
  if (alto <= 1) return null;
  const top = 1920 - alto;
  const puntos = Array.from({ length: 13 }, (_, i) => {
    const x = i * 90;
    const y = top + Math.sin(i * 0.9 + f * 0.25) * 40;
    return `${x} ${y}`;
  });
  return (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
      <path d={`M 0 1920 L ${puntos.join(" L ")} L 1080 1920 Z`} fill={MELAZA} stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
      <path d={`M 0 ${top + 70} ${puntos.map((p) => `L ${p.split(" ")[0]} ${Number(p.split(" ")[1]) + 70}`).join(" ")}`} fill="none" stroke="#8a4e1e" strokeWidth={14} opacity={0.7} />
    </svg>
  );
};

/** Gotas de melaza que caen (en x, desde y). */
const Gotas: React.FC<{ xs: number[]; y: number; f: number; desde: number }> = ({ xs, y, f, desde }) => (
  <>
    {xs.map((x, i) => {
      if (f < desde + i * 6) return null;
      const t = ((f - desde - i * 6) % 30) / 30;
      return <div key={i} style={{ position: "absolute", left: x - 30, top: y + t * 300, width: 60, height: 84, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: MELAZA, border: `5px solid ${TINTA}`, opacity: 1 - t * 0.3 }} />;
    })}
  </>
);

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; color?: string }> = ({ x, y, largo, giro, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 1 y 16. Gancho y bucle: el vecino junto al depósito del puerto, con un tarro de melaza.
const hacerPuerto = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(PU.u - 0.05, PU.v, PU.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="puerto" encuadre={enc} />
        <Muneco id="m1" x={p.x} y={p.y} escala={e} personaje={VECINO} luz={LUZ_DIA} pose={{ cara: "susto", manoB: { x: 170, y: -330 }, mira: 0.7, parpadeo: 12 }} />
        <Tarro x={p.x + e * 290} y={p.y - e * 10} k={e * 0.9} />
      </>
    );
  };
  return Inicio;
};

// 2. «Boston, quince de enero de mil novecientos diecinueve.»
const Fecha: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.08, CA.v, CA.d);
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, E("Boston")) + 1} giro={-3}>
        Boston
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={110 * pop(f, E("diecinueve")) + 1} color="#f2d040" giro={2}>
        15·1·1919
      </TextoEscena>
      <Muneco id="m2" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={VECINA} luz={LUZ_DIA} pose={{ cara: "feliz", andar: f * 0.3, mira: 0.3, parpadeo: 5 }} />
    </>
  );
};

// 3. «Junto al puerto había un depósito gigante de jarabe de azúcar.»
const Deposito: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5 - suave(g, 0, dur, lineal) * 0.06, zoom: 1.05 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u + 0.3, PU.v - 0.02, PU.d);
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("gigante")) + 1} color="#f2d040" giro={-3}>
        ¡gigante!
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={70 * pop(f, E("azúcar")) + 1}>jarabe de azúcar</TextoEscena>
      <Muneco id="m3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={VECINO} luz={LUZ_DIA} pose={{ cara: "normal", mira: -0.3, parpadeo: 7 }} />
    </>
  );
};

// 4. «Más de ocho millones de litros.»
const Litros: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const m = E("millones");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} desenfoque={10} />
      <Halo x={540} y={800} r={300 * suave(f, m, m + 8) + 1} semilla={3} color="255,190,110" />
      <TextoEscena x={540} y={760} tam={150 * pop(f, E("ocho")) + 1} color={ROJO} giro={-4}>
        8.700.000
      </TextoEscena>
      <TextoEscena x={540} y={940} tam={100 * pop(f, E("litros")) + 1}>litros</TextoEscena>
      {[0, 1, 2, 3, 4].map((i) => (
        <Tarro key={i} x={180 + i * 180} y={1200} k={0.8 * pop(f, m + i * 3) + 0.001} />
      ))}
    </>
  );
};

// 5. «A mediodía se oyó un ruido de ametralladora: saltaban los remaches.»
const Remaches: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5 + Math.sin(g * 1.7) * 0.004, y: 0.48, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.12 });
  const a = E("ametralladora");
  const s = E("saltaban");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} desenfoque={4} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("mediodía")) + 1} color="#f2d040">
        12:30
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={110 * pop(f, a) + 1} color={ROJO} giro={-4}>
        ¡ra-ta-ta-ta!
      </TextoEscena>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const t = (f - s - i * 3) / 10;
        if (t < 0) return null;
        const ang = -1.2 + i * 0.4;
        return <Impacto key={i} x={540 + Math.cos(ang) * 120 * (1 + t * 2)} y={900 + Math.sin(ang) * 120 * (1 + t * 2)} t={Math.min(t, 1)} tam={160} />;
      })}
    </>
  );
};

// 6. «El depósito reventó, y una ola marrón de varios metros salió disparada.»
const Revento: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.15 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v - 0.04, CA.d);
  const o = E("ola", 1);
  const alto = 620 * suave(f, o, o + 40, Easing.out(Easing.cubic));
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, E("reventó")) + 1} color={ROJO} giro={-4}>
        ¡BUM!
      </TextoEscena>
      <Impacto x={540} y={330} t={(f - E("reventó")) / 8} tam={320} />
      <Muneco id="m6" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={VECINA} luz={LUZ_DIA} pose={{ cara: f >= o ? "susto" : "normal", manoA: f >= o ? { x: -170, y: -420 } : null, manoB: f >= o ? { x: 170, y: -420 } : null, salto: f >= o ? Math.max(0, 1 - (f - o) / 6) : 0, parpadeo: 3 }} />
      <Ola alto={alto} f={f} />
      <TextoEscena x={540} y={500} tam={90 * pop(f, E("metros")) + 1} color="#f2d040" giro={3}>
        varios metros
      </TextoEscena>
    </>
  );
};

// 7. «Corría a más de cincuenta kilómetros por hora.»
const Velocidad: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.2 });
  const c = E("cincuenta");
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} desenfoque={8} />
      <LineasVelocidad cx={540} cy={800} t={(f - E("Corría")) / 10} />
      <Ola alto={700 + Math.sin(f * 0.2) * 30} f={f} />
      <TextoEscena x={540} y={600} tam={170 * pop(f, c) + 1} color={ROJO} giro={-4}>
        56 km/h
      </TextoEscena>
      <Impacto x={540} y={600} t={(f - c) / 8} tam={330} />
    </>
  );
};

// 8. «Arrancó las vías del tren elevado y aplastó casas enteras.»
const Arrasa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const v = E("vías");
  const a = E("aplastó");
  const caida = suave(f, v, v + 12, Easing.in(Easing.quad));
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <g transform={`translate(540 ${700 + caida * 300}) rotate(${caida * 18})`} stroke={TINTA} strokeWidth={9}>
          <rect x={-520} y={-30} width={1040} height={60} fill="#5a5a62" />
          {[-440, -220, 0, 220, 440].map((x) => (
            <rect key={x} x={x - 20} y={30} width={40} height={220} fill="#4a4a52" />
          ))}
        </g>
      </svg>
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("tren")) + 1}>tren elevado</TextoEscena>
      <Ola alto={600 + 300 * suave(f, a, a + 15)} f={f} />
      <Impacto x={540} y={1100} t={(f - a) / 8} tam={360} />
      <TextoEscena x={540} y={1150} tam={100 * pop(f, a) + 1} color="#f2d040" giro={-3}>
        ¡aplastadas!
      </TextoEscena>
    </>
  );
};

// 9. «Murieron veintiuna personas, y hubo unos ciento cincuenta heridos.»
const Victimas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} desenfoque={10} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(20,10,5,0.45)" }} />
      <TextoEscena x={540} y={700} tam={180 * pop(f, E("veintiuna")) + 1} color={ROJO} giro={-3}>
        21
      </TextoEscena>
      <TextoEscena x={540} y={850} tam={80 * pop(f, E("personas")) + 1}>muertos</TextoEscena>
      <TextoEscena x={540} y={1050} tam={140 * pop(f, E("ciento")) + 1} color="#f2d040" giro={3}>
        150
      </TextoEscena>
      <TextoEscena x={540} y={1180} tam={80 * pop(f, E("heridos")) + 1}>heridos</TextoEscena>
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano del vecino.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="m10" x={540} y={880 + 312 * escala} escala={escala} personaje={VECINO} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «El depósito llevaba años goteando.»
const Goteo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const g = E("goteando");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("años")) + 1} color="#f2d040" giro={-3}>
        años y años...
      </TextoEscena>
      <Gotas xs={[300, 470, 640, 800]} y={760} f={f} desde={g - 4} />
      <TextoEscena x={540} y={1180} tam={110 * pop(f, g) + 1} color={ROJO} giro={3}>
        ¡goteando!
      </TextoEscena>
    </>
  );
};

// 12. «Los vecinos recogían la melaza que se escapaba para llevársela a casa.»
const Recogen: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u - 0.1, PU.v, PU.d);
  const e = escalaMuneco(p, 0.3);
  const r = E("recogían");
  const lleno = suave(f, r, dur, lineal);
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("vecinos")) + 1}>los vecinos</TextoEscena>
      <TextoEscena x={540} y={490} tam={90 * pop(f, E("casa")) + 1} color="#f2d040" giro={-3}>
        ¡gratis!
      </TextoEscena>
      <Gotas xs={[p.x + e * 300]} y={p.y - e * 700} f={f} desde={r - 10} />
      <svg style={{ position: "absolute", left: p.x + e * 300, top: p.y, overflow: "visible" }} width={1} height={1}>
        <g transform={`scale(${e})`} stroke={TINTA} strokeWidth={8}>
          <path d="M -90 0 L -110 -170 L 110 -170 L 90 0 Z" fill="#9aa0a8" />
          <path d={`M -100 -10 L ${-100 - lleno * 8} ${-20 - lleno * 130} L ${100 + lleno * 8} ${-20 - lleno * 130} L 100 -10 Z`} fill={MELAZA} stroke="none" />
        </g>
      </svg>
      <Muneco id="m12" x={p.x} y={p.y} escala={e} personaje={VECINA} luz={LUZ_DIA} pose={{ cara: "feliz", manoB: { x: 190, y: -200 }, mira: 0.8, parpadeo: 6 }} />
    </>
  );
};

// 13. «Y la empresa, en vez de arreglarlo, lo pintó de marrón para que no se notaran las fugas.»
const Pintan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u, PU.v, PU.d);
  const e = escalaMuneco(p, 0.3);
  const pi = E("pintó");
  const brocha = Math.sin(f * 0.5) * 60;
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("arreglarlo")) + 1} giro={-3}>
        ¿arreglarlo?
      </TextoEscena>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={140} y={620} width={800 * suave(f, pi, pi + 30, lineal)} height={380} fill={MELAZA} opacity={0.85} stroke={TINTA} strokeWidth={8} />
      </svg>
      <TextoEscena x={540} y={490} tam={110 * pop(f, E("marrón", 1)) + 1} color={ROJO} giro={3}>
        ¡pintado!
      </TextoEscena>
      <TextoEscena x={540} y={1150} tam={80 * pop(f, E("fugas")) + 1} color="#f2d040">
        fugas ocultas
      </TextoEscena>
      <Muneco id="m13" x={p.x} y={p.y} escala={e} personaje={PINTOR} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 150 + brocha * 0.3, y: -420 + brocha }, mira: 0.6, parpadeo: 2 }} />
    </>
  );
};

// 14. «Por este desastre se endurecieron las normas para los ingenieros.»
const Juicio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(JU.u, JU.v, JU.d);
  const n = E("normas");
  return (
    <>
      <Fondo nombre="juzgado" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, n) + 1} color="#f2d040" giro={-3}>
        normas nuevas
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={80 * pop(f, E("ingenieros")) + 1}>para ingenieros</TextoEscena>
      <Impacto x={p.x + 200} y={p.y - 400} t={(f - n) / 8} tam={260} />
      <Muneco id="m14" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={JUEZ} luz={LUZ_INTERIOR} pose={{ cara: f >= n ? "enfadado" : "normal", manoB: f >= n ? { x: 190, y: -420 + Math.max(0, 1 - (f - n) / 5) * -80 } : null, parpadeo: 9 }} />
    </>
  );
};

// 15. «Y dicen que, en verano, el barrio siguió oliendo a melaza durante años.»
const Olor: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.05, CA.v, CA.d);
  const o = E("oliendo");
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} />
      <Niebla y={900} opacidad={0.6 * suave(f, o - 10, o + 10)} color="150,90,40" />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("verano")) + 1} color="#f2d040" giro={-3}>
        cada verano...
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={90 * pop(f, o) + 1} color={ROJO} giro={3}>
        ¡olor a melaza!
      </TextoEscena>
      <Muneco id="m15" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={VECINO} luz={LUZ_DIA} pose={{ cara: f >= o ? "feliz" : "normal", manoB: f >= o ? { x: 60, y: -560 } : null, mira: 0.2, parpadeo: 8 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys120",
    fondos: ["puerto", "calle", "juzgado"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerPuerto(false), empieza: null, entrada: "nada" },
      { C: Fecha, empieza: "Boston", entrada: "barrido" },
      { C: Deposito, empieza: "Junto", entrada: "barrido" },
      { C: Litros, empieza: "Más de ocho", entrada: "fundido" },
      { C: Remaches, empieza: "A mediodía", entrada: "barrido" },
      { C: Revento, empieza: "El depósito", entrada: "barrido" },
      { C: Velocidad, empieza: "Corría", entrada: "barrido" },
      { C: Arrasa, empieza: "Arrancó", entrada: "fundido" },
      { C: Victimas, empieza: "Murieron", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Goteo, empieza: "El depósito", vez: 1, entrada: "barrido" },
      { C: Recogen, empieza: "Los vecinos", entrada: "fundido" },
      { C: Pintan, empieza: "Y la empresa", entrada: "barrido" },
      { C: Juicio, empieza: "Por este", entrada: "barrido" },
      { C: Olor, empieza: "Y dicen", entrada: "fundido" },
      { C: hacerPuerto(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "diecinueve" },
      { archivo: "pop.wav", en: "gigante" },
      { archivo: "monedas.wav", en: "millones", vol: 0.5 },
      { archivo: "tictac.wav", en: "ametralladora", vol: 0.6, corta: 30 },
      { archivo: "golpe.wav", en: "saltaban" },
      { archivo: "impacto.wav", en: "reventó" },
      { archivo: "whoosh.wav", en: "ola", vez: 1 },
      { archivo: "whoosh2.wav", en: "Corría" },
      { archivo: "golpe.wav", en: "aplastó" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "goteando" },
      { archivo: "pop.wav", en: "recogían" },
      { archivo: "golpe.wav", en: "pintó" },
      { archivo: "tok.wav", en: "normas" },
      { archivo: "ding.wav", en: "oliendo" },
    ],
  },
  VECINO,
  { bucle: "Así que" },
);
