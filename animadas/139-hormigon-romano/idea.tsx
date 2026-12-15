// Short 139 · El hormigón romano que se cura solo (Seymour, Masic et al., Science Advances 2023; MIT News).
// Fondos: panteon (exterior), cupula (interior), puerto (puerto romano), laboratorio. GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ROMANO: Personaje = { ropa: "#efe6d2", ropaOscura: "#d6cbb2", botones: null, bufanda: "#b8322a", sombrero: "ninguno", pelo: "#3a2a1a", zapatos: "#7a5a3a", fijo: true };
const CIENTIFICA: Personaje = { ropa: "#f4f6f8", ropaOscura: "#d8dde2", botones: "#8aa0b8", sombrero: "ninguno", pelo: "#5a3a2a", moño: true, zapatos: "#2a2a2a", fijo: true };
const OBRERO: Personaje = { ropa: "#3a5a8a", ropaOscura: "#2e4a72", botones: "#d0d0d0", delantal: "#f28c28", sombrero: "gorra", colorSombrero: "#f2c230", pelo: "#3a2a1a", zapatos: "#2a1a10", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

const PA = { u: 0.5, v: 0.93, d: 0.67 };
const PU = { u: 0.42, v: 0.93, d: 0.82 };
const LA = { u: 0.5, v: 0.93, d: 0.86 };

/** Paleta de albañil en la mano. */
const PALETA = (
  <g stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
    <rect x={-8} y={-10} width={16} height={60} rx={6} fill="#7a5a3a" />
    <path d="M -40 -10 L 40 -10 L 0 -90 Z" fill="#b8bcc4" />
  </g>
);

/** Bloque de hormigón con bolitas de cal, grieta, agua y relleno. */
const Bloque: React.FC<{ x: number; y: number; s: number; grieta?: number; agua?: number; sella?: number; brillo?: number }> = ({ x, y, s, grieta = 0, agua = 0, sella = 0, brillo = 0 }) => {
  const f = useCurrentFrame();
  const bolitas = [[-150, -90], [-60, 40], [40, -120], [120, 60], [-120, 110], [160, -40], [10, 130], [-20, -30]];
  const largo = 360 * grieta;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeLinejoin="round">
        <rect x={-220} y={-200} width={440} height={400} rx={20} fill="#a8a294" strokeWidth={10} />
        {[[-180, -150, 14], [90, 150, 10], [170, 120, 12], [-90, 160, 9], [60, -40, 8]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#8a8478" strokeWidth={0} />)}
        {bolitas.map(([a, b], i) => (
          <circle key={i} cx={a} cy={b} r={22 + brillo * 6 * Math.sin(f * 0.3 + i)} fill="#ffffff" strokeWidth={5} />
        ))}
        {grieta > 0 && (
          <path d="M 0 -200 L -20 -120 L 25 -50 L -15 30 L 20 110 L 0 200" fill="none" stroke={sella > 0 ? "#f4f0e4" : TINTA} strokeWidth={sella > 0 ? 18 * sella + 10 * (1 - sella) : 10} strokeDasharray={`${largo * 1.4} 2000`} />
        )}
        {agua > 0 &&
          [0, 1, 2].map((i) => {
            const t = ((f * 0.04 + i / 3) % 1) * agua;
            return <path key={i} d={`M ${-4 + i * 6} ${-260 + t * 300} q 14 22 0 34 q -14 -12 0 -34`} fill="#4aa8e8" strokeWidth={4} opacity={agua} />;
          })}
      </g>
    </svg>
  );
};

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

// 1 y 16. Gancho y bucle: el albañil romano delante del Panteón.
const hacerPanteon = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(PA.u, PA.v, PA.d);
    const e = escalaMuneco(p, 0.34);
    return (
      <>
        <Fondo nombre="panteon" encuadre={enc} />
        <Muneco id="r1" x={p.x} y={p.y} escala={e} personaje={ROMANO} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 120, y: -330 }, enMano: PALETA, mira: 0.4, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «El Panteón de Roma tiene casi dos mil años, y su cúpula sigue en pie.»
const Panteon: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45 - suave(g, 0, dur, lineal) * 0.08, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.15 });
  return (
    <>
      <Fondo nombre="panteon" encuadre={enc} />
      <Cartel x={540} y={330} s={pop(f, E("Panteón"))} tam={60}>
        PANTEÓN · Roma
      </Cartel>
      <TextoEscena x={540} y={520} tam={130 * pop(f, E("dos")) + 1} color="#f2d040" giro={-3}>
        ~2.000 años
      </TextoEscena>
      <Cartel x={540} y={720} s={pop(f, E("pie"))} fondo="#7ad85a" tam={52} giro={3}>
        ¡sigue en pie!
      </Cartel>
    </>
  );
};

