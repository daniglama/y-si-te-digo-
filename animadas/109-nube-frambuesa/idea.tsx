// Short 109 · El centro de la galaxia huele a frambuesa. Fondos: asteroide, observatorio, cocina, laboratorio (tools/curiosidades/fondos.py).
// Guion: animadas/109-nube-frambuesa/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_INTERIOR, LUZ_LUNA, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ASTRONOMA: Personaje = { ropa: "#f4f4f4", ropaOscura: "#cfd6de", botones: "#3a6fd8", sombrero: "ninguno", pelo: "#3a2418", moño: true, bufanda: "#7a3cff", zapatos: "#2a2a35" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre de cada fondo (u, v, profundidad) medido en el mapa de profundidad.
const AS = { u: 0.42, v: 0.95, d: 0.36 };
const OB = { u: 0.5, v: 0.88, d: 0.74 };
const CO = { u: 0.5, v: 0.9, d: 0.34 };
const LA = { u: 0.5, v: 0.9, d: 0.72 };

/** Frambuesa dibujada (centro en x,y). */
const Frambuesa: React.FC<{ x: number; y: number; r: number; giro?: number }> = ({ x, y, r, giro = 0 }) => {
  const bolas: [number, number][] = [];
  for (let fila = 0; fila < 4; fila++) for (let c = 0; c < 4 - (fila === 3 ? 2 : 0); c++) bolas.push([(c - (fila === 3 ? 0.5 : 1.5)) * 0.42 + (fila % 2) * 0.1, fila * 0.38 - 0.5]);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${r / 100})`} stroke={TINTA} strokeWidth={6}>
        {bolas.map(([bx, by], i) => (
          <circle key={i} cx={bx * 100} cy={by * 100} r={26} fill={i % 3 ? "#d81e4a" : "#ee3a64"} />
        ))}
        <path d="M -50 -80 L -10 -70 L 0 -110 L 10 -70 L 50 -80 L 20 -55 L -20 -55 Z" fill="#3f9a3a" />
      </g>
    </svg>
  );
};

/** Molécula de bolas y palitos. */
const Molecula: React.FC<{ x: number; y: number; r: number; giro: number; colores?: string[] }> = ({ x, y, r, giro, colores = ["#444", "#e33", "#fff", "#4a7cff"] }) => {
  const at: [number, number, number][] = [[0, 0, 0], [1, -0.6, 1], [1, 0.7, 2], [-1, -0.5, 3], [-1.1, 0.8, 2], [2, -1.2, 2]];
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${r / 100})`} stroke={TINTA} strokeWidth={6}>
        {at.slice(1).map(([ax, ay], i) => (
          <line key={i} x1={i === 4 ? 100 : 0} y1={i === 4 ? -60 : 0} x2={ax * 100} y2={ay * 100} strokeWidth={16} />
        ))}
        {at.map(([ax, ay, c], i) => (
          <circle key={i} cx={ax * 100} cy={ay * 100} r={c === 2 ? 26 : 40} fill={colores[c]} />
        ))}
      </g>
    </svg>
  );
};

/** Botella de ron. */
const Botella: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -60 0 L -60 -180 Q -60 -230 -22 -250 L -22 -330 L 22 -330 L 22 -250 Q 60 -230 60 -180 L 60 0 Z" fill="#7a3d12" />
      <rect x={-26} y={-360} width={52} height={34} rx={6} fill="#2a1a10" />
      <rect x={-50} y={-150} width={100} height={80} rx={8} fill="#f3e2b8" />
      <text x={0} y={-96} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={TINTA} stroke="none">RON</text>
    </g>
  </svg>
);

/** Radiotelescopio (antena parabólica) dibujado; pies en x,y. */
const Antena: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <ellipse cx={0} cy={6} rx={170} ry={22} fill="rgba(0,0,0,0.35)" stroke="none" />
      <path d="M -120 0 L -40 -260 L 40 -260 L 120 0 Z" fill="#dfe4ea" />
      <rect x={-60} y={-300} width={120} height={60} rx={10} fill="#c9d0d8" />
      <g transform="translate(0 -360) rotate(-28)">
        <path d="M -260 -60 Q 0 160 260 -60 Q 0 40 -260 -60 Z" fill="#f4f6f8" />
        <line x1={0} y1={40} x2={0} y2={-170} strokeWidth={10} />
        <line x1={-180} y1={-20} x2={0} y2={-170} strokeWidth={6} />
        <line x1={180} y1={-20} x2={0} y2={-170} strokeWidth={6} />
        <circle cx={0} cy={-175} r={18} fill="#ffcf5a" />
      </g>
    </g>
  </svg>
);

