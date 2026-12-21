// Short 156 · La barca de pantano de Higgins (Segunda Guerra Mundial): Andrew Higgins construía barcas de poco calado
// para los pantanos de Luisiana (Eureka); la Marina rechazó sus ofertas y prefirió sus diseños; en 1938 los marines las
// probaron y ganó la Eureka; añadió rampa (LCVP); Higgins Industries hizo >20.000 barcas; Día D; hélice en un túnel
// bajo el casco para encallar y salir marcha atrás; Eisenhower: «el hombre que nos ganó la guerra» (Ambrose, 1964).
// Fuentes: The National WWII Museum; Smithsonian Magazine; 64 Parishes (Louisiana Endowment for the Humanities).
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const HIGGINS: Personaje = { ropa: "#6a5a40", ropaOscura: "#544630", botones: "#e8d8b0", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#3a2e20", pelo: "#4a3a2a", zapatos: "#1a1a1a", fijo: true };
const ALMIRANTE: Personaje = { ropa: "#1e2a4a", ropaOscura: "#141e38", botones: "#e8c860", bufanda: "#f2f2f2", sombrero: "gorra", colorSombrero: "#f2f2f2", pelo: "#9a9a9a", bigote: "#9a9a9a", zapatos: "#1a1a1a", fijo: true };
const OFICIAL: Personaje = { ropa: "#1e2a4a", ropaOscura: "#141e38", botones: "#e8c860", sombrero: "gorra", colorSombrero: "#f2f2f2", pelo: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const MARINE: Personaje = { ropa: "#5a6a3a", ropaOscura: "#46542c", botones: "#c8b880", sombrero: "gorra", colorSombrero: "#4a5a2a", pelo: "#5a3a1a", zapatos: "#2a1a10", fijo: true };
const SOLDADO: Personaje = { ropa: "#5a6a3a", ropaOscura: "#46542c", botones: "#c8b880", sombrero: "gorro", colorSombrero: "#4a5a2a", pelo: "#5a3a1a", zapatos: "#2a1a10", fijo: true };
const GENERAL: Personaje = { ropa: "#6a6a4a", ropaOscura: "#54543a", botones: "#e8c860", bufanda: "#c8b890", sombrero: "ninguno", pelo: "#c8b890", zapatos: "#2a1a10", fijo: true };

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


/** Barca vista de lado (proa a la derecha). rampa: 0 cerrada … 1 bajada. gris = diseño de la Marina. */
const Barca: React.FC<{ x: number; y: number; s: number; rampa?: number; gris?: boolean; voltear?: boolean; balanceo?: number }> = ({ x, y, s, rampa = -1, gris = false, voltear = false, balanceo = 0 }) => {
  const casco = gris ? "#7a828c" : "#a8683a";
  const borde = gris ? "#5a626c" : "#7a4a24";
  return (
    <Suelto x={x} y={y} s={s} giro={balanceo}>
      <g transform={voltear ? "scale(-1,1)" : undefined} strokeLinejoin="round" stroke={TINTA} strokeWidth={8}>
        <path d="M -230 -70 L 190 -70 Q 240 -60 250 -20 L 230 30 Q 120 50 -200 40 Q -235 30 -230 -70 Z" fill={casco} />
        <path d="M -230 -70 L 190 -70" stroke={borde} strokeWidth={14} />
        {[-150, -60, 30, 120].map((px) => <line key={px} x1={px} y1={-62} x2={px - 6} y2={36} stroke={borde} strokeWidth={5} />)}
        <rect x={-210} y={-120} width={70} height={50} fill={gris ? "#9aa2ac" : "#d8c8a0"} />
        {rampa >= 0 && (
          <g transform={`translate(205 30) rotate(${-90 + 90 * rampa})`}>
            <rect x={0} y={-16} width={110} height={32} fill={gris ? "#8a929c" : "#c88a50"} />
          </g>
        )}
      </g>
    </Suelto>
  );
};
const Agua: React.FC<{ y: number; f: number; color?: string }> = ({ y, f, color = "rgba(70,120,150,0.55)" }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
    <path d={`M 0 ${y} ${Array.from({ length: 13 }, (_, i) => `Q ${i * 90 + 45} ${y + Math.sin(f / 6 + i) * 14 - 12} ${(i + 1) * 90} ${y}`).join(" ")} L 1080 1920 L 0 1920 Z`} fill={color} />
  </svg>
);
const Martillo = (
  <g stroke={TINTA} strokeWidth={5}>
    <rect x={-6} y={-110} width={12} height={110} fill="#c8a060" />
    <rect x={-30} y={-135} width={60} height={30} fill="#8a8a8a" />
  </g>
);
const Plano = <rect x={-10} y={-100} width={120} height={80} fill="#cfe0f0" stroke={TINTA} strokeWidth={6} />;

/** Escala de la barca según la profundidad del punto. */
const sb = (p: { px: number }, k: number) => (p.px * k) / 1000;

// 1 y último: pantano, Higgins en el muelle junto a su barca.
const hacerPantano = (vuelta: boolean) =>
  plano(
    "pantano",
    [0.45, 0.68, 1.08, 0.48, 0.64, 1.18],
    ({ f, pro }) => {
      const b = pro(0.6, 0.8, 0.78);
      return (
        <>
          <Barca x={b.x} y={b.y} s={sb(b, 0.55)} balanceo={Math.sin(f / 9) * 2} />
          {M("h1", pro, 0.3, 0.88, 0.85, 0.31, HIGGINS, { cara: "chulo", manoB: { x: 150, y: -250 }, mira: 0.5, parpadeo: 4 })}
        </>
      );
    },
    { vuelta, mano: 0 },
  );

const Guerra = plano("playa", [0.5, 0.6, 1.1, 0.5, 0.56, 1.25], ({ f, E, pro }) => {
  const b = pro(0.5, 0.86, 0.75);
  const g = E("Segunda");
  return (
    <>
      <Barca x={b.x - 200 + 200 * suave(f, 0, 40)} y={b.y} s={sb(b, 0.6)} rampa={0} />
      <TextoEscena x={540} y={380} tam={120 * pop(f, g) + 1} color="#fff" giro={-3}>
        ¿LA GUERRA?
      </TextoEscena>
    </>
  );
}, { tinte: "rgba(30,40,60,0.2)" });

const NuevaOrleans = plano("taller", [0.5, 0.5, 1.05, 0.5, 0.58, 1.2], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={90 * pop(f, E("Nueva")) + 1} color="#fff" giro={-3}>
      NUEVA ORLEANS
    </TextoEscena>
    <TextoEscena x={540} y={540} tam={130 * pop(f, E("años")) + 1} color="#f2d040" giro={2}>
      AÑOS 30
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.12)" });

const Andrew = plano("taller", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("h3", f, dur, HIGGINS, { cara: "chulo", parpadeo: 5, mira: 0.3, habla: true }, LUZ_INTERIOR)}
    <Cartel x={540} y={300} s={pop(f, E("Andrew"))} tam={54}>
      ANDREW HIGGINS
    </Cartel>
  </>
), { desenfoque: 8 });

