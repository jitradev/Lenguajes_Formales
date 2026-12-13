// Corrección de los ejercicios de diseño del bloque 4. No hay un algoritmo que
// decida si dos AP o dos MT aceptan lo mismo, así que, como en las soluciones
// de clase («comprobado hasta longitud n»), se prueban todas las palabras
// hasta una longitud.

import { lenguajeHasta, parsearGramatica } from '../../automata/gramatica';
import { todasHasta } from '../../automata/lenguaje';
import { buscarAP, correrMT, leerAP, leerMT, nombreDe, recorta } from '../../automata/maquinas';
import { Automata, EPS } from '../../automata/tipos';
import type { LineaInforme } from '../../editor/Herramientas';
import { EjMaquina } from '../../ejercicios/tipos';

const MAX_PASOS = 3000;
const v = (w: string) => `«${w || EPS}»`;

export const hastaDe = (ej: EjMaquina) => ej.hasta ?? (ej.maquina === 'ap' ? 6 : 7);

/** El lenguaje de referencia como predicado (la gramática se expande una vez). */
export function referencia(ej: EjMaquina): (w: string) => boolean {
  if (ej.lenguaje) return ej.lenguaje;
  if (ej.gramatica) {
    const L = new Set(lenguajeHasta(parsearGramatica(ej.gramatica), hastaDe(ej)));
    return (w) => L.has(w);
  }
  if (ej.salida) return (w) => ej.salida!(w) !== null;
  throw new Error(`El ejercicio ${ej.id} no dice qué lenguaje hay que aceptar.`);
}

export function comprobarMaquina(a: Automata, ej: EjMaquina, enL = referencia(ej)): { lineas: LineaInforme[]; resuelto: boolean } {
  const mal = (titulo: string, detalle?: string) => ({ lineas: [{ nivel: 'mal' as const, titulo, detalle }], resuelto: false });
  if (!a.estados.length) return mal('Todavía no hay ningún estado dibujado.');
  const n = hastaDe(ej);
  const palabras = todasHasta(ej.alfabeto, n);
  const lineas: LineaInforme[] = [];

  if (ej.maquina === 'ap') {
    const r = leerAP(a);
    if (!r.ok) return mal('El autómata no se puede leer.', r.error);
    let sobra: string | null = null;
    let falta: string | null = null;
    let cortada = false;
    for (const w of palabras) {
      const b = buscarAP(r.valor, w, 2 * n + 8, 20000);
      if (b.cortada && !b.acepta) cortada = true;
      const l = enL(w);
      if (b.acepta && !l && sobra === null) sobra = w;
      if (!b.acepta && l && falta === null) falta = w;
      if (sobra !== null && falta !== null) break;
    }
    if (sobra !== null) lineas.push({ nivel: 'mal', titulo: 'Acepta palabras que no debería.', detalle: `Por ejemplo, ${v(sobra)}, que no está en el lenguaje. Pruébala arriba para ver la computación que la acepta.` });
    if (falta !== null)
      lineas.push({
        nivel: 'mal',
        titulo: 'Se deja palabras del lenguaje.',
        detalle: `Por ejemplo, ${v(falta)}, que está en el lenguaje y no la acepta.${cortada ? ' Ojo: hay computaciones en las que la pila crece sin parar.' : ''}`,
      });
  } else {
    const r = leerMT(a);
    if (!r.ok) return mal('La máquina no se puede leer.', r.error);
    const mt = r.valor;
    for (const w of palabras) {
      const e = correrMT(mt, w, MAX_PASOS);
      if (ej.salida) {
        const esperada = ej.salida(w);
        if (esperada === null) continue;
        if (!e.para) return mal(`Con ${v(w)} no se para.`, `Un transductor tiene que pararse con todas las entradas bien formadas (se ha cortado a los ${MAX_PASOS} pasos).`);
        if (!e.acepta) return mal(`Con ${v(w)} se para en ${nombreDe(mt, e.q)}, que no es final.`, 'Con una entrada bien formada, un transductor acaba en un estado final.');
        const dada = recorta(e.cinta);
        if (dada !== esperada) return mal(`Con ${v(w)} deja ${v(dada)} en la cinta y tendría que dejar ${v(esperada)}.`, 'Pruébala arriba y sigue la traza paso a paso.');
        continue;
      }
      const l = enL(w);
      if (!e.para && (ej.reconocer || l))
        return mal(
          `Con ${v(w)} no se para.`,
          ej.reconocer ? `Para reconocer un lenguaje, la máquina tiene que pararse con todas las palabras (se ha cortado a los ${MAX_PASOS} pasos).` : `${v(w)} está en el lenguaje: tiene que pararse en un estado final.`,
        );
      if (e.acepta && !l) return mal('Acepta palabras que no debería.', `Por ejemplo, ${v(w)}: se para en ${nombreDe(mt, e.q)}, que es final, y no está en el lenguaje.`);
      if (!e.acepta && l) return mal('Se deja palabras del lenguaje.', `Por ejemplo, ${v(w)}: se para en ${nombreDe(mt, e.q)}, que no es final, y está en el lenguaje.`);
    }
  }
  if (lineas.length) return { lineas, resuelto: false };
  const prueba = `Comprobado con las ${palabras.length} palabras de longitud ≤ ${n} sobre {${ej.alfabeto.join(', ')}}.`;
  if (ej.maxEstados && a.estados.length > ej.maxEstados)
    return { lineas: [{ nivel: 'mal', titulo: `Funciona, pero tiene que tener como mucho ${ej.maxEstados} estados.`, detalle: prueba }], resuelto: false };
  return {
    lineas: [{ nivel: 'ok', titulo: ej.salida ? 'Correcta: deja en la cinta lo que tiene que dejar.' : ej.reconocer ? 'Correcta: se para siempre y acepta justo el lenguaje.' : 'Correcto: acepta justo el lenguaje.', detalle: prueba }],
    resuelto: true,
  };
}
