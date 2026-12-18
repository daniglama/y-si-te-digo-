// Short 138 · El crucigrama que casi revela el Día D (Daily Telegraph, mayo–junio de 1944; Leonard Dawe; relato de Ronald French, 1984).
// Fondos: estudio (despacho del director), redaccion (periódico), campamento (soldados en Inglaterra), playa (Normandía vacía).
// GANCHO → SPIKE → PUENTE → BUCLE. Sin símbolos, sin enemigos ni violencia: tono divulgativo.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const DAWE: Personaje = { ropa: "#7a5a3a", ropaOscura: "#634830", botones: "#d8c8a0", sombrero: "ninguno", pelo: "#9a9a9a", bigote: "#8a8a8a", zapatos: "#2a1a10", fijo: true };
const AGENTE: Personaje = { ropa: "#c8b088", ropaOscura: "#a89070", botones: "#3a2a1a", sombrero: "bombin", colorSombrero: "#2a2a2a", pelo: "#3a2a1a", zapatos: "#111", fijo: true };
const AGENTE2: Personaje = { ...AGENTE, ropa: "#5a5a62", ropaOscura: "#46464e", colorSombrero: "#3a3a40" };
const SOLDADO: Personaje = { ropa: "#6a7040", ropaOscura: "#555a32", botones: "#3a3a20", sombrero: "gorra", colorSombrero: "#555a32", pelo: "#6a4a2a", zapatos: "#2a1a10", fijo: true };
const SOLDADO2: Personaje = { ...SOLDADO, ropa: "#7a6a48", ropaOscura: "#625538", pelo: "#c8a050" };
const ALUMNO: Personaje = { ropa: "#2a3a6a", ropaOscura: "#202e55", botones: "#d0d0d0", sombrero: "gorra", colorSombrero: "#2a3a6a", pelo: "#8a5a2a", zapatos: "#1a1a1a", alto: 0.8, fijo: true };
const ALUMNO2: Personaje = { ...ALUMNO, pelo: "#3a2a1a", sombrero: "ninguno" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const ES = { u: 0.5, v: 0.93, d: 0.64 };
const RE = { u: 0.5, v: 0.93, d: 0.81 };
const CA = { u: 0.5, v: 0.93, d: 0.88 };
const PL = { u: 0.5, v: 0.93, d: 0.87 };

/** Periódico doblado en la mano. */
const PERIODICO = (
  <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <rect x={-70} y={-110} width={140} height={170} rx={6} fill="#f2ecd8" />
    {[-80, -55, -30].map((y) => <line key={y} x1={-50} y1={y} x2={50} y2={y} strokeWidth={4} />)}
    <rect x={-50} y={-10} width={100} height={55} fill="#ffffff" strokeWidth={4} />
    <path d="M -25 -10 V 45 M 0 -10 V 45 M 25 -10 V 45 M -50 17 H 50" strokeWidth={3} fill="none" />
  </g>
);

/** Fila de casillas de crucigrama con una palabra que se va escribiendo. */
const Palabra: React.FC<{ x: number; y: number; palabra: string; desde: number; casilla?: number; color?: string; vertical?: boolean }> = ({ x, y, palabra, desde, casilla = 96, color = TINTA, vertical = false }) => {
  const f = useCurrentFrame();
  const letras = palabra.split("");
  const ancho = letras.length * casilla;
  return (
    <>
      {letras.map((l, i) => {
        const k = pop(f, desde + i * 2);
        const cx = vertical ? x : x - ancho / 2 + casilla * (i + 0.5);
        const cy = vertical ? y - ancho / 2 + casilla * (i + 0.5) : y;
        return (
          <div key={i} style={{ position: "absolute", left: cx, top: cy, width: casilla, height: casilla, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * k})`, background: "#ffffff", border: `6px solid ${TINTA}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: casilla * 0.62, color, opacity: suave(f, desde - 6, desde) }}>
            {k > 0.05 ? l : ""}
          </div>
        );
      })}
    </>
  );
};

