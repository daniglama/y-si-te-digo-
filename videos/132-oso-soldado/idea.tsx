// Short 132 · Wojtek, el oso que fue soldado del 2.º Cuerpo polaco (1942–1963). IWM; Historic Environment Scotland; IPN.
// Fondos: campamento (Irán, 1942), puerto (1944), montana (Italia, Montecassino), zoo (Edimburgo). GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
// Segunda Guerra Mundial: tono divulgativo, sin símbolos ni violencia; uniformes genéricos caqui.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const POLACO: Personaje = { ropa: "#8a7a4a", ropaOscura: "#6e613a", botones: "#d0b060", sombrero: "gorra", colorSombrero: "#6e613a", pelo: "#6a4a2a", zapatos: "#2a1a10", fijo: true };
const POLACO2: Personaje = { ropa: "#7a7048", ropaOscura: "#5e5636", botones: "#d0b060", sombrero: "gorra", colorSombrero: "#5e5636", pelo: "#c8a060", bigote: "#c8a060", zapatos: "#2a1a10", fijo: true };
const VETERANO: Personaje = { ropa: "#4a4e5a", ropaOscura: "#3a3e48", botones: "#d0d0d0", sombrero: "bombin", colorSombrero: "#2c2a30", pelo: "#d8d8d8", bigote: "#d8d8d8", zapatos: "#2a1a10", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const CA = { u: 0.5, v: 0.9, d: 0.87 };
const MO = { u: 0.5, v: 0.92, d: 0.77 };

/** Oso pardo de dibujo, de pie. (x,y) = pies; k = escala (~520 px de alto con k=1).
 *  gorra: gorra militar; caja: lleva una caja en brazos; ojos: abiertos o cerrados; salto: 0..1. */
const Oso: React.FC<{ x: number; y: number; k: number; gorra?: boolean; caja?: boolean; ojos?: "abiertos" | "cerrados"; boca?: boolean; brazo?: number; mira?: number }> = ({ x, y, k, gorra = false, caja = false, ojos = "abiertos", boca = false, brazo = 0, mira = 1 }) => {
  const f = useCurrentFrame();
  const bote = Math.sin(f * 0.11) * 4;
  const parpadeo = (f % 84) < 3;
  const cerr = ojos === "cerrados" || parpadeo;
  const pelo = "#8a5a32";
  const claro = "#c8945a";
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k * mira} ${k}) translate(0 ${bote})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
        {/* piernas */}
        <path d="M -95 -120 C -110 -60 -105 -20 -80 0 L -20 0 C -15 -40 -25 -90 -35 -120 Z" fill={pelo} />
        <path d="M 95 -120 C 110 -60 105 -20 80 0 L 20 0 C 15 -40 25 -90 35 -120 Z" fill={pelo} />
        {/* cuerpo */}
        <ellipse cx={0} cy={-210} rx={135} ry={150} fill={pelo} />
        <ellipse cx={0} cy={-185} rx={80} ry={100} fill={claro} strokeWidth={0} />
        {/* brazos */}
        {caja ? (
          <>
            <rect x={-95} y={-300} width={190} height={120} rx={8} fill="#a8803e" />
            <path d="M -95 -260 L 95 -260 M -95 -220 L 95 -220" fill="none" strokeWidth={5} />
            <ellipse cx={-110} cy={-240} rx={34} ry={44} fill={pelo} />
            <ellipse cx={110} cy={-240} rx={34} ry={44} fill={pelo} />
          </>
        ) : (
          <>
            <path d={`M -120 -300 C -175 -260 -185 -200 -165 -160`} fill="none" stroke={TINTA} strokeWidth={62} />
            <path d={`M -120 -300 C -175 -260 -185 -200 -165 -160`} fill="none" stroke={pelo} strokeWidth={46} />
            <g transform={`rotate(${-brazo * 120} 120 -300)`}>
              <path d={`M 120 -300 C 175 -260 185 -200 165 -160`} fill="none" stroke={TINTA} strokeWidth={62} />
              <path d={`M 120 -300 C 175 -260 185 -200 165 -160`} fill="none" stroke={pelo} strokeWidth={46} />
            </g>
          </>
        )}
        {/* cabeza */}
        <circle cx={-72} cy={-470} r={34} fill={pelo} />
        <circle cx={72} cy={-470} r={34} fill={pelo} />
        <circle cx={-72} cy={-470} r={16} fill={claro} strokeWidth={0} />
        <circle cx={72} cy={-470} r={16} fill={claro} strokeWidth={0} />
        <ellipse cx={0} cy={-400} rx={105} ry={95} fill={pelo} />
        <ellipse cx={18} cy={-370} rx={52} ry={40} fill={claro} />
        <ellipse cx={30} cy={-388} rx={18} ry={13} fill={TINTA} strokeWidth={0} />
        {boca ? <path d="M 0 -352 Q 22 -330 46 -352 Z" fill="#c84a4a" strokeWidth={5} /> : <path d="M 8 -352 Q 24 -342 40 -352" fill="none" strokeWidth={5} />}
        {cerr ? (
          <>
            <path d="M -42 -420 Q -30 -410 -18 -420" fill="none" strokeWidth={6} />
            <path d="M 34 -420 Q 46 -410 58 -420" fill="none" strokeWidth={6} />
          </>
        ) : (
          <>
            <circle cx={-30} cy={-422} r={10} fill={TINTA} strokeWidth={0} />
            <circle cx={46} cy={-422} r={10} fill={TINTA} strokeWidth={0} />
          </>
        )}
        {gorra && (
          <g>
            <path d="M -80 -470 C -70 -520 70 -520 80 -470 Z" fill="#6e613a" />
            <path d="M -86 -470 L 92 -470 L 120 -458 L -86 -458 Z" fill="#4e452a" strokeWidth={6} />
          </g>
        )}
      </g>
    </svg>
  );
};

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Emblema circular: silueta de oso con un proyectil (como el de la 22.ª Compañía). */
const Emblema: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
      <circle cx={0} cy={0} r={190} fill="#f6ecd0" />
      <circle cx={0} cy={0} r={160} fill="none" stroke={ROJO} strokeWidth={10} />
      <g fill={TINTA} strokeWidth={0}>
        <ellipse cx={-10} cy={40} rx={55} ry={80} />
        <circle cx={-20} cy={-60} r={42} />
        <circle cx={-48} cy={-92} r={16} />
        <circle cx={6} cy={-96} r={16} />
        <rect x={-60} y={100} width={28} height={50} rx={10} />
        <rect x={8} y={100} width={28} height={50} rx={10} />
        <path d="M 30 -10 L 60 -80 L 80 -130 Q 92 -150 104 -126 L 90 -72 L 62 0 Z" />
      </g>
    </g>
  </svg>
);

