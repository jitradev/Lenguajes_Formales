// Pestaña de gramáticas del Laboratorio: tipo de Chomsky, palabras, tamaño del
// lenguaje, derivaciones, ambigüedad, los algoritmos del tema 3.2 paso a paso y
// la conversión entre gramática regular y autómata.

import { useState } from 'react';
import {
  accesiblesPorPasadas,
  aFNC,
  anulables,
  arboles,
  comprobarDerivacion,
  ErrorGramatica,
  esTipo2,
  generativosPorPasadas,
  Gramatica,
  lenguajeGeneral,
  lenguajeHasta,
  limpia,
  mismasReglas,
  parsearDerivacion,
  parsearGramatica,
  Regla,
  sinEpsilon,
  sinInaccesibles,
  sinInnecesarias,
  sinSuperfluas,
  sinUnitarias,
  tamano,
  textoGramatica,
  tipoChomsky,
  verDer,
} from '../../automata/gramatica';
import { automataDeGramatica, gramaticaDeAutomata } from '../../automata/regular';
import { Automata, EPS } from '../../automata/tipos';
import { useBorrador } from '../../progreso';
import { EntradaDerivacion, EntradaGramatica, VistaGramatica } from '../tipos/PreguntasGramatica';

const TIPOS = {
  '3LD': 'Tipo 3, lineal por la derecha',
  '3LI': 'Tipo 3, lineal por la izquierda',
  '2': 'Tipo 2, de libre contexto',
  '1': 'Tipo 1, sensible al contexto',
  '0': 'Tipo 0, sin restricciones',
};

const TAMANOS = { vacio: 'vacío', finito: 'finito', infinito: 'infinito' };

function leer(texto: string): Gramatica | null {
  try {
    return parsearGramatica(texto);
  } catch (e) {
    if (e instanceof ErrorGramatica) return null;
    throw e;
  }
}

export function LabGramatica({ automata, alEditor }: { automata: Automata; alEditor: (a: Automata) => void }) {
  const [texto, setTexto] = useBorrador('laboratorio', 'gramatica', () => 'S ::= aSb | ab');
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const g = texto.trim() ? leer(texto) : null;
  const libre = g !== null && esTipo2(g, false);

  const traer = () => {
    const r = gramaticaDeAutomata(automata);
    if (!r.ok) return setAviso({ ok: false, texto: r.error });
    setTexto(r.valor);
    setAviso({
      ok: true,
      texto: r.nota ?? 'Un no terminal por estado y una regla por flecha.',
    });
  };
  const llevar = () => {
    if (!g) return;
    const r = automataDeGramatica(g);
    if (!r.ok) return setAviso({ ok: false, texto: r.error });
    setAviso(null);
    alEditor(r.valor);
  };

  return (
    <>
      <section className="seccion">
        <h2>La gramática</h2>
        <EntradaGramatica
          valor={texto}
          onChange={(v) => {
            setTexto(v);
            setAviso(null);
          }}
        />
        <div className="acciones">
          <button className="btn-borde" onClick={traer} disabled={!automata.estados.length}>
            Gramática del autómata del editor
          </button>
          <button className="btn-borde" onClick={llevar} disabled={!g || !tipoChomsky(g).startsWith('3')}>
            Autómata al editor
          </button>
        </div>
        {aviso && <p className={aviso.ok ? 'nota' : 'error-fichero'}>{aviso.texto}</p>}
        {g && <Resumen g={g} />}
      </section>
      {g && (
        <>
          <section className="seccion">
            <h2>Derivaciones</h2>
            <Derivacion g={g} />
          </section>
          {libre && (
            <section className="seccion">
              <h2>Ambigüedad</h2>
              <Ambiguedad g={g} />
            </section>
          )}
          {libre ? (
            <section className="seccion">
              <h2>Paso a paso: bien formada y FNC</h2>
              <PasoAPaso g={g} usar={setTexto} />
            </section>
          ) : (
            <p className="nota">La limpieza, la FNC y la ambigüedad solo se aplican a gramáticas de libre contexto.</p>
          )}
        </>
      )}
    </>
  );
}

