// Short 114 · El planeta donde llueve cristal (HD 189733 b). Fondos: observatorio, alien, control (tools/curiosidades/fondos.py).
// Guion: animadas/114-lluvia-cristal/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ASTRONOMA: Personaje = { ropa: "#3b5ba8", ropaOscura: "#2d4884", botones: "#f2f2f2", bufanda: "#f2c14e", sombrero: "gorro", colorSombrero: "#e05a3a", pelo: "#3a2418", moño: true, zapatos: "#2a2a2a" };
const EXPLORADOR: Personaje = { ropa: "#f0f0f0", ropaOscura: "#c8c8cc", botones: "#e0582a", delantal: "#e0582a", sombrero: "ninguno", pelo: "#2a1a10", zapatos: "#555", fijo: true };
const CIENTIFICO: Personaje = { ropa: "#f4f4ee", ropaOscura: "#d0d0c6", botones: "#555", sombrero: "ninguno", pelo: "#6a4a2a", bigote: "#6a4a2a", zapatos: "#2a2a2a" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const AZUL = "#2f6fe0";

// Suelo libre de cada fondo (u, v, profundidad), medido en el mapa de profundidad.
const OB = { u: 0.5, v: 0.9, d: 0.73 };
const AL = { u: 0.5, v: 0.92, d: 0.5 };
const CO = { u: 0.5, v: 0.9, d: 0.51 };

/** Planeta azul con bandas y brillo (centro x,y; radio r). */
const Planeta: React.FC<{ x: number; y: number; r: number; olor?: number; f?: number }> = ({ x, y, r, olor = 0, f = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <defs>
      <radialGradient id="pl114" cx="35%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#8fc4ff" />
        <stop offset="55%" stopColor={AZUL} />
        <stop offset="100%" stopColor="#0d2a6e" />
      </radialGradient>
    </defs>
    <circle r={r} fill="url(#pl114)" stroke={TINTA} strokeWidth={8} />
    <path d={`M ${-r * 0.95} ${-r * 0.25} Q 0 ${-r * 0.4} ${r * 0.95} ${-r * 0.2}`} stroke="rgba(255,255,255,0.35)" strokeWidth={r * 0.08} fill="none" />
    <path d={`M ${-r * 0.9} ${r * 0.35} Q 0 ${r * 0.2} ${r * 0.9} ${r * 0.4}`} stroke="rgba(10,30,90,0.35)" strokeWidth={r * 0.1} fill="none" />
    {olor > 0 &&
      [-0.5, 0, 0.5].map((k, i) => (
        <path
          key={i}
          d={`M ${k * r} ${-r * 1.05} q ${-r * 0.15} ${-r * 0.2} 0 ${-r * 0.4} q ${r * 0.15} ${-r * 0.2} 0 ${-r * 0.4}`}
          transform={`translate(0 ${-Math.sin(f * 0.15 + i) * 12})`}
          stroke="#7bc043"
          strokeWidth={r * 0.07}
          strokeLinecap="round"
          fill="none"
          opacity={olor}
        />
      ))}
  </svg>
);

/** Gota de cristal (rombo brillante). */
const Cristal: React.FC<{ x: number; y: number; tam: number; giro?: number }> = ({ x, y, tam, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${tam / 100})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <path d="M 0 -60 L 34 0 L 0 60 L -34 0 Z" fill="#cfeaff" />
      <path d="M 0 -60 L 12 0 L 0 60 L -34 0 Z" fill="#a3d3ff" stroke="none" />
      <path d="M -14 -22 L -4 -38" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </g>
  </svg>
);

/** Lluvia de cristal de lado: trazos horizontales que cruzan la pantalla. */
const LluviaLado: React.FC<{ f: number; n: number; fuerza: number }> = ({ f, n, fuerza }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
    {Array.from({ length: n }, (_, i) => {
      const y = ((i * 137) % 1700) + 80;
      const v = 38 + ((i * 53) % 30);
      const x = ((i * 311 + f * v) % 1500) - 200;
      const largo = 60 + ((i * 29) % 80);
      return (
        <g key={i} opacity={fuerza}>
          <line x1={x - largo} y1={y + largo * 0.12} x2={x} y2={y} stroke="#d8f0ff" strokeWidth={5} strokeLinecap="round" />
          <path d={`M ${x} ${y - 7} L ${x + 9} ${y} L ${x} ${y + 7} L ${x - 6} ${y} Z`} fill="#ffffff" />
        </g>
      );
    })}
  </svg>
);

/** Estrella naranja. */
const Estrella: React.FC<{ x: number; y: number; r: number; f: number }> = ({ x, y, r, f }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <circle r={r * (1 + Math.sin(f * 0.2) * 0.03)} fill="#ffb33a" stroke={TINTA} strokeWidth={8} />
    <circle r={r * 0.7} fill="#ffd46a" />
  </svg>
);

/** Huevo podrido con rayas verdes de olor. */
const Huevo: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7}>
      <ellipse cx={0} cy={0} rx={70} ry={92} fill="#f3ead2" />
      <path d="M -40 -20 l 18 14 l 14 -18 l 16 16" fill="none" strokeWidth={5} />
      {[-40, 0, 40].map((dx, i) => (
        <path key={i} d={`M ${dx} -110 q -18 -25 0 -50 q 18 -25 0 -50`} transform={`translate(0 ${-Math.sin(f * 0.2 + i) * 10})`} stroke="#7bc043" strokeWidth={10} strokeLinecap="round" fill="none" />
      ))}
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: la astrónoma en la terraza del observatorio, mirando un puntito azul en el cielo.
const hacerObservatorio = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.6 - k * 0.03, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(OB.u - 0.1, OB.v, OB.d);
    const brillo = 0.75 + Math.sin(f * 0.25) * 0.25;
    return (
      <>
        <Fondo nombre="observatorio" encuadre={enc} />
        <Halo x={780} y={430} r={90 * brillo} semilla={4} color="120,180,255" />
        <Planeta x={780} y={430} r={26} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONOMA} luz={LUZ_LUNA} pose={{ cara: "susto", manoB: { x: 150, y: -420 }, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Es un gigante de gas, a sesenta y cuatro años luz.»
const Gigante: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  const k = pop(f, E("gigante") - 4);
  return (
    <>
      <Fondo nombre="observatorio" encuadre={enc} desenfoque={10} />
      <Halo x={540} y={760} r={420 * k + 1} semilla={2} color="90,150,255" />
      <Planeta x={540} y={760} r={300 * k + 1} />
      <TextoEscena x={540} y={300} tam={110 * pop(f, E("sesenta")) + 1} color={ROJO} giro={-3}>
        64 años luz
      </TextoEscena>
    </>
  );
};

// 3. «Gira tan pegado a su estrella que su año dura poco más de dos días.»
const Orbita: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const a = f * 0.12;
  const cx = 540;
  const cy = 820;
  return (
    <>
      <Fondo nombre="observatorio" encuadre={enc} desenfoque={12} />
      <svg style={{ position: "absolute", left: cx, top: cy, overflow: "visible" }} width={1} height={1}>
        <ellipse rx={300} ry={110} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={5} strokeDasharray="20 16" />
      </svg>
      {Math.sin(a) < 0 && <Planeta x={cx + Math.cos(a) * 300} y={cy + Math.sin(a) * 110} r={60} />}
      <Estrella x={cx} y={cy} r={170} f={f} />
      {Math.sin(a) >= 0 && <Planeta x={cx + Math.cos(a) * 300} y={cy + Math.sin(a) * 110} r={60} />}
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("año")) + 1}>1 año =</TextoEscena>
      <TextoEscena x={540} y={1170} tam={130 * pop(f, E("días")) + 1} color={ROJO} giro={-3}>
        2 días
      </TextoEscena>
    </>
  );
};

