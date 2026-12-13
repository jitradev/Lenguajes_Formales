import { Tema } from '../tipos';
import { MT_AB, MT_PARIDAD, MT_T1, MT_T2, MT_T6 } from './maquinas';

// Tema 4.2 · Máquinas de Turing. Las actividades y preguntas del deck y los
// diez ejercicios de la hoja (tanda42.py). Las respuestas de cinta y de parada
// las calcula el simulador; las referencias de los ejercicios de diseño están
// comprobadas en los tests contra las máquinas de las soluciones.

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
      tipo: 'maquina',
      maquina: 'mt',
      nombreTipo: 'Transductor',
      titulo: 'Sumar en unario',
      enunciado:
        'Hoja, ejercicio 4. Los números en unario se escriben con unos: 3 es 111. Diseña una MT que, con una entrada como 11+111 (Σ = {1, +}), deje en la cinta la suma, 11111. Solo se comprueban las entradas bien formadas: unos, un +, unos.',
      alfabeto: ['1', '+'],
      salida: (w) => (/^1*\+1*$/.test(w) ? '1'.repeat(w.length - 1) : null),
      pruebas: ['11+111', '11+1', '+'],
      pistas: ['Con una idea basta, no a fuerza de estados: cambia el + por un 1 y borra el último 1.'],
      alResolver: 'Con + solo (0 + 0), cambia el + por un 1, lo borra y deja la cinta vacía, que es el 0.',
    },
    {
      id: '4.2-t5',
      tipo: 'maquina',
      maquina: 'mt',
      titulo: 'Un reconocedor de (ab)*',
      enunciado: 'Hoja, ejercicio 5. Diseña una MT que **reconozca** (ab)* con Σ = {a, b}: abab y la vacía sí; aba y ba no. Tiene que pararse con todas las palabras.',
      alfabeto: ['a', 'b'],
      lenguaje: (w) => /^(ab)*$/.test(w),
      reconocer: true,
      pruebas: ['abab', 'aba', 'ba', ''],
      pistas: ['Dos estados que se alternan: q₀ espera una a y q₁ una b. Con un blanco en q₀, acepta.', 'Si aceptas también en q₁ con un blanco, aceptarás aba.'],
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
      tipo: 'maquina',
      maquina: 'mt',
      titulo: 'Palíndromos',
      enunciado: 'Hoja, ejercicio 8. Diseña una MT que **reconozca** los palíndromos sobre {a, b}: abba, aba, a y la vacía sí; ab y abb no.',
      alfabeto: ['a', 'b'],
      lenguaje: (w) => w === [...w].reverse().join(''),
      reconocer: true,
      hasta: 8,
      pruebas: ['abba', 'aba', 'a', '', 'ab', 'abb'],
      pistas: [
        'Borra el primer símbolo, recuérdalo con el estado (un estado para «era una a» y otro para «era una b») y ve a comprobar el último.',
        'Al final, otro par de estados comprueba y borra el último; uno más vuelve al principio.',
        'No olvides los casos de longitud impar: cuando al borrar el primero no queda nada al otro lado, también se acepta.',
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
      tipo: 'maquina',
      maquina: 'mt',
      nombreTipo: 'Ampliación',
      titulo: 'aⁿbⁿcⁿ',
      enunciado: 'Hoja, ejercicio 10 (ampliación). Diseña una MT que **reconozca** { aⁿbⁿcⁿ | n > 0 }, el lenguaje que ningún AP acepta.',
      alfabeto: ['a', 'b', 'c'],
      lenguaje: (w) => {
        const n = cuenta(w, 'a');
        return n > 0 && w === 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n);
      },
      reconocer: true,
      pruebas: ['abc', 'aabbcc', 'aabbbccc', 'abcc'],
      pistas: [
        'Como la de aⁿbⁿ, pero marcando una a, una b y una c en cada vuelta (con X, Y y Z).',
        'q₀ marca una a con X; q₁ busca la b y la marca con Y; q₂ busca la c y la marca con Z; q₃ vuelve a la X.',
        'Cuando q₀ ve una Y, ya no quedan aes: comprueba que solo quedan Y y Z hasta el blanco.',
      ],
    },
  ],
};
