// Short 111 · Un koala podría dejar tus huellas dactilares. Fondos: bosque, laboratorio, zoo (tools/curiosidades/fondos.py).
// Guion: animadas/111-koala-huellas/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const GUARDA: Personaje = { ropa: "#7a8a3a", ropaOscura: "#5f6c2c", botones: "#e8dcb0", sombrero: "gorro", colorSombrero: "#c8a060", bufanda: ROJO, zapatos: "#4a3020" };
const CIENTIFICO: Personaje = { ropa: "#f4f6f8", ropaOscura: "#cfd8e0", botones: "#3a6fd8", sombrero: "ninguno", pelo: "#5a4030", bigote: "#5a4030", zapatos: "#2a2a35" };
const POLICIA: Personaje = { ropa: "#1e2a4a", ropaOscura: "#141d36", botones: "#e0c050", sombrero: "gorra", colorSombrero: "#141d36", zapatos: "#111", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre de cada fondo (u, v, profundidad) medido en el mapa de profundidad.
const BO = { u: 0.5, v: 0.92, d: 0.58 };
const LA = { u: 0.42, v: 0.9, d: 0.63 };
const ZO = { u: 0.5, v: 0.9, d: 0.75 };

/** Koala abrazado a un tronco (centro del cuerpo en x,y). */
const Koala: React.FC<{ x: number; y: number; escala: number; f: number; mano?: number }> = ({ x, y, escala, f, mano = 0 }) => {
  const parpadeo = f % 80 < 3;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <rect x={-55} y={-4000} width={110} height={8000} fill="#8a6a48" />
        <ellipse cx={0} cy={60} rx={115} ry={140} fill="#9aa0a8" />
        <ellipse cx={0} cy={80} rx={70} ry={95} fill="#d8dbe0" stroke="none" />
        <circle cx={-110} cy={-150} r={62} fill="#9aa0a8" />
        <circle cx={110} cy={-150} r={62} fill="#9aa0a8" />
        <circle cx={-110} cy={-150} r={34} fill="#f0e6ea" stroke="none" />
        <circle cx={110} cy={-150} r={34} fill="#f0e6ea" stroke="none" />
        <ellipse cx={0} cy={-95} rx={115} ry={100} fill="#a8aeb6" />
        {parpadeo ? (
          <path d="M -58 -110 h 26 M 32 -110 h 26" strokeWidth={6} />
        ) : (
          <>
            <circle cx={-45} cy={-110} r={11} fill={TINTA} />
            <circle cx={45} cy={-110} r={11} fill={TINTA} />
          </>
        )}
        <ellipse cx={0} cy={-70} rx={34} ry={44} fill="#2a2a30" />
        <path d="M -60 10 q -40 -60 -10 -110" fill="none" strokeWidth={0} />
        <ellipse cx={-95} cy={-10 - mano * 40} rx={42} ry={30} fill="#9aa0a8" />
        <ellipse cx={95} cy={-10} rx={42} ry={30} fill="#9aa0a8" />
        <ellipse cx={-80} cy={190} rx={46} ry={30} fill="#9aa0a8" />
        <ellipse cx={80} cy={190} rx={46} ry={30} fill="#9aa0a8" />
      </g>
    </svg>
  );
};

/** Huella dactilar dibujada (centrada en x,y); `k` 0..1 = cuántas crestas se ven. */
const Huella: React.FC<{ x: number; y: number; tam: number; k: number; color?: string; semilla?: number }> = ({ x, y, tam, k, color = "#3a2a2a", semilla = 0 }) => {
  const n = 9;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${tam / 300})`}>
        <ellipse cx={0} cy={0} rx={150} ry={200} fill="#f6e2d0" stroke={TINTA} strokeWidth={8} />
        {Array.from({ length: n }, (_, i) => {
          const r = 18 + i * 15;
          const vis = k * n > i ? 1 : 0;
          const ox = Math.sin(semilla + i) * 4;
          return <path key={i} d={`M ${-r + ox} ${40 + i * 6} A ${r} ${r * 1.25} 0 1 1 ${r + ox} ${40 + i * 6}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={vis} />;
        })}
      </g>
    </svg>
  );
};

