// Short 121 · Los cuervos recuerdan tu cara (máscara de cavernícola, Univ. de Washington, 2006). Fondos: campus, bosque, laboratorio.
// Guion: animadas/121-cuervos-caras/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const CIENTIFICA: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d6d6d6", botones: "#8aa0b8", sombrero: "ninguno", pelo: "#3a2418", moño: true, zapatos: "#2a2a2a" };
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad) medido en los mapas de profundidad.
const CA = { u: 0.42, v: 0.95, d: 0.75 };
const BO = { u: 0.5, v: 0.9, d: 0.5 };
const LA = { u: 0.5, v: 0.9, d: 0.6 };

/** Cuervo dibujado (patas en x,y). vuela: aleteo; grita: pico abierto; color: plumas. */
const Cuervo: React.FC<{ x: number; y: number; k: number; f?: number; vuela?: boolean; grita?: boolean; voltear?: boolean; anilla?: boolean; color?: string }> = ({ x, y, k, f = 0, vuela, grita, voltear, anilla, color = "#1c1c24" }) => {
  const ala = vuela ? Math.sin(f * 0.8) * 45 : 0;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${voltear ? -k : k} ${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round">
        {!vuela && <path d="M -10 -20 L -14 0 M 12 -20 L 10 0" stroke="#3a3a3a" strokeWidth={7} />}
        {anilla && <rect x={-22} y={-14} width={16} height={10} fill="#e8c04a" strokeWidth={3} />}
        <path d="M -80 -60 L -130 -40 L -120 -70 Z" fill={color} />
        <ellipse cx={0} cy={-60} rx={70} ry={45} fill={color} />
        <circle cx={55} cy={-105} r={34} fill={color} />
        {grita ? (
          <>
            <path d="M 82 -115 L 130 -125 L 86 -104 Z" fill="#6a6a72" />
            <path d="M 84 -100 L 128 -88 L 84 -94 Z" fill="#6a6a72" />
          </>
        ) : (
          <path d="M 82 -115 L 130 -105 L 84 -96 Z" fill="#6a6a72" />
        )}
        <circle cx={62} cy={-112} r={8} fill="#ffffff" strokeWidth={3} />
        <circle cx={64} cy={-112} r={3.5} fill={TINTA} stroke="none" />
        <path d={`M -30 -70 Q 10 ${-70 - ala * 2} 50 -60 Q 10 ${-40 - ala} -30 -70 Z`} fill="#33333d" />
      </g>
    </svg>
  );
};

/** Máscara sobre la cabeza de un muñeco (x,y = pies; e = escala). tipo cavernicola | neutra; del revés gira 180°. */
const Mascara: React.FC<{ x: number; y: number; e: number; tipo?: "cavernicola" | "neutra"; reves?: boolean; k?: number }> = ({ x, y, e, tipo = "cavernicola", reves, k = 1 }) => (
  <svg style={{ position: "absolute", left: x, top: y - 312 * e, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${e * k}) rotate(${reves ? 180 : 0})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      {tipo === "cavernicola" ? (
        <>
          <path d="M -95 -40 C -110 -120 110 -120 95 -40 L 90 60 C 60 120 -60 120 -90 60 Z" fill="#c8945a" />
          <path d="M -100 -50 C -80 -130 80 -130 100 -50 L 80 -70 L 60 -45 L 30 -75 L 0 -50 L -30 -75 L -60 -45 L -80 -70 Z" fill="#4a2e18" />
          <path d="M -70 -20 L -20 -30 M 20 -30 L 70 -20" strokeWidth={14} />
          <circle cx={-40} cy={5} r={13} fill={TINTA} />
          <circle cx={40} cy={5} r={13} fill={TINTA} />
          <path d="M -15 20 L 0 45 L 15 20" fill="#b07a44" />
          <path d="M -40 75 Q 0 55 40 75" fill="none" />
        </>
      ) : (
        <>
          <ellipse cx={0} cy={0} rx={95} ry={110} fill="#f2e0c8" />
          <path d="M -95 -40 C -90 -110 90 -110 95 -40 C 60 -70 -60 -70 -95 -40 Z" fill="#9a9a9a" />
          <rect x={-60} y={-15} width={40} height={24} rx={10} fill="none" />
          <rect x={20} y={-15} width={40} height={24} rx={10} fill="none" />
          <path d="M -20 -3 L 20 -3" />
          <path d="M -30 65 Q 0 80 30 65" fill="none" />
        </>
      )}
    </g>
  </svg>
);

/** Bocadillo de graznido. */
const Cra: React.FC<{ x: number; y: number; t: number; giro?: number }> = ({ x, y, t, giro = -6 }) =>
  t <= 0 ? null : (
    <TextoEscena x={x} y={y} tam={70 * Math.min(1, t * 3)} color={ROJO} giro={giro}>
      ¡CRA!
    </TextoEscena>
  );

// 1 y 15. Gancho y bucle: la científica en el camino del campus, con un cuervo en la rama baja que la mira.
const hacerCampus = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(CA.u - 0.05, CA.v, CA.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="campus" encuadre={enc} />
        <Muneco id="c1" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: "susto", mira: 0.8, parpadeo: 12 }} />
        <Cuervo x={p.x + e * 280} y={p.y - e * 40} k={e * 1.1} f={f} grita={f % 40 < 12} voltear />
      </>
    );
  };
  return Inicio;
};

