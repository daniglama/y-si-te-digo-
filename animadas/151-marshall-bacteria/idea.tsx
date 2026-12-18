// Short 151 · Barry Marshall se bebió un cultivo de Helicobacter pylori (1984) para demostrar que causa gastritis y úlceras.
// Fuentes: Medical Journal of Australia (2005, 2014); Scientific American; Penn State News; Nobel Prize 2005.
// Fondos: lab, congreso, cocina, estomago. GANCHO → HISTORIA → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const MARSHALL: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#8aa0c0", sombrero: "ninguno", pelo: "#5a3a22", zapatos: "#2a2a2a", fijo: true };
const MUJER: Personaje = { ropa: "#d86a8a", ropaOscura: "#b8506e", botones: "#ffffff", sombrero: "ninguno", pelo: "#c8902a", moño: true, vestido: "#3a6a8a", zapatos: "#2a2a2a" };
const EXPERTO: Personaje = { ropa: "#4a4a5a", ropaOscura: "#363646", botones: "#d8d8d8", sombrero: "ninguno", pelo: "#bcbcbc", bigote: "#bcbcbc", zapatos: "#1a1a1a" };
const EXPERTO2: Personaje = { ropa: "#5a4a3a", ropaOscura: "#443828", botones: "#d8d8d8", sombrero: "ninguno", pelo: "#3a3a3a", zapatos: "#1a1a1a" };
const WARREN: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#8a8a8a", sombrero: "ninguno", pelo: "#a8a8a8", bigote: "#a8a8a8", zapatos: "#1a1a1a", fijo: true };

const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const VERDE_B = "#7ac84a";

const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);
const Sello: React.FC<{ x: number; y: number; s: number; texto: string; color?: string }> = ({ x, y, s, texto, color = ROJO }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${(2 - s) * (s > 0 ? 1 : 0) + 0.001})`, opacity: s, border: `12px solid ${color}`, borderRadius: 14, padding: "8px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 96, color, letterSpacing: 4, background: "rgba(255,255,255,0.15)" }}>
    {texto}
  </div>
);

/** Bacteria en espiral con flagelos y carita. */
const Bacteria: React.FC<{ x: number; y: number; s: number; t?: number; giro?: number; paraguas?: number; color?: string }> = ({ x, y, s, t = 0, giro = 0, paraguas = 0, color = VERDE_B }) => {
  const ond = Math.sin(t / 4) * 10;
  const cuerpo = `M -150 0 C -110 ${-60 + ond} -70 ${60 - ond} -30 0 C 10 ${-60 + ond} 50 ${60 - ond} 90 0 C 110 -30 130 -30 150 0`;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${s + 0.001})`} strokeLinecap="round" strokeLinejoin="round">
        {[-20, 0, 20].map((k, i) => (
          <path key={i} d={`M -150 0 q -40 ${k + Math.sin(t / 3 + i) * 20} -90 ${k * 2}`} fill="none" stroke={TINTA} strokeWidth={6} />
        ))}
        <path d={cuerpo} fill="none" stroke={TINTA} strokeWidth={58} />
        <path d={cuerpo} fill="none" stroke={color} strokeWidth={42} />
        <circle cx={120} cy={-10} r={7} fill={TINTA} />
        <circle cx={142} cy={-12} r={7} fill={TINTA} />
        <path d="M 118 10 Q 132 22 146 8" fill="none" stroke={TINTA} strokeWidth={5} />
        {paraguas > 0 && (
          <g transform={`translate(0 -110) scale(${paraguas})`} stroke={TINTA} strokeWidth={8}>
            <path d="M -200 0 Q 0 -190 200 0 Q 150 -30 100 0 Q 50 -30 0 0 Q -50 -30 -100 0 Q -150 -30 -200 0 Z" fill="#5aa0e0" />
            <line x1={0} y1={0} x2={0} y2={80} />
          </g>
        )}
      </g>
    </svg>
  );
};

