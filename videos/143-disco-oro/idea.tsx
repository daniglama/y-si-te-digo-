// Short 143 · El Disco de Oro de las Voyager (1977): imágenes, saludos, música, sonidos, uranio-reloj y las ondas cerebrales de Ann Druyan.
// Fuentes: NASA/JPL (Voyager Golden Record); Smithsonian Magazine; The Planetary Society.
// Fondos: salon, espacio, laboratorio, playa. GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const OYENTE: Personaje = { ropa: "#d0603a", ropaOscura: "#b04a2a", botones: "#ffffff", sombrero: "ninguno", pelo: "#6a3a1a", moño: true, vestido: "#3a5a8a", zapatos: "#2a2a2a" };
const ANN: Personaje = { ropa: "#7a5ab0", ropaOscura: "#5e4490", botones: "#ffffff", sombrero: "ninguno", pelo: "#2a1a10", moño: true, vestido: "#2a2a4a", zapatos: "#2a2a2a", fijo: true };
const CARL: Personaje = { ropa: "#8a6a4a", ropaOscura: "#6e5238", botones: "#2a2a2a", sombrero: "ninguno", pelo: "#3a2a1a", zapatos: "#2a2a2a", fijo: true };
const CIENTIFICO: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#3a7ab8", sombrero: "ninguno", pelo: "#7a5a3a", bigote: "#7a5a3a", zapatos: "#2a2a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const ORO = "#e8b840";

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Disco de oro (gira) o su tapa con dibujos (`tapa`); `uranio` 0..1 resalta el círculo del uranio. */
const Disco: React.FC<{ x: number; y: number; s: number; tapa?: boolean; uranio?: number }> = ({ x, y, s, tapa, uranio = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001}) rotate(${tapa ? 0 : f * 3})`} stroke={TINTA} strokeWidth={8}>
        <circle r={260} fill={ORO} />
        {!tapa && [220, 180, 140, 100].map((r) => <circle key={r} r={r} fill="none" stroke="#b88a20" strokeWidth={4} />)}
        {!tapa && <path d="M -200 -60 A 210 210 0 0 1 -60 -200" fill="none" stroke="#fff4c0" strokeWidth={12} strokeLinecap="round" />}
        <circle r={50} fill={tapa ? ORO : "#c89a30"} />
        <circle r={10} fill={TINTA} />
        {tapa && (
          <g strokeWidth={5} fill="none">
            <circle cx={-140} cy={-110} r={50} /><circle cx={-140} cy={-110} r={12} />
            <path d="M -140 -170 L -140 -195 M -200 -110 L -230 -110" />
            <path d="M 70 -170 L 200 -170 M 70 -150 L 180 -150 M 70 -130 L 200 -130 M 90 -100 L 160 -100" />
            {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M -110 120 L ${-110 + Math.cos(i * 0.63) * 110} ${120 + Math.sin(i * 0.63) * 110}`} />)}
            <path d="M 80 80 L 200 80 L 200 180 L 80 180 Z M 80 130 Q 140 90 200 130" />
            <circle cx={150} cy={-10} r={26} fill={uranio > 0 ? `rgba(120,255,140,${0.4 + 0.5 * uranio})` : "none"} strokeWidth={uranio > 0 ? 8 : 5} />
          </g>
        )}
      </g>
    </svg>
  );
};

/** Sonda tipo Voyager: antena parabólica, cuerpo y brazos. */
const Sonda: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -40 60 L -260 200 M 40 60 L 280 160 M 0 70 L 0 260" strokeWidth={10} />
      <circle cx={0} cy={260} r={22} fill="#9aa2ac" />
      <rect x={-70} y={20} width={140} height={70} fill="#9aa2ac" />
      <circle cx={30} cy={56} r={22} fill={ORO} strokeWidth={5} />
      <path d="M -180 0 Q 0 -110 180 0 Z" fill="#f2f2f2" />
      <path d="M 0 -50 L 0 -120" strokeWidth={6} />
    </g>
  </svg>
);

