// Gramáticas del bloque 3: lectura, tipo de Chomsky, lenguaje generado,
// árboles de derivación, derivaciones y los algoritmos de limpieza, reglas con
// ε, redenominaciones y Forma Normal de Chomsky del tema 3.2. Los criterios son
// los del pptx (y los del comprobador lf_gram.py del material de clase).

import { EPS } from './tipos';

/** Una regla u ::= v. Cada carácter es un símbolo; la cadena vacía es ε. */
export interface Regla {
  izq: string;
  der: string;
}

export interface Gramatica {
  /** Axioma. */
  S: string;
  /** No terminales, en orden de aparición. */
  N: string[];
  /** Terminales, en orden de aparición. */
  T: string[];
  P: Regla[];
}

/** Convenio de clase: los no terminales en mayúscula. */
export const esNT = (c: string) => /^[A-ZÁÉÍÓÚÑ]$/.test(c);

const FLECHA = /::=|→|->/;

export class ErrorGramatica extends Error {}

/**
 * Lee una gramática: una regla por línea (o separadas por «;» o por comas),
 * con «::=», «→» o «->» y alternativas con «|». El axioma es la parte
 * izquierda de la primera regla. ε (o λ) es la palabra vacía.
 */
export function parsearGramatica(texto: string, alfabeto?: string[]): Gramatica {
  const trozos = texto
    .split(/[\n;]/)
    .flatMap((l) => l.split(','))
    .map((t) => t.trim())
    .filter(Boolean);
  if (!trozos.length) throw new ErrorGramatica('No hay ninguna regla.');
  const P: Regla[] = [];
  const N: string[] = [];
  const T: string[] = [];
  const anota = (c: string) => {
    const lista = esNT(c) ? N : T;
    if (!lista.includes(c)) lista.push(c);
  };
  for (const t of trozos) {
    const partes = t.split(FLECHA);
    if (partes.length !== 2) throw new ErrorGramatica(`«${t}»: cada regla tiene una parte izquierda, «::=» y una parte derecha.`);
    const izq = limpiar(partes[0]);
    if (!izq) throw new ErrorGramatica(`«${t}»: falta la parte izquierda.`);
    if (izq.includes(EPS)) throw new ErrorGramatica(`«${t}»: la parte izquierda no puede tener ε.`);
    if (![...izq].some(esNT)) throw new ErrorGramatica(`«${t}»: la parte izquierda tiene que tener al menos un no terminal (en mayúscula).`);
    for (const alt of partes[1].split('|')) {
      let der = limpiar(alt);
      if (!der) throw new ErrorGramatica(`«${t}»: hay una alternativa vacía. Para la palabra vacía, escribe ε.`);
      if (der !== EPS && der.includes(EPS))
        throw new ErrorGramatica(`«${t}»: ε no es un símbolo. Concatenar con ε deja la cadena igual: escribe «${der.split(EPS).join('')}».`);
      if (der === EPS) der = '';
      for (const c of izq + der) anota(c);
      if (!P.some((r) => r.izq === izq && r.der === der)) P.push({ izq, der });
    }
  }
  if (alfabeto) {
    const fuera = T.filter((c) => !alfabeto.includes(c));
    if (fuera.length)
      throw new ErrorGramatica(
        `${fuera.map((c) => `«${c}»`).join(', ')} no ${fuera.length > 1 ? 'son terminales' : 'es un terminal'} de Σ_T = {${alfabeto.join(', ')}}. Los no terminales van en mayúscula.`,
      );
  }
  const primera = P[0].izq;
  if (primera.length !== 1) throw new ErrorGramatica('La primera regla tiene que ser la del axioma: un solo no terminal a la izquierda.');
  return { S: primera, N, T, P };
}

const limpiar = (s: string) => s.replace(/[\s·]/g, '').replace(/λ/g, EPS);

/** Para los ficheros de ejercicios: si falla, es un error nuestro. */
export const G = (texto: string) => parsearGramatica(texto);

// ------------------------------------------------------------------ texto

export const verDer = (d: string) => (d === '' ? EPS : d);

