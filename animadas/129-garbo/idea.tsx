// Short 129 · Garbo: Juan Pujol, el espía español que engañó a Hitler el Día D (MI5; The National WWII Museum).
// Fondos: lisboa, oficina (Londres), costa (Normandía), tropico (Venezuela). GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
// Sin símbolos nazis ni líderes en pantalla: el engaño se cuenta con mapas, papeles y medallas genéricas. Tono divulgativo.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Impacto, LineasVelocidad, Niebla, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const GARBO: Personaje = { ropa: "#b89a6a", ropaOscura: "#977c52", botones: "#3a2a1a", sombrero: "bombin", colorSombrero: "#2c2a30", pelo: "#2a1a10", bigote: "#2a1a10", zapatos: "#2a1a10", fijo: true };
const BRITANICO: Personaje = { ropa: "#8a7a4a", ropaOscura: "#6e613a", botones: "#d0b060", sombrero: "gorra", colorSombrero: "#6e613a", pelo: "#c8a060", bigote: "#c8a060", zapatos: "#2a1a10", fijo: true };
const HISTORIADOR: Personaje = { ropa: "#4a6a9a", ropaOscura: "#3a5480", botones: "#f0f0f0", sombrero: "ninguno", pelo: "#6a5040", zapatos: "#2a2a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const LI = { u: 0.5, v: 0.92, d: 0.7 };
const OF = { u: 0.5, v: 0.95, d: 0.85 };
const CO = { u: 0.5, v: 0.92, d: 0.85 };
const TR = { u: 0.5, v: 0.92, d: 0.72 };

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

/** Hoja de papel con renglones (centro en x,y). */
const Hoja: React.FC<{ x: number; y: number; k: number; giro?: number; sello?: boolean }> = ({ x, y, k, giro = 0, sello }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <rect x={-80} y={-105} width={160} height={210} fill="#f6ecd0" />
      {[-70, -40, -10, 20, 50].map((y) => <line key={y} x1={-55} y1={y} x2={55} y2={y} strokeWidth={4} />)}
      {sello && <circle cx={35} cy={70} r={24} fill="none" stroke={ROJO} strokeWidth={7} />}
    </g>
  </svg>
);

/** Guía turística (libro abierto). */
const Guia: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -170 -100 L 0 -80 L 0 100 L -170 80 Z" fill="#c23a2a" />
      <path d="M 170 -100 L 0 -80 L 0 100 L 170 80 Z" fill="#c23a2a" />
      <path d="M -150 -85 L -5 -68 L -5 85 L -150 68 Z" fill="#f6ecd0" strokeWidth={5} />
      <path d="M 150 -85 L 5 -68 L 5 85 L 150 68 Z" fill="#f6ecd0" strokeWidth={5} />
      <path d="M -120 -20 L -80 -50 L -40 -10 L -60 30 Z" fill="#9ac08a" strokeWidth={4} />
      {[-40, -10, 20, 50].map((y) => <line key={y} x1={30} y1={y - 20} x2={125} y2={y - 10} strokeWidth={4} />)}
    </g>
  </svg>
);

/** Espía de mentira: silueta discontinua con sombrero (pies en x,y). */
const Fantasma: React.FC<{ x: number; y: number; k: number; o: number }> = ({ x, y, k, o }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: o }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke="#f2f2f2" strokeWidth={7} strokeDasharray="16 12" fill="rgba(240,240,255,0.25)">
      <path d="M -45 0 L -50 -120 Q 0 -150 50 -120 L 45 0 Z" />
      <circle cx={0} cy={-175} r={40} />
      <path d="M -60 -205 L 60 -205 M -35 -205 L -30 -240 L 30 -240 L 35 -205" fill="none" />
    </g>
  </svg>
);

