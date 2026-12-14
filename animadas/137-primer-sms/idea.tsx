// Short 137 · El primer SMS (3/12/1992) decía «Merry Christmas» (Reuters/Euronews 2021; Aguttes; LA Times 2009).
// Fondos: fiesta, oficina, bonn, subasta. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const JARVIS: Personaje = { ropa: "#2e3a5a", ropaOscura: "#222c46", botones: "#c8c8c8", bufanda: "#c8324a", sombrero: "ninguno", pelo: "#5a3a22", zapatos: "#1a1a1a", fijo: true };
const NEIL: Personaje = { ropa: "#5a8a5a", ropaOscura: "#467046", botones: null, rayas: "#467046", sombrero: "ninguno", pelo: "#2a1a10", zapatos: "#2a2a2a", fijo: true };
const HILLEBRAND: Personaje = { ropa: "#8a6a4a", ropaOscura: "#6e553a", botones: "#3a2a1a", sombrero: "ninguno", pelo: "#9a9a9a", bigote: "#9a9a9a", zapatos: "#2a1a10", fijo: true };
const SUBASTADOR: Personaje = { ropa: "#1e1e24", ropaOscura: "#121216", botones: "#d8b04a", sombrero: "ninguno", pelo: "#b8b8b8", zapatos: "#111", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const FI = { u: 0.5, v: 0.93, d: 0.78 };
const OF = { u: 0.5, v: 0.93, d: 0.82 };
const BN = { u: 0.5, v: 0.95, d: 0.62 };
const SU = { u: 0.5, v: 0.93, d: 0.73 };

/** Móvil «ladrillo» de 1992 (centro en x,y). texto en la pantalla; teclas = false lo deja sin teclado. */
const Movil: React.FC<{ x: number; y: number; s: number; texto?: string; letras?: number; teclas?: boolean; giro?: number }> = ({ x, y, s, texto = "", letras, teclas = true, giro = 0 }) => {
  const vis = letras === undefined ? texto : texto.slice(0, Math.max(0, Math.floor(letras)));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})` }}>
      <div style={{ position: "absolute", left: 60, top: -120, width: 26, height: 110, background: "#2a2a30", border: `6px solid ${TINTA}`, borderRadius: 8 }} />
      <div style={{ width: 230, height: 520, background: "#3a3a44", border: `8px solid ${TINTA}`, borderRadius: 30, position: "relative" }}>
        <div style={{ position: "absolute", left: 22, top: 40, width: 170, height: 130, background: "#9ac87a", border: `6px solid ${TINTA}`, borderRadius: 8, fontFamily: "Montserrat", fontWeight: 900, fontSize: 21, color: "#1a2a10", padding: 8, lineHeight: 1.1, boxSizing: "border-box", wordBreak: "normal" }}>
          {vis}
        </div>
        {teclas &&
          [...Array(12)].map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 30 + (i % 3) * 60, top: 200 + Math.floor(i / 3) * 70, width: 44, height: 44, background: "#d8d8de", border: `5px solid ${TINTA}`, borderRadius: 10 }} />
          ))}
      </div>
    </div>
  );
};

/** Ordenador CRT con texto en pantalla. */
const Ordenador: React.FC<{ x: number; y: number; s: number; texto: string; letras: number }> = ({ x, y, s, texto, letras }) => {
  const f = useCurrentFrame();
  const vis = texto.slice(0, Math.max(0, Math.floor(letras)));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s + 0.001})` }}>
      <div style={{ width: 420, height: 330, background: "#d8d0b8", border: `8px solid ${TINTA}`, borderRadius: 24, position: "relative" }}>
        <div style={{ position: "absolute", left: 30, top: 28, width: 344, height: 240, background: "#10201a", border: `6px solid ${TINTA}`, borderRadius: 14, fontFamily: "monospace", fontWeight: 900, fontSize: 40, color: "#5aff8a", padding: 16, boxSizing: "border-box" }}>
          {vis}
          {f % 20 < 10 ? "_" : ""}
        </div>
      </div>
      <div style={{ width: 160, height: 50, margin: "0 auto", background: "#c8c0a8", border: `8px solid ${TINTA}`, borderTop: "none" }} />
    </div>
  );
};

