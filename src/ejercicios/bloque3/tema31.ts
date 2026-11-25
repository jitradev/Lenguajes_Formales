import { AutomataCompacto } from '../../automata/tipos';
import { Pregunta, Tema } from '../tipos';

// Tema 3.1 · Gramáticas. Las actividades, preguntas, el ejercicio de clase y el
// de casa del deck, y los diez ejercicios de la tanda de práctica en el mismo
// orden. Las gramáticas se escriben como en clase: «S ::= aS | b; A ::= a».

export const TIPOS = ['Tipo 3, lineal por la derecha', 'Tipo 3, lineal por la izquierda', 'Tipo 2, libre de contexto', 'Tipo 1, sensible al contexto', 'Tipo 0, sin restricciones'];
const INDICE = { '3LD': 0, '3LI': 1, '2': 2, '1': 3, '0': 4 } as const;

/** ¿De qué tipo es? La gramática va entre comillas invertidas: la prueba la lee de ahí. */
export const tipo = (gramatica: string, correcta: keyof typeof INDICE, etiqueta?: string, explicacion?: string): Pregunta => ({
  k: 'opcion',
  etiqueta,
  texto: `\`${gramatica}\``,
  opciones: TIPOS,
  correcta: INDICE[correcta],
  explicacion,
});

const AFD_1_01: AutomataCompacto = {
  // el AFD de 1(01)* de la D16, con un estado C de más
  S: ['0', '1'],
  estados: [['A', 120, 150, 'i'], ['B', 340, 150, 'f'], ['C', 560, 150]],
  trans: [['A', '1', 'B'], ['B', '0', 'C'], ['C', '1', 'B']],
};

const PAR: AutomataCompacto = {
  // ejercicio 6 de la tanda: número par de aes
  S: ['a', 'b'],
  estados: [['P', 150, 150, 'if'], ['I', 400, 150]],
  trans: [['P', 'b', 'P'], ['P', 'a', 'I'], ['I', 'a', 'P'], ['I', 'b', 'I']],
};

