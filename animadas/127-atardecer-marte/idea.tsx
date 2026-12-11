// Short 127 · En Marte los atardeceres son azules (Curiosity, cráter Gale, 15/04/2015).
// Fondos: marte (día), noche (crepúsculo; el sol y su halo azul se dibujan encima), tierra (atardecer en la Tierra).
// GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ASTRONAUTA: Personaje = { ropa: "#eeeeee", ropaOscura: "#c8c8c8", botones: "#e5141e", sombrero: "ninguno", pelo: "#5a3a20", zapatos: "#8a8a8a", fijo: true };
const TURISTA: Personaje = { ropa: "#2f6fb0", ropaOscura: "#25588c", botones: "#f2f2f2", sombrero: "gorra", colorSombrero: ROJO, zapatos: "#3a2a20" };
const AZUL = "#6fb6ff";
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const MA = { u: 0.5, v: 0.92, d: 0.85 };
const NO = { u: 0.5, v: 0.92, d: 0.8 };
const TI = { u: 0.5, v: 0.92, d: 0.86 };

/** Casco de cristal sobre la cabeza del muñeco (pies en x,y). */
const Casco: React.FC<{ x: number; y: number; e: number }> = ({ x, y, e }) => (
  <svg style={{ position: "absolute", left: x, top: y - 318 * e, overflow: "visible" }} width={1} height={1}>
    <circle r={150 * e} fill="rgba(170,215,255,0.22)" stroke={TINTA} strokeWidth={7} />
    <path d={`M ${-95 * e} ${-80 * e} Q ${-60 * e} ${-120 * e} ${-10 * e} ${-125 * e}`} fill="none" stroke="#ffffff" strokeWidth={10 * e + 2} strokeLinecap="round" opacity={0.8} />
  </svg>
);

/** Sol con halo azul (el halo crece con `azul`). */
const SolMarte: React.FC<{ x: number; y: number; r: number; azul: number }> = ({ x, y, r, azul }) => (
  <>
    <div style={{ position: "absolute", left: x - r * 7, top: y - r * 7, width: r * 14, height: r * 14, borderRadius: "50%", background: `radial-gradient(circle, rgba(160,215,255,${azul}) 0%, rgba(90,165,255,${0.8 * azul}) 22%, rgba(60,120,230,${0.35 * azul}) 48%, rgba(60,120,230,0) 70%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "#fffdf2", boxShadow: `0 0 ${r}px #ffffff` }} />
  </>
);

/** Robot Curiosity simplificado (ruedas en x,y). */
const Rover: React.FC<{ x: number; y: number; k: number; flash?: number }> = ({ x, y, k, flash = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <line x1={-150} y1={-60} x2={150} y2={-60} strokeWidth={10} />
      {[-150, 0, 150].map((cx) => (
        <circle key={cx} cx={cx} cy={-40} r={40} fill="#3a3a3a" />
      ))}
      <rect x={-170} y={-170} width={300} height={90} rx={10} fill="#e8e4da" />
      <line x1={90} y1={-170} x2={90} y2={-330} strokeWidth={12} />
      <rect x={50} y={-380} width={100} height={55} rx={8} fill="#d8d4ca" />
      <circle cx={130} cy={-352} r={14} fill={flash > 0 ? "#ffffff" : "#3a5a8a"} strokeWidth={5} />
    </g>
  </svg>
);

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 1 y 14. Gancho y bucle: el astronauta en el desierto de Marte, de día.
const hacerMarte = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(MA.u + 0.1, MA.v, MA.d);
    const e = escalaMuneco(p, 0.38);
    return (
      <>
        <Fondo nombre="marte" encuadre={enc} />
        <Muneco id="a1" x={p.x} y={p.y} escala={e} personaje={ASTRONAUTA} luz={LUZ_ATARDECER} pose={{ cara: "chulo", manoA: { x: -150, y: -430 }, mira: -0.6, parpadeo: 12 }} />
        <Casco x={p.x} y={p.y} e={e} />
      </>
    );
  };
  return Inicio;
};

// 2. «En la Tierra, el cielo es azul y el atardecer, rojo.»
const Tierra: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(TI.u - 0.12, TI.v, TI.d);
  const e = escalaMuneco(p, 0.33);
  return (
    <>
      <Fondo nombre="tierra" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("cielo")) + 1} color={AZUL} giro={-3}>
        cielo AZUL
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={100 * pop(f, E("rojo")) + 1} color={ROJO} giro={3}>
        atardecer ROJO
      </TextoEscena>
      <Muneco id="a2" x={p.x} y={p.y} escala={e} personaje={TURISTA} luz={LUZ_ATARDECER} pose={{ cara: "feliz", manoB: { x: 170, y: -380 }, mira: 0.6, parpadeo: 5 }} />
    </>
  );
};

