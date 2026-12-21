// Short 158 · La fotocopiadora que nadie quería: Chester Carlson (oficina de patentes, artritis) experimentó en su cocina
// y en un cuartito de Astoria; 22/10/1938, primera copia xerográfica «10-22-38 ASTORIA» (placa de zinc con azufre,
// carga por frotamiento, luz, licopodio); >20 empresas lo rechazaron (IBM, GE, Kodak, RCA); Battelle (1944), Haloid
// (1947), Xerox 914 (1959). Fuentes: APS News; Lemelson-MIT; The Henry Ford; ASME; Smithsonian NMAH.
import React from "react";
import { Easing, useCurrentFrame } from "remotion";
import { suave } from "../motor/cine";
import { EncuadreCuadro } from "../motor/parallax";
import { Fondo, Halo, LineasVelocidad, Proyeccion, TextoEscena, escalaMuneco, useProyeccion } from "../motor/escena";
import { LUZ_ATARDECER, LUZ_DIA, LUZ_INTERIOR, LUZ_NOCHE, Luz, Muneco, Personaje, Pose, TINTA } from "../motor/muneco";
import { useVoz } from "../motor/voz";
import { IdeaDef } from "../motor/video";
import { ROJO, conMarca } from "../marca";

const CARLSON: Personaje = { ropa: "#4a4a5a", ropaOscura: "#3a3a48", botones: "#d8d8d8", bufanda: "#f2f2f2", sombrero: "ninguno", pelo: "#2a2018", zapatos: "#1a1a1a", fijo: true };
const EJECUTIVO: Personaje = { ropa: "#2a2a3a", ropaOscura: "#1e1e2a", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "bombin", colorSombrero: "#1a1a1a", pelo: "#8a8a8a", bigote: "#8a8a8a", zapatos: "#1a1a1a" };
const EJECUTIVO2: Personaje = { ropa: "#3a3028", ropaOscura: "#2a221c", botones: "#c8c8c8", bufanda: "#f2f2f2", sombrero: "chistera", colorSombrero: "#1a1a1a", pelo: "#5a4a3a", zapatos: "#1a1a1a" };
const D_LAB = 0.65;
const D_DES = 0.63;
const D_OFI = 0.85;
const D_COC = 0.78;

const lineal = (x: number) => x;
const pop = (f: number, a: number) => Easing.out(Easing.back(2.2))(suave(f, a, a + 9, lineal));