/** Muelle de tablones en primer plano (el fondo del puerto es agua abajo). */
const Muelle: React.FC = () => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
    <rect x={-20} y={1130} width={1120} height={900} fill="#8a6a44" stroke={TINTA} strokeWidth={8} />
    {[1200, 1290, 1390, 1500, 1620, 1750].map((y, i) => (
      <line key={i} x1={-20} y1={y} x2={1100} y2={y} stroke="#5a4028" strokeWidth={6} />
    ))}
    <rect x={60} y={1080} width={40} height={90} fill="#5a4028" stroke={TINTA} strokeWidth={6} />
    <rect x={980} y={1080} width={40} height={90} fill="#5a4028" stroke={TINTA} strokeWidth={6} />
  </svg>
);

/** Calendario / fecha grande. */
const Ano: React.FC<{ x: number; y: number; s: number; texto: string }> = ({ x, y, s, texto }) => (
  <TextoEscena x={x} y={y} tam={150 * s + 1} color="#f2d040" giro={-3}>
    {texto}
  </TextoEscena>
);

// 1 y 14. Gancho y bucle: Wojtek con gorra en el campamento, junto a un soldado.
const hacerCampo = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.12 };
    };
    const pro = useProyeccion(enc);
    const p = pro(CA.u + 0.2, CA.v, CA.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="campamento" encuadre={enc} />
        <Oso x={430} y={1200} k={1.25} gorra />
        <Muneco id={vuelta ? "w14" : "w1"} x={p.x} y={p.y} escala={e} personaje={POLACO} luz={LUZ_DIA} pose={{ cara: "feliz", manoA: { x: -150, y: -260 }, mira: -0.8, parpadeo: 7 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En 1942, soldados polacos adoptaron un osezno huérfano en Irán.»
const Osezno: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const a = pro(CA.u - 0.22, CA.v, CA.d);
  const b = pro(CA.u + 0.24, CA.v, CA.d);
  const ea = escalaMuneco(a, 0.3);
  const hu = E("osezno");
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <Ano x={540} y={330} s={pop(f, E("dos"))} texto="1942" />
      <TextoEscena x={540} y={500} tam={80 * pop(f, E("Irán")) + 1} giro={3}>
        Irán
      </TextoEscena>
      <Muneco id="w2a" x={a.x} y={a.y} escala={ea} personaje={POLACO} luz={LUZ_DIA} pose={{ cara: f >= hu ? "feliz" : "normal", mira: 0.8, parpadeo: 3 }} />
      <Muneco id="w2b" x={b.x} y={b.y} escala={ea} personaje={POLACO2} luz={LUZ_DIA} pose={{ cara: f >= hu ? "feliz" : "normal", mira: -0.8, parpadeo: 11 }} voltear />
      <Halo x={540} y={1150} r={130 * pop(f, hu) + 1} semilla={3} color="255,240,200" />
      <Oso x={540} y={1240} k={0.42 * pop(f, hu) + 0.01} />
    </>
  );
};

// 3. «Lo llamaron Wojtek, y creció con la tropa.»
const Nombre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const cr = E("creció");
  const k = 0.45 + 0.6 * suave(f, cr, cr + 30);
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} desenfoque={4} />
      <Cartel x={540} y={380} s={pop(f, E("Wojtek"))} fondo={ROJO} color="#ffffff" tam={110} giro={-3}>
        WOJTEK
      </Cartel>
      <Oso x={540} y={1240} k={k} />
      <Impacto x={540} y={1000} t={(f - cr) / 8} tam={300} />
    </>
  );
};