/** Ondas cerebrales (EEG) que se dibujan con t. */
const Ondas: React.FC<{ x: number; y: number; ancho: number; t: number; color?: string }> = ({ x, y, ancho, t, color = "#7cf0ff" }) => {
  const f = useCurrentFrame();
  const n = Math.max(2, Math.floor(80 * t));
  const pts = Array.from({ length: n }).map((_, i) => `${(i / 79) * ancho},${Math.sin(i * 0.9 + f * 0.2) * 30 + Math.sin(i * 2.3) * 25}`);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <polyline points={pts.join(" ")} fill="none" stroke={TINTA} strokeWidth={20} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={10} strokeLinejoin="round" />
    </svg>
  );
};

/** Corazón dibujado. */
const Corazon: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <path transform={`scale(${s + 0.001})`} d="M 0 60 C -120 -20 -70 -110 0 -50 C 70 -110 120 -20 0 60 Z" fill={ROJO} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
  </svg>
);

const SA = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 15. Gancho y bucle: en el salón, con un disco que gira.
const hacerSalon = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SA.u - 0.1, SA.v, SA.d);
    const e = escalaMuneco(p, 0.32);
    return (
      <>
        <Fondo nombre="salon" encuadre={enc} />
        <Disco x={p.x + 380} y={p.y - 330} s={e * 0.45} />
        <Muneco id="d1" x={p.x} y={p.y} escala={e} personaje={OYENTE} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 160, y: -330 }, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Va en las sondas Voyager, lanzadas en 1977.»
const Voyager: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Sonda x={540 + t * 80} y={760 - t * 60} s={1.3} giro={-10 + t * 10} />
      <Cartel x={540} y={290} s={pop(f, E("Voyager"))} tam={60}>
        VOYAGER
      </Cartel>
      <TextoEscena x={540} y={1060} tam={120 * pop(f, E("setenta")) + 1} color="#f2d040" giro={-3}>
        1977
      </TextoEscena>
    </>
  );
};

// 3. «Es un disco de cobre bañado en oro, pensado para durar millones de años.»
const Oro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const du = E("durar");
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} desenfoque={6} />
      <Halo x={540} y={700} r={330 * suave(f, E("oro") - 4, E("oro") + 8) + 1} semilla={4} color="255,220,120" />
      <Disco x={540} y={700} s={1.2 * pop(f, 0)} />
      <Cartel x={540} y={290} s={pop(f, E("cobre"))} tam={54}>
        COBRE + ORO
      </Cartel>
      <Cartel x={540} y={1110} s={pop(f, du)} fondo={ROJO} color="#ffffff" tam={48} giro={3}>
        MILLONES DE AÑOS
      </Cartel>
    </>
  );
};

// 4. «Lleva ciento quince imágenes guardadas como sonido.»
const Imagenes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("ciento");
  const colores = ["#5a9ad8", "#4caf50", "#e8a23a", "#d0603a", "#8a6ad0", "#f2d040"];
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      {Array.from({ length: 24 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 150 + (i % 6) * 135, top: 520 + Math.floor(i / 6) * 120, width: 110, height: 95, background: colores[i % 6], border: `6px solid ${TINTA}`, borderRadius: 10, transform: `scale(${pop(f, ci + i) + 0.001})` }} />
      ))}
      <TextoEscena x={540} y={340} tam={110 * pop(f, ci) + 1} color="#ffffff" giro={-3}>
        115 imágenes
      </TextoEscena>
      <Cartel x={540} y={1070} s={pop(f, E("sonido"))} tam={48} giro={3}>
        GUARDADAS COMO SONIDO
      </Cartel>
    </>
  );
};

// 5. «Saludos en cincuenta y cinco idiomas y noventa minutos de música.»
const Saludos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.36, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const cc = E("cincuenta");
  const no = E("noventa");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={280} tam={100 * pop(f, cc) + 1} color={ROJO} giro={-3}>
        55 idiomas
      </TextoEscena>
      <Cartel x={540} y={440} s={pop(f, no)} tam={50} giro={3}>
        90 MIN DE MÚSICA
      </Cartel>
      <Muneco id="d5" x={p.x} y={p.y} escala={e} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 150, y: -440 }, habla: f < no, mira: 0.4, parpadeo: 8 }} />
    </>
  );
};

