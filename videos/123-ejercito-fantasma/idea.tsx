// Short 123 · El Ejército Fantasma: tanques de goma que engañaron al ejército de Hitler (1944-1945).
// Fondos: campo, campamento, rio, taller. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
// Sin símbolos nazis: uniformes genéricos verde oliva; el enemigo no aparece.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const SOLDADO: Personaje = { ropa: "#6b7a3a", ropaOscura: "#55622c", botones: "#c8b060", sombrero: "gorra", colorSombrero: "#55622c", pelo: "#3a2418", zapatos: "#3a2a1a", fijo: true };
const SOLDADO2: Personaje = { ...SOLDADO, pelo: "#c9a46a", bigote: "#c9a46a" };
const ARTISTA: Personaje = { ...SOLDADO, sombrero: "ninguno", pelo: "#2a1a10", delantal: "#e8e0d0" };
const FRANCES: Personaje = { ropa: "#3a5a8a", ropaOscura: "#2c466e", botones: null, sombrero: "gorro", colorSombrero: "#202020", pelo: "#5a3a20", bigote: "#5a3a20", zapatos: "#2a1a10" };
const FRANCESA: Personaje = { ropa: "#b84a3a", ropaOscura: "#963a2c", botones: null, sombrero: "ninguno", pelo: "#6a3a1a", moño: true, vestido: "#7a5a9a", zapatos: "#2a1a10" };
const OLIVA = "#7d8c45";
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const CA = { u: 0.5, v: 0.9, d: 0.91 };
const CM = { u: 0.5, v: 0.9, d: 0.73 };
const RI = { u: 0.5, v: 0.9, d: 0.7 };
const TA = { u: 0.5, v: 0.9, d: 0.73 };

/** Tanque hinchable (centro de las cadenas en x,y; k = escala, ~420 px de ancho con k=1). */
const Tanque: React.FC<{ x: number; y: number; k: number; inflado?: number; color?: string }> = ({ x, y, k, inflado = 1, color = OLIVA }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k}) scale(1 ${0.25 + 0.75 * inflado})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <rect x={-210} y={-70} width={420} height={70} rx={35} fill="#4a4a3a" />
      {[-160, -95, -30, 35, 100, 165].map((cx) => (
        <circle key={cx} cx={cx} cy={-35} r={22} fill="#6a6a5a" strokeWidth={5} />
      ))}
      <path d="M -200 -70 L -170 -150 L 170 -150 L 210 -70 Z" fill={color} />
      <rect x={-90} y={-230} width={170} height={85} rx={36} fill={color} />
      <rect x={70} y={-205} width={190} height={26} rx={12} fill={color} />
      <path d="M -150 -120 C -120 -135 -60 -135 -30 -120" fill="none" stroke="#a8b870" strokeWidth={7} />
      <path d="M -60 -215 C -40 -225 0 -225 20 -215" fill="none" stroke="#a8b870" strokeWidth={6} />
    </g>
  </svg>
);

/** Camión con altavoz (ruedas en x,y). */
const CamionAltavoz: React.FC<{ x: number; y: number; k: number; ondas: number }> = ({ x, y, k, ondas }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <rect x={-240} y={-230} width={300} height={170} fill="#5d6a34" />
      <path d="M 60 -180 L 150 -180 L 200 -120 L 200 -60 L 60 -60 Z" fill={OLIVA} />
      <path d="M 80 -165 L 140 -165 L 175 -125 L 80 -125 Z" fill="#9ad0f0" />
      <path d="M -150 -230 L -200 -330 L -40 -330 L -90 -230 Z" fill="#c8c8b8" />
      <circle cx={-170} cy={-50} r={42} fill="#2a2a2a" />
      <circle cx={130} cy={-50} r={42} fill="#2a2a2a" />
      {[0, 1, 2].map((i) => {
        const r = 60 + ((ondas * 120 + i * 70) % 210);
        return <path key={i} d={`M ${-120 - r} ${-330 - r * 0.4} Q -120 ${-330 - r * 1.2} ${-120 + r} ${-330 - r * 0.4}`} fill="none" stroke="#f2d040" strokeWidth={10} opacity={1 - r / 270} />;
      })}
    </g>
  </svg>
);

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