const Fabrica = plano("taller", [0.45, 0.68, 1.15, 0.55, 0.66, 1.28], ({ f, E, pro }) => {
  const b = pro(0.6, 0.9, 0.8);
  const golpe = Math.abs(Math.sin(f / 4));
  return (
    <>
      <Barca x={b.x} y={b.y - 40} s={sb(b, 0.6)} />
      {M("h4", pro, 0.25, 0.93, 0.85, 0.3, HIGGINS, { cara: "feliz", manoB: { x: 150, y: -200 - golpe * 120 }, enMano: Martillo, parpadeo: 3 }, LUZ_INTERIOR)}
      <Cartel x={540} y={330} s={pop(f, E("pantanos"))} tam={50}>
        PARA LOS PANTANOS
      </Cartel>
    </>
  );
});

const Planas = plano("pantano", [0.5, 0.72, 1.12, 0.5, 0.7, 1.25], ({ f, E, pro }) => {
  const s = E("suben");
  const k = suave(f, s - 10, s + 25);
  const b = pro(0.62 - 0.3 * k, 0.86, 0.85);
  return (
    <>
      <Barca x={b.x} y={b.y - 30 * k} s={sb(b, 0.5)} voltear balanceo={-6 * k} />
      <Cartel x={540} y={330} s={pop(f, E("planas"))} tam={56}>
        ¡PLANAS!
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, E("romperse"))} fondo="#2a8a3a" color="#fff" tam={44} giro={3}>
        SUBEN A LA ORILLA
      </Cartel>
    </>
  );
});

