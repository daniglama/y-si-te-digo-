// Short 112 · En Marte los atardeceres son azules. Fondos: marte, martedia, tierra, control (tools/curiosidades/fondos.py).
// Guion: animadas/112-atardecer-marte/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ASTRONAUTA: Personaje = { ropa: "#eef0f2", ropaOscura: "#c9ced4", botones: "#e5141e", sombrero: "gorro", colorSombrero: "#f6f7f8", bufanda: "#3a6fd8", zapatos: "#5a5f66", fijo: true };
const CIENTIFICA: Personaje = { ropa: "#f4f6f8", ropaOscura: "#cfd8e0", botones: "#3a6fd8", sombrero: "ninguno", pelo: "#2a1a10", moño: true, zapatos: "#2a2a35" };
const BANISTA: Personaje = { ropa: "#ff8a3d", ropaOscura: "#d96e2a", botones: null, rayas: "#ffffff", sombrero: "gorra", colorSombrero: "#2a8fd8", zapatos: "#f2d0a0" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const AZUL = "#3aa0ff";

// Sol del fondo «marte» (u, v) y suelo libre (u, v, profundidad).
const SOL = { u: 0.396, v: 0.395 };
const MA = { yo: { u: 0.62, v: 0.88, d: 0.74 }, rover: { u: 0.36, v: 0.88, d: 0.64 } };
const MD = { u: 0.5, v: 0.88, d: 0.74 };
const TI = { u: 0.42, v: 0.88, d: 0.8 };

/** Sol marciano con halo azul. */
const SolAzul: React.FC<{ x: number; y: number; r: number; halo: number; f: number }> = ({ x, y, r, halo, f }) => (
  <>
    <div style={{ position: "absolute", left: x - r * 11, top: y - r * 11, width: r * 22, height: r * 22, borderRadius: "50%", background: `radial-gradient(circle, rgba(140,200,255,${Math.min(1, 1.1 * halo)}) 0%, rgba(80,150,255,${Math.min(1, 0.8 * halo)}) 22%, rgba(60,120,240,${0.35 * halo}) 45%, rgba(50,110,230,0) 70%)` }} />
    <Halo x={x} y={y} r={r * 3 * halo + 1} semilla={6} color="150,200,255" />
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "#fbfdff", boxShadow: `0 0 ${30 + Math.sin(f * 0.2) * 6}px 12px rgba(200,230,255,0.9)` }} />
  </>
);

