// Short 168 · Tommy Flowers y Colossus (Bletchley Park, 1943). Fuentes: English Heritage; IEEE Spectrum; ETHW.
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
const plano = (fondo: string, mov: Mov, dibuja: (c: Ctx) => React.ReactNode, op: { desenfoque?: number; bloom?: number; tinte?: string; vuelta?: boolean; mano?: number; empuje?: number } = {}): React.FC<{ dur: number }> => {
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
        <Fondo nombre={fondo} encuadre={enc} desenfoque={op.desenfoque ?? 0} bloom={op.bloom} />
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
const TOMMY: Personaje = { ropa: "#c9b27e", ropaOscura: "#a58f5c", botones: "#6a5a3a", bufanda: "#2f5a8a", sombrero: "ninguno", pelo: "#4a3020", zapatos: "#3a2a1a", fijo: true };
const EXPERTO: Personaje = { ropa: "#5c6470", ropaOscura: "#464c56", botones: "#d8d0b0", bufanda: "#8a3a3a", sombrero: "bombin", colorSombrero: "#3a3a44", pelo: "#9a9a9a", bigote: "#9a9a9a", zapatos: "#1a1a1a", fijo: true };
const MILITAR: Personaje = { ropa: "#8a8450", ropaOscura: "#6c683c", botones: "#e0c868", sombrero: "gorra", colorSombrero: "#6c683c", pelo: "#a8602a", bigote: "#a8602a", zapatos: "#2a2018", fijo: true };
const WREN: Personaje = { ropa: "#2c4468", ropaOscura: "#1e3050", botones: "#e8c850", sombrero: "ninguno", pelo: "#8a4a24", vestido: "#2c4468", zapatos: "#1a1a1a", fijo: true };
const L = LUZ_INTERIOR;

/** Válvula de vacío. g = brillo 0..1; color del filamento; rota: hilo partido. Origen: base. */
const Valvula: React.FC<{ x: number; y: number; s: number; giro?: number; g?: number; color?: string; rota?: boolean; cara?: "feliz" | "susto" | null }> = ({ x, y, s, giro, g = 1, color = "#ffa030", rota, cara }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <circle cy={-190} r={190} fill={color} opacity={0.26 * g} /><circle cy={-190} r={130} fill={color} opacity={0.3 * g} />
    <g {...Trazo}>
      {[-46, -16, 16, 46].map((q) => <path key={q} d={`M ${q} 0 V 38`} strokeWidth={11} />)}
      <path d="M -72 -56 V -230 Q -72 -330 0 -340 Q 72 -330 72 -230 V -56 Z" fill={rota ? "rgba(70,66,74,0.85)" : "rgba(214,236,244,0.55)"} />
      <path d={rota ? "M -34 -60 V -210 L -14 -240 M 34 -60 V -210 L 16 -190" : "M -34 -60 V -210 L -17 -250 L 0 -205 L 17 -250 L 34 -210 V -60"} fill="none" stroke={TINTA} strokeWidth={15} />
      <path d={rota ? "M -34 -60 V -210 L -14 -240 M 34 -60 V -210 L 16 -190" : "M -34 -60 V -210 L -17 -250 L 0 -205 L 17 -250 L 34 -210 V -60"} fill="none" stroke={rota ? "#77707a" : g > 0.15 ? color : "#a8a4a0"} strokeWidth={7} />
      <path d="M -48 -120 Q -52 -230 -30 -290" stroke="#fff" strokeWidth={8} fill="none" opacity={0.8} />
      <rect x={-82} y={-64} width={164} height={66} rx={12} fill="#4a3a34" />
    </g>
    {cara && <g><circle cx={-26} cy={-135} r={cara === "susto" ? 17 : 9} fill={cara === "susto" ? "#fff" : TINTA} stroke={TINTA} strokeWidth={5} /><circle cx={26} cy={-135} r={cara === "susto" ? 17 : 9} fill={cara === "susto" ? "#fff" : TINTA} stroke={TINTA} strokeWidth={5} />{cara === "susto" ? <><circle cx={-26} cy={-135} r={6} fill={TINTA} /><circle cx={26} cy={-135} r={6} fill={TINTA} /><ellipse cy={-94} rx={9} ry={12} fill="#7a1f2b" stroke={TINTA} strokeWidth={5} /></> : <path d="M -20 -108 Q 0 -84 20 -108 Z" fill="#7a1f2b" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />}</g>}
  </Suelto>
);
/** Colossus: armarios con válvulas y la cinta en poleas. Origen: suelo, centro. on = 0..1; llenas = cuántas columnas tienen válvulas. */
const Colossus: React.FC<{ x: number; y: number; s: number; f: number; on?: number; llenas?: number }> = ({ x, y, s, f, on = 1, llenas = 9 }) => (
  <Suelto x={x} y={y} s={s}>
    <g {...Trazo}>
      <rect x={-440} y={-860} width={620} height={860} rx={10} fill="#5a625e" /><rect x={200} y={-860} width={250} height={860} rx={10} fill="#4c5450" />
      {[0, 1, 2, 3, 4].map((j) => <rect key={j} x={-415} y={-830 + j * 158} width={570} height={134} rx={6} fill="#343a38" strokeWidth={6} />)}
    </g>
    {Array.from({ length: 45 }, (_, i) => { const c = i % 9, r = Math.floor(i / 9); if (c >= llenas) return null; const b = on * (0.65 + 0.35 * Math.sin(f / 2.2 + i * 2.3)); return <g key={i} transform={`translate(${-382 + c * 63} ${-764 + r * 158})`}><circle r={38} fill="#ffa030" opacity={0.42 * b} /><path d="M -17 40 V -14 Q -17 -42 0 -44 Q 17 -42 17 -14 V 40 Z" fill={on > 0.05 ? `rgb(255,${170 + 60 * b},${90 + 60 * b})` : "#b8c8cc"} stroke={TINTA} strokeWidth={6} /><rect x={-20} y={34} width={40} height={16} fill="#2a2422" /></g>; })}
    <g {...Trazo} fill="none">
      {[[258, -760], [392, -760], [258, -560], [392, -560], [258, -360], [392, -360], [325, -200]].map(([a, b], i) => <g key={i} transform={`translate(${a} ${b}) rotate(${on > 0.05 ? f * 26 : 0})`}><circle r={42} fill="#c8ccc8" strokeWidth={8} /><path d="M -40 0 H 40 M 0 -40 V 40" strokeWidth={6} /></g>)}
      <path d="M 216 -760 V -560 L 300 -360 V -360 L 283 -200 M 434 -760 V -560 L 350 -360 L 367 -200 M 258 -802 H 392" stroke={TINTA} strokeWidth={20} /><path d="M 216 -760 V -560 L 300 -360 L 283 -200 M 434 -760 V -560 L 350 -360 L 367 -200 M 258 -802 H 392" stroke="#f4ecd4" strokeWidth={11} strokeDasharray="16 5" strokeDashoffset={on > 0.05 ? -f * 17 : 0} />
    </g>
  </Suelto>
);
/** Palanca de corriente. t: 0 = abajo (apagada), 1 = arriba (encendida). Origen: centro del cuadro. */
const Palanca: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <Suelto x={x} y={y} s={s}>
    <g {...Trazo}><rect x={-110} y={-180} width={220} height={360} rx={18} fill="#8a8f94" /><rect x={-22} y={-140} width={44} height={280} rx={14} fill="#2a2a30" strokeWidth={7} />
      <circle cx={-68} cy={-140} r={17} fill={t > 0.5 ? "#4ade50" : "#2a5a30"} strokeWidth={6} /><circle cx={-68} cy={140} r={17} fill={t > 0.5 ? "#5a2020" : ROJO} strokeWidth={6} />
      <g transform={`translate(0 ${110 - 220 * t})`}><rect x={-14} y={-14} width={28} height={28} fill="#c8ccd0" strokeWidth={6} /><path d="M 0 0 H 70" strokeWidth={34} /><path d="M 0 0 H 70" stroke="#c8ccd0" strokeWidth={17} /><circle cx={98} r={42} fill={ROJO} /><circle cx={86} cy={-13} r={10} fill="#fff" stroke="none" opacity={0.8} /></g></g>
  </Suelto>
);
/** Máquina antigua de dos cintas de papel. corta: fotogramas desde que se rompe (<0 = entera). */
const DosCintas: React.FC<{ x: number; y: number; s: number; f: number; corta: number }> = ({ x, y, s, f, corta }) => {
  const r = corta < 0 ? f * 22 : Math.min(f, f - corta) * 22;
  const cinta = (dx: number, k: number) => corta < 0
    ? `M ${dx - 150} -620 Q ${dx} ${-700 + Math.sin(f / 2 + k) * 10} ${dx + 150} -620 V -230 Q ${dx} ${-150 + Math.sin(f / 2 + k) * 14} ${dx - 150} -230 Z`
    : `M ${dx - 150} -620 Q ${dx - 40} ${-700 - corta * 5} ${dx + 30 - corta * 4} ${-830 - Math.sin(corta / 3) * 60} M ${dx + 150} -620 Q ${dx + 190} ${-780} ${dx + 230 + corta * 5} ${-740 + Math.sin(corta / 2) * 70} M ${dx + 150} -620 V -230 Q ${dx} -120 ${dx - 150} -230 V -620`;
  return (
    <Suelto x={x} y={y} s={s}>
      <g {...Trazo} fill="none"><path d="M -390 0 V -760 H 390 V 0" strokeWidth={46} /><path d="M -390 0 V -760 H 390 V 0" stroke="#7a828a" strokeWidth={28} /><rect x={-420} y={-110} width={840} height={110} rx={10} fill="#4c5450" />
        {[-190, 190].map((dx, k) => <g key={k}><path d={cinta(dx, k)} strokeWidth={30} /><path d={cinta(dx, k)} stroke="#f4ecd4" strokeWidth={19} /><path d={cinta(dx, k)} stroke="#4a4a50" strokeWidth={6} strokeDasharray="4 13" strokeDashoffset={-r * 0.8} strokeLinecap="butt" />
          {[[-110, -590], [110, -590], [-110, -260], [110, -260]].map(([a, b], i) => <g key={i} transform={`translate(${dx + a} ${b}) rotate(${r})`}><circle r={44} fill="#c8925a" /><path d="M -40 0 H 40 M 0 -40 V 40" strokeWidth={6} /></g>)}</g>)}
      </g>
    </Suelto>
  );
};
const Plano: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro }) => (
  <Suelto x={x} y={y} s={s} giro={giro}><g strokeLinejoin="round"><rect x={-230} y={-160} width={460} height={320} rx={8} fill="#2f5f96" stroke={TINTA} strokeWidth={10} /><path d="M -190 -120 H 190 V 120 H -190 Z M -60 -120 V 120 M -190 0 H -60 M -20 -70 H 40 V -10 H -20 Z M 80 -70 H 150 V -10 H 80 Z M -20 30 H 40 V 90 H -20 Z M 80 30 H 150 V 90 H 80 Z" fill="none" stroke="#d8ecff" strokeWidth={6} /><circle cx={-125} cy={-60} r={34} fill="none" stroke="#d8ecff" strokeWidth={6} /><circle cx={-125} cy={60} r={34} fill="none" stroke="#d8ecff" strokeWidth={6} /></g></Suelto>
);
const Chispas: React.FC<{ x: number; y: number; f: number; n?: number; r?: number }> = ({ x, y, f, n = 10, r = 170 }) => (
  <Suelto x={x} y={y} s={1}>{Array.from({ length: n }, (_, i) => { const t = ((f + i * 5) % 16) / 16; const a = i * 2.4; return <path key={i} d={`M ${Math.cos(a) * r * t} ${Math.sin(a) * r * t + 90 * t * t} l ${Math.cos(a) * 26} ${Math.sin(a) * 26}`} stroke={i % 2 ? "#fff2a0" : "#ffb020"} strokeWidth={9} strokeLinecap="round" opacity={1 - t} />; })}</Suelto>
);

