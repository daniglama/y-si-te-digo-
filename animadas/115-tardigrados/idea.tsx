// Short 115 · El animal que sobrevivió al espacio (tardígrados, FOTON-M3 2007). Fondos: muro, laboratorio, cohete (tools/curiosidades/fondos.py).
// Guion: animadas/115-tardigrados/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const CHICO: Personaje = { ropa: "#3f9a5a", ropaOscura: "#2f7a46", botones: null, rayas: "#f4f4f4", sombrero: "gorra", colorSombrero: "#f2b630", pelo: "#3a2418", zapatos: "#e8e8e8" };
const BIOLOGA: Personaje = { ropa: "#f4f4ee", ropaOscura: "#d0d0c6", botones: "#666", sombrero: "ninguno", pelo: "#8a3a1a", moño: true, zapatos: "#2a2a2a" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre de cada fondo (u, v, profundidad), medido en el mapa de profundidad.
const MU = { u: 0.5, v: 0.9, d: 0.8 };
const LA = { u: 0.5, v: 0.9, d: 0.68 };
const CO = { u: 0.5, v: 0.92, d: 0.6 };

/** Tardígrado: cuerpo rechoncho con ocho patitas con garras. seco = 0..1 (se encoge como un barril). */
const Tardi: React.FC<{ x: number; y: number; tam: number; f: number; seco?: number; dormido?: boolean; giro?: number }> = ({ x, y, tam, f, seco = 0, dormido, giro = 0 }) => {
  const largo = 1 - seco * 0.35;
  const pata = 1 - seco;
  const paso = dormido || seco > 0.5 ? 0 : Math.sin(f * 0.35) * 8;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${tam / 100})`} stroke={TINTA} strokeWidth={5} strokeLinejoin="round">
        {[-60, -20, 20, 60].map((px, i) => (
          <g key={i} transform={`translate(${px * largo} 28) scale(1 ${pata + 0.001})`}>
            <path d={`M -10 0 L ${-12 + (i % 2 ? paso : -paso)} 34 L 10 34 L 10 0 Z`} fill="#d9b48a" />
            <path d={`M ${-12 + (i % 2 ? paso : -paso)} 34 l -6 10 M ${-4 + (i % 2 ? paso : -paso)} 34 l 0 11 M ${4 + (i % 2 ? paso : -paso)} 34 l 6 10`} fill="none" strokeWidth={4} />
          </g>
        ))}
        <ellipse cx={0} cy={0} rx={95 * largo} ry={48 + seco * 6} fill={seco > 0.5 ? "#b8935e" : "#e6c79c"} />
        {[-50, -15, 20, 55].map((px, i) => (
          <path key={i} d={`M ${px * largo} -44 q 6 44 0 88`} fill="none" strokeWidth={3} opacity={0.45} />
        ))}
        <g transform={`translate(${-82 * largo} -6)`}>
          <ellipse cx={0} cy={0} rx={30} ry={30} fill="#e6c79c" />
          {dormido || seco > 0.5 ? (
            <path d="M -14 -6 q 5 4 10 0 M 2 -6 q 5 4 10 0" fill="none" strokeWidth={4} />
          ) : (
            <>
              <circle cx={-10} cy={-6} r={5} fill={TINTA} />
              <circle cx={8} cy={-6} r={5} fill={TINTA} />
            </>
          )}
          <circle cx={-22} cy={10} r={7} fill="#c99a78" strokeWidth={3} />
        </g>
      </g>
    </svg>
  );
};

/** Lupa (círculo con mango) alrededor de x,y. */
const Lupa: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <line x1={r * 0.7} y1={r * 0.7} x2={r * 1.35} y2={r * 1.35} stroke={TINTA} strokeWidth={34} strokeLinecap="round" />
    <line x1={r * 0.7} y1={r * 0.7} x2={r * 1.35} y2={r * 1.35} stroke="#8a5a2a" strokeWidth={22} strokeLinecap="round" />
    <circle r={r} fill="rgba(210,240,255,0.25)" stroke={TINTA} strokeWidth={14} />
    <circle r={r} fill="none" stroke="#c0c6cc" strokeWidth={7} />
  </svg>
);

/** Satélite / cápsula con placas solares. */
const Capsula: React.FC<{ x: number; y: number; k: number; giro?: number }> = ({ x, y, k, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${k})`} stroke={TINTA} strokeWidth={6}>
      <rect x={-260} y={-40} width={160} height={80} fill="#2c4f9e" />
      <rect x={100} y={-40} width={160} height={80} fill="#2c4f9e" />
      <path d="M -230 -40 v 80 M -180 -40 v 80 M -130 -40 v 80 M 130 -40 v 80 M 180 -40 v 80 M 230 -40 v 80" strokeWidth={3} />
      <circle r={95} fill="#d8d8d0" />
      <circle r={60} fill="#b8b8ae" />
      <circle cx={-25} cy={-25} r={18} fill="#ffffff" stroke="none" opacity={0.6} />
    </g>
  </svg>
);