// 3. «Es la mayor cúpula de hormigón sin armar del mundo.»
const Cupula: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.35, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.15 });
  const ma = E("mayor");
  return (
    <>
      <Fondo nombre="cupula" encuadre={enc} bloom={0.9} />
      <Halo x={540} y={330} r={200 * suave(f, ma - 4, ma + 8) + 1} semilla={5} />
      <Cartel x={540} y={720} s={pop(f, ma)} fondo={ROJO} color="#ffffff" tam={60} giro={-3}>
        LA MAYOR DEL MUNDO
      </Cartel>
      <TextoEscena x={540} y={890} tam={66 * pop(f, E("armar")) + 1} color="#ffffff" giro={3}>
        hormigón sin armar
      </TextoEscena>
    </>
  );
};

// 4. «Y nuestro hormigón, a veces, se agrieta en pocas décadas.»
const Nuestro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const ag = E("agrieta");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Bloque x={540} y={500} s={0.8 * pop(f, E("nuestro"))} grieta={suave(f, ag, ag + 12, lineal)} />
      <TextoEscena x={540} y={250} tam={80 * pop(f, E("décadas")) + 1} color={ROJO} giro={-3}>
        ¡pocas décadas!
      </TextoEscena>
      <Muneco id="r4" x={p.x + 190} y={p.y} escala={e} personaje={OBRERO} luz={LUZ_INTERIOR} pose={{ cara: f >= ag ? "susto" : "normal", gota: suave(f, ag, ag + 12), mira: -0.6, parpadeo: 7 }} />
    </>
  );
};

// 5. «Los romanos lo usaban hasta en puertos, bajo el mar.»
const Puerto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u, PU.v, PU.d);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("puertos"))} tam={58} giro={-3}>
        PUERTOS
      </Cartel>
      <TextoEscena x={540} y={470} tam={90 * pop(f, E("mar")) + 1} color="#7ad0ff" giro={3}>
        ¡bajo el mar!
      </TextoEscena>
      <Muneco id="r5" x={p.x} y={p.y} escala={e} personaje={ROMANO} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 170, y: -330 }, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 6. «Y algunos de esos puertos siguen ahí, dos mil años después.»
const Siguen: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.55, y: 0.65, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  const si = E("siguen");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={120 * pop(f, si) + 1} color="#f2d040" giro={-3}>
        2.000 años
      </TextoEscena>
      <Cartel x={540} y={510} s={pop(f, E("después"))} fondo="#7ad85a" tam={52} giro={3}>
        y siguen ahí
      </Cartel>
      <Impacto x={540} y={330} t={(f - si) / 8} tam={260} />
    </>
  );
};

