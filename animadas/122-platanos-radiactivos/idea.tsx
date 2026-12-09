// Short 122 · Los plátanos son radiactivos (potasio-40) y tú también. Fondos: mercado, puerto, laboratorio, dormitorio.
// Guion: animadas/122-platanos-radiactivos/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const FRUTERO: Personaje = { ropa: "#3a8a4a", ropaOscura: "#2c6c3a", botones: null, delantal: "#f2d040", sombrero: "gorra", colorSombrero: "#c8401a", pelo: "#3a2418", bigote: "#3a2418", zapatos: "#2a1a10" };
const ADUANERO: Personaje = { ropa: "#2a3a5a", ropaOscura: "#1e2c46", botones: "#e8c04a", sombrero: "gorra", colorSombrero: "#1e2c46", pelo: "#111111", zapatos: "#1a1a1a", fijo: true };
const CIENTIFICO: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d6d6d6", botones: "#8aa0b8", sombrero: "ninguno", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#2a2a2a" };
const PAREJA: Personaje = { ropa: "#8a5ab8", ropaOscura: "#6e4696", botones: null, sombrero: "ninguno", pelo: "#c9a46a", moño: true, zapatos: "#3a2a20" };
const VERDE = "#7bff5a";
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad) medido en los mapas de profundidad.
const ME = { u: 0.45, v: 0.93, d: 0.66 };
const PU = { u: 0.45, v: 0.93, d: 0.82 };
const LA = { u: 0.5, v: 0.93, d: 0.82 };

/** Plátano dibujado (centro x,y). */
const Platano: React.FC<{ x: number; y: number; k: number; giro?: number; brillo?: number }> = ({ x, y, k, giro = 0, brillo = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      {brillo > 0 && <path d="M -120 -20 C -80 80 80 80 120 -20 C 80 30 -80 30 -120 -20 Z" fill="none" stroke={VERDE} strokeWidth={30} opacity={brillo * 0.6} />}
      <path d="M -120 -20 C -80 80 80 80 120 -20 C 80 30 -80 30 -120 -20 Z" fill="#f6d33a" />
      <path d="M -110 -10 C -60 50 60 50 110 -10" fill="none" stroke="#c8a020" strokeWidth={5} />
      <path d="M 120 -20 L 135 -45 L 145 -38 L 128 -12 Z" fill="#6a4a1a" />
      <circle cx={-120} cy={-20} r={7} fill="#3a2a10" />
    </g>
  </svg>
);

/** Símbolo de radiactividad (centro x,y, radio r). */
const Trebol: React.FC<{ x: number; y: number; r: number; giro?: number }> = ({ x, y, r, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro})`} stroke={TINTA} strokeWidth={Math.max(3, r * 0.05)}>
      <circle r={r} fill="#f6d33a" />
      {[0, 120, 240].map((a) => {
        const p = (ang: number, rr: number) => `${Math.cos(((ang - 90) * Math.PI) / 180) * rr} ${Math.sin(((ang - 90) * Math.PI) / 180) * rr}`;
        return <path key={a} d={`M ${p(a - 30, r * 0.25)} L ${p(a - 30, r * 0.85)} A ${r * 0.85} ${r * 0.85} 0 0 1 ${p(a + 30, r * 0.85)} L ${p(a + 30, r * 0.25)} A ${r * 0.25} ${r * 0.25} 0 0 0 ${p(a - 30, r * 0.25)} Z`} fill={TINTA} />;
      })}
      <circle r={r * 0.16} fill={TINTA} />
    </g>
  </svg>
);

/** Chispas verdes que salen de (x,y): desintegraciones. */
const Chispas: React.FC<{ x: number; y: number; f: number; desde: number; n?: number; lejos?: number }> = ({ x, y, f, desde, n = 10, lejos = 380 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const t = ((f - desde + i * 7) % 30) / 30;
      if (f < desde) return null;
      const a = i * 2.39;
      return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * lejos * t - 10, top: y + Math.sin(a) * lejos * t - 10, width: 20, height: 20, borderRadius: 10, background: VERDE, border: `4px solid ${TINTA}`, opacity: 1 - t }} />;
    })}
  </>
);

/** Camión cargado de plátanos (ruedas en x,y). */
const Camion: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <rect x={-260} y={-260} width={340} height={200} fill="#e8e2d0" />
      <path d="M 80 -200 L 170 -200 L 220 -130 L 220 -60 L 80 -60 Z" fill="#c8401a" />
      <path d="M 100 -185 L 160 -185 L 195 -135 L 100 -135 Z" fill="#9ad0f0" />
      {[-220, -150, -80, -10].map((bx) => (
        <path key={bx} d={`M ${bx} -230 C ${bx + 10} -190 ${bx + 50} -190 ${bx + 60} -230`} fill="#f6d33a" strokeWidth={5} />
      ))}
      <circle cx={-180} cy={-50} r={45} fill="#2a2a2a" />
      <circle cx={150} cy={-50} r={45} fill="#2a2a2a" />
    </g>
  </svg>
);

/** Avión dibujado (centro x,y). */
const Avion: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k}) rotate(-12)`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -220 0 C -220 -40 180 -40 230 0 C 180 40 -220 40 -220 0 Z" fill="#f2f2f2" />
      <path d="M -20 0 L -90 -140 L -40 -140 L 60 0 Z" fill="#c8d4e0" />
      <path d="M -20 10 L -90 120 L -40 120 L 60 10 Z" fill="#c8d4e0" />
      <path d="M -200 -10 L -240 -90 L -200 -90 L -160 -15 Z" fill="#e5141e" />
      {[-120, -80, -40, 0, 40, 80].map((wx) => (
        <circle key={wx} cx={wx} cy={-8} r={9} fill="#9ad0f0" strokeWidth={4} />
      ))}
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: el frutero en el mercado con un plátano en la mano.
const hacerMercado = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(ME.u - 0.05, ME.v, ME.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="mercado" encuadre={enc} />
        <Muneco id="p1" x={p.x} y={p.y} escala={e} personaje={FRUTERO} luz={LUZ_DIA} pose={{ cara: "susto", manoB: { x: 170, y: -330 }, mira: 0.7, parpadeo: 12 }} />
        <Platano x={p.x + e * 200} y={p.y - e * 360} k={e * 0.8} giro={-30} brillo={0.6 + Math.sin(f * 0.3) * 0.4} />
      </>
    );
  };
  return Inicio;
};

