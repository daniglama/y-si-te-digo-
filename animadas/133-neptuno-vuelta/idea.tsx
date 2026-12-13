// Short 133 · Neptuno solo ha dado una vuelta al Sol desde su descubrimiento (1846 → 2011). NASA Science; ESA/Hubble; Royal Museums Greenwich.
// Fondos: espacio, estudio (París, 1846), observatorio (Berlín), galileo (1612). GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena } from "../motor/escena";
import { LUZ_DIA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const LEVERRIER: Personaje = { ropa: "#2c2a40", ropaOscura: "#1e1c30", botones: "#d0b060", bufanda: "#f0f0f0", sombrero: "ninguno", pelo: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const GALLE: Personaje = { ropa: "#5a4632", ropaOscura: "#46362a", botones: "#d0b060", sombrero: "bombin", colorSombrero: "#2c2a30", pelo: "#6a4a2a", bigote: "#6a4a2a", zapatos: "#1a1a1a", fijo: true };
const GALILEO: Personaje = { ropa: "#6a2a2a", ropaOscura: "#521f1f", botones: null, sombrero: "gorro", colorSombrero: "#2a1a1a", pelo: "#c8c0b0", bigote: "#c8c0b0", zapatos: "#2a1a10", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

/** Planeta de dibujo (centro x,y; r = radio). color base y bandas. */
const Planeta: React.FC<{ x: number; y: number; r: number; color?: string; banda?: string; anillo?: boolean; id: string }> = ({ x, y, r, color = "#3a6ae0", banda = "#5a8af0", anillo = false, id }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <defs>
        <radialGradient id={`g${id}`} cx="35%" cy="35%" r="75%">
          <stop offset="0%" stopColor={banda} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
        <clipPath id={`c${id}`}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
      </defs>
      {anillo && <ellipse cx={0} cy={0} rx={r * 1.5} ry={r * 0.25} fill="none" stroke="rgba(200,220,255,0.35)" strokeWidth={r * 0.06} transform="rotate(-18)" />}
      <circle cx={0} cy={0} r={r} fill={`url(#g${id})`} stroke={TINTA} strokeWidth={Math.max(4, r * 0.04)} />
      <g clipPath={`url(#c${id})`} opacity={0.5}>
        {[-0.5, -0.15, 0.25, 0.55].map((k, i) => (
          <path key={i} d={`M ${-r * 1.2 + ((f * 0.6 + i * 40) % 60)} ${k * r} Q 0 ${k * r + r * 0.1} ${r * 1.2} ${k * r}`} fill="none" stroke={banda} strokeWidth={r * 0.09} />
        ))}
        <ellipse cx={r * 0.25} cy={-r * 0.2} rx={r * 0.18} ry={r * 0.1} fill="#1e3a90" />
      </g>
    </svg>
  );
};

/** Sol pequeño y brillante. */
const Sol: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <>
    <Halo x={x} y={y} r={r * 3} semilla={2} color="255,220,140" />
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <circle cx={0} cy={0} r={r} fill="#ffd24a" stroke={TINTA} strokeWidth={6} />
    </svg>
  </>
);

/** Órbita elíptica alrededor de (cx,cy); t = 0..1 posición del planeta; traza = fracción dibujada. */
const Orbita: React.FC<{ cx: number; cy: number; rx: number; ry: number; t: number; traza?: number; r?: number }> = ({ cx, cy, rx, ry, t, traza = 1, r = 46 }) => {
  const a = -Math.PI / 2 + t * Math.PI * 2;
  const px = cx + rx * Math.cos(a);
  const py = cy + ry * Math.sin(a);
  const largo = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={5} strokeDasharray="14 14" />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#f2d040" strokeWidth={8} strokeDasharray={`${largo * traza} ${largo}`} transform={`rotate(-90 ${cx} ${cy})`} />
      </svg>
      <Planeta x={px} y={py} r={r} id={`o${Math.round(cx)}`} />
    </>
  );
};

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Fórmulas que flotan. */
const Formulas: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const fs = ["F = G·m·M / r²", "Δλ = 0,8°", "a = 36 UA", "x² + y² = r²"];
  return (
    <>
      {fs.map((s, i) => (
        <div key={i} style={{ position: "absolute", left: 120 + (i % 2) * 460, top: 640 + Math.floor(i / 2) * 180 - Math.sin(f * 0.05 + i) * 14, fontFamily: "Montserrat", fontWeight: 800, fontSize: 46, color: "#ffffff", opacity: Math.max(0, Math.min(1, t - i * 0.25)), textShadow: "0 0 10px #000, 0 0 4px #000" }}>
          {s}
        </div>
      ))}
    </>
  );
};

