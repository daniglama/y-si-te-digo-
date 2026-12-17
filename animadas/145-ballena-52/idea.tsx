// Short 145 · La ballena de 52 hercios: un canto único captado por los hidrófonos de la Marina de EE. UU. (1989).
// Fuentes: Watkins et al., Deep-Sea Research I 51 (2004); WHOI (Oceanus); NOAA PMEL; Smithsonian Magazine.
// Fondos: costa, estacion, oceano, laboratorio. GANCHO → SPIKE → PUENTE → BUCLE.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Copos, Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_INTERIOR, LUZ_NOCHE, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const MIRON: Personaje = { ropa: "#e8a23a", ropaOscura: "#c4842a", botones: "#2a2a2a", sombrero: "gorro", colorSombrero: "#3a5a8a", pelo: "#6a3a1a", zapatos: "#2a2a2a" };
const OPERADOR: Personaje = { ropa: "#1e2e5a", ropaOscura: "#141f40", botones: "#e8c860", sombrero: "gorra", colorSombrero: "#1e2e5a", pelo: "#3a2a1a", zapatos: "#1a1a1a", fijo: true };
const WATKINS: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d2d6dc", botones: "#3a7ab8", sombrero: "ninguno", pelo: "#d8d8d8", bigote: "#d8d8d8", zapatos: "#2a2a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));
const AZUL = "#4a7ab8";

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Ballena de perfil que nada (cola que sube y baja). `misterio` la pinta como silueta oscura. */
const Ballena: React.FC<{ x: number; y: number; s: number; color?: string; voltear?: boolean; misterio?: boolean }> = ({ x, y, s, color = AZUL, voltear, misterio }) => {
  const f = useCurrentFrame();
  const cola = Math.sin(f * 0.15) * 14;
  const c = misterio ? "#1a2a3a" : color;
  return (
    <svg style={{ position: "absolute", left: x, top: y + Math.sin(f * 0.07) * 8, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${(voltear ? -1 : 1) * (s + 0.001)} ${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <g transform={`rotate(${cola} -230 0)`}>
          <path d="M -230 0 L -330 -70 Q -300 0 -330 70 Z" fill={c} />
        </g>
        <path d="M 260 10 Q 250 -90 120 -100 Q -100 -110 -240 -10 Q -100 80 120 70 Q 240 70 260 10 Z" fill={c} />
        <path d="M 250 30 Q 120 80 -60 50" fill="none" strokeWidth={5} />
        {!misterio && <path d="M 240 30 Q 140 66 -40 46 Q 120 90 240 30 Z" fill="#cfe0ee" strokeWidth={5} />}
        <path d="M 40 50 L -20 110 L 60 70 Z" fill={c} />
        {!misterio && <circle cx={170} cy={-20} r={10} fill={TINTA} />}
        {misterio && <text x={0} y={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={110} fill="#ffffff" stroke="none">?</text>}
      </g>
    </svg>
  );
};

/** Onda sonora: `ciclos` = lo aguda que es. */
const Onda: React.FC<{ x: number; y: number; ancho: number; ciclos: number; t?: number; color?: string; alto?: number }> = ({ x, y, ancho, ciclos, t = 1, color = "#7cf0ff", alto = 50 }) => {
  const f = useCurrentFrame();
  const n = Math.max(2, Math.floor(160 * t));
  const pts = Array.from({ length: n }).map((_, i) => `${(i / 159) * ancho},${Math.sin((i / 159) * ciclos * Math.PI * 2 - f * 0.3) * alto}`);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <polyline points={pts.join(" ")} fill="none" stroke={TINTA} strokeWidth={20} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={10} strokeLinejoin="round" />
    </svg>
  );
};

/** Hidrófono en el fondo del mar. */
const Hidrofono: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8}>
      <path d="M 0 0 L 0 -160" strokeWidth={10} />
      <rect x={-50} y={-260} width={100} height={110} rx={40} fill="#f2d040" />
      <path d="M -90 0 L 90 0" strokeWidth={14} />
    </g>
  </svg>
);

/** Submarino de perfil (silueta). */
const Submarino: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d="M -260 0 Q -260 -60 -160 -60 L 200 -60 Q 280 -60 280 0 Q 280 60 200 60 L -160 60 Q -260 60 -260 0 Z" fill="#3a4450" />
      <rect x={-40} y={-130} width={110} height={74} rx={10} fill="#3a4450" />
      <path d="M 20 -130 L 20 -180 L 50 -180" fill="none" />
    </g>
  </svg>
);

