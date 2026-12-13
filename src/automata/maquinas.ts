// Máquinas del bloque 4: autómatas de pila y máquinas de Turing. Se dibujan con
// el mismo editor que los autómatas finitos; lo que cambia es la etiqueta de
// cada flecha, que aquí es texto. Los convenios son los del pptx y los del
// comprobador lf_maq.py del material de clase:
//
// Autómata de pila (AP). Cada flecha lleva «lee ; cima ; apila». Lo que se
// apila va en lugar de la cima (el primer símbolo es la nueva cima; ε es
// desapilar). La pila empieza con $ y acepta si alguna computación lee toda la
// entrada y acaba en un estado final con la pila en $.
//
// Máquina de Turing (MT). Cada flecha lleva «lee;escribe,mueve», con mueve en
// I, D o P (izquierda, derecha, parada). El cabezal empieza en el símbolo más a
// la izquierda de la palabra (sobre un B si es vacía). Se para con P o cuando
// no hay transición, y acepta si se para en un estado final.

import { Gramatica } from './gramatica';
import { todasHasta } from './lenguaje';
import { Automata, AutomataCompacto, EPS, Estado, Transicion } from './tipos';

export const FONDO = '$';
export const BLANCO = 'B';

export type Resultado<T> = { ok: true; valor: T } | { ok: false; error: string };

const sinEps = (x: string) => (x === EPS ? '' : x);
const verEps = (x: string) => (x === '' ? EPS : x);

// ---------------------------------------------------------------- etiquetas

export interface EtiquetaAP {
  lee: string; // '' = ε
  cima: string;
  apila: string; // '' = ε (desapilar)
}

export interface EtiquetaMT {
  lee: string;
  escribe: string;
  mueve: 'I' | 'D' | 'P';
}

export const textoAP = (e: EtiquetaAP) => `${verEps(e.lee)} ; ${e.cima} ; ${verEps(e.apila)}`;
export const textoMT = (e: EtiquetaMT) => `${e.lee};${e.escribe},${e.mueve}`;

/** Lee «lee ; cima ; apila». */
export function parsearEtiquetaAP(texto: string): EtiquetaAP | { error: string } {
  const partes = texto.split(';').map((p) => p.replace(/\s+/g, ''));
  if (partes.length !== 3) return { error: 'Tiene que tener tres partes separadas por «;»: lee ; cima ; apila.' };
  const [l, c, ap] = partes;
  const lee = sinEps(l);
  if (lee.length > 1) return { error: `«${l}»: se lee un solo símbolo (o ε).` };
  if (!c) return { error: 'Falta la cima: el símbolo que tiene que haber arriba de la pila.' };
  if (c === EPS) return { error: 'La cima no puede ser ε: cada transición mira el símbolo de arriba de la pila.' };
  if (c.length > 1) return { error: `«${c}»: la cima es un solo símbolo.` };
  if (!ap) return { error: 'Falta lo que se apila. Para desapilar, escribe ε.' };
  if (ap !== EPS && ap.includes(EPS)) return { error: `«${ap}»: ε no es un símbolo de pila. Para desapilar, escribe solo ε.` };
  return { lee, cima: c, apila: sinEps(ap) };
}

/** Lee «lee;escribe,mueve». */
export function parsearEtiquetaMT(texto: string): EtiquetaMT | { error: string } {
  const t = texto.replace(/\s+/g, '');
  const m = t.match(/^([^;,]+);([^;,]+),([^;,]+)$/);
  if (!m) return { error: 'Tiene que ser lee;escribe,mueve, por ejemplo a;X,D.' };
  const [, lee, escribe, mv] = m;
  if (lee.length > 1 || lee === EPS) return { error: `«${lee}»: se lee un solo símbolo de la cinta (B es el blanco).` };
  if (escribe.length > 1 || escribe === EPS) return { error: `«${escribe}»: se escribe un solo símbolo (B para borrar).` };
  const mueve = mv.toUpperCase();
  if (mueve !== 'I' && mueve !== 'D' && mueve !== 'P') return { error: `«${mv}»: el movimiento es I (izquierda), D (derecha) o P (parada).` };
  return { lee, escribe, mueve };
}

/** Normaliza una etiqueta escrita por el alumno, o explica por qué no se puede leer. */
export function normalizarEtiqueta(tipo: 'ap' | 'mt', texto: string): { texto: string } | { error: string } {
  const e = tipo === 'ap' ? parsearEtiquetaAP(texto) : parsearEtiquetaMT(texto);
  if ('error' in e) return e;
  return { texto: tipo === 'ap' ? textoAP(e as EtiquetaAP) : textoMT(e as EtiquetaMT) };
}

