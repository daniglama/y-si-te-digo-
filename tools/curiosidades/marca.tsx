// Marca «¿Y si te digo?» para Curiosidades Animadas (negro, rojo #e5141e y blanco).
// conMarca(idea, personaje) añade:
//   · al primer plano, la burbuja «¿Y si te digo...?» (visible desde el fotograma 0 hasta que termina la pregunta del gancho);
//   · un plano final de cierre (logo, «Descubre algo nuevo cada semana», SUSCRÍBETE, @Ysitedigo-world y el muñeco saludando),
//     que empieza en la palabra «Suscríbete»; los subtítulos se quitan ahí.
// El guion SIEMPRE empieza por «¿Y si te digo... que …?» y termina con «Suscríbete, y descubre algo nuevo cada semana.»
// Lo copia tools/curiosidades/parche.py a src/marca.tsx (no lo edites dentro de la plantilla, edítalo en el repo).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { clamp, suave } from "./motor/cine";
import { LINEA, LUZ_NOCHE, Muneco, Personaje, Punto, TINTA } from "./motor/muneco";
import { FPS, useVoz } from "./motor/voz";
import { ACERCON, SOLAPE } from "./motor/escena";
import { IdeaDef } from "./motor/video";

export const ROJO = "#e5141e";

/** La burbuja de la marca: «¿Y si te digo...?» en blanco sobre bocadillo rojo con borde de tinta. */
export const Burbuja: React.FC<{ x: number; y: number; escala: number; giro?: number }> = ({ x, y, escala, giro = -3 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${giro}deg) scale(${escala})` }}>
    <div
      style={{
        position: "relative",
        padding: "26px 52px 32px",
        borderRadius: 60,
        background: ROJO,
        border: `${LINEA + 3}px solid ${TINTA}`,
        boxShadow: "0 14px 0 rgba(0,0,0,0.45), 0 0 60px rgba(229,20,30,0.55)",
        fontFamily: "Montserrat",
        fontWeight: 900,
        fontStyle: "italic",
        fontSize: 86,
        lineHeight: 1,
        color: "#fff",
        whiteSpace: "nowrap",
        WebkitTextStroke: `8px ${TINTA}`,
        paintOrder: "stroke fill",
      }}
    >
      ¿Y si te digo...?
      <svg width={90} height={70} style={{ position: "absolute", left: 90, bottom: -62, overflow: "visible" }}>
        <path d="M 0 0 L 70 0 L 10 60 Z" fill={ROJO} stroke={TINTA} strokeWidth={LINEA + 3} strokeLinejoin="round" />
        <rect x={4} y={-14} width={62} height={16} fill={ROJO} />
      </svg>
    </div>
  </div>
);

/** Envuelve el primer plano con la burbuja; se va al terminar la primera pregunta («…?») del guion. */
const conGancho = (Plano: React.FC<{ dur: number }>): React.FC<{ dur: number }> => {
  const Gancho: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { S, tiempos } = useVoz();
    const pregunta = tiempos.palabras.find((w) => w.p.includes("?"));
    const sale = S(pregunta ? pregunta.fin : 3);
    const latido = 1 + Math.sin(f * 0.25) * 0.025;
    const entra = interpolate(f, [0, 8], [0.92, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
    const fuera = suave(f, sale, sale + 10);
    return (
      <>
        <Plano dur={dur} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.65), rgba(0,0,0,0) 32%)", opacity: 1 - fuera }} />
        <div style={{ opacity: 1 - fuera }}>
          <Burbuja x={540} y={400 - fuera * 120} escala={entra * latido} />
        </div>
      </>
    );
  };
  return Gancho;
};

const INTERROGACIONES = [
  { x: 150, y: 520, t: 150, g: -14, v: 0.9 },
  { x: 930, y: 470, t: 120, g: 12, v: 1.2 },
  { x: 110, y: 1050, t: 110, g: 10, v: 1.1 },
  { x: 960, y: 1000, t: 170, g: -8, v: 0.8 },
  { x: 880, y: 1420, t: 100, g: 16, v: 1.3 },
  { x: 200, y: 1500, t: 130, g: -10, v: 1.0 },
];

/** Plano de cierre. `palo`: si el protagonista lleva algo largo (como en la idea del despertador). */
const hacerCierre = (personaje: Personaje, palo?: Punto): React.FC<{ dur: number }> => {
  const Cierre: React.FC<{ dur: number }> = () => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const boton = E("descubre");
    const pop = (a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, (x) => x));
    const pulso = 1 + Math.max(0, Math.sin((f - boton) * 0.3)) * 0.05 * (f > boton + 9 ? 1 : 0);
    const saluda = Math.sin(f * 0.35);
    return (
      <AbsoluteFill style={{ background: "#050505", overflow: "hidden" }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(229,20,30,0.38), rgba(229,20,30,0.08) 45%, rgba(0,0,0,0) 70%)" }} />
        {INTERROGACIONES.map((q, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: q.x,
              top: q.y + Math.sin(f * 0.05 * q.v + i) * 18,
              transform: `translate(-50%, -50%) rotate(${q.g + Math.sin(f * 0.04 + i) * 6}deg)`,
              fontFamily: "Montserrat",
              fontWeight: 900,
              fontStyle: "italic",
              fontSize: q.t,
              color: i % 2 ? "rgba(229,20,30,0.35)" : "rgba(255,255,255,0.12)",
              opacity: suave(f, i * 2, i * 2 + 10),
            }}
          >
            ?
          </div>
        ))}
        <Burbuja x={540} y={400} escala={pop(0) * (1 + Math.sin(f * 0.2) * 0.02)} />
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 640,
            transform: `translate(-50%, -50%) scale(${pop(6)})`,
            fontFamily: "Montserrat",
            fontWeight: 800,
            fontSize: 50,
            color: "#fff",
            textAlign: "center",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          Descubre algo nuevo
          <br />
          <span style={{ color: ROJO, fontWeight: 900 }}>cada semana</span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 820,
            transform: `translate(-50%, -50%) scale(${pop(boton) * pulso}) rotate(-2deg)`,
            padding: "22px 64px 26px",
            borderRadius: 26,
            background: ROJO,
            border: `${LINEA}px solid #fff`,
            boxShadow: "0 10px 0 #7a0a10, 0 0 50px rgba(229,20,30,0.6)",
            fontFamily: "Montserrat",
            fontWeight: 900,
            fontStyle: "italic",
            fontSize: 66,
            color: "#fff",
            letterSpacing: 1,
            whiteSpace: "nowrap",
          }}
        >
          ▶ SUSCRÍBETE
        </div>
        <div style={{ position: "absolute", left: 540, top: 945, transform: "translate(-50%, -50%)", opacity: suave(f, boton + 6, boton + 14), fontFamily: "Montserrat", fontWeight: 700, fontSize: 40, color: "#d8d8d8", whiteSpace: "nowrap" }}>
          @Ysitedigo-world
        </div>
        <Muneco
          id="cierre"
          x={540}
          y={1440 + (1 - pop(3)) * 400}
          escala={0.78}
          personaje={{ ...personaje, fijo: true }}
          luz={LUZ_NOCHE}
          pose={{ cara: "feliz", parpadeo: 9, manoB: { x: 150 + saluda * 30, y: -340 - Math.abs(saluda) * 20 }, palo: palo ?? null }}
        />
      </AbsoluteFill>
    );
  };
  return Cierre;
};