// 2. «Llevan mucho potasio, y una pequeña parte es radiactiva: el potasio cuarenta.»
const Potasio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ra = E("radiactiva");
  return (
    <>
      <Fondo nombre="mercado" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={360} tam={110 * pop(f, E("potasio")) + 1} color="#f2d040" giro={-3}>
        potasio
      </TextoEscena>
      <Platano x={540} y={800} k={2.2 * pop(f, E("Llevan")) + 0.001} brillo={suave(f, ra, ra + 10)} />
      <Trebol x={540} y={1080} r={110 * pop(f, ra) + 1} giro={f * 2} />
      <TextoEscena x={540} y={540} tam={120 * pop(f, E("cuarenta")) + 1} color={ROJO} giro={3}>
        potasio-40
      </TextoEscena>
    </>
  );
};

// 3. «Cada plátano emite unas quince desintegraciones por segundo.»
const Quince: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const em = E("emite");
  return (
    <>
      <Fondo nombre="mercado" encuadre={enc} desenfoque={12} />
      <Chispas x={540} y={900} f={f} desde={em} n={15} />
      <Platano x={540} y={900} k={2.4} brillo={0.6 + Math.sin(f * 0.4) * 0.4} />
      <TextoEscena x={540} y={360} tam={170 * pop(f, E("quince")) + 1} color={ROJO} giro={-4}>
        15
      </TextoEscena>
      <TextoEscena x={540} y={530} tam={70 * pop(f, E("segundo")) + 1}>por segundo</TextoEscena>
    </>
  );
};

// 4. «Hasta existe una unidad en broma: la dosis equivalente de un plátano.»
const Unidad: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.12, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const d = E("dosis");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("broma")) + 1} color="#f2d040" giro={-3}>
        unidad en broma
      </TextoEscena>
      <div style={{ position: "absolute", left: 540, top: 560, transform: `translate(-50%,-50%) rotate(-3deg) scale(${pop(f, d) + 0.001})`, background: "#f6ecd0", border: `8px solid ${TINTA}`, borderRadius: 16, padding: "18px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 46, color: TINTA, textAlign: "center", lineHeight: 1.2 }}>
        1 DOSIS PLÁTANO
        <div style={{ fontSize: 34, color: ROJO }}>≈ 0,1 microsieverts</div>
      </div>
      <Muneco id="p4" x={p.x} y={p.y} escala={e} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -330 }, mira: 0.7, parpadeo: 4 }} />
      <Platano x={p.x + e * 200} y={p.y - e * 360} k={e * 0.8} giro={-30} brillo={0.5} />
    </>
  );
};

// 5. «Y un camión lleno de plátanos puede hacer saltar los detectores de radiación de un puerto.»
const Detector: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const c = E("camión");
  const s = E("saltar");
  const avanza = suave(f, c, s, Easing.out(Easing.cubic));
  const alarma = f >= s && f % 12 < 6;
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      {f >= s && <div style={{ position: "absolute", inset: 0, background: `rgba(229,20,30,${alarma ? 0.28 : 0.08})` }} />}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <g stroke={TINTA} strokeWidth={8}>
          <rect x={200} y={760} width={60} height={560} fill="#9aa0a8" />
          <rect x={820} y={760} width={60} height={560} fill="#9aa0a8" />
          <rect x={180} y={720} width={720} height={60} fill="#9aa0a8" />
          <circle cx={540} cy={680} r={40} fill={alarma ? ROJO : "#5a1a1a"} />
        </g>
      </svg>
      <Camion x={-300 + avanza * 820} y={1300} k={1.4} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("detectores")) + 1} giro={-3}>
        detector
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={120 * pop(f, s) + 1} color={ROJO} giro={3}>
        ¡ALARMA!
      </TextoEscena>
    </>
  );
};