const Cartel: React.FC<{ x: number; y: number; s: number; giro?: number; fondo?: string; color?: string; tam?: number; children: React.ReactNode }> = ({ x, y, s, giro = -3, fondo = "#f6ecd0", color = TINTA, tam = 54, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${s + 0.001})`, background: fondo, border: `8px solid ${TINTA}`, borderRadius: 16, padding: "16px 30px", fontFamily: "Montserrat", fontWeight: 900, fontSize: tam, color, textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>
    {children}
  </div>
);
const Suelto: React.FC<{ x: number; y: number; s: number; giro?: number; children: React.ReactNode }> = ({ x, y, s, giro = 0, children }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={1} height={1}>
    <g transform={`rotate(${giro}) scale(${s + 0.001})`}>{children}</g>
  </svg>
);

type Ctx = { f: number; E: (t: string, vez?: number) => number; pro: Proyeccion; dur: number };
type Mov = [number, number, number, number, number, number];
const plano = (fondo: string, mov: Mov, dibuja: (c: Ctx) => React.ReactNode, op: { desenfoque?: number; bloom?: number; tinte?: string; vuelta?: boolean; mano?: number } = {}): React.FC<{ dur: number }> => {
  const P: React.FC<{ dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    const { E } = useVoz();
    const enc = (g: number): EncuadreCuadro => {
      const t = suave(g, 0, dur, op.vuelta === undefined ? Easing.inOut(Easing.quad) : lineal);
      const k = op.vuelta === undefined ? t : op.vuelta ? Math.sin(Math.PI * t) : t;
      return { x: mov[0] + (mov[3] - mov[0]) * k, y: mov[1] + (mov[4] - mov[1]) * k, zoom: mov[2] + (mov[5] - mov[2]) * k };
    };
    const pro = useProyeccion(enc, op.mano ?? 1);
    return (
      <>
        <Fondo nombre={fondo} encuadre={enc} desenfoque={op.desenfoque ?? 0} bloom={op.bloom} />
        {op.tinte && <div style={{ position: "absolute", inset: 0, background: op.tinte }} />}
        {dibuja({ f, E, pro, dur })}
      </>
    );
  };
  return P;
};
const M = (id: string, pro: Proyeccion, u: number, v: number, d: number, alto: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_DIA, voltear = false) => {
  const p = pro(u, v, d);
  return <Muneco key={id} id={id} x={p.x} y={p.y} escala={escalaMuneco(p, alto)} personaje={personaje} pose={pose} luz={luz} voltear={voltear} />;
};
const primerPlano = (id: string, f: number, dur: number, personaje: Personaje, pose: Pose, luz: Luz = LUZ_DIA) => {
  const escala = 2.4 + suave(f, 0, dur, lineal) * 0.2;
  return <Muneco id={id} x={540} y={880 + 312 * escala} escala={escala} personaje={personaje} pose={pose} luz={luz} />;
};


/** Placa de zinc pequeña (en la mano) con la primera copia. */
const PlacaMano = (
  <g stroke={TINTA} strokeWidth={5}>
    <rect x={-10} y={-90} width={130} height={86} rx={6} fill="#b8bcc4" />
    <text x={55} y={-40} fontFamily="Montserrat" fontWeight={900} fontSize={17} fill={TINTA} stroke="none" textAnchor="middle">10-22-38</text>
    <text x={55} y={-18} fontFamily="Montserrat" fontWeight={900} fontSize={15} fill={TINTA} stroke="none" textAnchor="middle">ASTORIA</text>
  </g>
);
const Pluma = <g stroke={TINTA} strokeWidth={5}><line x1={0} y1={0} x2={30} y2={-90} stroke="#2a2a3a" strokeWidth={10} /></g>;
const Frasco = (
  <g stroke={TINTA} strokeWidth={5}>
    <rect x={-25} y={-100} width={50} height={80} rx={10} fill="#f2e060" />
    <rect x={-18} y={-118} width={36} height={18} fill="#8a6a4a" />
  </g>
);
const Papeles: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
    {Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => (
      <rect key={i} x={x - 70 + (i % 2) * 6} y={y - i * 16} width={140} height={18} fill="#f6f0e0" stroke={TINTA} strokeWidth={4} />
    ))}
  </svg>
);
/** La primera copia, en grande. */
const PlacaGrande: React.FC<{ x: number; y: number; s: number; texto: number }> = ({ x, y, s, texto }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s + 0.001}) rotate(-3deg)`, width: 760, height: 460, background: "#b8bcc4", border: `12px solid ${TINTA}`, borderRadius: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Montserrat", fontWeight: 900, color: TINTA }}>
    <div style={{ fontSize: 120, opacity: texto, filter: `blur(${(1 - texto) * 8}px)` }}>10-22-38</div>
    <div style={{ fontSize: 100, opacity: texto, filter: `blur(${(1 - texto) * 8}px)` }}>ASTORIA</div>
  </div>
);
const Fotocopiadora: React.FC<{ x: number; y: number; s: number; luz: number }> = ({ x, y, s, luz }) => (
  <Suelto x={x} y={y} s={s}>
    <g stroke={TINTA} strokeWidth={10} strokeLinejoin="round">
      <rect x={-260} y={-300} width={520} height={300} rx={20} fill="#e8e4d8" />
      <rect x={-240} y={-340} width={480} height={50} rx={10} fill="#5a6a7a" />
      <rect x={-200} y={-250} width={200} height={40} fill={`rgba(120,220,255,${0.3 + 0.7 * luz})`} />
      <rect x={60} y={-250} width={160} height={120} rx={10} fill="#c8c0b0" />
      <rect x={260} y={-150} width={110} height={20} fill="#f6f0e0" />
      <rect x={-240} y={0} width={30} height={60} fill="#3a3a3a" /><rect x={210} y={0} width={30} height={60} fill="#3a3a3a" />
    </g>
  </Suelto>
);
const LETRA = ["....##....", "...#..#...", "..#....#..", "..######..", ".#......#.", ".#......#."];
const enLetra = (c: number, r: number) => LETRA[r]?.[c] === "#";
/** Placa con cargas (+). luz: 0..1 las cargas fuera de la letra desaparecen; polvo: 0..1 el polvo cae y se pega en la letra. */
const Cargas: React.FC<{ luz: number; polvo: number; f: number }> = ({ luz, polvo, f }) => (
  <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
    <rect x={120} y={640} width={840} height={560} rx={20} fill="#b8bcc4" stroke={TINTA} strokeWidth={12} />
    {LETRA.flatMap((fila, r) =>
      fila.split("").map((_, c) => {
        const x = 182 + c * 80;
        const y = 700 + r * 88;
        const dentro = enLetra(c, r);
        const op = dentro ? 1 : 1 - luz;
        return (
          <g key={`${c}-${r}`}>
            <text x={x} y={y + 22} fontFamily="Montserrat" fontWeight={900} fontSize={54} fill={ROJO} textAnchor="middle" opacity={op}>+</text>
            {dentro && polvo > 0 && <circle cx={x + Math.sin(c * 7 + r) * 10} cy={y - 260 * (1 - polvo)} r={26} fill="#1a1a1a" opacity={Math.min(1, polvo * 2)} />}
          </g>
        );
      }),
    )}
    {luz > 0 && luz < 1 && <rect x={120} y={640} width={840} height={560} rx={20} fill={`rgba(255,250,200,${0.5 * Math.sin(Math.PI * luz)})`} />}
    {polvo > 0 && polvo < 1 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={160 + i * 58} cy={560 + ((f * 9 + i * 37) % 200)} r={8} fill="#1a1a1a" opacity={0.6} />)}
  </svg>
);

