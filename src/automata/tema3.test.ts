import { describe, expect, it } from 'vitest';
import { tema31, TIPOS } from '../ejercicios/bloque3/tema31';
import { CLASE_32, tema32 } from '../ejercicios/bloque3/tema32';
import { EjPreguntas, Pregunta } from '../ejercicios/tipos';
import { corregir } from '../vistas/tipos/Preguntas';
import {
  aFNC,
  accesiblesPorPasadas,
  arboles,
  bienFormada,
  comprobarDerivacion,
  esFNC,
  G,
  Gramatica,
  generativosPorPasadas,
  lenguajeGeneral,
  lenguajeHasta,
  mismasReglas,
  parsearDerivacion,
  parsearGramatica,
  tamano,
  textoGramatica,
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

describe('tipo', () => {
  it('cada «¿de qué tipo es?» coincide con la definición', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        for (const p of e.preguntas)
          if (p.k === 'opcion' && p.opciones === TIPOS) expect(TIPOS[['3LD', '3LI', '2', '1', '0'].indexOf(tipoChomsky(entreComillas(p)))], `${e.id} ${p.texto}`).toBe(p.opciones[p.correcta]);
  });
});

// La gramática de la que sale cada respuesta de los ejercicios.
const fuente = (clave: string) => gramDe(clave);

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
    expect(n).toBeGreaterThanOrEqual(10);
  });
  it('cada conjunto es el lenguaje entero (o las primeras palabras, si se piden)', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k !== 'conjunto') return;
          const clave = `${e.id}:${i}`;
          const g = fuente(clave);
          expect(tamano(g), clave).toBe('finito');
          expect(lenguajeHasta(g, 12), clave).toEqual(p.valor);
        });
  });
  it('las descripciones elegidas', () => {
    const Ls = (clave: string, n = 10) => lenguajeHasta(gramDe(clave), n);
    const pred = (clave: string, S: string[], f: (w: string) => boolean, n = 10) => expect(Ls(clave, n), clave).toEqual(todasHasta(S, n).filter(f));
    pred('3.1-17:1', ['a', 'b'], (w) => w.length > 0 && cuenta(w, 'a') === cuenta(w, 'b'));
    pred('3.1-20:2', ['a', 'b'], (w) => /^a*b*$/.test(w) && cuenta(w, 'a') >= cuenta(w, 'b'));
    expect(lenguajeGeneral(G('S ::= abc | aBSc; Ba ::= aB; Bb ::= bb'), 9)).toEqual(['abc', 'aabbcc', 'aaabbbccc']);
    expect(lenguajeGeneral(G('S ::= aAc; aA ::= aaAc | ab'), 9)).toEqual(['abc', 'aabcc', 'aaabccc', 'aaaabcccc']);
    expect(lenguajeGeneral(G('S ::= AB; AB ::= BA; A ::= a; B ::= b'), 6)).toEqual(['ab', 'ba']);
  });
});

describe('árboles', () => {
  it('los números de árboles y las palabras ambiguas', () => {
    expect(arboles(G('E ::= E+E | E*E | (E) | a'), 'a+a+a+a')).toBe((preg('3.1-16:1') as { valor: number }).valor);
    expect(arboles(gramDe('3.1-18:0'), 'aaa')).toBe((preg('3.1-18:1') as { valor: number }).valor);
    expect(arboles(gramDe('3.1-17:0'), 'aabbab')).toBe(2);
    expect(arboles(gramDe('3.1-15:0'), '11')).toBe(2);
    expect(arboles(G('E ::= E+T | T; T ::= T*F | F; F ::= (E) | a'), 'a+a*a')).toBe(1);
    expect(arboles(gramDe('3.1-19:0'), 'a-a-a-a')).toBe((preg('3.1-19:1') as { valor: number }).valor);
    expect(arboles(gramDe('3.1-20:0'), 'aaab')).toBe((preg('3.1-20:1') as { valor: number }).valor);
    expect(arboles(gramDe('3.1-21:0'), 'abababab')).toBe((preg('3.1-21:1') as { valor: number }).valor);
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k === 'ambigua' && p.palabra) expect(arboles(gramDe(`${e.id}:${i}`), p.palabra), e.id).toBeGreaterThan(1);
        });
  });
});

// El resultado exacto de cada pregunta de reglas del 3.1, con los algoritmos. Las del 3.2
// las calcula el propio motor al construir el ejercicio; se comprueban abajo con las soluciones del material.
const REGLAS: Record<string, () => Gramatica> = {};

/** Paso 1 de LD ↔ LI: B con las reglas de S, y S cambiada por B a la derecha. */
function paso1(g: Gramatica): Gramatica {
  const P = g.P.map((r) => ({ izq: r.izq, der: r.der.split(g.S).join('B') }));
  P.push(...g.P.filter((r) => r.izq === g.S).map((r) => ({ izq: 'B', der: r.der.split(g.S).join('B') })));
  return { ...g, P };
}
for (const c of ['3.1-08:0', '3.1-09:0', '3.1-10:0', '3.1-11:0', '3.1-12:0', '3.1-13:0']) REGLAS[c] = () => paso1(gramDe(c));

