// Short 142 · Las hormigas cortadoras de hojas cultivan un hongo desde hace ~50 millones de años y lo protegen con antibióticos.
// Fuentes: Currie et al., Nature 398 (1999); Smithsonian NMNH (T. Schultz); ASM (2017).
// Fondos: selva, nido, granja, laboratorio. GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const EXPLORADORA: Personaje = { ropa: "#b8a070", ropaOscura: "#9a8458", botones: "#4a3a20", sombrero: "gorra", colorSombrero: "#6a7a3a", pelo: "#5a3a22", moño: true, zapatos: "#4a3020" };
const CIENTIFICO: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#3a7ab8", sombrero: "ninguno", pelo: "#2a2a2a", zapatos: "#2a2a2a", fijo: true };
const GRANJERO: Personaje = { ropa: "#8a5a32", ropaOscura: "#6e4626", botones: null, sombrero: "ninguno", pelo: "#3a2414", bigote: "#3a2414", zapatos: "#6e4626", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const HONGO = "#f4ecd8";

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Hormiga de perfil (mira a la derecha), patas animadas con `fase`. Puede llevar hoja, hongo o bacterias. */
const Hormiga: React.FC<{ x: number; y: number; s: number; fase?: number; hoja?: boolean; hongo?: boolean; reina?: boolean; bacterias?: number; voltear?: boolean }> = ({ x, y, s, fase = 0, hoja, hongo, reina, bacterias = 0, voltear }) => {
  const f = useCurrentFrame();
  const piernas = [-40, 0, 40];
  const cuerpo = "#8a3a1a";
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${(voltear ? -1 : 1) * (s + 0.001)},${s + 0.001})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        {piernas.map((px, i) => {
          const a = Math.sin(fase + i * 2.1) * 16;
          return <path key={i} d={`M ${px} -40 L ${px + a - 20} -70 L ${px + a * 1.6 - 10} 0`} fill="none" strokeWidth={7} />;
        })}
        <ellipse cx={-95} cy={-55} rx={reina ? 80 : 55} ry={reina ? 55 : 40} fill={cuerpo} />
        <ellipse cx={0} cy={-50} rx={42} ry={24} fill={cuerpo} />
        <circle cx={70} cy={-62} r={34} fill={cuerpo} />
        <circle cx={82} cy={-70} r={6} fill="#ffffff" strokeWidth={3} />
        <path d="M 80 -92 Q 100 -140 130 -150 M 70 -94 Q 80 -140 100 -160" fill="none" strokeWidth={5} />
        <path d="M 100 -50 L 120 -40" strokeWidth={7} />
        {hoja && <path d="M 110 -40 Q 150 -260 40 -300 Q 0 -200 110 -40 Z" fill="#4caf50" />}
        {hoja && <path d="M 110 -40 Q 80 -180 45 -290" fill="none" stroke="#2e7d32" strokeWidth={4} />}
        {hongo && <circle cx={128} cy={-42} r={22} fill={HONGO} />}
        {bacterias > 0 && [[-10, -65], [10, -40], [-30, -45], [60, -85], [40, -50]].map(([bx, by], i) => (
          <circle key={i} cx={bx} cy={by} r={(7 + Math.sin(f * 0.3 + i) * 2) * bacterias} fill="#7cf0ff" strokeWidth={2} />
        ))}
      </g>
    </svg>
  );
};

/** Huerto de hongo (esponja blanca) que crece con `t`; manchas moradas del parásito con `plaga`. */
const Huerto: React.FC<{ x: number; y: number; s: number; t?: number; plaga?: number }> = ({ x, y, s, t = 1, plaga = 0 }) => {
  const bolas = [[-160, -40, 80], [-60, -90, 100], [60, -70, 95], [160, -30, 80], [0, -10, 110], [-110, 10, 70], [120, 20, 70]];
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={7}>
        {bolas.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r * Math.min(1, Math.max(0, t * 7 - i)) + 0.1} fill={HONGO} />)}
        {plaga > 0 && [[-120, -60], [40, -110], [150, -10], [-20, 10]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={34 * Math.min(1, Math.max(0, plaga * 4 - i)) + 0.1} fill="#8a4ab0" strokeWidth={5} />)}
      </g>
    </svg>
  );
};

const SE = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 14. Gancho y bucle: la exploradora en la selva mira una hormiga con su hoja.
const hacerSelva = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SE.u - 0.1, SE.v, SE.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="selva" encuadre={enc} />
        <Hormiga x={p.x + 330} y={p.y - 10} s={e * 0.9} fase={f * 0.5} hoja />
        <Muneco id="h1" x={p.x} y={p.y} escala={e} personaje={EXPLORADORA} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 150, y: -280 }, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Son las hormigas cortadoras de hojas, de las selvas de América.»