const hasta = (g: Gramatica) => (g.T.length <= 2 ? 7 : g.T.length === 3 ? 6 : 5);

function Resumen({ g }: { g: Gramatica }) {
  const libre = esTipo2(g, false);
  const n = libre ? hasta(g) : Math.min(hasta(g), 5);
  const ws = libre ? lenguajeHasta(g, n) : lenguajeGeneral(g, n);
  return (
    <dl className="resumen-gram">
      <dt>Tipo</dt>
      <dd>
        {TIPOS[tipoChomsky(g)]}
        {libre && tipoChomsky(g) === '1' && ' (tiene A ::= ε con A distinto del axioma: si se admite, es de libre contexto)'}
      </dd>
      <dt>Axioma</dt>
      <dd className="mono">{g.S}</dd>
      <dt>N y T</dt>
      <dd className="mono">
        N = {'{'}
        {g.N.join(', ')}
        {'}'}, T = {'{'}
        {g.T.join(', ')}
        {'}'}
      </dd>
      {libre && (
        <>
          <dt>Lenguaje</dt>
          <dd>{TAMANOS[tamano(g)]}</dd>
        </>
      )}
      <dt>Palabras de longitud ≤ {n}</dt>
      <dd className="palabras-lab">
        {ws.length ? ws.slice(0, 40).map((w, i) => <code key={i}>{w || EPS}</code>) : 'ninguna'}
        {ws.length > 40 && ` … (${ws.length} en total)`}
      </dd>
    </dl>
  );
}

function Derivacion({ g }: { g: Gramatica }) {
  const [d, setD] = useBorrador('laboratorio', 'derivacion', () => '');
  const [izq, setIzq] = useState(false);
  const formas = d.trim() ? parsearDerivacion(d) : null;
  const err = formas ? comprobarDerivacion(g, formas, izq) : null;
  const ultima = formas?.[formas.length - 1] ?? '';
  const terminal = ![...ultima].some((c) => g.N.includes(c));
  return (
    <div className="preguntas-ambigua">
      <EntradaDerivacion valor={d} onChange={setD} placeholder={`${g.S} ⇒ …`} />
      <label className="pregunta">
        <input type="checkbox" checked={izq} onChange={(e) => setIzq(e.target.checked)} /> Solo por la izquierda
      </label>
      {formas &&
        (err ? (
          <p className="veredicto-lab mal">
            {err.paso > 0 ? `Paso ${err.paso}: ` : ''}
            {err.mensaje}
          </p>
        ) : (
          <p className="veredicto-lab ok">
            Correcta.{' '}
            {terminal ? (
              <>
                Deriva la palabra <code>{verDer(ultima)}</code>.
              </>
            ) : (
              'Todavía quedan no terminales.'
            )}
          </p>
        ))}
    </div>
  );
}

function Ambiguedad({ g }: { g: Gramatica }) {
  const [w, setW] = useState('');
  const n = hasta(g);
  const testigo = lenguajeHasta(g, n).find((x) => arboles(g, x) > 1);
  const t = w.trim() === EPS ? '' : w.trim();
  const fuera = [...t].filter((c) => !g.T.includes(c));
  return (
    <div className="preguntas-ambigua">
      <p>
        {testigo !== undefined ? (
          <>
            Es ambigua: <code>{testigo || EPS}</code> tiene {arboles(g, testigo)} árboles de derivación distintos.
          </>
        ) : (
          `Ninguna palabra de longitud ≤ ${n} tiene dos árboles. No prueba que no sea ambigua, pero es buena señal.`
        )}
      </p>
      <label className="pregunta">
        Árboles de <input className="mono corto" value={w} onChange={(e) => setW(e.target.value)} placeholder="ε" aria-label="Palabra" />
        {fuera.length ? (
          <span className="vista-er mal">{fuera[0]} no es un terminal.</span>
        ) : (
          <span>
            : <strong>{arboles(g, t)}</strong>
          </span>
        )}
      </label>
    </div>
  );
}

