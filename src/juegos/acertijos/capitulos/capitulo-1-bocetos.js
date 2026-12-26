// Los bocetos del capítulo 1: dibujos temporales, hechos con formas sencillas, mientras llegan los de verdad.
//
// Cada boceto se busca por el nombre que pide el capítulo (`fondo` de un lugar o `icono` de una meta).
// Si el juego tiene una imagen con ese nombre (src/comun/arte.js o generadas.js), se usa la imagen y el
// boceto se ignora: para cambiarlo por un dibujo no hay que tocar ni las zonas ni la escena.
// Están anotados como temporales en docs/arte.md. Quien los pinta es Boceto.js.
//
// Las coordenadas de un lugar son las del dibujo del capítulo (540 x 675); las de un icono se cuentan
// desde su centro, y caben en un cuadro de 40 x 40.
//
// Un boceto tiene:
//   piezas  = formas que se pintan en orden: la primera queda al fondo.
//   cuerdas = (opcional) cuerdas que se pintan encima de las piezas, todas iguales:
//               clave  = de qué cosa sale;
//               hasta  = clave de la zona donde termina;
//               puntos = por dónde pasa. La curva se redondea sola (cuerdas.js).
//   cruces  = (si hay cuerdas) qué cuerda va por `encima` y cuál por `debajo` en cada cruce. El sitio exacto
//             del cruce no se escribe: se calcula.
//   suelo   = (si hay cuerdas) el color de lo que hay detrás de ellas; separa a las dos en cada cruce.
//   delante = (opcional) piezas que se pintan encima de las cuerdas.
//
// Una pieza lleva una forma y sus colores:
//   caja: [x, y, ancho, alto], elipse: [x, y, radioX, radioY], puntos: [[x, y], …] (cerrada) o linea: [[x, y], …];
//   color  = relleno (sin él, solo se ve el borde);
//   borde  = color del borde o de la línea; grosor = su ancho (3 si no se dice);
//   clave  = (opcional) un nombre, para que el revisor la encuentre. No cambia cómo se ve.
import { COLORES } from '../../../comun/config.js';
import { curva } from '../cuerdas.js';

// Los colores que no están en la paleta del juego.
const CIELO = 0xfbe9c6;
const MAR = 0xa9cfca;
const OLA = 0xd3e8e2;
const MADERA = 0xe3c598; // clara, para que las cuerdas se distingan bien
const JUNTA = 0xcaa674; // la raya entre tabla y tabla
const POSTE = 0xa8754a;
const SOGA = 0xf6e7c4; // el mismo color de las cuerdas (Boceto.js)

// Las rayas entre las tablas: una línea horizontal cada tanto, de lado a lado.
const tablas = (alturas) => alturas.map((y) => ({ linea: [[0, y], [540, y]], borde: JUNTA, grosor: 2 }));

// Un poste de amarre con su vuelta de cuerda. Los tres son iguales: ninguno da pistas.
const poste = (x) => [
  { elipse: [x, 566, 31, 12], color: POSTE, borde: COLORES.cafe },
  { caja: [x - 31, 474, 62, 92], color: POSTE },
  { linea: [[x - 31, 474], [x - 31, 566]], borde: COLORES.cafe },
  { linea: [[x + 31, 474], [x + 31, 566]], borde: COLORES.cafe },
  { elipse: [x, 474, 31, 12], color: 0xc79566, borde: COLORES.cafe },
  { caja: [x - 36, 502, 72, 13], color: SOGA, borde: COLORES.cafe },
  { caja: [x - 36, 517, 72, 13], color: SOGA, borde: COLORES.cafe },
];

const VUELTA = curva([[-16, 12], [-2, 6], [10, -6], [0, -15], [-10, -6], [2, 6], [16, 12]]); // la cuerda del icono