/** Flecha dibujada. */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; color?: string }> = ({ x, y, largo, giro, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

/** Mapa simple de la costa del Pacífico norte, con la ruta California → Alaska. */
const Mapa: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const ruta: [number, number][] = [[560, 640], [520, 520], [470, 400], [400, 290], [300, 210], [190, 170]];
  const k = t * (ruta.length - 1);
  const i = Math.min(ruta.length - 2, Math.floor(k));
  const r = k - i;
  const px = ruta[i][0] + (ruta[i + 1][0] - ruta[i][0]) * r;
  const py = ruta[i][1] + (ruta[i + 1][1] - ruta[i][1]) * r;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 760, height: 760 }}>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={760} height={760}>
        <rect x={0} y={0} width={760} height={760} rx={24} fill="#9ccbe8" stroke={TINTA} strokeWidth={8} />
        <path d="M 760 760 L 640 760 Q 620 640 600 560 Q 560 440 520 330 Q 460 230 380 170 Q 260 120 120 110 L 60 90 L 60 0 L 760 0 Z" fill="#c8b87a" stroke={TINTA} strokeWidth={6} />
        <polyline points={ruta.map((p) => p.join(",")).join(" ")} fill="none" stroke={ROJO} strokeWidth={8} strokeDasharray="20 16" />
        <circle cx={px} cy={py} r={20} fill="#ffffff" stroke={TINTA} strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: 520, top: 670, fontFamily: "Montserrat", fontWeight: 900, fontSize: 38, color: TINTA }}>CALIFORNIA</div>
      <div style={{ position: "absolute", left: 190, top: 40, fontFamily: "Montserrat", fontWeight: 900, fontSize: 38, color: TINTA }}>ALASKA</div>
    </div>
  );
};

/** Notas musicales que suben. */
const Notas: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = "#ffffff" }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 20) % 60) / 60;
        return (
          <div key={i} style={{ position: "absolute", left: x + i * 50 + Math.sin(t * 6) * 20, top: y - t * 200, fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, color, opacity: 1 - t, WebkitTextStroke: `4px ${TINTA}` }}>
            ♪
          </div>
        );
      })}
    </>
  );
};

const SA = { u: 0.5, v: 0.92, d: 0.8 };

// 1 y 15. Gancho y bucle: alguien en el muelle mirando el mar, y la ballena que canta a lo lejos.
const hacerCosta = (vuelta: boolean): React.FC<{ dur: number }> => {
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
        <Fondo nombre="costa" encuadre={enc} />
        <Ballena x={p.x + 140} y={p.y - 980} s={0.5} voltear />
        <Notas x={p.x + 80} y={p.y - 1040} />
        <Muneco id="b1" x={p.x} y={p.y} escala={e} personaje={MIRON} luz={LUZ_ATARDECER} pose={{ cara: "chulo", manoB: { x: 160, y: -330 }, mira: 0.6, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En 1989, los micrófonos secretos de la Marina de EE. UU. captaron un canto rarísimo.»
const Escucha: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.4, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const ca = E("canto");
  return (
    <>
      <Fondo nombre="estacion" encuadre={enc} />
      <TextoEscena x={540} y={290} tam={130 * pop(f, E("ochenta")) + 1} color="#f2d040" giro={-3}>
        1989
      </TextoEscena>
      <Onda x={150} y={500} ancho={780} ciclos={9} t={suave(f, ca - 4, ca + 20, lineal)} />
      <Muneco id="b2" x={p.x} y={p.y} escala={e} personaje={OPERADOR} luz={LUZ_NOCHE} pose={{ cara: f >= ca ? "susto" : "normal", manoA: { x: -110, y: -470 }, manoB: { x: 110, y: -470 }, salto: f >= ca ? Math.max(0, 1 - (f - ca) / 8) : 0, parpadeo: 9 }} />
    </>
  );
};

// 3. «Estaban bajo el mar para espiar submarinos.»
const Espiar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} />
      <Submarino x={900 - t * 500} y={560} s={0.9} />
      <Hidrofono x={300} y={1120} s={1.2} />
      <Onda x={300} y={780} ancho={400} ciclos={3} alto={30} />
      <Cartel x={540} y={290} s={pop(f, E("espiar"))} fondo={ROJO} color="#ffffff" tam={50}>
        ESPIAR SUBMARINOS
      </Cartel>
    </>
  );
};