/** Mapa del canal de la Mancha (Inglaterra arriba, Francia abajo). */
const Mapa: React.FC<{ s: number; normandia: number; calais: number; cascos: number }> = ({ s, normandia, calais, cascos }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 540, top: 820, width: 900, height: 820, transform: `translate(-50%,-50%) scale(${s + 0.001}) rotate(-2deg)`, background: "#7fb0d8", border: `10px solid ${TINTA}`, borderRadius: 24, overflow: "hidden" }}>
      <svg width={900} height={820} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M 0 0 L 900 0 L 900 180 C 760 230 640 200 560 260 C 450 300 300 250 200 300 C 120 330 60 290 0 310 Z" fill="#a8c890" stroke={TINTA} strokeWidth={8} />
        <path d="M 0 560 C 120 520 220 600 330 560 C 430 520 520 470 640 440 C 720 420 800 380 900 360 L 900 820 L 0 820 Z" fill="#c8c890" stroke={TINTA} strokeWidth={8} />
        <circle cx={280} cy={590} r={18} fill={TINTA} />
        <circle cx={760} cy={420} r={18} fill={ROJO} stroke={TINTA} strokeWidth={6} />
        {Array.from({ length: 14 }, (_, i) => {
          const cx = 620 + (i % 7) * 40;
          const cy = 520 + Math.floor(i / 7) * 60 + Math.sin(f * 0.15 + i) * 3;
          return <path key={i} d={`M ${cx - 18} ${cy} Q ${cx} ${cy - 34} ${cx + 18} ${cy} Z`} fill="#6a6a5a" stroke={TINTA} strokeWidth={4} opacity={suave(cascos, i * 0.05, i * 0.05 + 0.2)} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 90, top: 640, fontFamily: "Montserrat", fontWeight: 900, fontSize: 46, color: TINTA }}>Normandía</div>
      <div style={{ position: "absolute", left: 470, top: 400, fontFamily: "Montserrat", fontWeight: 900, fontSize: 52, color: ROJO }}>Calais</div>
      <div style={{ position: "absolute", left: 300, top: 60, fontFamily: "Montserrat", fontWeight: 900, fontSize: 46, color: TINTA }}>Inglaterra</div>
      {normandia > 0 && (
        <div style={{ position: "absolute", left: 40, top: 700, transform: `scale(${normandia}) rotate(-6deg)`, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#fff", background: TINTA, padding: "6px 16px", borderRadius: 10 }}>«distracción»</div>
      )}
      <div style={{ position: "absolute", left: 0, top: 0 }}>
        <Flecha x={700} y={150} largo={230 * calais + 1} giro={168} />
      </div>
    </div>
  );
};

/** Medalla redonda con cinta (centro de la medalla en x,y). */
const Medalla: React.FC<{ x: number; y: number; k: number; cinta: string; metal: string }> = ({ x, y, k, cinta, metal }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -50 -230 L 50 -230 L 30 -80 L -30 -80 Z" fill={cinta} />
      <circle cx={0} cy={0} r={90} fill={metal} />
      <circle cx={0} cy={0} r={60} fill="none" strokeWidth={5} />
      <path d="M 0 -35 L 10 -10 L 36 -10 L 15 6 L 23 32 L 0 16 L -23 32 L -15 6 L -36 -10 L -10 -10 Z" fill="#fff6c8" strokeWidth={5} />
    </g>
  </svg>
);

/** Lápida falsa (base en x,y). */
const Lapida: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -110 0 L -110 -220 Q 0 -320 110 -220 L 110 0 Z" fill="#9a9aa2" />
      <text x={0} y={-170} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill={TINTA} stroke="none">R.I.P.</text>
      <text x={0} y={-100} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={46} fill={TINTA} stroke="none">1949</text>
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: Garbo en una calle de Lisboa, con un papel secreto.
const hacerLisboa = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(LI.u, LI.v, LI.d);
    const e = escalaMuneco(p, 0.32);
    return (
      <>
        <Fondo nombre="lisboa" encuadre={enc} />
        <Muneco id="g1" x={p.x} y={p.y} escala={e} personaje={GARBO} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 150, y: -230 + Math.sin(f * 0.1) * 6 }, enMano: <Hoja x={0} y={-60} k={0.5} giro={8} sello />, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Se llamaba Juan Pujol, era de Barcelona y quería luchar contra el dictador.»
const Pujol: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LI.u + 0.1, LI.v, LI.d);
  const e = escalaMuneco(p, 0.32);
  return (
    <>
      <Fondo nombre="lisboa" encuadre={enc} desenfoque={4} />
      <Cartel x={540} y={330} s={pop(f, E("Juan"))} tam={76}>
        JUAN PUJOL
      </Cartel>
      <TextoEscena x={540} y={520} tam={100 * pop(f, E("Barcelona")) + 1} color="#f2d040" giro={3}>
        Barcelona
      </TextoEscena>
      <Muneco id="g2" x={p.x} y={p.y} escala={e} personaje={GARBO} luz={LUZ_DIA} pose={{ cara: f >= E("luchar") ? "enfadado" : "normal", manoA: f >= E("luchar") ? { x: -120, y: -400 } : null, mira: -0.5, parpadeo: 6 }} />
    </>
  );
};

