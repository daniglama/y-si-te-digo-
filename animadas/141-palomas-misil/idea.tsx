// Short 141 · Proyecto Pigeon: palomas entrenadas para guiar misiles (B. F. Skinner, 1943–1944; Orcon 1948–1953).
// Fuentes: Smithsonian NMAH (morro del misil, nmah_690069); Skinner, «Pigeons in a Pelican», American Psychologist 1960.
// Fondos: plaza, laboratorio, mar, molino, museo, tren. GANCHO → SPIKE → PUENTE → BUCLE. Sin símbolos: un barco gris genérico.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const SKINNER: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#3a3a3a", sombrero: "ninguno", pelo: "#6a5440", zapatos: "#2a2a2a", fijo: true };
const VISITANTE: Personaje = { ropa: "#e8a23a", ropaOscura: "#c8862a", botones: "#ffffff", sombrero: "ninguno", pelo: "#5a3a22", moño: true, vestido: "#3a7ab8", zapatos: "#2a2a2a" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Paloma dibujada (de perfil, mirando a la derecha). `pica` 0..1 baja la cabeza. */
const Paloma: React.FC<{ x: number; y: number; s: number; pica?: number; voltear?: boolean }> = ({ x, y, s, pica = 0, voltear }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${(voltear ? -1 : 1) * (s + 0.001)},${s + 0.001})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <path d="M -40 -10 L -15 -10 M 0 -10 L 20 -10" stroke="#d0603a" strokeWidth={6} />
      <path d="M -95 -55 L -150 -75 L -140 -45 Z" fill="#7a8290" />
      <ellipse cx={-20} cy={-50} rx={80} ry={45} fill="#a8b0bc" />
      <path d="M -70 -60 Q -20 -30 30 -60" fill="none" stroke="#6a7280" strokeWidth={5} />
      <g transform={`rotate(${pica * 55} 40 -70)`}>
        <path d="M 30 -80 Q 40 -60 55 -60 L 60 -95 Z" fill="#5fa08a" strokeWidth={0} />
        <circle cx={60} cy={-110} r={30} fill="#8a92a0" />
        <path d="M 86 -112 L 112 -104 L 86 -98 Z" fill="#e8c070" />
        <circle cx={66} cy={-116} r={6} fill="#ff8a30" strokeWidth={3} />
      </g>
    </g>
  </svg>
);

/** Misil con morro de cristal (horizontal, apunta a la derecha). */
const Misil: React.FC<{ x: number; y: number; s: number; giro?: number; palomas?: boolean }> = ({ x, y, s, giro = 0, palomas }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -260 -50 L -330 -110 L -300 -50 Z M -260 50 L -330 110 L -300 50 Z" fill="#8a929c" />
      <rect x={-300} y={-55} width={380} height={110} rx={20} fill="#b8c0ca" />
      <path d="M 80 -55 Q 220 -55 240 0 Q 220 55 80 55 Z" fill={palomas ? "#cfe6f2" : "#9aa2ac"} />
      {palomas && [-28, 0, 28].map((dy, i) => <circle key={i} cx={150} cy={dy} r={13} fill="#a8b0bc" strokeWidth={4} />)}
      <rect x={-60} y={-55} width={20} height={110} fill="#8a929c" strokeWidth={4} />
    </g>
  </svg>
);

/** Barco gris genérico (sin banderas ni insignias). */
const Barco: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -220 0 L 220 0 L 180 60 L -190 60 Z" fill="#6a727c" />
      <rect x={-80} y={-60} width={120} height={60} fill="#7c848e" />
      <rect x={-40} y={-110} width={40} height={50} fill="#7c848e" />
      <path d="M 60 -20 L 150 -35" strokeWidth={10} />
    </g>
  </svg>
);