// 1 y 14. Gancho y bucle: la astrónoma en un asteroide frente a la nube rosa, con una frambuesa gigante flotando.
const hacerNube = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Nube: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 - k * 0.03, y: 0.58 - k * 0.04, zoom: 1.1 + k * 0.18 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(AS.u, AS.v, AS.d);
    const fr = pro(0.68, 0.55, 0.3);
    const flota = Math.sin((f / dur) * Math.PI * 2) * (vuelta ? 0 : 1) * 14;
    return (
      <>
        <Fondo nombre="asteroide" encuadre={enc} bloom={0.8} />
        <Halo x={fr.x} y={fr.y} r={240} semilla={2} color="255,120,170" />
        <Frambuesa x={fr.x} y={fr.y + flota} r={150} giro={-10} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONOMA} luz={LUZ_NOCHE} pose={{ cara: "normal", mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Nube;
};

// 2. «A veintiséis mil años luz hay una nube gigante de gas y polvo.»
const Distancia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.35, zoom: 1.7 - t * 0.4 };
  };
  const v = E("veintiséis");
  const n = Math.round(interpolate(f, [v, v + 14], [0, 26000], clamp));
  return (
    <>
      <Fondo nombre="asteroide" encuadre={enc} bloom={0.9} />
      <LineasVelocidad cx={540} cy={700} t={(f - v) / 14} />
      <TextoEscena x={540} y={760} tam={150 * pop(f, v) + 1} color={ROJO}>
        {n.toLocaleString("es-ES")}
      </TextoEscena>
      <TextoEscena x={540} y={900} tam={80} opacidad={suave(f, v + 8, v + 14)}>
        años luz
      </TextoEscena>
      <TextoEscena x={540} y={420} tam={80} letra="tiza" opacidad={suave(f, E("nube"), E("nube") + 6)}>
        gas y polvo
      </TextoEscena>
    </>
  );
};

// 3. «Se llama Sagitario B dos, y está cerca del centro de la Vía Láctea.»
const Sagitario: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.55 - t * 0.06, y: 0.32, zoom: 1.6 + t * 0.15 };
  };
  const s = E("Sagitario");
  const c = E("centro", 1);
  return (
    <>
      <Fondo nombre="asteroide" encuadre={enc} bloom={1} />
      <Halo x={540} y={620} r={300 * suave(f, c, c + 10) + 1} semilla={6} color="255,230,200" />
      <TextoEscena x={540} y={430} tam={120 * pop(f, s) + 1} giro={-3}>
        Sagitario B2
      </TextoEscena>
      <TextoEscena x={540} y={1000} tam={80} letra="tiza" opacidad={suave(f, c, c + 6)}>
        centro de la Vía Láctea
      </TextoEscena>
    </>
  );
};

// 4. «En dos mil nueve… un radiotelescopio de Sierra Nevada, en Granada.»
const Telescopio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55 - t * 0.06, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(OB.u - 0.14, OB.v, OB.d);
  const ant = pro(OB.u + 0.16, OB.v - 0.06, OB.d - 0.12);
  const a = E("nueve");
  const sn = E("Sierra");
  return (
    <>
      <Fondo nombre="observatorio" encuadre={enc} bloom={0.8} />
      <Antena x={ant.x} y={ant.y} escala={escalaMuneco(ant, 0.17)} />
      <TextoEscena x={540} y={420} tam={150 * pop(f, a) + 1} color={ROJO}>
        2009
      </TextoEscena>
      <TextoEscena x={540} y={560} tam={72} opacidad={suave(f, sn, sn + 6)}>
        Sierra Nevada · Granada
      </TextoEscena>
      <Muneco id="y4" x={p.x} y={p.y} escala={escalaMuneco(p, 0.28)} personaje={ASTRONOMA} luz={LUZ_NOCHE} pose={{ cara: "chulo", manoB: f >= E("radiotelescopio") ? { x: 150, y: -330 } : null, mira: 0.6, parpadeo: 20 }} />
    </>
  );
};

/** Espectro: barras verticales; `marca` resalta una en rojo. */
const Espectro: React.FC<{ f: number; dibuja: number; marca: number }> = ({ f, dibuja, marca }) => (
  <svg style={{ position: "absolute", left: 90, top: 980, overflow: "visible" }} width={1} height={1}>
    <rect x={-20} y={-420} width={940} height={460} rx={20} fill="rgba(10,15,35,0.82)" stroke={TINTA} strokeWidth={8} />
    {Array.from({ length: 44 }, (_, i) => {
      const h = 60 + ((i * 73) % 290);
      const k = suave(f, dibuja + i * 0.6, dibuja + i * 0.6 + 6);
      const roja = i === 27 && marca > 0;
      return <rect key={i} x={i * 20} y={-h * k} width={12} height={h * k + 1} fill={roja ? ROJO : "#59d0ff"} opacity={roja ? 1 : 0.85 - marca * 0.5} />;
    })}
  </svg>
);

