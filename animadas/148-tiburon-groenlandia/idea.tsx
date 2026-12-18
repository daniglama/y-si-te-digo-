// Short 148 · El tiburón de Groenlandia puede vivir unos 400 años (radiocarbono del cristalino y «pulso de las bombas»).
// Fuentes: Nielsen et al., Science 353 (2016); Smithsonian Ocean; NOAA Ocean Service; Scientific American.
// Fondos: artico, barco, laboratorio, oceano. GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, LUZ_LUNA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const BUZO: Personaje = { ropa: "#2a3040", ropaOscura: "#1c2230", botones: "#f2c040", sombrero: "gorro", colorSombrero: "#2a3040", pelo: null, zapatos: "#1a1a1a", fijo: true };
const CIENTIFICA: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#3a7ab8", sombrero: "ninguno", pelo: "#c89040", moño: true, vestido: "#2a3a5a", zapatos: "#2a2a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Tiburón de Groenlandia de perfil, mirando a la derecha; `brillo` ilumina el ojo. */
const Tiburon: React.FC<{ x: number; y: number; s: number; brillo?: number; voltear?: boolean }> = ({ x, y, s, brillo = 0, voltear = false }) => {
  const f = useCurrentFrame();
  const cola = Math.sin(f * 0.12) * 10;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${(voltear ? -1 : 1) * (s + 0.001)} ${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <path d={`M -300 0 L -400 ${-80 + cola} L -380 0 L -400 ${70 + cola} Z`} fill="#5a6470" />
        <path d="M -320 0 Q -200 -90 60 -80 Q 260 -70 330 -10 Q 300 40 120 60 Q -150 80 -320 0 Z" fill="#6a7682" />
        <path d="M -310 10 Q -150 70 120 58 Q 280 40 325 0 Q 250 30 100 30 Q -150 40 -310 10 Z" fill="#9aa6b2" strokeWidth={0} />
        <path d="M -60 -80 L -20 -130 L 20 -80 Z M -200 -50 L -180 -90 L -150 -55 Z" fill="#5a6470" />
        <path d="M 60 50 L 0 120 L 120 55 Z" fill="#5a6470" />
        <circle cx={230} cy={-30} r={14} fill="#2a3036" />
        {brillo > 0 && <circle cx={230} cy={-30} r={30} fill={`rgba(120,255,200,${0.7 * brillo})`} stroke="none" />}
        <path d="M 270 20 Q 300 24 320 10" fill="none" strokeWidth={5} />
      </g>
    </svg>
  );
};

/** Ojo grande en corte: córnea, iris y cristalino con su núcleo (`nucleo` 0..1 lo resalta). */
const Ojo: React.FC<{ x: number; y: number; s: number; nucleo?: number }> = ({ x, y, s, nucleo = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={10}>
      <circle r={300} fill="#f4f0ea" />
      <circle r={170} fill="#3a7a8a" />
      <circle r={95} fill="#141018" />
      <ellipse cx={0} cy={0} rx={70} ry={70} fill={`rgba(200,230,255,${0.25 + 0.4 * nucleo})`} strokeWidth={6} />
      <circle r={30} fill={nucleo > 0 ? `rgba(255,210,80,${0.3 + 0.7 * nucleo})` : "#2a2a2a"} strokeWidth={5} />
      <circle cx={-90} cy={-90} r={36} fill="#ffffff" stroke="none" opacity={0.8} />
    </g>
  </svg>
);

/** Burbujas que suben. */
const Burbujas: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((f + i * 17) % 80) / 80;
        return <div key={i} style={{ position: "absolute", left: x + Math.sin(f * 0.1 + i) * 14 + i * 6, top: y - t * 380, width: 22 - i * 2, height: 22 - i * 2, borderRadius: "50%", border: "4px solid rgba(255,255,255,0.8)", opacity: 1 - t }} />;
      })}
    </>
  );
};