/** BUCLE: envuelve el último plano. Desde la palabra del bucle aparece SUSCRÍBETE + @Ysitedigo-world (sin voz);
 *  en el último segundo vuelve la burbuja «¿Y si te digo...?» en el mismo sitio que en el fotograma 0 y el botón se va,
 *  así el final enlaza con el principio cuando YouTube repite el Short. */
const conBucle = (Plano: React.FC<{ dur: number }>, desde: string): React.FC<{ dur: number }> => {
  const Bucle: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E, S, tiempos } = useVoz();
    const ini = E(desde);
    // El motor mete un acercón (×ACERCON) a mitad de los planos largos y lo deja hasta el final: en el plano del
    // bucle lo deshacemos (mismo cálculo que motor/video.tsx) para que el último fotograma sea igual que el primero.
    const inicio = -S(0);
    const corte = inicio + SOLAPE;
    const finPlano = inicio + dur;
    const medio = (corte + finPlano) / 2;
    const enPalabra = tiempos.palabras.map((w) => Math.round(w.ini * FPS)).filter((g) => g > corte + 0.9 * FPS && g < finPlano - 0.9 * FPS);
    const golpe = finPlano - corte >= 2.2 * FPS && enPalabra.length ? enPalabra.reduce((a, b) => (Math.abs(b - medio) < Math.abs(a - medio) ? b : a)) - inicio : undefined;
    const deshaz = golpe !== undefined && f >= golpe;
    const pop = (a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, (x) => x));
    const burbuja = dur - 30; // 1 s antes del final
    const fueraBoton = suave(f, burbuja - 6, burbuja + 6);
    const latido = 1 + Math.sin(f * 0.25) * 0.025;
    return (
      <AbsoluteFill style={{ transform: deshaz ? `scale(${1 / ACERCON})` : undefined, transformOrigin: "50% 1265px" }}>
        <Plano dur={dur} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.65), rgba(0,0,0,0) 32%)", opacity: Math.max(suave(f, ini, ini + 8) * (1 - fueraBoton) * 0.8, suave(f, burbuja, burbuja + 6)) }} />
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 420,
            transform: `translate(-50%, -50%) scale(${pop(ini) * (1 - fueraBoton) + 0.0001}) rotate(-2deg)`,
            padding: "18px 52px 22px",
            borderRadius: 24,
            background: ROJO,
            border: `${LINEA}px solid #fff`,
            boxShadow: "0 10px 0 #7a0a10, 0 0 50px rgba(229,20,30,0.6)",
            fontFamily: "Montserrat",
            fontWeight: 900,
            fontStyle: "italic",
            fontSize: 58,
            color: "#fff",
            whiteSpace: "nowrap",
          }}
        >
          ▶ SUSCRÍBETE
        </div>
        <div style={{ position: "absolute", left: 540, top: 525, transform: "translate(-50%, -50%)", opacity: suave(f, ini + 6, ini + 14) * (1 - fueraBoton), fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, color: "#fff", WebkitTextStroke: `6px ${TINTA}`, paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
          @Ysitedigo-world
        </div>
        {f >= burbuja && <Burbuja x={540} y={400} escala={interpolate(f, [burbuja, burbuja + 8], [0.92, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) * latido} />}
      </AbsoluteFill>
    );
  };
  return Bucle;
};

