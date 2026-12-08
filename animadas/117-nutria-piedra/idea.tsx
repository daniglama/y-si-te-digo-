// Short 117 · Las nutrias marinas guardan su piedra favorita en un bolsillo. Fondos: muelle, fondo, frio, laboratorio.
// Guion: animadas/117-nutria-piedra/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const BIOLOGA: Personaje = { ropa: "#e7a33a", ropaOscura: "#c4862a", botones: null, bufanda: "#2f6fb0", sombrero: "gorra", colorSombrero: "#2f6fb0", pelo: "#5a3a22", zapatos: "#3a2a20" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad) medido en los mapas de profundidad.
const MU = { u: 0.42, v: 0.9, d: 0.82 };
const LA = { u: 0.4, v: 0.9, d: 0.69 };

const PIEL = "#7a5236";
const PIEL_OSC = "#5e3e28";
const CARA = "#d9c3a0";

/** Piedra gris (centro x,y, radio r). */
const Piedra: React.FC<{ x: number; y: number; r: number; brillo?: boolean }> = ({ x, y, r, brillo }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <path d={`M ${-r} ${r * 0.1} C ${-r} ${-r * 0.7} ${r * 0.5} ${-r * 0.9} ${r} ${-r * 0.2} C ${r * 1.1} ${r * 0.5} ${-r * 0.3} ${r * 0.8} ${-r} ${r * 0.1} Z`} fill="#8c9096" stroke={TINTA} strokeWidth={Math.max(4, r * 0.12)} />
    {brillo && <ellipse cx={-r * 0.2} cy={-r * 0.3} rx={r * 0.3} ry={r * 0.12} fill="#c8ccd2" />}
  </svg>
);

/** Almeja (centro x,y). */
const Almeja: React.FC<{ x: number; y: number; r: number; rota?: boolean }> = ({ x, y, r, rota }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g stroke={TINTA} strokeWidth={Math.max(3, r * 0.1)} strokeLinejoin="round">
      <path d={`M ${-r} ${r * 0.3} Q 0 ${-r * 1.3} ${r} ${r * 0.3} Z`} fill="#e9dcc4" />
      <path d={`M ${-r * 0.5} ${r * 0.2} L ${-r * 0.2} ${-r * 0.5} M 0 ${r * 0.25} L 0 ${-r * 0.62} M ${r * 0.5} ${r * 0.2} L ${r * 0.2} ${-r * 0.5}`} fill="none" strokeWidth={Math.max(2, r * 0.06)} />
      {rota && <path d={`M ${-r * 0.3} ${-r * 0.6} L ${-r * 0.05} ${-r * 0.1} L ${-r * 0.3} ${r * 0.25}`} fill="none" stroke={ROJO} />}
    </g>
  </svg>
);

