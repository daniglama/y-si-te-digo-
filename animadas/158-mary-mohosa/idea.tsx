// Short 158 · Mary la Mohosa (Segunda Guerra Mundial): en el laboratorio del USDA en Peoria buscaban un moho que diera
// más penicilina; Mary Hunt recorría mercados en busca de fruta enmohecida («Moldy Mary»). En 1943 un melón cantalupo trajo
// Penicillium rubens NRRL 1951, base de la producción en masa: ~2,3 millones de dosis para el Día D. Quién encontró el melón
// no está claro (Raper habló de una vecina). Fuentes: USDA ARS; National Geographic (2020); Smithsonian; ACS.
// Fondos: mercado, laboratorio, fabrica, hospital. GANCHO → HISTORIA → PUENTE → BUCLE. Sin símbolos ni violencia.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const MARY: Personaje = { ropa: "#e8e4dc", ropaOscura: "#c8c4bc", botones: "#8a8a8a", sombrero: "ninguno", pelo: "#8a4a2a", moño: true, vestido: "#4a6a8a", zapatos: "#2a1a10", fijo: true };
const VECINA: Personaje = { ropa: "#c8a040", ropaOscura: "#a88030", botones: "#f2f2f2", sombrero: "bombin", colorSombrero: "#8a3a3a", pelo: "#3a2a1a", moño: true, vestido: "#8a3a3a", zapatos: "#2a1a10", fijo: true };
const CIENTI: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d0d0d0", delantal: "#e0e0e0", sombrero: "ninguno", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#1a1a1a" };
const FRUTERO: Personaje = { ropa: "#5a7a3a", ropaOscura: "#4a6a2a", delantal: "#f2f2f2", sombrero: "gorra", colorSombrero: "#3a3a3a", pelo: "#2a1a10", bigote: "#2a1a10", zapatos: "#1a1a1a" };
const SOLDADO: Personaje = { ropa: "#6a6a42", ropaOscura: "#55553a", botones: "#3a3a2a", sombrero: "gorro", colorSombrero: "#55553a", pelo: "#3a2a1a", zapatos: "#2a2018" };
const OBRERO: Personaje = { ropa: "#3a5a8a", ropaOscura: "#2a4a6a", sombrero: "gorra", colorSombrero: "#2a3a5a", pelo: "#5a3a1a", zapatos: "#1a1a1a" };

const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const VERDE = "#4aa83a";
const DORADO = "#c8b840";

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

/** Melón cantalupo; `moho` 0..1 lo cubre de manchas verde-doradas. */
const Melon: React.FC<{ x: number; y: number; s: number; moho?: number; brillo?: number }> = ({ x, y, s, moho = 0, brillo = 0 }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={10}>
      <ellipse cx={0} cy={0} rx={150} ry={130} fill="#d8b070" />
      {[-90, -45, 0, 45, 90].map((dx) => <path key={dx} d={`M ${dx} -126 Q ${dx * 1.5} 0 ${dx} 126`} fill="none" stroke="#b08a50" strokeWidth={6} />)}
      {moho > 0 &&
        [[-60, -50, 50], [50, -60, 44], [0, 30, 60], [-80, 50, 36], [80, 40, 40], [20, -100, 30]].map(([mx, my, r], i) => (
          <circle key={i} cx={mx} cy={my} r={r * Math.min(1, moho * 1.5 - i * 0.08 > 0 ? moho * 1.5 - i * 0.08 : 0)} fill={i % 2 ? VERDE : DORADO} stroke="none" opacity={0.9} />
        ))}
    </g>
    {brillo > 0 && <circle cx={0} cy={0} r={190} fill="none" stroke="#f2e060" strokeWidth={14} opacity={brillo} />}
  </Suelto>
);

/** Fruta podrida pequeña para la mano. */
const Fruta = (
  <g stroke={TINTA} strokeWidth={5}>
    <circle cx={0} cy={-40} r={34} fill="#d88a3a" />
    <circle cx={-10} cy={-50} r={12} fill={VERDE} stroke="none" />
    <circle cx={12} cy={-30} r={9} fill={VERDE} stroke="none" />
  </g>
);
const Matraz = (
  <g stroke={TINTA} strokeWidth={5}>
    <path d="M -12 -120 L -12 -80 L -44 -20 Q -48 0 -30 0 L 30 0 Q 48 0 44 -20 L 12 -80 L 12 -120 Z" fill="#f2e8a0" />
  </g>
);

