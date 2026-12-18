// Short 149 · La córnea toma el oxígeno del aire (no tiene vasos) y por eso fue de los primeros trasplantes con éxito (Zirm, 1905).
// Fuentes: Moffatt et al., Clin Exp Ophthalmol 33 (2005); Armitage et al. (PMC1857444); West Texas A&M University (C. Baird).
// Fondos: dormitorio, consulta, quirofano, granja. GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, interpolateColors, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const CHICA: Personaje = { ropa: "#e8a03a", ropaOscura: "#c8842a", botones: "#ffffff", sombrero: "ninguno", pelo: "#3a2a1a", moño: true, vestido: "#3a5a8a", zapatos: "#2a2a2a" };
const ZIRM: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#8a8a8a", sombrero: "ninguno", pelo: "#4a3a2a", bigote: "#4a3a2a", zapatos: "#1a1a1a", fijo: true };
const GLOGAR: Personaje = { ropa: "#8a6a4a", ropaOscura: "#6a4e34", botones: null, delantal: "#5a4a3a", sombrero: "gorra", colorSombrero: "#4a3a2a", pelo: "#2a1a10", bigote: "#2a1a10", zapatos: "#3a2a1a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const AZUL = "#4a9ad8";

const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Ojo de frente: `cornea` resalta la cúpula transparente; `vasos` 0..1 dibuja vasos rojos que crecen; `rojo` enrojece. */
const Ojo: React.FC<{ x: number; y: number; s: number; cornea?: number; vasos?: number; rojo?: number; cerrado?: number }> = ({ x, y, s, cornea = 0, vasos = 0, rojo = 0, cerrado = 0 }) => {
  const largo = 600;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <defs>
        <clipPath id="ojo149">
          <path d="M -340 0 Q 0 -260 340 0 Q 0 260 -340 0 Z" />
        </clipPath>
      </defs>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={10}>
        <path d="M -340 0 Q 0 -260 340 0 Q 0 260 -340 0 Z" fill={interpolateColors(rojo, [0, 1], ["#fbf8f2", "#f2c0b8"])} />
        <g clipPath="url(#ojo149)">
          {vasos > 0 &&
            [[-330, -40, -160, -10], [-330, 50, -170, 20], [330, -30, 170, 0], [330, 60, 160, 30]].map(([a, b, c, d], i) => (
              <path key={i} d={`M ${a} ${b} Q ${(a + c) / 2} ${b - 40} ${c} ${d}`} fill="none" stroke="#d02a2a" strokeWidth={9} strokeDasharray={largo} strokeDashoffset={largo * (1 - vasos)} />
            ))}
          <circle r={150} fill="#5a8a4a" />
          <circle r={70} fill="#141018" />
          <circle cx={-45} cy={-50} r={26} fill="#ffffff" stroke="none" />
          {cornea > 0 && <circle r={168} fill={`rgba(140,210,255,${0.35 * cornea})`} stroke={`rgba(120,200,255,${cornea})`} strokeWidth={14} />}
          {cerrado > 0 && <rect x={-360} y={-260} width={720} height={260 * cerrado} fill="#f0c8a0" />}
          {cerrado > 0 && <rect x={-360} y={260 - 260 * cerrado} width={720} height={260 * cerrado} fill="#f0c8a0" />}
        </g>
        <path d="M -340 0 Q 0 -260 340 0 Q 0 260 -340 0 Z" fill="none" />
      </g>
    </svg>
  );
};

/** Burbujas de oxígeno (O2) que vuelan hacia (tx, ty). */
const Oxigeno: React.FC<{ tx: number; ty: number; t: number }> = ({ tx, ty, t }) => (
  <>
    {Array.from({ length: 8 }).map((_, i) => {
      const k = Math.max(0, Math.min(1, t * 1.6 - i * 0.08));
      const sx = i % 2 ? 80 : 1000;
      const sy = 300 + i * 120;
      return (
        <div key={i} style={{ position: "absolute", left: sx + (tx - sx) * k - 40, top: sy + (ty - sy) * k - 40, width: 80, height: 80, borderRadius: "50%", background: "#bfe6ff", border: `6px solid ${TINTA}`, fontFamily: "Montserrat", fontWeight: 900, fontSize: 30, color: TINTA, display: "flex", alignItems: "center", justifyContent: "center", opacity: k < 1 ? 1 : 0.2 }}>
          O2
        </div>
      );
    })}
  </>
);