const Cortadoras: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  return (
    <>
      <Fondo nombre="selva" encuadre={enc} desenfoque={4} />
      <Hormiga x={480} y={1050} s={1.8 * pop(f, 0)} fase={f * 0.4} hoja />
      <Cartel x={540} y={260} s={pop(f, E("cortadoras"))} tam={52}>
        HORMIGAS CORTADORAS
      </Cartel>
      <Cartel x={540} y={400} s={pop(f, E("América"))} fondo={ROJO} color="#ffffff" tam={54} giro={3}>
        AMÉRICA
      </Cartel>
    </>
  );
};

// 3. «Cortan trozos de hoja y los cargan hasta el nido.» Fila de hormigas con hojas.
const Fila: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ca = E("cargan");
  return (
    <>
      <Fondo nombre="selva" encuadre={enc} />
      {[0, 1, 2, 3].map((i) => (
        <Hormiga key={i} x={((f * 6 + i * 290) % 1300) - 150} y={1060 - i * 10} s={0.75} fase={f * 0.5 + i} hoja />
      ))}
      <Cartel x={540} y={330} s={pop(f, ca)} tam={56}>
        ¡AL NIDO!
      </Cartel>
    </>
  );
};

// 4. «Y lo curioso es que no se los comen: no pueden digerirlos.»
const NoComen: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const co = E("comen");
  return (
    <>
      <Fondo nombre="selva" encuadre={enc} desenfoque={6} />
      <Hormiga x={460} y={1080} s={1.9} fase={0} hoja />
      <svg style={{ position: "absolute", left: 600, top: 650, overflow: "visible" }} width={1} height={1}>
        <path d="M -160 -160 L 160 160 M 160 -160 L -160 160" stroke={ROJO} strokeWidth={40 * pop(f, co) + 0.1} strokeLinecap="round" />
      </svg>
      <Cartel x={540} y={260} s={pop(f, co)} fondo={ROJO} color="#ffffff" tam={54}>
        ¡NO SE LAS COMEN!
      </Cartel>
    </>
  );
};

// 5. «Los mastican y los usan como abono para cultivar un hongo bajo tierra.»
const Abono: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const ho = E("hongo");
  return (
    <>
      <Fondo nombre="nido" encuadre={enc} />
      <Huerto x={560} y={1090} s={0.9} t={suave(f, ho - 4, ho + 20, lineal)} />
      <Hormiga x={230} y={1080} s={0.8} fase={f * 0.4} hoja />
      <Cartel x={540} y={300} s={pop(f, E("abono"))} tam={56}>
        HOJAS = ABONO
      </Cartel>
      <TextoEscena x={540} y={480} tam={90 * pop(f, ho) + 1} color="#ffffff" giro={3}>
        + HONGO
      </TextoEscena>
    </>
  );
};

// 6. «Ese hongo es su comida: un huerto subterráneo que alimenta a millones de hormigas.»
const Comida: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const mi = E("millones");
  return (
    <>
      <Fondo nombre="nido" encuadre={enc} />
      <Huerto x={540} y={1090} s={0.9} />
      {Array.from({ length: 14 }).map((_, i) => (
        <Hormiga key={i} x={100 + (i % 7) * 150} y={1180 + Math.floor(i / 7) * 70} s={0.3 * pop(f, mi + i)} fase={f * 0.5 + i} voltear={i % 2 === 1} />
      ))}
      <Cartel x={540} y={290} s={pop(f, E("comida"))} fondo={ROJO} color="#ffffff" tam={56}>
        SU COMIDA
      </Cartel>
      <TextoEscena x={540} y={460} tam={90 * pop(f, mi) + 1} color="#ffffff" giro={-3}>
        MILLONES
      </TextoEscena>
    </>
  );
};

// 7. «Y llevan haciéndolo unos cincuenta millones de años.»
const Cincuenta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  const ci = E("cincuenta");
  return (
    <>
      <Fondo nombre="nido" encuadre={enc} desenfoque={7} />
      <Huerto x={540} y={1090} s={0.9} />
      <TextoEscena x={540} y={440} tam={120 * pop(f, ci) + 1} color="#f2d040" giro={-3}>
        50.000.000
      </TextoEscena>
      <TextoEscena x={540} y={590} tam={90 * pop(f, ci + 6) + 1} color="#ffffff" giro={3}>
        de años
      </TextoEscena>
      <Impacto x={540} y={440} t={(f - ci) / 8} tam={320} />
    </>
  );
};

// 8. «Los humanos empezamos a cultivar hace solo unos doce mil.»
const Humanos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.45, 0.92, 0.8);
  const e = escalaMuneco(p, 0.32);
  const dm = E("doce");
  return (
    <>
      <Fondo nombre="granja" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, dm) + 1} color={ROJO} giro={-3}>
        12.000 años
      </TextoEscena>
      <Muneco id="h8" x={p.x} y={p.y} escala={e} personaje={GRANJERO} luz={LUZ_DIA} pose={{ cara: f >= dm ? "susto" : "chulo", palo: { x: 120, y: -520 }, salto: f >= dm ? Math.max(0, 1 - (f - dm) / 6) : 0, mira: 0.3, parpadeo: 7 }} />
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano de la exploradora.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="selva" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="h9" x={540} y={880 + 312 * escala} escala={escala} personaje={EXPLORADORA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Sus huertos tienen plagas, como los nuestros: un hongo parásito que los ataca.»
const Plaga: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const pa = E("parásito");
  return (
    <>
      <Fondo nombre="nido" encuadre={enc} />
      <Huerto x={540} y={1090} s={0.95} plaga={suave(f, pa - 4, pa + 24, lineal)} />
      <Cartel x={540} y={290} s={pop(f, E("plagas"))} fondo={ROJO} color="#ffffff" tam={60}>
        ¡PLAGAS!
      </Cartel>
      <TextoEscena x={540} y={460} tam={80 * pop(f, pa) + 1} color="#e0b0ff" giro={3}>
        hongo parásito
      </TextoEscena>
    </>
  );
};

