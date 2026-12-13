// Las máquinas del bloque 4 en un solo sitio: las del deck y las hojas de
// ejercicios de los temas 4.1 y 4.2 (maquinas41.py, maquinas_tanda41.py,
// maquinas42.py y maquinas_tanda42.py del material de clase). Las que son
// solución de un ejercicio de diseño solo las usan los tests, para comprobar
// que el enunciado y la referencia dicen lo mismo. En cada flecha, las
// etiquetas van separadas por «|».

import { AutomataCompacto } from '../../automata/tipos';

// ---------------------------------------------------------------- autómatas de pila (tema 4.1)

/** Deck, diapositivas 9-22 del pptx: {0ⁿ1ⁿ | n ≥ 0}. */
export const AP_01: AutomataCompacto = {
  S: ['0', '1'],
  estados: [
    ['q0', 150, 190, 'i'],
    ['q1', 470, 190],
    ['q2', 310, 360, 'f'],
  ],
  trans: [
    ['q0', '0 ; $ ; a$ | 0 ; a ; aa', 'q0'],
    ['q0', '1 ; a ; ε', 'q1'],
    ['q1', '1 ; a ; ε', 'q1'],
    ['q0', 'ε ; $ ; $', 'q2'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ],
};

/** Deck, diapositiva 10: tantas aes como bes. */
export const AP_AB: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 200, 280, 'i'],
    ['q1', 500, 280, 'f'],
  ],
  trans: [
    ['q0', 'a ; $ ; a$ | a ; a ; aa | a ; b ; ε | b ; $ ; b$ | b ; b ; bb | b ; a ; ε', 'q0'],
    ['q0', 'ε ; $ ; $', 'q1'],
  ],
};

/** Deck, actividad 2: w wᴿ. */
export const AP_WWR: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 150, 280, 'i'],
    ['q1', 430, 280],
    ['q2', 700, 280, 'f'],
  ],
  trans: [
    ['q0', 'a ; $ ; a$ | a ; a ; aa | a ; b ; ab | b ; $ ; b$ | b ; a ; ba | b ; b ; bb', 'q0'],
    ['q0', 'ε ; a ; a | ε ; b ; b | ε ; $ ; $', 'q1'],
    ['q1', 'a ; a ; ε | b ; b ; ε', 'q1'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ],
};

/** Hoja, ejercicio 1: aⁿb²ⁿ. */
export const AP_T1: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 150, 200, 'i'],
    ['q1', 480, 200],
    ['q2', 315, 360, 'f'],
  ],
  trans: [
    ['q0', 'a ; $ ; XX$ | a ; X ; XXX', 'q0'],
    ['q0', 'b ; X ; ε', 'q1'],
    ['q1', 'b ; X ; ε', 'q1'],
    ['q0', 'ε ; $ ; $', 'q2'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ],
};

/** Hoja, ejercicio 2: aⁿcbⁿ. */
export const AP_T2: AutomataCompacto = {
  S: ['a', 'b', 'c'],
  estados: [
    ['q0', 150, 260, 'i'],
    ['q1', 440, 260],
    ['q2', 720, 260, 'f'],
  ],
  trans: [
    ['q0', 'a ; $ ; a$ | a ; a ; aa', 'q0'],
    ['q0', 'c ; $ ; $ | c ; a ; a', 'q1'],
    ['q1', 'b ; a ; ε', 'q1'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ],
};

/** Hoja, ejercicio 3: paréntesis equilibrados. Solo para los tests. */
export const AP_T3: AutomataCompacto = {
  S: ['(', ')'],
  estados: [
    ['q0', 200, 260, 'i'],
    ['q1', 480, 260, 'f'],
  ],
  trans: [
    ['q0', '( ; $ ; ($ | ( ; ( ; (( | ) ; ( ; ε', 'q0'],
    ['q0', 'ε ; $ ; $', 'q1'],
  ],
};

/** Hoja, ejercicio 4: aⁿbᵐ con n ≥ m. */
export const AP_T4: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 150, 200, 'i'],
    ['q1', 480, 200],
    ['q2', 315, 360, 'f'],
  ],
  trans: [
    ['q0', 'a ; $ ; a$ | a ; a ; aa', 'q0'],
    ['q0', 'b ; a ; ε | ε ; a ; a', 'q1'],
    ['q0', 'ε ; $ ; $', 'q2'],
    ['q1', 'b ; a ; ε | ε ; a ; ε', 'q1'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ],
};

