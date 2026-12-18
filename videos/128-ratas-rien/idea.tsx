// Short 128 · Las ratas se ríen cuando les haces cosquillas (Panksepp; Ishiyama y Brecht, Science 2016).
// Fondos: laboratorio, mesa, alto (sala oscura). GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const CIENTIFICA: Personaje = { ropa: "#f4f4f4", ropaOscura: "#d6d6d6", botones: "#7a9ab8", sombrero: "ninguno", pelo: "#6a3a1a", moño: true, zapatos: "#2a2a2a", fijo: true };
const PANKSEPP: Personaje = { ropa: "#f4f4f4", ropaOscura: "#d6d6d6", botones: "#7a9ab8", sombrero: "ninguno", pelo: "#b8b8b8", bigote: "#b8b8b8", zapatos: "#2a2a2a", fijo: true };
const CIENTIFICO: Personaje = { ...PANKSEPP, pelo: "#2a1a10", bigote: null };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const LA = { u: 0.5, v: 0.92, d: 0.78 };
const ME = { u: 0.5, v: 0.94, d: 0.86 };

/** Rata de dibujo (patas en x,y; k = escala, ~260 px de largo con k=1; mira 1 = derecha). */
const Rata: React.FC<{ x: number; y: number; k: number; risa?: boolean; susto?: boolean; mira?: number; arriba?: number }> = ({ x, y, k, risa, susto, mira = 1, arriba = 0 }) => {
  const f = useCurrentFrame();
  const sacude = risa ? Math.sin(f * 1.6) * 3 : 0;
  return (
    <svg style={{ position: "absolute", left: x, top: y - arriba, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k * mira} ${k}) translate(0 ${sacude})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M -95 -45 C -170 -40 -190 ${-10 + Math.sin(f * 0.2) * 10} -230 ${-50 + Math.sin(f * 0.2) * 15}`} fill="none" stroke="#e8a0a8" strokeWidth={12} />
        <ellipse cx={-40} cy={-8} rx={22} ry={10} fill="#e8a0a8" />
        <ellipse cx={40} cy={-8} rx={22} ry={10} fill="#e8a0a8" />
        <ellipse cx={0} cy={-62} rx={100} ry={60} fill="#a8a8b0" />
        <ellipse cx={10} cy={-40} rx={60} ry={28} fill="#d8d8dc" strokeWidth={0} />
        <circle cx={62} cy={-138} r={26} fill="#e8a0a8" />
        <circle cx={100} cy={-132} r={24} fill="#e8a0a8" />
        <ellipse cx={95} cy={-95} rx={52} ry={44} fill="#a8a8b0" />
        <path d="M 130 -112 C 160 -100 165 -85 150 -78 L 125 -78 Z" fill="#a8a8b0" />
        <circle cx={156} cy={-86} r={9} fill="#e86a80" />
        {susto ? <circle cx={108} cy={-108} r={13} fill="#fff" /> : null}
        {risa ? <path d="M 96 -112 Q 106 -122 116 -112" fill="none" strokeWidth={6} /> : <circle cx={108} cy={-108} r={susto ? 5 : 8} fill={TINTA} strokeWidth={0} />}
        {risa ? <path d="M 112 -80 Q 128 -56 146 -76 Z" fill="#c2384a" strokeWidth={5} /> : <path d="M 120 -74 L 140 -74" fill="none" strokeWidth={5} />}
        <path d="M 150 -90 L 195 -100 M 150 -84 L 198 -84 M 150 -78 L 193 -68" fill="none" strokeWidth={3} />
      </g>
    </svg>
  );
};

/** Risitas ultrasónicas: ondas y «ji» que salen de x,y. */
const Risitas: React.FC<{ x: number; y: number; t: number; color?: string }> = ({ x, y, t, color = "#f2d040" }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    {t > 0 &&
      [0, 1, 2].map((i) => {
        const r = 30 + (((t * 60 + i * 40) % 120));
        return <path key={i} d={`M ${r * 0.5} ${-r} Q ${r} 0 ${r * 0.5} ${r}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={1 - r / 160} />;
      })}
  </svg>
);

