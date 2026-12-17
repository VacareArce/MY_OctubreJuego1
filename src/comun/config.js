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

// Estilo base de los textos (letra parecida a los rótulos «Día 1»).
export function estiloTexto(tamano = 22, color = '#7a4a2b') {
  return { fontFamily: FUENTE, fontSize: `${tamano}px`, color, resolution: NITIDEZ };
}
