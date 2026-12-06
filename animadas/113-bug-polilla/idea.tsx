// Short 113 · El primer fallo informático fue un bicho de verdad. Fondos: salon, sala, museo, taller (tools/curiosidades/fondos.py).
// Guion: animadas/113-bug-polilla/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const CHICA: Personaje = { ropa: "#e0457a", ropaOscura: "#b8355f", botones: null, rayas: "#ffffff", sombrero: "ninguno", pelo: "#2a1a10", moño: true, zapatos: "#f4f4f4" };
const TECNICO: Personaje = { ropa: "#f0f0ea", ropaOscura: "#cfcfc6", botones: "#555", bufanda: "#2a3a6a", sombrero: "ninguno", pelo: "#3a2a1a", zapatos: "#2a2a2a" };
const EDISON: Personaje = { ropa: "#3a3a40", ropaOscura: "#2a2a30", botones: "#c9a94a", delantal: "#6a5a4a", sombrero: "ninguno", pelo: "#d8d4cc", zapatos: "#1e1e1e" };
const HOPPER: Personaje = { ropa: "#1c2a4a", ropaOscura: "#141e36", botones: "#e0c050", sombrero: "ninguno", pelo: "#c8c0b8", moño: true, vestido: "#1c2a4a", zapatos: "#111", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre de cada fondo (u, v, profundidad) medido en el mapa de profundidad.
const SA = { u: 0.5, v: 0.9, d: 0.7 };
const SR = { u: 0.5, v: 0.9, d: 0.7 };
const MU = { u: 0.4, v: 0.9, d: 0.7 };
const TA = { u: 0.45, v: 0.9, d: 0.7 };

/** Polilla con las alas batiendo (centro en x,y). */
const Polilla: React.FC<{ x: number; y: number; tam: number; f: number; quieta?: boolean }> = ({ x, y, tam, f, quieta }) => {
  const a = quieta ? 1 : 0.55 + Math.abs(Math.sin(f * 0.9)) * 0.45;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${tam / 100})`} stroke={TINTA} strokeWidth={5} strokeLinejoin="round">
        <g transform={`scale(${a},1)`}>
          <path d="M 0 -10 C -40 -70 -95 -55 -90 -5 C -85 25 -40 20 0 5 Z" fill="#a8865c" />
          <path d="M 0 5 C -35 20 -70 45 -55 70 C -40 85 -10 50 0 15 Z" fill="#8c6c46" />
          <path d="M 0 -10 C 40 -70 95 -55 90 -5 C 85 25 40 20 0 5 Z" fill="#a8865c" />
          <path d="M 0 5 C 35 20 70 45 55 70 C 40 85 10 50 0 15 Z" fill="#8c6c46" />
          <circle cx={-52} cy={-22} r={9} fill="#5a4028" stroke="none" />
          <circle cx={52} cy={-22} r={9} fill="#5a4028" stroke="none" />
        </g>
        <ellipse cx={0} cy={10} rx={11} ry={40} fill="#6a4e30" />
        <path d="M -4 -28 q -14 -26 -30 -30 M 4 -28 q 14 -26 30 -30" fill="none" strokeWidth={4} />
      </g>
    </svg>
  );
};

/** Móvil en la mano, con la pantalla colgada. */
const Movil = (
  <svg style={{ overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeWidth={5}>
      <rect x={-28} y={-100} width={56} height={100} rx={10} fill="#222" />
      <rect x={-20} y={-90} width={40} height={78} fill="#5fa8e0" stroke="none" />
      <circle cx={0} cy={-51} r={12} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="40 20" />
    </g>
  </svg>
);

/** Armarios de relés del Mark II (pared de paneles), con lucecitas. */
const Armarios: React.FC<{ y: number; f: number; error: number }> = ({ y, f, error }) => (
  <svg style={{ position: "absolute", left: 0, top: y, overflow: "visible" }} width={1} height={1}>
    {Array.from({ length: 4 }, (_, i) => (
      <g key={i} transform={`translate(${70 + i * 240}, 0)`} stroke={TINTA} strokeWidth={6}>
        <rect x={0} y={0} width={220} height={560} fill="#8f969c" />
        {Array.from({ length: 24 }, (_, j) => {
          const on = (Math.floor(f / 4) + i * 7 + j * 3) % 5 < 2;
          const rojo = error > 0 && (j + i) % 3 === 0 && Math.floor(f / 6) % 2 === 0;
          return <circle key={j} cx={40 + (j % 4) * 46} cy={50 + Math.floor(j / 4) * 80} r={13} fill={rojo ? ROJO : on ? "#ffe680" : "#4a4f54"} strokeWidth={3} />;
        })}
      </g>
    ))}
  </svg>
);

/** Cuaderno abierto con la polilla pegada (centro en x,y). */
const Cuaderno: React.FC<{ x: number; y: number; k: number; cinta: number; nota: number; f: number }> = ({ x, y, k, cinta, nota, f }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, width: 760, height: 560, background: "#fbf6e6", border: `8px solid ${TINTA}`, borderRadius: 10 }}>
    {Array.from({ length: 9 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: 30, right: 30, top: 60 + i * 52, height: 3, background: "#b9cde0" }} />
    ))}
    <div style={{ position: "absolute", left: 36, top: 18, fontFamily: "Montserrat", fontWeight: 900, fontSize: 30, color: "#334" }}>9/9 · 15:45 · Relay #70 Panel F</div>
    <div style={{ position: "absolute", left: 120, top: 120 }}>
      <Polilla x={0} y={0} tam={130} f={f} quieta />
    </div>
    <div style={{ position: "absolute", left: 30, top: 95, width: 180, height: 50, background: "rgba(255,240,180,0.75)", border: "3px solid rgba(0,0,0,0.25)", transform: `rotate(-20deg) scaleX(${cinta})`, transformOrigin: "left" }} />
    <div style={{ position: "absolute", left: 250, top: 140, width: 470, fontFamily: "Montserrat", fontWeight: 900, fontStyle: "italic", fontSize: 50, lineHeight: 1.2, color: "#1d2b6a", opacity: nota }}>
      First actual case of bug being found.
    </div>
  </div>
);

// 1 y 13. Gancho y bucle: la chica en el salón, con el móvil colgado y una polilla revoloteando.
const hacerSalon = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SA.u - 0.08, SA.v, SA.d);
    const g = vuelta ? 0 : f;
    return (
      <>
        <Fondo nombre="salon" encuadre={enc} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CHICA} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", manoB: { x: 140, y: -330 }, enMano: Movil, mira: 0.5, parpadeo: 12 }} />
        <Polilla x={760 + Math.sin(g * 0.08) * 60} y={720 + Math.cos(g * 0.11) * 40} tam={110} f={f} />
      </>
    );
  };
  return Inicio;
};

// 2. «Nueve de septiembre de mil novecientos cuarenta y siete, Universidad de Harvard.»
const Fecha: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58 - t * 0.04, zoom: 1.15 + t * 0.18 };
  };
  return (
    <>
      <Fondo nombre="sala" encuadre={enc} />
      <TextoEscena x={540} y={420} tam={130 * pop(f, E("Nueve")) + 1} color={ROJO} giro={-3}>
        9/9/1947
      </TextoEscena>
      <TextoEscena x={540} y={600} tam={100 * pop(f, E("Harvard")) + 1}>Harvard</TextoEscena>
    </>
  );
};

// 3. «El ordenador Mark Two, una máquina enorme de relés, empieza a dar errores.»
const MarkII: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(SR.u - 0.15, SR.v, SR.d);
  const er = E("errores");
  return (
    <>
      <Fondo nombre="sala" encuadre={enc} desenfoque={4} />
      <Armarios y={480} f={f} error={f >= er ? 1 : 0} />
      <TextoEscena x={540} y={360} tam={100 * pop(f, E("Mark")) + 1}>MARK II</TextoEscena>
      <TextoEscena x={700} y={1180} tam={120 * pop(f, er) + 1} color={ROJO} giro={-5} opacidad={Math.floor(f / 6) % 2 === 0 || f < er + 12 ? 1 : 0.6}>
        ERROR
      </TextoEscena>
      <Muneco id="y3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={TECNICO} luz={LUZ_INTERIOR} pose={{ cara: f >= er ? "susto" : "normal", salto: f >= er ? Math.max(0, 1 - (f - er) / 6) : 0, mira: 0.6, parpadeo: 8 }} />
    </>
  );
};

// 4. «Los técnicos la revisan, y en el relé setenta encuentran al culpable: una polilla.»
const Rele: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.12 });
  const s = E("setenta");
  const po = E("polilla");
  const zoom = 1 + suave(f, s, s + 14) * 0.5;
  return (
    <>
      <Fondo nombre="sala" encuadre={enc} desenfoque={10} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "540px 820px" }}>
        <svg style={{ position: "absolute", left: 540, top: 820, overflow: "visible" }} width={1} height={1}>
          <g stroke={TINTA} strokeWidth={6}>
            <rect x={-330} y={-280} width={660} height={560} rx={12} fill="#8f969c" />
            {Array.from({ length: 12 }, (_, j) => (
              <g key={j} transform={`translate(${-240 + (j % 4) * 160}, ${-180 + Math.floor(j / 4) * 180})`}>
                <rect x={-50} y={-60} width={100} height={120} rx={8} fill={j === 5 && f >= s ? "#ffe680" : "#c9ced3"} />
                <path d="M -30 -30 h 60 M -30 0 h 60 M -30 30 h 60" strokeWidth={4} />
              </g>
            ))}
          </g>
        </svg>
        <TextoEscena x={540} y={480} tam={70 * pop(f, s) + 1} color={ROJO}>RELÉ 70</TextoEscena>
        <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${pop(f, po)})`, transformOrigin: "460px 820px" }}>
          <Polilla x={460} y={820} tam={70} f={f} quieta />
        </div>
      </div>
      <Impacto x={540} y={820} t={(f - po) / 8} tam={260} />
      <TextoEscena x={540} y={1150} tam={110 * pop(f, po) + 1} color={ROJO} giro={-3}>¡una polilla!</TextoEscena>
    </>
  );
};