/** Hoja, ejercicio 5: más aes que bes. Solo para los tests. */
export const AP_T5: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 150, 280, 'i'],
    ['q1', 430, 280],
    ['q2', 700, 280, 'f'],
  ],
  trans: [
    ['q0', 'a ; $ ; a$ | a ; a ; aa | a ; b ; ε | b ; $ ; b$ | b ; b ; bb | b ; a ; ε', 'q0'],
    ['q0', 'ε ; a ; ε', 'q1'],
    ['q1', 'ε ; a ; ε', 'q1'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ],
};

/** Hoja, ejercicio 6: aⁱbʲcᵏ con j = i + k. */
export const AP_T6: AutomataCompacto = {
  S: ['a', 'b', 'c'],
  estados: [
    ['q0', 100, 160, 'i'],
    ['q1', 330, 160],
    ['q2', 560, 160],
    ['q3', 790, 160],
    ['q4', 450, 380, 'f'],
  ],
  trans: [
    ['q0', 'a ; $ ; X$ | a ; X ; XX', 'q0'],
    ['q0', 'b ; X ; ε', 'q1'],
    ['q0', 'b ; $ ; Y$', 'q2'],
    ['q0', 'ε ; $ ; $', 'q4'],
    ['q1', 'b ; X ; ε', 'q1'],
    ['q1', 'b ; $ ; Y$', 'q2'],
    ['q1', 'ε ; $ ; $', 'q4'],
    ['q2', 'b ; Y ; YY', 'q2'],
    ['q2', 'c ; Y ; ε', 'q3'],
    ['q3', 'c ; Y ; ε', 'q3'],
    ['q3', 'ε ; $ ; $', 'q4'],
  ],
};

/** Hoja, ejercicio 8: el AP de la FNC de aⁿbⁿ (S ::= AB | AC, C ::= SB, A ::= a, B ::= b) con la construcción de clase. */
export const AP_FNC: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 150, 300, 'i'],
    ['q1', 430, 300],
    ['q2', 710, 300, 'f'],
  ],
  trans: [
    ['q0', 'ε ; $ ; S$', 'q1'],
    ['q1', 'ε ; S ; AB | ε ; S ; AC | ε ; C ; SB | ε ; A ; a | ε ; B ; b | a ; a ; ε | b ; b ; ε', 'q1'],
    ['q1', 'ε ; $ ; $', 'q2'],
  ],
};

/** Hoja, ejercicio 10: aⁱbʲcᵏ con i = j o j = k. */
export const AP_T10: AutomataCompacto = {
  S: ['a', 'b', 'c'],
  estados: [
    ['q0', 80, 230, 'i'],
    ['p0', 260, 100],
    ['p1', 470, 100],
    ['p2', 680, 100],
    ['r0', 260, 360],
    ['r1', 470, 360],
    ['r2', 680, 360],
    ['qf', 840, 230, 'f'],
  ],
  trans: [
    ['q0', 'ε ; $ ; $', 'p0'],
    ['q0', 'ε ; $ ; $', 'r0'],
    ['p0', 'a ; $ ; X$ | a ; X ; XX', 'p0'],
    ['p0', 'ε ; $ ; $ | ε ; X ; X', 'p1'],
    ['p1', 'b ; X ; ε', 'p1'],
    ['p1', 'ε ; $ ; $', 'p2'],
    ['p2', 'c ; $ ; $', 'p2'],
    ['p2', 'ε ; $ ; $', 'qf'],
    ['r0', 'a ; $ ; $', 'r0'],
    ['r0', 'ε ; $ ; $', 'r1'],
    ['r1', 'b ; $ ; X$ | b ; X ; XX', 'r1'],
    ['r1', 'ε ; $ ; $ | ε ; X ; X', 'r2'],
    ['r2', 'c ; X ; ε', 'r2'],
    ['r2', 'ε ; $ ; $', 'qf'],
  ],
};

