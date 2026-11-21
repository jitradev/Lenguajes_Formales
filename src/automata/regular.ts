// Conversiones del Laboratorio entre autómatas, expresiones regulares y
// gramáticas regulares: autómata → ER con ecuaciones y el lema de Arden (como en
// el tema 2.2), ER → AFN-ε de Thompson y AFD mínimo, y gramática lineal ↔
// autómata (tema 3.1).

import { forma, mostrar, Nodo, nodoAAutomata } from './er';
import { esLD, esLI, esNT, Gramatica, ntLibre, Regla } from './gramatica';
import { aAFD, alcanzablesAFD, clasesAFD, colocar, iniciales } from './nucleo';
import { AFD, Automata, EPS, Estado, Transicion } from './tipos';

// ------------------------------------------------- expresiones simplificadas

const EPSN: Nodo = { t: 'eps' };
const VACION: Nodo = { t: 'vacio' };
const sim = (s: string): Nodo => (s === EPS ? EPSN : { t: 'sim', s });
const hojas = (x: Nodo, t: 'alt' | 'cat'): Nodo[] => (x.t === t ? [...hojas(x.a, t), ...hojas(x.b, t)] : [x]);
const encadenar = (xs: Nodo[], t: 'alt' | 'cat'): Nodo => xs.reduce((a, b) => ({ t, a, b }) as Nodo);

/** Unión con las simplificaciones de clase: ∅ desaparece, sin repetidos y ε sobra si ya hay un cierre. */
export function union(...xs: Nodo[]): Nodo {
  const vistos = new Set<string>();
  let ts = xs
    .flatMap((x) => hojas(x, 'alt'))
    .filter((x) => {
      if (x.t === 'vacio') return false;
      const f = forma(x);
      if (vistos.has(f)) return false;
      vistos.add(f);
      return true;
    });
  if (ts.some((x) => x.t === 'star')) ts = ts.filter((x) => x.t !== 'eps');
  return ts.length ? encadenar(ts, 'alt') : VACION;
}

/** Concatenación: ∅ la anula y ε no cuenta. */
export function concat(...xs: Nodo[]): Nodo {
  const ts = xs.flatMap((x) => hojas(x, 'cat'));
  if (ts.some((x) => x.t === 'vacio')) return VACION;
  const resto = ts.filter((x) => x.t !== 'eps');
  return resto.length ? encadenar(resto, 'cat') : EPSN;
}

/** Cierre: ∅* = ε* = ε, (x*)* = x* y (ε + x)* = x*. */
export function cierre(x: Nodo): Nodo {
  if (x.t === 'vacio' || x.t === 'eps') return EPSN;
  if (x.t === 'star') return x;
  if (x.t === 'plus' || x.t === 'opt') return cierre(x.a);
  if (x.t === 'alt') {
    const ts = hojas(x, 'alt').filter((y) => y.t !== 'eps');
    return { t: 'star', a: union(...ts) };
  }
  return { t: 'star', a: x };
}

/** La expresión con «+» para la unión, como en las ecuaciones de clase. */
export const textoER = (n: Nodo) => mostrar(n).split(' | ').join(' + ');

// ------------------------------------------------------------ Arden

export interface Termino {
  coef: string;
  /** Variable (nombre del estado), o undefined para el término independiente. */
  v?: string;
}
export interface Ecuacion {
  v: string;
  terminos: Termino[];
}
export interface PasoArden {
  texto: string;
  ecuaciones: Ecuacion[];
}
export type ResultadoArden = { ok: true; pasos: PasoArden[]; er: Nodo } | { ok: false; error: string };

interface Ec {
  coef: Map<string, Nodo>;
  b: Nodo;
}

/**
 * Autómata → ER con una ecuación por estado (un sumando por flecha y ε si es de
 * aceptación). Se eliminan los estados de más lejos a más cerca del inicial,
 * aplicando Arden (X = AX + B ⇒ X = A*B) y sustituyendo, y el inicial queda el
 * último. A*B es siempre la menor solución, así que vale también con ε-flechas.
 */
