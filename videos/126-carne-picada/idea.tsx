// Short 126 · Operación Mincemeat (1943): el «mayor William Martin», un oficial que nunca existió, engañó a Hitler.
// Fondos: costa (Huelva), oficina (Londres), mar (noche), cementerio. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
// Sin símbolos nazis ni enemigos en pantalla; el cuerpo no se muestra: solo el maletín y los objetos del engaño. Tono serio.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Impacto, LineasVelocidad, Niebla, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ESPIA: Personaje = { ropa: "#b89a6a", ropaOscura: "#977c52", botones: "#3a2a1a", sombrero: "bombin", colorSombrero: "#2c2a30", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#2a1a10", fijo: true };
const OFICIAL: Personaje = { ropa: "#8a7a4a", ropaOscura: "#6e613a", botones: "#d0b060", sombrero: "gorra", colorSombrero: "#6e613a", pelo: "#6a4a2a", zapatos: "#2a1a10", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const CO = { u: 0.72, v: 0.9, d: 0.8 };
const OF = { u: 0.5, v: 0.93, d: 0.7 };
const CE = { u: 0.5, v: 0.92, d: 0.85 };

/** Maletín (asa arriba; centro en x,y). */
const Maletin: React.FC<{ x: number; y: number; k: number; abierto?: number }> = ({ x, y, k, abierto = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -40 -95 L -40 -125 L 40 -125 L 40 -95" fill="none" strokeWidth={12} />
      {abierto > 0 && <rect x={-120 + 10} y={-95 - 90 * abierto} width={220} height={110} fill="#f6ecd0" strokeWidth={6} />}
      <rect x={-140} y={-95} width={280} height={180} rx={18} fill="#5a3a22" />
      <line x1={-140} y1={-40} x2={140} y2={-40} strokeWidth={6} />
      <rect x={-22} y={-52} width={44} height={26} rx={5} fill="#d8b04a" strokeWidth={5} />
    </g>
  </svg>
);

/** Submarino visto de lado (centro de la línea del agua en x,y). */
const Submarino: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -300 0 C -280 -60 260 -60 310 0 Z" fill="#2e3440" />
      <path d="M -60 -45 L -40 -140 L 60 -140 L 80 -45 Z" fill="#3b4250" />
      <line x1={20} y1={-140} x2={20} y2={-210} strokeWidth={10} />
    </g>
  </svg>
);

/** Carta (sobre con corazón o papel). */
const Carta: React.FC<{ x: number; y: number; s: number; giro?: number; corazon?: boolean }> = ({ x, y, s, giro = 0, corazon }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <rect x={-110} y={-75} width={220} height={150} rx={8} fill="#f6ecd0" />
      <path d="M -110 -75 L 0 10 L 110 -75" fill="none" />
      {corazon && <path d="M 0 52 C -40 20 -40 -10 -18 -10 C -6 -10 0 0 0 6 C 0 0 6 -10 18 -10 C 40 -10 40 20 0 52 Z" fill={ROJO} strokeWidth={5} />}
    </g>
  </svg>
);

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: el espía en la playa de Huelva con el maletín.
const hacerCosta = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.56 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(CO.u, CO.v, CO.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="costa" encuadre={enc} />
        <Maletin x={p.x - e * 250} y={p.y - e * 60} k={e * 0.7} />
        <Muneco id="m1" x={p.x} y={p.y} escala={e} personaje={ESPIA} luz={LUZ_DIA} pose={{ cara: "chulo", manoA: { x: -170, y: -200 }, mira: -0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En mil novecientos cuarenta y tres, los aliados querían invadir Sicilia.»
const Sicilia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u - 0.18, OF.v, OF.d);
  const e = escalaMuneco(p, 0.37);
  const si = E("Sicilia");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={150 * pop(f, E("novecientos")) + 1} color="#f2d040" giro={-3}>
        1943
      </TextoEscena>
      <Cartel x={600} y={560} s={pop(f, si)} fondo={ROJO} color="#ffffff" tam={80} giro={3}>
        SICILIA
      </Cartel>
      <Muneco id="m2" x={p.x} y={p.y} escala={e} personaje={OFICIAL} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 190, y: -420 }, mira: 0.7, parpadeo: 5 }} />
    </>
  );
};

