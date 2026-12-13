# Lenguajes Formales · ejercicios interactivos

Aplicación web, **solo frontend** (React + Vite + TypeScript), para que el alumnado resuelva los ejercicios de la asignatura y reciba la corrección al momento. No tiene servidor ni base de datos: el progreso se guarda en el navegador de cada alumno.

## Qué hay

### Bloque 1 · Autómatas finitos

| Tema | Tipo de ejercicio | Qué comprueba |
|---|---|---|
| 1.1 | **Diseñar** un AFD a partir del enunciado, dibujándolo | Que sea AFD con δ total, que sea **correcto** (no acepta nada que sobre) y **completo** (acepta todo lo que debe), con la palabra más corta que falla en cada caso |
| 1.1 | **Correcto y completo** sobre un autómata dado | Las respuestas sí/no, los contraejemplos del alumno y su versión arreglada |
| 1.2 | **Equivalencia** de dos AFD | La respuesta y que la palabra que los distingue lo haga y sea de las más cortas |
| 1.2 | **Simplificar** | Estados inaccesibles (se marcan sobre el dibujo), parejas de estados equivalentes (si falla, dice qué palabra las distingue) y el AFD mínimo dibujado |
| 1.3 | **Trazar** un AFN y **cierres ε** | Conjunto de estados al terminar, aceptación y E(R) |
| 1.3 | **AFN → AFD** | La tabla de subconjuntos casilla a casilla (incluida la fila ∅), el AFD dibujado y, si se pide, el número de estados del mínimo |

Los ejercicios son los de las tandas de práctica de cada tema (1.1 y extra, 1.2 y 1.3) con los mismos autómatas y enunciados. Además hay un **laboratorio** para practicar libremente (más abajo).

### Bloque 2 · Expresiones regulares

El tema 2.1 tiene las preguntas y actividades del deck, los diez ejercicios de la tanda y otros del mismo estilo.

El tema 2.2 tiene las actividades, el ejercicio de clase y los dos para casa del deck, los diez ejercicios de la tanda y dos más del mismo estilo: contar los estados que dan las reglas, subconjuntos y mínimo, los Aᵢ, el lema de Arden y la expresión de un AFD dado. Los ejercicios de preguntas pueden enseñar un autómata (`dado`) encima de las preguntas.

| Tipo de ejercicio | Qué comprueba |
|---|---|
| **Pertenencia**: qué palabras genera cada expresión | Casilla a casilla |
| **Escribir la ER** de un lenguaje | Compara su lenguaje con el de referencia y da la palabra que sobra o la que falta. Mientras escribe, el alumno ve las primeras palabras que genera su expresión |
| **Describir**, **paréntesis** y **palabras más cortas** | La descripción elegida, que los paréntesis no cambien la expresión y digan a qué se aplica cada operador, y que la palabra sea de longitud mínima |
| **Operar** con lenguajes finitos | Los conjuntos escritos (∪, ·, potencias, A* hasta una longitud), los cardinales y la pertenencia a A* |
| **Equivalencia** de dos expresiones | La respuesta y, si no lo son, que la palabra las distinga |
| **Contraejemplo** a una expresión mal hecha | Que la palabra esté en el lenguaje y la expresión no la genere, o al revés |
| **De la ER al AFD** | El AFD dibujado, que tiene que ser el mínimo |

Las expresiones se escriben con la notación de clase: `|` o `+` para la unión, `*`, `⁺` (clausura positiva), `?`, `ε` y `∅`. El campo tiene botones para los símbolos que no están en el teclado.

### Bloque 3 · Gramáticas

Los temas 3.1 y 3.2 van en el mismo bloque, como en el material de clase (los dos decks son del Bloque III). Cada tema se centra en tres tipos de ejercicio, con los del deck y la tanda que les corresponden y otros nuevos del mismo estilo:

- **3.1 · Gramáticas** (21): tipo de Chomsky de una gramática, de lineal por la derecha a lineal por la izquierda y al revés, y árboles y ambigüedad.
- **3.2 · Gramáticas bien formadas y FNC** (12): ejercicios completos sobre una sola gramática, con el resultado de cada paso en orden. Los tres primeros llegan hasta la gramática limpia, los tres siguientes hasta la bien formada (sin reglas con ε ni redenominaciones) y los seis últimos hasta la FNC. Las preguntas de cada paso las construye el motor a partir de la gramática (`hastaLimpia`, `hastaBienFormada` y `hastaFNC` en `tema32.ts`); si un paso no cambia nada, se pregunta si cambia algo en lugar de pedir otra vez las reglas. Las pruebas comparan los pasos con las soluciones del material de clase.

