// Guardado de la aventura en el navegador (localStorage), siempre con un estado válido al cargar.
import { crearAventura, MOMENTOS } from './reglas.js';
import { LUGAR } from './lugares.js';
import { OBJETO } from './objetos.js';
import { ENCARGO } from './encargos.js';

export const LLAVE = 'dias-de-gatos.aventura';

// Si el navegador no deja guardar, el último estado se recuerda aquí para no perder la partida.
// Solo se usa mientras el último intento de guardar haya fallado.
let memoria = null;
let fallo = false;

// El almacén por defecto es localStorage; en Node (pruebas) no existe y se devuelve null.
function almacenPorDefecto() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

// Guarda el estado. Devuelve true si se guardó de verdad, false si no se pudo.
export function guardar(estado, almacen = almacenPorDefecto()) {
  try {
    if (!almacen) throw new Error('sin almacén');
    almacen.setItem(LLAVE, JSON.stringify(estado));
    memoria = null;
    fallo = false;
    return true;
  } catch {
    memoria = JSON.parse(JSON.stringify(estado)); // copia, para que no cambie sola después
    fallo = true;
    return false;
  }
}

// Carga la partida. Siempre devuelve un estado válido (si no hay nada o está dañado, uno nuevo).
export function cargar(almacen = almacenPorDefecto()) {
  if (fallo && memoria) return limpiar(memoria);
  try {
    return limpiar(JSON.parse(almacen.getItem(LLAVE)));
  } catch {
    return crearAventura(); // sin almacén o datos dañados: partida nueva
  }
}

// Borra la partida guardada (y la memoria de reserva).
export function borrar(almacen = almacenPorDefecto()) {
  memoria = null;
  fallo = false;
  try {
    almacen.removeItem(LLAVE);
  } catch {
    // Sin almacén no hay nada que borrar.
  }
}

// Convierte cualquier cosa en un estado válido: toma solo lo que tiene la forma esperada
// y descarta lugares, objetos y encargos que ya no existen.
export function limpiar(dato) {
  const estado = crearAventura();
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) return estado;

  if (typeof dato.lugar === 'string' && Object.hasOwn(LUGAR, dato.lugar)) estado.lugar = dato.lugar;

  if (Array.isArray(dato.inventario)) {
    for (const o of dato.inventario) {
      if (typeof o === 'string' && Object.hasOwn(OBJETO, o) && !estado.inventario.includes(o)) estado.inventario.push(o);
    }
  }

  // Se recorre en el orden guardado: ese orden dice cuál encargo se pidió primero.
  if (dato.encargos && typeof dato.encargos === 'object' && !Array.isArray(dato.encargos)) {
    for (const [clave, valor] of Object.entries(dato.encargos)) {
      if (Object.hasOwn(ENCARGO, clave) && (valor === 'pedido' || valor === 'cumplido')) estado.encargos[clave] = valor;
    }
  }

  // El lugar inicial y el actual siempre cuentan como visitados.
  if (Array.isArray(dato.visitados)) {
    for (const v of dato.visitados) {
      if (typeof v === 'string' && Object.hasOwn(LUGAR, v) && !estado.visitados.includes(v)) estado.visitados.push(v);
    }
  }
  if (!estado.visitados.includes(estado.lugar)) estado.visitados.push(estado.lugar);

  // Las partidas guardadas antes de que existiera la noche empiezan de día.
  if (MOMENTOS.includes(dato.momento)) estado.momento = dato.momento;

  return estado;
}
