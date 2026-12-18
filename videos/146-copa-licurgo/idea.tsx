// Short 146 · La copa de Licurgo (s. IV, Museo Británico): nanopartículas de oro y plata que cambian el color del vidrio.
// Fuentes: British Museum; Smithsonian Magazine; University of Illinois ECE (Gang Logan Liu); Live Science.
// Fondos: museo, bosque, taller, laboratorio. GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, interpolateColors, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const VISITANTE: Personaje = { ropa: "#3a7a5a", ropaOscura: "#2a5e44", botones: "#ffffff", sombrero: "ninguno", pelo: "#8a4a1a", moño: true, vestido: "#2a3a5a", zapatos: "#2a2a2a" };
const REY: Personaje = { ropa: "#7a3a8a", ropaOscura: "#5e2a6e", botones: "#f2d040", sombrero: "ninguno", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#6a4a2a", fijo: true };
const VIDRIERO: Personaje = { ropa: "#c8b090", ropaOscura: "#a89070", botones: null, delantal: "#7a5a3a", sombrero: "ninguno", pelo: "#2a1a10", zapatos: "#6a4a2a", fijo: true };
const CIENTIFICA: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#3a7ab8", sombrero: "ninguno", pelo: "#3a2a1a", moño: true, vestido: "#2a3a5a", zapatos: "#2a2a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const JADE = "#5aa878";
const SANGRE = "#c8202a";
const ORO = "#e8b840";
const PLATA = "#d8dce4";

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** La copa: vaso con figura de vid; `color` del cristal, `brillo` 0..1 de luz interior, `liquido` 0..1 de llenado. */
const Copa: React.FC<{ x: number; y: number; s: number; color?: string; brillo?: number; liquido?: number; colorLiquido?: string }> = ({ x, y, s, color = JADE, brillo = 0, liquido = 0, colorLiquido = "#f2a040" }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <defs>
      <clipPath id="vaso">
        <path d="M -150 -220 L 150 -220 Q 160 40 90 120 L -90 120 Q -160 40 -150 -220 Z" />
      </clipPath>
    </defs>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      {brillo > 0 && <circle cx={0} cy={-40} r={200} fill={`rgba(255,120,80,${0.35 * brillo})`} stroke="none" />}
      <path d="M -150 -220 L 150 -220 Q 160 40 90 120 L -90 120 Q -160 40 -150 -220 Z" fill={color} />
      {liquido > 0 && (
        <g clipPath="url(#vaso)">
          <rect x={-170} y={120 - 340 * liquido} width={340} height={340} fill={colorLiquido} opacity={0.55} stroke="none" />
        </g>
      )}
      <path d="M -90 -140 Q -40 -190 0 -140 Q 40 -90 90 -140 M -110 -40 Q -50 -90 0 -40 Q 50 10 110 -40 M -60 40 Q 0 0 60 40" fill="none" stroke="rgba(20,16,24,0.55)" strokeWidth={10} />
      <circle cx={-50} cy={-150} r={16} fill="rgba(20,16,24,0.45)" stroke="none" />
      <circle cx={60} cy={-20} r={16} fill="rgba(20,16,24,0.45)" stroke="none" />
      <path d="M -120 -200 Q -130 -60 -90 60" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={12} />
      <rect x={-30} y={120} width={60} height={60} fill="#c8b070" />
      <path d="M -110 180 L 110 180 L 90 210 L -90 210 Z" fill="#c8b070" />
    </g>
  </svg>
);

/** Pedestal de museo. */
const Pedestal: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8}>
      <rect x={-130} y={0} width={260} height={420} fill="#e8e2d6" />
      <rect x={-160} y={-20} width={320} height={40} fill="#f6f2ea" />
    </g>
  </svg>
);