/** Lupa. */
const Lupa = (
  <svg style={{ overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeWidth={6}>
      <rect x={-7} y={-10} width={14} height={70} fill="#6a4a2a" />
      <circle cx={0} cy={-50} r={42} fill="rgba(200,230,255,0.6)" />
    </g>
  </svg>
);

// 1 y 13. Gancho y bucle: el guarda en el bosque de eucaliptos, con el koala en un árbol.
const hacerBosque = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(BO.u - 0.12, BO.v, BO.d);
    const kp = pro(BO.u + 0.2, BO.v - 0.2, BO.d - 0.1);
    return (
      <>
        <Fondo nombre="bosque" encuadre={enc} />
        <Koala x={kp.x} y={kp.y} escala={escalaMuneco(kp, 0.3) * 0.9} f={vuelta ? 0 : f} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={GUARDA} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 160, y: -400 }, mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En los años noventa, un anatomista de la Universidad de Adelaida, Maciej Henneberg, se fijó en los dedos de los koalas de un parque.»
const Anatomista: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.03, zoom: 1.15 + t * 0.16 };
  };
  const pro = useProyeccion(enc);
  const p = pro(LA.u, LA.v, LA.d);
  const de = E("dedos");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={110 * pop(f, E("noventa")) + 1} color={ROJO} giro={-3}>
        años 90
      </TextoEscena>
      <TextoEscena x={540} y={480} tam={70 * pop(f, E("Adelaida")) + 1}>
        Univ. de Adelaida
      </TextoEscena>
      <TextoEscena x={540} y={580} tam={60} letra="tiza" opacidad={suave(f, E("Henneberg"), E("Henneberg") + 6)}>
        Maciej Henneberg
      </TextoEscena>
      <Huella x={760} y={820} tam={170 * pop(f, de)} k={1} />
      <Muneco id="y2" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: f >= de ? "susto" : "normal", manoB: { x: 150, y: -330 }, enMano: Lupa, mira: 0.6, parpadeo: 7 }} />
    </>
  );
};

// 3. «Tenían crestas, bucles y espirales, como las nuestras.» Una huella enorme que se dibuja.
const Crestas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("crestas");
  const b = E("espirales");
  const k = interpolate(f, [a - 4, b + 8], [0.1, 1], clamp);
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} desenfoque={9} />
      <Huella x={540} y={780} tam={520} k={k} />
      <TextoEscena x={540} y={330} tam={80 * pop(f, a) + 1} giro={-3}>crestas</TextoEscena>
      <TextoEscena x={300} y={1120} tam={80 * pop(f, E("bucles")) + 1} giro={3}>bucles</TextoEscena>
      <TextoEscena x={760} y={1120} tam={80 * pop(f, b) + 1} giro={-2}>espirales</TextoEscena>
    </>
  );
};

// 4. «Y al microscopio electrónico, eran casi imposibles de distinguir de las humanas.»
const Microscopio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const im = E("imposibles");
  const hu = E("humanas");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <Huella x={300} y={760} tam={330 * pop(f, E("microscopio")) + 1} k={1} semilla={1} />
      <Huella x={780} y={760} tam={330 * pop(f, hu - 6) + 1} k={1} semilla={2} />
      <TextoEscena x={300} y={1020} tam={66 * pop(f, E("microscopio")) + 1}>KOALA</TextoEscena>
      <TextoEscena x={780} y={1020} tam={66 * pop(f, hu - 6) + 1}>HUMANO</TextoEscena>
      <TextoEscena x={540} y={760} tam={150 * pop(f, im) + 1} color={ROJO}>=</TextoEscena>
      <Impacto x={540} y={760} t={(f - im) / 8} tam={180} />
      <TextoEscena x={540} y={400} tam={86 * pop(f, im) + 1} color={ROJO} giro={-3}>¡casi iguales!</TextoEscena>
    </>
  );
};

// 5. «Son los únicos animales, aparte de los primates, con huellas así.»
const Unicos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.62, y: 0.5, zoom: 1.4 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const kp = { x: 640 + (pro(0.5, 0.5, 0.3).x - 540) * 0.3, y: 900 };
  const u = E("únicos");
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <Koala x={kp.x} y={kp.y} escala={1.5} f={f} />
      <Halo x={kp.x} y={kp.y} r={260 * suave(f, u, u + 8) + 1} semilla={6} color="255,240,190" />
      <TextoEscena x={540} y={360} tam={110 * pop(f, u) + 1} color={ROJO} giro={-3}>¡únicos!</TextoEscena>
      <TextoEscena x={540} y={500} tam={62} letra="tiza" opacidad={suave(f, E("primates"), E("primates") + 6)}>
        aparte de los primates
      </TextoEscena>
    </>
  );
};

