import { Tema } from '../tipos';
import { AP_01, AP_AB, AP_FNC, AP_T1, AP_T10, AP_T2, AP_T4, AP_T6, AP_WWR } from './maquinas';

// Tema 4.1 · Autómatas de pila. Las actividades y el ejercicio del deck y los
// diez ejercicios de la hoja (tanda41.py), centrados en saber usar un AP:
// trazarlo, escribir sus computaciones y leer qué hace. Los que en la hoja piden
// diseñar un AP dan aquí el de la solución y preguntan sobre él, salvo tres
// (paréntesis, modificar el AP de tantas aes como bes y gramática → AP).

const cuenta = (w: string, c: string) => [...w].filter((x) => x === c).length;

const FORMATO = 'Cada flecha lleva **lee ; cima ; apila**, y lo que se apila va **en lugar de** la cima. La pila empieza con $; un AP acepta si alguna computación lee toda la entrada y acaba en un estado final con la pila en $.';

/** El AP de S ::= aSb | A, A ::= cA | c con la construcción de clase (ejercicio 7 de la hoja). */
const AP_G7 = {
  S: ['a', 'b', 'c'],
  estados: [
    ['q0', 150, 300, 'i'],
    ['q1', 430, 300],
    ['q2', 710, 300, 'f'],
  ] as [string, number, number, string?][],
  trans: [
    ['q0', 'ε ; $ ; S$', 'q1'],
    ['q1', 'ε ; S ; aSb | ε ; S ; A | ε ; A ; cA | ε ; A ; c | a ; a ; ε | b ; b ; ε | c ; c ; ε', 'q1'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ] as [string, string, string][],
};

export const tema41: Tema = {
  id: '4.1',
  titulo: 'Autómatas de pila',
  resumen:
    'Leer y trazar autómatas de pila, escribir sus computaciones, diseñarlos y construirlos desde una gramática. Las actividades del deck y los diez ejercicios de la hoja.',
  ejercicios: [
    {
      id: '4.1-act1',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: '¿Qué hace este AP?',
      enunciado: `Actividad 1 del deck. El AP de la figura tiene Σ = {0, 1}, Γ = {a, $} y F = {q₂}. ${FORMATO}`,
      alfabeto: ['0', '1'],
      maquina: { tipo: 'ap', dado: AP_01 },
      pistas: ['Traza las palabras en el laboratorio: pestaña «Autómatas de pila», ejemplo «0ⁿ1ⁿ (deck)».', 'Una palabra se rechaza solo si **ninguna** computación la acepta: mira también la que toma ε ; $ ; $ al empezar.'],
      preguntas: [
        {
          etiqueta: '(a)',
          k: 'sino',
          texto: '¿Acepta `010`?',
          valor: false,
          explicacion: 'Las dos computaciones se atascan: una lee 0 y 1 y se queda en q₁ con un 0 por leer (no hay transición que lea 0 en q₁); la otra toma ε ; $ ; $ al empezar y se queda en q₂ con todo por leer.',
        },
        { etiqueta: '(b)', k: 'computacion', palabra: '000111', texto: 'Escribe la computación aceptadora de `000111`.' },
        {
          etiqueta: '(c)',
          k: 'sino',
          texto: '¿Acepta `0001`?',
          valor: false,
          explicacion: 'Acaba la entrada en q₁ con aa$ en la pila y no hay transición ε con a en la cima.',
        },
        {
          etiqueta: '(d)',
          k: 'opcion',
          texto: '¿Qué lenguaje acepta?',
          opciones: ['{0ⁿ1ⁿ | n ≥ 0}', '{0ⁿ1ⁿ | n ≥ 1}', '{0ⁿ1ᵐ | n ≥ m ≥ 0}', 'Las palabras con tantos 0 como 1'],
          correcta: 0,
          explicacion: 'Incluye ε por la transición ε ; $ ; $ de q₀ a q₂.',
        },
        {
          etiqueta: '(e)',
          k: 'sino',
          texto: '¿Es determinista?',
          valor: false,
          explicacion: 'En q₀ con $ en la cima compiten 0 ; $ ; a$ y ε ; $ ; $. El lenguaje sí admite un AP determinista, pero este no lo es.',
        },
      ],
    },
    {
      id: '4.1-pizarra',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'abba en el AP de tantas aes como bes',
      enunciado: `El ejemplo de pizarra del deck: Q = {q₀, q₁}, F = {q₁}, con seis transiciones en q₀ y ε ; $ ; $ de q₀ a q₁. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'ap', dado: AP_AB },
      preguntas: [
        { etiqueta: '(a)', k: 'computacion', palabra: 'abba', texto: 'Escribe la computación aceptadora de `abba`.' },
        { etiqueta: '(b)', k: 'computacion', palabra: 'bbaa', texto: 'Y la de `bbaa`.' },
        {
          etiqueta: '(c)',
          k: 'opcion',
          texto: '¿Qué guarda la pila en cada momento?',
          opciones: ['La diferencia entre aes y bes leídas: nunca hay aes y bes a la vez', 'Todas las aes leídas, y las bes las van gastando', 'Todos los símbolos leídos, en orden inverso'],
          correcta: 0,
        },
        { etiqueta: '(d)', k: 'sino', texto: '¿Acepta `aab`?', valor: false, explicacion: 'Al acabar la entrada queda a$ en la pila, y de q₀ a q₁ solo se pasa con $ en la cima.' },
      ],
    },
    {
      id: '4.1-wwr',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'El AP de w wᴿ',
      enunciado: `Actividad 2 del deck. El AP de la figura acepta L = { w wᴿ | w ∈ {a, b}* }: q₀ apila todo lo que lee, en algún momento **adivina** que ha llegado a la mitad y pasa a q₁ sin leer ni tocar la pila, y q₁ desapila si lo que lee coincide con la cima. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'ap', dado: AP_WWR },
      pistas: ['Para que la computación acepte, el salto a q₁ tiene que hacerse justo en la mitad de la palabra.'],
      preguntas: [
        { etiqueta: '(a)', k: 'computacion', palabra: 'abba', texto: 'Escribe la computación aceptadora de `abba`.' },
        {
          etiqueta: '(b)',
          k: 'opcion',
          texto: 'Hay más computaciones para `abba`. ¿Qué les pasa a las que saltan a q₁ en otro momento?',
          opciones: ['Se atascan: lo que leen no coincide con la cima, o se acaba la entrada con la pila sin vaciar', 'También aceptan', 'No terminan nunca'],
          correcta: 0,
          explicacion: 'Basta con que una computación acierte para que la palabra se acepte.',
        },
        { etiqueta: '(c)', k: 'sino', texto: '¿Acepta `aba`?', valor: false, explicacion: 'Tiene longitud impar: salte donde salte, la mitad no cuadra y ninguna computación acaba con la pila en $.' },
        { etiqueta: '(d)', k: 'computacion', palabra: '', texto: 'Escribe la computación aceptadora de la palabra vacía.' },
        { etiqueta: '(e)', k: 'sino', texto: '¿Es determinista?', valor: false, explicacion: 'En q₀ compiten, con cada cima, la transición que lee y apila y la ε que salta a q₁. Este lenguaje no tiene AP determinista: hace falta adivinar la mitad.' },
      ],
    },
    {
      id: '4.1-pal',
      tipo: 'maquina',
      maquina: 'ap',
      nombreTipo: 'Gramática → AP',
      titulo: 'De S ::= aSa | bSb | c a AP',
      enunciado:
        'El ejercicio del deck. Construye el AP de la gramática `S ::= aSa | bSb | c` con las cuatro reglas de clase: ① q₀ → q₁ con ε ; $ ; S$; ② en q₁, ε ; S ; α por cada regla S ::= α; ③ en q₁, x ; x ; ε por cada terminal; ④ q₁ → q₂ (final) con ε ; $ ; $.',
      alfabeto: ['a', 'b', 'c'],
      gramatica: 'S ::= aSa | bSb | c',
      maxEstados: 3,
      pruebas: ['abcba', 'c', 'acb'],
      pistas: ['Son tres estados y ocho etiquetas: una en q₀ → q₁, seis en el bucle de q₁ (tres reglas y tres terminales) y una en q₁ → q₂.', 'Las reglas se apilan tal cual: ε ; S ; aSa deja aSa en lugar de la S.'],
      alResolver:
        'El AP **no es determinista**: con S en la cima hay tres transiciones ε. Pero el lenguaje es w c wᴿ, y ese sí tiene un AP determinista: apilar hasta la c y desapilar después. Es el mismo paso que pide la práctica grupal.',
    },
    {
      id: '4.1-t1',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: '¿Qué lenguaje acepta?',
      enunciado: `Hoja, ejercicio 1. El AP de la figura tiene Σ = {a, b}, Γ = {X, $} y F = {q₂}. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'ap', dado: AP_T1 },
      preguntas: [
        { etiqueta: '(a)', k: 'computacion', palabra: 'aabbbb', texto: 'Escribe la computación aceptadora de `aabbbb`.' },
        {
          etiqueta: '(b)',
          k: 'sino',
          texto: '¿Acepta `aabbb`?',
          valor: false,
          explicacion: 'Una computación acaba la entrada en q₁ con X$ en la pila, y no hay transición ε con X en la cima. La otra toma ε ; $ ; $ al empezar y se queda en q₂ sin leer nada. Ninguna acepta.',
        },
        { etiqueta: '(c)', k: 'opcion', texto: '¿Qué lenguaje acepta?', opciones: ['{aⁿb²ⁿ | n ≥ 0}', '{a²ⁿbⁿ | n ≥ 0}', '{aⁿbⁿ | n ≥ 0}', '{aⁿbᵐ | m ≥ n}'], correcta: 0, explicacion: 'Por cada a apila dos X; cada b gasta una.' },
        { etiqueta: '(d)', k: 'sino', texto: '¿Es determinista?', valor: false, explicacion: 'En q₀ con $ en la cima compiten a ; $ ; XX$ y ε ; $ ; $.' },
      ],
    },
    {
      id: '4.1-t2',
      tipo: 'preguntas',
      nombreTipo: 'Definición',
      titulo: 'Las siete piezas',
      enunciado: `Hoja, ejercicio 2. Para el AP de la figura, M = (Q, Σ, Γ, Δ, s, F, z) con s = q₀, F = {q₂} y z = $. ${FORMATO}`,
      alfabeto: ['a', 'b', 'c'],
      maquina: { tipo: 'ap', dado: AP_T2 },
      pistas: ['No confundas Σ y Γ: c está en Σ pero no en Γ; $ está en Γ pero no en Σ.'],
      preguntas: [
        { etiqueta: '(a)', k: 'simbolos', texto: '¿Cuál es Γ, el alfabeto de la pila?', valor: ['a', '$'] },
        { etiqueta: '(b)', k: 'numero', texto: '¿Cuántas transiciones tiene Δ (una por fila de la tabla)?', valor: 6 },
        { etiqueta: '(c)', k: 'opcion', texto: '¿Qué lenguaje acepta?', opciones: ['{aⁿcbⁿ | n ≥ 0}', '{aⁿcbⁿ | n ≥ 1}', '{aⁿbⁿc | n ≥ 0}', 'a*cb*'], correcta: 0, explicacion: 'q₀ apila las aes, la c cambia de fase sin tocar la pila y q₁ gasta una a por cada b.' },
        {
          etiqueta: '(d)',
          k: 'sino',
          texto: '¿Es determinista?',
          valor: true,
          explicacion: 'En cada estado y con cada cima hay como mucho una opción, y la única ε (en q₁, con $) no compite con ninguna que lea con $ en la cima.',
        },
        { etiqueta: '(e)', k: 'computacion', palabra: 'aacbb', texto: 'Escribe la computación aceptadora de `aacbb`.' },
      ],
    },
    {
      id: '4.1-t3',
      tipo: 'maquina',
      maquina: 'ap',
      titulo: 'Paréntesis equilibrados',
      enunciado: 'Hoja, ejercicio 3. Diseña un AP para las cadenas de paréntesis equilibrados sobre Σ = {(, )}: (()), ()() y la vacía sí; )( y (() no.',
      alfabeto: ['(', ')'],
      lenguaje: (w) => {
        let n = 0;
        for (const c of w) if ((n += c === '(' ? 1 : -1) < 0) return false;
        return n === 0;
      },
      hasta: 8,
      pruebas: ['(())()', '()()', '', ')(', '(()'],
      pistas: ['Cada ( se apila; cada ) desapila una (.', 'Si llega una ) con $ en la cima, no tiene que haber transición: así se rechaza )(.'],
      alResolver: 'Es el AP de tantas aes como bes del deck quitando las dos transiciones que apilan bes: aquí lo que sobra solo puede ser «(».',
    },
    {
      id: '4.1-t4',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'Al menos tantas aes como bes',
      enunciado: `Hoja, ejercicio 4. El AP de la figura acepta L = { aⁿbᵐ | n ≥ m ≥ 0 }: como el de aⁿbⁿ, pero las aes que sobran se quitan al final con transiciones ε. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'ap', dado: AP_T4 },
      preguntas: [
        { etiqueta: '(a)', k: 'computacion', palabra: 'aab', texto: 'Escribe la computación aceptadora de `aab`.' },
        { etiqueta: '(b)', k: 'computacion', palabra: 'aa', texto: 'Y la de `aa`, que no tiene ninguna b.' },
        { etiqueta: '(c)', k: 'sino', texto: '¿Acepta `abb`?', valor: false, explicacion: 'La segunda b llega con $ en la cima: no hay transición.' },
        { etiqueta: '(d)', k: 'sino', texto: '¿Acepta `ba`?', valor: false, explicacion: 'Empieza con b y $ en la cima: no hay transición.' },
        {
          etiqueta: '(e)',
          k: 'opcion',
          texto: '¿Para qué sirve ε ; a ; ε en q₁?',
          opciones: ['Para quitar, sin leer nada, las aes que sobran en la pila', 'Para leer las bes', 'Para saltar al estado final'],
          correcta: 0,
        },
      ],
    },
    {
      id: '4.1-t5',
      tipo: 'maquina',
      maquina: 'ap',
      titulo: 'Más aes que bes',
      enunciado:
        'Hoja, ejercicio 5. En el editor está el AP de tantas aes como bes del deck. Modifícalo para que acepte las palabras de {a, b}* con **más** aes que bes: aab y a sí; ab no.',
      alfabeto: ['a', 'b'],
      inicial: AP_AB,
      lenguaje: (w) => cuenta(w, 'a') > cuenta(w, 'b'),
      hasta: 8,
      pruebas: ['aab', 'a', 'ab', 'bba'],
      pistas: ['Las seis transiciones de q₀ se quedan.', 'Al final tiene que sobrar al menos una a en la pila: se gastan con ε y se acepta con $.', 'Si dejas ε ; $ ; $ de q₀ a un final, aceptarás también las palabras con tantas aes como bes.'],
    },
    {
      id: '4.1-t6',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'Las bes, tantas como aes y ces juntas',
      enunciado: `Hoja, ejercicio 6. El AP de la figura acepta L = { aⁱbʲcᵏ | j = i + k } con dos símbolos de pila: X cuenta aes y Y cuenta las bes que tendrán que gastar las ces. ${FORMATO}`,
      alfabeto: ['a', 'b', 'c'],
      maquina: { tipo: 'ap', dado: AP_T6 },
      preguntas: [
        { etiqueta: '(a)', k: 'computacion', palabra: 'abbc', texto: 'Escribe la computación aceptadora de `abbc`.' },
        { etiqueta: '(b)', k: 'computacion', palabra: 'bc', texto: 'Y la de `bc`, sin aes.' },
        { etiqueta: '(c)', k: 'sino', texto: '¿Acepta `abc`?', valor: false, explicacion: 'La b gasta la X de la a y la pila queda en $: la c llega con $ en la cima y no hay transición.' },
        { etiqueta: '(d)', k: 'sino', texto: '¿Acepta `aabbc`?', valor: false, explicacion: 'Las dos bes gastan las dos X y la c llega con $ en la cima.' },
        {
          etiqueta: '(e)',
          k: 'opcion',
          texto: '¿Por qué hacen falta X e Y, y no un solo símbolo?',
          opciones: [
            'Porque las primeras bes gastan las aes y las siguientes tienen que apilar algo que gasten las ces: la pila tiene que distinguir las dos fases',
            'Porque Γ tiene que tener al menos tres símbolos',
            'Porque así el AP es determinista',
          ],
          correcta: 0,
        },
      ],
    },
    {
      id: '4.1-t7',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'aⁿc⁺bⁿ',
      enunciado: `Hoja, ejercicio 7. El AP de la figura es el que sale de \`S ::= aSb | A\`, \`A ::= cA | c\` con la construcción de clase: ε ; A ; α por cada regla y x ; x ; ε por cada terminal. ${FORMATO}`,
      alfabeto: ['a', 'b', 'c'],
      maquina: { tipo: 'ap', dado: AP_G7 },
      pistas: ['La computación imita una derivación por la izquierda: cuando la cima es un no terminal se expande; cuando es un terminal, se lee.'],
      preguntas: [
        { etiqueta: '(b)', k: 'computacion', palabra: 'aaccbb', texto: 'Escribe la computación aceptadora de `aaccbb`.' },
        { etiqueta: '(c)', k: 'numero', texto: '¿Cuántos movimientos hace para aceptar `acb`?', valor: 8, explicacion: 'S$, aSb$, (lee a) Sb$, Ab$, cb$, (lee c) b$, (lee b) $ y ε a q₂.' },
        { etiqueta: '(d)', k: 'sino', texto: '¿Es determinista?', valor: false, explicacion: 'Con S en la cima compiten ε ; S ; aSb y ε ; S ; A (y lo mismo con A).' },
      ],
    },
    {
      id: '4.1-t8',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'De FNC a AP',
      enunciado: `Hoja, ejercicio 8. El AP de la figura sale, con la construcción de clase, de la FNC de aⁿbⁿ de la hoja del 3.2: \`S ::= AB | AC\`, \`C ::= SB\`, \`A ::= a\`, \`B ::= b\`. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'ap', dado: AP_FNC },
      preguntas: [
        { etiqueta: '(a)', k: 'computacion', palabra: 'aabb', texto: 'Escribe la computación aceptadora de `aabb`.' },
        { etiqueta: '(b)', k: 'sino', texto: '¿Acepta `aab`?', valor: false },
        {
          etiqueta: '(c)',
          k: 'opcion',
          texto: '¿Qué tiene de especial la pila de un AP construido desde una FNC?',
          opciones: [
            'Cada ε ; A ; α apila dos no terminales o un terminal, y cada terminal apilado se lee justo en el paso siguiente',
            'Nunca tiene más de dos símbolos',
            'Solo tiene no terminales',
          ],
          correcta: 0,
          explicacion: 'La FNC no cambia la construcción: solo cambia la forma de lo que se apila.',
        },
      ],
    },
    {
      id: '4.1-t9',
      tipo: 'preguntas',
      nombreTipo: 'Conceptos',
      titulo: 'Verdadero o falso',
      enunciado: 'Hoja, ejercicio 9. Contesta cada afirmación; al comprobar verás el porqué.',
      alfabeto: ['a', 'b'],
      preguntas: [
        { etiqueta: '(a)', k: 'sino', texto: 'Todo lenguaje regular lo acepta algún AP.', valor: true, explicacion: 'Un AF es un AP que no usa la pila (con ε ; $ ; $ de sus finales a uno nuevo).' },
        { etiqueta: '(b)', k: 'sino', texto: 'Para cada AP hay un AP determinista que acepta el mismo lenguaje.', valor: false, explicacion: 'w wᴿ no tiene AP determinista: hay que adivinar la mitad.' },
        { etiqueta: '(c)', k: 'sino', texto: 'El AP construido desde una gramática con las cuatro reglas tiene siempre tres estados.', valor: true, explicacion: 'q₀, q₁ y q₂: todo el trabajo se hace en el bucle de q₁.' },
        { etiqueta: '(d)', k: 'sino', texto: 'Un AP acepta en cuanto llega a un estado final.', valor: false, explicacion: 'Además, tiene que haber leído toda la entrada y tener la pila en $.' },
        { etiqueta: '(e)', k: 'sino', texto: 'Δ(q, a, $) = (p, a) apila una a encima del $.', valor: false, explicacion: 'Lo que se apila va en lugar de la cima: deja a en lugar de $. Para apilarla encima, (p, a$).' },
      ],
    },
    {
      id: '4.1-t10',
      tipo: 'preguntas',
      nombreTipo: 'Ampliación',
      titulo: 'Adivinar qué comprobar',
      enunciado: `Hoja, ejercicio 10 (ampliación). El AP de la figura acepta L = { aⁱbʲcᵏ | i = j o j = k }. Al empezar elige por ε qué comprobar: la rama p compara aes con bes e ignora las ces; la rama r ignora las aes y compara bes con ces. ${FORMATO}`,
      alfabeto: ['a', 'b', 'c'],
      maquina: { tipo: 'ap', dado: AP_T10 },
      preguntas: [
        { etiqueta: '(a)', k: 'computacion', palabra: 'aabbc', texto: 'Escribe la computación aceptadora de `aabbc`. ¿Por qué rama va?' },
        { etiqueta: '(b)', k: 'computacion', palabra: 'abbcc', texto: 'Y la de `abbcc`.' },
        { etiqueta: '(c)', k: 'sino', texto: '¿Acepta `abbc`?', valor: false, explicacion: 'Ni hay tantas aes como bes ni tantas bes como ces: las dos ramas se atascan.' },
        {
          etiqueta: '(d)',
          k: 'opcion',
          texto: '¿Por qué no se pueden comprobar las dos cosas en la misma rama?',
          opciones: ['Porque la pila solo guarda una cuenta: si gasta las aes con las bes, ya no sabe cuántas bes había para las ces', 'Porque haría falta un estado más', 'Sí se puede, pero el AP sería más grande'],
          correcta: 0,
          explicacion: 'Ninguno de estos lenguajes (ni i ≠ j o j ≠ k, el del deck) tiene AP determinista.',
        },
      ],
    },
  ],
};
