// Short 119 · El kétchup se vendía como medicina (1834) y el primero era salsa de pescado. Fondos: botica, puerto, cocina.
// Guion: animadas/119-ketchup-medicina/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const MEDICO: Personaje = { ropa: "#2a2a3a", ropaOscura: "#1c1c28", botones: "#e8c04a", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#1c1c28", pelo: "#6a4a2a", bigote: "#6a4a2a", zapatos: "#2a1a10" };
const MILES: Personaje = { ropa: "#6a3a2a", ropaOscura: "#4e2a1e", botones: "#e8c04a", delantal: "#d8c9a8", sombrero: "bombin", colorSombrero: "#3a2418", pelo: "#3a2418", bigote: "#3a2418", zapatos: "#2a1a10" };
const PESCADOR: Personaje = { ropa: "#3a6aa0", ropaOscura: "#2c5280", botones: null, sombrero: "ninguno", pelo: "#111111", zapatos: "#3a2a20" };
const MARINERO: Personaje = { ropa: "#1f3a6a", ropaOscura: "#162c52", botones: "#e8c04a", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#1f3a6a", pelo: "#c9a46a", bigote: "#c9a46a", zapatos: "#2a1a10" };
const COCINERA: Personaje = { ropa: "#a83a3a", ropaOscura: "#862e2e", botones: null, delantal: "#f2ede0", sombrero: "gorro", colorSombrero: "#f2ede0", pelo: "#6a4a2a", vestido: "#a83a3a", zapatos: "#3a2a20" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad) medido en los mapas de profundidad.
const BO = { u: 0.42, v: 0.92, d: 0.62 };
const PU = { u: 0.44, v: 0.9, d: 0.5 };
const CO = { u: 0.42, v: 0.9, d: 0.75 };

/** Botella de kétchup antigua (base en x,y). */
const Botella: React.FC<{ x: number; y: number; k: number; giro?: number }> = ({ x, y, k, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -60 0 L -60 -180 C -60 -230 -25 -240 -25 -280 L -25 -330 L 25 -330 L 25 -280 C 25 -240 60 -230 60 -180 L 60 0 Z" fill="#c8201a" />
      <rect x={-30} y={-360} width={60} height={34} fill="#f2ede0" />
      <rect x={-50} y={-150} width={100} height={80} fill="#f6e7b8" />
      <path d="M -30 -110 h 60 M -30 -90 h 40" strokeWidth={5} />
      <path d="M -40 -40 Q -30 -170 -20 -200" fill="none" stroke="#ff8a7a" strokeWidth={8} opacity={0.7} />
    </g>
  </svg>
);

/** Tomate (centro x,y, radio r). */
const Tomate: React.FC<{ x: number; y: number; r: number; tachado?: number }> = ({ x, y, r, tachado = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeWidth={Math.max(4, r * 0.07)} strokeLinejoin="round">
      <path d={`M ${-r} 0 C ${-r} ${-r * 0.9} ${r} ${-r * 0.9} ${r} 0 C ${r} ${r * 0.95} ${-r} ${r * 0.95} ${-r} 0 Z`} fill="#e33a2a" />
      <path d={`M 0 ${-r * 0.65} L ${-r * 0.35} ${-r * 0.85} L ${-r * 0.1} ${-r * 0.6} L 0 ${-r * 0.95} L ${r * 0.1} ${-r * 0.6} L ${r * 0.35} ${-r * 0.85} Z`} fill="#4a9a3a" />
      <ellipse cx={-r * 0.4} cy={-r * 0.2} rx={r * 0.15} ry={r * 0.25} fill="#ff9a8a" stroke="none" />
    </g>
    {tachado > 0 && (
      <g stroke={ROJO} strokeWidth={r * 0.18} strokeLinecap="round" opacity={tachado}>
        <path d={`M ${-r * 1.1} ${-r * 1.1} L ${r * 1.1} ${r * 1.1} M ${r * 1.1} ${-r * 1.1} L ${-r * 1.1} ${r * 1.1}`} />
      </g>
    )}
  </svg>
);

/** Frasco de pastillas (base en x,y). */
const Frasco: React.FC<{ x: number; y: number; k: number; etiqueta?: string }> = ({ x, y, k, etiqueta = "TOMATE" }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${k})`, transformOrigin: "50% 100%" }}>
    <svg style={{ overflow: "visible" }} width={1} height={1}>
      <g stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <rect x={-70} y={-220} width={140} height={220} rx={20} fill="#a8d8c8" opacity={0.95} />
        <rect x={-55} y={-250} width={110} height={36} rx={6} fill="#6a3a2a" />
        {[[-30, -40], [10, -50], [35, -30], [-15, -75], [20, -85]].map(([px, py], i) => (
          <ellipse key={i} cx={px} cy={py} rx={16} ry={11} fill="#e33a2a" strokeWidth={4} />
        ))}
        <rect x={-60} y={-170} width={120} height={60} fill="#f6e7b8" />
      </g>
    </svg>
    <div style={{ position: "absolute", left: -60, top: -165, width: 120, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 22, color: ROJO }}>{etiqueta}</div>
  </div>
);

/** Tinaja de barro con un pez asomando (base en x,y). */
const Tinaja: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M 30 -230 L 110 -330 L 90 -260 L 150 -300 Z" fill="#9ab8c8" />
      <ellipse cx={75} cy={-300} rx={70} ry={30} fill="#9ab8c8" transform="rotate(-50 75 -300)" />
      <path d="M -70 -220 L 70 -220 L 60 -190 C 130 -150 130 -40 80 -10 L -80 -10 C -130 -40 -130 -150 -60 -190 Z" fill="#8a5a3a" />
      <ellipse cx={0} cy={-220} rx={70} ry={16} fill="#3a2418" />
    </g>
  </svg>
);

/** Ingrediente dibujado: nuez, seta u ostra (centro x,y). */
const Ingrediente: React.FC<{ x: number; y: number; k: number; tipo: "nuez" | "seta" | "ostra" }> = ({ x, y, k, tipo }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      {tipo === "nuez" && (
        <>
          <ellipse cx={0} cy={0} rx={80} ry={95} fill="#b8864a" />
          <path d="M 0 -95 L 0 95 M -50 -50 Q -20 -30 -50 0 Q -20 30 -50 60 M 50 -50 Q 20 -30 50 0 Q 20 30 50 60" fill="none" strokeWidth={5} />
        </>
      )}
      {tipo === "seta" && (
        <>
          <rect x={-30} y={-20} width={60} height={110} rx={20} fill="#f2ede0" />
          <path d="M -110 -10 C -110 -120 110 -120 110 -10 Z" fill="#a86a3a" />
          <circle cx={-40} cy={-60} r={12} fill="#f2ede0" strokeWidth={3} />
          <circle cx={30} cy={-75} r={10} fill="#f2ede0" strokeWidth={3} />
        </>
      )}
      {tipo === "ostra" && (
        <>
          <path d="M -110 0 C -100 -90 100 -100 110 -10 C 90 60 -90 70 -110 0 Z" fill="#9aa0a8" />
          <path d="M -90 -5 C -60 -60 60 -60 90 -10 C 60 30 -60 35 -90 -5 Z" fill="#e8e2da" />
          <circle cx={10} cy={-12} r={20} fill="#fffaf0" strokeWidth={4} />
        </>
      )}
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: el boticario en la botica, con una botella de kétchup en la mano.
const hacerBotica = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(BO.u - 0.05, BO.v, BO.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="botica" encuadre={enc} />
        <Muneco id="b1" x={p.x} y={p.y} escala={e} personaje={MEDICO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -330 }, enMano: <svg style={{ overflow: "visible" }} width={1} height={1}><g transform="scale(0.55) translate(0 60)"><path d="M -60 0 L -60 -180 C -60 -230 -25 -240 -25 -280 L -25 -330 L 25 -330 L 25 -280 C 25 -240 60 -230 60 -180 L 60 0 Z" fill="#c8201a" stroke={TINTA} strokeWidth={10} /><rect x={-50} y={-150} width={100} height={80} fill="#f6e7b8" stroke={TINTA} strokeWidth={8} /></g></svg>, mira: 0.7, parpadeo: 12 }} />
        <Frasco x={p.x + e * 300} y={p.y - e * 20} k={e * 0.9} etiqueta="MEDICINA" />
      </>
    );
  };
  return Inicio;
};

// 2. «En mil ochocientos treinta y cuatro, un médico de Ohio anunció algo increíble.»
const Medico: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BO.u - 0.1, BO.v, BO.d);
  const inc = E("increíble");
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} />
      <TextoEscena x={600} y={330} tam={150 * pop(f, E("treinta")) + 1} color="#f2d040" giro={-3}>
        1834
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={72 * pop(f, E("Ohio")) + 1}>un médico de Ohio</TextoEscena>
      <Muneco id="b2" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={MEDICO} luz={LUZ_INTERIOR} pose={{ cara: f >= inc ? "feliz" : "chulo", manoA: f >= inc ? { x: -170, y: -400 } : null, manoB: f >= inc ? { x: 170, y: -400 } : null, mira: 0.5, parpadeo: 5 }} />
    </>
  );
};

// 3. «Decía que el tomate curaba la diarrea, la indigestión y hasta el reumatismo.»
const Cura: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const to = E("tomate");
  const males = [
    ["diarrea", 480],
    ["indigestión", 620],
    ["reumatismo", 760],
  ] as const;
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} desenfoque={10} />
      <Halo x={540} y={1060} r={260 * suave(f, to, to + 8) + 1} semilla={4} color="255,200,120" />
      <Tomate x={540} y={1060} r={170 * pop(f, to) + 1} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("curaba")) + 1} color="#7bc043" giro={-3}>
        ¡cura!
      </TextoEscena>
      {males.map(([m, y]) => (
        <TextoEscena key={m} x={540} y={y} tam={80 * pop(f, E(m)) + 1} giro={2}>
          {m}
        </TextoEscena>
      ))}
    </>
  );
};

// 4. «Y publicó recetas de kétchup como remedio.»
const Recetas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BO.u - 0.12, BO.v, BO.d);
  const re = E("recetas");
  const k = pop(f, re);
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} desenfoque={3} />
      <div style={{ position: "absolute", left: 700, top: 760, width: 320, height: 420, transform: `translate(-50%,-50%) rotate(6deg) scale(${k + 0.001})`, background: "#f6ecd0", border: `8px solid ${TINTA}`, borderRadius: 10, padding: 24, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: TINTA, lineHeight: 1.3 }}>
        RECETA
        <div style={{ fontSize: 30, fontWeight: 700, marginTop: 14 }}>kétchup de tomate</div>
        <div style={{ fontSize: 30, fontWeight: 700, color: ROJO, marginTop: 14 }}>tómese a cucharadas</div>
      </div>
      <TextoEscena x={600} y={340} tam={110 * pop(f, E("remedio")) + 1} color={ROJO} giro={-3}>
        remedio
      </TextoEscena>
      <Muneco id="b4" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={MEDICO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -330 }, mira: 0.7, parpadeo: 8 }} />
    </>
  );
};

// 5. «Pronto, un tal Archibald Miles empezó a vender pastillas de tomate.»
const Miles: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BO.u - 0.12, BO.v, BO.d);
  const e = escalaMuneco(p, 0.3);
  const pa = E("pastillas");
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={85 * pop(f, E("Miles")) + 1}>Archibald Miles</TextoEscena>
      <TextoEscena x={540} y={490} tam={75 * pop(f, pa) + 1} color={ROJO} giro={-3}>
        pastillas de tomate
      </TextoEscena>
      <Frasco x={p.x + e * 300} y={p.y - e * 20} k={e * 0.95 * pop(f, pa) + 0.001} />
      <Muneco id="b5" x={p.x} y={p.y} escala={e} personaje={MILES} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 200, y: -260 }, mira: 0.7, parpadeo: 4 }} />
    </>
  );
};

// 6. «Se vendían como milagrosas, y salieron montones de imitadores.»
const Imitadores: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const mi = E("milagrosas");
  const im = E("imitadores");
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, mi) + 1} color="#f2d040" giro={-4}>
        ¡milagrosas!
      </TextoEscena>
      <Halo x={540} y={330} r={260 * suave(f, mi, mi + 8) + 1} semilla={6} color="255,230,140" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Frasco key={i} x={220 + (i % 3) * 320} y={i < 3 ? 900 : 1180} k={0.9 * pop(f, im + i * 3) + 0.001} etiqueta={["TOMATE", "TOMATINA", "TOMATEX", "TOMATÓN", "TOMATE+", "TOMATIL"][i]} />
      ))}
      <TextoEscena x={540} y={500} tam={90 * pop(f, im) + 1}>imitadores</TextoEscena>
    </>
  );
};

// 7. «Hasta que los análisis revelaron que algunas no llevaban ni rastro de tomate: eran laxantes.»
const Laxantes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ra = E("rastro");
  const la = E("laxantes");
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("análisis")) + 1} giro={-3}>
        análisis
      </TextoEscena>
      <Tomate x={540} y={760} r={150} tachado={suave(f, ra, ra + 5)} />
      <TextoEscena x={540} y={1000} tam={110 * pop(f, ra) + 1} color={ROJO} giro={3}>
        0 % tomate
      </TextoEscena>
      <TextoEscena x={540} y={1160} tam={120 * pop(f, la) + 1} color="#7bc043" giro={-3}>
        ¡laxantes!
      </TextoEscena>
      <Impacto x={540} y={1160} t={(f - la) / 8} tam={300} />
    </>
  );
};

// 8. «Y hacia mil ochocientos cincuenta, la moda se hundió.»
const Hundio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BO.u - 0.1, BO.v, BO.d);
  const hu = E("hundió");
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,10,30,0.4)", opacity: suave(f, hu - 6, hu + 6) }} />
      <TextoEscena x={600} y={330} tam={140 * pop(f, E("cincuenta")) + 1} color="#f2d040" giro={-3}>
        1850
      </TextoEscena>
      <Flecha x={800} y={520 + 120 * pop(f, hu)} largo={300 * pop(f, hu) + 1} giro={180} />
      <Muneco id="b8" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={MILES} luz={LUZ_INTERIOR} pose={{ cara: f >= hu ? "triste" : "normal", gota: suave(f, hu, dur, lineal), parpadeo: 2 }} />
    </>
  );
};

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 9. «Pero esto es de lo que nadie habla...» Primer plano del médico.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="botica" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="b9" x={540} y={880 + 312 * escala} escala={escala} personaje={MEDICO} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «El primer kétchup ni siquiera llevaba tomate.»
const SinTomate: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const ll = E("llevaba");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} desenfoque={6} />
      <TextoEscena x={540} y={340} tam={78 * pop(f, E("primer")) + 1} color="#f2d040" giro={-3}>
        el primer kétchup...
      </TextoEscena>
      <Tomate x={540} y={850} r={180} tachado={suave(f, ll, ll + 6)} />
      <TextoEscena x={540} y={1120} tam={120 * pop(f, ll) + 1} color={ROJO} giro={3}>
        ¡sin tomate!
      </TextoEscena>
    </>
  );
};

// 11. «Su nombre viene de kechiap, una salsa china de pescado fermentado.»
const Kechiap: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u - 0.12, PU.v, PU.d);
  const e = escalaMuneco(p, 0.3);
  const ke = E("kechiap");
  const pe = E("pescado");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={600} y={330} tam={140 * pop(f, ke) + 1} color={ROJO} giro={-4}>
        kê-tsiap
      </TextoEscena>
      <Impacto x={600} y={330} t={(f - ke) / 8} tam={300} />
      <TextoEscena x={600} y={490} tam={80 * pop(f, pe) + 1}>salsa de pescado</TextoEscena>
      <Tinaja x={p.x + e * 290} y={p.y} k={e * 0.85 * pop(f, pe) + 0.001} />
      <Muneco id="b11" x={p.x} y={p.y} escala={e} personaje={PESCADOR} luz={LUZ_ATARDECER} pose={{ cara: "feliz", manoB: { x: 180, y: -300 }, mira: 0.7, parpadeo: 6 }} />
    </>
  );
};

// 12. «Los británicos la probaron en Asia y quisieron copiarla.»
const Britanicos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.52, y: 0.62, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u - 0.12, PU.v, PU.d);
  const e = escalaMuneco(p, 0.3);
  const pr = E("probaron");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={600} y={330} tam={100 * pop(f, E("británicos")) + 1}>los británicos</TextoEscena>
      <TextoEscena x={600} y={490} tam={110 * pop(f, E("copiarla")) + 1} color="#f2d040" giro={-3}>
        ¡a copiarla!
      </TextoEscena>
      <Tinaja x={p.x + e * 290} y={p.y} k={e * 0.85} />
      <Muneco id="b12" x={p.x} y={p.y} escala={e} personaje={MARINERO} luz={LUZ_ATARDECER} pose={{ cara: f >= pr + 8 ? "feliz" : "normal", manoB: { x: 170, y: -320 }, mira: 0.7, parpadeo: 9 }} />
    </>
  );
};

// 13. «Durante un siglo, en Inglaterra se hizo con nueces, setas y hasta ostras.»
const Ingredientes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CO.u - 0.14, CO.v, CO.d);
  const cosas = [
    ["nuez", "nueces", 270],
    ["seta", "setas", 540],
    ["ostra", "ostras", 810],
  ] as const;
  return (
    <>
      <Fondo nombre="cocina" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("Inglaterra")) + 1}>Inglaterra</TextoEscena>
      {cosas.map(([tipo, palabra, x]) => (
        <React.Fragment key={tipo}>
          <Ingrediente x={x} y={560} k={0.9 * pop(f, E(palabra)) + 0.001} tipo={tipo} />
          <TextoEscena x={x} y={720} tam={50 * pop(f, E(palabra)) + 1} color="#f2d040">
            {palabra}
          </TextoEscena>
        </React.Fragment>
      ))}
      <Muneco id="b13" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={COCINERA} luz={LUZ_INTERIOR} pose={{ cara: f >= E("ostras") ? "susto" : "feliz", mira: 0.6, parpadeo: 3 }} />
    </>
  );
};

// 14. «El tomate llegó mucho después: Heinz lo embotelló en mil ochocientos setenta y seis.»
const Heinz: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const em = E("embotelló");
  const se = E("setenta");
  return (
    <>
      <Fondo nombre="cocina" encuadre={enc} desenfoque={10} />
      <Tomate x={330} y={1000} r={130 * pop(f, E("llegó")) + 1} />
      <Halo x={720} y={900} r={260 * suave(f, em, em + 8) + 1} semilla={8} color="255,200,120" />
      <Botella x={720} y={1150} k={1.1 * pop(f, em) + 0.001} />
      <TextoEscena x={540} y={340} tam={160 * pop(f, se) + 1} color={ROJO} giro={-4}>
        1876
      </TextoEscena>
      <Impacto x={540} y={340} t={(f - se) / 8} tam={320} />
      <TextoEscena x={540} y={500} tam={80 * pop(f, E("Heinz")) + 1}>Heinz lo embotella</TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys119",
    fondos: ["botica", "puerto", "cocina"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerBotica(false), empieza: null, entrada: "nada" },
      { C: Medico, empieza: "En mil", entrada: "barrido" },
      { C: Cura, empieza: "Decía", entrada: "barrido" },
      { C: Recetas, empieza: "Y publicó", entrada: "fundido" },
      { C: Miles, empieza: "Pronto", entrada: "barrido" },
      { C: Imitadores, empieza: "Se vendían", entrada: "barrido" },
      { C: Laxantes, empieza: "Hasta que", entrada: "barrido" },
      { C: Hundio, empieza: "Y hacia", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: SinTomate, empieza: "El primer", entrada: "barrido" },
      { C: Kechiap, empieza: "Su nombre", entrada: "fundido" },
      { C: Britanicos, empieza: "Los británicos", entrada: "barrido" },
      { C: Ingredientes, empieza: "Durante", entrada: "barrido" },
      { C: Heinz, empieza: "El tomate", vez: 1, entrada: "fundido" },
      { C: hacerBotica(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "treinta" },
      { archivo: "pop.wav", en: "tomate" },
      { archivo: "ding.wav", en: "reumatismo" },
      { archivo: "pop.wav", en: "recetas" },
      { archivo: "monedas.wav", en: "pastillas" },
      { archivo: "aplausos.wav", en: "milagrosas", vol: 0.4, corta: 40 },
      { archivo: "golpe.wav", en: "rastro" },
      { archivo: "claxon.wav", en: "laxantes", vol: 0.4 },
      { archivo: "whoosh.wav", en: "hundió" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "llevaba" },
      { archivo: "impacto.wav", en: "kechiap" },
      { archivo: "pop.wav", en: "nueces" },
      { archivo: "pop.wav", en: "setas" },
      { archivo: "pop.wav", en: "ostras" },
      { archivo: "impacto.wav", en: "setenta" },
    ],
  },
  MEDICO,
  { bucle: "Así que" },
);