// 1 y 13. Gancho y bucle: Neptuno en el espacio, con su órbita y el Sol a lo lejos.
const hacerEspacio = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.5 - k * 0.02, zoom: 1.1 + k * 0.12 };
    };
    return (
      <>
        <Fondo nombre="espacio" encuadre={enc} />
        <Sol x={240} y={620} r={26} />
        <Planeta x={600} y={980} r={250} anillo id={vuelta ? "n13" : "n1"} />
      </>
    );
  };
  return Inicio;
};

// 2. «Está a 4.500 millones de kilómetros del Sol.»
const Distancia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ki = E("kilómetros");
  const linea = suave(f, E("cuatro"), ki, lineal);
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Sol x={150} y={900} r={40} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <line x1={210} y1={900} x2={210 + 620 * linea} y2={900} stroke="#f2d040" strokeWidth={10} strokeDasharray="24 16" />
      </svg>
      <Planeta x={900} y={900} r={90} id="n2" />
      <TextoEscena x={540} y={360} tam={110 * pop(f, E("quinientos")) + 1} color="#f2d040" giro={-3}>
        4.500
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={60 * pop(f, ki) + 1} giro={3}>
        millones de km
      </TextoEscena>
    </>
  );
};

// 3. «Tan lejos, que tarda 165 años en completar una órbita.»
const Anos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("ciento");
  const tr = suave(f, ci, dur, lineal);
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Sol x={540} y={920} r={36} />
      <Orbita cx={540} cy={920} rx={400} ry={260} t={tr} traza={tr} r={44} />
      <TextoEscena x={540} y={340} tam={140 * pop(f, ci) + 1} color="#f2d040" giro={-3}>
        165 años
      </TextoEscena>
      <TextoEscena x={540} y={1240} tam={60 * pop(f, E("órbita")) + 1} giro={2}>
        por vuelta
      </TextoEscena>
    </>
  );
};

// 4. «Y no lo encontramos con un telescopio, sino con matemáticas.»
const Matematicas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const te = E("telescopio");
  const ma = E("matemáticas");
  return (
    <>
      <Fondo nombre="estudio" encuadre={enc} />
      <Formulas t={(f - ma) / 8} />
      <Muneco id="n4" x={540} y={1260} escala={0.95} personaje={LEVERRIER} luz={LUZ_DIA} pose={{ cara: f >= ma ? "chulo" : "normal", manoB: f >= ma ? { x: 150, y: -330 } : null, parpadeo: 4 }} />
      <Cartel x={540} y={360} s={pop(f, te)} fondo="#ffffff" color={TINTA} tam={60} giro={-3}>
        <span style={{ textDecoration: "line-through", textDecorationColor: ROJO, textDecorationThickness: 10 }}>telescopio</span>
      </Cartel>
      <Cartel x={540} y={540} s={pop(f, ma)} fondo={ROJO} color="#ffffff" tam={68} giro={3}>
        MATEMÁTICAS
      </Cartel>
    </>
  );
};

// 5. «Urano no se movía donde debía, y el francés Le Verrier calculó que otro planeta tiraba de él.»
const Urano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ti = E("tiraba");
  const otro = E("otro");
  const tirón = suave(f, ti, ti + 20) * 60;
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Planeta x={380 + tirón + Math.sin(f * 0.3) * 6} y={900} r={110} color="#3ab0c0" banda="#7ad8e0" id="n5u" />
      <TextoEscena x={380} y={1080} tam={60 * pop(f, E("Urano")) + 1} color="#7ad8e0" giro={-2}>
        Urano
      </TextoEscena>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <circle cx={820} cy={860} r={90 * pop(f, otro) + 1} fill="none" stroke="#ffffff" strokeWidth={8} strokeDasharray="18 14" />
      </svg>
      <TextoEscena x={820} y={870} tam={120 * pop(f, otro) + 1} color="#ffffff">
        ?
      </TextoEscena>
      <TextoEscena x={540} y={340} tam={84 * pop(f, E("Verrier")) + 1} color="#f2d040" giro={-3}>
        Le Verrier
      </TextoEscena>
      <Cartel x={540} y={510} s={pop(f, ti)} fondo={ROJO} color="#ffffff" tam={52} giro={3}>
        ¡ALGO TIRA DE ÉL!
      </Cartel>
    </>
  );
};