// ---------------------------------------------------------------- máquinas de Turing (tema 4.2)

/** Deck, diapositivas 9-21: escribe al final el bit de paridad de los unos. */
export const MT_PARIDAD: AutomataCompacto = {
  S: ['0', '1'],
  estados: [
    ['q0', 170, 200, 'i'],
    ['q1', 490, 200],
    ['qF', 330, 370, 'f'],
  ],
  trans: [
    ['q0', '0;0,D', 'q0'],
    ['q0', '1;1,D', 'q1'],
    ['q1', '1;1,D', 'q0'],
    ['q1', '0;0,D', 'q1'],
    ['q0', 'B;0,P', 'qF'],
    ['q1', 'B;1,P', 'qF'],
  ],
};

/** Deck, diapositiva 26: reconoce aⁿbⁿ con n > 0 (marca cada a con 1 y cada b con 2). */
export const MT_AB: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 100, 170, 'i'],
    ['q1', 320, 170],
    ['q2', 560, 170],
    ['q3', 790, 170],
    ['q4', 330, 320],
    ['q5', 790, 330, 'f'],
  ],
  trans: [
    ['q0', 'a;1,D', 'q1'],
    ['q1', 'a;a,D | 2;2,D', 'q1'],
    ['q1', 'b;2,I', 'q2'],
    ['q2', '2;2,I', 'q2'],
    ['q2', 'a;a,I', 'q4'],
    ['q4', 'a;a,I', 'q4'],
    ['q4', '1;1,D', 'q0'],
    ['q2', '1;1,D', 'q3'],
    ['q3', '2;2,D', 'q3'],
    ['q3', 'B;B,P', 'q5'],
  ],
};

/** Deck, actividad 2: reconoce a*b*. Solo para los tests. */
export const MT_ASBS: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 170, 200, 'i'],
    ['q1', 490, 200],
    ['qF', 330, 370, 'f'],
  ],
  trans: [
    ['q0', 'a;a,D', 'q0'],
    ['q0', 'b;b,D', 'q1'],
    ['q1', 'b;b,D', 'q1'],
    ['q0', 'B;B,P', 'qF'],
    ['q1', 'B;B,P', 'qF'],
  ],
};

/** Hoja, ejercicio 1: el complemento (cambia 0 por 1 y 1 por 0). */
export const MT_T1: AutomataCompacto = {
  S: ['0', '1'],
  estados: [
    ['q0', 220, 260, 'i'],
    ['qF', 520, 260, 'f'],
  ],
  trans: [
    ['q0', '0;1,D | 1;0,D', 'q0'],
    ['q0', 'B;B,P', 'qF'],
  ],
};

/** Hoja, ejercicio 1 (c): la misma sin parada, con B;B,I en q₀. */
export const MT_T1B: AutomataCompacto = {
  S: ['0', '1'],
  estados: [
    ['q0', 220, 260, 'i'],
    ['qF', 520, 260, 'f'],
  ],
  trans: [['q0', '0;1,D | 1;0,D | B;B,I', 'q0']],
};

/** Hoja, ejercicio 2: sustituye cada dígito por 0. */
export const MT_T2: AutomataCompacto = {
  S: ['0', '1', '2'],
  estados: [
    ['q0', 220, 260, 'i'],
    ['qF', 520, 260, 'f'],
  ],
  trans: [
    ['q0', '0;0,D | 1;0,D | 2;0,D', 'q0'],
    ['q0', 'B;B,P', 'qF'],
  ],
};

/** Hoja, ejercicio 3: suma 1 en binario. Solo para los tests. */
export const MT_T3: AutomataCompacto = {
  S: ['0', '1'],
  estados: [
    ['q0', 170, 200, 'i'],
    ['q1', 490, 200],
    ['qF', 330, 370, 'f'],
  ],
  trans: [
    ['q0', '0;0,D | 1;1,D', 'q0'],
    ['q0', 'B;B,I', 'q1'],
    ['q1', '1;0,I', 'q1'],
    ['q1', '0;1,P | B;1,P', 'qF'],
  ],
};

