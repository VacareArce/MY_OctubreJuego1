// Reglas del jardín (nivel 4). Aquí no hay nada de Phaser: solo datos y
// funciones que los cambian. La escena Jardin.js se encarga de dibujarlos.
//
// El «estado» del jardín es un objeto así:
//   parcelas: 16 casillas; cada una es null (vacía) o
//             { planta: 'flor', progreso: segundos crecidos, regada: true/false }
//   semillas: cuántas semillas quedan de cada planta
//   cosecha:  total cosechado desde el principio (desbloquea postales)
//   hora:     segundo actual dentro del ciclo de día y noche
import { PLANTAS, PLANTA } from '../datos/plantas.js';
import { POSTALES } from '../datos/postales.js';

export const COLUMNAS = 4;
export const TOTAL_PARCELAS = COLUMNAS * COLUMNAS;
export const DURACION_DIA = 40; // segundos
export const DURACION_NOCHE = 25;
const CICLO = DURACION_DIA + DURACION_NOCHE;
const PROBABILIDAD_SEMILLA_EXTRA = 0.35;

const LLAVE = 'dias-de-gatos.jardin';

export function crearJardin() {
  return {
    parcelas: Array(TOTAL_PARCELAS).fill(null),
    semillas: Object.fromEntries(PLANTAS.map((p) => [p.clave, p.semillas])),
    cosecha: 0,
    hora: 0,
  };
}

// --- Preguntas sobre el estado ---

export function esDeNoche(estado) {
  return estado.hora >= DURACION_DIA;
}

// Parte del día o de la noche que ya pasó, de 0 a 1 (para la barrita).
export function avanceDeLaHora(estado) {
  return esDeNoche(estado)
    ? (estado.hora - DURACION_DIA) / DURACION_NOCHE
    : estado.hora / DURACION_DIA;
}

// 0 = brote, 1 = a medio crecer, 2 = lista para cosechar.
export function etapa(parcela) {
  const total = PLANTA[parcela.planta].segundos;
  if (parcela.progreso >= total) return 2;
  if (parcela.progreso >= total / 2) return 1;
  return 0;
}

// A mitad de camino la planta pide agua y no sigue hasta que la riegan.
export function tieneSed(parcela) {
  return etapa(parcela) === 1 && !parcela.regada;
}

// ¿Es la hora en que esta planta crece?
export function esSuHora(estado, parcela) {
  const cuando = PLANTA[parcela.planta].cuando;
  return cuando === (esDeNoche(estado) ? 'noche' : 'dia');
}

export function postalesDesbloqueadas(cosecha) {
  return POSTALES.filter((postal) => cosecha >= postal.costo).length;
}

// Cosecha que pide la siguiente postal (null si ya están todas).
export function costoSiguientePostal(cosecha) {
  const siguiente = POSTALES.find((postal) => cosecha < postal.costo);
  return siguiente ? siguiente.costo : null;
}

// --- Acciones ---

export function sembrar(estado, indice, clave) {
  if (estado.parcelas[indice] || !(estado.semillas[clave] > 0)) return false;
  estado.semillas[clave] -= 1;
  estado.parcelas[indice] = { planta: clave, progreso: 0, regada: false };
  return true;
}

export function regar(estado, indice) {
  const parcela = estado.parcelas[indice];
  if (!parcela || !tieneSed(parcela)) return false;
  parcela.regada = true;
  return true;
}

// Recoge una planta lista. Devuelve { planta, valor, semillas } o null.
// Siempre devuelve la semilla que se sembró, y a veces una de más.
export function cosechar(estado, indice, azar = Math.random) {
  const parcela = estado.parcelas[indice];
  if (!parcela || etapa(parcela) < 2) return null;

  const planta = PLANTA[parcela.planta];
  const semillas = azar() < PROBABILIDAD_SEMILLA_EXTRA ? 2 : 1;
  estado.parcelas[indice] = null;
  estado.cosecha += planta.valor;
  estado.semillas[planta.clave] += semillas;
  return { planta: planta.clave, valor: planta.valor, semillas };
}

// Regalo de un gato: una semilla de una planta al azar.
export function regalarSemilla(estado, azar = Math.random) {
  const planta = PLANTAS[Math.floor(azar() * PLANTAS.length)];
  estado.semillas[planta.clave] += 1;
  return planta.clave;
}

// Hace pasar el tiempo. bloqueadas = parcelas con un gato dormido encima.
export function avanzar(estado, segundos, bloqueadas = new Set()) {
  estado.hora = (estado.hora + segundos) % CICLO;

  estado.parcelas.forEach((parcela, indice) => {
    if (!parcela) return;
    if (bloqueadas.has(indice) || tieneSed(parcela) || !esSuHora(estado, parcela)) return;

    const total = PLANTA[parcela.planta].segundos;
    const tope = parcela.regada ? total : total / 2; // sin agua llega hasta la mitad
    parcela.progreso = Math.min(parcela.progreso + segundos, tope);
  });
}

// --- Guardar y cargar en el navegador ---

export function guardar(estado) {
  try {
    localStorage.setItem(LLAVE, JSON.stringify(estado));
  } catch {
    // Si el navegador no deja guardar, el juego sigue igual.
  }
}

export function cargar() {
  const estado = crearJardin();
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE));
    if (!guardado) return estado;

    // Solo se toma lo que tiene la forma esperada.
    if (Array.isArray(guardado.parcelas)) {
      estado.parcelas = estado.parcelas.map((_, i) => {
        const p = guardado.parcelas[i];
        return p && PLANTA[p.planta]
          ? { planta: p.planta, progreso: Number(p.progreso) || 0, regada: Boolean(p.regada) }
          : null;
      });
    }
    for (const planta of PLANTAS) {
      const cantidad = guardado.semillas?.[planta.clave];
      if (Number.isFinite(cantidad) && cantidad >= 0) estado.semillas[planta.clave] = cantidad;
    }
    if (Number.isFinite(guardado.cosecha) && guardado.cosecha >= 0) estado.cosecha = guardado.cosecha;
    if (Number.isFinite(guardado.hora) && guardado.hora >= 0) estado.hora = guardado.hora % CICLO;
  } catch {
    // Datos guardados dañados: se empieza un jardín nuevo.
  }
  return estado;
}
