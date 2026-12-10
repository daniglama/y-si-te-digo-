// Short 125 · El mecanismo de Anticitera, el «ordenador» griego. Fondos: museo, barco, naufragio, taller.
// Guion: animadas/125-anticitera/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const GUIA: Personaje = { ropa: "#3a5a8a", ropaOscura: "#2c466e", botones: "#e8c04a", sombrero: "ninguno", pelo: "#2a1a10", bigote: "#2a1a10", zapatos: "#1a1a1a" };
const BUZO: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d6d6d6", botones: null, rayas: "#2a5a9a", sombrero: "gorro", colorSombrero: "#2a5a9a", pelo: "#1a1a1a", bigote: "#1a1a1a", zapatos: "#5a3a20" };
const GRIEGO: Personaje = { ropa: "#f2ead8", ropaOscura: "#d8ccb0", botones: null, sombrero: "ninguno", pelo: "#8a8a8a", bigote: "#8a8a8a", vestido: "#f2ead8", bufanda: "#b84a3a", zapatos: "#8a5a2a" };
const BRONCE = "#c08a3a";
const VERDIN = "#5f9a7a";
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const MU = { u: 0.5, v: 0.92, d: 0.8 };
const BA = { u: 0.5, v: 0.92, d: 0.8 };
const TA = { u: 0.5, v: 0.92, d: 0.8 };