Las preguntas de derivar y de ambigüedad enseñan una derivación de ejemplo con otra palabra, y cada pregunta explica debajo cómo se escribe la respuesta.

| Tipo de pregunta | Qué comprueba |
|---|---|
| **Escribir la gramática** (`k: 'gramatica'`) | Que genere las mismas palabras que la referencia hasta cierta longitud (da la más corta que sobra o falta) y, si se pide, que sea lineal por la derecha, por la izquierda, en FNC o no ambigua |
| **Reglas** (`'reglas'`) | El resultado exacto de un algoritmo (paso 1 de LD ↔ LI, limpiar, quitar ε, quitar redenominaciones, bien formada), sin importar el orden |
| **Derivación** (`'derivacion'`) | Que cada paso aplique una regla (por la izquierda, si se pide) y llegue a la palabra pedida o a una de la longitud pedida |
| **Ambigua** (`'ambigua'`) | Dos derivaciones por la izquierda distintas de la misma palabra |
| **Símbolos** (`'simbolos'`) | Los símbolos marcados en una pasada (generativos, accesibles, anulables…) |
| **Tipo de Chomsky** | Preguntas de opción; las pruebas comprueban cada respuesta con la definición |

Las gramáticas se escriben con una regla por línea (o separadas por `;` o comas), `::=` (o `→`), `|` y `ε`. Los no terminales van en mayúscula y la primera regla es la del axioma. El motor está en `src/automata/gramatica.ts` y sigue los criterios del pptx (por ejemplo, `S ::= ε` solo vale en tipo 3 si `S` no aparece a la derecha).

### Bloque 4 · Autómatas de pila y máquinas de Turing

Dos temas, con las actividades y los ejercicios del deck y los diez ejercicios de cada hoja, centrados en **saber usar** las máquinas: trazarlas, escribir computaciones, ver cómo queda la cinta, dónde se paran y qué lenguaje aceptan. Los ejercicios que en la hoja piden diseñar una máquina dan aquí la de la solución y preguntan sobre ella; solo quedan tres de diseño por tema.

- **4.1 · Autómatas de pila** (14): trazar y leer AP, escribir computaciones y ver por qué se rechaza una palabra. De diseño: paréntesis equilibrados, modificar el AP de tantas aes como bes y construir el AP de una gramática con las cuatro reglas de clase.
- **4.2 · Máquinas de Turing** (13): trazar, la definición formal, cinta final y estado de parada, y la diferencia entre reconocer y aceptar. De diseño: reconocer a*b*, sumar 1 en binario y añadir una transición a la MT de aⁿbⁿ.

Las máquinas se dibujan con el mismo editor; en lugar de elegir símbolos, cada flecha lleva una o varias etiquetas de texto: **lee ; cima ; apila** en los AP y **lee;escribe,mueve** (I, D o P) en las MT. Los convenios son los del pptx y del comprobador `lf_maq.py` del material: la pila empieza con `$` y un AP acepta si lee toda la entrada y acaba en un estado final con la pila en `$`; una MT empieza en el primer símbolo, se para con P o sin transición y acepta si se para en un estado final. El motor está en `src/automata/maquinas.ts` y las máquinas del curso en `src/ejercicios/bloque4/maquinas.ts`.

| Tipo | Qué comprueba |
|---|---|
| **Diseñar** un AP o una MT (`tipo: 'maquina'`) | Todas las palabras hasta una longitud (como el «comprobado hasta longitud n» de las soluciones): da la que sobra o falta. Las MT reconocedoras tienen que pararse siempre; las transductoras, dejar en la cinta la salida esperada. Se puede partir de una máquina dada (`inicial`) y limitar los estados (los AP construidos desde una gramática, a tres) |
| **Computación** (`k: 'computacion'`) | Una configuración (estado, por leer, pila) por línea: que empiece bien, que cada paso sea un movimiento y que acabe aceptando |
| **Cinta** y **parada** (`'cinta'`, `'parada'`) | Cómo queda la cinta y en qué estado se para la MT (o que no se para), calculado con el simulador |

`src/automata/tema4.test.ts` comprueba cada ejercicio de diseño con la máquina de la solución de clase, que se rechazan las soluciones típicas mal y que las respuestas de las preguntas coinciden con las que calcula el motor.

### Laboratorio

Aquí no se corrige nada. Las tres primeras pestañas comparten el autómata del editor y Σ:

