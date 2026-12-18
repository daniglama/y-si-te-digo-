// Short 130 · El reactor nuclear natural de Oklo (Gabón, hace ~2.000 M años). Meshik et al., PRL 2004; Scientific American; OIEA.
// Fondos: mina (Oklo), laboratorio (Francia, 1972), roca (corte subterráneo). GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Impacto, LineasVelocidad, Niebla, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const GEOLOGA: Personaje = { ropa: "#e8862a", ropaOscura: "#c86e1e", botones: "#3a3a3a", sombrero: "gorra", colorSombrero: "#f2d040", pelo: "#2a1a10", moño: true, zapatos: "#3a2a1a", fijo: true };
const QUIMICO: Personaje = { ropa: "#f4f4f4", ropaOscura: "#d6d6d6", botones: "#7a9ab8", sombrero: "ninguno", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#2a2a2a", fijo: true };
const VERDE = "#7aff6a";
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const MI = { u: 0.5, v: 0.92, d: 0.7 };
const LA = { u: 0.5, v: 0.93, d: 0.8 };

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Brillo verde (gradiente radial, centro en x,y). */
const Brillo: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "radial-gradient(circle, rgba(150,255,120,0.95) 0%, rgba(100,255,90,0.55) 35%, rgba(80,255,80,0) 70%)", opacity: o, mixBlendMode: "screen" }} />
);

/** Piedra de uranio que brilla (centro en x,y). */
const Piedra: React.FC<{ x: number; y: number; k: number; brillo: number }> = ({ x, y, k, brillo }) => (
  <>
    <Brillo x={x} y={y} r={150 + 230 * k} o={brillo} />
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <path d="M -110 30 L -80 -60 L 10 -95 L 100 -50 L 115 40 L 40 85 L -60 80 Z" fill="#4a4a3a" />
        <path d="M -60 -20 L -10 -40 M 20 10 L 70 -10 M -30 40 L 30 30" stroke={VERDE} strokeWidth={10} opacity={0.4 + 0.6 * brillo} />
      </g>
    </svg>
  </>
);

/** Matraz de laboratorio (base en x,y). */
const Matraz: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -25 -160 L -25 -90 L -90 0 L 90 0 L 25 -90 L 25 -160 Z" fill="rgba(220,240,255,0.7)" />
      <path d="M -62 -38 L 62 -38 L 90 0 L -90 0 Z" fill={VERDE} strokeWidth={5} />
    </g>
  </svg>
);

/** Barras: uranio-235 esperado frente a medido. */
const Barras: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <div style={{ position: "absolute", left: 140, top: 640, width: 800, height: 520, background: "rgba(246,236,208,0.95)", border: `8px solid ${TINTA}`, borderRadius: 20, transform: `scale(${a + 0.001})` }}>
    <div style={{ position: "absolute", left: 130, bottom: 90, width: 180, height: 330, background: VERDE, border: `7px solid ${TINTA}` }} />
    <div style={{ position: "absolute", left: 490, bottom: 90, width: 180, height: 330 * (1 - 0.45 * b), background: "#f2d040", border: `7px solid ${TINTA}` }} />
    <div style={{ position: "absolute", left: 90, bottom: 20, width: 260, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: TINTA }}>normal</div>
    <div style={{ position: "absolute", left: 450, bottom: 20, width: 260, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: ROJO }}>Oklo</div>
  </div>
);

/** Corte del subsuelo: capa de uranio, agua que sube y baja, brillo de la reacción. */
const Subsuelo: React.FC<{ agua: number; brillo: number; vapor?: number }> = ({ agua, brillo, vapor = 0 }) => (
  <>
    <div style={{ position: "absolute", left: 90, top: 760, width: 900, height: 420, background: "#5a4a3a", border: `8px solid ${TINTA}`, borderRadius: 30, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 150, width: 900, height: 120, background: `linear-gradient(90deg, #3a4a2a, #4a5a30)`, borderTop: `6px solid ${TINTA}`, borderBottom: `6px solid ${TINTA}` }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 900, height: 420 * agua, background: "rgba(70,140,230,0.55)" }} />
    </div>
    <Brillo x={540} y={970} r={420} o={brillo} />
    {vapor > 0 && <Niebla y={720} opacidad={0.6 * vapor} color="235,235,245" />}
  </>
);