const Insiste = plano("oficina", [0.5, 0.66, 1.12, 0.5, 0.62, 1.25], ({ f, E, pro }) => (
  <>
    {M("h6", pro, 0.5, 0.93, 0.68, 0.31, HIGGINS, { cara: "enfadado", manoB: { x: 160, y: -340 + Math.sin(f / 3) * 30 }, enMano: Plano, habla: true, parpadeo: 2 }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("necesita"))} fondo={ROJO} color="#fff" tam={44}>
      «¡LA MARINA LAS NECESITA!»
    </Cartel>
  </>
));

const Rie = plano("oficina", [0.45, 0.66, 1.15, 0.55, 0.64, 1.28], ({ f, E, pro }) => {
  const r = E("ríe");
  const risa = f >= r ? Math.abs(Math.sin((f - r) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("Marina", 1))} tam={54}>
        LA MARINA
      </Cartel>
      {M("h7a", pro, 0.28, 0.93, 0.67, 0.3, ALMIRANTE, { cara: f >= r ? "feliz" : "chulo", arriba: risa * 0.06, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("h7b", pro, 0.47, 0.93, 0.67, 0.3, OFICIAL, { cara: f >= r ? "feliz" : "normal", arriba: risa * 0.07, manoB: { x: 120, y: -240 }, parpadeo: 8 }, LUZ_INTERIOR)}
      {M("h7c", pro, 0.75, 0.93, 0.68, 0.31, HIGGINS, { cara: f >= r ? "triste" : "normal", gota: f >= r ? 0.7 : 0, parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Constructor = plano("oficina", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("h8", f, dur, ALMIRANTE, { cara: "chulo", parpadeo: 5, habla: true, manoB: { x: 150, y: -260 } }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("constructor"))} fondo={ROJO} color="#fff" tam={44}>
      «¿UN BARQUERO DE PANTANO?»
    </Cartel>
  </>
), { desenfoque: 8 });

const Largas = plano("oficina", [0.55, 0.64, 1.2, 0.45, 0.62, 1.32], ({ f, E, pro }) => {
  const b = pro(0.62, 0.9, 0.62);
  return (
    <>
      <Barca x={b.x} y={b.y - 120} s={sb(b, 0.45) * pop(f, E("diseños"))} gris />
      <Cartel x={540} y={330} s={pop(f, E("Prefieren"))} tam={46}>
        SU PROPIO DISEÑO
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, E("largas"))} fondo={ROJO} color="#fff" tam={50} giro={3}>
        «YA LE LLAMAREMOS»
      </Cartel>
      {M("h9", pro, 0.3, 0.93, 0.67, 0.3, ALMIRANTE, { cara: "chulo", manoB: { x: 160, y: -200 }, parpadeo: 6 }, LUZ_INTERIOR)}
    </>
  );
});

const Ano1938 = plano("playa", [0.5, 0.62, 1.05, 0.5, 0.58, 1.18], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={380} tam={170 * pop(f, E("ocho")) + 1} color="#fff" giro={-2}>
      1938
    </TextoEscena>
    <Cartel x={540} y={580} s={pop(f, E("Hasta"))} tam={46} giro={2}>
      LA PRUEBA
    </Cartel>
  </>
), { tinte: "rgba(20,30,60,0.2)" });

const Carrera = plano("playa", [0.5, 0.7, 1.12, 0.5, 0.68, 1.22], ({ f, E, pro }) => {
  const a = pro(0.5, 0.82, 0.72);
  const b = pro(0.5, 0.92, 0.86);
  const t = suave(f, 0, 70, lineal);
  return (
    <>
      <LineasVelocidad cx={540} cy={1000} t={f / 12} n={18} />
      <Barca x={120 + 650 * t} y={a.y} s={sb(a, 0.45)} gris />
      <Barca x={120 + 800 * t} y={b.y} s={sb(b, 0.5)} balanceo={Math.sin(f / 3) * 3} />
      <Cartel x={540} y={330} s={pop(f, E("marines"))} fondo="#4a5a2a" color="#fff" tam={50}>
        PRUEBA DE LOS MARINES
      </Cartel>
    </>
  );
});

const Gana = plano("playa", [0.5, 0.66, 1.15, 0.5, 0.64, 1.3], ({ f, E, pro }) => {
  const g = E("gana");
  const b = pro(0.68, 0.86, 0.8);
  return (
    <>
      <Barca x={b.x} y={b.y} s={sb(b, 0.5)} />
      {M("h12a", pro, 0.28, 0.93, 0.86, 0.3, HIGGINS, { cara: f >= g ? "feliz" : "normal", salto: f >= g ? Math.max(0, 1 - (f - g) / 8) : 0, manoA: { x: -120, y: -430 }, manoB: { x: 120, y: -430 }, parpadeo: 2 })}
      {M("h12b", pro, 0.48, 0.93, 0.86, 0.3, MARINE, { cara: "feliz", manoB: { x: 130, y: -300 }, parpadeo: 6 })}
      <Cartel x={540} y={330} s={pop(f, g)} fondo="#2a8a3a" color="#fff" tam={64}>
        ¡GANA!
      </Cartel>
    </>
  );
});

const Nadie = plano("taller", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("h13", f, dur, HIGGINS, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }, LUZ_INTERIOR)}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Rampa = plano("taller", [0.5, 0.66, 1.15, 0.5, 0.64, 1.28], ({ f, E, pro }) => {
  const r = E("rampa");
  const b = pro(0.45, 0.9, 0.84);
  const k = suave(f, r, r + 25);
  return (
    <>
      <Barca x={b.x} y={b.y - 40} s={sb(b, 0.62)} rampa={k} />
      <Cartel x={540} y={330} s={pop(f, r)} fondo={ROJO} color="#fff" tam={60}>
        + RAMPA
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, E("vehículos"))} tam={42} giro={3}>
        SOLDADOS Y VEHÍCULOS
      </Cartel>
    </>
  );
});