/** Gota de agua. */
const Gota: React.FC<{ x: number; y: number; tam: number }> = ({ x, y, tam }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <path transform={`scale(${tam / 100})`} d="M 0 -60 C 30 -20 45 5 45 25 A 45 45 0 0 1 -45 25 C -45 5 -30 -20 0 -60 Z" fill="#5fb2ff" stroke={TINTA} strokeWidth={6} />
  </svg>
);

// 1 y 14. Gancho y bucle: el chico delante del muro de musgo, con una lupa.
const hacerMuro = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.6 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(MU.u - 0.12, MU.v, MU.d);
    const g = vuelta ? 0 : f;
    return (
      <>
        <Fondo nombre="muro" encuadre={enc} />
        <Lupa x={740} y={700} r={150} />
        <Tardi x={740 + Math.sin(g * 0.05) * 30} y={700} tam={110} f={f} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CHICO} luz={LUZ_DIA} pose={{ cara: "susto", manoB: { x: 150, y: -330 }, mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Se llama tardígrado, u oso de agua, y mide menos de un milímetro.»
const Nombre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  return (
    <>
      <Fondo nombre="muro" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("tardígrado")) + 1}>tardígrado</TextoEscena>
      <TextoEscena x={540} y={460} tam={80 * pop(f, E("oso")) + 1} color="#ffd34d" giro={-3}>
        «oso de agua»
      </TextoEscena>
      <Tardi x={540} y={800} tam={300 * pop(f, E("tardígrado") - 4) + 1} f={f} />
      <TextoEscena x={540} y={1130} tam={110 * pop(f, E("milímetro")) + 1} color={ROJO} giro={-3}>
        {"< 1 mm"}
      </TextoEscena>
    </>
  );
};

// 3. «Vive en el musgo y tiene ocho patas con garras.»
const Patas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.12 });
  const o = E("ocho");
  return (
    <>
      <Fondo nombre="muro" encuadre={enc} desenfoque={6} />
      <Tardi x={540 + suave(f, 0, dur, lineal) * 80 - 40} y={820} tam={320} f={f} />
      <TextoEscena x={540} y={420} tam={130 * pop(f, o) + 1} color={ROJO} giro={-4}>
        8 patas
      </TextoEscena>
      <TextoEscena x={540} y={1120} tam={90 * pop(f, E("garras")) + 1}>con garras</TextoEscena>
    </>
  );
};

// 4. «Cuando le falta agua, se seca, se encoge como un barril y casi detiene su vida.»
const Barril: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const seco = suave(f, E("seca") - 4, E("barril") + 4);
  return (
    <>
      <Fondo nombre="muro" encuadre={enc} desenfoque={9} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(200,150,70,0.35)", mixBlendMode: "multiply", opacity: seco }} />
      <Tardi x={540} y={820} tam={320} f={f} seco={seco} />
      <TextoEscena x={540} y={420} tam={110 * pop(f, E("seca")) + 1} color="#ffd34d" giro={-3}>
        ¡se seca!
      </TextoEscena>
      <TextoEscena x={540} y={1120} tam={100 * pop(f, E("barril")) + 1} color={ROJO} giro={3}>
        barril
      </TextoEscena>
    </>
  );
};

