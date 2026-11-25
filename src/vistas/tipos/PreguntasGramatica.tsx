// Las preguntas del bloque 3 (gramáticas): corrección y campos. Las usa Preguntas.tsx.

import React, { useMemo, useRef } from 'react';
import {
  agrupar,
  arboles,
  comprobarDerivacion,
  derivacionEjemplo,
  ErrorGramatica,
  esFNC,
  esLD,
  esLI,
  esNT,
  esTipo2,
  Gramatica,
  lenguajeHasta,
  mismasReglas,
  parsearDerivacion,
  parsearGramatica,
  Regla,
  verDer,
} from '../../automata/gramatica';
import { palabrasHasta } from '../../automata/lenguaje';
import { EPS, VACIO } from '../../automata/tipos';
import { LineaInforme, Rico } from '../../editor/Herramientas';
import { FormaG, Pregunta } from '../../ejercicios/tipos';
import type { Correccion } from './Preguntas';

export type PreguntaG = Extract<Pregunta, { k: 'gramatica' | 'reglas' | 'derivacion' | 'ambigua' | 'simbolos' }>;
export type RespAmbigua = { w: string; d1: string; d2: string };

export const esPreguntaG = (p: Pregunta): p is PreguntaG => ['gramatica', 'reglas', 'derivacion', 'ambigua', 'simbolos'].includes(p.k);

const P = ({ w }: { w: string }) => <code className="palabra">{w || EPS}</code>;
const verRegla = (r: Regla) => `${r.izq} ::= ${verDer(r.der)}`;

/** Longitud hasta la que se comparan los lenguajes, según el tamaño del alfabeto. */
const hastaPorDefecto = (S: string[]) => (S.length <= 2 ? 8 : S.length === 3 ? 7 : 6);

function leer(texto: string, S?: string[]): Gramatica | string {
  try {
    return parsearGramatica(texto, S);
  } catch (e) {
    if (e instanceof ErrorGramatica) return e.message;
    throw e;
  }
}

/** Por qué una gramática no tiene la forma pedida, o null si la tiene. */
export function motivoForma(g: Gramatica, forma: FormaG): string | null {
  if (forma === 'noAmbigua') return null;
  if (forma === 'FNC') {
    if (esFNC(g)) return null;
    const r = g.P.find((r) => !esFNC({ ...g, P: [r] }))!;
    return `«${verRegla(r)}» no está en FNC: cada parte derecha es un terminal o dos no terminales (y, si hace falta, ${g.S} ::= ε).`;
  }
  const ok = forma === 'LD' ? esLD(g) : esLI(g);
  if (ok) return null;
  const nombre = forma === 'LD' ? 'lineal por la derecha' : 'lineal por la izquierda';
  const molde = forma === 'LD' ? 'A ::= aB o A ::= a' : 'A ::= Ba o A ::= a';
  const r = g.P.find((r) => {
    if (r.der === '') return r.izq !== g.S;
    return !(forma === 'LD' ? esLD : esLI)({ S: r.izq, N: g.N, T: g.T, P: [r] });
  });
  if (r) return `«${verRegla(r)}» no es ${nombre}: las reglas tienen que ser ${molde}${r.der === '' ? `, y ε solo puede salir del axioma` : ''}.`;
  return `${g.S} ::= ε está bien solo si ${g.S} no aparece a la derecha de ninguna regla. Añade un axioma nuevo con las reglas de ${g.S} y ε.`;
}

/** Lee un conjunto de símbolos: «{A, B}», «A B», «∅». */
export function parsearSimbolos(texto: string): { simbolos: string[] } | { error: string } {
  const t = texto.trim().replace(/^\{/, '').replace(/\}$/, '').trim();
  if (t === '' || t === VACIO || t === 'Ø') return { simbolos: [] };
  const res: string[] = [];
  for (const x of t.split(/[\s,;]+/).filter(Boolean)) {
    if ([...x].length !== 1) return { error: `«${x}»: escribe los símbolos de uno en uno, separados por comas.` };
    if (!res.includes(x)) res.push(x);
  }
  return { simbolos: res };
}

