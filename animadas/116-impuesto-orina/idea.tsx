// Short 116 · En Roma pagaban impuestos por el pis (Vespasiano, «pecunia non olet»). Fondos: calle, lavanderia, palacio, urinario.
// Guion: animadas/116-impuesto-orina/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const ROMANO: Personaje = { ropa: "#f2ede0", ropaOscura: "#d6cfbc", botones: null, bufanda: "#b23a2a", sombrero: "ninguno", pelo: "#2a1a10", vestido: "#f2ede0", zapatos: "#7a4a2a" };
const LAVANDERO: Personaje = { ropa: "#c9a46a", ropaOscura: "#a8854f", botones: null, delantal: "#8a6a3a", sombrero: "ninguno", pelo: "#1a1a1a", zapatos: "#7a4a2a" };
const CURTIDOR: Personaje = { ropa: "#8a5a3a", ropaOscura: "#6a422a", botones: null, delantal: "#5a3a20", sombrero: "gorro", colorSombrero: "#6a4a2a", pelo: "#3a2a1a", bigote: "#3a2a1a", zapatos: "#4a2a1a" };
const VESPASIANO: Personaje = { ropa: "#6a2a7a", ropaOscura: "#4e1e5c", botones: "#e8c04a", bufanda: "#e8c04a", sombrero: "ninguno", pelo: "#bdb6aa", vestido: "#6a2a7a", zapatos: "#7a4a2a", fijo: true };
const TITO: Personaje = { ropa: "#f2ede0", ropaOscura: "#d6cfbc", botones: null, bufanda: "#6a2a7a", sombrero: "ninguno", pelo: "#3a2418", vestido: "#f2ede0", zapatos: "#7a4a2a", fijo: true };
const TURISTA: Personaje = { ropa: "#2f6fb0", ropaOscura: "#25588c", botones: "#f2f2f2", sombrero: "gorra", colorSombrero: ROJO, pelo: "#3a2418", zapatos: "#3a2a20" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre de cada fondo (u, v, profundidad), medido en el mapa de profundidad.
const CA = { u: 0.5, v: 0.9, d: 0.61 };
const LV = { u: 0.5, v: 0.9, d: 0.58 };
const PA = { u: 0.5, v: 0.9, d: 0.45 };
const UR = { u: 0.5, v: 0.9, d: 0.58 };

/** Vasija de barro (ánfora ancha), base en x,y. */
const Vasija: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -60 -230 L 60 -230 L 50 -200 C 120 -170 130 -60 80 -10 L -80 -10 C -130 -60 -120 -170 -50 -200 Z" fill="#c4683a" />
      <path d="M -55 -200 C -95 -210 -105 -170 -80 -150 M 55 -200 C 95 -210 105 -170 80 -150" fill="none" />
      <path d="M -95 -110 Q 0 -90 95 -110" fill="none" stroke="#8a4220" strokeWidth={6} />
      <ellipse cx={0} cy={-230} rx={60} ry={14} fill="#e8c84a" />
    </g>
  </svg>
);

