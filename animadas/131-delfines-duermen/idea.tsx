// Short 131 · Los delfines duermen con medio cerebro (sueño unihemisférico). Lyamin et al., Nature 2005; Branstetter et al., PLoS ONE 2012.
// Fondos: fondo (bajo el agua), superficie (mar al atardecer), bahia (centro de investigación). GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const BIOLOGA: Personaje = { ropa: "#2a8aa8", ropaOscura: "#1f6e88", botones: "#f0f0f0", sombrero: "gorra", colorSombrero: "#f4f4f4", pelo: "#c88a3a", moño: true, zapatos: "#2a2a2a", fijo: true };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const BA = { u: 0.5, v: 0.92, d: 0.86 };

/** Delfín de dibujo (centro del cuerpo en x,y; k = escala, ~520 px de largo con k=1; mira 1 = derecha).
 *  ojo: "abierto" | "cerrado"; nado: ondulación. */
const Delfin: React.FC<{ x: number; y: number; k: number; mira?: number; ojo?: "abierto" | "cerrado"; giro?: number; color?: string }> = ({ x, y, k, mira = 1, ojo = "abierto", giro = 0, color = "#7aa0c8" }) => {
  const f = useCurrentFrame();
  const cola = Math.sin(f * 0.25) * 14;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`rotate(${giro}) scale(${k * mira} ${k}) translate(0 ${Math.sin(f * 0.12) * 6})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
        <path d={`M -230 ${cola * 0.3} L -300 ${-50 + cola} L -280 ${cola * 0.5} L -300 ${50 + cola} Z`} fill={color} />
        <path d="M -70 -84 C -50 -150 -5 -175 35 -168 C 5 -145 -5 -115 10 -92 Z" fill={color} />
        <path d="M -240 0 C -170 -70 -20 -110 100 -88 C 150 -80 180 -60 198 -34 C 212 -16 245 -10 292 -4 C 300 4 296 12 284 14 C 235 20 200 30 160 40 C 40 72 -150 56 -240 0 Z" fill={color} />
        <path d="M -150 30 C -40 62 90 58 200 24 C 140 50 0 72 -150 30 Z" fill="#dfe8f0" strokeWidth={4} />
        <path d="M 20 30 L -20 90 L 60 40 Z" fill={color} />
        {ojo === "abierto" ? <circle cx={150} cy={-30} r={12} fill={TINTA} strokeWidth={0} /> : <path d="M 137 -30 Q 150 -19 163 -30" fill="none" strokeWidth={6} />}
        <path d="M 196 14 Q 240 22 284 10" fill="none" strokeWidth={5} />
      </g>
    </svg>
  );
};

/** Cerebro partido en dos mitades: la izquierda duerme (lado = 0) o la derecha (lado = 1). */
const Cerebro: React.FC<{ x: number; y: number; k: number; lado: number }> = ({ x, y, k, lado }) => {
  const f = useCurrentFrame();
  const izq = lado < 0.5;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
        <path d="M -8 -150 C -120 -170 -210 -90 -200 0 C -210 80 -120 140 -8 120 Z" fill={izq ? "#3a4a7a" : "#f2b0c0"} />
        <path d="M 8 -150 C 120 -170 210 -90 200 0 C 210 80 120 140 8 120 Z" fill={izq ? "#f2b0c0" : "#3a4a7a"} />
        <path d="M -150 -40 C -110 -70 -70 -20 -40 -60 M -150 40 C -110 10 -70 60 -40 20 M 40 -60 C 70 -20 110 -70 150 -40 M 40 20 C 70 60 110 10 150 40" fill="none" strokeWidth={6} />
        <text x={izq ? -105 : 105} y={-180 - (f % 40)} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={60} fill="#9ab8ff" stroke="none" opacity={1 - (f % 40) / 40}>z</text>
      </g>
    </svg>
  );
};

/** Burbujas que suben. */
const Burbujas: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 6 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f + i * 13) % 60) / 60;
        return <circle key={i} cx={Math.sin(i * 2 + f * 0.1) * 20 + i * 8} cy={-t * 300} r={8 + (i % 3) * 5} fill="rgba(255,255,255,0.35)" stroke="#ffffff" strokeWidth={3} opacity={1 - t} />;
      })}
    </svg>
  );
};

/** Ondas de sonar que salen de x,y hacia la derecha. */
const Sonar: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    {t > 0 &&
      [0, 1, 2, 3].map((i) => {
        const r = 30 + ((t * 120 + i * 50) % 200);
        return <path key={i} d={`M ${r * 0.5} ${-r} Q ${r} 0 ${r * 0.5} ${r}`} fill="none" stroke="#f2d040" strokeWidth={9} strokeLinecap="round" opacity={1 - r / 240} />;
      })}
  </svg>
);

/** Cartel con borde. */
const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);

/** Flecha dibujada (la fuente no trae flechas). */
const Flecha: React.FC<{ x: number; y: number; largo: number; giro: number; escala?: number; color?: string }> = ({ x, y, largo, giro, escala = 1, color = ROJO }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${escala})`} stroke={TINTA} strokeWidth={8} strokeLinejoin="round">
      <path d={`M -18 0 L -18 ${-largo + 40} L -44 ${-largo + 40} L 0 ${-largo} L 44 ${-largo + 40} L 18 ${-largo + 40} L 18 0 Z`} fill={color} />
    </g>
  </svg>
);