// 6. «Y nuestro último antepasado común vivió hace setenta millones de años.» Dos ramas que se separan.
const Antepasado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("antepasado");
  const s = E("setenta");
  const n = Math.round(interpolate(f, [s - 2, s + 12], [0, 70], clamp));
  const r = suave(f, a, a + 20);
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} desenfoque={9} />
      <svg style={{ position: "absolute", left: 540, top: 1150, overflow: "visible" }} width={1} height={1}>
        <g stroke={TINTA} strokeWidth={16} strokeLinecap="round" fill="none">
          <path d={`M 0 0 L 0 -200`} />
          <path d={`M 0 -200 L ${-260 * r} ${-200 - 300 * r}`} stroke="#8a6a48" />
          <path d={`M 0 -200 L ${260 * r} ${-200 - 300 * r}`} stroke="#9aa0a8" />
        </g>
      </svg>
      <TextoEscena x={260} y={600} tam={64 * pop(f, a + 14) + 1}>humanos</TextoEscena>
      <TextoEscena x={820} y={600} tam={64 * pop(f, a + 14) + 1}>koalas</TextoEscena>
      <TextoEscena x={540} y={340} tam={130 * pop(f, s - 2) + 1} color={ROJO}>{n} M años</TextoEscena>
    </>
  );
};

