// Piezas comunes del bloque 4: tablas de transiciones, la pila, la cinta y los
// probadores de autómatas de pila y máquinas de Turing. Las usan el laboratorio
// y los ejercicios.

import { useEffect, useMemo, useState } from 'react';
import {
  AP,
  BLANCO,
  buscarAP,
  ConfAP,
  correrMT,
  filasAP,
  filasMT,
  FONDO,
  leerAP,
  leerMT,
  MT,
  nombreDe,
  recorta,
  textoAP,
  textoMT,
  ventanaCinta,
  verCinta,
} from '../../automata/maquinas';
import { Automata, EPS } from '../../automata/tipos';

export type TipoMaquina = 'ap' | 'mt';

const v = (x: string) => x || EPS;

export function TablaAP({ ap }: { ap: AP }) {
  const filas = filasAP(ap);
  if (!filas.length) return <p className="nota">Todavía no hay transiciones.</p>;
  return (
    <table className="tabla-delta tabla-maquina">
      <thead>
        <tr>
          <th>desde</th>
          <th>lee</th>
          <th>cima</th>
          <th>apila</th>
          <th>hasta</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((t, i) => (
          <tr key={i}>
            <td className="mono">{nombreDe(ap, t.de)}</td>
            <td className="mono">{v(t.lee)}</td>
            <td className="mono">{t.cima}</td>
            <td className="mono">{v(t.apila)}</td>
            <td className="mono">{nombreDe(ap, t.a)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function TablaMT({ mt }: { mt: MT }) {
  const filas = filasMT(mt);
  if (!filas.length) return <p className="nota">Todavía no hay transiciones.</p>;
  return (
    <table className="tabla-delta tabla-maquina">
      <thead>
        <tr>
          <th>estado</th>
          <th>lee</th>
          <th>f</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((t, i) => (
          <tr key={i}>
            <td className="mono">{nombreDe(mt, t.de)}</td>
            <td className="mono">{t.lee}</td>
            <td className="mono">
              ({nombreDe(mt, t.a)}, {t.escribe}, {t.mueve})
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** La definición formal en una línea: las siete piezas. */
export function Definicion({ m, tipo }: { m: AP | MT; tipo: TipoMaquina }) {
  const n = (ids: Iterable<string>) => [...ids].map((q) => nombreDe(m, q)).join(', ');
  const G = tipo === 'ap' ? m.G.filter((c) => c !== FONDO).concat(FONDO) : m.G.filter((c) => c !== BLANCO).concat(BLANCO);
  return (
    <p className="nota mono definicion">
      {tipo === 'ap' ? 'M' : 'MT'}: Q = {'{'}
      {n(m.nombres.keys())}
      {'}'}, Σ = {'{'}
      {m.S.join(', ')}
      {'}'}, Γ = {'{'}
      {G.join(', ')}
      {'}'}, s = {nombreDe(m, m.inicial)}, F = {'{'}
      {n(m.finales)}
      {'}'}
      {tipo === 'ap' ? `, z = ${FONDO}` : `, B = ${BLANCO}`}
    </p>
  );
}

/** La tabla de la máquina que hay en el editor, o el error que impide leerla. */
export function TablaMaquina({ automata, tipo, definicion = false }: { automata: Automata; tipo: TipoMaquina; definicion?: boolean }) {
  const r = useMemo(() => (tipo === 'ap' ? leerAP(automata) : leerMT(automata)), [automata, tipo]);
  if (!automata.estados.length) return <p className="nota">Aparecerá al dibujar.</p>;
  if (!r.ok) return <p className="nota error-fichero">{r.error}</p>;
  return (
    <>
      {definicion && <Definicion m={r.valor} tipo={tipo} />}
      {tipo === 'ap' ? <TablaAP ap={r.valor as AP} /> : <TablaMT mt={r.valor as MT} />}
    </>
  );
}

export function VistaPila({ pila }: { pila: string }) {
  return (
    <div className="pila" aria-label={`Pila: ${v(pila)}`}>
      {pila ? [...pila].map((c, i) => <span key={i} className={`celda ${i === 0 ? 'cima' : ''}`}>{c}</span>) : <span className="celda vacia">{EPS}</span>}
    </div>
  );
}

export function VistaCinta({ cinta, h }: { cinta: Map<number, string>; h: number }) {
  const { desde, celdas } = ventanaCinta(cinta, h, 2);
  return (
    <div className="cinta" aria-label="Cinta">
      {celdas.map((c, i) => (
        <span key={desde + i} className={`celda ${desde + i === h ? 'cabezal' : ''} ${c === BLANCO ? 'blanco' : ''}`}>
          {c}
        </span>
      ))}
    </div>
  );
}

/** Botones para recorrer los pasos de una computación. */
function Pasos({ i, n, setI }: { i: number; n: number; setI: (k: number) => void }) {
  return (
    <div className="pasos-nav">
      <button className="btn-borde" onClick={() => setI(0)} disabled={i === 0} title="Al principio">
        ⏮
      </button>
      <button className="btn-borde" onClick={() => setI(i - 1)} disabled={i === 0} title="Paso anterior">
        ◀
      </button>
      <span className="mono">
        paso {i} de {n - 1}
      </span>
      <button className="btn-borde" onClick={() => setI(i + 1)} disabled={i >= n - 1} title="Paso siguiente">
        ▶
      </button>
      <button className="btn-borde" onClick={() => setI(n - 1)} disabled={i >= n - 1} title="Al final">
        ⏭
      </button>
    </div>
  );
}

function EntradaPalabra({ valor, onChange, pruebas, alfabeto }: { valor: string; onChange: (w: string) => void; pruebas?: string[]; alfabeto: string[] }) {
  return (
    <div className="pregunta">
      <label>
        Palabra <input className="mono" value={valor} onChange={(e) => onChange(e.target.value)} placeholder="vacío = ε" size={16} />
      </label>
      {pruebas && (
        <span className="chips">
          {pruebas.map((w) => (
            <button key={w} className="chip" onClick={() => onChange(w)}>
              {w || EPS}
            </button>
          ))}
        </span>
      )}
      <span className="nota">
        Σ = {'{'}
        {alfabeto.join(', ')}
        {'}'}
      </span>
    </div>
  );
}

const fuera = (w: string, S: string[]) => [...w].find((c) => !S.includes(c));

export function ProbadorAP({ automata, pruebas, onActivos }: { automata: Automata; pruebas?: string[]; onActivos?: (s: Set<string> | null) => void }) {
  const [w, setW] = useState('');
  const [i, setI] = useState(0);
  const r = useMemo(() => leerAP(automata), [automata]);
  const palabra = w.trim() === EPS ? '' : w.trim();
  const malo = fuera(palabra, automata.alfabeto);
  const b = useMemo(() => (r.ok && !malo ? buscarAP(r.valor, palabra) : null), [r, palabra, malo]);
  useEffect(() => setI(b ? b.camino.length - 1 : 0), [b]);
  const actual: ConfAP | undefined = b?.camino[Math.min(i, b.camino.length - 1)]?.conf;
  useEffect(() => {
    onActivos?.(actual ? new Set([actual.q]) : null);
  }, [actual?.q]);
  useEffect(() => () => onActivos?.(null), []);

  return (
    <div className="probador probador-maquina">
      <h3 className="sub">Probar una palabra</h3>
      <EntradaPalabra valor={w} onChange={setW} pruebas={pruebas} alfabeto={automata.alfabeto} />
      {!r.ok ? (
        automata.estados.length > 0 && <p className="nota error-fichero">{r.error}</p>
      ) : malo ? (
        <p className="nota error-fichero">«{malo}» no está en Σ.</p>
      ) : (
        b && (
          <>
            <p className={`veredicto ${b.acepta ? 'si' : 'no'}`}>
              {b.acepta ? `Acepta ${palabra || EPS}` : `Rechaza ${palabra || EPS}`}
              {b.cortada && !b.acepta && <span className="nota"> (la búsqueda se ha cortado: la pila crece sin parar en alguna computación)</span>}
            </p>
            <p className="nota">
              {b.acepta
                ? 'Esta es una computación aceptadora: lee toda la entrada y acaba en un estado final con la pila en $.'
                : b.camino.length > 1
                  ? 'Ninguna computación acepta. Esta es la que más lee antes de atascarse.'
                  : 'No hay ningún movimiento posible desde la configuración inicial.'}
            </p>
            {actual && (
              <div className="maquina-paso">
                <Pasos i={i} n={b.camino.length} setI={setI} />
                <div className="maquina-estado">
                  <span className="mono">
                    estado <b>{nombreDe(r.valor, actual.q)}</b>
                  </span>
                  <span className="mono">
                    por leer <b>{v(actual.resto)}</b>
                  </span>
                  <VistaPila pila={actual.pila} />
                </div>
              </div>
            )}
            <div className="tabla-scroll">
              <table className="tabla-delta tabla-traza">
                <thead>
                  <tr>
                    <th>paso</th>
                    <th>estado</th>
                    <th>por leer</th>
                    <th>pila</th>
                    <th>transición</th>
                  </tr>
                </thead>
                <tbody>
                  {b.camino.map((p, k) => (
                    <tr key={k} className={k === i ? 'actual' : ''} onClick={() => setI(k)}>
                      <td>{k}</td>
                      <td className="mono">{nombreDe(r.valor, p.conf.q)}</td>
                      <td className="mono">{v(p.conf.resto)}</td>
                      <td className="mono">{v(p.conf.pila)}</td>
                      <td className="mono">{p.t ? textoAP(p.t) : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      )}
    </div>
  );
}

const MAX_PASOS = 1000;

export function ProbadorMT({ automata, pruebas, onActivos }: { automata: Automata; pruebas?: string[]; onActivos?: (s: Set<string> | null) => void }) {
  const [w, setW] = useState('');
  const [i, setI] = useState(0);
  const r = useMemo(() => leerMT(automata), [automata]);
  const palabra = w.trim() === EPS ? '' : w.trim();
  const malo = fuera(palabra, automata.alfabeto);
  const e = useMemo(() => (r.ok && !malo ? correrMT(r.valor, palabra, MAX_PASOS, true) : null), [r, palabra, malo]);
  useEffect(() => setI(0), [e]);
  const foto = e?.historia[Math.min(i, e.historia.length - 1)];
  useEffect(() => {
    onActivos?.(foto ? new Set([foto.q]) : null);
  }, [foto?.q]);
  useEffect(() => () => onActivos?.(null), []);

  return (
    <div className="probador probador-maquina">
      <h3 className="sub">Probar una palabra</h3>
      <EntradaPalabra valor={w} onChange={setW} pruebas={pruebas} alfabeto={automata.alfabeto} />
      {!r.ok ? (
        automata.estados.length > 0 && <p className="nota error-fichero">{r.error}</p>
      ) : malo ? (
        <p className="nota error-fichero">«{malo}» no está en Σ.</p>
      ) : (
        e &&
        foto && (
          <>
            <p className={`veredicto ${e.acepta ? 'si' : 'no'}`}>
              {!e.para
                ? `No se para en ${MAX_PASOS} pasos`
                : `Se para en ${nombreDe(r.valor, e.q)} tras ${e.pasos} ${e.pasos === 1 ? 'paso' : 'pasos'}: ${e.acepta ? 'acepta' : 'no acepta'}`}
            </p>
            {e.para && (
              <p className="nota">
                La cinta queda <code className="palabra">{recorta(e.cinta) || '(vacía)'}</code>.
              </p>
            )}
            <div className="maquina-paso">
              <Pasos i={i} n={e.historia.length} setI={setI} />
              <div className="maquina-estado">
                <span className="mono">
                  estado <b>{nombreDe(r.valor, foto.q)}</b>
                </span>
                {foto.t && <span className="mono nota">acaba de hacer {textoMT(foto.t)}</span>}
              </div>
              <VistaCinta cinta={foto.cinta} h={foto.h} />
            </div>
            <div className="tabla-scroll">
              <table className="tabla-delta tabla-traza">
                <thead>
                  <tr>
                    <th>paso</th>
                    <th>estado</th>
                    <th>cinta (cabezal entre corchetes)</th>
                    <th>transición</th>
                  </tr>
                </thead>
                <tbody>
                  {e.historia.slice(0, 300).map((f, k) => (
                    <tr key={k} className={k === i ? 'actual' : ''} onClick={() => setI(k)}>
                      <td>{k}</td>
                      <td className="mono">{nombreDe(r.valor, f.q)}</td>
                      <td className="mono" style={{ textAlign: 'left' }}>
                        {verCinta(f.cinta, f.h)}
                      </td>
                      <td className="mono">{f.t ? textoMT(f.t) : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {e.historia.length > 300 && <p className="nota">Solo se muestran los 300 primeros pasos.</p>}
            </div>
          </>
        )
      )}
    </div>
  );
}

export function Probador({ tipo, ...props }: { tipo: TipoMaquina; automata: Automata; pruebas?: string[]; onActivos?: (s: Set<string> | null) => void }) {
  return tipo === 'ap' ? <ProbadorAP {...props} /> : <ProbadorMT {...props} />;
}