// 3. «Los británicos no lo quisieron como espía.»
const NoBritanicos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u, OF.v, OF.d);
  const e = escalaMuneco(p, 0.3);
  const no = E("quisieron");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <TextoEscena x={540} y={360} tam={150 * pop(f, no) + 1} color={ROJO} giro={-4}>
        ¡NO!
      </TextoEscena>
      <Impacto x={540} y={360} t={(f - no) / 8} tam={260} />
      <Muneco id="g3a" x={p.x - e * 170} y={p.y} escala={e} personaje={BRITANICO} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", manoB: f >= no ? { x: 160 + Math.sin(f * 0.6) * 30, y: -330 } : null, mira: 0.6, parpadeo: 3 }} />
      <Muneco id="g3b" x={p.x + e * 170} y={p.y} escala={e} personaje={GARBO} luz={LUZ_INTERIOR} pose={{ cara: f >= no ? "triste" : "feliz", mira: -0.6, parpadeo: 9 }} />
    </>
  );
};

// 4. «Así que se ofreció a los alemanes, para engañarlos.»
const Alemanes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LI.u - 0.05, LI.v, LI.d);
  const e = escalaMuneco(p, 0.34);
  return (
    <>
      <Fondo nombre="lisboa" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("ofreció")) + 1} color="#f2d040" giro={-3}>
        doble juego
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, E("engañarlos"))} fondo={ROJO} color="#ffffff" tam={66} giro={3}>
        ¡A ENGAÑAR!
      </Cartel>
      <Muneco id="g4" x={p.x} y={p.y} escala={e} personaje={GARBO} luz={LUZ_DIA} pose={{ cara: f >= E("engañarlos") ? "chulo" : "normal", manoA: { x: -60, y: -300 }, mira: 0.8, parpadeo: 5 }} />
    </>
  );
};

// 5. «Desde Lisboa, les mandaba informes falsos sobre Inglaterra, sacados de guías turísticas.»
const Informes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const inf = E("informes");
  const gu = E("guías");
  return (
    <>
      <Fondo nombre="lisboa" encuadre={enc} desenfoque={8} />
      {[0, 1, 2, 3].map((i) => {
        const t = suave(f, inf + i * 6, inf + i * 6 + 40, lineal);
        return <Hoja key={i} x={200 + i * 30 + t * 600} y={1100 - t * 700 - i * 40} k={0.9} giro={-20 + t * 60 + i * 10} />;
      })}
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("falsos")) + 1} color={ROJO} giro={-3}>
        FALSOS
      </TextoEscena>
      <Guia x={540} y={1020} k={1.6 * pop(f, gu) + 0.01} />
      <TextoEscena x={540} y={760} tam={70 * pop(f, gu) + 1} color="#f2d040" giro={3}>
        guía turística
      </TextoEscena>
    </>
  );
};

// 6. «Al final, los británicos lo ficharon y le llamaron Garbo, como la actriz.»
const Fichan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u, OF.v, OF.d);
  const e = escalaMuneco(p, 0.3);
  const fi = E("ficharon");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Cartel x={540} y={340} s={pop(f, E("Garbo"))} fondo={ROJO} color="#ffffff" tam={96} giro={-3}>
        GARBO
      </Cartel>
      <TextoEscena x={540} y={540} tam={64 * pop(f, E("actriz")) + 1} color="#f2d040" giro={3}>
        como la actriz
      </TextoEscena>
      <Muneco id="g6a" x={p.x - e * 150} y={p.y} escala={e} personaje={BRITANICO} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: f >= fi ? { x: 140, y: -200 } : null, mira: 0.6, parpadeo: 3 }} />
      <Muneco id="g6b" x={p.x + e * 150} y={p.y} escala={e} personaje={GARBO} luz={LUZ_INTERIOR} pose={{ cara: f >= fi ? "feliz" : "normal", manoA: f >= fi ? { x: -140, y: -200 } : null, mira: -0.6, parpadeo: 9 }} />
    </>
  );
};