/** Rueda dentada (centro x,y, radio r, dientes n, giro en grados). */
const Rueda: React.FC<{ x: number; y: number; r: number; n: number; giro: number; color?: string }> = ({ x, y, r, n, giro, color = BRONCE }) => {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r * 0.86;
    const a2 = a + Math.PI / (n * 2);
    pts.push(`${Math.cos(a) * rr},${Math.sin(a) * rr}`, `${Math.cos(a2) * rr},${Math.sin(a2) * rr}`);
  }
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro})`} stroke={TINTA} strokeWidth={Math.max(3, r * 0.05)} strokeLinejoin="round">
        <polygon points={pts.join(" ")} fill={color} />
        <circle r={r * 0.62} fill="none" />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos((i * Math.PI) / 2) * r * 0.62} y2={Math.sin((i * Math.PI) / 2) * r * 0.62} />
        ))}
        <circle r={r * 0.14} fill="#7a5a2a" />
      </g>
    </svg>
  );
};

/** El mecanismo: caja de bronce con esfera y engranajes (centro x,y; ancho 320·k). */
const Mecanismo: React.FC<{ x: number; y: number; k: number; f: number; corroido?: number; manivela?: number }> = ({ x, y, k, f, corroido = 0, manivela = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y }}>
    <div style={{ position: "absolute", left: -160 * k, top: -200 * k, width: 320 * k, height: 400 * k, background: corroido > 0.5 ? VERDIN : "#8a5a2a", border: `${8}px solid ${TINTA}`, borderRadius: 14 * k }} />
    {corroido < 0.5 && (
      <>
        <Rueda x={0} y={-40 * k} r={120 * k} n={40} giro={f * 1.2 + manivela * 360} />
        <Rueda x={-90 * k} y={110 * k} r={50 * k} n={16} giro={-f * 3 - manivela * 900} />
        <Rueda x={90 * k} y={120 * k} r={40 * k} n={12} giro={-f * 3.6 - manivela * 1100} />
        <svg style={{ position: "absolute", left: 0, top: -40 * k, overflow: "visible" }} width={1} height={1}>
          <line x1={0} y1={0} x2={Math.cos(f * 0.05 + manivela * 6) * 100 * k} y2={Math.sin(f * 0.05 + manivela * 6) * 100 * k} stroke={ROJO} strokeWidth={8 * k + 2} strokeLinecap="round" />
          <circle r={14 * k} fill="#f2d040" stroke={TINTA} strokeWidth={4} />
        </svg>
        {/* manivela en el lado derecho */}
        <svg style={{ position: "absolute", left: 160 * k, top: 0, overflow: "visible" }} width={1} height={1}>
          <g transform={`rotate(${manivela * 720})`} stroke={TINTA} strokeWidth={6}>
            <line x1={0} y1={0} x2={0} y2={-70 * k} strokeWidth={14 * k + 3} />
            <circle cx={0} cy={-70 * k} r={16 * k} fill="#7a5a2a" />
            <circle r={14 * k} fill={BRONCE} />
          </g>
        </svg>
      </>
    )}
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

/** Vitrina de museo (base en x,y). */
const Vitrina: React.FC<{ x: number; y: number; e: number; f: number }> = ({ x, y, e, f }) => (
  <>
    <div style={{ position: "absolute", left: x - e * 150, top: y - e * 260, width: e * 300, height: e * 260, background: "#7a5a3a", border: `8px solid ${TINTA}` }} />
    <div style={{ position: "absolute", left: x - e * 170, top: y - e * 600, width: e * 340, height: e * 340, background: "rgba(200,230,255,0.25)", border: `8px solid ${TINTA}` }} />
    <Halo x={x} y={y - e * 430} r={e * 170} semilla={2} color="255,210,140" />
    <Mecanismo x={x} y={y - e * 430} k={e * 0.62} f={f} />
  </>
);

// 1 y 14. Gancho y bucle: el guía del museo junto a la vitrina.
const hacerMuseo = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(MU.u - 0.15, MU.v, MU.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="museo" encuadre={enc} />
        <Vitrina x={p.x + e * 360} y={p.y} e={e} f={f} />
        <Muneco id="p1" x={p.x} y={p.y} escala={e} personaje={GUIA} luz={LUZ_INTERIOR} pose={{ cara: "susto", manoB: { x: 180, y: -330 }, mira: 0.8, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En mil novecientos uno, unos buceadores sacaron de un naufragio un bloque de bronce corroído.»
const Buzos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BA.u - 0.05, BA.v, BA.d);
  const e = escalaMuneco(p, 0.3);
  const bl = E("bloque");
  return (
    <>
      <Fondo nombre="barco" encuadre={enc} />
      <Muneco id="p2" x={p.x} y={p.y} escala={e} personaje={BUZO} luz={LUZ_DIA} pose={{ cara: f >= bl ? "susto" : "normal", manoA: { x: -60, y: -420 }, manoB: { x: 60, y: -420 }, gota: 0.6, parpadeo: 3 }} />
      {f >= bl - 10 && <div style={{ position: "absolute", left: p.x - e * 110, top: p.y - e * 620, width: e * 220, height: e * 170, background: VERDIN, border: `8px solid ${TINTA}`, borderRadius: e * 50, transform: `scale(${pop(f, bl - 10)})` }} />}
      <TextoEscena x={540} y={330} tam={140 * pop(f, E("novecientos")) + 1} color="#f2d040" giro={-3}>
        1901
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={70 * pop(f, E("naufragio")) + 1} giro={3}>
        un naufragio
      </TextoEscena>
    </>
  );
};

// 3. «Parecía una piedra, pero escondía engranajes: más de treinta ruedas dentadas de bronce.»
const Engranajes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const es = E("escondía");
  const abre = suave(f, es, es + 14, Easing.out(Easing.cubic));
  const tr = E("treinta");
  return (
    <>
      <Fondo nombre="naufragio" encuadre={enc} desenfoque={10} />
      {[
        [540, 900, 200, 44],
        [360, 760, 110, 24],
        [720, 760, 120, 26],
        [380, 1100, 90, 20],
        [700, 1110, 100, 22],
      ].map(([x, y, r, n], i) => (
        <Rueda key={i} x={x} y={y} r={r * pop(f, es + i * 3) + 0.001} n={n} giro={(i % 2 ? -1 : 1) * f * (200 / r)} />
      ))}
      {/* la «piedra» se abre en dos */}
      {abre < 1 && (
        <>
          <div style={{ position: "absolute", left: 540 - 300 - abre * 400, top: 650, width: 300, height: 560, background: VERDIN, border: `8px solid ${TINTA}`, borderRadius: "60px 0 0 80px" }} />
          <div style={{ position: "absolute", left: 540 + abre * 400, top: 650, width: 300, height: 560, background: VERDIN, border: `8px solid ${TINTA}`, borderRadius: "0 70px 90px 0" }} />
        </>
      )}
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("piedra")) + 1} giro={-3}>
        ¿una piedra?
      </TextoEscena>
      <TextoEscena x={540} y={1380} tam={120 * pop(f, tr) + 1} color={ROJO} giro={3}>
        +30 ruedas
      </TextoEscena>
    </>
  );
};

// 4. «Es el mecanismo de Anticitera, de hace más de dos mil años, y cabía en una caja de zapatos.»
const Nombre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(TA.u - 0.15, TA.v, TA.d);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      <Muneco id="p4" x={p.x} y={p.y} escala={e} personaje={GRIEGO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 190, y: -300 }, mira: 0.8, parpadeo: 5 }} />
      <Mecanismo x={p.x + e * 330} y={p.y - e * 300} k={e * 0.7 * pop(f, E("mecanismo")) + 0.001} f={f} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("Anticitera")) + 1} color="#f2d040" giro={-3}>
        Anticitera
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={80 * pop(f, E("dos mil")) + 1} color={ROJO} giro={3}>
        +2.000 años
      </TextoEscena>
      <TextoEscena x={540} y={630} tam={64 * pop(f, E("zapatos")) + 1} giro={-2}>
        caja de zapatos
      </TextoEscena>
    </>
  );
};

// 5. «Girabas una manivela y el tiempo avanzaba en sus esferas.»
const Manivela: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const ma = E("manivela");
  const gira = suave(f, ma, dur, lineal) * 1.5;
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} desenfoque={12} />
      <Mecanismo x={540} y={950} k={2} f={0} manivela={gira} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, ma) + 1} color="#f2d040" giro={-3}>
        manivela
      </TextoEscena>
      <TextoEscena x={540} y={1500} tam={80 * pop(f, E("tiempo")) + 1} color={ROJO} giro={3}>
        ¡el tiempo avanza!
      </TextoEscena>
    </>
  );
};

// 6. «Mostraba las fases de la Luna y la posición del Sol y de los planetas.»
const Cielo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const lu = E("Luna");
  const so = E("Sol");
  const pl = E("planetas");
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} desenfoque={14} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,14,40,0.55)" }} />
      <svg style={{ position: "absolute", left: 540, top: 900, overflow: "visible" }} width={1} height={1}>
        <g stroke={TINTA} strokeWidth={7}>
          {[200, 300, 400].map((r, i) => (
            <circle key={r} r={r * pop(f, pl) + 1} fill="none" stroke="#f2d040" strokeWidth={4} strokeDasharray="14 14" opacity={0.8} />
          ))}
          <circle r={110 * pop(f, so) + 1} fill="#ffb830" />
          {[200, 300, 400].map((r, i) => {
            const a = f * (0.05 - i * 0.012) + i * 2;
            return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={(34 - i * 4) * pop(f, pl + i * 4)} fill={["#e08a5a", "#8ac0f0", "#d8c070"][i]} />;
          })}
        </g>
      </svg>
      {/* fases de la Luna */}
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} style={{ position: "absolute", left: 180 + i * 180, top: 1500, overflow: "visible" }} width={1} height={1}>
          <g transform={`scale(${pop(f, lu + i * 3) + 0.001})`} stroke={TINTA} strokeWidth={6}>
            <circle r={60} fill="#2a2a40" />
            <path d={`M 0 -60 A 60 60 0 0 1 0 60 A ${Math.abs(60 - i * 30)} 60 0 0 ${i < 2 ? 0 : 1} 0 -60 Z`} fill="#f2ead0" />
          </g>
        </svg>
      ))}
      <TextoEscena x={540} y={330} tam={80 * pop(f, lu) + 1} color="#f2d040" giro={-3}>
        Luna, Sol y planetas
      </TextoEscena>
    </>
  );
};

// 7. «Y predecía los eclipses con años de antelación.»
const Eclipse: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ec = E("eclipses");
  const tapa = suave(f, 0, ec + 10, Easing.inOut(Easing.cubic));
  return (
    <>
      <Fondo nombre="barco" encuadre={enc} desenfoque={8} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(5,8,30,${0.2 + tapa * 0.5})` }} />
      <Halo x={540} y={850} r={260 + tapa * 120} semilla={8} color="255,220,150" />
      <div style={{ position: "absolute", left: 540 - 180, top: 850 - 180, width: 360, height: 360, borderRadius: "50%", background: "#ffc840", border: `8px solid ${TINTA}` }} />
      <div style={{ position: "absolute", left: 540 - 180 + (1 - tapa) * 480, top: 850 - 180, width: 360, height: 360, borderRadius: "50%", background: "#1a1a28", border: `8px solid ${TINTA}` }} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, ec) + 1} color="#f2d040" giro={-3}>
        eclipses
      </TextoEscena>
      <TextoEscena x={540} y={1300} tam={74 * pop(f, E("antelación")) + 1} color={ROJO} giro={3}>
        ¡años antes!
      </TextoEscena>
    </>
  );
};