// 5. «Y así aguanta años, hasta que vuelve a llover.»
const Llover: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ll = E("llover");
  const vivo = f >= ll + 10;
  return (
    <>
      <Fondo nombre="muro" encuadre={enc} desenfoque={9} />
      <TextoEscena x={540} y={400} tam={120 * pop(f, E("años")) + 1} color={ROJO} giro={-3}>
        años
      </TextoEscena>
      {f >= ll - 4 &&
        Array.from({ length: 14 }, (_, i) => <Gota key={i} x={(i * 173) % 1000 + 40} y={((f - ll + 4) * 26 + i * 137) % 1500 + 150} tam={40} />)}
      <Tardi x={540} y={860} tam={320} f={f} seco={vivo ? 0 : 1 - suave(f, ll, ll + 10)} />
      <Impacto x={540} y={860} t={(f - ll - 8) / 8} tam={260} />
    </>
  );
};

// 6. «Por eso, en dos mil siete, la Agencia Espacial Europea mandó tres mil a la órbita.»
const Cohete: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55 - t * 0.06, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(CO.u - 0.18, CO.v, CO.d);
  const ma = E("mandó");
  const base = pro(0.52, 0.88, 0.6);
  const fuego = suave(f, ma - 6, ma + 4);
  return (
    <>
      <Fondo nombre="cohete" encuadre={enc} />
      <Halo x={base.x} y={base.y} r={300 * fuego * (1 + Math.sin(f * 0.8) * 0.08) + 1} semilla={3} color="255,170,70" />
      <TextoEscena x={540} y={330} tam={130 * pop(f, E("siete")) + 1} color={ROJO} giro={-3}>
        2007
      </TextoEscena>
      <TextoEscena x={540} y={470} tam={90 * pop(f, E("Agencia")) + 1}>ESA</TextoEscena>
      <TextoEscena x={760} y={640} tam={110 * pop(f, E("tres")) + 1} color="#ffd34d" giro={4}>
        3.000
      </TextoEscena>
      <Muneco id="y6" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_ATARDECER} pose={{ cara: f >= ma ? "feliz" : "normal", manoB: f >= ma ? { x: 160, y: -400 } : null, mira: 0.6, parpadeo: 7 }} />
    </>
  );
};

// 7. «Pasaron diez días expuestos al vacío del espacio, sin ninguna protección.»
const Vacio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const giro = f * 0.4;
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #1a2350, #05060f 75%)" }}>
      {Array.from({ length: 70 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 397) % 1080, top: (i * 613) % 1920, width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, borderRadius: 4, background: "#fff", opacity: 0.4 + ((i * 7 + Math.floor(f / 5)) % 6) / 10 }} />
      ))}
      <div style={{ position: "absolute", left: -300, top: 1450, width: 1700, height: 1400, borderRadius: "50%", background: "radial-gradient(circle at 50% 10%, #4a8ad8, #1a3a7a 60%)", border: `8px solid ${TINTA}` }} />
      <Capsula x={540} y={800 + Math.sin(f * 0.05) * 20} k={1.3} giro={giro * 0.2} />
      <TextoEscena x={540} y={360} tam={130 * pop(f, E("diez")) + 1} color={ROJO} giro={-3}>
        10 días
      </TextoEscena>
      <TextoEscena x={540} y={1120} tam={100 * pop(f, E("vacío")) + 1}>vacío</TextoEscena>
      <TextoEscena x={540} y={1240} tam={70 * pop(f, E("protección")) + 1} color="#ffd34d">
        sin protección
      </TextoEscena>
    </div>
  );
};

