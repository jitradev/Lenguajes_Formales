import { describe, expect, it } from 'vitest';
import * as M from '../ejercicios/bloque4/maquinas';
import { suma1, tema42 } from '../ejercicios/bloque4/tema42';
import { tema41 } from '../ejercicios/bloque4/tema41';
import { EjMaquina, EjPreguntas } from '../ejercicios/tipos';
import { comprobarMaquina } from '../vistas/maquinas/comprobar';
import { corregir } from '../vistas/tipos/Preguntas';
import { esperadoMT, NO_PARA } from '../vistas/tipos/PreguntasMaquina';
import { G } from './gramatica';
import { AP, apDeGramatica, buscarAP, conflictoAP, correrMT, desdeCompactoMaquina, filasMT, leerAP, leerMT, MT, verConfAP } from './maquinas';
import { Automata, AutomataCompacto } from './tipos';

const EJS = [...tema41.ejercicios, ...tema42.ejercicios];
const ej = <T,>(id: string) => {
  const e = EJS.find((x) => x.id === id);
  if (!e) throw new Error(`No existe ${id}`);
  return e as T;
};
const deG = (t: string): Automata => {
  const r = apDeGramatica(G(t));
  if (!r.ok) throw new Error(r.error);
  return r.valor;
};
const c = (x: AutomataCompacto) => desdeCompactoMaquina(x);
const conTransicion = (x: AutomataCompacto, de: string, et: string, a: string): Automata =>
  desdeCompactoMaquina({ ...x, trans: [...x.trans, [de, et, a]] });

describe('bloque 4: ejercicios de diseño', () => {
  const soluciones: [string, Automata][] = [
    ['4.1-pal', deG('S ::= aSa | bSb | c')],
    ['4.1-t3', c(M.AP_T3)],
    ['4.1-t5', c(M.AP_T5)],
    ['4.2-asbs', c(M.MT_ASBS)],
    ['4.2-t3', c(M.MT_T3)],
    ['4.2-t7', conTransicion(M.MT_AB, 'q0', 'B;B,P', 'q5')],
  ];
  it.each(soluciones)('la solución de clase de %s se da por buena', (id, a) => {
    const e = ej<EjMaquina>(id);
    const r = comprobarMaquina({ ...a, alfabeto: e.alfabeto }, e);
    expect(r.lineas[0].titulo).toMatch(/^Correct/);
    expect(r.resuelto).toBe(true);
  });
  it('todos los ejercicios de diseño tienen solución comprobada', () => {
    const conSol = new Set(soluciones.map(([id]) => id));
    expect(EJS.filter((e) => e.tipo === 'maquina').map((e) => e.id).filter((id) => !conSol.has(id))).toEqual([]);
  });

  it('rechaza las soluciones típicas mal', () => {
    const no = (id: string, a: Automata) => expect(comprobarMaquina(a, ej<EjMaquina>(id)).resuelto).toBe(false);
    no('4.1-t5', c(M.AP_AB)); // sin modificar: tantas aes como bes
    no('4.1-t5', conTransicion(M.AP_T5, 'q0', 'ε ; $ ; $', 'q2')); // deja el ε ; $ ; $ de q₀
    no('4.1-t3', conTransicion(M.AP_T3, 'q0', ') ; $ ; $', 'q0')); // ignora los ) sin pareja: acepta )(
    no('4.1-t3', c(M.AP_AB)); // acepta )(
    no('4.1-pal', deG('S ::= aSa | bSb')); // se olvida de c
    no('4.2-asbs', c(M.MT_T5));
    no('4.2-t7', c(M.MT_AB)); // sin la transición nueva
    no('4.2-t7', conTransicion(M.MT_AB, 'q1', 'B;B,P', 'q5')); // acepta aab
    no('4.2-t3', c(M.MT_T1)); // otro transductor
  });

  it('exige los tres estados de la construcción y avisa del error al leer', () => {
    const e = ej<EjMaquina>('4.1-t3');
    const sinFlechas = comprobarMaquina(desdeCompactoMaquina({ S: ['(', ')'], estados: [['q0', 0, 0]], trans: [] }), e);
    expect(sinFlechas.lineas[0].titulo).toMatch(/no se puede leer/);
    const cuatro = c({
      S: ['a', 'b', 'c'],
      estados: [['q0', 0, 0, 'i'], ['q1', 0, 0], ['q2', 0, 0, 'f'], ['q3', 0, 0]],
      trans: deG('S ::= aSa | bSb | c').transiciones.map((t) => [t.de, t.simbolos.join(' | '), t.a] as [string, string, string]),
    });
    expect(comprobarMaquina(cuatro, ej<EjMaquina>('4.1-pal')).resuelto).toBe(false);
  });

  it('suma1 conserva los ceros de la izquierda, como la MT', () => {
    expect(suma1('1011')).toBe('1100');
    expect(suma1('111')).toBe('1000');
    expect(suma1('0011')).toBe('0100');
    expect(suma1('')).toBeNull();
  });
});

