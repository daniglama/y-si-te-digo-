// Short 124 · La medusa inmortal (Turritopsis dohrnii) vuelve a ser pólipo. Fondos: laboratorio, mar, fondo, puerto.
// Guion: animadas/124-medusa-inmortal/guion.txt. GANCHO → SPIKE → PUENTE → BUCLE; el último plano repite el primero.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, Impacto, LineasVelocidad, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_DIA, LUZ_INTERIOR, Muneco, Personaje, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const BIOLOGA: Personaje = { ropa: "#f2f2f2", ropaOscura: "#d6d6d6", botones: "#8aa0b8", sombrero: "ninguno", pelo: "#3a2418", moño: true, zapatos: "#2a2a2a" };
const MARINERO: Personaje = { ropa: "#2a3a5a", ropaOscura: "#1e2c46", botones: null, rayas: "#f2f2f2", sombrero: "gorro", colorSombrero: "#c8401a", pelo: "#5a3a20", bigote: "#5a3a20", zapatos: "#1a1a1a" };
const ROSA = "#ff8fb8";
const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

// Suelo libre (u, v, profundidad), medido en los mapas de profundidad.
const LA = { u: 0.5, v: 0.92, d: 0.8 };
const PU = { u: 0.5, v: 0.92, d: 0.8 };

/** Medusa dibujada (centro de la campana en x,y; k ≈ 1 → 200 px de ancho). */
const Medusa: React.FC<{ x: number; y: number; k: number; f: number; vieja?: number; color?: string; fase?: number }> = ({ x, y, k, f, vieja = 0, color = ROSA, fase = 0 }) => {
  const late = Math.sin((f + fase) * 0.18);
  const ancho = 100 * (1 + late * 0.08);
  const gris = (c: string) => (vieja > 0.5 ? "#b8a8b0" : c);
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
      <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        {[-70, -40, -12, 16, 44, 72].map((tx, i) => (
          <path key={i} d={`M ${tx} 20 C ${tx + Math.sin((f + i * 9) * 0.12) * 20} 90 ${tx - Math.sin((f + i * 7) * 0.1) * 20} 150 ${tx + Math.sin((f + i * 5) * 0.14) * 15} ${210 * (1 - vieja * 0.6)}`} fill="none" stroke={gris("#ffc8dc")} strokeWidth={5} />
        ))}
        <path d={`M ${-ancho} 20 C ${-ancho} -110 ${ancho} -110 ${ancho} 20 C ${ancho * 0.5} 34 ${-ancho * 0.5} 34 ${-ancho} 20 Z`} fill={gris(color)} opacity={0.92} />
        <ellipse cx={0} cy={-15} rx={38} ry={26} fill={vieja > 0.5 ? "#9a8890" : "#ff4f86"} strokeWidth={4} />
        <path d={`M ${-ancho * 0.6} -50 C ${-ancho * 0.4} -78 ${-ancho * 0.1} -84 0 -84`} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.7} />
      </g>
    </svg>
  );
};

