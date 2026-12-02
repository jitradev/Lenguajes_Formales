import {
  accesibles,
  aFNC,
  anulables,
  G,
  generativos,
  Gramatica,
  limpia,
  mismasReglas,
  sinEpsilon,
  sinInnecesarias,
  sinSuperfluas,
  sinUnitarias,
  textoGramatica,
} from '../../automata/gramatica';
import { EjPreguntas, Pregunta, Tema } from '../tipos';

// Tema 3.2 · Gramáticas bien formadas y Forma Normal de Chomsky. Cada ejercicio
// es completo: parte de una gramática y pide los resultados de cada paso en
// orden. Los tres primeros llegan hasta la gramática limpia, los tres
// siguientes hasta la gramática bien formada y el resto hasta la FNC. Las
// respuestas de cada paso las calcula el motor, así que solo se escriben la
// gramática y los textos.

export const CLASE_32 = 'A ::= ABC | bA | aBb | a; B ::= B | Ba | bAa | a; C ::= C | c | Cb; D ::= a; E ::= FbB; F ::= EaA';

/** La gramática como texto de una respuesta, con las reglas del axioma primero. */
const texto = (g: Gramatica) => textoGramatica({ ...g, P: [...g.P.filter((r) => r.izq === g.S), ...g.P.filter((r) => r.izq !== g.S)] });

const iguales = (a: Gramatica, b: Gramatica) => {
  const { sobran, faltan } = mismasReglas(a, b);
  return !sobran.length && !faltan.length;
};

/** Un paso del algoritmo: si cambia algo, se pide la gramática que queda; si no, si cambia algo. */
function paso(antes: Gramatica, despues: Gramatica, pide: string, nada: string): Pregunta {
  if (iguales(antes, despues)) return { k: 'sino', texto: `${pide} ¿Cambia algo la gramática?`, valor: false, explicacion: nada };
  return { k: 'reglas', texto: `${pide} Escribe la gramática que queda.`, valor: texto(despues) };
}

const noGenerativos = (g: Gramatica) => g.N.filter((A) => !generativos(g).has(A));
const inaccesibles = (g: Gramatica) => g.N.filter((A) => !accesibles(g).has(A));

interface Datos {
  id: string;
  titulo: string;
  nombreTipo: string;
  enunciado: string;
  alfabeto: string[];
  gramatica: string;
  pistas?: string[];
}

/** Hasta la gramática limpia: generativos, superfluas, inaccesibles y el resultado. */
function hastaLimpia(d: Datos): EjPreguntas {
  const g = G(d.gramatica);
  const sup = sinSuperfluas(sinInnecesarias(g));
  return {
    ...d,
    tipo: 'preguntas',
    preguntas: [
      { k: 'simbolos', texto: '¿Qué no terminales no son generativos, es decir, nunca llegan a solo terminales?', valor: noGenerativos(g) },
      paso(g, sup, 'Quita las reglas innecesarias (A ::= A) y las superfluas (las que usan un no terminal que no es generativo).', 'No hay reglas innecesarias ni superfluas.'),
      { k: 'simbolos', texto: 'En la gramática que queda, ¿qué no terminales son inaccesibles desde el axioma?', valor: inaccesibles(sup) },
      paso(sup, limpia(g), 'Quita las reglas de los no terminales inaccesibles.', 'No hay inaccesibles: la gramática ya está limpia.'),
    ],
  };
}

/** Hasta la gramática bien formada: limpia, anulables, sin ε, sin redenominaciones y limpia otra vez. */
function pasosBienFormada(g: Gramatica): { preguntas: Pregunta[]; bien: Gramatica } {
  const L = limpia(g);
  const E = sinEpsilon(L);
  const U = sinUnitarias(E);
  const B = limpia(U);
  return {
    preguntas: [
      paso(g, L, 'Limpia la gramática: quita las reglas innecesarias, las superfluas y las inaccesibles, en ese orden.', 'Ya está limpia.'),
      { k: 'simbolos', texto: '¿Qué no terminales son anulables, es decir, pueden derivar ε?', valor: [...anulables(L)] },
      paso(L, E, 'Quita las reglas con ε (U ::= ε con U distinto del axioma), añadiendo las versiones sin los anulables.', 'No hay reglas con ε que quitar.'),
      paso(E, U, 'Quita las redenominaciones (A ::= B), dándole a cada no terminal las reglas de los que alcanza.', 'No hay redenominaciones.'),
      paso(U, B, 'Limpia otra vez: al quitar ε y redenominaciones pueden quedar símbolos inaccesibles.', 'Ya está bien formada.'),
    ],
    bien: B,
  };
}

function hastaBienFormada(d: Datos): EjPreguntas {
  return { ...d, tipo: 'preguntas', preguntas: pasosBienFormada(G(d.gramatica)).preguntas };
}

/** Hasta la FNC: los pasos de la bien formada y después la FNC. */
function hastaFNC(d: Datos): EjPreguntas {
  const { preguntas, bien } = pasosBienFormada(G(d.gramatica));
  return {
    ...d,
    tipo: 'preguntas',
    preguntas: [
      ...preguntas,
      {
        k: 'gramatica',
        texto: 'Pasa la gramática bien formada a FNC: primero un no terminal para cada terminal de las reglas largas y después parte las reglas de más de dos no terminales.',
        lenguaje: { gramatica: d.gramatica },
        forma: 'FNC',
        explicacion: `Por ejemplo, ${texto(aFNC(bien))}.`,
      },
    ],
  };
}