// 6. «Los aduaneros buscan contrabando nuclear... y se encuentran fruta.»
const Aduanero: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u - 0.12, PU.v, PU.d);
  const e = escalaMuneco(p, 0.3);
  const n = E("nuclear");
  const fr = E("fruta");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={60 * pop(f, n) + 1} color={ROJO} giro={-3}>
        ¿contrabando nuclear?
      </TextoEscena>
      <TextoEscena x={600} y={490} tam={110 * pop(f, fr) + 1} color="#f2d040" giro={3}>
        ¡fruta!
      </TextoEscena>
      {f >= fr && <Platano x={p.x + e * 260} y={p.y - e * 380} k={e * 0.9 * pop(f, fr)} giro={-20} />}
      <Muneco id="p6" x={p.x} y={p.y} escala={e} personaje={ADUANERO} luz={LUZ_DIA} pose={{ cara: f >= fr ? "susto" : "enfadado", manoB: { x: 170, y: -330 }, salto: f >= fr ? Math.max(0, 1 - (f - fr) / 6) : 0, mira: 0.7, parpadeo: 6 }} />
    </>
  );
};

// 7. «Tranquilo: un solo vuelo en avión te da más radiación que cientos de plátanos.»
const Vuelo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.35, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const v = E("vuelo");
  const c = E("cientos");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} desenfoque={6} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("Tranquilo")) + 1} color="#7bc043" giro={-3}>
        tranquilo
      </TextoEscena>
      <Avion x={-200 + suave(f, v, dur, lineal) * 1400} y={650} k={1.3} />
      <TextoEscena x={540} y={1000} tam={90 * pop(f, c) + 1} color="#f2d040" giro={3}>
        más que cientos de
      </TextoEscena>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Platano key={i} x={200 + i * 136} y={1160} k={0.5 * pop(f, c + i * 2) + 0.001} giro={i * 20} />
      ))}
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano del frutero.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="mercado" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="p8" x={540} y={880 + 312 * escala} escala={escala} personaje={FRUTERO} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9. «Comerte un plátano no te hace más radiactivo: tu cuerpo expulsa el potasio que le sobra.»
const Expulsa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.1, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const ex = E("expulsa");
  const sale = suave(f, ex, ex + 30, lineal);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={58 * pop(f, E("radiactivo")) + 1} color="#7bc043" giro={-3}>
        no te hace más radiactivo
      </TextoEscena>
      <Muneco id="p9" x={p.x} y={p.y} escala={e} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: f < ex ? "feliz" : "chulo", manoB: f < ex ? { x: 60, y: -480 } : null, mira: 0.6, parpadeo: 5, habla: f < ex }} />
      {f < ex && <Platano x={p.x + e * 110} y={p.y - e * 520} k={e * 0.6} giro={-60} />}
      {f >= ex && (
        <TextoEscena x={p.x + e * 150 + sale * 300} y={p.y - e * 400 - sale * 100} tam={70} color="#f2d040" opacidad={1 - sale * 0.6}>
          K
        </TextoEscena>
      )}
      <TextoEscena x={600} y={490} tam={90 * pop(f, E("sobra")) + 1} color="#f2d040" giro={3}>
        ¡fuera lo que sobra!
      </TextoEscena>
    </>
  );
};

// 10. «Porque tú ya lo eres.»
const Tu: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const er = E("eres");
  const escala = 2.2;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={9} />
      <Halo x={540} y={880} r={420 * suave(f, er - 6, er + 6) + 1} semilla={5} color="120,255,90" />
      <Muneco id="p10" x={540} y={880 + 312 * escala} escala={escala} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: f >= er ? "susto" : "normal", parpadeo: 3 }} />
      <TextoEscena x={540} y={330} tam={150 * pop(f, E("Porque tú")) + 1} color={ROJO} giro={-4}>
        ¡TÚ!
      </TextoEscena>
    </>
  );
};

// 11. «Dentro de ti siempre hay potasio cuarenta.»
const Dentro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.05, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const d = E("Dentro");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Muneco id="p11" x={p.x} y={p.y} escala={e} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: "susto", manoA: { x: -60, y: -200 }, manoB: { x: 60, y: -200 }, parpadeo: 7 }} />
      <Chispas x={p.x} y={p.y - e * 250} f={f} desde={d} n={12} lejos={e * 500} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("siempre")) + 1} color="#f2d040" giro={-3}>
        siempre
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={110 * pop(f, E("cuarenta", 1)) + 1} color={ROJO} giro={3}>
        potasio-40
      </TextoEscena>
    </>
  );
};