/** Como desdeCompacto, pero las etiquetas de cada flecha van separadas por «|». */
export function desdeCompactoMaquina(c: AutomataCompacto): Automata {
  const estados: Estado[] = c.estados.map(([nombre, x, y, b = '']) => ({ id: nombre, nombre, x, y, inicial: b.includes('i'), final: b.includes('f') }));
  const mapa = new Map<string, Transicion>();
  for (const [de, txt, a] of c.trans) {
    const lista = txt.split('|').map((s) => s.trim()).filter(Boolean);
    const k = `${de}→${a}`;
    const t = mapa.get(k);
    if (t) t.simbolos.push(...lista);
    else mapa.set(k, { id: `t_${de}_${a}`, de, a, simbolos: lista });
  }
  return { alfabeto: [...c.S], estados, transiciones: [...mapa.values()] };
}

// ---------------------------------------------------------------- comunes

interface Base {
  /** Nombre visible de cada estado, por id. */
  nombres: Map<string, string>;
  inicial: string;
  finales: Set<string>;
  S: string[];
  /** Alfabeto de la pila o de la cinta, deducido de las etiquetas. */
  G: string[];
}

function leerEstados(a: Automata): Resultado<{ nombres: Map<string, string>; inicial: string; finales: Set<string> }> {
  if (!a.estados.length) return { ok: false, error: 'No hay ningún estado.' };
  const ini = a.estados.filter((e) => e.inicial);
  if (ini.length !== 1) return { ok: false, error: ini.length ? 'Hay más de un estado inicial.' : 'Falta el estado inicial.' };
  const nombres = new Map(a.estados.map((e) => [e.id, e.nombre]));
  const vistos = new Set<string>();
  for (const e of a.estados) {
    if (vistos.has(e.nombre)) return { ok: false, error: `Hay dos estados que se llaman ${e.nombre}.` };
    vistos.add(e.nombre);
  }
  return { ok: true, valor: { nombres, inicial: ini[0].id, finales: new Set(a.estados.filter((e) => e.final).map((e) => e.id)) } };
}

const flecha = (a: Automata, t: Transicion) => {
  const n = (id: string) => a.estados.find((e) => e.id === id)?.nombre ?? '?';
  return t.de === t.a ? `el bucle de ${n(t.de)}` : `la flecha de ${n(t.de)} a ${n(t.a)}`;
};

// ---------------------------------------------------------------- autómatas de pila

export interface TransAP extends EtiquetaAP {
  de: string;
  a: string;
}

export interface AP extends Base {
  trans: TransAP[];
}

/** La pila es una cadena con la cima a la izquierda. */
export interface ConfAP {
  q: string;
  resto: string;
  pila: string;
}

export interface PasoAP {
  conf: ConfAP;
  /** La transición que lleva a esta configuración (no la tiene la primera). */
  t?: TransAP;
}

export function leerAP(a: Automata): Resultado<AP> {
  const e = leerEstados(a);
  if (!e.ok) return e;
  const trans: TransAP[] = [];
  const G = new Set<string>([FONDO]);
  for (const t of a.transiciones) {
    if (!t.simbolos.length) continue;
    for (const s of t.simbolos) {
      const et = parsearEtiquetaAP(s);
      if ('error' in et) return { ok: false, error: `En ${flecha(a, t)}, «${s}»: ${et.error}` };
      if (et.lee && !a.alfabeto.includes(et.lee)) return { ok: false, error: `En ${flecha(a, t)}, «${s}»: ${et.lee} no está en Σ = {${a.alfabeto.join(', ')}}.` };
      G.add(et.cima);
      for (const c of et.apila) G.add(c);
      trans.push({ ...et, de: t.de, a: t.a });
    }
  }
  return { ok: true, valor: { ...e.valor, S: [...a.alfabeto], G: [...G], trans } };
}

export function siguientesAP(ap: AP, c: ConfAP): PasoAP[] {
  if (!c.pila) return [];
  const y = c.pila[0];
  const res: PasoAP[] = [];
  for (const t of ap.trans) {
    if (t.de !== c.q || t.cima !== y) continue;
    if (t.lee === '') res.push({ conf: { q: t.a, resto: c.resto, pila: t.apila + c.pila.slice(1) }, t });
    else if (c.resto[0] === t.lee) res.push({ conf: { q: t.a, resto: c.resto.slice(1), pila: t.apila + c.pila.slice(1) }, t });
  }
  return res;
}

