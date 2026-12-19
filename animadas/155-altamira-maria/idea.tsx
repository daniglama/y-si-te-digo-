// Short 155 · La niña que miró al techo: María Sanz de Sautuola (8 años) vio los bisontes de Altamira en 1879;
// los expertos (Cartailhac) lo tomaron por un fraude; Sautuola murió en 1888 sin reconocimiento; tras los hallazgos
// franceses (La Mouthe, 1895; Font-de-Gaume y Les Combarelles, 1901) Cartailhac publicó «Mea culpa d'un sceptique» (1902).
// Fuentes: Museo Nacional de Altamira; Linda Hall Library; Universidad de Cantabria; Pike et al., Science (2012).
// Fondos: cueva, techo, entrada, congreso. GANCHO → HISTORIA → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const SAUTUOLA: Personaje = { ropa: "#4a3a2a", ropaOscura: "#382a1e", botones: "#c8b890", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#2a2018", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const MARIA: Personaje = { ropa: "#c84a5a", ropaOscura: "#a43a4a", botones: "#f2f2f2", sombrero: "ninguno", pelo: "#5a3a1a", moño: true, vestido: "#c84a5a", zapatos: "#2a1a10", alto: 0.72, fijo: true };
const EXPERTO: Personaje = { ropa: "#2a2a3a", ropaOscura: "#1e1e2a", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#1a1a1a", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a" };
const EXPERTO2: Personaje = { ropa: "#3a2a2a", ropaOscura: "#2a1e1e", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#5a4a3a", bigote: "#5a4a3a", zapatos: "#1a1a1a" };
const PINTOR: Personaje = { ropa: "#e8e0d0", ropaOscura: "#c8c0b0", delantal: "#8a6a4a", sombrero: "gorro", colorSombrero: "#2a2a2a", pelo: "#2a1a10", bigote: "#2a1a10", zapatos: "#1a1a1a" };
const CRITICO: Personaje = { ropa: "#2a2a3a", ropaOscura: "#1e1e2a", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#c8c8c8", bigote: "#c8c8c8", zapatos: "#1a1a1a", fijo: true };

const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);
const Suelto: React.FC<{ x: number; y: number; s: number; giro?: number; children: React.ReactNode }> = ({ x, y, s, giro = 0, children }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`}>{children}</g>
  </svg>
);

/** Bisonte pintado (estilo rupestre), mira a la derecha. */
const Bisonte: React.FC<{ x: number; y: number; s: number; color?: string; giro?: number; op?: number }> = ({ x, y, s, color = "#b8402a", giro = 0, op = 1 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g opacity={op} strokeLinejoin="round" strokeLinecap="round">
      <path d="M -170 10 Q -180 -60 -110 -80 Q -40 -150 60 -120 Q 120 -110 150 -60 Q 190 -40 185 0 Q 175 40 130 45 L 100 50 Q 40 70 -40 60 Q -140 60 -170 10 Z" fill={color} stroke="#1a1410" strokeWidth={10} />
      <path d="M 150 -70 Q 175 -105 160 -125" fill="none" stroke="#1a1410" strokeWidth={9} />
      <path d="M -110 -80 Q -30 -140 60 -120" fill="none" stroke="#1a1410" strokeWidth={14} />
      {[-120, -60, 50, 110].map((lx, i) => <path key={lx} d={`M ${lx} 50 L ${lx + (i % 2 ? 10 : -10)} 140`} stroke="#1a1410" strokeWidth={14} />)}
      <path d="M -170 0 Q -205 20 -195 60" fill="none" stroke="#1a1410" strokeWidth={8} />
      <circle cx={160} cy={-30} r={7} fill="#1a1410" />
    </g>
  </Suelto>
);

/** Techo de roca con varios bisontes que aparecen uno a uno desde `a`. */
const Rebano: React.FC<{ f: number; a: number; paso?: number }> = ({ f, a, paso = 6 }) => (
  <>
    {[
      [300, 560, 1.0, "#b8402a", -8],
      [780, 470, 0.9, "#2a2018", 6],
      [560, 880, 1.15, "#c0502a", 3],
      [250, 1180, 0.85, "#2a2018", -4],
      [820, 1150, 0.95, "#b8402a", 8],
    ].map(([x, y, s, c, g], i) => (
      <Bisonte key={i} x={x as number} y={y as number} s={(s as number) * pop(f, a + i * paso)} color={c as string} giro={g as number} op={0.9} />
    ))}
  </>
);

const Pico = (
  <g stroke={TINTA} strokeWidth={6}>
    <line x1={0} y1={0} x2={0} y2={-140} stroke="#7a4a20" strokeWidth={12} />
    <path d="M -60 -150 Q 0 -175 60 -150 L 0 -135 Z" fill="#8a8a8a" />
  </g>
);
const Farol = (
  <g stroke={TINTA} strokeWidth={5}>
    <line x1={0} y1={0} x2={0} y2={30} />
    <rect x={-22} y={30} width={44} height={56} rx={8} fill="#ffd870" />
  </g>
);
const Pincel = (
  <g stroke={TINTA} strokeWidth={5}>
    <rect x={-6} y={-110} width={12} height={110} fill="#c8a060" />
    <path d="M -10 -110 Q 0 -150 10 -110 Z" fill={ROJO} />
  </g>
);
const Papel = <rect x={-10} y={-100} width={90} height={110} fill="#f4ecd8" stroke={TINTA} strokeWidth={6} />;

const Hueso: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g fill="#f4ecd8" stroke={TINTA} strokeWidth={6}>
      <rect x={-60} y={-10} width={120} height={20} />
      <circle cx={-62} cy={-12} r={14} /><circle cx={-62} cy={12} r={14} /><circle cx={62} cy={-12} r={14} /><circle cx={62} cy={12} r={14} />
    </g>
  </Suelto>
);

type Ctx = { f: number; E: (t: string, vez?: number) => number; pro: Proyeccion; dur: number };
type Mov = [number, number, number, number, number, number];
const plano = (fondo: string, mov: Mov, dibuja: (c: Ctx) => React.ReactNode, op: { desenfoque?: number; bloom?: number; tinte?: string; vuelta?: boolean; mano?: number } = {}): React.FC<{ dur: number }> => {
  const P: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, op.vuelta === undefined ? Easing.inOut(Easing.quad) : lineal);
      const k = op.vuelta === undefined ? t : op.vuelta ? Math.sin(Math.PI * t) : t;
      return { x: mov[0] + (mov[3] - mov[0]) * k, y: mov[1] + (mov[4] - mov[1]) * k, zoom: mov[2] + (mov[5] - mov[2]) * k };
    };
    const pro = useProyeccion(enc, op.mano ?? 1);
    return (
      <>
        <Fondo nombre={fondo} encuadre={enc} desenfoque={op.desenfoque ?? 0} bloom={op.bloom} />
        {op.tinte && <div style={{ position: "absolute", inset: 0, background: op.tinte }} />}
        {dibuja({ f, E, pro, dur })}
      </>
    );
  };
  return P;
};
const M = (id: string, pro: Proyeccion, u: number, v: number, d: number, alto: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_DIA, voltear = false) => {
  const p = pro(u, v, d);
  return <Muneco key={id} id={id} x={p.x} y={p.y} escala={escalaMuneco(p, alto)} personaje={personaje} pose={pose} luz={luz} voltear={voltear} />;
};
const primerPlano = (id: string, f: number, dur: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_DIA) => {
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return <Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={personaje} pose={pose} luz={luz} />;
};

// 1 y último: dentro de la cueva, María señala el techo (bisontes arriba) y su padre excava con el farol.
const hacerCueva = (vuelta: boolean) =>
  plano(
    "cueva",
    [0.5, 0.6, 1.1, 0.5, 0.56, 1.2],
    ({ pro }) => (
      <>
        <Bisonte x={620} y={430} s={0.8} color="#b8402a" giro={-6} op={0.85} />
        <Bisonte x={330} y={640} s={0.6} color="#2a2018" giro={5} op={0.8} />
        {M("a1a", pro, 0.3, 0.93, 0.84, 0.31, SAUTUOLA, { cara: "normal", palo: { x: 90, y: -40 }, mira: 0.4, parpadeo: 9 }, LUZ_INTERIOR)}
        {M("a1b", pro, 0.66, 0.93, 0.84, 0.3, MARIA, { cara: "susto", manoB: { x: 120, y: -420 }, mira: 0.3, parpadeo: 4 }, LUZ_INTERIOR, true)}
      </>
    ),
    { vuelta, mano: 0 },
  );

const Cantabria = plano("entrada", [0.5, 0.62, 1.05, 0.5, 0.58, 1.18], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={120 * pop(f, E("Cantabria")) + 1} color="#fff" giro={-3}>
      CANTABRIA
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("setenta")) + 1} color="#f2d040" giro={2}>
      1879
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.12)" });

const Marcelino = plano("cueva", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a3", f, dur, SAUTUOLA, { cara: "normal", parpadeo: 5, mira: 0.3, habla: true }, LUZ_INTERIOR)}
    <Cartel x={540} y={300} s={pop(f, E("Marcelino"))} tam={44}>
      MARCELINO SANZ DE SAUTUOLA
    </Cartel>
  </>
), { desenfoque: 8 });

const Excava = plano("cueva", [0.45, 0.66, 1.2, 0.55, 0.64, 1.32], ({ f, E, pro }) => {
  const h = E("huesos");
  const p = pro(0.6, 0.94, 0.86);
  const golpe = Math.abs(Math.sin(f / 5));
  return (
    <>
      {M("a4", pro, 0.42, 0.93, 0.84, 0.31, SAUTUOLA, { cara: "chulo", palo: { x: 120, y: -60 - golpe * 140 }, parpadeo: 3 }, LUZ_INTERIOR)}
      <Hueso x={p.x + 60} y={p.y - 40 - 60 * pop(f, h)} s={0.8 * pop(f, h)} giro={-15} />
      <Hueso x={p.x + 180} y={p.y - 30 - 40 * pop(f, h + 6)} s={0.6 * pop(f, h + 6)} giro={20} />
      <Cartel x={540} y={330} s={pop(f, h)} tam={50}>
        BUSCANDO HUESOS
      </Cartel>
    </>
  );
});

const Hija = plano("cueva", [0.55, 0.64, 1.15, 0.45, 0.64, 1.28], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("María"))} fondo="#c84a5a" color="#fff" tam={56}>
      MARÍA, 8 AÑOS
    </Cartel>
    {M("a5a", pro, 0.32, 0.93, 0.84, 0.31, SAUTUOLA, { cara: "normal", palo: { x: 110, y: -60 - Math.abs(Math.sin(f / 5)) * 120 }, parpadeo: 3 }, LUZ_INTERIOR)}
    {M("a5b", pro, 0.68, 0.93, 0.84, 0.3, MARIA, { cara: "normal", manoB: { x: 90, y: -200 }, enMano: Farol, parpadeo: 7 }, LUZ_INTERIOR, true)}
  </>
));

const Arriba = plano("cueva", [0.5, 0.55, 1.35, 0.5, 0.5, 1.45], ({ f, E, dur }) => {
  const a = E("arriba");
  return (
    <>
      {primerPlano("a6", f, dur, MARIA, { cara: f >= a ? "susto" : "dormido", mira: f >= a ? 0.0 : 0, salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 2 }, LUZ_INTERIOR)}
      <Cartel x={540} y={330} s={pop(f, E("aburre"))} tam={46}>
        ¡QUÉ ABURRIMIENTO!
      </Cartel>
    </>
  );
}, { desenfoque: 9 });

const Bueyes = plano("cueva", [0.5, 0.58, 1.2, 0.5, 0.54, 1.3], ({ f, E, pro }) => {
  const b = E("bueyes");
  return (
    <>
      <Bisonte x={560} y={420} s={0.9 * pop(f, b)} color="#b8402a" giro={-4} />
      <Cartel x={540} y={720} s={pop(f, E("papá"))} fondo={ROJO} color="#fff" tam={50}>
        «¡MIRA, PAPÁ, BUEYES!»
      </Cartel>
      {M("a7", pro, 0.5, 0.93, 0.84, 0.32, MARIA, { cara: "feliz", manoB: { x: 110, y: -440 }, manoA: { x: -110, y: -400 }, arriba: Math.abs(Math.sin(f / 4)) * 14, parpadeo: 4 }, LUZ_INTERIOR)}
    </>
  );
});

const Techo = plano("cueva", [0.5, 0.3, 1.5, 0.5, 0.26, 1.7], ({ f, E }) => (
  <>
    <Rebano f={f} a={E("techo", 1)} />
    <Cartel x={540} y={1560} s={pop(f, E("bisontes"))} tam={50} giro={2}>
      ¡BISONTES!
    </Cartel>
  </>
), { tinte: "rgba(40,20,0,0.12)" });

const Claro = plano("cueva", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a9", f, dur, SAUTUOLA, { cara: "chulo", parpadeo: 5, habla: true }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("Edad"))} fondo="#3a6a9a" color="#fff" tam={52}>
      ¡EDAD DE HIELO!
    </Cartel>
  </>
), { desenfoque: 8 });

const Rien = plano("congreso", [0.45, 0.66, 1.15, 0.55, 0.64, 1.28], ({ f, E, pro }) => {
  const r = E("ríen");
  const risa = f >= r ? Math.abs(Math.sin((f - r) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("expertos"))} tam={50}>
        LOS EXPERTOS
      </Cartel>
      {M("a10a", pro, 0.28, 0.92, 0.82, 0.3, EXPERTO, { cara: f >= r ? "feliz" : "chulo", arriba: risa * 0.06, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("a10b", pro, 0.45, 0.92, 0.82, 0.3, EXPERTO2, { cara: f >= r ? "feliz" : "normal", arriba: risa * 0.07, manoB: { x: 120, y: -240 }, parpadeo: 8 }, LUZ_INTERIOR)}
      {M("a10c", pro, 0.75, 0.92, 0.82, 0.31, SAUTUOLA, { cara: f >= r ? "triste" : "normal", gota: f >= r ? 0.7 : 0, parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Frescos = plano("congreso", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a11", f, dur, EXPERTO, { cara: "chulo", parpadeo: 5, habla: true, manoB: { x: 150, y: -260 } }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("frescos"))} fondo={ROJO} color="#fff" tam={46}>
      «¡DEMASIADO FRESCOS!»
    </Cartel>
  </>
), { desenfoque: 8 });

const Pintor = plano("congreso", [0.55, 0.64, 1.2, 0.45, 0.62, 1.32], ({ f, E, pro }) => {
  const p = E("pintor");
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, p)} fondo={ROJO} color="#fff" tam={54}>
        ¿UN PINTOR PAGADO?
      </Cartel>
      <Bisonte x={700} y={760} s={0.55 * pop(f, p + 6)} color="#b8402a" />
      {M("a12", pro, 0.42, 0.92, 0.82, 0.31, PINTOR, { cara: "chulo", manoB: { x: 160, y: -330 + Math.sin(f / 3) * 30 }, enMano: Pincel, parpadeo: 6 }, LUZ_INTERIOR)}
    </>
  );
});

const Muere = plano("entrada", [0.5, 0.66, 1.1, 0.5, 0.62, 1.22], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={360} tam={160 * pop(f, E("ochenta")) + 1} color="#fff" giro={-2}>
      1888
    </TextoEscena>
    <Cartel x={540} y={560} s={pop(f, E("razón"))} tam={42} giro={2}>
      SIN QUE LE DEN LA RAZÓN
    </Cartel>
    {M("a13", pro, 0.5, 0.94, 0.86, 0.3, SAUTUOLA, { cara: "triste", parpadeo: 2 }, LUZ_ATARDECER)}
  </>
), { tinte: "rgba(30,10,40,0.35)" });

const Nadie = plano("cueva", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie", 1);
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("a14", f, dur, MARIA, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }, LUZ_INTERIOR)}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Francia = plano("cueva", [0.4, 0.3, 1.6, 0.6, 0.3, 1.75], ({ f, E }) => (
  <>
    <Rebano f={f} a={E("pinturas")} paso={5} />
    <Cartel x={540} y={330} s={pop(f, E("Francia"))} fondo="#3a5a9a" color="#fff" tam={56}>
      FRANCIA
    </Cartel>
  </>
), { tinte: "rgba(10,20,50,0.25)" });

/** Corte: pared con un bisonte, tapada por capas de tierra (con huesos) que suben. */
const Capas = plano("cueva", [0.5, 0.55, 1.1, 0.5, 0.57, 1.18], ({ f, E }) => {
  const s = E("selladas");
  const k = suave(f, s, s + 30);
  const ok = E("pintarlas");
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={60} y={500} width={960} height={1300} fill="#c8a880" stroke={TINTA} strokeWidth={10} rx={20} />
      </svg>
      <Bisonte x={540} y={860} s={1.3} color="#b8402a" />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {["#7a5a3a", "#9a7a50", "#6a4a2a", "#8a6a44"].map((c, i) => (
          <rect key={i} x={60} y={1800 - (i + 1) * 170 * k} width={960} height={170 * k} fill={c} stroke={TINTA} strokeWidth={6} />
        ))}
      </svg>
      {k > 0.6 && <Hueso x={300} y={1700} s={0.7} giro={10} />}
      {k > 0.8 && <Hueso x={780} y={1540} s={0.6} giro={-20} />}
      <Cartel x={540} y={330} s={pop(f, s)} tam={50}>
        SELLADAS POR LA TIERRA
      </Cartel>
      <Cartel x={540} y={490} s={pop(f, ok)} fondo="#2a8a3a" color="#fff" tam={48} giro={3}>
        ¡SON AUTÉNTICAS!
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.25)" });

const Ano1902 = plano("congreso", [0.5, 0.64, 1.1, 0.5, 0.62, 1.25], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={340} tam={160 * pop(f, E("novecientos")) + 1} color="#f2d040" giro={-2}>
      1902
    </TextoEscena>
    <Cartel x={540} y={530} s={pop(f, E("crítico"))} tam={44} giro={2}>
      SU MAYOR CRÍTICO
    </Cartel>
    {M("a18", pro, 0.5, 0.92, 0.82, 0.31, CRITICO, { cara: "normal", manoB: { x: 140, y: -300 }, enMano: Papel, parpadeo: 3 }, LUZ_INTERIOR)}
  </>
));

const Culpa = plano("congreso", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a19", f, dur, CRITICO, { cara: "triste", gota: 0.8, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("culpa"))} fondo={ROJO} color="#fff" tam={44}>
      «MEA CULPA DE UN ESCÉPTICO»
    </Cartel>
  </>
), { desenfoque: 8 });

const Hoy = plano("cueva", [0.5, 0.28, 1.5, 0.5, 0.3, 1.8], ({ f, E }) => {
  const m = E("treinta");
  return (
    <>
      <Rebano f={f} a={E("Hoy") - 20} />
      <Halo x={540} y={900} r={300 * pop(f, m) + 1} semilla={5} />
      <TextoEscena x={540} y={900} tam={130 * pop(f, m) + 1} color="#fff" giro={-2}>
        +35.000 AÑOS
      </TextoEscena>
    </>
  );
}, { tinte: "rgba(40,20,0,0.15)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys155",
    fondos: ["cueva", "entrada", "congreso"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerCueva(false), empieza: null, entrada: "nada" },
      { C: Cantabria, empieza: "Cantabria", entrada: "barrido" },
      { C: Marcelino, empieza: "Marcelino", entrada: "barrido" },
      { C: Excava, empieza: "excava", entrada: "fundido" },
      { C: Hija, empieza: "Su hija", entrada: "barrido" },
      { C: Arriba, empieza: "se aburre", entrada: "barrido" },
      { C: Bueyes, empieza: "Mira", vez: 1, entrada: "barrido" },
      { C: Techo, empieza: "El techo", entrada: "barrido" },
      { C: Claro, empieza: "Él lo", entrada: "barrido" },
      { C: Rien, empieza: "Pero los", entrada: "barrido" },
      { C: Frescos, empieza: "Dicen", entrada: "barrido" },
      { C: Pintor, empieza: "Incluso", entrada: "barrido" },
      { C: Muere, empieza: "Y muere", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Francia, empieza: "Años después", entrada: "barrido" },
      { C: Capas, empieza: "Y algunas", entrada: "barrido" },
      { C: Ano1902, empieza: "En mil", vez: 1, entrada: "barrido" },
      { C: Culpa, empieza: "Mea", entrada: "fundido" },
      { C: Hoy, empieza: "Hoy", entrada: "barrido" },
      { C: hacerCueva(true), empieza: "Tú le", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Cantabria" },
      { archivo: "ding.wav", en: "Marcelino" },
      { archivo: "golpe.wav", en: "huesos" },
      { archivo: "pop.wav", en: "María" },
      { archivo: "tictac.wav", en: "aburre", corta: 1 },
      { archivo: "ding.wav", en: "bueyes" },
      { archivo: "whoosh.wav", en: "bisontes" },
      { archivo: "pop.wav", en: "Edad" },
      { archivo: "tok.wav", en: "ríen" },
      { archivo: "golpe.wav", en: "frescos" },
      { archivo: "tok.wav", en: "pintor" },
      { archivo: "whoosh.wav", en: "ochenta", vol: 0.5 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "Francia" },
      { archivo: "golpe.wav", en: "selladas" },
      { archivo: "ding.wav", en: "pintarlas" },
      { archivo: "pop.wav", en: "novecientos" },
      { archivo: "impacto.wav", en: "culpa", vol: 0.6 },
      { archivo: "aplausos.wav", en: "treinta", vol: 0.5, corta: 1 },
    ],
  },
  MARIA,
  { bucle: "Tú le" },
);