/** Vaso con caldo verde (coordenadas locales; para enMano o suelto). */
const vaso = (nivel = 1) => (
  <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <path d={`M -34 ${-70 + 100 * (1 - nivel)} L 34 ${-70 + 100 * (1 - nivel)} L 28 30 L -28 30 Z`} fill="#8ad05a" stroke="none" />
    <path d="M -40 -80 L 40 -80 L 30 30 L -30 30 Z" fill="rgba(220,240,255,0.35)" />
    <circle cx={-8} cy={-20} r={6} fill="#c8f0a0" strokeWidth={3} />
    <circle cx={12} cy={0} r={4} fill="#c8f0a0" strokeWidth={3} />
  </g>
);
const Suelto: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`}>{children}</g>
  </svg>
);

/** Gota de ácido. */
const Acido: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <Suelto x={x} y={y} s={s}>
    <path d="M 0 -40 C 16 -14, 26 0, 26 14 C 26 34, -26 34, -26 14 C -26 0, -16 -14, 0 -40 Z" fill="#e8e040" stroke={TINTA} strokeWidth={6} />
  </Suelto>
);

/** Capa de moco ondulada (banda) a la altura y. */
const Moco: React.FC<{ y: number; t: number; a?: number }> = ({ y, t, a = 1 }) => (
  <svg style={{ position: "absolute", left: 0, top: y, overflow: "visible", opacity: a }} width={1080} height={300}>
    <path d={`M 0 40 ${Array.from({ length: 10 }).map((_, i) => `Q ${54 + i * 108} ${20 + Math.sin(t / 6 + i) * 16} ${108 + i * 108} 40`).join(" ")} L 1080 300 L 0 300 Z`} fill="rgba(240,230,200,0.85)" stroke={TINTA} strokeWidth={8} />
  </svg>
);

/** Nube de mal aliento. */
const Nube: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <Suelto x={x} y={y} s={s}>
    <path d="M -90 20 C -130 20 -130 -40 -80 -40 C -80 -90 0 -90 10 -50 C 40 -90 110 -70 100 -20 C 140 -10 130 40 90 40 Z" fill="#a8d060" stroke={TINTA} strokeWidth={7} />
  </Suelto>
);

const Medalla: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <Suelto x={x} y={y} s={s}>
    <path d="M -50 -180 L -10 -40 L 10 -40 L 50 -180 Z" fill="#3a5a8a" stroke={TINTA} strokeWidth={7} />
    <circle r={90} fill="#f2c040" stroke={TINTA} strokeWidth={9} />
    <circle r={60} fill="none" stroke="#c89020" strokeWidth={8} />
  </Suelto>
);

const Pastilla: React.FC<{ x: number; y: number; s: number; giro: number }> = ({ x, y, s, giro }) => (
  <Suelto x={x} y={y} s={s}>
    <g transform={`rotate(${giro})`} stroke={TINTA} strokeWidth={6}>
      <rect x={-60} y={-26} width={120} height={52} rx={26} fill="#ffffff" />
      <path d="M 0 -26 L 34 -26 A 26 26 0 0 1 34 26 L 0 26 Z" fill="#e05050" />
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
const M = (id: string, pro: Proyeccion, u: number, v: number, d: number, alto: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_INTERIOR, voltear = false) => {
  const p = pro(u, v, d);
  return <Muneco key={id} id={id} x={p.x} y={p.y} escala={escalaMuneco(p, alto)} personaje={personaje} pose={pose} luz={luz} voltear={voltear} />;
};
const primerPlano = (id: string, f: number, dur: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_INTERIOR) => {
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return <Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={personaje} pose={pose} luz={luz} />;
};

// 1 y último: Marshall en el laboratorio, con un vaso de caldo verde a punto de bebérselo.
const hacerVaso = (vuelta: boolean) =>
  plano(
    "lab",
    [0.5, 0.62, 1.12, 0.52, 0.6, 1.25],
    ({ pro }) => (
      <>
        {M("m1", pro, 0.55, 0.92, 0.8, 0.32, MARSHALL, { cara: "chulo", manoB: { x: 120, y: -300 }, enMano: vaso(1), mira: 0.5, parpadeo: 10 })}
      </>
    ),
    { vuelta, mano: 0 },
  );

const Australia = plano("lab", [0.35, 0.6, 1.05, 0.6, 0.6, 1.15], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={120 * pop(f, E("Australia")) + 1} color="#fff" giro={-3}>
      AUSTRALIA
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("ochenta")) + 1} color="#f2d040" giro={2}>
      1984
    </TextoEscena>
  </>
), { tinte: "rgba(10,20,40,0.2)" });

const Doctor = plano("lab", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("m3", f, dur, MARSHALL, { cara: "chulo", parpadeo: 5, mira: 0.3, habla: true })}
    <Cartel x={540} y={300} s={pop(f, E("Barry"))} tam={58}>
      DR. BARRY MARSHALL
    </Cartel>
  </>
), { desenfoque: 8 });

const LaBacteria = plano("lab", [0.5, 0.6, 1.3, 0.5, 0.6, 1.45], ({ f, E }) => {
  const b = E("bacteria");
  return (
    <>
      <Halo x={540} y={760} r={300} semilla={3} color="160,240,140" />
      <Bacteria x={540} y={760} s={1.6 * pop(f, b)} t={f} />
      <Cartel x={540} y={330} s={pop(f, E("úlceras"))} fondo={ROJO} color="#fff" tam={52}>
        ¿ÚLCERAS? ¡UNA BACTERIA!
      </Cartel>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(10,30,20,0.25)" });

const Expertos = plano("congreso", [0.5, 0.6, 1.1, 0.5, 0.62, 1.22], ({ f, E, pro }) => {
  const c = E("creían");
  const risa = f >= c ? Math.abs(Math.sin((f - c) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, c)} fondo={ROJO} color="#fff" tam={56}>
        ¡IMPOSIBLE!
      </Cartel>
      {M("m5a", pro, 0.25, 0.93, 0.82, 0.29, EXPERTO, { cara: f >= c ? "feliz" : "chulo", arriba: risa * 0.05, parpadeo: 3 })}
      {M("m5b", pro, 0.45, 0.93, 0.82, 0.29, EXPERTO2, { cara: f >= c ? "feliz" : "chulo", arriba: risa * 0.06, manoB: { x: 140, y: -230 }, parpadeo: 8 })}
      {M("m5c", pro, 0.76, 0.93, 0.82, 0.3, MARSHALL, { cara: f >= c ? "enfadado" : "normal", gota: suave(f, c, c + 20), parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Acidez = plano("estomago", [0.5, 0.62, 1.15, 0.5, 0.6, 1.3], ({ f, E }) => {
  const a = E("ácido");
  return (
    <>
      {Array.from({ length: 9 }).map((_, i) => (
        <Acido key={i} x={120 + ((i * 211) % 860)} y={((f * 9 + i * 230) % 1500) + 200} s={1.4} />
      ))}
      <TextoEscena x={540} y={420} tam={150 * pop(f, a) + 1} color="#f2e040" giro={-3}>
        ÁCIDO
      </TextoEscena>
      <Cartel x={540} y={720} s={pop(f, E("nada"))} tam={50} giro={3}>
        AQUÍ NO VIVE NADA
      </Cartel>
    </>
  );
});

const Rechazo = plano("congreso", [0.4, 0.6, 1.2, 0.58, 0.6, 1.3], ({ f, E, pro }) => {
  const r = E("rechazaron");
  return (
    <>
      <Sello x={540} y={420} s={suave(f, r, r + 6)} texto="RECHAZADO" />
      {M("m7", pro, 0.5, 0.92, 0.8, 0.3, MARSHALL, { cara: f >= r ? "triste" : "normal", manoB: { x: 150, y: -330 }, parpadeo: 4 })}
    </>
  );
});

const Secreto = plano("cocina", [0.6, 0.6, 1.15, 0.45, 0.6, 1.25], ({ f, E, pro }) => {
  const m = E("mujer");
  return (
    <>
      {M("m8a", pro, 0.3, 0.92, 0.8, 0.29, MUJER, { cara: "normal", mira: 0.6, parpadeo: 6 }, LUZ_DIA)}
      {M("m8b", pro, 0.66, 0.92, 0.8, 0.3, MARSHALL, { cara: "chulo", manoA: { x: -60, y: -330 }, mira: -0.7, parpadeo: 3 }, LUZ_DIA, true)}
      <Cartel x={540} y={330} s={pop(f, m)} tam={50}>
        ¡NI A SU MUJER!
      </Cartel>
      <TextoEscena x={780} y={560} tam={110 * pop(f, E("algo")) + 1} color="#fff" giro={8}>
        shhh…
      </TextoEscena>
    </>
  );
});

const Cultiva = plano("lab", [0.45, 0.62, 1.3, 0.55, 0.6, 1.45], ({ f, E }) => {
  const c = E("Cultivó");
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Bacteria key={i} x={380 + i * 160} y={560 + Math.sin(f / 6 + i) * 30} s={0.5 * pop(f, c + i * 4)} t={f} giro={i * 30 - 30} />
      ))}
      <Cartel x={540} y={300} s={pop(f, c)} fondo={VERDE_B} tam={56}>
        CULTIVO
      </Cartel>
    </>
  );
}, { desenfoque: 9 });

const Bebe = plano("lab", [0.5, 0.55, 1.35, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const b = E("bebió");
  const nivel = 1 - suave(f, b - 6, b + 20);
  return (
    <>
      {primerPlano("m10", f, dur, MARSHALL, { cara: f >= b + 20 ? "susto" : "chulo", manoB: { x: 70, y: -250 }, enMano: vaso(nivel), parpadeo: 2 })}
      <Cartel x={540} y={300} s={pop(f, E("caldo"))} fondo={VERDE_B} tam={50}>
        CALDO DE BACTERIAS
      </Cartel>
      <TextoEscena x={800} y={560} tam={100 * pop(f, b + 6) + 1} color="#fff" giro={8}>
        ¡GLUP!
      </TextoEscena>
    </>
  );
}, { desenfoque: 9 });

const Dias = plano("cocina", [0.5, 0.6, 1.1, 0.5, 0.62, 1.2], ({ f, E, pro }) => {
  const n = [E("Pasó"), E("Dos"), E("Cinco")];
  const ya = E("nada", 1);
  const k = f >= n[2] ? "5" : f >= n[1] ? "2" : "1";
  return (
    <>
      <Cartel x={540} y={360} s={pop(f, f >= n[2] ? n[2] : f >= n[1] ? n[1] : n[0])} tam={90}>
        DÍA {k}
      </Cartel>
      {M("m11", pro, 0.5, 0.92, 0.8, 0.3, MARSHALL, { cara: f >= ya ? "normal" : "chulo", manoA: f >= ya ? { x: -170, y: -300 } : null, manoB: f >= ya ? { x: 170, y: -300 } : null, parpadeo: 5 }, LUZ_DIA)}
    </>
  );
});

const Equivoco = plano("cocina", [0.45, 0.6, 1.25, 0.55, 0.62, 1.15], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={420} tam={110 * pop(f, E("equivocado")) + 1} color="#fff" giro={-4}>
      ¿ME EQUIVOQUÉ?
    </TextoEscena>
    {M("m12", pro, 0.5, 0.92, 0.8, 0.3, MARSHALL, { cara: "triste", gota: suave(f, 10, 30), parpadeo: 7 }, LUZ_DIA)}
  </>
));

const Vomita = plano("cocina", [0.5, 0.62, 1.15, 0.5, 0.6, 1.3], ({ f, E, pro }) => {
  const v = E("vomitar");
  const q = pro(0.5, 0.92, 0.8);
  const e = escalaMuneco(q, 0.3);
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, v)} fondo={VERDE_B} tam={56}>
        NÁUSEAS CADA MAÑANA
      </Cartel>
      <Muneco id="m13" x={q.x + Math.sin(f / 2) * (f >= v ? 6 : 0)} y={q.y} escala={e} personaje={MARSHALL} luz={LUZ_DIA} pose={{ cara: f >= v ? "susto" : "normal", manoA: { x: -40, y: -240 }, manoB: { x: 40, y: -240 }, gota: suave(f, v, v + 20), parpadeo: 4 }} />
    </>
  );
}, { tinte: "rgba(90,140,40,0.12)" });

const Aliento = plano("cocina", [0.55, 0.6, 1.2, 0.45, 0.6, 1.3], ({ f, E, pro }) => {
  const a = E("aliento");
  const q = pro(0.62, 0.92, 0.8);
  return (
    <>
      {M("m14a", pro, 0.62, 0.92, 0.8, 0.3, MARSHALL, { cara: "triste", parpadeo: 3, habla: true }, LUZ_DIA, true)}
      <Nube x={q.x - 260} y={q.y - 430} s={1.4 * pop(f, a)} />
      {M("m14b", pro, 0.28, 0.92, 0.8, 0.29, MUJER, { cara: f >= a + 6 ? "susto" : "normal", manoB: f >= a + 6 ? { x: 30, y: -290 } : null, salto: f >= a + 6 ? Math.max(0, 1 - (f - a - 6) / 6) : 0, parpadeo: 6 }, LUZ_DIA)}
      <Cartel x={540} y={330} s={pop(f, E("horrible"))} tam={52}>
        ¡QUÉ ALIENTO!
      </Cartel>
    </>
  );
});

const Dia10 = plano("lab", [0.4, 0.6, 1.15, 0.6, 0.6, 1.25], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={340} tam={140 * pop(f, E("décimo")) + 1} color="#f2d040" giro={-3}>
      DÍA 10
    </TextoEscena>
    <Cartel x={540} y={540} s={pop(f, E("miraron"))} fondo="#3a5a8a" color="#fff" tam={48} giro={3}>
      CÁMARA AL ESTÓMAGO
    </Cartel>
    {M("m15", pro, 0.5, 0.92, 0.8, 0.3, MARSHALL, { cara: "susto", gota: 0.6, parpadeo: 2 })}
  </>
));

const Inflamado = plano("estomago", [0.5, 0.6, 1.2, 0.5, 0.62, 1.4], ({ f, E }) => {
  const b = E("bacterias", 1);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(220,30,30,${0.3 * suave(f, E("inflamado"), E("inflamado") + 15)})` }} />
      {Array.from({ length: 9 }).map((_, i) => (
        <Bacteria key={i} x={160 + (i % 3) * 380} y={520 + Math.floor(i / 3) * 420 + Math.sin(f / 5 + i) * 20} s={0.55 * pop(f, b + i * 2)} t={f + i * 5} giro={i * 40} />
      ))}
      <Cartel x={540} y={300} s={pop(f, E("inflamado"))} fondo={ROJO} color="#fff" tam={54}>
        ¡INFLAMADO!
      </Cartel>
    </>
  );
});