/** Moneda de oro (centro x,y). */
const Moneda: React.FC<{ x: number; y: number; r: number; giro?: number }> = ({ x, y, r, giro = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro})`}>
      <circle r={r} fill="#f2c540" stroke={TINTA} strokeWidth={Math.max(4, r * 0.1)} />
      <circle r={r * 0.72} fill="none" stroke="#c9952a" strokeWidth={r * 0.08} />
      <path d={`M ${-r * 0.25} ${-r * 0.35} q ${r * 0.45} ${-r * 0.1} ${r * 0.35} ${r * 0.3} q ${-r * 0.05} ${r * 0.3} ${-r * 0.4} ${r * 0.35}`} fill="none" stroke="#c9952a" strokeWidth={r * 0.1} strokeLinecap="round" />
    </g>
  </svg>
);

/** Toga colgada / tela. */
const Toga: React.FC<{ x: number; y: number; k: number; f: number; limpia: number }> = ({ x, y, k, f, limpia }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k}) skewX(${Math.sin(f * 0.1) * 4})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
      <path d="M -160 0 L 160 0 L 130 300 L -130 300 Z" fill={limpia > 0.5 ? "#fbfaf4" : "#b8a888"} />
      <path d="M -100 0 L -80 300 M 0 0 L 0 300 M 100 0 L 80 300" fill="none" strokeWidth={3} opacity={0.4} />
      {limpia > 0.5 &&
        [[-60, 80], [70, 150], [-20, 230]].map(([sx, sy], i) => (
          <path key={i} d={`M ${sx} ${sy - 22} L ${sx + 7} ${sy - 7} L ${sx + 22} ${sy} L ${sx + 7} ${sy + 7} L ${sx} ${sy + 22} L ${sx - 7} ${sy + 7} L ${sx - 22} ${sy} L ${sx - 7} ${sy - 7} Z`} fill="#ffe680" strokeWidth={3} />
        ))}
    </g>
  </svg>
);

/** Cofre (arca) abierto y vacío, con una telaraña. */
const Arca: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M -170 -120 L 170 -120 L 150 -260 L -150 -260 Z" fill="#8a5a2a" />
      <rect x={-170} y={-120} width={340} height={180} fill="#a86a32" />
      <rect x={-150} y={-110} width={300} height={40} fill="#3a2418" />
      <rect x={-20} y={-80} width={40} height={50} fill="#e8c04a" />
      <path d="M -150 -110 L -90 -110 M -150 -110 L -150 -70 M -150 -110 L -100 -80 M -130 -110 Q -140 -95 -150 -90 M -110 -110 Q -125 -85 -150 -80" fill="none" stroke="#ddd" strokeWidth={3} />
    </g>
  </svg>
);

/** Sello rojo «IMPUESTO». */
const Sello: React.FC<{ x: number; y: number; k: number; texto: string }> = ({ x, y, k, texto }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-10deg) scale(${k})`, padding: "14px 36px", border: `12px solid ${ROJO}`, borderRadius: 18, color: ROJO, fontFamily: "Montserrat", fontWeight: 900, fontSize: 100, background: "rgba(255,255,255,0.75)" }}>
    {texto}
  </div>
);

// 1 y 14. Gancho y bucle: el romano en la calle, junto a una vasija, con una moneda.
const hacerCalle = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t; // el bucle sale del encuadre inicial y vuelve a él
      return { x: 0.5 + k * 0.03, y: 0.6 - k * 0.02, zoom: 1.1 + k * 0.16 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(CA.u - 0.12, CA.v, CA.d);
    const v = pro(CA.u + 0.14, CA.v - 0.01, CA.d);
    const g = vuelta ? 0 : f;
    return (
      <>
        <Fondo nombre="calle" encuadre={enc} />
        <Vasija x={v.x} y={v.y} k={escalaMuneco(v, 0.3) * 1.1} />
        <Moneda x={v.x} y={v.y - escalaMuneco(v, 0.3) * 340 + Math.sin(g * 0.15) * 14} r={55} />
        <Muneco id="y1" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ROMANO} luz={LUZ_DIA} pose={{ cara: "susto", manoB: { x: 160, y: -300 }, mira: 0.7, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «En la antigua Roma, la orina era un negocio.»
const Negocio: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.12 });
  const ne = E("negocio");
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} desenfoque={10} />
      <TextoEscena x={540} y={360} tam={110 * pop(f, E("orina")) + 1} color="#f2d040">
        orina
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={90 * pop(f, E("orina") + 4) + 1}>=</TextoEscena>
      <TextoEscena x={540} y={640} tam={130 * pop(f, ne) + 1} color={ROJO} giro={-4}>
        negocio
      </TextoEscena>
      {[0, 1, 2, 3, 4].map((i) => (
        <Moneda key={i} x={260 + i * 140} y={980 + Math.sin(f * 0.15 + i) * 20} r={60 * pop(f, ne + i * 2)} giro={i * 20} />
      ))}
    </>
  );
};

// 3. «Los lavanderos la usaban para limpiar las togas, porque al reposar suelta amoniaco.»
const Lavanderos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(LV.u - 0.12, LV.v, LV.d);
  const am = E("amoniaco");
  return (
    <>
      <Fondo nombre="lavanderia" encuadre={enc} />
      <Toga x={720} y={420} k={0.9} f={f} limpia={suave(f, E("togas"), E("togas") + 5)} />
      <TextoEscena x={720} y={880} tam={100 * pop(f, am) + 1} color={ROJO} giro={-4}>
        amoniaco
      </TextoEscena>
      <Muneco id="y3" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={LAVANDERO} luz={LUZ_DIA} pose={{ cara: f >= am ? "chulo" : "normal", andar: f * 0.35, manoA: { x: -120, y: -240 }, manoB: { x: 120, y: -240 }, parpadeo: 6 }} />
    </>
  );
};