// 1 y último: el cuartito de Astoria, Carlson enseña la placa bajo la lámpara.
const hacerLab = (vuelta: boolean) =>
  plano(
    "laboratorio",
    [0.5, 0.66, 1.1, 0.5, 0.62, 1.2],
    ({ pro }) => (
      <>
        {M("c1", pro, 0.5, 0.93, D_LAB, 0.32, CARLSON, { cara: "chulo", manoB: { x: 150, y: -330 }, enMano: PlacaMano, mira: 0.5, parpadeo: 4 }, LUZ_INTERIOR)}
      </>
    ),
    { vuelta, mano: 0 },
  );

const Desprecio = plano("despacho", [0.5, 0.66, 1.12, 0.5, 0.63, 1.25], ({ f, pro }) => {
  const no = Math.sin(f / 3) * 0.6;
  return (
    <>
      {M("c2a", pro, 0.3, 0.93, D_DES, 0.3, EJECUTIVO, { cara: "enfadado", mira: no, manoB: { x: 140, y: -260 }, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("c2b", pro, 0.7, 0.93, D_DES, 0.3, EJECUTIVO2, { cara: "chulo", mira: -no, parpadeo: 7 }, LUZ_INTERIOR, true)}
      <TextoEscena x={540} y={380} tam={150} color={ROJO} giro={-6}>
        ¡NO!
      </TextoEscena>
    </>
  );
});

const NuevaYork = plano("oficina", [0.5, 0.5, 1.05, 0.5, 0.58, 1.2], ({ f, E }) => (
  <>
    <TextoEscena x={540} y={360} tam={110 * pop(f, E("Nueva")) + 1} color="#fff" giro={-3}>
      NUEVA YORK
    </TextoEscena>
    <TextoEscena x={540} y={560} tam={170 * pop(f, E("ocho")) + 1} color="#f2d040" giro={2}>
      1938
    </TextoEscena>
  </>
), { tinte: "rgba(20,20,40,0.15)" });

const Chester = plano("oficina", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("c4", f, dur, CARLSON, { cara: "normal", parpadeo: 5, mira: 0.3, habla: true }, LUZ_INTERIOR)}
    <Cartel x={540} y={300} s={pop(f, E("Chester"))} tam={52}>
      CHESTER CARLSON
    </Cartel>
  </>
), { desenfoque: 8 });