/** Lentilla. */
const Lentilla: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8}>
      <path d="M -120 20 Q 0 -110 120 20 Q 0 -40 -120 20 Z" fill="rgba(120,190,255,0.7)" />
    </g>
  </svg>
);

/** Aspa roja. */
const Aspa: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={ROJO} strokeWidth={36} strokeLinecap="round">
      <line x1={-150} y1={-150} x2={150} y2={150} />
      <line x1={150} y1={-150} x2={-150} y2={150} />
    </g>
  </svg>
);

const SA = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 14. Gancho y bucle: la chica en su habitación, con el aire entrando en sus ojos.
const hacerCuarto = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SA.u + 0.05, SA.v, SA.d);
    const e = escalaMuneco(p, 0.32);
    return (
      <>
        <Fondo nombre="dormitorio" encuadre={enc} />
        <Halo x={p.x} y={p.y - 470 * e} r={260} semilla={1} color="190,230,255" />
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 20) % 60) / 60;
          return <div key={i} style={{ position: "absolute", left: p.x - 260 + t * 200, top: p.y - 520 * e - 60 + i * 40, width: 120, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.85)", opacity: 1 - t }} />;
        })}
        <Muneco id="c1" x={p.x} y={p.y} escala={e} personaje={CHICA} luz={LUZ_INTERIOR} pose={{ cara: "susto", manoA: { x: -150, y: -330 }, manoB: { x: 150, y: -330 }, mira: -0.4, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Es la córnea, la capa transparente que cubre la parte de color de tu ojo.»
const Cornea: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const co = E("córnea");
  return (
    <>
      <Fondo nombre="dormitorio" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={780} s={1.3} cornea={suave(f, co, co + 12)} />
      <Cartel x={540} y={300} s={pop(f, co)} fondo={AZUL} color="#ffffff" tam={60}>
        CÓRNEA
      </Cartel>
      <Cartel x={540} y={1150} s={pop(f, E("transparente"))} tam={48} giro={3}>
        TRANSPARENTE
      </Cartel>
    </>
  );
};

// 3. «Para ser transparente, no tiene ni un solo vaso sanguíneo.»
const SinVasos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const va = E("vaso");
  return (
    <>
      <Fondo nombre="dormitorio" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={780} s={1.3} cornea={1} />
      <TextoEscena x={540} y={320} tam={150 * pop(f, va) + 1} color={ROJO} giro={-3}>
        0 vasos
      </TextoEscena>
      <Cartel x={540} y={1150} s={pop(f, E("sanguíneo"))} tam={48} giro={3}>
        NI UNO
      </Cartel>
    </>
  );
};

// 4. «Así que el oxígeno lo toma del aire, disuelto en la lágrima que la cubre.»
const Aire: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const ox = E("oxígeno");
  const la = E("lágrima");
  return (
    <>
      <Fondo nombre="dormitorio" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={780} s={1.3} cornea={1} />
      <Oxigeno tx={540} ty={780} t={suave(f, ox - 4, dur, lineal)} />
      <TextoEscena x={540} y={300} tam={120 * pop(f, E("aire")) + 1} color="#bfe6ff" giro={-3}>
        DEL AIRE
      </TextoEscena>
      <Cartel x={540} y={1160} s={pop(f, la)} fondo={AZUL} color="#ffffff" tam={50} giro={3}>
        LÁGRIMA
      </Cartel>
    </>
  );
};

// 5. «Cada vez que parpadeas, renuevas esa capa.»
const Parpadeo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const pa = E("parpadeas");
  const ciclo = f >= pa ? Math.max(0, Math.sin(((f - pa) / 14) * Math.PI)) : 0;
  return (
    <>
      <Fondo nombre="dormitorio" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={780} s={1.3} cornea={1} cerrado={ciclo} />
      <Cartel x={540} y={300} s={pop(f, pa)} tam={54}>
        ¡PARPADEO!
      </Cartel>
      <Cartel x={540} y={1160} s={pop(f, E("renuevas"))} fondo={AZUL} color="#ffffff" tam={48} giro={3}>
        CAPA NUEVA
      </Cartel>
    </>
  );
};

