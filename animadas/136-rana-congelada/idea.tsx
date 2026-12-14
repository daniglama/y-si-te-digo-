// Short 136 · La rana de bosque se congela entera y revive en primavera (Larson et al., J. Exp. Biol. 2014; UAF; NPS).
// Fondos: bosque (nevado), estanque (primavera), laboratorio. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const BIOLOGA: Personaje = { ropa: "#c8402a", ropaOscura: "#a3321f", botones: "#2a2a2a", bufanda: "#f2d040", sombrero: "gorro", colorSombrero: "#3a5a9a", pelo: "#6a3a1a", moño: true, zapatos: "#2a2a2a", fijo: true };
const BATA: Personaje = { ropa: "#f4f4f4", ropaOscura: "#d6d6d6", botones: "#7a9ab8", sombrero: "ninguno", pelo: "#6a3a1a", moño: true, zapatos: "#2a2a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const BO = { u: 0.5, v: 0.94, d: 0.5 };
const ES = { u: 0.5, v: 0.93, d: 0.87 };
const LA = { u: 0.5, v: 0.93, d: 0.76 };

/** Rana de dibujo (patas en x,y; k ≈ 1 → 240 px de ancho). hielo 0..1 la vuelve azul y rígida. */
const Rana: React.FC<{ x: number; y: number; k: number; hielo?: number; arriba?: number; ojos?: boolean }> = ({ x, y, k, hielo = 0, arriba = 0, ojos = true }) => {
  const f = useCurrentFrame();
  const mezcla = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * hielo)).join(",")})`;
  const piel = mezcla([110, 170, 70], [170, 210, 235]);
  const vientre = mezcla([220, 225, 150], [225, 240, 250]);
  const resp = hielo > 0.5 ? 0 : Math.sin(f * 0.25) * 3;
  return (
    <svg style={{ position: "absolute", left: x, top: y - arriba, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
        <path d="M -110 -10 C -150 -30 -150 -80 -90 -70 L -60 -20 Z" fill={piel} />
        <path d="M 110 -10 C 150 -30 150 -80 90 -70 L 60 -20 Z" fill={piel} />
        <ellipse cx={0} cy={-70 - resp} rx={105} ry={72 + resp} fill={piel} />
        <ellipse cx={0} cy={-45} rx={65} ry={35} fill={vientre} strokeWidth={0} />
        <path d="M -60 -10 L -80 0 M 60 -10 L 80 0" fill="none" />
        <circle cx={-48} cy={-138} r={30} fill={piel} />
        <circle cx={48} cy={-138} r={30} fill={piel} />
        {ojos && hielo < 0.5 ? (
          <>
            <circle cx={-48} cy={-140} r={14} fill="#fff" strokeWidth={4} />
            <circle cx={48} cy={-140} r={14} fill="#fff" strokeWidth={4} />
            <circle cx={-46} cy={-140} r={7} fill={TINTA} strokeWidth={0} />
            <circle cx={50} cy={-140} r={7} fill={TINTA} strokeWidth={0} />
          </>
        ) : (
          <path d="M -60 -138 L -36 -138 M 36 -138 L 60 -138" fill="none" strokeWidth={6} />
        )}
        <path d="M -40 -95 Q 0 -75 40 -95" fill="none" strokeWidth={6} />
        {hielo > 0.3 && (
          <g opacity={hielo} strokeWidth={0}>
            <rect x={-140} y={-190} width={280} height={200} rx={26} fill="rgba(200,235,255,0.35)" stroke="#e8f6ff" strokeWidth={6} />
            <path d="M -110 -170 L -70 -170 M -120 -150 L -100 -150" stroke="#ffffff" strokeWidth={8} />
          </g>
        )}
      </g>
    </svg>
  );
};

/** Corazón que late (lat = latidos por segundo; 0 = parado). */
const Corazon: React.FC<{ x: number; y: number; s: number; parado?: boolean }> = ({ x, y, s, parado }) => {
  const f = useCurrentFrame();
  const late = parado ? 1 : 1 + Math.max(0, Math.sin(f * 0.5)) * 0.15;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${(s + 0.001) * late})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <path d="M 0 70 C -90 10 -90 -60 -40 -60 C -15 -60 0 -40 0 -25 C 0 -40 15 -60 40 -60 C 90 -60 90 10 0 70 Z" fill={parado ? "#8aa0b8" : ROJO} />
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

// 1 y 13. Gancho y bucle: la bióloga en el bosque nevado junto a la rana congelada.
const hacerBosque = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(BO.u - 0.16, BO.v, BO.d);
    const e = escalaMuneco(p, 0.4);
    return (
      <>
        <Fondo nombre="bosque" encuadre={enc} />
        <Copos n={60} velocidad={1} color="#ffffff" tam={6} />
        <Rana x={p.x + e * 230} y={p.y} k={e * 0.75} hielo={1} />
        <Muneco id="r1" x={p.x} y={p.y} escala={e} personaje={BIOLOGA} luz={LUZ_LUNA} pose={{ cara: "susto", manoB: { x: 170, y: -150 }, mira: 0.8, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Es la rana de bosque, y vive en Alaska, donde el invierno es brutal.»
const Alaska: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const br = E("brutal");
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <Copos n={f >= br ? 140 : 60} velocidad={f >= br ? 3 : 1} color="#ffffff" tam={7} />
      <Rana x={540} y={1180} k={2.2} />
      <Cartel x={540} y={330} s={pop(f, E("rana"))} tam={60}>
        rana de bosque
      </Cartel>
      <TextoEscena x={540} y={520} tam={120 * pop(f, E("Alaska")) + 1} color="#9ad8ff" giro={3}>
        ALASKA
      </TextoEscena>
      <TextoEscena x={540} y={680} tam={70 * pop(f, br) + 1} color={ROJO} giro={-3}>
        ¡brrr!
      </TextoEscena>
    </>
  );
};

// 3. «Cuando llega el frío, no huye: se esconde bajo las hojas y deja que el hielo la atrape.»
const Hojas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.64, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ho = E("hojas");
  const hi = E("hielo");
  const tapa = suave(f, ho, ho + 15);
  const helada = suave(f, hi, hi + 20);
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} desenfoque={6} />
      <Rana x={540} y={1200} k={1.9} hielo={helada} />
      {[...Array(9)].map((_, i) => (
        <svg key={i} style={{ position: "absolute", left: 300 + (i % 5) * 120, top: 1000 + Math.floor(i / 5) * 90 - (1 - tapa) * 900, overflow: "visible", opacity: tapa }} width={1} height={1}>
          <ellipse cx={0} cy={0} rx={90} ry={40} transform={`rotate(${i * 37})`} fill={["#a0622a", "#c88a3a", "#8a4a1a"][i % 3]} stroke={TINTA} strokeWidth={6} />
        </svg>
      ))}
      <div style={{ position: "absolute", inset: 0, background: "rgba(190,230,255,0.25)", opacity: helada }} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("huye")) + 1} color="#f2d040" giro={-3}>
        ¡no huye!
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={100 * pop(f, hi) + 1} color="#9ad8ff" giro={3}>
        se congela
      </TextoEscena>
    </>
  );
};

// 4. «Hasta dos tercios del agua de su cuerpo se convierten en hielo.»
const Tercios: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const ti = E("tercios");
  const lleno = suave(f, ti, ti + 40);
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} desenfoque={10} />
      <div style={{ position: "absolute", left: 340, top: 620, width: 400, height: 540, border: `10px solid ${TINTA}`, borderRadius: 30, background: "rgba(90,160,220,0.35)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: `${66 * lleno}%`, background: "linear-gradient(180deg,#e8f6ff,#9ad8ff)" }} />
        <div style={{ position: "absolute", left: 0, top: "33%", width: "100%", height: 0, borderTop: `6px dashed ${TINTA}` }} />
      </div>
      <TextoEscena x={540} y={330} tam={150 * pop(f, ti) + 1} color={ROJO} giro={-3}>
        2/3
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={90 * pop(f, E("hielo", 1)) + 1} color="#9ad8ff" giro={3}>
        ¡de hielo!
      </TextoEscena>
    </>
  );
};

// 5. «Su corazón se para, deja de respirar y su cerebro se apaga.»
const Parada: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const pa = E("para");
  const re = E("respirar");
  const ce = E("cerebro");
  const plano = f >= pa;
  const linea = Array.from({ length: 50 }, (_, i) => {
    const x = i * 12;
    const pico = !plano && i % 12 === 6 ? -90 : 0;
    return `${i === 0 ? "M" : "L"} ${x} ${pico + Math.sin(i + f) * (plano ? 0 : 4)}`;
  }).join(" ");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={6} />
      <div style={{ position: "absolute", left: 240, top: 520, width: 600, height: 200, background: "#1a2a22", border: `8px solid ${TINTA}`, borderRadius: 20 }}>
        <svg style={{ position: "absolute", left: 0, top: 110 }} width={600} height={1} overflow="visible">
          <path d={linea} fill="none" stroke={plano ? ROJO : "#5aff8a"} strokeWidth={6} />
        </svg>
      </div>
      <Corazon x={540} y={400} s={pop(f, E("corazón"))} parado={plano} />
      <Rana x={540} y={1200} k={1.7} hielo={1} />
      <TextoEscena x={300} y={830} tam={60 * pop(f, re) + 1} color="#ffffff" giro={-4}>
        sin aire
      </TextoEscena>
      <TextoEscena x={790} y={830} tam={60 * pop(f, ce) + 1} color="#ffffff" giro={4}>
        cerebro: OFF
      </TextoEscena>
    </>
  );
};

// 6. «Por fuera parece muerta, dura como una piedra.»
const Piedra: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.16, LA.v, LA.d);
  const e = escalaMuneco(p, 0.38);
  const pi = E("piedra");
  const toc = f >= pi && (f - pi) % 12 < 6;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Rana x={p.x + e * 230} y={p.y} k={e * 0.75} hielo={1} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("muerta")) + 1} color="#9ab8ff" giro={-3}>
        ¿muerta?
      </TextoEscena>
      <TextoEscena x={700} y={560} tam={100 * pop(f, pi) + 1} color="#f2d040" giro={5}>
        ¡TOC TOC!
      </TextoEscena>
      <Muneco id="r6" x={p.x} y={p.y} escala={e} personaje={BATA} luz={LUZ_INTERIOR} pose={{ cara: "susto", manoB: { x: 190, y: toc ? -60 : -110 }, mira: 0.8, parpadeo: 6 }} />
    </>
  );
};

// 7. «Y en primavera se descongela de dentro hacia fuera, el corazón vuelve a latir, y se va saltando.»
const Primavera: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const de = E("descongela");
  const la = E("latir");
  const sa = E("saltando");
  const p = pro(ES.u - 0.15 + suave(f, sa, dur, lineal) * 0.35, ES.v, ES.d);
  const hielo = 1 - suave(f, de, de + 40);
  const salto = f >= sa ? Math.abs(Math.sin((f - sa) * 0.2)) * 200 : 0;
  return (
    <>
      <Fondo nombre="estanque" encuadre={enc} />
      <Halo x={540} y={150} r={200} semilla={2} color="255,240,180" />
      <Rana x={p.x} y={p.y} k={1.4} hielo={hielo} arriba={salto} />
      <Corazon x={p.x} y={p.y - 140 - salto} s={pop(f, la) * 0.5} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("primavera")) + 1} color="#7ad85a" giro={-3}>
        primavera
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={80 * pop(f, la) + 1} color={ROJO} giro={3}>
        ¡pum, pum!
      </TextoEscena>
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano de la bióloga.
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
      <Muneco id="r8" x={540} y={880 + 312 * escala} escala={escala} personaje={BATA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9. «Su truco es el azúcar: el hígado inunda sus células de glucosa, que funciona como un anticongelante.»
const Azucar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const az = E("azúcar");
  const gl = E("glucosa");
  const an = E("anticongelante");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={6} />
      <Rana x={540} y={1200} k={2.2} hielo={0.6} />
      {f >= gl &&
        [...Array(10)].map((_, i) => {
          const t = ((f - gl) * 0.03 + i / 10) % 1;
          return <div key={i} style={{ position: "absolute", left: 200 + i * 75, top: 620 + t * 450, width: 46, height: 46, background: "#ffffff", border: `6px solid ${TINTA}`, borderRadius: 8, transform: `rotate(${i * 30 + f * 3}deg)`, opacity: 1 - t * 0.6 }} />;
        })}
      <Cartel x={540} y={330} s={pop(f, az)} tam={70}>
        AZÚCAR
      </Cartel>
      <TextoEscena x={540} y={500} tam={80 * pop(f, gl) + 1} color="#f2d040" giro={3}>
        glucosa
      </TextoEscena>
      <Cartel x={540} y={640} s={pop(f, an)} fondo={ROJO} color="#ffffff" tam={50} giro={-3}>
        = ANTICONGELANTE
      </Cartel>
    </>
  );
};

// 10. «En 2014, científicos de Alaska vieron ranas aguantar congeladas hasta 218 días, a 18 grados bajo cero.»
const Record: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BO.u - 0.16, BO.v, BO.d);
  const e = escalaMuneco(p, 0.4);
  const di = E("días");
  const gr = E("grados");
  const cuenta = Math.round(218 * suave(f, E("doscientos") - 5, di + 5, lineal));
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <Copos n={80} velocidad={1.5} color="#ffffff" tam={6} />
      <TextoEscena x={540} y={300} tam={100 * pop(f, E("catorce")) + 1} color="#f2d040" giro={-3}>
        2014
      </TextoEscena>
      <Cartel x={540} y={480} s={pop(f, E("doscientos"))} tam={80} giro={3}>
        {cuenta} días
      </Cartel>
      <TextoEscena x={540} y={660} tam={120 * pop(f, gr) + 1} color="#9ad8ff" giro={-3}>
        -18 °C
      </TextoEscena>
      <Impacto x={540} y={660} t={(f - gr) / 8} tam={260} />
      <Rana x={p.x + e * 230} y={p.y} k={e * 0.75} hielo={1} />
      <Muneco id="r10" x={p.x} y={p.y} escala={e} personaje={BIOLOGA} luz={LUZ_LUNA} pose={{ cara: "chulo", manoA: { x: -150, y: -330 }, mira: 0.7, parpadeo: 9 }} />
    </>
  );
};

// 11. «Y todas sobrevivieron.»
const Todas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.08 });
  const so = E("sobrevivieron");
  return (
    <>
      <Fondo nombre="estanque" encuadre={enc} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Rana key={i} x={160 + i * 190} y={1150 + (i % 2) * 70} k={0.85} arriba={f >= so ? Math.abs(Math.sin((f - so) * 0.22 + i)) * 150 : 0} />
      ))}
      <TextoEscena x={540} y={360} tam={150 * pop(f, so) + 1} color="#7ad85a" giro={-3}>
        100 %
      </TextoEscena>
      <TextoEscena x={540} y={540} tam={80 * pop(f, so + 6) + 1} color="#ffffff" giro={3}>
        ¡vivas!
      </TextoEscena>
    </>
  );
};

// 12. «Hoy los médicos la estudian para aprender a congelar órganos para trasplantes.»
const Organos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u - 0.13, LA.v, LA.d);
  const e = escalaMuneco(p, 0.38);
  const or = E("órganos");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <div style={{ position: "absolute", left: 600, top: 760, width: 300, height: 220, background: "#e8f0f8", border: `8px solid ${TINTA}`, borderRadius: 20, transform: `scale(${pop(f, or) + 0.001})` }} />
      <Corazon x={750} y={870} s={pop(f, or) * 0.6} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("médicos")) + 1} color="#f2d040" giro={-3}>
        medicina
      </TextoEscena>
      <TextoEscena x={540} y={510} tam={80 * pop(f, E("trasplantes")) + 1} color={ROJO} giro={3}>
        trasplantes
      </TextoEscena>
      <Muneco id="r12" x={p.x} y={p.y} escala={e} personaje={BATA} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 170, y: -200 }, mira: 0.7, parpadeo: 7 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys136",
    fondos: ["bosque", "estanque", "laboratorio"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerBosque(false), empieza: null, entrada: "nada" },
      { C: Alaska, empieza: "Es la rana", entrada: "barrido" },
      { C: Hojas, empieza: "Cuando llega", entrada: "barrido" },
      { C: Tercios, empieza: "Hasta dos", entrada: "fundido" },
      { C: Parada, empieza: "Su corazón", entrada: "barrido" },
      { C: Piedra, empieza: "Por fuera", entrada: "barrido" },
      { C: Primavera, empieza: "Y en primavera", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Azucar, empieza: "Su truco", entrada: "barrido" },
      { C: Record, empieza: "En dos mil", entrada: "barrido" },
      { C: Todas, empieza: "Y todas", entrada: "fundido" },
      { C: Organos, empieza: "Hoy los", entrada: "barrido" },
      { C: hacerBosque(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "Alaska" },
      { archivo: "pop.wav", en: "hojas" },
      { archivo: "ding.wav", en: "tercios" },
      { archivo: "golpe.wav", en: "para" },
      { archivo: "tok.wav", en: "piedra" },
      { archivo: "pop.wav", en: "saltando" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "glucosa" },
      { archivo: "impacto.wav", en: "grados" },
      { archivo: "aplausos.wav", en: "sobrevivieron", vol: 0.4, corta: 45 },
    ],
  },
  BIOLOGA,
  { bucle: "la próxima" },
);