/** Placa de Petri con colonias de moho. */
const Placa: React.FC<{ x: number; y: number; s: number; f: number; cuanto: number; color?: string; tachada?: number }> = ({ x, y, s, f, cuanto, color = VERDE, tachada = 0 }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={8}>
      <circle cx={0} cy={0} r={130} fill="rgba(240,240,220,0.95)" />
      {[[-40, -30], [40, 20], [-10, 50], [50, -50]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={(18 + (i % 2) * 10) * cuanto * (1 + Math.sin(f / 10 + i) * 0.05)} fill={color} stroke="none" />
      ))}
    </g>
    {tachada > 0 && <path d={`M -110 -110 L ${-110 + 220 * tachada} ${-110 + 220 * tachada}`} stroke={ROJO} strokeWidth={22} strokeLinecap="round" />}
  </Suelto>
);

/** Bacteria (cápsula) con pared; `rompe` 0..1 abre la pared y la hace reventar. */
const Bacteria: React.FC<{ x: number; y: number; s: number; rompe: number; giro?: number }> = ({ x, y, s, rompe, giro = 0 }) => (
  <Suelto x={x} y={y} s={s} giro={giro}>
    <g stroke={TINTA} strokeWidth={10} opacity={1 - Math.max(0, rompe - 0.8) * 5}>
      <rect x={-150} y={-70} width={300} height={140} rx={70} fill="#c84a8a" strokeDasharray={rompe > 0 ? `${200 - rompe * 120} ${rompe * 120}` : undefined} />
      <rect x={-120} y={-45} width={240} height={90} rx={45} fill="#e88ab8" stroke="none" transform={`scale(${1 + rompe * 0.35})`} />
      <circle cx={-30} cy={-8} r={10} fill="#fff" />
      <circle cx={30} cy={-8} r={10} fill="#fff" />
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

// Suelo de los fondos: v ≈ 0.93, d ≈ 0.84 (comprobado en la hoja de contacto).
const V = 0.95;
const D = 0.74;

// 1 y último: Mary en el mercado, con una fruta podrida en la mano; el frutero la mira extrañado.
const hacerMercado = (vuelta: boolean) =>
  plano(
    "mercado",
    [0.5, 0.62, 1.1, 0.5, 0.58, 1.2],
    ({ pro }) => (
      <>
        {M("a1a", pro, 0.34, V, D, 0.18, MARY, { cara: "feliz", manoB: { x: 140, y: -330 }, enMano: Fruta, mira: 0.4, parpadeo: 9 }, LUZ_DIA)}
        {M("a1b", pro, 0.7, V, D, 0.18, FRUTERO, { cara: "susto", gota: 0.6, parpadeo: 4 }, LUZ_DIA, true)}
      </>
    ),
    { vuelta, mano: 0 },
  );

const EEUU = plano("mercado", [0.5, 0.6, 1.05, 0.5, 0.56, 1.18], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={92 * pop(f, E("Estados")) + 1} color="#fff" giro={-3}>
      ESTADOS UNIDOS
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("tres")) + 1} color="#f2d040" giro={2}>
      1943
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.15)" });

const Guerra = plano("hospital", [0.45, 0.6, 1.1, 0.55, 0.58, 1.22], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("guerra", 1))} fondo="#55553a" color="#fff" tam={44}>
      SEGUNDA GUERRA MUNDIAL
    </Cartel>
    {M("a3a", pro, 0.32, V, D, 0.18, SOLDADO, { cara: "triste", parpadeo: 3 })}
    {M("a3b", pro, 0.68, V, D, 0.18, SOLDADO, { cara: "normal", parpadeo: 8 }, LUZ_INTERIOR, true)}
  </>
));

const Heridos = plano("hospital", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("a4", f, dur, SOLDADO, { cara: "triste", gota: 0.7, parpadeo: 5 })}
    <Cartel x={540} y={330} s={pop(f, E("infecciones"))} fondo={ROJO} color="#fff" tam={52}>
      ¡INFECCIONES!
    </Cartel>
  </>
), { desenfoque: 8 });