// 7. «Durante siglos, nadie entendía por qué duraba tanto.»
const Siglos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PA.u, PA.v, PA.d);
  const e = escalaMuneco(p, 0.3);
  const en = E("entendía");
  return (
    <>
      <Fondo nombre="panteon" encuadre={enc} />
      <TextoEscena x={540} y={420} tam={260 * pop(f, en) + 1} color={ROJO} giro={-8}>
        ?
      </TextoEscena>
      <Muneco id="r7a" x={p.x - 200} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: "normal", manoA: { x: -150, y: -360 }, mira: 0.5, parpadeo: 8 }} />
      <Muneco id="r7b" x={p.x + 200} y={p.y} escala={e} personaje={OBRERO} luz={LUZ_DIA} pose={{ cara: f >= en ? "susto" : "normal", manoA: { x: -60, y: -330 }, mira: -0.5, parpadeo: 3 }} />
    </>
  );
};

// 8. «En su interior había unas bolitas blancas de cal, de pocos milímetros.»
const Bolitas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const bo = E("bolitas");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <Bloque x={540} y={640} s={1.25 * pop(f, E("interior"))} brillo={suave(f, bo, bo + 6)} />
      <Cartel x={540} y={250} s={pop(f, E("cal"))} tam={58} giro={-3}>
        bolitas de CAL
      </Cartel>
      <TextoEscena x={540} y={1060} tam={70 * pop(f, E("milímetros")) + 1} color="#f2d040" giro={3}>
        pocos milímetros
      </TextoEscena>
    </>
  );
};

// 9. «Los expertos creían que eran un fallo de la mezcla.»
const Fallo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const fa = E("fallo");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Bloque x={400} y={520} s={0.6} />
      <Cartel x={720} y={330} s={pop(f, fa)} fondo={ROJO} color="#ffffff" tam={60} giro={4}>
        ¿FALLO?
      </Cartel>
      <Muneco id="r9" x={p.x + 220} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: "enfadado", manoA: { x: -180, y: -380 }, mira: -0.6, parpadeo: 6 }} />
    </>
  );
};

// 10. «Pero esto es de lo que nadie habla...» Primer plano del romano.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie", 1);
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="panteon" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="r10" x={540} y={880 + 312 * escala} escala={escala} personaje={ROMANO} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 11. «En 2023, un equipo del MIT descubrió que esas bolitas eran el secreto.»
const Mit: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const se = E("secreto");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={280} tam={120 * pop(f, E("veintitrés")) + 1} color="#f2d040" giro={-3}>
        2023
      </TextoEscena>
      <Cartel x={540} y={450} s={pop(f, E("equipo"))} tam={54} giro={3}>
        MIT · EE. UU.
      </Cartel>
      <Cartel x={540} y={620} s={pop(f, se)} fondo={ROJO} color="#ffffff" tam={62} giro={-3}>
        ¡EL SECRETO!
      </Cartel>
      <Halo x={540} y={620} r={220 * suave(f, se, se + 10) + 1} semilla={7} />
      <Muneco id="r11" x={p.x - 200} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: f >= se ? "feliz" : "chulo", salto: f >= se ? Math.max(0, 1 - (f - se) / 6) : 0, manoB: { x: 160, y: -380 }, mira: 0.4, parpadeo: 9 }} />
    </>
  );
};

// 12. «Los romanos mezclaban cal viva en caliente, y quedaban trocitos de cal dentro.»
const Mezcla: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PA.u, PA.v, PA.d);
  const e = escalaMuneco(p, 0.3);
  const ca = E("caliente");
  return (
    <>
      <Fondo nombre="panteon" encuadre={enc} />
      <Cartel x={540} y={300} s={pop(f, E("viva"))} tam={58} giro={-3}>
        CAL VIVA
      </Cartel>
      <TextoEscena x={540} y={470} tam={90 * pop(f, ca) + 1} color={ROJO} giro={3}>
        + ¡CALOR!
      </TextoEscena>
      <Halo x={540} y={470} r={200 * suave(f, ca, ca + 10) + 1} semilla={2} color="255,140,60" />
      <Bloque x={780} y={900} s={0.45 * pop(f, E("trocitos"))} brillo={1} />
      <Muneco id="r12" x={p.x - 90} y={p.y} escala={e} personaje={ROMANO} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 120, y: -330 }, enMano: PALETA, mira: 0.5, parpadeo: 7 }} />
    </>
  );
};