/** Robot explorador con mástil y cámara (ruedas en x,y). */
const Rover: React.FC<{ x: number; y: number; escala: number; flash?: number }> = ({ x, y, escala, flash = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${escala})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={4} rx={220} ry={20} fill="rgba(0,0,0,0.3)" stroke="none" />
      <path d="M -160 -40 L -100 -90 L 0 -60 L 100 -90 L 160 -40" fill="none" strokeWidth={10} />
      {[-160, 0, 160].map((cx) => <circle key={cx} cx={cx} cy={-36} r={36} fill="#3a3a40" />)}
      <rect x={-170} y={-170} width={300} height={90} rx={10} fill="#e8e2d6" />
      <rect x={-150} y={-195} width={120} height={25} fill="#9aa0a8" />
      <path d="M 90 -170 L 90 -330" fill="none" strokeWidth={14} />
      <rect x={60} y={-380} width={90} height={55} rx={8} fill="#e8e2d6" />
      <circle cx={130} cy={-352} r={14} fill="#1a2a4a" />
      <path d="M -170 -120 L -230 -200" fill="none" strokeWidth={10} />
    </g>
    {flash > 0 && <circle cx={130 * escala} cy={-352 * escala} r={120 * escala * flash} fill={`rgba(255,255,255,${flash})`} />}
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

const encMarte = (dur: number, x0: number, y0: number, z0: number, dz: number) => (g: number): EncuadreCuadro => {
  const t = suave(g, 0, dur, lineal);
  return { x: x0, y: y0 - t * 0.02, zoom: z0 + t * dz };
};

// 1 y 15. Gancho y bucle: el astronauta mira la puesta de sol azul en Marte.
const hacerInicio = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 - k * 0.03, y: 0.6 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const s = pro(SOL.u, SOL.v, 0.05);
    const p = pro(MA.yo.u, MA.yo.v, MA.yo.d);
    return (
      <>
        <Fondo nombre="marte" encuadre={enc} />
        <SolAzul x={s.x} y={s.y} r={22} halo={1} f={vuelta ? 0 : f} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONAUTA} luz={LUZ_LUNA} pose={{ cara: "normal", mira: -0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Lo fotografió el robot Curiosity el quince de abril de dos mil quince, desde el cráter Gale.»
const Robot: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = encMarte(dur, 0.42, 0.64, 1.25, 0.15);
  const pro = useProyeccion(enc);
  const r = pro(MA.rover.u, MA.rover.v, MA.rover.d);
  const s = pro(SOL.u, SOL.v, 0.05);
  const fo = E("fotografió");
  const q = E("quince");
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} />
      <SolAzul x={s.x} y={s.y} r={22} halo={0.8} f={f} />
      <Rover x={r.x} y={r.y} escala={escalaMuneco(r, 0.3) * 1.1} flash={Math.max(0, 1 - Math.abs(f - fo - 4) / 5)} />
      <TextoEscena x={540} y={360} tam={90 * pop(f, E("Curiosity")) + 1}>Curiosity</TextoEscena>
      <TextoEscena x={540} y={490} tam={110 * pop(f, q) + 1} color={ROJO} giro={-3}>15/04/2015</TextoEscena>
      <TextoEscena x={540} y={610} tam={70 * pop(f, E("Gale")) + 1} letra="tiza">cráter Gale</TextoEscena>
    </>
  );
};

// 3. «En menos de siete minutos, el Sol se hundió en el horizonte rodeado de un halo azul.»
const SeHunde: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: SOL.u, y: SOL.v + 0.05, zoom: 1.9 + suave(g, 0, dur, lineal) * 0.25 });
  const pro = useProyeccion(enc, 0.6);
  const s = pro(SOL.u, SOL.v, 0.05);
  const baja = suave(f, E("hundió") - 6, dur);
  const az = E("azul");
  const n = Math.round(interpolate(f, [E("siete") - 6, E("siete") + 4], [0, 7], clamp));
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: s.y + 60, bottom: 0, overflow: "hidden" }} />
      <SolAzul x={s.x} y={s.y - 60 + baja * 90} r={32} halo={0.3 + suave(f, az - 6, az + 6) * 0.9} f={f} />
      <TextoEscena x={540} y={380} tam={120 * pop(f, E("siete") - 6) + 1} color={ROJO} giro={-3}>{n} min</TextoEscena>
      <TextoEscena x={540} y={1060} tam={96 * pop(f, az) + 1} color={AZUL}>halo azul</TextoEscena>
    </>
  );
};

// 4. «La culpa es del polvo.»
const Polvo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = encMarte(dur, 0.5, 0.6, 1.3, 0.12);
  const pro = useProyeccion(enc);
  const s = pro(SOL.u, SOL.v, 0.05);
  const p = E("polvo");
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} />
      <SolAzul x={s.x} y={s.y} r={24} halo={0.7} f={f} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(190,120,70,0.35)", opacity: suave(f, p - 6, p + 6) }} />
      <Copos n={140} velocidad={0.5} color="#e2a070" tam={5} />
      <TextoEscena x={540} y={600} tam={170 * pop(f, p) + 1} color={ROJO} giro={-4}>POLVO</TextoEscena>
      <Impacto x={540} y={600} t={(f - p) / 8} tam={260} />
    </>
  );
};

