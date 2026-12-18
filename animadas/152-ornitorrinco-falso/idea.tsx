// Short 152 · El ornitorrinco que parecía falso: George Shaw (Museo Británico, 1799) buscó costuras con tijeras;
// en 1884 William Caldwell halló una hembra que había puesto un huevo y telegrafió «Monotremes oviparous, ovum meroblastic».
// Fuentes: Discover Magazine; Atlas Obscura; Natural History Museum (Londres); ANU Press; The Spectator (6/9/1884).
// Fondos: museo, puerto, rio, campamento. GANCHO → HISTORIA → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const SHAW: Personaje = { ropa: "#3a5a4a", ropaOscura: "#2a4436", botones: "#e8c860", bufanda: "#f2f2f2", sombrero: "peluca", colorSombrero: "#f2f0ea", pelo: "#f2f0ea", zapatos: "#1a1a1a", fijo: true };
const COLEGA: Personaje = { ropa: "#6a3a3a", ropaOscura: "#502a2a", botones: "#e8c860", bufanda: "#f2f2f2", sombrero: "peluca", colorSombrero: "#dcd8d0", pelo: "#dcd8d0", zapatos: "#1a1a1a" };
const COLEGA2: Personaje = { ropa: "#3a3a5a", ropaOscura: "#2a2a44", botones: "#e8c860", sombrero: "chistera", colorSombrero: "#1a1a1a", pelo: "#5a4a3a", bigote: "#5a4a3a", zapatos: "#1a1a1a" };
const CALDWELL: Personaje = { ropa: "#b89a6a", ropaOscura: "#9a7e50", botones: "#5a4a3a", sombrero: "bombin", colorSombrero: "#6a5038", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#3a2a1a", fijo: true };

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

/** Ornitorrinco de perfil (mira a la derecha). `disecado`: piel plana con ojos cerrados; `cortes` dibuja tajos en el pico. */
const Orni: React.FC<{ x: number; y: number; s: number; t?: number; disecado?: boolean; cortes?: number; voltear?: boolean; nada?: boolean }> = ({ x, y, s, t = 0, disecado = false, cortes = 0, voltear = false, nada = false }) => {
  const cola = Math.sin(t / 5) * (disecado ? 0 : 8);
  const pata = disecado ? 0 : Math.sin(t / 3) * 10;
  return (
    <Suelto x={x} y={y} s={s}>
      <g transform={`scale(${voltear ? -1 : 1} ${disecado ? 0.8 : 1})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <g transform={`rotate(${cola} -170 -60)`}>
          <path d="M -150 -80 L -330 -100 Q -380 -60 -330 -20 L -150 -40 Z" fill="#6a4a2a" />
          <path d="M -320 -90 L -200 -70 M -320 -60 L -200 -60 M -320 -30 L -200 -50" stroke="#4a3018" strokeWidth={5} />
        </g>
        {!nada && <path d={`M -90 -20 l ${-30 + pata} 50 l -30 0 l 20 10 l 30 0 l 0 -10 Z`} fill="#3a3a3a" />}
        {!nada && <path d={`M 70 -20 l ${20 - pata} 50 l 30 0 l -20 10 l -30 0 Z`} fill="#3a3a3a" />}
        <ellipse cx={0} cy={-70} rx={170} ry={78} fill="#8a5a30" />
        <path d="M 150 -100 Q 330 -120 340 -70 Q 330 -40 150 -50 Z" fill="#4a4a50" />
        <line x1={190} y1={-75} x2={320} y2={-75} stroke="#2a2a30" strokeWidth={5} />
        {disecado ? <path d="M 105 -105 Q 120 -95 135 -105" fill="none" strokeWidth={6} /> : <><circle cx={120} cy={-105} r={13} fill="#fff" strokeWidth={5} /><circle cx={124} cy={-105} r={6} fill={TINTA} stroke="none" /></>}
        {cortes > 0 && [0, 1, 2].map((i) => <line key={i} x1={170 + i * 40} y1={-112} x2={186 + i * 40} y2={-90 + 50 * Math.min(1, cortes * 3 - i)} stroke={ROJO} strokeWidth={6} opacity={cortes * 3 > i ? 1 : 0} />)}
      </g>
    </Suelto>
  );
};

const Tijeras: React.FC<{ x: number; y: number; s: number; abre: number; giro?: number }> = ({ x, y, s, abre, giro = -20 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g stroke={TINTA} strokeWidth={7}>
      <g transform={`rotate(${abre * 18})`}>
        <path d="M 0 0 L 170 -10 L 170 6 Z" fill="#d8dce4" />
        <circle cx={-60} cy={-30} r={28} fill="none" strokeWidth={14} stroke={ROJO} />
        <line x1={0} y1={0} x2={-40} y2={-20} strokeWidth={12} />
      </g>
      <g transform={`rotate(${-abre * 18})`}>
        <path d="M 0 0 L 170 10 L 170 -6 Z" fill="#c8ccd4" />
        <circle cx={-60} cy={30} r={28} fill="none" strokeWidth={14} stroke={ROJO} />
        <line x1={0} y1={0} x2={-40} y2={20} strokeWidth={12} />
      </g>
      <circle r={9} fill="#888" />
    </g>
  </Suelto>
);

const Huevo: React.FC<{ x: number; y: number; s: number; grieta?: number }> = ({ x, y, s, grieta = 0 }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={7}>
      <ellipse rx={60} ry={78} fill="#f4ecd8" />
      {grieta > 0 && <path d="M -56 -10 L -30 -26 L -10 0 L 12 -24 L 34 0 L 56 -14" fill="none" strokeDasharray={260} strokeDashoffset={260 * (1 - grieta)} />}
    </g>
  </Suelto>
);

/** Caja de madera. */
const Caja: React.FC<{ x: number; y: number; s: number; tapa?: number }> = ({ x, y, s, tapa = 0 }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={8}>
      <rect x={-160} y={-170} width={320} height={170} fill="#a8804a" />
      <line x1={-160} y1={-85} x2={160} y2={-85} strokeWidth={5} />
      <g transform={`translate(-160 -170) rotate(${-tapa * 70})`}>
        <rect x={0} y={-30} width={320} height={30} fill="#b8905a" />
      </g>
    </g>
  </Suelto>
);

/** Criatura falsa cosida (mitad mono, mitad pez), con puntadas. */
const Monstruo: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -20 -40 Q 160 -80 230 -10 L 290 -60 L 280 40 L 230 10 Q 160 70 -20 40 Z" fill="#6aa8b8" />
      <circle cx={-80} cy={-20} r={90} fill="#8a6a4a" />
      <circle cx={-110} cy={-40} r={14} fill="#fff" strokeWidth={5} />
      <circle cx={-60} cy={-40} r={14} fill="#fff" strokeWidth={5} />
      <path d="M -120 20 Q -85 40 -50 20" fill="none" strokeWidth={6} />
      <line x1={-10} y1={-50} x2={-10} y2={50} stroke={ROJO} strokeWidth={6} strokeDasharray="12 10" />
    </g>
  </Suelto>
);

const Telegrama: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 620, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s + 0.001})`, background: "#f4ecd0", border: `8px solid ${TINTA}`, borderRadius: 8, padding: "22px 30px", fontFamily: "Montserrat", fontWeight: 900, color: TINTA, textAlign: "center" }}>
    <div style={{ fontSize: 34, letterSpacing: 6, borderBottom: `5px solid ${TINTA}`, paddingBottom: 8, marginBottom: 14 }}>TELEGRAMA · 1884</div>
    <div style={{ fontSize: 44, lineHeight: 1.2 }}>MONOTREMES OVIPAROUS, OVUM MEROBLASTIC</div>
  </div>
);

const Gotas: React.FC<{ x: number; y: number; f: number; a: number }> = ({ x, y, f, a }) => (
  <>
    {[0, 1, 2, 3].map((i) => {
      const k = ((f + i * 9) % 36) / 36;
      return <div key={i} style={{ position: "absolute", left: x - 90 + i * 60, top: y + k * 140, width: 26, height: 34, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#ffffff", border: `5px solid ${TINTA}`, opacity: a * (1 - k) }} />;
    })}
  </>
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

// 1 y último: Shaw en el museo, tijeras en mano, junto a la piel del ornitorrinco sobre la mesa.
const hacerMuseo = (vuelta: boolean) =>
  plano(
    "museo",
    [0.5, 0.62, 1.12, 0.52, 0.6, 1.25],
    ({ f, pro }) => {
      const p = pro(0.4, 0.92, 0.8);
      return (
        <>
          <Orni x={p.x - 40} y={p.y - 300} s={0.85} disecado />
          {M("o1", pro, 0.72, 0.93, 0.82, 0.31, SHAW, { cara: "chulo", manoB: { x: -170, y: -300 }, mira: -0.6, parpadeo: 10 }, LUZ_INTERIOR, true)}
          <Tijeras x={p.x + 170} y={p.y - 330} s={0.8} abre={Math.abs(Math.sin(f / 5))} giro={200} />
        </>
      );
    },
    { vuelta, mano: 0 },
  );

const Londres = plano("puerto", [0.4, 0.6, 1.05, 0.6, 0.6, 1.18], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={340} tam={120 * pop(f, E("Londres")) + 1} color="#fff" giro={-3}>
      LONDRES
    </TextoEscena>
    <TextoEscena x={540} y={540} tam={170 * pop(f, E("nueve")) + 1} color="#f2d040" giro={2}>
      1799
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.15)" });

const Llega = plano("puerto", [0.5, 0.62, 1.2, 0.5, 0.6, 1.35], ({ f, E }) => {
  const p = E("piel");
  return (
    <>
      <Caja x={540} y={1700} s={1.4} tapa={suave(f, p - 4, p + 8)} />
      <Orni x={540} y={1700 - 260 * suave(f, p, p + 14)} s={0.8 * pop(f, p)} disecado />
      <Cartel x={540} y={330} s={pop(f, E("Australia"))} fondo="#3a5a8a" color="#fff" tam={48}>
        DESDE AUSTRALIA
      </Cartel>
    </>
  );
});

const Partes = plano("museo", [0.5, 0.6, 1.3, 0.5, 0.6, 1.4], ({ f, E }) => (
  <>
    <Orni x={500} y={1000} s={1.25} disecado />
    <Cartel x={790} y={600} s={pop(f, E("pato"))} fondo="#4a4a50" color="#fff" tam={42} giro={4}>
      PICO DE PATO
    </Cartel>
    <Cartel x={250} y={760} s={pop(f, E("castor"))} fondo="#6a4a2a" color="#fff" tam={42} giro={-4}>
      COLA DE CASTOR
    </Cartel>
    <Cartel x={540} y={1560} s={pop(f, E("palmeadas"))} tam={42} giro={3}>
      PATAS PALMEADAS
    </Cartel>
  </>
), { desenfoque: 9, tinte: "rgba(20,10,0,0.2)" });

const Naturalista = plano("museo", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("o5", f, dur, SHAW, { cara: "chulo", parpadeo: 5, mira: 0.3, habla: true })}
    <Cartel x={540} y={300} s={pop(f, E("George"))} tam={56}>
      GEORGE SHAW
    </Cartel>
    <Cartel x={540} y={450} s={pop(f, E("naturalista"))} fondo="#3a5a4a" color="#fff" tam={38} giro={3}>
      MUSEO BRITÁNICO
    </Cartel>
    <Cartel x={540} y={640} s={pop(f, E("broma"))} fondo={ROJO} color="#fff" tam={56} giro={-4}>
      ¡ES UNA BROMA!
    </Cartel>
  </>
), { desenfoque: 8 });

const Broma = plano("museo", [0.4, 0.62, 1.15, 0.58, 0.6, 1.25], ({ f, E, pro }) => {
  const b = E("broma");
  const risa = f >= b ? Math.abs(Math.sin((f - b) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, b)} fondo={ROJO} color="#fff" tam={60}>
        ¡ES UNA BROMA!
      </Cartel>
      {M("o6a", pro, 0.35, 0.92, 0.8, 0.3, SHAW, { cara: f >= b ? "feliz" : "chulo", arriba: risa * 0.05, manoA: { x: -150, y: -260 }, parpadeo: 3 })}
      {M("o6b", pro, 0.65, 0.92, 0.8, 0.29, COLEGA, { cara: f >= b ? "feliz" : "normal", arriba: risa * 0.06, parpadeo: 8 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Falsos = plano("museo", [0.55, 0.6, 1.25, 0.45, 0.6, 1.4], ({ f, E }) => {
  const c = E("cosía");
  return (
    <>
      <Monstruo x={500} y={820} s={1.5 * pop(f, c)} />
      <Cartel x={540} y={330} s={pop(f, E("monstruos"))} fondo={ROJO} color="#fff" tam={52}>
        MONSTRUOS FALSOS
      </Cartel>
      <Cartel x={540} y={1100} s={pop(f, c)} tam={44} giro={3}>
        ¡COSIDOS!
      </Cartel>
    </>
  );
}, { desenfoque: 9, tinte: "rgba(20,10,0,0.25)" });

const CogeTijeras = plano("museo", [0.5, 0.6, 1.3, 0.5, 0.6, 1.45], ({ f, E }) => {
  const t = E("tijeras");
  return (
    <>
      <Orni x={440} y={1050} s={1.3} disecado />
      <Tijeras x={720} y={760 - 200 * (1 - pop(f, t))} s={1.4 * pop(f, t)} abre={Math.abs(Math.sin(f / 4))} giro={160} />
      <Cartel x={540} y={330} s={pop(f, t)} tam={54}>
        ¡TIJERAS!
      </Cartel>
    </>
  );
}, { desenfoque: 9 });

const Busca = plano("museo", [0.45, 0.58, 1.45, 0.55, 0.6, 1.6], ({ f, E }) => {
  const c = E("costuras");
  const corte = suave(f, c - 10, c + 30, lineal);
  return (
    <>
      <Orni x={360} y={1150} s={1.9} disecado cortes={corte} />
      <Tijeras x={830} y={900} s={1.3} abre={Math.abs(Math.sin(f / 3))} giro={170} />
      <Cartel x={540} y={330} s={pop(f, c)} fondo="#3a5a8a" color="#fff" tam={50}>
        ¿DÓNDE ESTÁN LAS COSTURAS?
      </Cartel>
    </>
  );
}, { desenfoque: 9 });

const NiUna = plano("museo", [0.5, 0.6, 1.15, 0.5, 0.62, 1.28], ({ f, E, pro }) => {
  const n = E("puntada");
  return (
    <>
      <TextoEscena x={540} y={360} tam={110 * pop(f, n) + 1} color={ROJO} giro={-3}>
        0 PUNTADAS
      </TextoEscena>
      {M("o10", pro, 0.5, 0.92, 0.8, 0.31, SHAW, { cara: f >= n ? "susto" : "normal", salto: f >= n ? Math.max(0, 1 - (f - n) / 6) : 0, manoB: { x: 150, y: -330 }, parpadeo: 2 })}
    </>
  );
});

const Truco = plano("museo", [0.6, 0.6, 1.1, 0.42, 0.62, 1.2], ({ f, E, pro }) => {
  const t = E("truco");
  const risa = f >= t ? Math.abs(Math.sin((f - t) / 3)) : 0;
  return (
    <>
      <TextoEscena x={540} y={320} tam={100 * pop(f, E("años")) + 1} color="#fff" giro={-3}>
        AÑOS Y AÑOS…
      </TextoEscena>
      <Cartel x={540} y={500} s={pop(f, t)} fondo={ROJO} color="#fff" tam={54} giro={3}>
        «¡ES UN TRUCO!»
      </Cartel>
      {M("o11a", pro, 0.28, 0.93, 0.82, 0.29, COLEGA2, { cara: f >= t ? "feliz" : "chulo", arriba: risa * 0.05, parpadeo: 4 })}
      {M("o11b", pro, 0.5, 0.93, 0.82, 0.29, COLEGA, { cara: f >= t ? "feliz" : "chulo", arriba: risa * 0.06, manoB: { x: 140, y: -230 }, parpadeo: 9 })}
      {M("o11c", pro, 0.77, 0.93, 0.82, 0.3, SHAW, { cara: "enfadado", gota: 0.7, parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Mas = plano("puerto", [0.4, 0.62, 1.15, 0.6, 0.6, 1.25], ({ f, E }) => {
  const m = E("llegaron");
  return (
    <>
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <Caja x={220 + i * 320} y={1720} s={0.8} tapa={1} />
          <Orni x={220 + i * 320} y={1600 - i * 6} s={0.45 * pop(f, m + i * 5)} disecado />
        </React.Fragment>
      ))}
      <Cartel x={540} y={330} s={pop(f, E("mismo"))} fondo="#2a8a3a" color="#fff" tam={52}>
        ¡TODOS IGUALES!
      </Cartel>
    </>
  );
});

const Duda = plano("rio", [0.5, 0.62, 1.1, 0.5, 0.6, 1.25], ({ f, E }) => {
  const d = E("duda");
  return (
    <>
      <Orni x={420 + suave(f, 0, 70) * 120} y={1500} s={1.2} t={f} />
      <TextoEscena x={540} y={600} tam={220 * pop(f, d) + 1} color="#f2d040">
        ?
      </TextoEscena>
      <Cartel x={540} y={330} s={pop(f, E("surgió"))} tam={50}>
        OTRA DUDA
      </Cartel>
    </>
  );
});

const Leche = plano("rio", [0.4, 0.6, 1.25, 0.6, 0.6, 1.35], ({ f, E }) => {
  const l = E("leche");
  const p = E("pezones");
  return (
    <>
      <Orni x={540} y={1680} s={1.4} t={f} />
      <Cartel x={330} y={340} s={pop(f, l)} fondo="#2a8a3a" color="#fff" tam={50}>
        DA LECHE
      </Cartel>
      <Cartel x={760} y={520} s={pop(f, p)} fondo={ROJO} color="#fff" tam={50} giro={4}>
        SIN PEZONES
      </Cartel>
    </>
  );
});

const Huevos = plano("museo", [0.45, 0.62, 1.15, 0.55, 0.6, 1.25], ({ f, E, pro }) => {
  const h = E("huevos");
  const b = E("burlaban");
  const risa = f >= b ? Math.abs(Math.sin((f - b) / 3)) : 0;
  const q = pro(0.3, 0.92, 0.8);
  return (
    <>
      {M("o15a", pro, 0.3, 0.92, 0.8, 0.3, CALDWELL, { cara: "chulo", manoB: { x: 150, y: -330 }, parpadeo: 5 })}
      <Huevo x={q.x + 200} y={q.y - 600} s={pop(f, h)} />
      {M("o15b", pro, 0.68, 0.93, 0.82, 0.29, COLEGA2, { cara: f >= b ? "feliz" : "normal", arriba: risa * 0.06, parpadeo: 7 }, LUZ_INTERIOR, true)}
      <Cartel x={540} y={330} s={pop(f, b)} fondo={ROJO} color="#fff" tam={54}>
        ¡JA, JA! ¿HUEVOS?
      </Cartel>
    </>
  );
});

const Nadie = plano("museo", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("o16", f, dur, SHAW, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Ano1884 = plano("campamento", [0.5, 0.6, 1.1, 0.5, 0.62, 1.22], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={340} tam={170 * pop(f, E("cuatro")) + 1} color="#f2d040" giro={-3}>
      1884
    </TextoEscena>
    {M("o17", pro, 0.5, 0.92, 0.8, 0.3, CALDWELL, { cara: "normal", parpadeo: 3, andar: f / 4 }, LUZ_ATARDECER)}
  </>
));

const Hallo = plano("rio", [0.55, 0.62, 1.2, 0.45, 0.6, 1.32], ({ f, E, pro }) => {
  const h = E("huevo");
  const q = pro(0.62, 0.92, 0.8);
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("Caldwell"))} tam={52}>
        WILLIAM CALDWELL
      </Cartel>
      <Orni x={q.x - 400} y={q.y - 20} s={0.8} t={f} />
      <Huevo x={q.x - 160} y={q.y - 60} s={1.1 * pop(f, h)} />
      <Halo x={q.x - 160} y={q.y - 60} r={180 * pop(f, h) + 1} semilla={4} />
      {M("o18", pro, 0.68, 0.92, 0.8, 0.3, CALDWELL, { cara: f >= h ? "susto" : "normal", salto: f >= h ? Math.max(0, 1 - (f - h) / 6) : 0, mira: -0.7, parpadeo: 6 }, LUZ_DIA, true)}
    </>
  );
});

const Manda = plano("campamento", [0.4, 0.6, 1.2, 0.6, 0.6, 1.3], ({ f, E, pro }) => (
  <>
    <Telegrama x={540} y={480} s={pop(f, E("telegrama"))} />
    <Cartel x={540} y={760} s={pop(f, E("cuatro", 1))} fondo={ROJO} color="#fff" tam={46} giro={3}>
      4 PALABRAS
    </Cartel>
    {M("o19", pro, 0.5, 0.92, 0.8, 0.3, CALDWELL, { cara: "feliz", manoB: { x: 150, y: -360 }, parpadeo: 2 }, LUZ_ATARDECER)}
  </>
));

const Ponen = plano("rio", [0.5, 0.6, 1.3, 0.5, 0.6, 1.45], ({ f, E }) => {
  const p = E("ponen");
  const g = suave(f, p, p + 25);
  return (
    <>
      <Huevo x={540} y={850} s={2.6} grieta={g} />
      {g >= 1 && <Orni x={480} y={800 - 120 * suave(f, p + 25, p + 35)} s={0.6 * pop(f, p + 25)} t={f} />}
      <Cartel x={540} y={330} s={pop(f, E("monotremas"))} tam={50}>
        ¡PONEN HUEVOS!
      </Cartel>
    </>
  );
}, { desenfoque: 9 });

const Antiguo = plano("rio", [0.45, 0.62, 1.15, 0.55, 0.6, 1.3], ({ f, E }) => (
  <>
    <Orni x={480} y={1520} s={1.2} t={f} />
    <Huevo x={830} y={1540} s={0.9} />
    <Cartel x={540} y={330} s={pop(f, E("mamífero", 1))} fondo="#3a5a8a" color="#fff" tam={46}>
      MAMÍFERO QUE PONE HUEVOS
    </Cartel>
    <Cartel x={540} y={500} s={pop(f, E("antiguo"))} tam={44} giro={3}>
      MUY ANTIGUO
    </Cartel>
  </>
));

const Brota = plano("rio", [0.5, 0.6, 1.3, 0.5, 0.62, 1.45], ({ f, E }) => {
  const l = E("leche", 1);
  return (
    <>
      <Orni x={540} y={980} s={1.8} t={f} />
      <Gotas x={540} y={990} f={f} a={suave(f, E("brota"), E("brota") + 8)} />
      <Cartel x={540} y={330} s={pop(f, l)} fondo="#ffffff" tam={50}>
        LECHE POR LA PIEL
      </Cartel>
    </>
  );
}, { desenfoque: 8 });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys152",
    fondos: ["museo", "puerto", "rio", "campamento"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerMuseo(false), empieza: null, entrada: "nada" },
      { C: Londres, empieza: "Londres", entrada: "barrido" },
      { C: Llega, empieza: "llega una", entrada: "fundido" },
      { C: Partes, empieza: "Tiene pico", entrada: "barrido" },
      { C: Naturalista, empieza: "El naturalista", entrada: "barrido" },
      { C: Falsos, empieza: "Había quien", entrada: "barrido" },
      { C: CogeTijeras, empieza: "Así que Shaw", entrada: "barrido" },
      { C: Busca, empieza: "y busca", entrada: "fundido" },
      { C: NiUna, empieza: "Pero no encuentra", entrada: "barrido" },
      { C: Truco, empieza: "Aun así", entrada: "barrido" },
      { C: Mas, empieza: "Hasta que", entrada: "barrido" },
      { C: Duda, empieza: "Entonces surgió", entrada: "barrido" },
      { C: Leche, empieza: "daba leche", entrada: "fundido" },
      { C: Huevos, empieza: "Algunos decían", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Ano1884, empieza: "En mil ochocientos", entrada: "barrido" },
      { C: Hallo, empieza: "William Caldwell", entrada: "fundido" },
      { C: Manda, empieza: "Y mandó", entrada: "barrido" },
      { C: Ponen, empieza: "los monotremas", entrada: "fundido" },
      { C: Antiguo, empieza: "Es un mamífero", entrada: "barrido" },
      { C: Brota, empieza: "y la leche", entrada: "fundido" },
      { C: hacerMuseo(true), empieza: "Tú también", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "tok.wav", en: "piel" },
      { archivo: "pop.wav", en: "pato" },
      { archivo: "pop.wav", en: "castor" },
      { archivo: "pop.wav", en: "palmeadas" },
      { archivo: "ding.wav", en: "George" },
      { archivo: "tok.wav", en: "broma" },
      { archivo: "golpe.wav", en: "monstruos" },
      { archivo: "whoosh.wav", en: "tijeras" },
      { archivo: "tictac.wav", en: "costuras", corta: 1 },
      { archivo: "golpe.wav", en: "puntada" },
      { archivo: "tok.wav", en: "truco" },
      { archivo: "pop.wav", en: "llegaron" },
      { archivo: "ding.wav", en: "duda" },
      { archivo: "pop.wav", en: "pezones" },
      { archivo: "tok.wav", en: "burlaban" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "despertador.wav", en: "telegrama", vol: 0.4, corta: 1 },
      { archivo: "impacto.wav", en: "ponen", vol: 0.7 },
      { archivo: "pop.wav", en: "brota" },
    ],
  },
  SHAW,
  { bucle: "Tú también" },
);
