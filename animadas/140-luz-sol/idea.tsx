// Short 140 · La luz del Sol empezó su viaje hace miles de años (NASA GSFC SVS «Journey of Light»; Mitalas y Sills 1992).
// Fondos: campo (prado soleado), espacio, nucleo (interior del Sol), prehistoria (tundra con mamuts). GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const CHICA: Personaje = { ropa: "#e8a23a", ropaOscura: "#c8862a", botones: "#ffffff", sombrero: "ninguno", pelo: "#5a3a22", moño: true, vestido: "#3a7ab8", zapatos: "#2a2a2a" };
const ASTRONAUTA: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d0d4da", botones: ROJO, sombrero: "gorro", colorSombrero: "#f2f2f2", pelo: "#3a2a1a", zapatos: "#8a8a8a", fijo: true };
const CAVERNICOLA: Personaje = { ropa: "#8a5a32", ropaOscura: "#6e4626", botones: null, sombrero: "ninguno", pelo: "#3a2414", bigote: "#3a2414", zapatos: "#6e4626", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

const CP = { u: 0.5, v: 0.93, d: 0.83 };
const ES = { u: 0.5, v: 0.93, d: 0.76 };
const PR = { u: 0.42, v: 0.93, d: 0.78 };

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Camino en zigzag de la luz (paseo aleatorio) que se va dibujando, con un puntito de luz en la punta. */
const PUNTOS = (() => {
  let x = 0, y = 0, s = 7;
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const out: [number, number][] = [[0, 0]];
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2; x += Math.cos(a) * 120; y += Math.sin(a) * 120 - 6; x = Math.max(-380, Math.min(380, x)); y = Math.max(-420, Math.min(420, y)); out.push([x, y]); }
  return out;
})();
const Zigzag: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const f = useCurrentFrame();
  const n = Math.max(1, Math.floor(t * (PUNTOS.length - 1)));
  const pts = PUNTOS.slice(0, n + 1);
  const [px, py] = pts[pts.length - 1];
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <polyline points={pts.map(([a, b]) => `${a},${b}`).join(" ")} fill="none" stroke="#fff6c0" strokeWidth={14} strokeLinejoin="round" opacity={0.9} />
      <circle cx={px} cy={py} r={30 + Math.sin(f * 0.6) * 5} fill="#fff8a0" stroke={TINTA} strokeWidth={6} />
    </svg>
  );
};

/** Pirámides dibujadas. */
const Piramides: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -300 0 L -150 -200 L 0 0 Z" fill="#e2b864" />
      <path d="M -60 0 L 120 -250 L 300 0 Z" fill="#f0c874" />
      <path d="M 120 -250 L 160 0" fill="none" strokeWidth={4} />
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: la chica tomando el sol en el prado.
const hacerCampo = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(CP.u, CP.v, CP.d);
    const e = escalaMuneco(p, 0.34);
    return (
      <>
        <Fondo nombre="campo" encuadre={enc} bloom={0.8} />
        <Muneco id="s1" x={p.x} y={p.y} escala={e} personaje={CHICA} luz={LUZ_ATARDECER} pose={{ cara: "chulo", manoB: { x: 130, y: -420 }, mira: 0.5, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Del Sol a la Tierra, la luz tarda solo ocho minutos.»
const Ocho: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(ES.u, ES.v, ES.d);
  const e = escalaMuneco(p, 0.3);
  const oc = E("ocho");
  const rayo = suave(f, E("luz", 1), oc, lineal);
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <circle cx={200} cy={300} r={110} fill="#ffd040" stroke={TINTA} strokeWidth={8} />
        <circle cx={880} cy={620} r={60} fill="#3a8ad8" stroke={TINTA} strokeWidth={8} />
        <line x1={290} y1={350} x2={290 + 530 * rayo} y2={350 + 230 * rayo} stroke="#fff6a0" strokeWidth={16} strokeLinecap="round" />
      </svg>
      <TextoEscena x={540} y={840} tam={130 * pop(f, oc) + 1} color="#f2d040" giro={-3}>
        8 minutos
      </TextoEscena>
      <Muneco id="s2" x={p.x + 200} y={p.y} escala={e} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: "chulo", manoA: { x: -150, y: -400 }, mira: -0.5, parpadeo: 6 }} />
    </>
  );
};

// 3. «Antes, tiene que salir del propio Sol.»
const Antes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.3 });
  const sa = E("salir");
  return (
    <>
      <Fondo nombre="nucleo" encuadre={enc} bloom={0.9} />
      <Cartel x={540} y={330} s={pop(f, sa)} fondo={ROJO} color="#ffffff" tam={58} giro={-3}>
        1.º: SALIR DEL SOL
      </Cartel>
      <LineasVelocidad cx={540} cy={800} t={(f - sa) / 12} />
    </>
  );
};