/** Añade la marca a una idea.
 *  · Con `bucle` (lo normal desde el 03/12): el guion NO dice «Suscríbete»; `bucle` = primeras palabras de la última
 *    frase (la que regresa al gancho). El último plano debe repetir el escenario y encuadre del primero.
 *  · Sin `bucle` (Shorts 101–107): el guion termina en «Suscríbete, y descubre algo nuevo cada semana.» y se añade
 *    el plano de cierre negro. */
export const conMarca = (idea: IdeaDef, personaje: Personaje, opciones: { palo?: Punto; bucle?: string } = {}): IdeaDef => {
  const [primero, ...resto] = idea.planos;
  if (opciones.bucle) {
    const ultimo = resto.length ? resto[resto.length - 1] : null;
    if (!ultimo) throw new Error("El modo bucle necesita al menos dos planos");
    return {
      ...idea,
      planos: [{ ...primero, C: conGancho(primero.C) }, ...resto.slice(0, -1), { ...ultimo, C: conBucle(ultimo.C, opciones.bucle) }],
      sonidos: [{ archivo: "pop.wav", en: "Y si te digo", vol: 0.8 }, ...idea.sonidos, { archivo: "ding.wav", en: opciones.bucle, vol: 0.7 }],
    };
  }
  return {
    ...idea,
    subtitulosHasta: "Suscríbete",
    planos: [{ ...primero, C: conGancho(primero.C) }, ...resto, { C: hacerCierre(personaje, opciones.palo), empieza: "Suscríbete", entrada: "barrido" }],
    sonidos: [{ archivo: "pop.wav", en: "Y si te digo", vol: 0.8 }, ...idea.sonidos, { archivo: "ding.wav", en: "descubre" }],
  };
};