// 5 y 6. «La pegan con cinta adhesiva en el cuaderno de registro.» «Y al lado escriben: primer caso real de bug encontrado.»
const hacerCuaderno = (nota: boolean): React.FC<{ dur: number }> => {
  const C: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: (nota ? 1.4 : 1.3) + suave(g, 0, dur, lineal) * 0.1 });
    const ci = nota ? -100 : E("cinta");
    const es = nota ? E("escriben") : 99999;
    return (
      <>
        <Fondo nombre="sala" encuadre={enc} desenfoque={10} />
        <Cuaderno x={540} y={760} k={nota ? 1.15 : pop(f, E("pegan") - 4)} cinta={suave(f, ci, ci + 8)} nota={suave(f, es, es + 14)} f={f} />
        {nota && (
          <TextoEscena x={540} y={360} tam={74 * pop(f, E("real")) + 1} color={ROJO} giro={-3}>
            «primer caso real de bug»
          </TextoEscena>
        )}
        {!nota && (
          <TextoEscena x={540} y={360} tam={90 * pop(f, E("registro")) + 1}>cuaderno de registro</TextoEscena>
        )}
      </>
    );
  };
  return C;
};

// 7. «Bug, en inglés, significa bicho.»
const Bicho: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const b = E("bicho", 1);
  return (
    <>
      <Fondo nombre="salon" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={420} tam={170 * pop(f, 0) + 1}>BUG</TextoEscena>
      <TextoEscena x={540} y={600} tam={110 * pop(f, b - 4) + 1} color={ROJO} giro={-3}>= bicho</TextoEscena>
      <Polilla x={540 + Math.sin(f * 0.1) * 120} y={880 + Math.cos(f * 0.13) * 50} tam={170} f={f} />
    </>
  );
};