// 4. «La energía nace en el núcleo, a quince millones de grados.»
const Nucleo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const qu = E("quince");
  const lat = 1 + Math.sin(f * 0.3) * 0.06;
  return (
    <>
      <Fondo nombre="nucleo" encuadre={enc} bloom={1} />
      <Halo x={540} y={800} r={260 * lat * suave(f, E("núcleo") - 4, E("núcleo") + 8) + 1} semilla={3} color="255,230,120" />
      <Cartel x={540} y={330} s={pop(f, E("núcleo"))} tam={58}>
        NÚCLEO
      </Cartel>
      <TextoEscena x={540} y={520} tam={110 * pop(f, qu) + 1} color="#ffffff" giro={3}>
        15.000.000 °C
      </TextoEscena>
      <Impacto x={540} y={520} t={(f - qu) / 8} tam={300} />
    </>
  );
};

// 5. «Y el interior es tan denso que la luz no puede ir recta.»
const Denso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const de = E("denso");
  const k = pop(f, de);
  return (
    <>
      <Fondo nombre="nucleo" encuadre={enc} desenfoque={6} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        {Array.from({ length: 70 }).map((_, i) => {
          const x = 120 + (i % 7) * 140 + ((Math.floor(i / 7) % 2) * 70);
          const y = 420 + Math.floor(i / 7) * 90;
          return <circle key={i} cx={x + Math.sin(f * 0.2 + i) * 6} cy={y} r={22 * k + 0.1} fill="#ffb040" stroke={TINTA} strokeWidth={5} />;
        })}
      </svg>
      <Cartel x={540} y={290} s={pop(f, E("recta"))} fondo={ROJO} color="#ffffff" tam={56} giro={-3}>
        ¡NO PUEDE IR RECTA!
      </Cartel>
    </>
  );
};

// 6 y 7. «Choca, se absorbe y se vuelve a emitir…» y «Da muchísimos pasos… y casi no avanza.»
const Choca: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="nucleo" encuadre={enc} desenfoque={8} />
      <Zigzag x={660} y={760} t={suave(f, 0, dur, lineal) * 0.5} />
      <TextoEscena x={540} y={260} tam={70 * pop(f, E("borracho")) + 1} color="#ffffff" giro={-3}>
        ¡como un borracho!
      </TextoEscena>
    </>
  );
};
const Pasos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="nucleo" encuadre={enc} desenfoque={8} />
      <Zigzag x={660} y={760} t={0.5 + suave(f, 0, dur, lineal) * 0.5} />
      <Cartel x={540} y={260} s={pop(f, E("avanza"))} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        casi no avanza
      </Cartel>
    </>
  );
};

// 8. «Según la NASA, ese viaje hasta la superficie dura unos cuarenta mil años.»
const Nasa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(ES.u, ES.v, ES.d);
  const e = escalaMuneco(p, 0.32);
  const cu = E("cuarenta");
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Cartel x={540} y={290} s={pop(f, E("NASA"))} fondo="#1a3a8a" color="#ffffff" tam={60}>
        NASA
      </Cartel>
      <TextoEscena x={540} y={490} tam={130 * pop(f, cu) + 1} color="#f2d040" giro={-3}>
        ~40.000 años
      </TextoEscena>
      <Impacto x={540} y={490} t={(f - cu) / 8} tam={300} />
      <Muneco id="s8" x={p.x} y={p.y} escala={e} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: f >= cu ? "susto" : "normal", salto: f >= cu ? Math.max(0, 1 - (f - cu) / 6) : 0, mira: 0, parpadeo: 7 }} />
    </>
  );
};

// 9. «Y algunos cálculos hablan de más de cien mil.»
const Cien: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(ES.u, ES.v, ES.d);
  const e = escalaMuneco(p, 0.32);
  const ci = E("cien");
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <TextoEscena x={540} y={400} tam={140 * pop(f, ci) + 1} color={ROJO} giro={3}>
        +100.000
      </TextoEscena>
      <Muneco id="s9" x={p.x} y={p.y} escala={e} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: "triste", gota: suave(f, ci, ci + 12), mira: 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano de la chica.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="campo" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="s10" x={540} y={880 + 312 * escala} escala={escala} personaje={CHICA} luz={LUZ_ATARDECER} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «La luz que te calienta hoy empezó su viaje antes de las pirámides.»