// 1 y 15. Gancho y bucle: la geóloga en la mina, con una piedra que brilla.
const hacerMina = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(MI.u - 0.12, MI.v, MI.d);
    const e = escalaMuneco(p, 0.32);
    return (
      <>
        <Fondo nombre="mina" encuadre={enc} />
        <Piedra x={p.x + e * 300} y={p.y - e * 60} k={e * 0.9} brillo={0.6 + 0.4 * Math.sin(f * 0.15)} />
        <Muneco id="o1" x={p.x} y={p.y} escala={e} personaje={GEOLOGA} luz={LUZ_DIA} pose={{ cara: "susto", manoB: { x: 160, y: -260 }, mira: 0.8, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Pasó en Oklo, en Gabón, en África.»
const Oklo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(MI.u + 0.12, MI.v, MI.d);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="mina" encuadre={enc} />
      <Cartel x={540} y={330} s={pop(f, E("Oklo"))} fondo={ROJO} color="#ffffff" tam={96}>
        OKLO
      </Cartel>
      <TextoEscena x={540} y={520} tam={90 * pop(f, E("Gabón")) + 1} color="#f2d040" giro={3}>
        Gabón, África
      </TextoEscena>
      <Muneco id="o2" x={p.x} y={p.y} escala={e} personaje={GEOLOGA} luz={LUZ_DIA} pose={{ cara: "feliz", manoA: { x: -160, y: -380 }, mira: -0.5, parpadeo: 6 }} />
    </>
  );
};

// 3. «En mil novecientos setenta y dos, una fábrica francesa analizó uranio de allí.»
const Fabrica: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.1, LA.v, LA.d);
  const e = escalaMuneco(p, 0.32);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={160 * pop(f, E("setenta")) + 1} color="#f2d040" giro={-3}>
        1972
      </TextoEscena>
      <Cartel x={540} y={530} s={pop(f, E("francesa"))} tam={60} giro={3}>
        FRANCIA
      </Cartel>
      <Matraz x={p.x + e * 280} y={p.y - e * 150} k={e * 0.9 * pop(f, E("analizó")) + 0.01} />
      <Muneco id="o3" x={p.x} y={p.y} escala={e} personaje={QUIMICO} luz={LUZ_INTERIOR} pose={{ cara: "normal", manoB: { x: 170, y: -220 }, mira: 0.7, parpadeo: 9 }} />
    </>
  );
};

// 4. «Y le faltaba uranio doscientos treinta y cinco, el de las centrales nucleares.»
const Falta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.08 });
  const fa = E("faltaba");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={9} />
      <Barras a={pop(f, 0)} b={suave(f, fa, fa + 20)} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("doscientos")) + 1} color={ROJO} giro={-3}>
        ¡falta U-235!
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={60 * pop(f, E("centrales")) + 1} color="#f2d040" giro={3}>
        combustible nuclear
      </TextoEscena>
    </>
  );
};

// 5. «Alguien lo había gastado... pero no fue ninguna persona.»
const Alguien: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u, LA.v, LA.d);
  const e = escalaMuneco(p, 0.34);
  const pe = E("persona");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, E("Alguien")) + 1} color="#f2d040" giro={-3}>
        ¿quién?
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, pe)} fondo={ROJO} color="#ffffff" tam={70} giro={3}>
        ¡NADIE!
      </Cartel>
      <Impacto x={540} y={540} t={(f - pe) / 8} tam={260} />
      <Muneco id="o5" x={p.x} y={p.y} escala={e} personaje={QUIMICO} luz={LUZ_INTERIOR} pose={{ cara: f >= pe ? "susto" : "enfadado", salto: f >= pe ? Math.max(0, 1 - (f - pe) / 6) : 0, gota: 0.8, parpadeo: 4 }} />
    </>
  );
};