// 6. «También sonidos: lluvia, olas, un beso y el llanto de un bebé.»
const Sonidos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pal: [string, string][] = [["lluvia", "LLUVIA"], ["olas", "OLAS"], ["beso", "UN BESO"], ["bebé", "UN BEBÉ"]];
  return (
    <>
      <Fondo nombre="playa" encuadre={enc} />
      <Copos n={120} velocidad={4} color="#cfe6ff" tam={5} />
      {pal.map(([w, txt], i) => (
        <Cartel key={w} x={i % 2 === 0 ? 340 : 740} y={300 + i * 170} s={pop(f, E(w))} fondo={i === 2 ? ROJO : "#f6ecd0"} color={i === 2 ? "#ffffff" : TINTA} tam={54} giro={i % 2 === 0 ? -4 : 4}>
          {txt}
        </Cartel>
      ))}
    </>
  );
};

// 7. «En la tapa, dibujos que explican cómo reproducirlo.»
const Tapa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} desenfoque={8} />
      <Disco x={540} y={740} s={1.25 * pop(f, E("tapa"))} tapa />
      <Cartel x={540} y={290} s={pop(f, E("reproducirlo"))} tam={54}>
        INSTRUCCIONES
      </Cartel>
    </>
  );
};

// 8. «Y un trocito de uranio que hace de reloj.»
const Uranio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.62, y: 0.55, zoom: 1.6 + suave(g, 0, dur, lineal) * 0.15 });
  const ur = E("uranio");
  const re = E("reloj");
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} desenfoque={8} />
      <Disco x={300} y={760} s={1.6} tapa uranio={suave(f, ur, ur + 8) * (0.7 + 0.3 * Math.sin(f * 0.5))} />
      <Cartel x={540} y={290} s={pop(f, ur)} fondo="#2a8a3a" color="#ffffff" tam={58}>
        URANIO
      </Cartel>
      <Cartel x={720} y={1110} s={pop(f, re)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        = RELOJ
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
      <Fondo nombre="salon" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="d9" x={540} y={880 + 312 * escala} escala={escala} personaje={OYENTE} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «En el disco van las ondas cerebrales de Ann Druyan, que ayudó a elegirlo.»
const Druyan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.4, 0.92, 0.8);
  const e = escalaMuneco(p, 0.32);
  const on = E("ondas");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Ondas x={140} y={460} ancho={800} t={suave(f, on - 4, on + 30, lineal)} />
      <Cartel x={540} y={280} s={pop(f, E("Ann"))} fondo={ROJO} color="#ffffff" tam={56}>
        ANN DRUYAN
      </Cartel>
      <Muneco id="d10" x={p.x} y={p.y} escala={e} personaje={ANN} luz={LUZ_INTERIOR} pose={{ cara: "normal", mira: 0.3, parpadeo: 6 }} />
    </>
  );
};

// 11. «Grabaron una hora de su cerebro mientras pensaba en muchas cosas.»
const Hora: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ho = E("hora");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <Ondas x={100} y={720} ancho={880} t={1} />
      <TextoEscena x={540} y={420} tam={140 * pop(f, ho) + 1} color="#f2d040" giro={-3}>
        1 HORA
      </TextoEscena>
      <Impacto x={540} y={420} t={(f - ho) / 8} tam={300} />
    </>
  );
};