/** Reloj de dibujo. */
const Reloj: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={10} strokeLinecap="round">
        <circle r={160} fill="#fbf4e2" />
        <line x1={0} y1={0} x2={Math.sin(f * 0.15) * 120} y2={-Math.cos(f * 0.15) * 120} />
        <line x1={0} y1={0} x2={Math.sin(f * 0.012) * 80} y2={-Math.cos(f * 0.012) * 80} />
      </g>
    </svg>
  );
};

/** Nube de prueba nuclear muy estilizada, lejos en el horizonte. */
const Nube: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8}>
      <rect x={-40} y={-260} width={80} height={260} fill="#e8d8c0" />
      <ellipse cx={0} cy={-300} rx={200} ry={110} fill="#f2e6d2" />
      <ellipse cx={-110} cy={-330} rx={90} ry={70} fill="#f8eedc" />
      <ellipse cx={110} cy={-330} rx={90} ry={70} fill="#f8eedc" />
    </g>
  </svg>
);

/** Planeta con puntitos de carbono que se extienden. */
const Planeta: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={10}>
      <circle r={280} fill="#3a7ac8" />
      <path d="M -180 -120 Q -100 -200 0 -150 Q 60 -60 -40 0 Q -150 40 -180 -120 Z M 60 60 Q 160 20 200 120 Q 140 220 60 160 Z" fill="#5aa848" strokeWidth={7} />
      {Array.from({ length: 40 }).map((_, i) => {
        const a = i * 2.4;
        const r = ((i * 53) % 260);
        return i / 40 < t ? <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={12} fill="#f2d040" strokeWidth={4} /> : null;
      })}
    </g>
  </svg>
);

const SA = { u: 0.42, v: 0.93, d: 0.8 };

// 1 y 14. Gancho y bucle: el buceador en el fondo del Ártico ve pasar al tiburón.
const hacerArtico = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SA.u, SA.v, SA.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="artico" encuadre={enc} />
        <Tiburon x={600 + Math.sin(f * 0.02) * 40} y={720} s={0.95} />
        <Burbujas x={p.x + 20} y={p.y - 520 * e} />
        <Muneco id="c1" x={p.x} y={p.y} escala={e} personaje={BUZO} luz={LUZ_LUNA} pose={{ cara: "susto", manoA: { x: -170, y: -380 }, manoB: { x: 170, y: -380 }, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Es el tiburón de Groenlandia, y vive en las aguas heladas del Ártico.»
const Nombre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  return (
    <>
      <Fondo nombre="artico" encuadre={enc} desenfoque={6} />
      <Cartel x={540} y={280} s={pop(f, E("Groenlandia"))} tam={44}>
        TIBURÓN DE GROENLANDIA
      </Cartel>
      <Tiburon x={420 + suave(f, 0, dur, lineal) * 160} y={780} s={1.25} />
      <Cartel x={540} y={1130} s={pop(f, E("Ártico"))} fondo="#bfe6ff" tam={50} giro={3}>
        ÁRTICO
      </Cartel>
    </>
  );
};

// 3. «Nada a un kilómetro por hora, y crece solo un centímetro al año.»
const Lento: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="artico" encuadre={enc} desenfoque={9} />
      <Tiburon x={500 + suave(f, 0, dur, lineal) * 60} y={760} s={1.1} />
      <TextoEscena x={540} y={320} tam={120 * pop(f, E("kilómetro")) + 1} color="#ffffff" giro={-3}>
        1 km/h
      </TextoEscena>
      <TextoEscena x={540} y={1150} tam={110 * pop(f, E("centímetro")) + 1} color={ROJO} giro={3}>
        +1 cm/año
      </TextoEscena>
    </>
  );
};

