import { Pregunta, Tema } from '../tipos';

// Tema 3.2 · Gramáticas de libre contexto. Las preguntas, las dos actividades y
// el ejercicio del deck, y los diez ejercicios de la tanda de práctica en el
// mismo orden.

export const TAMANOS = ['Vacío', 'Finito', 'Infinito'];
const INDICE = { vacio: 0, finito: 1, infinito: 2 } as const;

/** ¿Vacío, finito o infinito? La gramática va entre comillas invertidas: la prueba la lee de ahí. */
export const tamano = (gramatica: string, correcta: keyof typeof INDICE, etiqueta?: string, explicacion?: string): Pregunta => ({
  k: 'opcion',
  etiqueta,
  texto: `\`${gramatica}\``,
  opciones: TAMANOS,
  correcta: INDICE[correcta],
  explicacion,
});

const pasada = (n: number, valor: string[], explicacion?: string): Pregunta => ({ k: 'simbolos', texto: `Pasada ${n}: ¿qué se marca?`, valor, explicacion });

export const CLASE_32 = 'A ::= ABC | bA | aBb | a; B ::= B | Ba | bAa | a; C ::= C | c | Cb; D ::= a; E ::= FbB; F ::= EaA';
export const CLASE_32_BIEN = 'A ::= ABC | bA | aBb | a; B ::= Ba | bAa | a; C ::= c | Cb';

