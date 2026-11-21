import { describe, expect, it } from 'vitest';
import { mostrar } from './er';
import { aFNC, bienFormada, esFNC, esLD, esLI, G, generativos, lenguajeHasta, parsearGramatica, tipoChomsky } from './gramatica';
import { compilarER, todasHasta } from './lenguaje';
import { aAFD, aceptaAFD, diferencia, estadosMinimo } from './nucleo';
import { arden, automataDeGramatica, gramaticaDeAutomata, minimoDibujable, thompson } from './regular';
import { Automata, EPS } from './tipos';

// Generador pseudoaleatorio con semilla, para que los casos sean siempre los mismos.
function rng(semilla: number) {
  let s = semilla;
  return (n: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s % n;
  };
}

function automataAleatorio(r: (n: number) => number, conEps: boolean): Automata {
  const n = 1 + r(4);
  const simbolos = conEps ? ['a', 'b', EPS] : ['a', 'b'];
  const estados = [...Array(n).keys()].map((i) => ({
    id: `e${i}`,
    nombre: `q${i}`,
    x: 0,
    y: 0,
    inicial: i === 0,
    final: r(3) === 0,
  }));
  const transiciones = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const ss = simbolos.filter(() => r(4) === 0);
      if (ss.length)
        transiciones.push({
          id: `t${i}-${j}`,
          de: `e${i}`,
          a: `e${j}`,
          simbolos: ss,
        });
    }
  return { alfabeto: ['a', 'b'], estados, transiciones };
}

const mismoLenguaje = (x: Automata, y: Automata) => {
  const A = aAFD(x);
  const B = aAFD(y);
  return diferencia(A, B) === null && diferencia(B, A) === null;
};

const palabras = (a: Automata, n: number) => {
  const m = aAFD(a);
  return todasHasta(a.alfabeto, n).filter((w) => aceptaAFD(m, [...w]));
};

describe('autómata → ER con Arden', () => {
  it('da una expresión equivalente en 200 autómatas aleatorios (con y sin ε)', () => {
    const r = rng(7);
    for (let k = 0; k < 200; k++) {
      const a = automataAleatorio(r, k % 2 === 0);
      const res = arden(a);
      expect(res.ok).toBe(true);
      if (!res.ok) continue;
      const c = compilarER(mostrar(res.er), ['a', 'b']);
      expect(c.ok).toBe(true);
      if (!c.ok) continue;
      const m = aAFD(a);
      expect([diferencia(m, c.afd), diferencia(c.afd, m)], mostrar(res.er)).toEqual([null, null]);
    }
  });

  it('resuelve el AFD de b* a con las ecuaciones de clase', () => {
    const a: Automata = {
      alfabeto: ['a', 'b'],
      estados: [
        { id: 'i', nombre: 'I', x: 0, y: 0, inicial: true, final: false },
        { id: 'p', nombre: 'P', x: 0, y: 0, inicial: false, final: true },
      ],
      transiciones: [
        { id: '1', de: 'i', a: 'i', simbolos: ['b'] },
        { id: '2', de: 'i', a: 'p', simbolos: ['a'] },
      ],
    };
    const res = arden(a);
    expect(res.ok && mostrar(res.er)).toBe('b*a');
  });

  it('pide un único estado inicial', () => {
    const a = automataAleatorio(rng(3), false);
    expect(arden({ ...a, estados: a.estados.map((e) => ({ ...e, inicial: false })) }).ok).toBe(false);
  });
});

describe('ER → autómata', () => {
  for (const er of ['(a|b)*ab', 'a(ba)*|ε', '(aa|b)*a⁺', '∅', 'ε', 'a?b*'])
    it(er, () => {
      const c = compilarER(er, ['a', 'b']);
      if (!c.ok) throw new Error(c.error);
      const t = thompson(c.nodo, ['a', 'b']);
      const m = minimoDibujable(t);
      expect(mismoLenguaje(t, m)).toBe(true);
      expect(m.estados.length).toBe(estadosMinimo(c.afd));
      expect(m.estados[0].nombre).toBe('q0');
    });
});

describe('gramática regular → autómata', () => {
  const casos = ['S ::= aS | bA | b; A ::= aA | ε', 'S ::= aA | ε; A ::= bS | b', 'S ::= Sa | Ab | a; A ::= Aa | b', 'S ::= Ab | ε; A ::= Sa | a'];
  for (const t of casos)
    it(t, () => {
      const g = parsearGramatica(t);
      const res = automataDeGramatica(g);
      if (!res.ok) {
        // A ::= ε con A ≠ S no es de tipo 3: se rechaza.
        expect(esLD(g) || esLI(g)).toBe(false);
        return;
      }
      expect(palabras({ ...res.valor, alfabeto: ['a', 'b'] }, 7)).toEqual(lenguajeHasta(g, 7));
    });

  it('rechaza una gramática que no es de tipo 3', () => {
    expect(automataDeGramatica(G('S ::= aSb | ε')).ok).toBe(false);
  });
});

describe('autómata → gramática lineal por la derecha', () => {
  it('genera el mismo lenguaje en 300 autómatas aleatorios', () => {
    const r = rng(11);
    for (let k = 0; k < 300; k++) {
      const a = automataAleatorio(r, false);
      const res = gramaticaDeAutomata(a);
      if (!res.ok) {
        expect(palabras(a, 6)).toEqual([]);
        continue;
      }
      const g = parsearGramatica(res.valor);
      expect(tipoChomsky(g), res.valor).toBe('3LD');
      expect(lenguajeHasta(g, 6), res.valor).toEqual(palabras(a, 6));
    }
  });

  it('añade un axioma nuevo si al inicial de aceptación le llegan flechas', () => {
    const a: Automata = {
      alfabeto: ['a'],
      estados: [{ id: 'x', nombre: 'q0', x: 0, y: 0, inicial: true, final: true }],
      transiciones: [{ id: '1', de: 'x', a: 'x', simbolos: ['a'] }],
    };
    const res = gramaticaDeAutomata(a);
    expect(res.ok && res.valor).toBe('A ::= aS | a | ε\nS ::= aS | a');
  });
});

describe('FNC', () => {
  const casos = ['S ::= aSb | ab', 'S ::= aSbS | ε', 'S ::= ABa | b; A ::= aA | a; B ::= bbB | b', 'E ::= E+T | T; T ::= T*F | F; F ::= (E) | a'];
  for (const t of casos)
    it(t, () => {
      const g = bienFormada(G(t));
      const f = aFNC(g);
      expect(esFNC(f)).toBe(true);
      expect(generativos(f).has(f.S)).toBe(true);
      expect(lenguajeHasta(f, 7)).toEqual(lenguajeHasta(G(t), 7));
    });

  it('reutiliza un no terminal que ya solo genera el terminal, como en clase', () => {
    const f = aFNC(G('A ::= aBb | c; B ::= b; D ::= a'));
    expect(f.P.filter((r) => r.der === 'a' || r.der === 'b').map((r) => r.izq)).toEqual(['B', 'D']);
    expect(f.P.find((r) => r.izq === 'A' && r.der.length === 2)?.der[0]).toBe('D');
  });
});