/** Cartel con borde (sello, nota). */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

// 1 y 14. Gancho y bucle: soldado junto a su tanque de goma en el campo.
const hacerCampo = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(CA.u - 0.2, CA.v, CA.d);
    const e = escalaMuneco(p, 0.3);
    const respira = 1 + Math.sin(f * 0.15) * 0.015;
    return (
      <>
        <Fondo nombre="campo" encuadre={enc} />
        <Tanque x={p.x + e * 300} y={p.y - e * 10} k={e * 0.55 * respira} />
        <Muneco id="p1" x={p.x} y={p.y} escala={e} personaje={SOLDADO} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 170, y: -260 }, mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En mil novecientos cuarenta y cuatro, Estados Unidos creó una unidad secreta de mil cien soldados.»
const Unidad: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CM.u, CM.v, CM.d);
  const e = escalaMuneco(p, 0.26);
  const sec = E("secreta");
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={140 * pop(f, E("novecientos")) + 1} color="#f2d040" giro={-3}>
        1944
      </TextoEscena>
      {[-1.1, 0, 1.1].map((dx, i) => (
        <Muneco key={i} id={`p2${i}`} x={p.x + dx * e * 230} y={p.y - Math.abs(dx) * e * 30} escala={e * (i === 1 ? 0.85 : 0.8)} personaje={i === 1 ? SOLDADO : SOLDADO2} luz={LUZ_LUNA} pose={{ cara: "normal", parpadeo: i * 9, mira: -dx * 0.4 }} />
      ))}
      <Cartel x={540} y={540} s={pop(f, sec)} fondo={ROJO} color="#ffffff" tam={64}>
        TOP SECRET
      </Cartel>
      <TextoEscena x={540} y={720} tam={88 * pop(f, E("soldados")) + 1} giro={3}>
        1.100 soldados
      </TextoEscena>
    </>
  );
};

// 3. «Sus armas no disparaban: eran tanques, camiones y cañones hinchables.»
const Hinchables: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  const t = E("tanques", 1);
  const h = E("hinchables");
  const infla = suave(f, t, t + 30, Easing.out(Easing.back(1.6)));
  return (
    <>
      <Fondo nombre="campo" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={70 * pop(f, E("disparaban")) + 1} giro={-3}>
        no disparaban
      </TextoEscena>
      <Tanque x={p.x + e * 170} y={p.y - e * 20} k={e * 0.5} inflado={infla} />
      {/* manguera e hinchador */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <path d={`M ${p.x + e * 40} ${p.y - e * 40} C ${p.x - e * 50} ${p.y + 40} ${p.x - e * 120} ${p.y} ${p.x - e * 160} ${p.y - e * 30}`} fill="none" stroke={TINTA} strokeWidth={10} />
      </svg>
      <Muneco id="p3" x={p.x - e * 230} y={p.y + e * 10} escala={e * 0.8} personaje={SOLDADO2} luz={LUZ_DIA} pose={{ cara: f >= h ? "feliz" : "normal", manoA: { x: 60, y: -180 + Math.sin(f * 0.6) * 40 }, manoB: { x: 90, y: -180 + Math.sin(f * 0.6) * 40 }, parpadeo: 5, mira: 0.8 }} />
      <TextoEscena x={540} y={520} tam={120 * pop(f, h) + 1} color={ROJO} giro={3}>
        ¡HINCHABLES!
      </TextoEscena>
    </>
  );
};

// 4. «Un tanque falso pesaba unos cuarenta kilos, y cuatro hombres podían levantarlo.»
const Cuarenta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v, CA.d);
  const e = escalaMuneco(p, 0.27);
  const l = E("levantarlo");
  const sube = suave(f, l - 4, l + 14, Easing.out(Easing.cubic));
  return (
    <>
      <Fondo nombre="campo" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={150 * pop(f, E("kilos")) + 1} color={ROJO} giro={-3}>
        40 kg
      </TextoEscena>
      {[-1.5, -0.5, 0.5, 1.5].map((dx, i) => (
        <Muneco key={i} id={`p4${i}`} x={p.x + dx * e * 190} y={p.y} escala={e} personaje={i % 2 ? SOLDADO2 : SOLDADO} luz={LUZ_DIA} pose={{ cara: f >= l ? "chulo" : "normal", manoA: { x: -40, y: -330 - sube * 140 }, manoB: { x: 40, y: -330 - sube * 140 }, parpadeo: i * 7 }} />
      ))}
      <Tanque x={p.x} y={p.y - e * (330 + sube * 140)} k={e * 0.85} />
    </>
  );
};