export const tema31: Tema = {
  id: '3.1',
  titulo: 'Gramáticas',
  resumen:
    'Qué es una gramática, derivaciones y lenguaje generado, la jerarquía de Chomsky, gramáticas regulares y autómatas, de lineal por la derecha a lineal por la izquierda, árboles y ambigüedad.',
  ejercicios: [
    // ------------------------------------------------------------ definición
    {
      id: '3.1-01',
      tipo: 'preguntas',
      nombreTipo: 'Arranque',
      titulo: 'Un lenguaje que ningún autómata reconoce',
      enunciado: 'L = {aⁿbⁿ | n ≥ 1} = {ab, aabb, aaabbb, …}: unas cuantas aes seguidas del mismo número de bes. Responde si un AFD puede reconocer L, escribe una gramática que lo genere y deriva una palabra con ella.',
      alfabeto: ['a', 'b'],
      preguntas: [
        {
          k: 'sino',
          texto: '¿Hay algún AFD que reconozca L?',
          valor: false,
          explicacion:
            'Con k estados, las k + 1 palabras ε, a, aa, …, aᵏ no pueden acabar todas en estados distintos: dos de ellas, aⁱ y aʲ, llegan al mismo. Si acepta aⁱbⁱ, acepta también aʲbⁱ, que no está en L.',
        },
        { k: 'gramatica', texto: 'Escribe una gramática que genere L. Con dos reglas basta.', lenguaje: { gramatica: 'S ::= aSb | ab' } },
        { k: 'derivacion', texto: 'Con `S ::= aSb | ab`, deriva aaabbb: escribe las formas desde S hasta la palabra, separadas por ⇒.', gramatica: 'S ::= aSb | ab', palabra: 'aaabbb' },
      ],
      pistas: ['Cada vez que se pone una a delante, hay que poner una b detrás. Una regla puede hacer las dos cosas a la vez.'],
    },
    {
      id: '3.1-02',
      tipo: 'preguntas',
      nombreTipo: 'Definición',
      titulo: 'Los números naturales',
      enunciado: 'La gramática G = ({0, 1, …, 9}, {N, D}, N, P) genera números. La cuádrupla da los terminales, los no terminales, el axioma y las reglas. Responde sobre sus piezas, deriva un número y di qué lenguaje genera.',
      alfabeto: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      gramatica: 'N ::= ND | D; D ::= 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9',
      preguntas: [
        { k: 'simbolos', texto: '¿Cuáles son los no terminales de G?', valor: ['N', 'D'] },
        { k: 'numero', texto: '¿Cuántas reglas tiene P? La barra abrevia: cada alternativa es una regla.', valor: 12, explicacion: 'N ::= ND, N ::= D y las diez de D.' },
        { k: 'derivacion', texto: 'Deriva la palabra 235 desde el axioma N.', palabra: '235', explicacion: 'Por ejemplo, N ⇒ ND ⇒ NDD ⇒ DDD ⇒ 2DD ⇒ 23D ⇒ 235.' },
        { k: 'sino', texto: '¿Es NDD una sentencia, es decir, una palabra del lenguaje (solo con terminales)?', valor: false, explicacion: 'Es una forma sentencial: sale del axioma, pero tiene no terminales. Las sentencias solo tienen terminales.' },
        {
          k: 'opcion',
          texto: '¿Qué lenguaje genera G?',
          opciones: ['Los números naturales en decimal: una o más cifras', 'Las cifras sueltas', 'Los números sin ceros a la izquierda', 'Las secuencias de cifras, incluida la vacía'],
          correcta: 0,
        },
      ],
    },
    {
      id: '3.1-03',
      tipo: 'preguntas',
      nombreTipo: 'Actividad',
      titulo: 'Derivad y adivinad el lenguaje',
      enunciado: 'G = ({0, 1}, {A, B}, A, P), con axioma A. Deriva las dos palabras fijándote en dónde queda el no terminal en cada paso, y di qué lenguaje genera G.',
      alfabeto: ['0', '1'],
      gramatica: 'A ::= B1 | 1; B ::= A0',
      preguntas: [
        { k: 'derivacion', etiqueta: '(a)', texto: 'Deriva la palabra 101 desde A.', palabra: '101' },
        { k: 'derivacion', texto: 'Deriva la palabra 10101 desde A.', palabra: '10101' },
        { k: 'er', etiqueta: '(b)', texto: '¿Qué lenguaje genera G? Dalo con una expresión regular.', lenguaje: { er: '1(01)*' } },
        {
          k: 'opcion',
          texto: 'Al derivar, ¿en qué orden se van poniendo los símbolos de la palabra?',
          opciones: ['De izquierda a derecha: el no terminal queda siempre al final', 'De derecha a izquierda: el no terminal queda siempre al principio', 'Desde el centro hacia fuera'],
          correcta: 1,
          explicacion: 'Es lineal por la izquierda: la última regla aplicada, A ::= 1, pone el 1 del principio.',
        },
      ],
    },
    // ------------------------------------------------------------ Chomsky
    {
      id: '3.1-04',
      tipo: 'preguntas',
      nombreTipo: 'Chomsky',
      titulo: 'Tipo 0: aⁿbⁿcⁿ',
      enunciado: 'Deriva una palabra con esta gramática, clasifícala y di qué lenguaje genera. La única restricción del tipo 0 es que la parte izquierda de cada regla tenga al menos un no terminal. Pista: las B se van colando hacia la derecha entre las aes.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= abc | aBSc; Ba ::= aB; Bb ::= bb',
      preguntas: [
        { k: 'derivacion', texto: 'Deriva aabbcc. En cada paso puedes sustituir cualquier parte izquierda de una regla (por ejemplo, Ba por aB), no solo un no terminal.', palabra: 'aabbcc', explicacion: 'S ⇒ aBSc ⇒ aBabcc ⇒ aaBbcc ⇒ aabbcc.' },
        tipo('S ::= abc | aBSc; Ba ::= aB; Bb ::= bb', '0', undefined, 'Ba ::= aB cambia dos símbolos a la vez: no deja quieto ningún contexto alrededor de un solo no terminal.'),
        {
          k: 'opcion',
          texto: '¿Qué lenguaje genera?',
          opciones: ['{aⁿbⁿcⁿ | n ≥ 1}', '{aⁿbⁿc | n ≥ 1}', 'a⁺b⁺c⁺', '{aⁿbcⁿ | n ≥ 1}'],
          correcta: 0,
        },
      ],
    },
    {
      id: '3.1-05',
      tipo: 'preguntas',
      nombreTipo: 'Chomsky',
      titulo: 'Tipo 1: no decrecen',
      enunciado:
        'Elige el tipo de Chomsky más restrictivo de cada gramática. Recuerda: en el tipo 1 las reglas son xAy ::= xvy, es decir, se cambia A por v solo si está entre x e y, y v no puede ser vacía. Por eso la parte derecha nunca es más corta que la izquierda.',
      alfabeto: ['a', 'b'],
      preguntas: [
        tipo('S ::= aaaaSbbbb; aSb ::= ab', '0', '(a)', 'En aSb ::= ab la S se cambia por ε: la palabra encoge.'),
        tipo('S ::= aaaaSbbbb; aSb ::= abb', '1', '(b)', 'En aSb ::= abb la S se cambia por b, con contexto a·b.'),
      ],
    },
    {
      id: '3.1-06',
      tipo: 'preguntas',
      nombreTipo: 'Actividad',
      titulo: '¿De qué tipo es cada una?',
      enunciado: 'Elige el tipo de Chomsky más restrictivo de cada gramática. Si es de tipo 3, indica también si es lineal por la derecha o por la izquierda.',
      alfabeto: ['a', 'b', 'c'],
      preguntas: [
        tipo('S ::= aS | bA; A ::= bA | b', '3LD', '(a)'),
        tipo('S ::= aSb | ε', '2', '(b)', 'aSb tiene dos terminales y el no terminal en medio. S ::= ε se permite: es el axioma.'),
        tipo('S ::= Ab; A ::= Ab | a', '3LI', '(c)'),
        tipo('S ::= aAc; aA ::= aaAc | ab', '1', '(d)', 'aA ::= aaAc cambia A por aAc con contexto a, y aA ::= ab, A por b.'),
        tipo('S ::= AB; AB ::= BA; A ::= a; B ::= b', '0', '(e)', 'AB ::= BA no deja quieto nada alrededor de un único no terminal. Y genera {ab, ba}, que es finito: el tipo de una gramática no es el de su lenguaje.'),
      ],
    },
    // ------------------------------------------------------------ regulares
    {
      id: '3.1-07',
      tipo: 'preguntas',
      nombreTipo: 'AFD → gramática',
      titulo: 'Del AFD de 1(01)* a una gramática',
      enunciado:
        'Escribe la gramática lineal por la derecha que corresponde a este AFD. Cómo se hace: un no terminal por estado (el axioma es el inicial) y, por cada flecha p → q con el símbolo a, la regla P ::= aQ; si además q es de aceptación, también P ::= a. Derivar es recorrer el autómata.',
      alfabeto: ['0', '1'],
      dado: AFD_1_01,
      preguntas: [
        { k: 'gramatica', texto: 'Escribe la gramática lineal por la derecha del AFD. Puedes usar como no terminales los nombres de los estados.', lenguaje: { afd: AFD_1_01 }, forma: 'LD' },
        {
          k: 'opcion',
          texto: 'La gramática del AFD es A ::= 1B | 1, B ::= 0C, C ::= 1B | 1. ¿Sobra algo?',
          opciones: ['No, cada estado necesita su no terminal', 'A y C tienen las mismas reglas: son estados equivalentes y se pueden fundir', 'Sobra la regla A ::= 1'],
          correcta: 1,
          explicacion: 'Al fundirlos queda A ::= 1B | 1, B ::= 0A, que también genera 1(01)*.',
        },
      ],
    },
    {
      id: '3.1-08',
      tipo: 'preguntas',
      nombreTipo: 'LD → LI',
      titulo: 'De la derecha a la izquierda',
      enunciado:
        'Convierte esta gramática lineal por la derecha en una lineal por la izquierda equivalente, con los tres pasos de clase: (1) si el axioma S aparece a la derecha, se añade un no terminal nuevo B con las mismas reglas que S y se pone B donde S aparecía a la derecha; (2) se dibuja la gramática como grafo, con un nodo ε final (este paso se hace en papel); (3) se intercambian S y ε, se invierten las flechas y se lee la gramática lineal por la izquierda.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= bA; A ::= aS | a',
      preguntas: [
        { k: 'reglas', etiqueta: 'Paso 1', texto: 'Escribe la gramática que queda después del paso 1, con el no terminal nuevo B.', valor: 'S ::= bA; A ::= aB | a; B ::= bA' },
        { k: 'gramatica', etiqueta: 'Paso 3', texto: 'Escribe la gramática lineal por la izquierda que sale del paso 3.', lenguaje: { gramatica: 'S ::= bA; A ::= aS | a' }, forma: 'LI', explicacion: 'Se lee S ::= Aa, A ::= Bb | b, B ::= Aa, y como B y S tienen las mismas reglas, S ::= Aa, A ::= Sb | b.' },
        { k: 'er', texto: '¿Qué lenguaje generan las dos gramáticas? Dalo con una expresión regular.', lenguaje: { er: '(ba)(ba)*' } },
      ],
    },
    {
      id: '3.1-09',
      tipo: 'preguntas',
      nombreTipo: 'Ejercicio de clase',
      titulo: 'De la izquierda a la derecha',
      enunciado:
        'Convierte esta gramática lineal por la izquierda en una lineal por la derecha equivalente, con los tres pasos del 3.1-08. En una LI, A ::= Ba es una flecha de A a B con a, y A ::= a, una flecha de A a ε.',
      alfabeto: ['0', '1'],
      gramatica: 'S ::= 1 | A1; A ::= S0',
      preguntas: [
        { k: 'reglas', etiqueta: 'Paso 1', texto: 'S aparece a la derecha. Escribe la gramática que queda después del paso 1, con el no terminal nuevo B.', valor: 'S ::= 1 | A1; A ::= B0; B ::= 1 | A1' },
        { k: 'gramatica', etiqueta: 'Paso 3', texto: 'Escribe la gramática lineal por la derecha que sale del paso 3 (simplificada, si puedes).', lenguaje: { gramatica: 'S ::= 1 | A1; A ::= S0' }, forma: 'LD', explicacion: 'Sale S ::= 1 | 1B, B ::= 0A, A ::= 1 | 1B; A y S tienen las mismas reglas: S ::= 1 | 1B, B ::= 0S.' },
        { k: 'er', texto: '¿Qué lenguaje generan las dos gramáticas? Dalo con una expresión regular.', lenguaje: { er: '1(01)*' } },
      ],
      pistas: ['En el paso 1 las reglas de S no se quitan: se copian en B y donde S está a la derecha se pone B.'],
    },
    // ------------------------------------------------------------ árboles
    {
      id: '3.1-10',
      tipo: 'preguntas',
      nombreTipo: 'Ambigüedad',
      titulo: 'Dos árboles para la misma sentencia',
      enunciado: 'Demuestra que esta gramática es ambigua y arréglala. El único terminal es 1. Una palabra es ambigua si tiene dos o más árboles de derivación, y una gramática lo es si tiene al menos una palabra ambigua. Para demostrarlo basta con dar dos derivaciones por la izquierda distintas de la misma palabra.',
      alfabeto: ['1'],
      gramatica: 'A ::= 1B | 11; B ::= 1',
      preguntas: [
        { k: 'ambigua', texto: 'Demuestra que la palabra 11 es ambigua: escribe dos derivaciones por la izquierda distintas.', palabra: '11' },
        { k: 'gramatica', texto: 'Escribe una gramática que genere el mismo lenguaje y no sea ambigua.', lenguaje: { gramatica: 'A ::= 1B | 11; B ::= 1' }, forma: 'noAmbigua' },
      ],
    },
    {
      id: '3.1-11',
      tipo: 'preguntas',
      nombreTipo: 'Ambigüedad',
      titulo: 'Por qué importa: a + a * a',
      enunciado: 'Con esta gramática de expresiones, a + a * a se puede leer como (a + a) * a o como a + (a * a). Demuestra que es ambigua y compárala con otra gramática que no lo es.',
      alfabeto: ['a', '+', '*', '(', ')'],
      gramatica: 'E ::= E+E | E*E | (E) | a',
      preguntas: [
        { k: 'ambigua', texto: 'Escribe dos derivaciones por la izquierda distintas de a+a*a.', palabra: 'a+a*a' },
        { k: 'numero', texto: '¿Cuántos árboles tiene a+a+a+a? Cuenta las formas de poner los paréntesis.', valor: 5 },
        {
          k: 'derivacion',
          texto: 'Esta gramática genera el mismo lenguaje y no es ambigua. Deriva a+a*a por la izquierda.',
          gramatica: 'E ::= E+T | T; T ::= T*F | F; F ::= (E) | a',
          palabra: 'a+a*a',
          izquierda: true,
        },
        {
          k: 'opcion',
          texto: 'En el único árbol de a+a*a con esa gramática, ¿qué queda más abajo?',
          opciones: ['La suma: se evalúa primero', 'El producto: se evalúa primero', 'Están al mismo nivel'],
          correcta: 1,
        },
      ],
    },
    {
      id: '3.1-12',
      tipo: 'preguntas',
      nombreTipo: 'Para casa',
      titulo: 'Dos árboles',
      enunciado: 'El ejercicio para casa del deck: demuestra que G es ambigua, di qué lenguaje genera y deriva una palabra con otra gramática.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= bA | aB; A ::= bAA | a | aS; B ::= b | bS | aBB',
      preguntas: [
        { k: 'ambigua', etiqueta: '(a)', texto: 'Demuestra que G es ambigua: escribe dos derivaciones por la izquierda distintas de aabbab.', palabra: 'aabbab' },
        {
          k: 'opcion',
          etiqueta: '(b)',
          texto: '¿Qué lenguaje genera G?',
          opciones: ['Las palabras no vacías con tantas aes como bes', 'Las palabras que alternan a y b', '{aⁿbⁿ | n ≥ 1}', 'Las palabras de longitud par'],
          correcta: 0,
          explicacion: 'A genera las que tienen una a de más y B las que tienen una b de más.',
        },
        {
          k: 'derivacion',
          etiqueta: '(c)',
          texto: 'Con esta otra gramática, busca una palabra de 6 letras que genere y escribe su derivación desde S.',
          gramatica: 'S ::= aAS | a; A ::= SbA | SS | ba',
          longitud: 6,
          explicacion: 'Por ejemplo, S ⇒ aAS ⇒ aSbAS ⇒ aabAS ⇒ aabbaS ⇒ aabbaa.',
        },
      ],
    },
    // ------------------------------------------------------------ tanda
    {
      id: '3.1-13',
      tipo: 'preguntas',
      nombreTipo: 'Definición',
      titulo: 'Las piezas de una gramática',
      enunciado: 'G = ({a, b}, {S, A}, S, P), con estas reglas. Identifica sus piezas, escribe las palabras cortas que genera y da su lenguaje con una expresión regular.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= aA | b; A ::= bS | a',
      preguntas: [
        { k: 'simbolos', etiqueta: '(a)', texto: '¿Cuáles son los terminales de G?', valor: ['a', 'b'] },
        { k: 'numero', texto: '¿Cuántas reglas tiene P? Cada alternativa separada por | cuenta como una regla.', valor: 4, explicacion: 'S ::= aA, S ::= b, A ::= bS y A ::= a: la barra abrevia.' },
        { k: 'conjunto', etiqueta: '(b)', texto: 'Escribe todas las palabras de longitud 4 o menos que genera G.', valor: ['b', 'aa', 'abb', 'abaa'] },
        { k: 'er', etiqueta: '(c)', texto: 'Escribe el lenguaje L(G) con una expresión regular.', lenguaje: { er: '(ab)*(b|aa)' } },
      ],
    },
    {
      id: '3.1-14',
      tipo: 'preguntas',
      nombreTipo: 'Definición',
      titulo: 'Palíndromos',
      enunciado: 'Esta gramática genera palíndromos: cada regla pone el mismo símbolo a los dos lados. Deriva dos palabras y di qué lenguaje genera.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= aSa | bSb | a | b | ε',
      preguntas: [
        { k: 'derivacion', etiqueta: '(a)', texto: 'Deriva la palabra abbba desde S.', palabra: 'abbba' },
        { k: 'derivacion', texto: 'Deriva la palabra abba. Fíjate en qué regla necesitas en el último paso.', palabra: 'abba' },
        {
          k: 'opcion',
          etiqueta: '(c)',
          texto: '¿Qué lenguaje genera G?',
          opciones: ['Los palíndromos sobre {a, b} de longitud impar', 'Los palíndromos sobre {a, b}, incluida ε', 'Las palabras con tantas aes como bes', '(a + b)*'],
          correcta: 1,
        },
        { k: 'sino', texto: '¿Es un lenguaje regular?', valor: false, explicacion: 'Un AFD tendría que recordar la primera mitad entera.' },
      ],
    },
    {
      id: '3.1-15',
      tipo: 'preguntas',
      nombreTipo: 'Definición',
      titulo: '¿Qué lenguaje genera?',
      enunciado: 'Averigua qué lenguaje genera esta gramática. Pista: mira dónde queda la S en cada paso.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= aSbb | abb',
      preguntas: [
        { k: 'conjunto', texto: 'Escribe las tres palabras más cortas que genera.', valor: ['abb', 'aabbbb', 'aaabbbbbb'] },
        { k: 'opcion', texto: '¿Cuál es L(G), escrito por comprensión?', opciones: ['{aⁿbⁿ⁺¹ | n ≥ 1}', '{aⁿb²ⁿ | n ≥ 1}', '(abb)⁺', '{aⁿbⁿ | n ≥ 1}'], correcta: 1 },
      ],
    },
    {
      id: '3.1-16',
      tipo: 'preguntas',
      nombreTipo: 'Escribir la gramática',
      titulo: 'Escribe tú la gramática',
      enunciado: 'Escribe una gramática que genere cada lenguaje.',
      alfabeto: ['a', 'b'],
      preguntas: [
        {
          k: 'gramatica',
          etiqueta: '(a)',
          texto: 'Una gramática **lineal por la derecha** para las palabras de longitud par sobre {a, b}, incluida ε.',
          lenguaje: { er: '((a|b)(a|b))*' },
          forma: 'LD',
          explicacion: 'Por ejemplo, S ::= ε | aA | bA, A ::= aB | bB | a | b, B ::= aA | bA. S ::= ε solo vale si S no aparece a la derecha.',
        },
        { k: 'gramatica', etiqueta: '(b)', texto: 'Una gramática para {aⁿcbⁿ | n ≥ 0}: unas cuantas aes, una c y tantas bes como aes.', alfabeto: ['a', 'b', 'c'], lenguaje: { gramatica: 'S ::= aSb | c' } },
      ],
      pistas: ['(a) Dos no terminales que se alternan, como los dos estados del AFD de la paridad.', '(b) La del arranque con la c en el centro.'],
    },
    {
      id: '3.1-17',
      tipo: 'preguntas',
      nombreTipo: 'Chomsky',
      titulo: 'Clasifica',
      enunciado: 'Elige el tipo de Chomsky más restrictivo de cada gramática. Basta una regla que no tenga la forma de un tipo para que la gramática baje de tipo.',
      alfabeto: ['a', 'b', 'c'],
      preguntas: [
        tipo('S ::= Aa | b; A ::= Ab | b', '3LI', '(a)'),
        tipo('S ::= aA | Ab; A ::= a', '2', '(b)', 'S ::= aA es LD y S ::= Ab es LI: no se pueden mezclar. Y genera {aa, ab}, que es finito.'),
        tipo('S ::= aSB | ab; bB ::= bc; cB ::= cc', '1', '(c)', 'bB ::= bc y cB ::= cc cambian B por c con contexto b o c.'),
        tipo('S ::= aSA | a; SA ::= b', '0', '(d)', 'SA ::= b tiene la derecha más corta.'),
        tipo('S ::= aS | bS | a', '3LD', '(e)'),
      ],
    },
    {
      id: '3.1-18',
      tipo: 'preguntas',
      nombreTipo: 'AFD → gramática',
      titulo: 'Del AFD a la gramática',
      enunciado: 'Escribe la gramática lineal por la derecha de este AFD, que acepta las palabras con un número par de aes. Cuidado: el estado inicial es de aceptación.',
      alfabeto: ['a', 'b'],
      dado: PAR,
      preguntas: [
        {
          k: 'gramatica',
          texto: 'Escribe una gramática lineal por la derecha que genere el lenguaje del AFD.',
          lenguaje: { afd: PAR },
          forma: 'LD',
          explicacion: 'P aparece a la derecha (I ::= aP), así que ε va en un axioma nuevo: S ::= ε | bP | aI | b, P ::= bP | aI | b, I ::= aP | bI | a.',
        },
      ],
      pistas: ['P ::= ε no vale: P aparece a la derecha. Hace falta un axioma nuevo con las reglas de P y ε.'],
    },
    {
      id: '3.1-19',
      tipo: 'disenar',
      nombreTipo: 'Gramática → AFN',
      titulo: 'De la gramática al autómata',
      enunciado:
        'Dibuja en el editor el AFN que corresponde a la gramática G = ({a, b}, {S, A}, S, {S ::= aS | bS | aA, A ::= b}). Cómo se hace: un estado por no terminal y uno final más; X ::= aY es una flecha de X a Y con a, y X ::= a, una flecha de X al estado final.',
      alfabeto: ['a', 'b'],
      lenguaje: { er: '(a|b)*ab' },
      permiteAFN: true,
      pruebas: ['ab', 'aab', 'ba', 'abab'],
      alResolver: 'Genera (a + b)*ab, las palabras que acaban en ab. Para tener un AFD, la construcción de subconjuntos del tema 1.3.',
    },
    {
      id: '3.1-20',
      tipo: 'preguntas',
      nombreTipo: 'LD → LI',
      titulo: 'De lineal por la derecha a lineal por la izquierda',
      enunciado: 'Convierte esta gramática lineal por la derecha en una lineal por la izquierda equivalente, con los tres pasos del 3.1-08. Aquí S aparece a la derecha (S ::= aS), así que en el paso 1 hay que añadir el no terminal nuevo B.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= aS | bA; A ::= bA | b',
      preguntas: [
        { k: 'reglas', etiqueta: 'Paso 1', texto: 'Escribe la gramática que queda después del paso 1, con el no terminal nuevo B.', valor: 'S ::= aB | bA; A ::= bA | b; B ::= aB | bA' },
        { k: 'gramatica', etiqueta: 'Paso 3', texto: 'Escribe la gramática lineal por la izquierda que sale del paso 3.', lenguaje: { gramatica: 'S ::= aS | bA; A ::= bA | b' }, forma: 'LI', explicacion: 'S ::= Ab, A ::= Ab | Bb | b, B ::= Ba | a.' },
        { k: 'er', texto: '¿Qué lenguaje generan las dos gramáticas? Dalo con una expresión regular.', lenguaje: { er: 'a*bbb*' } },
      ],
      pistas: ['B recibe una copia de las reglas de S, también con la S cambiada por B: B ::= aB, no B ::= aS.'],
    },
    {
      id: '3.1-21',
      tipo: 'preguntas',
      nombreTipo: 'LI → LD',
      titulo: 'De lineal por la izquierda a lineal por la derecha',
      enunciado: 'Convierte esta gramática lineal por la izquierda en una lineal por la derecha equivalente, con los tres pasos del 3.1-08. El axioma aparece a la derecha (S ::= Sb), así que en el paso 1 hay que añadir el no terminal nuevo B.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= Sb | Ab; A ::= Aa | a',
      preguntas: [
        { k: 'reglas', etiqueta: 'Paso 1', texto: 'Escribe la gramática que queda después del paso 1, con el no terminal nuevo B.', valor: 'S ::= Bb | Ab; A ::= Aa | a; B ::= Bb | Ab' },
        { k: 'gramatica', etiqueta: 'Paso 3', texto: 'Escribe la gramática lineal por la derecha que sale del paso 3.', lenguaje: { gramatica: 'S ::= Sb | Ab; A ::= Aa | a' }, forma: 'LD', explicacion: 'S ::= aA, A ::= aA | bB | b, B ::= bB | b.' },
        { k: 'er', texto: '¿Qué lenguaje generan las dos gramáticas? Dalo con una expresión regular.', lenguaje: { er: 'aa*bb*' } },
      ],
      pistas: ['En una LI, X ::= Ya es una flecha de X a Y con a.'],
    },
    {
      id: '3.1-22',
      tipo: 'preguntas',
      nombreTipo: 'Ambigüedad',
      titulo: 'Una gramática ambigua y su arreglo',
      enunciado: 'Demuestra que esta gramática es ambigua, cuenta árboles y escribe una equivalente que no lo sea. El único terminal es a. Pista: las aes se pueden añadir por la izquierda o por la derecha, en cualquier orden.',
      alfabeto: ['a'],
      gramatica: 'S ::= aS | Sa | a',
      preguntas: [
        { k: 'ambigua', etiqueta: '(a)', texto: 'Demuestra que G es ambigua: elige una palabra y da dos derivaciones por la izquierda.' },
        { k: 'numero', etiqueta: '(b)', texto: '¿Cuántos árboles de derivación distintos tiene la palabra aaa?', valor: 4, explicacion: 'Cada una de las dos primeras aes se pone por un lado o por el otro: aⁿ tiene 2ⁿ⁻¹.' },
        { k: 'er', etiqueta: '(c)', texto: '¿Qué lenguaje genera? Dalo con una expresión regular.', lenguaje: { er: 'aa*' } },
        { k: 'gramatica', texto: 'Escribe una gramática que genere el mismo lenguaje y no sea ambigua.', lenguaje: { er: 'aa*' }, forma: 'noAmbigua', explicacion: 'S ::= aS | a. La ambigüedad es de la gramática: a⁺ no es inherentemente ambiguo.' },
      ],
    },
  ],
};
