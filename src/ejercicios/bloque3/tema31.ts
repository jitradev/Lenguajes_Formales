import { Pregunta, Tema } from '../tipos';

// Tema 3.1 · Gramáticas: tipos de Chomsky, de lineal por la derecha a lineal
// por la izquierda y al revés, y árboles y ambigüedad. Los ejercicios del deck
// y de la tanda de práctica de esos tres temas, y otros del mismo estilo.
// Las gramáticas se escriben como en clase: «S ::= aS | b; A ::= a».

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


export const tema31: Tema = {
  id: '3.1',
  titulo: 'Gramáticas',
  resumen: 'La jerarquía de Chomsky, de lineal por la derecha a lineal por la izquierda y al revés, y árboles de derivación y ambigüedad.',
  ejercicios: [
    // ------------------------------------------------------------ tipos de Chomsky
    {
      id: '3.1-01',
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
      id: '3.1-02',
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
      id: '3.1-03',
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
    {
      id: '3.1-04',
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
      id: '3.1-05',
      tipo: 'preguntas',
      nombreTipo: 'Chomsky',
      titulo: 'El axioma y la palabra vacía',
      enunciado:
        'Elige el tipo de Chomsky más restrictivo de cada gramática. Fíjate en S ::= ε: en el tipo 3 solo vale si S no aparece a la derecha de ninguna regla; en el tipo 2 se permite siempre que sea el axioma.',
      alfabeto: ['a', 'b'],
      preguntas: [
        tipo('S ::= aA | ε; A ::= aA | b', '3LD', '(a)', 'Todas las reglas son A ::= aB o A ::= a, y S no aparece a la derecha: S ::= ε se permite.'),
        tipo('S ::= aS | ε', '2', '(b)', 'Tiene la forma lineal por la derecha, pero S ::= ε con S a la derecha (S ::= aS) saca a la gramática del tipo 3.'),
        tipo('S ::= Ab | ε; A ::= Aa | a', '3LI', '(c)', 'Lineal por la izquierda, y S no aparece a la derecha.'),
        tipo('S ::= aSb | ε', '2', '(d)', 'aSb tiene terminales a los dos lados del no terminal.'),
      ],
    },
    {
      id: '3.1-06',
      tipo: 'preguntas',
      nombreTipo: 'Chomsky',
      titulo: 'Con contexto o sin él',
      enunciado:
        'Elige el tipo de Chomsky más restrictivo de cada gramática. Si una regla tiene más de un símbolo a la izquierda, mira si cambia un solo no terminal y deja igual lo que tiene alrededor (tipo 1) o no (tipo 0).',
      alfabeto: ['a', 'b', 'c'],
      preguntas: [
        tipo('S ::= aSBc | abc; cB ::= Bc; bB ::= bb', '0', '(a)', 'cB ::= Bc intercambia dos símbolos: no deja quieto el contexto de un único no terminal.'),
        tipo('S ::= aAb; aAb ::= aabb', '1', '(b)', 'aAb ::= aabb cambia A por ab entre a y b, y la parte derecha no es más corta.'),
        tipo('S ::= AB; A ::= aA | a; B ::= Bb | b', '2', '(c)', 'A es lineal por la derecha y B por la izquierda: no se pueden mezclar en una gramática de tipo 3.'),
        tipo('S ::= aB; aB ::= b', '0', '(d)', 'aB ::= b tiene la parte derecha más corta que la izquierda.'),
        tipo('S ::= ABC; A ::= a; B ::= b; C ::= c', '2', '(e)', 'S ::= ABC tiene tres no terminales a la derecha. Genera solo abc: el tipo es de la gramática, no del lenguaje.'),
      ],
    },
    {
      id: '3.1-07',
      tipo: 'preguntas',
      nombreTipo: 'Chomsky',
      titulo: '¿Lineal por la derecha o por la izquierda?',
      enunciado:
        'Elige el tipo de Chomsky más restrictivo de cada gramática. En el tipo 3 todas las reglas tienen que ser de la misma clase: A ::= aB o A ::= a (por la derecha), o bien A ::= Ba o A ::= a (por la izquierda), con un solo terminal.',
      alfabeto: ['0', '1'],
      preguntas: [
        tipo('S ::= 0S | 1A; A ::= 1A | 0', '3LD', '(a)'),
        tipo('S ::= S0 | A1; A ::= A1 | 0', '3LI', '(b)'),
        tipo('S ::= 0A; A ::= A1 | 1', '2', '(c)', 'S ::= 0A es por la derecha y A ::= A1 por la izquierda.'),
        tipo('S ::= 01S | 1', '2', '(d)', 'S ::= 01S pone dos terminales delante del no terminal.'),
        tipo('S ::= A; A ::= 0A | 1', '2', '(e)', 'S ::= A no tiene ningún terminal: no es de la forma A ::= aB.'),
      ],
    },
    // ------------------------------------------------------------ de lineal por la derecha a lineal por la izquierda, y al revés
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
    {
      id: '3.1-10',
      tipo: 'preguntas',
      nombreTipo: 'LD → LI',
      titulo: 'De derecha a izquierda: S ::= aS',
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
      id: '3.1-11',
      tipo: 'preguntas',
      nombreTipo: 'LI → LD',
      titulo: 'De izquierda a derecha: S ::= Sb',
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
      id: '3.1-12',
      tipo: 'preguntas',
      nombreTipo: 'LD → LI',
      titulo: 'De derecha a izquierda: A ::= bS',
      enunciado:
        'Convierte esta gramática lineal por la derecha en una lineal por la izquierda equivalente, con los tres pasos del 3.1-08. S aparece a la derecha (A ::= bS), así que en el paso 1 hay que añadir el no terminal nuevo B.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= aA | b; A ::= bS | a',
      preguntas: [
        { k: 'reglas', etiqueta: 'Paso 1', texto: 'Escribe la gramática que queda después del paso 1, con el no terminal nuevo B.', valor: 'S ::= aA | b; A ::= bB | a; B ::= aA | b' },
        {
          k: 'gramatica',
          etiqueta: 'Paso 3',
          texto: 'Escribe la gramática lineal por la izquierda que sale del paso 3.',
          lenguaje: { gramatica: 'S ::= aA | b; A ::= bS | a' },
          forma: 'LI',
          explicacion: 'Al invertir las flechas sale S ::= Aa | Bb | b, A ::= Ba | a, B ::= Ab.',
        },
        { k: 'er', texto: '¿Qué lenguaje generan las dos gramáticas? Dalo con una expresión regular.', lenguaje: { er: '(ab)*(b|aa)' } },
      ],
      pistas: ['En el grafo, A ::= a es una flecha de A a ε con a. Al intercambiar S y ε, esa flecha llega a S.'],
    },
    {
      id: '3.1-13',
      tipo: 'preguntas',
      nombreTipo: 'LI → LD',
      titulo: 'De izquierda a derecha: S ::= Sa',
      enunciado:
        'Convierte esta gramática lineal por la izquierda en una lineal por la derecha equivalente, con los tres pasos del 3.1-08. El axioma aparece a la derecha (S ::= Sa), así que en el paso 1 hay que añadir el no terminal nuevo B.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= Sa | Ab; A ::= b',
      preguntas: [
        { k: 'reglas', etiqueta: 'Paso 1', texto: 'Escribe la gramática que queda después del paso 1, con el no terminal nuevo B.', valor: 'S ::= Ba | Ab; A ::= b; B ::= Ba | Ab' },
        {
          k: 'gramatica',
          etiqueta: 'Paso 3',
          texto: 'Escribe la gramática lineal por la derecha que sale del paso 3.',
          lenguaje: { gramatica: 'S ::= Sa | Ab; A ::= b' },
          forma: 'LD',
          explicacion: 'Sale S ::= bA, A ::= bB | b, B ::= aB | a.',
        },
        { k: 'er', texto: '¿Qué lenguaje generan las dos gramáticas? Dalo con una expresión regular.', lenguaje: { er: 'bba*' } },
      ],
      pistas: ['En una LI, X ::= Ya es una flecha de X a Y con a, y X ::= a una flecha de X a ε con a.'],
    },
    {
      id: '3.1-14',
      tipo: 'preguntas',
      nombreTipo: 'LI → LD',
      titulo: 'Cuando el paso 1 no hace falta',
      enunciado: 'Convierte esta gramática lineal por la izquierda en una lineal por la derecha equivalente, con los tres pasos del 3.1-08. Mira antes si el axioma aparece a la derecha.',
      alfabeto: ['0', '1'],
      gramatica: 'S ::= A1; A ::= A0 | 1',
      preguntas: [
        { k: 'sino', etiqueta: 'Paso 1', texto: '¿Hace falta añadir un no terminal nuevo en el paso 1?', valor: false, explicacion: 'S no aparece a la derecha de ninguna regla: el paso 1 deja la gramática igual.' },
        {
          k: 'gramatica',
          etiqueta: 'Paso 3',
          texto: 'Escribe la gramática lineal por la derecha que sale del paso 3.',
          lenguaje: { gramatica: 'S ::= A1; A ::= A0 | 1' },
          forma: 'LD',
          explicacion: 'Sale S ::= 1A, A ::= 0A | 1.',
        },
        { k: 'er', texto: '¿Qué lenguaje generan las dos gramáticas? Dalo con una expresión regular.', lenguaje: { er: '10*1' } },
      ],
    },
    // ------------------------------------------------------------ árboles y ambigüedad
    {
      id: '3.1-15',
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
      id: '3.1-16',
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
      id: '3.1-17',
      tipo: 'preguntas',
      nombreTipo: 'Para casa',
      titulo: 'Tantas aes como bes',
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
    {
      id: '3.1-18',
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
    {
      id: '3.1-19',
      tipo: 'preguntas',
      nombreTipo: 'Ambigüedad',
      titulo: 'La resta: a - a - a',
      enunciado:
        'Con esta gramática, a - a - a se puede leer como (a - a) - a o como a - (a - a), que dan resultados distintos. Demuestra que es ambigua, cuenta árboles y escribe una equivalente que no lo sea.',
      alfabeto: ['a', '-'],
      gramatica: 'E ::= E-E | a',
      preguntas: [
        { k: 'ambigua', etiqueta: '(a)', texto: 'Escribe dos derivaciones por la izquierda distintas de a-a-a.', palabra: 'a-a-a' },
        { k: 'numero', etiqueta: '(b)', texto: '¿Cuántos árboles de derivación distintos tiene a-a-a-a?', valor: 5, explicacion: 'Las mismas formas de poner los paréntesis que en a + a + a + a.' },
        { k: 'er', etiqueta: '(c)', texto: '¿Qué lenguaje genera? Dalo con una expresión regular.', lenguaje: { er: 'a(-a)*' } },
        {
          k: 'gramatica',
          etiqueta: '(d)',
          texto: 'Escribe una gramática que genere el mismo lenguaje y no sea ambigua.',
          lenguaje: { gramatica: 'E ::= E-E | a' },
          forma: 'noAmbigua',
          explicacion: 'E ::= E-a | a agrupa por la izquierda, (a - a) - a, que es como se resta.',
        },
      ],
    },
    {
      id: '3.1-20',
      tipo: 'preguntas',
      nombreTipo: 'Ambigüedad',
      titulo: 'Más aes que bes',
      enunciado:
        'Demuestra que esta gramática es ambigua y escribe una equivalente que no lo sea. Pista: una a que va sola se puede poner antes o después de las que van emparejadas con una b.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= aS | aSb | ε',
      preguntas: [
        { k: 'ambigua', etiqueta: '(a)', texto: 'Demuestra que G es ambigua: elige una palabra y escribe dos derivaciones por la izquierda distintas.' },
        { k: 'numero', etiqueta: '(b)', texto: '¿Cuántos árboles de derivación distintos tiene la palabra aaab?', valor: 3, explicacion: 'La a que va con la b puede ser cualquiera de las tres.' },
        {
          k: 'opcion',
          etiqueta: '(c)',
          texto: '¿Qué lenguaje genera G?',
          opciones: ['{aⁿbᵐ | n ≥ m ≥ 0}', '{aⁿbⁿ | n ≥ 0}', 'a*b*', '{aⁿbᵐ | m ≥ n ≥ 0}'],
          correcta: 0,
        },
        {
          k: 'gramatica',
          etiqueta: '(d)',
          texto: 'Escribe una gramática que genere el mismo lenguaje y no sea ambigua.',
          lenguaje: { gramatica: 'S ::= aS | aSb | ε' },
          forma: 'noAmbigua',
          explicacion: 'S ::= aS | T, T ::= aTb | ε: primero las aes sueltas y después las emparejadas.',
        },
      ],
    },
    {
      id: '3.1-21',
      tipo: 'preguntas',
      nombreTipo: 'Ambigüedad',
      titulo: 'Concatenar trozos',
      enunciado: 'Demuestra que esta gramática es ambigua, cuenta árboles y escribe una equivalente que no lo sea. Pista: S ::= SS se puede partir por sitios distintos.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= SS | ab',
      preguntas: [
        { k: 'ambigua', etiqueta: '(a)', texto: 'Escribe dos derivaciones por la izquierda distintas de ababab.', palabra: 'ababab' },
        { k: 'numero', etiqueta: '(b)', texto: '¿Cuántos árboles de derivación distintos tiene abababab?', valor: 5 },
        { k: 'er', etiqueta: '(c)', texto: '¿Qué lenguaje genera? Dalo con una expresión regular.', lenguaje: { er: 'ab(ab)*' } },
        {
          k: 'gramatica',
          etiqueta: '(d)',
          texto: 'Escribe una gramática que genere el mismo lenguaje y no sea ambigua.',
          lenguaje: { gramatica: 'S ::= SS | ab' },
          forma: 'noAmbigua',
          explicacion: 'S ::= abS | ab: cada paso añade un trozo por la izquierda.',
        },
      ],
    },
  ],
};
