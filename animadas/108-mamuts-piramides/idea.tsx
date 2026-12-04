// Short 108 · Había mamuts cuando ya existían las pirámides. Fondos: egipto, tundra, deshielo, templo (tools/curiosidades/fondos.py).
// Guion: animadas/108-mamuts-piramides/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, Niebla, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const EXPLORADOR: Personaje = { ropa: "#c9a46a", ropaOscura: "#a5844f", botones: "#5a3d22", sombrero: "bombin", colorSombrero: "#e8dcc0", bufanda: ROJO, zapatos: "#4a3020" };
const FARAON: Personaje = { ropa: "#f2e6c8", ropaOscura: "#d8c79f", botones: null, delantal: "#d9a520", sombrero: "gorro", colorSombrero: "#2a4fa0", zapatos: "#8a6a3a", fijo: true };
const lineal = (x: number) => x;

// Suelo libre de cada fondo (u, v, profundidad) medido en el mapa de profundidad.
const EG = { yo: { u: 0.42, v: 0.86, d: 0.68 }, mamut: { u: 0.72, v: 0.84, d: 0.65 } };
const TU = { u: 0.5, v: 0.86, d: 0.72 };
const DE = { u: 0.5, v: 0.88, d: 0.55 };
const TE = { u: 0.5, v: 0.88, d: 0.24 };

