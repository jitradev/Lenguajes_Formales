import { describe, expect, it } from 'vitest';
import * as M from '../ejercicios/bloque4/maquinas';
import { G } from './gramatica';
import { lenguajeHasta } from './gramatica';
import { todasHasta } from './lenguaje';
import {
  AP,
  apDeGramatica,
  buscarAP,
  comprobarComputacion,
  conflictoAP,
  correrMT,
  desdeCompactoMaquina,
  leerAP,
  leerMT,
  lenguajeAP,
  MT,
  normalizarEtiqueta,
  parsearComputacion,
  parsearEtiquetaAP,
  parsearEtiquetaMT,
  recorta,
  verCinta,
} from './maquinas';
import { AutomataCompacto } from './tipos';

const ap = (c: AutomataCompacto): AP => {
  const r = leerAP(desdeCompactoMaquina(c));
  if (!r.ok) throw new Error(r.error);
  return r.valor;
};
const mt = (c: AutomataCompacto): MT => {
  const r = leerMT(desdeCompactoMaquina(c));
  if (!r.ok) throw new Error(r.error);
  return r.valor;
};
const cuenta = (w: string, c: string) => [...w].filter((x) => x === c).length;
const forma = (re: RegExp) => (w: string) => re.test(w);

/** Comprueba que el AP acepta justo las palabras de longitud ≤ n que cumplen pred. */
function mismoLenguajeAP(c: AutomataCompacto, pred: (w: string) => boolean, n: number) {
  const m = ap(c);
  expect(lenguajeAP(m, n)).toEqual(todasHasta(m.S, n).filter(pred));
}

describe('etiquetas', () => {
  it('lee las de AP con o sin espacios y con ε', () => {
    expect(parsearEtiquetaAP('a ; $ ; XX$')).toEqual({ lee: 'a', cima: '$', apila: 'XX$' });
    expect(parsearEtiquetaAP('ε;a;ε')).toEqual({ lee: '', cima: 'a', apila: '' });
    expect(parsearEtiquetaAP('a;$')).toHaveProperty('error');
    expect(parsearEtiquetaAP('ab ; $ ; $')).toHaveProperty('error');
    expect(parsearEtiquetaAP('a ; ε ; $')).toHaveProperty('error');
    expect(normalizarEtiqueta('ap', 'a;X;ε')).toEqual({ texto: 'a ; X ; ε' });
  });
  it('lee las de MT', () => {
    expect(parsearEtiquetaMT('a;X,D')).toEqual({ lee: 'a', escribe: 'X', mueve: 'D' });
    expect(parsearEtiquetaMT(' B ; B , p ')).toEqual({ lee: 'B', escribe: 'B', mueve: 'P' });
    expect(parsearEtiquetaMT('a;X,R')).toHaveProperty('error');
    expect(parsearEtiquetaMT('a,X;D')).toHaveProperty('error');
  });
  it('rechaza una MT no determinista y un AP con símbolos fuera de Σ', () => {
    const malo = desdeCompactoMaquina({ S: ['a'], estados: [['q0', 0, 0, 'i']], trans: [['q0', 'a;a,D | a;b,D', 'q0']] });
    expect(leerMT(malo).ok).toBe(false);
    const fuera = desdeCompactoMaquina({ S: ['a'], estados: [['q0', 0, 0, 'i']], trans: [['q0', 'c ; $ ; $', 'q0']] });
    expect(leerAP(fuera).ok).toBe(false);
  });
});

