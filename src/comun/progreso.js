// Guarda en el navegador qué minijuegos ya se completaron y hasta qué nivel se llegó.
const LLAVE = 'dias-de-gatos.completados';

export function nivelesCompletados() {
  try {
    const lista = JSON.parse(localStorage.getItem(LLAVE));
    return Array.isArray(lista) ? lista : []; // si lo guardado está dañado, se empieza de cero
  } catch {
    return [];
  }
}

export function marcarCompletado(numero) {
  const lista = nivelesCompletados();
  if (!lista.includes(numero)) lista.push(numero);
  try {
    localStorage.setItem(LLAVE, JSON.stringify(lista));
  } catch {
    // Si el navegador no deja guardar, el juego sigue igual.
  }
}

// --- Niveles alcanzados (para los minijuegos que tienen varios niveles) ---
const LLAVE_NIVELES = 'dias-de-gatos.niveles';

// Hasta qué nivel se ha llegado en un minijuego (0 = el primero).
export function nivelAlcanzado(minijuego) {
  try {
    return (JSON.parse(localStorage.getItem(LLAVE_NIVELES)) ?? {})[minijuego] ?? 0;
  } catch {
    return 0;
  }
}

export function guardarNivelAlcanzado(minijuego, nivel) {
  if (nivel <= nivelAlcanzado(minijuego)) return;
  try {
    const niveles = JSON.parse(localStorage.getItem(LLAVE_NIVELES)) ?? {};
    niveles[minijuego] = nivel;
    localStorage.setItem(LLAVE_NIVELES, JSON.stringify(niveles));
  } catch {
    // Si el navegador no deja guardar, el juego sigue igual.
  }
}

// Olvida hasta dónde se llegó en un minijuego (sin tocar los demás).
export function borrarNivelAlcanzado(minijuego) {
  try {
    const niveles = JSON.parse(localStorage.getItem(LLAVE_NIVELES)) ?? {};
    delete niveles[minijuego];
    localStorage.setItem(LLAVE_NIVELES, JSON.stringify(niveles));
  } catch {
    // Nada que hacer.
  }
}