// 4. «Por eso su atmósfera supera los mil grados.»
const Calor: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(AL.u - 0.08, AL.v, AL.d);
  const m = E("mil");
  return (
    <>
      <Fondo nombre="alien" encuadre={enc} bloom={0.8} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 80% 15%, rgba(255,150,60,0.7), rgba(255,120,40,0) 60%)", mixBlendMode: "screen", opacity: suave(f, 0, 12) }} />
      <TextoEscena x={680} y={420} tam={150 * pop(f, m) + 1} color={ROJO} giro={-5}>
        +1.000 °C
      </TextoEscena>
      <Impacto x={680} y={420} t={(f - m) / 8} tam={240} />
      <Muneco id="y4" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={EXPLORADOR} luz={LUZ_ATARDECER} pose={{ cara: "triste", gota: suave(f, 0, dur, lineal), manoB: { x: 90, y: -330 }, mira: 0.5, parpadeo: 5 }} />
    </>
  );
};

// 5. «En ese aire flotan silicatos, el mismo material de la arena y del vidrio.»
const Silicatos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.12 });
  return (
    <>
      <Fondo nombre="alien" encuadre={enc} desenfoque={8} />
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 211) % 1080, top: ((i * 347 + f * (2 + (i % 3))) % 1500) + 200, width: 14, height: 14, borderRadius: 7, background: "rgba(230,240,255,0.85)", transform: `translateY(${Math.sin(f * 0.08 + i) * 30}px)` }} />
      ))}
      <TextoEscena x={540} y={400} tam={110 * pop(f, E("silicatos")) + 1}>silicatos</TextoEscena>
      <TextoEscena x={300} y={760} tam={90 * pop(f, E("arena")) + 1} color={ROJO} giro={-4}>
        arena
      </TextoEscena>
      <TextoEscena x={780} y={900} tam={90 * pop(f, E("vidrio")) + 1} color={ROJO} giro={4}>
        vidrio
      </TextoEscena>
    </>
  );
};

