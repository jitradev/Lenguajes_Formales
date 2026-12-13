// Pestañas «Autómatas de pila» y «Máquinas de Turing» del Laboratorio: el
// editor con etiquetas de texto, el probador paso a paso con la pila o la
// cinta, la definición formal, la tabla, si es determinista, las palabras que
// acepta y, para los AP, la construcción desde una gramática.

import { useMemo, useState } from 'react';
import { ErrorGramatica, parsearGramatica } from '../../automata/gramatica';
import { todasHasta } from '../../automata/lenguaje';
import { apDeGramatica, conflictoAP, correrMT, desdeCompactoMaquina, leerAP, leerMT, lenguajeAP } from '../../automata/maquinas';
import { Automata, AutomataCompacto, EPS } from '../../automata/tipos';
import { Editor } from '../../editor/Editor';
import { useBorrador } from '../../progreso';
import * as M from '../../ejercicios/bloque4/maquinas';
import { EntradaGramatica } from '../tipos/PreguntasGramatica';
import { Probador, TablaMaquina, TipoMaquina } from '../maquinas/Componentes';

const EJEMPLOS: Record<TipoMaquina, [string, AutomataCompacto][]> = {
  ap: [
    ['0ⁿ1ⁿ (deck)', M.AP_01],
    ['Tantas aes como bes (deck)', M.AP_AB],
    ['aⁿb²ⁿ (hoja, ejercicio 1)', M.AP_T1],
    ['aⁿcbⁿ (hoja, ejercicio 2)', M.AP_T2],
  ],
  mt: [
    ['Bit de paridad (deck)', M.MT_PARIDAD],
    ['aⁿbⁿ, n > 0 (deck)', M.MT_AB],
    ['Complemento (hoja, ejercicio 1)', M.MT_T1],
    ['Dígitos a cero (hoja, ejercicio 2)', M.MT_T2],
    ['(ab)* sin pararse siempre (hoja, ejercicio 6)', M.MT_T6],
  ],
};

const INICIAL: Record<TipoMaquina, AutomataCompacto> = { ap: M.AP_01, mt: M.MT_PARIDAD };

const ENTRADILLA: Record<TipoMaquina, string> = {
  ap: 'Cada flecha lleva lee ; cima ; apila, y lo que se apila va en lugar de la cima. La pila empieza con $; acepta si alguna computación lee toda la entrada y acaba en un estado final con la pila en $.',
  mt: 'Cada flecha lleva lee;escribe,mueve, con I, D o P. El cabezal empieza en el primer símbolo de la palabra; se para con P o cuando no hay transición, y acepta si se para en un estado final.',
};

