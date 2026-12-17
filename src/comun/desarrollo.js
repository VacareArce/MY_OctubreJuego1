// Opciones del modo desarrollador: ayudas para probar y ajustar el juego.
// Se encienden desde el engranaje de la portada de cada minijuego, o agregando
// la opción a la dirección (por ejemplo ?debug). Solo duran mientras la pestaña
// está abierta, para que no queden encendidas por descuido.
const LLAVE = 'dias-de-gatos.desarrollo';

function leer() {
  try {
    return JSON.parse(sessionStorage.getItem(LLAVE)) ?? {};
  } catch {
    return {};
  }
}

// ¿Está encendida una opción? (por el engranaje o por la dirección)
export function activa(opcion) {
  return new URLSearchParams(window.location.search).has(opcion) || Boolean(leer()[opcion]);
}

export function cambiar(opcion, encendida) {
  const opciones = leer();
  opciones[opcion] = encendida;
  try {
    sessionStorage.setItem(LLAVE, JSON.stringify(opciones));
  } catch {
    // Sin permiso para guardar: la opción no se recuerda.
  }
}

// Borra datos guardados del juego (progreso, reglas ya vistas…).
export function borrarGuardado(llaves) {
  for (const llave of llaves) {
    try {
      localStorage.removeItem(llave);
    } catch {
      // Nada que hacer.
    }
  }
}