// 8. «Ese cuaderno, con la polilla, se guarda hoy en el museo Smithsonian.»
const Museo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(MU.u - 0.08, MU.v, MU.d);
  const sm = E("Smithsonian");
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} />
      <div style={{ position: "absolute", left: 720, top: 820, transform: "translate(-50%,-50%)", width: 380, height: 300, background: "rgba(220,240,255,0.25)", border: `7px solid ${TINTA}`, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 0, top: 0, transform: "scale(0.42)", transformOrigin: "720px 840px" }}>
        <Cuaderno x={720} y={840} k={1} cinta={1} nota={1} f={f} />
      </div>
      <Halo x={720} y={820} r={220 * suave(f, sm, sm + 8) + 1} semilla={3} color="255,240,200" />
      <TextoEscena x={540} y={400} tam={96 * pop(f, sm) + 1} color={ROJO} giro={-3}>Smithsonian</TextoEscena>
      <Muneco id="y8" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CHICA} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 160, y: -340 }, mira: 0.7, parpadeo: 6 }} />
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano del técnico.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="sala" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y9" x={540} y={880 + 312 * escala} escala={escala} personaje={TECNICO} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Fíjate en la palabra real: la broma solo tiene gracia si bug ya significaba fallo.»
const Real: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const r = E("real", 1);
  const fa = E("fallo", 1);
  return (
    <>
      <Fondo nombre="sala" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={480} tam={80} letra="tiza" opacidad={suave(f, 0, 8)}>
        First actual case of bug
      </TextoEscena>
      <div style={{ position: "absolute", left: 330, top: 520, width: 200, height: 14, background: ROJO, border: `4px solid ${TINTA}`, transform: `scaleX(${suave(f, r, r + 8)})`, transformOrigin: "left" }} />
      <TextoEscena x={430} y={640} tam={90 * pop(f, r) + 1} color={ROJO} giro={-4}>«real»</TextoEscena>
      <TextoEscena x={540} y={900} tam={120 * pop(f, fa) + 1} giro={3}>bug = fallo</TextoEscena>
      <Impacto x={540} y={900} t={(f - fa) / 8} tam={220} />
    </>
  );
};