/** Pólipo: tallo pegado al fondo con brotes (base en x,y). */
const Polipo: React.FC<{ x: number; y: number; k: number; f: number; brotes?: number }> = ({ x, y, k, f, brotes = 0 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={0} rx={70} ry={16} fill="#d87aa0" />
      {[-40, 0, 40].map((sx, i) => {
        const h = 200 + i * 30;
        const ox = sx + Math.sin((f + i * 11) * 0.08) * 14;
        return (
          <g key={i}>
            <path d={`M ${sx} 0 C ${sx} ${-h * 0.4} ${ox} ${-h * 0.7} ${ox} ${-h}`} fill="none" stroke="#e890b4" strokeWidth={16} />
            <path d={`M ${sx} 0 C ${sx} ${-h * 0.4} ${ox} ${-h * 0.7} ${ox} ${-h}`} fill="none" stroke={TINTA} strokeWidth={4} opacity={0.4} />
            <ellipse cx={ox} cy={-h - 14} rx={26} ry={20} fill="#ff9cc4" />
            {[-1, 1].map((s) => (
              <path key={s} d={`M ${ox} ${-h - 24} Q ${ox + s * 30} ${-h - 70} ${ox + s * 46} ${-h - 50}`} fill="none" strokeWidth={4} />
            ))}
            {brotes > 0 && <circle cx={ox + 24} cy={-h * 0.55} r={16 * brotes} fill={ROSA} strokeWidth={4} />}
          </g>
        );
      })}
    </g>
  </svg>
);

/** Acuario de cristal (base en x,y). */
const Acuario: React.FC<{ x: number; y: number; ancho: number; alto: number; children?: React.ReactNode }> = ({ x, y, ancho, alto, children }) => (
  <>
    <div style={{ position: "absolute", left: x - ancho / 2, top: y - alto, width: ancho, height: alto, background: "rgba(110,190,240,0.45)", border: `8px solid ${TINTA}`, borderRadius: 14, overflow: "hidden" }}>
      {children}
    </div>
    <div style={{ position: "absolute", left: x - ancho / 2 - 14, top: y - 10, width: ancho + 28, height: 34, background: "#5a6a7a", border: `8px solid ${TINTA}`, borderRadius: 8 }} />
  </>
);

/** Pez dibujado (centro x,y). */
const Pez: React.FC<{ x: number; y: number; k: number; boca: number }> = ({ x, y, k, boca }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`scale(${k})`} stroke={TINTA} strokeWidth={7} strokeLinejoin="round">
      <path d="M 120 0 L 200 -60 L 200 60 Z" fill="#f2a030" />
      <path d={`M -140 ${-10 - boca * 30} C -100 -100 100 -90 130 0 C 100 90 -100 100 -140 ${10 + boca * 30} L -90 0 Z`} fill="#f6c040" />
      <circle cx={-70} cy={-30} r={16} fill="#ffffff" />
      <circle cx={-74} cy={-30} r={8} fill={TINTA} />
    </g>
  </svg>
);

/** Doble hélice de ADN (centro x,y). */
const Helice: React.FC<{ x: number; y: number; f: number; alto: number; brillo: number }> = ({ x, y, f, alto, brillo }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    {Array.from({ length: 12 }, (_, i) => {
      const yy = -alto / 2 + (i * alto) / 11;
      const a = i * 0.6 + f * 0.08;
      const x1 = Math.sin(a) * 110;
      return (
        <g key={i} stroke={TINTA} strokeWidth={6}>
          <line x1={x1} y1={yy} x2={-x1} y2={yy} stroke={i % 3 === 1 && brillo > 0 ? "#7bff5a" : "#f2d040"} strokeWidth={10} />
          <circle cx={x1} cy={yy} r={18} fill="#4a8af0" />
          <circle cx={-x1} cy={yy} r={18} fill={ROJO} />
        </g>
      );
    })}
  </svg>
);

// 1 y 14. Gancho y bucle: la bióloga junto al acuario con la medusa.
const hacerLab = (vuelta: boolean): React.FC<{ dur: number }> => {
  const Inicio: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, lineal);
      const k = vuelta ? Math.sin(Math.PI * t) : t;
      return { x: 0.5 + k * 0.02, y: 0.62 - k * 0.02, zoom: 1.1 + k * 0.15 };
    };
    const pro = useProyeccion(enc, 0);
    const p = pro(LA.u - 0.14, LA.v, LA.d);
    const e = escalaMuneco(p, 0.3);
    return (
      <>
        <Fondo nombre="laboratorio" encuadre={enc} />
        <Acuario x={p.x + e * 340} y={p.y - e * 10} ancho={e * 330} alto={e * 380}>
          <Halo x={e * 165} y={e * 160} r={e * 140} semilla={3} color="255,140,190" />
          <Medusa x={e * 165} y={e * 150 + Math.sin(f * 0.06) * e * 20} k={e * 0.9} f={f} />
        </Acuario>
        <Muneco id="p1" x={p.x} y={p.y} escala={e} personaje={BIOLOGA} luz={LUZ_INTERIOR} pose={{ cara: "susto", manoB: { x: 170, y: -260 }, mira: 0.8, parpadeo: 12 }} />
      </>
    );
  };
  return Inicio;
};