export function arden(a: Automata): ResultadoArden {
  const ini = iniciales(a);
  if (ini.length !== 1)
    return {
      ok: false,
      error: 'Tiene que haber exactamente un estado inicial.',
    };
  const nombre = new Map(a.estados.map((e) => [e.id, e.nombre]));
  // Estados accesibles, en orden de distancia al inicial.
  const orden = [ini[0]];
  for (let i = 0; i < orden.length; i++) for (const t of a.transiciones) if (t.de === orden[i] && !orden.includes(t.a)) orden.push(t.a);
  const sis = new Map<string, Ec>();
  for (const q of orden) {
    const e = a.estados.find((x) => x.id === q)!;
    const coef = new Map<string, Nodo>();
    for (const t of a.transiciones.filter((t) => t.de === q)) coef.set(t.a, union(coef.get(t.a) ?? VACION, ...t.simbolos.map(sim)));
    sis.set(q, { coef, b: e.final ? EPSN : VACION });
  }
  const foto = (): Ecuacion[] =>
    [...sis.entries()].map(([q, ec]) => ({
      v: nombre.get(q)!,
      terminos: [
        ...[...ec.coef.entries()].map(([r, c]) => ({
          coef: prefijo(c),
          v: nombre.get(r)!,
        })),
        ...(ec.b.t !== 'vacio' || ec.coef.size === 0 ? [{ coef: textoER(ec.b) }] : []),
      ],
    }));
  const pasos: PasoArden[] = [];
  const quitados = a.estados.length - orden.length;
  pasos.push({
    texto:
      'Una ecuación por estado: un sumando por flecha y ε si el estado es de aceptación.' +
      (quitados
        ? ` ${quitados === 1 ? 'Un estado no es accesible y no' : `${quitados} estados no son accesibles y no`} entra${quitados === 1 ? '' : 'n'}.`
        : ''),
    ecuaciones: foto(),
  });
  const resolver = (q: string): string | null => {
    const ec = sis.get(q)!;
    const A = ec.coef.get(q);
    if (!A) return null;
    const A_ = cierre(A);
    ec.coef.delete(q);
    for (const [r, c] of ec.coef) ec.coef.set(r, concat(A_, c));
    ec.b = concat(A_, ec.b);
    return textoER(A);
  };
  for (const q of [...orden].reverse()) {
    const A = resolver(q);
    const n = nombre.get(q)!;
    if (q === ini[0]) {
      if (A)
        pasos.push({
          texto: `Arden en A_${n} con A = ${A}.`,
          ecuaciones: foto(),
        });
      break;
    }
    const ec = sis.get(q)!;
    sis.delete(q);
    for (const otra of sis.values()) {
      const c = otra.coef.get(q);
      if (!c) continue;
      otra.coef.delete(q);
      for (const [r, d] of ec.coef) otra.coef.set(r, union(otra.coef.get(r) ?? VACION, concat(c, d)));
      otra.b = union(otra.b, concat(c, ec.b));
    }
    pasos.push({
      texto: (A ? `Arden en A_${n} con A = ${A}, y se sustituye` : `Se sustituye A_${n}`) + ` en las demás: A_${n} = ${textoLinea(n, ec, nombre)}.`,
      ecuaciones: foto(),
    });
  }
  return { ok: true, pasos, er: sis.get(ini[0])!.b };
}

/** Coeficiente delante de una variable: entre paréntesis si es una unión. */
const prefijo = (c: Nodo) => (c.t === 'eps' ? '' : c.t === 'alt' ? `(${textoER(c)})` : textoER(c));

function textoLinea(_n: string, ec: Ec, nombre: Map<string, string>): string {
  const ts = [...[...ec.coef.entries()].map(([r, c]) => `${prefijo(c)}A_${nombre.get(r)}`), ...(ec.b.t !== 'vacio' ? [textoER(ec.b)] : [])];
  return ts.length ? ts.join(' + ') : '∅';
}

// ------------------------------------------------------- ER → autómata

/** Coloca los estados de un autómata que llega sin posiciones. */
function conPosiciones(a: Automata): Automata {
  const pos = colocar(a.estados.map((e) => e.nombre));
  return { ...a, estados: a.estados.map((e, i) => ({ ...e, ...pos[i] })) };
}