// 1 y 15. Gancho y bucle: un delfín bajo el agua con un ojo cerrado y medio cerebro dormido.
const hacerMar = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.6 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    return (
      <>
        <Fondo nombre="fondo" encuadre={enc} />
        <Cerebro x={540} y={620} k={0.9} lado={0} />
        <Delfin x={540} y={1060} k={1.4} ojo="cerrado" />
        <Burbujas x={850} y={1000} />
      </>
    );
  };
  return Inicio;
};

// 2. «Un delfín no puede dormirse del todo: tiene que acordarse de respirar.»
const Respirar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const re = E("respirar");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      <Delfin x={540} y={1000} k={1.3} giro={-12 * suave(f, re, re + 20)} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("dormirse")) + 1} color="#9ab8ff" giro={-3}>
        ¿dormir?
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, re)} fondo={ROJO} color="#ffffff" tam={64} giro={3}>
        ¡A RESPIRAR!
      </Cartel>
    </>
  );
};

// 3. «Para coger aire, sube a la superficie y abre el espiráculo, el agujero de su cabeza.»
const Espiraculo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const es = E("espiráculo");
  const sube = suave(f, E("sube"), E("sube") + 20);
  const chorro = f >= es ? Math.min(1, (f - es) / 8) : 0;
  return (
    <>
      <Fondo nombre="superficie" encuadre={enc} />
      <Delfin x={540} y={1250 - 150 * sube} k={1.3} giro={-6} />
      {chorro > 0 && (
        <svg style={{ position: "absolute", left: 600, top: 1060 - 150 * sube, overflow: "visible" }} width={1} height={1}>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={(i - 2) * 22 * chorro} cy={-60 - i * 50 * chorro} r={20 + i * 4} fill="rgba(230,245,255,0.8)" stroke={TINTA} strokeWidth={4} />
          ))}
        </svg>
      )}
      <Flecha x={760} y={820} largo={160 * pop(f, es) + 1} giro={-130} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, es) + 1} color="#f2d040" giro={-3}>
        espiráculo
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={60 * pop(f, E("agujero")) + 1} giro={3}>
        un agujero para respirar
      </TextoEscena>
    </>
  );
};

// 4. «Si se durmiera como nosotros, podría ahogarse.»
const Ahogarse: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const ah = E("ahogarse");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} desenfoque={3} />
      <Delfin x={540} y={900 + 250 * suave(f, 0, dur, lineal)} k={1.2} ojo="cerrado" giro={12} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("durmiera")) + 1} color="#9ab8ff" giro={-3}>
        zzz...
      </TextoEscena>
      <Cartel x={540} y={540} s={pop(f, ah)} fondo={ROJO} color="#ffffff" tam={66} giro={3}>
        ¡PELIGRO!
      </Cartel>
      <Impacto x={540} y={540} t={(f - ah) / 8} tam={260} />
    </>
  );
};

// 5. «Por eso duerme solo con una mitad del cerebro, mientras la otra vigila.»
const Mitad: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const mi = E("mitad");
  const vi = E("vigila");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} desenfoque={8} />
      <Cerebro x={540} y={880} k={1.6 * pop(f, E("cerebro")) + 0.01} lado={0} />
      <TextoEscena x={300} y={1200} tam={70 * pop(f, mi) + 1} color="#9ab8ff" giro={-3}>
        duerme
      </TextoEscena>
      <TextoEscena x={780} y={1200} tam={70 * pop(f, vi) + 1} color={ROJO} giro={3}>
        vigila
      </TextoEscena>
      <TextoEscena x={540} y={360} tam={110 * pop(f, mi) + 1} color="#f2d040" giro={-2}>
        medio cerebro
      </TextoEscena>
    </>
  );
};