// 2. «Se llama Turritopsis dohrnii, y mide menos que la uña de tu dedo meñique.»
const Nombre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.12 });
  const me = E("meñique");
  const encoge = suave(f, E("menos"), me, Easing.inOut(Easing.cubic));
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} desenfoque={4} />
      <Medusa x={540} y={880} k={3 - encoge * 1.6} f={f} />
      <TextoEscena x={540} y={330} tam={82 * pop(f, E("Turritopsis")) + 1} color="#f2d040" giro={-3}>
        Turritopsis dohrnii
      </TextoEscena>
      <TextoEscena x={540} y={1180} tam={150 * pop(f, E("uña")) + 1} color={ROJO} giro={3}>
        4,5 mm
      </TextoEscena>
    </>
  );
};

// 3. «Nace como un pólipo pegado al fondo, y de él brotan las medusas.»
const Nace: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const br = E("brotan");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      <Polipo x={540} y={1420} k={2.2 * pop(f, E("pólipo")) + 0.001} f={f} brotes={suave(f, br - 20, br)} />
      {[0, 1, 2].map((i) => {
        const t = suave(f, br + i * 8, br + i * 8 + 50, lineal);
        return t > 0 ? <Medusa key={i} x={480 + i * 90 + t * (i - 1) * 160} y={850 - t * 380} k={0.5 + t * 0.4} f={f} fase={i * 10} /> : null;
      })}
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("pólipo")) + 1} color="#f2d040" giro={-3}>
        pólipo
      </TextoEscena>
    </>
  );
};

// 4. «Pero cuando una medusa adulta envejece, se hiere o pasa hambre, no muere.»
const NoMuere: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const en = E("envejece");
  const mu = E("muere");
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} desenfoque={6} />
      <Medusa x={540} y={950} k={2.4} f={f} vieja={f >= en && f < mu ? 1 : 0} />
      <TextoEscena x={250} y={330} tam={62 * pop(f, en) + 1} giro={-5}>
        vieja
      </TextoEscena>
      <TextoEscena x={540} y={330} tam={62 * pop(f, E("hiere")) + 1} giro={3}>
        herida
      </TextoEscena>
      <TextoEscena x={830} y={330} tam={62 * pop(f, E("hambre")) + 1} giro={-3}>
        hambre
      </TextoEscena>
      <TextoEscena x={540} y={520} tam={130 * pop(f, mu) + 1} color={ROJO} giro={3}>
        ¡NO MUERE!
      </TextoEscena>
      <Impacto x={540} y={520} t={(f - mu) / 8} tam={360} />
    </>
  );
};

// 5. «Encoge sus tentáculos, se hunde y se convierte en una bolita.»
const Encoge: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const hu = E("hunde");
  const bo = E("bolita");
  const baja = suave(f, hu, bo, Easing.inOut(Easing.cubic));
  const bola = suave(f, bo - 6, bo + 6);
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      {bola < 1 && <Medusa x={540} y={760 + baja * 520} k={(2 - suave(f, 0, bo, lineal) * 1.3) * (1 - bola)} f={f} vieja={suave(f, E("tentáculos"), E("tentáculos") + 10)} />}
      {bola > 0 && <div style={{ position: "absolute", left: 540 - 60 * bola, top: 1300 - 60 * bola, width: 120 * bola, height: 120 * bola, borderRadius: "50%", background: "#d87aa0", border: `7px solid ${TINTA}` }} />}
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("Encoge")) + 1} giro={-3}>
        encoge
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={110 * pop(f, bo) + 1} color="#f2d040" giro={3}>
        bolita
      </TextoEscena>
    </>
  );
};

// 6. «En uno o dos días, esa bolita vuelve a ser un pólipo: ha regresado a su infancia.»
const Infancia: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const po = E("pólipo", 1);
  const crece = suave(f, po - 10, po + 20, Easing.out(Easing.back(1.5)));
  const inf = E("infancia");
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      {crece < 0.5 && <div style={{ position: "absolute", left: 480, top: 1240, width: 120, height: 120, borderRadius: "50%", background: "#d87aa0", border: `7px solid ${TINTA}` }} />}
      {crece > 0 && <Polipo x={540} y={1420} k={2.2 * crece + 0.001} f={f} />}
      <TextoEscena x={540} y={330} tam={110 * pop(f, E("días")) + 1} color="#f2d040" giro={-3}>
        1-2 días
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={88 * pop(f, inf) + 1} color={ROJO} giro={3}>
        ¡otra vez bebé!
      </TextoEscena>
      <Halo x={540} y={1100} r={500 * suave(f, inf - 6, inf + 6) + 1} semilla={4} color="255,160,200" />
    </>
  );
};