/** AFN-ε de Thompson, con los estados numerados desde 0. */
export function thompson(n: Nodo, alfabeto: string[]): Automata {
  const a = nodoAAutomata(n, alfabeto);
  return conPosiciones({
    ...a,
    estados: a.estados.map((e) => ({
      ...e,
      nombre: e.nombre.replace('n', 'q'),
    })),
  });
}

/** AFD mínimo y total de un autómata cualquiera, con los estados q0, q1… en orden de recorrido. */
export function minimoDibujable(a: Automata): Automata {
  const m: AFD = aAFD(a);
  const Q = alcanzablesAFD(m);
  const c = clasesAFD(m, Q);
  const num = new Map<number, number>();
  const cola = [c[m.inicio]];
  num.set(c[m.inicio], 0);
  const rep = new Map<number, number>();
  for (const q of Q) if (!rep.has(c[q])) rep.set(c[q], q);
  for (let i = 0; i < cola.length; i++)
    for (const r of m.d[rep.get(cola[i])!])
      if (!num.has(c[r])) {
        num.set(c[r], num.size);
        cola.push(c[r]);
      }
  const estados: Estado[] = cola.map((k, i) => ({
    id: `m${i}`,
    nombre: `q${i}`,
    x: 0,
    y: 0,
    inicial: i === 0,
    final: m.F[rep.get(k)!],
  }));
  const mapa = new Map<string, Transicion>();
  cola.forEach((k, i) =>
    m.S.forEach((s, j) => {
      const dst = num.get(c[m.d[rep.get(k)!][j]])!;
      const id = `m${i}→m${dst}`;
      if (!mapa.has(id)) mapa.set(id, { id: `t${id}`, de: `m${i}`, a: `m${dst}`, simbolos: [] });
      mapa.get(id)!.simbolos.push(s);
    }),
  );
  return conPosiciones({
    alfabeto: [...m.S],
    estados,
    transiciones: [...mapa.values()],
  });
}

// ----------------------------------------------- gramática ↔ autómata

export type ResultadoConversion<T> = { ok: true; valor: T; nota?: string } | { ok: false; error: string };

/**
 * Gramática de tipo 3 → AFN. Lineal por la derecha: un estado por no terminal y
 * uno final nuevo; A ::= aB es A → B con a, A ::= a es A → final con a. Lineal
 * por la izquierda: un inicial nuevo y el axioma es el final; A ::= Ba es B → A
 * con a y A ::= a es inicial → A con a. S ::= ε hace de aceptación el inicial.
 */
export function automataDeGramatica(g: Gramatica): ResultadoConversion<Automata> {
  const ld = esLD(g);
  if (!ld && !esLI(g))
    return {
      ok: false,
      error: 'Solo se puede con una gramática de tipo 3 (lineal por la derecha o por la izquierda).',
    };
  const extra = ntLibre(g.N) ?? '#';
  const nombre = (A: string) => A;
  const ids = [...g.N, extra];
  const estados: Estado[] = ids.map((A) => ({
    id: `g${A}`,
    nombre: nombre(A),
    x: 0,
    y: 0,
    inicial: ld ? A === g.S : A === extra,
    final: ld
      ? A === extra || (A === g.S && g.P.some((r) => r.izq === g.S && r.der === ''))
      : A === g.S || (A === extra && g.P.some((r) => r.izq === g.S && r.der === '')),
  }));
  const mapa = new Map<string, Transicion>();
  const pon = (de: string, a: string, s: string) => {
    const k = `${de}→${a}`;
    if (!mapa.has(k)) mapa.set(k, { id: `t${k}`, de: `g${de}`, a: `g${a}`, simbolos: [] });
    const t = mapa.get(k)!;
    if (!t.simbolos.includes(s)) t.simbolos.push(s);
  };
  for (const { izq, der } of g.P) {
    if (der === '') continue;
    if (ld) pon(izq, der.length === 2 ? der[1] : extra, der[0]);
    else if (der.length === 2) pon(der[0], izq, der[1]);
    else pon(extra, izq, der);
  }
  const a = conPosiciones({
    alfabeto: [...g.T],
    estados,
    transiciones: [...mapa.values()],
  });
  return {
    ok: true,
    valor: a,
    nota: ld
      ? `Lineal por la derecha: un estado por no terminal y ${extra}, el final nuevo.`
      : `Lineal por la izquierda: ${extra} es el inicial nuevo y el axioma ${g.S} es el de aceptación.`,
  };
}

