// Short 147 · Los murciélagos bomba (Segunda Guerra Mundial): el plan de Lytle Adams y el Proyecto X-Ray.
// Fuentes: U.S. Army («Bats over Tokyo»); Air Force Test Center (af.mil); American Heritage; Stars and Stripes (2021).
// Fondos: cueva, despacho, aerodromo, tejados. GANCHO → SPIKE → PUENTE → BUCLE. Tono divulgativo, sin violencia gráfica ni símbolos.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_INTERIOR, LUZ_LUNA, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ADAMS: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#3a5a8a", sombrero: "ninguno", pelo: "#5a4a3a", bigote: "#5a4a3a", zapatos: "#2a2a2a", fijo: true };
const PRESIDENTE: Personaje = { ropa: "#2a3448", ropaOscura: "#1e2636", botones: "#d8d8d8", sombrero: "ninguno", pelo: "#8a8a8a", zapatos: "#1a1a1a", fijo: true };
const SOLDADO: Personaje = { ropa: "#6a7048", ropaOscura: "#535838", botones: "#c8b060", sombrero: "gorra", colorSombrero: "#5a6040", pelo: "#3a2a1a", zapatos: "#3a2a1a", fijo: true };
const GENERAL: Personaje = { ropa: "#a89060", ropaOscura: "#8a7448", botones: "#f2d040", sombrero: "gorra", colorSombrero: "#6a5a38", pelo: "#bcbcbc", bigote: "#bcbcbc", zapatos: "#3a2a1a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Murciélago de dibujo: `aleteo` en radianes; `bomba` dibuja la cápsula colgada; `dormido` cierra los ojos y pliega las alas. */
const Murcielago: React.FC<{ x: number; y: number; s: number; aleteo?: number; bomba?: boolean; dormido?: boolean; giro?: number; luz?: number }> = ({ x, y, s, aleteo = 0, bomba = false, dormido = false, giro = 0, luz = 0 }) => {
  const a = dormido ? 0.15 : 0.55 + Math.sin(aleteo) * 0.45;
  const ala = (lado: number) => `M ${lado * 30} -10 Q ${lado * 120} ${-90 * a - 20} ${lado * 190} ${-40 * a} Q ${lado * 160} ${10} ${lado * 140} 20 Q ${lado * 110} 0 ${lado * 90} 30 Q ${lado * 60} 10 ${lado * 30} 25 Z`;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        {!dormido && <path d={ala(-1)} fill="#4a3a4a" />}
        {!dormido && <path d={ala(1)} fill="#4a3a4a" />}
        <ellipse cx={0} cy={10} rx={dormido ? 52 : 40} ry={dormido ? 64 : 48} fill="#6a5060" />
        <path d="M -30 -30 L -40 -72 L -12 -42 Z M 30 -30 L 40 -72 L 12 -42 Z" fill="#6a5060" />
        {dormido ? (
          <path d="M -22 -6 Q -14 0 -6 -6 M 6 -6 Q 14 0 22 -6" fill="none" strokeWidth={5} />
        ) : (
          <>
            <circle cx={-14} cy={-8} r={8} fill="#fff" strokeWidth={4} />
            <circle cx={14} cy={-8} r={8} fill="#fff" strokeWidth={4} />
            <circle cx={-14} cy={-8} r={3} fill={TINTA} stroke="none" />
            <circle cx={14} cy={-8} r={3} fill={TINTA} stroke="none" />
          </>
        )}
        {bomba && (
          <g transform="translate(0 64)">
            <rect x={-16} y={0} width={32} height={56} rx={10} fill="#8a8a92" />
            <rect x={-16} y={18} width={32} height={10} fill={ROJO} />
            {luz > 0 && <circle cx={0} cy={-2} r={10} fill={`rgba(255,200,60,${luz})`} stroke="none" />}
          </g>
        )}
      </g>
    </svg>
  );
};

