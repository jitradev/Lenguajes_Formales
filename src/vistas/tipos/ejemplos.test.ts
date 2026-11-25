import { describe, expect, it } from 'vitest';
import { arboles, comprobarDerivacion, esNT, parsearGramatica } from '../../automata/gramatica';
import { tema31 } from '../../ejercicios/bloque3/tema31';
import { tema32 } from '../../ejercicios/bloque3/tema32';
import { ejemploDerivacion } from './PreguntasGramatica';

// Cada pregunta de derivar o de ambigüedad enseña una derivación ya hecha: tiene
// que ser correcta y no puede dar la respuesta.
describe('derivación de ejemplo', () => {
  for (const ej of [...tema31.ejercicios, ...tema32.ejercicios]) {
    if (ej.tipo !== 'preguntas') continue;
    ej.preguntas.forEach((p, i) => {
      if (p.k !== 'derivacion' && p.k !== 'ambigua') return;
      const texto = p.gramatica ?? ej.gramatica!;
      const pedidas = ej.preguntas.flatMap((q) => ((q.k === 'derivacion' || q.k === 'ambigua') && q.palabra ? [q.palabra] : []));
      it(`${ej.id} pregunta ${i + 1}`, () => {
        const e = ejemploDerivacion(p, texto, pedidas);
        const g = parsearGramatica(e.otra ?? texto);
        const w = e.formas[e.formas.length - 1];
        expect(comprobarDerivacion(g, e.formas, e.izquierda), e.formas.join(' ⇒ ')).toBeNull();
        expect([...w].some(esNT)).toBe(false);
        expect(e.formas.length).toBeGreaterThanOrEqual(3);
        if (!e.otra) {
          expect(pedidas).not.toContain(w);
          if (p.k === 'derivacion' && p.longitud !== undefined) expect(w.length).not.toBe(p.longitud);
          if (p.k === 'ambigua' && e.izquierda) expect(arboles(g, w)).toBe(1);
        }
      });
    });
  }
});