// 5. «Cada molécula emite su propia señal, como una huella dactilar.»
const Senal: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const h = E("huella");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={5} />
      <Molecula x={300} y={330} r={80} giro={f * 0.8} />
      <Espectro f={f} dibuja={E("señal") - 6} marca={0} />
      <TextoEscena x={700} y={330} tam={90 * pop(f, h) + 1} giro={4} letra="tiza">
        huella dactilar
      </TextoEscena>
    </>
  );
};

// 6. «Y entre miles de señales, encontraron una nunca vista en el espacio: el formiato de etilo.»
const Formiato: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const u = E("una", 2);
  const fo = E("formiato");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={6} />
      <Espectro f={f + 200} dibuja={0} marca={suave(f, u, u + 6)} />
      <Impacto x={90 + 27 * 20 + 6} y={720} t={(f - u) / 8} tam={160} />
      <TextoEscena x={540} y={360} tam={100 * pop(f, fo) + 1} color={ROJO} giro={-3}>
        formiato de etilo
      </TextoEscena>
    </>
  );
};

// 7. «Es justo la sustancia que da a las frambuesas su sabor.»
const Cocina: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(CO.u - 0.15, CO.v, CO.d);
  const fr = E("frambuesas");
  return (
    <>
      <Fondo nombre="cocina" encuadre={enc} />
      {[0, 1, 2].map((i) => (
        <Frambuesa key={i} x={650 + i * 120} y={520 + (i % 2) * 90} r={90 * pop(f, fr + i * 3) + 1} giro={i * 20 - 15} />
      ))}
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.32)} personaje={ASTRONOMA} luz={LUZ_INTERIOR} pose={{ cara: f >= E("sabor") ? "feliz" : "normal", manoB: { x: 140, y: -330 }, mira: 0.7, parpadeo: 6 }} />
    </>
  );
};

// 8. «Y además, huele a ron.»
const Ron: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.52, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CO.u - 0.1, CO.v, CO.d);
  const r = E("ron");
  return (
    <>
      <Fondo nombre="cocina" encuadre={enc} />
      <Botella x={760} y={1150} escala={1.1 * pop(f, r - 4) + 0.001} />
      <Muneco id="y8" x={p.x} y={p.y} escala={escalaMuneco(p, 0.32)} personaje={ASTRONOMA} luz={LUZ_INTERIOR} pose={{ cara: f >= r ? "chulo" : "susto", mira: 0.8, parpadeo: 3 }} />
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="asteroide" encuadre={enc} bloom={0.8} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y9" x={540} y={880 + 312 * escala} escala={escala} personaje={ASTRONOMA} luz={LUZ_NOCHE} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «En esa misma nube también hay alcohol, del mismo tipo que el de las bebidas.»
const Alcohol: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48 + t * 0.04, y: 0.4, zoom: 1.4 + t * 0.12 };
  };
  const a = E("alcohol");
  return (
    <>
      <Fondo nombre="asteroide" encuadre={enc} bloom={0.9} />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 120 + ((i * 197) % 840);
        const y = 1250 - ((f - a) * (4 + (i % 4)) + i * 70) % 900;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 26 + (i % 3) * 12, height: 26 + (i % 3) * 12, borderRadius: "50%", border: "5px solid rgba(255,255,255,0.8)", opacity: suave(f, a, a + 8) }} />;
      })}
      <Molecula x={540} y={760} r={130 * pop(f, a) + 1} giro={f * 0.6} colores={["#444", "#e33", "#fff", "#e33"]} />
      <TextoEscena x={540} y={450} tam={130 * pop(f, a) + 1} color={ROJO} giro={-4}>
        ALCOHOL
      </TextoEscena>
    </>
  );
};

// 11. «Y un año antes, allí mismo, encontraron una molécula pariente de la glicina, un aminoácido.»
const Glicina: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.58, zoom: 1.12 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.15, LA.v, LA.d);
  const g = E("glicina");
  const am = E("aminoácido");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={380} tam={110 * pop(f, E("año")) + 1}>
        2008
      </TextoEscena>
      <Molecula x={720} y={720} r={110 * pop(f, E("molécula", 1)) + 1} giro={-f * 0.7} />
      <TextoEscena x={720} y={930} tam={90 * pop(f, g) + 1} color={ROJO}>
        glicina
      </TextoEscena>
      <TextoEscena x={720} y={1030} tam={60} letra="tiza" opacidad={suave(f, am, am + 6)}>
        un aminoácido
      </TextoEscena>
      <Muneco id="y11" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONOMA} luz={LUZ_INTERIOR} pose={{ cara: f >= g ? "susto" : "normal", mira: 0.8, parpadeo: 14 }} />
    </>
  );
};