// 2. «En dos mil seis, unos científicos de Seattle hicieron un experimento.»
const Seattle: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.1, CA.v, CA.d);
  return (
    <>
      <Fondo nombre="campus" encuadre={enc} />
      <TextoEscena x={600} y={330} tam={150 * pop(f, E("seis")) + 1} color="#f2d040" giro={-3}>
        2006
      </TextoEscena>
      <TextoEscena x={600} y={490} tam={90 * pop(f, E("Seattle")) + 1}>Seattle</TextoEscena>
      <Muneco id="c2" x={p.x} y={p.y} escala={escalaMuneco(p, 0.3)} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: f >= E("experimento") ? "chulo" : "normal", manoB: f >= E("experimento") ? { x: 170, y: -420 } : null, mira: 0.5, parpadeo: 5 }} />
    </>
  );
};

// 3. «Se pusieron una máscara de cavernícola y atraparon a siete cuervos.»
const Caverni: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.12, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  const m = E("cavernícola");
  const s = E("siete");
  return (
    <>
      <Fondo nombre="campus" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={68 * pop(f, m) + 1} giro={-3}>
        máscara de cavernícola
      </TextoEscena>
      <TextoEscena x={600} y={490} tam={140 * pop(f, s) + 1} color={ROJO} giro={3}>
        7
      </TextoEscena>
      <Muneco id="c3" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: "normal", manoB: { x: 190, y: -250 }, parpadeo: 5 }} />
      {f >= E("máscara") && <Mascara x={p.x} y={p.y} e={e} k={pop(f, E("máscara"))} />}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Cuervo key={i} x={p.x + e * (260 + (i % 4) * 120)} y={p.y - e * (i < 4 ? 0 : 140)} k={e * 0.6 * pop(f, s + i * 2) + 0.001} f={f + i * 5} />
      ))}
    </>
  );
};

// 4. «Los anillaron y los soltaron, sin hacerles ningún daño.»
const Anillas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const so = E("soltaron");
  const vuelo = suave(f, so, so + 30, Easing.in(Easing.quad));
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={6} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("anillaron")) + 1} color="#f2d040" giro={-3}>
        anillados
      </TextoEscena>
      <Cuervo x={540 + vuelo * 500} y={1150 - vuelo * 700} k={2.2} f={f} vuela={f >= so} anilla />
      <TextoEscena x={540} y={1180} tam={100 * pop(f, E("daño")) + 1} color="#7bc043" giro={3}>
        ¡sin daño!
      </TextoEscena>
    </>
  );
};

// 5. «Desde entonces, cada vez que alguien paseaba con esa máscara, los cuervos lo perseguían graznando y se lanzaban en picado.»
const Persecucion: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5 - suave(g, 0, dur, lineal) * 0.03, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.15 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  const gr = E("graznando");
  const la = E("lanzaban");
  const picado = suave(f, la, la + 14, Easing.in(Easing.quad));
  return (
    <>
      <Fondo nombre="campus" encuadre={enc} />
      <Muneco id="c5" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: f >= gr ? "susto" : "normal", andar: f * 0.35, correr: f >= gr, manoA: f >= la ? { x: -150, y: -480 } : null, manoB: f >= la ? { x: 150, y: -480 } : null, parpadeo: 3 }} />
      <Mascara x={p.x} y={p.y} e={e} />
      {[0, 1, 2].map((i) => (
        <Cuervo key={i} x={p.x - 300 + i * 260 + Math.sin(f * 0.1 + i) * 40} y={p.y - e * 640 + (f >= la && i === 1 ? picado * e * 450 : Math.sin(f * 0.15 + i) * 30)} k={e * 0.9 * pop(f, E("perseguían") + i * 3) + 0.001} f={f + i * 7} vuela grita={f >= gr && (f + i * 9) % 24 < 12} voltear={i === 2} />
      ))}
      <Cra x={300} y={360} t={(f - gr) / 20} />
      <Cra x={780} y={450} t={(f - gr - 6) / 20} giro={6} />
      <TextoEscena x={540} y={560} tam={90 * pop(f, la) + 1} color="#f2d040" giro={-3}>
        ¡en picado!
      </TextoEscena>
    </>
  );
};