// 7. «O sea, que las huellas aparecieron dos veces, por separado.»
const DosVeces: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.06, LA.v, LA.d);
  const d = E("dos");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={600} y={400} tam={200 * pop(f, d) + 1} color={ROJO} giro={-4}>×2</TextoEscena>
      <Impacto x={600} y={400} t={(f - d) / 8} tam={240} />
      <Huella x={740} y={760} tam={150 * pop(f, d + 4) + 1} k={1} semilla={3} />
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: f >= d ? "feliz" : "normal", manoA: f >= d ? { x: -150, y: -400 } : null, manoB: f >= d ? { x: 150, y: -400 } : null, parpadeo: 3 }} />
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano del guarda.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y8" x={540} y={880 + 312 * escala} escala={escala} personaje={GUARDA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9. «Sus parientes más cercanos, el wombat y el canguro, no tienen huellas.»
const Parientes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48 + t * 0.04, y: 0.6, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(BO.u - 0.12, BO.v, BO.d);
  const w = E("wombat");
  const c = E("canguro");
  const no = E("tienen");
  const tacha = (desde: number) => (
    <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 14, background: ROJO, border: `4px solid ${TINTA}`, transform: `scaleX(${suave(f, desde, desde + 6)})`, transformOrigin: "left" }} />
  );
  const Rotulo: React.FC<{ y: number; a: number; t: string; ancho: number; giro: number }> = ({ y, a, t, ancho, giro }) => (
    <div style={{ position: "absolute", left: 600, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg)` }}>
      <div style={{ position: "relative" }}>
        <TextoEscena x={0} y={0} tam={100 * pop(f, a) + 1}>{t}</TextoEscena>
        {f > no && <div style={{ position: "absolute", left: -ancho / 2, width: ancho, top: 0 }}>{tacha(no)}</div>}
      </div>
    </div>
  );
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <Rotulo y={420} a={w} t="wombat" ancho={440} giro={-3} />
      <Rotulo y={590} a={c} t="canguro" ancho={480} giro={2} />
      <TextoEscena x={600} y={760} tam={70 * pop(f, no) + 1} color={ROJO}>sin huellas</TextoEscena>
      <Muneco id="y9" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={GUARDA} luz={LUZ_DIA} pose={{ cara: f >= no ? "susto" : "normal", mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 10. «Los koalas las desarrollaron hace relativamente poco.»
const Poco: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.62, y: 0.5, zoom: 1.5 - t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const kp = { x: 640 + (pro(0.5, 0.5, 0.3).x - 540) * 0.3, y: 900 };
  const po = E("poco");
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <Koala x={kp.x} y={kp.y} escala={1.5} f={f} />
      <TextoEscena x={540} y={360} tam={74 * pop(f, E("desarrollaron")) + 1}>las desarrollaron</TextoEscena>
      <TextoEscena x={540} y={500} tam={120 * pop(f, po) + 1} color={ROJO} giro={-3}>¡hace poco!</TextoEscena>
    </>
  );
};

// 11. «Seguramente para agarrarse a las ramas y palpar las hojas de eucalipto.»
const Agarre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.62, y: 0.48, zoom: 1.6 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const kp = { x: 640 + (pro(0.5, 0.5, 0.3).x - 540) * 0.3, y: 900 };
  const pa = E("palpar");
  const eu = E("eucalipto");
  const es = 1.5;
  const mano = suave(f, pa - 4, pa + 6);
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <Koala x={kp.x} y={kp.y} escala={es} f={f} mano={mano} />
      <svg style={{ position: "absolute", left: kp.x - 95 * es, top: kp.y - (10 + 40 * mano) * es - 70 * es, overflow: "visible" }} width={1} height={1}>
        <path d="M 0 0 q -60 -60 -10 -150 q 50 70 10 150 z" transform={`scale(${es * 1.3 * pop(f, pa - 2)})`} fill="#7fb07a" stroke={TINTA} strokeWidth={6} />
      </svg>
      <TextoEscena x={540} y={360} tam={86 * pop(f, E("agarrarse")) + 1} giro={-3}>agarrarse</TextoEscena>
      <TextoEscena x={540} y={490} tam={86 * pop(f, pa) + 1} giro={2}>+ palpar</TextoEscena>
      <TextoEscena x={540} y={1140} tam={80 * pop(f, eu) + 1} color={ROJO}>eucalipto</TextoEscena>
    </>
  );
};

// 12. «Y en mil novecientos setenta y cinco, la policía de Londres llegó a tomar las huellas de chimpancés del zoo.»
const Policia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(ZO.u - 0.12, ZO.v, ZO.d);
  const an = E("setenta", 1);
  const lo = E("Londres");
  const ch = E("chimpancés");
  return (
    <>
      <Fondo nombre="zoo" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={130 * pop(f, an) + 1} color={ROJO} giro={-3}>1975</TextoEscena>
      <TextoEscena x={540} y={480} tam={80 * pop(f, lo) + 1}>Londres</TextoEscena>
      <div style={{ position: "absolute", left: 760, top: 760, transform: `translate(-50%,-50%) rotate(4deg) scale(${pop(f, ch)})`, background: "#fbf7ee", border: `7px solid ${TINTA}`, borderRadius: 10, padding: "20px 28px 150px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 46, color: TINTA }}>
        CHIMPANCÉ
      </div>
      <Huella x={760} y={800} tam={120 * pop(f, ch + 4) + 1} k={1} semilla={5} />
      <Muneco id="y12" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={POLICIA} luz={LUZ_DIA} pose={{ cara: f >= ch ? "chulo" : "normal", manoB: { x: 150, y: -330 }, enMano: Lupa, mira: 0.6, parpadeo: 5 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys111",
    fondos: ["bosque", "laboratorio", "zoo"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerBosque(false), empieza: null, entrada: "nada" },
      { C: Anatomista, empieza: "En los años", entrada: "barrido" },
      { C: Crestas, empieza: "Tenían", entrada: "barrido" },
      { C: Microscopio, empieza: "Y al microscopio", entrada: "fundido" },
      { C: Unicos, empieza: "Son los únicos", entrada: "barrido" },
      { C: Antepasado, empieza: "Y nuestro", entrada: "barrido" },
      { C: DosVeces, empieza: "O sea", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Parientes, empieza: "Sus parientes", entrada: "barrido" },
      { C: Poco, empieza: "Los koalas las", entrada: "fundido" },
      { C: Agarre, empieza: "Seguramente", entrada: "barrido" },
      { C: Policia, empieza: "Y en mil", entrada: "barrido" },
      { C: hacerBosque(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "noventa" },
      { archivo: "pop.wav", en: "crestas" },
      { archivo: "pop.wav", en: "bucles" },
      { archivo: "pop.wav", en: "espirales" },
      { archivo: "impacto.wav", en: "imposibles" },
      { archivo: "ding.wav", en: "únicos" },
      { archivo: "tictac.wav", en: "setenta", vol: 0.5, corta: 30 },
      { archivo: "golpe.wav", en: "dos" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "tienen" },
      { archivo: "pop.wav", en: "poco" },
      { archivo: "pop.wav", en: "palpar" },
      { archivo: "silbato.wav", en: "policía", vol: 0.5 },
      { archivo: "ding.wav", en: "chimpancés" },
    ],
  },
  GUARDA,
  { bucle: "Así que" },
);