/** Las reglas agrupadas por parte izquierda, en el orden de la gramática. */
export function agrupar(g: Gramatica): [string, string[]][] {
  const res: [string, string[]][] = [];
  for (const r of g.P) {
    const f = res.find(([i]) => i === r.izq);
    if (f) f[1].push(verDer(r.der));
    else res.push([r.izq, [verDer(r.der)]]);
  }
  return res;
}

export const textoGramatica = (g: Gramatica, sep = '; ') => agrupar(g).map(([i, ds]) => `${i} ::= ${ds.join(' | ')}`).join(sep);

const claveRegla = (r: Regla) => `${r.izq}::=${r.der}`;

/** Mismas reglas (y mismo axioma), sin importar el orden. */
export function mismasReglas(a: Gramatica, b: Gramatica): { sobran: Regla[]; faltan: Regla[] } {
  const ka = new Set(a.P.map(claveRegla));
  const kb = new Set(b.P.map(claveRegla));
  return { sobran: a.P.filter((r) => !kb.has(claveRegla(r))), faltan: b.P.filter((r) => !ka.has(claveRegla(r))) };
}

// ------------------------------------------------------------------ tipos

const aLaDerecha = (g: Gramatica, A: string) => g.P.some((r) => r.der.includes(A));

/** Si está S ::= ε, S no puede aparecer a la derecha (convenio del pptx). */
const epsAxiomaOk = (g: Gramatica) => !g.P.some((r) => r.izq === g.S && r.der === '') || !aLaDerecha(g, g.S);

function lineal(g: Gramatica, lado: 'LD' | 'LI'): boolean {
  for (const { izq, der } of g.P) {
    if (izq.length !== 1) return false;
    if (der === '') {
      if (izq !== g.S) return false;
      continue;
    }
    const t = lado === 'LD' ? der[0] : der[der.length - 1];
    const resto = lado === 'LD' ? der.slice(1) : der.slice(0, -1);
    if (esNT(t) || !(resto === '' || (resto.length === 1 && esNT(resto)))) return false;
  }
  return epsAxiomaOk(g);
}

export const esLD = (g: Gramatica) => lineal(g, 'LD');
export const esLI = (g: Gramatica) => lineal(g, 'LI');

/** Libre de contexto. Estricto, como en el pptx: A ::= ε solo para el axioma. */
export const esTipo2 = (g: Gramatica, estricto = true) =>
  g.P.every((r) => r.izq.length === 1 && (!estricto || r.der !== '' || r.izq === g.S));

/** Forma contextual xAy ::= xvy con v no vacía; S ::= ε si S no aparece a la derecha. */
export function esTipo1(g: Gramatica): boolean {
  for (const { izq, der } of g.P) {
    if (der === '') {
      if (izq !== g.S) return false;
      continue;
    }
    let ok = false;
    for (let k = 0; k < izq.length && !ok; k++) {
      if (!esNT(izq[k])) continue;
      const x = izq.slice(0, k);
      const y = izq.slice(k + 1);
      ok = der.startsWith(x) && der.endsWith(y) && der.length - x.length - y.length >= 1;
    }
    if (!ok) return false;
  }
  return epsAxiomaOk(g);
}

export type TipoChomsky = '3LD' | '3LI' | '2' | '1' | '0';

/** El tipo más restrictivo, con las definiciones del pptx. */
export function tipoChomsky(g: Gramatica): TipoChomsky {
  if (esLD(g)) return '3LD';
  if (esLI(g)) return '3LI';
  if (esTipo2(g)) return '2';
  if (esTipo1(g)) return '1';
  return '0';
}

// ------------------------------------------------------------- lenguaje

/** Longitud mínima de lo que genera cada no terminal (Infinity si no genera nada). */
function minimos(g: Gramatica): Map<string, number> {
  const m = new Map(g.N.map((A) => [A, Infinity]));
  const largo = (d: string) => [...d].reduce((s, c) => s + (esNT(c) ? m.get(c)! : 1), 0);
  for (let cambio = true; cambio; ) {
    cambio = false;
    for (const r of g.P) {
      const l = largo(r.der);
      if (l < m.get(r.izq)!) {
        m.set(r.izq, l);
        cambio = true;
      }
    }
  }
  return m;
}

/**
 * Las palabras de longitud ≤ n que genera una gramática libre de contexto
 * (se admite A ::= ε). Punto fijo sobre los conjuntos de cada no terminal.
 */
