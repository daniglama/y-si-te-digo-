// Short 144 · Hedy Lamarr, la actriz que inventó el salto de frecuencia (patente 1942), antepasado del Bluetooth y el wifi.
// Fuentes: APS News (2011); National Geographic; History.com; Lemelson-MIT; National Inventors Hall of Fame (2014).
// Fondos: salon, comedor, mar, musica, oficina. GANCHO → SPIKE → PUENTE → BUCLE. Sin símbolos: uniformes genéricos.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const HEDY: Personaje = { ropa: "#b0283a", ropaOscura: "#8a1c2c", botones: null, sombrero: "ninguno", pelo: "#1e1410", moño: true, vestido: "#8a1c2c", zapatos: "#1a1a1a", fijo: true };
const MANDL: Personaje = { ropa: "#2e3038", ropaOscura: "#1e2026", botones: "#c8c8c8", sombrero: "ninguno", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const MILITAR: Personaje = { ropa: "#5e6a3e", ropaOscura: "#4a5430", botones: "#c8b060", sombrero: "gorra", colorSombrero: "#4a5430", pelo: "#3a2a1a", zapatos: "#2a2a2a", fijo: true };
const ANTHEIL: Personaje = { ropa: "#7a5a3a", ropaOscura: "#5e442a", botones: "#2a2a2a", sombrero: "ninguno", pelo: "#2a1a10", bufanda: "#3a5a8a", zapatos: "#2a2a2a", fijo: true };
const MARINO: Personaje = { ropa: "#1e2e5a", ropaOscura: "#141f40", botones: "#e8c860", sombrero: "gorra", colorSombrero: "#f2f2f2", pelo: "#6a4a2a", zapatos: "#1a1a1a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const AZUL = "#3a8ad8";

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Icono de wifi (arcos + punto). */
const Wifi: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = AZUL }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} fill="none" strokeLinecap="round">
      {[150, 100, 50].map((r) => (
        <React.Fragment key={r}>
          <path d={`M ${-r * 0.8} ${-r * 0.6 + 40} A ${r} ${r} 0 0 1 ${r * 0.8} ${-r * 0.6 + 40}`} stroke={TINTA} strokeWidth={44} />
          <path d={`M ${-r * 0.8} ${-r * 0.6 + 40} A ${r} ${r} 0 0 1 ${r * 0.8} ${-r * 0.6 + 40}`} stroke={color} strokeWidth={26} />
        </React.Fragment>
      ))}
      <circle cx={0} cy={60} r={22} fill={color} stroke={TINTA} strokeWidth={8} />
    </g>
  </svg>
);

/** Ondas de radio que salen de un punto. */
const Radio: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = "#7cf0ff" }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} fill="none">
        {[0, 1, 2].map((i) => {
          const r = 40 + (((f * 3 + i * 50) % 150));
          return <circle key={i} r={r} stroke={color} strokeWidth={10} opacity={1 - r / 190} />;
        })}
      </g>
    </svg>
  );
};

/** Torpedo de perfil. */
const Torpedo: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -200 -36 L 160 -36 Q 230 0 160 36 L -200 36 Z" fill="#8a929c" />
      <path d="M -200 -36 L -250 -70 L -250 70 L -200 36 Z" fill="#6a727c" />
      <path d="M 60 -36 L 60 36" strokeWidth={5} />
      <circle cx={-250} cy={0} r={14} fill="#f2d040" />
    </g>
  </svg>
);

/** Rollo de pianola con agujeros que corren. */
const Rollo: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8}>
        <rect x={-260} y={-160} width={520} height={320} fill="#f6ecd0" />
        {Array.from({ length: 36 }).map((_, i) => {
          const col = (i * 37) % 12;
          const fila = ((i * 53 + f * 2) % 320) - 160;
          return <rect key={i} x={-240 + col * 40} y={fila} width={22} height={34} fill={TINTA} strokeWidth={0} />;
        })}
        <rect x={-290} y={-190} width={580} height={36} rx={18} fill="#8a5a2a" />
        <rect x={-290} y={154} width={580} height={36} rx={18} fill="#8a5a2a" />
      </g>
    </svg>
  );
};

