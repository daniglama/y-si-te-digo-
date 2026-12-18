// Short 111 · Los flamencos nacen blancos. Fondos: laguna, nidos, zoo, agua (tools/curiosidades/fondos.py).
// Guion: animadas/111-flamencos/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const BIOLOGA: Personaje = { ropa: "#5a7d3a", ropaOscura: "#46632c", botones: "#e9e2c8", sombrero: "gorra", colorSombrero: "#e9d9a8", pelo: "#3a2418", moño: true, zapatos: "#4a3422" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

const ROSA = "#f47fa0";
const ROSA_OSCURO = "#d9567c";
const BLANCO = "#f4f0ec";
const GRIS = "#cfcac6";

/** Mezcla dos colores #rrggbb. */
const mezcla = (a: string, b: string, t: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  const k = Math.max(0, Math.min(1, t));
  return "#" + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, "0")).join("");
};

// Suelo libre de cada fondo (u, v, profundidad) medido en el mapa de profundidad.
const LA = { yo: { u: 0.3, v: 0.88, d: 0.79 }, fl: { u: 0.66, v: 0.87, d: 0.82 } };
const NI = { a: { u: 0.32, v: 0.88, d: 0.76 }, b: { u: 0.66, v: 0.88, d: 0.8 } };
const ZO = { yo: { u: 0.32, v: 0.88, d: 0.66 }, fl: { u: 0.66, v: 0.88, d: 0.72 } };

/** Flamenco adulto dibujado (pies en x,y; mide ~430 a escala 1). `agacha` 0..1 baja la cabeza hacia el suelo. */
const Flamenco: React.FC<{ x: number; y: number; escala: number; color: string; agacha?: number; voltear?: boolean; f?: number }> = ({ x, y, escala, color, agacha = 0, voltear, f = 0 }) => {
  const osc = mezcla(color, "#000000", 0.18);
  const resp = Math.sin(f * 0.1) * 3;
  const hx = 70 + agacha * 60;
  const hy = -420 + agacha * 250;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${voltear ? -escala : escala} ${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx={0} cy={2} rx={90} ry={14} fill="rgba(0,0,0,0.28)" stroke="none" />
        <path d="M -10 0 L -10 -110 L -4 -120 L -6 -215" fill="none" stroke={osc} strokeWidth={11} />
        <path d="M 14 0 L 14 -215" fill="none" stroke={osc} strokeWidth={11} />
        <path d="M -30 0 L 10 0 M -6 0 L 34 0" stroke={osc} strokeWidth={10} />
        <ellipse cx={0} cy={-250 + resp} rx={95} ry={58} fill={color} />
        <path d={`M -95 ${-252 + resp} Q -140 -270 -120 -232`} fill={osc} />
        <path d={`M 60 ${-275 + resp} C 120 -300 ${hx - 70} ${hy + 140} ${hx - 10} ${hy + 30}`} fill="none" stroke={TINTA} strokeWidth={30} />
        <path d={`M 60 ${-275 + resp} C 120 -300 ${hx - 70} ${hy + 140} ${hx - 10} ${hy + 30}`} fill="none" stroke={color} strokeWidth={18} />
        <circle cx={hx} cy={hy} r={30} fill={color} />
        <circle cx={hx + 6} cy={hy - 6} r={5} fill={TINTA} stroke="none" />
        <path d={`M ${hx + 22} ${hy - 12} Q ${hx + 70} ${hy - 10} ${hx + 66} ${hy + 40} Q ${hx + 50} ${hy + 20} ${hx + 24} ${hy + 12} Z`} fill="#f2ece0" />
        <path d={`M ${hx + 58} ${hy + 4} Q ${hx + 70} ${hy + 14} ${hx + 66} ${hy + 40} Q ${hx + 56} ${hy + 26} ${hx + 50} ${hy + 18} Z`} fill={TINTA} />
      </g>
    </svg>
  );
};

/** Polluelo: bola de plumón con el pico recto (pies en x,y). */
const Polluelo: React.FC<{ x: number; y: number; escala: number; color?: string; f?: number }> = ({ x, y, escala, color = BLANCO, f = 0 }) => {
  const b = Math.abs(Math.sin(f * 0.15)) * 6;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${escala}) translate(0 ${-b})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx={0} cy={b + 2} rx={60} ry={10} fill="rgba(0,0,0,0.28)" stroke="none" />
        <path d="M -12 0 L -12 -40 M 12 0 L 12 -40" stroke="#5a5a5a" strokeWidth={9} />
        <ellipse cx={0} cy={-85} rx={58} ry={50} fill={color} />
        <circle cx={34} cy={-145} r={34} fill={color} />
        <circle cx={44} cy={-150} r={5} fill={TINTA} stroke="none" />
        <path d="M 62 -152 L 112 -142 L 62 -134 Z" fill="#3a3a3a" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d={`M ${-50 + i * 18} -40 l 6 10 l 6 -10`} fill="none" strokeWidth={4} />
        ))}
      </g>
    </svg>
  );
};