export function lenguajeHasta(g: Gramatica, n: number): string[] {
  if (!esTipo2(g, false)) throw new Error('lenguajeHasta: solo para gramáticas libres de contexto');
  const L = new Map<string, Set<string>>(g.N.map((A) => [A, new Set()]));
  const min = minimos(g);
  const reglas = g.P.filter((r) => [...r.der].every((c) => !esNT(c) || min.get(c)! < Infinity));
  for (let cambio = true; cambio; ) {
    cambio = false;
    for (const { izq, der } of reglas) {
      // lo que falta por poner como mínimo después de cada posición
      const resto: number[] = new Array(der.length + 1).fill(0);
      for (let k = der.length - 1; k >= 0; k--) resto[k] = resto[k + 1] + (esNT(der[k]) ? min.get(der[k])! : 1);
      let parciales = [''];
      for (let k = 0; k < der.length && parciales.length; k++) {
        const c = der[k];
        const tope = n - resto[k + 1];
        if (!esNT(c)) parciales = parciales.map((w) => w + c).filter((w) => w.length <= tope);
        else {
          const sig: string[] = [];
          const de = [...L.get(c)!];
          for (const w of parciales) for (const x of de) if (w.length + x.length <= tope) sig.push(w + x);
          parciales = [...new Set(sig)];
        }
      }
      const destino = L.get(izq)!;
      for (const w of parciales)
        if (!destino.has(w)) {
          destino.add(w);
          cambio = true;
        }
    }
  }
  return [...L.get(g.S)!].sort(ordenar);
}

const ordenar = (x: string, y: string) => x.length - y.length || (x < y ? -1 : x > y ? 1 : 0);

/**
 * Las sentencias de longitud ≤ n de cualquier gramática, por búsqueda en
 * anchura sobre formas sentenciales (para las de tipo 1 y 0 de los ejemplos).
 */
export function lenguajeGeneral(g: Gramatica, n: number, tope = n + 4, maxFormas = 200000): string[] {
  const vistas = new Set([g.S]);
  const res = new Set<string>();
  let capa = [g.S];
  while (capa.length && vistas.size < maxFormas) {
    const sig: string[] = [];
    for (const f of capa)
      for (const y of sucesores(g, f)) {
        if (vistas.has(y) || y.length > tope || [...y].filter((c) => !esNT(c)).length > n) continue;
        vistas.add(y);
        if ([...y].every((c) => !esNT(c))) res.add(y);
        else sig.push(y);
      }
    capa = sig;
  }
  if (![...g.S].some(esNT)) res.add(g.S);
  return [...res].sort(ordenar);
}

function sucesores(g: Gramatica, f: string): string[] {
  const res: string[] = [];
  for (const { izq, der } of g.P) for (let p = f.indexOf(izq); p >= 0; p = f.indexOf(izq, p + 1)) res.push(f.slice(0, p) + der + f.slice(p + izq.length));
  return res;
}

// ------------------------------------------------- árboles y derivaciones

/**
 * Número de árboles de derivación de w (gramática libre de contexto). Los
 * ciclos A ⇒⁺ A se ignoran (darían infinitos árboles).
 */
export function arboles(g: Gramatica, w: string): number {
  const memo = new Map<string, number>();
  const enCurso = new Set<string>();
  const cuenta = (A: string, i: number, j: number): number => {
    if (!esNT(A)) return j === i + 1 && w[i] === A ? 1 : 0;
    const k = `${A}:${i}:${j}`;
    if (memo.has(k)) return memo.get(k)!;
    if (enCurso.has(k)) return 0;
    enCurso.add(k);
    let total = 0;
    for (const r of g.P) if (r.izq === A) total += secuencia(r.der, 0, i, j);
    enCurso.delete(k);
    memo.set(k, total);
    return total;
  };
  const secuencia = (d: string, k: number, i: number, j: number): number => {
    if (k === d.length) return i === j ? 1 : 0;
    let total = 0;
    for (let m = i; m <= j; m++) {
      const a = cuenta(d[k], i, m);
      if (a) total += a * secuencia(d, k + 1, m, j);
    }
    return total;
  };
  return cuenta(g.S, 0, w.length);
}