// 7. «De ese pólipo brotan medusas nuevas, genéticamente idénticas a ella.»
const Clones: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.1 });
  const br = E("brotan", 1);
  return (
    <>
      <Fondo nombre="fondo" encuadre={enc} />
      <Polipo x={540} y={1460} k={1.8} f={f} brotes={1} />
      {[0, 1, 2, 3, 4].map((i) => {
        const t = suave(f, br + i * 6, br + i * 6 + 45, lineal);
        return t > 0 ? <Medusa key={i} x={540 + (i - 2) * 200 * t} y={1000 - t * 380 + (i % 2) * 60} k={0.4 + t * 0.5} f={f} fase={i * 7} /> : null;
      })}
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("idénticas")) + 1} color={ROJO} giro={-3}>
        ¡idénticas!
      </TextoEscena>
    </>
  );
};

// 8. «Y puede repetirlo una y otra vez.»
const Repetir: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const giro = f * 3;
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} desenfoque={10} />
      <svg style={{ position: "absolute", left: 540, top: 900, overflow: "visible" }} width={1} height={1}>
        <g transform={`rotate(${giro})`}>
          <circle r={300} fill="none" stroke="#f2d040" strokeWidth={22} strokeDasharray="160 60" />
        </g>
      </svg>
      <Medusa x={540} y={700} k={0.9} f={f} />
      <Polipo x={540} y={1200} k={0.8} f={f} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, E("repetirlo")) + 1} color="#f2d040" giro={-3}>
        otra vez...
      </TextoEscena>
      <TextoEscena x={540} y={1320} tam={100 * pop(f, E("otra")) + 1} color={ROJO} giro={3}>
        ¡y otra vez!
      </TextoEscena>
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
      <Fondo nombre="laboratorio" encuadre={enc} bloom={0.7} desenfoque={9} />
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      <Muneco id="p9" x={540} y={880 + 312 * escala} escala={escala} personaje={BIOLOGA} luz={LUZ_INTERIOR} pose={{ cara: f >= a ? "susto" : "chulo", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }} />
    </>
  );
};

// 10. «No es invencible: un pez o una enfermedad pueden acabar con ella.»
const Pezes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.2 + suave(g, 0, dur, lineal) * 0.1 });
  const pz = E("pez");
  const llega = suave(f, pz - 4, pz + 30, Easing.out(Easing.cubic));
  return (
    <>
      <Fondo nombre="mar" encuadre={enc} desenfoque={4} />
      <Medusa x={620} y={930} k={1.3} f={f} />
      <Pez x={1400 - llega * 600} y={950} k={1.5} boca={Math.abs(Math.sin(f * 0.3))} />
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("invencible")) + 1} color={ROJO} giro={-3}>
        no es invencible
      </TextoEscena>
      <TextoEscena x={540} y={1300} tam={74 * pop(f, E("enfermedad")) + 1} color="#f2d040" giro={3}>
        ni a las enfermedades
      </TextoEscena>
    </>
  );
};

// 11. «Aun así, ha llegado a mares de todo el mundo, seguramente viajando en el lastre de los barcos.»
const Barcos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.12 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(PU.u - 0.2, PU.v, PU.d);
  const e = escalaMuneco(p, 0.3);
  const la = E("lastre");
  return (
    <>
      <Fondo nombre="puerto" encuadre={enc} />
      <Muneco id="p11" x={p.x} y={p.y} escala={e} personaje={MARINERO} luz={LUZ_DIA} pose={{ cara: f >= la ? "susto" : "normal", mira: 0.8, parpadeo: 6, salto: f >= la ? Math.max(0, 1 - (f - la) / 6) : 0 }} />
      {[0, 1, 2].map((i) => (
        <Medusa key={i} x={p.x + e * (260 + i * 120)} y={p.y - e * (80 + (i % 2) * 70)} k={e * 0.35 * pop(f, la + i * 5) + 0.001} f={f} fase={i * 9} />
      ))}
      <TextoEscena x={540} y={330} tam={80 * pop(f, E("mundo")) + 1} color="#f2d040" giro={-3}>
        todo el mundo
      </TextoEscena>
      <TextoEscena x={540} y={500} tam={70 * pop(f, la) + 1} color={ROJO} giro={3}>
        de polizón en barcos
      </TextoEscena>
    </>
  );
};