// 12. «Los aminoácidos son las piezas con las que se construye la vida.» Las piezas se juntan en una cadena.
const Vida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.12 });
  const pz = E("piezas");
  const v = E("vida");
  const colores = ["#ff5d73", "#ffd166", "#06d6a0", "#4cc9f0", "#b388ff", "#ff9f1c"];
  return (
    <>
      <Fondo nombre="asteroide" encuadre={enc} bloom={0.9} desenfoque={6} />
      <svg style={{ position: "absolute", left: 540, top: 780, overflow: "visible" }} width={1} height={1}>
        {colores.map((c, i) => {
          const k = suave(f, pz + i * 3, pz + i * 3 + 10);
          const ang = i * 1.1;
          const x0 = Math.cos(ang) * 420, y0 = Math.sin(ang) * 420;
          const x1 = (i - 2.5) * 140, y1 = Math.sin(i * 1.3 + f * 0.1) * 40;
          return <circle key={i} cx={x0 + (x1 - x0) * k} cy={y0 + (y1 - y0) * k} r={58} fill={c} stroke={TINTA} strokeWidth={8} />;
        })}
      </svg>
      <TextoEscena x={540} y={480} tam={130 * pop(f, v) + 1} color={ROJO}>
        VIDA
      </TextoEscena>
    </>
  );
};

// 13. «Eso sí, no podrías probarla: su luz tarda veintiséis mil años en llegar.»
const Luz: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.5 - t * 0.05, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(OB.u - 0.16, OB.v, OB.d);
  const ant = pro(OB.u + 0.16, OB.v - 0.06, OB.d - 0.12);
  const l = E("luz", 1);
  const viaje = suave(f, l, dur, lineal);
  const v = E("veintiséis", 1);
  return (
    <>
      <Fondo nombre="observatorio" encuadre={enc} bloom={0.9} />
      <Antena x={ant.x} y={ant.y} escala={escalaMuneco(ant, 0.17)} />
      <div style={{ position: "absolute", left: 900 - viaje * 380, top: 120 + viaje * 500, width: 40, height: 40, borderRadius: "50%", background: "#fff", boxShadow: "0 0 60px 30px rgba(255,180,220,0.8)", opacity: suave(f, l, l + 4) }} />
      <TextoEscena x={540} y={640} tam={110 * pop(f, v) + 1} color={ROJO}>
        26.000 años
      </TextoEscena>
      <Muneco id="y13" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONOMA} luz={LUZ_NOCHE} pose={{ cara: f >= E("probarla") ? "triste" : "normal", mira: 0.6, parpadeo: 10 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys109",
    fondos: ["asteroide", "observatorio", "cocina", "laboratorio"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerNube(false), empieza: null, entrada: "nada" },
      { C: Distancia, empieza: "A veintiséis", entrada: "barrido" },
      { C: Sagitario, empieza: "Se llama", entrada: "fundido" },
      { C: Telescopio, empieza: "En dos mil", entrada: "barrido" },
      { C: Senal, empieza: "Cada", entrada: "barrido" },
      { C: Formiato, empieza: "Y entre", entrada: "fundido" },
      { C: Cocina, empieza: "Es justo", entrada: "barrido" },
      { C: Ron, empieza: "Y además", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Alcohol, empieza: "En esa", entrada: "barrido" },
      { C: Glicina, empieza: "Y un año", entrada: "barrido" },
      { C: Vida, empieza: "Los aminoácidos", entrada: "fundido" },
      { C: Luz, empieza: "Eso sí", entrada: "barrido" },
      { C: hacerNube(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "veintiséis" },
      { archivo: "ding.wav", en: "Sagitario" },
      { archivo: "impacto.wav", en: "nueve" },
      { archivo: "tictac.wav", en: "señal", vol: 0.5, corta: 30 },
      { archivo: "impacto.wav", en: "formiato" },
      { archivo: "pop.wav", en: "frambuesas" },
      { archivo: "golpe.wav", en: "ron" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "alcohol" },
      { archivo: "ding.wav", en: "glicina" },
      { archivo: "pop.wav", en: "vida" },
      { archivo: "whoosh.wav", en: "luz", vez: 1 },
    ],
  },
  ASTRONOMA,
  { bucle: "Así que" },
);