// 5. «Por la noche, altavoces gigantes ponían ruidos grabados de tanques.»
const Altavoces: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CM.u, CM.v, CM.d);
  const al = E("altavoces");
  const ru = E("ruidos");
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      <CamionAltavoz x={p.x + 60} y={p.y - 20} k={1.3} ondas={f >= al ? (f - al) / 30 : 0} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("noche")) + 1} color="#9ab8ff" giro={-3}>
        de noche
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={130 * pop(f, ru) + 1} color="#f2d040" giro={3}>
        ¡BRRRUM!
      </TextoEscena>
    </>
  );
};

// 6. «Y por radio enviaban mensajes falsos.»
const Radio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CM.u - 0.1, CM.v, CM.d);
  const e = escalaMuneco(p, 0.3);
  const fa = E("falsos");
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} />
      {/* aparato de radio */}
      <div style={{ position: "absolute", left: p.x + e * 140, top: p.y - e * 230, width: e * 220, height: e * 150, background: "#5d6a34", border: `8px solid ${TINTA}`, borderRadius: 12 }} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <line x1={p.x + e * 300} y1={p.y - e * 230} x2={p.x + e * 360} y2={p.y - e * 520} stroke={TINTA} strokeWidth={8} />
        {[0, 1, 2].map((i) => {
          const r = 30 + ((f * 4 + i * 50) % 150);
          return <circle key={i} cx={p.x + e * 360} cy={p.y - e * 520} r={r} fill="none" stroke="#f2d040" strokeWidth={8} opacity={1 - r / 180} />;
        })}
      </svg>
      <Muneco id="p6" x={p.x} y={p.y} escala={e} personaje={SOLDADO} luz={LUZ_LUNA} pose={{ cara: "chulo", manoB: { x: 150, y: -200 }, habla: true, mira: 0.6, parpadeo: 4 }} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("radio")) + 1} giro={-3}>
        por radio
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, fa)} fondo="#f6ecd0" color={ROJO} tam={60}>
        MENSAJES FALSOS
      </Cartel>
    </>
  );
};