/** Mamut lanudo dibujado (pies en x,y; mira a la derecha; unos 400 de alto a escala 1). */
const Mamut: React.FC<{ x: number; y: number; escala: number; andar?: number; voltear?: boolean; opacidad?: number; trompa?: number }> = ({ x, y, escala, andar, voltear, opacidad = 1, trompa = 0 }) => {
  const b = andar === undefined ? 0 : Math.abs(Math.sin(andar)) * 8;
  const p = andar === undefined ? 0 : Math.sin(andar) * 16;
  const tr = trompa * 40;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: opacidad }} width={1} height={1}>
      <g transform={`scale(${(voltear ? -1 : 1) * escala * 0.55} ${escala * 0.55})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx={0} cy={6} rx={190} ry={20} fill="rgba(0,0,0,0.35)" stroke="none" />
        <rect x={-150 + p} y={-120} width={58} height={122} rx={18} fill="#5a3a22" />
        <rect x={-70 - p} y={-120} width={58} height={122} rx={18} fill="#6b4529" />
        <rect x={40 + p} y={-120} width={58} height={122} rx={18} fill="#5a3a22" />
        <rect x={100 - p} y={-120} width={58} height={122} rx={18} fill="#6b4529" />
        <path d={`M -175 ${-150 - b} C -190 ${-280 - b} -80 ${-350 - b} 40 ${-330 - b} C 140 ${-320 - b} 190 ${-250 - b} 180 ${-150 - b} C 170 ${-95 - b} -160 ${-95 - b} -175 ${-150 - b} Z`} fill="#7a4e2c" />
        <path d={`M -150 ${-120 - b} l 15 30 l 15 -28 l 18 30 l 15 -30 l 18 28 l 15 -30 l 20 30 l 15 -30 l 20 30 l 18 -30 l 18 28 l 16 -30 l 18 30 l 15 -32`} fill="none" stroke="#5a3a22" strokeWidth={9} />
        <circle cx={175} cy={-285 - b} r={78} fill="#7a4e2c" />
        <path d={`M 150 ${-375 - b} q 30 -40 60 -5`} fill="#7a4e2c" />
        <path d={`M 215 ${-250 - b} C 270 ${-200 - b} ${250 + tr} ${-110 - b - tr} ${225 + tr * 1.5} ${-60 - b - tr * 2}`} fill="none" stroke={TINTA} strokeWidth={46} />
        <path d={`M 215 ${-250 - b} C 270 ${-200 - b} ${250 + tr} ${-110 - b - tr} ${225 + tr * 1.5} ${-60 - b - tr * 2}`} fill="none" stroke="#7a4e2c" strokeWidth={32} />
        <path d={`M 205 ${-225 - b} C 280 ${-150 - b} 330 ${-200 - b} 310 ${-290 - b}`} fill="none" stroke={TINTA} strokeWidth={26} />
        <path d={`M 205 ${-225 - b} C 280 ${-150 - b} 330 ${-200 - b} 310 ${-290 - b}`} fill="none" stroke="#f3ead2" strokeWidth={14} />
        <circle cx={195} cy={-300 - b} r={9} fill={TINTA} stroke="none" />
        <path d={`M 120 ${-320 - b} q -40 40 0 80`} fill="#6b4529" />
      </g>
    </svg>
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

const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// 1 y 14. Gancho y bucle: el explorador junto a un mamut delante de las pirámides. `vuelta`: la cámara hace el camino
// inverso y termina justo en el encuadre del fotograma 0.
const hacerDesierto = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Desierto: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.62 - k * 0.03, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(EG.yo.u, EG.yo.v, EG.yo.d);
    const m = pro(EG.mamut.u, EG.mamut.v, EG.mamut.d);
    const trompa = vuelta ? 0 : Math.max(0, Math.sin((f / dur) * Math.PI));
    return (
      <>
        <Fondo nombre="egipto" encuadre={enc} />
        <Mamut x={m.x} y={m.y} escala={escalaMuneco(m, 0.36) * 0.95} voltear trompa={trompa} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={EXPLORADOR} luz={LUZ_DIA} pose={{ cara: vuelta ? (f < dur - 40 ? "chulo" : "normal") : "normal", mira: 0.5, parpadeo: 12 }} />
      </>
    );
  };
  return Desierto;
};

// 2. «La Gran Pirámide… dos mil quinientos sesenta antes de Cristo.»
const Piramide: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.42 - t * 0.04, zoom: 1.5 + t * 0.2 };
  };
  const a = E("quinientos");
  const k = pop(f, a);
  return (
    <>
      <Fondo nombre="egipto" encuadre={enc} />
      <Halo x={540} y={620} r={260 * suave(f, E("Gran"), E("Gran") + 10) + 1} semilla={4} color="255,215,120" />
      <TextoEscena x={540} y={900} tam={150 * k + 1} giro={-4} color={ROJO}>
        2560 a.C.
      </TextoEscena>
      <Impacto x={540} y={900} t={(f - a) / 8} tam={200} />
    </>
  );
};

// 3. «Y los últimos mamuts lanudos murieron más de quinientos años después.»
const Ultimos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.46 + t * 0.06, y: 0.6, zoom: 1.2 + t * 0.1 };
  };
  const pro = useProyeccion(enc);
  const t = suave(f, 0, dur, lineal);
  const m = pro(TU.u - 0.1 + t * 0.12, TU.v, TU.d);
  const a = E("quinientos", 1);
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} />
      <Niebla y={1250} opacidad={0.3} color="220,230,245" />
      <Mamut x={m.x} y={m.y} escala={escalaMuneco(m, 0.4)} andar={f * 0.25} />
      <TextoEscena x={540} y={520} tam={140 * pop(f, a) + 1} giro={5} color={ROJO}>
        +500 años
      </TextoEscena>
    </>
  );
};

// 4. «No en Egipto, sino en la isla de Wrangel, en el océano Ártico.»
const Wrangel: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55 - t * 0.04, zoom: 1.08 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(TU.u - 0.12, TU.v, TU.d);
  const m = pro(TU.u + 0.18, TU.v - 0.04, TU.d - 0.08);
  const w = E("Wrangel");
  const susto = f >= E("Egipto") && f < w;
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} />
      <Mamut x={m.x} y={m.y} escala={escalaMuneco(m, 0.34)} voltear />
      <Muneco id="y4" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={EXPLORADOR} luz={LUZ_DIA} pose={{ cara: susto ? "susto" : "chulo", manoB: f >= w ? { x: 160, y: -300 } : null, mira: 0.6, parpadeo: 5 }} />
      <TextoEscena x={540} y={480} tam={110 * pop(f, w) + 1} giro={-3}>
        Isla de Wrangel
      </TextoEscena>
      <TextoEscena x={540} y={600} tam={70} letra="tiza" opacidad={suave(f, E("Ártico"), E("Ártico") + 6)}>
        océano Ártico
      </TextoEscena>
      <Copos n={50} velocidad={0.7} color="#ffffff" tam={5} />
    </>
  );
};

// 5. «Hace unos diez mil años, al derretirse el hielo, el mar subió.»
const Deshielo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5 + t * 0.06, zoom: 1.15 + t * 0.15 };
  };
  const sube = suave(f, E("mar"), dur);
  const diez = E("diez");
  return (
    <>
      <Fondo nombre="deshielo" encuadre={enc} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120 + sube * 520, background: "linear-gradient(180deg, rgba(70,150,220,0.75), rgba(20,70,140,0.9))", borderTop: `8px solid rgba(220,240,255,0.9)` }} />
      <Flecha x={900} y={1300} largo={300 * sube + 1} giro={0} escala={sube + 0.001} color="#5fb0ff" />
      <TextoEscena x={540} y={480} tam={92 * pop(f, diez) + 1} giro={-4} color={ROJO}>
        Hace 10.000 años
      </TextoEscena>
    </>
  );
};

// 6. «Eso dejó a un grupo de mamuts atrapado allí, sin poder volver.»
const Atrapados: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.52, y: 0.62, zoom: 1.3 - t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const a = E("atrapado");
  const grupo = [-0.2, 0, 0.2].map((du, i) => ({ q: pro(TU.u + du, TU.v - (i % 2) * 0.04, TU.d - (i % 2) * 0.08), i }));
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} />
      {grupo.map(({ q, i }) => (
        <Mamut key={i} x={q.x} y={q.y} escala={escalaMuneco(q, 0.3)} voltear={i === 2} andar={f < a ? f * 0.22 + i : undefined} />
      ))}
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: suave(f, a, a + 8) }} width={1} height={1}>
        <ellipse cx={540} cy={1180} rx={520 * pop(f, a) + 1} ry={170 * pop(f, a) + 1} fill="none" stroke={ROJO} strokeWidth={14} strokeDasharray="40 24" />
      </svg>
      <Niebla y={1320} opacidad={0.35} color="220,230,245" />
    </>
  );
};

// 7. «En el resto del mundo desaparecieron, pero ellos aguantaron miles de años.»
const Aguantan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48 + t * 0.04, y: 0.58, zoom: 1.12 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const m = pro(TU.u, TU.v, TU.d);
  const fuera = suave(f, E("desaparecieron"), E("desaparecieron") + 10);
  const miles = E("miles");
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} />
      <Mamut x={m.x - 300} y={m.y - 60} escala={escalaMuneco(m, 0.22)} opacidad={1 - fuera} />
      <Mamut x={m.x + 330} y={m.y - 60} escala={escalaMuneco(m, 0.22)} voltear opacidad={1 - fuera} />
      <Mamut x={m.x} y={m.y} escala={escalaMuneco(m, 0.38)} trompa={suave(f, miles, miles + 10)} />
      <TextoEscena x={540} y={500} tam={120 * pop(f, miles) + 1} giro={4}>
        ¡Miles de años!
      </TextoEscena>
      <Copos n={70} velocidad={1} color="#ffffff" tam={5} />
    </>
  );
};

// 8. «Hace unos cuatro mil trescientos años, solo quedaban unos trescientos.»
const Trescientos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5 - t * 0.04, zoom: 1.35 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const q = E("quedaban");
  const n = Math.round(interpolate(f, [q, q + 14], [3000, 300], clamp));
  const m = pro(TU.u + 0.1, TU.v, TU.d);
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} desenfoque={4} />
      <Niebla y={1200} opacidad={0.4} color="200,210,230" />
      <Mamut x={m.x} y={m.y} escala={escalaMuneco(m, 0.3)} voltear />
      <TextoEscena x={540} y={760} tam={230 * pop(f, q) + 1} color={ROJO}>
        {n}
      </TextoEscena>
      <TextoEscena x={540} y={920} tam={70} opacidad={suave(f, q + 6, q + 12)}>
        mamuts
      </TextoEscena>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano del explorador.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y9" x={540} y={880 + 312 * escala} escala={escala} personaje={EXPLORADOR} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Según un estudio de dos mil veinticuatro, todos descendían de, como mucho, ocho mamuts.»
const Ocho: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.1 };
  };
  const pro = useProyeccion(enc);
  const o = E("ocho");
  const est = E("estudio");
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} />
      <TextoEscena x={540} y={430} tam={90 * pop(f, est) + 1} letra="tiza">
        Estudio de 2024
      </TextoEscena>
      {Array.from({ length: 8 }, (_, i) => {
        const fila = i < 4 ? 0 : 1;
        const q = pro(0.2 + (i % 4) * 0.2, TU.v - 0.06 + fila * 0.07, TU.d - 0.1 + fila * 0.1);
        const k = pop(f, o + i * 3);
        return <Mamut key={i} x={q.x} y={q.y} escala={escalaMuneco(q, 0.17) * k + 0.001} voltear={i % 2 === 1} />;
      })}
      <TextoEscena x={540} y={640} tam={200 * pop(f, o) + 1} color={ROJO}>
        8
      </TextoEscena>
    </>
  );
};

// 11. «Al reproducirse entre parientes, su ADN fue acumulando errores.» Hélice de ADN con fallos en rojo.
const Adn: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.15 });
  const err = E("errores");
  const n = 14;
  return (
    <>
      <Fondo nombre="deshielo" encuadre={enc} desenfoque={10} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,20,40,0.45)" }} />
      <svg style={{ position: "absolute", left: 540, top: 320, overflow: "visible" }} width={1} height={1}>
        {Array.from({ length: n }, (_, i) => {
          const y = i * 62;
          const a = i * 0.55 + f * 0.08;
          const x1 = Math.sin(a) * 170;
          const x2 = -x1;
          const malo = (i === 3 || i === 8 || i === 11) && f >= err + (i % 3) * 4;
          return (
            <g key={i} stroke={TINTA} strokeWidth={6}>
              <line x1={x1} y1={y} x2={x2} y2={y} stroke={malo ? ROJO : "#9fd6ff"} strokeWidth={14} />
              <circle cx={x1} cy={y} r={20} fill="#ffd166" />
              <circle cx={x2} cy={y} r={20} fill="#7bdff2" />
            </g>
          );
        })}
      </svg>
      <TextoEscena x={540} y={250} tam={120 * pop(f, E("ADN")) + 1}>
        ADN
      </TextoEscena>
      <TextoEscena x={540} y={1180} tam={110 * pop(f, err) + 1} giro={-5} color={ROJO}>
        ¡ERRORES!
      </TextoEscena>
    </>
  );
};

// 12. «Y un día, de golpe, se extinguieron, y aún no sabemos bien por qué.»
const Extincion: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.25 - t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const m = pro(TU.u, TU.v, TU.d);
  const g = E("golpe");
  const fuera = suave(f, g, g + 12);
  const q = E("qué");
  return (
    <>
      <Fondo nombre="tundra" encuadre={enc} />
      <Mamut x={m.x} y={m.y} escala={escalaMuneco(m, 0.38) * (1 - fuera * 0.3)} opacidad={1 - fuera} />
      <Impacto x={m.x} y={m.y - 200} t={(f - g) / 10} tam={300} />
      <TextoEscena x={540} y={700} tam={260 * pop(f, q - 8) + 1} color={ROJO}>
        ?
      </TextoEscena>
      <Copos n={120} velocidad={1.6} color="#ffffff" tam={6} />
    </>
  );
};

// 13. «Mientras, en Egipto, los faraones seguían construyendo templos.»
const Templo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48 + t * 0.05, y: 0.6, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(TE.u, TE.v, TE.d);
  const fa = E("faraones");
  return (
    <>
      <Fondo nombre="templo" encuadre={enc} />
      <Muneco id="y13" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={FARAON} luz={LUZ_ATARDECER} pose={{ cara: f >= fa ? "feliz" : "normal", manoA: { x: -170, y: -320 }, manoB: { x: 170, y: -320 }, parpadeo: 9 }} />
      <TextoEscena x={540} y={480} tam={90} letra="tiza" opacidad={suave(f, E("templos"), E("templos") + 6)}>
        ...sin saber nada
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys108",
    fondos: ["egipto", "tundra", "deshielo", "templo"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerDesierto(false), empieza: null, entrada: "nada" },
      { C: Piramide, empieza: "La Gran", entrada: "barrido" },
      { C: Ultimos, empieza: "Y los últimos", entrada: "barrido" },
      { C: Wrangel, empieza: "No en Egipto", entrada: "fundido" },
      { C: Deshielo, empieza: "Hace unos diez", entrada: "barrido" },
      { C: Atrapados, empieza: "Eso dejó", entrada: "fundido" },
      { C: Aguantan, empieza: "En el resto", entrada: "barrido" },
      { C: Trescientos, empieza: "Hace unos cuatro", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Ocho, empieza: "Según", entrada: "barrido" },
      { C: Adn, empieza: "Al reproducirse", entrada: "fundido" },
      { C: Extincion, empieza: "Y un día", entrada: "barrido" },
      { C: Templo, empieza: "Mientras", entrada: "barrido" },
      { C: hacerDesierto(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "golpe.wav", en: "Gran" },
      { archivo: "impacto.wav", en: "quinientos" },
      { archivo: "pop.wav", en: "quinientos", vez: 1 },
      { archivo: "whoosh.wav", en: "Wrangel" },
      { archivo: "chapuzon.wav", en: "mar", vol: 0.6 },
      { archivo: "pop.wav", en: "atrapado" },
      { archivo: "ding.wav", en: "miles" },
      { archivo: "impacto.wav", en: "quedaban" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "ocho" },
      { archivo: "golpe.wav", en: "errores" },
      { archivo: "impacto.wav", en: "golpe" },
      { archivo: "tictac.wav", en: "templos", vol: 0.5, corta: 30 },
    ],
  },
  EXPLORADOR,
  { bucle: "Así que" },
);