const AMano = plano("oficina", [0.45, 0.68, 1.15, 0.55, 0.66, 1.28], ({ f, E, pro }) => {
  const p = pro(0.68, 0.9, D_OFI);
  return (
    <>
      <Papeles x={p.x} y={p.y - 40} n={2 + suave(f, 0, 70, lineal) * 14} />
      {M("c5", pro, 0.38, 0.93, D_OFI, 0.31, CARLSON, { cara: "normal", manoB: { x: 150, y: -220 + Math.sin(f / 2) * 15 }, enMano: Pluma, mira: 0.6, parpadeo: 3 }, LUZ_INTERIOR)}
      <Cartel x={540} y={330} s={pop(f, E("mano"))} tam={54}>
        ¡A MANO!
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, E("patentes"))} tam={40} giro={3}>
        OFICINA DE PATENTES
      </Cartel>
    </>
  );
});

const Artritis = plano("oficina", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("c6", f, dur, CARLSON, { cara: "triste", gota: 0.9, parpadeo: 2, manoB: { x: 150, y: -240 + Math.sin(f / 2) * 10 } }, LUZ_INTERIOR)}
    <Cartel x={540} y={300} s={pop(f, E("lento"))} tam={52}>
      LENTO...
    </Cartel>
    <Cartel x={540} y={450} s={pop(f, E("artritis"))} fondo={ROJO} color="#fff" tam={50} giro={3}>
      ¡Y CON ARTRITIS!
    </Cartel>
  </>
), { desenfoque: 8 });

const Cocina = plano("cocina", [0.45, 0.66, 1.15, 0.55, 0.64, 1.28], ({ f, E, pro }) => (
  <>
    {M("c7", pro, 0.5, 0.93, D_COC, 0.32, CARLSON, { cara: "chulo", manoB: { x: 150, y: -300 + Math.sin(f / 4) * 30 }, enMano: Frasco, parpadeo: 5 }, LUZ_INTERIOR)}
    <Cartel x={540} y={330} s={pop(f, E("cocina"))} tam={52}>
      EN SU COCINA
    </Cartel>
    <Cartel x={540} y={480} s={pop(f, E("azufre"))} fondo="#c8a020" color={TINTA} tam={46} giro={3}>
      AZUFRE Y POLVOS
    </Cartel>
  </>
), { tinte: "rgba(20,20,50,0.12)" });

const Astoria = plano("laboratorio", [0.5, 0.6, 1.05, 0.5, 0.64, 1.2], ({ f, E, pro }) => (
  <>
    <TextoEscena x={540} y={380} tam={130 * pop(f, E("Astoria")) + 1} color="#fff" giro={-3}>
      ASTORIA
    </TextoEscena>
    <Cartel x={540} y={560} s={pop(f, E("cuartito"))} tam={44} giro={2}>
      UN CUARTITO
    </Cartel>
    {M("c8", pro, 0.2 + suave(f, 0, 50) * 0.3, 0.93, D_LAB, 0.31, CARLSON, { cara: "normal", andar: f < 50 ? f / 3 : undefined, parpadeo: 4 }, LUZ_INTERIOR)}
  </>
));

const Frota = plano("laboratorio", [0.5, 0.66, 1.15, 0.5, 0.64, 1.3], ({ f, E, pro }) => {
  const l = E("lámpara");
  return (
    <>
      {f >= l && <Halo x={540} y={760} r={340 * pop(f, l) + 1} semilla={9} color="255,240,160" />}
      {M("c9", pro, 0.5, 0.93, D_LAB, 0.32, CARLSON, { cara: f >= l ? "susto" : "chulo", manoB: { x: 150 + (f < l ? Math.sin(f / 1.5) * 40 : 0), y: -330 }, manoA: { x: f < l ? 110 + Math.sin(f / 1.5) * 40 : -120, y: f < l ? -320 : -200 }, enMano: PlacaMano, parpadeo: 4 }, LUZ_INTERIOR)}
      <Cartel x={540} y={330} s={pop(f, E("frota"))} tam={50}>
        ¡FROTA, FROTA!
      </Cartel>
    </>
  );
});