describe('autómatas de pila del tema 4.1', () => {
  it('deck: 0ⁿ1ⁿ, tantas aes como bes y w wᴿ', () => {
    mismoLenguajeAP(M.AP_01, forma(/^(0*)(1*)$/), 0);
    mismoLenguajeAP(M.AP_01, (w) => /^0*1*$/.test(w) && cuenta(w, '0') === cuenta(w, '1'), 9);
    mismoLenguajeAP(M.AP_AB, (w) => cuenta(w, 'a') === cuenta(w, 'b'), 8);
    mismoLenguajeAP(M.AP_WWR, (w) => w === [...w].reverse().join('') && w.length % 2 === 0, 8);
  });
  it('hoja: los diez lenguajes', () => {
    mismoLenguajeAP(M.AP_T1, (w) => /^a*b*$/.test(w) && cuenta(w, 'b') === 2 * cuenta(w, 'a'), 9);
    mismoLenguajeAP(M.AP_T2, (w) => /^a*cb*$/.test(w) && cuenta(w, 'a') === cuenta(w, 'b'), 7);
    const equilibrados = (w: string) => {
      let n = 0;
      for (const c of w) if ((n += c === '(' ? 1 : -1) < 0) return false;
      return n === 0;
    };
    mismoLenguajeAP(M.AP_T3, equilibrados, 8);
    mismoLenguajeAP(M.AP_T4, (w) => /^a*b*$/.test(w) && cuenta(w, 'a') >= cuenta(w, 'b'), 9);
    mismoLenguajeAP(M.AP_T5, (w) => cuenta(w, 'a') > cuenta(w, 'b'), 8);
    mismoLenguajeAP(M.AP_T6, (w) => /^a*b*c*$/.test(w) && cuenta(w, 'b') === cuenta(w, 'a') + cuenta(w, 'c'), 7);
    mismoLenguajeAP(M.AP_T10, (w) => /^a*b*c*$/.test(w) && (cuenta(w, 'a') === cuenta(w, 'b') || cuenta(w, 'b') === cuenta(w, 'c')), 6);
  });
  it('determinismo como en las soluciones', () => {
    expect(conflictoAP(ap(M.AP_01))).not.toBeNull();
    expect(conflictoAP(ap(M.AP_T1))).not.toBeNull();
    expect(conflictoAP(ap(M.AP_T2))).toBeNull();
    expect(conflictoAP(ap(M.AP_T3))).not.toBeNull();
  });
  it('de gramática a AP: tres estados y el mismo lenguaje', () => {
    for (const t of ['S ::= aSb | A; A ::= cA | c', 'S ::= AB | AC; C ::= SB; A ::= a; B ::= b', 'S ::= aSa | bSb | c']) {
      const g = G(t);
      const r = apDeGramatica(g);
      if (!r.ok) throw new Error(r.error);
      expect(r.valor.estados).toHaveLength(3);
      const m = leerAP(r.valor);
      if (!m.ok) throw new Error(m.error);
      expect(lenguajeAP(m.valor, 6)).toEqual(lenguajeHasta(g, 6).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)));
    }
    // (c) del ejercicio 7: acb se acepta en 8 movimientos
    const r = apDeGramatica(G('S ::= aSb | A; A ::= cA | c'));
    if (!r.ok) throw new Error();
    const m = leerAP(r.valor);
    if (!m.ok) throw new Error();
    expect(buscarAP(m.valor, 'acb').camino.length - 1).toBe(8);
  });
  it('la computación que más avanza explica el rechazo', () => {
    const b = buscarAP(ap(M.AP_T1), 'aabbb');
    expect(b.acepta).toBe(false);
    const ult = b.camino[b.camino.length - 1].conf;
    expect(ult).toEqual({ q: 'q1', resto: '', pila: 'X$' });
  });
  it('corrige computaciones escritas a mano', () => {
    const m = ap(M.AP_AB);
    const bien = parsearComputacion('(q0, abba, $)\n(q0, bba, a$)\n(q0, ba, $)\n(q0, a, b$)\n(q0, ε, $)\n(q1, ε, $)');
    if ('error' in bien) throw new Error(bien.error);
    expect(comprobarComputacion(m, 'abba', bien.confs)).toEqual({ ok: true });
    const salto = parsearComputacion('q0 abba $\nq0 ba $\nq0 a b$\nq0 ε $\nq1 ε $');
    if ('error' in salto) throw new Error(salto.error);
    expect(comprobarComputacion(m, 'abba', salto.confs)).toMatchObject({ ok: false, linea: 2 });
    const corta = parsearComputacion('q0, abba, $\nq0, bba, a$');
    if ('error' in corta) throw new Error();
    expect(comprobarComputacion(m, 'abba', corta.confs)).toMatchObject({ ok: false, linea: 2 });
  });
});