/** Cuadrícula vacía de crucigrama. */
const Cuadricula: React.FC<{ x: number; y: number; s: number; n?: number }> = ({ x, y, s, n = 7 }) => {
  const c = 70;
  const negras = new Set([2, 8, 16, 20, 24, 30, 34, 40, 46]);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s + 0.001})`, display: "grid", gridTemplateColumns: `repeat(${n}, ${c}px)`, border: `8px solid ${TINTA}`, background: TINTA, gap: 4 }}>
      {Array.from({ length: n * n }).map((_, i) => <div key={i} style={{ width: c, height: c, background: negras.has(i) ? TINTA : "#ffffff" }} />)}
    </div>
  );
};

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

// 1 y 15. Gancho y bucle: Dawe en su despacho con el periódico.
const hacerEstudio = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(ES.u, ES.v, ES.d);
    const e = escalaMuneco(p, 0.34);
    return (
      <>
        <Fondo nombre="estudio" encuadre={enc} />
        <Muneco id="c1" x={p.x} y={p.y} escala={e} personaje={DAWE} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 120, y: -330 }, enMano: PERIODICO, mira: 0.4, parpadeo: 12 + f * 0 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En mayo de 1944, los Aliados preparaban el desembarco de Normandía.»
const Mayo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v, CA.d);
  const e = escalaMuneco(p, 0.24);
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <TextoEscena x={540} y={300} tam={140 * pop(f, E("mayo")) + 1} color="#f2d040" giro={-3}>
        MAYO 1944
      </TextoEscena>
      <Cartel x={540} y={490} s={pop(f, E("Normandía"))} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        → NORMANDÍA
      </Cartel>
      {[-1, 0, 1].map((i) => (
        <Muneco key={i} id={`c2${i}`} x={p.x + i * 290} y={p.y - Math.abs(i) * 16} escala={e} personaje={i === 0 ? SOLDADO : SOLDADO2} luz={LUZ_DIA} pose={{ cara: "normal", andar: f * 0.3 + i, mira: 0.3, parpadeo: 5 + i * 4 }} />
      ))}
    </>
  );
};

// 3. «Y en el crucigrama del Daily Telegraph empezaron a salir palabras muy raras.»
const Periodico: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(RE.u + 0.18, RE.v, RE.d);
  const e = escalaMuneco(p, 0.3);
  const ra = E("raras");
  return (
    <>
      <Fondo nombre="redaccion" encuadre={enc} />
      <Cartel x={540} y={260} s={pop(f, E("Daily"))} tam={58}>
        The Daily Telegraph
      </Cartel>
      <Cuadricula x={420} y={760} s={pop(f, E("crucigrama")) * 0.9} />
      <TextoEscena x={420} y={760} tam={200 * pop(f, ra) + 1} color={ROJO} giro={-8}>
        ?
      </TextoEscena>
      <Muneco id="c3" x={p.x} y={p.y} escala={e} personaje={DAWE} luz={LUZ_INTERIOR} pose={{ cara: f >= ra ? "susto" : "normal", manoA: { x: -140, y: -360 }, mira: -0.6, parpadeo: 9 }} />
    </>
  );
};

// 4. «Primero, Utah y Omaha: los nombres secretos de dos playas del desembarco.»
const Playas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.14 });
  const pl = E("playas");
  return (
    <>
      <Fondo nombre="playa" encuadre={enc} />
      <Palabra x={540} y={360} palabra="UTAH" desde={E("Utah")} />
      <Palabra x={540} y={500} palabra="OMAHA" desde={E("Omaha")} />
      <Cartel x={540} y={760} s={pop(f, pl)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡PLAYAS SECRETAS!
      </Cartel>
      <Impacto x={540} y={760} t={(f - pl) / 8} tam={200} />
    </>
  );
};

// 5. «Luego, Overlord: el nombre en clave de toda la operación.»
const Overlord: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const ov = E("Overlord");
  return (
    <>
      <Fondo nombre="redaccion" encuadre={enc} desenfoque={8} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)" }} />
      <LineasVelocidad cx={540} cy={600} t={(f - ov) / 12} />
      <Palabra x={540} y={600} palabra="OVERLORD" desde={ov} casilla={112} color={ROJO} />
      <Cartel x={540} y={820} s={pop(f, E("operación"))} tam={50} giro={-3}>
        = toda la operación
      </Cartel>
    </>
  );
};

// 6. «Y después, Mulberry, los puertos artificiales, y Neptune, la parte naval.»
const Mulberry: React.FC<{ dur: number }> = ({ dur }) => {
  const { E } = useVoz();
  const f = useCurrentFrame();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.58, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="playa" encuadre={enc} />
      <Palabra x={540} y={330} palabra="MULBERRY" desde={E("Mulberry")} casilla={100} />
      <TextoEscena x={540} y={450} tam={54 * pop(f, E("artificiales")) + 1} color="#ffffff">
        puertos artificiales
      </TextoEscena>
      <Palabra x={540} y={600} palabra="NEPTUNE" desde={E("Neptune")} casilla={100} />
      <TextoEscena x={540} y={720} tam={54 * pop(f, E("naval")) + 1} color="#ffffff">
        la parte naval
      </TextoEscena>
    </>
  );
};

// 7. «Todo eso, a pocos días del seis de junio.»
const Junio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const ju = E("junio");
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} desenfoque={4} />
      <div style={{ position: "absolute", left: 540, top: 620, transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(f, E("días")) + 0.001})`, width: 420, background: "#ffffff", border: `10px solid ${TINTA}`, borderRadius: 24, overflow: "hidden", textAlign: "center", fontFamily: "Montserrat", fontWeight: 900 }}>
        <div style={{ background: ROJO, color: "#fff", fontSize: 64, padding: 10 }}>JUNIO</div>
        <div style={{ fontSize: 230, color: TINTA, lineHeight: 1.1 }}>6</div>
      </div>
      <Halo x={540} y={620} r={260 * suave(f, ju, ju + 10) + 1} semilla={4} />
      <TextoEscena x={540} y={300} tam={90 * pop(f, ju) + 1} color="#f2d040" giro={3}>
        ¡DÍA D!
      </TextoEscena>
    </>
  );
};