// 11. «Y así era: Thomas Edison ya llamaba bugs a los fallos de sus inventos en mil ochocientos setenta y ocho.»
const Edison: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5 - t * 0.03, y: 0.6, zoom: 1.15 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(TA.u - 0.06, TA.v, TA.d);
  const ed = E("Edison");
  const bu = E("bugs");
  const an = E("ochocientos");
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      <TextoEscena x={600} y={340} tam={96 * pop(f, ed) + 1}>Thomas Edison</TextoEscena>
      <TextoEscena x={680} y={500} tam={110 * pop(f, bu) + 1} color={ROJO} giro={-4}>«bugs»</TextoEscena>
      <TextoEscena x={680} y={680} tam={150 * pop(f, an) + 1} color={ROJO} giro={3}>1878</TextoEscena>
      <Impacto x={680} y={680} t={(f - an) / 8} tam={240} />
      <Muneco id="y11" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={EDISON} luz={LUZ_INTERIOR} pose={{ cara: f >= bu ? "chulo" : "normal", manoB: f >= bu ? { x: 160, y: -360 } : null, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 12. «Y seguramente ni siquiera la encontró Grace Hopper, como dice la leyenda.»
const Hopper: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(SR.u - 0.1, SR.v, SR.d);
  const h = E("Hopper");
  const le = E("leyenda");
  return (
    <>
      <Fondo nombre="sala" encuadre={enc} desenfoque={4} />
      <Armarios y={480} f={f} error={0} />
      <TextoEscena x={560} y={360} tam={96 * pop(f, h - 6) + 1}>Grace Hopper</TextoEscena>
      <TextoEscena x={720} y={1180} tam={190 * pop(f, le) + 1} color={ROJO} giro={-6}>?</TextoEscena>
      <Muneco id="y12" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={HOPPER} luz={LUZ_INTERIOR} pose={{ cara: f >= le ? "chulo" : "normal", manoA: f >= le ? { x: -160, y: -300 } : null, manoB: f >= le ? { x: 160, y: -300 } : null, mira: 0.4, parpadeo: 3 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys113",
    fondos: ["salon", "sala", "museo", "taller"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerSalon(false), empieza: null, entrada: "nada" },
      { C: Fecha, empieza: "Nueve de", entrada: "barrido" },
      { C: MarkII, empieza: "El ordenador", entrada: "fundido" },
      { C: Rele, empieza: "Los técnicos", entrada: "barrido" },
      { C: hacerCuaderno(false), empieza: "La pegan", entrada: "barrido" },
      { C: hacerCuaderno(true), empieza: "Y al lado", entrada: "fundido" },
      { C: Bicho, empieza: "Bug en", entrada: "barrido" },
      { C: Museo, empieza: "Ese cuaderno", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Real, empieza: "Fíjate", entrada: "barrido" },
      { C: Edison, empieza: "Y así era", entrada: "barrido" },
      { C: Hopper, empieza: "Y seguramente", entrada: "barrido" },
      { C: hacerSalon(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "Nueve" },
      { archivo: "tictac.wav", en: "relés", vol: 0.5, corta: 30 },
      { archivo: "claxon.wav", en: "errores", vol: 0.4 },
      { archivo: "impacto.wav", en: "polilla" },
      { archivo: "pop.wav", en: "cinta" },
      { archivo: "pop.wav", en: "escriben" },
      { archivo: "ding.wav", en: "bicho", vez: 1 },
      { archivo: "golpe.wav", en: "Smithsonian" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "fallo", vez: 1 },
      { archivo: "impacto.wav", en: "ochocientos" },
      { archivo: "pop.wav", en: "leyenda" },
    ],
  },
  CHICA,
  { bucle: "Así que" },
);