export const BOCETOS_1 = {
  'capitulo-1-muelle': {
    piezas: [
      { caja: [0, 0, 540, 130], color: CIELO },
      { caja: [0, 130, 540, 120], color: MAR },
      { linea: [[250, 160], [280, 154], [310, 160], [340, 154]], borde: OLA },
      { linea: [[480, 172], [505, 166], [530, 172]], borde: OLA },
      // Las tablas del muelle.
      { caja: [0, 246, 540, 429], color: MADERA },
      { linea: [[0, 246], [540, 246]], borde: COLORES.cafe },
      ...tablas([304, 362, 420, 478, 536, 594, 652]),
      // El barco: el mástil, el casco con su franja y la argolla de donde sale su cuerda.
      { caja: [117, 84, 10, 86], color: POSTE, borde: COLORES.cafe },
      { puntos: [[18, 166], [226, 166], [196, 240], [52, 240]], color: COLORES.cafe },
      { puntos: [[22, 176], [222, 176], [217, 188], [27, 188]], color: COLORES.crema },
      { clave: 'argolla', elipse: [138, 214, 9, 9], borde: COLORES.mostaza, grosor: 4 },
      // La cesta: el asa, el tejido y la boca.
      { elipse: [270, 210, 28, 32], borde: COLORES.cafe, grosor: 5 },
      { puntos: [[230, 212], [310, 212], [298, 270], [242, 270]], color: COLORES.mostaza, borde: COLORES.cafe },
      { linea: [[234, 232], [306, 232]], borde: COLORES.cafe, grosor: 2 },
      { linea: [[238, 251], [302, 251]], borde: COLORES.cafe, grosor: 2 },
      { elipse: [270, 212, 40, 9], color: 0xb98427, borde: COLORES.cafe },
      // La boya, flotando: el palito, la bola y su franja.
      { caja: [426, 144, 8, 30], color: COLORES.cafe },
      { elipse: [430, 200, 36, 34], color: COLORES.rosa, borde: COLORES.cafe },
      { puntos: [[395, 193], [465, 193], [465, 208], [395, 208]], color: COLORES.crema, borde: COLORES.cafe, grosor: 2 },
    ],
    cuerdas: [
      { clave: 'barco', hasta: 'poste-3', puntos: [[138, 222], [136, 262], [185, 302], [265, 330], [352, 362], [424, 404], [440, 446], [440, 500]] },
      { clave: 'cesta', hasta: 'poste-2', puntos: [[270, 262], [248, 282], [185, 302], [118, 328], [106, 366], [182, 410], [252, 440], [270, 500]] },
      { clave: 'boya', hasta: 'poste-1', puntos: [[430, 232], [436, 286], [414, 334], [352, 362], [265, 384], [182, 410], [116, 440], [100, 500]] },
    ],
    suelo: MADERA,
    // Cada cuerda pasa por encima de una y por debajo de otra.
    cruces: [
      { encima: 'barco', debajo: 'cesta' },
      { encima: 'boya', debajo: 'barco' },
      { encima: 'cesta', debajo: 'boya' },
    ],
    delante: [...poste(100), ...poste(270), ...poste(440)],
  },

  'capitulo-1-cubierta': {
    piezas: [
      { caja: [0, 0, 540, 330], color: CIELO },
      { caja: [0, 330, 540, 120], color: MAR },
      { linea: [[40, 362], [75, 355], [110, 362], [145, 355]], borde: OLA },
      { linea: [[390, 372], [425, 365], [460, 372], [495, 365]], borde: OLA },
      // La baranda.
      ...[30, 110, 190, 350, 430, 510].map((x) => ({ caja: [x - 7, 392, 14, 60], color: POSTE, borde: COLORES.cafe })),
      { caja: [-6, 380, 552, 16], color: POSTE, borde: COLORES.cafe },
      // El piso de la cubierta.
      { caja: [0, 448, 540, 227], color: MADERA },
      { linea: [[0, 448], [540, 448]], borde: COLORES.cafe },
      ...tablas([494, 540, 586, 632]),
      // El mástil, su travesaño y la vela recogida, atada con tres cuerdas.
      { caja: [256, 90, 28, 420], color: POSTE, borde: COLORES.cafe },
      { elipse: [270, 510, 30, 9], color: POSTE, borde: COLORES.cafe },
      { caja: [122, 164, 296, 14], color: POSTE, borde: COLORES.cafe },
      { elipse: [270, 198, 138, 24], color: COLORES.crema, borde: COLORES.cafe },
      ...[190, 270, 350].map((x) => ({ caja: [x - 6, 168, 12, 54], color: SOGA, borde: COLORES.cafe, grosor: 2 })),
    ],
  },

  // La meta de la amarra: una cuerda que da una vuelta.
  'meta-amarra': {
    piezas: [
      { linea: VUELTA, borde: COLORES.cafe, grosor: 8 },
      { linea: VUELTA, borde: SOGA, grosor: 3 },
    ],
  },
};