/** Bandada: n murciélagos que revolotean alrededor de (cx, cy). */
const Bandada: React.FC<{ cx: number; cy: number; n: number; radio: number; s: number; bomba?: boolean; caida?: number }> = ({ cx, cy, n, radio, s, bomba, caida = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const ang = i * 2.399 + f * (0.02 + (i % 5) * 0.004);
        const r = radio * (0.35 + ((i * 37) % 100) / 150);
        return <Murcielago key={i} x={cx + Math.cos(ang) * r} y={cy + Math.sin(ang) * r * 0.6 + caida * (i % 7) * 30} s={s * (0.7 + (i % 3) * 0.2)} aleteo={f * 0.9 + i} bomba={bomba} />;
      })}
    </>
  );
};

/** Contenedor cilíndrico lleno de murciélagos dormidos. */
const Contenedor: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={9} strokeLinejoin="round">
      <rect x={-170} y={-300} width={340} height={600} rx={60} fill="#9aa0a8" />
      {[-200, -60, 80, 220].map((yy) => (
        <rect key={yy} x={-150} y={yy - 40} width={300} height={90} rx={12} fill="#cfd8e2" />
      ))}
      <path d="M 0 -300 L 0 -360 M -60 -360 L 60 -360" fill="none" />
    </g>
  </svg>
);

/** Avioneta en silueta. */
const Avion: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} fill="#2a2e3a" stroke={TINTA} strokeWidth={6}>
      <path d="M -220 0 Q -200 -30 160 -24 Q 220 -10 220 0 Q 220 12 160 22 Q -200 28 -220 0 Z" />
      <path d="M -40 -10 L 60 -150 L 110 -150 L 60 -10 Z" />
      <path d="M -40 10 L 60 150 L 110 150 L 60 10 Z" />
      <path d="M -200 -6 L -230 -70 L -190 -70 L -160 -10 Z" />
    </g>
  </svg>
);

/** Carta escrita. */
const Carta: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(-6) scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8}>
      <rect x={-200} y={-260} width={400} height={520} rx={10} fill="#fbf4e2" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={-150} y1={-180 + i * 60} x2={-150 + 300 * Math.max(0, Math.min(1, t * 7 - i))} y2={-180 + i * 60} strokeWidth={7} stroke="#3a4a7a" />
      ))}
    </g>
  </svg>
);