/** Lee una derivación «S ⇒ aSb ⇒ ab» (también con «=>»). ε es la forma vacía. */
export function parsearDerivacion(texto: string): string[] {
  return texto
    .split(/⇒|=>/)
    .map((t) => limpiar(t))
    .map((t) => (t === EPS ? '' : t));
}

export type ErrorDerivacion = { paso: number; mensaje: string };

/**
 * Comprueba que cada paso aplica una regla. Con `izquierda`, la regla tiene que
 * aplicarse al no terminal de más a la izquierda.
 */
export function comprobarDerivacion(g: Gramatica, formas: string[], izquierda = false): ErrorDerivacion | null {
  if (formas.length < 2) return { paso: 0, mensaje: 'Una derivación tiene al menos un paso: escribe las formas separadas por ⇒.' };
  if (formas[0] !== g.S) return { paso: 0, mensaje: `Tiene que empezar por el axioma, ${g.S}.` };
  for (let k = 1; k < formas.length; k++) {
    const x = formas[k - 1];
    const y = formas[k];
    if (y.includes(EPS)) return { paso: k, mensaje: `«${y}»: ε no se escribe dentro de una forma sentencial.` };
    const primera = [...x].findIndex(esNT);
    const vale = g.P.some(({ izq, der }) => {
      for (let p = x.indexOf(izq); p >= 0; p = x.indexOf(izq, p + 1)) {
        if (izquierda && p !== primera) continue;
        if (x.slice(0, p) + der + x.slice(p + izq.length) === y) return true;
      }
      return false;
    });
    if (!vale) {
      const ahi = izquierda && sucesores(g, x).includes(y);
      return {
        paso: k,
        mensaje: ahi
          ? `De «${verDer(x)}» a «${verDer(y)}» no se cambia el no terminal de más a la izquierda (${x[primera]}).`
          : `De «${verDer(x)}» a «${verDer(y)}» no se llega aplicando una sola regla.`,
      };
    }
  }
  return null;
}

// --------------------------------------------- limpieza y bien formada

/** No terminales generativos, pasada a pasada (la primera, los que tienen una regla con solo terminales). */
export function generativosPorPasadas(g: Gramatica): string[][] {
  const marcados = new Set<string>();
  const pasadas: string[][] = [];
  for (;;) {
    const nuevos = g.N.filter((A) => !marcados.has(A) && g.P.some((r) => r.izq === A && [...r.der].every((c) => !esNT(c) || marcados.has(c))));
    if (!nuevos.length) return pasadas;
    nuevos.forEach((A) => marcados.add(A));
    pasadas.push(nuevos);
  }
}

export const generativos = (g: Gramatica) => new Set(generativosPorPasadas(g).flat());

/** Símbolos accesibles (terminales incluidos), pasada a pasada desde el axioma. */
export function accesiblesPorPasadas(g: Gramatica): string[][] {
  const marcados = new Set([g.S]);
  const pasadas = [[g.S]];
  let frontera = [g.S];
  for (;;) {
    const nuevos: string[] = [];
    for (const r of g.P)
      if ([...r.izq].some((c) => frontera.includes(c)))
        for (const c of r.der)
          if (!marcados.has(c)) {
            marcados.add(c);
            nuevos.push(c);
          }
    if (!nuevos.length) return pasadas;
    pasadas.push(nuevos);
    frontera = nuevos;
  }
}

export const accesibles = (g: Gramatica) => new Set(accesiblesPorPasadas(g).flat());

const conReglas = (g: Gramatica, P: Regla[]): Gramatica => {
  const N = g.N.filter((A) => A === g.S || P.some((r) => r.izq.includes(A) || r.der.includes(A)));
  const T = g.T.filter((c) => P.some((r) => r.der.includes(c) || r.izq.includes(c)));
  return { ...g, N, T, P };
};

export const sinInnecesarias = (g: Gramatica) => conReglas(g, g.P.filter((r) => r.izq !== r.der));

export function sinSuperfluas(g: Gramatica): Gramatica {
  const gen = generativos(g);
  return conReglas(g, g.P.filter((r) => [...r.izq, ...r.der].every((c) => !esNT(c) || gen.has(c))));
}