// 8. «Hasta marcaba cuándo tocaban los Juegos Olímpicos.»
const Juegos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.45 + suave(g, 0, dur, lineal) * 0.1, y: 0.6, zoom: 1.2 });
  const pro = useProyeccion(enc);
  const ju = E("Juegos");
  const carrera = suave(f, 0, dur, lineal);
  const p = pro(0.2 + carrera * 0.6, TA.v, TA.d);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      <LineasVelocidad cx={540} cy={1000} t={(f - ju) / 10} n={18} />
      <Muneco id="p8" x={p.x} y={p.y} escala={e} personaje={GRIEGO} luz={LUZ_INTERIOR} pose={{ cara: "feliz", andar: f * 0.5, correr: true, gota: 0.5, parpadeo: 2 }} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, ju) + 1} color="#f2d040" giro={-3}>
        Juegos Olímpicos
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={70 * pop(f, E("marcaba")) + 1} giro={3}>
        ¡hasta eso!
      </TextoEscena>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano del guía.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="p9" x={540} y={880 + 312 * escala} escala={escala} personaje={GUIA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Hoy quedan ochenta y dos fragmentos, y hubo que mirarlos con rayos X.»
const Fragmentos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const oc = E("ochenta");
  const ra = E("rayos");
  const barre = suave(f, ra, ra + 40, lineal);
  const trozos = Array.from({ length: 14 }, (_, i) => ({ x: 200 + ((i * 263) % 680), y: 760 + ((i * 157) % 560), r: 30 + ((i * 37) % 50), g: i * 40 }));
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={12} />
      {trozos.map((t, i) => (
        <div key={i} style={{ position: "absolute", left: t.x - t.r, top: t.y - t.r, width: t.r * 2, height: t.r * 1.6, background: VERDIN, border: `6px solid ${TINTA}`, borderRadius: "40% 20% 50% 30%", transform: `rotate(${t.g}deg) scale(${pop(f, oc + i)})` }} />
      ))}
      {f >= ra && (
        <>
          <div style={{ position: "absolute", left: 0, top: 700, width: 1080 * barre, height: 680, background: "rgba(80,160,255,0.35)", overflow: "hidden" }}>
            {trozos.map((t, i) => (
              <Rueda key={i} x={t.x} y={t.y - 60} r={t.r * 0.8} n={12} giro={i * 20} color="#e8f4ff" />
            ))}
          </div>
          <div style={{ position: "absolute", left: 1080 * barre - 6, top: 700, width: 12, height: 680, background: "#9ad0ff" }} />
        </>
      )}
      <TextoEscena x={540} y={330} tam={110 * pop(f, oc) + 1} color="#f2d040" giro={-3}>
        82 trozos
      </TextoEscena>
      <TextoEscena x={540} y={1500} tam={110 * pop(f, ra) + 1} color="#9ad0ff" giro={3}>
        rayos X
      </TextoEscena>
    </>
  );
};