/** Nutria marina flotando boca arriba (cabeza a la izquierda). giro en grados (90 = buceando hacia abajo). */
const Nutria: React.FC<{ x: number; y: number; k: number; f: number; piedra?: boolean; bolsa?: number; golpe?: number; cara?: "feliz" | "triste" | "normal"; giro?: number; olas?: boolean }> = ({ x, y, k, f, piedra, bolsa = 0, golpe = 0, cara = "feliz", giro = 0, olas = true }) => {
  const ondula = olas ? Math.sin(f * 0.12) * 8 : 0;
  const parpadeo = f % 90 < 3;
  const mano = -40 - golpe * 50;
  return (
    <svg style={{ position: "absolute", left: x, top: y + ondula, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        {/* cola */}
        <path d="M 150 10 Q 260 -10 300 -60 Q 270 30 150 50 Z" fill={PIEL_OSC} />
        {/* patas traseras hacia arriba */}
        <ellipse cx={170} cy={-55} rx={45} ry={22} fill={PIEL_OSC} transform="rotate(-35 170 -55)" />
        {/* cuerpo */}
        <ellipse cx={20} cy={10} rx={190} ry={70} fill={PIEL} />
        <ellipse cx={10} cy={-10} rx={140} ry={38} fill="#8e6444" stroke="none" />
        {/* bolsillo bajo el brazo */}
        {bolsa > 0 && <path d={`M -70 30 Q -20 ${70 + bolsa * 20} 30 30`} fill={PIEL_OSC} stroke={ROJO} strokeWidth={9 * bolsa} />}
        {/* piedra en la barriga */}
        {piedra && <path d="M -20 -60 C -30 -100 40 -110 55 -70 C 65 -45 -5 -35 -20 -60 Z" fill="#8c9096" />}
        {/* cabeza */}
        <circle cx={-190} cy={-20} r={78} fill={CARA} />
        <circle cx={-232} cy={-88} r={16} fill={PIEL} />
        <circle cx={-148} cy={-88} r={16} fill={PIEL} />
        {parpadeo || cara === "triste" ? (
          <path d="M -222 -32 h 18 M -176 -32 h 18" strokeWidth={6} />
        ) : (
          <>
            <circle cx={-212} cy={-32} r={10} fill={TINTA} />
            <circle cx={-168} cy={-32} r={10} fill={TINTA} />
          </>
        )}
        <ellipse cx={-190} cy={-4} rx={20} ry={13} fill={TINTA} />
        <path d={cara === "triste" ? "M -208 30 Q -190 18 -172 30" : "M -208 20 Q -190 38 -172 20"} fill="none" strokeWidth={5} />
        <path d="M -230 0 L -280 -10 M -230 10 L -282 14 M -150 0 L -100 -10 M -150 10 L -98 14" strokeWidth={3} />
        {/* brazos */}
        <ellipse cx={-80} cy={mano} rx={34} ry={22} fill={PIEL_OSC} />
        <ellipse cx={0} cy={mano - 10} rx={34} ry={22} fill={PIEL_OSC} />
      </g>
      {olas && (
        <path d={`M ${-320 * k} ${40 * k} q ${80 * k} ${-30 * k} ${160 * k} 0 t ${160 * k} 0 t ${160 * k} 0 t ${160 * k} 0`} fill="none" stroke="#e8f4ff" strokeWidth={10 * k + 2} strokeLinecap="round" opacity={0.85} />
      )}
    </svg>
  );
};

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

/** Muela grande (centro x,y). */
const Diente: React.FC<{ x: number; y: number; k: number; roto?: boolean }> = ({ x, y, k, roto }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -110 -120 C -110 -170 -40 -170 0 -140 C 40 -170 110 -170 110 -120 C 115 -40 90 0 70 80 C 60 130 30 130 20 80 L 0 20 L -20 80 C -30 130 -60 130 -70 80 C -90 0 -115 -40 -110 -120 Z" fill="#fbfaf2" />
      {roto && <path d="M -40 -150 L -10 -90 L -40 -40 L 0 10" fill="none" stroke={ROJO} strokeWidth={10} />}
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: la bióloga en el muelle; una nutria flota con su piedra.
const hacerMuelle = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(MU.u - 0.1, MU.v, MU.d);
    return (
      <>
        <Fondo nombre="muelle" encuadre={enc} />
        <Nutria x={720} y={560} k={0.55} f={f} piedra bolsa={0} />
        <Muneco id="n1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: "susto", manoB: { x: 170, y: -330 }, mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Bajo cada brazo tienen un pliegue de piel suelta, como una bolsa.» Primer plano de la nutria y flecha al bolsillo.
const Bolsillo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const bo = E("pliegue");
  return (
    <>
      <Fondo nombre="frio" encuadre={enc} desenfoque={6} />
      <Nutria x={600} y={860} k={1.5} f={f} bolsa={suave(f, E("pliegue"), E("pliegue") + 8)} />
      <Flecha x={420} y={1180} largo={180 * pop(f, E("brazo")) + 1} giro={-10} />
      <TextoEscena x={540} y={380} tam={120 * pop(f, bo) + 1} color={ROJO} giro={-4}>
        ¡un bolsillo!
      </TextoEscena>
      <Impacto x={540} y={380} t={(f - bo) / 8} tam={300} />
    </>
  );
};

// 3. «Ahí guardan la comida que recogen en el fondo del mar.» Bucea hacia las almejas.
const Comida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const t = suave(f, 0, dur, lineal);
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55 + suave(g, 0, dur, lineal) * 0.08, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const co = E("comida");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      {[0, 1, 2, 3].map((i) => (
        <Almeja key={i} x={300 + i * 160} y={1150 + (i % 2) * 40} r={55 * pop(f, co + i * 3) + 1} />
      ))}
      <Nutria x={560 - t * 80} y={300 + t * 500} k={0.8} f={f} giro={70} olas={false} />
      <TextoEscena x={540} y={360} tam={110 * pop(f, co) + 1} color="#f2d040" giro={-3}>
        comida
      </TextoEscena>
    </>
  );
};

// 4. «Y también una piedra, que se llevan en cada inmersión.»
const PiedraPlano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.52, y: 0.62, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pi = E("piedra", 1);
  const sube = suave(f, E("inmersión") - 4, dur, lineal);
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      <Halo x={540} y={1040} r={200 * suave(f, pi, pi + 8) + 1} semilla={5} color="200,230,255" />
      <Piedra x={540} y={1040 - sube * 500} r={90 * pop(f, pi) + 1} brillo />
      <TextoEscena x={540} y={420} tam={110 * pop(f, pi) + 1} color={ROJO} giro={-4}>
        + su piedra
      </TextoEscena>
      <Nutria x={560} y={760 - sube * 400} k={0.7} f={f} giro={-60} olas={false} bolsa={1} />
    </>
  );
};