// 12. «En dos mil veintidós, científicos españoles de la Universidad de Oviedo leyeron su genoma.»
const Oviedo: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.6, zoom: 1.15 + suave(g, 0, dur, lineal) * 0.12 });
  const pro = useProyeccion(enc);
  const p = pro(LA.u + 0.12, LA.v, LA.d);
  const e = escalaMuneco(p, 0.3);
  const ge = E("genoma");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} />
      <Muneco id="p12" x={p.x} y={p.y} escala={e} personaje={BIOLOGA} luz={LUZ_INTERIOR} pose={{ cara: "feliz", manoA: { x: -160, y: -300 }, mira: -0.7, parpadeo: 7 }} />
      <TextoEscena x={540} y={330} tam={140 * pop(f, E("veintidós")) + 1} color="#f2d040" giro={-3}>
        2022
      </TextoEscena>
      <TextoEscena x={540} y={510} tam={66 * pop(f, E("Oviedo")) + 1} color={ROJO} giro={3}>
        Universidad de Oviedo
      </TextoEscena>
      {f >= ge && <Helice x={p.x - e * 380} y={p.y - e * 420} f={f} alto={e * 500 * pop(f, ge)} brillo={0} />}
    </>
  );
};

// 13. «Tiene copias extra de los genes que reparan el ADN y protegen sus células.»
const Genes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { E } = useVoz();
  const enc = (g: number): EncuadreCuadro => ({ x: 0.5, y: 0.5, zoom: 1.3 + suave(g, 0, dur, lineal) * 0.1 });
  const co = E("copias");
  const re = E("reparan");
  return (
    <>
      <Fondo nombre="laboratorio" encuadre={enc} desenfoque={12} />
      <Helice x={360} y={950} f={f} alto={760} brillo={f >= re ? 1 : 0} />
      <Helice x={720} y={950} f={f + 20} alto={760 * pop(f, co) + 1} brillo={f >= re ? 1 : 0} />
      <TextoEscena x={540} y={330} tam={100 * pop(f, co) + 1} color="#f2d040" giro={-3}>
        copias extra
      </TextoEscena>
      <TextoEscena x={540} y={1440} tam={80 * pop(f, re) + 1} color="#7bff5a" giro={3}>
        reparan el ADN
      </TextoEscena>
    </>
  );
};

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys124",
    fondos: ["laboratorio", "mar", "fondo", "puerto"],
    musica: "mischief-maker.mp3",
    planos: [
      { C: hacerLab(false), empieza: null, entrada: "nada" },
      { C: Nombre, empieza: "Se llama", entrada: "barrido" },
      { C: Nace, empieza: "Nace como", entrada: "barrido" },
      { C: NoMuere, empieza: "Pero cuando", entrada: "fundido" },
      { C: Encoge, empieza: "Encoge", entrada: "barrido" },
      { C: Infancia, empieza: "En uno", entrada: "fundido" },
      { C: Clones, empieza: "De ese", entrada: "barrido" },
      { C: Repetir, empieza: "Y puede", entrada: "fundido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Pezes, empieza: "No es", entrada: "barrido" },
      { C: Barcos, empieza: "Aun así", entrada: "barrido" },
      { C: Oviedo, empieza: "En dos", entrada: "barrido" },
      { C: Genes, empieza: "Tiene copias", entrada: "fundido" },
      { C: hacerLab(true), empieza: "Así que", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "ding.wav", en: "inmortal" },
      { archivo: "pop.wav", en: "uña" },
      { archivo: "pop.wav", en: "brotan" },
      { archivo: "impacto.wav", en: "muere" },
      { archivo: "whoosh.wav", en: "hunde" },
      { archivo: "ding.wav", en: "infancia" },
      { archivo: "pop.wav", en: "idénticas" },
      { archivo: "tictac.wav", en: "repetirlo", vol: 0.6, corta: 40 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "golpe.wav", en: "pez" },
      { archivo: "chapuzon.wav", en: "lastre" },
      { archivo: "ding.wav", en: "Oviedo" },
      { archivo: "impacto.wav", en: "reparan" },
    ],
  },
  BIOLOGA,
  { bucle: "Así que" },
);