export function corregirGramatica(p: PreguntaG, S: string[], r: unknown, gramaticaEj?: string): Correccion {
  const mal = (titulo: string, detalle?: React.ReactNode): Correccion => ({ ok: false, lineas: [{ nivel: 'mal', titulo, detalle }] });
  const vacia = (titulo: string): Correccion => ({ ok: false, lineas: [{ nivel: 'aviso', titulo }] });
  const bien = (titulo: string, detalle?: React.ReactNode): Correccion => ({
    ok: true,
    lineas: [{ nivel: 'ok', titulo, detalle: detalle ?? (p.explicacion ? <Rico texto={p.explicacion} /> : undefined) }],
  });
  const texto = typeof r === 'string' ? r : '';

  switch (p.k) {
    case 'gramatica': {
      if (!texto.trim()) return vacia('Escribe la gramática.');
      const g = leer(texto, S);
      if (typeof g === 'string') return mal('La gramática no se puede leer.', g);
      if (!esTipo2(g, false)) return mal('Tiene que ser libre de contexto: un solo no terminal en la parte izquierda de cada regla.');
      if (p.forma) {
        const m = motivoForma(g, p.forma);
        if (m) return mal(p.forma === 'FNC' ? 'No está en Forma Normal de Chomsky.' : `No es ${p.forma === 'LD' ? 'lineal por la derecha' : 'lineal por la izquierda'}.`, m);
      }
      const n = p.hasta ?? hastaPorDefecto(S);
      const suyas = lenguajeHasta(g, n);
      const ref = new Set(palabrasHasta(p.lenguaje, S, n));
      const set = new Set(suyas);
      const sobra = suyas.find((w) => !ref.has(w));
      const falta = [...ref].find((w) => !set.has(w));
      const lineas: LineaInforme[] = [];
      if (sobra !== undefined) lineas.push({ nivel: 'mal', titulo: 'Genera palabras que no debería.', detalle: <>Por ejemplo, <P w={sobra} />, que no pertenece al lenguaje.</> });
      if (falta !== undefined) lineas.push({ nivel: 'mal', titulo: 'No genera todas las palabras del lenguaje.', detalle: <>Por ejemplo, <P w={falta} />, que pertenece y no la genera.</> });
      if (lineas.length) return { ok: false, lineas };
      if (p.forma === 'noAmbigua') {
        const amb = suyas.find((w) => arboles(g, w) > 1);
        if (amb !== undefined) return mal('Genera el lenguaje, pero es ambigua.', <><P w={amb} /> tiene {arboles(g, amb)} árboles de derivación.</>);
      }
      return bien(`Correcta: genera las mismas palabras de longitud ≤ ${n} que el lenguaje pedido.`);
    }
    case 'reglas': {
      if (!texto.trim()) return vacia('Escribe la gramática.');
      const g = leer(texto, S);
      if (typeof g === 'string') return mal('La gramática no se puede leer.', g);
      const ref = parsearGramatica(p.valor);
      if (g.S !== ref.S) return mal(`El axioma es ${ref.S}: empieza por sus reglas.`);
      const { sobran, faltan } = mismasReglas(g, ref);
      const lineas: LineaInforme[] = [];
      if (sobran.length)
        lineas.push({
          nivel: 'mal',
          titulo: sobran.length > 1 ? `Sobran ${sobran.length} reglas.` : 'Sobra una regla.',
          detalle: sobran.map((x, i) => <React.Fragment key={i}>{i > 0 && ', '}<code>{verRegla(x)}</code></React.Fragment>),
        });
      if (faltan.length) {
        const por = [...new Set(faltan.map((x) => x.izq))];
        lineas.push({ nivel: 'mal', titulo: faltan.length > 1 ? `Faltan ${faltan.length} reglas.` : 'Falta una regla.', detalle: `Mira las de ${por.join(', ')}.` });
      }
      if (lineas.length) return { ok: false, lineas };
      return bien('Correcto: son exactamente esas reglas.');
    }
    case 'derivacion': {
      if (!texto.trim()) return vacia('Escribe la derivación, con las formas separadas por ⇒.');
      const g = parsearGramatica(p.gramatica ?? gramaticaEj!);
      const formas = parsearDerivacion(texto);
      const e = comprobarDerivacion(g, formas, p.izquierda);
      if (e) return mal(e.paso ? `El paso ${e.paso} no es válido.` : 'La derivación no empieza bien.', e.mensaje);
      const fin = formas[formas.length - 1];
      if ([...fin].some(esNT)) return mal('No llega a una sentencia.', <>«{fin}» todavía tiene no terminales.</>);
      if (p.palabra !== undefined && fin !== p.palabra) return mal('No llega a la palabra pedida.', <>Llega a <P w={fin} />, no a <P w={p.palabra} />.</>);
      if (p.longitud !== undefined && fin.length !== p.longitud) return mal(`Llega a una sentencia de longitud ${fin.length}, no ${p.longitud}.`);
      return bien(`Correcta: ${formas.length - 1} ${formas.length === 2 ? 'paso' : 'pasos'}.`);
    }
    case 'ambigua': {
      const x = (r ?? { w: '', d1: '', d2: '' }) as RespAmbigua;
      const g = parsearGramatica(p.gramatica ?? gramaticaEj!);
      const w = p.palabra ?? x.w.trim().replace(EPS, '');
      if (p.palabra === undefined) {
        if (!x.w.trim()) return vacia('Escribe la palabra.');
        if ([...w].some((c) => !g.T.includes(c))) return mal('La palabra tiene símbolos que no son terminales de la gramática.');
      }
      if (!x.d1.trim() || !x.d2.trim()) return vacia('Escribe las dos derivaciones por la izquierda.');
      const lineas: LineaInforme[] = [];
      const ds = [x.d1, x.d2].map(parsearDerivacion);
      ds.forEach((f, i) => {
        const e = comprobarDerivacion(g, f, true);
        if (e) lineas.push({ nivel: 'mal', titulo: `La derivación ${i + 1} no es válida${e.paso ? ` (paso ${e.paso})` : ''}.`, detalle: e.mensaje });
        else if (f[f.length - 1] !== w) lineas.push({ nivel: 'mal', titulo: `La derivación ${i + 1} no llega a la palabra.`, detalle: <>Llega a «{verDer(f[f.length - 1])}».</> });
      });
      if (lineas.length) return { ok: false, lineas };
      if (ds[0].join('⇒') === ds[1].join('⇒')) return mal('Son la misma derivación.', 'Dos derivaciones por la izquierda distintas dan dos árboles distintos: en algún paso hay que elegir otra regla.');
      return bien('Correcto: dos derivaciones por la izquierda distintas son dos árboles distintos, así que la gramática es ambigua.');
    }
    case 'simbolos': {
      if (!texto.trim()) return vacia('Escribe el conjunto (∅ si no hay ninguno).');
      const a = parsearSimbolos(texto);
      if ('error' in a) return mal(a.error);
      const sobran = a.simbolos.filter((c) => !p.valor.includes(c));
      const faltan = p.valor.filter((c) => !a.simbolos.includes(c));
      const lineas: LineaInforme[] = [];
      if (sobran.length) lineas.push({ nivel: 'mal', titulo: sobran.length > 1 ? 'Sobran símbolos.' : 'Sobra un símbolo.', detalle: sobran.join(', ') });
      if (faltan.length) lineas.push({ nivel: 'mal', titulo: faltan.length > 1 ? `Faltan ${faltan.length} símbolos.` : 'Falta un símbolo.' });
      if (lineas.length) return { ok: false, lineas };
      return bien(p.valor.length ? 'Correcto.' : 'Correcto: ninguno.');
    }
  }
}