const Poquita = plano("laboratorio", [0.5, 0.52, 1.3, 0.5, 0.55, 1.42], ({ f, E }) => (
  <>
    <Placa x={540} y={980} s={2.2 * pop(f, E("penicilina") - 4)} f={f} cuanto={0.5} />
    <Cartel x={540} y={330} s={pop(f, E("penicilina"))} fondo="#3a6a9a" color="#fff" tam={56}>
      PENICILINA
    </Cartel>
    <Cartel x={540} y={1480} s={pop(f, E("poquita"))} fondo={ROJO} color="#fff" tam={50} giro={3}>
      ...MUY POQUITA
    </Cartel>
  </>
), { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const Peoria = plano("laboratorio", [0.45, 0.62, 1.12, 0.55, 0.6, 1.25], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("Peoria"))} tam={56}>
      PEORIA
    </Cartel>
    <Cartel x={540} y={480} s={pop(f, E("mejor"))} fondo="#f2d040" tam={42} giro={2}>
      SE BUSCA: MOHO MEJOR
    </Cartel>
    {M("a6a", pro, 0.34, V, D, 0.18, CIENTI, { cara: "normal", manoB: { x: 130, y: -300 }, enMano: Matraz, parpadeo: 3 })}
    {M("a6b", pro, 0.66, V, D, 0.18, MARY, { cara: "chulo", parpadeo: 6 }, LUZ_INTERIOR, true)}
  </>
));

const Recorre = plano("mercado", [0.55, 0.62, 1.15, 0.45, 0.6, 1.28], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("Mary"))} fondo="#4a6a8a" color="#fff" tam={56}>
      MARY HUNT
    </Cartel>
    {M("a7", pro, 0.3 + suave(f, 0, 90) * 0.25, V, D, 0.18, MARY, { cara: "feliz", andar: f / 4, manoB: { x: 140, y: -300 }, enMano: Fruta, parpadeo: 4 }, LUZ_DIA)}
    <Cartel x={540} y={480} s={pop(f, E("podrida", 1))} tam={44} giro={2}>
      ¡FRUTA PODRIDA!
    </Cartel>
  </>
));

const Apodo = plano("mercado", [0.45, 0.64, 1.15, 0.55, 0.62, 1.28], ({ f, E, pro }) => {
  const a = E("Mohosa");
  const risa = f >= a ? Math.abs(Math.sin((f - a) / 3)) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 470, transform: `translate(-50%,-50%) rotate(-4deg) scale(${pop(f, E("periódicos")) + 0.001})`, background: "#f4f0e4", border: `8px solid ${TINTA}`, padding: "20px 34px", fontFamily: "Montserrat", fontWeight: 900, textAlign: "center", color: TINTA }}>
        <div style={{ fontSize: 30, borderBottom: `5px solid ${TINTA}`, paddingBottom: 8 }}>THE DAILY NEWS · 1943</div>
        <div style={{ fontSize: 64, marginTop: 10, color: f >= a ? ROJO : TINTA }}>«MARY LA MOHOSA»</div>
      </div>
      {M("a8a", pro, 0.3, V, D, 0.18, MARY, { cara: f >= a ? "enfadado" : "normal", manoB: { x: 140, y: -300 }, enMano: Fruta, parpadeo: 4 }, LUZ_DIA)}
      {M("a8b", pro, 0.7, V, D, 0.18, FRUTERO, { cara: "feliz", arriba: risa * 12, parpadeo: 2 }, LUZ_DIA, true)}
    </>
  );
});