// 8. «El servicio secreto británico fue a buscar al autor del crucigrama.»
const Agentes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const t = suave(f, 0, dur * 0.7, lineal);
  const p = pro(RE.u - 0.3 + t * 0.2, RE.v, RE.d);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="redaccion" encuadre={enc} />
      <Cartel x={540} y={290} s={pop(f, E("servicio"))} fondo={TINTA} color="#ffffff" tam={66}>
        MI5
      </Cartel>
      <TextoEscena x={540} y={460} tam={70 * pop(f, E("autor")) + 1} color="#f2d040" giro={-3}>
        ¿quién lo escribió?
      </TextoEscena>
      <Muneco id="c8a" x={p.x} y={p.y} escala={e} personaje={AGENTE} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", andar: t < 1 ? f * 0.3 : undefined, mira: 0.6, parpadeo: 6 }} />
      <Muneco id="c8b" x={p.x + e * 260} y={p.y - 10} escala={e} personaje={AGENTE2} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", andar: t < 1 ? f * 0.3 + 1 : undefined, mira: 0.6, parpadeo: 11 }} />
    </>
  );
};

// 9. «Era Leonard Dawe, director de un colegio, y lo interrogaron.»
const Interrogatorio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(ES.u - 0.12, ES.v, ES.d);
  const e = escalaMuneco(p, 0.3);
  const it = E("interrogaron");
  return (
    <>
      <Fondo nombre="estudio" encuadre={enc} />
      <Cartel x={540} y={290} s={pop(f, E("Leonard"))} tam={56}>
        Leonard Dawe
      </Cartel>
      <TextoEscena x={540} y={430} tam={62 * pop(f, E("director")) + 1} color="#ffffff" giro={3}>
        director de colegio
      </TextoEscena>
      <Muneco id="c9a" x={p.x} y={p.y} escala={e} personaje={DAWE} luz={LUZ_INTERIOR} pose={{ cara: f >= it ? "susto" : "normal", gota: suave(f, it, it + 14), salto: f >= it ? Math.max(0, 1 - (f - it) / 6) : 0, mira: 0.5, parpadeo: 7 }} />
      <Muneco id="c9b" x={p.x + e * 330} y={p.y} escala={e} personaje={AGENTE} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", manoA: f >= it ? { x: -170, y: -380 } : null, mira: -0.6, parpadeo: 4 }} />
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano de Dawe.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="estudio" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="c10" x={540} y={880 + 312 * escala} escala={escala} personaje={DAWE} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «Dawe pedía a sus alumnos que rellenaran la cuadrícula con palabras.»
const Alumnos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(ES.u, ES.v, ES.d);
  const e = escalaMuneco(p, 0.24);
  const al = E("alumnos");
  return (
    <>
      <Fondo nombre="estudio" encuadre={enc} />
      <Cuadricula x={540} y={420} s={pop(f, E("cuadrícula")) * 0.75} />
      <Muneco id="c11a" x={p.x - 290} y={p.y} escala={e} personaje={DAWE} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 150, y: -330 }, mira: 0.6, parpadeo: 8 }} />
      <Muneco id="c11b" x={p.x} y={p.y} escala={e * pop(f, al)} personaje={ALUMNO} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 100, y: -300 }, mira: -0.3, parpadeo: 5 }} />
      <Muneco id="c11c" x={p.x + 290} y={p.y} escala={e * pop(f, al + 5)} personaje={ALUMNO2} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: -0.5, parpadeo: 13 }} />
    </>
  );
};