/** Pantalla con el barco (lo que veía la paloma). */
const Pantalla: React.FC<{ x: number; y: number; s: number; dx?: number }> = ({ x, y, s, dx = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s + 0.001})` }}>
    <div style={{ width: 460, height: 340, borderRadius: 28, border: `10px solid ${TINTA}`, background: "radial-gradient(#d8f0e0, #8ab89a)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, height: 4, background: "#4a6a5a" }} />
      <Barco x={230 + dx} y={170} s={0.6} />
      <svg style={{ position: "absolute", left: 230, top: 170, overflow: "visible" }} width={1} height={1}>
        <circle r={60} fill="none" stroke={ROJO} strokeWidth={6} />
        <path d="M -80 0 L -40 0 M 40 0 L 80 0 M 0 -80 L 0 -40 M 0 40 L 0 80" stroke={ROJO} strokeWidth={6} />
      </svg>
    </div>
  </div>
);

/** Marca de acierto (verde) o fallo (roja), dibujada. */
const Marca: React.FC<{ x: number; y: number; s: number; ok: boolean }> = ({ x, y, s, ok }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle r={80} fill={ok ? "#3aa860" : ROJO} stroke={TINTA} strokeWidth={8} />
      {ok ? <path d="M -38 0 L -10 30 L 40 -30" stroke="#fff" strokeWidth={20} /> : <path d="M -32 -32 L 32 32 M 32 -32 L -32 32" stroke="#fff" strokeWidth={20} />}
    </g>
  </svg>
);

/** Bandada en V (trazos). */
const Bandada: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  const pos = [[0, 0], [-70, 40], [70, 40], [-140, 80], [140, 80], [-210, 120], [210, 120]];
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`}>
        {pos.map(([a, b], i) => {
          const ala = Math.sin(f * 0.5 + i) * 14;
          return <path key={i} d={`M ${a - 30} ${b + ala} Q ${a - 12} ${b - 10} ${a} ${b} Q ${a + 12} ${b - 10} ${a + 30} ${b + ala}`} fill="none" stroke={TINTA} strokeWidth={7} strokeLinecap="round" />;
        })}
      </g>
    </svg>
  );
};

const PL = { u: 0.5, v: 0.92, d: 0.8 };
const LAB = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 15. Gancho y bucle: Skinner en la plaza con una paloma picoteando.
const hacerPlaza = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(PL.u - 0.08, PL.v, PL.d);
    const e = escalaMuneco(p, 0.32);
    const q = pro(PL.u + 0.2, PL.v, PL.d);
    return (
      <>
        <Fondo nombre="plaza" encuadre={enc} />
        <Muneco id="p1" x={p.x} y={p.y} escala={e} personaje={SKINNER} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 150, y: -300 }, mira: 0.6, parpadeo: 12 }} />
        <Paloma x={q.x} y={q.y} s={e * 1.1} pica={Math.max(0, Math.sin(f * 0.35)) ** 3} voltear />
      </>
    );
  };
  return Inicio;
};

// 2. «Pasó en plena Segunda Guerra Mundial, en Estados Unidos.»
const Paso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LAB.u, LAB.v, LAB.d);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("Segunda"))} fondo={ROJO} color="#ffffff" tam={54}>
        2.ª GUERRA MUNDIAL
      </Cartel>
      <Cartel x={540} y={450} s={pop(f, E("Estados"))} tam={56} giro={3}>
        EE. UU.
      </Cartel>
      <Muneco id="p2" x={p.x} y={p.y} escala={e} personaje={SKINNER} luz={LUZ_INTERIOR} pose={{ cara: "normal", mira: 0, parpadeo: 5 }} />
    </>
  );
};

// 3. «Los misiles de entonces no tenían ordenador y fallaban muchísimo.»
const Fallaban: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const t = suave(f, 0, dur, lineal);
  const fa = E("fallaban");
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} />
      <Misil x={100 + t * 900} y={520 + Math.sin(f * 0.25) * 60 + t * 120} s={0.6} giro={Math.cos(f * 0.25) * 18} />
      <Cartel x={540} y={300} s={pop(f, E("ordenador"))} tam={54}>
        SIN ORDENADOR
      </Cartel>
      <TextoEscena x={540} y={780} tam={120 * pop(f, fa) + 1} color={ROJO} giro={-4}>
        ¡FALLO!
      </TextoEscena>
    </>
  );
};

// 4. «Así que el psicólogo Skinner propuso meter palomas dentro.»
const Propuso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LAB.u - 0.12, LAB.v, LAB.d);
  const e = escalaMuneco(p, 0.32);
  const pa = E("palomas", 1);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("Skinner"))} tam={50}>
        PSICÓLOGO B. F. SKINNER
      </Cartel>
      <Paloma x={p.x + 330} y={p.y - 40} s={e * 1.2 * pop(f, pa)} pica={Math.max(0, Math.sin(f * 0.4)) ** 3} />
      <Muneco id="p4" x={p.x} y={p.y} escala={e} personaje={SKINNER} luz={LUZ_INTERIOR} pose={{ cara: f >= pa ? "feliz" : "chulo", manoB: { x: 170, y: -330 }, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 5. «En el morro iban tres palomas, cada una delante de una pantalla.»
const Morro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const tr = E("tres");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <Misil x={560} y={700} s={1.05 * pop(f, E("morro"))} palomas />
      <TextoEscena x={540} y={330} tam={150 * pop(f, tr) + 1} color={ROJO} giro={-4}>
        x3
      </TextoEscena>
      <Impacto x={540} y={330} t={(f - tr) / 8} tam={260} />
      <Cartel x={540} y={1000} s={pop(f, E("pantalla"))} tam={50} giro={3}>
        1 PANTALLA CADA UNA
      </Cartel>
    </>
  );
};