// 6. «Con otra máscara, o con la cara descubierta, ni caso.»
const NiCaso: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.1, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  const de = E("descubierta");
  return (
    <>
      <Fondo nombre="campus" encuadre={enc} />
      <Muneco id="c6" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: "feliz", parpadeo: 7 }} />
      {f < de && <Mascara x={p.x} y={p.y} e={e} tipo="neutra" k={pop(f, E("otra"))} />}
      <Cuervo x={p.x + e * 270} y={p.y} k={e * 1.1} f={f} />
      <TextoEscena x={600} y={400} tam={120 * pop(f, E("caso")) + 1} color="#7bc043" giro={-3}>
        ni caso
      </TextoEscena>
    </>
  );
};

// 7. «Y daba igual el disfraz: con sombrero o puesta del revés, la reconocían.»
const Disfraz: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.1, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  const rv = E("revés");
  const rc = E("reconocían");
  return (
    <>
      <Fondo nombre="campus" encuadre={enc} />
      <Muneco id="c7" x={p.x} y={p.y} escala={e} personaje={{ ...CIENTIFICA, sombrero: f >= E("sombrero") && f < rv ? "bombin" : "ninguno", colorSombrero: "#2a2a2a" }} luz={LUZ_DIA} pose={{ cara: f >= rc ? "susto" : "chulo", parpadeo: 7 }} />
      <Mascara x={p.x} y={p.y} e={e} reves={f >= rv} />
      <Cuervo x={p.x + e * 270} y={p.y} k={e * 1.1} f={f} grita={f >= rc && f % 16 < 8} />
      <TextoEscena x={600} y={330} tam={100 * pop(f, E("disfraz")) + 1} giro={-3}>
        ¿disfraz?
      </TextoEscena>
      <Cra x={700} y={500} t={(f - rc) / 20} />
      <Impacto x={700} y={500} t={(f - rc) / 8} tam={260} />
    </>
  );
};

// 8. «Pero esto es de lo que nadie habla...» Primer plano de la científica.
const Nadie: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.4 + suave(g, 0, dur, lineal) * 0.1 });
  const a = E("nadie");
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return (
    <>
      <Fondo nombre="campus" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="c8" x={540} y={880 + 312 * escala} escala={escala} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

/** Fila de cuervos; los `rojos` primeros gritan en rojo. */
const Fila: React.FC<{ n: number; rojos: number; f: number; desde: number; y: number }> = ({ n, rojos, f, desde, y }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = 540 + (i - (n - 1) / 2) * 230;
      return <Cuervo key={i} x={x} y={y} k={1.1 * pop(f, desde + i * 3) + 0.001} f={f} grita={i < rojos && f % 20 < 10} color={i < rojos ? "#7a1418" : "#1c1c24"} />;
    })}
  </>
);

// 9. «Al principio, solo uno de cada cuatro cuervos les gritaba.»
const Uno4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.25 + suave(g, 0, dur, lineal) * 0.1 });
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} desenfoque={8} />
      <TextoEscena x={540} y={400} tam={140 * pop(f, E("cuatro")) + 1} color={ROJO} giro={-3}>
        1 de cada 4
      </TextoEscena>
      <Fila n={4} rojos={1} f={f} desde={E("uno")} y={1000} />
      <TextoEscena x={540} y={1150} tam={70 * pop(f, E("gritaba")) + 1} color="#f2d040">
        26 %
      </TextoEscena>
    </>
  );
};

// 10. «Tres años después, eran dos de cada tres.»
const Dos3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.55, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const t = E("cada tres");
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} desenfoque={8} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("Tres")) + 1} color="#f2d040">
        3 años después
      </TextoEscena>
      <TextoEscena x={540} y={490} tam={140 * pop(f, t) + 1} color={ROJO} giro={-3}>
        2 de cada 3
      </TextoEscena>
      <Impacto x={540} y={490} t={(f - t) / 8} tam={320} />
      <Fila n={3} rojos={2} f={f} desde={E("eran")} y={1000} />
      <TextoEscena x={540} y={1150} tam={70 * pop(f, t + 6) + 1} color="#f2d040">
        66 %
      </TextoEscena>
    </>
  );
};