/** Mano que hace cosquillas (centro en x,y). */
const Mano: React.FC<{ x: number; y: number; k: number; giro?: number }> = ({ x, y, k, giro = 0 }) => {
  const f = useCurrentFrame();
  const d = Math.sin(f * 0.9) * 10;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <rect x={-40} y={-10} width={80} height={110} rx={20} fill="#f4f4f4" />
        <ellipse cx={0} cy={-20} rx={55} ry={45} fill="#f2c9a0" />
        {[-36, -12, 12, 36].map((cx, i) => (
          <rect key={cx} x={cx - 10} y={-110 + (i % 2 ? d : -d)} width={20} height={70} rx={10} fill="#f2c9a0" />
        ))}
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

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 1 y 13. Gancho y bucle: la científica junto a la rata que se ríe, en el laboratorio.
const hacerLab = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(LA.u - 0.24, LA.v, LA.d);
    const e = escalaMuneco(p, 0.38);
    return (
      <>
        <Fondo nombre="laboratorio" encuadre={enc} />
        <Rata x={p.x + e * 250} y={p.y} k={e * 0.75} risa mira={-1} />
        <Risitas x={p.x + e * 200} y={p.y - e * 230} t={f / 30} />
        <Muneco id="r1" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 170, y: -110 + Math.sin(f * 0.9) * 15 }, mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Lo descubrió el neurocientífico Jaak Panksepp a finales de los años noventa.»
const Panksepp: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u + 0.12, LA.v, LA.d);
  const e = escalaMuneco(p, 0.38);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Cartel x={540} y={330} s={pop(f, E("Jaak"))} tam={70}>
        Jaak Panksepp
      </Cartel>
      <TextoEscena x={540} y={520} tam={110 * pop(f, E("noventa")) + 1} color="#f2d040" giro={3}>
        años 90
      </TextoEscena>
      <Muneco id="r2" x={p.x} y={p.y} escala={e} personaje={PANKSEPP} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoA: { x: -170, y: -380 }, mira: -0.5, parpadeo: 6 }} />
    </>
  );
};

// 3. «Al hacerles cosquillas, soltaban chirridos agudísimos, de unos cincuenta kilohercios.»
const Chirridos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.6, y: 0.62, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  const ch = E("chirridos");
  const ci = E("cincuenta");
  return (
    <>
      <Fondo nombre="mesa" encuadre={enc} desenfoque={6} />
      <Rata x={500} y={1180} k={2.4} risa={f >= ch} />
      <Mano x={420} y={1080} k={1.3} giro={150} />
      <Risitas x={820} y={880} t={f >= ch ? (f - ch) / 30 : 0} />
      <TextoEscena x={540} y={330} tam={110 * pop(f, ch) + 1} color="#f2d040" giro={-3}>
        ¡ji ji ji!
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={130 * pop(f, ci) + 1} color={ROJO} giro={3}>
        50 kHz
      </TextoEscena>
      <Impacto x={540} y={520} t={(f - ci) / 8} tam={260} />
    </>
  );
};

// 4. «Nosotros no podemos oírlos: hacen falta detectores de ultrasonidos.»
const Detector: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.15, LA.v, LA.d);
  const e = escalaMuneco(p, 0.38);
  const de = E("detectores");
  const onda = Array.from({ length: 40 }, (_, i) => `${i === 0 ? "M" : "L"} ${i * 9} ${Math.sin(i * 1.3 + f * 0.8) * 40 * suave(f, de, de + 10)}`).join(" ");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("oírlos")) + 1} giro={-3}>
        ¡no se oye!
      </TextoEscena>
      <div style={{ position: "absolute", left: 560, top: 470, width: 400, height: 260, background: "#2a3440", border: `8px solid ${TINTA}`, borderRadius: 20, transform: `scale(${pop(f, de) + 0.001})` }}>
        <svg style={{ position: "absolute", left: 20, top: 130 }} width={360} height={1} overflow="visible">
          <path d={onda} fill="none" stroke="#5aff8a" strokeWidth={6} />
        </svg>
      </div>
      <TextoEscena x={760} y={800} tam={60 * pop(f, E("ultrasonidos")) + 1} color="#5aff8a">
        ultrasonidos
      </TextoEscena>
      <Muneco id="r4" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: "triste", manoA: { x: -110, y: -330 }, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 5. «En dos mil dieciséis, en Berlín, dos científicos fueron más allá.»
const Berlin: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u, LA.v, LA.d);
  const e = escalaMuneco(p, 0.34);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={150 * pop(f, E("dieciséis")) + 1} color="#f2d040" giro={-3}>
        2016
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, E("Berlín"))} fondo={ROJO} color="#ffffff" tam={70} giro={3}>
        BERLÍN
      </Cartel>
      <Muneco id="r5a" x={p.x - e * 200} y={p.y} escala={e} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", mira: 0.6, parpadeo: 4 }} />
      <Muneco id="r5b" x={p.x + e * 200} y={p.y} escala={e} personaje={{ ...CIENTIFICO, pelo: "#6a4a2a", bigote: "#6a4a2a" }} luz={LUZ_INTERIOR} pose={{ cara: f >= E("allá") ? "feliz" : "normal", mira: -0.6, parpadeo: 11 }} />
    </>
  );
};