// 12. «Y junto al colegio acampaban soldados americanos y canadienses.»
const Junto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("americanos"))} tam={52} giro={-3}>
        americanos
      </Cartel>
      <Cartel x={540} y={450} s={pop(f, E("canadienses"))} tam={52} giro={3}>
        canadienses
      </Cartel>
      <Muneco id="c12a" x={p.x - e * 160} y={p.y} escala={e} personaje={SOLDADO} luz={LUZ_DIA} pose={{ cara: "feliz", habla: true, manoA: { x: -150, y: -300 }, mira: 0.5, parpadeo: 6 }} />
      <Muneco id="c12b" x={p.x + e * 160} y={p.y} escala={e} personaje={SOLDADO2} luz={LUZ_DIA} pose={{ cara: "chulo", mira: -0.5, parpadeo: 10 }} />
    </>
  );
};

// 13. «Un alumno, Ronald French, había oído esas palabras a los soldados.»
const French: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v, CA.d);
  const e = escalaMuneco(p, 0.32);
  const oi = E("oído");
  const palabras = ["UTAH", "OMAHA", "OVERLORD"];
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <Cartel x={540} y={270} s={pop(f, E("Ronald"))} tam={54}>
        Ronald French
      </Cartel>
      {palabras.map((w, i) => (
        <TextoEscena key={w} x={330 + i * 210} y={470 + (i % 2) * 90 - suave(f, oi + i * 6, oi + i * 6 + 30, lineal) * 40} tam={56 * pop(f, oi + i * 6) + 1} color="#f2d040" giro={i % 2 ? 4 : -4}>
          {w}
        </TextoEscena>
      ))}
      <Muneco id="c13a" x={p.x - e * 200} y={p.y} escala={e} personaje={ALUMNO} luz={LUZ_DIA} pose={{ cara: f >= oi ? "susto" : "normal", mira: 0.6, parpadeo: 5 }} />
      <Muneco id="c13b" x={p.x + e * 200} y={p.y} escala={e} personaje={SOLDADO} luz={LUZ_DIA} pose={{ cara: "feliz", habla: true, manoA: { x: -140, y: -320 }, mira: -0.5, parpadeo: 9 }} />
    </>
  );
};

// 14. «Lo contó cuarenta años después.»
const Conto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(RE.u, RE.v, RE.d);
  const e = escalaMuneco(p, 0.32);
  const cu = E("cuarenta", 1);
  return (
    <>
      <Fondo nombre="redaccion" encuadre={enc} />
      <TextoEscena x={540} y={320} tam={150 * pop(f, cu) + 1} color={ROJO} giro={-3}>
        1984
      </TextoEscena>
      <Impacto x={540} y={320} t={(f - cu) / 8} tam={260} />
      <Muneco id="c14" x={p.x} y={p.y} escala={e} personaje={{ ...ALUMNO2, alto: 1, pelo: "#bdbdbd", ropa: "#5a4a6a", ropaOscura: "#4a3c58" }} luz={LUZ_INTERIOR} pose={{ cara: "chulo", habla: true, manoA: { x: -150, y: -360 }, mira: 0.2, parpadeo: 8 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys138",
    fondos: ["estudio", "redaccion", "campamento", "playa"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerEstudio(false), empieza: null, entrada: "nada" },
      { C: Mayo, empieza: "En mayo", entrada: "barrido" },
      { C: Periodico, empieza: "Y en el crucigrama", entrada: "barrido" },
      { C: Playas, empieza: "Primero", entrada: "barrido" },
      { C: Overlord, empieza: "Luego", entrada: "barrido" },
      { C: Mulberry, empieza: "Y después", entrada: "barrido" },
      { C: Junio, empieza: "Todo eso", entrada: "fundido" },
      { C: Agentes, empieza: "El servicio", entrada: "barrido" },
      { C: Interrogatorio, empieza: "Era Leonard", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Alumnos, empieza: "Dawe pedía", entrada: "barrido" },
      { C: Junto, empieza: "Y junto", entrada: "barrido" },
      { C: French, empieza: "Un alumno", entrada: "fundido" },
      { C: Conto, empieza: "Lo contó", entrada: "barrido" },
      { C: hacerEstudio(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "golpe.wav", en: "Normandía" },
      { archivo: "pop.wav", en: "raras" },
      { archivo: "tok.wav", en: "Utah" },
      { archivo: "tok.wav", en: "Omaha" },
      { archivo: "impacto.wav", en: "Overlord" },
      { archivo: "tok.wav", en: "Mulberry" },
      { archivo: "tok.wav", en: "Neptune" },
      { archivo: "tictac.wav", en: "junio", vol: 0.5, corta: 30 },
      { archivo: "golpe.wav", en: "servicio" },
      { archivo: "impacto.wav", en: "interrogaron" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "alumnos" },
      { archivo: "ding.wav", en: "oído" },
      { archivo: "golpe.wav", en: "contó" },
    ],
  },
  DAWE,
  { bucle: "la próxima" },
);