| Pestaña | Qué hace |
|---|---|
| **Autómata** | Lienzo libre, probador de palabras, tabla δ e importar o exportar en el formato de la práctica P1a |
| **Expresiones regulares** | Palabras que genera una ER, pertenencia, equivalencia con otra ER o con el autómata (con la palabra que los distingue), llevar al editor el AFN-ε de Thompson o el AFD mínimo, y sacar la ER del autómata con ecuaciones y el lema de Arden, paso a paso |
| **Gramáticas** | Tipo de Chomsky, palabras que genera, si el lenguaje es vacío, finito o infinito, comprobar derivaciones, buscar una palabra ambigua, limpiar, quitar reglas ε y redenominaciones y pasar a FNC paso a paso, y convertir entre gramática regular y autómata |

| **Autómatas de pila** | Editor con etiquetas lee ; cima ; apila, probador que busca una computación aceptadora (o la que más lee antes de atascarse) con la pila paso a paso, definición formal, tabla, si es determinista, palabras que acepta y la construcción desde una gramática |
| **Máquinas de Turing** | Editor con etiquetas lee;escribe,mueve, probador con la cinta y el cabezal paso a paso y la traza como en las soluciones, definición formal, tabla y palabras que acepta (y con cuáles no se para) |

Las dos últimas tienen su propio dibujo y se pueden cargar con los ejemplos del curso.

Las conversiones están en `src/automata/regular.ts`, y `aFNC` en `gramatica.ts`. `regular.test.ts` comprueba con autómatas y gramáticas aleatorios que ninguna cambia el lenguaje.

### El editor

- Herramientas: **Mover** (M), **Estado** (E), **Transición** (T), **Borrar** (B).
- Transición: arrastrar de un estado a otro, o pulsar uno y luego el otro; pulsar dos veces el mismo estado hace un bucle. Los símbolos se eligen con los botones o con el teclado.
- Doble clic en el lienzo crea un estado; doble clic en un estado lo hace final.
- Ctrl+Z / Ctrl+Shift+Z para deshacer y rehacer; Supr borra lo seleccionado.
- El probador traza una palabra paso a paso y resalta en el dibujo los estados activos (sirve también para AFN).

## Desarrollo

```bash
pnpm install
pnpm dev       # http://localhost:5173
pnpm test      # comprueba los algoritmos y que cada lenguaje de referencia es el del enunciado
pnpm build     # genera dist/
```

## Publicar en Vercel

1. Subir esta carpeta a un repositorio de GitHub (el `.gitignore` ya excluye `node_modules` y `dist`).
2. En Vercel, *Add New Project* e importar el repositorio. Detecta Vite solo; `vercel.json` fija `pnpm build` y la carpeta `dist`.
3. Las rutas van con `#` (`/#/ej/1.1-06`), así que no hace falta configurar reescrituras.

## Cómo añadir ejercicios

Los ejercicios están en `src/ejercicios/bloqueN/temaNX.ts`. Cada uno es un objeto con `tipo`, `enunciado` y los datos del tipo. Los autómatas se escriben en forma compacta:

```ts
dado: {
  S: ['a', 'b'],
  estados: [['q0', 110, 150, 'i'], ['q1', 310, 150, 'f']],   // nombre, x, y, banderas (i = inicial, f = final)
  trans: [['q0', 'a', 'q1'], ['q1', 'a, b', 'q1'], ['q0', 'ε', 'q1']],
}
```

En los de **diseñar**, el lenguaje correcto se da con una expresión regular (`{ er: '(0|1)*01' }`, con la notación de arriba), con un AFD de referencia (`{ afd: ... }`) o con el complemento de cualquiera de los dos (`complemento: true`). Al añadir uno, conviene añadir su predicado en `src/automata/nucleo.test.ts` para que `pnpm test` compruebe que la referencia es la buena.

Los del bloque 2 son casi todos de tipo `preguntas`: una lista de preguntas (`k: 'er'`, `'equiv'`, `'conjunto'`, `'contraejemplo'`…) que se corrigen a la vez. Las preguntas `er` y `contraejemplo` necesitan su predicado en `src/automata/er.test.ts`, y ese mismo fichero comprueba las respuestas contra las soluciones del material.

Los del bloque 3 se comprueban en `src/automata/tema3.test.ts`: cada respuesta de reglas, símbolos, tipo, tamaño, conjunto o expresión se recalcula con los algoritmos, y cada pregunta de escribir o derivar necesita una solución en `SOL` que la corrección tiene que aceptar.

## Limitaciones conocidas

- Al ser todo frontend, las soluciones viajan en el JavaScript. Un alumno con conocimientos podría encontrarlas; para prácticas no importa, para evaluar habría que moverlas a un servidor.
- El progreso es por navegador: si el alumno cambia de ordenador, empieza de cero.
- No hay tabla de Moore interactiva todavía: en equivalencia se corrige la conclusión y el contraejemplo, no la tabla.