export const vacioDeG = (p: PreguntaG) => (p.k === 'ambigua' ? { w: '', d1: '', d2: '' } : '');

// ------------------------------------------------------------------ vistas

/** Una gramática con una línea por no terminal: «S ::= aS | b». */
export function VistaGramatica({ texto }: { texto: string }) {
  const g = parsearGramatica(texto);
  return (
    <div className="gramatica">
      {agrupar(g).map(([i, ds]) => (
        <div key={i} className="regla">
          <span className="izq">{i}</span>
          <span className="flecha">::=</span>
          <span className="der">{ds.join(' | ')}</span>
        </div>
      ))}
    </div>
  );
}

function useInsertar<T extends HTMLInputElement | HTMLTextAreaElement>(valor: string, onChange: (v: string) => void) {
  const ref = useRef<T>(null);
  const insertar = (c: string) => {
    const el = ref.current;
    const i = el?.selectionStart ?? valor.length;
    const j = el?.selectionEnd ?? valor.length;
    onChange(valor.slice(0, i) + c + valor.slice(j));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(i + c.length, i + c.length);
    });
  };
  return { ref, insertar };
}

const Chips = ({ botones, insertar }: { botones: string[]; insertar: (c: string) => void }) => (
  <span className="chips">
    {botones.map((b) => (
      <button key={b} type="button" className="chip" onClick={() => insertar(b === '::=' ? ' ::= ' : b === '|' ? ' | ' : b === '⇒' ? ' ⇒ ' : b)}>
        {b}
      </button>
    ))}
  </span>
);