// 4. «Luchaba en broma con los soldados... y se comía sus cigarrillos.»
const Broma: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u + 0.2, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  const br = E("broma");
  const ci = E("cigarrillos");
  const lucha = f < ci ? Math.abs(Math.sin(f * 0.25)) : 0;
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <LineasVelocidad cx={540} cy={1000} t={f < ci ? (f - br) / 10 : -1} />
      <Oso x={380} y={1220} k={1.0} brazo={lucha} boca={f >= ci} ojos={f >= ci + 10 ? "cerrados" : "abiertos"} />
      <Muneco id="w4" x={p.x} y={p.y} escala={e} personaje={POLACO2} luz={LUZ_DIA} pose={{ cara: f >= ci ? "susto" : "feliz", arriba: lucha * 30, mira: -0.9, manoA: f >= ci ? { x: -140, y: -330 } : null, parpadeo: 5 }} voltear />
      <TextoEscena x={540} y={330} tam={90 * pop(f, br) + 1} color="#f2d040" giro={-3}>
        ¡a luchar!
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, ci)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡SE COMÍA LOS CIGARRILLOS!
      </Cartel>
    </>
  );
};

// 5. «En 1944, su unidad embarcaba hacia Italia, pero no se admitían animales.»
const Barco: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const an = E("animales");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <Muelle />
      <Ano x={540} y={330} s={pop(f, E("cuatro"))} texto="1944" />
      <TextoEscena x={540} y={500} tam={80 * pop(f, E("Italia")) + 1} giro={3}>
        rumbo a Italia
      </TextoEscena>
      <Oso x={540} y={1250} k={0.95} ojos={f >= an ? "abiertos" : "abiertos"} />
      <Cartel x={540} y={760} s={pop(f, an)} fondo="#ffffff" color={ROJO} tam={58} giro={-4}>
        PROHIBIDO ANIMALES
      </Cartel>
      <Impacto x={540} y={760} t={(f - an) / 8} tam={300} />
    </>
  );
};