export function sinInaccesibles(g: Gramatica): Gramatica {
  const acc = accesibles(g);
  return conReglas(g, g.P.filter((r) => [...r.izq].every((c) => acc.has(c))));
}

/** Innecesarias, superfluas e inaccesibles: el orden seguro. */
export const limpia = (g: Gramatica) => sinInaccesibles(sinSuperfluas(sinInnecesarias(g)));

export function anulables(g: Gramatica): Set<string> {
  const an = new Set<string>();
  for (let cambio = true; cambio; ) {
    cambio = false;
    for (const r of g.P)
      if (!an.has(r.izq) && [...r.der].every((c) => an.has(c))) {
        an.add(r.izq);
        cambio = true;
      }
  }
  return an;
}

/** Quita A ::= ε (A ≠ S): por cada regla con anulables a la derecha, las versiones sin ellos. */
export function sinEpsilon(g: Gramatica): Gramatica {
  const an = anulables(g);
  const P: Regla[] = [];
  const pon = (r: Regla) => {
    if (r.izq !== r.der && !P.some((x) => x.izq === r.izq && x.der === r.der)) P.push(r);
  };
  const nuevas: Regla[] = [];
  for (const r of g.P) {
    const pos = [...r.der].map((c, k) => (an.has(c) ? k : -1)).filter((k) => k >= 0);
    for (let m = 0; m < 1 << pos.length; m++) {
      const quitar = new Set(pos.filter((_, b) => m & (1 << b)));
      const der = [...r.der].filter((_, k) => !quitar.has(k)).join('');
      if (der === '' && r.izq !== g.S) continue;
      if (m === 0) pon({ izq: r.izq, der });
      else nuevas.push({ izq: r.izq, der });
    }
  }
  nuevas.forEach(pon);
  if (an.has(g.S)) pon({ izq: g.S, der: '' });
  return conReglas(g, P);
}

/** Quita las redenominaciones A ::= B siguiendo las cadenas. */
export function sinUnitarias(g: Gramatica): Gramatica {
  const unit = (r: Regla) => r.der.length === 1 && esNT(r.der);
  const resto = g.P.filter((r) => !unit(r));
  const alc = new Map(g.N.map((A) => [A, new Set([A])]));
  for (let cambio = true; cambio; ) {
    cambio = false;
    for (const r of g.P.filter(unit))
      for (const s of alc.values())
        if (s.has(r.izq) && !s.has(r.der)) {
          s.add(r.der);
          cambio = true;
        }
  }
  const P = [...resto];
  for (const X of g.N)
    for (const Y of g.N)
      if (Y !== X && alc.get(X)!.has(Y))
        for (const r of resto) if (r.izq === Y && !P.some((x) => x.izq === X && x.der === r.der)) P.push({ izq: X, der: r.der });
  return conReglas(g, P);
}

export const bienFormada = (g: Gramatica) => limpia(sinUnitarias(sinEpsilon(limpia(g))));

export function esFNC(g: Gramatica): boolean {
  return g.P.every(({ izq, der }) =>
    der === '' ? izq === g.S : der.length === 1 ? !esNT(der) : der.length === 2 && esNT(der[0]) && esNT(der[1]),
  );
}

/** Grafo de no terminales: A → B si hay una regla A ::= xBy. ¿Hay un ciclo accesible desde el axioma? */
export function tieneCiclo(g: Gramatica): boolean {
  const sig = (A: string) => [...new Set(g.P.filter((r) => r.izq === A).flatMap((r) => [...r.der].filter(esNT)))];
  const estado = new Map<string, 1 | 2>();
  const visita = (A: string): boolean => {
    estado.set(A, 1);
    for (const B of sig(A)) {
      if (estado.get(B) === 1) return true;
      if (!estado.has(B) && visita(B)) return true;
    }
    estado.set(A, 2);
    return false;
  };
  return visita(g.S);
}

export type Tamano = 'vacio' | 'finito' | 'infinito';

/** Vacío, finito o infinito: el ciclo se busca en la gramática limpia. */
export function tamano(g: Gramatica): Tamano {
  if (!generativos(g).has(g.S)) return 'vacio';
  return tieneCiclo(bienFormada(g)) ? 'infinito' : 'finito';
}