/** Ramas de vid que se enroscan (t 0..1). */
const Vid: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const largo = 1400;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${-200 + i * 40} 0 Q ${-120 + i * 30} ${-120 - i * 40} 0 ${-160 - i * 60} Q ${140 - i * 20} ${-220 - i * 50} ${60 - i * 30} ${-300 - i * 40} Q ${-80 + i * 20} ${-380 - i * 30} ${-20 + i * 10} ${-480 - i * 20}`} fill="none" stroke="#3a7a2a" strokeWidth={22} strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - t)} />
      ))}
      {t > 0.6 && [[-140, -120], [80, -210], [-40, -400], [70, -330]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={36} ry={26} fill="#5aa848" stroke={TINTA} strokeWidth={5} />)}
    </svg>
  );
};

/** Vista de microscopio: círculo con nanopartículas de oro y plata; `vibra` las hace temblar. */
const Micro: React.FC<{ x: number; y: number; s: number; vibra?: number; luz?: number }> = ({ x, y, s, vibra = 0, luz = 0 }) => {
  const f = useCurrentFrame();
  const pts = Array.from({ length: 28 }).map((_, i) => [Math.cos(i * 2.4) * (40 + (i * 37) % 200), Math.sin(i * 2.4) * (40 + (i * 37) % 200), i % 3 === 0 ? ORO : PLATA] as const);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <defs>
        <clipPath id="lente">
          <circle r={280} />
        </clipPath>
      </defs>
      <g transform={`scale(${s + 0.001})`}>
        <circle r={290} fill={interpolateColors(luz, [0, 1], ["#2a4a3a", "#8a2a2a"])} stroke={TINTA} strokeWidth={14} />
        <g clipPath="url(#lente)">
          {luz > 0 && <path d={`M -400 -300 L 400 300`} stroke={`rgba(255,250,200,${0.6 * luz})`} strokeWidth={80} />}
          {pts.map(([a, b, c], i) => (
            <circle key={i} cx={a + Math.sin(f * 1.3 + i) * 6 * vibra} cy={b + Math.cos(f * 1.1 + i) * 6 * vibra} r={18} fill={c} stroke={TINTA} strokeWidth={5} />
          ))}
        </g>
      </g>
    </svg>
  );
};

/** Placa con miles de copitas (rejilla de pocillos). */
const Placa: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => {
  const n = 12;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${s + 0.001})`}>
        <rect x={-320} y={-320} width={640} height={640} rx={30} fill="#e8eef4" stroke={TINTA} strokeWidth={10} />
        {Array.from({ length: n * n }).map((_, i) => {
          const cx = -290 + (i % n) * 52 + 26;
          const cy = -290 + Math.floor(i / n) * 52 + 26;
          const on = (i * 7) % 144 < t * 144;
          return <circle key={i} cx={cx} cy={cy} r={18} fill={on ? ((i * 13) % 5 === 0 ? SANGRE : JADE) : "#c8d2dc"} stroke={TINTA} strokeWidth={3} />;
        })}
      </g>
    </svg>
  );
};

const SA = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 15. Gancho y bucle: la visitante junto a la copa en el museo.
const hacerMuseo = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(SA.u - 0.1, SA.v, SA.d);
    const e = escalaMuneco(p, 0.32);
    return (
      <>
        <Fondo nombre="museo" encuadre={enc} />
        <Pedestal x={p.x + 330} y={p.y - 330} s={0.8} />
        <Copa x={p.x + 330} y={p.y - 510} s={0.62} />
        <Muneco id="c1" x={p.x} y={p.y} escala={e} personaje={VISITANTE} luz={LUZ_INTERIOR} pose={{ cara: "chulo", manoB: { x: 160, y: -330 }, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Está en el Museo Británico: es la copa de Licurgo.»
const Museo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={6} />
      <Cartel x={540} y={280} s={pop(f, E("Museo"))} tam={52}>
        MUSEO BRITÁNICO
      </Cartel>
      <Copa x={540} y={760} s={1.3 * pop(f, 0)} />
      <Cartel x={540} y={1120} s={pop(f, E("copa"))} fondo={ROJO} color="#ffffff" tam={52} giro={3}>
        COPA DE LICURGO
      </Cartel>
    </>
  );
};

// 3. «Muestra al rey Licurgo atrapado por ramas de vid, castigado por un dios.»
const Rey: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.5, 0.92, 0.8);
  const e = escalaMuneco(p, 0.32);
  const at = E("atrapado");
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <Cartel x={540} y={280} s={pop(f, E("rey"))} fondo="#7a3a8a" color="#ffffff" tam={56}>
        REY LICURGO
      </Cartel>
      <Muneco id="c3" x={p.x} y={p.y} escala={e} personaje={REY} luz={LUZ_ATARDECER} pose={{ cara: f >= at ? "susto" : "enfadado", manoA: { x: -170, y: -380 }, manoB: { x: 170, y: -380 }, gota: suave(f, at, at + 20), parpadeo: 7 }} />
      <Vid x={p.x + 230} y={p.y} t={suave(f, at - 4, E("vid") + 20, lineal)} />
      <Cartel x={540} y={1110} s={pop(f, E("dios"))} tam={46} giro={3}>
        CASTIGO DIVINO
      </Cartel>
    </>
  );
};