const Miles = plano("taller", [0.5, 0.52, 1.05, 0.5, 0.56, 1.2], ({ f, E }) => {
  const a = E("empresa");
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <Barca key={i} x={190 + (i % 3) * 350} y={640 + Math.floor(i / 3) * 170} s={0.55 * pop(f, a + i * 3)} rampa={0} />
      ))}
      <Halo x={540} y={420} r={260 * pop(f, E("veinte")) + 1} semilla={4} />
      <TextoEscena x={540} y={420} tam={150 * pop(f, E("veinte")) + 1} color="#fff" giro={-2}>
        +20.000
      </TextoEscena>
    </>
  );
}, { tinte: "rgba(20,10,0,0.25)" });

const DiaD = plano("playa", [0.5, 0.5, 1.05, 0.5, 0.58, 1.2], ({ f, E }) => {
  const t = suave(f, 0, 60, lineal);
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <Barca key={i} x={180 + i * 240} y={640 + 60 * t + (i % 2) * 40} s={0.3 + 0.06 * t} rampa={0} balanceo={Math.sin(f / 5 + i) * 3} />
      ))}
      <TextoEscena x={540} y={340} tam={150 * pop(f, E("Día")) + 1} color="#fff" giro={-3}>
        DÍA D
      </TextoEscena>
      <Cartel x={540} y={1050} s={pop(f, E("cientos"))} tam={44} giro={2}>
        6 DE JUNIO DE 1944
      </Cartel>
    </>
  );
}, { tinte: "rgba(30,40,60,0.25)" });

