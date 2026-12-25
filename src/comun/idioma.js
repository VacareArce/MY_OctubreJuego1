// El idioma del juego: cuál está elegido, cómo cambiarlo y la función t() que
// devuelve cada texto en ese idioma.
//
// Hay dos maneras de escribir un texto para quien juega:
//   1. Junto a su dato, con los dos idiomas:  { es: 'Ciruela', en: 'Plum' }
//   2. En el catálogo (src/comun/textos/), con una clave:  'menu.opciones'
// En los dos casos se pide con t(). Este archivo no usa Phaser, así que
// también funciona desde Node (por ejemplo, en herramientas/).
import { CATALOGO } from './textos/catalogo.js';

// Los idiomas que hay. «nombre» se escribe siempre en su propio idioma.
export const IDIOMAS = [
  { clave: 'es', nombre: 'Español' },
  { clave: 'en', nombre: 'English' },
];

// El idioma con el que empieza el juego y al que se recurre si falta un texto.
export const IDIOMA_INICIAL = 'es';

// Dónde se recuerda el idioma elegido en el navegador.
const LLAVE = 'dias-de-gatos.idioma';

// El idioma elegido, guardado aquí para no leer el navegador cada vez.
let actual = null;

function esIdioma(clave) {
  return IDIOMAS.some((idioma) => idioma.clave === clave);
}

// ¿En qué idioma está el juego? Devuelve 'es' o 'en'.
export function idioma() {
  if (actual) return actual;
  actual = IDIOMA_INICIAL;
  try {
    const guardado = localStorage.getItem(LLAVE);
    if (esIdioma(guardado)) actual = guardado;
  } catch {
    // Sin navegador (Node) o sin permiso para leer: se queda el idioma inicial.
  }
  return actual;
}

// Cambia el idioma y lo recuerda. Después hay que volver a dibujar la escena.
export function cambiarIdioma(clave) {
  if (!esIdioma(clave)) return;
  actual = clave;
  try {
    localStorage.setItem(LLAVE, clave);
  } catch {
    // Sin permiso para guardar: el cambio dura hasta cerrar la página.
  }
}

// ¿Parece una clave del catálogo? (letras, números y guiones separados por puntos, sin espacios)
// También la usa herramientas/revisar_textos.mjs para encontrar las claves escritas en el código.
export const FORMA_DE_CLAVE =/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/;

// Devuelve un texto en el idioma elegido.
//   texto = { es, en }, o una clave del catálogo, o una cadena cualquiera
//           (que se devuelve tal cual: así el código viejo sigue funcionando).
//   datos = valores para los huecos:  t('aventura.encargos', { hechos: 1, total: 3 })
//           con el texto «Encargos {hechos}/{total}» da «Encargos 1/3».
// Importante: llamar a t() al dibujar, no al declarar datos, para que el
// texto cambie cuando cambie el idioma.
export function t(texto, datos) {
  let resultado = texto;
  if (typeof texto === 'string') {
    const entrada = Object.hasOwn(CATALOGO, texto) ? CATALOGO[texto] : null;
    if (entrada) {
      resultado = entrada[idioma()] ?? entrada[IDIOMA_INICIAL];
    } else if (FORMA_DE_CLAVE.test(texto) && import.meta.env?.DEV) {
      console.warn(`Falta el texto «${texto}» en src/comun/textos/`);
    }
  } else if (texto && typeof texto === 'object') {
    resultado = texto[idioma()] ?? texto[IDIOMA_INICIAL];
  }
  if (typeof resultado !== 'string') return '';
  if (!datos) return resultado;
  // Rellena los huecos {nombre}; si falta el dato, deja el hueco a la vista.
  return resultado.replace(/\{(\w+)\}/g, (hueco, nombre) => (nombre in datos ? String(datos[nombre]) : hueco));
}