// 6. «Hace dos mil millones de años, ese uranio era mucho más abundante.»
const Antes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const ab = E("abundante");
  return (
    <>
      <Fondo nombre="roca" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("millones")) + 1} color="#f2d040" giro={-3}>
        2.000 millones
      </TextoEscena>
      <TextoEscena x={540} y={460} tam={70 * pop(f, E("años")) + 1} giro={3}>
        de años
      </TextoEscena>
      <Piedra x={540} y={960} k={1.6 * pop(f, ab) + 0.01} brillo={suave(f, ab, ab + 15)} />
      <Cartel x={540} y={1180} s={pop(f, ab + 6)} fondo={ROJO} color="#ffffff" tam={60} giro={-2}>
        ¡MUCHO MÁS!
      </Cartel>
    </>
  );
};

// 7. «Y cuando el agua empapó la roca, arrancó una reacción en cadena, ella sola.»
const Cadena: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ag = E("agua");
  const re = E("reacción");
  return (
    <>
      <Fondo nombre="roca" encuadre={enc} desenfoque={6} />
      <Subsuelo agua={suave(f, ag, ag + 30) * 0.7} brillo={suave(f, re, re + 15)} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, ag) + 1} color="#9ad8ff" giro={-3}>
        + agua
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={80 * pop(f, re) + 1} color={VERDE} giro={3}>
        reacción en cadena
      </TextoEscena>
    </>
  );
};

// 8. «Allí hubo más de quince reactores naturales.»
const Quince: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const qu = E("quince");
  return (
    <>
      <Fondo nombre="mina" encuadre={enc} />
      {Array.from({ length: 15 }, (_, i) => (
        <Brillo key={i} x={150 + (i % 5) * 195} y={850 + Math.floor(i / 5) * 160} r={110 * pop(f, qu + i * 2) + 1} />
      ))}
      <TextoEscena x={540} y={360} tam={150 * pop(f, qu) + 1} color={VERDE} giro={-3}>
        +15
      </TextoEscena>
      <TextoEscena x={540} y={540} tam={80 * pop(f, E("reactores")) + 1} color="#f2d040" giro={3}>
        reactores
      </TextoEscena>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano de la geóloga.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="mina" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="o9" x={540} y={880 + 312 * escala} escala={escala} personaje={GEOLOGA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «El reactor se encendía y se apagaba solo, como un géiser.»
const Interruptor: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const en = E("encendía");
  const on = f >= en && Math.floor((f - en) / 12) % 2 === 0;
  return (
    <>
      <Fondo nombre="roca" encuadre={enc} desenfoque={6} />
      <Subsuelo agua={0.6} brillo={on ? 1 : 0.05} />
      <TextoEscena x={540} y={330} tam={130 * pop(f, en) + 1} color={on ? VERDE : "#9a9aa2"} giro={-3}>
        {on ? "ON" : "OFF"}
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={90 * pop(f, E("géiser")) + 1} color="#f2d040" giro={3}>
        ¡como un géiser!
      </TextoEscena>
    </>
  );
};

// 11. «Funcionaba media hora, hasta que el agua hervía y la reacción se paraba.»
const Hierve: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const he = E("hervía");
  const pa = E("paraba");
  return (
    <>
      <Fondo nombre="roca" encuadre={enc} desenfoque={6} />
      <Subsuelo agua={0.7 - 0.6 * suave(f, he, pa + 10)} brillo={1 - suave(f, pa - 5, pa + 8)} vapor={suave(f, he, he + 10)} />
      <TextoEscena x={540} y={330} tam={130 * pop(f, E("media")) + 1} color={VERDE} giro={-3}>
        30 min
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={90 * pop(f, he) + 1} color={ROJO} giro={3}>
        ¡hierve!
      </TextoEscena>
    </>
  );
};