// 11. «Cuervos que nunca fueron atrapados habían aprendido de los demás quién era el peligro.»
const Aprenden: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const ap = E("aprendido");
  const pe = E("peligro");
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("nunca")) + 1} giro={-3}>
        nunca atrapados
      </TextoEscena>
      <Cuervo x={300} y={1150} k={1.3} f={f} grita={f >= ap && f % 20 < 10} color="#7a1418" />
      <Cuervo x={780} y={1150} k={1.3 * pop(f, E("atrapados")) + 0.001} f={f} voltear grita={f >= pe && f % 20 < 10} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <path d={`M 420 950 Q 540 ${850 - 60 * suave(f, ap, ap + 10)} 660 950`} fill="none" stroke={ROJO} strokeWidth={14} strokeDasharray="30 20" opacity={suave(f, ap, ap + 6)} />
      </svg>
      <TextoEscena x={540} y={520} tam={90 * pop(f, ap) + 1} color="#f2d040" giro={2}>
        ¡se lo cuentan!
      </TextoEscena>
      <TextoEscena x={540} y={680} tam={90 * pop(f, pe) + 1} color={ROJO} giro={-3}>
        peligro
      </TextoEscena>
    </>
  );
};

// 12. «Y la alarma se extendió a más de un kilómetro de allí.»
const Kilometro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.45 - suave(g, 0, dur, lineal) * 0.05, zoom: 1.2 - suave(g, 0, dur, lineal) * 0.1 });
  const al = E("alarma");
  const km = E("kilómetro");
  return (
    <>
      <Fondo nombre="bosque" encuadre={enc} />
      {[0, 1, 2].map((i) => (
        <Halo key={i} x={540} y={900} r={(200 + i * 220) * suave(f, al + i * 6, al + i * 6 + 20) + 1} semilla={i + 2} color="255,80,80" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <Cuervo key={i} x={160 + i * 190} y={700 + (i % 2) * 160 + Math.sin(f * 0.1 + i) * 20} k={0.8 * pop(f, al + i * 4) + 0.001} f={f + i * 4} vuela />
      ))}
      <TextoEscena x={540} y={1150} tam={140 * pop(f, km) + 1} color={ROJO} giro={-3}>
        +1,2 km
      </TextoEscena>
    </>
  );
};

// 13. «Años después, seguían graznándole, aunque la vieran muy pocas veces.»
const Siguen: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(CA.u - 0.1, CA.v, CA.d);
  const e = escalaMuneco(p, 0.3);
  const g = E("graznándole");
  return (
    <>
      <Fondo nombre="campus" encuadre={enc} />
      <Muneco id="c13" x={p.x} y={p.y} escala={e} personaje={CIENTIFICA} luz={LUZ_DIA} pose={{ cara: f >= g ? "susto" : "normal", gota: suave(f, g, dur, lineal), parpadeo: 2 }} />
      <Mascara x={p.x} y={p.y} e={e} />
      <Cuervo x={p.x + e * 270} y={p.y} k={e * 1.1} f={f} grita={f >= g && f % 16 < 8} />
      <Cra x={720} y={480} t={(f - g) / 20} />
      <TextoEscena x={540} y={330} tam={90 * pop(f, E("pocas")) + 1} color="#f2d040" giro={-3}>
        muy pocas veces
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys121",
    fondos: ["campus", "bosque", "laboratorio"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerCampus(false), empieza: null, entrada: "nada" },
      { C: Seattle, empieza: "En dos", entrada: "barrido" },
      { C: Caverni, empieza: "Se pusieron", entrada: "barrido" },
      { C: Anillas, empieza: "Los anillaron", entrada: "fundido" },
      { C: Persecucion, empieza: "Desde entonces", entrada: "barrido" },
      { C: NiCaso, empieza: "Con otra", entrada: "barrido" },
      { C: Disfraz, empieza: "Y daba", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Uno4, empieza: "Al principio", entrada: "barrido" },
      { C: Dos3, empieza: "Tres años", entrada: "fundido" },
      { C: Aprenden, empieza: "Cuervos que nunca", entrada: "barrido" },
      { C: Kilometro, empieza: "Y la alarma", entrada: "fundido" },
      { C: Siguen, empieza: "Años después", vez: 1, entrada: "barrido" },
      { C: hacerCampus(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "impacto.wav", en: "seis" },
      { archivo: "pop.wav", en: "cavernícola" },
      { archivo: "pop.wav", en: "siete" },
      { archivo: "ding.wav", en: "anillaron" },
      { archivo: "whoosh.wav", en: "soltaron" },
      { archivo: "claxon.wav", en: "graznando", vol: 0.3 },
      { archivo: "whoosh2.wav", en: "lanzaban" },
      { archivo: "pop.wav", en: "caso" },
      { archivo: "golpe.wav", en: "reconocían" },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "cuatro" },
      { archivo: "impacto.wav", en: "cada tres" },
      { archivo: "ding.wav", en: "aprendido" },
      { archivo: "whoosh.wav", en: "alarma" },
      { archivo: "golpe.wav", en: "graznándole" },
    ],
  },
  CIENTIFICA,
  { bucle: "Así que" },
);