// 5. «La atmósfera de Marte está llena de partículas finísimas, de un par de milésimas de milímetro.» Lupa.
const Lupa: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = encMarte(dur, 0.5, 0.55, 1.4, 0.1);
  const pa = E("partículas");
  const mi = E("milésimas");
  const k = pop(f, pa - 4);
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} desenfoque={9} />
      <svg style={{ position: "absolute", left: 540, top: 820, overflow: "visible" }} width={1} height={1}>
        <g transform={`scale(${k + 0.001})`} stroke={TINTA} strokeWidth={12}>
          <path d="M 200 200 L 330 330" strokeWidth={40} />
          <circle cx={0} cy={0} r={280} fill="rgba(255,235,210,0.85)" />
          {Array.from({ length: 22 }, (_, i) => (
            <circle key={i} cx={Math.cos(i * 2.4) * (40 + (i * 37) % 200) + Math.sin(f * 0.07 + i) * 8} cy={Math.sin(i * 2.4) * (40 + (i * 37) % 200) + Math.cos(f * 0.05 + i) * 8} r={6 + (i % 4) * 3} fill="#c0703a" strokeWidth={4} />
          ))}
        </g>
      </svg>
      <TextoEscena x={540} y={380} tam={88 * pop(f, pa) + 1}>partículas</TextoEscena>
      <TextoEscena x={540} y={1180} tam={110 * pop(f, mi) + 1} color={ROJO} giro={-3}>0,002 mm</TextoEscena>
    </>
  );
};

// 6. «Y ese polvo deja pasar la luz azul mejor que la de otros colores.»
const Luz: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = encMarte(dur, 0.45, 0.55, 1.35, 0.12);
  const pro = useProyeccion(enc);
  const s = pro(SOL.u, SOL.v, 0.05);
  const az = E("azul", 1);
  const co = E("colores");
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} desenfoque={5} />
      <SolAzul x={s.x} y={s.y} r={24} halo={0.6} f={f} />
      <Flecha x={s.x} y={s.y + 60} largo={600 * pop(f, az) + 1} giro={180} color={AZUL} />
      <Flecha x={s.x + 30} y={s.y + 30} largo={240 * pop(f, co) + 1} giro={110} color="#ff7a2a" />
      <Flecha x={s.x - 30} y={s.y + 30} largo={220 * pop(f, co + 3) + 1} giro={-120} color="#ffd02a" />
      <TextoEscena x={540} y={1100} tam={100 * pop(f, az) + 1} color={AZUL} giro={-3}>¡el azul pasa!</TextoEscena>
    </>
  );
};

// 7. «Por eso, al atardecer, el azul se queda pegado al Sol, justo donde estás mirando.»
const Mirando: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = encMarte(dur, 0.48, 0.58, 1.2, 0.16);
  const pro = useProyeccion(enc);
  const s = pro(SOL.u, SOL.v, 0.05);
  const p = pro(MA.yo.u - 0.04, MA.yo.v, MA.yo.d);
  const pe = E("pegado");
  const mi = E("mirando");
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} />
      <SolAzul x={s.x} y={s.y} r={24} halo={0.6 + suave(f, pe - 4, pe + 8) * 0.6} f={f} />
      <div style={{ position: "absolute", left: s.x - 130, top: s.y - 130, width: 260, height: 260, borderRadius: "50%", border: `10px dashed ${ROJO}`, opacity: suave(f, mi - 4, mi + 4) }} />
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONAUTA} luz={LUZ_LUNA} pose={{ cara: f >= mi ? "feliz" : "normal", manoA: f >= mi ? { x: -170, y: -380 } : null, mira: -0.7, parpadeo: 9 }} />
    </>
  );
};