// 8. «Al volver, los rehidrataron, y muchos se despertaron como si nada.»
const Despiertan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.05, LA.v, LA.d);
  const re = E("rehidrataron");
  const de = E("despertaron");
  const despierto = f >= de;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Gota x={760} y={430 + suave(f, re - 6, re + 6) * 170} tam={70} />
      <div style={{ position: "absolute", left: 760, top: 720, transform: "translate(-50%,-50%)", width: 380, height: 150, borderRadius: "50%", background: "rgba(150,210,255,0.45)", border: `7px solid ${TINTA}` }} />
      <Tardi x={760} y={700 - (despierto ? Math.max(0, 1 - (f - de) / 8) * 40 : 0)} tam={150} f={f} seco={despierto ? 0 : 1 - suave(f, re, de)} />
      <TextoEscena x={760} y={480} tam={90 * pop(f, de) + 1} color="#ffd34d" giro={-4}>
        ¡hola!
      </TextoEscena>
      <Muneco id="y8" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_INTERIOR} pose={{ cara: despierto ? "susto" : "normal", salto: despierto ? Math.max(0, 1 - (f - de) / 6) : 0, manoB: { x: 150, y: -300 }, mira: 0.7, parpadeo: 9 }} />
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano de la bióloga.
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
      <Muneco id="y9" x={540} y={880 + 312 * escala} escala={escala} personaje={BIOLOGA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Algunos aguantaron también la radiación ultravioleta del Sol, sin la atmósfera que nos protege.»
const Radiacion: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const uv = E("ultravioleta");
  const rayos = suave(f, uv - 6, uv + 6);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #1a2350, #05060f 75%)" }}>
      {Array.from({ length: 50 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 397) % 1080, top: (i * 613) % 1920, width: 5, height: 5, borderRadius: 4, background: "#fff", opacity: 0.6 }} />
      ))}
      <Halo x={900} y={300} r={260} semilla={2} color="255,220,120" />
      <div style={{ position: "absolute", left: 900, top: 300, width: 220, height: 220, transform: "translate(-50%,-50%)", borderRadius: "50%", background: "#ffcf4a", border: `8px solid ${TINTA}` }} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={880 - i * 30} y1={330 + i * 20} x2={560 + i * 20 - 60} y2={820 - i * 6} stroke="#c77dff" strokeWidth={14} strokeDasharray="30 20" strokeDashoffset={-f * 6} opacity={rayos} strokeLinecap="round" />
        ))}
      </svg>
      <Tardi x={460} y={880} tam={260} f={f} seco={1} />
      <TextoEscena x={480} y={560} tam={100 * pop(f, uv) + 1} color="#c77dff" giro={-4}>
        rayos UV
      </TextoEscena>
      <TextoEscena x={540} y={1180} tam={80 * pop(f, E("atmósfera")) + 1}>sin atmósfera</TextoEscena>
    </div>
  );
};

// 11. «Solo uno de cada diez sobrevivió a todo junto, y aún no se sabe cómo lo hizo.»
const UnoDeDiez: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const d = E("diez", 1);
  const sa = E("sabe");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={10} />
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{ opacity: i === 4 ? 1 : 1 - suave(f, d + 4, d + 14) * 0.75 }}>
          <Tardi x={190 + (i % 5) * 175} y={700 + Math.floor(i / 5) * 220} tam={(i === 4 ? 120 : 95) * pop(f, i * 2) + 1} f={f} dormido={i !== 4 && f > d + 4} />
        </div>
      ))}
      <TextoEscena x={540} y={380} tam={140 * pop(f, d) + 1} color={ROJO} giro={-3}>
        1 de 10
      </TextoEscena>
      <TextoEscena x={540} y={1160} tam={180 * pop(f, sa) + 1} color="#ffd34d" giro={5}>
        ?
      </TextoEscena>
    </>
  );
};