// 11. «Bajo la corrosión aparecieron miles de letras grabadas: era su manual de instrucciones.»
const Letras: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const le = E("letras");
  const ins = E("instrucciones");
  const sale = suave(f, le - 10, le + 30, lineal);
  const texto = "ΗΛΙΟΣ ΣΕΛΗΝΗ ΚΟΣΜΟΣ ΑΣΤΡΑ ΟΛΥΜΠΙΑ ΕΚΛΕΙΨΙΣ ΧΡΟΝΟΣ ΜΗΝΕΣ";
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={12} />
      <div style={{ position: "absolute", left: 140, top: 620, width: 800, height: 700, background: VERDIN, border: `8px solid ${TINTA}`, borderRadius: 30, overflow: "hidden", padding: 30, boxSizing: "border-box" }}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} style={{ fontFamily: "serif", fontSize: 50, fontWeight: 700, color: "#f2ead0", whiteSpace: "nowrap", letterSpacing: 6, opacity: suave(sale, i / 10, i / 10 + 0.2, lineal), marginBottom: 14 }}>
            {texto.slice(i * 5, i * 5 + 26)}
          </div>
        ))}
      </div>
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("miles")) + 1} color="#f2d040" giro={-3}>
        miles de letras
      </TextoEscena>
      <TextoEscena x={540} y={1480} tam={80 * pop(f, ins) + 1} color={ROJO} giro={3}>
        ¡instrucciones!
      </TextoEscena>
    </>
  );
};