// 6. «Envió sus cálculos a Berlín en 1846, y la primera noche que lo buscaron, allí estaba.»
const Berlin: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const al = E("allí");
  return (
    <>
      <Fondo nombre="observatorio" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={90 * pop(f, E("Berlín")) + 1} color="#f2d040" giro={-3}>
        Berlín
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={100 * pop(f, E("seis")) + 1} giro={3}>
        1846
      </TextoEscena>
      <Muneco id="n6" x={540} y={1260} escala={0.95} personaje={GALLE} luz={LUZ_DIA} pose={{ cara: f >= al ? "susto" : "normal", salto: f >= al ? Math.max(0, 1 - (f - al) / 6) : 0, manoB: { x: 170, y: -380 }, parpadeo: 2 }} />
      <Planeta x={830} y={700} r={60 * pop(f, al) + 1} id="n6p" />
      <Impacto x={830} y={700} t={(f - al) / 8} tam={260} />
      <Cartel x={540} y={680} s={pop(f, al)} fondo={ROJO} color="#ffffff" tam={60} giro={-4}>
        ¡ALLÍ ESTABA!
      </Cartel>
    </>
  );
};

// 7. «A menos de un grado de donde había dicho.»
const Grado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.15 });
  const gr = E("grado");
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Planeta x={570} y={900} r={70} id="n7" />
      <svg style={{ position: "absolute", left: 510, top: 880, overflow: "visible" }} width={1} height={1}>
        <g stroke={ROJO} strokeWidth={8} fill="none" transform={`scale(${pop(f, E("menos")) + 0.001})`}>
          <circle cx={0} cy={0} r={150} />
          <path d="M -200 0 L -110 0 M 110 0 L 200 0 M 0 -200 L 0 -110 M 0 110 L 0 200" />
        </g>
      </svg>
      <TextoEscena x={540} y={360} tam={110 * pop(f, gr) + 1} color="#f2d040" giro={-3}>
        {"< 1°"}
      </TextoEscena>
      <TextoEscena x={540} y={1250} tam={60 * pop(f, E("dicho")) + 1} giro={2}>
        ¡casi exacto!
      </TextoEscena>
    </>
  );
};

// 8. «Por eso, no completó su primera vuelta hasta julio de 2011.»
const Vuelta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.08 });
  const on = E("once");
  const tr = suave(f, 0, on, lineal);
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Sol x={540} y={920} r={36} />
      <Orbita cx={540} cy={920} rx={400} ry={260} t={tr} traza={tr} r={44} />
      <TextoEscena x={540} y={340} tam={110 * pop(f, E("julio")) + 1} color="#f2d040" giro={-3}>
        1846 → 2011
      </TextoEscena>
      <Cartel x={540} y={1260} s={pop(f, on)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡1 VUELTA!
      </Cartel>
      <Impacto x={540} y={660} t={(f - on) / 8} tam={260} />
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano de Le Verrier.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="estudio" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="n9" x={540} y={880 + 312 * escala} escala={escala} personaje={LEVERRIER} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Más de doscientos años antes, Galileo ya lo había visto.»
const Galileo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const ga = E("Galileo");
  return (
    <>
      <Fondo nombre="galileo" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={100 * pop(f, ga) + 1} color="#f2d040" giro={-3}>
        Galileo
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={70 * pop(f, E("doscientos")) + 1} giro={3}>
        +200 años antes
      </TextoEscena>
      <Muneco id="n10" x={480} y={1260} escala={0.95} personaje={GALILEO} luz={LUZ_DIA} pose={{ cara: "normal", manoB: { x: 170, y: -360 }, mira: 0.8, parpadeo: 7 }} />
      <Halo x={820} y={720} r={70 * pop(f, E("visto")) + 1} semilla={5} color="200,220,255" />
    </>
  );
};

