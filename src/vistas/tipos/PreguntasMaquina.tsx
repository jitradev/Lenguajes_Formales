// Las preguntas del bloque 4 sobre la máquina del ejercicio: la computación
// aceptadora de un AP, cómo queda la cinta de una MT y dónde se para.

import type { ReactNode } from 'react';
import {
  AP,
  BLANCO,
  comprobarComputacion,
  correrMT,
  desdeCompactoMaquina,
  leerAP,
  leerMT,
  MT,
  nombreDe,
  parsearComputacion,
  recorta,
} from '../../automata/maquinas';
import { AutomataCompacto, EPS } from '../../automata/tipos';
import { Rico } from '../../editor/Herramientas';
import { Pregunta } from '../../ejercicios/tipos';
import type { Correccion } from './Preguntas';

export type PreguntaM = Extract<Pregunta, { k: 'computacion' | 'cinta' | 'parada' }>;
export const esPreguntaM = (p: Pregunta): p is PreguntaM => ['computacion', 'cinta', 'parada'].includes(p.k);

export const NO_PARA = 'no se para';
const MAX_PASOS = 5000;

export type MaquinaEj = { tipo: 'ap' | 'mt'; dado: AutomataCompacto };

function leer(m: MaquinaEj): AP | MT {
  const a = desdeCompactoMaquina(m.dado);
  const r = m.tipo === 'ap' ? leerAP(a) : leerMT(a);
  if (!r.ok) throw new Error(`Máquina mal escrita: ${r.error}`);
  return r.valor;
}

/** La cinta escrita por el alumno: sin espacios, corchetes ni blancos en los extremos. */
export function normalizarCinta(t: string): string {
  const x = t.replace(/[\s[\]]/g, '');
  if (x === '' || x === EPS || x === '(vacía)') return '';
  return x.replace(new RegExp(`^${BLANCO}+|${BLANCO}+$`, 'g'), '');
}

/** La respuesta correcta de una pregunta de cinta o de parada (también la usan los tests). */
export function esperadoMT(m: MaquinaEj, p: PreguntaM): string {
  const mt = leer(m) as MT;
  const e = correrMT(mt, p.palabra, MAX_PASOS);
  if (p.k === 'parada') return e.para ? nombreDe(mt, e.q) : NO_PARA;
  return recorta(e.cinta);
}

export function corregirMaquina(p: PreguntaM, maquina: MaquinaEj | undefined, r: unknown): Correccion {
  if (!maquina) throw new Error('La pregunta necesita la máquina del ejercicio.');
  const texto = typeof r === 'string' ? r : '';
  const mal = (titulo: string, detalle?: ReactNode): Correccion => ({ ok: false, lineas: [{ nivel: 'mal', titulo, detalle }] });
  const vacia = (titulo: string): Correccion => ({ ok: false, lineas: [{ nivel: 'aviso', titulo }] });
  const bien = (titulo: string): Correccion => ({
    ok: true,
    lineas: [{ nivel: 'ok', titulo, detalle: p.explicacion ? <Rico texto={p.explicacion} /> : undefined }],
  });

  switch (p.k) {
    case 'computacion': {
      if (!texto.trim()) return vacia('Escribe la computación, una configuración por línea.');
      const c = parsearComputacion(texto);
      if ('error' in c) return mal(c.error);
      const r2 = comprobarComputacion(leer(maquina) as AP, p.palabra, c.confs);
      if (!r2.ok) return mal(`Línea ${r2.linea}: ${r2.error}`);
      return bien(`Correcta: ${c.confs.length - 1} movimientos que acaban aceptando.`);
    }
    case 'cinta': {
      if (!texto.trim()) return vacia('Escribe cómo queda la cinta (ε si queda vacía).');
      const esperado = esperadoMT(maquina, p);
      const dado = normalizarCinta(texto);
      if (dado === esperado) return bien('Correcto.');
      return mal('La cinta no queda así.', 'Traza la máquina paso a paso desde el primer símbolo de la palabra; puedes hacerlo en el laboratorio con tu propia copia.');
    }
    case 'parada': {
      if (!texto.trim()) return vacia('Escribe el estado en el que se para, o pulsa «no se para».');
      const esperado = esperadoMT(maquina, p);
      const dado = texto.trim().replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 0x2080));
      if (dado.toLowerCase() === esperado.toLowerCase()) return bien(esperado === NO_PARA ? 'Correcto: no se para nunca.' : 'Correcto.');
      if (esperado === NO_PARA) return mal('No se para en ese estado.', 'Mira qué pasa después: ¿llega alguna vez a un estado y un símbolo sin transición, o a una P?');
      if (dado.toLowerCase() === NO_PARA) return mal('Sí que se para.', 'Busca el estado y el símbolo para los que no hay transición, o la P.');
      return mal('No se para en ese estado.');
    }
  }
}

export const AYUDA_M: Record<PreguntaM['k'], string> = {
  computacion:
    'Una configuración por línea: (estado, lo que queda por leer, pila), con la cima a la izquierda, por ejemplo (q0, abb, X$). La primera es la inicial y la última tiene que aceptar. ε para la entrada ya leída.',
  cinta: 'Lo que queda escrito en la cinta, sin los blancos de los extremos. ε si queda vacía.',
  parada: 'El nombre del estado, como en la figura (q1, qF…), o «no se para».',
};

export function CampoMaquina({ p, valor, onChange }: { p: PreguntaM; valor: unknown; onChange: (v: string) => void }) {
  const texto = typeof valor === 'string' ? valor : '';
  if (p.k === 'computacion')
    return (
      <div className="pregunta columna">
        <textarea
          className="mono"
          rows={Math.max(4, texto.split('\n').length + 1)}
          value={texto}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`(q0, ${p.palabra || EPS}, $)\n…`}
          aria-label="Computación"
          spellCheck={false}
        />
        <span className="chips">
          {[EPS, '$'].map((b) => (
            <button key={b} type="button" className="chip" onClick={() => onChange(texto + b)}>
              {b}
            </button>
          ))}
        </span>
      </div>
    );
  return (
    <div className="pregunta">
      <input className="mono" value={texto} onChange={(e) => onChange(e.target.value)} placeholder={p.k === 'cinta' ? 'p. ej. 1001' : 'p. ej. q1'} aria-label="Respuesta" />
      {p.k === 'parada' ? (
        <button type="button" className={`chip ${texto === NO_PARA ? 'on' : ''}`} onClick={() => onChange(NO_PARA)}>
          {NO_PARA}
        </button>
      ) : (
        <button type="button" className="chip" onClick={() => onChange(texto + EPS)}>
          {EPS}
        </button>
      )}
    </div>
  );
}