// 6. «Y cierra un solo ojo, el contrario a la mitad dormida.» Primer plano de la cara del delfín.
const Ojo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const oj = E("ojo");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} desenfoque={10} />
      <Delfin x={260} y={1000} k={3} ojo={f >= oj ? "cerrado" : "abierto"} />
      <TextoEscena x={540} y={360} tam={110 * pop(f, oj) + 1} color="#f2d040" giro={-3}>
        un solo ojo
      </TextoEscena>
      <TextoEscena x={540} y={540} tam={64 * pop(f, E("contrario")) + 1} color="#9ab8ff" giro={3}>
        el otro, ¡abierto!
      </TextoEscena>
    </>
  );
};

// 7. «Después cambian de lado, y nunca se apagan del todo.»
const Cambio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const la = E("lado");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} desenfoque={8} />
      <Cerebro x={540} y={880} k={1.6} lado={f >= la ? 1 : 0} />
      <Impacto x={540} y={880} t={(f - la) / 8} tam={360} />
      <TextoEscena x={540} y={360} tam={90 * pop(f, la) + 1} color="#f2d040" giro={-3}>
        ¡cambio de turno!
      </TextoEscena>
      <TextoEscena x={540} y={1220} tam={70 * pop(f, E("nunca")) + 1} color={ROJO} giro={3}>
        nunca se apaga
      </TextoEscena>
    </>
  );
};

// 8. «En dos mil doce, unos científicos pusieron a prueba a dos delfines.»
const Prueba: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(BA.u - 0.15, BA.v, BA.d);
  const e = escalaMuneco(p, 0.3);
  const de = E("delfines");
  return (
    <>
      <Fondo nombre="bahia" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={160 * pop(f, E("doce")) + 1} color="#f2d040" giro={-3}>
        2012
      </TextoEscena>
      <Delfin x={780} y={1120} k={0.55 * pop(f, de) + 0.01} mira={-1} giro={-15} />
      <Delfin x={900} y={1210} k={0.55 * pop(f, de + 5) + 0.01} mira={-1} giro={-10} color="#7a9ab8" />
      <Muneco id="d8" x={p.x} y={p.y} escala={e} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: "feliz", manoB: { x: 160, y: -300 }, mira: 0.8, parpadeo: 9 }} />
    </>
  );
};

// 9. «Tenían que encontrar objetivos con su sonar, sin parar, día y noche.»
const SonarPlano: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const so = E("sonar");
  const no = E("noche");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,30,0.55)", opacity: suave(f, no - 5, no + 10) }} />
      <Delfin x={330} y={1000} k={1.0} />
      <Sonar x={620} y={990} t={f >= so ? (f - so) / 30 : 0} />
      <div style={{ position: "absolute", left: 860, top: 930, width: 120, height: 120, borderRadius: 60, background: ROJO, border: `8px solid ${TINTA}`, transform: `scale(${pop(f, E("objetivos")) + 0.001})` }} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, so) + 1} color="#f2d040" giro={-3}>
        sonar
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={80 * pop(f, E("día")) + 1} giro={3}>
        día y noche
      </TextoEscena>
    </>
  );
};

// 10. «Una hembra aguantó quince días seguidos, casi sin fallar.»
const QuinceDias: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const qu = E("quince");
  const n = Math.min(15, Math.max(0, Math.floor((f - qu) / 2)));
  return (
    <>
      <Fondo nombre="bahia" encuadre={enc} desenfoque={6} />
      <div style={{ position: "absolute", left: 190, top: 620, width: 700, height: 440, background: "#f6ecd0", border: `8px solid ${TINTA}`, borderRadius: 20, transform: `scale(${pop(f, E("hembra")) + 0.001})` }}>
        {Array.from({ length: 15 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 40 + (i % 5) * 128, top: 40 + Math.floor(i / 5) * 128, width: 100, height: 100, border: `5px solid ${TINTA}`, borderRadius: 12, background: i < n ? "#7ad08a" : "#ffffff", fontFamily: "Montserrat", fontWeight: 900, fontSize: 44, color: TINTA, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {i + 1}
          </div>
        ))}
      </div>
      <TextoEscena x={540} y={360} tam={120 * pop(f, qu) + 1} color="#f2d040" giro={-3}>
        15 días
      </TextoEscena>
      <Cartel x={540} y={1180} s={pop(f, E("fallar"))} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        ¡CASI SIN FALLOS!
      </Cartel>
    </>
  );
};