// 4. «Con la luz de frente, el cristal es verde jade.»
const Verde: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const ve = E("verde");
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={7} />
      <Halo x={540} y={720} r={380} semilla={3} color="200,255,210" />
      <Copa x={540} y={760} s={1.4} color={JADE} />
      <Cartel x={540} y={280} s={pop(f, ve)} fondo={JADE} color="#ffffff" tam={60}>
        VERDE JADE
      </Cartel>
    </>
  );
};

// 5. «Pero si la iluminas desde dentro, se vuelve rojo sangre.»
const Rojo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const il = E("iluminas");
  const ro = E("rojo");
  const k = suave(f, il, ro + 6);
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={9} bloom={0.8} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(10,6,16,${0.45 * k})` }} />
      <Copa x={540} y={760} s={1.4} color={interpolateColors(k, [0, 1], [JADE, SANGRE])} brillo={k} />
      <Cartel x={540} y={280} s={pop(f, ro)} fondo={SANGRE} color="#ffffff" tam={60}>
        ROJO SANGRE
      </Cartel>
      <Impacto x={540} y={720} t={(f - ro) / 8} tam={320} />
    </>
  );
};

// 6. «Durante siglos, nadie supo explicar ese cambio.»
const Siglos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.4, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const ex = E("explicar");
  return (
    <>
      <Fondo nombre="taller" encuadre={enc} />
      <Copa x={p.x + 300} y={p.y - 420} s={0.55} color={f % 30 < 15 ? JADE : SANGRE} />
      <TextoEscena x={540} y={300} tam={150 * pop(f, ex) + 1} color="#ffffff" giro={-3}>
        ¿?
      </TextoEscena>
      <Muneco id="c6" x={p.x} y={p.y} escala={e} personaje={VIDRIERO} luz={LUZ_ATARDECER} pose={{ cara: "triste", manoA: { x: -170, y: -330 }, manoB: { x: 170, y: -330 }, mira: 0.5, parpadeo: 10 }} />
    </>
  );
};

// 7. «En 1990, unos científicos miraron trocitos al microscopio.»
const Analisis: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.38, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <TextoEscena x={540} y={290} tam={130 * pop(f, E("noventa")) + 1} color="#f2d040" giro={-3}>
        1990
      </TextoEscena>
      <Cartel x={760} y={560} s={pop(f, E("microscopio"))} tam={44} giro={4}>
        MICROSCOPIO
      </Cartel>
      <Muneco id="c7" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: "normal", manoB: { x: 160, y: -360 }, mira: 0.6, parpadeo: 13 }} />
    </>
  );
};

// 8. «Dentro había partículas de oro y plata de unos cincuenta nanómetros.»
const Particulas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("cincuenta");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={9} />
      <Micro x={540} y={700} s={1.25 * pop(f, 0)} />
      <Cartel x={540} y={280} s={pop(f, E("oro"))} fondo={ORO} tam={54}>
        ORO + PLATA
      </Cartel>
      <TextoEscena x={540} y={1130} tam={110 * pop(f, ci) + 1} color={ROJO} giro={3}>
        50 nanómetros
      </TextoEscena>
    </>
  );
};

// 9. «Son miles de veces más pequeñas que un grano de sal.»
const Sal: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const sa = E("sal");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={9} />
      <div style={{ position: "absolute", left: 300, top: 520, width: 480, height: 480, background: "#f8f8f8", border: `10px solid ${TINTA}`, borderRadius: 30, transform: `rotate(12deg) scale(${pop(f, sa) + 0.001})` }} />
      <div style={{ position: "absolute", left: 535, top: 755, width: 8, height: 8, background: ORO, borderRadius: 4, boxShadow: `0 0 0 3px ${TINTA}` }} />
      <TextoEscena x={540} y={300} tam={100 * pop(f, E("miles")) + 1} color="#ffffff" giro={-3}>
        miles de veces
      </TextoEscena>
      <Cartel x={540} y={1130} s={pop(f, sa)} tam={50} giro={3}>
        GRANO DE SAL
      </Cartel>
    </>
  );
};

// 10. «Cuando la luz las toca, sus electrones vibran y cambian el color.»
const Vibran: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const lu = E("luz", 1);
  const vi = E("vibran");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={9} />
      <Micro x={540} y={700} s={1.25} vibra={suave(f, vi - 4, vi + 6)} luz={suave(f, lu, E("color") + 6)} />
      <Cartel x={540} y={280} s={pop(f, E("electrones"))} tam={54}>
        ELECTRONES
      </Cartel>
      <Cartel x={540} y={1120} s={pop(f, vi)} fondo={ROJO} color="#ffffff" tam={54} giro={3}>
        ¡VIBRAN!
      </Cartel>
    </>
  );
};

// 11. «Pero esto es de lo que nadie habla...»
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie", 1);
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="c11" x={540} y={880 + 312 * escala} escala={escala} personaje={VISITANTE} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 12. «Si llenas la copa con un líquido, el color vuelve a cambiar.»
const Liquido: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ll = E("llenas");
  const ca = E("cambiar");
  const k = suave(f, ca - 6, ca + 10);
  return (
    <>
      <Fondo nombre="museo" encuadre={enc} desenfoque={9} />
      <Copa x={540} y={760} s={1.4} color={interpolateColors(k, [0, 1], [SANGRE, "#e8782a"])} brillo={1} liquido={suave(f, ll, ll + 30) * 0.8} colorLiquido="#f2d040" />
      <Cartel x={540} y={280} s={pop(f, E("líquido"))} tam={54}>
        + LÍQUIDO
      </Cartel>
      <Cartel x={540} y={1130} s={pop(f, ca)} fondo={ROJO} color="#ffffff" tam={50} giro={3}>
        ¡OTRO COLOR!
      </Cartel>
    </>
  );
};

// 13. «Inspirados por ella, en la Universidad de Illinois crearon un sensor con miles de millones de copitas.»
const Sensor: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const pro = useProyeccion(enc);
  const p = pro(0.28, 0.92, 0.8);
  const e = escalaMuneco(p, 0.28);
  const co = E("copitas");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Cartel x={540} y={280} s={pop(f, E("Universidad"))} tam={46}>
        UNIVERSIDAD DE ILLINOIS
      </Cartel>
      <Placa x={680} y={700} s={0.62 * pop(f, E("sensor"))} t={suave(f, co - 10, dur, lineal)} />
      <Muneco id="c13" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoB: { x: 170, y: -340 }, mira: 0.7, parpadeo: 9 }} />
    </>
  );
};

// 14. «Detecta sustancias al menos cien veces mejor que métodos parecidos.»
const Cien: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("cien");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <Placa x={540} y={820} s={0.7} t={1} />
      <TextoEscena x={540} y={330} tam={200 * pop(f, ci) + 1} color={ROJO} giro={-3}>
        ×100
      </TextoEscena>
      <Impacto x={540} y={330} t={(f - ci) / 8} tam={340} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys146",
    fondos: ["museo", "bosque", "taller", "laboratorio"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerMuseo(false), empieza: null, entrada: "nada" },
      { C: Museo, empieza: "Está en", entrada: "barrido" },
      { C: Rey, empieza: "Muestra", entrada: "barrido" },
      { C: Verde, empieza: "Con la luz", entrada: "barrido" },
      { C: Rojo, empieza: "Pero si", entrada: "fundido" },
      { C: Siglos, empieza: "Durante", entrada: "barrido" },
      { C: Analisis, empieza: "En mil", entrada: "barrido" },
      { C: Particulas, empieza: "Dentro había", entrada: "fundido" },
      { C: Sal, empieza: "Son miles", entrada: "barrido" },
      { C: Vibran, empieza: "Cuando", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Liquido, empieza: "Si llenas", entrada: "barrido" },
      { C: Sensor, empieza: "Inspirados", entrada: "barrido" },
      { C: Cien, empieza: "Detecta", entrada: "fundido" },
      { C: hacerMuseo(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "Museo" },
      { archivo: "pop.wav", en: "atrapado" },
      { archivo: "ding.wav", en: "verde" },
      { archivo: "impacto.wav", en: "rojo" },
      { archivo: "golpe.wav", en: "noventa" },
      { archivo: "pop.wav", en: "oro" },
      { archivo: "pop.wav", en: "sal" },
      { archivo: "whoosh.wav", en: "vibran" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "cambiar" },
      { archivo: "ding.wav", en: "copitas" },
      { archivo: "impacto.wav", en: "cien" },
    ],
  },
  VISITANTE,
  { bucle: "la próxima" },
);