/** Llamas de dibujo. */
const Llamas: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        {[-120, 0, 120].map((dx, i) => {
          const h = 220 + Math.sin(f * 0.5 + i * 2) * 40;
          return (
            <g key={i}>
              <path d={`M ${dx - 80} 0 Q ${dx - 90} ${-h * 0.5} ${dx} ${-h} Q ${dx + 90} ${-h * 0.5} ${dx + 80} 0 Z`} fill="#f07a20" />
              <path d={`M ${dx - 40} 0 Q ${dx - 45} ${-h * 0.3} ${dx} ${-h * 0.6} Q ${dx + 45} ${-h * 0.3} ${dx + 40} 0 Z`} fill="#f8d040" strokeWidth={4} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** Coche antiguo. */
const Coche: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -220 -20 L -200 -90 L -100 -100 L -60 -170 L 90 -170 L 140 -100 L 220 -90 L 230 -20 Z" fill="#3a4a3a" />
      <path d="M -40 -150 L 80 -150 L 110 -105 L -70 -105 Z" fill="#b8d0e0" />
      <circle cx={-130} cy={-10} r={46} fill="#2a2a2a" />
      <circle cx={140} cy={-10} r={46} fill="#2a2a2a" />
      <circle cx={-130} cy={-10} r={16} fill="#9a9a9a" />
      <circle cx={140} cy={-10} r={16} fill="#9a9a9a" />
    </g>
  </svg>
);

/** Sello de tampón. */
const Sello: React.FC<{ x: number; y: number; s: number; texto: string; color?: string }> = ({ x, y, s, texto, color = ROJO }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${s + 0.001})`, border: `12px solid ${color}`, borderRadius: 18, padding: "10px 34px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 92, color, opacity: 0.92, whiteSpace: "nowrap" }}>
    {texto}
  </div>
);

const SA = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 14. Gancho y bucle: el dentista en la cueva, rodeado de murciélagos.
const hacerCueva = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SA.u - 0.05, SA.v, SA.d);
    const e = escalaMuneco(p, 0.32);
    return (
      <>
        <Fondo nombre="cueva" encuadre={enc} />
        <Bandada cx={560} cy={760} n={14} radio={420} s={0.55} />
        <Muneco id="c1" x={p.x} y={p.y} escala={e} personaje={ADAMS} luz={LUZ_NOCHE} pose={{ cara: "susto", manoA: { x: -170, y: -380 }, manoB: { x: 170, y: -380 }, mira: Math.sin(f * 0.08), parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En 1942, un dentista, Lytle Adams, escribió a Roosevelt.»
const Escribe: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.33, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const es = E("escribió");
  return (
    <>
      <Fondo nombre="despacho" encuadre={enc} />
      <TextoEscena x={540} y={290} tam={140 * pop(f, E("cuarenta")) + 1} color="#f2d040" giro={-3}>
        1942
      </TextoEscena>
      <Cartel x={720} y={500} s={pop(f, E("dentista"))} tam={44} giro={4}>
        DENTISTA
      </Cartel>
      <Carta x={760} y={860} s={0.55 * pop(f, es)} t={suave(f, es, dur, lineal)} />
      <Cartel x={760} y={1130} s={pop(f, E("Roosevelt"))} fondo={ROJO} color="#ffffff" tam={44} giro={3}>
        PARA: ROOSEVELT
      </Cartel>
      <Muneco id="c2" x={p.x} y={p.y} escala={e} personaje={ADAMS} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 170, y: -300 }, mira: 0.6, habla: false, parpadeo: 9 }} />
    </>
  );
};

// 3. «Había visto las cuevas de Nuevo México, con millones de murciélagos.»
const Millones: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const mi = E("millones");
  return (
    <>
      <Fondo nombre="cueva" encuadre={enc} desenfoque={3} />
      <Cartel x={540} y={280} s={pop(f, E("Nuevo"))} tam={52}>
        NUEVO MÉXICO
      </Cartel>
      <Bandada cx={540} cy={800} n={Math.round(6 + 30 * suave(f, mi - 10, mi + 20))} radio={520} s={0.5} />
      <TextoEscena x={540} y={1120} tam={120 * pop(f, mi) + 1} color={ROJO} giro={3}>
        MILLONES
      </TextoEscena>
    </>
  );
};

// 4. «Su idea: colgar a cada uno una bomba incendiaria de diecisiete gramos.»
const Bombita: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const bo = E("bomba");
  const di = E("diecisiete");
  return (
    <>
      <Fondo nombre="cueva" encuadre={enc} desenfoque={9} />
      <Halo x={540} y={760} r={380} semilla={4} color="255,190,120" />
      <Murcielago x={540} y={700 + Math.sin(f * 0.2) * 14} s={2.4} aleteo={f * 0.5} bomba={f >= bo} />
      <Impacto x={540} y={940} t={(f - bo) / 8} tam={260} />
      <Cartel x={540} y={280} s={pop(f, E("idea"))} tam={54}>
        LA IDEA
      </Cartel>
      <TextoEscena x={540} y={1150} tam={150 * pop(f, di) + 1} color={ROJO} giro={3}>
        17 g
      </TextoEscena>
    </>
  );
};

// 5. «Los dormirían con frío y los meterían en contenedores de más de mil.»
const Dormidos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const co = E("contenedores");
  const k = suave(f, co - 4, co + 12);
  return (
    <>
      <Fondo nombre="aerodromo" encuadre={enc} desenfoque={8} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(140,190,255,0.22)" }} />
      <Copos n={40} velocidad={1} color="#ffffff" tam={8} />
      {k < 1 && <Murcielago x={540} y={700} s={2.2 * (1 - k) + 0.01} dormido />}
      {k > 0 && <Contenedor x={540} y={780} s={0.9 * pop(f, co)} />}
      <TextoEscena x={540} y={300} tam={110 * pop(f, E("frío")) + 1} color="#bfe6ff" giro={-3}>
        Zzz…
      </TextoEscena>
      <TextoEscena x={540} y={1180} tam={140 * pop(f, E("mil", 1)) + 1} color={ROJO} giro={3}>
        +1.000
      </TextoEscena>
    </>
  );
};

// 6. «Lanzados de noche, despertarían en el aire y se esconderían bajo los tejados de madera.»
const Lanzados: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const de = E("despertarían");
  const te = E("tejados");
  const baja = suave(f, de, te + 10);
  return (
    <>
      <Fondo nombre="tejados" encuadre={enc} />
      <Avion x={-200 + suave(f, 0, dur, lineal) * 1500} y={260} s={0.7} />
      {f >= de - 6 && <Bandada cx={540} cy={420 + baja * 420} n={12} radio={300 * (1 - baja * 0.5)} s={0.45} bomba />}
      <Cartel x={540} y={1150} s={pop(f, te)} tam={48} giro={3}>
        TEJADOS DE MADERA
      </Cartel>
    </>
  );
};

// 7. «Horas después, todas las bombitas se encenderían a la vez.»
const Horas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const en = E("encenderían");
  const luz = f >= en ? 1 : 0.2 + 0.2 * Math.sin(f * 0.6);
  return (
    <>
      <Fondo nombre="tejados" encuadre={enc} desenfoque={8} />
      <TextoEscena x={540} y={300} tam={80 * pop(f, E("Horas")) + 1} color="#ffffff" giro={-3}>
        HORAS DESPUÉS…
      </TextoEscena>
      {[0, 1, 2].map((i) => (
        <Murcielago key={i} x={300 + i * 240} y={760 + (i % 2) * 80} s={1.1} dormido bomba luz={luz} />
      ))}
      {f >= en && <Halo x={540} y={820} r={420} semilla={2} color="255,170,80" />}
      <Cartel x={540} y={1150} s={pop(f, E("vez"))} fondo={ROJO} color="#ffffff" tam={52} giro={3}>
        ¡A LA VEZ!
      </Cartel>
    </>
  );
};

// 8. «Roosevelt aprobó el plan, y en 1943 empezaron las pruebas.»
const Aprobado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.36, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const ap = E("aprobó");
  return (
    <>
      <Fondo nombre="despacho" encuadre={enc} />
      <Carta x={720} y={760} s={0.55} t={1} />
      <Sello x={700} y={760} s={0.75 * pop(f, ap)} texto="APROBADO" color="#2a8a3a" />
      <TextoEscena x={540} y={290} tam={140 * pop(f, E("tres")) + 1} color="#f2d040" giro={-3}>
        1943
      </TextoEscena>
      <Muneco id="c8" x={p.x} y={p.y} escala={e} personaje={PRESIDENTE} luz={LUZ_INTERIOR} pose={{ cara: "normal", manoB: { x: 170, y: -320 }, mira: 0.6, parpadeo: 5 }} />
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
      <Fondo nombre="aerodromo" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="c9" x={540} y={880 + 312 * escala} escala={escala} personaje={SOLDADO} luz={LUZ_ATARDECER} pose={{ cara: f >= a ? "susto" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «En una prueba, varios murciélagos armados se escaparon.»
const Escapan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.3, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const es = E("escaparon");
  const vuela = suave(f, es - 10, dur, lineal);
  return (
    <>
      <Fondo nombre="aerodromo" encuadre={enc} />
      <Bandada cx={700 + vuela * 200} cy={700 - vuela * 260} n={8} radio={200 + vuela * 200} s={0.5} bomba />
      <Cartel x={540} y={280} s={pop(f, E("prueba"))} tam={52}>
        PRUEBA
      </Cartel>
      <Muneco id="c10" x={p.x} y={p.y} escala={e} personaje={SOLDADO} luz={LUZ_ATARDECER} pose={{ cara: f >= es ? "susto" : "normal", manoA: { x: -170, y: -400 }, manoB: { x: 170, y: -400 }, gota: suave(f, es, es + 20), mira: 0.7, parpadeo: 6 }} />
    </>
  );
};

// 11. «Se escondieron bajo un depósito de combustible de su propia base.»
const Deposito: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const de = E("depósito");
  return (
    <>
      <Fondo nombre="aerodromo" encuadre={enc} desenfoque={5} />
      <svg style={{ position: "absolute", left: 540, top: 760, overflow: "visible" }} width={1} height={1}>
        <g stroke={TINTA} strokeWidth={10}>
          <rect x={-260} y={-300} width={520} height={420} rx={40} fill="#e8e4da" />
          <ellipse cx={0} cy={-300} rx={260} ry={50} fill="#f6f2ea" />
          <rect x={-240} y={120} width={30} height={160} fill="#8a8a8a" />
          <rect x={210} y={120} width={30} height={160} fill="#8a8a8a" />
        </g>
      </svg>
      {[0, 1, 2, 3].map((i) => (
        <Murcielago key={i} x={380 + i * 110} y={920 + Math.sin(f * 0.1 + i) * 6} s={0.6} dormido bomba />
      ))}
      <Cartel x={540} y={260} s={pop(f, de)} tam={46}>
        DEPÓSITO DE COMBUSTIBLE
      </Cartel>
      <Cartel x={540} y={1170} s={pop(f, E("propia"))} fondo={ROJO} color="#ffffff" tam={50} giro={3}>
        ¡SU PROPIA BASE!
      </Cartel>
    </>
  );
};

// 12. «El fuego quemó parte del aeródromo, e incluso el coche de un general.»
const Fuego: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(0.25, 0.92, 0.8);
  const e = escalaMuneco(p, 0.28);
  const fu = E("fuego");
  const co = E("coche");
  return (
    <>
      <Fondo nombre="aerodromo" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,120,40,${0.18 * suave(f, fu, fu + 15)})` }} />
      <Llamas x={720} y={760} s={0.9 * pop(f, fu)} />
      <Coche x={700} y={1060} s={0.75 * pop(f, co)} />
      {f >= co + 6 && <Llamas x={700} y={1000} s={0.45} />}
      <Cartel x={540} y={260} s={pop(f, E("general"))} tam={48}>
        EL COCHE DEL GENERAL
      </Cartel>
      <Muneco id="c12" x={p.x} y={p.y} escala={e} personaje={GENERAL} luz={LUZ_ATARDECER} pose={{ cara: f >= co ? "susto" : "enfadado", manoA: { x: -170, y: -400 }, manoB: { x: 170, y: -400 }, gota: suave(f, co, co + 20), mira: 0.8, parpadeo: 3 }} />
    </>
  );
};

