// Short 170 · Karl von Frisch y los colores de las abejas (Múnich, ~1912). Fuentes: conferencia Nobel de K. von Frisch; J. Comp. Physiol. A (2014).
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, LUZ_NOCHE, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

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
const plano = (fondo: string, mov: Mov, dibuja: (c: Ctx) => React.ReactNode, op: { desenfoque?: number; bloom?: number; tinte?: string; vuelta?: boolean; mano?: number; empuje?: number; gris?: (f: number, E: Ctx["E"]) => number } = {}): React.FC<{ dur: number }> => {
  const P: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, op.vuelta === undefined ? Easing.inOut(Easing.quad) : lineal);
      const k = op.vuelta === undefined ? t : op.vuelta ? Math.sin(Math.PI * t) : t;
      return { x: mov[0] + (mov[3] - mov[0]) * k, y: mov[1] + (mov[4] - mov[1]) * k, zoom: mov[2] + (mov[5] - mov[2]) * k };
    };
    const emp = 1 + (op.empuje ?? (op.vuelta === undefined ? 0.07 : 0)) * suave(f, 0, dur, lineal);
    const pro = useProyeccion(enc, op.mano ?? 1);
    return (
      <>
        <div style={{ position: "absolute", inset: 0, filter: op.gris ? `grayscale(${op.gris(f, E)})` : undefined }}><Fondo nombre={fondo} encuadre={enc} desenfoque={op.desenfoque ?? 0} bloom={op.bloom} /></div>
        {op.tinte && <div style={{ position: "absolute", inset: 0, background: op.tinte }} />}
        <div style={{ position: "absolute", inset: 0, transform: `scale(${emp})`, transformOrigin: "540px 1000px" }}>{dibuja({ f, E, pro, dur })}</div>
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


const D_S = 0.8;
type D<T extends object = object> = React.FC<{ x: number; y: number; s?: number; giro?: number } & T>;
const Pow: React.FC<{ x: number; y: number; t: number; tam?: number }> = ({ x, y, t, tam = 420 }) => <Impacto x={x} y={y} t={t} tam={tam} />;
/** Muñeco en primer plano (busto). */
const Cara: React.FC<{ id: string; f: number; dur: number; p: Personaje; pose: Pose; luz?: Luz }> = ({ id, f, dur, p, pose, luz }) => primerPlano(id, f, dur, p, pose, luz);
const P = (id: string, x: number, y: number, e: number, p: Personaje, pose: Pose, luz: Luz = LUZ_DIA, voltear = false) => <Muneco key={id} id={id} x={x} y={y} escala={e} personaje={p} pose={pose} luz={luz} voltear={voltear} />;
const golpeado = (f: number, a: number, n = 8) => (f >= a ? Math.max(0, 1 - (f - a) / n) : 0);
const Trazo = { stroke: TINTA, strokeWidth: 9, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const FRISCH: Personaje = { ropa: "#8a5a34", ropaOscura: "#6c4426", botones: "#e8d8a8", bufanda: "#3a7a5a", sombrero: "ninguno", pelo: "#3a2618", zapatos: "#2a1a10", fijo: true };
const VIEJO: Personaje = { ...FRISCH, pelo: "#e4e4e4", bigote: "#e4e4e4" };
const HESS: Personaje = { ropa: "#3a3a4a", ropaOscura: "#2a2a38", botones: "#e8d060", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#26222c", pelo: "#a8a8a8", bigote: "#a8a8a8", zapatos: "#1a1a1a", fijo: true };
const SENOR: Personaje = { ropa: "#4a6a8a", ropaOscura: "#38526c", botones: "#e8d8a8", sombrero: "bombin", colorSombrero: "#3a3028", pelo: "#a8602a", bigote: "#a8602a", zapatos: "#1a1a1a", fijo: true };
const SENORA: Personaje = { ropa: "#a84a5a", ropaOscura: "#883846", botones: "#f2e6c8", sombrero: "ninguno", pelo: "#5a3420", vestido: "#a84a5a", zapatos: "#1a1a1a", fijo: true };
const L = LUZ_INTERIOR;
const AZUL = "#2f7ae8";

/** Abeja de perfil, mirando a la derecha; e = expresión. */
const Abeja: React.FC<{ x: number; y: number; s: number; f: number; giro?: number; izq?: boolean; e?: "feliz" | "susto" | "lio"; quieta?: boolean }> = ({ x, y, s, f, giro = 0, izq, e = "feliz", quieta }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g transform={`scale(${izq ? -1 : 1} 1)`} {...Trazo}>
      {[0, 1].map((i) => <ellipse key={i} cx={-6 + i * 26} cy={-74} rx={26} ry={52} fill="rgba(226,244,252,0.85)" strokeWidth={6} transform={`rotate(${-24 + i * 34 + (quieta ? 0 : Math.sin(f * 2.4 + i) * 24)} ${-6 + i * 26} -34)`} />)}
      <path d="M -86 6 L -116 12 L -86 20 Z" fill={TINTA} />
      <ellipse rx={90} ry={52} fill="#ffc62e" /><path d="M -46 -43 Q -60 0 -46 43 M -8 -51 Q -22 0 -8 51" strokeWidth={22} fill="none" strokeLinecap="butt" />
      <path d="M 84 -40 Q 96 -84 122 -84 M 62 -46 Q 68 -92 92 -98" fill="none" strokeWidth={6} /><circle cx={78} cy={-6} r={46} fill="#ffd860" />
      {e === "feliz" ? <><ellipse cx={92} cy={-12} rx={8} ry={12} fill={TINTA} stroke="none" /><path d="M 76 12 Q 92 26 106 10" fill="none" strokeWidth={6} /></> : <><circle cx={92} cy={-12} r={18} fill="#fff" strokeWidth={5} /><circle cx={e === "lio" ? 92 + Math.cos(f / 2) * 8 : 95} cy={e === "lio" ? -12 + Math.sin(f / 2) * 8 : -12} r={6} fill={TINTA} stroke="none" /><ellipse cx={92} cy={20} rx={7} ry={8} fill="#7a1f2b" strokeWidth={5} /></>}
      <ellipse cx={62} cy={10} rx={9} ry={6} fill="#f08a6a" stroke="none" />
    </g>
  </Suelto>
);
/** Tarjeta con su platito, vista en perspectiva suave. */
const Tarjeta: React.FC<{ x: number; y: number; s: number; color: string; jarabe?: boolean }> = ({ x, y, s, color, jarabe = true }) => (
  <Suelto x={x} y={y} s={s}><g {...Trazo}><path d="M -78 -34 H 78 L 96 40 H -96 Z" fill={color} /><ellipse cy={2} rx={44} ry={20} fill="#fbfbf6" strokeWidth={6} />{jarabe && <ellipse cy={2} rx={27} ry={11} fill="#e8f4fa" strokeWidth={4} />}</g></Suelto>
);
const GRISES = ["#d8d8d8", "#8a8a8a", "#5a5a5a", "#b8b8b8", "#707070", "#c8c8c8", "#484848", "#a0a0a0"];
/** Mesa con tarjetas grises y la azul en el centro. Origen: centro del tablero. todas = cuántas grises se ven. */
const Mesa: React.FC<{ x: number; y: number; s: number; todas?: number; f?: number }> = ({ x, y, s, todas = 8 }) => (
  <>
    <Suelto x={x} y={y} s={s}><g {...Trazo}><path d="M -360 60 V 430 M 360 60 V 430 M -250 0 V 330 M 250 0 V 330" strokeWidth={42} /><path d="M -360 60 V 430 M 360 60 V 430" stroke="#a87038" strokeWidth={24} /><path d="M -340 -150 H 340 L 430 130 H -430 Z" fill="#f4eee0" /><path d="M -430 130 H 430 V 176 Q 380 206 322 176 Q 268 206 215 176 Q 160 206 107 176 Q 54 206 0 176 Q -54 206 -107 176 Q -160 206 -215 176 Q -268 206 -322 176 Q -380 206 -430 176 Z" fill="#ffffff" /></g></Suelto>
    {Array.from({ length: 9 }, (_, i) => { const r = Math.floor(i / 3), c = i % 3; const w = 205 + r * 22; const k = i === 4 ? 0 : i < 4 ? i : i - 1; if (i !== 4 && k >= todas) return null; return <Tarjeta key={i} x={x + (c - 1) * w * s} y={y + (-98 + r * 84) * s} s={s * (0.86 + r * 0.07)} color={i === 4 ? AZUL : GRISES[k]} />; })}
  </>
);
const Flor: React.FC<{ x: number; y: number; s: number; color: string; centro?: string; giro?: number; guia?: string; tallo?: boolean }> = ({ x, y, s, color, centro = "#ffc62e", giro = 0, guia, tallo = true }) => (
  <Suelto x={x} y={y} s={s}><g {...Trazo}>{tallo && <><path d="M 0 0 Q 26 240 0 640" fill="none" strokeWidth={36} /><path d="M 0 0 Q 26 240 0 640" fill="none" stroke="#4a9a4a" strokeWidth={19} /><path d="M 12 330 Q 110 240 170 300 Q 110 380 12 330 Z" fill="#4a9a4a" /></>}
    <g transform={`rotate(${giro})`}>{Array.from({ length: 8 }, (_, i) => <g key={i} transform={`rotate(${i * 45})`}><path d="M 0 0 Q -84 -120 0 -216 Q 84 -120 0 0 Z" fill={color} />{guia && <path d="M 0 0 Q -66 -80 0 -132 Q 66 -80 0 0 Z" fill={guia} strokeWidth={4} />}</g>)}<circle r={52} fill={centro} /></g></g></Suelto>
);
const Gris: React.FC<{ children?: React.ReactNode; t?: number }> = ({ children, t = 1 }) => <div style={{ position: "absolute", inset: 0, filter: `grayscale(${t})` }}>{children}</div>;
const vuela = (f: number, k: number, x: number, y: number, r: number): [number, number] => [x + Math.cos(f / 9 + k * 2) * r, y + Math.sin(f / 6 + k * 1.7) * r * 0.55];
const Mantel = <g {...Trazo}><path d="M -34 -6 H 34 L 28 90 L 0 76 L -28 90 Z" fill="#fff" /></g>;

// 1 y último: Von Frisch, de camarero, junto a la mesa; las abejas se posan en la tarjeta azul.
const hacerMesa = (vuelta: boolean) =>
  plano("jardin", [0.5, 0.55, 1.1, 0.5, 0.56, 1.2], ({ f, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    return (
      <>
        {P("f1", 215, 1300, 1.35, FRISCH, { cara: "feliz", manoA: { x: -84, y: -190 }, manoB: { x: 112, y: -215 }, enMano: Mantel, mira: 0.8, parpadeo: 40 })}
        <Mesa x={590} y={1200} s={1.05} />
        <Abeja x={528} y={1158} s={0.4} f={g} quieta /><Abeja x={662} y={1166} s={0.4} f={g} izq quieta />
        {[0, 1, 2].map((k) => { const [x, y] = vuela(g, k, [500, 760, 930][k], [800, 720, 940][k], 60); return <Abeja key={k} x={x} y={y} s={0.75} f={g} izq={k > 0} />; })}
      </>
    );
  }, { vuelta, mano: 0 });
const PusoMesa = plano("jardin", [0.45, 0.6, 1.35, 0.52, 0.62, 1.55], ({ f }) => {
  const t = suave(f, 6, 18);
  return (
    <>
      <Mesa x={540} y={1130} s={1.25} todas={0} />
      <Suelto x={540 + t * 260} y={1130 - t * 420} s={1.3} giro={t * 28}><g {...Trazo}><path d="M -170 0 Q -170 -190 0 -190 Q 170 -190 170 0 Z" fill="#c4ccd2" /><circle cy={-210} r={22} fill="#e8c850" /><path d="M -190 0 H 190" strokeWidth={22} /><path d="M -120 -40 Q -110 -130 -40 -156" stroke="#fff" fill="none" strokeWidth={14} /></g></Suelto>
      <Abeja x={250 + f * 2} y={820} s={1.1} f={f} /><Abeja x={890 - f * 2} y={880} s={1} f={f + 5} izq />
      <TextoEscena x={540} y={400} tam={130 * pop(f, 8) + 1} color="#f2d040" giro={-4}>¡A COMER!</TextoEscena>
    </>
  );
}, { desenfoque: 6 });
const Munich = plano("jardin", [0.42, 0.42, 1.1, 0.56, 0.46, 1.26], ({ f, E, pro }) => (
  <>
    {M("s1", pro, 0.2 + f * 0.003, 0.9, D_S, 0.28, SENOR, { cara: "chulo", andar: f / 3.2 })}
    {M("s2", pro, 0.82 - f * 0.0028, 0.92, D_S, 0.28, SENORA, { cara: "feliz", andar: f / 3.4 }, LUZ_DIA, true)}
    <TextoEscena x={540} y={370} tam={190 * pop(f, E("Múnich")) + 1} color="#fff" giro={-3}>MÚNICH</TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("cien") - 4) + 1} color="#f2d040" giro={2}>~1912</TextoEscena>
  </>
), { empuje: 0 });
const Sabio = plano("despacho", [0.5, 0.5, 1.3, 0.5, 0.52, 1.46], ({ f, E }) => (
  <>
    {P("h1", 540, 1720, 1.75, HESS, { cara: "chulo", manoB: { x: 118, y: -335 }, parpadeo: 5 }, L)}
    <Cartel x={540} y={360} s={pop(f, E("Carl") - 3)} fondo="#3a3a4a" color="#fff" tam={72}>CARL VON HESS</Cartel>
  </>
), { desenfoque: 7 });
const SinColor = plano("prado", [0.42, 0.5, 1.12, 0.56, 0.5, 1.3], ({ f, E }) => {
  const a = E("colores") - 6; const t = suave(f, a - 4, a + 4);
  return (
    <>
      <Gris t={t}><Flor x={230} y={1050} s={1.05} color="#e84a7a" giro={f / 3} /><Flor x={850} y={1150} s={1} color="#4a7ae8" giro={-f / 3} /><Abeja x={540} y={820 + Math.sin(f / 5) * 24} s={1.7} f={f} e={t > 0.5 ? "susto" : "feliz"} /></Gris>
      <TextoEscena x={540} y={390} tam={130 * pop(f, a) + 1} color="#fff" giro={-4}>¿TODO GRIS?</TextoEscena>
    </>
  );
}, { gris: (f, E) => suave(f, E("colores") - 10, E("colores") - 2) });
const Karl = plano("jardin", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E, dur }) => (
  <>
    {P("f2", 540, 1720, 1.9 + (f / dur) * 0.1, FRISCH, { cara: "chulo", manoB: { x: 128, y: -260 }, parpadeo: 5 })}
    <Cartel x={540} y={360} s={pop(f, E("Karl") - 1)} fondo="#3a7a5a" color="#fff" tam={72}>KARL VON FRISCH</Cartel>
  </>
), { desenfoque: 7 });
const NoTraga = plano("despacho", [0.45, 0.55, 1.12, 0.55, 0.55, 1.28], ({ f }) => (
  <>
    {P("f3", 270, 1590, 1.45, FRISCH, { cara: "enfadado", mira: 0.8, manoB: { x: 118, y: -270 + Math.sin(f / 2) * 16 } }, L)}
    {P("h2", 810, 1590, 1.45, HESS, { cara: "enfadado", mira: 0.8, manoB: { x: 118, y: -280 + Math.cos(f / 2) * 16 } }, L, true)}
    <TextoEscena x={540} y={470} tam={190 * pop(f, 2) + 1} color={ROJO} giro={-5}>¡NO!</TextoEscena>
  </>
));
const Flores = plano("prado", [0.55, 0.52, 1.12, 0.44, 0.5, 1.3], ({ f, E }) => (
  <>
    {([[180, 1050, 0.85, "#e84a7a"], [420, 800, 1.0, "#f2a020"], [690, 1000, 1.1, "#9a5ae0"], [920, 780, 0.85, "#4a7ae8"]] as const).map(([x, y, s, c], i) => <Flor key={i} x={x} y={y} s={s * pop(f, i * 4)} color={c} giro={Math.sin(f / 9 + i) * 14} centro={i === 1 ? "#6a3a20" : "#ffc62e"} />)}
    <TextoEscena x={540} y={400} tam={118 * pop(f, E("para qué") - 1) + 1} color="#fff" giro={-4}>¿PARA QUÉ?</TextoEscena>
  </>
));
const Saca = plano("jardin", [0.45, 0.6, 1.15, 0.55, 0.62, 1.3], ({ f }) => {
  const x = 170 + Math.min(f, 40) * 6;
  return (
    <>
      {P("f4", x, 1620, 1.4, FRISCH, { cara: "feliz", andar: f < 40 ? f / 2.4 : undefined, manoA: { x: 60, y: -230 }, manoB: { x: 126, y: -240 } })}
      <Mesa x={x + 400} y={1330 + Math.abs(Math.sin(f / 2.4)) * -14} s={0.72} todas={0} />
      <Cartel x={540} y={400} s={pop(f, 4)} tam={70}>MANOS A LA OBRA</Cartel>
    </>
  );
});
const Gota: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <Suelto x={x} y={y} s={s}><path d="M 0 -60 C 24 -20, 42 0, 42 24 C 42 54, -42 54, -42 24 C -42 0, -24 -20, 0 -60 Z" fill="#a8dcf8" stroke={TINTA} strokeWidth={8} /></Suelto>;
const Azucar = plano("jardin", [0.5, 0.6, 1.4, 0.5, 0.62, 1.6], ({ f, E }) => {
  const a = E("azúcar");
  return (
    <>
      <Suelto x={540} y={900} s={1}><path d="M -700 -160 H 700 L 1000 700 H -1000 Z" fill="#f4eee0" stroke={TINTA} strokeWidth={12} /></Suelto>
      <Tarjeta x={540} y={1010} s={3.3 * pop(f, 0)} color={AZUL} />
      {[0, 1, 2].map((i) => { const t = ((f + i * 9) % 27) / 27; return <Gota key={i} x={500 + i * 26} y={620 + t * 330} s={0.7} />; })}
      {f > a - 10 && [0, 1, 2, 3].map((i) => <Suelto key={i} x={560 + i * 34} y={Math.min(980 + (i % 2) * 26, 560 + (f - a + 10 - i * 3) * 34)} s={1} giro={i * 24}><rect x={-22} y={-22} width={44} height={44} rx={5} fill="#fff" stroke={TINTA} strokeWidth={7} /></Suelto>)}
      <TextoEscena x={540} y={390} tam={98 * pop(f, E("azul")) + 1} color="#6ab0ff" giro={-3}>AZUL + AZÚCAR</TextoEscena>
    </>
  );
}, { desenfoque: 7 });
const Tonteria = plano("jardin", [0.55, 0.55, 1.15, 0.45, 0.55, 1.3], ({ f, E }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 2.8 + k)) * 28;
  return (
    <>
      {P("s3", 270, 1600, 1.4, SENOR, { cara: "feliz", arriba: r(0), manoB: { x: 126, y: -280 } })}
      {P("s4", 800, 1600, 1.4, SENORA, { cara: "feliz", arriba: r(1.3), manoA: { x: -26, y: -200 } }, LUZ_DIA, true)}
      <TextoEscena x={540} y={400} tam={104 * pop(f, 2) + 1} color="#f2d040" giro={-5}>¿PARA BICHOS?</TextoEscena>
      <Cartel x={540} y={590} s={pop(f, E("tontería") - 3)} fondo={ROJO} color="#fff" tam={74} giro={4}>¡TONTERÍA!</Cartel>
      <TextoEscena x={240} y={820} tam={90 + Math.sin(f / 2) * 10} color="#fff" giro={-12}>JA JA</TextoEscena><TextoEscena x={840} y={810} tam={90 - Math.sin(f / 2) * 10} color="#fff" giro={12}>JA JA</TextoEscena>
    </>
  );
});
const Esperar = plano("jardin", [0.5, 0.56, 1.15, 0.5, 0.57, 1.24], ({ f, E }) => {
  const a = E("esperar", 1);
  return (
    <>
      <Mesa x={700} y={1330} s={0.75} todas={0} />
      {P("f5", 240, 1610, 1.4, FRISCH, { cara: f > a ? "dormido" : "triste", mira: 0.6 })}
      {f > a && [0, 1, 2].map((i) => <TextoEscena key={i} x={390 + i * 60} y={1010 - i * 90 - ((f - a) % 20)} tam={70 + i * 24} color="#fff">Z</TextoEscena>)}
      <Suelto x={770} y={620} s={1}><g {...Trazo}><circle r={130} fill="#fbf6e6" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M 0 -112 V -94" transform={`rotate(${i * 30})`} strokeWidth={8} />)}<path d="M 0 0 V -88" transform={`rotate(${f * 16})`} strokeWidth={11} /><path d="M 0 0 V -58" transform={`rotate(${f * 1.4})`} strokeWidth={15} /><circle r={10} fill={TINTA} /></g></Suelto>
    </>
  );
});
const Llega = plano("jardin", [0.45, 0.55, 1.3, 0.55, 0.57, 1.45], ({ f, dur }) => {
  const t = suave(f, 0, dur * 0.9);
  return (
    <>
      <Mesa x={600} y={1200} s={1.15} todas={0} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d="M -40 560 Q 260 380 360 660 T 540 1000" fill="none" stroke="#fff" strokeWidth={11} strokeDasharray="4 30" strokeLinecap="round" /></svg>
      <Abeja x={-60 + t * 600} y={560 + Math.sin(t * 6) * 90 + t * 440} s={1.7 - t * 0.4} f={f} />
      <TextoEscena x={700} y={420} tam={150 * pop(f, 4) + 1} color="#f2d040" giro={5}>¡BZZZ!</TextoEscena>
    </>
  );
}, { desenfoque: 4 });
const OtraMas = plano("jardin", [0.55, 0.55, 1.2, 0.48, 0.57, 1.36], ({ f, E }) => (
  <>
    <Mesa x={600} y={1240} s={1.05} todas={0} />
    {P("f6", 180, 1640, 1.3, FRISCH, { cara: "feliz", manoA: { x: -80, y: -380 }, manoB: { x: 80, y: -380 }, arriba: Math.abs(Math.sin(f / 3)) * 24 })}
    {Array.from({ length: 7 }, (_, k) => { const a = k === 0 ? 0 : k < 3 ? 2 : E("más", 1) - 6 + k; if (f < a) return null; const t = suave(f, a, a + 14); const [x, y] = vuela(f, k, 600 + ((k * 137) % 340) - 140, 760 + ((k * 91) % 330), 34); return <Abeja key={k} x={x + (1 - t) * (k % 2 ? 800 : -900)} y={y} s={0.9} f={f + k} izq={k % 2 === 1} />; })}
  </>
));
const Trampa = plano("jardin", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f, E }) => (
  <>
    {P("f7", 540, 1740, 1.85, FRISCH, { cara: "chulo", manoA: { x: -110, y: -240 }, manoB: { x: 110, y: -240 }, mira: Math.sin(f / 5) * 0.8, parpadeo: 5, enMano: <g {...Trazo}>{[0, 1, 2, 3].map((i) => <rect key={i} x={-30} y={-110} width={78} height={104} rx={5} fill={GRISES[i * 2]} transform={`rotate(${-30 + i * 22})`} strokeWidth={6} />)}</g> })}
    <TextoEscena x={540} y={400} tam={134 * pop(f, E("trampa") - 2) + 1} color={ROJO} giro={-5}>LA TRAMPA</TextoEscena>
  </>
), { desenfoque: 7 });
const Rodea = plano("jardin", [0.45, 0.62, 1.3, 0.53, 0.64, 1.5], ({ f }) => (
  <>
    <Mesa x={540} y={1010} s={1.18} todas={Math.min(8, Math.floor(f / 4))} />
    <TextoEscena x={540} y={400} tam={92 * pop(f, 5) + 1} color="#d8d8d8" giro={-3}>GRIS, GRIS, GRIS</TextoEscena>
  </>
), { desenfoque: 6 });
const Lio = plano("jardin", [0.55, 0.62, 1.4, 0.47, 0.62, 1.55], ({ f, E }) => (
  <>
    <Gris><Mesa x={540} y={1060} s={1.18} /></Gris>
    {[0, 1, 2].map((k) => { const [x, y] = vuela(f * 1.6, k, 260 + k * 280, 760 + (k % 2) * 60, 50); return <React.Fragment key={k}><Abeja x={x} y={y} s={1.1} f={f} e="lio" izq={k === 2} /><TextoEscena x={x + 20} y={y - 150} tam={110} color="#fff" giro={k * 14 - 14}>?</TextoEscena></React.Fragment>; })}
    <Cartel x={540} y={380} s={pop(f, E("lío") - 4)} fondo="#fff" tam={78}>¿CUÁL ERA?</Cartel>
  </>
), { desenfoque: 6, gris: () => 1 });
const Directas = plano("jardin", [0.5, 0.62, 1.3, 0.5, 0.66, 1.6], ({ f, E }) => {
  const a = E("azul", 1);
  return (
    <>
      <Mesa x={540} y={1060} s={1.2} />
      <Halo x={540} y={1040} r={230 * suave(f, a - 6, a)} semilla={4} color="120,180,255" />
      {Array.from({ length: 6 }, (_, k) => { const ang = -Math.PI * (0.08 + k * 0.168); const d = Math.max(0, 1 - suave(f, k, a - 2 + (k % 3) * 2)); return <Abeja key={k} x={540 + Math.cos(ang) * (90 + d * 700)} y={1010 + Math.sin(ang) * (40 + d * 640)} s={0.7 + d * 0.5} f={f + k} izq={k < 3} quieta={d < 0.02} />; })}
      <Pow x={540} y={1000} t={(f - a) / 14} tam={560} />
      <TextoEscena x={540} y={390} tam={146 * pop(f, a - 2) + 1} color="#6ab0ff" giro={-5}>¡AL AZUL!</TextoEscena>
    </>
  );
}, { desenfoque: 5 });
const Nadie = plano("jardin", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Cara id="f8" f={f} dur={dur} p={FRISCH} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} />
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const BANDAS = ["#c86aff", "#4a6aff", "#3ac8e8", "#4ad860", "#f2e040", "#ff9a30", "#f04040"];
const Ultra = plano("prado", [0.45, 0.45, 1.3, 0.55, 0.45, 1.45], ({ f, E }) => {
  const a = E("ultravioleta") - 4; const k = pop(f, a);
  return (
    <>
      <Abeja x={540} y={760 + Math.sin(f / 5) * 16} s={2.5} f={f} />
      <Suelto x={560} y={1080} s={1}><rect x={-330} y={-70} width={760} height={140} rx={18} fill={TINTA} />{BANDAS.map((c, i) => <rect key={c} x={-190 + i * 86} y={-56} width={87} height={112} fill={c} />)}<g transform={`translate(-190 0) scale(${k + 0.001})`}><rect x={-210} y={-92} width={210} height={184} rx={18} fill="#3a1a6a" stroke="#e8c8ff" strokeWidth={12} /><text x={-105} y={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={88} fill="#e8c8ff">UV</text></g></Suelto>
      <TextoEscena x={540} y={390} tam={98 * pop(f, a) + 1} color="#d8a8ff" giro={-3}>ULTRAVIOLETA</TextoEscena>
    </>
  );
}, { desenfoque: 8, tinte: "rgba(30,14,70,0.35)" });
const Guias = plano("prado", [0.5, 0.5, 1.35, 0.5, 0.5, 1.5], ({ f, E }) => {
  const c = E("esconden"); const x = 1080 * (1 - suave(f, c - 4, c + 12));
  return (
    <>
      <Flor x={540} y={860} s={1.75} color="#ffd83a" centro="#e8a820" giro={f / 5} tallo={false} />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(-400px -400px -400px ${x}px)` }}><div style={{ position: "absolute", inset: "-400px", background: "rgba(40,16,90,0.75)" }} /><Flor x={540} y={860} s={1.75} color="#e8d8ff" centro="#1c0c38" guia="#5a1a8a" giro={f / 5} tallo={false} /></div>
      {x > 5 && x < 1075 && <div style={{ position: "absolute", left: x - 6, top: -100, width: 12, height: 2200, background: "#fff" }} />}
      <Cartel x={540} y={380} s={pop(f, 2)} fondo={f > c + 4 ? "#3a1a6a" : "#fff"} color={f > c + 4 ? "#e8c8ff" : TINTA} tam={74}>{f > c + 4 ? "LO QUE VE ELLA" : "LO QUE VES TÚ"}</Cartel>
    </>
  );
}, { desenfoque: 7 });
const Pista = plano("prado", [0.5, 0.45, 1.3, 0.5, 0.52, 1.55], ({ f, dur }) => {
  const t = suave(f, 0, dur * 0.9);
  return (
    <>
      <Suelto x={540} y={760} s={1}><path d="M -70 0 H 70 L 330 560 H -330 Z" fill="#5a1a8a" stroke={TINTA} strokeWidth={13} strokeLinejoin="round" /><path d="M 0 40 V 540" stroke="#fff" strokeWidth={20} strokeDasharray="60 44" strokeDashoffset={f * 12} />{[0, 1, 2, 3, 4].map((i) => { const y = 50 + i * 110; const w = 84 + y * 0.46; const on = Math.floor(f / 3) % 5 === 4 - i; return <g key={i}>{[-w, w].map((q) => <circle key={q} cx={q} cy={y} r={14 + i * 3} fill={on ? "#fff2a0" : "#c89af0"} stroke={TINTA} strokeWidth={6} />)}</g>; })}<circle cy={-34} r={92} fill="#ffc62e" stroke={TINTA} strokeWidth={12} /><text y={-14} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill={TINTA}>NÉCTAR</text></Suelto>
      <Abeja x={250 + t * 270} y={1160 - t * 320 + Math.sin(f / 3) * 12} s={1.7 - t * 0.7} f={f} giro={-22} />
      <TextoEscena x={540} y={390} tam={130 * pop(f, 5) + 1} color="#fff" giro={-4}>POR AQUÍ</TextoEscena>
    </>
  );
}, { desenfoque: 8, tinte: "rgba(40,16,90,0.45)" });
const Rojo = plano("prado", [0.45, 0.5, 1.25, 0.55, 0.5, 1.4], ({ f, E }) => {
  const a = E("Ese no"); const t = suave(f, a - 2, a + 5);
  return (
    <>
      <Flor x={730} y={900} s={1.25} color={t > 0.5 ? "#3c3c40" : "#f02a2a"} centro={t > 0.5 ? "#28282c" : "#ffc62e"} giro={f / 4} />
      <Abeja x={270} y={900 + Math.sin(f / 5) * 20} s={1.7} f={f} e={t > 0.5 ? "lio" : "feliz"} />
      <TextoEscena x={540} y={390} tam={128 * pop(f, 1) + 1} color={ROJO} giro={-4}>¿Y EL ROJO?</TextoEscena>
      <Cartel x={400} y={600} s={pop(f, a)} fondo="#33333f" color="#fff" tam={66} giro={4}>NI IDEA</Cartel>
    </>
  );
}, { desenfoque: 5 });
const Colmena: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <Suelto x={x} y={y} s={s}><g {...Trazo}><path d="M -110 0 V 90 M 110 0 V 90" strokeWidth={26} /><rect x={-160} y={-260} width={320} height={270} rx={8} fill="#e8b860" /><path d="M -160 -170 H 160 M -160 -80 H 160" strokeWidth={5} /><path d="M -190 -260 H 190 L 160 -316 H -160 Z" fill="#a85a34" /><rect x={-70} y={-46} width={140} height={30} rx={14} fill="#2a1a14" strokeWidth={6} /></g></Suelto>;
const TodaVida = plano("jardin", [0.42, 0.55, 1.12, 0.55, 0.57, 1.28], ({ f, dur, E }) => {
  const v = f > dur * 0.5;
  return (
    <>
      <Colmena x={750} y={1430} s={1.5} />
      {P("f9", 290, 1610, 1.45, v ? VIEJO : FRISCH, { cara: "feliz", mira: 0.8, manoB: { x: 60, y: -345 }, parpadeo: 40 })}
      {[0, 1, 2, 3].map((k) => { const [x, y] = vuela(f, k, 600 + k * 95, 830 + (k % 2) * 110, 48); return <Abeja key={k} x={x} y={y} s={0.6} f={f + k} izq={k % 2 === 0} />; })}
      <Pow x={290} y={1150} t={(f - dur * 0.5) / 12} tam={420} />
      <Cartel x={540} y={390} s={pop(f, E("toda") - 3)} tam={74}>TODA UNA VIDA</Cartel>
    </>
  );
});
const Bailan = plano("colmena", [0.45, 0.5, 1.12, 0.55, 0.5, 1.3], ({ f, E }) => {
  const hex = (r: number) => Array.from({ length: 6 }, (_, i) => `${Math.sin((i * Math.PI) / 3) * r},${Math.cos((i * Math.PI) / 3) * r}`).join(" ");
  const q = f / 7; const x = 540 + Math.sin(q) * 190, y = 860 + Math.sin(q * 2) * 130;
  return (
    <>
      <Suelto x={540} y={960} s={1}>{Array.from({ length: 99 }, (_, i) => { const r = Math.floor(i / 9), c = i % 9; const llena = (i * 7) % 5; return <g key={i} transform={`translate(${(c - 4) * 178 + (r % 2 ? 89 : 0)} ${(r - 5) * 154})`}><polygon points={hex(101)} fill="#e8a030" stroke="#a8641c" strokeWidth={9} /><polygon points={hex(76)} fill={llena < 2 ? "#ffc84a" : llena < 4 ? "#c87820" : "#f2b03a"} stroke="#a8641c" strokeWidth={5} /><path d="M -34 -34 Q -10 -56 22 -50" stroke="#fff0b8" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} /></g>; })}</Suelto>
      <div style={{ position: "absolute", inset: "-200px", background: "radial-gradient(circle at 50% 45%, rgba(255,220,120,0.15), rgba(70,28,4,0.6) 75%)" }} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d={Array.from({ length: 61 }, (_, i) => { const r = (i / 60) * Math.PI * 2; return `${i ? "L" : "M"} ${540 + Math.sin(r) * 190} ${860 + Math.sin(r * 2) * 130}`; }).join(" ")} fill="none" stroke="#fff" strokeWidth={12} strokeDasharray="6 28" strokeLinecap="round" /></svg>
      <Abeja x={x} y={y} s={1.5} f={f} giro={Math.sin(f * 1.9) * 15} izq={Math.cos(q) < 0} />
      <Abeja x={180} y={1130 + Math.abs(Math.sin(f / 3)) * -20} s={1} f={f} quieta /><Abeja x={900} y={1130 + Math.abs(Math.cos(f / 3)) * -20} s={1} f={f} izq quieta />
      {[0, 1, 2].map((i) => { const t = ((f + i * 13) % 39) / 39; return <Suelto key={i} x={260 + i * 280 + Math.sin(f / 5 + i) * 24} y={760 - t * 230} s={1.2}><g fill="#fff" stroke={TINTA} strokeWidth={6} opacity={1 - t}><ellipse cx={-16} cy={0} rx={19} ry={14} /><path d="M -3 0 V -72 L 40 -58 V -36 L 9 -47 V 0 Z" /></g></Suelto>; })}
      <TextoEscena x={540} y={390} tam={170 * pop(f, E("bailan") - 2) + 1} color="#f2d040" giro={-5}>¡BAILAN!</TextoEscena>
    </>
  );
});
const Donde = plano("prado", [0.42, 0.45, 1.12, 0.56, 0.47, 1.28], ({ f, E }) => (
  <>
    <Suelto x={860} y={640} s={1}><circle r={88} fill="#ffd23a" stroke={TINTA} strokeWidth={10} />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M 108 0 H 144" transform={`rotate(${i * 36 + f * 2})`} stroke={TINTA} strokeWidth={13} strokeLinecap="round" />)}</Suelto>
    <Flor x={830} y={1130} s={0.9 * pop(f, 6)} color="#e84a7a" giro={f / 3} />
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}><path d={`M 330 1000 L ${330 + suave(f, 4, 18) * 330} ${1000 + suave(f, 4, 18) * 80}`} stroke="#fff" strokeWidth={18} strokeDasharray="6 32" strokeLinecap="round" /></svg>
    <Abeja x={240} y={980 + Math.sin(f / 4) * 14} s={1.5} f={f} giro={8} />
    <Cartel x={540} y={390} s={pop(f, 3)} tam={64}>«¡COMIDA, POR ALLÍ!»</Cartel>
  </>
));
const Nobel = plano("despacho", [0.5, 0.5, 1.3, 0.5, 0.52, 1.46], ({ f }) => (
  <>
    <Halo x={540} y={950} r={480} semilla={6} />
    {P("f10", 540, 1690, 1.75, VIEJO, { cara: "feliz", manoB: { x: 118, y: -340 }, enMano: <g {...Trazo} transform="translate(0 -40)"><path d="M -28 -110 L 0 -40 L 28 -110" fill="none" stroke="#2a5aa8" strokeWidth={20} /><circle r={56} fill="#f2c830" /><circle r={38} fill="#ffdf6a" strokeWidth={5} /></g>, parpadeo: 5 }, L)}
    <TextoEscena x={540} y={370} tam={130 * pop(f, 2) + 1} color="#f2d040" giro={-4}>NOBEL 1973</TextoEscena>
  </>
), { desenfoque: 7 });

export const IDEA: IdeaDef = conMarca({
  id: "ys170", fondos: ["jardin", "despacho", "prado", "colmena"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: hacerMesa(false), empieza: null, entrada: "nada" },
    { C: PusoMesa, empieza: "les puso", entrada: "barrido" },
    { C: Munich, empieza: "Múnich", entrada: "barrido" },
    { C: Sabio, empieza: "Un sabio", entrada: "barrido" },
    { C: SinColor, empieza: "las abejas no", entrada: "barrido" },
    { C: Karl, empieza: "Pero Karl", entrada: "barrido" },
    { C: NoTraga, empieza: "no se lo", entrada: "barrido" },
    { C: Flores, empieza: "Si ellas", entrada: "barrido" },
    { C: Saca, empieza: "Así que", entrada: "barrido" },
    { C: Azucar, empieza: "con una", entrada: "barrido" },
    { C: Tonteria, empieza: "Un banquete", entrada: "barrido" },
    { C: Esperar, empieza: "Toca", entrada: "fundido" },
    { C: Llega, empieza: "Llega", entrada: "barrido" },
    { C: OtraMas, empieza: "Y otra", entrada: "barrido" },
    { C: Trampa, empieza: "Y ahora", entrada: "barrido" },
    { C: Rodea, empieza: "la rodea", entrada: "barrido" },
    { C: Lio, empieza: "Si no ven", entrada: "barrido" },
    { C: Directas, empieza: "Y van", entrada: "barrido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
    { C: Ultra, empieza: "Las abejas ven", entrada: "barrido" },
    { C: Guias, empieza: "Muchas flores", entrada: "barrido" },
    { C: Pista, empieza: "como una", entrada: "barrido" },
    { C: Rojo, empieza: "Y el rojo", entrada: "barrido" },
    { C: TodaVida, empieza: "Von Frisch siguió", entrada: "fundido" },
    { C: Bailan, empieza: "Descubrió", entrada: "barrido" },
    { C: Donde, empieza: "para decirse", entrada: "barrido" },
    { C: Nobel, empieza: "Y le dieron", entrada: "barrido" },
    { C: hacerMesa(true), empieza: "Tú le", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "profesor" }, { archivo: "ding.wav", en: "mesa", vez: 0 }, { archivo: "ding.wav", en: "Múnich" }, { archivo: "tok.wav", en: "Carl" }, { archivo: "golpe.wav", en: "colores", vez: 0 }, { archivo: "ding.wav", en: "Karl" }, { archivo: "golpe.wav", en: "traga" },
    { archivo: "pop.wav", en: "bonitas" }, { archivo: "paso_1.wav", en: "saca" }, { archivo: "chapuzon.wav", en: "agua", vol: 0.35, corta: 24 }, { archivo: "aplausos.wav", en: "bichos", vol: 0.35, corta: 30 }, { archivo: "tictac.wav", en: "Toca", corta: 50 }, { archivo: "whoosh2.wav", en: "Llega", vol: 0.6 },
    { archivo: "pop.wav", en: "más", vez: 1 }, { archivo: "tok.wav", en: "trampa" }, { archivo: "pop.wav", en: "grises" }, { archivo: "tok.wav", en: "plato" }, { archivo: "balon.wav", en: "lío", vol: 0.5 }, { archivo: "impacto.wav", en: "azul", vez: 1, vol: 0.7 },
    { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "ding.wav", en: "ultravioleta" }, { archivo: "whoosh2.wav", en: "esconden", vol: 0.6 }, { archivo: "pop.wav", en: "aterrizaje" }, { archivo: "golpe.wav", en: "rojo" }, { archivo: "pop.wav", en: "vida" },
    { archivo: "silbato.wav", en: "bailan", vol: 0.3 }, { archivo: "pop.wav", en: "comida" }, { archivo: "aplausos.wav", en: "Nobel", vol: 0.5, corta: 40 },
  ],
}, FRISCH, { bucle: "Tú le" });