// 3. «En Marte pasa justo al revés.»
const Reves: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(MA.u, MA.v, MA.d);
  const e = escalaMuneco(p, 0.4);
  const re = E("revés");
  const gira = suave(f, re - 2, re + 12, Easing.out(Easing.back(1.6)));
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} />
      <div style={{ position: "absolute", left: 0, top: 260, width: 1080, transform: `rotate(${180 * gira}deg)` }}>
        <TextoEscena x={540} y={120} tam={120 * pop(f, E("pasa")) + 1} color="#f2d040">
          ¡AL REVÉS!
        </TextoEscena>
      </div>
      <Muneco id="a3" x={p.x} y={p.y} escala={e} personaje={ASTRONAUTA} luz={LUZ_ATARDECER} pose={{ cara: f >= re ? "susto" : "normal", salto: f >= re ? Math.max(0, 1 - (f - re) / 6) : 0, parpadeo: 3 }} />
      <Casco x={p.x} y={p.y} e={e} />
    </>
  );
};

// 4. «De día, su cielo es de color polvo, entre naranja y rosado.»
const Dia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45 - suave(g, 0, dur, lineal) * 0.05, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const na = E("naranja");
  const ro = E("rosado");
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("polvo")) + 1} color="#ffffff" giro={-3}>
        color POLVO
      </TextoEscena>
      <div style={{ position: "absolute", left: 230, top: 520, width: 260, height: 160, borderRadius: 20, border: `8px solid ${TINTA}`, background: "#d98a4e", transform: `scale(${pop(f, na) + 0.001}) rotate(-4deg)` }} />
      <div style={{ position: "absolute", left: 590, top: 520, width: 260, height: 160, borderRadius: 20, border: `8px solid ${TINTA}`, background: "#e3a79a", transform: `scale(${pop(f, ro) + 0.001}) rotate(4deg)` }} />
      <TextoEscena x={360} y={760} tam={64 * pop(f, na) + 1}>naranja</TextoEscena>
      <TextoEscena x={720} y={760} tam={64 * pop(f, ro) + 1}>rosado</TextoEscena>
    </>
  );
};

// 5. «Y cuando el sol se pone, a su alrededor aparece un halo azul.»
const Halo1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.15 });
  const pro = useProyeccion(enc);
  const p = pro(NO.u - 0.12, NO.v, NO.d);
  const e = escalaMuneco(p, 0.38);
  const ha = E("halo");
  const baja = suave(f, 0, dur, lineal);
  const sol = pro(0.68, 0.5 + baja * 0.04, 0.3);
  return (
    <>
      <Fondo nombre="noche" encuadre={enc} />
      <SolMarte x={sol.x} y={sol.y} r={34} azul={suave(f, ha - 10, ha + 14)} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, E("azul", 1)) + 1} color={AZUL} giro={-3}>
        ¡HALO AZUL!
      </TextoEscena>
      <Muneco id="a5" x={p.x} y={p.y} escala={e} personaje={ASTRONAUTA} luz={LUZ_LUNA} pose={{ cara: f >= ha ? "susto" : "normal", mira: 0.7, parpadeo: 7 }} />
      <Casco x={p.x} y={p.y} e={e} />
    </>
  );
};

// 6. «Lo fotografió el robot Curiosity en abril de dos mil quince, dentro del cráter Gale.»
const Curiosity: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.58, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(NO.u - 0.05, NO.v, NO.d);
  const sol = pro(0.55, 0.58, 0.3);
  const fo = E("fotografió");
  const flash = Math.max(0, 1 - Math.abs(f - fo - 4) / 5);
  return (
    <>
      <Fondo nombre="noche" encuadre={enc} />
      <SolMarte x={sol.x} y={sol.y} r={30} azul={1} />
      <Rover x={p.x} y={p.y} k={escalaMuneco(p, 0.3) * 1.2} flash={flash} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("Curiosity")) + 1} color="#f2d040" giro={-3}>
        Curiosity
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={80 * pop(f, E("quince")) + 1} giro={3}>
        abril 2015
      </TextoEscena>
      <TextoEscena x={540} y={650} tam={64 * pop(f, E("Gale")) + 1} color={AZUL} giro={-2}>
        cráter Gale
      </TextoEscena>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash * 0.7 }} />
    </>
  );
};