// 7. «En marzo de mil novecientos cuarenta y cinco, fingieron un gran ataque junto al Rin, lejos del cruce real.»
const Rin: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const fi = E("fingieron");
  const re = E("real");
  const filas = [
    { u: 0.22, v: 0.86, d: 0.6 },
    { u: 0.5, v: 0.88, d: 0.64 },
    { u: 0.78, v: 0.86, d: 0.6 },
    { u: 0.35, v: 0.92, d: 0.8 },
    { u: 0.68, v: 0.92, d: 0.8 },
  ];
  return (
    <>
      <Fondo nombre="rio" encuadre={enc} />
      {filas.map((q, i) => {
        const pp = pro(q.u, q.v, q.d);
        return <Tanque key={i} x={pp.x} y={pp.y} k={escalaMuneco(pp, 0.3) * 0.6 * pop(f, fi + i * 4)} />;
      })}
      <TextoEscena x={540} y={330} tam={140 * pop(f, E("cinco")) + 1} color="#f2d040" giro={-3}>
        1945
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={70 * pop(f, E("Rin")) + 1} giro={3}>
        ataque falso
      </TextoEscena>
      <Flecha x={760} y={980} largo={260 * pop(f, re) + 1} giro={70} />
      <TextoEscena x={830} y={1120} tam={56 * pop(f, re) + 1} color={ROJO} giro={-4}>
        cruce real
      </TextoEscena>
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano del soldado.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="campo" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="p8" x={540} y={880 + 312 * escala} escala={escala} personaje={SOLDADO} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9. «Un día, dos franceses vieron a cuatro soldados levantar un tanque de treinta toneladas.»
const Franceses: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.62, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u + 0.13, CA.v, CA.d);
  const e = escalaMuneco(p, 0.21);
  const q = pro(CA.u - 0.24, CA.v + 0.02, Math.min(1, CA.d + 0.05));
  const eq = escalaMuneco(q, 0.27);
  const le = E("levantar");
  const to = E("toneladas");
  const sube = suave(f, le - 4, le + 14, Easing.out(Easing.cubic));
  return (
    <>
      <Fondo nombre="campo" encuadre={enc} />
      {[-1.5, -0.5, 0.5, 1.5].map((dx, i) => (
        <Muneco key={i} id={`p9${i}`} x={p.x + dx * e * 190} y={p.y} escala={e} personaje={i % 2 ? SOLDADO2 : SOLDADO} luz={LUZ_DIA} pose={{ cara: "normal", manoA: { x: -40, y: -330 - sube * 140 }, manoB: { x: 40, y: -330 - sube * 140 }, parpadeo: i * 7 }} />
      ))}
      <Tanque x={p.x} y={p.y - e * (330 + sube * 140)} k={e * 0.85} />
      <Muneco id="p9a" x={q.x - eq * 60} y={q.y} escala={eq} personaje={FRANCES} luz={LUZ_DIA} pose={{ cara: f >= le ? "susto" : "normal", salto: f >= le ? Math.max(0, 1 - (f - le) / 6) : 0, gota: f >= to ? 1 : 0, mira: 0.8, parpadeo: 2 }} />
      <Muneco id="p9b" x={q.x + eq * 150} y={q.y + 6} escala={eq * 0.95} personaje={FRANCESA} luz={LUZ_DIA} pose={{ cara: f >= le ? "susto" : "normal", manoA: f >= le ? { x: -40, y: -360 } : null, mira: 0.8, parpadeo: 9 }} />
      <TextoEscena x={540} y={330} tam={150 * pop(f, to) + 1} color={ROJO} giro={-3}>
        30 t
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={70 * pop(f, E("franceses")) + 1} giro={3}>
        ¿¡cómo!?
      </TextoEscena>
    </>
  );
};

// 10. «Uno respondió: los americanos somos muy fuertes.»
const Fuertes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.35 + suave(g, 0, dur, lineal) * 0.1 });
  const fu = E("fuertes");
  const escala = 2.2;
  return (
    <>
      <Fondo nombre="campo" encuadre={enc} desenfoque={9} />
      <Muneco id="p10" x={540} y={880 + 312 * escala} escala={escala} personaje={SOLDADO2} luz={LUZ_DIA} pose={{ cara: f >= fu ? "feliz" : "chulo", habla: f < fu, parpadeo: 3 }} />
      <TextoEscena x={540} y={330} tam={74 * pop(f, E("americanos")) + 1} color="#f2d040" giro={-3}>
        «somos muy...
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={130 * pop(f, fu) + 1} color={ROJO} giro={3}>
        ¡FUERTES!»
      </TextoEscena>
      <Impacto x={540} y={500} t={(f - fu) / 8} tam={300} />
    </>
  );
};

// 11. «Muchos eran artistas, como el diseñador Bill Blass.»
const Artistas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(TA.u - 0.15, TA.v, TA.d);
  const e = escalaMuneco(p, 0.3);
  const ar = E("artistas");
  const pinta = suave(f, ar, ar + 40, lineal);
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      {/* caballete con un tanque pintado */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <g stroke={TINTA} strokeWidth={8}>
          <line x1={p.x + e * 260} y1={p.y} x2={p.x + e * 380} y2={p.y - e * 560} />
          <line x1={p.x + e * 500} y1={p.y} x2={p.x + e * 380} y2={p.y - e * 560} />
          <rect x={p.x + e * 220} y={p.y - e * 520} width={e * 320} height={e * 240} fill="#f6f0e0" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: p.x + e * 220, top: p.y - e * 520, width: e * 320 * pinta, height: e * 240, overflow: "hidden" }}>
        <Tanque x={e * 160} y={e * 190} k={e * 0.6} />
      </div>
      <Muneco id="p11" x={p.x} y={p.y} escala={e} personaje={ARTISTA} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 190, y: -300 + Math.sin(f * 0.5) * 30 }, mira: 0.8, parpadeo: 6 }} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, ar) + 1} color="#f2d040" giro={-3}>
        artistas
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={90 * pop(f, E("Bill")) + 1} color={ROJO} giro={3}>
        Bill Blass
      </TextoEscena>
    </>
  );
};