const Nadie = plano("lab", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("m17", f, dur, MARSHALL, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Nombre = plano("estomago", [0.5, 0.6, 1.3, 0.5, 0.6, 1.45], ({ f, E }) => (
  <>
    <Bacteria x={540} y={760} s={1.4 * pop(f, E("Esa"))} t={f} />
    <Cartel x={540} y={330} s={pop(f, E("Helicobacter"))} tam={50} giro={-2}>
      HELICOBACTER PYLORI
    </Cartel>
  </>
));

const Esconde = plano("estomago", [0.5, 0.62, 1.2, 0.5, 0.6, 1.3], ({ f, E }) => {
  const m = E("moco");
  const baja = suave(f, E("esconde"), E("esconde") + 20);
  return (
    <>
      <Moco y={1300} t={f} />
      {[0, 1, 2].map((i) => (
        <Acido key={i} x={250 + i * 290} y={((f * 10 + i * 300) % 900) + 300} s={1.3} />
      ))}
      <Bacteria x={540} y={1050 + baja * 450} s={0.9} t={f} />
      <Cartel x={540} y={340} s={pop(f, m)} fondo="#f0e6c8" tam={54}>
        BAJO EL MOCO
      </Cartel>
    </>
  );
});

const Amoniaco = plano("estomago", [0.5, 0.6, 1.25, 0.5, 0.62, 1.4], ({ f, E }) => {
  const a = E("amoníaco");
  return (
    <>
      <Halo x={540} y={860} r={340 * suave(f, a, a + 20) + 1} semilla={5} color="140,200,255" />
      <Bacteria x={540} y={860} s={1.1} t={f} />
      {Array.from({ length: 6 }).map((_, i) => {
        const ang = (i / 6) * Math.PI * 2;
        const r = 520 - ((f * 6 + i * 40) % 220);
        return <Acido key={i} x={540 + Math.cos(ang) * Math.max(r, 300)} y={860 + Math.sin(ang) * Math.max(r, 300)} s={1.2} />;
      })}
      <Cartel x={540} y={330} s={pop(f, a)} fondo="#5aa0e0" color="#fff" tam={56}>
        AMONÍACO
      </Cartel>
      <Cartel x={540} y={1560} s={pop(f, E("neutraliza"))} tam={46} giro={3}>
        ÁCIDO NEUTRALIZADO
      </Cartel>
    </>
  );
});

const Paraguas = plano("estomago", [0.5, 0.6, 1.35, 0.5, 0.6, 1.5], ({ f, E }) => {
  const p = E("paraguas");
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => {
        const x = 220 + i * 90;
        const y = Math.min(((f * 14 + i * 170) % 900) + 150, 560);
        return <Acido key={i} x={x} y={y} s={1.1} />;
      })}
      <Bacteria x={540} y={900} s={1.3} t={f} paraguas={pop(f, p)} />
    </>
  );
});