/** Máquina de escribir. */
const Maquina: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <rect x={-110} y={-230 - (f % 30 < 15 ? 4 : 0)} width={220} height={150} fill="#f6ecd0" strokeWidth={6} />
        <rect x={-200} y={-110} width={400} height={50} rx={20} fill="#2a2a30" />
        <path d="M -220 -60 L 220 -60 L 250 80 L -250 80 Z" fill="#3a4a3a" />
        {[...Array(18)].map((_, i) => (
          <circle key={i} cx={-170 + (i % 9) * 42 + (i >= 9 ? 20 : 0)} cy={i >= 9 ? 45 : 0} r={14} fill={(f >> 2) % 18 === i ? "#f2d040" : "#e8e8e8"} strokeWidth={5} />
        ))}
      </g>
    </svg>
  );
};

/** Postal. */
const Postal: React.FC<{ x: number; y: number; s: number; giro: number }> = ({ x, y, s, giro }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={6}>
      <rect x={-110} y={-70} width={220} height={140} rx={6} fill="#f6ecd0" />
      <line x1={0} y1={-55} x2={0} y2={55} strokeWidth={4} />
      <rect x={60} y={-55} width={36} height={44} fill={ROJO} strokeWidth={4} />
      {[-30, -5, 20, 45].map((y) => <line key={y} x1={-95} y1={y} x2={-15} y2={y} strokeWidth={4} />)}
    </g>
  </svg>
);

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

// 1 y 12. Gancho y bucle: Jarvis en la fiesta de Navidad con el móvil.
const hacerFiesta = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(FI.u - 0.14, FI.v, FI.d);
    const e = escalaMuneco(p, 0.4);
    return (
      <>
        <Fondo nombre="fiesta" encuadre={enc} />
        <Movil x={p.x + e * 235} y={p.y - e * 300} s={e * 0.7} texto="MERRY CHRISTMAS" />
        <Muneco id="s1" x={p.x} y={p.y} escala={e} personaje={JARVIS} luz={LUZ_INTERIOR} pose={{ cara: "susto", manoB: { x: 200, y: -250 }, mira: 0.8, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Fue el 3 de diciembre de 1992, en Inglaterra.»
const Fecha: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.15 });
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Copos n={50} velocidad={1} color="#ffffff" tam={6} />
      <Cartel x={540} y={480} s={pop(f, E("diciembre")) * 1.2} fondo="#ffffff" tam={80} giro={-4}>
        3 DIC
      </Cartel>
      <TextoEscena x={540} y={700} tam={150 * pop(f, E("dos")) + 1} color={ROJO} giro={3}>
        1992
      </TextoEscena>
      <TextoEscena x={540} y={880} tam={90 * pop(f, E("Inglaterra")) + 1} color="#f2d040" giro={-3}>
        Inglaterra
      </TextoEscena>
    </>
  );
};

// 3. «Un ingeniero de 22 años, Neil Papworth, lo escribió desde un ordenador.»
const Neil: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u - 0.15, OF.v, OF.d);
  const e = escalaMuneco(p, 0.36);
  const or = E("ordenador");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("Neil"))} tam={62}>
        Neil Papworth
      </Cartel>
      <TextoEscena x={540} y={470} tam={90 * pop(f, E("veintidós")) + 1} color="#f2d040" giro={3}>
        22 años
      </TextoEscena>
      <Ordenador x={760} y={860} s={pop(f, E("escribió")) * 0.8} texto="MERRY CHRISTMAS" letras={(f - or) * 0.6} />
      <Muneco id="s3" x={p.x} y={p.y} escala={e} personaje={NEIL} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 190, y: -170 + (f % 8 < 4 ? 0 : 10) }, mira: 0.8, parpadeo: 7 }} />
    </>
  );
};

// 4. «Porque los móviles de entonces no tenían teclado para escribir mensajes.»
const SinTeclado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const te = E("teclado");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={8} />
      <Movil x={540} y={880} s={1.3} teclas={f < te} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("móviles")) + 1} color="#f2d040" giro={-3}>
        móviles de 1992
      </TextoEscena>
      <Cartel x={540} y={510} s={pop(f, te)} fondo={ROJO} color="#ffffff" tam={60} giro={3}>
        ¿TECLADO? NO
      </Cartel>
    </>
  );
};