export const aceptaConfAP = (ap: AP, c: ConfAP) => c.resto === '' && ap.finales.has(c.q) && c.pila === FONDO;

export interface BusquedaAP {
  acepta: boolean;
  /** La computación aceptadora o, si no hay, la que más entrada lee antes de atascarse. */
  camino: PasoAP[];
  /** Se ha cortado la búsqueda por los topes: el resultado puede no ser exacto. */
  cortada: boolean;
  /** Configuraciones exploradas. */
  exploradas: number;
}

/** Busca, en anchura, una computación aceptadora de w. */
export function buscarAP(ap: AP, w: string, maxPila = 40, maxConf = 60000): BusquedaAP {
  const clave = (c: ConfAP) => `${c.q}\u0001${c.resto.length}\u0001${c.pila}`;
  const ini: PasoAP = { conf: { q: ap.inicial, resto: w, pila: FONDO } };
  const previo = new Map<string, { paso: PasoAP; de: string | null }>([[clave(ini.conf), { paso: ini, de: null }]]);
  const cola: string[] = [clave(ini.conf)];
  let cortada = false;
  let mejor = cola[0];
  const camino = (k: string) => {
    const res: PasoAP[] = [];
    for (let x: string | null = k; x !== null; x = previo.get(x)!.de) res.push(previo.get(x)!.paso);
    return res.reverse();
  };
  for (let i = 0; i < cola.length; i++) {
    const k = cola[i];
    const { paso } = previo.get(k)!;
    if (aceptaConfAP(ap, paso.conf)) return { acepta: true, camino: camino(k), cortada: false, exploradas: previo.size };
    const sig = siguientesAP(ap, paso.conf);
    // La que más lee; a igualdad, una que se atasca (es la que explica el rechazo).
    const rm = previo.get(mejor)!.paso.conf.resto.length;
    const r = paso.conf.resto.length;
    if (r < rm || (r === rm && !sig.length && siguientesAP(ap, previo.get(mejor)!.paso.conf).length > 0)) mejor = k;
    for (const s of sig) {
      if (s.conf.pila.length > maxPila) {
        cortada = true;
        continue;
      }
      const k2 = clave(s.conf);
      if (previo.has(k2)) continue;
      previo.set(k2, { paso: s, de: k });
      cola.push(k2);
      if (previo.size > maxConf) return { acepta: false, camino: camino(mejor), cortada: true, exploradas: previo.size };
    }
  }
  return { acepta: false, camino: camino(mejor), cortada, exploradas: previo.size };
}

export const aceptaAP = (ap: AP, w: string) => buscarAP(ap, w).acepta;

/** Las palabras de longitud ≤ n que acepta. */
export const lenguajeAP = (ap: AP, n: number) => todasHasta(ap.S, n).filter((w) => aceptaAP(ap, w));

/** Si no es determinista, dónde compiten dos transiciones. */
export function conflictoAP(ap: AP): string | null {
  const n = (q: string) => ap.nombres.get(q) ?? q;
  for (let i = 0; i < ap.trans.length; i++)
    for (let j = i + 1; j < ap.trans.length; j++) {
      const s = ap.trans[i];
      const t = ap.trans[j];
      if (s.de !== t.de || s.cima !== t.cima) continue;
      if (s.lee === t.lee || s.lee === '' || t.lee === '')
        return `En ${n(s.de)} con ${s.cima} en la cima compiten «${textoAP(s)}» y «${textoAP(t)}».`;
    }
  return null;
}

/** La configuración tal y como se escribe en clase: (q, por leer, pila). */
export const verConfAP = (ap: AP, c: ConfAP) => `(${ap.nombres.get(c.q) ?? c.q}, ${verEps(c.resto)}, ${verEps(c.pila)})`;

/**
 * Construcción de gramática a AP de la diapositiva 30 del pptx: q0 → q1 con
 * ε ; $ ; S$; en q1, ε ; A ; α por cada regla y x ; x ; ε por cada terminal;
 * q1 → q2 (final) con ε ; $ ; $.
 */