/** Teclado de piano (88 teclas simplificadas). */
const Teclado: React.FC<{ x: number; y: number; ancho: number; t: number }> = ({ x, y, ancho, t }) => {
  const n = 26;
  const w = ancho / n;
  const k = Math.floor(t * n);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={i * w} y={0} width={w} height={200} fill={i === k ? "#f2d040" : "#ffffff"} stroke={TINTA} strokeWidth={5} />
      ))}
      {Array.from({ length: n - 1 }).map((_, i) => ([0, 1, 3, 4, 5].includes(i % 7) ? <rect key={i} x={(i + 1) * w - w * 0.3} y={0} width={w * 0.6} height={120} fill={TINTA} /> : null))}
    </svg>
  );
};

/** Señal que salta de frecuencia: rejilla de canales y un punto que salta. */
const Saltos: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const f = useCurrentFrame();
  const canales = 8;
  const pasos = 10;
  const filas = [3, 6, 1, 5, 2, 7, 0, 4, 6, 2];
  const k = Math.min(pasos, Math.floor(t * pasos) + 1);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <rect x={0} y={0} width={820} height={420} rx={20} fill="rgba(20,16,24,0.75)" stroke={TINTA} strokeWidth={8} />
      {Array.from({ length: canales }).map((_, i) => <path key={i} d={`M 30 ${40 + i * 48} L 790 ${40 + i * 48}`} stroke="#4a5a6a" strokeWidth={3} />)}
      <polyline points={filas.slice(0, k).map((c, i) => `${60 + i * 78},${40 + c * 48}`).join(" ")} fill="none" stroke="#7cf0ff" strokeWidth={8} strokeLinejoin="round" />
      {filas.slice(0, k).map((c, i) => <circle key={i} cx={60 + i * 78} cy={40 + c * 48} r={i === k - 1 ? 18 + Math.sin(f * 0.6) * 3 : 10} fill={i === k - 1 ? "#f2d040" : "#7cf0ff"} stroke={TINTA} strokeWidth={4} />)}
    </svg>
  );
};

/** Papel de patente. */
const Patente: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = -4 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 300, height: 380, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: "#fbf6e6", border: `8px solid ${TINTA}`, borderRadius: 8, padding: 24, boxSizing: "border-box" }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 36, color: TINTA, textAlign: "center" }}>PATENTE</div>
    {Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ height: 10, background: "#b8b0a0", margin: "20px 0", width: `${90 - (i % 3) * 15}%` }} />)}
  </div>
);

const SA = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 15. Gancho y bucle: Hedy en su salón, con el icono de wifi.
const hacerSalon = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SA.u - 0.1, SA.v, SA.d);
    const e = escalaMuneco(p, 0.32);
    return (
      <>
        <Fondo nombre="salon" encuadre={enc} />
        <Wifi x={p.x + 330} y={p.y - 560} s={0.9 * (1 + Math.sin(f * 0.15) * 0.04)} />
        <Muneco id="h1" x={p.x} y={p.y} escala={e} personaje={HEDY} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 160, y: -330 }, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Se llamaba Hedy Lamarr, estrella de cine de los años cuarenta.»
const Estrella: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.5, 0.92, 0.8);
  const e = escalaMuneco(p, 0.33);
  const es = E("estrella");
  return (
    <>
      <Fondo nombre="salon" encuadre={enc} desenfoque={3} />
      <Halo x={p.x} y={p.y - 300} r={420 * suave(f, es - 4, es + 8) + 1} semilla={3} color="255,240,200" />
      <Cartel x={540} y={280} s={pop(f, E("Hedy"))} fondo={ROJO} color="#ffffff" tam={62}>
        HEDY LAMARR
      </Cartel>
      <Cartel x={540} y={420} s={pop(f, es)} tam={44} giro={3}>
        ESTRELLA DE CINE · AÑOS 40
      </Cartel>
      <Muneco id="h2" x={p.x} y={p.y} escala={e} personaje={HEDY} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: { x: -170, y: -360 }, manoB: { x: 170, y: -360 }, parpadeo: 5 }} />
    </>
  );
};