// 12. «Y las hembras que volvieron pusieron huevos, y de ellos nacieron crías sanas.»
const Crias: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const hu = E("huevos");
  const na = E("nacieron");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={10} />
      <Tardi x={540} y={640} tam={260} f={f} />
      {[0, 1, 2].map((i) => {
        const x = 330 + i * 210;
        return na > 0 && f >= na + i * 3 ? (
          <Tardi key={i} x={x} y={980} tam={90 * pop(f, na + i * 3) + 1} f={f + i * 7} />
        ) : (
          <div key={i} style={{ position: "absolute", left: x, top: 980, width: 80, height: 100, transform: `translate(-50%,-50%) scale(${pop(f, hu + i * 3)})`, borderRadius: "50% 50% 46% 46% / 60% 60% 40% 40%", background: "#f6efd8", border: `6px solid ${TINTA}` }} />
        );
      })}
      <TextoEscena x={540} y={340} tam={110 * pop(f, hu) + 1}>huevos</TextoEscena>
      <TextoEscena x={540} y={1180} tam={100 * pop(f, E("sanas")) + 1} color={ROJO} giro={-3}>
        ¡crías sanas!
      </TextoEscena>
    </>
  );
};

// 13. «Fueron los primeros animales en sobrevivir al espacio abierto.»
const Primeros: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const pr = E("primeros");
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #1a2350, #05060f 75%)" }}>
      {Array.from({ length: 70 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (i * 397) % 1080, top: (i * 613) % 1920, width: 5, height: 5, borderRadius: 4, background: "#fff", opacity: 0.6 }} />
      ))}
      <Halo x={540} y={820} r={300} semilla={6} color="255,230,150" />
      <Tardi x={540} y={820 + Math.sin(f * 0.08) * 20} tam={330} f={f} giro={Math.sin(f * 0.05) * 8} />
      <TextoEscena x={540} y={420} tam={105 * pop(f, pr) + 1} color={ROJO} giro={-4}>
        ¡los primeros!
      </TextoEscena>
      <Impacto x={540} y={420} t={(f - pr) / 8} tam={300} />
      <TextoEscena x={540} y={1180} tam={80 * pop(f, E("abierto")) + 1}>en el espacio abierto</TextoEscena>
    </div>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys115",
    fondos: ["muro", "laboratorio", "cohete"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerMuro(false), empieza: null, entrada: "nada" },
      { C: Nombre, empieza: "Se llama", entrada: "barrido" },
      { C: Patas, empieza: "Vive en", entrada: "barrido" },
      { C: Barril, empieza: "Cuando le", entrada: "barrido" },
      { C: Llover, empieza: "Y así aguanta", entrada: "fundido" },
      { C: Cohete, empieza: "Por eso", entrada: "barrido" },
      { C: Vacio, empieza: "Pasaron", entrada: "barrido" },
      { C: Despiertan, empieza: "Al volver", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Radiacion, empieza: "Algunos", entrada: "barrido" },
      { C: UnoDeDiez, empieza: "Solo uno", entrada: "barrido" },
      { C: Crias, empieza: "Y las hembras", entrada: "barrido" },
      { C: Primeros, empieza: "Fueron", entrada: "fundido" },
      { C: hacerMuro(true), empieza: "Así que la próxima", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "tardígrado" },
      { archivo: "ding.wav", en: "milímetro" },
      { archivo: "pop.wav", en: "ocho" },
      { archivo: "golpe.wav", en: "barril" },
      { archivo: "chapuzon.wav", en: "llover", vol: 0.6 },
      { archivo: "whoosh.wav", en: "mandó" },
      { archivo: "impacto.wav", en: "diez" },
      { archivo: "ding.wav", en: "despertaron" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "ultravioleta" },
      { archivo: "impacto.wav", en: "diez", vez: 1 },
      { archivo: "pop.wav", en: "nacieron" },
      { archivo: "aplausos.wav", en: "primeros", vol: 0.5, corta: 60 },
    ],
  },
  CHICO,
  { bucle: "Así que la próxima" },
);