// 6. «Así que lo alistaron como soldado raso, con su propia ración.»
const Alistado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const al = E("alistaron");
  const ra = E("ración");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} desenfoque={4} />
      <Muelle />
      <Oso x={540} y={1250} k={1.05} gorra={f >= al} brazo={f >= E("raso") ? 0.9 : 0} />
      <Impacto x={540} y={720} t={(f - al) / 8} tam={260} />
      <Cartel x={540} y={360} s={pop(f, E("raso"))} fondo={ROJO} color="#ffffff" tam={72} giro={-3}>
        SOLDADO RASO
      </Cartel>
      <TextoEscena x={540} y={540} tam={70 * pop(f, ra) + 1} color="#f2d040" giro={3}>
        + su ración
      </TextoEscena>
    </>
  );
};

// 7. «En la batalla de Montecassino, según sus compañeros, cargó cajas de munición para la artillería.»
const Cajas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5 + suave(g, 0, dur, lineal) * 0.03, y: 0.6, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(MO.u - 0.17, MO.v - 0.02, MO.d);
  const e = escalaMuneco(p, 0.3);
  const ca = E("cajas");
  const anda = f >= ca ? (f - ca) * 0.25 : undefined;
  return (
    <>
      <Fondo nombre="montana" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={88 * pop(f, E("Montecassino")) + 1} color="#f2d040" giro={-3}>
        Montecassino
      </TextoEscena>
      <TextoEscena x={540} y={480} tam={56 * pop(f, E("según")) + 1} giro={3}>
        según sus compañeros
      </TextoEscena>
      <Muneco id="w7" x={p.x} y={p.y} escala={e} personaje={POLACO} luz={LUZ_DIA} pose={{ cara: "susto", mira: 0.9, parpadeo: 2 }} />
      <Oso x={620 + (anda ?? 0) * 6} y={1230} k={1.0} gorra caja={f >= ca} />
    </>
  );
};

// 8. «Lo ascendieron a cabo, y su silueta se convirtió en el emblema de la compañía.»
const Cabo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const cb = E("cabo");
  const em = E("emblema");
  return (
    <>
      <Fondo nombre="montana" encuadre={enc} desenfoque={8} />
      <Cartel x={540} y={360} s={pop(f, cb)} fondo={ROJO} color="#ffffff" tam={96} giro={-3}>
        ¡CABO!
      </Cartel>
      <Emblema x={540} y={880} s={1.5 * pop(f, em)} />
      <Halo x={540} y={880} r={320 * pop(f, em) + 1} semilla={6} color="255,230,160" />
      <TextoEscena x={540} y={1200} tam={66 * pop(f, em) + 1} color="#f2d040" giro={2}>
        el emblema
      </TextoEscena>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano de un soldado polaco.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="w9" x={540} y={880 + 312 * escala} escala={escala} personaje={POLACO} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Al acabar la guerra, muchos no pudieron volver a una Polonia controlada por Stalin.»
const Volver: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(MO.u, MO.v, MO.d);
  const e = escalaMuneco(p, 0.32);
  const vo = E("volver");
  const st = E("Stalin");
  return (
    <>
      <Fondo nombre="montana" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(20,20,40,0.35)", opacity: suave(f, vo, vo + 15) }} />
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("Polonia")) + 1} color="#f2d040" giro={-3}>
        Polonia
      </TextoEscena>
      <Cartel x={540} y={510} s={pop(f, st)} fondo="#3a3e48" color="#ffffff" tam={50} giro={3}>
        BAJO EL CONTROL DE STALIN
      </Cartel>
      <Muneco id="w10" x={p.x} y={p.y} escala={e} personaje={POLACO2} luz={LUZ_DIA} pose={{ cara: f >= vo ? "triste" : "normal", parpadeo: 8 }} />
    </>
  );
};