// 8. «Además, desde allí el Sol se ve más pequeño: unas dos terceras partes de lo que lo vemos aquí.»
const Tamano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const pe = E("pequeño");
  const te = E("terceras");
  const aq = E("aquí", 0);
  return (
    <>
      <Fondo nombre="martedia" encuadre={enc} desenfoque={8} />
      <div style={{ position: "absolute", left: 300 - 150, top: 760 - 150, width: 300, height: 300, borderRadius: "50%", background: "#ffd24a", border: `8px solid ${TINTA}`, transform: `scale(${pop(f, aq - 30)})` }} />
      <TextoEscena x={300} y={980} tam={64 * pop(f, aq - 30) + 1}>Tierra</TextoEscena>
      <div style={{ position: "absolute", left: 780 - 100, top: 760 - 100, width: 200, height: 200, borderRadius: "50%", background: "#fbfdff", boxShadow: "0 0 40px 20px rgba(120,190,255,0.8)", border: `8px solid ${TINTA}`, transform: `scale(${pop(f, pe)})` }} />
      <TextoEscena x={780} y={980} tam={64 * pop(f, pe) + 1}>Marte</TextoEscena>
      <TextoEscena x={540} y={420} tam={150 * pop(f, te) + 1} color={ROJO} giro={-3}>2/3</TextoEscena>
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
      <Fondo nombre="martedia" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y9" x={540} y={880 + 312 * escala} escala={escala} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Durante el día, el cielo de Marte no es azul.»
const NoAzul: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6 - t * 0.05, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(MD.u, MD.v, MD.d);
  const az = E("azul", 3);
  return (
    <>
      <Fondo nombre="martedia" encuadre={enc} />
      <div style={{ position: "absolute", left: 540, top: 450, transform: "translate(-50%,-50%)" }}>
        <TextoEscena x={0} y={0} tam={120 * pop(f, az - 6) + 1} color={AZUL}>azul</TextoEscena>
        <div style={{ position: "absolute", left: -200, width: 400, top: -6, height: 16, background: ROJO, border: `4px solid ${TINTA}`, transform: `rotate(-8deg) scaleX(${suave(f, az, az + 6)})`, transformOrigin: "left" }} />
      </div>
      <Muneco id="y10" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONAUTA} luz={LUZ_DIA} pose={{ cara: f >= az ? "susto" : "normal", mira: 0, parpadeo: 7 }} />
    </>
  );
};

// 11. «Es de un color entre amarillento y rosado, como de caramelo.»
const Caramelo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.4 - t * 0.06, zoom: 1.3 + t * 0.15 };
  };
  const am = E("amarillento");
  const ro = E("rosado");
  const ca = E("caramelo");
  const muestra = (x: number, c: string, a: number) => (
    <div style={{ position: "absolute", left: x - 90, top: 640, width: 180, height: 180, borderRadius: 30, background: c, border: `8px solid ${TINTA}`, transform: `scale(${pop(f, a)}) rotate(${(x - 540) / 40}deg)` }} />
  );
  return (
    <>
      <Fondo nombre="martedia" encuadre={enc} />
      {muestra(300, "#e8c27a", am)}
      {muestra(540, "#e9a99a", ro)}
      {muestra(780, "#c98a4a", ca)}
      <TextoEscena x={540} y={460} tam={120 * pop(f, ca) + 1} color={ROJO} giro={-3}>caramelo</TextoEscena>
    </>
  );
};

// 12. «O sea, que en Marte todo va al revés que en la Tierra.»
const Reves: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.12 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(0.5, 0.9, 0.6);
  const rv = E("revés");
  const giro = Easing.out(Easing.back(1.6))(suave(f, rv, rv + 14, lineal)) * 180;
  return (
    <>
      <Fondo nombre="control" encuadre={enc} />
      <div style={{ position: "absolute", left: 540, top: 470, transform: `rotate(${giro}deg)` }}>
        <TextoEscena x={0} y={0} tam={130 * pop(f, rv - 10) + 1} color={ROJO}>¡AL REVÉS!</TextoEscena>
      </div>
      <Muneco id="y12" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: f >= rv ? "susto" : "chulo", manoA: { x: -150, y: -300 }, manoB: { x: 150, y: -300 }, parpadeo: 6 }} />
    </>
  );
};