interface Paso {
  titulo: string;
  detalle: string[];
  g: Gramatica;
  antes: Gramatica;
}

const lista = (xs: Iterable<string>) => {
  const v = [...xs];
  return v.length ? `{${v.join(', ')}}` : '∅';
};

function pasos(g0: Gramatica): { pasos: Paso[]; fin?: string } {
  const res: Paso[] = [];
  const paso = (titulo: string, antes: Gramatica, g: Gramatica, detalle: string[] = []) => {
    res.push({ titulo, detalle, g, antes });
    return g;
  };
  const g1 = paso('Reglas innecesarias (A ::= A)', g0, sinInnecesarias(g0));
  const gen = generativosPorPasadas(g1);
  const g2 = paso(
    'Símbolos superfluos',
    g1,
    sinSuperfluas(g1),
    gen.map((p, i) => `Pasada ${i + 1}: ${lista(p)}`),
  );
  if (!gen.flat().includes(g1.S))
    return {
      pasos: res,
      fin: `El axioma ${g1.S} no es generativo: el lenguaje es vacío y no hay nada más que hacer.`,
    };
  const acc = accesiblesPorPasadas(g2);
  const g3 = paso(
    'Símbolos inaccesibles',
    g2,
    sinInaccesibles(g2),
    acc.map((p, i) => `Pasada ${i + 1}: ${lista(p)}`),
  );
  const g4 = paso('Reglas con ε', g3, sinEpsilon(g3), [`Anulables: ${lista(anulables(g3))}`]);
  const g5 = paso('Redenominaciones (A ::= B)', g4, sinUnitarias(g4));
  const g6 = limpia(g5);
  const g7 = mismasReglas(g5, g6).sobran.length ? paso('Limpiar otra vez', g5, g6) : g6;
  try {
    paso('Forma Normal de Chomsky', g7, aFNC(g7), ['Primero los terminales de las reglas largas y después se agrupan los dos últimos símbolos.']);
  } catch (e) {
    if (!(e instanceof ErrorGramatica)) throw e;
    return { pasos: res, fin: e.message };
  }
  return { pasos: res };
}

/** La gramática como texto, con las reglas del axioma primero para que se lea con el mismo axioma. */
const conAxioma = (g: Gramatica) =>
  textoGramatica(
    {
      ...g,
      P: [...g.P.filter((r) => r.izq === g.S), ...g.P.filter((r) => r.izq !== g.S)],
    },
    '\n',
  );

const verRegla = (r: Regla) => `${r.izq} ::= ${verDer(r.der)}`;

function PasoAPaso({ g, usar }: { g: Gramatica; usar: (t: string) => void }) {
  const r = pasos(g);
  return (
    <>
      <ol className="pasos-lab">
        {r.pasos.map((p, i) => {
          const { sobran, faltan } = mismasReglas(p.antes, p.g);
          return (
            <li key={i}>
              <h3>{p.titulo}</h3>
              {p.detalle.map((d, k) => (
                <p key={k} className="nota mono">
                  {d}
                </p>
              ))}
              {sobran.length || faltan.length ? (
                <>
                  {sobran.length > 0 && <p className="cambio quita">Quita {sobran.map(verRegla).join(', ')}</p>}
                  {faltan.length > 0 && <p className="cambio pone">Añade {faltan.map(verRegla).join(', ')}</p>}
                  {p.g.P.length ? <VistaGramatica texto={conAxioma(p.g)} /> : <p className="nota">No queda ninguna regla.</p>}
                  {p.g.P.length > 0 && (
                    <div className="acciones">
                      <button className="btn-texto" onClick={() => usar(conAxioma(p.g))}>
                        Usar esta gramática
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <p className="nota">No cambia nada.</p>
              )}
            </li>
          );
        })}
      </ol>
      {r.fin && <p className="veredicto-lab mal">{r.fin}</p>}
    </>
  );
}