describe('máquinas de Turing del tema 4.2', () => {
  const salida = (c: AutomataCompacto, w: string) => {
    const e = correrMT(mt(c), w);
    return { para: e.para, acepta: e.acepta, cinta: recorta(e.cinta), q: mt(c).nombres.get(e.q) };
  };
  it('deck: paridad, aⁿbⁿ y a*b*', () => {
    expect(salida(M.MT_PARIDAD, '1101').cinta).toBe('11011');
    expect(salida(M.MT_PARIDAD, '').cinta).toBe('0');
    expect(salida(M.MT_AB, 'aab')).toMatchObject({ para: true, acepta: false, q: 'q1', cinta: '112' });
    expect(salida(M.MT_AB, 'abb')).toMatchObject({ q: 'q3', cinta: '12b' });
    expect(salida(M.MT_AB, 'ba')).toMatchObject({ q: 'q0', cinta: 'ba' });
    for (const w of todasHasta(['a', 'b'], 10)) {
      const r = correrMT(mt(M.MT_AB), w);
      expect(r.para).toBe(true);
      expect(r.acepta).toBe(/^(a+)(b+)$/.test(w) && cuenta(w, 'a') === cuenta(w, 'b'));
    }
    for (const w of todasHasta(['a', 'b'], 8)) expect(correrMT(mt(M.MT_ASBS), w).acepta).toBe(/^a*b*$/.test(w));
  });
  it('hoja: transductores', () => {
    expect(salida(M.MT_T1, '0110').cinta).toBe('1001');
    expect(correrMT(mt(M.MT_T1), '0110').pasos).toBe(5);
    expect(correrMT(mt(M.MT_T1B), '01').para).toBe(false);
    expect(salida(M.MT_T2, '1201').cinta).toBe('0000');
    for (let n = 0; n < 256; n++) expect(salida(M.MT_T3, n.toString(2)).cinta).toBe((n + 1).toString(2));
    expect(correrMT(mt(M.MT_T3), '1011').pasos).toBe(8);
    expect(salida(M.MT_T4, '11+111').cinta).toBe('11111');
    expect(salida(M.MT_T4, '+').cinta).toBe('');
  });
  it('hoja: reconocedores', () => {
    for (const w of todasHasta(['a', 'b'], 9)) {
      const r5 = correrMT(mt(M.MT_T5), w);
      expect(r5.para && r5.acepta === /^(ab)*$/.test(w)).toBe(true);
      const r6 = correrMT(mt(M.MT_T6), w);
      expect(r6.acepta).toBe(/^(ab)*$/.test(w));
      expect(r6.para).toBe(/^(ab)*$/.test(w));
      const r8 = correrMT(mt(M.MT_T8), w);
      expect(r8.para && r8.acepta === (w === [...w].reverse().join(''))).toBe(true);
    }
    expect(correrMT(mt(M.MT_T8), 'abba').pasos).toBe(15);
    for (const w of todasHasta(['a', 'b', 'c'], 7)) {
      const r = correrMT(mt(M.MT_T10), w);
      const n = cuenta(w, 'a');
      expect(r.para && r.acepta === (n > 0 && w === 'a'.repeat(n) + 'b'.repeat(n) + 'c'.repeat(n))).toBe(true);
    }
  });
  it('escribe la cinta con el cabezal entre corchetes', () => {
    const e = correrMT(mt(M.MT_T1), '01', 2000, true);
    expect(e.historia.map((f) => verCinta(f.cinta, f.h))).toEqual(['[0] 1', '1 [1]', '1 0 [B]', '1 0 [B]']);
  });
});