// 4. «Las ballenas azules cantan muy grave, por debajo de cuarenta hercios.»
const Azules: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} />
      <Ballena x={420 + t * 120} y={640} s={1.3} />
      <Onda x={140} y={960} ancho={800} ciclos={2} t={suave(f, E("grave") - 4, E("grave") + 20, lineal)} alto={70} />
      <Cartel x={540} y={290} s={pop(f, E("azules"))} fondo={AZUL} color="#ffffff" tam={50}>
        BALLENA AZUL
      </Cartel>
      <TextoEscena x={540} y={1120} tam={90 * pop(f, E("cuarenta")) + 1} color="#ffffff" giro={3}>
        menos de 40 Hz
      </TextoEscena>
    </>
  );
};

// 5. «Pero esta cantaba a cincuenta y dos hercios, mucho más agudo.»
const Agudo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.18 + suave(g, 0, dur, lineal) * 0.1 });
  const ci = E("cincuenta");
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} desenfoque={3} />
      <Ballena x={540} y={640} s={1.1} color="#5a9a9a" />
      <Onda x={140} y={960} ancho={800} ciclos={12} color="#ff8a8a" t={suave(f, E("agudo") - 4, E("agudo") + 16, lineal)} alto={60} />
      <TextoEscena x={540} y={320} tam={170 * pop(f, ci) + 1} color={ROJO} giro={-3}>
        52 Hz
      </TextoEscena>
      <Impacto x={540} y={320} t={(f - ci) / 8} tam={320} />
    </>
  );
};

// 6. «El científico William Watkins siguió su voz durante doce años.»
const Watkins: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(0.36, 0.92, 0.8);
  const e = escalaMuneco(p, 0.3);
  const doc = E("doce");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Cartel x={540} y={280} s={pop(f, E("William"))} tam={52}>
        WILLIAM WATKINS
      </Cartel>
      <TextoEscena x={760} y={560} tam={120 * pop(f, doc) + 1} color="#f2d040" giro={4}>
        12 años
      </TextoEscena>
      <Muneco id="b6" x={p.x} y={p.y} escala={e} personaje={WATKINS} luz={LUZ_INTERIOR} pose={{ cara: "normal", manoB: { x: 150, y: -420 }, mira: 0.6, parpadeo: 10 }} />
    </>
  );
};