// 5. «Lo recibió Richard Jarvis, un directivo de Vodafone, en plena fiesta de Navidad de la empresa.»
const Fiesta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(FI.u, FI.v, FI.d);
  const e = escalaMuneco(p, 0.3);
  const fi = E("fiesta");
  return (
    <>
      <Fondo nombre="fiesta" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("Richard"))} tam={62}>
        Richard Jarvis
      </Cartel>
      <TextoEscena x={540} y={470} tam={90 * pop(f, fi) + 1} color="#f2d040" giro={3}>
        ¡fiesta!
      </TextoEscena>
      {f >= fi && <Copos n={70} velocidad={2} color="#f2d040" tam={10} />}
      <Muneco id="s5a" x={p.x - e * 165} y={p.y} escala={e} personaje={{ ...NEIL, ropa: "#a03a3a", ropaOscura: "#802e2e", rayas: null, pelo: "#c8a060", moño: true }} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: { x: -150, y: -330 }, mira: 0.6, parpadeo: 5 }} />
      <Muneco id="s5b" x={p.x + e * 150} y={p.y} escala={e} personaje={JARVIS} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 160, y: -250 }, enMano: <rect x={-25} y={-60} width={50} height={110} rx={8} fill="#3a3a44" stroke={TINTA} strokeWidth={6} />, mira: -0.5, parpadeo: 9 }} />
    </>
  );
};

// 6. «El mensaje, en inglés, decía «Merry Christmas»: solo 15 caracteres.»
const Texto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const me = E("Merry");
  const qu = E("quince");
  return (
    <>
      <Fondo nombre="fiesta" encuadre={enc} desenfoque={9} />
      <Halo x={540} y={800} r={300} semilla={4} />
      <Movil x={540} y={880} s={1.5} texto="MERRY CHRISTMAS" letras={(f - me) * 0.8} />
      <TextoEscena x={540} y={330} tam={130 * pop(f, qu) + 1} color={ROJO} giro={-3}>
        15
      </TextoEscena>
      <TextoEscena x={540} y={480} tam={70 * pop(f, E("caracteres")) + 1} color="#ffffff" giro={3}>
        caracteres
      </TextoEscena>
    </>
  );
};

// 7. «Y Jarvis no pudo contestar, porque su móvil solo podía recibir.»
const Contestar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(FI.u - 0.1, FI.v, FI.d);
  const e = escalaMuneco(p, 0.38);
  return (
    <>
      <Fondo nombre="fiesta" encuadre={enc} />
      <TextoEscena x={540} y={320} tam={90 * pop(f, E("contestar")) + 1} color={ROJO} giro={-3}>
        ¿responder?
      </TextoEscena>
      <Cartel x={540} y={500} s={pop(f, E("recibir"))} tam={56} giro={3}>
        solo recibir
      </Cartel>
      <Muneco id="s7" x={p.x} y={p.y} escala={e} personaje={JARVIS} luz={LUZ_INTERIOR} pose={{ cara: "triste", manoB: { x: 180, y: -250 }, enMano: <rect x={-25} y={-60} width={50} height={110} rx={8} fill="#3a3a44" stroke={TINTA} strokeWidth={6} />, gota: suave(f, E("recibir"), E("recibir") + 15), mira: 0.6, parpadeo: 6 }} />
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano de Jarvis.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="fiesta" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="s8" x={540} y={880 + 312 * escala} escala={escala} personaje={JARVIS} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9. «El límite de 160 caracteres lo decidió un alemán, Friedhelm Hillebrand, con una máquina de escribir.»
const Hillebrand: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BN.u - 0.15, BN.v, BN.d);
  const e = escalaMuneco(p, 0.36);
  return (
    <>
      <Fondo nombre="bonn" encuadre={enc} />
      <TextoEscena x={540} y={300} tam={170 * pop(f, E("ciento")) + 1} color={ROJO} giro={-3}>
        160
      </TextoEscena>
      <Cartel x={540} y={490} s={pop(f, E("Friedhelm"))} tam={52} giro={3}>
        Friedhelm Hillebrand
      </Cartel>
      <Maquina x={770} y={1080} s={pop(f, E("máquina")) * 0.75} />
      <Muneco id="s9" x={p.x} y={p.y} escala={e} personaje={HILLEBRAND} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 190, y: -170 }, mira: 0.7, parpadeo: 8 }} />
    </>
  );
};