export const tema32: Tema = {
  id: '3.2',
  titulo: 'Gramáticas de libre contexto',
  resumen:
    '¿Genera algo? ¿Cuánto? Limpiar una gramática, quitar las reglas con ε y las redenominaciones, y la Forma Normal de Chomsky.',
  ejercicios: [
    // ------------------------------------------------------------ ¿genera algo? ¿cuánto?
    {
      id: '3.2-01',
      tipo: 'preguntas',
      nombreTipo: '¿Vacío?',
      titulo: '¿Genera algo?',
      enunciado:
        'Se marcan los no terminales que generan alguna palabra: en la pasada 1, los que tienen una regla con solo terminales; en cada pasada, los que tienen una regla con terminales y no terminales ya marcados. L(G) = ∅ si el axioma no queda marcado.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aB | aA; A ::= B | abB; B ::= bC',
      preguntas: [
        pasada(1, [], 'Ninguna regla tiene solo terminales. C no tiene reglas, y todo acaba en C.'),
        { k: 'sino', texto: '¿Es L(G) vacío?', valor: true },
        { k: 'simbolos', etiqueta: 'Con C ::= c', texto: 'Se añade C ::= c. Pasada 1:', valor: ['C'] },
        { k: 'simbolos', texto: 'Pasada 2:', valor: ['B'] },
        { k: 'simbolos', texto: 'Pasada 3:', valor: ['S', 'A'] },
        { k: 'sino', texto: '¿Es vacío ahora?', valor: false, explicacion: 'El axioma queda marcado.' },
      ],
    },
    {
      id: '3.2-02',
      tipo: 'preguntas',
      nombreTipo: '¿Cuánto?',
      titulo: '¿Finito o infinito?',
      enunciado:
        'Grafo de no terminales: por cada regla A ::= αBβ, una flecha de A a B. L(G) es infinito si hay un ciclo accesible desde el axioma (en la gramática limpia).',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aB | aA; A ::= abB; B ::= bC | aA; C ::= c',
      preguntas: [
        tamano('S ::= aB | aA; A ::= abB; B ::= bC | aA; C ::= c', 'infinito'),
        { k: 'simbolos', texto: '¿Qué no terminales forman el ciclo?', valor: ['A', 'B'] },
        { k: 'corta', texto: 'La palabra más corta, para ver que no es vacío:', er: 'a(aab)*bc|aab(aab)*bc' },
      ],
    },
    {
      id: '3.2-03',
      tipo: 'preguntas',
      nombreTipo: 'Actividad',
      titulo: '¿Vacío, finito o infinito?',
      enunciado: 'Para cada gramática, decid si su lenguaje es vacío, finito o infinito. Si es finito, dadlo entero.',
      alfabeto: ['a', 'b', 'c', 'd'],
      preguntas: [
        tamano('S ::= aA | b; A ::= aA', 'finito', '(a)', 'Es la trampa: el grafo sin limpiar tiene el ciclo A → A, pero A no genera nada. Limpia queda S ::= b.'),
        { k: 'conjunto', texto: 'L(G) de (a):', valor: ['b'] },
        tamano('S ::= AB; A ::= a | b; B ::= c | d', 'finito', '(b)'),
        { k: 'conjunto', texto: 'L(G) de (b):', valor: ['ac', 'ad', 'bc', 'bd'] },
        tamano('S ::= aB; B ::= bC | b; C ::= cS', 'infinito', '(c)', 'El ciclo S → B → C → S, todo generativo.'),
        { k: 'er', texto: 'L(G) de (c), con una expresión regular:', lenguaje: { er: '(abc)*ab' } },
        tamano('S ::= AS | BA; A ::= BB; B ::= AB', 'vacio', '(d)', 'Ninguna regla tiene terminales: no se marca nada.'),
      ],
    },
    // ------------------------------------------------------------ limpiar
    {
      id: '3.2-04',
      tipo: 'preguntas',
      nombreTipo: 'Limpiar',
      titulo: 'Símbolos inaccesibles',
      enunciado:
        'U es accesible si S ⇒* xUy. Se marca el axioma y, pasada a pasada, todo lo que aparece a la derecha de las reglas de lo que se acaba de marcar (terminales incluidos).',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aA; A ::= Bc; B ::= bA; C ::= c',
      preguntas: [
        pasada(1, ['S']),
        pasada(2, ['a', 'A']),
        pasada(3, ['B', 'c']),
        pasada(4, ['b']),
        { k: 'simbolos', texto: '¿Qué símbolos son inaccesibles?', valor: ['C'] },
        { k: 'sino', texto: '¿Genera alguna palabra?', valor: false, explicacion: 'A ::= Bc y B ::= bA se llaman sin salida: ni A, ni B, ni S son generativos.' },
      ],
    },
    {
      id: '3.2-05',
      tipo: 'preguntas',
      nombreTipo: 'Limpiar',
      titulo: 'Reglas superfluas',
      enunciado:
        'Las superfluas no contribuyen a formar palabras: tienen algún no terminal que nunca llega a solo terminales. Se marcan los generativos y se borran todas las reglas donde aparece uno que no lo es.',
      alfabeto: ['e', 'f'],
      gramatica: 'S ::= Be; A ::= Ae | e; B ::= Ce | Af; C ::= Cf; D ::= f',
      preguntas: [
        pasada(1, ['A', 'D'], 'D ::= f y A ::= e: solo terminales.'),
        pasada(2, ['B'], 'B ::= Af, con A marcado.'),
        pasada(3, ['S'], 'S ::= Be, con B marcado.'),
        { k: 'reglas', texto: 'La gramática sin reglas superfluas y, después, sin símbolos inaccesibles.', valor: 'S ::= Be; A ::= Ae | e; B ::= Af', explicacion: 'Sin C, D queda inaccesible.' },
        { k: 'er', texto: '¿Qué lenguaje genera?', lenguaje: { er: 'ee*fe' } },
      ],
    },
    {
      id: '3.2-06',
      tipo: 'preguntas',
      nombreTipo: 'Limpiar',
      titulo: 'El orden importa',
      enunciado: 'Borrar una regla superflua puede dejar símbolos sin acceso; al revés no pasa.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= AB | a; A ::= a; B ::= bB',
      preguntas: [
        { k: 'reglas', etiqueta: '(a)', texto: 'Primero inaccesibles y luego superfluas. ¿Qué queda?', valor: 'S ::= a; A ::= a' },
        { k: 'reglas', etiqueta: '(b)', texto: 'Primero superfluas y luego inaccesibles.', valor: 'S ::= a' },
        {
          k: 'opcion',
          texto: '¿Cuál es el orden seguro?',
          opciones: ['Innecesarias, inaccesibles, superfluas', 'Innecesarias, superfluas, inaccesibles', 'Da igual'],
          correcta: 1,
        },
      ],
    },
    {
      id: '3.2-07',
      tipo: 'preguntas',
      nombreTipo: 'Actividad',
      titulo: 'Limpiad esta gramática',
      enunciado: 'Quitad reglas innecesarias (A ::= A), superfluas e inaccesibles, en ese orden.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aS | bA | S; A ::= b | aC; B ::= c | bB; C ::= Cb',
      preguntas: [
        { k: 'simbolos', texto: '¿Qué no terminales no son generativos?', valor: ['C'] },
        { k: 'simbolos', texto: 'Después de quitar las superfluas, ¿qué no terminales son inaccesibles?', valor: ['B'] },
        { k: 'reglas', texto: 'La gramática limpia.', valor: 'S ::= aS | bA; A ::= b', explicacion: 'Fuera S ::= S (innecesaria), C ::= Cb y A ::= aC (superfluas) y las de B (inaccesible).' },
        { k: 'er', texto: '¿Qué lenguaje genera?', lenguaje: { er: 'a*bb' } },
      ],
    },
    // ------------------------------------------------------------ bien formada
    {
      id: '3.2-08',
      tipo: 'preguntas',
      nombreTipo: 'Bien formada',
      titulo: 'Quitar las reglas no generativas',
      enunciado: 'Se borra U ::= ε (U ≠ S) y, por cada regla V ::= xUy con U a la derecha, se añade V ::= xy si no existe ya. Se repite hasta que no quede ninguna U ::= ε.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= RQ | aSb | R; R ::= aRQ | a; Q ::= Qb | ε',
      preguntas: [
        { k: 'simbolos', texto: '¿Qué no terminales pueden dar ε?', valor: ['Q'] },
        { k: 'reglas', texto: 'La gramática sin reglas con ε.', valor: 'S ::= RQ | aSb | R; R ::= aRQ | a | aR; Q ::= Qb | b', explicacion: 'S ::= RQ daría S ::= R, que ya está. R ::= aRQ da R ::= aR. Q ::= Qb da Q ::= b.' },
      ],
    },
    {
      id: '3.2-09',
      tipo: 'preguntas',
      nombreTipo: 'Bien formada',
      titulo: 'Quitar las redenominaciones',
      enunciado: 'Se borra U ::= V y, por cada regla V ::= x, se añade U ::= x si no existe ya. Se repite hasta que no quede ninguna.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= RQ | aSb | R; R ::= aRQ | aR | a; Q ::= Qb | b',
      preguntas: [{ k: 'reglas', texto: 'La gramática sin redenominaciones.', valor: 'S ::= RQ | aSb | aRQ | aR | a; R ::= aRQ | aR | a; Q ::= Qb | b', explicacion: 'S ::= R se cambia por las tres reglas de R. Ahora está bien formada.' }],
    },
    {
      id: '3.2-10',
      tipo: 'preguntas',
      nombreTipo: 'FNC',
      titulo: 'Forma Normal de Chomsky',
      enunciado: 'Una gramática bien formada está en FNC si sus reglas son A ::= BC o A ::= a (y, si hace falta, S ::= ε).',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= ε | a | NN; N ::= AB; A ::= a; B ::= b',
      preguntas: [
        { k: 'conjunto', texto: '¿Qué lenguaje genera?', valor: ['', 'a', 'abab'] },
        {
          k: 'opcion',
          texto: 'Para pasar A ::= aBb a FNC con D ::= a y F ::= b:',
          opciones: ['A ::= DBF', 'A ::= DE, E ::= BF', 'A ::= aE, E ::= Bb', 'A ::= DB, B ::= F'],
          correcta: 1,
          explicacion: 'Primero los terminales (A ::= DBF) y después se agrupan los dos últimos en uno nuevo.',
        },
        { k: 'gramatica', texto: 'Pasa `S ::= aSb | ab` a FNC.', lenguaje: { gramatica: 'S ::= aSb | ab' }, forma: 'FNC', explicacion: 'Por ejemplo, S ::= AC | AB, C ::= SB, A ::= a, B ::= b.' },
      ],
    },
    {
      id: '3.2-11',
      tipo: 'preguntas',
      nombreTipo: 'Ejercicio de clase',
      titulo: 'De principio a fin: bien formada y en FNC',
      enunciado: 'Deja G bien formada y después pásala a FNC. El axioma es A.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: CLASE_32,
      preguntas: [
        { k: 'simbolos', texto: 'Limpiando, ¿qué no terminales sobran?', valor: ['D', 'E', 'F'], explicacion: 'E y F se necesitan la una a la otra (superfluas); D es inaccesible.' },
        { k: 'reglas', texto: 'La gramática bien formada.', valor: CLASE_32_BIEN, explicacion: 'Fuera B ::= B y C ::= C (innecesarias), E y F (superfluas) y D (inaccesible). No hay reglas con ε ni de redenominación.' },
        {
          k: 'gramatica',
          texto: 'La gramática en FNC. Puedes reutilizar D ::= a y F ::= b.',
          lenguaje: { gramatica: CLASE_32_BIEN },
          forma: 'FNC',
          hasta: 7,
          explicacion: 'A ::= DE | AG | FA | a, B ::= BD | FH | a, C ::= c | CF, D ::= a, E ::= BF, F ::= b, G ::= BC, H ::= AD.',
        },
      ],
      pistas: ['Limpia primero: sobran dos reglas innecesarias y tres no terminales.'],
    },
    // ------------------------------------------------------------ tanda
    {
      id: '3.2-12',
      tipo: 'preguntas',
      nombreTipo: '¿Vacío?',
      titulo: '¿Es vacío?',
      enunciado: 'B y C terminan enseguida; A y D se necesitan mutuamente.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= AB | aC; A ::= aA | bD; B ::= b | cB; C ::= aD | c; D ::= Da | AD',
      preguntas: [
        pasada(1, ['B', 'C']),
        pasada(2, ['S'], 'S ::= aC. Después, sin cambios: A y D no se marcan.'),
        { k: 'sino', texto: '¿Es L(G) vacío?', valor: false },
        { k: 'conjunto', texto: '¿Qué lenguaje genera?', valor: ['ac'], explicacion: 'Sin A ni D queda S ::= aC, C ::= c.' },
      ],
      pistas: ['A ::= aA solo sirve para marcar A si A ya está marcado.'],
    },
    {
      id: '3.2-13',
      tipo: 'preguntas',
      nombreTipo: '¿Cuánto?',
      titulo: '¿Finito o infinito?',
      enunciado: 'Dibuja el grafo de no terminales de cada gramática.',
      alfabeto: ['a', 'b', 'c'],
      preguntas: [
        tamano('S ::= aA | bB; A ::= c | aB; B ::= b', 'finito', '(a)'),
        { k: 'conjunto', texto: 'L(G) de (a):', valor: ['ac', 'bb', 'aab'] },
        tamano('S ::= aA; A ::= bB | b; B ::= aA', 'infinito', '(b)'),
        { k: 'er', texto: 'L(G) de (b):', lenguaje: { er: 'ab(ab)*' } },
        tamano('S ::= AB; A ::= aB | a; B ::= bA | b', 'infinito', '(c)', 'El ciclo A → B → A, aunque S no forme parte de él.'),
      ],
    },
    {
      id: '3.2-14',
      tipo: 'preguntas',
      nombreTipo: 'Limpiar',
      titulo: 'Símbolos inaccesibles',
      enunciado: 'Marca pasada a pasada los símbolos accesibles, terminales incluidos.',
      alfabeto: ['a', 'b', 'c', 'd', 'e'],
      gramatica: 'S ::= aA | bB; A ::= aA | c; B ::= bB | d; C ::= cD; D ::= dC | e; E ::= a',
      preguntas: [
        pasada(1, ['S']),
        pasada(2, ['a', 'A', 'b', 'B']),
        pasada(3, ['c', 'd']),
        { k: 'simbolos', texto: '¿Qué símbolos son inaccesibles?', valor: ['C', 'D', 'E', 'e'], explicacion: 'C no es accesible aunque D ::= dC: D tampoco lo es.' },
        { k: 'er', texto: '¿Qué lenguaje genera?', lenguaje: { er: 'aa*c|bb*d' } },
      ],
    },
    {
      id: '3.2-15',
      tipo: 'preguntas',
      nombreTipo: 'Limpiar',
      titulo: 'Reglas superfluas',
      enunciado: 'C ::= cC no termina nunca: todo lo que usa C cae.',
      alfabeto: ['a', 'b', 'c', 'd'],
      gramatica: 'S ::= AB | CD; A ::= aA | a; B ::= bB | AC | b; C ::= cC; D ::= d',
      preguntas: [
        pasada(1, ['A', 'B', 'D']),
        pasada(2, ['S']),
        { k: 'simbolos', texto: 'Después de borrar las reglas superfluas, ¿qué no terminal queda inaccesible?', valor: ['D'] },
        { k: 'reglas', texto: 'La gramática limpia.', valor: 'S ::= AB; A ::= aA | a; B ::= bB | b' },
        { k: 'er', texto: '¿Qué lenguaje genera?', lenguaje: { er: 'aa*bb*' } },
      ],
    },
    {
      id: '3.2-16',
      tipo: 'preguntas',
      nombreTipo: 'Limpiar',
      titulo: 'El orden importa',
      enunciado: 'B no termina (D ::= Db).',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aSb | AB | C | S; A ::= aA | a; B ::= bD; C ::= cC | E; D ::= Db; E ::= c',
      preguntas: [
        { k: 'reglas', etiqueta: '(a)', texto: 'Límpiala en el orden innecesarias, inaccesibles, superfluas.', valor: 'S ::= aSb | C; A ::= aA | a; C ::= cC | E; E ::= c' },
        { k: 'reglas', etiqueta: '(b)', texto: 'Ahora en el orden seguro: innecesarias, superfluas, inaccesibles.', valor: 'S ::= aSb | C; C ::= cC | E; E ::= c' },
        { k: 'sino', texto: '¿Dan lo mismo?', valor: false, explicacion: 'A solo era accesible a través de S ::= AB, que cae por superflua.' },
        { k: 'gramatica', texto: 'Escribe otra gramática que genere el mismo lenguaje, sin el no terminal E.', lenguaje: { gramatica: 'S ::= aSb | C; C ::= cC | c' }, explicacion: 'aⁿc⁺bⁿ.' },
      ],
    },
    {
      id: '3.2-17',
      tipo: 'preguntas',
      nombreTipo: 'Bien formada',
      titulo: 'Quitar las reglas con ε',
      enunciado: 'B da ε directamente.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aAb; A ::= aAb | B; B ::= cB | ε',
      preguntas: [
        { k: 'simbolos', etiqueta: '(a)', texto: '¿Qué no terminales pueden dar ε?', valor: ['A', 'B'], explicacion: 'B por B ::= ε, y A por A ::= B.' },
        { k: 'reglas', etiqueta: '(b)', texto: 'La gramática sin reglas con ε.', valor: 'S ::= aAb | ab; A ::= aAb | ab | B; B ::= cB | c' },
        { k: 'sino', etiqueta: '(c)', texto: '¿Queda alguna regla de redenominación?', valor: true, explicacion: 'A ::= B, que ya estaba.' },
      ],
    },
    {
      id: '3.2-18',
      tipo: 'preguntas',
      nombreTipo: 'Bien formada',
      titulo: 'Quitar las redenominaciones',
      enunciado: 'Cada no terminal recibe las reglas que no son de redenominación de todos los que alcanza por cadenas A ::= B, B ::= C…',
      alfabeto: ['a', 'b', 'c'],
      preguntas: [
        { k: 'reglas', etiqueta: '(a)', texto: 'Quita A ::= B de `S ::= aAb | ab; A ::= aAb | ab | B; B ::= cB | c` (el resultado del anterior).', valor: 'S ::= aAb | ab; A ::= aAb | ab | cB | c; B ::= cB | c' },
        { k: 'reglas', etiqueta: '(b)', texto: 'Quita todas las redenominaciones de `S ::= A | aS; A ::= B | b; B ::= C | bB; C ::= c`, sin limpiar todavía.', valor: 'S ::= aS | b | bB | c; A ::= b | bB | c; B ::= bB | c; C ::= c' },
        { k: 'reglas', texto: 'Y ahora límpiala.', valor: 'S ::= aS | b | bB | c; B ::= bB | c', explicacion: 'A y C quedan inaccesibles.' },
      ],
      pistas: ['En (b), S alcanza A, B y C; A alcanza B y C; B alcanza C.'],
    },
    {
      id: '3.2-19',
      tipo: 'preguntas',
      nombreTipo: 'Bien formada',
      titulo: 'Bien formada, de principio a fin',
      enunciado: 'Limpiar, quitar ε, quitar las redenominaciones (que aparecen al quitar ε) y repasar.',
      alfabeto: ['a', 'b', 'c', 'd'],
      gramatica: 'S ::= aSc | AB | D; A ::= aA | ε; B ::= B | b; D ::= Dd',
      preguntas: [
        { k: 'reglas', texto: 'La gramática bien formada.', valor: 'S ::= aSc | AB | b; A ::= aA | a; B ::= b', explicacion: 'B ::= B es innecesaria y D superfluo. Al quitar la ε de A, S ::= AB da S ::= B, que es de redenominación y se cambia por S ::= b.' },
        {
          k: 'opcion',
          texto: '¿Qué lenguaje genera?',
          opciones: ['{aᵐbcⁿ | m ≥ n ≥ 0}', '{aⁿbcⁿ | n ≥ 0}', 'a*bc*', '{aᵐbcⁿ | n ≥ m ≥ 0}'],
          correcta: 0,
        },
      ],
    },
    {
      id: '3.2-20',
      tipo: 'preguntas',
      nombreTipo: 'FNC',
      titulo: 'aⁿbⁿ en FNC',
      enunciado: 'Un no terminal para cada terminal, y partir aSb en dos.',
      alfabeto: ['a', 'b'],
      gramatica: 'S ::= aSb | ab',
      preguntas: [{ k: 'gramatica', texto: 'Pasa G a Forma Normal de Chomsky.', lenguaje: { gramatica: 'S ::= aSb | ab' }, forma: 'FNC', explicacion: 'S ::= AC | AB, C ::= SB, A ::= a, B ::= b.' }],
      pistas: ['En FNC no se mezclan: S ::= aB no vale, hay que cambiar la a por un no terminal.'],
    },
    {
      id: '3.2-21',
      tipo: 'preguntas',
      nombreTipo: 'FNC',
      titulo: 'Palíndromos con centro en FNC',
      enunciado: 'En FNC cada paso o parte un no terminal en dos o pone un terminal.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aSa | bSb | c',
      preguntas: [
        { k: 'gramatica', etiqueta: '(a)', texto: 'Pasa G a FNC.', lenguaje: { gramatica: 'S ::= aSa | bSb | c' }, forma: 'FNC', explicacion: 'S ::= AX | BY | c, X ::= SA, Y ::= SB, A ::= a, B ::= b.' },
        { k: 'numero', etiqueta: '(b)', texto: '¿En cuántos pasos se deriva abcba con una gramática en FNC?', valor: 9, explicacion: 'Una palabra de n símbolos se deriva en 2n − 1 pasos: n − 1 que parten y n que ponen terminales.' },
        {
          k: 'derivacion',
          texto: 'Compruébalo: deriva abcba con esta gramática en FNC.',
          gramatica: 'S ::= AX | BY | c; X ::= SA; Y ::= SB; A ::= a; B ::= b',
          palabra: 'abcba',
        },
      ],
    },
  ],
};
