import { useState } from 'react';
import { desdeCompactoMaquina } from '../../automata/maquinas';
import { vacio } from '../../automata/nucleo';
import { Automata } from '../../automata/tipos';
import { Editor } from '../../editor/Editor';
import { Informe, LineaInforme } from '../../editor/Herramientas';
import { EjMaquina } from '../../ejercicios/tipos';
import { useBorrador } from '../../progreso';
import { Seccion } from '../comun';
import { Probador, TablaMaquina } from '../maquinas/Componentes';
import { comprobarMaquina } from '../maquinas/comprobar';

const AYUDA = {
  ap: 'Cada flecha lleva una o varias etiquetas lee ; cima ; apila: selecciona la flecha y escríbelas. La pila empieza con $.',
  mt: 'Cada flecha lleva una o varias etiquetas lee;escribe,mueve (I, D o P): selecciona la flecha y escríbelas. B es el blanco.',
};

export function DisenarMaquina({ ej, onResuelto }: { ej: EjMaquina; onResuelto: () => void }) {
  const inicial = () => (ej.inicial ? desdeCompactoMaquina(ej.inicial) : vacio(ej.alfabeto));
  const [a, setA, reiniciar] = useBorrador<Automata>(ej.id, 'automata', inicial);
  const [activos, setActivos] = useState<Set<string> | null>(null);
  const [informe, setInforme] = useState<LineaInforme[]>([]);

  const comprobar = () => {
    const r = comprobarMaquina(a, ej);
    setInforme(r.lineas);
    if (r.resuelto) onResuelto();
  };

  return (
    <Seccion titulo={ej.maquina === 'ap' ? (ej.inicial ? 'Modifica el autómata de pila' : 'Dibuja tu autómata de pila') : ej.inicial ? 'Modifica la máquina de Turing' : 'Dibuja tu máquina de Turing'}>
      <p className="sigma">
        Σ = {'{'}
        {ej.alfabeto.join(', ')}
        {'}'}
      </p>
      <p className="nota">{AYUDA[ej.maquina]}</p>
      <Editor
        valor={a}
        onChange={(x) => {
          setA(x);
          setInforme([]);
        }}
        etiquetas={ej.maquina}
        activos={activos ?? undefined}
      />
      <div className="dos-col">
        <Probador tipo={ej.maquina} automata={a} pruebas={ej.pruebas} onActivos={setActivos} />
        <div>
          <h3 className="sub">Tabla de transiciones</h3>
          <TablaMaquina automata={a} tipo={ej.maquina} />
        </div>
      </div>
      <div className="acciones">
        <button className="btn" onClick={comprobar}>
          Comprobar
        </button>
        <button
          className="btn-texto"
          onClick={() => {
            reiniciar();
            setInforme([]);
          }}
        >
          Empezar de cero
        </button>
      </div>
      <Informe lineas={informe} />
    </Seccion>
  );
}