// 6. «La pantalla mostraba el barco enemigo, y la paloma lo picoteaba.»
const Picotea: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const pi = E("picoteaba");
  const pica = f >= pi - 6 ? Math.max(0, Math.sin(f * 0.7)) ** 2 : 0;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={10} />
      <Pantalla x={640} y={620} s={1.3 * pop(f, 0)} />
      <Paloma x={230} y={1060} s={2.2} pica={pica} />
      {f >= pi && <TextoEscena x={480} y={330} tam={100} color={ROJO} giro={-6}>¡TOC TOC!</TextoEscena>}
    </>
  );
};

// 7. «Sus picotazos giraban el misil hacia el blanco.»
const Gira: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const gi = suave(f, E("giraban"), E("blanco") + 10);
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} />
      <Misil x={200 + gi * 330} y={420 + gi * 380} s={0.6} giro={gi * 45} palomas />
      <LineasVelocidad cx={620} cy={1000} t={(f - E("blanco")) / 12} />
      <Cartel x={540} y={290} s={pop(f, E("blanco"))} fondo={ROJO} color="#ffffff" tam={56}>
        ¡AL BLANCO!
      </Cartel>
    </>
  );
};

// 8. «Y si una se equivocaba, mandaba la mayoría: dos de tres.»
const Mayoria: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const eq = E("equivocaba");
  const dos = E("dos");
  const xs = [240, 540, 840];
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      {xs.map((x, i) => (
        <React.Fragment key={i}>
          <Paloma x={x - 20} y={820} s={1.2} pica={Math.max(0, Math.sin(f * 0.4 + i * 2)) ** 3} />
          <Marca x={x} y={520} s={pop(f, i === 2 ? eq : dos)} ok={i !== 2} />
        </React.Fragment>
      ))}
      <Cartel x={540} y={1030} s={pop(f, dos)} fondo={ROJO} color="#ffffff" tam={64}>
        2 DE 3
      </Cartel>
    </>
  );
};

// 9. «Las entrenó en un molino de harina de Minneapolis.»
const Molino: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.4, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="molino" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("molino"))} tam={54}>
        MOLINO DE HARINA
      </Cartel>
      <Cartel x={540} y={440} s={pop(f, E("Minneapolis"))} fondo={ROJO} color="#ffffff" tam={50} giro={3}>
        MINNEAPOLIS
      </Cartel>
      <Paloma x={p.x + 300} y={p.y} s={e * 1.1} pica={Math.max(0, Math.sin(f * 0.35)) ** 3} />
      <Muneco id="p9" x={p.x} y={p.y} escala={e} personaje={SKINNER} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 160, y: -250 }, mira: 0.6, parpadeo: 3 }} />
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano de Skinner.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="p10" x={540} y={880 + 312 * escala} escala={escala} personaje={SKINNER} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «La idea se le ocurrió en un tren, viendo volar una bandada de pájaros.»
const Tren: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5 + suave(g, 0, dur, lineal) * 0.04, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(0.42, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const ba = E("bandada");
  return (
    <>
      <Fondo nombre="tren" encuadre={enc} />
      <Bandada x={460 + Math.sin(f * 0.05) * 60} y={420 - suave(f, ba, dur, lineal) * 60} s={1.3 * pop(f, ba - 4)} />
      <Cartel x={540} y={240} s={pop(f, E("tren"))} tam={54}>
        1940 · EN UN TREN
      </Cartel>
      <Muneco id="p11" x={p.x} y={p.y} escala={e} personaje={SKINNER} luz={LUZ_DIA} pose={{ cara: f >= ba ? "susto" : "normal", manoB: f >= ba ? { x: 150, y: -420 } : null, mira: 0.4, parpadeo: 6 }} />
    </>
  );
};