// 7. «Cada año viajaba de California a Alaska, por una ruta distinta a la de las demás.»
const Ruta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  const ca = E("California");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={8} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${pop(f, 0) + 0.001})`, transformOrigin: "540px 700px" }}>
        <Mapa x={160} y={300} t={suave(f, ca, E("Alaska") + 20, lineal)} />
      </div>
      <Cartel x={540} y={1120} s={pop(f, E("distinta"))} fondo={ROJO} color="#ffffff" tam={50} giro={3}>
        RUTA DISTINTA
      </Cartel>
    </>
  );
};

// 8. «Por eso la llamaron la ballena más solitaria del mundo.»
const Solitaria: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.15 });
  const so = E("solitaria");
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} />
      <Ballena x={540} y={760} s={0.6} color="#5a9a9a" />
      <Notas x={500} y={660} />
      <Cartel x={540} y={290} s={pop(f, so)} tam={44}>
        LA BALLENA MÁS SOLITARIA
      </Cartel>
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
      <Fondo nombre="costa" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="b9" x={540} y={880 + 312 * escala} escala={escala} personaje={MIRON} luz={LUZ_ATARDECER} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Nadie la ha visto nunca: ni siquiera sabemos de qué especie es.»
const NuncaVista: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} desenfoque={5} />
      <Ballena x={540} y={700} s={1.3 * pop(f, 0)} misterio />
      <Cartel x={540} y={290} s={pop(f, E("visto"))} fondo="#1a2a3a" color="#ffffff" tam={54}>
        NUNCA VISTA
      </Cartel>
      <Cartel x={540} y={1100} s={pop(f, E("especie"))} tam={50} giro={3}>
        ¿QUÉ ESPECIE?
      </Cartel>
    </>
  );
};

// 11. «Quizá sea un híbrido de ballena azul y rorcual común.»
const Hibrido: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const az = E("azul");
  const ro = E("rorcual");
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} desenfoque={4} />
      <Cartel x={540} y={290} s={pop(f, E("híbrido"))} fondo={ROJO} color="#ffffff" tam={56}>
        ¿HÍBRIDO?
      </Cartel>
      <Ballena x={300} y={600} s={0.55 * pop(f, az)} />
      <TextoEscena x={540} y={600} tam={110 * pop(f, ro) + 1} color="#ffffff">+</TextoEscena>
      <Ballena x={780} y={600} s={0.5 * pop(f, ro)} color="#7a8a96" voltear />
      <Cartel x={300} y={800} s={pop(f, az)} tam={38} giro={-3} fondo={AZUL} color="#ffffff">AZUL</Cartel>
      <Cartel x={780} y={800} s={pop(f, ro)} tam={38} giro={3}>RORCUAL COMÚN</Cartel>
    </>
  );
};

// 12. «Con los años, su voz se ha vuelto algo más grave.»
const MasGrave: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const gr = E("grave", 1);
  const c = 12 - 3 * suave(f, gr - 6, gr + 14);
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={7} />
      <Onda x={140} y={640} ancho={800} ciclos={c} color="#ff8a8a" alto={70} />
      <Flecha x={540} y={860} largo={160} giro={180} />
      <Cartel x={540} y={290} s={pop(f, gr)} tam={52}>
        MÁS GRAVE
      </Cartel>
    </>
  );
};

// 13. «Y en dos mil diez, unos sensores captaron un canto parecido.»
const Otro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pa = E("parecido");
  return (
    <>
      <Fondo nombre="estacion" encuadre={enc} desenfoque={5} />
      <TextoEscena x={540} y={290} tam={130 * pop(f, E("diez")) + 1} color="#f2d040" giro={-3}>
        2010
      </TextoEscena>
      <Onda x={140} y={560} ancho={800} ciclos={12} color="#ff8a8a" />
      <Onda x={140} y={800} ancho={800} ciclos={12} color="#f2d040" t={suave(f, pa - 6, pa + 16, lineal)} />
      <Impacto x={540} y={800} t={(f - pa) / 8} tam={300} />
    </>
  );
};

// 14. «Quizá, después de todo, no esté tan sola.»
const NoSola: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.1 + suave(g, 0, dur, lineal) * 0.12 });
  const so = E("sola");
  const t = suave(f, 0, dur, lineal);
  return (
    <>
      <Fondo nombre="oceano" encuadre={enc} />
      <Halo x={540} y={700} r={380 * suave(f, so - 4, so + 10) + 1} semilla={2} color="180,230,255" />
      <Ballena x={360 + t * 40} y={640} s={0.6} color="#5a9a9a" />
      <Ballena x={760 - t * 40} y={800} s={0.55 * pop(f, E("después"))} color="#5a8aaa" voltear />
      <Copos n={60} velocidad={1} color="#cfe6ff" tam={4} />
      <Cartel x={540} y={290} s={pop(f, so)} tam={50}>
        ¿NO ESTÁ SOLA?
      </Cartel>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys145",
    fondos: ["costa", "estacion", "oceano", "laboratorio"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerCosta(false), empieza: null, entrada: "nada" },
      { C: Escucha, empieza: "En mil", entrada: "barrido" },
      { C: Espiar, empieza: "Estaban", entrada: "barrido" },
      { C: Azules, empieza: "Las ballenas", entrada: "barrido" },
      { C: Agudo, empieza: "Pero esta", entrada: "fundido" },
      { C: Watkins, empieza: "El científico", entrada: "barrido" },
      { C: Ruta, empieza: "Cada año", entrada: "barrido" },
      { C: Solitaria, empieza: "Por eso", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: NuncaVista, empieza: "Nadie la", entrada: "barrido" },
      { C: Hibrido, empieza: "Quizá sea", entrada: "barrido" },
      { C: MasGrave, empieza: "Con los", entrada: "fundido" },
      { C: Otro, empieza: "Y en dos", entrada: "barrido" },
      { C: NoSola, empieza: "Quizá, después", entrada: "fundido" },
      { C: hacerCosta(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "ochenta" },
      { archivo: "pop.wav", en: "canto" },
      { archivo: "whoosh.wav", en: "espiar" },
      { archivo: "golpe.wav", en: "cuarenta" },
      { archivo: "impacto.wav", en: "cincuenta" },
      { archivo: "ding.wav", en: "doce" },
      { archivo: "whoosh.wav", en: "California" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "visto" },
      { archivo: "pop.wav", en: "híbrido" },
      { archivo: "ding.wav", en: "parecido" },
      { archivo: "pop.wav", en: "sola" },
    ],
  },
  MIRON,
  { bucle: "la próxima" },
);