const Copia = plano("laboratorio", [0.5, 0.55, 1.2, 0.5, 0.55, 1.3], ({ f, E }) => {
  const c = E("copia");
  return (
    <>
      <Halo x={540} y={860} r={420 * pop(f, c) + 1} semilla={2} color="255,240,160" />
      <PlacaGrande x={540} y={860} s={pop(f, 0)} texto={suave(f, c - 5, E("Astoria", 1))} />
      <Cartel x={540} y={330} s={pop(f, c)} fondo="#2a8a3a" color="#fff" tam={52}>
        ¡LA PRIMERA COPIA!
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.3)" });

const Rien = plano("despacho", [0.45, 0.66, 1.15, 0.55, 0.64, 1.28], ({ f, E, pro }) => {
  const r = E("ríen");
  const risa = f >= r ? Math.abs(Math.sin((f - r) / 3)) : 0;
  return (
    <>
      <Cartel x={540} y={330} s={pop(f, E("empresas", 1))} tam={50}>
        LAS EMPRESAS
      </Cartel>
      {M("c11a", pro, 0.27, 0.93, D_DES, 0.3, EJECUTIVO, { cara: f >= r ? "feliz" : "chulo", arriba: risa * 0.06, parpadeo: 3 }, LUZ_INTERIOR)}
      {M("c11b", pro, 0.47, 0.93, D_DES, 0.3, EJECUTIVO2, { cara: f >= r ? "feliz" : "normal", arriba: risa * 0.07, manoB: { x: 120, y: -240 }, parpadeo: 8 }, LUZ_INTERIOR)}
      {M("c11c", pro, 0.76, 0.93, D_DES, 0.31, CARLSON, { cara: f >= r ? "triste" : "normal", gota: f >= r ? 0.7 : 0, parpadeo: 1 }, LUZ_INTERIOR, true)}
    </>
  );
});

const Carbon = plano("despacho", [0.5, 0.55, 1.35, 0.5, 0.57, 1.45], ({ f, E, dur }) => (
  <>
    {primerPlano("c12", f, dur, EJECUTIVO, { cara: "chulo", parpadeo: 5, habla: true, manoB: { x: 150, y: -260 } }, LUZ_INTERIOR)}
    <Cartel x={540} y={300} s={pop(f, E("Para"))} fondo={ROJO} color="#fff" tam={52}>
      «¿PARA QUÉ?»
    </Cartel>
    <Cartel x={540} y={450} s={pop(f, E("carbón"))} tam={44} giro={3}>
      ¡YA HAY PAPEL CARBÓN!
    </Cartel>
  </>
), { desenfoque: 8 });

const Noes = plano("despacho", [0.5, 0.55, 1.05, 0.5, 0.58, 1.18], ({ f, E }) => {
  const a = E("veinte", 1);
  return (
    <>
      {Array.from({ length: 20 }, (_, i) => (
        <TextoEscena key={i} x={210 + (i % 4) * 220} y={560 + Math.floor(i / 4) * 150} tam={80 * pop(f, a + i * 1.5) + 1} color={ROJO} giro={((i * 37) % 20) - 10}>
          NO
        </TextoEscena>
      ))}
      <Cartel x={540} y={330} s={pop(f, E("IBM"))} tam={56}>
        ¡TAMBIÉN IBM!
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.3)" });

const Anos = plano("laboratorio", [0.5, 0.64, 1.2, 0.5, 0.62, 1.1], ({ f, pro }) => {
  const ano = 1939 + Math.min(5, Math.floor(f / 6));
  return (
    <>
      <TextoEscena x={540} y={380} tam={160} color="#fff" giro={-2}>
        {ano}
      </TextoEscena>
      {M("c14", pro, 0.5, 0.93, D_LAB, 0.31, CARLSON, { cara: "triste", gota: 0.5, parpadeo: 2 }, LUZ_INTERIOR)}
    </>
  );
}, { tinte: "rgba(20,20,50,0.35)" });

const Nadie = plano("laboratorio", [0.5, 0.55, 1.4, 0.5, 0.55, 1.5], ({ f, E, dur }) => {
  const a = E("nadie", 1);
  return (
    <>
      <LineasVelocidad cx={540} cy={880} t={(f - a) / 10} />
      {primerPlano("c15", f, dur, CARLSON, { cara: f >= a ? "chulo" : "normal", salto: f >= a ? Math.max(0, 1 - (f - a) / 6) : 0, parpadeo: 4 }, LUZ_INTERIOR)}
    </>
  );
}, { desenfoque: 9, bloom: 0.7 });

const Xerox = plano("oficina", [0.5, 0.64, 1.1, 0.5, 0.62, 1.22], ({ f, E, pro }) => {
  const x = E("Xerox");
  const p = pro(0.5, 0.9, D_OFI);
  return (
    <>
      <TextoEscena x={540} y={340} tam={160 * pop(f, E("nueve")) + 1} color="#f2d040" giro={-2}>
        1959
      </TextoEscena>
      <Fotocopiadora x={p.x} y={p.y} s={(p.px / 1000) * 0.9 * pop(f, E("lanza"))} luz={Math.abs(Math.sin(f / 6))} />
      <Cartel x={540} y={540} s={pop(f, x)} fondo={ROJO} color="#fff" tam={52} giro={2}>
        XEROX 914
      </Cartel>
    </>
  );
});

const Exito = plano("oficina", [0.5, 0.6, 1.15, 0.5, 0.58, 1.3], ({ f, E }) => {
  const e = E("éxito");
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const t = ((f + i * 9) % 45) / 45;
        return <div key={i} style={{ position: "absolute", left: 100 + ((i * 131) % 880), top: 1300 - t * 1100, width: 120, height: 160, background: "#f6f0e0", border: `6px solid ${TINTA}`, transform: `rotate(${(i * 47) % 60 - 30 + t * 90}deg)`, opacity: f >= e - 15 ? 1 : 0 }} />;
      })}
      <Halo x={540} y={700} r={300 * pop(f, e) + 1} semilla={8} />
      <Cartel x={540} y={700} s={pop(f, e)} fondo="#2a8a3a" color="#fff" tam={60} giro={-3}>
        ¡ÉXITO HISTÓRICO!
      </Cartel>
    </>
  );
}, { desenfoque: 10, tinte: "rgba(0,0,0,0.2)" });