export const tema32: Tema = {
  id: '3.2',
  titulo: 'Gramáticas bien formadas y FNC',
  resumen: 'Ejercicios completos: dejar una gramática limpia, dejarla bien formada (sin reglas con ε ni redenominaciones) y pasarla a Forma Normal de Chomsky.',
  ejercicios: [
    // ------------------------------------------------------------ hasta la gramática limpia
    hastaLimpia({
      id: '3.2-01',
      nombreTipo: 'Limpiar',
      titulo: 'Limpiad esta gramática',
      enunciado:
        'Actividad del deck. Limpia la gramática paso a paso: primero las reglas innecesarias y las superfluas, y después las inaccesibles. El orden importa: borrar una regla superflua puede dejar símbolos sin acceso, pero al revés no pasa.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aS | bA | S; A ::= b | aC; B ::= c | bB; C ::= Cb',
    }),
    hastaLimpia({
      id: '3.2-02',
      nombreTipo: 'Limpiar',
      titulo: 'Todo lo que usa C cae',
      enunciado: 'Limpia la gramática paso a paso. Pista: C ::= cC no termina nunca, así que cae toda regla que use C.',
      alfabeto: ['a', 'b', 'c', 'd'],
      gramatica: 'S ::= AB | CD; A ::= aA | a; B ::= bB | AC | b; C ::= cC; D ::= d',
    }),
    hastaLimpia({
      id: '3.2-03',
      nombreTipo: 'Limpiar',
      titulo: 'Limpiar de principio a fin',
      enunciado: 'Limpia la gramática paso a paso. Fíjate en qué no terminales solo se alcanzaban a través de reglas superfluas.',
      alfabeto: ['a', 'b', 'c', 'd', 'e'],
      gramatica: 'S ::= aAB | bC | S; A ::= aA | a; B ::= bB; C ::= c | aD; D ::= d; E ::= e',
    }),
    // ------------------------------------------------------------ hasta la gramática bien formada
    hastaBienFormada({
      id: '3.2-04',
      nombreTipo: 'Bien formada',
      titulo: 'Quitar ε y redenominaciones',
      enunciado:
        'Ejemplo del deck. Deja la gramática bien formada paso a paso: limpia, sin reglas con ε, sin redenominaciones y limpia otra vez. Al quitar ε pueden aparecer redenominaciones nuevas.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= RQ | aSb | R; R ::= aRQ | a; Q ::= Qb | ε',
    }),
    hastaBienFormada({
      id: '3.2-05',
      nombreTipo: 'Bien formada',
      titulo: 'Anulables a través de otro',
      enunciado: 'Deja la gramática bien formada paso a paso. Pista: B da ε directamente, y A también puede, a través de A ::= B.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aAb; A ::= aAb | B; B ::= cB | ε',
    }),
    hastaBienFormada({
      id: '3.2-06',
      nombreTipo: 'Bien formada',
      titulo: 'Bien formada, de principio a fin',
      enunciado:
        'Deja la gramática bien formada paso a paso. Hay de todo: una regla innecesaria, un no terminal que no termina, una regla con ε y, al quitarla, una redenominación.',
      alfabeto: ['a', 'b', 'c', 'd'],
      gramatica: 'S ::= aSc | AB | D; A ::= aA | ε; B ::= B | b; D ::= Dd',
    }),
    // ------------------------------------------------------------ hasta la FNC
    hastaFNC({
      id: '3.2-07',
      nombreTipo: 'FNC',
      titulo: 'El ejercicio de clase',
      enunciado: 'Ejercicio de clase. Deja G bien formada paso a paso y después pásala a FNC. El axioma es A.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: CLASE_32,
      pistas: ['Al limpiar sobran dos reglas innecesarias y tres no terminales: E y F no son generativos, y D es inaccesible.'],
    }),
    hastaFNC({
      id: '3.2-08',
      nombreTipo: 'FNC',
      titulo: 'Una ε y una redenominación',
      enunciado: 'Deja G bien formada paso a paso y después pásala a FNC.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= AB | aS; A ::= aA | ε; B ::= b | bB',
      pistas: ['Al quitar A ::= ε, S ::= AB da S ::= B, que es una redenominación.'],
    }),
    hastaFNC({
      id: '3.2-09',
      nombreTipo: 'FNC',
      titulo: 'Superfluas, ε y redenominaciones',
      enunciado: 'Deja G bien formada paso a paso y después pásala a FNC.',
      alfabeto: ['a', 'b', 'c', 'd'],
      gramatica: 'S ::= aAb | B | S; A ::= aA | C | ε; B ::= bB | D; C ::= c; D ::= Dd; E ::= a',
      pistas: ['D no termina nunca, y B tampoco, porque solo sale de él por D.'],
    }),
    hastaFNC({
      id: '3.2-10',
      nombreTipo: 'FNC',
      titulo: 'Tres no terminales a la derecha',
      enunciado: 'Deja G bien formada paso a paso y después pásala a FNC. S ::= ABC tiene tres no terminales: en FNC hay que partirla.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= ABC | a; A ::= aA | ε; B ::= bB | b; C ::= C | cA | c',
    }),
    hastaFNC({
      id: '3.2-11',
      nombreTipo: 'FNC',
      titulo: 'Recursión por la izquierda',
      enunciado: 'Deja G bien formada paso a paso y después pásala a FNC.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= AaB | bB; A ::= Aa | B | ε; B ::= b | Bb; C ::= cS',
    }),
    hastaFNC({
      id: '3.2-12',
      nombreTipo: 'FNC',
      titulo: 'Redenominaciones en cadena',
      enunciado: 'Deja G bien formada paso a paso y después pásala a FNC. Pista: S ::= C, C ::= D y D ::= E forman una cadena de redenominaciones.',
      alfabeto: ['a', 'b', 'c', 'd', 'e'],
      gramatica: 'S ::= AB | C; A ::= aAb | ε; B ::= bB | b; C ::= cC | D; D ::= Dd | E; E ::= e',
    }),
  ],
};