/** Campo para escribir una gramática, con vista previa de las palabras que genera. */
export function EntradaGramatica({ valor, onChange, alfabeto }: { valor: string; onChange: (v: string) => void; alfabeto?: string[] }) {
  const { ref, insertar } = useInsertar<HTMLTextAreaElement>(valor, onChange);
  let vista: React.ReactNode = null;
  if (valor.trim()) {
    const g = leer(valor, alfabeto);
    if (typeof g === 'string') vista = <p className="vista-er mal">{g}</p>;
    else if (esTipo2(g, false)) {
      const ws = lenguajeHasta(g, Math.min(hastaPorDefecto(alfabeto ?? g.T), 6));
      vista = (
        <p className="vista-er">
          {ws.length ? (
            <>
              Genera {ws.slice(0, 8).map((w, i) => <code key={i}>{w || EPS}</code>)}
              {ws.length > 8 ? ' …' : ''}
            </>
          ) : (
            'No genera ninguna palabra corta.'
          )}
        </p>
      );
    }
  }
  return (
    <div className="entrada-er">
      <div className="entrada-er-fila">
        <textarea
          ref={ref}
          className="mono entrada-gram"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          rows={Math.max(3, valor.split('\n').length + 1)}
          placeholder={'S ::= aS | b\n(una regla por línea; la primera es la del axioma)'}
          spellCheck={false}
          autoComplete="off"
          aria-label="Gramática"
        />
        <Chips botones={['::=', '|', EPS]} insertar={insertar} />
      </div>
      {vista}
    </div>
  );
}

export function EntradaDerivacion({ valor, onChange, placeholder }: { valor: string; onChange: (v: string) => void; placeholder: string }) {
  const { ref, insertar } = useInsertar<HTMLInputElement>(valor, onChange);
  return (
    <div className="entrada-er-fila">
      <input ref={ref} className="mono ancho" value={valor} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} spellCheck={false} autoComplete="off" aria-label="Derivación" />
      <Chips botones={['⇒', EPS]} insertar={insertar} />
    </div>
  );
}