// 3. «Era tan evidente que los alemanes lo esperaban.»
const Evidente: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u + 0.12, OF.v, OF.d);
  const e = escalaMuneco(p, 0.37);
  const es = E("esperaban");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={84 * pop(f, E("evidente")) + 1} color={ROJO} giro={-3}>
        ¡DEMASIADO OBVIO!
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={70 * pop(f, es) + 1} giro={3}>
        los esperaban
      </TextoEscena>
      <Muneco id="m3" x={p.x} y={p.y} escala={e} personaje={OFICIAL} luz={LUZ_INTERIOR} pose={{ cara: f >= es ? "triste" : "normal", gota: suave(f, es - 6, es + 10), manoA: { x: -30, y: -330 }, parpadeo: 9 }} />
    </>
  );
};

// 4. «Así que los espías británicos inventaron a un oficial falso: el mayor William Martin.»
const Inventan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u - 0.15, OF.v, OF.d);
  const e = escalaMuneco(p, 0.37);
  const wi = E("William");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Muneco id="m4" x={p.x} y={p.y} escala={e} personaje={ESPIA} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -300 }, mira: 0.6, parpadeo: 4 }} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("falso")) + 1} color="#f2d040" giro={-3}>
        oficial FALSO
      </TextoEscena>
      <Cartel x={600} y={540} s={pop(f, wi)} tam={56} giro={3}>
        Mayor<br />William Martin
      </Cartel>
    </>
  );
};

// 5. «Le dieron cartas de una novia inventada y entradas de teatro.»
const Novia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.58, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.12 });
  const no = E("novia");
  const te = E("teatro");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={6} />
      <Carta x={380} y={560} s={pop(f, E("cartas")) * 1.4} giro={-8} corazon />
      <TextoEscena x={380} y={340} tam={80 * pop(f, no) + 1} color={ROJO} giro={-3}>
        «Pam»
      </TextoEscena>
      <Cartel x={720} y={860} s={pop(f, te)} fondo="#e8c860" tam={58} giro={6}>
        TEATRO<br />ENTRADA
      </Cartel>
      <Impacto x={720} y={860} t={(f - te) / 8} tam={240} />
    </>
  );
};

// 6. «Y en su maletín, cartas secretas: el ataque sería en Grecia y Cerdeña.»
const Secretas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ma = E("maletín");
  const se = E("secretas");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={8} />
      <Maletin x={540} y={1000} k={1.6 * pop(f, ma)} abierto={suave(f, se - 4, se + 10)} />
      <Cartel x={540} y={330} s={pop(f, se)} fondo={ROJO} color="#ffffff" tam={66}>
        TOP SECRET
      </Cartel>
      <TextoEscena x={340} y={540} tam={90 * pop(f, E("Grecia")) + 1} color="#f2d040" giro={-4}>
        Grecia
      </TextoEscena>
      <TextoEscena x={740} y={560} tam={90 * pop(f, E("Cerdeña")) + 1} color="#f2d040" giro={4}>
        Cerdeña
      </TextoEscena>
    </>
  );
};

// 7. «El treinta de abril, un submarino lo dejó flotando frente a Huelva.»
const Noche: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const su = E("submarino");
  const sube = suave(f, su - 4, su + 16, Easing.out(Easing.cubic));
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
        <Submarino x={560} y={960 + (1 - sube) * 140} k={1.1} />
      </div>
      <Niebla y={980} opacidad={0.35} color="150,170,210" />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("treinta")) + 1} color="#f2d040" giro={-3}>
        30 de abril
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, E("Huelva"))} fondo={ROJO} color="#ffffff" tam={70} giro={3}>
        HUELVA
      </Cartel>
    </>
  );
};