const Llevan = plano("playa", [0.45, 0.7, 1.12, 0.55, 0.68, 1.25], ({ f, E, pro }) => {
  const l = E("llevan");
  const b = pro(0.72, 0.86, 0.8);
  const paso = (i: number) => suave(f, l + i * 8, l + i * 8 + 50, lineal);
  return (
    <>
      <Barca x={b.x} y={b.y} s={sb(b, 0.55)} rampa={suave(f, 0, 12)} voltear />
      {[0, 1, 2].map((i) => M(`h17${i}`, pro, 0.52 + i * 0.09 - 0.25 * paso(i), 0.92, 0.86, 0.29, SOLDADO, { cara: "normal", andar: f / 3 + i, parpadeo: i * 3 }))}
      <Cartel x={540} y={330} s={pop(f, E("Normandía"))} tam={54}>
        NORMANDÍA
      </Cartel>
    </>
  );
}, { tinte: "rgba(30,40,60,0.18)" });

/** Corte de la barca: hélice dentro de un túnel bajo el casco. */
const Secreto = plano("playa", [0.5, 0.6, 1.1, 0.5, 0.6, 1.18], ({ f, E }) => {
  const h = E("hélice");
  const t = E("túnel");
  const giro = Math.sin(f / 1.5);
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <rect x={0} y={1000} width={1080} height={920} fill="rgba(40,90,130,0.75)" />
        <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
          <path d="M 80 760 L 900 760 Q 1010 780 1020 860 L 980 1060 Q 600 1100 160 1080 Q 80 1060 80 760 Z" fill="#a8683a" />
          <path d="M 120 1072 L 120 990 Q 120 960 160 960 L 380 960 Q 420 960 440 1000 L 470 1086" fill="#2a2a3a" opacity={suave(f, t - 10, t + 5)} />
        </g>
        <g transform={`translate(260 1020)`} stroke={TINTA} strokeWidth={6} opacity={suave(f, h - 5, h + 5)}>
          <ellipse cx={0} cy={-28 * giro} rx={22} ry={34 * Math.abs(giro) + 4} fill="#d8b040" />
          <ellipse cx={0} cy={28 * giro} rx={22} ry={34 * Math.abs(giro) + 4} fill="#d8b040" />
          <circle r={12} fill="#8a8a8a" />
        </g>
      </svg>
      <Halo x={260} y={1020} r={170 * pop(f, t) + 1} semilla={7} />
      <Cartel x={540} y={330} s={pop(f, E("secreto"))} fondo={ROJO} color="#fff" tam={56}>
        ¿EL SECRETO?
      </Cartel>
      <Cartel x={300} y={1450} s={pop(f, h)} tam={46} giro={-3}>
        HÉLICE
      </Cartel>
      <Cartel x={720} y={1450} s={pop(f, t)} tam={46} giro={3}>
        EN UN TÚNEL
      </Cartel>
    </>
  );
});

const Encalla = plano("playa", [0.5, 0.72, 1.12, 0.5, 0.7, 1.22], ({ f, E, pro }) => {
  const e = E("encallar");
  const m = E("marcha");
  const k = suave(f, 0, e - 5 + 20) - suave(f, m - 5, m + 30) * 1.1;
  const b = pro(0.32 + 0.25 * k, 0.86, 0.82);
  return (
    <>
      <Barca x={b.x} y={b.y} s={sb(b, 0.55)} voltear rampa={0} />
      {f >= e && f < m && <Impacto x={b.x - 200} y={b.y + 30} t={(f - e - 10) / 12} tam={200} />}
      <Cartel x={540} y={330} s={pop(f, e + 10)} tam={52}>
        ¡ENCALLA!
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, m)} fondo="#2a8a3a" color="#fff" tam={50} giro={3}>
        ¡Y MARCHA ATRÁS!
      </Cartel>
    </>
  );
});