// 3. «Antes se había casado con un vendedor de armas austriaco.»
const Boda: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5 + suave(g, 0, dur, lineal) * 0.03, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const a = pro(0.36, 0.92, 0.8);
  const b = pro(0.64, 0.92, 0.8);
  const e = escalaMuneco(a, 0.3);
  return (
    <>
      <Fondo nombre="comedor" encuadre={enc} />
      <Cartel x={540} y={290} s={pop(f, E("vendedor"))} fondo="#2e3038" color="#ffffff" tam={50}>
        VENDEDOR DE ARMAS
      </Cartel>
      <Muneco id="h3a" x={a.x} y={a.y} escala={e} personaje={HEDY} luz={LUZ_INTERIOR} pose={{ cara: "normal", mira: 0.6, parpadeo: 9 }} />
      <Muneco id="h3b" x={b.x} y={b.y} escala={e} personaje={MANDL} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: -0.6, parpadeo: 20 }} />
    </>
  );
};

// 4. «En sus cenas, oía a militares hablar de armas guiadas por radio.»
const Cenas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.14 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const a = pro(0.26, 0.92, 0.8);
  const b = pro(0.52, 0.92, 0.8);
  const c = pro(0.76, 0.92, 0.8);
  const e = escalaMuneco(a, 0.27);
  const ra = E("radio");
  return (
    <>
      <Fondo nombre="comedor" encuadre={enc} />
      {f >= ra && <Radio x={(b.x + c.x) / 2} y={b.y - 560} s={1.2} />}
      <Cartel x={540} y={290} s={pop(f, ra)} tam={44}>
        ARMAS GUIADAS POR RADIO
      </Cartel>
      <Muneco id="h4a" x={a.x} y={a.y} escala={e} personaje={HEDY} luz={LUZ_INTERIOR} pose={{ cara: "normal", mira: 0.8, gota: 0, parpadeo: 7 }} />
      <Muneco id="h4b" x={b.x} y={b.y} escala={e} personaje={MILITAR} luz={LUZ_INTERIOR} pose={{ cara: "normal", habla: true, mira: 0.5, manoB: { x: 140, y: -300 }, parpadeo: 14 }} />
      <Muneco id="h4c" x={c.x} y={c.y} escala={e} personaje={MILITAR} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: -0.5, parpadeo: 30 }} voltear />
    </>
  );
};

// 5. «El problema: el enemigo podía interferir la señal y desviarlas.»
const Problema: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const inf = E("interferir");
  const de = E("desviarlas");
  const giro = -30 * suave(f, de, de + 20);
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} />
      <Torpedo x={240 + t * 500} y={900 + t * giro * 6} s={0.9} giro={giro} />
      <Radio x={760} y={560} s={1.1} color={f >= inf ? "#ff6a6a" : "#7cf0ff"} />
      <Cartel x={540} y={290} s={pop(f, inf)} fondo={ROJO} color="#ffffff" tam={54}>
        INTERFERENCIA
      </Cartel>
      <Impacto x={760} y={560} t={(f - inf) / 8} tam={260} />
    </>
  );
};

// 6. «Así que, en plena guerra, Hedy pensó: ¿y si la señal salta de frecuencia sin parar?»
const Idea: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(0.5, 0.94, 0.8);
  const e = escalaMuneco(p, 0.27);
  const sa = E("salta");
  return (
    <>
      <Fondo nombre="salon" encuadre={enc} desenfoque={4} />
      <Saltos x={130} y={240} t={suave(f, sa - 4, dur, lineal)} />
      <Cartel x={540} y={760} s={pop(f, E("pensó"))} tam={46} giro={3}>
        SALTO DE FRECUENCIA
      </Cartel>
      <Muneco id="h6" x={p.x} y={p.y} escala={e} personaje={HEDY} luz={LUZ_INTERIOR} pose={{ cara: f >= sa ? "feliz" : "normal", manoB: { x: 120, y: -460 }, mira: 0.2, parpadeo: 6 }} />
    </>
  );
};