// 13. «Aquí el día es azul y el atardecer, rojo.»
const Aqui: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.62, zoom: 1.12 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(TI.u, TI.v, TI.d);
  return (
    <>
      <Fondo nombre="tierra" encuadre={enc} />
      <TextoEscena x={540} y={380} tam={80} opacidad={suave(f, 0, 6)} letra="tiza">En la Tierra</TextoEscena>
      <TextoEscena x={540} y={500} tam={96 * pop(f, E("azul", 4)) + 1} color={AZUL}>día: azul</TextoEscena>
      <TextoEscena x={540} y={630} tam={96 * pop(f, E("rojo")) + 1} color={ROJO}>atardecer: rojo</TextoEscena>
      <Muneco id="y13" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BANISTA} luz={LUZ_ATARDECER} pose={{ cara: "feliz", mira: 0.5, parpadeo: 8 }} />
    </>
  );
};

// 14. «Allí el día es rojizo y el atardecer, azul.»
const Alli: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = encMarte(dur, 0.5, 0.6, 1.15, 0.14);
  const pro = useProyeccion(enc);
  const s = pro(SOL.u, SOL.v, 0.05);
  const p = pro(MA.yo.u, MA.yo.v, MA.yo.d);
  const az = E("azul", 5);
  return (
    <>
      <Fondo nombre="marte" encuadre={enc} />
      <SolAzul x={s.x} y={s.y} r={22} halo={0.4 + suave(f, az - 4, az + 6) * 0.7} f={f} />
      <TextoEscena x={540} y={380} tam={80} opacidad={suave(f, 0, 6)} letra="tiza">En Marte</TextoEscena>
      <TextoEscena x={540} y={500} tam={96 * pop(f, E("rojizo")) + 1} color="#ff8a3d">día: rojizo</TextoEscena>
      <TextoEscena x={540} y={630} tam={96 * pop(f, az) + 1} color={AZUL}>atardecer: azul</TextoEscena>
      <Muneco id="y14" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ASTRONAUTA} luz={LUZ_LUNA} pose={{ cara: "chulo", mira: -0.6, parpadeo: 10 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys112",
    fondos: ["marte", "martedia", "tierra", "control"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerInicio(false), empieza: null, entrada: "nada" },
      { C: Robot, empieza: "Lo fotografió", entrada: "barrido" },
      { C: SeHunde, empieza: "En menos", entrada: "fundido" },
      { C: Polvo, empieza: "La culpa", entrada: "barrido" },
      { C: Lupa, empieza: "La atmósfera", entrada: "barrido" },
      { C: Luz, empieza: "Y ese", entrada: "fundido" },
      { C: Mirando, empieza: "Por eso", entrada: "barrido" },
      { C: Tamano, empieza: "Además", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: NoAzul, empieza: "Durante", entrada: "barrido" },
      { C: Caramelo, empieza: "Es de un", entrada: "fundido" },
      { C: Reves, empieza: "O sea", entrada: "barrido" },
      { C: Aqui, empieza: "Aquí", vez: 1, entrada: "barrido" },
      { C: Alli, empieza: "Allí", vez: 1, entrada: "barrido" },
      { C: hacerInicio(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "fotografió" },
      { archivo: "ding.wav", en: "quince" },
      { archivo: "tictac.wav", en: "siete", vol: 0.5, corta: 30 },
      { archivo: "impacto.wav", en: "polvo" },
      { archivo: "pop.wav", en: "milésimas" },
      { archivo: "whoosh.wav", en: "azul", vez: 1 },
      { archivo: "ding.wav", en: "terceras" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "azul", vez: 3 },
      { archivo: "pop.wav", en: "caramelo" },
      { archivo: "whoosh.wav", en: "revés" },
      { archivo: "pop.wav", en: "rojo" },
      { archivo: "pop.wav", en: "rojizo" },
    ],
  },
  ASTRONAUTA,
  { bucle: "Así que" },
);