describe('bloque 4: preguntas', () => {
  const preguntas = EJS.filter((e): e is EjPreguntas => e.tipo === 'preguntas');
  const maquinaDe = (e: EjPreguntas): AP | MT => {
    const a = desdeCompactoMaquina(e.maquina!.dado);
    const r = e.maquina!.tipo === 'ap' ? leerAP(a) : leerMT(a);
    if (!r.ok) throw new Error(`${e.id}: ${r.error}`);
    return r.valor;
  };

  it('las máquinas de los enunciados se leen', () => {
    for (const e of preguntas) if (e.maquina) expect(() => maquinaDe(e)).not.toThrow();
  });

  it('las computaciones que pide existen y se corrigen bien', () => {
    for (const e of preguntas)
      for (const p of e.preguntas) {
        if (p.k !== 'computacion') continue;
        const ap = maquinaDe(e) as AP;
        const b = buscarAP(ap, p.palabra);
        expect(b.acepta, `${e.id}: ${p.palabra}`).toBe(true);
        const texto = b.camino.map((x) => verConfAP(ap, x.conf)).join('\n');
        expect(corregir(p, e.alfabeto, texto, undefined, e.maquina).ok).toBe(true);
        // sin el último paso ya no acepta
        const corta = b.camino.slice(0, -1).map((x) => verConfAP(ap, x.conf)).join('\n');
        expect(corregir(p, e.alfabeto, corta, undefined, e.maquina).ok).toBe(false);
      }
  });

  it('las cintas y paradas son las de las soluciones de clase', () => {
    const q = (id: string, i: number) => {
      const e = ej<EjPreguntas>(id);
      const p = e.preguntas[i];
      if (p.k !== 'cinta' && p.k !== 'parada') throw new Error(`${id}:${i} es ${p.k}`);
      return esperadoMT(e.maquina!, p);
    };
    expect(q('4.2-act1', 0)).toBe('11011');
    expect(q('4.2-act1', 2)).toBe('0');
    expect(q('4.2-ab', 0)).toBe('q5');
    expect(q('4.2-ab', 1)).toBe('q1');
    expect(q('4.2-ab', 2)).toBe('112');
    expect(q('4.2-ab', 3)).toBe('q3');
    expect(q('4.2-ab', 4)).toBe('q0');
    expect(q('4.2-t1', 0)).toBe('1001');
    expect(q('4.2-t2', 2)).toBe('0000');
    expect(q('4.2-t6', 0)).toBe(NO_PARA);
  });

  it('corrige cintas y paradas con formatos razonables', () => {
    const e = ej<EjPreguntas>('4.2-ab');
    const ok = (i: number, r: string) => corregir(e.preguntas[i], e.alfabeto, r, undefined, e.maquina).ok;
    expect(ok(1, 'q₁')).toBe(true);
    expect(ok(1, 'Q1')).toBe(true);
    expect(ok(1, 'q2')).toBe(false);
    expect(ok(1, NO_PARA)).toBe(false);
    expect(ok(2, '1 1 2')).toBe(true);
    expect(ok(2, 'B112B')).toBe(true);
    expect(ok(2, '[1]12')).toBe(true);
    expect(ok(2, '1122')).toBe(false);
    const t6 = ej<EjPreguntas>('4.2-t6');
    expect(corregir(t6.preguntas[0], t6.alfabeto, NO_PARA, undefined, t6.maquina).ok).toBe(true);
  });

  it('los números, Γ y el determinismo coinciden con las máquinas', () => {
    const resp = (id: string, i: number) => {
      const p = ej<EjPreguntas>(id).preguntas[i];
      return 'valor' in p ? p.valor : null;
    };
    const ap = (id: string) => maquinaDe(ej<EjPreguntas>(id)) as AP;
    const mt = (id: string) => maquinaDe(ej<EjPreguntas>(id)) as MT;
    expect(resp('4.1-act1', 4)).toBe(conflictoAP(ap('4.1-act1')) === null);
    expect(resp('4.1-t1', 3)).toBe(conflictoAP(ap('4.1-t1')) === null);
    expect(resp('4.1-t2', 3)).toBe(conflictoAP(ap('4.1-t2')) === null);
    expect(resp('4.1-t7', 2)).toBe(conflictoAP(ap('4.1-t7')) === null);
    expect(new Set(resp('4.1-t2', 0) as string[])).toEqual(new Set(ap('4.1-t2').G));
    expect(resp('4.1-t2', 1)).toBe(ap('4.1-t2').trans.length);
    expect(resp('4.1-t7', 1)).toBe(buscarAP(ap('4.1-t7'), 'acb').camino.length - 1);
    expect(resp('4.2-act1', 1)).toBe(correrMT(mt('4.2-act1'), '1101').pasos);
    expect(resp('4.2-t1', 1)).toBe(correrMT(mt('4.2-t1'), '0110').pasos);
    expect(resp('4.2-t2', 1)).toBe(filasMT(mt('4.2-t2')).length);
    expect(resp('4.2-t4', 2)).toBe(correrMT(mt('4.2-t4'), '11+1').pasos);
    expect(resp('4.2-t8', 1)).toBe(correrMT(mt('4.2-t8'), 'abba').pasos);
    for (const [id, i, w] of [['4.1-wwr', 2, 'aba'], ['4.1-t4', 2, 'abb'], ['4.1-t4', 3, 'ba'], ['4.1-t6', 2, 'abc'], ['4.1-t6', 3, 'aabbc'], ['4.1-t8', 1, 'aab'], ['4.1-t10', 2, 'abbc']] as const)
      expect(resp(id, i), `${id} ${w}`).toBe(buscarAP(ap(id), w).acepta);
    expect(resp('4.1-wwr', 4)).toBe(conflictoAP(ap('4.1-wwr')) === null);
    // 4.2-t5 (f): con B;B,P de q₁ a qF acepta aba
    const t5f = leerMT(conTransicion(M.MT_T5, 'q1', 'B;B,P', 'qF'));
    if (!t5f.ok) throw new Error();
    expect(correrMT(t5f.valor, 'aba').acepta).toBe(!resp('4.2-t5', 5));
    // 4.2-t10 (d): si q₀ aceptara al ver la primera Y, aceptaría aabbbccc
    const t10d = leerMT(desdeCompactoMaquina({ ...M.MT_T10, trans: M.MT_T10.trans.map(([d, e, a]) => (d === 'q0' && e === 'Y;Y,D' ? [d, 'Y;Y,P', 'qF'] : [d, e, a]) as [string, string, string]) }));
    if (!t10d.ok) throw new Error();
    expect(correrMT(t10d.valor, 'aabbbccc').acepta).toBe(resp('4.2-t10', 5));
    expect(new Set(resp('4.2-t2', 0) as string[])).toEqual(new Set(mt('4.2-t2').G));
    // (c) del ejercicio 1 de la hoja: con B;B,I en q₀ no se para con 01
    expect(correrMT(mt('4.2-t1'), '01').para).toBe(true);
    const sinParada = leerMT(c(M.MT_T1B));
    if (!sinParada.ok) throw new Error();
    expect(correrMT(sinParada.valor, '01').para).toBe(resp('4.2-t1', 3));
  });

  it('los AP de los ejercicios 7 y 8 son los que salen de la construcción', () => {
    const etiquetas8 = (a: Automata) => a.transiciones.flatMap((t) => t.simbolos.map((s) => `${t.de}|${s}|${t.a}`)).sort();
    expect(etiquetas8(desdeCompactoMaquina(ej<EjPreguntas>('4.1-t8').maquina!.dado))).toEqual(etiquetas8(deG('S ::= AB | AC; C ::= SB; A ::= a; B ::= b')));
    const e = ej<EjPreguntas>('4.1-t7');
    const dado = desdeCompactoMaquina(e.maquina!.dado);
    const hecho = deG('S ::= aSb | A; A ::= cA | c');
    const etiquetas = (a: Automata) => a.transiciones.flatMap((t) => t.simbolos.map((s) => `${t.de}|${s}|${t.a}`)).sort();
    expect(etiquetas(dado)).toEqual(etiquetas(hecho));
  });
});