// 7. «Su amigo, el compositor George Antheil, lo sincronizó con rollos de pianola.»
const Antheil: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.3, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="musica" encuadre={enc} />
      <Cartel x={540} y={280} s={pop(f, E("George"))} tam={56}>
        GEORGE ANTHEIL
      </Cartel>
      <Rollo x={720} y={700} s={0.75 * pop(f, E("rollos"))} />
      <Muneco id="h7" x={p.x} y={p.y} escala={e} personaje={ANTHEIL} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -320 }, mira: 0.7, parpadeo: 11 }} />
    </>
  );
};

// 8. «Ochenta y ocho frecuencias, como las teclas de un piano.»
const Teclas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const oc = E("Ochenta");
  return (
    <>
      <Fondo nombre="musica" encuadre={enc} desenfoque={8} />
      <TextoEscena x={540} y={420} tam={260 * pop(f, oc) + 1} color={ROJO} giro={-3}>
        88
      </TextoEscena>
      <Impacto x={540} y={420} t={(f - oc) / 8} tam={360} />
      <Cartel x={540} y={640} s={pop(f, E("frecuencias"))} tam={50} giro={3}>
        FRECUENCIAS
      </Cartel>
      <div style={{ transform: `scale(${pop(f, E("teclas")) + 0.001})`, transformOrigin: "540px 900px", position: "absolute", inset: 0 }}>
        <Teclado x={110} y={820} ancho={860} t={suave(f, E("teclas"), dur, lineal)} />
      </div>
    </>
  );
};

// 9. «En mil novecientos cuarenta y dos les dieron la patente.»
const Concedida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pa = E("patente");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} desenfoque={5} />
      <Patente x={540} y={720} s={1.3 * pop(f, 0)} />
      <TextoEscena x={540} y={300} tam={130 * pop(f, E("cuarenta", 1)) + 1} color="#f2d040" giro={-3}>
        1942
      </TextoEscena>
      <Cartel x={700} y={960} s={pop(f, pa)} fondo={ROJO} color="#ffffff" tam={54} giro={-12}>
        CONCEDIDA
      </Cartel>
      <Impacto x={700} y={960} t={(f - pa) / 8} tam={280} />
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="salon" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="h10" x={540} y={880 + 312 * escala} escala={escala} personaje={HEDY} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «La regalaron a la Marina estadounidense, que la guardó en un cajón.»
const Cajon: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.62, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const gu = E("guardó");
  const ca = E("cajón");
  const baja = suave(f, gu, ca + 6);
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Cartel x={540} y={280} s={pop(f, E("Marina"))} fondo="#1e2e5a" color="#ffffff" tam={56}>
        MARINA DE EE. UU.
      </Cartel>
      <div style={{ position: "absolute", left: 160, top: 760, width: 380, height: 300, background: "#7a6a5a", border: `8px solid ${TINTA}`, borderRadius: 10 }} />
      <div style={{ position: "absolute", left: 190, top: 800, width: 320, height: 100, background: "#8e7e6c", border: `6px solid ${TINTA}`, borderRadius: 6 }} />
      {baja < 1 && <Patente x={350 + (1 - baja) * 100} y={560 + baja * 260} s={0.6 * (1 - baja * 0.6)} giro={-8 + baja * 30} />}
      <Cartel x={350} y={1110} s={pop(f, ca)} tam={50} giro={3}>
        AL CAJÓN
      </Cartel>
      <Muneco id="h11" x={p.x} y={p.y} escala={e} personaje={MARINO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoA: { x: -170, y: -300 }, mira: -0.7, parpadeo: 13 }} />
    </>
  );
};