// 7. «Juntos inventaron veintisiete espías... que no existían.»
const Red: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u, OF.v, OF.d);
  const e = escalaMuneco(p, 0.3);
  const ve = E("veintisiete");
  const ex = E("existían");
  const o = 1 - 0.75 * suave(f, ex, ex + 15);
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={3} />
      {Array.from({ length: 9 }, (_, i) => {
        const fila = Math.floor(i / 3);
        const col = i % 3;
        return <Fantasma key={i} x={200 + col * 280 + (fila % 2) * 60} y={800 + fila * 200} k={0.8 * pop(f, ve + i * 2)} o={o} />;
      })}
      <TextoEscena x={540} y={330} tam={140 * pop(f, ve) + 1} color="#f2d040" giro={-3}>
        27 espías
      </TextoEscena>
      <Cartel x={540} y={1180} s={pop(f, ex)} fondo={ROJO} color="#ffffff" tam={54} giro={3}>
        ¡INVENTADOS!
      </Cartel>
      <Muneco id="g7" x={p.x + e * 200} y={p.y} escala={e * 0.9} personaje={GARBO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: -0.8, parpadeo: 5 }} />
    </>
  );
};

// 8. «En el cuarenta y cuatro llegó su gran mentira.»
const Cuarenta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.15 });
  const me = E("mentira");
  return (
    <>
      <Fondo nombre="costa" encuadre={enc} />
      <Niebla y={1000} opacidad={0.35} />
      <TextoEscena x={540} y={360} tam={170 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={-3}>
        1944
      </TextoEscena>
      <Cartel x={540} y={600} s={pop(f, me)} fondo={ROJO} color="#ffffff" tam={66} giro={3}>
        LA GRAN MENTIRA
      </Cartel>
      <Impacto x={540} y={600} t={(f - me) / 8} tam={300} />
    </>
  );
};

// 9. «Dijo que Normandía era una distracción, y que el ataque de verdad sería por Calais.»
const Engano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.08 });
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={10} />
      <Mapa s={pop(f, 0)} normandia={pop(f, E("distracción"))} calais={pop(f, E("Calais"))} cascos={0} />
      <TextoEscena x={540} y={300} tam={84 * pop(f, E("verdad")) + 1} color="#f2d040" giro={-3}>
        ¿el ataque?
      </TextoEscena>
    </>
  );
};

// 10. «Hitler le creyó, y dejó a todo un ejército esperando en vano.»
const Espera: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.22 + suave(g, 0, dur, lineal) * 0.08 });
  const ej = E("ejército");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={10} />
      <Mapa s={1} normandia={1} calais={1} cascos={suave(f, ej, ej + 25, lineal)} />
      <TextoEscena x={540} y={300} tam={90 * pop(f, E("creyó")) + 1} color={ROJO} giro={-3}>
        ¡se lo creyó!
      </TextoEscena>
      <TextoEscena x={540} y={1300} tam={70 * pop(f, E("vano")) + 1} color="#f2d040" giro={3}>
        esperando...
      </TextoEscena>
    </>
  );
};

// 11. «Pero esto es de lo que nadie habla...» Primer plano de Garbo.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="g11" x={540} y={880 + 312 * escala} escala={escala} personaje={GARBO} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 12. «Los alemanes le dieron la Cruz de Hierro, y los británicos, una medalla.»
const Medallas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(OF.u, OF.v, OF.d);
  const e = escalaMuneco(p, 0.3);
  const cr = E("Cruz");
  const me = E("medalla");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={4} />
      <Medalla x={290} y={560} k={1.1 * pop(f, cr) + 0.01} cinta="#6a6a6a" metal="#8a8a92" />
      <TextoEscena x={290} y={760} tam={50 * pop(f, cr) + 1} color="#f2f2f2" giro={-3}>
        Cruz de Hierro
      </TextoEscena>
      <Medalla x={790} y={560} k={1.1 * pop(f, me) + 0.01} cinta="#c2384a" metal="#d8b04a" />
      <TextoEscena x={790} y={760} tam={50 * pop(f, me) + 1} color="#f2d040" giro={3}>
        medalla británica
      </TextoEscena>
      <TextoEscena x={540} y={300} tam={76 * pop(f, me + 12) + 1} color={ROJO} giro={-2}>
        ¡de los dos bandos!
      </TextoEscena>
      <Muneco id="g12" x={p.x} y={p.y} escala={e} personaje={GARBO} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: { x: -150, y: -330 }, manoB: { x: 150, y: -330 }, parpadeo: 7 }} />
    </>
  );
};

