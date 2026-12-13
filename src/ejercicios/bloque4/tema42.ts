import { Tema } from '../tipos';
import { MT_AB, MT_PARIDAD, MT_T1, MT_T10, MT_T2, MT_T4, MT_T5, MT_T6, MT_T8 } from './maquinas';

// Tema 4.2 · Máquinas de Turing. Las actividades y preguntas del deck y los
// diez ejercicios de la hoja (tanda42.py), centrados en saber usar una MT:
// trazarla, ver cómo queda la cinta y dónde se para. Los que en la hoja piden
// diseñar una MT dan aquí la de la solución y preguntan sobre ella, salvo tres
// (a*b*, sumar 1 en binario y añadir una transición a la de aⁿbⁿ). Las
// respuestas de cinta y de parada las calcula el simulador.

const cuenta = (w: string, c: string) => [...w].filter((x) => x === c).length;

const FORMATO =
  'Cada flecha lleva **lee;escribe,mueve**, con I, D o P. El cabezal empieza en el símbolo más a la izquierda de la palabra; la máquina se para con P o cuando no tiene transición, y acepta si se para en un estado final.';

/** Suma 1 a un número en binario, conservando los ceros de la izquierda (lo que hace la MT de la hoja). */
export function suma1(w: string): string | null {
  if (!/^[01]+$/.test(w)) return null;
  const d = [...w];
  let i = d.length - 1;
  while (i >= 0 && d[i] === '1') d[i--] = '0';
  if (i < 0) return '1' + d.join('');
  d[i] = '1';
  return d.join('');
}