// 12. «Creyeron que una pianola no cabía dentro de un torpedo.»
const NoCabe: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const ca = E("cabía");
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} desenfoque={5} />
      <Torpedo x={540} y={860} s={1.6} />
      <Rollo x={540 + Math.sin(f * 0.8) * (f >= ca ? 10 : 0)} y={600} s={0.85 * pop(f, E("pianola"))} />
      <Cartel x={540} y={290} s={pop(f, ca)} fondo={ROJO} color="#ffffff" tam={60}>
        ¡NO CABE!
      </Cartel>
    </>
  );
};

// 13. «Años después, esa idea es antepasada del Bluetooth y del wifi.»
const Hoy: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const bl = E("Bluetooth");
  const wi = E("wifi", 1);
  return (
    <>
      <Fondo nombre="salon" encuadre={enc} desenfoque={6} />
      <Halo x={540} y={700} r={420} semilla={5} color="120,190,255" />
      <Saltos x={130} y={240} t={1} />
      <Cartel x={330} y={820} s={pop(f, bl)} fondo={AZUL} color="#ffffff" tam={54} giro={-4}>
        BLUETOOTH
      </Cartel>
      <Wifi x={760} y={900} s={0.8 * pop(f, wi)} />
    </>
  );
};

// 14. «Y no entró en el Salón de la Fama de los Inventores hasta dos mil catorce.»
const Fama: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.5, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const ca = E("catorce");
  return (
    <>
      <Fondo nombre="oficina" encuadre={enc} />
      <Cartel x={540} y={280} s={pop(f, E("Fama"))} tam={36}>
        SALÓN DE LA FAMA DE LOS INVENTORES
      </Cartel>
      <TextoEscena x={540} y={450} tam={130 * pop(f, ca) + 1} color={ROJO} giro={-3}>
        2014
      </TextoEscena>
      <Halo x={p.x} y={p.y - 300} r={360 * suave(f, ca - 4, ca + 8) + 1} semilla={6} color="255,230,150" />
      <Muneco id="h14" x={p.x} y={p.y} escala={e} personaje={HEDY} luz={LUZ_DIA} pose={{ cara: f >= ca ? "feliz" : "normal", mira: 0, parpadeo: 8 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys144",
    fondos: ["salon", "comedor", "mar", "musica", "oficina"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerSalon(false), empieza: null, entrada: "nada" },
      { C: Estrella, empieza: "Se llamaba", entrada: "barrido" },
      { C: Boda, empieza: "Antes se", entrada: "barrido" },
      { C: Cenas, empieza: "En sus", entrada: "fundido" },
      { C: Problema, empieza: "El problema", entrada: "barrido" },
      { C: Idea, empieza: "Así que, en", entrada: "barrido" },
      { C: Antheil, empieza: "Su amigo", entrada: "barrido" },
      { C: Teclas, empieza: "Ochenta", entrada: "fundido" },
      { C: Concedida, empieza: "En mil", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Cajon, empieza: "La regalaron", entrada: "barrido" },
      { C: NoCabe, empieza: "Creyeron", entrada: "fundido" },
      { C: Hoy, empieza: "Años después", entrada: "barrido" },
      { C: Fama, empieza: "Y no entró", entrada: "barrido" },
      { C: hacerSalon(true), empieza: "Así que la", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "Hedy" },
      { archivo: "pop.wav", en: "vendedor" },
      { archivo: "whoosh.wav", en: "radio" },
      { archivo: "impacto.wav", en: "interferir" },
      { archivo: "ding.wav", en: "salta" },
      { archivo: "pop.wav", en: "rollos" },
      { archivo: "impacto.wav", en: "Ochenta" },
      { archivo: "golpe.wav", en: "patente" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "cajón" },
      { archivo: "pop.wav", en: "cabía" },
      { archivo: "ding.wav", en: "Bluetooth" },
      { archivo: "aplausos.wav", en: "catorce", vol: 0.5, corta: 45 },
    ],
  },
  HEDY,
  { bucle: "la próxima" },
);