// 4. «Por eso dejaban vasijas en las calles, para que la gente orinase en ellas.»
const Vasijas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5 - t * 0.04, y: 0.6, zoom: 1.15 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.15, CA.v, CA.d);
  const va = E("vasijas");
  return (
    <>
      <Fondo nombre="calle" encuadre={enc} />
      {[0, 1, 2].map((i) => {
        const v = pro(CA.u + 0.02 + i * 0.13, CA.v - 0.02 * i, CA.d - 0.05 * i);
        return <Vasija key={i} x={v.x} y={v.y} k={escalaMuneco(v, 0.26) * pop(f, va + i * 3) + 0.001} />;
      })}
      <TextoEscena x={600} y={380} tam={110 * pop(f, va) + 1} color={ROJO} giro={-3}>
        vasijas
      </TextoEscena>
      <Muneco id="y4" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={ROMANO} luz={LUZ_DIA} pose={{ cara: f >= E("orinase") ? "feliz" : "normal", manoB: { x: 170, y: -330 }, mira: 0.7, parpadeo: 3 }} />
    </>
  );
};

// 5. «Los curtidores también la compraban, para ablandar el cuero.»
const Curtidores: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(LV.u - 0.1, LV.v, LV.d);
  const cu = E("cuero");
  const piel = (
    <svg style={{ overflow: "visible" }} width={1} height={1}>
      <path d="M -10 -150 C 60 -170 110 -130 100 -80 C 130 -40 110 20 60 10 C 30 40 -30 30 -40 -10 C -80 -40 -70 -110 -10 -150 Z" fill="#9a6a3a" stroke={TINTA} strokeWidth={6} />
    </svg>
  );
  return (
    <>
      <Fondo nombre="lavanderia" encuadre={enc} desenfoque={4} />
      <TextoEscena x={600} y={380} tam={100 * pop(f, E("curtidores")) + 1}>curtidores</TextoEscena>
      <TextoEscena x={720} y={560} tam={110 * pop(f, cu) + 1} color={ROJO} giro={-4}>
        cuero
      </TextoEscena>
      {[0, 1].map((i) => (
        <Moneda key={i} x={760 + i * 120} y={760} r={50 * pop(f, E("compraban") + i * 3)} />
      ))}
      <Muneco id="y5" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CURTIDOR} luz={LUZ_DIA} pose={{ cara: "chulo", manoB: { x: 150, y: -300 }, enMano: f >= cu - 6 ? piel : undefined, mira: 0.5, parpadeo: 8 }} />
    </>
  );
};

// 6. «Y entonces llegó el emperador Vespasiano, con las arcas vacías tras una guerra civil.»
const Emperador: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(PA.u - 0.12, PA.v, PA.d);
  const ar = E("arcas");
  const llega = suave(f, 0, E("Vespasiano"), lineal);
  return (
    <>
      <Fondo nombre="palacio" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={100 * pop(f, E("Vespasiano")) + 1}>Vespasiano</TextoEscena>
      <Arca x={780} y={1050} k={0.9 * pop(f, ar) + 0.001} />
      <TextoEscena x={780} y={760} tam={90 * pop(f, E("vacías")) + 1} color={ROJO} giro={-4}>
        ¡vacías!
      </TextoEscena>
      <Muneco id="y6" x={p.x - (1 - llega) * 300} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={VESPASIANO} luz={LUZ_INTERIOR} pose={{ cara: f >= ar ? "triste" : "chulo", andar: llega < 1 ? f * 0.3 : undefined, mira: 0.6, parpadeo: 5 }} />
    </>
  );
};