// 6. «Y cuando duermes, el oxígeno le llega desde los vasos del párpado.»
const Duerme: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.52, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="dormitorio" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(20,30,80,0.35)" }} />
      <TextoEscena x={330} y={440} tam={110 * pop(f, E("duermes")) + 1} color="#bfe6ff" giro={-6}>
        Zzz…
      </TextoEscena>
      <Cartel x={540} y={260} s={pop(f, E("párpado"))} fondo={ROJO} color="#ffffff" tam={50}>
        VASOS DEL PÁRPADO
      </Cartel>
      <Muneco id="c6" x={p.x} y={p.y} escala={e} personaje={CHICA} luz={LUZ_INTERIOR} pose={{ cara: "dormido", parpadeo: 0 }} />
    </>
  );
};

// 7. «Por eso dormir con lentillas es mala idea: le quitan aún más oxígeno.»
const Lentillas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.43, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const ma = E("mala");
  return (
    <>
      <Fondo nombre="consulta" encuadre={enc} />
      <Lentilla x={760} y={620} s={1.2 * pop(f, E("lentillas"))} />
      <Aspa x={760} y={620} s={0.8 * pop(f, ma)} />
      <Cartel x={540} y={260} s={pop(f, ma)} fondo={ROJO} color="#ffffff" tam={50}>
        MALA IDEA
      </Cartel>
      <Cartel x={760} y={900} s={pop(f, E("oxígeno", 2))} tam={46} giro={4}>
        – OXÍGENO
      </Cartel>
      <Muneco id="c7" x={p.x} y={p.y} escala={e} personaje={CHICA} luz={LUZ_INTERIOR} pose={{ cara: f >= ma ? "susto" : "normal", manoB: { x: 170, y: -340 }, mira: 0.6, parpadeo: 8 }} />
    </>
  );
};

// 8. «Si le falta mucho tiempo, la córnea se hincha y le crecen vasos para buscarlo.»
const Hincha: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const hi = E("hincha");
  const cr = E("crecen");
  return (
    <>
      <Fondo nombre="consulta" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={780} s={1.3 + suave(f, hi, hi + 15) * 0.12} cornea={1} rojo={suave(f, hi, cr + 20)} vasos={suave(f, cr - 3, cr + 25, lineal)} />
      <Cartel x={540} y={300} s={pop(f, hi)} tam={54}>
        SE HINCHA
      </Cartel>
      <Cartel x={540} y={1160} s={pop(f, cr)} fondo={ROJO} color="#ffffff" tam={48} giro={3}>
        CRECEN VASOS
      </Cartel>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="consulta" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="c9" x={540} y={880 + 312 * escala} escala={escala} personaje={CHICA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Como no tiene vasos, el cuerpo casi no la rechaza al trasplantarla.»
const Rechazo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const re = E("rechaza");
  return (
    <>
      <Fondo nombre="quirofano" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={760} s={1.2} cornea={1} />
      <Cartel x={540} y={300} s={pop(f, re)} fondo="#2a8a3a" color="#ffffff" tam={50}>
        CASI SIN RECHAZO
      </Cartel>
      <Cartel x={540} y={1150} s={pop(f, E("trasplantarla"))} tam={50} giro={3}>
        TRASPLANTE
      </Cartel>
    </>
  );
};

// 11. «Por eso fue uno de los primeros trasplantes con éxito de la historia.»
const Primeros: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const ex = E("éxito");
  return (
    <>
      <Fondo nombre="quirofano" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={78 * pop(f, E("primeros")) + 1} color="#ffffff" giro={-3}>
        DE LOS PRIMEROS
      </TextoEscena>
      <Cartel x={540} y={760} s={pop(f, ex)} fondo="#2a8a3a" color="#ffffff" tam={62} giro={3}>
        ¡CON ÉXITO!
      </Cartel>
      <Impacto x={540} y={760} t={(f - ex) / 8} tam={340} />
    </>
  );
};