// 12. «Las palomas acertaban, pero nadie se tomaba en serio un misil con pájaros.»
const Serio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LAB.u - 0.1, LAB.v, LAB.d);
  const e = escalaMuneco(p, 0.3);
  const se = E("serio");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Marca x={250} y={300} s={pop(f, E("acertaban")) * 0.7} ok />
      <TextoEscena x={600} y={300} tam={100 * pop(f, E("acertaban")) + 1} color="#3aa860" giro={-4}>
        ACERTABAN
      </TextoEscena>
      <Cartel x={540} y={470} s={pop(f, se)} fondo={ROJO} color="#ffffff" tam={54} giro={3}>
        ¿EN SERIO?
      </Cartel>
      <Paloma x={p.x + 320} y={p.y - 20} s={e * 1.1} />
      <Muneco id="p12" x={p.x} y={p.y} escala={e} personaje={SKINNER} luz={LUZ_INTERIOR} pose={{ cara: f >= se ? "triste" : "feliz", gota: suave(f, se, se + 12), mira: 0.3, parpadeo: 8 }} />
    </>
  );
};

// 13. «Cancelaron el proyecto en 1944, y la Marina lo resucitó después de la guerra.»
const Cancelado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ca = E("Cancelaron");
  const ma = E("Marina");
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} />
      <Misil x={540} y={760} s={0.9} palomas />
      <div style={{ position: "absolute", left: 540, top: 520, transform: `translate(-50%,-50%) rotate(-12deg) scale(${pop(f, ca + 4) * (1 - suave(f, ma - 6, ma) * 0.4) + 0.001})`, border: `12px solid ${ROJO}`, borderRadius: 14, padding: "10px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 86, color: ROJO, background: "rgba(255,255,255,0.85)" }}>
        CANCELADO 1944
      </div>
      <Cartel x={540} y={1020} s={pop(f, ma)} fondo="#1a3a8a" color="#ffffff" tam={50} giro={3}>
        MARINA: 1948–1953
      </Cartel>
    </>
  );
};

// 14. «Hoy, el morro de aquel misil se guarda en el museo Smithsonian.»
const Museo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.36, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} />
      <div style={{ position: "absolute", left: 640, top: 760, width: 380, height: 280, transform: "translate(-50%,-50%)", border: `8px solid ${TINTA}`, borderRadius: 14, background: "rgba(220,240,255,0.35)" }} />
      <Misil x={560} y={770} s={0.65 * pop(f, E("morro", 1))} palomas />
      <Cartel x={540} y={300} s={pop(f, E("Smithsonian"))} tam={56}>
        SMITHSONIAN
      </Cartel>
      <Muneco id="p14" x={p.x} y={p.y} escala={e} personaje={VISITANTE} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 170, y: -330 }, mira: 0.6, parpadeo: 10 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys141",
    fondos: ["plaza", "laboratorio", "mar", "molino", "museo", "tren"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerPlaza(false), empieza: null, entrada: "nada" },
      { C: Paso, empieza: "Pasó", entrada: "barrido" },
      { C: Fallaban, empieza: "Los misiles", entrada: "barrido" },
      { C: Propuso, empieza: "Así que el", entrada: "fundido" },
      { C: Morro, empieza: "En el morro", entrada: "barrido" },
      { C: Picotea, empieza: "La pantalla", entrada: "barrido" },
      { C: Gira, empieza: "Sus picotazos", entrada: "barrido" },
      { C: Mayoria, empieza: "Y si una", entrada: "fundido" },
      { C: Molino, empieza: "Las entrenó", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Tren, empieza: "La idea", entrada: "barrido" },
      { C: Serio, empieza: "Las palomas acertaban", entrada: "barrido" },
      { C: Cancelado, empieza: "Cancelaron", entrada: "barrido" },
      { C: Museo, empieza: "Hoy", entrada: "fundido" },
      { C: hacerPlaza(true), empieza: "Así que la", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "Segunda" },
      { archivo: "golpe.wav", en: "fallaban" },
      { archivo: "pop.wav", en: "Skinner" },
      { archivo: "impacto.wav", en: "tres" },
      { archivo: "tok.wav", en: "picoteaba" },
      { archivo: "whoosh.wav", en: "giraban" },
      { archivo: "ding.wav", en: "dos" },
      { archivo: "pop.wav", en: "Minneapolis" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "bandada" },
      { archivo: "golpe.wav", en: "Cancelaron" },
      { archivo: "ding.wav", en: "Marina" },
      { archivo: "pop.wav", en: "Smithsonian" },
    ],
  },
  SKINNER,
  { bucle: "la próxima" },
);