export function CampoGramatica({ p, valor, onChange, alfabeto, axioma }: { p: PreguntaG; valor: unknown; onChange: (v: unknown) => void; alfabeto: string[]; axioma: string }) {
  const texto = typeof valor === 'string' ? valor : '';
  switch (p.k) {
    case 'gramatica':
    case 'reglas':
      return <EntradaGramatica valor={texto} onChange={onChange} alfabeto={alfabeto} />;
    case 'derivacion':
      return <EntradaDerivacion valor={texto} onChange={onChange} placeholder={`${axioma} ⇒ …`} />;
    case 'ambigua': {
      const x = valor as RespAmbigua;
      return (
        <div className="preguntas-ambigua">
          {p.palabra === undefined && (
            <label className="pregunta">
              Palabra <input className="mono corto" value={x.w} onChange={(e) => onChange({ ...x, w: e.target.value })} aria-label="Palabra" />
            </label>
          )}
          <EntradaDerivacion valor={x.d1} onChange={(d1) => onChange({ ...x, d1 })} placeholder={`primera derivación por la izquierda: ${axioma} ⇒ …`} />
          <EntradaDerivacion valor={x.d2} onChange={(d2) => onChange({ ...x, d2 })} placeholder={`segunda derivación por la izquierda: ${axioma} ⇒ …`} />
        </div>
      );
    }
    case 'simbolos':
      return (
        <div className="pregunta">
          <input className="mono ancho" value={texto} onChange={(e) => onChange(e.target.value)} placeholder="p. ej. {A, B}" aria-label="Símbolos" />
          <span className="chips">
            <button type="button" className="chip" onClick={() => onChange(texto + VACIO)}>
              {VACIO}
            </button>
          </span>
        </div>
      );
  }
}

// ------------------------------------------------- derivación de ejemplo

const OTRA = 'S ::= aSb | ab';

export interface EjemploDerivacion {
  formas: string[];
  /** La gramática del ejemplo si no es la de la pregunta. */
  otra?: string;
  izquierda: boolean;
}

/**
 * Una derivación ya hecha para enseñar cómo se escribe, con la gramática de la
 * pregunta y otra palabra: nunca una que se pida en el ejercicio (`pedidas`),
 * ni una de la longitud pedida, ni (en ambigüedad) una palabra ambigua. Si no hay ninguna, o la única es de
 * un solo paso, se usa una gramática aparte.
 */
export function ejemploDerivacion(p: Extract<PreguntaG, { k: 'derivacion' | 'ambigua' }>, gramatica: string, pedidas: string[] = []): EjemploDerivacion {
  const g = parsearGramatica(gramatica);
  const libre = esTipo2(g, false);
  const evitar = (w: string) =>
    w === p.palabra || pedidas.includes(w) || (p.k === 'derivacion' && p.longitud !== undefined && w.length === p.longitud) || (p.k === 'ambigua' && libre && arboles(g, w) > 1);
  const formas = derivacionEjemplo(g, evitar);
  if (formas && formas.length >= 3) return { formas, izquierda: libre };
  return { formas: derivacionEjemplo(parsearGramatica(OTRA), (w) => w.length < 6)!, otra: OTRA, izquierda: true };
}

export function VistaEjemploDerivacion({ p, gramatica, pedidas }: { p: Extract<PreguntaG, { k: 'derivacion' | 'ambigua' }>; gramatica: string; pedidas: string[] }) {
  const e = useMemo(() => ejemploDerivacion(p, gramatica, pedidas), [p, gramatica, pedidas]);
  const w = verDer(e.formas[e.formas.length - 1]);
  return (
    <div className="ejemplo-deriv">
      <span className="ejemplo-titulo">Ejemplo</span>
      <span>
        {e.otra ? (
          <>
            Con otra gramática, <code>{e.otra}</code>, la derivación{e.izquierda ? ' por la izquierda' : ''} de <code>{w}</code> se escribe así:
          </>
        ) : (
          <>
            Con esta gramática y otra palabra, <code>{w}</code>, la derivación{e.izquierda ? ' por la izquierda' : ''} se escribe así:
          </>
        )}
      </span>
      <code className="ejemplo-formas">{e.formas.map(verDer).join(' ⇒ ')}</code>
      {e.izquierda && <span className="nota">En cada paso se cambia el no terminal de más a la izquierda.</span>}
    </div>
  );
}