// 7. «Hacia el año setenta, puso un impuesto a la orina de las letrinas públicas.»
const Impuesto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.2 + t * 0.12 };
  };
  const pro = useProyeccion(enc);
  const p = pro(PA.u - 0.14, PA.v, PA.d);
  const im = E("impuesto");
  return (
    <>
      <Fondo nombre="palacio" encuadre={enc} desenfoque={4} />
      <TextoEscena x={540} y={340} tam={120 * pop(f, E("setenta")) + 1} color="#f2d040" giro={-3}>
        año 70
      </TextoEscena>
      <Sello x={540} y={640} k={1.6 - 0.6 * pop(f, im)} texto="IMPUESTO" />
      <Impacto x={540} y={640} t={(f - im - 6) / 8} tam={300} />
      <TextoEscena x={540} y={830} tam={80 * pop(f, E("letrinas")) + 1}>letrinas públicas</TextoEscena>
      <Muneco id="y7" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={VESPASIANO} luz={LUZ_INTERIOR} pose={{ cara: f >= im ? "feliz" : "chulo", manoB: f >= im ? { x: 160, y: -380 } : null, mira: 0.6, parpadeo: 9 }} />
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano de Tito.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="palacio" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="y8" x={540} y={880 + 312 * escala} escala={escala} personaje={TITO} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 9, 10 y 11. Padre e hijo en el palacio: la queja, la moneda en la nariz y la respuesta.
const hacerDialogo = (paso: 0 | 1 | 2): React.FC<{ dur: number }> => {
  const C: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      return { x: 0.5, y: 0.6, zoom: 1.18 + paso * 0.05 + t * 0.1 };
    };
    const pro = useProyeccion(enc);
    const t = pro(PA.u - 0.15, PA.v - 0.04, PA.d);
    const v = pro(PA.u + 0.15, PA.v - 0.04, PA.d);
    const et = escalaMuneco(t, 0.24);
    const ev = escalaMuneco(v, 0.24);
    let caraT: "enfadado" | "susto" | "normal" | "triste" = "normal";
    let caraV: "chulo" | "feliz" | "normal" = "normal";
    let texto: React.ReactNode = null;
    let moneda = 0;
    if (paso === 0) {
      caraT = f >= E("asqueroso") - 4 ? "enfadado" : "normal";
      texto = (
        <TextoEscena x={t.x + 60} y={420} tam={100 * pop(f, E("asqueroso")) + 1} color="#7bc043" giro={-4}>
          ¡qué asco!
        </TextoEscena>
      );
    } else if (paso === 1) {
      moneda = suave(f, E("moneda") - 8, E("moneda") + 4);
      caraT = "normal";
      caraV = "chulo";
      texto = (
        <TextoEscena x={540} y={400} tam={110 * pop(f, E("olía")) + 1} color={ROJO} giro={-3}>
          ¿huele?
        </TextoEscena>
      );
    } else {
      const or = E("orina", 2);
      caraT = f >= or ? "susto" : "normal";
      caraV = f >= or ? "feliz" : "chulo";
      moneda = 1;
      texto = (
        <>
          <TextoEscena x={t.x} y={380} tam={100 * pop(f, E("no")) + 1} giro={-4}>
            «No»
          </TextoEscena>
          <TextoEscena x={540} y={540} tam={90 * pop(f, or) + 1} color="#f2d040" giro={3}>
            ¡viene de la orina!
          </TextoEscena>
        </>
      );
    }
    const narizX = t.x + et * 40;
    const narizY = t.y - et * 330;
    const manoX = v.x - ev * 150;
    const manoY = v.y - ev * 300;
    const mx = manoX + (narizX + 40 - manoX) * moneda;
    const my = manoY + (narizY - manoY) * moneda;
    return (
      <>
        <Fondo nombre="palacio" encuadre={enc} desenfoque={2} />
        <Muneco id={`yt${paso}`} x={t.x} y={t.y} escala={et} personaje={TITO} luz={LUZ_INTERIOR} pose={{ cara: caraT, mira: 0.7, manoA: paso === 0 && f >= E("asqueroso") - 4 ? { x: -150, y: -330 } : null, parpadeo: 5 }} />
        <Muneco id={`yv${paso}`} x={v.x} y={v.y} escala={ev} personaje={VESPASIANO} luz={LUZ_INTERIOR} voltear pose={{ cara: caraV, mira: -0.7, manoB: paso > 0 ? { x: ((mx - v.x) / ev) * -1, y: (my - v.y) / ev } : null, parpadeo: 11 }} />
        {paso > 0 && <Moneda x={mx} y={my - 10} r={34} />}
        {texto}
      </>
    );
  };
  return C;
};