// 12. «Entre ellas, en lo que se siente al enamorarse.»
const Enamorarse: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.45, 0.92, 0.8);
  const e = escalaMuneco(p, 0.34);
  const en = E("enamorarse");
  const lat = 1 + Math.sin(f * 0.4) * 0.08;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={4} />
      <Ondas x={140} y={300} ancho={800} t={1} color="#ff8ab0" />
      <Corazon x={p.x + 230} y={p.y - 620} s={1.3 * lat * pop(f, en)} />
      <Muneco id="d12" x={p.x} y={p.y} escala={e} personaje={ANN} luz={LUZ_INTERIOR} pose={{ cara: f >= en ? "feliz" : "normal", manoA: f >= en ? { x: -60, y: -260 } : null, manoB: f >= en ? { x: 60, y: -260 } : null, mira: 0.5, parpadeo: 9 }} />
    </>
  );
};

// 13. «Poco antes, ella y Carl Sagan, el director del proyecto, se habían enamorado.»
const Sagan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const a = pro(0.36, 0.92, 0.8);
  const b = pro(0.64, 0.92, 0.8);
  const e = escalaMuneco(a, 0.3);
  const en = E("enamorado");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Cartel x={540} y={280} s={pop(f, E("Carl"))} tam={56}>
        CARL SAGAN
      </Cartel>
      <Cartel x={540} y={410} s={pop(f, E("director"))} tam={40} giro={3}>
        DIRECTOR DEL DISCO
      </Cartel>
      <Corazon x={540} y={a.y - 560} s={1.1 * pop(f, en)} />
      <Muneco id="d13a" x={a.x} y={a.y} escala={e} personaje={ANN} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: f >= en ? { x: 160, y: -260 } : null, mira: 0.6, parpadeo: 9 }} />
      <Muneco id="d13b" x={b.x} y={b.y} escala={e} personaje={CARL} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: f >= en ? { x: -160, y: -260 } : null, mira: -0.6, parpadeo: 20 }} />
    </>
  );
};

// 14. «Ese recuerdo viaja hoy a más de veinte mil millones de kilómetros.»
const Lejos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.15 });
  const t = suave(f, 0, dur, lineal);
  const ve = E("veinte");
  return (
    <>
      <Fondo nombre="espacio" encuadre={enc} />
      <Sonda x={540 + t * 120} y={760 - t * 120} s={0.9 - t * 0.5} giro={-10} />
      <Corazon x={540 + t * 120} y={640 - t * 120} s={(0.5 - t * 0.25) * pop(f, E("recuerdo"))} />
      <TextoEscena x={540} y={330} tam={80 * pop(f, ve) + 1} color="#f2d040" giro={-3}>
        +20.000.000.000 km
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys143",
    fondos: ["salon", "espacio", "laboratorio", "playa"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerSalon(false), empieza: null, entrada: "nada" },
      { C: Voyager, empieza: "Va en", entrada: "barrido" },
      { C: Oro, empieza: "Es un disco", entrada: "barrido" },
      { C: Imagenes, empieza: "Lleva", entrada: "barrido" },
      { C: Saludos, empieza: "Saludos", entrada: "barrido" },
      { C: Sonidos, empieza: "También", entrada: "fundido" },
      { C: Tapa, empieza: "En la tapa", entrada: "barrido" },
      { C: Uranio, empieza: "Y un trocito", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Druyan, empieza: "En el disco", entrada: "barrido" },
      { C: Hora, empieza: "Grabaron", entrada: "fundido" },
      { C: Enamorarse, empieza: "Entre ellas", entrada: "barrido" },
      { C: Sagan, empieza: "Poco antes", entrada: "barrido" },
      { C: Lejos, empieza: "Ese recuerdo", entrada: "barrido" },
      { C: hacerSalon(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "Voyager" },
      { archivo: "ding.wav", en: "oro" },
      { archivo: "pop.wav", en: "ciento" },
      { archivo: "impacto.wav", en: "cincuenta" },
      { archivo: "pop.wav", en: "beso" },
      { archivo: "tictac.wav", en: "reloj", vol: 0.5, corta: 30 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "Ann" },
      { archivo: "golpe.wav", en: "hora" },
      { archivo: "pop.wav", en: "enamorarse" },
      { archivo: "whoosh.wav", en: "veinte" },
    ],
  },
  OYENTE,
  { bucle: "la próxima" },
);