// 8. «Los espías alemanes fotografiaron las cartas.» Flash de cámara sobre las cartas.
const Fotos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const fo = E("fotografiaron");
  const flash = Math.max(0, 1 - Math.abs(f - fo) / 5) + Math.max(0, 1 - Math.abs(f - fo - 16) / 5);
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={6} />
      <Carta x={420} y={800} s={1.5} giro={-6} />
      <Carta x={680} y={860} s={1.5} giro={8} />
      <TextoEscena x={540} y={340} tam={110 * pop(f, fo) + 1} color="#f2d040" giro={-3}>
        ¡CLIC!
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={64 * pop(f, E("cartas", 2)) + 1} giro={3}>
        copiadas en secreto
      </TextoEscena>
      <div style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: Math.min(1, flash) * 0.85 }} />
    </>
  );
};

// 9. «El dictador se lo creyó, y mandó refuerzos a Grecia y Cerdeña.» Flechas sobre la costa, sin personajes.
const Refuerzos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const cr = E("creyó");
  const re = E("refuerzos");
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} desenfoque={8} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, cr) + 1} color={ROJO} giro={-3}>
        ¡SE LO CREYÓ!
      </TextoEscena>
      <Flecha x={380} y={1050} largo={300 * pop(f, re) + 1} giro={-30} />
      <Flecha x={700} y={1050} largo={300 * pop(f, re + 6) + 1} giro={30} />
      <TextoEscena x={300} y={680} tam={80 * pop(f, E("Grecia", 1)) + 1} color="#f2d040" giro={-4}>
        Grecia
      </TextoEscena>
      <TextoEscena x={780} y={680} tam={80 * pop(f, E("Cerdeña", 1)) + 1} color="#f2d040" giro={4}>
        Cerdeña
      </TextoEscena>
      <Cartel x={540} y={1120} s={pop(f, re)} tam={54} giro={0}>
        REFUERZOS
      </Cartel>
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano del espía.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.56, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="costa" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="m10" x={540} y={880 + 312 * escala} escala={escala} personaje={ESPIA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «En realidad era un galés sin hogar, muerto en Londres.» Tono serio: solo texto sobre el mar.
const Gales: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} desenfoque={4} />
      <Niebla y={1000} opacidad={0.4} color="150,170,210" />
      <Cartel x={540} y={420} s={pop(f, E("galés"))} tam={64} giro={-2}>
        Glyndwr Michael
      </Cartel>
      <TextoEscena x={540} y={620} tam={70 * pop(f, E("hogar")) + 1} color="#f2d040" giro={2}>
        galés, sin hogar
      </TextoEscena>
      <TextoEscena x={540} y={780} tam={64 * pop(f, E("Londres")) + 1} giro={-2}>
        Londres, 1943
      </TextoEscena>
    </>
  );
};

// 12. «La idea venía de un memorando atribuido a Ian Fleming, el creador de James Bond.»
const Fleming: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u + 0.15, OF.v, OF.d);
  const e = escalaMuneco(p, 0.37);
  const bo = E("Bond");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Cartel x={420} y={340} s={pop(f, E("memorando"))} tam={54} giro={-4}>
        MEMORANDO
      </Cartel>
      <TextoEscena x={560} y={540} tam={90 * pop(f, E("Fleming")) + 1} color="#f2d040" giro={3}>
        Ian Fleming
      </TextoEscena>
      <TextoEscena x={540} y={730} tam={150 * pop(f, bo) + 1} color={ROJO} giro={-3}>
        007
      </TextoEscena>
      <Impacto x={540} y={730} t={(f - bo) / 8} tam={300} />
      <Muneco id="m12" x={p.x} y={p.y} escala={e} personaje={ESPIA} luz={LUZ_INTERIOR} pose={{ cara: f >= bo ? "susto" : "normal", salto: f >= bo ? Math.max(0, 1 - (f - bo) / 6) : 0, mira: -0.6, parpadeo: 7 }} />
    </>
  );
};