// 12. «Se calcula que salvaron entre quince mil y treinta mil vidas.»
const Vidas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const q = E("quince");
  const t = E("treinta", 1);
  return (
    <>
      <Fondo nombre="rio" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={360} tam={80 * pop(f, E("salvaron")) + 1} giro={-3}>
        salvaron entre
      </TextoEscena>
      <TextoEscena x={540} y={620} tam={150 * pop(f, q) + 1} color="#f2d040" giro={-2}>
        15.000
      </TextoEscena>
      <TextoEscena x={540} y={820} tam={150 * pop(f, t) + 1} color="#f2d040" giro={2}>
        30.000
      </TextoEscena>
      <TextoEscena x={540} y={1040} tam={110 * pop(f, E("vidas")) + 1} color={ROJO} giro={-3}>
        vidas
      </TextoEscena>
      <Impacto x={540} y={720} t={(f - t) / 8} tam={380} />
    </>
  );
};

// 13. «Y no pudieron contarlo: fue secreto hasta mil novecientos noventa y seis.»
const Secreto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(TA.u + 0.12, TA.v, TA.d);
  const e = escalaMuneco(p, 0.3);
  const se = E("secreto");
  const no = E("noventa");
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      <Muneco id="p13" x={p.x} y={p.y} escala={e} personaje={SOLDADO} luz={LUZ_INTERIOR} pose={{ cara: "triste", manoA: { x: -20, y: -330 }, parpadeo: 8, mira: -0.5 }} />
      <TextoEscena x={540} y={330} tam={70 * pop(f, E("contarlo")) + 1} giro={-3}>
        ¡ni una palabra!
      </TextoEscena>
      <Cartel x={480} y={560} s={pop(f, se)} fondo={ROJO} color="#ffffff" tam={70} giro={-6}>
        SECRETO
      </Cartel>
      <TextoEscena x={540} y={760} tam={130 * pop(f, no) + 1} color="#f2d040" giro={3}>
        hasta 1996
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys123",
    fondos: ["campo", "campamento", "rio", "taller"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerCampo(false), empieza: null, entrada: "nada" },
      { C: Unidad, empieza: "En mil", entrada: "barrido" },
      { C: Hinchables, empieza: "Sus armas", entrada: "barrido" },
      { C: Cuarenta, empieza: "Un tanque falso", entrada: "fundido" },
      { C: Altavoces, empieza: "Por la noche", entrada: "barrido" },
      { C: Radio, empieza: "Y por radio", entrada: "fundido" },
      { C: Rin, empieza: "En marzo", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Franceses, empieza: "Un día", entrada: "barrido" },
      { C: Fuertes, empieza: "Uno respondió", entrada: "fundido" },
      { C: Artistas, empieza: "Muchos eran", entrada: "barrido" },
      { C: Vidas, empieza: "Se calcula", entrada: "fundido" },
      { C: Secreto, empieza: "Y no pudieron", entrada: "barrido" },
      { C: hacerCampo(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "goma" },
      { archivo: "golpe.wav", en: "secreta" },
      { archivo: "pop.wav", en: "hinchables" },
      { archivo: "impacto.wav", en: "kilos" },
      { archivo: "whoosh.wav", en: "ruidos" },
      { archivo: "ding.wav", en: "falsos" },
      { archivo: "golpe.wav", en: "fingieron" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "impacto.wav", en: "toneladas" },
      { archivo: "pop.wav", en: "fuertes" },
      { archivo: "ding.wav", en: "Bill" },
      { archivo: "impacto.wav", en: "treinta mil" },
      { archivo: "golpe.wav", en: "secreto" },
    ],
  },
  SOLDADO,
  { bucle: "Así que" },
);