// 7. «La culpa es del polvo: es tan fino que deja pasar mejor la luz azul.»
const Polvo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  const fi = E("fino");
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} desenfoque={6} />
      <Copos n={160} velocidad={0.4} color="#e8a070" tam={5} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("polvo", 1)) + 1} color="#ffffff" giro={-3}>
        POLVO
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={80 * pop(f, fi) + 1} color="#f2d040" giro={3}>
        finísimo
      </TextoEscena>
      <Flecha x={540} y={1100} largo={300 * pop(f, E("pasar")) + 1} giro={0} color={AZUL} />
      <TextoEscena x={540} y={1180} tam={64 * pop(f, E("azul", 2)) + 1} color={AZUL}>
        luz azul
      </TextoEscena>
    </>
  );
};

// 8. «Y esa luz azul se queda cerca del sol, mientras el rojo se reparte por el cielo.»
const Reparte: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.55, y: 0.52, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const sol = pro(0.55, 0.58, 0.3);
  const ro = E("rojo", 1);
  const rojo = suave(f, ro - 4, ro + 16);
  return (
    <>
      <Fondo nombre="noche" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 55%, rgba(200,80,40,0) 25%, rgba(200,80,40,0.5) 80%)", opacity: rojo }} />
      <SolMarte x={sol.x} y={sol.y} r={38} azul={1} />
      <TextoEscena x={sol.x} y={sol.y - 200} tam={80 * pop(f, E("cerca")) + 1} color={AZUL}>
        azul, cerca
      </TextoEscena>
      <TextoEscena x={220} y={330} tam={70 * rojo + 1} color={ROJO} giro={-8}>rojo</TextoEscena>
      <TextoEscena x={860} y={330} tam={70 * rojo + 1} color={ROJO} giro={8}>rojo</TextoEscena>
      <TextoEscena x={180} y={1100} tam={70 * pop(f, E("reparte")) + 1} color={ROJO} giro={6}>rojo</TextoEscena>
      <TextoEscena x={900} y={1100} tam={70 * pop(f, E("reparte")) + 1} color={ROJO} giro={-6}>rojo</TextoEscena>
    </>
  );
};

// 9. «Por eso, cuanto más baja el sol, más azul se ve.»
const Baja: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const ba = E("baja");
  const t = suave(f, ba - 4, dur);
  const sol = pro(0.55, 0.5 + t * 0.08, 0.3);
  return (
    <>
      <Fondo nombre="noche" encuadre={enc} />
      <SolMarte x={sol.x} y={sol.y} r={34} azul={0.5 + t * 0.6} />
      <Halo x={sol.x} y={sol.y} r={120 + t * 120} semilla={4} color="120,180,255" />
      <Flecha x={sol.x + 200} y={sol.y - 140} largo={200 * pop(f, ba) + 1} giro={180} color="#f2d040" />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("azul", 4)) + 1} color={AZUL} giro={-3}>
        ¡MÁS AZUL!
      </TextoEscena>
    </>
  );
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
      <Fondo nombre="marte" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="a10" x={540} y={880 + 312 * escala} escala={escala} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
      <Casco x={540} y={880 + 312 * escala} e={escala} />
    </>
  );
};

// 11. «Desde Marte, el sol parece un tercio más pequeño que desde aquí.»
const Tamano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const pe = E("pequeño");
  const aq = E("aquí");
  return (
    <>
      <Fondo nombre="noche" encuadre={enc} desenfoque={8} />
      <div style={{ position: "absolute", left: 300 - 150, top: 700 - 150, width: 300, height: 300, borderRadius: "50%", background: "#ffd860", border: `8px solid ${TINTA}`, transform: `scale(${pop(f, aq) + 0.001})` }} />
      <div style={{ position: "absolute", left: 780 - 100, top: 700 - 100, width: 200, height: 200, borderRadius: "50%", background: "#fffdf2", border: `8px solid ${TINTA}`, boxShadow: "0 0 80px #7ab8ff", transform: `scale(${pop(f, E("sol", 3)) + 0.001})` }} />
      <TextoEscena x={300} y={950} tam={60 * pop(f, aq) + 1}>Tierra</TextoEscena>
      <TextoEscena x={780} y={950} tam={60 * pop(f, E("sol", 3)) + 1} color={AZUL}>Marte</TextoEscena>
      <TextoEscena x={540} y={360} tam={90 * pop(f, pe) + 1} color="#f2d040" giro={-3}>
        1/3 más pequeño
      </TextoEscena>
    </>
  );
};

