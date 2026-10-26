import { describe, expect, it } from 'vitest';
import { tema22 } from '../ejercicios/bloque2/tema22';
import { EjAFNaAFD, EjPreguntas } from '../ejercicios/tipos';
import { corregir } from '../vistas/tipos/Preguntas';
import { afdDeER, afdDeLenguaje, compilarER } from './lenguaje';
import { aAFD, aceptaAFD, desdeCompacto, estadosMinimo } from './nucleo';

function todas(S: string[], max: number): string[] {
  const res = [''];
  let capa = [''];
  for (let n = 1; n <= max; n++) {
    capa = capa.flatMap((w) => S.map((s) => w + s));
    res.push(...capa);
  }
  return res;
}

const ej = (id: string) => tema22.ejercicios.find((e) => e.id === id)!;
const preguntas = (id: string) => (ej(id) as EjPreguntas).preguntas;
const cuenta = (w: string, c: string) => [...w].filter((x) => x === c).length;

// Lo que tiene que reconocer cada pregunta de escribir la expresión.
const PRED: Record<string, (w: string) => boolean> = {
  '2.2-03:0': (w) => /^(ab)+$/.test(w),
  '2.2-07:2': () => true,
  '2.2-10:0': (w) => /^a*b$/.test(w),
  '2.2-10:1': () => true,
  '2.2-10:2': (w) => /^(ab)*ba$/.test(w),
  '2.2-10:3': (w) => /^[ab]*c$/.test(w),
  '2.2-11:0': (w) => cuenta(w, 'a') % 2 === 1,
  '2.2-11:1': (w) => cuenta(w, 'a') % 2 === 0,
  '2.2-12:0': (w) => w.endsWith('ab'),
  '2.2-12:1': (w) => w.endsWith('ab'),
  '2.2-13:0': (w) => cuenta(w, 'b') % 3 === 0,
  '2.2-14:1': (w) => /^a.*b$/.test(w),
  '2.2-15:1': (w) => aceptaAFD(afdDeER('(a(aa)*b)*aa*', ['a', 'b']), [...w]),
  '2.2-16:0': (w) => aceptaAFD(aAFD(desdeCompacto((ej('2.2-16') as EjPreguntas).dado!)), [...w]),
  '2.2-17:0': (w) => w.endsWith('0') && !w.includes('00'),
  '2.2-18:0': (w) => w.endsWith('10'),
  '2.2-19:0': (w) => w.length >= 2 && w[w.length - 2] === '1',
};

describe('datos del tema 2.2', () => {
  for (const e of tema22.ejercicios.filter((x): x is EjPreguntas => x.tipo === 'preguntas'))
    e.preguntas.forEach((p, i) => {
      const S = p.alfabeto ?? e.alfabeto;
      if (p.k === 'er')
        it(`${e.id}:${i} lenguaje de referencia`, () => {
          const pred = PRED[`${e.id}:${i}`];
          expect(pred).toBeDefined();
          const m = afdDeLenguaje(p.lenguaje, S);
          for (const w of todas(S, S.length > 2 ? 6 : 9)) expect(aceptaAFD(m, [...w])).toBe(pred(w));
        });
      // Los Aᵢ escritos como conjunto tienen que coincidir con el autómata dado.
      if (p.k === 'conjunto' && e.dado && p.texto)
        it(`${e.id}:${i} ${p.texto} sale del autómata`, () => {
          const nombre = p.texto!.replace(/^A/, '').replace(' = L(M)', '').replace('_', '');
          const n = nombre.replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 0x2080));
          const q = e.dado!.estados.some(([x]) => x === n) ? n : `q${n}`;
          const dado = { ...e.dado!, estados: e.dado!.estados.map(([n, x, y, b = '']) => [n, x, y, (n === q ? 'i' : '') + b.replace('i', '')] as [string, number, number, string]) };
          expect(dado.estados.some(([n]) => n === q)).toBe(true);
          const m = aAFD(desdeCompacto(dado));
          const aceptadas = todas(S, 6).filter((w) => aceptaAFD(m, [...w]));
          expect(aceptadas.sort()).toEqual([...p.valor].sort());
        });
    });

  it('las soluciones del material se aceptan', () => {
    const ok = (id: string, i: number, r: string) => {
      const p = preguntas(id)[i];
      expect(corregir(p, p.alfabeto ?? (ej(id) as EjPreguntas).alfabeto, r).ok).toBe(true);
    };
    ok('2.2-07', 2, '(0|1)*');
    ok('2.2-10', 3, '(a+b)*c');
    ok('2.2-11', 0, 'b*a(b+ab*a)*');
    ok('2.2-11', 1, '(b+ab*a)*');
    ok('2.2-12', 0, 'b*aa*b(aa*b+bb*aa*b)*');
    ok('2.2-12', 1, '(b+aa*b(aa*b)*b)*aa*b(aa*b)*');
    ok('2.2-12', 0, '(a|b)*ab');
    ok('2.2-14', 1, 'a(a+bb*a)*bb*');
    ok('2.2-15', 1, '(a(aa)*b)*(a(aa)*+a(aa)*a)');
    ok('2.2-17', 0, '(1+01)*0');
    ok('2.2-18', 0, '0*1(1+00*1)*0');
  });

  it('las expresiones se leen', () => {
    for (const e of tema22.ejercicios.filter((x): x is EjPreguntas => x.tipo === 'preguntas'))
      for (const p of e.preguntas) if (p.k === 'er' && 'er' in p.lenguaje) expect(compilarER(p.lenguaje.er, p.alfabeto ?? e.alfabeto).ok).toBe(true);
  });

  it('los AFN dados reconocen su expresión y su mínimo tiene 3 estados', () => {
    const casos: [string, string][] = [
      ['2.2-04', '(1|01)*0'],
      ['2.2-05', '(a|b)*ab'],
    ];
    for (const [id, er] of casos) {
      const e = ej(id) as EjAFNaAFD;
      const m = aAFD(desdeCompacto(e.dado));
      const r = afdDeER(er, e.dado.S);
      for (const w of todas(e.dado.S, 9)) expect(aceptaAFD(m, [...w])).toBe(aceptaAFD(r, [...w]));
      expect(estadosMinimo(m)).toBe(3);
    }
  });
});