// 11. «Y las hormigas usan pesticidas.»
const Pesticidas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const pe = E("pesticidas");
  return (
    <>
      <Fondo nombre="nido" encuadre={enc} desenfoque={6} />
      <Hormiga x={480} y={1060} s={1.8} fase={f * 0.3} bacterias={suave(f, pe, pe + 10)} />
      <Cartel x={540} y={340} s={pop(f, pe)} tam={60} giro={3}>
        ¡PESTICIDAS!
      </Cartel>
      <Impacto x={540} y={340} t={(f - pe) / 8} tam={300} />
    </>
  );
};

// 12. «Llevan en el cuerpo unas bacterias que fabrican antibióticos y protegen el cultivo.»
const Bacterias: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.3, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const an = E("antibióticos");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Halo x={700} y={760} r={220 * suave(f, an - 4, an + 8) + 1} semilla={5} color="120,240,255" />
      <Hormiga x={700} y={880} s={1.2} fase={0} bacterias={1} voltear />
      <Cartel x={540} y={300} s={pop(f, E("bacterias"))} tam={54}>
        BACTERIAS
      </Cartel>
      <Cartel x={540} y={440} s={pop(f, an)} fondo={ROJO} color="#ffffff" tam={50} giro={3}>
        = ANTIBIÓTICOS
      </Cartel>
      <Muneco id="h12" x={p.x} y={p.y} escala={e} personaje={CIENTIFICO} luz={LUZ_INTERIOR} pose={{ cara: f >= an ? "susto" : "normal", manoB: { x: 160, y: -320 }, mira: 0.6, parpadeo: 5 }} />
    </>
  );
};

// 13. «Y cuando una reina funda un nido nuevo, se lleva en la boca un trocito del hongo.»
const Reina: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const re = E("reina");
  const bo = E("boca");
  return (
    <>
      <Fondo nombre="nido" encuadre={enc} desenfoque={5} />
      <Hormiga x={460} y={1060} s={1.7 * pop(f, re - 4)} fase={f * 0.3} reina hongo={f >= bo} />
      <svg style={{ position: "absolute", left: 400, top: 660, overflow: "visible" }} width={1} height={1}>
        <path d="M -70 0 L -50 -60 L -20 -20 L 0 -80 L 20 -20 L 50 -60 L 70 0 Z" fill="#f2d040" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" transform={`scale(${pop(f, re) + 0.001})`} />
      </svg>
      <Cartel x={540} y={300} s={pop(f, re)} tam={60}>
        LA REINA
      </Cartel>
      <Cartel x={700} y={480} s={pop(f, E("trocito"))} fondo={ROJO} color="#ffffff" tam={44} giro={4}>
        + SU HONGO
      </Cartel>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys142",
    fondos: ["selva", "nido", "granja", "laboratorio"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerSelva(false), empieza: null, entrada: "nada" },
      { C: Cortadoras, empieza: "Son las", entrada: "barrido" },
      { C: Fila, empieza: "Cortan", entrada: "barrido" },
      { C: NoComen, empieza: "Y lo curioso", entrada: "fundido" },
      { C: Abono, empieza: "Los mastican", entrada: "barrido" },
      { C: Comida, empieza: "Ese hongo", entrada: "barrido" },
      { C: Cincuenta, empieza: "Y llevan", entrada: "barrido" },
      { C: Humanos, empieza: "Los humanos", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Plaga, empieza: "Sus huertos", entrada: "barrido" },
      { C: Pesticidas, empieza: "Y las hormigas", entrada: "barrido" },
      { C: Bacterias, empieza: "Llevan en", entrada: "barrido" },
      { C: Reina, empieza: "Y cuando", entrada: "barrido" },
      { C: hacerSelva(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "cortadoras" },
      { archivo: "paso_1.wav", en: "cargan" },
      { archivo: "golpe.wav", en: "comen" },
      { archivo: "pop.wav", en: "hongo" },
      { archivo: "ding.wav", en: "comida" },
      { archivo: "impacto.wav", en: "cincuenta" },
      { archivo: "golpe.wav", en: "doce" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "tok.wav", en: "parásito" },
      { archivo: "impacto.wav", en: "pesticidas" },
      { archivo: "ding.wav", en: "antibióticos" },
      { archivo: "pop.wav", en: "reina" },
    ],
  },
  EXPLORADORA,
  { bucle: "la próxima" },
);