/**
 * Autómata → gramática lineal por la derecha: un no terminal por estado (el
 * axioma, el inicial). Por cada flecha p → q con a, P ::= aQ, y P ::= a si q es
 * de aceptación. Si el inicial es de aceptación, S ::= ε; si además le llegan
 * flechas, se añade un axioma nuevo para que S no aparezca a la derecha.
 */
export function gramaticaDeAutomata(a: Automata): ResultadoConversion<string> {
  const ini = iniciales(a);
  if (ini.length !== 1)
    return {
      ok: false,
      error: 'Tiene que haber exactamente un estado inicial.',
    };
  if (a.transiciones.some((t) => t.simbolos.includes(EPS)))
    return {
      ok: false,
      error: 'Tiene transiciones ε: pásalo antes a AFD (por ejemplo, con «AFD mínimo» en la pestaña de ER).',
    };
  if (a.estados.length > 25)
    return {
      ok: false,
      error: 'Hay demasiados estados para darles una letra a cada uno.',
    };
  // Letras: se respetan los nombres que ya son una mayúscula; el inicial es S si se puede.
  const letra = new Map<string, string>();
  const usadas = new Set<string>();
  for (const e of a.estados)
    if (esNT(e.nombre) && !usadas.has(e.nombre)) {
      letra.set(e.id, e.nombre);
      usadas.add(e.nombre);
    }
  if (!letra.has(ini[0]) && !usadas.has('S')) {
    letra.set(ini[0], 'S');
    usadas.add('S');
  }
  for (const e of a.estados)
    if (!letra.has(e.id)) {
      const X = ntLibre(usadas)!;
      letra.set(e.id, X);
      usadas.add(X);
    }
  const final = new Map(a.estados.map((e) => [e.id, e.final]));
  const reglas: Regla[] = [];
  const pon = (izq: string, der: string) => {
    if (!reglas.some((r) => r.izq === izq && r.der === der)) reglas.push({ izq, der });
  };
  const orden = [ini[0], ...a.estados.map((e) => e.id).filter((q) => q !== ini[0])];
  for (const q of orden)
    for (const t of a.transiciones.filter((t) => t.de === q))
      for (const s of t.simbolos) {
        pon(letra.get(q)!, s + letra.get(t.a)!);
        if (final.get(t.a)) pon(letra.get(q)!, s);
      }
  const S = letra.get(ini[0])!;
  const notas: string[] = [];
  let axioma = S;
  if (final.get(ini[0])) {
    if (a.transiciones.some((t) => t.a === ini[0])) {
      axioma = ntLibre(usadas)!;
      for (const r of reglas.filter((r) => r.izq === S)) pon(axioma, r.der);
      notas.push(`El inicial es de aceptación y le llegan flechas: ${axioma} es un axioma nuevo con las reglas de ${S} y ε.`);
    }
    pon(axioma, '');
  }
  const conAxioma = [...reglas.filter((r) => r.izq === axioma), ...reglas.filter((r) => r.izq !== axioma)];
  if (!conAxioma.length)
    return {
      ok: false,
      error: 'El autómata no tiene flechas desde el inicial ni acepta ε: no sale ninguna regla.',
    };
  const lineas = new Map<string, string[]>();
  for (const r of conAxioma) lineas.set(r.izq, [...(lineas.get(r.izq) ?? []), r.der || EPS]);
  const nombres = a.estados.filter((e) => e.nombre !== letra.get(e.id)).map((e) => `${e.nombre} → ${letra.get(e.id)}`);
  if (nombres.length) notas.unshift(`No terminales: ${nombres.join(', ')}.`);
  return {
    ok: true,
    valor: [...lineas].map(([A, ds]) => `${A} ::= ${ds.join(' | ')}`).join('\n'),
    nota: notas.join(' ') || undefined,
  };
}