// 10. «Tecleaba frases y contaba letras: casi nunca pasaban de 160, como las postales.»
const Postales: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const co = E("contaba");
  const po = E("postales");
  const cuenta = Math.min(160, Math.round(Math.max(0, f - co) * 2.2));
  return (
    <>
      <Fondo nombre="bonn" encuadre={enc} desenfoque={8} />
      <Maquina x={540} y={1150} s={1} />
      <Cartel x={540} y={330} s={pop(f, co)} fondo="#10201a" color="#5aff8a" tam={80}>
        {cuenta} / 160
      </Cartel>
      {[0, 1, 2, 3, 4].map((i) => (
        <Postal key={i} x={220 + i * 160} y={620 + (i % 2) * 90} s={pop(f, po + i * 3) * 0.9} giro={(i - 2) * 8} />
      ))}
      <TextoEscena x={540} y={830} tam={80 * pop(f, po) + 1} color="#f2d040" giro={-3}>
        postales
      </TextoEscena>
    </>
  );
};

// 11. «Y en 2021, aquel primer mensaje se subastó en París por 107.000 euros, para ayudar a refugiados.»
const Subasta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(SU.u - 0.15, SU.v, SU.d);
  const e = escalaMuneco(p, 0.36);
  const eu = E("euros");
  const ma = f >= eu && f < eu + 8;
  return (
    <>
      <Fondo nombre="subasta" encuadre={enc} />
      <TextoEscena x={540} y={280} tam={90 * pop(f, E("veintiuno")) + 1} color="#f2d040" giro={-3}>
        2021 · París
      </TextoEscena>
      <Cartel x={540} y={450} s={pop(f, eu) * 1.1} fondo={ROJO} color="#ffffff" tam={80} giro={3}>
        107.000 €
      </Cartel>
      <Impacto x={540} y={450} t={(f - eu) / 8} tam={300} />
      <TextoEscena x={540} y={620} tam={60 * pop(f, E("refugiados")) + 1} color="#ffffff">
        para refugiados
      </TextoEscena>
      <Movil x={p.x + e * 230} y={p.y - e * 230} s={e * 0.5} texto="MERRY CHRISTMAS" />
      <Muneco id="s11" x={p.x} y={p.y} escala={e} personaje={SUBASTADOR} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoA: { x: -150, y: ma ? -250 : -380 }, enMano: null, mira: 0.6, parpadeo: 7 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys137",
    fondos: ["fiesta", "oficina", "bonn", "subasta"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerFiesta(false), empieza: null, entrada: "nada" },
      { C: Fecha, empieza: "Fue el", entrada: "barrido" },
      { C: Neil, empieza: "Un ingeniero", entrada: "barrido" },
      { C: SinTeclado, empieza: "Porque", entrada: "fundido" },
      { C: Fiesta, empieza: "Lo recibió", entrada: "barrido" },
      { C: Texto, empieza: "El mensaje", entrada: "barrido" },
      { C: Contestar, empieza: "Y Jarvis", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Hillebrand, empieza: "El límite", entrada: "barrido" },
      { C: Postales, empieza: "Tecleaba", entrada: "fundido" },
      { C: Subasta, empieza: "Y en dos", entrada: "barrido" },
      { C: hacerFiesta(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "diciembre" },
      { archivo: "pop.wav", en: "Neil" },
      { archivo: "golpe.wav", en: "teclado" },
      { archivo: "aplausos.wav", en: "fiesta", vol: 0.35, corta: 40 },
      { archivo: "ding.wav", en: "quince" },
      { archivo: "tok.wav", en: "recibir" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "Friedhelm" },
      { archivo: "tictac.wav", en: "contaba", vol: 0.5, corta: 40 },
      { archivo: "golpe.wav", en: "euros" },
      { archivo: "monedas.wav", en: "refugiados" },
    ],
  },
  JARVIS,
  { bucle: "la próxima" },
);