const Antibioticos = plano("lab", [0.55, 0.6, 1.15, 0.45, 0.6, 1.25], ({ f, E, pro }) => {
  const a = E("antibióticos");
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <Pastilla key={i} x={250 + i * 190} y={560 + (i % 2) * 80} s={1.3 * pop(f, a + i * 3)} giro={i * 35 - 30} />
      ))}
      <Cartel x={540} y={330} s={pop(f, a)} fondo="#2a8a3a" color="#fff" tam={54}>
        ¡CON ANTIBIÓTICOS!
      </Cartel>
      {M("m22", pro, 0.5, 0.92, 0.8, 0.3, MARSHALL, { cara: "feliz", manoA: { x: -170, y: -360 }, parpadeo: 6 })}
    </>
  );
});

const Nobel = plano("congreso", [0.5, 0.6, 1.1, 0.5, 0.6, 1.25], ({ f, E, pro }) => {
  const n = E("Nobel");
  return (
    <>
      <TextoEscena x={540} y={300} tam={140 * pop(f, E("cinco", 1)) + 1} color="#f2d040">
        2005
      </TextoEscena>
      <Medalla x={540} y={700} s={1.3 * pop(f, n)} />
      <Impacto x={540} y={700} t={(f - n) / 8} tam={360} />
      {M("m23a", pro, 0.3, 0.93, 0.82, 0.3, MARSHALL, { cara: "feliz", manoA: { x: -170, y: -380 }, parpadeo: 2 })}
      {M("m23b", pro, 0.7, 0.93, 0.82, 0.3, WARREN, { cara: "feliz", manoB: { x: 170, y: -380 }, parpadeo: 7 }, LUZ_INTERIOR, true)}
      <Cartel x={540} y={1000} s={pop(f, E("Warren"))} tam={42} giro={3}>
        CON ROBIN WARREN
      </Cartel>
    </>
  );
});

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys151",
    fondos: ["lab", "congreso", "cocina", "estomago"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerVaso(false), empieza: null, entrada: "nada" },
      { C: Australia, empieza: "Australia", entrada: "barrido" },
      { C: Doctor, empieza: "El doctor", entrada: "barrido" },
      { C: LaBacteria, empieza: "de las úlceras", entrada: "fundido" },
      { C: Expertos, empieza: "Los expertos", entrada: "barrido" },
      { C: Acidez, empieza: "en un estómago", entrada: "barrido" },
      { C: Rechazo, empieza: "Hasta le", entrada: "barrido" },
      { C: Secreto, empieza: "Así que hizo", entrada: "barrido" },
      { C: Bebe, empieza: "Cultivó", entrada: "barrido" },
      { C: Dias, empieza: "Pasó un", entrada: "barrido" },
      { C: Equivoco, empieza: "Parecía", entrada: "fundido" },
      { C: Vomita, empieza: "Pero entonces", entrada: "barrido" },
      { C: Aliento, empieza: "con un aliento", entrada: "fundido" },
      { C: Dia10, empieza: "Al décimo", entrada: "barrido" },
      { C: Inflamado, empieza: "inflamado", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Nombre, empieza: "Esa bacteria", entrada: "barrido" },
      { C: Esconde, empieza: "se esconde", entrada: "fundido" },
      { C: Amoniaco, empieza: "Y fabrica", entrada: "barrido" },
      { C: Paraguas, empieza: "como un paraguas", entrada: "fundido" },
      { C: Antibioticos, empieza: "Por eso hoy", entrada: "barrido" },
      { C: Nobel, empieza: "Y en dos", entrada: "barrido" },
      { C: hacerVaso(true), empieza: "Tú te", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "Barry" },
      { archivo: "pop.wav", en: "bacteria" },
      { archivo: "tok.wav", en: "creían" },
      { archivo: "golpe.wav", en: "rechazaron" },
      { archivo: "pop.wav", en: "mujer" },
      { archivo: "chapuzon.wav", en: "caldo", vol: 0.6 },
      { archivo: "pop.wav", en: "bebió" },
      { archivo: "tictac.wav", en: "Pasó", corta: 1.6 },
      { archivo: "tok.wav", en: "equivocado" },
      { archivo: "golpe.wav", en: "vomitar", vol: 0.7 },
      { archivo: "claxon.wav", en: "horrible", vol: 0.5 },
      { archivo: "ding.wav", en: "décimo" },
      { archivo: "impacto.wav", en: "inflamado", vol: 0.7 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "moco" },
      { archivo: "ding.wav", en: "amoníaco" },
      { archivo: "pop.wav", en: "paraguas" },
      { archivo: "monedas.wav", en: "antibióticos", vol: 0.6 },
      { archivo: "aplausos.wav", en: "Nobel", vol: 0.7 },
    ],
  },
  MARSHALL,
  { bucle: "Tú te" },
);