const Truco = plano("laboratorio", [0.5, 0.55, 1.15, 0.5, 0.55, 1.22], ({ f, E }) => (
  <>
    <Cargas luz={0} polvo={0} f={f} />
    <Cartel x={540} y={330} s={pop(f, E("Luz"))} fondo="#f2d040" color={TINTA} tam={56}>
      LUZ
    </Cartel>
    <Cartel x={540} y={480} s={pop(f, E("estática"))} fondo={ROJO} color="#fff" tam={44} giro={3}>
      + ELECTRICIDAD ESTÁTICA
    </Cartel>
  </>
), { desenfoque: 12, tinte: "rgba(0,0,0,0.35)" });

const Pierde = plano("laboratorio", [0.5, 0.55, 1.15, 0.5, 0.55, 1.22], ({ f, E }) => {
  const l = E("luz", 1);
  return (
    <>
      <Cargas luz={suave(f, E("pierde"), l + 10)} polvo={0} f={f} />
      <Cartel x={540} y={330} s={pop(f, E("cargada"))} tam={52}>
        PLACA CARGADA
      </Cartel>
      <Cartel x={540} y={480} s={pop(f, E("pierde"))} fondo="#f2d040" color={TINTA} tam={42} giro={3}>
        LA LUZ BORRA LA CARGA
      </Cartel>
    </>
  );
}, { desenfoque: 12, tinte: "rgba(0,0,0,0.35)" });

