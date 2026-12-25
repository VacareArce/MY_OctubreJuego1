// Valores que usa todo el juego. Cambia aquí y cambia en todas partes.

// Tamaño del juego (la mitad de las ilustraciones, que miden 1080 x 1350).
export const ANCHO = 540;
export const ALTO = 675;

// Cuánto hay que encoger una coordenada de la ilustración para llevarla al juego.
export const ESCALA_ILUSTRACION = ANCHO / 1080;

// El juego se pinta al doble de puntos (1080 x 1350) para verse nítido en
// celulares; las cámaras hacen zoom x2, así todas las medidas siguen en 540 x 675.
export const NITIDEZ = 2;

// Marca de la artista: se muestra en el menú y en la pantalla final.
export const MARCA = 'mayedecolores';
// Su cuenta de Instagram (sin la @). Se enlaza junto a los créditos.
export const INSTAGRAM = 'mayedecolores';

// Colores tomados de las paletas de las ilustraciones.
export const COLORES = {
  papel: 0xf7ecd6,
  crema: 0xfff8e7,
  cafe: 0x7a4a2b,
  mostaza: 0xe0a93b,
  rosa: 0xd9737f,
  verde: 0x7fa67a,
};

export const FUENTE = '"Patrick Hand", "Comic Sans MS", cursive';

// Tamaños de letra, en píxeles del juego. En un teléfono el juego se ve a unos dos tercios
// de su tamaño (los 540 de ancho caben en 360 puntos), así que una letra de 22 se ve de 15.
// Para un texto nuevo se elige uno de estos nombres en vez de escribir un número suelto.
export const LETRA = {
  chica: 22, // lo más pequeño que se permite: rótulos, etiquetas y datos secundarios
  normal: 25, // lo que se lee de corrido: diálogos, reglas y carteles
  grande: 30, // subtítulos y avisos importantes
  titulo: 38, // títulos de carteles y pantallas
  desarrollo: 18, // solo para las ayudas de quien desarrolla (guías, avisos, el modo desarrollador): quien juega no la ve
};

// Lo que se toca con el dedo responde en una zona de al menos este lado (unos 45 puntos en un
// teléfono), aunque su dibujo sea más pequeño. Ver hacerTocable en src/comun/interfaz.js.
export const TOQUE_MINIMO = 68;

// Estilo base de los textos (letra parecida a los rótulos «Día 1»).
export function estiloTexto(tamano = LETRA.chica, color = '#7a4a2b') {
  return { fontFamily: FUENTE, fontSize: `${tamano}px`, color, resolution: NITIDEZ };
}
