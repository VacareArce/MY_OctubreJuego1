// Guarda en el navegador qué niveles ya se completaron.
const LLAVE = 'dias-de-gatos.completados';

export function nivelesCompletados() {
  try {
    return JSON.parse(localStorage.getItem(LLAVE)) ?? [];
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