// 11. «Pero esto es de lo que nadie habla...» Primer plano de la bióloga.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="bahia" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="d11" x={540} y={880 + 312 * escala} escala={escala} personaje={BIOLOGA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 12. «Cuando nace una cría, ni ella ni su madre descansan en la superficie durante semanas.»
const Cria: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const cr = E("cría");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      <Delfin x={480} y={960} k={1.1} />
      <Delfin x={560} y={1150} k={0.55 * pop(f, cr) + 0.01} color="#8aaac8" />
      <Halo x={560} y={1150} r={120 * pop(f, cr) + 1} semilla={4} color="255,240,200" />
      <TextoEscena x={540} y={330} tam={100 * pop(f, cr) + 1} color="#f2d040" giro={-3}>
        ¡una cría!
      </TextoEscena>
      <Cartel x={540} y={520} s={pop(f, E("semanas"))} fondo={ROJO} color="#ffffff" tam={56} giro={3}>
        SEMANAS SIN PARAR
      </Cartel>
    </>
  );
};

// 13. «Nadan sin parar, con la cría pegada a su madre, aprovechando su estela.»
const Estela: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5 + suave(g, 0, dur, lineal) * 0.04, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.08 });
  const es = E("estela");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} desenfoque={4} />
      <LineasVelocidad cx={900} cy={1000} t={f / 12} />
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${80 - i * 30} ${980 + i * 40} Q ${200} ${1000 + i * 30 + Math.sin(f * 0.3 + i) * 12} ${330} ${1000 + i * 20}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.6 * suave(f, es, es + 10)} />
        ))}
      </svg>
      <Delfin x={560} y={940} k={1.1} />
      <Delfin x={600} y={1110} k={0.55} color="#8aaac8" />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("pegada")) + 1} color="#f2d040" giro={-3}>
        ¡pegadita!
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={80 * pop(f, es) + 1} giro={3}>
        en su estela
      </TextoEscena>
    </>
  );
};

// 14. «Los científicos creen que duermen a ratitos, sin dejar de nadar.»
const Ratitos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.1 });
  const ra = E("ratitos");
  const cerrado = f >= ra && Math.floor((f - ra) / 10) % 2 === 0;
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      <Delfin x={540} y={1000} k={1.2} ojo={cerrado ? "cerrado" : "abierto"} />
      <Burbujas x={850} y={950} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, ra) + 1} color="#9ab8ff" giro={-3}>
        z... z... z...
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={80 * pop(f, E("nadar")) + 1} color="#f2d040" giro={3}>
        ¡nadando!
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys131",
    fondos: ["fondo", "superficie", "bahia"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerMar(false), empieza: null, entrada: "nada" },
      { C: Respirar, empieza: "Un delfín no", entrada: "barrido" },
      { C: Espiraculo, empieza: "Para coger", entrada: "barrido" },
      { C: Ahogarse, empieza: "Si se", entrada: "fundido" },
      { C: Mitad, empieza: "Por eso", entrada: "barrido" },
      { C: Ojo, empieza: "Y cierra", entrada: "barrido" },
      { C: Cambio, empieza: "Después", entrada: "fundido" },
      { C: Prueba, empieza: "En dos mil", entrada: "barrido" },
      { C: SonarPlano, empieza: "Tenían", entrada: "barrido" },
      { C: QuinceDias, empieza: "Una hembra", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Cria, empieza: "Cuando nace", entrada: "barrido" },
      { C: Estela, empieza: "Nadan", entrada: "fundido" },
      { C: Ratitos, empieza: "Los científicos creen", entrada: "barrido" },
      { C: hacerMar(true), empieza: "Así que si", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "chapuzon.wav", en: "respirar" },
      { archivo: "whoosh.wav", en: "espiráculo" },
      { archivo: "golpe.wav", en: "ahogarse" },
      { archivo: "pop.wav", en: "mitad" },
      { archivo: "ding.wav", en: "ojo" },
      { archivo: "whoosh.wav", en: "lado" },
      { archivo: "pop.wav", en: "doce" },
      { archivo: "ding.wav", en: "sonar" },
      { archivo: "tictac.wav", en: "quince", vol: 0.5, corta: 40 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "cría" },
      { archivo: "whoosh.wav", en: "estela" },
    ],
  },
  BIOLOGA,
  { bucle: "Así que si" },
);