// 13. «Y su nombre verdadero fue secreto hasta mil novecientos noventa y seis.»
const Secreto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u - 0.15, OF.v, OF.d);
  const e = escalaMuneco(p, 0.37);
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Muneco id="m13" x={p.x} y={p.y} escala={e} personaje={OFICIAL} luz={LUZ_INTERIOR} pose={{ cara: "normal", manoA: { x: -20, y: -330 }, parpadeo: 8, mira: 0.5 }} />
      <Cartel x={600} y={400} s={pop(f, E("secreto"))} fondo={ROJO} color="#ffffff" tam={70} giro={-6}>
        SECRETO
      </Cartel>
      <TextoEscena x={600} y={620} tam={120 * pop(f, E("noventa")) + 1} color="#f2d040" giro={3}>
        hasta 1996
      </TextoEscena>
    </>
  );
};

// 14. «Hoy su lápida en Huelva lleva sus dos nombres.» Cementerio, tono respetuoso.
const Lapida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(CE.u + 0.2, CE.v, CE.d);
  const e = escalaMuneco(p, 0.34);
  const la = E("lápida");
  const no = E("nombres");
  return (
    <>
      <Fondo nombre="cementerio" encuadre={enc} />
      <div style={{ position: "absolute", left: 300, top: 1180 - 420 * pop(f, la), width: 360, height: 420, background: "#e9e6df", border: `8px solid ${TINTA}`, borderRadius: "160px 160px 10px 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat", fontWeight: 900, color: TINTA, fontSize: 38, lineHeight: 1.3, textAlign: "center", transform: `scale(${pop(f, la) + 0.001})`, transformOrigin: "50% 100%" }}>
        <div>William Martin</div>
        <div style={{ opacity: suave(f, no - 4, no + 6), color: ROJO }}>Glyndwr Michael</div>
      </div>
      <Muneco id="m14" x={p.x} y={p.y} escala={e} personaje={ESPIA} luz={LUZ_DIA} pose={{ cara: "triste", mira: -0.8, parpadeo: 10 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys126",
    fondos: ["costa", "oficina", "mar", "cementerio"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerCosta(false), empieza: null, entrada: "nada" },
      { C: Sicilia, empieza: "En mil", entrada: "barrido" },
      { C: Evidente, empieza: "Era tan", entrada: "fundido" },
      { C: Inventan, empieza: "Así que", entrada: "barrido" },
      { C: Novia, empieza: "Le dieron", entrada: "barrido" },
      { C: Secretas, empieza: "Y en su", entrada: "fundido" },
      { C: Noche, empieza: "El treinta", entrada: "barrido" },
      { C: Fotos, empieza: "Los espías alemanes", entrada: "barrido" },
      { C: Refuerzos, empieza: "El dictador", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Gales, empieza: "En realidad", entrada: "fundido" },
      { C: Fleming, empieza: "La idea", entrada: "barrido" },
      { C: Secreto, empieza: "Y su nombre", entrada: "fundido" },
      { C: Lapida, empieza: "Hoy su", entrada: "fundido" },
      { C: hacerCosta(true), empieza: "Así que", vez: 1, entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "golpe.wav", en: "Sicilia" },
      { archivo: "pop.wav", en: "William" },
      { archivo: "ding.wav", en: "teatro" },
      { archivo: "golpe.wav", en: "secretas" },
      { archivo: "whoosh.wav", en: "submarino" },
      { archivo: "pop.wav", en: "fotografiaron" },
      { archivo: "impacto.wav", en: "creyó" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "impacto.wav", en: "Bond" },
      { archivo: "golpe.wav", en: "secreto" },
    ],
  },
  ESPIA,
  { bucle: "la próxima" },
);