// 4. «En 2016, unos científicos quisieron saber su edad.»
const Cientificos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.4, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="barco" encuadre={enc} />
      <TextoEscena x={540} y={290} tam={140 * pop(f, E("dieciséis")) + 1} color="#f2d040" giro={-3}>
        2016
      </TextoEscena>
      <Cartel x={770} y={560} s={pop(f, E("edad"))} fondo={ROJO} color="#ffffff" tam={52} giro={4}>
        ¿EDAD?
      </Cartel>
      <Muneco id="c4" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: "normal", manoB: { x: 170, y: -340 }, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 5. «Pero no tienen huesos con anillos que se puedan contar.»
const SinAnillos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const an = E("anillos");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={9} />
      <svg style={{ position: "absolute", left: 540, top: 760, overflow: "visible" }} width={1} height={1}>
        <g transform={`scale(${pop(f, an) + 0.001})`} stroke={TINTA} strokeWidth={10}>
          {[220, 170, 120, 70, 25].map((r) => (
            <circle key={r} r={r} fill={r % 100 === 20 ? "#d8b078" : "#e8c890"} />
          ))}
          <line x1={-260} y1={-260} x2={260} y2={260} stroke={ROJO} strokeWidth={40} />
          <line x1={260} y1={-260} x2={-260} y2={260} stroke={ROJO} strokeWidth={40} />
        </g>
      </svg>
      <Cartel x={540} y={280} s={pop(f, E("huesos"))} tam={52}>
        SIN ANILLOS
      </Cartel>
    </>
  );
};

// 6. «Así que miraron dentro de sus ojos.»
const Ojos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const oj = E("ojos");
  return (
    <>
      <Fondo nombre="artico" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={780} s={1.2 * pop(f, oj - 6)} />
      <Impacto x={540} y={780} t={(f - oj) / 8} tam={360} />
    </>
  );
};

// 7. «El centro del cristalino se forma antes de nacer, y ya no cambia nunca.»
const Cristalino: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const cr = E("cristalino");
  return (
    <>
      <Fondo nombre="artico" encuadre={enc} desenfoque={9} />
      <Ojo x={540} y={780} s={1.2 + suave(f, 0, dur, lineal) * 0.3} nucleo={suave(f, cr, cr + 15)} />
      <Cartel x={540} y={260} s={pop(f, cr)} tam={52}>
        CRISTALINO
      </Cartel>
      <Cartel x={540} y={1180} s={pop(f, E("nacer"))} fondo={ROJO} color="#ffffff" tam={48} giro={3}>
        ANTES DE NACER
      </Cartel>
    </>
  );
};

// 8. «Midiendo su carbono, el más grande, de cinco metros, tenía unos cuatrocientos años.»
const Medida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.3, 0.92, 0.8);
  const e = escalaMuneco(p, 0.28);
  const cu = E("cuatrocientos", 1);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Cartel x={540} y={260} s={pop(f, E("carbono"))} tam={52}>
        CARBONO-14
      </Cartel>
      <Cartel x={760} y={540} s={pop(f, E("cinco"))} tam={50} giro={4}>
        5 METROS
      </Cartel>
      <TextoEscena x={600} y={760} tam={110 * pop(f, cu) + 1} color={ROJO} giro={-3}>
        ~400 años
      </TextoEscena>
      <Impacto x={600} y={760} t={(f - cu) / 8} tam={300} />
      <Muneco id="c8" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: f >= cu ? "susto" : "normal", salto: f >= cu ? Math.max(0, 1 - (f - cu) / 6) : 0, manoB: { x: 170, y: -340 }, mira: 0.7, parpadeo: 5 }} />
    </>
  );
};