// 1 y último: Tommy protege la palanca con el cuerpo mientras el experto quiere bajarla; detrás, Colossus encendida.
const hacerGuardia = (vuelta: boolean) =>
  plano("sala", [0.5, 0.5, 1.12, 0.5, 0.5, 1.2], ({ f, dur }) => {
    const g = vuelta ? dur - 1 - f : f;
    return (
      <>
        <Colossus x={545} y={1330} s={0.92} f={g} />
        <Palanca x={250} y={1120} s={1} t={1} />
        {P("t1", 465, 1640, 1.4, TOMMY, { cara: "enfadado", manoA: { x: -95, y: -385 }, manoB: { x: 120, y: -300 - Math.abs(Math.sin(g / 7)) * 14 }, mira: 0.9, parpadeo: 40 }, L)}
        {P("e1", 860, 1650, 1.4, EXPERTO, { cara: "susto", andar: undefined, manoB: { x: 128 + Math.sin(g / 5) * 16, y: -285 }, mira: 0.7 }, L, true)}
      </>
    );
  }, { vuelta, mano: 0 });
const NoApagar = plano("sala", [0.4, 0.5, 1.4, 0.45, 0.5, 1.6], ({ f, E }) => {
  const a = E("apagaba");
  const casi = suave(f, 0, a, lineal);
  return (
    <>
      <Palanca x={470} y={960} s={2.1} t={1} />
      <Suelto x={1050 - casi * 190} y={735 + Math.sin(f / 2) * 7} s={1}><path d="M 420 40 Q 200 60 40 10" stroke={TINTA} strokeWidth={92} fill="none" strokeLinecap="round" /><path d="M 420 40 Q 200 60 60 14" stroke="#5c6470" strokeWidth={70} fill="none" /><circle cx={10} r={52} fill="#f7ead8" stroke={TINTA} strokeWidth={10} /><path d="M -34 10 H -92" stroke={TINTA} strokeWidth={42} strokeLinecap="round" /><path d="M -34 10 H -92" stroke="#f7ead8" strokeWidth={24} strokeLinecap="round" /></Suelto>
      <Cartel x={540} y={390} s={pop(f, 3)} fondo={ROJO} color="#fff" tam={92}>¡NO APAGAR!</Cartel>
    </>
  );
}, { desenfoque: 7 });
const Inglaterra = plano("mansion", [0.42, 0.45, 1.1, 0.56, 0.48, 1.26], ({ f, E, pro }) => (
  <>
    {M("w1", pro, 0.33, 0.93 - f * 0.0007, D_S, 0.27, WREN, { cara: "feliz", andar: f / 3.4 })}
    {M("m1", pro, 0.7, 0.86 + f * 0.0006, D_S, 0.25, MILITAR, { cara: "normal", andar: f / 3 }, LUZ_DIA, true)}
    <TextoEscena x={540} y={370} tam={130 * pop(f, E("Inglaterra")) + 1} color="#fff" giro={-3}>INGLATERRA</TextoEscena>
    <TextoEscena x={540} y={560} tam={200 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={2}>1943</TextoEscena>
  </>
), { empuje: 0 });
const Mensajes = plano("mansion", [0.6, 0.3, 1.2, 0.42, 0.3, 1.35], ({ f, E }) => (
  <>
    <Suelto x={170} y={1130} s={1}><path d="M 0 0 L -110 420 M 0 0 L 110 420 M -30 110 H 30 M -58 220 H 58 M -85 330 H 85 M -30 110 L 58 220 M 30 110 L -58 220 M -58 220 L 85 330" stroke={TINTA} strokeWidth={20} strokeLinecap="round" /><circle r={24} fill={ROJO} stroke={TINTA} strokeWidth={8} />{[0, 1, 2].map((i) => { const t = ((f + i * 11) % 33) / 33; return <circle key={i} r={40 + t * 330} fill="none" stroke="#fff" strokeWidth={13} opacity={1 - t} />; })}</Suelto>
    {[0, 1, 2].map((i) => { const t = f * 9 + i * 270; return <Suelto key={i} x={260 + (t % 860)} y={900 - i * 120 + Math.sin(f / 6 + i) * 34} s={1.15} giro={Math.sin(f / 7 + i) * 9}><g {...Trazo}><rect x={-100} y={-66} width={200} height={132} rx={8} fill="#f6ecd0" /><path d="M -100 -62 L 0 20 L 100 -62" fill="none" /><circle cy={22} r={24} fill="#8a1f2a" strokeWidth={6} /></g></Suelto>; })}
    <Cartel x={540} y={400} s={pop(f, E("Hitler") - 3)} fondo="#33333f" color="#fff" tam={72}>ALTO SECRETO</Cartel>
  </>
), { tinte: "rgba(14,18,54,0.45)" });
const Codigo = plano("sala", [0.5, 0.5, 1.35, 0.5, 0.5, 1.5], ({ f, E }) => (
  <>
    <Suelto x={540} y={820} s={1} giro={-3}><rect x={-400} y={-300} width={800} height={600} rx={16} fill="#f6ecd0" stroke={TINTA} strokeWidth={13} />
      {[0, 1, 2, 3].map((r) => <text key={r} x={0} y={-180 + r * 128} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={104} letterSpacing={18} fill={r % 2 ? "#5a4a3a" : TINTA}>{Array.from({ length: 7 }, (_, i) => "QXZKWVJ4HRBPTY/8M"[(i * 5 + r * 7 + Math.floor((f + i * 3) / 5) * 3) % 17]).join("")}</text>)}</Suelto>
    {P("m2", 860, 1690, 1.25, MILITAR, { cara: "susto", manoA: { x: -66, y: -390 }, manoB: { x: 66, y: -390 }, gota: Math.min(1, f / 20) }, L)}
    <TextoEscena x={540} y={360} tam={98 * pop(f, E("código")) + 1} color={ROJO} giro={-4}>¿¿QUÉ PONE??</TextoEscena>
  </>
), { desenfoque: 7 });
const Cintas = plano("sala", [0.42, 0.5, 1.12, 0.55, 0.52, 1.25], ({ f, E }) => (
  <>
    <DosCintas x={540} y={1340} s={1.05} f={f} corta={-1} />
    {P("w2", 230, 1690, 1.3, WREN, { cara: "normal", manoB: { x: 100, y: -330 + Math.sin(f / 3) * 20 }, mira: 0.6 }, L)}
    <Cartel x={540} y={360} s={pop(f, E("cintas"))} tam={66}>CINTAS DE PAPEL</Cartel>
  </>
));
const Rompen = plano("sala", [0.5, 0.45, 1.25, 0.5, 0.48, 1.42], ({ f, E }) => {
  const a = E("rompen") - 2;
  return (
    <>
      <DosCintas x={540} y={1340} s={1.15} f={f} corta={f >= a ? f - a : -1} />
      {f >= a && Array.from({ length: 12 }, (_, i) => <Suelto key={i} x={540 + (i - 5.5) * (20 + (f - a) * 5)} y={560 - Math.sin((f - a) / 9 + i) * 90 + (f - a) * (5 + (i % 4) * 3)} s={1} giro={i * 40 + f * 9}><rect x={-34} y={-11} width={68} height={22} fill="#f4ecd4" stroke={TINTA} strokeWidth={5} /></Suelto>)}
      {P("w3", 240, 1690, 1.3, WREN, { cara: f >= a ? "susto" : "normal", salto: golpeado(f, a), manoA: { x: -80, y: -380 }, manoB: { x: 80, y: -380 } }, L)}
      <TextoEscena x={540} y={380} tam={190 * pop(f, a) + 1} color={ROJO} giro={-6}>¡RAAAS!</TextoEscena>
    </>
  );
});
const Telefono: React.FC<{ x: number; y: number; s: number; giro?: number }> = ({ x, y, s, giro }) => <Suelto x={x} y={y} s={s} giro={giro}><g {...Trazo}><path d="M -90 60 L -60 -50 H 60 L 90 60 Z" fill="#26242c" /><circle cy={8} r={40} fill="#e8dcc0" strokeWidth={6} /><circle cy={8} r={14} fill="#26242c" strokeWidth={4} /><path d="M -104 -70 Q 0 -120 104 -70 L 96 -34 L 58 -44 Q 0 -66 -58 -44 L -96 -34 Z" fill="#26242c" /></g></Suelto>;
const Tommy = plano("taller", [0.5, 0.5, 1.3, 0.5, 0.52, 1.48], ({ f, E }) => (
  <>
    {P("t2", 540, 1700, 1.85, TOMMY, { cara: "chulo", manoB: { x: 132, y: -250 }, parpadeo: 5, enMano: <g transform="scale(0.7)"><path d="M 0 0 M -104 -70 Q 0 -120 104 -70 L 96 -34 L 58 -44 Q 0 -66 -58 -44 L -96 -34 Z" transform="rotate(-70) translate(0 70)" fill="#26242c" stroke={TINTA} strokeWidth={8} /></g> }, L)}
    <Cartel x={540} y={340} s={pop(f, 2)} fondo="#2f5a8a" color="#fff" tam={74}>TOMMY FLOWERS</Cartel>
    <Telefono x={250} y={620} s={1.3 * pop(f, E("teléfonos") - 2)} giro={-8 + Math.sin(f / 1.5) * 5} />
  </>
), { desenfoque: 7 });
const Propone = plano("taller", [0.42, 0.55, 1.12, 0.55, 0.56, 1.25], ({ f }) => (
  <>
    <Plano x={650} y={820} s={1.35 * pop(f, 2)} giro={3 + Math.sin(f / 9) * 2} />
    {P("t3", 260, 1580, 1.4, TOMMY, { cara: "feliz", manoB: { x: 110, y: -345 }, parpadeo: 5 }, L)}
    {P("e2", 870, 1680, 1.2, EXPERTO, { cara: "normal", mira: 0.6 }, L, true)}
    <TextoEscena x={540} y={400} tam={120 * pop(f, 5) + 1} color="#f2d040" giro={-4}>¡IDEA!</TextoEscena>
  </>
));
const MilQuin = plano("taller", [0.5, 0.45, 1.35, 0.5, 0.45, 1.5], ({ f, E }) => (
  <>
    <Halo x={540} y={860} r={520} semilla={3} />
    {[[180, 1120, 0.8, -14], [900, 1120, 0.8, 14], [240, 760, 0.6, -20], [850, 740, 0.6, 20]].map(([x, y, s, r], i) => <Valvula key={i} x={x} y={y} s={s * pop(f, E("válvulas") - 8 + i * 2)} giro={r} g={0.7 + Math.sin(f / 3 + i) * 0.2} />)}
    <Valvula x={540} y={1170} s={1.75 * pop(f, 0)} g={0.8 + Math.sin(f / 4) * 0.2} />
    <TextoEscena x={540} y={400} tam={240 * pop(f, E("quinientas") - 3) + 1} color="#f2d040" giro={-3}>1.500</TextoEscena>
  </>
), { desenfoque: 8, tinte: "rgba(20,10,30,0.35)" });
const Risas = plano("sala", [0.55, 0.55, 1.15, 0.45, 0.55, 1.3], ({ f }) => {
  const r = (k: number) => Math.abs(Math.sin(f / 2.8 + k)) * 26;
  return (
    <>
      {P("e3", 270, 1590, 1.4, EXPERTO, { cara: "feliz", arriba: r(0), manoB: { x: 130, y: -260 } }, L)}
      {P("m3", 800, 1590, 1.4, MILITAR, { cara: "feliz", arriba: r(1.4), manoA: { x: -20, y: -170 } }, L, true)}
      <TextoEscena x={540} y={400} tam={170 * pop(f, 0) + 1} color="#f2d040" giro={-5}>¿¿1.500??</TextoEscena>
      <TextoEscena x={300} y={840} tam={90 + Math.sin(f / 2) * 8} color="#fff" giro={-12}>JA</TextoEscena><TextoEscena x={800} y={800} tam={100 - Math.sin(f / 2) * 8} color="#fff" giro={12}>JA JA</TextoEscena>
    </>
  );
});
const Funden = plano("sala", [0.5, 0.5, 1.4, 0.5, 0.5, 1.55], ({ f, E }) => {
  const a = E("funden");
  return (
    <>
      {[0, 1, 2].map((i) => { const b = a + i * 9; return <React.Fragment key={i}><Valvula x={230 + i * 310} y={1130} s={1.25} g={f >= b ? 0 : 1} rota={f >= b} cara={f >= b ? null : "susto"} />{f >= b && <Humo x={230 + i * 310} y={760} f={f - b} />}<Pow x={230 + i * 310} y={900} t={(f - b) / 12} tam={360} /></React.Fragment>; })}
      <TextoEscena x={540} y={400} tam={190 * pop(f, a) + 1} color={ROJO} giro={-5}>¡PUF!</TextoEscena>
    </>
  );
}, { desenfoque: 7 });
const Humo: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => <Suelto x={x} y={y} s={1}>{Array.from({ length: 7 }, (_, i) => { const t = ((f + i * 6) % 42) / 42; return <circle key={i} cx={Math.sin(i * 7) * 40 * t} cy={-200 * t} r={18 + 44 * t} fill="rgba(80,76,84,0.7)" opacity={1 - t} />; })}</Suelto>;
const Maletin = <g {...Trazo} transform="translate(0 8)"><path d="M -26 0 Q -26 -26 0 -26 Q 26 -26 26 0" fill="none" /><rect x={-66} y={0} width={132} height={74} rx={8} fill="#a83a30" /><path d="M -66 28 H 66" strokeWidth={5} /></g>;
const Vuelve = plano("mansion", [0.45, 0.6, 1.2, 0.55, 0.62, 1.32], ({ f, E, pro }) => (
  <>
    {M("t4", pro, 0.36 + f * 0.0036, 0.9, D_S, 0.36, TOMMY, { cara: "enfadado", andar: f / 2.8, manoB: { x: 84, y: -130 }, enMano: Maletin })}
    <Cartel x={540} y={400} s={pop(f, E("taller"))} tam={74}>¡PUES LA HAGO YO!</Cartel>
  </>
), { empuje: 0 });
const Construye = plano("taller", [0.55, 0.52, 1.12, 0.45, 0.54, 1.28], ({ f, dur }) => (
  <>
    <Colossus x={600} y={1390} s={0.95} f={f} on={0} llenas={Math.floor(suave(f, 0, dur, lineal) * 9) + 1} />
    {P("t5", 270, 1700, 1.4, TOMMY, { cara: "chulo", manoB: { x: 118, y: -350 + Math.sin(f / 1.6) * 24 }, enMano: <path d="M 0 0 L 60 -50" stroke={TINTA} strokeWidth={18} strokeLinecap="round" />, mira: 0.8 }, L)}
    <Chispas x={520} y={1140} f={f} />
  </>
));
const Meses = plano("taller", [0.5, 0.5, 1.3, 0.5, 0.5, 1.42], ({ f, E }) => {
  const m = ["MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV"]; const i = Math.min(8, Math.floor(f / 5));
  return (
    <>
      <Suelto x={540} y={720} s={1.25} giro={-3}><rect x={-190} y={-200} width={380} height={400} rx={18} fill="#f8f2e0" stroke={TINTA} strokeWidth={12} /><path d="M -190 -182 Q -190 -200 -172 -200 H 172 Q 190 -200 190 -182 V -100 H -190 Z" fill={ROJO} stroke={TINTA} strokeWidth={12} /><text y={90} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={150} fill={TINTA}>{m[i]}</text></Suelto>
      {[0, 1, 2, 3].map((k) => { const t = ((f + k * 5) % 20) / 20; return <Suelto key={k} x={560 + t * 560} y={680 - 280 * Math.sin(t * 2.6) + k * 20} s={1 - t * 0.4} giro={t * 160 + k * 20}><rect x={-120} y={-120} width={240} height={240} rx={10} fill="#f8f2e0" stroke={TINTA} strokeWidth={9} opacity={1 - t} /></Suelto>; })}
      {P("e4", 230, 1660, 1.3, EXPERTO, { cara: "enfadado", mira: 0.5, manoA: { x: -20, y: -190 }, manoB: { x: 24, y: -180 } }, L)}
      {P("m4", 860, 1660, 1.3, MILITAR, { cara: "enfadado", mira: 0.5 + Math.sin(f / 4) * 0.4 }, L, true)}
      <TextoEscena x={540} y={360} tam={104 * pop(f, E("nadie", 1)) + 1} color="#fff" giro={-3}>NI CASO...</TextoEscena>
    </>
  );
}, { desenfoque: 6 });
const Enchufar = plano("sala", [0.45, 0.5, 1.3, 0.42, 0.5, 1.5], ({ f, E, dur }) => (
  <>
    <Palanca x={690} y={900} s={1.7} t={0.12 * Math.abs(Math.sin(f / 5))} />
    {P("t6", 330, 1650, 1.75, TOMMY, { cara: "normal", mira: 1, gota: Math.min(1, f / dur + 0.2), manoB: { x: 165, y: -330 } }, L)}
    <TextoEscena x={540} y={370} tam={130 * pop(f, E("día")) + 1} color="#f2d040" giro={-4}>3... 2... 1...</TextoEscena>
  </>
), { desenfoque: 6, tinte: "rgba(14,12,40,0.35)" });
const Cinco = plano("sala", [0.5, 0.48, 1.12, 0.5, 0.5, 1.32], ({ f, E }) => (
  <>
    <Halo x={480} y={900} r={620 * suave(f, 0, 8)} semilla={5} />
    <Colossus x={540} y={1340} s={1.1} f={f * 1.4} on={suave(f, 0, 6)} />
    <Chispas x={840} y={620} f={f} n={8} />
    <TextoEscena x={540} y={330} tam={230 * pop(f, E("cinco") - 1) + 1} color="#f2d040" giro={-3}>5.000</TextoEscena>
    <Cartel x={540} y={1150} s={pop(f, E("letras"))} fondo="#fff" tam={66} giro={2}>letras por segundo</Cartel>
  </>
));
const Aguanta = plano("sala", [0.5, 0.52, 1.3, 0.5, 0.52, 1.46], ({ f }) => (
  <>
    <Colossus x={540} y={1300} s={1.1} f={f} />
    {P("e5", 210, 1670, 1.3, EXPERTO, { cara: "susto", salto: golpeado(f, 4), mira: 0.5 }, L)}
    {P("m5", 880, 1670, 1.3, MILITAR, { cara: "susto", salto: golpeado(f, 7), mira: 0.5 }, L, true)}
    {P("t7", 545, 1690, 1.5, TOMMY, { cara: "chulo", manoA: { x: -34, y: -190 }, manoB: { x: 34, y: -180 }, parpadeo: 5 }, L)}
    <Cartel x={540} y={390} s={pop(f, 3)} fondo="#2a8a3a" color="#fff" tam={92}>¡AGUANTA!</Cartel>
  </>
));
const Nadie = plano("sala", [0.5, 0.5, 1.4, 0.5, 0.52, 1.52], ({ f, E, dur }) => {
  const a = E("nadie", 2);
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Cara id="t8" f={f} dur={dur} p={TOMMY} pose={{ cara: f >= a ? "susto" : "chulo", salto: golpeado(f, a, 6), parpadeo: 4 }} luz={L} />
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });
const Trabajando = plano("taller", [0.5, 0.5, 1.35, 0.5, 0.5, 1.5], ({ f }) => (
  <>
    <Halo x={540} y={820} r={420} semilla={6} />
    <Valvula x={540} y={1200 + Math.sin(f / 5) * 10} s={2} g={0.9} cara="feliz" giro={Math.sin(f / 6) * 3} />
    <Cartel x={540} y={380} s={pop(f, 4)} fondo="#2a8a3a" color="#fff" tam={72}>TRABAJANDO: BIEN</Cartel>
  </>
), { desenfoque: 8, tinte: "rgba(20,10,40,0.35)" });
const AlEncender = plano("taller", [0.5, 0.5, 1.5, 0.5, 0.5, 1.7], ({ f, E }) => {
  const a = E("encenderlas") + 3;
  return (
    <>
      <Valvula x={400} y={1200} s={2} g={f >= a ? 0 : suave(f, a - 6, a)} color="#ff5020" cara={f >= a ? null : "susto"} rota={f >= a} giro={f < a ? Math.sin(f * 2) * 2 : -5} />
      <Palanca x={860} y={900} s={1.05} t={suave(f, a - 8, a - 2)} />
      {f >= a && <Humo x={400} y={560} f={f - a} />}
      <Pow x={400} y={800} t={(f - a) / 14} tam={620} />
      <TextoEscena x={540} y={380} tam={180 * pop(f, a) + 1} color={ROJO} giro={-6}>¡CRAC!</TextoEscena>
    </>
  );
}, { desenfoque: 8, tinte: "rgba(20,10,40,0.35)" });
const FILAMENTO = "M -260 330 V -60 L -130 -260 L 0 -20 L 130 -260 L 260 -60 V 330";
const FrioCalor = plano("taller", [0.5, 0.5, 1.5, 0.5, 0.5, 1.7], ({ f, E }) => {
  const c = f >= E("calor", 0) + 0 && (f < E("frío", 1) || f >= E("calor", 1));
  const col = c ? "#ff7a20" : "#7ac8ff"; const ancho = c ? 50 : 28;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: c ? "rgba(255,70,10,0.42)" : "rgba(20,70,190,0.48)" }} />
      <Suelto x={540} y={830} s={c ? 1.1 : 0.94}><path d={FILAMENTO} fill="none" stroke={TINTA} strokeWidth={ancho + 26} strokeLinejoin="round" strokeLinecap="round" /><path d={FILAMENTO} fill="none" stroke={col} strokeWidth={ancho} strokeLinejoin="round" strokeLinecap="round" /><path d={FILAMENTO} fill="none" stroke="#fff" strokeWidth={8} strokeLinejoin="round" opacity={0.7} /></Suelto>
      <TextoEscena x={540} y={380} tam={210} color={c ? "#ffb040" : "#bfe6ff"} giro={c ? 4 : -4}>{c ? "¡CALOR!" : "FRÍO"}</TextoEscena>
    </>
  );
}, { desenfoque: 9 });
const HiloParte = plano("taller", [0.5, 0.5, 1.6, 0.5, 0.5, 1.8], ({ f, E }) => {
  const a = E("parte"); const k = f >= a ? 1 + (f - a) * 0.25 : 0;
  return (
    <>
      <Suelto x={540} y={830} s={1.1}>{[[TINTA, 66], [f >= a ? "#8a8088" : "#ff7a20", 40]].map(([c, w]) => <g key={c} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinejoin="round" strokeLinecap="round"><path d="M -260 330 V -60 L -130 -260 L -20 -56" transform={`rotate(${-Math.min(16, k * 7)} -260 330)`} /><path d="M 20 -56 L 130 -260 L 260 -60 V 330" transform={`rotate(${Math.min(16, k * 7)} 260 330)`} />{f < a && <path d="M -20 -56 L 0 -20 L 20 -56" />}</g>)}</Suelto>
      {f >= a && <Chispas x={540} y={800} f={f - a} n={14} r={300} />}
      <Pow x={540} y={800} t={(f - a) / 12} tam={560} />
      <TextoEscena x={540} y={380} tam={190 * pop(f, a) + 1} color={ROJO} giro={-5}>¡CLINC!</TextoEscena>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(60,14,10,0.45)" });
const Truco = plano("taller", [0.45, 0.5, 1.3, 0.55, 0.52, 1.45], ({ f }) => (
  <>
    {P("t9", 400, 1680, 1.8, TOMMY, { cara: "chulo", manoB: { x: 120, y: -345 }, mira: 0.5, parpadeo: 5 }, L)}
    <Valvula x={820} y={1010} s={1.15 * pop(f, 3)} g={0.9} cara="feliz" giro={8 + Math.sin(f / 5) * 4} />
    <TextoEscena x={540} y={380} tam={140 * pop(f, 2) + 1} color="#f2d040" giro={-4}>EL TRUCO</TextoEscena>
  </>
), { desenfoque: 7 });
const Jamas = plano("sala", [0.5, 0.48, 1.12, 0.5, 0.5, 1.3], ({ f, E, dur }) => {
  const n = (Math.sin(f / dur * Math.PI * 4 - 1.5) + 1) / 2;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(10,14,60,${0.6 * n})` }} />
      <Colossus x={540} y={1340} s={1.05} f={f} />
      <Suelto x={860} y={620} s={1}><circle r={78} fill={n > 0.5 ? "#e8eefc" : "#ffd23a"} stroke={TINTA} strokeWidth={10} />{n > 0.5 ? <circle cx={-26} cy={-10} r={16} fill="#c0c8dc" /> : Array.from({ length: 8 }, (_, i) => <path key={i} d="M 96 0 H 128" transform={`rotate(${i * 45 + f * 2})`} stroke={TINTA} strokeWidth={13} strokeLinecap="round" />)}</Suelto>
      {P("t10", 280, 1690, 1.35, TOMMY, { cara: n > 0.5 ? "dormido" : "feliz" }, L)}
      <Cartel x={540} y={370} s={pop(f, E("jamás") - 8)} fondo={ROJO} color="#fff" tam={66}>ENCENDIDA 24 HORAS</Cartel>
    </>
  );
});
const Nombre = plano("sala", [0.45, 0.45, 1.15, 0.55, 0.5, 1.35], ({ f, E }) => (
  <>
    <Colossus x={540} y={1360} s={1.12} f={f} />
    {P("w4", 240, 1700, 1.25, WREN, { cara: "feliz", manoB: { x: 100, y: -350 } }, L)}
    <TextoEscena x={540} y={340} tam={158 * pop(f, E("Colossus") - 2) + 1} color="#fff" giro={-3}>COLOSSUS</TextoEscena>
    <Cartel x={560} y={1160} s={pop(f, E("primeros"))} fondo="#f2d040" tam={54} giro={2}>UNO DE LOS PRIMEROS<br />ORDENADORES</Cartel>
  </>
));
const Quemar = plano("caldera", [0.5, 0.6, 1.15, 0.5, 0.66, 1.35], ({ f, E, pro, dur }) => {
  const h = pro(0.5, 0.72, 0.5); const a = E("quemar"); const t = suave(f, a - 4, a + 14);
  return (
    <>
      <Halo x={h.x} y={h.y} r={300 + Math.sin(f / 2) * 24} semilla={8} color="255,130,40" />
      {[0, 1, 2, 3, 4].map((i) => <Suelto key={i} x={h.x + (i - 2) * 44} y={h.y + 80} s={0.9 + Math.sin(f / 2 + i * 2) * 0.22}><path d="M -40 0 Q -60 -90 0 -190 Q 10 -110 44 -90 Q 60 -30 40 0 Z" fill={i % 2 ? "#ff8a20" : "#ffc83a"} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" /></Suelto>)}
      {t < 1 && <Plano x={420 + (h.x - 420) * t} y={1080 + (h.y - 1080) * t - Math.sin(t * Math.PI) * 170} s={0.75 * (1 - t * 0.7)} giro={t * 260} />}
      {P("t11", 270, 1660, 1.45, TOMMY, { cara: "triste", manoA: { x: 60, y: -260 }, manoB: { x: 112, y: f >= a ? -330 : -270 }, mira: 0.7 }, L)}
      <Cartel x={540} y={380} s={pop(f, a)} fondo={ROJO} color="#fff" tam={76}>¡QUEMA LOS PLANOS!</Cartel>
    </>
  );
}, { empuje: 0 });
const Callado = plano("mansion", [0.5, 0.5, 1.35, 0.5, 0.52, 1.5], ({ f }) => (
  <>
    {P("t12", 540, 1750, 1.95, TOMMY, { cara: "triste", manoB: { x: 14, y: -262 }, mira: Math.sin(f / 6) }, LUZ_ATARDECER)}
    <TextoEscena x={540} y={380} tam={180 * pop(f, 3) + 1} color="#fff" giro={-4}>SHHH...</TextoEscena>
  </>
), { desenfoque: 7, tinte: "rgba(60,30,50,0.25)" });

export const IDEA: IdeaDef = conMarca({
  id: "ys168", fondos: ["sala", "mansion", "taller", "caldera"], musica: "sneaky-snitch.mp3",
  planos: [
    { C: hacerGuardia(false), empieza: null, entrada: "nada" },
    { C: NoApagar, empieza: "si nadie", entrada: "barrido" },
    { C: Inglaterra, empieza: "Inglaterra", entrada: "barrido" },
    { C: Mensajes, empieza: "Los mensajes", entrada: "barrido" },
    { C: Codigo, empieza: "viajan en", entrada: "barrido" },
    { C: Cintas, empieza: "Los británicos", entrada: "barrido" },
    { C: Rompen, empieza: "que se rompen", entrada: "barrido" },
    { C: Tommy, empieza: "Tommy Flowers", entrada: "barrido" },
    { C: Propone, empieza: "propone", entrada: "barrido" },
    { C: MilQuin, empieza: "Una máquina con", entrada: "barrido" },
    { C: Risas, empieza: "Mil quinientas", vez: 1, entrada: "barrido" },
    { C: Funden, empieza: "Si se funden", entrada: "barrido" },
    { C: Vuelve, empieza: "Tommy vuelve", entrada: "barrido" },
    { C: Construye, empieza: "y la construye", entrada: "barrido" },
    { C: Meses, empieza: "Pasan", entrada: "fundido" },
    { C: Enchufar, empieza: "Y llega", entrada: "barrido" },
    { C: Cinco, empieza: "Lee cinco", entrada: "barrido" },
    { C: Aguanta, empieza: "Y aguanta", entrada: "barrido" },
    { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
    { C: Trabajando, empieza: "Las válvulas", entrada: "barrido" },
    { C: AlEncender, empieza: "Mueren al", entrada: "barrido" },
    { C: FrioCalor, empieza: "Frío calor", entrada: "barrido" },
    { C: HiloParte, empieza: "y el hilo", entrada: "barrido" },
    { C: Truco, empieza: "El truco", entrada: "barrido" },
    { C: Jamas, empieza: "No apagarla", entrada: "fundido" },
    { C: Nombre, empieza: "Era Colossus", entrada: "barrido" },
    { C: Quemar, empieza: "Al acabar", entrada: "fundido" },
    { C: Callado, empieza: "Y no pudo", entrada: "barrido" },
    { C: hacerGuardia(true), empieza: "Tú habrías", entrada: "fundido" },
  ],
  sonidos: [
    { archivo: "tok.wav", en: "máquina" }, { archivo: "impacto.wav", en: "apagaba", vol: 0.45 }, { archivo: "ding.wav", en: "Inglaterra" }, { archivo: "pop.wav", en: "cuarenta" }, { archivo: "whoosh2.wav", en: "mensajes", vol: 0.5 },
    { archivo: "tok.wav", en: "código" }, { archivo: "tictac.wav", en: "cintas", vol: 0.5, corta: 30 }, { archivo: "golpe.wav", en: "rompen" }, { archivo: "despertador.wav", en: "teléfonos", vol: 0.3, corta: 24 }, { archivo: "ding.wav", en: "propone" },
    { archivo: "pop.wav", en: "válvulas" }, { archivo: "aplausos.wav", en: "Mil quinientas", vez: 1, vol: 0.35, corta: 26 }, { archivo: "impacto.wav", en: "funden", vol: 0.5 }, { archivo: "paso_1.wav", en: "vuelve" }, { archivo: "paso_2.wav", en: "taller" }, { archivo: "tok.wav", en: "construye" },
    { archivo: "tictac.wav", en: "meses", corta: 34 }, { archivo: "tok.wav", en: "enchufarla" }, { archivo: "impacto.wav", en: "cinco", vol: 0.7 }, { archivo: "aplausos.wav", en: "aguanta", vol: 0.45, corta: 30 },
    { archivo: "impacto.wav", en: "nadie habla", vol: 0.5 }, { archivo: "ding.wav", en: "trabajando" }, { archivo: "golpe.wav", en: "encenderlas" }, { archivo: "pop.wav", en: "calor", vez: 0 }, { archivo: "pop.wav", en: "calor", vez: 1 }, { archivo: "golpe.wav", en: "parte" },
    { archivo: "ding.wav", en: "truco" }, { archivo: "tok.wav", en: "jamás" }, { archivo: "impacto.wav", en: "Colossus", vol: 0.6 }, { archivo: "whoosh2.wav", en: "quemar", vol: 0.7 }, { archivo: "pop.wav", en: "contárselo" },
  ],
}, TOMMY, { bucle: "Tú habrías" });