// 12. «De ahí sale la famosa frase en latín: pecunia non olet. El dinero no huele.»
const Pecunia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const pe = E("pecunia");
  return (
    <>
      <Fondo nombre="palacio" encuadre={enc} desenfoque={10} />
      <Halo x={540} y={640} r={360 * suave(f, pe, pe + 10) + 1} semilla={4} color="255,220,120" />
      <TextoEscena x={540} y={340} tam={90 * pop(f, E("famosa")) + 1} letra="tiza" giro={-3}>
        una frase en latín...
      </TextoEscena>
      <TextoEscena x={540} y={540} tam={120 * pop(f, pe) + 1} color="#f2d040" giro={-3}>
        PECUNIA
      </TextoEscena>
      <TextoEscena x={540} y={690} tam={120 * pop(f, E("olet")) + 1} color="#f2d040" giro={-3}>
        NON OLET
      </TextoEscena>
      <Impacto x={540} y={620} t={(f - E("olet")) / 8} tam={320} />
      <TextoEscena x={540} y={960} tam={80 * pop(f, E("dinero")) + 1}>el dinero no huele</TextoEscena>
      <Moneda x={540} y={1140} r={80 * pop(f, E("dinero"))} giro={Math.sin(f * 0.1) * 15} />
    </>
  );
};

// 13. «Y todavía hoy, en Italia, a los urinarios públicos los llaman vespasianos.»
const Urinario: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => {
    const t = suave(g, 0, dur, lineal);
    return { x: 0.5, y: 0.6, zoom: 1.12 + t * 0.15 };
  };
  const pro = useProyeccion(enc);
  const p = pro(UR.u - 0.15, UR.v, UR.d);
  const ve = E("vespasianos");
  return (
    <>
      <Fondo nombre="urinario" encuadre={enc} />
      <TextoEscena x={540} y={340} tam={100 * pop(f, E("Italia")) + 1}>Italia, hoy</TextoEscena>
      <TextoEscena x={600} y={520} tam={110 * pop(f, ve) + 1} color={ROJO} giro={-4}>
        «vespasiano»
      </TextoEscena>
      <Impacto x={600} y={520} t={(f - ve) / 8} tam={280} />
      <Muneco id="y13" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={TURISTA} luz={LUZ_DIA} pose={{ cara: f >= ve ? "feliz" : "normal", andar: f < E("urinarios") ? f * 0.3 : undefined, manoB: f >= E("urinarios") ? { x: 170, y: -360 } : null, mira: 0.7, parpadeo: 2 }} />
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys116",
    fondos: ["calle", "lavanderia", "palacio", "urinario"],
    musica: "marty-gots-a-plan.mp3",
    planos: [
      { C: hacerCalle(false), empieza: null, entrada: "nada" },
      { C: Negocio, empieza: "En la antigua", entrada: "barrido" },
      { C: Lavanderos, empieza: "Los lavanderos", entrada: "barrido" },
      { C: Vasijas, empieza: "Por eso", entrada: "fundido" },
      { C: Curtidores, empieza: "Los curtidores", entrada: "barrido" },
      { C: Emperador, empieza: "Y entonces", entrada: "barrido" },
      { C: Impuesto, empieza: "Hacia", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: hacerDialogo(0), empieza: "Su hijo", entrada: "barrido" },
      { C: hacerDialogo(1), empieza: "Vespasiano le", entrada: "fundido" },
      { C: hacerDialogo(2), empieza: "Tito dijo", entrada: "fundido" },
      { C: Pecunia, empieza: "De ahí", entrada: "barrido" },
      { C: Urinario, empieza: "Y todavía", entrada: "barrido" },
      { C: hacerCalle(true), empieza: "Así que la próxima", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "monedas.wav", en: "negocio" },
      { archivo: "pop.wav", en: "togas" },
      { archivo: "ding.wav", en: "amoniaco" },
      { archivo: "pop.wav", en: "vasijas" },
      { archivo: "monedas.wav", en: "compraban", vol: 0.6 },
      { archivo: "whoosh.wav", en: "Vespasiano" },
      { archivo: "golpe.wav", en: "vacías" },
      { archivo: "impacto.wav", en: "impuesto" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "claxon.wav", en: "asqueroso", vol: 0.4 },
      { archivo: "monedas.wav", en: "moneda" },
      { archivo: "ding.wav", en: "orina", vez: 2 },
      { archivo: "impacto.wav", en: "olet" },
      { archivo: "pop.wav", en: "vespasianos" },
    ],
  },
  ROMANO,
  { bucle: "Así que la próxima" },
);