// 6. «Cuando se condensan, forman diminutas gotas de cristal.»
const Gotas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.12 });
  const g0 = E("gotas");
  return (
    <>
      <Fondo nombre="alien" encuadre={enc} desenfoque={12} />
      {Array.from({ length: 9 }, (_, i) => {
        const k = pop(f, g0 - 6 + i * 2);
        return <Cristal key={i} x={180 + (i % 3) * 360} y={620 + Math.floor(i / 3) * 260 + Math.sin(f * 0.1 + i) * 15} tam={(90 + (i % 2) * 40) * k + 1} giro={i * 17} />;
      })}
      <Halo x={540} y={880} r={300 * suave(f, g0, g0 + 10) + 1} semilla={5} color="200,235,255" />
      <TextoEscena x={540} y={360} tam={100 * pop(f, E("cristal", 1)) + 1} color={ROJO} giro={-3}>
        gotas de cristal
      </TextoEscena>
    </>
  );
};

// 7 y 8. «Pero no caen hacia abajo: allí el viento sopla a ocho mil setecientos kilómetros por hora.» / «Siete veces… llueve de lado.»
const hacerViento = (segundo: boolean): React.FC<{ dur: number }> => {
  const C: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      return { x: 0.5 - t * 0.03, y: 0.6, zoom: (segundo ? 1.3 : 1.12) + t * 0.14 };
    };
    const pro = useProyeccion(enc);
    const p = pro(AL.u + 0.05, AL.v, AL.d);
    const marca = segundo ? E("Siete") : E("ocho");
    const lado = segundo ? E("lado") : 99999;
    const tiembla = Math.sin(f * 1.7) * 6;
    return (
      <>
        <Fondo nombre="alien" encuadre={enc} />
        <LluviaLado f={f} n={segundo ? 90 : 55} fuerza={segundo ? 1 : suave(f, E("viento") - 6, E("viento") + 6)} />
        <LineasVelocidad cx={-200} cy={800} t={(f - marca) / 14} />
        <TextoEscena x={600} y={380} tam={(segundo ? 120 : 110) * pop(f, marca) + 1} color={ROJO} giro={-4}>
          {segundo ? "×7 el sonido" : "8.700 km/h"}
        </TextoEscena>
        {segundo && (
          <TextoEscena x={600} y={560} tam={100 * pop(f, lado) + 1} giro={3}>
            ¡de lado!
          </TextoEscena>
        )}
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${tiembla}px)` }}>
          <Muneco id={segundo ? "y8" : "y7"} x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={EXPLORADOR} luz={LUZ_ATARDECER} pose={{ cara: "susto", manoA: { x: -200, y: -250 }, manoB: { x: -220, y: -190 }, mira: -0.8, parpadeo: 9, salto: Math.max(0, 1 - (f - marca) / 6) * (f >= marca ? 1 : 0) }} />
        </div>
      </>
    );
  };
  return C;
};

// 9. «Y esas partículas lo tiñen de un azul intenso.»
const Azul: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const az = E("azul");
  return (
    <>
      <Fondo nombre="observatorio" encuadre={enc} desenfoque={12} />
      <Halo x={540} y={800} r={460 * suave(f, az - 4, az + 8) + 1} semilla={7} color="70,140,255" />
      <Planeta x={540} y={800} r={300 + suave(f, 0, dur, lineal) * 20} />
      <TextoEscena x={540} y={1220} tam={120 * pop(f, az) + 1} color="#6fb2ff" giro={-3}>
        azul intenso
      </TextoEscena>
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano del científico.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="control" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y10" x={540} y={880 + 312 * escala} escala={escala} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

/** Espejo hexagonal dorado del James Webb. */
const Webb: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  const hex = (cx: number, cy: number, i: number) => {
    const r = 46;
    const pts = Array.from({ length: 6 }, (_, j) => `${cx + r * Math.cos((Math.PI / 3) * j + Math.PI / 6)},${cy + r * Math.sin((Math.PI / 3) * j + Math.PI / 6)}`).join(" ");
    return <polygon key={i} points={pts} fill={i % 2 ? "#e8b93a" : "#f5cf5a"} stroke={TINTA} strokeWidth={5} />;
  };
  const centros: [number, number][] = [[0, 0], [80, 0], [-80, 0], [40, 69], [-40, 69], [40, -69], [-40, -69], [120, 69], [-120, 69], [120, -69], [-120, -69], [0, 138], [0, -138]];
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k})`}>
        <path d="M -260 220 L 260 220 L 200 260 L -200 260 Z" fill="#b48ad8" stroke={TINTA} strokeWidth={6} />
        {centros.map(([cx, cy], i) => hex(cx, cy, i))}
      </g>
    </svg>
  );
};