export function LabMaquina({ tipo }: { tipo: TipoMaquina }) {
  const [a, setA] = useBorrador<Automata>('laboratorio', tipo, () => desdeCompactoMaquina(INICIAL[tipo]));
  const [sigma, setSigma] = useState(a.alfabeto.join(', '));
  const [activos, setActivos] = useState<Set<string> | null>(null);
  const [n, setN] = useState(5);

  const cargar = (nuevo: Automata) => {
    setA(nuevo);
    setSigma(nuevo.alfabeto.join(', '));
    setActivos(null);
  };
  const aplicarSigma = (txt: string) => {
    setSigma(txt);
    const S = [...new Set(txt.split(/[\s,]+/).filter((x) => x && x !== EPS))];
    if (S.length) setA({ ...a, alfabeto: S });
  };

  return (
    <>
      <p className="nota">{ENTRADILLA[tipo]}</p>
      <div className="lab-maquina-cabecera">
        <div className="pregunta lab-sigma">
          <label>
            Σ = <input className="mono" value={sigma} onChange={(ev) => aplicarSigma(ev.target.value)} style={{ width: 140 }} />
          </label>
        </div>
        <label>
          Ejemplo del curso{' '}
          <select
            value=""
            onChange={(ev) => {
              const e = EJEMPLOS[tipo].find(([t]) => t === ev.target.value);
              if (e) cargar(desdeCompactoMaquina(e[1]));
            }}
          >
            <option value="">Elige uno…</option>
            {EJEMPLOS[tipo].map(([t]) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <Editor valor={a} onChange={setA} etiquetas={tipo} activos={activos ?? undefined} />
      <div className="dos-col">
        <Probador tipo={tipo} automata={a} onActivos={setActivos} />
        <div>
          <h3 className="sub">Definición y tabla</h3>
          <TablaMaquina automata={a} tipo={tipo} definicion />
          {tipo === 'ap' && <Determinista automata={a} />}
        </div>
      </div>
      <Lenguaje automata={a} tipo={tipo} n={n} setN={setN} />
      {tipo === 'ap' && <DesdeGramatica alEditor={cargar} />}
    </>
  );
}

function Determinista({ automata }: { automata: Automata }) {
  const r = useMemo(() => leerAP(automata), [automata]);
  if (!r.ok || !r.valor.trans.length) return null;
  const c = conflictoAP(r.valor);
  return <p className="nota">{c ? `No es determinista. ${c}` : 'Es determinista: en cada estado y con cada cima hay como mucho una opción.'}</p>;
}

function Lenguaje({ automata, tipo, n, setN }: { automata: Automata; tipo: TipoMaquina; n: number; setN: (n: number) => void }) {
  const res = useMemo(() => {
    if (tipo === 'ap') {
      const r = leerAP(automata);
      return r.ok ? { acepta: lenguajeAP(r.valor, n), noPara: [] as string[] } : null;
    }
    const r = leerMT(automata);
    if (!r.ok) return null;
    const acepta: string[] = [];
    const noPara: string[] = [];
    for (const w of todasHasta(automata.alfabeto, n)) {
      const e = correrMT(r.valor, w, 3000);
      if (!e.para) noPara.push(w);
      else if (e.acepta) acepta.push(w);
    }
    return { acepta, noPara };
  }, [automata, tipo, n]);
  if (!res) return null;
  const lista = (ws: string[]) => (
    <span className="lista-palabras">
      {ws.length ? ws.map((w) => <code key={w} className="palabra">{w || EPS}</code>) : <span className="nota">ninguna</span>}
    </span>
  );
  return (
    <section className="seccion-lab">
      <h3 className="sub">Palabras que acepta</h3>
      <div className="pregunta">
        <label>
          Hasta longitud{' '}
          <input type="number" min={0} max={8} value={n} onChange={(e) => setN(Math.max(0, Math.min(8, Number(e.target.value) || 0)))} style={{ width: 56 }} />
        </label>
      </div>
      {lista(res.acepta)}
      {tipo === 'mt' && res.noPara.length > 0 && (
        <>
          <p className="nota">No se para (en 3000 pasos) con:</p>
          {lista(res.noPara)}
        </>
      )}
      {tipo === 'mt' && (
        <p className="nota">
          {res.noPara.length ? 'Como no se para siempre, acepta estas palabras pero no reconoce el lenguaje.' : `Con todas las palabras hasta longitud ${n} se para.`}
        </p>
      )}
    </section>
  );
}

function DesdeGramatica({ alEditor }: { alEditor: (a: Automata) => void }) {
  const [texto, setTexto] = useBorrador('laboratorio', 'gramatica-ap', () => 'S ::= aSa | bSb | c');
  const [error, setError] = useState('');
  const construir = () => {
    try {
      const r = apDeGramatica(parsearGramatica(texto));
      if (!r.ok) return setError(r.error);
      setError('');
      alEditor(r.valor);
    } catch (e) {
      if (e instanceof ErrorGramatica) return setError(e.message);
      throw e;
    }
  };
  return (
    <section className="seccion-lab">
      <h3 className="sub">De una gramática de libre contexto a un AP</h3>
      <p className="nota">
        La construcción de clase: q₀ → q₁ con ε ; $ ; S$; en q₁, ε ; A ; α por cada regla A ::= α y x ; x ; ε por cada terminal; q₁ → q₂ (final) con ε ; $ ; $.
      </p>
      <EntradaGramatica valor={texto} onChange={setTexto} />
      <div className="acciones">
        <button className="btn" onClick={construir}>
          Construir el AP en el editor
        </button>
      </div>
      {error && <p className="error-fichero">{error}</p>}
    </section>
  );
}