// 12. «En 1905, el doctor Eduard Zirm operó a un jornalero que se había quemado los ojos con cal.»
const Zirm: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.36, 0.92, 0.8);
  const q = pro(0.64, 0.92, 0.8);
  const e = escalaMuneco(p, 0.26);
  const jo = E("jornalero");
  return (
    <>
      <Fondo nombre="quirofano" encuadre={enc} />
      <TextoEscena x={540} y={280} tam={140 * pop(f, E("cinco")) + 1} color="#f2d040" giro={-3}>
        1905
      </TextoEscena>
      <Cartel x={540} y={470} s={pop(f, E("Zirm"))} tam={46} giro={3}>
        DR. EDUARD ZIRM
      </Cartel>
      <Cartel x={Math.min(q.x, 760)} y={q.y - 560 * e} s={pop(f, E("cal"))} fondo={ROJO} color="#ffffff" tam={44} giro={-4}>
        QUEMADO CON CAL
      </Cartel>
      <Muneco id="c12a" x={p.x} y={p.y} escala={e} personaje={ZIRM} luz={LUZ_INTERIOR} pose={{ cara: "normal", manoB: { x: 170, y: -300 }, mira: 0.7, parpadeo: 7 }} />
      {f >= jo - 6 && <Muneco id="c12b" x={q.x} y={q.y} escala={e * pop(f, jo - 6)} personaje={GLOGAR} luz={LUZ_INTERIOR} voltear pose={{ cara: "triste", mira: -0.6, parpadeo: 3 }} />}
    </>
  );
};

// 13. «Y aquel hombre, Alois Glogar, volvió a ver por un ojo.»
const Ve: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.45, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const ve = E("ver");
  return (
    <>
      <Fondo nombre="granja" encuadre={enc} />
      <Cartel x={540} y={270} s={pop(f, E("Glogar"))} tam={50}>
        ALOIS GLOGAR
      </Cartel>
      <Cartel x={760} y={560} s={pop(f, ve)} fondo="#2a8a3a" color="#ffffff" tam={48} giro={4}>
        ¡VUELVE A VER!
      </Cartel>
      <Muneco id="c13" x={p.x} y={p.y} escala={e} personaje={GLOGAR} luz={LUZ_DIA} pose={{ cara: f >= ve ? "feliz" : "normal", manoA: f >= ve ? { x: -170, y: -380 } : null, manoB: f >= ve ? { x: 170, y: -380 } : null, salto: f >= ve ? Math.max(0, 1 - (f - ve) / 8) : 0, parpadeo: 6 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys149",
    fondos: ["dormitorio", "consulta", "quirofano", "granja"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerCuarto(false), empieza: null, entrada: "nada" },
      { C: Cornea, empieza: "Es la", entrada: "barrido" },
      { C: SinVasos, empieza: "Para ser", entrada: "fundido" },
      { C: Aire, empieza: "Así que el", entrada: "fundido" },
      { C: Parpadeo, empieza: "Cada vez", entrada: "barrido" },
      { C: Duerme, empieza: "Y cuando", entrada: "barrido" },
      { C: Lentillas, empieza: "Por eso dormir", entrada: "barrido" },
      { C: Hincha, empieza: "Si le", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Rechazo, empieza: "Como no", entrada: "barrido" },
      { C: Primeros, empieza: "Por eso fue", entrada: "barrido" },
      { C: Zirm, empieza: "En mil", entrada: "barrido" },
      { C: Ve, empieza: "Y aquel", entrada: "barrido" },
      { C: hacerCuarto(true), empieza: "Así que la", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "córnea" },
      { archivo: "pop.wav", en: "vaso" },
      { archivo: "whoosh.wav", en: "oxígeno" },
      { archivo: "pop.wav", en: "parpadeas" },
      { archivo: "tok.wav", en: "párpado" },
      { archivo: "golpe.wav", en: "mala" },
      { archivo: "pop.wav", en: "crecen" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "rechaza" },
      { archivo: "aplausos.wav", en: "éxito" },
      { archivo: "golpe.wav", en: "cinco" },
      { archivo: "ding.wav", en: "ver" },
    ],
  },
  CHICA,
  { bucle: "la próxima" },
);