// 6. «Las ratas perseguían la mano que les hacía cosquillas, como pidiendo más.»
const Persigue: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.6, y: 0.62, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const pe = E("perseguían");
  const t = suave(f, pe, dur, lineal);
  const manoX = 300 + Math.sin(t * Math.PI * 2) * 250 + 200;
  const rataX = 300 + Math.sin(t * Math.PI * 2 - 0.6) * 250 + 40;
  return (
    <>
      <Fondo nombre="mesa" encuadre={enc} desenfoque={6} />
      <Mano x={manoX + 120} y={1020} k={1.1} giro={120} />
      <Rata x={rataX} y={1180} k={1.9} mira={Math.cos(t * Math.PI * 2 - 0.6) >= 0 ? 1 : -1} risa={f >= E("pidiendo")} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("mano")) + 1} color="#f2d040" giro={-3}>
        ¡persigue la mano!
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={100 * pop(f, E("pidiendo")) + 1} color={ROJO} giro={3}>
        ¡MÁS!
      </TextoEscena>
    </>
  );
};

// 7. «Y daban saltos de alegría en el aire.»
const Saltos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.55, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const sa = E("saltos");
  const salta = f >= sa ? Math.abs(Math.sin((f - sa) * 0.22)) * 260 : 0;
  return (
    <>
      <Fondo nombre="mesa" encuadre={enc} desenfoque={6} />
      <Rata x={480} y={1200} k={2.1} risa arriba={salta} />
      <Risitas x={800} y={1000 - salta} t={f / 30} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, sa) + 1} color="#f2d040" giro={-3}>
        ¡saltos de
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={110 * pop(f, E("alegría")) + 1} color={ROJO} giro={3}>
        alegría!
      </TextoEscena>
    </>
  );
};

