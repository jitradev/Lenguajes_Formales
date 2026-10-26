import { AutomataCompacto } from '../../automata/tipos';
import { Tema } from '../tipos';

// Tema 2.2 · Autómatas y expresiones regulares. Las actividades, el ejercicio
// de clase y los dos para casa del deck, los diez ejercicios de la tanda de
// práctica (en el mismo orden: de la expresión al autómata y del autómata a la
// expresión) y otros del mismo estilo («extra» en el comentario de cada uno).

const SEIS: AutomataCompacto = {
  // el ejemplo de seis estados del deck (D13)
  S: ['a', 'b'],
  estados: [['0', 100, 200, 'i'], ['1', 300, 100], ['3', 300, 300], ['2', 500, 100, 'f'], ['4', 500, 300, 'f'], ['5', 700, 200]],
  trans: [['0', 'a', '1'], ['0', 'b', '3'], ['1', 'b', '2'], ['1', 'a', '5'], ['2', 'a, b', '5'], ['3', 'a', '4'], ['3', 'b', '5'], ['4', 'a, b', '5'], ['5', 'a, b', '5']],
};

const PAR: AutomataCompacto = {
  // actividad 2 del deck (D19)
  S: ['a', 'b'],
  estados: [['P', 150, 150, 'if'], ['I', 400, 150]],
  trans: [['P', 'b', 'P'], ['P', 'a', 'I'], ['I', 'a', 'P'], ['I', 'b', 'I']],
};

const ACABA_AB: AutomataCompacto = {
  // ejercicio 7 de la tanda
  S: ['a', 'b'],
  estados: [['S', 110, 150, 'i'], ['A', 350, 150], ['B', 590, 150, 'f']],
  trans: [['S', 'b', 'S'], ['S', 'a', 'A'], ['A', 'a', 'A'], ['A', 'b', 'B'], ['B', 'a', 'A'], ['B', 'b', 'S']],
};

const MINIMO_CLASE: AutomataCompacto = {
  // el AFD mínimo de (1|01)*0 (D11 y ejercicio 10 de la tanda)
  S: ['0', '1'],
  estados: [['S', 120, 140, 'i'], ['F', 360, 140, 'f'], ['T', 600, 140]],
  trans: [['S', '1', 'S'], ['S', '0', 'F'], ['F', '1', 'S'], ['F', '0', 'T'], ['T', '0, 1', 'T']],
};