export function apDeGramatica(g: Gramatica): Resultado<Automata> {
  if ([...g.N, ...g.T].includes(FONDO)) return { ok: false, error: `La gramática usa ${FONDO}, que es el fondo de la pila.` };
  const bucle = [
    ...g.P.map((r) => textoAP({ lee: '', cima: r.izq, apila: r.der })),
    ...g.T.map((x) => textoAP({ lee: x, cima: x, apila: '' })),
  ];
  if (g.P.some((r) => r.izq.length !== 1)) return { ok: false, error: 'La gramática tiene que ser de libre contexto: un solo no terminal a la izquierda.' };
  return {
    ok: true,
    valor: desdeCompactoMaquina({
      S: [...g.T],
      estados: [
        ['q0', 150, 300, 'i'],
        ['q1', 430, 300],
        ['q2', 710, 300, 'f'],
      ],
      trans: [
        ['q0', textoAP({ lee: '', cima: FONDO, apila: g.S + FONDO }), 'q1'],
        ['q1', bucle.join(' | '), 'q1'],
        ['q1', textoAP({ lee: '', cima: FONDO, apila: FONDO }), 'q2'],
      ],
    }),
  };
}

/**
 * Lee una computación escrita por el alumno, una configuración por línea:
 * «(q0, aab, $)», «q0, aab, $» o «q0 aab $». ε vale para la entrada leída y
 * para la pila vacía.
 */
export function parsearComputacion(texto: string): { confs: { q: string; resto: string; pila: string }[] } | { error: string } {
  const lineas = texto
    .split(/\n|⊢|\|-/)
    .map((l) => l.trim())
    .filter(Boolean);
  const confs = [];
  for (const [i, l] of lineas.entries()) {
    const t = l.replace(/^\(/, '').replace(/\)$/, '').trim();
    const partes = (t.includes(',') ? t.split(',') : t.split(/\s+/)).map((x) => x.trim());
    if (partes.length !== 3 || partes.some((x) => !x)) return { error: `Línea ${i + 1}, «${l}»: cada configuración tiene tres partes: estado, lo que queda por leer y la pila.` };
    confs.push({ q: partes[0], resto: sinEps(partes[1]), pila: sinEps(partes[2]) });
  }
  if (!confs.length) return { error: 'No hay ninguna configuración.' };
  return { confs };
}

/** Comprueba una computación del alumno: empieza bien, cada paso es un movimiento y acaba aceptando. */
export function comprobarComputacion(ap: AP, w: string, confs: { q: string; resto: string; pila: string }[]): { ok: true } | { ok: false; linea: number; error: string } {
  const ids = new Map([...ap.nombres].map(([id, n]) => [n, id]));
  const leidas: ConfAP[] = [];
  for (const [i, c] of confs.entries()) {
    const q = ids.get(c.q);
    if (!q) return { ok: false, linea: i + 1, error: `No hay ningún estado que se llame ${c.q}.` };
    leidas.push({ q, resto: c.resto, pila: c.pila });
  }
  const ini = { q: ap.inicial, resto: w, pila: FONDO };
  const igual = (a: ConfAP, b: ConfAP) => a.q === b.q && a.resto === b.resto && a.pila === b.pila;
  if (!igual(leidas[0], ini)) return { ok: false, linea: 1, error: `La primera configuración es ${verConfAP(ap, ini)}: el estado inicial, toda la palabra por leer y la pila con ${FONDO}.` };
  for (let i = 1; i < leidas.length; i++)
    if (!siguientesAP(ap, leidas[i - 1]).some((s) => igual(s.conf, leidas[i])))
      return { ok: false, linea: i + 1, error: `No se llega a ${verConfAP(ap, leidas[i])} desde ${verConfAP(ap, leidas[i - 1])} con una transición.` };
  const ult = leidas[leidas.length - 1];
  if (!aceptaConfAP(ap, ult))
    return {
      ok: false,
      linea: leidas.length,
      error: ult.resto
        ? 'La computación acaba sin haber leído toda la entrada.'
        : !ap.finales.has(ult.q)
          ? 'La computación acaba en un estado que no es final.'
          : `La computación acaba con la pila en ${verEps(ult.pila)}, no en ${FONDO}.`,
    };
  return { ok: true };
}

// ---------------------------------------------------------------- máquinas de Turing

export interface TransMT extends EtiquetaMT {
  de: string;
  a: string;
}

export interface MT extends Base {
  /** f(q, x), con clave `${q}\u0001${x}`. */
  f: Map<string, TransMT>;
}

const kMT = (q: string, x: string) => `${q}\u0001${x}`;

