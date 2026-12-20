// La «puerta» de la aventura: recuerda que se salió a un minijuego para ganar un objeto.
// Vive solo en la memoria (no se guarda): si se recarga la página, la puerta se olvida,
// y así jugar un minijuego desde su propio menú nunca regala objetos de la campaña.
//
// La puerta pendiente es { escena, objeto, fallos }:
//   escena = el minijuego que hay que ganar; objeto = lo que se consigue (ver objetos.js);
//   fallos = veces que se perdió desde que se abrió.

export const FALLOS_PARA_AYUDA = 2; // al perder esta cantidad de veces, los gatos dan el objeto igual

let pendiente = null;

// Se va a jugar `escena` para conseguir `objeto`.
export function abrirPuerta(escena, objeto) {
  pendiente = { escena, objeto, fallos: 0 };
}

// La puerta pendiente, o null si no se viene de la aventura.
export function puertaPendiente() {
  return pendiente;
}

// ¿Se está jugando esta escena por encargo de la aventura?
export function esPuerta(escena) {
  return pendiente?.escena === escena;
}

// Se perdió una vez más. Devuelve true si ya toca que los gatos ayuden.
export function anotarFallo() {
  if (!pendiente) return false;
  pendiente.fallos += 1;
  return pendiente.fallos >= FALLOS_PARA_AYUDA;
}

// Se olvida la puerta (al volver a la aventura o a cualquier menú).
export function cerrarPuerta() {
  pendiente = null;
}
