// Short 135 · Los code talkers navajos: el código que nadie descifró era un idioma (CIA; USMC History Division; VA; LANL).
// Fondos: desierto (Nación Navajo), campamento (radio en el Pacífico), escuela (internado). GANCHO → SPIKE → PUENTE → BUCLE.
// Sin enemigos ni violencia en pantalla; tono divulgativo y respetuoso.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const PIEL = "#c68a5a";
const MARINE: Personaje = { piel: PIEL, ropa: "#5a6a3a", ropaOscura: "#48552e", botones: "#2a2a1a", sombrero: "gorra", colorSombrero: "#48552e", pelo: "#14100c", zapatos: "#2a1a10", fijo: true };
const MARINE2: Personaje = { ...MARINE, ropa: "#62723f", pelo: "#1e1610" };
const OFICIAL: Personaje = { ropa: "#8a7a4a", ropaOscura: "#6e613a", botones: "#d0b060", sombrero: "gorra", colorSombrero: "#6e613a", pelo: "#a07040", zapatos: "#2a1a10", fijo: true };
const NINO: Personaje = { piel: PIEL, ropa: "#5a7aa8", ropaOscura: "#48628a", botones: null, sombrero: "ninguno", pelo: "#14100c", zapatos: "#2a2a2a", alto: 0.8, fijo: true };
const MAESTRO: Personaje = { ropa: "#3a3a44", ropaOscura: "#2a2a32", botones: "#c8c8c8", sombrero: "ninguno", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#111", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const DS = { u: 0.5, v: 0.93, d: 0.87 };
const CA = { u: 0.5, v: 0.93, d: 0.77 };
const ES = { u: 0.5, v: 0.93, d: 0.81 };

/** Auricular de radio (en la mano). */
const AURICULAR = <rect x={-22} y={-70} width={44} height={120} rx={16} fill="#2a2a24" stroke={TINTA} strokeWidth={6} />;

/** Ondas de radio desde x,y. */
const Ondas: React.FC<{ x: number; y: number; t: number; color?: string }> = ({ x, y, t, color = "#f2d040" }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    {t > 0 &&
      [0, 1, 2].map((i) => {
        const r = 30 + ((t * 60 + i * 40) % 120);
        return <path key={i} d={`M ${r * 0.5} ${-r} Q ${r} 0 ${r * 0.5} ${r}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={1 - r / 160} />;
      })}
  </svg>
);

/** Radio de campaña. */
const RadioCampo: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <line x1={110} y1={-120} x2={150} y2={-330} strokeWidth={8} />
      <rect x={-150} y={-120} width={300} height={240} rx={16} fill="#5a6a3a" />
      <circle cx={-80} cy={-40} r={30} fill="#2a2a24" />
      <circle cx={0} cy={-40} r={30} fill="#2a2a24" />
      <rect x={50} y={-70} width={70} height={60} rx={6} fill="#f2d040" strokeWidth={6} />
      <rect x={-120} y={30} width={240} height={60} rx={8} fill="#48552e" />
    </g>
  </svg>
);

/** Iconos del código: tortuga, pez de hierro, colibrí. */
const Tortuga: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <ellipse cx={95} cy={10} rx={30} ry={24} fill="#8ab86a" />
      <ellipse cx={-50} cy={40} rx={22} ry={14} fill="#8ab86a" />
      <ellipse cx={40} cy={40} rx={22} ry={14} fill="#8ab86a" />
      <path d="M -100 30 C -100 -70 80 -70 80 30 Z" fill="#5a8a3a" />
      <path d="M -60 -10 L -10 -40 L 40 -10 M -10 -40 L -10 25" fill="none" strokeWidth={5} />
      <circle cx={105} cy={4} r={5} fill={TINTA} strokeWidth={0} />
    </g>
  </svg>
);
const PezHierro: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -100 0 C -60 -60 60 -60 90 0 C 60 60 -60 60 -100 0 Z" fill="#8a96a8" />
      <path d="M -100 0 L -150 -40 L -150 40 Z" fill="#6a7688" />
      <circle cx={50} cy={-10} r={9} fill={TINTA} strokeWidth={0} />
      {[-50, -20, 10].map((x) => <circle key={x} cx={x} cy={0} r={6} fill="#c8d0dc" strokeWidth={3} />)}
    </g>
  </svg>
);
const Colibri: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  const ala = Math.sin(f * 2.2) * 40;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <path d={`M -10 -10 L -60 ${-70 + ala} L 20 -20 Z`} fill="#8ad0c8" />
        <ellipse cx={0} cy={0} rx={55} ry={28} fill="#3aa88a" />
        <circle cx={55} cy={-15} r={22} fill="#3aa88a" />
        <path d="M 75 -15 L 140 -5" fill="none" strokeWidth={6} />
        <circle cx={60} cy={-20} r={5} fill={TINTA} strokeWidth={0} />
        <path d="M -55 5 L -100 25 L -90 -5 Z" fill="#3aa88a" />
      </g>
    </svg>
  );
};

/** Candado. */
const Candado: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
      <path d="M -55 -20 L -55 -80 C -55 -150 55 -150 55 -80 L 55 -20" fill="none" strokeWidth={22} />
      <rect x={-90} y={-30} width={180} height={150} rx={20} fill="#d8b04a" />
      <circle cx={0} cy={35} r={18} fill={TINTA} />
    </g>
  </svg>
);

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

// 1 y 13. Gancho y bucle: el marine navajo con el auricular de radio en su tierra.
const hacerDesierto = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(DS.u, DS.v, DS.d);
    const e = escalaMuneco(p, 0.34);
    return (
      <>
        <Fondo nombre="desierto" encuadre={enc} />
        <Ondas x={p.x + e * 160} y={p.y - e * 470} t={f / 30} />
        <Muneco id="n1" x={p.x} y={p.y} escala={e} personaje={MARINE} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 110, y: -400 }, enMano: AURICULAR, mira: 0.4, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En 1942, los marines buscaban un código imposible de romper.»
const Marines: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.12, CA.v, CA.d);
  const e = escalaMuneco(p, 0.34);
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <TextoEscena x={540} y={300} tam={150 * pop(f, E("dos")) + 1} color="#f2d040" giro={-3}>
        1942
      </TextoEscena>
      <Cartel x={540} y={490} s={pop(f, E("imposible"))} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        código imposible
      </Cartel>
      <RadioCampo x={780} y={1000} s={0.7 * pop(f, E("romper"))} />
      <Muneco id="n2" x={p.x} y={p.y} escala={e} personaje={OFICIAL} luz={LUZ_DIA} pose={{ cara: "enfadado", manoA: { x: -140, y: -360 }, mira: 0.6, parpadeo: 7 }} />
    </>
  );
};

// 3. «Y reclutaron a jóvenes navajos, un pueblo indígena de Estados Unidos.»
const Reclutas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(DS.u, DS.v, DS.d);
  const e = escalaMuneco(p, 0.28);
  const jo = E("jóvenes");
  return (
    <>
      <Fondo nombre="desierto" encuadre={enc} />
      <Cartel x={540} y={310} s={pop(f, E("navajos"))} tam={66}>
        NAVAJOS
      </Cartel>
      <TextoEscena x={540} y={480} tam={64 * pop(f, E("indígena")) + 1} color="#ffffff" giro={3}>
        pueblo indígena de EE. UU.
      </TextoEscena>
      {[-1, 0, 1].map((i) => (
        <Muneco key={i} id={`n3${i}`} x={p.x + i * e * 240} y={p.y - Math.abs(i) * 20} escala={e * pop(f, jo + (i + 1) * 4)} personaje={i === 0 ? MARINE : MARINE2} luz={LUZ_DIA} pose={{ cara: i === 0 ? "chulo" : "feliz", mira: -i * 0.5, parpadeo: 6 + i * 3 }} />
      ))}
    </>
  );
};

// 4. «Su idioma no se escribía, y fuera de su tierra casi nadie lo hablaba.»
const Idioma: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(DS.u - 0.2, DS.v, DS.d);
  const e = escalaMuneco(p, 0.3);
  const es = E("escribía");
  const ha = E("hablaba");
  return (
    <>
      <Fondo nombre="desierto" encuadre={enc} />
      <Cartel x={540} y={320} s={pop(f, es)} tam={60}>
        sin escritura
      </Cartel>
      <div style={{ position: "absolute", left: 330, top: 315, width: 420 * suave(f, es + 8, es + 16, lineal), height: 14, background: ROJO, transform: "rotate(-6deg)" }} />
      <TextoEscena x={540} y={500} tam={80 * pop(f, ha) + 1} color="#f2d040" giro={3}>
        casi nadie lo habla
      </TextoEscena>
      <Ondas x={p.x + e * 120} y={p.y - e * 380} t={f / 30} color="#ffffff" />
      <Muneco id="n4a" x={p.x} y={p.y} escala={e} personaje={MARINE} luz={LUZ_DIA} pose={{ cara: "feliz", mira: 0.6, parpadeo: 9 }} />
      <Muneco id="n4b" x={p.x + e * 330} y={p.y} escala={e} personaje={OFICIAL} luz={LUZ_DIA} pose={{ cara: f >= ha ? "susto" : "normal", gota: suave(f, ha, ha + 12), mira: -0.6, parpadeo: 5 }} />
    </>
  );
};

// 5. «29 navajos inventaron un código dentro de su propio idioma.»
const Veintinueve: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v, CA.d);
  const e = escalaMuneco(p, 0.32);
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <TextoEscena x={540} y={320} tam={180 * pop(f, E("Veintinueve")) + 1} color={ROJO} giro={-3}>
        29
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, E("inventaron"))} tam={54} giro={3}>
        código secreto
      </Cartel>
      <Muneco id="n5a" x={p.x - e * 200} y={p.y} escala={e} personaje={MARINE} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 150, y: -250 }, mira: 0.5, parpadeo: 5 }} />
      <Muneco id="n5b" x={p.x + e * 200} y={p.y} escala={e} personaje={MARINE2} luz={LUZ_DIA} pose={{ cara: "feliz", manoA: { x: -150, y: -250 }, mira: -0.5, parpadeo: 10 }} />
    </>
  );
};

// 6. «Un tanque era una tortuga, un submarino, un pez de hierro, y un avión, un colibrí.»
const Palabras: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.08 });
  const to = E("tortuga");
  const pe = E("pez");
  const co = E("colibrí");
  const fila = (y: number, a: number, icono: React.ReactNode, texto: string) => (
    <>
      {icono}
      <TextoEscena x={300} y={y} tam={60 * pop(f, a) + 1} color="#ffffff">
        {texto}
      </TextoEscena>
      <TextoEscena x={540} y={y} tam={70 * pop(f, a + 4) + 1} color="#f2d040">
        =
      </TextoEscena>
    </>
  );
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} desenfoque={9} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.25)" }} />
      {fila(400, E("tanque"), <Tortuga x={780} y={400} s={pop(f, to) * 1.1} />, "TANQUE")}
      {fila(700, E("submarino"), <PezHierro x={780} y={700} s={pop(f, pe)} />, "SUBMARINO")}
      {fila(1000, E("avión"), <Colibri x={760} y={1000} s={pop(f, co)} />, "AVIÓN")}
    </>
  );
};

// 7. «Al final hubo unos 400, y nunca lo descifraron.»
const Cuatrocientos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const cu = E("cuatrocientos");
  const de = E("descifraron");
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} desenfoque={6} />
      <TextoEscena x={540} y={330} tam={160 * pop(f, cu) + 1} color="#f2d040" giro={-3}>
        ~400
      </TextoEscena>
      <Candado x={540} y={900} s={pop(f, de) * 1.4} />
      <Impacto x={540} y={900} t={(f - de) / 8} tam={320} />
      <Cartel x={540} y={560} s={pop(f, de + 4)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡INDESCIFRABLE!
      </Cartel>
    </>
  );
};

// 8. «En Iwo Jima, seis de ellos enviaron más de 800 mensajes en dos días, sin un solo error.»
const Iwo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.14, CA.v, CA.d);
  const e = escalaMuneco(p, 0.34);
  const oc = E("ochocientos");
  const er = E("error");
  const cuenta = Math.round(800 * suave(f, oc - 6, oc + 40, lineal));
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <Cartel x={540} y={290} s={pop(f, E("Iwo"))} tam={56}>
        Iwo Jima · 1945
      </Cartel>
      <TextoEscena x={540} y={460} tam={110 * pop(f, oc) + 1} color="#f2d040" giro={3}>
        {cuenta} mensajes
      </TextoEscena>
      <TextoEscena x={540} y={620} tam={90 * pop(f, er) + 1} color="#7ad85a" giro={-3}>
        0 errores
      </TextoEscena>
      <RadioCampo x={800} y={1000} s={0.6} />
      <Ondas x={880} y={760} t={f / 30} />
      <Muneco id="n8" x={p.x} y={p.y} escala={e} personaje={MARINE} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 110, y: -400 }, enMano: AURICULAR, mira: 0.5, parpadeo: 7 }} />
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano del marine.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie", 2);
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="desierto" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="n9" x={540} y={880 + 312 * escala} escala={escala} personaje={MARINE} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «De niños, en los internados, a muchos los castigaban por hablar navajo.»
const Internado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(ES.u, ES.v, ES.d);
  const e = escalaMuneco(p, 0.34);
  const ca = E("castigaban");
  return (
    <>
      <Fondo nombre="escuela" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("internados"))} tam={56}>
        internados
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, ca)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡PROHIBIDO!
      </Cartel>
      <Muneco id="n10a" x={p.x - e * 150} y={p.y} escala={e} personaje={NINO} luz={LUZ_INTERIOR} pose={{ cara: f >= ca ? "triste" : "normal", mira: 0.5, parpadeo: 6 }} />
      <Muneco id="n10b" x={p.x + e * 160} y={p.y} escala={e} personaje={MAESTRO} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", manoA: f >= ca ? { x: -170, y: -380 } : null, mira: -0.6, parpadeo: 9 }} />
    </>
  );
};

// 11. «Y ese idioma prohibido se convirtió en el arma secreta de los marines.»
const Arma: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(DS.u, DS.v, DS.d);
  const e = escalaMuneco(p, 0.34);
  const ar = E("arma");
  return (
    <>
      <Fondo nombre="desierto" encuadre={enc} />
      <Halo x={540} y={460} r={220 * suave(f, ar, ar + 10) + 1} semilla={6} />
      <TextoEscena x={540} y={300} tam={80 * pop(f, E("prohibido")) + 1} color="#ffffff" giro={-3}>
        de prohibido...
      </TextoEscena>
      <Cartel x={540} y={470} s={pop(f, ar) * 1.1} fondo="#f2d040" tam={70} giro={3}>
        ARMA SECRETA
      </Cartel>
      <Muneco id="n11" x={p.x} y={p.y} escala={e} personaje={MARINE} luz={LUZ_DIA} pose={{ cara: "chulo", manoA: { x: -150, y: -380 }, mira: 0.2, parpadeo: 8 }} />
    </>
  );
};

// 12. «Su misión fue secreta hasta 1968: ni a sus familias podían contárselo.»
const Secreto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(DS.u - 0.16, DS.v, DS.d);
  const e = escalaMuneco(p, 0.3);
  const fa = E("familias");
  return (
    <>
      <Fondo nombre="desierto" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(60,20,40,0.25)" }} />
      <Cartel x={540} y={300} s={pop(f, E("misión"))} fondo={ROJO} color="#ffffff" tam={60} giro={-3}>
        SECRETO
      </Cartel>
      <TextoEscena x={540} y={480} tam={110 * pop(f, E("sesenta")) + 1} color="#f2d040" giro={3}>
        hasta 1968
      </TextoEscena>
      <TextoEscena x={540} y={640} tam={80 * pop(f, fa) + 1} color="#ffffff" giro={-3}>
        ¡shhh!
      </TextoEscena>
      <Muneco id="n12a" x={p.x} y={p.y} escala={e} personaje={MARINE} luz={LUZ_ATARDECER} pose={{ cara: "triste", manoB: { x: 40, y: -330 }, mira: 0.5, parpadeo: 7 }} />
      <Muneco id="n12b" x={p.x + e * 300} y={p.y} escala={e * 0.85} personaje={{ ...NINO, ropa: "#a85a5a", ropaOscura: "#8a4646", moño: true, vestido: "#a85a5a", alto: 1 }} luz={LUZ_ATARDECER} pose={{ cara: f >= fa ? "susto" : "normal", mira: -0.6, parpadeo: 11 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys135",
    fondos: ["desierto", "campamento", "escuela"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerDesierto(false), empieza: null, entrada: "nada" },
      { C: Marines, empieza: "En mil", entrada: "barrido" },
      { C: Reclutas, empieza: "Y reclutaron", entrada: "barrido" },
      { C: Idioma, empieza: "Su idioma", entrada: "fundido" },
      { C: Veintinueve, empieza: "Veintinueve", entrada: "barrido" },
      { C: Palabras, empieza: "Un tanque", entrada: "barrido" },
      { C: Cuatrocientos, empieza: "Al final", entrada: "fundido" },
      { C: Iwo, empieza: "En Iwo", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Internado, empieza: "De niños", entrada: "fundido" },
      { C: Arma, empieza: "Y ese", entrada: "barrido" },
      { C: Secreto, empieza: "Su misión", entrada: "fundido" },
      { C: hacerDesierto(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "imposible" },
      { archivo: "pop.wav", en: "navajos" },
      { archivo: "golpe.wav", en: "Veintinueve" },
      { archivo: "pop.wav", en: "tortuga" },
      { archivo: "pop.wav", en: "pez" },
      { archivo: "pop.wav", en: "colibrí" },
      { archivo: "golpe.wav", en: "descifraron" },
      { archivo: "tictac.wav", en: "ochocientos", vol: 0.5, corta: 40 },
      { archivo: "ding.wav", en: "error" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "castigaban" },
      { archivo: "impacto.wav", en: "arma" },
    ],
  },
  MARINE,
  { bucle: "la próxima" },
);