// 11. «Se quedaron en Escocia, y Wojtek acabó en el zoo de Edimburgo.»
const Zoo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const ed = E("Edimburgo");
  return (
    <>
      <Fondo nombre="zoo" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("Escocia")) + 1} color="#f2d040" giro={-3}>
        Escocia
      </TextoEscena>
      <Cartel x={540} y={510} s={pop(f, ed)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ZOO DE EDIMBURGO · 1947
      </Cartel>
      <Oso x={540} y={1240} k={1.05} />
    </>
  );
};

// 12. «Sus compañeros iban a visitarlo y le hablaban en polaco.»
const Visitas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const vi = E("visitarlo");
  const po = E("polaco");
  return (
    <>
      <Fondo nombre="zoo" encuadre={enc} />
      <Oso x={720} y={1240} k={0.9} mira={-1} boca={f >= po} />
      <Muneco id="w12" x={300} y={1250} escala={0.95} personaje={VETERANO} luz={LUZ_DIA} pose={{ cara: "feliz", habla: f >= po, manoB: f >= vi ? { x: 150, y: -330 } : null, mira: 0.9, parpadeo: 6 }} />
      <Cartel x={540} y={360} s={pop(f, po)} fondo="#ffffff" color={TINTA} tam={64} giro={-3}>
        ¡Wojtek!
      </Cartel>
      <TextoEscena x={540} y={540} tam={66 * pop(f, po) + 1} color="#f2d040" giro={3}>
        en polaco
      </TextoEscena>
    </>
  );
};

// 13. «Vivió allí hasta 1963.»
const Hasta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.08 });
  return (
    <>
      <Fondo nombre="zoo" encuadre={enc} desenfoque={6} />
      <Oso x={540} y={1240} k={1.0} ojos="cerrados" />
      <TextoEscena x={540} y={380} tam={120 * pop(f, E("sesenta")) + 1} color="#f2d040" giro={-3}>
        1942 – 1963
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys132",
    fondos: ["campamento", "puerto", "montana", "zoo"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerCampo(false), empieza: null, entrada: "nada" },
      { C: Osezno, empieza: "En mil novecientos cuarenta y dos", entrada: "barrido" },
      { C: Nombre, empieza: "Lo llamaron", entrada: "barrido" },
      { C: Broma, empieza: "Luchaba", entrada: "fundido" },
      { C: Barco, empieza: "En mil novecientos cuarenta y cuatro", entrada: "barrido" },
      { C: Alistado, empieza: "Así que lo", entrada: "barrido" },
      { C: Cajas, empieza: "En la batalla", entrada: "barrido" },
      { C: Cabo, empieza: "Lo ascendieron", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Volver, empieza: "Al acabar", entrada: "barrido" },
      { C: Zoo, empieza: "Se quedaron", entrada: "barrido" },
      { C: Visitas, empieza: "Sus compañeros iban", entrada: "fundido" },
      { C: Hasta, empieza: "Vivió", entrada: "fundido" },
      { C: hacerCampo(true), empieza: "Así que la", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "osezno" },
      { archivo: "ding.wav", en: "Wojtek" },
      { archivo: "whoosh.wav", en: "broma" },
      { archivo: "pop.wav", en: "cigarrillos" },
      { archivo: "golpe.wav", en: "animales" },
      { archivo: "ding.wav", en: "raso" },
      { archivo: "whoosh.wav", en: "cajas" },
      { archivo: "ding.wav", en: "cabo" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "Edimburgo" },
      { archivo: "ding.wav", en: "sesenta" },
    ],
  },
  POLACO,
  { bucle: "Así que la" },
);