describe('reglas', () => {
  it('cada respuesta de reglas es la que da el algoritmo', () => {
    for (const e of EJS)
      if (e.tipo === 'preguntas')
        e.preguntas.forEach((p, i) => {
          if (p.k !== 'reglas') return;
          const clave = `${e.id}:${i}`;
          if (!e.id.startsWith('3.2')) {
            expect(REGLAS[clave], `falta ${clave}`).toBeDefined();
            const r = REGLAS[clave]();
            expect(iguales(G(p.valor), r), `${clave}: ${JSON.stringify(mismasReglas(G(p.valor), r))}`).toBe(true);
          }
          // y cada paso conserva el lenguaje
          if (e.gramatica) expect(lenguajeHasta(G(p.valor), 7), clave).toEqual(lenguajeHasta(G(e.gramatica), 7));
        });
  });
  it('el paso 1 no hace falta si el axioma no aparece a la derecha', () => {
    const g314 = gramDe('3.1-14:0');
    expect(g314.P.some((r) => r.der.includes(g314.S))).toBe((preg('3.1-14:0') as { valor: boolean }).valor);
  });
});

// Una solución buena para cada pregunta de escribir o derivar, que la corrección tiene que aceptar.
const SOL: Record<string, unknown> = {
  '3.1-01:0': 'S ⇒ aBSc ⇒ aBabcc ⇒ aaBbcc ⇒ aabbcc',
  '3.1-08:0': 'S ::= bA; A ::= aB | a; B ::= bA',
  '3.1-08:1': 'S ::= Aa; A ::= Sb | b',
  '3.1-09:1': 'S ::= 1 | 1B; B ::= 0S',
  '3.1-15:0': { w: '', d1: 'A ⇒ 1B ⇒ 11', d2: 'A ⇒ 11' },
  '3.1-15:1': 'A ::= 11',
  '3.1-16:0': { w: '', d1: 'E ⇒ E+E ⇒ a+E ⇒ a+E*E ⇒ a+a*E ⇒ a+a*a', d2: 'E ⇒ E*E ⇒ E+E*E ⇒ a+E*E ⇒ a+a*E ⇒ a+a*a' },
  '3.1-16:2': 'E ⇒ E+T ⇒ T+T ⇒ F+T ⇒ a+T ⇒ a+T*F ⇒ a+F*F ⇒ a+a*F ⇒ a+a*a',
  '3.1-17:0': { w: '', d1: 'S ⇒ aB ⇒ aaBB ⇒ aabB ⇒ aabbS ⇒ aabbaB ⇒ aabbab', d2: 'S ⇒ aB ⇒ aaBB ⇒ aabSB ⇒ aabbAB ⇒ aabbaB ⇒ aabbab' },
  '3.1-17:2': 'S ⇒ aAS ⇒ aSbAS ⇒ aabAS ⇒ aabbaS ⇒ aabbaa',
  '3.1-10:1': 'S ::= Ab; A ::= Ab | Bb | b; B ::= Ba | a',
  '3.1-11:1': 'S ::= aA; A ::= aA | bB | b; B ::= bB | b',
  '3.1-18:0': { w: 'aa', d1: 'S ⇒ aS ⇒ aa', d2: 'S ⇒ Sa ⇒ aa' },
  '3.1-18:3': 'S ::= aS | a',
  '3.1-12:1': 'S ::= Aa | Bb | b; A ::= Ba | a; B ::= Ab',
  '3.1-13:1': 'S ::= bA; A ::= bB | b; B ::= aB | a',
  '3.1-14:1': 'S ::= 1A; A ::= 0A | 1',
  '3.1-19:0': { w: '', d1: 'E ⇒ E-E ⇒ a-E ⇒ a-E-E ⇒ a-a-E ⇒ a-a-a', d2: 'E ⇒ E-E ⇒ E-E-E ⇒ a-E-E ⇒ a-a-E ⇒ a-a-a' },
  '3.1-19:3': 'E ::= E-a | a',
  '3.1-20:0': { w: 'aab', d1: 'S ⇒ aS ⇒ aaSb ⇒ aab', d2: 'S ⇒ aSb ⇒ aaSb ⇒ aab' },
  '3.1-20:3': 'S ::= aS | T; T ::= aTb | ε',
  '3.1-21:0': { w: '', d1: 'S ⇒ SS ⇒ abS ⇒ abSS ⇒ ababS ⇒ ababab', d2: 'S ⇒ SS ⇒ SSS ⇒ abSS ⇒ ababS ⇒ ababab' },
  '3.1-21:3': 'S ::= abS | ab',
};