// 12. «Dos horas y media después, el agua volvía, y todo empezaba otra vez.»
const Vuelve: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const vo = E("volvía");
  const em = E("empezaba");
  return (
    <>
      <Fondo nombre="roca" encuadre={enc} desenfoque={6} />
      <Subsuelo agua={0.1 + 0.6 * suave(f, vo, vo + 25)} brillo={suave(f, em, em + 10)} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, E("horas")) + 1} color="#9ad8ff" giro={-3}>
        2 h 30 min
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={80 * pop(f, em) + 1} color={VERDE} giro={3}>
        ¡otra vez!
      </TextoEscena>
    </>
  );
};

// 13. «Así estuvo unos ciento cincuenta mil años.»
const Siglos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.15 });
  const ci = E("ciento");
  return (
    <>
      <Fondo nombre="mina" encuadre={enc} />
      <Brillo x={540} y={950} r={320 + 40 * Math.sin(f * 0.3)} />
      <TextoEscena x={540} y={380} tam={140 * pop(f, ci) + 1} color="#f2d040" giro={-3}>
        150.000
      </TextoEscena>
      <TextoEscena x={540} y={540} tam={80 * pop(f, ci + 8) + 1} giro={3}>
        años
      </TextoEscena>
    </>
  );
};

// 14. «Y sus residuos radiactivos apenas se han movido de sitio desde entonces.»
const Residuos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const re = E("residuos");
  const mo = E("movido");
  return (
    <>
      <Fondo nombre="roca" encuadre={enc} desenfoque={6} />
      <Subsuelo agua={0.2} brillo={0.15} />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: "absolute", left: 190 + i * 150, top: 930, width: 90, height: 90, borderRadius: 45, background: "#d8e040", border: `7px solid ${TINTA}`, transform: `scale(${pop(f, re + i * 3) + 0.001})` }} />
      ))}
      <TextoEscena x={540} y={330} tam={90 * pop(f, re) + 1} color="#d8e040" giro={-3}>
        residuos
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, mo)} fondo={ROJO} color="#ffffff" tam={60} giro={3}>
        ¡NI SE MOVIERON!
      </Cartel>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys130",
    fondos: ["mina", "laboratorio", "roca"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerMina(false), empieza: null, entrada: "nada" },
      { C: Oklo, empieza: "Pasó en", entrada: "barrido" },
      { C: Fabrica, empieza: "En mil", entrada: "barrido" },
      { C: Falta, empieza: "Y le faltaba", entrada: "fundido" },
      { C: Alguien, empieza: "Alguien", entrada: "barrido" },
      { C: Antes, empieza: "Hace dos", entrada: "barrido" },
      { C: Cadena, empieza: "Y cuando", entrada: "fundido" },
      { C: Quince, empieza: "Allí hubo", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Interruptor, empieza: "El reactor", entrada: "barrido" },
      { C: Hierve, empieza: "Funcionaba", entrada: "fundido" },
      { C: Vuelve, empieza: "Dos horas", entrada: "barrido" },
      { C: Siglos, empieza: "Así estuvo", entrada: "barrido" },
      { C: Residuos, empieza: "Y sus residuos", entrada: "fundido" },
      { C: hacerMina(true), empieza: "Así que la", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Oklo" },
      { archivo: "ding.wav", en: "setenta" },
      { archivo: "golpe.wav", en: "faltaba" },
      { archivo: "impacto.wav", en: "persona" },
      { archivo: "chapuzon.wav", en: "agua" },
      { archivo: "whoosh.wav", en: "reacción" },
      { archivo: "pop.wav", en: "quince" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "tok.wav", en: "encendía" },
      { archivo: "tok.wav", en: "apagaba" },
      { archivo: "tictac.wav", en: "Dos horas", vol: 0.5, corta: 45 },
      { archivo: "ding.wav", en: "ciento" },
      { archivo: "golpe.wav", en: "movido" },
    ],
  },
  GEOLOGA,
  { bucle: "Así que la" },
);