// 5. «Al subir, flotan boca arriba, se ponen la piedra en la barriga y golpean las almejas.»
const Golpe: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.15 });
  const go = E("golpean");
  const ciclo = f >= go ? Math.abs(Math.sin((f - go) * 0.45)) : 0;
  const barriga = f >= E("barriga") - 4;
  return (
    <>
      <Fondo nombre="frio" encuadre={enc} />
      <Nutria x={560} y={900} k={1.3} f={f} piedra={barriga} golpe={ciclo} />
      {f >= go && <Almeja x={520} y={760 - ciclo * 60} r={45} rota={f >= go + 10} />}
      <Impacto x={540} y={780} t={((f - go) % 14) / 8} tam={200} />
      <TextoEscena x={540} y={360} tam={110 * pop(f, E("boca")) + 1} giro={-3}>
        boca arriba
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={120 * pop(f, go) + 1} color={ROJO} giro={4}>
        ¡crac!
      </TextoEscena>
    </>
  );
};

// 6. «Y lo necesitan: cada día comen una cuarta parte de su peso.»
const Peso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(MU.u - 0.12, MU.v, MU.d);
  const cu = E("cuarta");
  return (
    <>
      <Fondo nombre="muelle" encuadre={enc} desenfoque={3} />
      <TextoEscena x={600} y={360} tam={90 * pop(f, E("cada")) + 1}>cada día</TextoEscena>
      <TextoEscena x={600} y={540} tam={170 * pop(f, cu) + 1} color={ROJO} giro={-4}>
        25 %
      </TextoEscena>
      <TextoEscena x={600} y={700} tam={80 * pop(f, E("peso")) + 1}>de su peso</TextoEscena>
      <Impacto x={600} y={540} t={(f - cu) / 8} tam={300} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Almeja key={i} x={620 + (i % 3) * 110 - (i > 2 ? 55 : 0)} y={1120 - (i > 2 ? 70 : 0)} r={55 * pop(f, cu + i * 2) + 1} />
      ))}
      <Muneco id="n6" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: f >= cu ? "susto" : "normal", salto: f >= cu ? Math.max(0, 1 - (f - cu) / 8) : 0, mira: 0.6, parpadeo: 6 }} />
    </>
  );
};