const Ninguno = plano("laboratorio", [0.5, 0.5, 1.3, 0.5, 0.53, 1.45], ({ f, E }) => {
  const t = [E("moho", 2), E("otro"), E("otro", 1)];
  return (
    <>
      {t.map((a, i) => (
        <Placa key={i} x={240 + i * 300} y={960} s={1.0 * pop(f, a - 6)} f={f} cuanto={0.7} color={["#7a9a4a", "#9aa0a8", "#6a8a9a"][i]} tachada={suave(f, a + 8, a + 16)} />
      ))}
      <Cartel x={540} y={330} s={pop(f, E("ninguno"))} fondo={ROJO} color="#fff" tam={52}>
        NINGUNO SIRVE
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.25)" });

const ElMelon = plano("laboratorio", [0.5, 0.52, 1.25, 0.5, 0.5, 1.45], ({ f, E }) => {
  const m = E("melón");
  return (
    <>
      <Halo x={540} y={1000} r={380 * pop(f, E("dorado")) + 1} semilla={6} color="255,230,120" />
      <Melon x={540} y={1000} s={1.9 * pop(f, m - 4)} moho={suave(f, E("moho", 3) - 6, E("dorado") + 10)} brillo={suave(f, E("dorado"), E("dorado") + 10)} />
      <Cartel x={540} y={330} s={pop(f, m)} fondo="#f2d040" tam={56}>
        ¡UN MELÓN!
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const Pero = plano("laboratorio", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie");
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("a12", f, dur, MARY, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 })}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Muchisima = plano("laboratorio", [0.5, 0.52, 1.25, 0.5, 0.55, 1.4], ({ f, E }) => {
  const m = E("muchísima");
  return (
    <>
      <Placa x={300} y={1000} s={1.1} f={f} cuanto={0.5} />
      <Placa x={760} y={1000} s={1.6} f={f} cuanto={0.6 + suave(f, m, m + 25) * 1.6} color={DORADO} />
      <TextoEscena x={300} y={740} tam={50} color="#fff">ANTES</TextoEscena>
      <TextoEscena x={760} y={720} tam={50} color="#f2d040">EL MELÓN</TextoEscena>
      <Cartel x={540} y={330} s={pop(f, m)} fondo="#2a8a3a" color="#fff" tam={50}>
        ¡MUCHÍSIMA MÁS!
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.25)" });

const Mejoraron = plano("laboratorio", [0.45, 0.62, 1.15, 0.55, 0.6, 1.26], ({ f, E, pro }) => (
  <>
    <Cartel x={540} y={330} s={pop(f, E("mejoraron"))} tam={52}>
      LO MEJORAN
    </Cartel>
    {M("a14a", pro, 0.34, V, D, 0.18, CIENTI, { cara: "feliz", manoB: { x: 130, y: -300 }, enMano: Matraz, parpadeo: 3 })}
    {M("a14b", pro, 0.66, V, D, 0.18, MARY, { cara: "feliz", arriba: Math.abs(Math.sin(f / 4)) * 10, parpadeo: 6 }, LUZ_INTERIOR, true)}
  </>
));

const Fabricas = plano("fabrica", [0.55, 0.6, 1.1, 0.45, 0.56, 1.28], ({ f, E, pro }) => {
  const s = E("parar");
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, s)} fondo={ROJO} color="#fff" tam={52}>
        ¡SIN PARAR!
      </Cartel>
      {M("a15a", pro, 0.3, V, D, 0.18, OBRERO, { cara: "chulo", andar: f / 3, correr: true, parpadeo: 3 })}
      {M("a15b", pro, 0.7, V, D, 0.18, OBRERO, { cara: "feliz", manoB: { x: 140, y: -300 }, enMano: Matraz, parpadeo: 7 }, LUZ_INTERIOR, true)}
    </>
  );
});

const DiaD = plano("hospital", [0.5, 0.64, 1.1, 0.5, 0.6, 1.25], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={340} tam={160 * pop(f, E("Día")) + 1} color="#fff" giro={-2}>
      DÍA D
    </TextoEscena>
    <TextoEscena x={540} y={500} tam={90 * pop(f, E("junio")) + 1} color="#f2d040" giro={2}>
      JUNIO 1944
    </TextoEscena>
    <Cartel x={540} y={660} s={pop(f, E("millones"))} fondo="#2a8a3a" color="#fff" tam={46}>
      ¡MILLONES DE DOSIS!
    </Cartel>
    {M("a16", pro, 0.5, V, D, 0.18, SOLDADO, { cara: f >= E("listas") ? "feliz" : "normal", manoB: { x: 140, y: -330 }, parpadeo: 2 })}
  </>
));

const Revientan = plano("laboratorio", [0.5, 0.5, 1.4, 0.5, 0.52, 1.55], ({ f, E }) => {
  const r = E("rompe");
  const v = E("revientan");
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <circle cx={540} cy={980} r={430} fill="rgba(235,245,255,0.92)" stroke={TINTA} strokeWidth={16} />
      </svg>
      <Bacteria x={430} y={880} s={1.0} rompe={suave(f, r, v + 10)} giro={-15} />
      <Bacteria x={650} y={1100} s={0.9} rompe={suave(f, r + 8, v + 14)} giro={20} />
      {f >= v && <Impacto x={430} y={880} t={(f - v) / 12} tam={260} color="#ffd0e8" />}
      {f >= v + 4 && <Impacto x={650} y={1100} t={(f - v - 4) / 12} tam={240} color="#ffd0e8" />}
      <Cartel x={540} y={330} s={pop(f, E("pared"))} tam={46}>
        ROMPE SU PARED
      </Cartel>
      <Cartel x={540} y={1560} s={pop(f, v)} fondo={ROJO} color="#fff" tam={52} giro={3}>
        ¡Y REVIENTAN!
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.3)" });

const Hoy = plano("fabrica", [0.5, 0.5, 1.25, 0.5, 0.48, 1.4], ({ f, E }) => (
  <>
    <Halo x={540} y={1000} r={360 * pop(f, E("hoy")) + 1} semilla={2} color="255,230,120" />
    <Melon x={540} y={1000} s={1.7 * pop(f, E("hoy") - 4)} moho={1} brillo={0.8} />
    <Cartel x={540} y={330} s={pop(f, E("hoy"))} tam={50}>
      HOY: AÚN DE AQUEL MELÓN
    </Cartel>
  </>
), { desenfoque: 12, tinte: "rgba(0,0,0,0.25)" });

const Vecina = plano("laboratorio", [0.55, 0.62, 1.15, 0.45, 0.6, 1.28], ({ f, E, pro }) => {
  const v = E("vecina");
  const p = pro(0.68, V, D);
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, v)} fondo="#8a3a3a" color="#fff" tam={52}>
        ¿O UNA VECINA?
      </Cartel>
      {M("a19a", pro, 0.3, V, D, 0.18, MARY, { cara: f >= v ? "susto" : "normal", salto: f >= v ? Math.max(0, 1 - (f - v) / 6) : 0, parpadeo: 4 })}
      {M("a19b", pro, 0.68, V, D, 0.18, VECINA, { cara: "chulo", manoA: { x: -110, y: -260 }, manoB: { x: 110, y: -260 }, parpadeo: 1 }, LUZ_INTERIOR, true)}
      <Melon x={p.x - escalaMuneco(p, 0.18) * 120} y={p.y - escalaMuneco(p, 0.18) * 150} s={escalaMuneco(p, 0.18) * 0.45} moho={0.8} />
    </>
  );
});

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys158",
    fondos: ["mercado", "laboratorio", "fabrica", "hospital"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerMercado(false), empieza: null, entrada: "nada" },
      { C: EEUU, empieza: "Estados", entrada: "barrido" },
      { C: Guerra, empieza: "Plena", entrada: "barrido" },
      { C: Heridos, empieza: "Miles", entrada: "barrido" },
      { C: Poquita, empieza: "Existe", entrada: "barrido" },
      { C: Peoria, empieza: "En un", entrada: "barrido" },
      { C: Recorre, empieza: "Y una", entrada: "barrido" },
      { C: Apodo, empieza: "Los periódicos", entrada: "barrido" },
      { C: Ninguno, empieza: "Prueban", entrada: "barrido" },
      { C: ElMelon, empieza: "Hasta", entrada: "barrido" },
      { C: Pero, empieza: "Pero esto", entrada: "barrido" },
      { C: Muchisima, empieza: "Ese", entrada: "barrido" },
      { C: Mejoraron, empieza: "Lo mejoraron", entrada: "barrido" },
      { C: Fabricas, empieza: "las fábricas", entrada: "barrido" },
      { C: DiaD, empieza: "Para el", entrada: "barrido" },
      { C: Revientan, empieza: "penicilina", vez: 2, entrada: "barrido" },
      { C: Hoy, empieza: "hoy", entrada: "barrido" },
      { C: Vecina, empieza: "Aunque", entrada: "barrido" },
      { C: hacerMercado(true), empieza: "Tú qué", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Estados" },
      { archivo: "golpe.wav", en: "Plena", vol: 0.6 },
      { archivo: "tok.wav", en: "infecciones" },
      { archivo: "ding.wav", en: "penicilina" },
      { archivo: "pop.wav", en: "Peoria" },
      { archivo: "paso_1.wav", en: "recorre" },
      { archivo: "aplausos.wav", en: "Mohosa", vol: 0.4, corta: 1 },
      { archivo: "tok.wav", en: "otro" },
      { archivo: "tok.wav", en: "otro", vez: 1 },
      { archivo: "ding.wav", en: "melón" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "muchísima" },
      { archivo: "whoosh.wav", en: "fábricas" },
      { archivo: "golpe.wav", en: "Día" },
      { archivo: "monedas.wav", en: "millones", vol: 0.5 },
      { archivo: "impacto.wav", en: "revientan", vol: 0.6 },
      { archivo: "ding.wav", en: "hoy" },
      { archivo: "whoosh.wav", en: "vecina" },
    ],
  },
  MARY,
  { bucle: "Tú qué" },
);