// 13. «En mil novecientos cuarenta y nueve, fingió su muerte en África.»
const Finge: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(TR.u, TR.v, TR.d);
  const e = escalaMuneco(p, 0.3);
  const fi = E("fingió");
  const asoma = suave(f, fi + 15, fi + 30);
  return (
    <>
      <Fondo nombre="tropico" encuadre={enc} />
      <Muneco id="g13" x={p.x - e * 120 + e * 260 * asoma} y={p.y} escala={e} personaje={GARBO} luz={LUZ_DIA} pose={{ cara: "chulo", mira: 0.9, parpadeo: 5 }} />
      <Lapida x={p.x - e * 120} y={p.y + 10} k={e * 0.8 * pop(f, fi) + 0.01} />
      <TextoEscena x={540} y={330} tam={150 * pop(f, E("nueve")) + 1} color="#f2d040" giro={-3}>
        1949
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={90 * pop(f, E("muerte")) + 1} color={ROJO} giro={3}>
        ¿muerto?
      </TextoEscena>
    </>
  );
};

// 14. «Y vivió escondido en Venezuela hasta que un historiador lo encontró, en el ochenta y cuatro.»
const Venezuela: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(TR.u, TR.v, TR.d);
  const e = escalaMuneco(p, 0.3);
  const hi = E("historiador");
  const en = E("encontró");
  const llega = suave(f, hi, en, lineal);
  return (
    <>
      <Fondo nombre="tropico" encuadre={enc} />
      <Cartel x={540} y={330} s={pop(f, E("Venezuela"))} tam={70}>
        VENEZUELA
      </Cartel>
      <TextoEscena x={540} y={520} tam={140 * pop(f, E("ochenta")) + 1} color="#f2d040" giro={3}>
        1984
      </TextoEscena>
      <Muneco id="g14a" x={p.x - e * 150} y={p.y} escala={e} personaje={GARBO} luz={LUZ_DIA} pose={{ cara: f >= en ? "susto" : "normal", salto: f >= en ? Math.max(0, 1 - (f - en) / 6) : 0, mira: 0.7, parpadeo: 5 }} />
      {f >= hi && <Muneco id="g14b" x={1180 - (1180 - (p.x + e * 170)) * llega} y={p.y} escala={e} personaje={HISTORIADOR} luz={LUZ_DIA} pose={{ cara: f >= en ? "feliz" : "normal", andar: llega < 1 ? f * 0.35 : undefined, manoB: f >= en ? { x: -150, y: -360 } : null, mira: -0.8, parpadeo: 2 }} voltear />}
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys129",
    fondos: ["lisboa", "oficina", "costa", "tropico"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerLisboa(false), empieza: null, entrada: "nada" },
      { C: Pujol, empieza: "Se llamaba", entrada: "barrido" },
      { C: NoBritanicos, empieza: "Los británicos", entrada: "barrido" },
      { C: Alemanes, empieza: "Así que se", entrada: "fundido" },
      { C: Informes, empieza: "Desde Lisboa", entrada: "barrido" },
      { C: Fichan, empieza: "Al final", entrada: "barrido" },
      { C: Red, empieza: "Juntos", entrada: "fundido" },
      { C: Cuarenta, empieza: "En el cuarenta", entrada: "barrido" },
      { C: Engano, empieza: "Dijo que", entrada: "barrido" },
      { C: Espera, empieza: "Hitler le", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Medallas, empieza: "Los alemanes le", entrada: "barrido" },
      { C: Finge, empieza: "En mil", entrada: "fundido" },
      { C: Venezuela, empieza: "Y vivió", entrada: "barrido" },
      { C: hacerLisboa(true), empieza: "la próxima", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Juan" },
      { archivo: "golpe.wav", en: "quisieron" },
      { archivo: "whoosh.wav", en: "informes" },
      { archivo: "ding.wav", en: "Garbo" },
      { archivo: "pop.wav", en: "veintisiete" },
      { archivo: "impacto.wav", en: "mentira" },
      { archivo: "whoosh.wav", en: "Calais" },
      { archivo: "tictac.wav", en: "esperando", vol: 0.5, corta: 45 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "Cruz" },
      { archivo: "golpe.wav", en: "fingió" },
      { archivo: "pop.wav", en: "encontró" },
    ],
  },
  GARBO,
  { bucle: "la próxima" },
);