// 12. «Unas cinco mil desintegraciones cada segundo, durante toda tu vida.»
const CincoMil: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const c = E("cinco");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={12} />
      <Chispas x={540} y={850} f={f} desde={c} n={30} lejos={520} />
      <TextoEscena x={540} y={800} tam={190 * pop(f, c) + 1} color={ROJO} giro={-4}>
        5.000
      </TextoEscena>
      <Impacto x={540} y={800} t={(f - c) / 8} tam={360} />
      <TextoEscena x={540} y={980} tam={80 * pop(f, E("cada segundo")) + 1}>por segundo</TextoEscena>
      <TextoEscena x={540} y={1150} tam={90 * pop(f, E("vida")) + 1} color="#f2d040" giro={3}>
        toda tu vida
      </TextoEscena>
    </>
  );
};

// 13. «Eres más radiactivo que cualquier plátano.»
const Balanza: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.12, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const cu = E("cualquier");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Halo x={p.x} y={p.y - e * 300} r={e * 600 * suave(f, cu - 10, cu) + 1} semilla={6} color="120,255,90" />
      <Muneco id="p13" x={p.x} y={p.y} escala={e} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -330 }, mira: 0.7, parpadeo: 2 }} />
      <Platano x={p.x + e * 300} y={p.y - e * 330} k={e * 0.6} giro={-30} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("radiactivo", 1)) + 1} color={ROJO} giro={-3}>
        TÚ &gt; plátano
      </TextoEscena>
    </>
  );
};

// 14. «Y si duermes con alguien, también recibes un poquito de su radiación.»
const Cama: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const po = E("poquito");
  return (
    <>
      <Fondo nombre="dormitorio" encuadre={enc} desenfoque={3} />
      <Muneco id="p14a" x={390} y={1560} escala={1.4} personaje={CIENTIFICO} luz={LUZ_NOCHE} pose={{ cara: "dormido", parpadeo: 0 }} />
      <Muneco id="p14b" x={690} y={1560} escala={1.4} personaje={PAREJA} luz={LUZ_NOCHE} pose={{ cara: "dormido", parpadeo: 0 }} voltear />
      <div style={{ position: "absolute", left: 150, top: 1180, width: 780, height: 360, background: "#4a6ab8", border: `8px solid ${TINTA}`, borderRadius: 40 }} />
      <Chispas x={540} y={900} f={f} desde={po - 6} n={6} lejos={160} />
      <TextoEscena x={540} y={330} tam={62 * pop(f, E("duermes")) + 1} giro={-3}>
        si duermes con alguien...
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={100 * pop(f, po) + 1} color="#7bc043" giro={3}>
        ¡un poquito!
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys122",
    fondos: ["mercado", "puerto", "laboratorio", "dormitorio"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerMercado(false), empieza: null, entrada: "nada" },
      { C: Potasio, empieza: "Llevan", entrada: "barrido" },
      { C: Quince, empieza: "Cada plátano", entrada: "fundido" },
      { C: Unidad, empieza: "Hasta existe", entrada: "barrido" },
      { C: Detector, empieza: "Y un camión", entrada: "barrido" },
      { C: Aduanero, empieza: "Los aduaneros", entrada: "fundido" },
      { C: Vuelo, empieza: "Tranquilo", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Expulsa, empieza: "Comerte", entrada: "barrido" },
      { C: Tu, empieza: "Porque tú", entrada: "fundido" },
      { C: Dentro, empieza: "Dentro de ti", entrada: "barrido" },
      { C: CincoMil, empieza: "Unas cinco", entrada: "fundido" },
      { C: Balanza, empieza: "Eres más", entrada: "barrido" },
      { C: Cama, empieza: "Y si duermes", entrada: "fundido" },
      { C: hacerMercado(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "potasio" },
      { archivo: "impacto.wav", en: "cuarenta" },
      { archivo: "tictac.wav", en: "quince", vol: 0.6, corta: 40 },
      { archivo: "ding.wav", en: "dosis" },
      { archivo: "despertador.wav", en: "saltar", vol: 0.4, corta: 45 },
      { archivo: "golpe.wav", en: "fruta" },
      { archivo: "whoosh.wav", en: "vuelo" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "expulsa" },
      { archivo: "impacto.wav", en: "eres" },
      { archivo: "impacto.wav", en: "cinco" },
      { archivo: "ding.wav", en: "cualquier" },
      { archivo: "pop.wav", en: "poquito" },
    ],
  },
  FRUTERO,
  { bucle: "Así que" },
);