// 7. «No tienen grasa: las abriga el pelaje más denso del reino animal.»
const Pelaje: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.58, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.15 });
  const gr = E("grasa");
  const pe = E("pelaje");
  return (
    <>
      <Fondo nombre="frio" encuadre={enc} />
      <Nutria x={560} y={980} k={1.1} f={f} />
      <TextoEscena x={540} y={340} tam={110 * pop(f, gr) + 1} giro={-3}>
        sin grasa
      </TextoEscena>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <path d={`M ${330} ${380} L ${330 + 420 * suave(f, gr + 6, gr + 12)} ${300}`} stroke={ROJO} strokeWidth={18} strokeLinecap="round" />
      </svg>
      <TextoEscena x={540} y={540} tam={130 * pop(f, pe) + 1} color="#f2d040" giro={3}>
        pelaje
      </TextoEscena>
      <TextoEscena x={540} y={680} tam={90 * pop(f, E("denso")) + 1} giro={3}>
        el más denso
      </TextoEscena>
      <Halo x={560} y={960} r={330 * suave(f, pe, pe + 10) + 1} semilla={7} color="255,230,170" />
    </>
  );
};

// 8. «Hasta un millón de pelos en un trozo de piel del tamaño de un sello.»
const Millon: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const mi = E("millón");
  const se = E("sello");
  const k = pop(f, se);
  return (
    <>
      <Fondo nombre="frio" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={360} tam={130 * pop(f, mi) + 1} color={ROJO} giro={-4}>
        1.000.000
      </TextoEscena>
      <TextoEscena x={540} y={510} tam={90 * pop(f, E("pelos")) + 1}>de pelos</TextoEscena>
      <Impacto x={540} y={360} t={(f - mi) / 8} tam={320} />
      <div style={{ position: "absolute", left: 540, top: 900, width: 300, height: 360, transform: `translate(-50%,-50%) rotate(-5deg) scale(${k + 0.001})`, background: PIEL, border: "14px dashed #f2ede0", boxShadow: `0 0 0 8px ${TINTA}`, backgroundImage: `repeating-linear-gradient(80deg, ${PIEL_OSC} 0 3px, transparent 3px 9px)` }} />
      <TextoEscena x={540} y={1150} tam={80 * k + 1}>tamaño sello</TextoEscena>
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
      <Fondo nombre="muelle" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="n9" x={540} y={880 + 312 * escala} escala={escala} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10, 11. El estudio en el laboratorio: 2024, casi 200 nutrias; sobre todo hembras.
const hacerLab = (paso: 0 | 1): React.FC<{ dur: number }> => {
  const C: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + paso * 0.06 + suave(g, 0, dur, lineal) * 0.1 });
    const pro = useProyeccion(enc);
    const p = pro(LA.u - 0.1, LA.v, LA.d);
    const a = paso === 0 ? E("veinticuatro") : E("hembras");
    const b = paso === 0 ? E("doscientas") : E("piedras");
    return (
      <>
        <Fondo nombre="laboratorio" encuadre={enc} />
        {paso === 0 ? (
          <>
            <TextoEscena x={620} y={340} tam={130 * pop(f, a) + 1} color="#f2d040" giro={-3}>
              2024
            </TextoEscena>
            <TextoEscena x={640} y={520} tam={100 * pop(f, b) + 1} color={ROJO} giro={3}>
              196 nutrias
            </TextoEscena>
          </>
        ) : (
          <>
            <TextoEscena x={640} y={340} tam={90 * pop(f, b) + 1}>con piedra...</TextoEscena>
            <TextoEscena x={640} y={520} tam={130 * pop(f, a) + 1} color={ROJO} giro={-4}>
              HEMBRAS
            </TextoEscena>
            <Impacto x={640} y={520} t={(f - a) / 8} tam={300} />
            <Piedra x={760} y={760} r={70 * pop(f, b)} brillo />
          </>
        )}
        <Muneco id={`n1${paso}`} x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={BIOLOGA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "chulo" : "normal", manoB: { x: 160, y: -360 }, mira: 0.6, parpadeo: 7 + paso }} />
      </>
    );
  };
  return C;
};