// 12. «Y nada tan complejo volvió a aparecer en Europa en más de mil años.»
const MilAnos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(TA.u - 0.2, TA.v, TA.d);
  const e = escalaMuneco(p, 0.28);
  const mi = E("mil años", 1);
  const linea = suave(f, E("complejo"), mi + 10, Easing.inOut(Easing.cubic));
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      <Muneco id="p12" x={p.x} y={p.y} escala={e} personaje={GRIEGO} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -280 }, mira: 0.8, parpadeo: 8 }} />
      <div style={{ position: "absolute", left: 140, top: 760, width: 800 * linea, height: 16, background: "#f2d040", border: `5px solid ${TINTA}` }} />
      <Flecha x={140 + 800 * linea} y={768} largo={80} giro={90} color="#f2d040" />
      <TextoEscena x={200} y={680} tam={56 * pop(f, E("complejo")) + 1} giro={-3}>
        -100
      </TextoEscena>
      <TextoEscena x={540} y={330} tam={110 * pop(f, mi) + 1} color={ROJO} giro={-3}>
        +1.000 años
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={70 * pop(f, E("nada")) + 1} giro={3}>
        nada igual
      </TextoEscena>
    </>
  );
};

// 13. «Hasta los relojes astronómicos de la Edad Media.»
const Relojes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const re = E("relojes");
  const s = pop(f, re);
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={12} />
      <div style={{ position: "absolute", left: 540 - 220 * s, top: 650, width: 440 * s, height: 760, background: "#b8a080", border: `8px solid ${TINTA}`, borderRadius: "220px 220px 0 0" }} />
      <Rueda x={540} y={930} r={170 * s + 1} n={24} giro={f} color="#3a5a9a" />
      <svg style={{ position: "absolute", left: 540, top: 930, overflow: "visible" }} width={1} height={1}>
        <g stroke={TINTA} strokeWidth={10} strokeLinecap="round">
          <line x1={0} y1={0} x2={Math.cos(f * 0.08) * 140 * s} y2={Math.sin(f * 0.08) * 140 * s} stroke="#f2d040" />
          <line x1={0} y1={0} x2={Math.cos(f * 0.02) * 90 * s} y2={Math.sin(f * 0.02) * 90 * s} stroke="#f2d040" />
        </g>
      </svg>
      <TextoEscena x={540} y={330} tam={74 * pop(f, E("astronómicos")) + 1} color="#f2d040" giro={-3}>
        relojes astronómicos
      </TextoEscena>
      <TextoEscena x={540} y={1500} tam={90 * pop(f, E("Edad")) + 1} color={ROJO} giro={3}>
        Edad Media
      </TextoEscena>
      <Impacto x={540} y={930} t={(f - re) / 8} tam={360} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys125",
    fondos: ["museo", "barco", "naufragio", "taller"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerMuseo(false), empieza: null, entrada: "nada" },
      { C: Buzos, empieza: "En mil", entrada: "barrido" },
      { C: Engranajes, empieza: "Parecía", entrada: "barrido" },
      { C: Nombre, empieza: "Es el mecanismo", entrada: "barrido" },
      { C: Manivela, empieza: "Girabas", entrada: "fundido" },
      { C: Cielo, empieza: "Mostraba", entrada: "fundido" },
      { C: Eclipse, empieza: "Y predecía", entrada: "barrido" },
      { C: Juegos, empieza: "Hasta marcaba", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Fragmentos, empieza: "Hoy quedan", entrada: "barrido" },
      { C: Letras, empieza: "Bajo la", entrada: "fundido" },
      { C: MilAnos, empieza: "Y nada", entrada: "barrido" },
      { C: Relojes, empieza: "Hasta los", entrada: "fundido" },
      { C: hacerMuseo(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "ordenador" },
      { archivo: "chapuzon.wav", en: "buceadores" },
      { archivo: "golpe.wav", en: "escondía" },
      { archivo: "impacto.wav", en: "treinta" },
      { archivo: "pop.wav", en: "Anticitera" },
      { archivo: "tictac.wav", en: "manivela", vol: 0.6, corta: 40 },
      { archivo: "ding.wav", en: "planetas" },
      { archivo: "whoosh.wav", en: "eclipses" },
      { archivo: "silbato.wav", en: "Juegos", vol: 0.5 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "ochenta" },
      { archivo: "ding.wav", en: "instrucciones" },
      { archivo: "impacto.wav", en: "mil años", vez: 1 },
      { archivo: "tictac.wav", en: "relojes", vol: 0.6, corta: 40 },
    ],
  },
  GUIA,
  { bucle: "Así que" },
);