const Piramide: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CP.u, CP.v, CP.d);
  const e = escalaMuneco(p, 0.3);
  const pi = E("pirámides");
  return (
    <>
      <Fondo nombre="campo" encuadre={enc} />
      <Piramides x={540} y={620} s={pop(f, pi)} />
      <Cartel x={540} y={300} s={pop(f, pi - 6)} fondo={ROJO} color="#ffffff" tam={54} giro={-3}>
        ANTES DE LAS PIRÁMIDES
      </Cartel>
      <Muneco id="s11" x={p.x - 200} y={p.y} escala={e} personaje={CHICA} luz={LUZ_ATARDECER} pose={{ cara: f >= pi ? "susto" : "normal", mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 12. «Cuando salió del núcleo, aún había mamuts en la Tierra.»
const Mamuts: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PR.u, PR.v, PR.d);
  const e = escalaMuneco(p, 0.3);
  const ma = E("mamuts");
  return (
    <>
      <Fondo nombre="prehistoria" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, ma)} tam={60} giro={3}>
        ¡MAMUTS!
      </Cartel>
      <Muneco id="s12" x={p.x - 120} y={p.y} escala={e} personaje={CAVERNICOLA} luz={LUZ_DIA} pose={{ cara: "feliz", manoB: { x: 170, y: -330 }, mira: 0.6, parpadeo: 8 }} />
    </>
  );
};

// 13. «En realidad no es la misma luz: es energía que pasa de átomo en átomo.»
const Atomos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const at = E("átomo");
  const t = suave(f, at, dur, lineal);
  const xs = [180, 360, 540, 720, 900];
  const activo = Math.min(4, Math.floor(t * 5));
  return (
    <>
      <Fondo nombre="nucleo" encuadre={enc} desenfoque={8} />
      <Cartel x={540} y={300} s={pop(f, E("misma"))} fondo={ROJO} color="#ffffff" tam={50} giro={-3}>
        no es la misma luz
      </Cartel>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        {xs.map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={700} r={55} fill={f >= at && i === activo ? "#fff8a0" : "#ffb040"} stroke={TINTA} strokeWidth={7} />
            {i < 4 && <path d={`M ${x + 62} 700 L ${x + 118} 700`} stroke="#ffffff" strokeWidth={8} opacity={pop(f, at + i * 6)} />}
          </g>
        ))}
      </svg>
      <TextoEscena x={540} y={880} tam={70 * pop(f, at) + 1} color="#f2d040" giro={3}>
        de átomo en átomo
      </TextoEscena>
    </>
  );
};

// 14. «Y solo los últimos ocho minutos viaja a toda velocidad.»
const Rapido: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.15 });
  const ve = E("velocidad");
  const oc = E("ocho", 1);
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <LineasVelocidad cx={540} cy={640} t={(f - ve) / 12} />
      <TextoEscena x={540} y={400} tam={130 * pop(f, oc) + 1} color="#f2d040" giro={-3}>
        8 min
      </TextoEscena>
      <Cartel x={540} y={600} s={pop(f, ve)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡A TODA VELOCIDAD!
      </Cartel>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys140",
    fondos: ["campo", "espacio", "nucleo", "prehistoria"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerCampo(false), empieza: null, entrada: "nada" },
      { C: Ocho, empieza: "Del Sol", entrada: "barrido" },
      { C: Antes, empieza: "Antes", entrada: "barrido" },
      { C: Nucleo, empieza: "La energía", entrada: "fundido" },
      { C: Denso, empieza: "Y el interior", entrada: "barrido" },
      { C: Choca, empieza: "Choca", entrada: "barrido" },
      { C: Pasos, empieza: "Da muchísimos", entrada: "fundido" },
      { C: Nasa, empieza: "Según", entrada: "barrido" },
      { C: Cien, empieza: "Y algunos", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Piramide, empieza: "La luz que", entrada: "barrido" },
      { C: Mamuts, empieza: "Cuando", entrada: "barrido" },
      { C: Atomos, empieza: "En realidad", entrada: "barrido" },
      { C: Rapido, empieza: "Y solo", entrada: "barrido" },
      { C: hacerCampo(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "Tierra" },
      { archivo: "ding.wav", en: "ocho" },
      { archivo: "pop.wav", en: "salir" },
      { archivo: "impacto.wav", en: "quince" },
      { archivo: "golpe.wav", en: "recta" },
      { archivo: "tok.wav", en: "absorbe" },
      { archivo: "tok.wav", en: "emitir" },
      { archivo: "pop.wav", en: "avanza" },
      { archivo: "impacto.wav", en: "cuarenta" },
      { archivo: "golpe.wav", en: "cien" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "pirámides" },
      { archivo: "pop.wav", en: "mamuts" },
      { archivo: "ding.wav", en: "átomo" },
      { archivo: "whoosh.wav", en: "velocidad" },
    ],
  },
  CHICA,
  { bucle: "la próxima" },
);