// 11. «En dos mil veinticuatro, el telescopio James Webb analizó su atmósfera.»
const JamesWebb: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(CO.u - 0.12, CO.v, CO.d);
  return (
    <>
      <Fondo nombre="control" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={130 * pop(f, E("veinticuatro")) + 1} color={ROJO} giro={-3}>
        2024
      </TextoEscena>
      <Webb x={700} y={720} k={pop(f, E("Webb")) * 0.9 + 0.001} />
      <TextoEscena x={700} y={1020} tam={80 * pop(f, E("Webb")) + 1}>James Webb</TextoEscena>
      <Muneco id="y11" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 160, y: -380 }, mira: 0.7, parpadeo: 7 }} />
    </>
  );
};

// 12. «Y encontró sulfuro de hidrógeno, el gas que huele a huevos podridos.»
const Huele: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(CO.u - 0.1, CO.v, CO.d);
  const h = E("huevos");
  const asco = f >= E("huele") - 3;
  return (
    <>
      <Fondo nombre="control" encuadre={enc} desenfoque={4} />
      <TextoEscena x={540} y={300} tam={90 * pop(f, E("sulfuro")) + 1}>sulfuro de</TextoEscena>
      <TextoEscena x={540} y={410} tam={90 * pop(f, E("hidrógeno")) + 1}>hidrógeno</TextoEscena>
      <Huevo x={760} y={760} k={pop(f, h) * 1.3 + 0.001} f={f} />
      <TextoEscena x={760} y={1000} tam={80 * pop(f, E("podridos")) + 1} color="#7bc043" giro={-3}>
        ¡puaj!
      </TextoEscena>
      <Muneco id="y12" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: asco ? "enfadado" : "normal", manoB: asco ? { x: 170, y: -330 } : null, mira: 0.5, parpadeo: 2 }} />
    </>
  );
};