// 13. «Cuando se abre una grieta, entra el agua y disuelve esa cal.»
const Grieta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const ab = E("abre");
  const ag = E("agua");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <Bloque x={540} y={640} s={1.25} grieta={suave(f, ab, ab + 12, lineal)} agua={suave(f, ag, ag + 8)} brillo={suave(f, E("disuelve"), E("disuelve") + 6)} />
      <TextoEscena x={540} y={250} tam={80 * pop(f, ag) + 1} color="#7ad0ff" giro={-3}>
        + agua
      </TextoEscena>
    </>
  );
};

// 14. «Y la cal se convierte en roca nueva, que sella la grieta.»
const Sella: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const se = E("sella");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <Bloque x={540} y={640} s={1.25} grieta={1} sella={suave(f, E("roca"), se + 10, lineal)} />
      <Cartel x={540} y={250} s={pop(f, E("roca"))} tam={58} giro={3}>
        ROCA NUEVA
      </Cartel>
      <Impacto x={540} y={640} t={(f - se) / 8} tam={320} color="#bff5a8" />
      <TextoEscena x={540} y={1060} tam={80 * pop(f, se) + 1} color="#7ad85a" giro={-3}>
        ¡sellada!
      </TextoEscena>
    </>
  );
};

// 15. «En el laboratorio, las grietas se cerraron solas en dos semanas.»
const Semanas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const sm = E("semanas");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={300} tam={120 * pop(f, sm) + 1} color={ROJO} giro={-3}>
        2 semanas
      </TextoEscena>
      <Bloque x={760} y={680} s={0.5} grieta={1} sella={suave(f, E("cerraron"), E("cerraron") + 15, lineal)} />
      <Muneco id="r15" x={p.x - 200} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: f >= sm ? "feliz" : "chulo", manoB: { x: 170, y: -330 }, mira: 0.5, parpadeo: 5 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys139",
    fondos: ["panteon", "cupula", "puerto", "laboratorio"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerPanteon(false), empieza: null, entrada: "nada" },
      { C: Panteon, empieza: "El Panteón", entrada: "barrido" },
      { C: Cupula, empieza: "Es la mayor", entrada: "barrido" },
      { C: Nuestro, empieza: "Y nuestro", entrada: "barrido" },
      { C: Puerto, empieza: "Los romanos lo", entrada: "barrido" },
      { C: Siguen, empieza: "Y algunos", entrada: "fundido" },
      { C: Siglos, empieza: "Durante", entrada: "barrido" },
      { C: Bolitas, empieza: "En su interior", entrada: "barrido" },
      { C: Fallo, empieza: "Los expertos", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Mit, empieza: "En dos mil", entrada: "barrido" },
      { C: Mezcla, empieza: "Los romanos mezclaban", entrada: "barrido" },
      { C: Grieta, empieza: "Cuando", entrada: "barrido" },
      { C: Sella, empieza: "Y la cal", entrada: "fundido" },
      { C: Semanas, empieza: "En el laboratorio", entrada: "barrido" },
      { C: hacerPanteon(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Panteón" },
      { archivo: "impacto.wav", en: "mayor" },
      { archivo: "golpe.wav", en: "agrieta" },
      { archivo: "chapuzon.wav", en: "mar", vol: 0.6 },
      { archivo: "ding.wav", en: "siguen" },
      { archivo: "pop.wav", en: "bolitas" },
      { archivo: "golpe.wav", en: "fallo" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "ding.wav", en: "secreto" },
      { archivo: "impacto.wav", en: "caliente" },
      { archivo: "golpe.wav", en: "abre" },
      { archivo: "chapuzon.wav", en: "agua", vol: 0.5 },
      { archivo: "pop.wav", en: "sella" },
      { archivo: "aplausos.wav", en: "semanas", vol: 0.5, corta: 45 },
    ],
  },
  ROMANO,
  { bucle: "la próxima" },
);