export const tema22: Tema = {
  id: '2.2',
  titulo: 'Autómatas y expresiones regulares',
  resumen:
    'Las dos conversiones del teorema de Kleene: de la expresión al autómata con las reglas, los subconjuntos y el mínimo; y del autómata a la expresión con ecuaciones y el lema de Arden.',
  ejercicios: [
    // ------------------------------------------------------------ de la expresión al autómata
    {
      id: '2.2-01',
      tipo: 'preguntas',
      nombreTipo: 'Las reglas',
      titulo: 'El AFN-ε de (b + a)·a*',
      enunciado:
        'Construid en papel el AFN-ε de `(b|a)a*` aplicando las tres reglas (unión, concatenación y cierre) **al pie de la letra**, sin simplificar nada. Cada símbolo da dos estados y cada regla añade otros dos.',
      alfabeto: ['a', 'b'],
      preguntas: [
        { k: 'numero', texto: '¿Cuántos estados tiene el AFN-ε?', valor: 12, explicacion: 'Tres símbolos (6 estados), y la unión, el cierre y la concatenación añaden 2 cada una.' },
        {
          k: 'opcion',
          texto: '¿Qué lenguaje es?',
          opciones: ['Las palabras que empiezan por b o por a', 'Un símbolo cualquiera y después solo aes', 'Las palabras con una sola b', 'Las palabras que acaban en a'],
          correcta: 1,
        },
        { k: 'numero', texto: '¿Cuántos estados tiene su AFD mínimo, contando el sumidero?', valor: 3, explicacion: 'El inicial, uno de aceptación con bucle de a y el sumidero.' },
      ],
      pistas: ['De dentro afuera: primero los autómatas de b, de a y de la otra a; luego la unión y el cierre; al final la concatenación.'],
      alResolver: 'Si os salían menos estados, habíais quitado alguna ε entre dos estados seguidos. No cambia el lenguaje, pero aquí se pide al pie de la letra.',
    },
    {
      id: '2.2-02',
      tipo: 'preguntas',
      nombreTipo: 'Las reglas',
      titulo: 'Contar los estados',
      enunciado:
        'Aplicando las reglas del curso sin simplificar, ¿cuántos estados tiene el AFN-ε de cada expresión? La concatenación también añade un q0 y un qf nuevos.',
      alfabeto: ['a', 'b'],
      preguntas: [
        { etiqueta: '(a)', k: 'numero', texto: '`a*b`', valor: 8, explicacion: '2 de la a, 2 del cierre, 2 de la b y 2 de la concatenación.' },
        { etiqueta: '(b)', k: 'numero', texto: '`(ab)*`', valor: 8, explicacion: '2 de la a, 2 de la b, 2 de la concatenación y 2 del cierre.' },
        { etiqueta: '(c)', k: 'numero', texto: '`(a|b)*abb`', valor: 20, explicacion: 'Cinco símbolos y cinco operadores (unión, cierre y tres concatenaciones): 2 · (5 + 5).' },
        {
          etiqueta: '(d)',
          k: 'opcion',
          texto: 'La regla general, para una expresión con s símbolos y k operadores:',
          opciones: ['2s estados', '2s + k estados', '2(s + k) estados', 's + k estados'],
          correcta: 2,
        },
      ],
      pistas: ['Contad las concatenaciones de dos en dos: `abb` son dos concatenaciones.'],
    },
    {
      id: '2.2-03',
      tipo: 'preguntas',
      nombreTipo: 'Las reglas',
      titulo: 'Las dos ε de la estrella',
      enunciado:
        'Al construir el AFN de `(ab)*` con las reglas, alguien se olvida de una de las dos flechas ε que añade el cierre. ¿Qué lenguaje reconoce su autómata en cada caso?',
      alfabeto: ['a', 'b'],
      preguntas: [
        {
          etiqueta: '(a)',
          k: 'er',
          texto: 'Si se olvida de **q0 → qf**. Escribid una expresión de lo que reconoce.',
          lenguaje: { er: '(ab)⁺' },
          explicacion: 'Sin esa flecha no se pueden dar cero vueltas: es `(ab)⁺`, se pierde ε.',
        },
        {
          etiqueta: '(b)',
          k: 'conjunto',
          texto: 'Si se olvida de **qf → q0**. Escribid el lenguaje como conjunto.',
          valor: ['', 'ab'],
          explicacion: 'Sin esa flecha no se puede dar otra vuelta: solo ε y ab.',
        },
      ],
      pistas: ['Una flecha es «cero vueltas» y la otra «otra vuelta».'],
      alResolver: 'Con el ejemplo de clase pasa igual: sin esas dos flechas, el AFN de (1|01)*0 solo aceptaría 10 y 010.',
    },
    {
      id: '2.2-04',
      tipo: 'afn-afd',
      titulo: 'El ejemplo de clase: (1|01)*0',
      enunciado:
        'Este es el AFN-ε de `(1|01)*0` de clase, ya simplificado a ocho estados. Construid la tabla de subconjuntos (la primera fila es E({q0})), dibujad el AFD y decid cuántos estados tiene su mínimo.',
      dado: {
        S: ['0', '1'],
        estados: [['q0', 100, 220, 'i'], ['q1', 280, 100], ['q2', 480, 100], ['q3', 240, 340], ['q4', 400, 340], ['q5', 560, 340], ['q6', 700, 220], ['q7', 900, 220, 'f']],
        trans: [
          ['q0', 'ε', 'q1'],
          ['q0', 'ε', 'q3'],
          ['q0', 'ε', 'q6'],
          ['q1', '1', 'q2'],
          ['q2', 'ε', 'q6'],
          ['q3', '0', 'q4'],
          ['q4', '1', 'q5'],
          ['q5', 'ε', 'q6'],
          ['q6', 'ε', 'q0'],
          ['q6', '0', 'q7'],
        ],
      },
      pedirMinimo: true,
      pistas: ['E(q2) arrastra q6 y, a través de q6, q0, q1 y q3.', 'Con un 0 desde {q4, q7} no se llega a ningún sitio: ∅ es un estado más.'],
      alResolver: 'Cinco conjuntos, uno de ellos ∅. Q0, Q2 y Q4 tienen la misma fila y se funden: el mínimo tiene tres estados y reconoce las palabras que acaban en 0 y no tienen 00.',
    },
    {
      id: '2.2-05',
      tipo: 'afn-afd',
      titulo: 'El circuito: (a|b)*ab',
      enunciado:
        'Para `(a|b)*ab` no hace falta aplicar las reglas: este AFN escrito a mano también vale. Construid la tabla de subconjuntos, dibujad el AFD y decid si es mínimo.',
      dado: {
        S: ['a', 'b'],
        estados: [['q0', 120, 130, 'i'], ['q1', 340, 130], ['q2', 560, 130, 'f']],
        trans: [['q0', 'a, b', 'q0'], ['q0', 'a', 'q1'], ['q1', 'b', 'q2']],
      },
      pedirMinimo: true,
      pistas: ['q0 lee cualquier cosa y, en algún momento, «adivina» que empieza el ab final.', '{q0, q2} con la a vuelve a {q0, q1}.'],
      alResolver: 'Tres conjuntos y ya es mínimo: {q0, q2} acepta, y {q0} y {q0, q1} se distinguen con la b.',
    },
    {
      id: '2.2-06',
      tipo: 'disenar',
      titulo: 'Dos expresiones, un autómata',
      enunciado:
        'Construid el AFD **completo y mínimo** de `a(ba)*` por el camino que queráis. Después haced lo mismo, en papel, con `(ab)*a`. ¿Qué dice que salga el mismo de las dos expresiones?',
      alfabeto: ['a', 'b'],
      lenguaje: { er: 'a(ba)*' },
      exigirMinimo: true,
      pruebas: ['a', 'aba', 'ab', 'ε', 'abab'],
      pistas: ['Con las reglas sale un AFD de cinco estados contando ∅; al minimizar se funden el inicial y el de «acabo de leer b».'],
      alResolver: 'Tres estados: S, F y el sumidero. Como el mínimo de (ab)*a es el mismo, las dos expresiones son equivalentes: es la forma segura de comprobarlo, la de la P1b.',
    },
    {
      id: '2.2-07',
      tipo: 'preguntas',
      nombreTipo: 'El circuito',
      titulo: 'El circuito entero con (1 + 01*)*',
      enunciado:
        'Para casa: llevad `(1|01*)*` hasta el AFD mínimo. Primero el AFN-ε con las reglas al pie de la letra, después los subconjuntos y por último la simplificación.',
      alfabeto: ['0', '1'],
      preguntas: [
        { k: 'numero', texto: '¿Cuántos estados tiene el AFN-ε con las reglas?', valor: 14, explicacion: 'Tres símbolos y cuatro operadores: 2 · (3 + 4).' },
        { k: 'numero', texto: '¿Y el AFD mínimo?', valor: 1, explicacion: 'Un solo estado, de aceptación, con bucle de 0 y de 1.' },
        { k: 'er', texto: 'Escribid la expresión más sencilla que podáis para el mismo lenguaje.', lenguaje: { er: '(1|01*)*' }, explicacion: 'Es `(0|1)*`, Σ*: toda palabra se parte en trozos «1» y «0 seguido de unos».' },
      ],
      alResolver: 'La sorpresa: (1 + 01*)* = Σ*. El autómata lo enseña mucho mejor que la expresión.',
    },
    // ------------------------------------------------------------ del autómata a la expresión
    {
      id: '2.2-08',
      tipo: 'preguntas',
      nombreTipo: 'Los Aᵢ',
      titulo: 'Los Aᵢ a ojo',
      enunciado:
        'Aᵢ es el lenguaje que se acepta **desde** qᵢ. Para el AFD de seis estados de clase, escribid cada Aᵢ como conjunto, de abajo arriba. Aceptan 2 y 4.',
      alfabeto: ['a', 'b'],
      dado: SEIS,
      preguntas: [
        { k: 'conjunto', texto: 'A₅', valor: [], explicacion: 'Es un sumidero: desde él no se acepta nada.' },
        { k: 'conjunto', texto: 'A₄', valor: [''] },
        { k: 'conjunto', texto: 'A₃', valor: ['a'] },
        { k: 'conjunto', texto: 'A₂', valor: [''] },
        { k: 'conjunto', texto: 'A₁', valor: ['b'] },
        { k: 'conjunto', texto: 'A₀ = L(M)', valor: ['ab', 'ba'] },
      ],
      pistas: ['Si qᵢ es de aceptación, ε ∈ Aᵢ.'],
      alResolver: 'La última fila ya no es leer: A₀ = aA₁ + bA₃ es una regla, y de ahí salen las ecuaciones. Y dos estados son equivalentes si sus Aᵢ son iguales.',
    },
    {
      id: '2.2-09',
      tipo: 'preguntas',
      nombreTipo: 'Los Aᵢ',
      titulo: 'Otra vez a ojo',
      enunciado: 'Para este AFD, escribid cada Aᵢ como conjunto, empezando por los de abajo. Aceptan q1 y q3.',
      alfabeto: ['a', 'b'],
      dado: {
        S: ['a', 'b'],
        estados: [['q0', 90, 170, 'i'], ['q1', 280, 80, 'f'], ['q2', 280, 260], ['q3', 480, 170, 'f'], ['q4', 680, 170]],
        trans: [['q0', 'a', 'q1'], ['q0', 'b', 'q2'], ['q1', 'b', 'q3'], ['q2', 'b', 'q3'], ['q3', 'a, b', 'q4'], ['q1', 'a', 'q4'], ['q2', 'a', 'q4'], ['q4', 'a, b', 'q4']],
      },
      preguntas: [
        { k: 'conjunto', texto: 'A₄', valor: [] },
        { k: 'conjunto', texto: 'A₃', valor: [''] },
        { k: 'conjunto', texto: 'A₂', valor: ['b'] },
        { k: 'conjunto', texto: 'A₁', valor: ['', 'b'], explicacion: 'No es solo b: q1 acepta, así que ε también está.' },
        { k: 'conjunto', texto: 'A₀', valor: ['a', 'ab', 'bb'], explicacion: 'A₀ = a(ε + b) + bb = a + ab + bb.' },
      ],
    },
    {
      id: '2.2-10',
      tipo: 'preguntas',
      nombreTipo: 'Arden',
      titulo: 'El lema de Arden, suelto',
      enunciado:
        'El lema: X = AX + B con ε ∉ A tiene como única solución X = A*B. Resolved cada ecuación en X. Antes de nada, ponedla en la forma X = AX + B.',
      alfabeto: ['a', 'b'],
      preguntas: [
        { etiqueta: '(a)', k: 'er', texto: 'X = aX + b', lenguaje: { er: 'a*b' }, explicacion: 'Desplegando: b + ab + aab + … = a*b.' },
        { etiqueta: '(b)', k: 'er', texto: 'X = (a + b)X + ε', lenguaje: { er: '(a|b)*' } },
        { etiqueta: '(c)', k: 'er', texto: 'X = abX + ba', lenguaje: { er: '(ab)*ba' } },
        { etiqueta: '(d)', k: 'er', texto: 'X = aX + bX + c', alfabeto: ['a', 'b', 'c'], lenguaje: { er: '(a|b)*c' }, explicacion: 'Sacando X factor común, A = a + b.' },
        {
          etiqueta: '(e)',
          k: 'sino',
          texto: 'X = (a + ε)X + b: ¿se puede aplicar el lema?',
          valor: false,
          explicacion: 'A = a + ε contiene ε, y la solución no es única: a*b y (a + b)* cumplen las dos la ecuación.',
        },
      ],
      alResolver: 'Desde un AFD la condición ε ∉ A se cumple sola, porque cada flecha lee un símbolo. Aun así, la P1b pide comprobarla.',
    },
    {
      id: '2.2-11',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'Número par de aes',
      enunciado:
        'Escribid una ecuación por estado (un sumando por flecha, y ε si es de aceptación) y resolved el sistema con el lema de Arden.',
      alfabeto: ['a', 'b'],
      dado: PAR,
      preguntas: [
        { k: 'er', texto: 'A_I, lo que se acepta desde I.', lenguaje: { afd: { ...PAR, estados: [['P', 150, 150, 'f'], ['I', 400, 150, 'i']] } }, explicacion: 'A_I = b*aA_P, y sustituyendo A_P: b*a(b + ab*a)*, las de número impar de aes.' },
        { k: 'er', texto: 'A_P, la expresión del autómata.', lenguaje: { afd: PAR }, explicacion: 'A_P = (b + ab*a)A_P + ε, y por Arden A_P = (b + ab*a)*.' },
        {
          k: 'opcion',
          texto: 'Si se olvida la ε de la ecuación de P, ¿qué sale?',
          opciones: ['(b + ab*a)*', '∅', '(b + ab*a)⁺', 'b*'],
          correcta: 1,
          explicacion: 'Arden da (b + ab*a)*∅ = ∅. Si hay estados de aceptación alcanzables, el resultado no puede ser vacío.',
        },
      ],
      pistas: ['A_I = bA_I + aA_P: por Arden con A = b, A_I = b*aA_P.'],
    },
    {
      id: '2.2-12',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'Acaban en ab, por dos caminos',
      enunciado:
        'Este AFD reconoce las palabras que acaban en ab. Sacad su expresión con ecuaciones dos veces, eliminando en distinto orden: (a) dejando A_B para el final y (b) dejando A_S para el final.',
      alfabeto: ['a', 'b'],
      dado: ACABA_AB,
      preguntas: [
        { etiqueta: '(a)', k: 'er', texto: 'La expresión que os sale dejando A_B para el final.', lenguaje: { afd: ACABA_AB }, explicacion: 'Por ejemplo, b*aa*b(aa*b + bb*aa*b)*.' },
        { etiqueta: '(b)', k: 'er', texto: 'La que os sale dejando A_S para el final.', lenguaje: { afd: ACABA_AB }, explicacion: 'Por ejemplo, (b + aa*b(aa*b)*b)*aa*b(aa*b)*.' },
        {
          etiqueta: '(c)',
          k: 'sino',
          texto: 'Si no sale (a|b)*ab, ¿está mal?',
          valor: false,
          explicacion: 'El orden de eliminación cambia la forma de la expresión, no el lenguaje.',
        },
      ],
      pistas: ['A_S = bA_S + aA_A, A_A = aA_A + bA_B, A_B = ε + aA_A + bA_S.', 'A_A = a*bA_B por Arden con A = a.'],
    },
    {
      id: '2.2-13',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'Bes de tres en tres',
      enunciado: 'Este AFD acepta las palabras cuyo número de bes es múltiplo de 3. Sacad su expresión regular con ecuaciones.',
      alfabeto: ['a', 'b'],
      dado: {
        S: ['a', 'b'],
        estados: [['q0', 120, 150, 'if'], ['q1', 360, 150], ['q2', 240, 340]],
        trans: [['q0', 'a', 'q0'], ['q0', 'b', 'q1'], ['q1', 'a', 'q1'], ['q1', 'b', 'q2'], ['q2', 'b', 'q0'], ['q2', 'a', 'q2']],
      },
      preguntas: [{ k: 'er', texto: 'A₀', lenguaje: { er: '(a|ba*ba*b)*' }, explicacion: 'A₂ = a*bA₀, A₁ = a*bA₂, y A₀ = (a + ba*ba*b)A₀ + ε, así que A₀ = (a + ba*ba*b)*.' }],
      pistas: ['Resolved q2 y q1 en función de q0, y dejad el inicial para el final.', 'q0 es inicial y de aceptación: su ecuación lleva ε.'],
    },
    {
      id: '2.2-14',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'Con un sumidero',
      enunciado: 'Este AFD acepta las palabras que empiezan por a y acaban en b. Sacad su expresión con ecuaciones.',
      alfabeto: ['a', 'b'],
      dado: {
        S: ['a', 'b'],
        estados: [['S', 110, 130, 'i'], ['X', 340, 130], ['Y', 570, 130, 'f'], ['T', 110, 300]],
        trans: [['S', 'a', 'X'], ['S', 'b', 'T'], ['X', 'a', 'X'], ['X', 'b', 'Y'], ['Y', 'a', 'X'], ['Y', 'b', 'Y'], ['T', 'a, b', 'T']],
      },
      preguntas: [
        { k: 'conjunto', texto: 'A_T', valor: [], explicacion: 'A_T = (a + b)A_T, y por Arden con B = ∅ da ∅: desaparece de las demás ecuaciones.' },
        { k: 'er', texto: 'A_S', lenguaje: { er: 'a(a|b)*b' }, explicacion: 'Por ejemplo, a(a + bb*a)*bb*, equivalente a a(a|b)*b.' },
      ],
      pistas: ['A_Y = ε + aA_X + bA_Y, así que A_Y = b*(ε + aA_X).'],
    },
    {
      id: '2.2-15',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'El ejercicio de clase: A, B, C y D',
      enunciado: 'Sacad la expresión regular de este AFD con ecuaciones y el lema de Arden. Aceptan B y C.',
      alfabeto: ['a', 'b'],
      dado: {
        S: ['a', 'b'],
        estados: [['A', 120, 200, 'i'], ['B', 340, 200, 'f'], ['C', 560, 200, 'f'], ['D', 340, 380]],
        trans: [['A', 'a', 'B'], ['A', 'b', 'D'], ['B', 'a', 'C'], ['B', 'b', 'A'], ['C', 'a', 'B'], ['C', 'b', 'D'], ['D', 'a, b', 'D']],
      },
      preguntas: [
        { k: 'conjunto', texto: 'A_D', valor: [] },
        { k: 'er', texto: 'A_A, la expresión del autómata.', lenguaje: { er: '(a(aa)*b)*aa*' }, explicacion: 'A_A = (a(aa)*b)*(a(aa)* + a(aa)*a) = (a(aa)*b)*aa*.' },
      ],
      pistas: ['Empezad por A_D = ∅.', 'En A_B = ε + a + aaA_B + bA_A, juntad ε + a + bA_A como la B del lema.'],
      alResolver: 'Para comprobar otra forma: a, aa, aba y abaa están; ε, b y ab no.',
    },
    {
      id: '2.2-16',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'Para casa: cuatro estados, 0 a 3',
      enunciado: 'Sacad la expresión regular de este AFD, que ya es mínimo. Aceptan 1 y 2. Saldrá larga: escribid todas las sustituciones.',
      alfabeto: ['a', 'b'],
      dado: {
        S: ['a', 'b'],
        estados: [['0', 120, 150, 'i'], ['1', 400, 150, 'f'], ['3', 120, 380], ['2', 400, 380, 'f']],
        trans: [['0', 'a', '1'], ['0', 'b', '3'], ['1', 'a', '0'], ['1', 'b', '1'], ['2', 'a', '1'], ['2', 'b', '0'], ['3', 'a', '2'], ['3', 'b', '3']],
      },
      preguntas: [
        {
          k: 'er',
          texto: 'A₀',
          lenguaje: { er: '(ab*a|bb*aab*a|bb*ab)*(ab*|bb*a|bb*aab*)' },
          explicacion: 'Por ejemplo, la del pptx: (ab*a + bb*aab*a + bb*ab)*(ab* + bb*a + bb*aab*). Otros órdenes dan otras formas igual de buenas.',
        },
      ],
      pistas: ['A₃ = bA₃ + aA₂, así que A₃ = b*aA₂.', 'Dejad A₀ para el final: es el inicial.'],
    },
    {
      id: '2.2-17',
      tipo: 'preguntas',
      nombreTipo: 'El circuito',
      titulo: 'El circuito de la P1b, en pequeño',
      enunciado: 'Este es el AFD mínimo de `(1|01)*0` que salió en clase. Sacad su expresión con ecuaciones.',
      alfabeto: ['0', '1'],
      dado: MINIMO_CLASE,
      preguntas: [
        { k: 'er', texto: 'A_S', lenguaje: { afd: MINIMO_CLASE }, explicacion: 'A_T = ∅, A_F = ε + 1A_S, A_S = (1 + 01)A_S + 0, y por Arden A_S = (1 + 01)*0.' },
        { k: 'sino', texto: '¿Tiene que coincidir siempre con la expresión de partida?', valor: false, explicacion: 'Aquí coincide porque el orden de eliminación acompaña a la estructura de la expresión, pero no siempre pasa.' },
        {
          k: 'opcion',
          texto: 'Si no coincidiera, ¿cómo se comprueba que son equivalentes?',
          opciones: ['Probando unas cuantas palabras', 'Comparando cuántos símbolos tienen', 'Construyendo el AFD de cada una y comparándolos con Moore', 'No se puede comprobar'],
          correcta: 2,
          explicacion: 'Es el paso 4 de la P1b. Probar palabras sirve para encontrar errores, no para demostrar la equivalencia.',
        },
      ],
      pistas: ['T es el sumidero: empezad por ahí.'],
    },
    {
      // extra
      id: '2.2-18',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'Acaban en 10',
      enunciado: 'Este AFD reconoce las palabras sobre {0, 1} que acaban en 10. Sacad su expresión con ecuaciones.',
      alfabeto: ['0', '1'],
      dado: {
        S: ['0', '1'],
        estados: [['A', 120, 150, 'i'], ['B', 360, 150], ['C', 600, 150, 'f']],
        trans: [['A', '0', 'A'], ['A', '1', 'B'], ['B', '1', 'B'], ['B', '0', 'C'], ['C', '0', 'A'], ['C', '1', 'B']],
      },
      preguntas: [{ k: 'er', texto: 'A_A', lenguaje: { er: '(0|1)*10' }, explicacion: 'Por ejemplo, 0*1(1 + 00*1)*0, equivalente a (0|1)*10.' }],
      pistas: ['A_A = 0A_A + 1A_B, así que A_A = 0*1A_B.', 'Sustituid A_A en A_C y resolved A_B con Arden.'],
    },
    {
      // extra
      id: '2.2-19',
      tipo: 'preguntas',
      nombreTipo: 'Del AFD a la ER',
      titulo: 'Penúltimo símbolo 1',
      enunciado: 'El AFD del ejercicio (0|1)*1(0|1) del tema 2.1, con un estado por cada par de últimos símbolos. Sacad su expresión con ecuaciones.',
      alfabeto: ['0', '1'],
      dado: {
        S: ['0', '1'],
        estados: [['A', 120, 250, 'i'], ['B', 340, 120], ['D', 580, 250, 'f'], ['C', 340, 380, 'f']],
        trans: [['A', '0', 'A'], ['A', '1', 'B'], ['B', '0', 'C'], ['B', '1', 'D'], ['C', '0', 'A'], ['C', '1', 'B'], ['D', '0', 'C'], ['D', '1', 'D']],
      },
      preguntas: [{ k: 'er', texto: 'A_A', lenguaje: { er: '(0|1)*1(0|1)' } }],
      pistas: ['Cuatro ecuaciones y dos de aceptación (C y D): las dos llevan ε.', 'A_D = 1A_D + 0A_C + ε, así que A_D = 1*(0A_C + ε).'],
      alResolver: 'Sale una expresión mucho más larga que (0|1)*1(0|1), y está bien si el lenguaje es el mismo.',
    },
  ],
};