/** Hoja, ejercicio 4: suma en unario. */
export const MT_T4: AutomataCompacto = {
  S: ['1', '+'],
  estados: [
    ['q0', 170, 200, 'i'],
    ['q1', 490, 200],
    ['qF', 330, 370, 'f'],
  ],
  trans: [
    ['q0', '1;1,D | +;1,D', 'q0'],
    ['q0', 'B;B,I', 'q1'],
    ['q1', '1;B,P', 'qF'],
  ],
};

/** Hoja, ejercicio 5: reconoce (ab)*. */
export const MT_T5: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 200, 200, 'i'],
    ['q1', 500, 200],
    ['qF', 200, 380, 'f'],
  ],
  trans: [
    ['q0', 'a;a,D', 'q1'],
    ['q1', 'b;b,D', 'q0'],
    ['q0', 'B;B,P', 'qF'],
  ],
};

/** Hoja, ejercicio 6: la del 5 con un estado qE que no se para nunca. */
export const MT_T6: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 200, 140, 'i'],
    ['q1', 520, 140],
    ['qF', 200, 310, 'f'],
    ['qE', 520, 290],
  ],
  trans: [
    ['q0', 'a;a,D', 'q1'],
    ['q1', 'b;b,D', 'q0'],
    ['q0', 'B;B,P', 'qF'],
    ['q0', 'b;b,D', 'qE'],
    ['q1', 'a;a,D | B;B,D', 'qE'],
    ['qE', 'a;a,D | b;b,D | B;B,D', 'qE'],
  ],
};

/** Hoja, ejercicio 8: palíndromos sobre {a, b}. */
export const MT_T8: AutomataCompacto = {
  S: ['a', 'b'],
  estados: [
    ['q0', 100, 230, 'i'],
    ['q1', 310, 100],
    ['q2', 310, 360],
    ['q3', 560, 100],
    ['q4', 560, 360],
    ['q5', 800, 230],
    ['qF', 100, 400, 'f'],
  ],
  trans: [
    ['q0', 'a;B,D', 'q1'],
    ['q0', 'b;B,D', 'q2'],
    ['q0', 'B;B,P', 'qF'],
    ['q1', 'a;a,D | b;b,D', 'q1'],
    ['q1', 'B;B,I', 'q3'],
    ['q2', 'a;a,D | b;b,D', 'q2'],
    ['q2', 'B;B,I', 'q4'],
    ['q3', 'a;B,I', 'q5'],
    ['q3', 'B;B,P', 'qF'],
    ['q4', 'b;B,I', 'q5'],
    ['q4', 'B;B,P', 'qF'],
    ['q5', 'a;a,I | b;b,I', 'q5'],
    ['q5', 'B;B,D', 'q0'],
  ],
};

/** Hoja, ejercicio 10: aⁿbⁿcⁿ con n > 0. */
export const MT_T10: AutomataCompacto = {
  S: ['a', 'b', 'c'],
  estados: [
    ['q0', 100, 170, 'i'],
    ['q1', 320, 170],
    ['q2', 560, 170],
    ['q3', 440, 370],
    ['q4', 100, 370],
    ['qF', 300, 420, 'f'],
  ],
  trans: [
    ['q0', 'a;X,D', 'q1'],
    ['q0', 'Y;Y,D', 'q4'],
    ['q1', 'a;a,D | Y;Y,D', 'q1'],
    ['q1', 'b;Y,D', 'q2'],
    ['q2', 'b;b,D | Z;Z,D', 'q2'],
    ['q2', 'c;Z,I', 'q3'],
    ['q3', 'a;a,I | b;b,I | Y;Y,I | Z;Z,I', 'q3'],
    ['q3', 'X;X,D', 'q0'],
    ['q4', 'Y;Y,D | Z;Z,D', 'q4'],
    ['q4', 'B;B,P', 'qF'],
  ],
};
