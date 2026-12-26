// El guardado de los acertijos en el navegador (localStorage): siempre devuelve una partida válida al cargar.
//
// Lo guardado tiene esta forma:
//   { version: 1, actual: 'capitulo-1', capitulos: { 'capitulo-1': { lugar, momento, hechas, pistas, entradaContada } } }
//   version   = por si algún día cambia la forma de guardarlo.
//   actual    = el último capítulo que se jugó.
//   capitulos = el estado de cada capítulo empezado (ver reglas.js). Guardar uno no toca los demás.
// Una partida de antes de que existiera un dato (`entradaContada` llegó en la etapa 8) sirve igual: al cargarla, lo que le falta
// toma el valor de una partida nueva. Por eso añadir uno no sube la `version`.
//
// Una partida de una versión más nueva que esta no se toca nunca. Puede pasar: las versiones antiguas del
// juego se siguen pudiendo abrir en la misma dirección web, y todas comparten lo guardado. En ese caso se
// juega una partida que solo dura mientras la página esté abierta, y la más nueva queda como estaba. Lo único que la quita es
// borrar(), que es pedirlo a propósito.
import { crearPartida, lugarDe, accionesDe, MOMENTOS } from './reglas.js';

export const LLAVE = 'dias-de-gatos.acertijos';
export const VERSION = 1;

// Si no se puede guardar (el navegador no deja, o lo guardado es de una versión más nueva), lo último se
// recuerda aquí para no perder la partida mientras la página siga abierta. En cuanto se puede guardar de
// verdad, se olvida.
let memoria = null;

// El almacén por defecto es localStorage; en Node (pruebas) no existe y se devuelve null.
function almacenPorDefecto() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const esObjeto = (dato) => Boolean(dato) && typeof dato === 'object' && !Array.isArray(dato);

// Lo que hay en el almacén, tal como esté, o null si no hay nada o no se puede leer.
function leer(almacen) {
  try {
    return JSON.parse(almacen.getItem(LLAVE));
  } catch {
    return null;
  }
}

// El estado de cada capítulo: el de la memoria, si se está usando, o el de lo leído. {} si no hay nada que sirva.
function capitulosDe(leido) {
  if (memoria) return memoria.capitulos;
  return esObjeto(leido) && leido.version === VERSION && esObjeto(leido.capitulos) ? leido.capitulos : {};
}

// Guarda el estado del capítulo. Devuelve true si se guardó de verdad, false si solo quedó en la memoria.
export function guardar(cap, estado, almacen = almacenPorDefecto()) {
  const leido = leer(almacen);
  const partida = { version: VERSION, actual: cap.clave, capitulos: { ...capitulosDe(leido), [cap.clave]: estado } };
  memoria = partida;
  // De una versión más nueva: no se escribe encima. Se mira cada vez, por si la guardó otra pestaña.
  if (esObjeto(leido) && leido.version > VERSION) return false;
  try {
    almacen.setItem(LLAVE, JSON.stringify(partida));
    memoria = null;
    return true;
  } catch {
    return false; // sin almacén, o lleno
  }
}

// Carga la partida de un capítulo. Si no hay nada que sirva, devuelve una nueva.
export function cargar(cap, almacen = almacenPorDefecto()) {
  return limpiar(cap, capitulosDe(leer(almacen))[cap.clave]);
}

// Borra la partida de todos los capítulos: la del almacén, sea de la versión que sea, y la de la memoria. Lo usa el modo
// desarrollador de la portada (src/menu/minijuegos.js).
export function borrar(almacen = almacenPorDefecto()) {
  memoria = null;
  try {
    almacen.removeItem(LLAVE);
  } catch {
    // Sin almacén no hay nada que borrar.
  }
}

// Convierte cualquier cosa en un estado válido: toma solo lo que tiene la forma esperada y quita lo que
// ya no existe en los datos del capítulo.
export function limpiar(cap, dato) {
  const estado = crearPartida(cap);
  if (!esObjeto(dato)) return estado;

  if (lugarDe(cap, dato.lugar)) estado.lugar = dato.lugar;
  if (MOMENTOS.includes(dato.momento)) estado.momento = dato.momento;

  const acciones = accionesDe(cap);
  if (Array.isArray(dato.hechas)) estado.hechas = [...new Set(dato.hechas)].filter((accion) => acciones.includes(accion));

  // De cada acertijo que existe, cuántas pistas se han pedido: un número entero que no pase de las que tiene.
  for (const { clave, pistas } of cap.acertijos) {
    const pedidas = esObjeto(dato.pistas) ? dato.pistas[clave] : undefined;
    if (Number.isInteger(pedidas) && pedidas >= 0 && pedidas <= pistas.length) estado.pistas[clave] = pedidas;
  }

  if (dato.entradaContada === true) estado.entradaContada = true;
  return estado;
}