export function leerMT(a: Automata): Resultado<MT> {
  const e = leerEstados(a);
  if (!e.ok) return e;
  const f = new Map<string, TransMT>();
  const G = new Set<string>([...a.alfabeto, BLANCO]);
  for (const t of a.transiciones) {
    for (const s of t.simbolos) {
      const et = parsearEtiquetaMT(s);
      if ('error' in et) return { ok: false, error: `En ${flecha(a, t)}, «${s}»: ${et.error}` };
      const k = kMT(t.de, et.lee);
      const otra = f.get(k);
      if (otra)
        return {
          ok: false,
          error: `En ${e.valor.nombres.get(t.de)} hay dos transiciones que leen ${et.lee} («${textoMT(otra)}» y «${s}»). La máquina tiene que ser determinista: una como mucho por estado y símbolo.`,
        };
      f.set(k, { ...et, de: t.de, a: t.a });
      G.add(et.lee);
      G.add(et.escribe);
    }
  }
  return { ok: true, valor: { ...e.valor, S: [...a.alfabeto], G: [...G], f } };
}

export interface FotoMT {
  q: string;
  cinta: Map<number, string>;
  h: number;
  /** La transición que lleva hasta aquí (no la tiene la primera). */
  t?: TransMT;
}

export interface EjecucionMT {
  /** Se ha parado dentro del tope de pasos. */
  para: boolean;
  q: string;
  cinta: Map<number, string>;
  h: number;
  pasos: number;
  acepta: boolean;
  historia: FotoMT[];
}

export function correrMT(mt: MT, w: string, maxPasos = 2000, conHistoria = false): EjecucionMT {
  const cinta = new Map<number, string>();
  [...w].forEach((c, i) => cinta.set(i, c));
  let q = mt.inicial;
  let h = 0;
  const historia: FotoMT[] = conHistoria ? [{ q, cinta: new Map(cinta), h }] : [];
  for (let n = 0; n < maxPasos; n++) {
    const t = mt.f.get(kMT(q, cinta.get(h) ?? BLANCO));
    if (!t) return { para: true, q, cinta, h, pasos: n, acepta: mt.finales.has(q), historia };
    if (t.escribe === BLANCO) cinta.delete(h);
    else cinta.set(h, t.escribe);
    q = t.a;
    if (t.mueve === 'D') h++;
    else if (t.mueve === 'I') h--;
    if (conHistoria) historia.push({ q, cinta: new Map(cinta), h, t });
    if (t.mueve === 'P') return { para: true, q, cinta, h, pasos: n + 1, acepta: mt.finales.has(q), historia };
  }
  return { para: false, q, cinta, h, pasos: maxPasos, acepta: false, historia };
}

/** El contenido de la cinta sin los blancos de los extremos. */
export function recorta(cinta: Map<number, string>): string {
  const xs = [...cinta.keys()].filter((i) => cinta.get(i) !== BLANCO);
  if (!xs.length) return '';
  const a = Math.min(...xs);
  const b = Math.max(...xs);
  let s = '';
  for (let i = a; i <= b; i++) s += cinta.get(i) ?? BLANCO;
  return s;
}

/** Las celdas de la cinta entre el primer y el último no blanco, con el cabezal dentro y un blanco de margen a cada lado. */
export function ventanaCinta(cinta: Map<number, string>, h: number, margen = 1): { desde: number; celdas: string[] } {
  const xs = [...cinta.keys(), h];
  const a = Math.min(...xs) - margen;
  const b = Math.max(...xs) + margen;
  const celdas: string[] = [];
  for (let i = a; i <= b; i++) celdas.push(cinta.get(i) ?? BLANCO);
  return { desde: a, celdas };
}

/** La cinta como texto, con el símbolo del cabezal entre corchetes, como en las soluciones de clase. */
export function verCinta(cinta: Map<number, string>, h: number): string {
  const { desde, celdas } = ventanaCinta(cinta, h, 0);
  return celdas.map((c, i) => (desde + i === h ? `[${c}]` : c)).join(' ');
}

export const aceptaMT = (mt: MT, w: string, maxPasos = 5000) => correrMT(mt, w, maxPasos).acepta;

export const nombreDe = (m: Base, q: string) => m.nombres.get(q) ?? q;

/** Las transiciones de una MT ordenadas por estado y símbolo leído. */
export function filasMT(mt: MT): TransMT[] {
  const orden = [...mt.nombres.keys()];
  return [...mt.f.values()].sort((x, y) => orden.indexOf(x.de) - orden.indexOf(y.de) || x.lee.localeCompare(y.lee));
}

/** Las transiciones de un AP ordenadas por estado. */
export function filasAP(ap: AP): TransAP[] {
  const orden = [...ap.nombres.keys()];
  return [...ap.trans].sort((x, y) => orden.indexOf(x.de) - orden.indexOf(y.de));
}