// 9. «Y las hembras no tienen crías hasta cumplir unos ciento cincuenta.»
const Crias: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("cincuenta");
  return (
    <>
      <Fondo nombre="artico" encuadre={enc} desenfoque={7} />
      <Tiburon x={520} y={680} s={0.9} />
      <Tiburon x={640} y={960} s={0.3 * pop(f, E("crías"))} />
      <Cartel x={540} y={280} s={pop(f, E("hembras"))} tam={52}>
        PRIMERAS CRÍAS
      </Cartel>
      <TextoEscena x={540} y={1160} tam={140 * pop(f, ci) + 1} color={ROJO} giro={3}>
        150 años
      </TextoEscena>
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="c10" x={540} y={880 + 312 * escala} escala={escala} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «Para afinar ese reloj, usaron las bombas atómicas.»
const Bombas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const bo = E("bombas");
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} />
      <Reloj x={540} y={330} s={0.8 * pop(f, E("reloj"))} />
      {f >= bo - 2 && <Nube x={700} y={760} s={0.55 * suave(f, bo - 2, bo + 25)} />}
      <Cartel x={540} y={1120} s={pop(f, E("atómicas"))} fondo={ROJO} color="#ffffff" tam={50} giro={3}>
        PRUEBAS ATÓMICAS
      </Cartel>
    </>
  );
};

// 12. «Las pruebas nucleares de los años sesenta dejaron una huella de carbono en todo el planeta.»
const Huella: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const hu = E("huella");
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} desenfoque={9} />
      <Halo x={540} y={760} r={420} semilla={6} color="255,230,140" />
      <Planeta x={540} y={760} s={1.1} t={suave(f, hu - 6, E("planeta") + 10, lineal)} />
      <TextoEscena x={540} y={300} tam={120 * pop(f, E("sesenta")) + 1} color="#ffffff" giro={-3}>
        AÑOS 60
      </TextoEscena>
      <Cartel x={540} y={1160} s={pop(f, hu)} tam={48} giro={3}>
        HUELLA DE CARBONO
      </Cartel>
    </>
  );
};

// 13. «Solo los tiburones más pequeños la tenían en los ojos: habían nacido después.»
const Pequenos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const oj = E("ojos", 1);
  return (
    <>
      <Fondo nombre="artico" encuadre={enc} desenfoque={6} />
      <Tiburon x={560} y={600} s={1.0} />
      <Tiburon x={600} y={930} s={0.45 * pop(f, E("pequeños"))} brillo={suave(f, oj - 4, oj + 8)} />
      <Cartel x={540} y={1170} s={pop(f, E("después"))} fondo={ROJO} color="#ffffff" tam={48} giro={3}>
        NACIDOS DESPUÉS
      </Cartel>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys148",
    fondos: ["artico", "barco", "laboratorio", "oceano"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerArtico(false), empieza: null, entrada: "nada" },
      { C: Nombre, empieza: "Es el", entrada: "barrido" },
      { C: Lento, empieza: "Nada a", entrada: "fundido" },
      { C: Cientificos, empieza: "En dos", entrada: "barrido" },
      { C: SinAnillos, empieza: "Pero no", entrada: "barrido" },
      { C: Ojos, empieza: "Así que miraron", entrada: "barrido" },
      { C: Cristalino, empieza: "El centro", entrada: "fundido" },
      { C: Medida, empieza: "Midiendo", entrada: "barrido" },
      { C: Crias, empieza: "Y las", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Bombas, empieza: "Para afinar", entrada: "barrido" },
      { C: Huella, empieza: "Las pruebas", entrada: "fundido" },
      { C: Pequenos, empieza: "Solo los", entrada: "barrido" },
      { C: hacerArtico(true), empieza: "Así que la", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "Groenlandia" },
      { archivo: "pop.wav", en: "kilómetro" },
      { archivo: "golpe.wav", en: "dieciséis" },
      { archivo: "pop.wav", en: "anillos" },
      { archivo: "whoosh.wav", en: "ojos" },
      { archivo: "ding.wav", en: "cristalino" },
      { archivo: "impacto.wav", en: "cuatrocientos", vez: 1 },
      { archivo: "pop.wav", en: "cincuenta" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "tictac.wav", en: "reloj" },
      { archivo: "golpe.wav", en: "huella" },
      { archivo: "ding.wav", en: "después" },
    ],
  },
  BUZO,
  { bucle: "la próxima" },
);