// ------------------------------------------------------------------ FNC

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Un no terminal que no se usa todavía (null si se han acabado las letras). */
export function ntLibre(usados: Iterable<string>): string | null {
  const u = new Set(usados);
  return [...LETRAS].find((c) => !u.has(c)) ?? null;
}

/**
 * Pasa a FNC una gramática bien formada, como en clase: primero cada terminal
 * de una regla larga se cambia por un no terminal X ::= a (se reutiliza uno que
 * ya solo tenga esa regla) y después se agrupan los dos últimos símbolos en uno
 * nuevo hasta que queden dos. Lanza ErrorGramatica si se acaban las letras.
 */
export function aFNC(g: Gramatica): Gramatica {
  const P = g.P.map((r) => ({ ...r }));
  const usados = new Set([...g.N]);
  const nuevo = () => {
    const X = ntLibre(usados);
    if (!X) throw new ErrorGramatica('Se han acabado las letras para los no terminales nuevos.');
    usados.add(X);
    return X;
  };
  const deTerminal = new Map<string, string>();
  for (const A of g.N) {
    const suyas = g.P.filter((r) => r.izq === A);
    if (A !== g.S && suyas.length === 1 && suyas[0].der.length === 1 && !esNT(suyas[0].der) && !deTerminal.has(suyas[0].der))
      deTerminal.set(suyas[0].der, A);
  }
  const extra: Regla[] = [];
  for (const r of P) {
    if (r.der.length < 2) continue;
    r.der = [...r.der]
      .map((c) => {
        if (esNT(c)) return c;
        if (!deTerminal.has(c)) {
          const X = nuevo();
          deTerminal.set(c, X);
          extra.push({ izq: X, der: c });
        }
        return deTerminal.get(c)!;
      })
      .join('');
  }
  const deSufijo = new Map<string, string>();
  const partir = (der: string): string => {
    if (der.length <= 2) return der;
    const resto = der.slice(1);
    if (!deSufijo.has(resto)) {
      const X = nuevo();
      deSufijo.set(resto, X);
      extra.push({ izq: X, der: partir(resto) });
    }
    return der[0] + deSufijo.get(resto)!;
  };
  for (const r of P) r.der = partir(r.der);
  const todas = [...P, ...extra];
  const N = [...g.N, ...extra.map((r) => r.izq).filter((X, i, xs) => xs.indexOf(X) === i)];
  return { ...g, N, P: todas };
}

// ------------------------------------------------- derivación de ejemplo

/**
 * Una derivación corta de alguna palabra que no cumpla `evitar`, para enseñar
 * cómo se escribe. En una gramática de libre contexto es por la izquierda; en
 * las demás se sustituye cualquier parte izquierda. Busca a lo ancho y prefiere
 * derivaciones de al menos tres pasos y palabras de al menos dos símbolos, que se
 * entienden mejor que una de un paso.
 * Devuelve las formas, de la del axioma a la palabra, o null si no encuentra.
 */
export function derivacionEjemplo(g: Gramatica, evitar: (w: string) => boolean = () => false, maxLong = 9, maxNodos = 20000): string[] | null {
  const libre = esTipo2(g, false);
  const pasos = (f: string): string[] => {
    if (!libre) return sucesores(g, f);
    const i = [...f].findIndex(esNT);
    return g.P.filter((r) => r.izq === f[i]).map((r) => f.slice(0, i) + r.der + f.slice(i + 1));
  };
  const terminales = (f: string) => [...f].filter((c) => !esNT(c)).length;
  const previo = new Map<string, string | null>([[g.S, null]]);
  const cola = [g.S];
  let reserva: string | null = null;
  const camino = (f: string) => {
    const res = [f];
    for (let x = previo.get(f); x !== null && x !== undefined; x = previo.get(x)) res.unshift(x);
    return res;
  };
  for (let i = 0; i < cola.length && previo.size < maxNodos; i++)
    for (const h of pasos(cola[i])) {
      if (previo.has(h) || terminales(h) > maxLong || h.length > maxLong + 4) continue;
      previo.set(h, cola[i]);
      if ([...h].some(esNT)) cola.push(h);
      else if (!evitar(h)) {
        if (camino(h).length >= 4 && h.length >= 2) return camino(h);
        reserva ??= h;
      }
    }
  return reserva === null ? null : camino(reserva);
}
