// Short 102 · Oxford es más antigua que los aztecas. Fondos: oxford, aula, tenochtitlan (tools/curiosidades/fondos.py).
// Guion: animadas/102-oxford-aztecas/guion.txt. Cada plano empieza en una palabra de la voz (ver motor/voz.tsx).
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ESTUDIANTE: Personaje = { ropa: "#2b3a67", ropaOscura: "#1f2b4d", botones: "#f2f2f2", bufanda: ROJO, sombrero: "ninguno", pelo: "#5a3a22", zapatos: "#2a1c14" };
const MAESTRO: Personaje = { ropa: "#1d1a22", ropaOscura: "#110f15", botones: null, sombrero: "gorro", colorSombrero: "#1d1a22", bigote: "#8a8a8a", pelo: "#9a9a9a", zapatos: "#1a1410", fijo: true };
const MEXICA: Personaje = { piel: "#c98e5e", ropa: "#2aa39a", ropaOscura: "#1e7a73", delantal: "#e8d7b0", botones: null, sombrero: "ninguno", pelo: "#151012", zapatos: "#7a4b2a", fijo: true };
const lineal = (x: number) => x;
const salta = (f: number, a: number) => Easing.out(Easing.back(2))(suave(f, a, a + 8, lineal));

// 1. Gancho: estudiante paseando por el patio de Oxford; se asusta en «aztecas».
const Patio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.04, zoom: 1.1 + t * 0.18 };
  };
  const pro = useProyeccion(encuadre);
  const t = suave(f, 0, dur, lineal);
  const p = pro(0.58 - t * 0.05, 0.9, 0.6);
  const susto = f >= E("aztecas") - 2;
  return (
    <>
      <Fondo nombre="oxford" encuadre={encuadre} />
      <Muneco id="o1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={ESTUDIANTE} luz={LUZ_DIA} pose={{ cara: susto ? "susto" : "normal", andar: susto ? undefined : f * 0.3, salto: susto ? Math.max(0, 1 - (f - E("aztecas")) / 8) : 0, mira: -0.5, parpadeo: 12 }} />
    </>
  );
};

// 2. «En Oxford ya se daban clases en el año 1096.» Maestro medieval en el aula; aparece «1096».
const Clase: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.52, zoom: 1.1 + t * 0.1 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.5, 0.9, 0.64);
  const a = E("mil");
  const k = salta(f, a);
  const cartel = { x: 540, y: 540 };
  return (
    <>
      <Fondo nombre="aula" encuadre={encuadre} />
      <Halo x={cartel.x} y={cartel.y} r={200 * k + 1} semilla={4} color="255,220,140" />
      <TextoEscena x={cartel.x} y={cartel.y} tam={150 * k + 1} giro={-5} color={ROJO}>
        1096
      </TextoEscena>
      <Impacto x={cartel.x} y={cartel.y} t={(f - a) / 8} tam={200} />
      <Muneco id="o2" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={MAESTRO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: f >= E("clases") ? { x: 150, y: -380 + Math.sin(f * 0.4) * 20 } : null, habla: true, mira: 0.5, parpadeo: 30 }} />
    </>
  );
};

// 3. «Los aztecas fundaron su gran ciudad, Tenochtitlan, en 1325.»
const Ciudad: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.47 + t * 0.06, y: 0.62, zoom: 1.05 + t * 0.05 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.4, 0.93, 0.8);
  const a = E("trescientos") - 8;
  const k = salta(f, a);
  const cartel = { x: 540, y: 540 };
  return (
    <>
      <Fondo nombre="tenochtitlan" encuadre={encuadre} />
      <TextoEscena x={cartel.x} y={cartel.y - 130} tam={70} letra="tiza" opacidad={suave(f, E("Tenochtitlan") - 4, E("Tenochtitlan") + 4)}>
        Tenochtitlan
      </TextoEscena>
      <TextoEscena x={cartel.x} y={cartel.y} tam={150 * k + 1} giro={4} color={ROJO}>
        1325
      </TextoEscena>
      <Impacto x={cartel.x} y={cartel.y} t={(f - a) / 8} tam={200} />
      <Muneco id="o3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={MEXICA} luz={LUZ_DIA} pose={{ cara: "feliz", manoB: f >= E("gran") ? { x: 170, y: -330 } : null, mira: 0.5, parpadeo: 5 }} />
    </>
  );
};

// 4. «Es decir, más de dos siglos después.» 1096 → 1325 y «+229 años».
const Siglos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.15 });
  const n = Math.round(interpolate(f, [E("dos") - 4, E("siglos") + 10], [0, 229], clamp));
  return (
    <>
      <Fondo nombre="tenochtitlan" encuadre={encuadre} desenfoque={6} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,8,20,0.35)" }} />
      <TextoEscena x={330} y={560} tam={110} opacidad={suave(f, 0, 6)}>1096</TextoEscena>
      <TextoEscena x={750} y={560} tam={110} opacidad={suave(f, 6, 12)}>1325</TextoEscena>
      <TextoEscena x={540} y={560} tam={90} opacidad={suave(f, 3, 9)}>{"›"}</TextoEscena>
      <LineasVelocidad cx={540} cy={820} t={(f - E("dos")) / 12} />
      <TextoEscena x={540} y={820} tam={170} giro={-4} color={ROJO} opacidad={suave(f, E("dos") - 4, E("dos"))}>
        +{n} años
      </TextoEscena>
    </>
  );
};