// 8. «La zona con más cosquillas era la barriga, y la que menos, la cola.»
const Barriga: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.55, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ba = E("barriga");
  const co = E("cola");
  return (
    <>
      <Fondo nombre="mesa" encuadre={enc} desenfoque={8} />
      <Rata x={500} y={1150} k={2.6} risa={f >= ba && f < co} />
      <Flecha x={330} y={1230} largo={200 * pop(f, ba) + 1} giro={55} />
      <TextoEscena x={560} y={500} tam={100 * pop(f, ba) + 1} color={ROJO} giro={-3}>
        barriga ¡+++!
      </TextoEscena>
      <Flecha x={150} y={880} largo={160 * pop(f, co) + 1} giro={160} color="#9ab8ff" />
      <TextoEscena x={220} y={760} tam={70 * pop(f, co) + 1} color="#9ab8ff" giro={4}>
        cola: -
      </TextoEscena>
      <TextoEscena x={540} y={330} tam={70 * pop(f, E("zona")) + 1} giro={3}>
        zonas de cosquillas
      </TextoEscena>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano de la científica.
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
      <Muneco id="r9" x={540} y={880 + 312 * escala} escala={escala} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Si la rata está asustada, en un sitio alto y con mucha luz, deja de reírse.»
const Asustada: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const al = E("alto");
  const lu = E("luz");
  const sube = pop(f, al);
  const luz = suave(f, lu - 4, lu + 6);
  const tiembla = Math.sin(f * 2.4) * 3;
  return (
    <>
      <Fondo nombre="alto" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,10,0.45)" }} />
      <div style={{ position: "absolute", left: 470, top: 1250 - 420 * sube, width: 140, height: 420 * sube + 300, background: "#7a7f88", border: `8px solid ${TINTA}` }} />
      <div style={{ position: "absolute", left: 240, top: 0, width: 600, height: 1300, background: "linear-gradient(180deg, rgba(255,255,230,0.0), rgba(255,255,230,0.45))", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)", opacity: luz }} />
      <Halo x={540} y={120} r={160 * luz + 1} semilla={5} color="255,255,220" />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${tiembla}px)` }}>
        <Rata x={540} y={1250 - 420 * sube} k={1.3} susto />
      </div>
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("asustada")) + 1} color="#9ab8ff" giro={-3}>
        miedo...
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={80 * pop(f, E("reírse")) + 1} color={ROJO} giro={3}>
        ¡adiós risas!
      </TextoEscena>
    </>
  );
};

// 11. «Y su cerebro tiene un punto de la risa: al activarlo con electricidad, se ríe sola, sin que nadie la toque.»
const Cerebro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const pu = E("punto");
  const el = E("electricidad");
  const ri = E("ríe");
  const chispa = f >= el && (f - el) % 8 < 4;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <svg style={{ position: "absolute", left: 540, top: 560, overflow: "visible" }} width={1} height={1}>
        <g transform={`scale(${pop(f, E("cerebro")) + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
          <path d="M -190 20 C -220 -90 -120 -170 -20 -150 C 60 -200 190 -140 190 -40 C 230 40 150 120 60 100 C 0 140 -120 130 -150 80 C -200 80 -200 50 -190 20 Z" fill="#f2b0c0" />
          <path d="M -120 -60 C -80 -90 -40 -40 0 -80 M 20 -20 C 60 -60 100 0 140 -40 M -100 40 C -60 10 -20 60 20 30" fill="none" strokeWidth={6} />
          <circle cx={40} cy={-60} r={22 * suave(f, pu - 4, pu + 6) + 0.1} fill="#f2d040" />
        </g>
        {chispa && <path d="M 40 -280 L 10 -170 L 60 -170 L 30 -70" fill="none" stroke="#f2d040" strokeWidth={14} strokeLinejoin="round" />}
      </svg>
      <Rata x={560} y={1220} k={1.6} risa={f >= ri} />
      <Risitas x={820} y={1060} t={f >= ri ? (f - ri) / 30 : 0} />
      <TextoEscena x={540} y={300} tam={80 * pop(f, E("risa")) + 1} color="#f2d040" giro={-3}>
        punto de la risa
      </TextoEscena>
      <Cartel x={540} y={860} s={pop(f, E("toque"))} fondo={ROJO} color="#ffffff" tam={54} giro={3}>
        ¡SIN TOCARLA!
      </Cartel>
    </>
  );
};

// 12. «Las que más se ríen son las que más juegan, y prefieren estar con otras ratas risueñas.»
const Juegan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.55, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const ju = E("juegan");
  const ri = E("risueñas");
  return (
    <>
      <Fondo nombre="mesa" encuadre={enc} desenfoque={6} />
      <Rata x={300} y={1200} k={1.4} risa arriba={f >= ju ? Math.abs(Math.sin((f - ju) * 0.25)) * 120 : 0} />
      <Rata x={800} y={1200} k={1.4} risa mira={-1} arriba={f >= ju ? Math.abs(Math.sin((f - ju) * 0.25 + 1.5)) * 120 : 0} />
      <Rata x={560} y={1250} k={1.2 * pop(f, ri)} risa />
      <TextoEscena x={540} y={330} tam={100 * pop(f, ju) + 1} color="#f2d040" giro={-3}>
        ¡a jugar!
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={80 * pop(f, ri) + 1} color={ROJO} giro={3}>
        amigas risueñas
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys128",
    fondos: ["laboratorio", "mesa", "alto"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerLab(false), empieza: null, entrada: "nada" },
      { C: Panksepp, empieza: "Lo descubrió", entrada: "barrido" },
      { C: Chirridos, empieza: "Al hacerles", entrada: "barrido" },
      { C: Detector, empieza: "Nosotros", entrada: "fundido" },
      { C: Berlin, empieza: "En dos mil", entrada: "barrido" },
      { C: Persigue, empieza: "Las ratas", vez: 1, entrada: "barrido" },
      { C: Saltos, empieza: "Y daban", entrada: "fundido" },
      { C: Barriga, empieza: "La zona", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Asustada, empieza: "Si la rata", entrada: "fundido" },
      { C: Cerebro, empieza: "Y su cerebro", entrada: "barrido" },
      { C: Juegan, empieza: "Las que más", entrada: "fundido" },
      { C: hacerLab(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "chirridos" },
      { archivo: "ding.wav", en: "cincuenta" },
      { archivo: "golpe.wav", en: "Berlín" },
      { archivo: "whoosh.wav", en: "perseguían" },
      { archivo: "pop.wav", en: "saltos" },
      { archivo: "ding.wav", en: "barriga" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "alto" },
      { archivo: "impacto.wav", en: "electricidad" },
      { archivo: "aplausos.wav", en: "juegan", vol: 0.4, corta: 45 },
    ],
  },
  CIENTIFICA,
  { bucle: "la próxima" },
);