export const tema42: Tema = {
  id: '4.2',
  titulo: 'Máquinas de Turing',
  resumen:
    'Trazar máquinas de Turing, escribir su definición, diseñar transductores y reconocedores, y distinguir reconocer de aceptar. Las actividades del deck y los diez ejercicios de la hoja.',
  ejercicios: [
    {
      id: '4.2-act1',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: '¿Qué hace MT₁?',
      enunciado: `Actividad 1 del deck, con la MT₁ de la figura (Σ = {0, 1}). ${FORMATO}`,
      alfabeto: ['0', '1'],
      maquina: { tipo: 'mt', dado: MT_PARIDAD },
      pistas: ['Puedes trazarla en el laboratorio: pestaña «Máquinas de Turing», ejemplo «Bit de paridad (deck)».'],
      preguntas: [
        { etiqueta: '(a)', k: 'cinta', palabra: '1101', texto: 'Traza `1101`. ¿Cómo queda la cinta?' },
        { etiqueta: '', k: 'numero', texto: '¿Cuántos pasos da con `1101`?', valor: 5 },
        { etiqueta: '(b)', k: 'cinta', palabra: '', texto: '¿Y con la cinta vacía?', explicacion: 'El cabezal empieza sobre un B en q₀: B;0,P.' },
        {
          etiqueta: '(c)',
          k: 'opcion',
          texto: '¿Qué escribe al final de cualquier palabra?',
          opciones: ['El bit de paridad de los unos: 0 si hay un número par, 1 si es impar', 'El último bit de la palabra', 'Un 1 si la palabra tiene algún 1', 'El número de unos en binario'],
          correcta: 0,
          explicacion: 'q₀ recuerda «par» y q₁ «impar».',
        },
      ],
    },
    {
      id: '4.2-ab',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'Dónde se para la MT de aⁿbⁿ',
      enunciado: `La MT de aⁿbⁿ (n > 0) del deck: marca cada a con un 1 y cada b con un 2. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'mt', dado: MT_AB },
      preguntas: [
        { etiqueta: '(a)', k: 'parada', palabra: 'aabb', texto: '¿En qué estado se para con `aabb`?' },
        { etiqueta: '(b)', k: 'parada', palabra: 'aab', texto: '¿Y con `aab`?', explicacion: 'Busca una b y llega al B: no hay transición.' },
        { etiqueta: '', k: 'cinta', palabra: 'aab', texto: '¿Cómo queda la cinta con `aab`?' },
        { etiqueta: '(c)', k: 'parada', palabra: 'abb', texto: '¿En qué estado se para con `abb`?', explicacion: 'Comprueba que solo quedan doses y encuentra una b.' },
        { etiqueta: '(d)', k: 'parada', palabra: 'ba', texto: '¿Y con `ba`?', explicacion: 'Empieza leyendo una b.' },
        {
          etiqueta: '(e)',
          k: 'sino',
          texto: '¿**Reconoce** aⁿbⁿ (n > 0), es decir, se para con todas las palabras?',
          valor: true,
          explicacion: 'Con todas las palabras se para, y en un estado final justo con las de L: no solo lo acepta, lo reconoce.',
        },
      ],
    },
    {
      id: '4.2-asbs',
      tipo: 'maquina',
      maquina: 'mt',
      titulo: 'Una MT que reconozca a*b*',
      enunciado: 'Actividad 2 del deck. Diseña una MT que **reconozca** a*b* con Σ = {a, b}: tiene que pararse siempre, en un estado final justo con las palabras del lenguaje.',
      alfabeto: ['a', 'b'],
      lenguaje: (w) => /^a*b*$/.test(w),
      reconocer: true,
      pruebas: ['aab', 'aba', '', 'bb'],
      pistas: ['No hace falta escribir nada: escribe lo mismo que lee.', 'q₀ lee aes; con la primera b pasa a q₁, que solo admite bes. Con un B en cualquiera de los dos, para en un final.'],
    },
    {
      id: '4.2-t1',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: '¿Qué hace y cuándo para?',
      enunciado: `Hoja, ejercicio 1. La MT de la figura tiene Σ = {0, 1}. ${FORMATO}`,
      alfabeto: ['0', '1'],
      maquina: { tipo: 'mt', dado: MT_T1 },
      preguntas: [
        { etiqueta: '(a)', k: 'cinta', palabra: '0110', texto: 'Traza `0110`. ¿Cómo queda la cinta?' },
        { etiqueta: '', k: 'numero', texto: '¿Cuántos pasos da?', valor: 5 },
        {
          etiqueta: '(b)',
          k: 'opcion',
          texto: '¿Qué hace con cualquier palabra?',
          opciones: ['Cambia cada 0 por 1 y cada 1 por 0 (el complemento) y para', 'Le suma 1 en binario', 'Borra la palabra', 'Acepta las palabras con tantos 0 como 1'],
          correcta: 0,
          explicacion: 'Es un transductor: cambia cada bit y para en el primer blanco.',
        },
        {
          etiqueta: '(c)',
          k: 'sino',
          texto: 'Si se cambia B;B,P por **B;B,I** sin cambiar de estado (se queda en q₀), ¿se para con `01`?',
          valor: false,
          explicacion:
            'Cambia a 10, llega al B y vuelve a la izquierda; en q₀ lee el último bit, lo cambia y va a la derecha; lee B y vuelve… Oscila para siempre cambiando el último bit. Sin P ni hueco en la tabla, no se para.',
        },
      ],
    },
    {
      id: '4.2-t2',
      tipo: 'preguntas',
      nombreTipo: 'Definición',
      titulo: 'Las siete piezas',
      enunciado: `Hoja, ejercicio 2. Para la MT de la figura, MT = (Γ, Σ, B, Q, s, F, f) con Σ = {0, 1, 2}, s = q₀ y F = {qF}. ${FORMATO}`,
      alfabeto: ['0', '1', '2'],
      maquina: { tipo: 'mt', dado: MT_T2 },
      pistas: ['El blanco está en Γ, nunca en Σ.'],
      preguntas: [
        { etiqueta: '(a)', k: 'simbolos', texto: '¿Cuál es Γ, el alfabeto de la cinta?', valor: ['0', '1', '2', 'B'] },
        { etiqueta: '(b)', k: 'numero', texto: '¿Cuántas filas tiene la tabla de f?', valor: 4 },
        { etiqueta: '(c)', k: 'cinta', palabra: '1201', texto: 'Traza `1201`. ¿Cómo queda la cinta?' },
        {
          etiqueta: '(d)',
          k: 'opcion',
          texto: '¿Qué hace?',
          opciones: ['Sustituye cada dígito por 0 y para en el primer blanco', 'Borra la palabra', 'Ordena los dígitos', 'Acepta las palabras que acaban en 0'],
          correcta: 0,
          explicacion: 'Es el primer ejemplo de transductor del pptx.',
        },
      ],
    },
    {
      id: '4.2-t3',
      tipo: 'maquina',
      maquina: 'mt',
      nombreTipo: 'Transductor',
      titulo: 'Sumar 1 en binario',
      enunciado: 'Hoja, ejercicio 3. Diseña una MT que sume 1 a un número escrito en binario (Σ = {0, 1}): 1011 → 1100, 111 → 1000, 0 → 1. Tiene que pararse en un estado final y dejar el resultado en la cinta.',
      alfabeto: ['0', '1'],
      salida: suma1,
      pruebas: ['1011', '111', '0'],
      pistas: [
        'Ve hasta el final y vuelve: cada 1 se convierte en 0 (se lleva una) hasta encontrar un 0 o un blanco, que se convierte en 1.',
        'No olvides el caso 111: al llegar al blanco de la izquierda hay que escribir el 1 ahí.',
      ],
    },
    {
      id: '4.2-t4',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'Sumar en unario',
      enunciado: `Hoja, ejercicio 4. Los números en unario se escriben con unos: 3 es 111. La MT de la figura recibe una entrada como 11+111 (Σ = {1, +}) y deja la suma en la cinta. ${FORMATO}`,
      alfabeto: ['1', '+'],
      maquina: { tipo: 'mt', dado: MT_T4 },
      preguntas: [
        { etiqueta: '(a)', k: 'cinta', palabra: '11+111', texto: '¿Cómo queda la cinta con `11+111`?' },
        { etiqueta: '(b)', k: 'cinta', palabra: '11+1', texto: 'Traza `11+1`. ¿Cómo queda la cinta?' },
        { etiqueta: '', k: 'numero', texto: '¿Cuántos pasos da con `11+1`?', valor: 6 },
        {
          etiqueta: '(c)',
          k: 'opcion',
          texto: '¿Cuál es la idea de la máquina?',
          opciones: ['Cambia el + por un 1 y borra el último 1', 'Mueve el segundo número a la izquierda, celda a celda', 'Cuenta los unos en binario'],
          correcta: 0,
          explicacion: 'Así la cinta queda con un 1 menos que antes: n + 1 + m − 1 = n + m.',
        },
        { etiqueta: '(d)', k: 'cinta', palabra: '+', texto: '¿Y con `+` solo, es decir, 0 + 0?', explicacion: 'Cambia el + por un 1, lo borra y deja la cinta vacía, que es el 0.' },
      ],
    },
    {
      id: '4.2-t5',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'Un reconocedor de (ab)*',
      enunciado: `Hoja, ejercicio 5. La MT de la figura tiene Σ = {a, b}: q₀ espera una a y q₁ una b, y con un blanco en q₀ acepta. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'mt', dado: MT_T5 },
      preguntas: [
        { etiqueta: '(a)', k: 'parada', palabra: 'abab', texto: '¿En qué estado se para con `abab`?' },
        { etiqueta: '(b)', k: 'parada', palabra: 'aba', texto: '¿Y con `aba`?', explicacion: 'En q₁ lee B y no hay transición.' },
        { etiqueta: '(c)', k: 'parada', palabra: 'ba', texto: '¿Y con `ba`?', explicacion: 'En q₀ lee b y no hay transición.' },
        { etiqueta: '(d)', k: 'parada', palabra: '', texto: '¿Y con la palabra vacía?' },
        { etiqueta: '(e)', k: 'sino', texto: '¿**Reconoce** (ab)*, es decir, se para con todas las palabras?', valor: true, explicacion: 'Siempre llega a una P o a un estado y un símbolo sin transición, y acepta justo (ab)*.' },
        { etiqueta: '(f)', k: 'sino', texto: 'Si se añade B;B,P de q₁ a qF, ¿seguiría reconociendo (ab)*?', valor: false, explicacion: 'Aceptaría también aba y, en general, las palabras a(ba)*.' },
      ],
    },
    {
      id: '4.2-t6',
      tipo: 'preguntas',
      nombreTipo: 'Reconocer o aceptar',
      titulo: '¿Reconoce o acepta?',
      enunciado: `Hoja, ejercicio 6. La MT de la figura es la del ejercicio anterior con un estado más, qE. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'mt', dado: MT_T6 },
      preguntas: [
        { etiqueta: '(a)', k: 'parada', palabra: 'aba', texto: '¿Dónde se para con `aba`?', explicacion: 'Lee aba, en q₁ encuentra el B y pasa a qE, que se va a la derecha para siempre.' },
        { etiqueta: '(b)', k: 'sino', texto: '¿**Acepta** (ab)*?', valor: true, explicacion: 'Se para en un estado final justo con esas palabras.' },
        { etiqueta: '', k: 'sino', texto: '¿**Reconoce** (ab)*?', valor: false, explicacion: 'Con aba, ba o b no se para: las palabras de fuera de L ya no se rechazan, no contestan.' },
        {
          etiqueta: '(c)',
          k: 'sino',
          texto: '¿Es equivalente a la MT del ejercicio anterior (la que reconoce (ab)*)?',
          valor: false,
          explicacion: 'Aceptan las mismas palabras, pero para ser equivalentes, si una no se para con una entrada la otra tampoco puede pararse, y la del ejercicio anterior se para siempre.',
        },
      ],
    },
    {
      id: '4.2-t7',
      tipo: 'maquina',
      maquina: 'mt',
      titulo: 'aⁿbⁿ con n ≥ 0',
      enunciado:
        'Hoja, ejercicio 7. En el editor está la MT de aⁿbⁿ del deck, que rechaza la palabra vacía. Añade **una sola transición** para que reconozca { aⁿbⁿ | n ≥ 0 } sin dejar de rechazar abb ni aab.',
      alfabeto: ['a', 'b'],
      inicial: MT_AB,
      lenguaje: (w) => /^a*b*$/.test(w) && cuenta(w, 'a') === cuenta(w, 'b'),
      reconocer: true,
      maxEstados: 6,
      hasta: 8,
      pruebas: ['', 'ab', 'aabb', 'abb', 'aab'],
      pistas: ['Con la cinta vacía, ¿dónde se para? En q₀: lee B y no hay transición.', 'Si añades B;B,P en q₁, aceptará aab.'],
      alResolver: 'f(q₀, B) = (q₅, B, P). q₀ solo lee un blanco al principio con la cinta vacía (después siempre vuelve sobre una a o un 2), así que nada más cambia.',
    },
    {
      id: '4.2-t8',
      tipo: 'preguntas',
      nombreTipo: 'Trazar',
      titulo: 'Palíndromos',
      enunciado: `Hoja, ejercicio 8. La MT de la figura reconoce los palíndromos sobre {a, b}. Borra el primer símbolo y lo recuerda con el estado (q₁: era una a; q₂: era una b), va al final, q₃ o q₄ comprueban y borran el último, y q₅ vuelve al principio. ${FORMATO}`,
      alfabeto: ['a', 'b'],
      maquina: { tipo: 'mt', dado: MT_T8 },
      preguntas: [
        { etiqueta: '(a)', k: 'parada', palabra: 'abba', texto: '¿En qué estado se para con `abba`?' },
        { etiqueta: '', k: 'numero', texto: '¿Cuántos pasos da con `abba`?', valor: 15 },
        { etiqueta: '', k: 'cinta', palabra: 'abba', texto: '¿Cómo queda la cinta?', explicacion: 'Lo ha borrado todo: cada vuelta borra el primer símbolo y el último.' },
        { etiqueta: '(b)', k: 'parada', palabra: 'abb', texto: '¿En qué estado se para con `abb`?', explicacion: 'Borra la a, va al final y q₃ esperaba una a: lee b y no hay transición.' },
        { etiqueta: '', k: 'cinta', palabra: 'abb', texto: '¿Cómo queda la cinta con `abb`?' },
        { etiqueta: '(c)', k: 'parada', palabra: 'aba', texto: '¿Y con `aba`, de longitud impar?', explicacion: 'Cuando borra la b del centro no queda nada al otro lado: q₄ lee B y acepta.' },
      ],
    },
    {
      id: '4.2-t9',
      tipo: 'preguntas',
      nombreTipo: 'Conceptos',
      titulo: 'Verdadero o falso',
      enunciado: 'Hoja, ejercicio 9. Contesta cada afirmación; al comprobar verás el porqué.',
      alfabeto: ['a', 'b'],
      preguntas: [
        { etiqueta: '(a)', k: 'sino', texto: 'Toda MT se para con la palabra vacía.', valor: false, explicacion: 'La primera de las que no se paran del deck no se para con la cinta vacía.' },
        { etiqueta: '(b)', k: 'sino', texto: 'Si una MT reconoce L, también lo acepta.', valor: true, explicacion: 'Reconocer es aceptar y, además, pararse siempre.' },
        { etiqueta: '(c)', k: 'sino', texto: 'Una MT con alfabeto de cinta {0, 1, B} reconoce los mismos lenguajes que una con un alfabeto mayor.', valor: true, explicacion: 'Es una de las variantes equivalentes del deck.' },
        { etiqueta: '(d)', k: 'sino', texto: 'La MT universal recibe en la cinta la descripción de otra MT y la entrada de esa MT.', valor: true },
        { etiqueta: '(e)', k: 'sino', texto: 'Un transductor nunca acaba en un estado no final.', valor: false, explicacion: 'Si la entrada no está bien formada, debe acabar en uno no final.' },
      ],
    },
    {
      id: '4.2-t10',
      tipo: 'preguntas',
      nombreTipo: 'Ampliación',
      titulo: 'aⁿbⁿcⁿ',
      enunciado: `Hoja, ejercicio 10 (ampliación). La MT de la figura reconoce { aⁿbⁿcⁿ | n > 0 }, el lenguaje que ningún AP acepta. En cada vuelta marca una a con X, una b con Y y una c con Z; cuando q₀ ve una Y, q₄ comprueba que solo quedan Y y Z. ${FORMATO}`,
      alfabeto: ['a', 'b', 'c'],
      maquina: { tipo: 'mt', dado: MT_T10 },
      preguntas: [
        { etiqueta: '(a)', k: 'cinta', palabra: 'aabbcc', texto: '¿Cómo queda la cinta con `aabbcc`?' },
        { etiqueta: '', k: 'parada', palabra: 'aabbcc', texto: '¿En qué estado se para?' },
        { etiqueta: '(b)', k: 'parada', palabra: 'aabbc', texto: '¿En qué estado se para con `aabbc`?', explicacion: 'En la segunda vuelta q₂ busca una c y llega al blanco.' },
        { etiqueta: '(c)', k: 'parada', palabra: 'abcc', texto: '¿Y con `abcc`?', explicacion: 'q₄ comprueba que solo quedan Y y Z y encuentra una c sin marcar.' },
        { etiqueta: '', k: 'cinta', palabra: 'abcc', texto: '¿Cómo queda la cinta con `abcc`?' },
        {
          etiqueta: '(d)',
          k: 'sino',
          texto: 'Si q₄ no estuviera y q₀ aceptara al ver la primera Y, ¿aceptaría `aabbbccc`?',
          valor: true,
          explicacion: 'Tras dos vueltas q₀ ve una Y, pero quedan una b y una c sin marcar: por eso q₄ recorre el resto.',
        },
      ],
    },
  ],
};