// 5. «Pero hay algo más.» Primer plano del estudiante.
const Algo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const pop = E("algo");
  const susto = f >= pop;
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="oxford" encuadre={encuadre} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - pop) / 10} />
      <Muneco id="o5" x={540} y={880 + 312 * escala} escala={escala} personaje={ESTUDIANTE} luz={LUZ_DIA} pose={{ cara: susto ? "susto" : "chulo", salto: susto ? Math.max(0, 1 - (f - pop) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 6. «Su imperio nació en 1428, cuando Oxford ya llevaba tres siglos enseñando.»
const Imperio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const cambio = E("Oxford", 2);
  const enOxford = f >= cambio - 4;
  const encuadre = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.53 - t * 0.06, y: 0.62, zoom: 1.05 + t * 0.05 };
  };
  const pro = useProyeccion(encuadre);
  const p = pro(0.4, 0.93, 0.8);
  const a = E("cuatrocientos") - 8;
  const k = salta(f, a);
  const b = E("tres");
  const kb = salta(f, b);
  const cartel = { x: 540, y: 540 };
  return (
    <>
      <Fondo nombre={enOxford ? "oxford" : "tenochtitlan"} encuadre={encuadre} />
      {!enOxford && (
        <>
          <Halo x={cartel.x} y={cartel.y} r={220 * k + 1} semilla={6} color="255,210,100" />
          <TextoEscena x={cartel.x} y={cartel.y} tam={150 * k + 1} giro={-4} color={ROJO}>1428</TextoEscena>
          <Impacto x={cartel.x} y={cartel.y} t={(f - a) / 8} tam={200} />
          <Muneco id="o6a" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={MEXICA} luz={LUZ_DIA} pose={{ cara: "chulo", manoA: { x: -150, y: -380 }, manoB: { x: 150, y: -380 }, parpadeo: 8 }} />
        </>
      )}
      {enOxford && (
        <>
          <TextoEscena x={cartel.x} y={cartel.y} tam={130 * kb + 1} giro={4} color={ROJO}>+300 años</TextoEscena>
          <Impacto x={cartel.x} y={cartel.y} t={(f - b) / 8} tam={200} />
          <Muneco id="o6b" x={p.x} y={p.y} escala={escalaMuneco(p, 0.22)} personaje={MAESTRO} luz={LUZ_ATARDECER} pose={{ cara: "feliz", manoB: { x: 160, y: -360 }, habla: true, parpadeo: 3 }} />
        </>
      )}
    </>
  );
};

// 7. «Y hoy, sus aulas siguen llenas de estudiantes.» Tres estudiantes felices en el aula.
const Hoy: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const encuadre = (g: number): EncuadreCuadro => { const t = suave(g, 0, dur, lineal); return { x: 0.48 + t * 0.04, y: 0.47, zoom: 1.12 + t * 0.05 }; };
  const pro = useProyeccion(encuadre);
  const ps = [pro(0.36, 0.9, 0.63), pro(0.5, 0.91, 0.66), pro(0.64, 0.9, 0.64)];
  const ropa = ["#7a2e5a", "#2b3a67", "#2f7a4a"];
  const llenas = E("llenas");
  return (
    <>
      <Fondo nombre="aula" encuadre={encuadre} />
      {ps.map((p, i) => (
        <Muneco
          key={i}
          id={`o7${i}`}
          x={p.x}
          y={p.y}
          escala={escalaMuneco(p, 0.21)}
          personaje={{ ...ESTUDIANTE, ropa: ropa[i], ropaOscura: ropa[i], moño: i === 0, pelo: i === 0 ? "#2a1a10" : "#5a3a22", bufanda: i === 1 ? ROJO : null }}
          luz={LUZ_INTERIOR}
          pose={{ cara: f >= llenas ? "feliz" : "normal", arriba: f >= llenas ? Math.abs(Math.sin((f - llenas) * 0.25 + i)) * 30 : 0, manoB: f >= llenas ? { x: 120, y: -380 } : null, parpadeo: i * 9 }}
        />
      ))}
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys102",
    fondos: ["oxford", "aula", "tenochtitlan"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: Patio, empieza: null, entrada: "nada" },
      { C: Clase, empieza: "En Oxford", entrada: "barrido" },
      { C: Ciudad, empieza: "Los aztecas fundaron", entrada: "fundido" },
      { C: Siglos, empieza: "Es decir", entrada: "barrido" },
      { C: Algo, empieza: "Pero", entrada: "barrido" },
      { C: Imperio, empieza: "Su imperio", entrada: "barrido" },
      { C: Hoy, empieza: "Y hoy", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "mil" },
      { archivo: "golpe.wav", en: "trescientos" },
      { archivo: "whoosh.wav", en: "dos siglos" },
      { archivo: "pop.wav", en: "algo" },
      { archivo: "impacto.wav", en: "cuatrocientos" },
      { archivo: "ding.wav", en: "tres siglos" },
      { archivo: "aplausos.wav", en: "llenas", vol: 0.4, corta: 50 },
    ],
  },
  ESTUDIANTE,
);