/** Huevo que se rompe (k 0..1). */
const Huevo: React.FC<{ x: number; y: number; escala: number; k: number }> = ({ x, y, escala, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -60 -50 Q -60 0 0 0 Q 60 0 60 -50 L 40 -60 L 20 -45 L 0 -62 L -20 -45 L -40 -60 Z" fill="#fbf7ee" />
      <g transform={`translate(${-30 * k} ${-90 * k}) rotate(${-40 * k})`} opacity={1 - Math.max(0, k - 0.7) * 3}>
        <path d="M -60 -50 Q -60 -130 0 -140 Q 60 -130 60 -50 L 40 -60 L 20 -45 L 0 -62 L -20 -45 L -40 -60 Z" fill="#fbf7ee" />
      </g>
    </g>
  </svg>
);

/** Gamba diminuta (artemia). */
const Gamba: React.FC<{ x: number; y: number; escala: number; giro: number }> = ({ x, y, escala, giro }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={5} strokeLinecap="round" fill="#e8463a">
      <path d="M -40 0 Q -10 -26 30 -8 Q 40 0 30 8 Q -10 26 -40 0 Z" />
      <path d="M -40 0 L -60 -12 M -40 0 L -60 12" fill="none" />
      {[-20, -5, 10].map((a) => <path key={a} d={`M ${a} 10 l -4 16`} fill="none" strokeWidth={4} />)}
      <circle cx={26} cy={-3} r={4} fill={TINTA} stroke="none" />
    </g>
  </svg>
);

/** Zanahoria. */
const Zanahoria: React.FC<{ x: number; y: number; escala: number }> = ({ x, y, escala }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala}) rotate(-30)`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -10 -60 Q 0 -110 10 -60 M -30 -55 Q -40 -100 -5 -62 M 30 -55 Q 40 -100 5 -62" fill="#3fae4a" />
      <path d="M -40 -60 Q 0 -75 40 -60 Q 10 100 0 160 Q -10 100 -40 -60 Z" fill="#f28a1e" />
      <path d="M -20 0 l 14 0 M 6 50 l 12 0 M -12 90 l 10 0" fill="none" strokeWidth={6} />
    </g>
  </svg>
);

/** Flecha dibujada. */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 1 y 14. Gancho y bucle: la bióloga en la laguna junto a un polluelo blanco.
const hacerLaguna = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.03, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(LA.yo.u, LA.yo.v, LA.yo.d);
    const c = pro(LA.fl.u, LA.fl.v, LA.fl.d);
    return (
      <>
        <Fondo nombre="laguna" encuadre={enc} />
        <Polluelo x={c.x} y={c.y} escala={escalaMuneco(c, 0.3) * 0.85} f={vuelta ? 0 : f} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_ATARDECER} pose={{ cara: "normal", mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Los polluelos salen del huevo con un plumón gris y blanco, y el pico recto.»
const Nace: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.45 + suave(g, 0, dur, lineal) * 0.15 });
  const pro = useProyeccion(enc);
  const c = pro(0.5, 0.88, 0.78);
  const h = E("huevo");
  const k = suave(f, h, h + 14);
  const es = escalaMuneco(c, 0.3);
  return (
    <>
      <Fondo nombre="nidos" encuadre={enc} desenfoque={4} />
      {k > 0.3 && <Polluelo x={c.x} y={c.y - 30 * es} escala={es * suave(f, h + 4, h + 14) + 0.001} color={GRIS} f={f} />}
      <Huevo x={c.x} y={c.y} escala={es * 1.3} k={k} />
      <TextoEscena x={540} y={430} tam={100 * pop(f, E("plumón")) + 1}>plumón gris</TextoEscena>
      <TextoEscena x={540} y={570} tam={84 * pop(f, E("recto")) + 1} color={ROJO} giro={-3}>pico recto</TextoEscena>
    </>
  );
};

// 3. «El rosa no viene de serie: viene de lo que comen.»
const DeDonde: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.56, y: 0.6, zoom: 1.25 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const c = pro(LA.fl.u, LA.fl.v, LA.fl.d);
  const p = pro(LA.yo.u + 0.04, LA.yo.v, LA.yo.d);
  const co = E("comen");
  return (
    <>
      <Fondo nombre="laguna" encuadre={enc} />
      <Flamenco x={c.x} y={c.y} escala={escalaMuneco(c, 0.34)} color={ROSA} f={f} agacha={suave(f, co, co + 10)} />
      <TextoEscena x={540} y={430} tam={110 * pop(f, co - 3) + 1} color={ROJO}>¡la comida!</TextoEscena>
      <Muneco id="y3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_ATARDECER} pose={{ cara: "chulo", manoB: { x: 160, y: -320 }, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 4. «Algas y pequeños crustáceos, como la artemia, están cargados de carotenoides, los mismos pigmentos de la zanahoria.»
const Agua: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.55 - t * 0.04, zoom: 1.2 + t * 0.15 };
  };
  const ar = E("artemia");
  const ca = E("carotenoides");
  const za = E("zanahoria");
  return (
    <>
      <Fondo nombre="agua" encuadre={enc} />
      {Array.from({ length: 9 }, (_, i) => {
        const a = ar - 6 + i * 2;
        const x = 160 + ((i * 337) % 780) + Math.sin(f * 0.05 + i) * 30;
        const y = 620 + ((i * 211) % 560) + Math.cos(f * 0.06 + i * 2) * 25;
        return <Gamba key={i} x={x} y={y} escala={1.3 * pop(f, a) + 0.001} giro={(i * 47) % 60 - 30 + Math.sin(f * 0.1 + i) * 10} />;
      })}
      <TextoEscena x={540} y={380} tam={86 * pop(f, ar) + 1}>artemia</TextoEscena>
      <TextoEscena x={540} y={500} tam={96 * pop(f, ca) + 1} color={ROJO} giro={-3}>carotenoides</TextoEscena>
      <Zanahoria x={820} y={1000} escala={1.1 * pop(f, za - 3) + 0.001} />
      <Impacto x={820} y={1000} t={(f - za) / 8} tam={200} />
    </>
  );
};

// 5. «Su hígado transforma esos pigmentos y los lleva a las plumas, la piel y las patas.» El flamenco se tiñe.
const Tine: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const pl = E("plumas");
  const pa = E("patas");
  const k = suave(f, E("hígado"), pa + 6);
  return (
    <>
      <Fondo nombre="zoo" encuadre={enc} desenfoque={8} />
      <Flamenco x={500} y={1220} escala={1.85} color={mezcla(BLANCO, ROSA, k)} f={f} />
      <Halo x={560} y={760} r={220 * suave(f, pl, pl + 8) + 1} semilla={4} color="255,150,190" />
      <TextoEscena x={300} y={380} tam={70 * pop(f, pl) + 1} giro={-5}>plumas</TextoEscena>
      <TextoEscena x={800} y={480} tam={70 * pop(f, E("piel")) + 1} giro={4}>piel</TextoEscena>
      <TextoEscena x={820} y={1060} tam={70 * pop(f, pa) + 1} color={ROJO} giro={-4}>patas</TextoEscena>
    </>
  );
};

// 6. «Por eso un flamenco tarda hasta tres años en ponerse rosa del todo.»
const TresAnos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.55 - t * 0.04, y: 0.62, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const tr = E("tres");
  const n = Math.round(interpolate(f, [tr - 6, tr + 6], [0, 3], clamp));
  const etapas = [0.15, 0.55, 1];
  return (
    <>
      <Fondo nombre="laguna" encuadre={enc} />
      {etapas.map((c, i) => {
        const q = pro(0.28 + i * 0.22, 0.87, 0.8);
        return <Flamenco key={i} x={q.x} y={q.y} escala={escalaMuneco(q, 0.24 + i * 0.04) * pop(f, i * 6) + 0.001} color={mezcla(GRIS, ROSA, c)} f={f + i * 7} />;
      })}
      <TextoEscena x={540} y={440} tam={150 * pop(f, tr - 6) + 1} color={ROJO} giro={-3}>{n} años</TextoEscena>
    </>
  );
};

// 7. «Y en los zoológicos les añaden pigmento a la comida: sin él, palidecen.»
const Zoo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.12 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(ZO.yo.u, ZO.yo.v, ZO.yo.d);
  const c = pro(ZO.fl.u, ZO.fl.v, ZO.fl.d);
  const pi = E("pigmento");
  const pa = E("palidecen");
  const cubo = (
    <svg style={{ overflow: "visible" }} width={1} height={1}>
      <path d="M -40 -20 L 40 -20 L 30 60 L -30 60 Z" fill="#c9cfd6" stroke={TINTA} strokeWidth={7} />
      <ellipse cx={0} cy={-20} rx={40} ry={10} fill="#e8463a" stroke={TINTA} strokeWidth={6} />
    </svg>
  );
  return (
    <>
      <Fondo nombre="zoo" encuadre={enc} />
      <Flamenco x={c.x} y={c.y} escala={escalaMuneco(c, 0.34)} color={mezcla(ROSA, BLANCO, suave(f, pa, pa + 14))} f={f} voltear />
      <TextoEscena x={540} y={430} tam={96 * pop(f, pi) + 1} color={ROJO}>+ pigmento</TextoEscena>
      <TextoEscena x={540} y={570} tam={76 * pop(f, pa) + 1} letra="tiza">sin él: pálidos</TextoEscena>
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: f >= pa ? "susto" : "feliz", manoB: { x: 150, y: -230 }, enMano: cubo, mira: 0.6, parpadeo: 8 }} />
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="nidos" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y8" x={540} y={880 + 312 * escala} escala={escala} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9. «Los padres alimentan a su cría con una leche que fabrican en la garganta.»
const Leche: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const a = pro(0.48, 0.88, 0.76);
  const b = pro(0.66, 0.88, 0.78);
  const al = E("alimentan");
  const ga = E("garganta");
  const ag = suave(f, al - 4, al + 8);
  const esA = escalaMuneco(a, 0.34);
  return (
    <>
      <Fondo nombre="nidos" encuadre={enc} />
      <Flamenco x={a.x} y={a.y} escala={esA} color={ROSA} agacha={ag} f={f} />
      <Polluelo x={b.x} y={b.y} escala={escalaMuneco(b, 0.3) * 0.8} color={GRIS} f={f} />
      {f > al + 8 && Array.from({ length: 3 }, (_, i) => {
        const t = ((f - al - 8 + i * 8) % 24) / 24;
        return <div key={i} style={{ position: "absolute", left: a.x + 175 * esA, top: a.y - 175 * esA + t * 50 * esA, width: 22, height: 30, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#d81e2a", border: `4px solid ${TINTA}`, opacity: 1 - t }} />;
      })}
      <TextoEscena x={540} y={430} tam={96 * pop(f, E("leche")) + 1}>leche</TextoEscena>
      <TextoEscena x={540} y={560} tam={80 * pop(f, ga) + 1} color={ROJO} giro={-3}>en la garganta</TextoEscena>
    </>
  );
};

// 10. «La producen tanto el padre como la madre, y es de color rojo intenso.»
const Ambos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const a = pro(NI.a.u, NI.a.v, NI.a.d);
  const b = pro(NI.b.u, NI.b.v, NI.b.d);
  const ch = pro(0.5, 0.9, 0.85);
  const r = E("rojo");
  return (
    <>
      <Fondo nombre="nidos" encuadre={enc} />
      <Flamenco x={a.x} y={a.y} escala={escalaMuneco(a, 0.32)} color={ROSA} f={f} />
      <Flamenco x={b.x} y={b.y} escala={escalaMuneco(b, 0.32)} color={ROSA} f={f + 9} voltear />
      <Polluelo x={ch.x} y={ch.y} escala={escalaMuneco(ch, 0.3) * 0.7} color={GRIS} f={f} />
      <TextoEscena x={a.x} y={a.y - 520} tam={70 * pop(f, E("padre")) + 1} giro={-4}>padre</TextoEscena>
      <TextoEscena x={b.x} y={b.y - 520} tam={70 * pop(f, E("madre")) + 1} giro={4}>madre</TextoEscena>
      <div style={{ position: "absolute", left: 540 - 300, top: 340, width: 600, height: 120, borderRadius: 60, background: "#c8102e", border: `8px solid ${TINTA}`, transform: `scale(${pop(f, r)})` }} />
      <TextoEscena x={540} y={400} tam={90 * pop(f, r) + 1} color="#ffffff">ROJO</TextoEscena>
      <Impacto x={540} y={400} t={(f - r) / 8} tam={260} />
    </>
  );
};

// 11. «Esa leche se lleva los pigmentos de sus propios cuerpos.» El rosa se vacía.
const Vacia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ll = E("lleva");
  const k = suave(f, ll, dur);
  return (
    <>
      <Fondo nombre="zoo" encuadre={enc} desenfoque={8} />
      <Flamenco x={500} y={1220} escala={1.85} color={mezcla(ROSA, BLANCO, k)} f={f} />
      <Flecha x={860} y={560 + k * 200} largo={220} giro={180} escala={pop(f, ll) + 0.001} color={ROSA_OSCURO} />
      <TextoEscena x={540} y={400} tam={86 * pop(f, E("cuerpos")) + 1} color={ROJO} giro={-3}>se queda sin rosa</TextoEscena>
    </>
  );
};

// 12. «Así que, mientras crían, los padres van perdiendo el color hasta quedarse casi blancos.»
const Blancos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.48 + t * 0.04, y: 0.62, zoom: 1.12 + t * 0.14 };
  };
  const pro = useProyeccion(enc);
  const a = pro(NI.a.u, NI.a.v, NI.a.d);
  const b = pro(NI.b.u, NI.b.v, NI.b.d);
  const ch = pro(0.5, 0.9, 0.85);
  const bl = E("blancos", 1);
  const k = suave(f, E("perdiendo"), bl);
  return (
    <>
      <Fondo nombre="nidos" encuadre={enc} />
      <Flamenco x={a.x} y={a.y} escala={escalaMuneco(a, 0.32)} color={mezcla(ROSA, BLANCO, k)} f={f} />
      <Flamenco x={b.x} y={b.y} escala={escalaMuneco(b, 0.32)} color={mezcla(ROSA, BLANCO, k)} f={f + 9} voltear />
      <Polluelo x={ch.x} y={ch.y} escala={escalaMuneco(ch, 0.3) * 0.75} color={mezcla(GRIS, "#f6b3c6", k)} f={f} />
      <TextoEscena x={540} y={430} tam={110 * pop(f, bl) + 1} color={ROJO} giro={-3}>¡casi blancos!</TextoEscena>
    </>
  );
};

// 13. «Cuando la cría ya come sola, ellos vuelven a ponerse rosas poco a poco.»
const Vuelve: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.52, y: 0.62, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const a = pro(LA.yo.u + 0.06, LA.yo.v, LA.yo.d);
  const c = pro(LA.fl.u, LA.fl.v, LA.fl.d);
  const ro = E("rosas");
  const k = suave(f, E("vuelven"), dur);
  return (
    <>
      <Fondo nombre="laguna" encuadre={enc} />
      <Flamenco x={a.x} y={a.y} escala={escalaMuneco(a, 0.34)} color={mezcla(BLANCO, ROSA, k)} f={f} />
      <Polluelo x={c.x} y={c.y} escala={escalaMuneco(c, 0.3) * 0.85} color={GRIS} f={f} />
      <TextoEscena x={c.x} y={c.y - 330} tam={64 * pop(f, E("sola")) + 1} letra="tiza">¡ya come sola!</TextoEscena>
      <TextoEscena x={540} y={420} tam={100 * pop(f, ro) + 1} color={ROSA_OSCURO} giro={-3}>rosa otra vez</TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys111",
    fondos: ["laguna", "nidos", "zoo", "agua"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerLaguna(false), empieza: null, entrada: "nada" },
      { C: Nace, empieza: "Los polluelos", entrada: "barrido" },
      { C: DeDonde, empieza: "El rosa", entrada: "barrido" },
      { C: Agua, empieza: "Algas", entrada: "fundido" },
      { C: Tine, empieza: "Su hígado", entrada: "barrido" },
      { C: TresAnos, empieza: "Por eso", entrada: "barrido" },
      { C: Zoo, empieza: "Y en los", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Leche, empieza: "Los padres", entrada: "barrido" },
      { C: Ambos, empieza: "La producen", entrada: "fundido" },
      { C: Vacia, empieza: "Esa leche", entrada: "barrido" },
      { C: Blancos, empieza: "Así que", entrada: "barrido" },
      { C: Vuelve, empieza: "Cuando la", entrada: "fundido" },
      { C: hacerLaguna(true), empieza: "La próxima", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "huevo" },
      { archivo: "ding.wav", en: "comen" },
      { archivo: "pop.wav", en: "artemia" },
      { archivo: "impacto.wav", en: "zanahoria" },
      { archivo: "ding.wav", en: "plumas" },
      { archivo: "golpe.wav", en: "tres" },
      { archivo: "pop.wav", en: "palidecen" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "garganta" },
      { archivo: "impacto.wav", en: "rojo" },
      { archivo: "golpe.wav", en: "blancos", vez: 1 },
      { archivo: "ding.wav", en: "rosas" },
    ],
  },
  BIOLOGA,
  { bucle: "La próxima" },
);
