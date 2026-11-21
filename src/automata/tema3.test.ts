import { describe, expect, it } from 'vitest';
import { tema31, TIPOS } from '../ejercicios/bloque3/tema31';
import { CLASE_32, tema32, TAMANOS } from '../ejercicios/bloque3/tema32';
import { EjPreguntas, Pregunta } from '../ejercicios/tipos';
import { corregir } from '../vistas/tipos/Preguntas';
import {
  accesibles,
  accesiblesPorPasadas,
  anulables,
  arboles,
  bienFormada,
  comprobarDerivacion,
  esFNC,
  G,
  Gramatica,
  generativos,
  generativosPorPasadas,
  lenguajeGeneral,
  lenguajeHasta,
  limpia,
  mismasReglas,
  parsearDerivacion,
  parsearGramatica,
  sinEpsilon,
  sinInaccesibles,
  sinInnecesarias,
  sinSuperfluas,
  sinUnitarias,
  tamano,
  tipoChomsky,
} from './gramatica';
import { palabrasHasta, todasHasta } from './lenguaje';

const EJS = [...tema31.ejercicios, ...tema32.ejercicios];
const ej = (id: string) => EJS.find((e) => e.id === id) as EjPreguntas;
const preg = (clave: string): Pregunta => {
  const [id, i] = clave.split(':');
  return ej(id).preguntas[Number(i)];
};
const gramDe = (clave: string) => {
  const p = preg(clave);
  const t = ('gramatica' in p && typeof p.gramatica === 'string' ? p.gramatica : undefined) ?? ej(clave.split(':')[0]).gramatica;
  return G(t!);
};
const entreComillas = (p: Pregunta) => G(p.texto!.match(/`([^`]+)`/)![1]);
const cuenta = (w: string, c: string) => [...w].filter((x) => x === c).length;
const iguales = (a: Gramatica, b: Gramatica) => mismasReglas(a, b).sobran.length === 0 && mismasReglas(a, b).faltan.length === 0;
const sobreS = (clave: string) => preg(clave).alfabeto ?? ej(clave.split(':')[0]).alfabeto;

describe('motor de gramáticas', () => {
  it('lee reglas con «::=», «→», «;», comas y saltos de línea', () => {
    const g = parsearGramatica('S ::= aS | b\nA → a, B -> ε');
    expect(g.S).toBe('S');
    expect(g.N).toEqual(['S', 'A', 'B']);
    expect(g.T).toEqual(['a', 'b']);
    expect(g.P).toHaveLength(4);
  });
  it('errores para enseñar', () => {
    for (const mal of ['', 'S ::= a |', 'a ::= b', 'S ::= aεb', 'S = a', 'AB ::= a']) expect(() => parsearGramatica(mal)).toThrow();
    expect(() => parsearGramatica('S ::= aC', ['a', 'b'])).not.toThrow();
    expect(() => parsearGramatica('S ::= c', ['a', 'b'])).toThrow(/Σ_T/);
  });
  it('lenguaje de aⁿbⁿ y de los palíndromos', () => {
    expect(lenguajeHasta(G('S ::= aSb | ab'), 6)).toEqual(['ab', 'aabb', 'aaabbb']);
    const pal = lenguajeHasta(G('S ::= aSa | bSb | a | b | ε'), 7);
    expect(pal).toEqual(todasHasta(['a', 'b'], 7).filter((w) => w === [...w].reverse().join('')));
  });
  it('tipos de Chomsky con el criterio del pptx', () => {
    expect(tipoChomsky(G('S ::= aS | ε'))).toBe('2'); // S ::= ε con S a la derecha
    expect(tipoChomsky(G('S ::= aA | ε; A ::= aA | a'))).toBe('3LD');
    expect(tipoChomsky(G('S ::= aSb | ab'))).toBe('2');
    expect(tipoChomsky(G('S ::= aA; A ::= Sb | b'))).toBe('2');
  });
  it('árboles de derivación', () => {
    const e = G('E ::= E+E | E*E | (E) | a');
    expect(arboles(e, 'a+a*a')).toBe(2);
    expect(arboles(G('E ::= E+T | T; T ::= T*F | F; F ::= (E) | a'), 'a+a*a')).toBe(1);
    expect(arboles(G('S ::= aS | Sa | a'), 'aaaa')).toBe(8);
  });
  it('derivaciones', () => {
    const g = G('S ::= aSb | ab');
    expect(comprobarDerivacion(g, parsearDerivacion('S ⇒ aSb ⇒ aabb'))).toBeNull();
    expect(comprobarDerivacion(g, parsearDerivacion('S => aSb => aabb'))).toBeNull();
    expect(comprobarDerivacion(g, parsearDerivacion('S ⇒ aabb'))?.paso).toBe(1);
    const h = G('S ::= AB; A ::= a; B ::= b');
    expect(comprobarDerivacion(h, parsearDerivacion('S ⇒ AB ⇒ Ab ⇒ ab'))).toBeNull();
    expect(comprobarDerivacion(h, parsearDerivacion('S ⇒ AB ⇒ Ab ⇒ ab'), true)?.mensaje).toMatch(/más a la izquierda/);
  });
  it('los ejemplos de limpieza, ε y redenominación del deck', () => {
    expect(generativosPorPasadas(G('S ::= Be; A ::= Ae | e; B ::= Ce | Af; C ::= Cf; D ::= f'))).toEqual([['A', 'D'], ['B'], ['S']]);
    expect(accesiblesPorPasadas(G('S ::= aA; A ::= Bc; B ::= bA; C ::= c'))).toEqual([['S'], ['a', 'A'], ['B', 'c'], ['b']]);
    expect(esFNC(G('S ::= ε | a | NN; N ::= AB; A ::= a; B ::= b'))).toBe(true);
    expect(esFNC(G('S ::= aSb | ab'))).toBe(false);
  });
});

describe('cada gramática de los ejercicios se puede leer', () => {
  it('enunciados, preguntas y soluciones', () => {
    for (const e of EJS) {
      if (e.tipo !== 'preguntas') continue;
      if (e.gramatica) expect(() => parsearGramatica(e.gramatica!, e.alfabeto), e.id).not.toThrow();
      for (const p of e.preguntas) {
        const S = p.alfabeto ?? e.alfabeto;
        if ('gramatica' in p && typeof p.gramatica === 'string') expect(() => parsearGramatica(p.gramatica as string, S)).not.toThrow();
        if (p.k === 'reglas') expect(() => parsearGramatica(p.valor, S), e.id).not.toThrow();
        if (p.k === 'gramatica' && 'gramatica' in p.lenguaje) expect(() => parsearGramatica((p.lenguaje as { gramatica: string }).gramatica, S)).not.toThrow();
        if ((p.k === 'derivacion' || p.k === 'ambigua') && !p.gramatica) expect(e.gramatica, e.id).toBeTruthy();
      }
    }
  });
});

describe('tipo y tamaño', () => {
  it('cada «¿de qué tipo es?» coincide con la definición', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        for (const p of e.preguntas)
          if (p.k === 'opcion' && p.opciones === TIPOS) expect(TIPOS[['3LD', '3LI', '2', '1', '0'].indexOf(tipoChomsky(entreComillas(p)))], `${e.id} ${p.texto}`).toBe(p.opciones[p.correcta]);
  });
  it('cada «¿vacío, finito o infinito?» coincide con el algoritmo', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        for (const p of e.preguntas)
          if (p.k === 'opcion' && p.opciones === TAMANOS) expect(['vacio', 'finito', 'infinito'].indexOf(tamano(entreComillas(p))), `${e.id} ${p.texto}`).toBe(p.correcta);
  });
});

// La gramática de la que sale cada respuesta de los ejercicios.
const DE_TEXTO = (clave: string) => entreComillas(preg(clave));
const FUENTE: Record<string, () => Gramatica> = {
  '3.2-03:1': () => DE_TEXTO('3.2-03:0'),
  '3.2-03:3': () => DE_TEXTO('3.2-03:2'),
  '3.2-03:5': () => DE_TEXTO('3.2-03:4'),
  '3.2-13:1': () => DE_TEXTO('3.2-13:0'),
  '3.2-13:3': () => DE_TEXTO('3.2-13:2'),
};
const fuente = (clave: string) => (FUENTE[clave] ?? (() => gramDe(clave)))();

describe('lenguajes', () => {
  it('cada «escribe la expresión» describe el lenguaje de la gramática', () => {
    let n = 0;
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k !== 'er') return;
          const clave = `${e.id}:${i}`;
          const S = p.alfabeto ?? e.alfabeto;
          const h = S.length <= 2 ? 8 : S.length === 3 ? 7 : 6;
          expect(palabrasHasta(p.lenguaje, S, h), clave).toEqual(lenguajeHasta(fuente(clave), h));
          n++;
        });
    expect(n).toBeGreaterThan(10);
  });
  it('cada conjunto es el lenguaje entero (o las primeras palabras, si se piden)', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k !== 'conjunto') return;
          const clave = `${e.id}:${i}`;
          const g = fuente(clave);
          if (clave === '3.1-13:2') expect(lenguajeHasta(g, 4)).toEqual(p.valor);
          else if (clave === '3.1-15:0') expect(lenguajeHasta(g, 12).slice(0, 3)).toEqual(p.valor);
          else {
            expect(tamano(g), clave).toBe('finito');
            expect(lenguajeHasta(g, 12), clave).toEqual(p.valor);
          }
        });
  });
  it('las descripciones elegidas', () => {
    const Ls = (clave: string, n = 10) => lenguajeHasta(gramDe(clave), n);
    const pred = (clave: string, S: string[], f: (w: string) => boolean, n = 10) => expect(Ls(clave, n), clave).toEqual(todasHasta(S, n).filter(f));
    pred('3.1-12:1', ['a', 'b'], (w) => w.length > 0 && cuenta(w, 'a') === cuenta(w, 'b'));
    pred('3.1-14:2', ['a', 'b'], (w) => w === [...w].reverse().join(''));
    pred('3.1-15:1', ['a', 'b'], (w) => /^a+b+$/.test(w) && 2 * cuenta(w, 'a') === cuenta(w, 'b'), 12);
    pred('3.2-19:1', ['a', 'b', 'c', 'd'], (w) => /^a*bc*$/.test(w) && cuenta(w, 'a') >= cuenta(w, 'c'), 7);
    expect(lenguajeGeneral(G('S ::= abc | aBSc; Ba ::= aB; Bb ::= bb'), 9)).toEqual(['abc', 'aabbcc', 'aaabbbccc']);
    expect(lenguajeGeneral(G('S ::= aAc; aA ::= aaAc | ab'), 9)).toEqual(['abc', 'aabcc', 'aaabccc', 'aaaabcccc']);
    expect(lenguajeGeneral(G('S ::= AB; AB ::= BA; A ::= a; B ::= b'), 6)).toEqual(['ab', 'ba']);
    expect(lenguajeHasta(G('N ::= ND | D; D ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9'), 2)).toHaveLength(110);
  });
  it('la palabra más corta de 3.2-02', () => {
    const p = preg('3.2-02:2') as Extract<Pregunta, { k: 'corta' }>;
    expect(palabrasHasta({ er: p.er }, ['a', 'b', 'c'], 9)).toEqual(lenguajeHasta(gramDe('3.2-02:2'), 9));
  });
  it('los lenguajes de referencia de las gramáticas que se piden', () => {
    expect(palabrasHasta({ er: '((a|b)(a|b))*' }, ['a', 'b'], 6).every((w) => w.length % 2 === 0)).toBe(true);
    expect(lenguajeHasta(G('S ::= aSb | c'), 7)).toEqual(['c', 'acb', 'aacbb', 'aaacbbb']);
    // 3.2-16: la gramática más corta genera lo mismo que la de partida
    expect(lenguajeHasta(G('S ::= aSb | C; C ::= cC | c'), 9)).toEqual(lenguajeHasta(gramDe('3.2-16:0'), 9));
  });
});

describe('árboles', () => {
  it('los números de árboles y las palabras ambiguas', () => {
    expect(arboles(G('E ::= E+E | E*E | (E) | a'), 'a+a+a+a')).toBe((preg('3.1-11:1') as { valor: number }).valor);
    expect(arboles(gramDe('3.1-22:0'), 'aaa')).toBe((preg('3.1-22:1') as { valor: number }).valor);
    expect(arboles(gramDe('3.1-12:0'), 'aabbab')).toBe(2);
    expect(arboles(gramDe('3.1-10:0'), '11')).toBe(2);
    expect(arboles(G('E ::= E+T | T; T ::= T*F | F; F ::= (E) | a'), 'a+a*a')).toBe(1);
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k === 'ambigua' && p.palabra) expect(arboles(gramDe(`${e.id}:${i}`), p.palabra), e.id).toBeGreaterThan(1);
        });
  });
});

// El resultado exacto de cada pregunta de reglas, con los algoritmos.
const REGLAS: Record<string, () => Gramatica> = {
  '3.2-05:3': () => limpia(gramDe('3.2-05:3')),
  '3.2-06:0': () => sinSuperfluas(sinInaccesibles(gramDe('3.2-06:0'))),
  '3.2-06:1': () => limpia(gramDe('3.2-06:1')),
  '3.2-07:2': () => limpia(gramDe('3.2-07:2')),
  '3.2-08:1': () => sinEpsilon(gramDe('3.2-08:1')),
  '3.2-09:0': () => sinUnitarias(gramDe('3.2-09:0')),
  '3.2-11:1': () => bienFormada(G(CLASE_32)),
  '3.2-15:3': () => limpia(gramDe('3.2-15:3')),
  '3.2-16:0': () => sinSuperfluas(sinInaccesibles(sinInnecesarias(gramDe('3.2-16:0')))),
  '3.2-16:1': () => limpia(gramDe('3.2-16:1')),
  '3.2-17:1': () => sinEpsilon(gramDe('3.2-17:1')),
  '3.2-18:0': () => sinUnitarias(sinEpsilon(gramDe('3.2-17:1'))),
  '3.2-18:1': () => sinUnitarias(G('S ::= A | aS; A ::= B | b; B ::= C | bB; C ::= c')),
  '3.2-18:2': () => limpia(sinUnitarias(G('S ::= A | aS; A ::= B | b; B ::= C | bB; C ::= c'))),
  '3.2-19:0': () => bienFormada(gramDe('3.2-19:0')),
};

/** Paso 1 de LD ↔ LI: B con las reglas de S, y S cambiada por B a la derecha. */
function paso1(g: Gramatica): Gramatica {
  const P = g.P.map((r) => ({ izq: r.izq, der: r.der.split(g.S).join('B') }));
  P.push(...g.P.filter((r) => r.izq === g.S).map((r) => ({ izq: 'B', der: r.der.split(g.S).join('B') })));
  return { ...g, P };
}
for (const c of ['3.1-08:0', '3.1-09:0', '3.1-20:0', '3.1-21:0']) REGLAS[c] = () => paso1(gramDe(c));

describe('reglas', () => {
  it('cada respuesta de reglas es la que da el algoritmo', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k !== 'reglas') return;
          const clave = `${e.id}:${i}`;
          expect(REGLAS[clave], `falta ${clave}`).toBeDefined();
          const r = REGLAS[clave]();
          expect(iguales(G(p.valor), r), `${clave}: ${JSON.stringify(mismasReglas(G(p.valor), r))}`).toBe(true);
          // y cada paso conserva el lenguaje
          if (e.gramatica) expect(lenguajeHasta(G(p.valor), 7), clave).toEqual(lenguajeHasta(G(e.gramatica), 7));
        });
  });
  it('anulables, generativos y accesibles', () => {
    const conjunto = (clave: string) => [...(preg(clave) as { valor: string[] }).valor].sort();
    expect([...anulables(gramDe('3.2-08:0'))].sort()).toEqual(conjunto('3.2-08:0'));
    expect([...anulables(gramDe('3.2-17:0'))].sort()).toEqual(conjunto('3.2-17:0'));
    const pasadas = (id: string, desde: number, calc: string[][]) =>
      calc.forEach((ps, k) => expect([...ps].sort(), `${id} pasada ${k + 1}`).toEqual(conjunto(`${id}:${desde + k}`)));
    expect(generativosPorPasadas(gramDe('3.2-01:0'))).toEqual([]);
    pasadas('3.2-01', 2, generativosPorPasadas(G('S ::= aB | aA; A ::= B | abB; B ::= bC; C ::= c')));
    pasadas('3.2-04', 0, accesiblesPorPasadas(gramDe('3.2-04:0')));
    pasadas('3.2-05', 0, generativosPorPasadas(gramDe('3.2-05:0')));
    pasadas('3.2-12', 0, generativosPorPasadas(gramDe('3.2-12:0')));
    pasadas('3.2-14', 0, accesiblesPorPasadas(gramDe('3.2-14:0')));
    pasadas('3.2-15', 0, generativosPorPasadas(gramDe('3.2-15:0')));
    const fuera = (g: Gramatica, dentro: Set<string>) => [...g.N, ...g.T].filter((c) => !dentro.has(c)).sort();
    const g4 = gramDe('3.2-04:0');
    expect(fuera(g4, accesibles(g4))).toEqual(conjunto('3.2-04:4'));
    const g7 = gramDe('3.2-07:0');
    expect(g7.N.filter((A) => !generativos(g7).has(A))).toEqual(conjunto('3.2-07:0'));
    const s7 = sinSuperfluas(sinInnecesarias(g7));
    expect(fuera(s7, accesibles(s7)).filter((c) => s7.N.includes(c))).toEqual(conjunto('3.2-07:1'));
    const g14 = gramDe('3.2-14:0');
    expect(fuera(g14, accesibles(g14))).toEqual(conjunto('3.2-14:3'));
    const s15 = sinSuperfluas(gramDe('3.2-15:0'));
    expect(fuera(s15, accesibles(s15)).filter((c) => s15.N.includes(c) || !s15.T.includes(c)).filter((c) => c === c.toUpperCase())).toEqual(conjunto('3.2-15:2'));
    const g11 = G(CLASE_32);
    expect(g11.N.filter((A) => !bienFormada(g11).N.includes(A)).sort()).toEqual(conjunto('3.2-11:0'));
    expect(tamano(gramDe('3.2-01:1'))).toBe('vacio');
    expect(tamano(gramDe('3.2-04:5'))).toBe('vacio');
    expect(tamano(G('S ::= aB | aA; A ::= B | abB; B ::= bC; C ::= c'))).not.toBe('vacio');
    expect(esFNC(gramDe('3.2-10:0'))).toBe(true);
  });
});

// Una solución buena para cada pregunta de escribir o derivar, que la corrección tiene que aceptar.
const SOL: Record<string, unknown> = {
  '3.1-01:1': 'S ::= aSb | ab',
  '3.1-01:2': 'S ⇒ aSb ⇒ aaSbb ⇒ aaabbb',
  '3.1-02:2': 'N ⇒ ND ⇒ NDD ⇒ DDD ⇒ 2DD ⇒ 23D ⇒ 235',
  '3.1-03:0': 'A ⇒ B1 ⇒ A01 ⇒ 101',
  '3.1-03:1': 'A ⇒ B1 ⇒ A01 ⇒ B101 ⇒ A0101 ⇒ 10101',
  '3.1-03:2': '1(01)*',
  '3.1-04:0': 'S ⇒ aBSc ⇒ aBabcc ⇒ aaBbcc ⇒ aabbcc',
  '3.1-07:0': 'A ::= 1B | 1\nB ::= 0C\nC ::= 1B | 1',
  '3.1-08:0': 'S ::= bA; A ::= aB | a; B ::= bA',
  '3.1-08:1': 'S ::= Aa; A ::= Sb | b',
  '3.1-09:1': 'S ::= 1 | 1B; B ::= 0S',
  '3.1-10:0': { w: '', d1: 'A ⇒ 1B ⇒ 11', d2: 'A ⇒ 11' },
  '3.1-10:1': 'A ::= 11',
  '3.1-11:0': { w: '', d1: 'E ⇒ E+E ⇒ a+E ⇒ a+E*E ⇒ a+a*E ⇒ a+a*a', d2: 'E ⇒ E*E ⇒ E+E*E ⇒ a+E*E ⇒ a+a*E ⇒ a+a*a' },
  '3.1-11:2': 'E ⇒ E+T ⇒ T+T ⇒ F+T ⇒ a+T ⇒ a+T*F ⇒ a+F*F ⇒ a+a*F ⇒ a+a*a',
  '3.1-12:0': { w: '', d1: 'S ⇒ aB ⇒ aaBB ⇒ aabB ⇒ aabbS ⇒ aabbaB ⇒ aabbab', d2: 'S ⇒ aB ⇒ aaBB ⇒ aabSB ⇒ aabbAB ⇒ aabbaB ⇒ aabbab' },
  '3.1-12:2': 'S ⇒ aAS ⇒ aSbAS ⇒ aabAS ⇒ aabbaS ⇒ aabbaa',
  '3.1-14:0': 'S ⇒ aSa ⇒ abSba ⇒ abbba',
  '3.1-14:1': 'S ⇒ aSa ⇒ abSba ⇒ abba',
  '3.1-16:0': 'S ::= ε | aA | bA\nA ::= aB | bB | a | b\nB ::= aA | bA',
  '3.1-16:1': 'S ::= aSb | c',
  '3.1-18:0': 'S ::= ε | bP | aI | b; P ::= bP | aI | b; I ::= aP | bI | a',
  '3.1-20:1': 'S ::= Ab; A ::= Ab | Bb | b; B ::= Ba | a',
  '3.1-21:1': 'S ::= aA; A ::= aA | bB | b; B ::= bB | b',
  '3.1-22:0': { w: 'aa', d1: 'S ⇒ aS ⇒ aa', d2: 'S ⇒ Sa ⇒ aa' },
  '3.1-22:3': 'S ::= aS | a',
  '3.2-10:2': 'S ::= AC | AB; C ::= SB; A ::= a; B ::= b',
  '3.2-11:2': 'A ::= DE | AG | FA | a; B ::= BD | FH | a; C ::= c | CF; D ::= a; E ::= BF; F ::= b; G ::= BC; H ::= AD',
  '3.2-16:3': 'S ::= aSb | C; C ::= cC | c',
  '3.2-20:0': 'S ::= AC | AB; C ::= SB; A ::= a; B ::= b',
  '3.2-21:0': 'S ::= AX | BY | c; X ::= SA; Y ::= SB; A ::= a; B ::= b',
  '3.2-21:2': 'S ⇒ AX ⇒ aX ⇒ aSA ⇒ aBYA ⇒ abYA ⇒ abSBA ⇒ abcBA ⇒ abcbA ⇒ abcba',
};

// Respuestas malas típicas que la corrección tiene que rechazar.
const MAL: [string, unknown, RegExp][] = [
  ['3.1-16:0', 'S ::= aA | bA | ε\nA ::= aS | bS', /lineal por la derecha/],
  ['3.1-18:0', 'P ::= ε | bP | aI | b; I ::= aP | bI | a', /lineal por la derecha/],
  ['3.1-22:3', 'S ::= aS | Sa | a', /ambigua/],
  ['3.1-20:1', 'S ::= aS | bA; A ::= bA | b', /lineal por la izquierda/],
  ['3.2-20:0', 'S ::= ASB | AB; A ::= a; B ::= b', /FNC/],
  ['3.1-01:1', 'S ::= aSb | ε', /no debería/],
  ['3.1-22:0', { w: 'aa', d1: 'S ⇒ aS ⇒ aa', d2: 'S ⇒ aS ⇒ aa' }, /misma/],
  ['3.1-11:2', 'E ⇒ E+T ⇒ E+T*F ⇒ T+T*F ⇒ F+T*F ⇒ a+T*F ⇒ a+F*F ⇒ a+a*F ⇒ a+a*a', /izquierda/],
  ['3.2-08:1', 'S ::= RQ | aSb | R; R ::= aRQ | a; Q ::= Qb | b', /Falta una regla/],
  ['3.2-11:0', 'D, E', /Falta/],
];

describe('corrección', () => {
  const corr = (clave: string, r: unknown) => {
    const [id] = clave.split(':');
    return corregir(preg(clave), ej(id).alfabeto, r as never, ej(id).gramatica);
  };
  it('acepta las soluciones', () => {
    for (const [clave, r] of Object.entries(SOL)) {
      const c = corr(clave, r);
      expect(c.ok, `${clave}: ${c.lineas.map((l) => `${l.titulo} ${typeof l.detalle === 'string' ? l.detalle : ''}`).join(' / ')}`).toBe(true);
    }
  });
  it('rechaza los errores típicos con el mensaje que toca', () => {
    for (const [clave, r, msg] of MAL) {
      const c = corr(clave, r);
      expect(c.ok, clave).toBe(false);
      expect(c.lineas.map((l) => `${l.titulo} ${typeof l.detalle === 'string' ? l.detalle : ''}`).join(' '), clave).toMatch(msg);
    }
  });
  it('las respuestas de «reglas» y «simbolos» se aceptan tal cual', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k === 'reglas') expect(corr(`${e.id}:${i}`, p.valor).ok, `${e.id}:${i}`).toBe(true);
          if (p.k === 'simbolos') expect(corr(`${e.id}:${i}`, p.valor.join(', ') || '∅').ok, `${e.id}:${i}`).toBe(true);
        });
  });
  it('hay una solución para cada pregunta de escribir o derivar', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (['gramatica', 'derivacion', 'ambigua'].includes(p.k)) expect(SOL[`${e.id}:${i}`], `falta ${e.id}:${i}`).toBeDefined();
        });
  });
  it('las soluciones de FNC están en FNC y las de las gramáticas pedidas en su forma', () => {
    expect(esFNC(G(SOL['3.2-11:2'] as string))).toBe(true);
    expect(tipoChomsky(G(SOL['3.1-16:0'] as string))).toBe('3LD');
    expect(sobreS('3.1-16:1')).toEqual(['a', 'b', 'c']);
  });
});
