// Short 134 · Los elefantes se llaman por su nombre. Pardo et al., Nature Ecology & Evolution 2024; Colorado State University; NPR.
// Fondos: sabana (Kenia), charca, campamento (investigación), superficie (mar, del Short 131). GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const BIOLOGA: Personaje = { ropa: "#8a9a5a", ropaOscura: "#6e7c46", botones: "#f0f0f0", sombrero: "gorra", colorSombrero: "#d8c8a0", pelo: "#3a2a1a", moño: true, zapatos: "#4a3a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad).
const SA = { u: 0.5, v: 0.88, d: 0.66 };
const CP = { u: 0.5, v: 0.88, d: 0.78 };

/** Elefante de dibujo de perfil. (x,y) = pies; k = escala (~560 px de largo y ~440 de alto con k=1); mira 1 = derecha.
 *  trompa: 0 abajo … 1 levantada (llamando); anda: fase de paso. */
const Elefante: React.FC<{ x: number; y: number; k: number; mira?: number; trompa?: number; anda?: number; color?: string; ojo?: "abierto" | "cerrado" }> = ({ x, y, k, mira = 1, trompa = 0, anda, color = "#9a9aa8", ojo = "abierto" }) => {
  const f = useCurrentFrame();
  const paso = anda ?? 0;
  const pata = (fase: number) => (anda !== undefined ? Math.sin(paso + fase) * 18 : 0);
  const oreja = Math.sin(f * 0.15) * 6;
  const tx = 260 + 70 * trompa;
  const ty = -60 - 440 * trompa;
  const oscuro = "#7a7a88";
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k * mira} ${k}) translate(0 ${Math.sin(f * 0.1) * 3})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
        {/* patas de atrás */}
        <rect x={-170 + pata(Math.PI)} y={-150} width={62} height={150} rx={20} fill={oscuro} />
        <rect x={60 + pata(0)} y={-150} width={62} height={150} rx={20} fill={oscuro} />
        {/* cola */}
        <path d="M -230 -260 C -270 -230 -270 -190 -262 -160" fill="none" strokeWidth={8} />
        {/* cuerpo */}
        <ellipse cx={-30} cy={-250} rx={215} ry={150} fill={color} />
        {/* patas de delante */}
        <rect x={-120 + pata(0)} y={-150} width={62} height={150} rx={20} fill={color} />
        <rect x={110 + pata(Math.PI)} y={-150} width={62} height={150} rx={20} fill={color} />
        {/* cabeza */}
        <circle cx={180} cy={-310} r={95} fill={color} />
        {/* trompa */}
        <path d={`M 230 -280 C 290 -240 ${tx + 30} ${(ty - 280) / 2} ${tx} ${ty}`} fill="none" stroke={TINTA} strokeWidth={58} />
        <path d={`M 230 -280 C 290 -240 ${tx + 30} ${(ty - 280) / 2} ${tx} ${ty}`} fill="none" stroke={color} strokeWidth={42} />
        {/* colmillo */}
        <path d="M 230 -250 C 270 -220 300 -230 312 -258 C 290 -240 260 -238 236 -262 Z" fill="#f6f0e0" strokeWidth={6} />
        {/* oreja */}
        <path d={`M 120 -380 C ${30 - oreja} -400 ${10 - oreja} -260 ${70 - oreja} -210 C 110 -190 140 -240 140 -300 Z`} fill="#b0a8b8" />
        {ojo === "abierto" ? <circle cx={215} cy={-335} r={11} fill={TINTA} strokeWidth={0} /> : <path d="M 202 -335 Q 215 -325 228 -335" fill="none" strokeWidth={6} />}
      </g>
    </svg>
  );
};