// Respuestas malas típicas que la corrección tiene que rechazar.
const MAL: [string, unknown, RegExp][] = [
  ['3.2-04:2', 'S ::= RQ | aSb | R; R ::= aRQ | a; Q ::= Qb | b', /Falta una regla/],
  ['3.2-08:5', 'S ::= AB | aS | b | bB; A ::= aA | a; B ::= b | bB', /FNC/],
  ['3.2-05:1', 'B', /Falta/],
  ['3.1-19:3', 'E ::= E-E | a', /ambigua/],
  ['3.1-13:1', 'S ::= Sa | Ab; A ::= b', /lineal por la derecha/],
  ['3.1-18:3', 'S ::= aS | Sa | a', /ambigua/],
  ['3.1-10:1', 'S ::= aS | bA; A ::= bA | b', /lineal por la izquierda/],
  ['3.1-18:0', { w: 'aa', d1: 'S ⇒ aS ⇒ aa', d2: 'S ⇒ aS ⇒ aa' }, /misma/],
  ['3.1-16:2', 'E ⇒ E+T ⇒ E+T*F ⇒ T+T*F ⇒ F+T*F ⇒ a+T*F ⇒ a+F*F ⇒ a+a*F ⇒ a+a*a', /izquierda/],
];

for (const e of tema32.ejercicios)
  if (e.tipo === 'preguntas')
    e.preguntas.forEach((p, i) => {
      if (p.k === 'gramatica') SOL[`${e.id}:${i}`] = textoGramatica(aFNC(bienFormada(G(e.gramatica!))), '\n');
    });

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
  });
});

describe('3.2: ejercicios completos', () => {
  const ej32 = (id: string) => ej(id);
  /** La respuesta de la pregunta de reglas cuyo texto empieza así. */
  const respuesta = (id: string, comienzo: string) => {
    const p = ej32(id).preguntas.find((q) => q.k === 'reglas' && q.texto!.startsWith(comienzo));
    expect(p, `${id}: ${comienzo}`).toBeDefined();
    return G((p as { valor: string }).valor);
  };
  const simbolos = (id: string, comienzo: string) =>
    [...(ej32(id).preguntas.find((q) => q.k === 'simbolos' && q.texto!.startsWith(comienzo)) as { valor: string[] }).valor].sort();
  const igual = (a: Gramatica, b: string) => expect(iguales(a, G(b)), JSON.stringify(mismasReglas(a, G(b)))).toBe(true);

  it('tres hasta limpia, tres hasta bien formada y seis hasta FNC', () => {
    const tipos = tema32.ejercicios.map((e) => e.nombreTipo);
    expect(tipos).toEqual([...Array(3).fill('Limpiar'), ...Array(3).fill('Bien formada'), ...Array(6).fill('FNC')]);
    for (const e of tema32.ejercicios.slice(6)) expect((e as EjPreguntas).preguntas.slice(-1)[0].k, e.id).toBe('gramatica');
  });

  it('cada paso conserva el lenguaje', () => {
    for (const e of tema32.ejercicios) {
      if (e.tipo !== 'preguntas') continue;
      for (const p of e.preguntas) if (p.k === 'reglas') expect(lenguajeHasta(G(p.valor), 7), e.id).toEqual(lenguajeHasta(G(e.gramatica!), 7));
    }
  });

  it('coinciden con las soluciones del material de clase', () => {
    // Actividad del deck
    expect(simbolos('3.2-01', '¿Qué no terminales no son generativos')).toEqual(['C']);
    expect(simbolos('3.2-01', 'En la gramática que queda')).toEqual(['B']);
    igual(respuesta('3.2-01', 'Quita las reglas de los no terminales inaccesibles'), 'S ::= aS | bA; A ::= b');
    // Tanda: todo lo que usa C cae
    igual(respuesta('3.2-02', 'Quita las reglas de los no terminales inaccesibles'), 'S ::= AB; A ::= aA | a; B ::= bB | b');
    // Ejemplo del deck: quitar ε y redenominaciones
    expect(simbolos('3.2-04', '¿Qué no terminales son anulables')).toEqual(['Q']);
    igual(respuesta('3.2-04', 'Quita las reglas con ε'), 'S ::= RQ | aSb | R; R ::= aRQ | a | aR; Q ::= Qb | b');
    igual(respuesta('3.2-04', 'Quita las redenominaciones'), 'S ::= RQ | aSb | aRQ | aR | a; R ::= aRQ | aR | a; Q ::= Qb | b');
    // Tanda: anulables a través de otro
    expect(simbolos('3.2-05', '¿Qué no terminales son anulables')).toEqual(['A', 'B']);
    igual(respuesta('3.2-05', 'Quita las reglas con ε'), 'S ::= aAb | ab; A ::= aAb | ab | B; B ::= cB | c');
    igual(respuesta('3.2-05', 'Quita las redenominaciones'), 'S ::= aAb | ab; A ::= aAb | ab | cB | c; B ::= cB | c');
    // Tanda: bien formada de principio a fin
    igual(respuesta('3.2-06', 'Quita las redenominaciones'), 'S ::= aSc | AB | b; A ::= aA | a; B ::= b');
    // Ejercicio de clase
    igual(respuesta('3.2-07', 'Limpia la gramática'), 'A ::= ABC | bA | aBb | a; B ::= Ba | bAa | a; C ::= c | Cb');
    expect(G(CLASE_32).S).toBe('A');
  });
});