// 13. «El proyecto costó dos millones de dólares y nunca se usó.»
const Cancelado: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const nu = E("nunca");
  return (
    <>
      <Fondo nombre="despacho" encuadre={enc} desenfoque={8} />
      <TextoEscena x={540} y={330} tam={140 * pop(f, E("dos", 1)) + 1} color="#7ad07a" giro={-3}>
        2.000.000 $
      </TextoEscena>
      <Carta x={540} y={800} s={0.7} t={1} />
      <Sello x={540} y={800} s={pop(f, nu)} texto="CANCELADO" />
      <Impacto x={540} y={800} t={(f - nu) / 8} tam={320} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys147",
    fondos: ["cueva", "despacho", "aerodromo", "tejados"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerCueva(false), empieza: null, entrada: "nada" },
      { C: Escribe, empieza: "En mil", entrada: "barrido" },
      { C: Millones, empieza: "Había visto", entrada: "barrido" },
      { C: Bombita, empieza: "Su idea", entrada: "fundido" },
      { C: Dormidos, empieza: "Los dormirían", entrada: "barrido" },
      { C: Lanzados, empieza: "Lanzados", entrada: "barrido" },
      { C: Horas, empieza: "Horas", entrada: "fundido" },
      { C: Aprobado, empieza: "Roosevelt aprobó", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Escapan, empieza: "En una", entrada: "barrido" },
      { C: Deposito, empieza: "Se escondieron", entrada: "barrido" },
      { C: Fuego, empieza: "El fuego", entrada: "fundido" },
      { C: Cancelado, empieza: "El proyecto", entrada: "barrido" },
      { C: hacerCueva(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "golpe.wav", en: "cuarenta" },
      { archivo: "pop.wav", en: "millones" },
      { archivo: "impacto.wav", en: "bomba" },
      { archivo: "pop.wav", en: "contenedores" },
      { archivo: "whoosh.wav", en: "despertarían" },
      { archivo: "tictac.wav", en: "Horas" },
      { archivo: "golpe.wav", en: "aprobó" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "whoosh.wav", en: "escaparon" },
      { archivo: "ding.wav", en: "depósito" },
      { archivo: "impacto.wav", en: "fuego" },
      { archivo: "golpe.wav", en: "nunca" },
    ],
  },
  ADAMS,
  { bucle: "la próxima" },
);