/** Ondas de sonido que salen de (x,y) hacia un lado (dir 1 = derecha). */
const Ondas: React.FC<{ x: number; y: number; t: number; dir?: number; color?: string; escala?: number }> = ({ x, y, t, dir = 1, color = "#f2d040", escala = 1 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    {t > 0 &&
      [0, 1, 2].map((i) => {
        const r = (30 + ((t * 100 + i * 60) % 180)) * escala;
        return <path key={i} d={`M ${dir * r * 0.5} ${-r} Q ${dir * r} 0 ${dir * r * 0.5} ${r}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" opacity={1 - r / (220 * escala)} />;
      })}
  </svg>
);

/** Altavoz de dibujo. */
const Altavoz: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${s + 0.001})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <rect x={-70} y={-180} width={140} height={180} rx={14} fill="#3a3a44" />
      <circle cx={0} cy={-120} r={30} fill="#8a8a98" />
      <circle cx={0} cy={-50} r={22} fill="#8a8a98" />
    </g>
  </svg>
);

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Delfín sencillo (para el PUENTE). */
const Delfin: React.FC<{ x: number; y: number; k: number; mira?: number }> = ({ x, y, k, mira = 1 }) => {
  const f = useCurrentFrame();
  const cola = Math.sin(f * 0.25) * 14;
  const c = "#7aa0c8";
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k * mira} ${k}) translate(0 ${Math.sin(f * 0.12) * 6})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
        <path d={`M -230 ${cola * 0.3} L -300 ${-50 + cola} L -280 ${cola * 0.5} L -300 ${50 + cola} Z`} fill={c} />
        <path d="M -70 -84 C -50 -150 -5 -175 35 -168 C 5 -145 -5 -115 10 -92 Z" fill={c} />
        <path d="M -240 0 C -170 -70 -20 -110 100 -88 C 150 -80 180 -60 198 -34 C 212 -16 245 -10 292 -4 C 300 4 296 12 284 14 C 235 20 200 30 160 40 C 40 72 -150 56 -240 0 Z" fill={c} />
        <path d="M -150 30 C -40 62 90 58 200 24 C 140 50 0 72 -150 30 Z" fill="#dfe8f0" strokeWidth={4} />
        <circle cx={150} cy={-30} r={12} fill={TINTA} strokeWidth={0} />
      </g>
    </svg>
  );
};

// 1 y 14. Gancho y bucle: un elefante llama a otro en la sabana.
const hacerSabana = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.6 - k * 0.02, zoom: 1.1 + k * 0.12 };
    };
    return (
      <>
        <Fondo nombre="sabana" encuadre={enc} />
        <Elefante x={330} y={1230} k={0.85} trompa={0.9} />
        <Ondas x={600} y={830} t={f / 30} />
        <Elefante x={860} y={1180} k={0.55} mira={-1} />
      </>
    );
  };
  return Inicio;
};

// 2. «En Kenia, unos científicos grabaron a elefantes salvajes durante más de treinta años.»
const Kenia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(SA.u - 0.17, SA.v, SA.d);
  const e = escalaMuneco(p, 0.3);
  const gr = E("grabaron");
  return (
    <>
      <Fondo nombre="sabana" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={110 * pop(f, E("Kenia")) + 1} color="#f2d040" giro={-3}>
        Kenia
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={80 * pop(f, E("treinta")) + 1} giro={3}>
        +30 años grabando
      </TextoEscena>
      <Elefante x={720} y={1200} k={0.7} mira={-1} trompa={f >= gr ? 0.6 : 0} />
      <Ondas x={560} y={930} t={f >= gr ? (f - gr) / 30 : 0} dir={-1} />
      <Muneco id="e2" x={p.x} y={p.y} escala={e} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: "feliz", manoB: { x: 170, y: -330 }, enMano: <circle cx={0} cy={-10} r={22} fill="#3a3a44" stroke={TINTA} strokeWidth={6} />, mira: 0.8, parpadeo: 5 }} />
    </>
  );
};

// 3. «Son rugidos tan graves que parte del sonido ni siquiera lo oímos.»
const Graves: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ru = E("rugidos");
  const oi = E("oímos");
  return (
    <>
      <Fondo nombre="charca" encuadre={enc} />
      <Elefante x={380} y={1230} k={0.85} trompa={0.7} />
      <Ondas x={640} y={860} t={f >= ru ? (f - ru) / 40 : 0} color="#ffffff" escala={1.4} />
      <TextoEscena x={540} y={340} tam={90 * pop(f, E("graves")) + 1} color="#f2d040" giro={-3}>
        muy graves
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, oi)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡NO LO OÍMOS!
      </Cartel>
    </>
  );
};

// 4. «Analizaron 469 llamadas con inteligencia artificial.»
const Analisis: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const ia = E("inteligencia");
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} desenfoque={6} />
      <div style={{ position: "absolute", left: 150, top: 640, width: 780, height: 460, background: "#1e2430", border: `10px solid ${TINTA}`, borderRadius: 24, transform: `scale(${pop(f, E("Analizaron")) + 0.001})` }}>
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={760} height={440}>
          {Array.from({ length: 34 }, (_, i) => {
            const h = 40 + Math.abs(Math.sin(i * 0.9 + f * 0.15)) * 200 * (i % 5 === 0 ? 1 : 0.6);
            return <rect key={i} x={30 + i * 21} y={220 - h / 2} width={13} height={h} rx={5} fill={i % 7 === 3 ? ROJO : "#7ad08a"} />;
          })}
        </svg>
      </div>
      <TextoEscena x={540} y={340} tam={110 * pop(f, E("sesenta")) + 1} color="#f2d040" giro={-3}>
        469 llamadas
      </TextoEscena>
      <Cartel x={540} y={1180} s={pop(f, ia)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        INTELIGENCIA ARTIFICIAL
      </Cartel>
    </>
  );
};

// 5. «Y el ordenador adivinaba a quién iba dirigida cada una, mucho mejor que por azar.»
const Adivina: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const qu = E("quién");
  const az = E("azar");
  return (
    <>
      <Fondo nombre="sabana" encuadre={enc} desenfoque={5} />
      <Elefante x={250} y={1200} k={0.45} />
      <Elefante x={560} y={1200} k={0.45} color="#a8a0b0" />
      <Elefante x={870} y={1200} k={0.45} color="#8a90a0" />
      <TextoEscena x={540} y={340} tam={90 * pop(f, qu) + 1} color="#f2d040" giro={-3}>
        ¿para quién?
      </TextoEscena>
      <Halo x={560} y={1080} r={200 * pop(f, E("dirigida")) + 1} semilla={3} color="255,230,140" />
      <Cartel x={560} y={800} s={pop(f, E("dirigida"))} fondo="#7ad08a" color={TINTA} tam={64} giro={-3}>
        ¡ELLA!
      </Cartel>
      <Cartel x={540} y={520} s={pop(f, az)} fondo={ROJO} color="#ffffff" tam={50} giro={3}>
        MUCHO MEJOR QUE EL AZAR
      </Cartel>
    </>
  );
};

// 6. «Luego vino la prueba de fuego: escondieron un altavoz en la sabana.»
const Prueba: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(SA.u - 0.2, SA.v, SA.d);
  const e = escalaMuneco(p, 0.3);
  const al = E("altavoz");
  return (
    <>
      <Fondo nombre="sabana" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={90 * pop(f, E("prueba")) + 1} color="#f2d040" giro={-3}>
        prueba de fuego
      </TextoEscena>
      <Altavoz x={760} y={1230} s={pop(f, al)} />
      <Impacto x={760} y={1140} t={(f - al) / 8} tam={240} />
      <Muneco id="e6" x={p.x} y={p.y} escala={e} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 160, y: -260 }, mira: 0.9, parpadeo: 8 }} />
    </>
  );
};

// 7. «A diecisiete elefantes les pusieron una llamada dirigida a ellos y otra no.»
const Diecisiete: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="sabana" encuadre={enc} desenfoque={4} />
      <TextoEscena x={540} y={340} tam={110 * pop(f, E("diecisiete")) + 1} color="#f2d040" giro={-3}>
        17 elefantes
      </TextoEscena>
      <Cartel x={300} y={680} s={pop(f, E("llamada"))} fondo="#7ad08a" color={TINTA} tam={56} giro={-4}>
        PARA TI
      </Cartel>
      <Cartel x={780} y={680} s={pop(f, E("otra"))} fondo="#d0d0d8" color={TINTA} tam={56} giro={4}>
        PARA OTRO
      </Cartel>
      <Altavoz x={540} y={1230} s={1} />
      <Ondas x={540} y={1130} t={f / 30} dir={-1} />
      <Ondas x={540} y={1130} t={f / 30} dir={1} />
    </>
  );
};

// 8. «Con la suya, se acercaban antes al altavoz y contestaban más rápido.»
const Acercan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ac = E("acercaban");
  const co = E("contestaban");
  const avance = suave(f, ac, co, lineal);
  return (
    <>
      <Fondo nombre="sabana" encuadre={enc} />
      <Altavoz x={860} y={1230} s={1} />
      <Ondas x={860} y={1130} t={f / 30} dir={-1} />
      <Elefante x={180 + 380 * avance} y={1220} k={0.6} anda={f < co ? f * 0.3 : undefined} trompa={f >= co ? 0.9 : 0} />
      <Ondas x={180 + 380 * avance + 180} y={970} t={f >= co ? (f - co) / 25 : 0} color="#7ad08a" />
      <TextoEscena x={540} y={340} tam={90 * pop(f, ac) + 1} color="#f2d040" giro={-3}>
        ¡se acercan!
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, co)} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡Y CONTESTAN!
      </Cartel>
    </>
  );
};

// 9. «Pero esto es de lo que nadie habla...» Primer plano de la bióloga.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="campamento" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="e9" x={540} y={880 + 312 * escala} escala={escala} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «Los delfines también se llaman, pero imitando el silbido del otro.»
const Delfines: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const im = E("imitando");
  return (
    <>
      <Fondo nombre="superficie" encuadre={enc} />
      <Delfin x={300} y={1100} k={0.7} />
      <Delfin x={800} y={1150} k={0.7} mira={-1} />
      <Ondas x={520} y={1090} t={f >= im ? (f - im) / 25 : 0} color="#ffffff" />
      <TextoEscena x={540} y={340} tam={100 * pop(f, E("delfines")) + 1} color="#f2d040" giro={-3}>
        delfines
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, im)} fondo="#ffffff" color={TINTA} tam={60} giro={3}>
        IMITAN AL OTRO
      </Cartel>
    </>
  );
};

// 11. «Los elefantes no imitan: usan un sonido propio para cada uno, como nuestros nombres.»
const Propio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const pr = E("propio");
  const no = E("nombres");
  return (
    <>
      <Fondo nombre="sabana" encuadre={enc} />
      <Elefante x={330} y={1230} k={0.75} trompa={f >= pr ? 0.9 : 0.2} />
      <Ondas x={590} y={880} t={f >= pr ? (f - pr) / 30 : 0} />
      <Elefante x={860} y={1180} k={0.5} mira={-1} />
      <Cartel x={860} y={860} s={pop(f, no)} fondo="#7ad08a" color={TINTA} tam={50} giro={-4}>
        «Nala»
      </Cartel>
      <TextoEscena x={540} y={340} tam={84 * pop(f, pr) + 1} color="#f2d040" giro={-3}>
        un sonido propio
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, no)} fondo={ROJO} color="#ffffff" tam={52} giro={3}>
        ¡COMO UN NOMBRE!
      </Cartel>
    </>
  );
};

// 12. «Eso exige pensamiento abstracto, algo rarísimo en animales.»
const Abstracto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const ab = E("abstracto");
  return (
    <>
      <Fondo nombre="charca" encuadre={enc} desenfoque={6} />
      <Halo x={540} y={1000} r={260 * pop(f, ab) + 1} semilla={7} color="255,230,160" />
      <Elefante x={420} y={1230} k={0.8} ojo="cerrado" />
      <TextoEscena x={540} y={340} tam={76 * pop(f, ab) + 1} color="#f2d040" giro={-3}>
        pensamiento abstracto
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, E("rarísimo"))} fondo={ROJO} color="#ffffff" tam={60} giro={3}>
        ¡RARÍSIMO!
      </Cartel>
    </>
  );
};

// 13. «Y aún no se sabe qué parte del rugido es el nombre.»
const Misterio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const sa = E("sabe");
  return (
    <>
      <Fondo nombre="charca" encuadre={enc} />
      <Elefante x={380} y={1230} k={0.85} trompa={0.8} />
      <Ondas x={640} y={880} t={f / 30} color="#ffffff" />
      <TextoEscena x={800} y={760} tam={200 * pop(f, sa) + 1} color="#f2d040" giro={6}>
        ?
      </TextoEscena>
      <TextoEscena x={540} y={360} tam={62 * pop(f, E("parte", 1)) + 1} giro={-3}>
        ¿dónde está el nombre?
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys134",
    fondos: ["sabana", "charca", "campamento", "superficie"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerSabana(false), empieza: null, entrada: "nada" },
      { C: Kenia, empieza: "En Kenia", entrada: "barrido" },
      { C: Graves, empieza: "Son rugidos", entrada: "barrido" },
      { C: Analisis, empieza: "Analizaron", entrada: "barrido" },
      { C: Adivina, empieza: "Y el ordenador", entrada: "fundido" },
      { C: Prueba, empieza: "Luego", entrada: "barrido" },
      { C: Diecisiete, empieza: "A diecisiete", entrada: "barrido" },
      { C: Acercan, empieza: "Con la suya", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Delfines, empieza: "Los delfines", entrada: "barrido" },
      { C: Propio, empieza: "Los elefantes no", entrada: "barrido" },
      { C: Abstracto, empieza: "Eso exige", entrada: "fundido" },
      { C: Misterio, empieza: "Y aún", entrada: "barrido" },
      { C: hacerSabana(true), empieza: "Así que si", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "pop.wav", en: "Kenia" },
      { archivo: "whoosh.wav", en: "graves" },
      { archivo: "ding.wav", en: "sesenta" },
      { archivo: "ding.wav", en: "azar" },
      { archivo: "golpe.wav", en: "altavoz" },
      { archivo: "pop.wav", en: "diecisiete" },
      { archivo: "whoosh.wav", en: "contestaban" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "chapuzon.wav", en: "delfines" },
      { archivo: "ding.wav", en: "nombres" },
      { archivo: "pop.wav", en: "rarísimo" },
    ],
  },
  BIOLOGA,
  { bucle: "Así que si" },
);