const Eisenhower = plano("oficina", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("h21", f, dur, GENERAL, { cara: "feliz", parpadeo: 5, habla: true }, LUZ_INTERIOR)}
    <Cartel x={540} y={260} s={pop(f, E("Eisenhower"))} fondo="#4a5a2a" color="#fff" tam={52}>
      EISENHOWER
    </Cartel>
    <Cartel x={540} y={420} s={pop(f, E("hombre"))} tam={36} giro={2}>
      «EL HOMBRE QUE NOS GANÓ LA GUERRA»
    </Cartel>
  </>
), { desenfoque: 8 });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys156",
    fondos: ["pantano", "taller", "oficina", "playa"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerPantano(false), empieza: null, entrada: "nada" },
      { C: Guerra, empieza: "ganar", entrada: "barrido" },
      { C: NuevaOrleans, empieza: "Nueva", entrada: "barrido" },
      { C: Andrew, empieza: "Andrew", entrada: "barrido" },
      { C: Fabrica, empieza: "fabrica", entrada: "fundido" },
      { C: Planas, empieza: "Barcas planas", entrada: "barrido" },
      { C: Insiste, empieza: "Y él", entrada: "barrido" },
      { C: Rie, empieza: "Pero la", entrada: "barrido" },
      { C: Constructor, empieza: "Un constructor", entrada: "barrido" },
      { C: Largas, empieza: "Prefieren", entrada: "barrido" },
      { C: Ano1938, empieza: "Hasta", entrada: "barrido" },
      { C: Carrera, empieza: "los marines", entrada: "barrido" },
      { C: Gana, empieza: "Y la barca", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Rampa, empieza: "Después", entrada: "barrido" },
      { C: Miles, empieza: "Y su", entrada: "barrido" },
      { C: DiaD, empieza: "El Día", entrada: "barrido" },
      { C: Llevan, empieza: "llevan", entrada: "barrido" },
      { C: Secreto, empieza: "El secreto", entrada: "barrido" },
      { C: Encalla, empieza: "Así", entrada: "barrido" },
      { C: Eisenhower, empieza: "Eisenhower", entrada: "barrido" },
      { C: hacerPantano(true), empieza: "Exagerado", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "whoosh.wav", en: "ganar" },
      { archivo: "pop.wav", en: "Nueva" },
      { archivo: "ding.wav", en: "Andrew" },
      { archivo: "golpe.wav", en: "fabrica" },
      { archivo: "chapuzon.wav", en: "planas" },
      { archivo: "tok.wav", en: "necesita" },
      { archivo: "aplausos.wav", en: "ríe", vol: 0.4, corta: 1 },
      { archivo: "pop.wav", en: "constructor" },
      { archivo: "tictac.wav", en: "largas", corta: 1 },
      { archivo: "pop.wav", en: "ocho" },
      { archivo: "whoosh2.wav", en: "marines" },
      { archivo: "silbato.wav", en: "gana", vol: 0.6 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "rampa" },
      { archivo: "monedas.wav", en: "veinte", vol: 0.6 },
      { archivo: "whoosh.wav", en: "Día" },
      { archivo: "paso_1.wav", en: "llevan" },
      { archivo: "ding.wav", en: "secreto" },
      { archivo: "pop.wav", en: "túnel" },
      { archivo: "impacto.wav", en: "encallar", vol: 0.6 },
      { archivo: "whoosh.wav", en: "marcha" },
      { archivo: "aplausos.wav", en: "hombre", vol: 0.5, corta: 1 },
    ],
  },
  HIGGINS,
  { bucle: "Exagerado" },
);