// 12. «Y la noche tarda en llegar: el resplandor dura hasta dos horas después de ponerse.»
const Horas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(NO.u - 0.15, NO.v, NO.d);
  const e = escalaMuneco(p, 0.38);
  const ho = E("horas");
  return (
    <>
      <Fondo nombre="noche" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("tarda")) + 1} giro={-3}>
        la noche tarda...
      </TextoEscena>
      <TextoEscena x={600} y={540} tam={140 * pop(f, ho) + 1} color="#f2d040" giro={3}>
        2 horas
      </TextoEscena>
      <Impacto x={600} y={540} t={(f - ho) / 8} tam={300} />
      <Muneco id="a12" x={p.x} y={p.y} escala={e} personaje={ASTRONAUTA} luz={LUZ_LUNA} pose={{ cara: f >= ho ? "dormido" : "normal", gota: 0, parpadeo: 6, mira: 0.5 }} />
      <Casco x={p.x} y={p.y} e={e} />
    </>
  );
};

// 13. «Es el polvo, muy alto en el cielo, que lleva la luz hacia el lado oscuro del planeta.»
const LadoOscuro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const os = E("oscuro");
  // Planeta: mitad iluminada a la izquierda, halo de polvo alrededor.
  return (
    <>
      <Fondo nombre="noche" encuadre={enc} desenfoque={10} />
      <div style={{ position: "absolute", left: 540 - 260, top: 780 - 260, width: 520, height: 520, borderRadius: "50%", boxShadow: `0 0 0 ${30 * pop(f, E("alto")) + 1}px rgba(230,150,100,0.35)` }} />
      <div style={{ position: "absolute", left: 540 - 260, top: 780 - 260, width: 520, height: 520, borderRadius: "50%", border: `8px solid ${TINTA}`, background: "linear-gradient(90deg, #d9784a 0%, #b5552e 48%, #2a1a20 52%, #1a1018 100%)" }} />
      <Flecha x={420} y={500} largo={340 * pop(f, E("lleva")) + 1} giro={70} color="#f2d040" />
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("polvo", 2)) + 1} giro={-3}>
        polvo muy alto
      </TextoEscena>
      <TextoEscena x={800} y={1120} tam={70 * pop(f, os) + 1} color={AZUL} giro={3}>
        lado oscuro
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys127",
    fondos: ["marte", "noche", "tierra"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerMarte(false), empieza: null, entrada: "nada" },
      { C: Tierra, empieza: "En la Tierra", entrada: "barrido" },
      { C: Reves, empieza: "En Marte pasa", entrada: "barrido" },
      { C: Dia, empieza: "De día", entrada: "fundido" },
      { C: Halo1, empieza: "Y cuando", entrada: "fundido" },
      { C: Curiosity, empieza: "Lo fotografió", entrada: "barrido" },
      { C: Polvo, empieza: "La culpa", entrada: "barrido" },
      { C: Reparte, empieza: "Y esa luz", entrada: "fundido" },
      { C: Baja, empieza: "Por eso", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Tamano, empieza: "Desde Marte", entrada: "barrido" },
      { C: Horas, empieza: "Y la noche", entrada: "fundido" },
      { C: LadoOscuro, empieza: "Es el polvo", entrada: "barrido" },
      { C: hacerMarte(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "revés" },
      { archivo: "ding.wav", en: "halo" },
      { archivo: "pop.wav", en: "fotografió" },
      { archivo: "golpe.wav", en: "fino" },
      { archivo: "whoosh.wav", en: "reparte" },
      { archivo: "ding.wav", en: "más azul" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "pequeño" },
      { archivo: "tictac.wav", en: "noche", vol: 0.5, corta: 30 },
      { archivo: "impacto.wav", en: "horas" },
    ],
  },
  ASTRONAUTA,
  { bucle: "la próxima" },
);