// 11. «En 1612, mientras observaba Júpiter, apuntó un puntito de luz en su cuaderno.»
const Cuaderno: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const ju = E("Júpiter");
  const pu = E("puntito");
  const cu = E("cuaderno");
  return (
    <>
      <Fondo nombre="galileo" encuadre={enc} desenfoque={6} />
      <TextoEscena x={540} y={340} tam={130 * pop(f, E("doce")) + 1} color="#f2d040" giro={-3}>
        1612
      </TextoEscena>
      <div style={{ position: "absolute", left: 150, top: 560, width: 780, height: 560, background: "#efe2c0", border: `8px solid ${TINTA}`, borderRadius: 14, transform: `rotate(-2deg) scale(${pop(f, ju) + 0.001})` }}>
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={780} height={560}>
          <circle cx={320} cy={260} r={40} fill="none" stroke={TINTA} strokeWidth={6} />
          {[180, 230, 400, 460].map((x, i) => (
            <circle key={i} cx={x} cy={262} r={9} fill={TINTA} />
          ))}
          <text x={320} y={360} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill={TINTA}>Júpiter</text>
          <g opacity={suave(f, pu, pu + 8)}>
            <circle cx={640} cy={200} r={11} fill={ROJO} />
            <circle cx={640} cy={200} r={34} fill="none" stroke={ROJO} strokeWidth={6} />
          </g>
        </svg>
      </div>
      <TextoEscena x={700} y={1200} tam={60 * pop(f, cu) + 1} color={ROJO} giro={3}>
        ¡era Neptuno!
      </TextoEscena>
    </>
  );
};

// 12. «Pero pensó que era una estrella, y el planeta se le escapó.»
const Escapo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const es = E("estrella");
  const sc = E("escapó");
  const vuela = suave(f, sc, sc + 25);
  return (
    <>
      <Fondo nombre="galileo" encuadre={enc} />
      <Muneco id="n12" x={480} y={1260} escala={0.95} personaje={GALILEO} luz={LUZ_DIA} pose={{ cara: f >= sc ? "triste" : "normal", gota: f >= sc ? 1 : 0, mira: 0.8, parpadeo: 3 }} />
      <Planeta x={820 + vuela * 400} y={700 - vuela * 500} r={40} id="n12p" />
      <TextoEscena x={540} y={340} tam={90 * pop(f, es) + 1} color="#ffffff" giro={-3}>
        ¿una estrella?
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, sc)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡SE LE ESCAPÓ!
      </Cartel>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys133",
    fondos: ["espacio", "estudio", "observatorio", "galileo"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerEspacio(false), empieza: null, entrada: "nada" },
      { C: Distancia, empieza: "Está a cuatro", entrada: "barrido" },
      { C: Anos, empieza: "Tan lejos", entrada: "barrido" },
      { C: Matematicas, empieza: "Y no lo", entrada: "barrido" },
      { C: Urano, empieza: "Urano no", entrada: "barrido" },
      { C: Berlin, empieza: "Envió", entrada: "barrido" },
      { C: Grado, empieza: "A menos", entrada: "fundido" },
      { C: Vuelta, empieza: "Por eso", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Galileo, empieza: "Más de doscientos", entrada: "barrido" },
      { C: Cuaderno, empieza: "En mil seiscientos", entrada: "fundido" },
      { C: Escapo, empieza: "Pero pensó", entrada: "barrido" },
      { C: hacerEspacio(true), empieza: "Así que cuando", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "kilómetros" },
      { archivo: "ding.wav", en: "ciento" },
      { archivo: "pop.wav", en: "matemáticas" },
      { archivo: "golpe.wav", en: "tiraba" },
      { archivo: "impacto.wav", en: "allí" },
      { archivo: "ding.wav", en: "grado" },
      { archivo: "aplausos.wav", en: "once", vol: 0.4, corta: 50 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "Galileo" },
      { archivo: "ding.wav", en: "puntito" },
      { archivo: "whoosh.wav", en: "escapó" },
    ],
  },
  LEVERRIER,
  { bucle: "Así que cuando" },
);
