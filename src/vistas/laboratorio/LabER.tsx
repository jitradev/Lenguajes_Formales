// Pestaña de expresiones regulares del Laboratorio: palabras que genera,
// pertenencia, equivalencia con otra ER o con el autómata del editor, ER →
// autómata (Thompson o mínimo) y autómata → ER con ecuaciones y Arden.

import { useState } from 'react';
import { compilarER } from '../../automata/lenguaje';
import { aAFD, aceptaAFD, diferencia, partirPalabra } from '../../automata/nucleo';
import { arden, Ecuacion, minimoDibujable, textoER, thompson } from '../../automata/regular';
import { AFD, Automata, EPS } from '../../automata/tipos';
import { useBorrador } from '../../progreso';
import { EntradaER } from '../EntradaER';

type Contra = 'er' | 'automata';

export function LabER({ automata, alfabeto, alEditor }: { automata: Automata; alfabeto: string[]; alEditor: (a: Automata) => void }) {
  const [er, setEr] = useBorrador('laboratorio', 'er', () => '(a|b)*ab');
  const [er2, setEr2] = useBorrador('laboratorio', 'er2', () => '(a|b)*a(a|b)*b');
  const [contra, setContra] = useBorrador<Contra>('laboratorio', 'erContra', () => 'er');
  const [palabra, setPalabra] = useState('');
  const [verArden, setVerArden] = useState(false);

  const c = er.trim() ? compilarER(er, alfabeto) : null;
  const ok = c?.ok ? c : null;

  return (
    <>
      <section className="seccion">
        <h2>La expresión</h2>
        <EntradaER valor={er} onChange={setEr} alfabeto={alfabeto} />
        {ok && (
          <>
            <Pertenencia afd={ok.afd} alfabeto={alfabeto} palabra={palabra} setPalabra={setPalabra} />
            <div className="acciones">
              <button className="btn-borde" onClick={() => alEditor(thompson(ok.nodo, alfabeto))}>
                AFN-ε de Thompson al editor
              </button>
              <button className="btn-borde" onClick={() => alEditor(minimoDibujable(thompson(ok.nodo, alfabeto)))}>
                AFD mínimo al editor
              </button>
            </div>
          </>
        )}
      </section>

      <section className="seccion">
        <h2>¿Son equivalentes?</h2>
        <div className="pregunta">
          <span>Comparar con</span>
          <select value={contra} onChange={(e) => setContra(e.target.value as Contra)}>
            <option value="er">otra expresión</option>
            <option value="automata">el autómata del editor</option>
          </select>
        </div>
        {contra === 'er' && <EntradaER valor={er2} onChange={setEr2} alfabeto={alfabeto} />}
        <Equivalencia
          a={ok?.afd ?? null}
          b={contra === 'er' ? afdDeTexto(er2, alfabeto) : afdDeAutomata(automata)}
          nombreB={contra === 'er' ? 'la otra' : 'el autómata'}
        />
      </section>

      <section className="seccion">
        <h2>Del autómata del editor a una ER</h2>
        <p className="nota">
          Una ecuación por estado y el lema de Arden: X = AX + B tiene la solución X = A*B. Se eliminan los estados de más lejos a más cerca del inicial, que
          queda el último.
        </p>
        {!verArden ? (
          <div className="acciones">
            <button className="btn" onClick={() => setVerArden(true)} disabled={!automata.estados.length}>
              Sacar la ER con ecuaciones
            </button>
          </div>
        ) : (
          <Arden automata={automata} usar={(t) => setEr(t)} />
        )}
      </section>
    </>
  );
}

const afdDeTexto = (t: string, S: string[]): AFD | null => {
  if (!t.trim()) return null;
  const r = compilarER(t, S);
  return r.ok ? r.afd : null;
};

const afdDeAutomata = (a: Automata): AFD | null => (a.estados.some((e) => e.inicial) ? aAFD(a) : null);

const verPalabra = (w: string[]) => (w.length ? w.join('') : EPS);

function Pertenencia({ afd, alfabeto, palabra, setPalabra }: { afd: AFD; alfabeto: string[]; palabra: string; setPalabra: (v: string) => void }) {
  const t = palabra.trim();
  const w = t === EPS ? [] : partirPalabra(t, alfabeto);
  return (
    <div className="pregunta lab-pertenece">
      <label>
        ¿Está la palabra <input className="mono corto" value={palabra} onChange={(e) => setPalabra(e.target.value)} placeholder="ε" aria-label="Palabra" />?
      </label>
      {w === null ? (
        <span className="vista-er mal">Tiene símbolos que no son de Σ.</span>
      ) : (
        <span className={`sello ${aceptaAFD(afd, w) ? '' : 'no'}`}>{aceptaAFD(afd, w) ? `Sí, ${verPalabra(w)} está` : `No, ${verPalabra(w)} no está`}</span>
      )}
    </div>
  );
}

function Equivalencia({ a, b, nombreB }: { a: AFD | null; b: AFD | null; nombreB: string }) {
  if (!a) return <p className="nota">Escribe arriba una expresión correcta.</p>;
  if (!b)
    return (
      <p className="nota">{nombreB === 'el autómata' ? 'El autómata del editor no tiene estado inicial.' : 'Escribe una expresión correcta para comparar.'}</p>
    );
  const x = diferencia(a, b);
  const y = diferencia(b, a);
  if (!x && !y) return <p className="veredicto-lab ok">Son equivalentes: generan el mismo lenguaje.</p>;
  const [w, de, noDe] = x && (!y || x.length <= y.length) ? [x, 'la expresión', nombreB] : [y!, nombreB, 'la expresión'];
  return (
    <p className="veredicto-lab mal">
      No son equivalentes: <code>{verPalabra(w)}</code> está en {de} y no en {noDe}.
    </p>
  );
}

function Arden({ automata, usar }: { automata: Automata; usar: (er: string) => void }) {
  const r = arden(automata);
  if (!r.ok) return <p className="error-fichero">{r.error}</p>;
  const final = textoER(r.er);
  return (
    <>
      <ol className="pasos-lab">
        {r.pasos.map((p, i) => (
          <li key={i}>
            <p>{conSubindices(p.texto)}</p>
            <div className="ecuaciones">
              {p.ecuaciones.map((e) => (
                <VistaEcuacion key={e.v} e={e} />
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="acciones">
        <span>
          La expresión: <code className="er-final">{final}</code>
        </span>
        <button className="btn-borde" onClick={() => usar(final)}>
          Usarla arriba
        </button>
      </div>
      {final.length > 120 && (
        <p className="nota">Sale larga porque el método apenas simplifica. Suele quedar más corta si antes llevas al editor el AFD mínimo del autómata.</p>
      )}
    </>
  );
}

function VistaEcuacion({ e }: { e: Ecuacion }) {
  return (
    <div className="ecuacion">
      <span className="izq">
        A<sub>{e.v}</sub>
      </span>
      <span className="flecha">=</span>
      <span className="der">
        {e.terminos.map((t, i) => (
          <span key={i}>
            {i > 0 && ' + '}
            {t.coef}
            {t.v !== undefined && (
              <>
                A<sub>{t.v}</sub>
              </>
            )}
          </span>
        ))}
      </span>
    </div>
  );
}

/** Escribe las variables A_q del texto de un paso como A con subíndice, igual que en las ecuaciones. */
function conSubindices(texto: string) {
  return texto.split(/A_([^\s.,;:+()=*]+)/).map((trozo, i) => (i % 2 ? <span key={i}>A<sub>{trozo}</sub></span> : trozo));
}