// 13. «Es la primera vez que se detecta en un planeta fuera del sistema solar.»
const Primera: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const pr = E("primera");
  return (
    <>
      <Fondo nombre="control" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={520} tam={170 * pop(f, pr) + 1} color={ROJO} giro={-5}>
        ¡1.ª vez!
      </TextoEscena>
      <Impacto x={540} y={520} t={(f - pr) / 8} tam={300} />
      <Planeta x={540} y={900} r={150 * pop(f, E("planeta", 1)) + 1} olor={1} f={f} />
      <TextoEscena x={540} y={1180} tam={70 * pop(f, E("solar")) + 1}>fuera del sistema solar</TextoEscena>
    </>
  );
};

// 14. «Un mundo precioso y azul, que apesta y te corta en pedazos.»
const Mundo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.15 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(AL.u - 0.05, AL.v, AL.d);
  const ap = E("apesta");
  const co = E("corta");
  return (
    <>
      <Fondo nombre="alien" encuadre={enc} />
      <LluviaLado f={f} n={50} fuerza={suave(f, co - 6, co + 4)} />
      <TextoEscena x={360} y={380} tam={90 * pop(f, E("precioso")) + 1} color="#6fb2ff" giro={-4}>
        precioso
      </TextoEscena>
      <TextoEscena x={720} y={520} tam={100 * pop(f, ap) + 1} color="#7bc043" giro={4}>
        apesta
      </TextoEscena>
      <TextoEscena x={540} y={680} tam={100 * pop(f, co) + 1} color={ROJO} giro={-3}>
        y corta
      </TextoEscena>
      <Muneco id="y14" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={EXPLORADOR} luz={LUZ_ATARDECER} pose={{ cara: f >= co ? "susto" : f >= ap ? "enfadado" : "feliz", manoB: f >= ap ? { x: 170, y: -330 } : null, mira: -0.4, parpadeo: 11 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys114",
    fondos: ["observatorio", "alien", "control"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerObservatorio(false), empieza: null, entrada: "nada" },
      { C: Gigante, empieza: "Es un gigante", entrada: "barrido" },
      { C: Orbita, empieza: "Gira", entrada: "barrido" },
      { C: Calor, empieza: "Por eso su", entrada: "barrido" },
      { C: Silicatos, empieza: "En ese aire", entrada: "fundido" },
      { C: Gotas, empieza: "Cuando se", entrada: "barrido" },
      { C: hacerViento(false), empieza: "Pero no caen", entrada: "barrido" },
      { C: hacerViento(true), empieza: "Siete veces", entrada: "fundido" },
      { C: Azul, empieza: "Y esas", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: JamesWebb, empieza: "En dos mil", entrada: "barrido" },
      { C: Huele, empieza: "Y encontró", entrada: "barrido" },
      { C: Primera, empieza: "Es la primera", entrada: "barrido" },
      { C: Mundo, empieza: "Un mundo", entrada: "barrido" },
      { C: hacerObservatorio(true), empieza: "Así que la próxima", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "cristal" },
      { archivo: "pop.wav", en: "gigante" },
      { archivo: "whoosh.wav", en: "Gira" },
      { archivo: "impacto.wav", en: "mil" },
      { archivo: "pop.wav", en: "vidrio" },
      { archivo: "ding.wav", en: "gotas" },
      { archivo: "whoosh2.wav", en: "viento" },
      { archivo: "impacto.wav", en: "lado" },
      { archivo: "ding.wav", en: "azul" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "Webb" },
      { archivo: "pop.wav", en: "huevos" },
      { archivo: "impacto.wav", en: "primera" },
      { archivo: "golpe.wav", en: "corta" },
    ],
  },
  ASTRONOMA,
  { bucle: "Así que la próxima" },
);