const Polvo = plano("laboratorio", [0.5, 0.55, 1.15, 0.5, 0.55, 1.25], ({ f, E }) => (
  <>
    <Cargas luz={1} polvo={suave(f, E("polvo"), E("letras"))} f={f} />
    <Cartel x={540} y={330} s={pop(f, E("pega"))} tam={52}>
      EL POLVO SE PEGA...
    </Cartel>
    <Cartel x={540} y={480} s={pop(f, E("letras"))} fondo="#2a8a3a" color="#fff" tam={48} giro={3}>
      ¡EN LAS LETRAS!
    </Cartel>
  </>
), { desenfoque: 12, tinte: "rgba(0,0,0,0.35)" });

export const IDEA: IdeaDef = conMarca(
  {
    id: "ys158",
    fondos: ["oficina", "cocina", "laboratorio", "despacho"],
    musica: "sneaky-snitch.mp3",
    planos: [
      { C: hacerLab(false), empieza: null, entrada: "nada" },
      { C: Desprecio, empieza: "despreciaron", entrada: "barrido" },
      { C: NuevaYork, empieza: "Nueva", entrada: "barrido" },
      { C: Chester, empieza: "Chester", entrada: "barrido" },
      { C: AMano, empieza: "copia", entrada: "fundido" },
      { C: Artritis, empieza: "Es lento", entrada: "barrido" },
      { C: Cocina, empieza: "Así que", entrada: "barrido" },
      { C: Astoria, empieza: "Luego", entrada: "barrido" },
      { C: Frota, empieza: "Allí", entrada: "barrido" },
      { C: Copia, empieza: "Y aparece", entrada: "barrido" },
      { C: Rien, empieza: "Pero las", entrada: "barrido" },
      { C: Carbon, empieza: "Para qué", entrada: "barrido" },
      { C: Noes, empieza: "Más de", vez: 1, entrada: "barrido" },
      { C: Anos, empieza: "Pasan", entrada: "barrido" },
      { C: Nadie, empieza: "Pero esto", entrada: "barrido" },
      { C: Xerox, empieza: "En mil", entrada: "barrido" },
      { C: Exito, empieza: "Y se", entrada: "barrido" },
      { C: Truco, empieza: "El truco", entrada: "barrido" },
      { C: Pierde, empieza: "La placa", entrada: "fundido" },
      { C: Polvo, empieza: "Y el polvo", entrada: "fundido" },
      { C: hacerLab(true), empieza: "Tú le", entrada: "fundido" },
    ],
    sonidos: [
      { archivo: "golpe.wav", en: "despreciaron" },
      { archivo: "pop.wav", en: "Nueva" },
      { archivo: "ding.wav", en: "Chester" },
      { archivo: "tictac.wav", en: "mano", corta: 1 },
      { archivo: "tok.wav", en: "artritis" },
      { archivo: "pop.wav", en: "azufre" },
      { archivo: "paso_1.wav", en: "alquila" },
      { archivo: "whoosh.wav", en: "frota" },
      { archivo: "ding.wav", en: "lámpara" },
      { archivo: "impacto.wav", en: "copia", vez: 1, vol: 0.5 },
      { archivo: "aplausos.wav", en: "ríen", vol: 0.4, corta: 1 },
      { archivo: "tok.wav", en: "carbón" },
      { archivo: "golpe.wav", en: "IBM" },
      { archivo: "tictac.wav", en: "Pasan", corta: 1 },
      { archivo: "whoosh2.wav", en: "Pero esto" },
      { archivo: "pop.wav", en: "nueve" },
      { archivo: "ding.wav", en: "Xerox" },
      { archivo: "monedas.wav", en: "éxito", vol: 0.6 },
      { archivo: "whoosh.wav", en: "truco" },
      { archivo: "pop.wav", en: "pierde" },
      { archivo: "whoosh.wav", en: "polvo" },
      { archivo: "ding.wav", en: "letras" },
    ],
  },
  CARLSON,
  { bucle: "Tú le" },
);