// 12. «Y gracias a esas piedras, tenían los dientes mucho menos rotos.»
const Dientes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const di = E("dientes");
  const me = E("menos");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={10} />
      <Diente x={330} y={820} k={1.1 * pop(f, di) + 0.001} roto />
      <Diente x={750} y={820} k={1.1 * pop(f, me) + 0.001} />
      <Halo x={750} y={800} r={240 * suave(f, me, me + 8) + 1} semilla={2} color="255,240,180" />
      <TextoEscena x={330} y={1120} tam={70 * pop(f, di) + 1}>sin piedra</TextoEscena>
      <TextoEscena x={750} y={1120} tam={70 * pop(f, me) + 1} color="#7bc043">con piedra</TextoEscena>
      <TextoEscena x={540} y={380} tam={110 * pop(f, me) + 1} color={ROJO} giro={-3}>
        menos rotos
      </TextoEscena>
    </>
  );
};

// 13. «Porque una nutria con los dientes rotos no puede comer.»
const NoCome: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const co = E("comer");
  return (
    <>
      <Fondo nombre="frio" encuadre={enc} />
      <Nutria x={560} y={980} k={1.1} f={f} cara="triste" />
      <Almeja x={540} y={560} r={90 * pop(f, E("puede")) + 1} />
      <svg style={{ position: "absolute", left: 540, top: 560, overflow: "visible" }} width={1} height={1}>
        <g stroke={ROJO} strokeWidth={22} strokeLinecap="round" opacity={suave(f, co, co + 4)}>
          <path d="M -130 -130 L 130 130 M 130 -130 L -130 130" />
        </g>
      </svg>
      <TextoEscena x={540} y={320} tam={110 * pop(f, co) + 1} color={ROJO} giro={-3}>
        no puede comer
      </TextoEscena>
    </>
  );
};

// 14. «Esa piedra no es un juguete: es lo que la mantiene con vida.»
const Vida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.15 });
  const vi = E("vida");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} bloom={0.8} />
      <Halo x={540} y={900} r={380 * suave(f, vi - 4, vi + 10) + 1} semilla={9} color="255,230,150" />
      <Piedra x={540} y={900} r={150} brillo />
      <TextoEscena x={540} y={380} tam={90 * pop(f, E("juguete")) + 1} letra="tiza" giro={-3}>
        no es un juguete...
      </TextoEscena>
      <TextoEscena x={540} y={580} tam={140 * pop(f, vi) + 1} color="#f2d040" giro={3}>
        ¡es su vida!
      </TextoEscena>
      <Impacto x={540} y={580} t={(f - vi) / 8} tam={320} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys117",
    fondos: ["muelle", "fondo", "frio", "laboratorio"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerMuelle(false), empieza: null, entrada: "nada" },
      { C: Bolsillo, empieza: "Bajo cada", entrada: "barrido" },
      { C: Comida, empieza: "Ahí guardan", entrada: "barrido" },
      { C: PiedraPlano, empieza: "Y también", entrada: "fundido" },
      { C: Golpe, empieza: "Al subir", entrada: "barrido" },
      { C: Peso, empieza: "Y lo necesitan", entrada: "barrido" },
      { C: Pelaje, empieza: "No tienen", entrada: "fundido" },
      { C: Millon, empieza: "Hasta un millón", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: hacerLab(0), empieza: "En dos mil", entrada: "barrido" },
      { C: hacerLab(1), empieza: "Las que", entrada: "fundido" },
      { C: Dientes, empieza: "Y gracias", entrada: "barrido" },
      { C: NoCome, empieza: "Porque una", entrada: "barrido" },
      { C: Vida, empieza: "Esa piedra", entrada: "fundido" },
      { C: hacerMuelle(true), empieza: "Así que la próxima", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "bolsa" },
      { archivo: "whoosh.wav", en: "comida" },
      { archivo: "ding.wav", en: "piedra", vez: 1 },
      { archivo: "golpe.wav", en: "golpean" },
      { archivo: "impacto.wav", en: "cuarta" },
      { archivo: "pop.wav", en: "pelaje" },
      { archivo: "impacto.wav", en: "millón" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "doscientas" },
      { archivo: "ding.wav", en: "hembras" },
      { archivo: "pop.wav", en: "menos" },
      { archivo: "golpe.wav", en: "comer" },
      { archivo: "impacto.wav", en: "vida" },
    ],
  },
  BIOLOGA,
  { bucle: "Así que la próxima" },
);
