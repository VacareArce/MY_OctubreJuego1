// Los bocetos del capítulo 1: dibujos temporales, hechos con formas sencillas, mientras llegan los de verdad.
//
// Cada boceto se busca por el nombre que pide el capítulo (`fondo` de un lugar, de una vista o de un candado; `icono` de
// una meta o de un objeto; `dibujo` de una página del cuaderno, de un banderín o de una rueda).
// Si el juego tiene una imagen con ese nombre (src/comun/arte.js o generadas.js), se usa la imagen y el
// boceto se ignora: para cambiarlo por un dibujo no hay que tocar ni las zonas ni la escena.
// Están anotados como temporales en docs/arte.md. Quien los pinta es Boceto.js.
//
// Las coordenadas de un lugar son las del dibujo del capítulo (540 x 675); las de una vista y las de una página, las de
// su papel (VISTA.dibujo y HOJA.dibujo, en letreros.js). Las de un icono, y las de los dibujos de los banderines, se
// cuentan desde su centro y caben en un cuadro de 40 x 40.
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
//   clave  = (opcional) un nombre, para que el revisor la encuentre. No cambia cómo se ve;
//   requiere = (opcional) condición para que se pinte, con los mismos campos que en capitulo-1.js, menos `usando`.
//              Sin ella, se pinta siempre. Así algo se ve solo de noche: `requiere: { momento: 'noche' }`;
//   brilla = (opcional) true si se pinta también por encima del velo de la noche.
//
// De noche, todo el dibujo de un lugar se ve a través de un velo azul (Acertijos.js): una pieza que solo sale de noche
// también queda detrás de él, así que su color se elige más vivo de lo que se quiere ver. La que lleva `brilla` se ve con
// su color de verdad, y por delante de todo lo demás del dibujo: va donde no haya nada que la tape. Las vistas de cerca y
// las páginas del cuaderno no llevan velo: ahí no hace falta, y su noche se pinta entera.
import { COLORES } from '../../../comun/config.js';
import { curva } from '../cuerdas.js';
import { HOJA, puntoDeRueda, RUEDA, VISTA } from '../letreros.js';
import { BANDERINES, EN_EL_CIELO, EN_EL_MAPA, estrellasDe, TAPA_DEL_BAUL } from './capitulo-1.js';

// Los colores que no están en la paleta del juego.
const CIELO = 0xfbe9c6;
const MAR = 0xa9cfca;
const OLA = 0xd3e8e2;
const MADERA = 0xe3c598; // clara, para que las cuerdas se distingan bien
const JUNTA = 0xcaa674; // la raya entre tabla y tabla
const POSTE = 0xa8754a;
const SOGA = 0xf6e7c4; // el mismo color de las cuerdas (Boceto.js)
const PARED = 0xd2ab7c; // la madera de dentro del barco, más oscura que la de la cubierta
const TELA = 0xf3cfb8; // por dentro de la hamaca; con ella resaltan la almohada blanca y el gato gris
const GRIS = 0xaeaaae; // el pelo de Lestat
const NOCHE = 0x222b57; // el cielo, de noche
const HALO = 0x46558f; // el resplandor alrededor de la luna
const MAR_DE_NOCHE = 0x35507e;
const LUNA = 0xfff6cf;
const CRISTAL = 0xdff1f2; // el del espejo
const TINTA = 0x5a3418; // los dibujos de los banderines y de las ruedas: oscuros, para que se reconozcan de lejos
const LAPIZ = 0x6f675f; // lo que ella dibuja en el cuaderno
const BAUL = 0x9a6236;
const BAUL_POR_DENTRO = 0x4f2f1b;
const PERGAMINO = 0xfdf0cf;
const ROLLO = 0xf0d9a4; // lo enrollado del mapa, arriba y abajo
const PERGAMINO_DE_NOCHE = 0x2f3b6c;
const ROLLO_DE_NOCHE = 0x273159;
const MESA_DE_NOCHE = 0x1a2140;
const RESPLANDOR = [0x2b386c, 0x3d4c86]; // el de una estrella, de fuera hacia dentro, sobre el cielo de noche
const RAYA_DEL_CIELO = 0x6f80c2; // la que une las estrellas de un grupo: se ve, pero menos que ellas
const TINTA_QUE_BRILLA = 0xd2fff1; // la del mapa: pálida por dentro y, alrededor, cada vez más oscura
const BRILLO_DE_TINTA = [0x3d5c8c, 0x55a5ab];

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

// Las piezas de una lista, pero solo cuando se cumple una condición.
const cuando = (requiere, piezas) => piezas.map((pieza) => ({ ...pieza, requiere }));
const deNoche = (piezas) => cuando({ momento: 'noche' }, piezas);

// Un espejo de mano, con el centro del cristal en (x, y) y el mango hacia abajo. `e` es su tamaño: con 1 cabe en un
// icono. Va derecho, con el marco ancho y dos brillos cruzados: inclinado y con el marco fino parecía una lupa.
const espejoDeMano = (x, y, e) => [
  { puntos: [[x - 4, y + 12], [x + 4, y + 12], [x + 3, y + 20], [x + 5, y + 25], [x - 5, y + 25], [x - 3, y + 20]].map(([px, py]) => [x + (px - x) * e, y + (py - y) * e]), color: COLORES.rosa, borde: COLORES.cafe, grosor: 2 * e },
  { elipse: [x, y - 15 * e, 4 * e, 3.5 * e], color: COLORES.mostaza, borde: COLORES.cafe, grosor: 2 * e },
  { elipse: [x, y, 13 * e, 14.5 * e], color: COLORES.rosa, borde: COLORES.cafe, grosor: 2 * e },
  { elipse: [x, y, 8.5 * e, 10 * e], color: CRISTAL, borde: COLORES.cafe, grosor: 1.5 * e },
  { linea: [[x - 5 * e, y + 3 * e], [x + 3 * e, y - 6 * e]], borde: 0xffffff, grosor: 2.5 * e },
  { linea: [[x - 1.5 * e, y + 6 * e], [x + 5 * e, y - 1.5 * e]], borde: 0xffffff, grosor: 1.5 * e },
];

// Un trozo de círculo cerrado: los puntos del borde entre dos ángulos, en grados (0 = derecha, 90 = abajo).
const trozo = (x, y, radio, desde, hasta) =>
  Array.from({ length: 25 }, (_, i) => {
    const angulo = ((desde + ((hasta - desde) * i) / 24) * Math.PI) / 180;
    return [x + Math.cos(angulo) * radio, y + Math.sin(angulo) * radio];
  });

// Una estrella de cinco puntas con el centro en (x, y): `fuera` es lo que miden sus puntas, y `dentro`, sus huecos.
const cincoPuntas = (x, y, fuera, dentro) => Array.from({ length: 10 }, (_, i) => trozo(x, y, i % 2 === 0 ? fuera : dentro, 36 * i - 90, 36 * i - 90)[0]);

// Un grupo de estrellas (como los de EN_EL_CIELO), con la raya que las une en el orden de su lista. En unas figuras la raya
// se cierra: VUELVE_A dice en qué estrella (la primera es la 0). Los colores: `raya`; `halos`, los del resplandor, de fuera
// hacia dentro (sin ellos, no se pinta); y `tinta`, el de las estrellas. Cada estrella lleva `clave: 'estrella'`: con eso el
// revisor comprueba dónde están.
const VUELVE_A = { triangulo: 0, cazo: 3 };
const grupoDeEstrellas = (grupo, radio, { raya, grosor = 2, halos = [], tinta }) => {
  const puntos = estrellasDe(grupo);
  const vuelta = puntos[VUELVE_A[grupo.figura]];
  return [
    ...halos.flatMap((color, i) => puntos.map(([x, y]) => ({ elipse: [x, y, radio * (1.6 - 0.35 * i), radio * (1.6 - 0.35 * i)], color }))),
    { linea: vuelta ? [...puntos, vuelta] : puntos, borde: raya, grosor },
    ...puntos.map(([x, y]) => ({ clave: 'estrella', puntos: cincoPuntas(x, y, radio, radio * 0.46), color: tinta })),
  ];
};

// Una lunita en cuarto creciente, con el centro en (x, y) y radio `r`: lo que queda de un círculo al morderlo otro.
const lunita = (x, y, r) => {
  const [mordida, giro, lejos] = [0.88 * r, -30, 0.5 * r]; // lo que mide el que muerde, hacia dónde queda (en grados) y a qué distancia
  const [fuera, dentro] = [(lejos ** 2 + r ** 2 - mordida ** 2) / (2 * lejos * r), (r ** 2 - lejos ** 2 - mordida ** 2) / (2 * lejos * mordida)].map((coseno) => (Math.acos(coseno) * 180) / Math.PI);
  const [centroX, centroY] = trozo(x, y, lejos, giro, giro)[0];
  return [...trozo(x, y, r, giro + fuera, giro + 360 - fuera), ...trozo(centroX, centroY, mordida, giro + 360 - dentro, giro + dentro)];
};

// Una línea a rayitas que pasa por esos puntos: rayitas de cinco pasos de la curva, con tres de hueco.
const aRayitas = (puntos) => {
  const camino = curva(puntos);
  return Array.from({ length: Math.ceil(camino.length / 8) }, (_, i) => camino.slice(i * 8, i * 8 + 6)).filter((rayita) => rayita.length > 1);
};

// Una línea de tinta que brilla: los trazos anchos y oscuros por debajo, y el fino y claro encima.
const conBrillo = (lineas) => [[BRILLO_DE_TINTA[0], 17], [BRILLO_DE_TINTA[1], 9], [TINTA_QUE_BRILLA, 4]].flatMap(([borde, grosor]) => lineas.map((linea) => ({ linea, borde, grosor })));

// El mapa, de cerca: el papel, que mide de 34 a 466 de ancho, enrollado por arriba y por abajo, y la mesa que hay detrás. Lleva
// `clave: 'papel'`: con eso el revisor comprueba que las estrellas caben en él.
const papelDelMapa = (mesa, papel, rollo) => [
  { caja: [0, 0, VISTA.dibujo.ancho, VISTA.dibujo.alto], color: mesa },
  { clave: 'papel', puntos: [[34, 24], [466, 24], [461, 150], [467, 262], [462, 380], [466, 486], [34, 486], [39, 370], [33, 250], [38, 140]], color: papel, borde: COLORES.cafe, grosor: 4 },
  ...[8, 466].map((y) => ({ caja: [20, y, 460, 34], color: rollo, borde: COLORES.cafe, grosor: 4 })),
];
const LUNITA_DEL_MAPA = lunita(405, 100, 30);
// El primer tramo del viaje: sale del puerto, abajo a la derecha, y acaba al pie de las estrellas.
const PUERTO = [400, 410];
const RUTA = [[374, 420], [316, 432], [256, 420], [214, 376], [244, 324], [304, 298], [318, 258], [276, 236], [224, 254]];

// La hamaca: el borde de atrás y el de adelante, que cuelgan de los mismos dos nudos.
const NUDOS = [[134, 336], [524, 336]];
const ATRAS = curva([NUDOS[0], [226, 390], [329, 404], [432, 390], NUDOS[1]]);
const ADELANTE = curva([NUDOS[0], [196, 440], [329, 494], [462, 440], NUDOS[1]]);
const ORILLA = curva([NUDOS[0], [192, 452], [329, 512], [466, 452], NUDOS[1]]); // por fuera, la tela que cuelga

// La almohada, con un piquito en cada esquina. Se escribe derecha y se gira para que siga la hamaca.
const girar = (puntos, x, y, grados) => {
  const [seno, coseno] = [Math.sin((grados * Math.PI) / 180), Math.cos((grados * Math.PI) / 180)];
  return puntos.map(([dx, dy]) => [x + dx * coseno - dy * seno, y + dx * seno + dy * coseno]);
};
const enLaAlmohada = (puntos) => girar(curva(puntos), 455, 403, -27);
const ALMOHADA = enLaAlmohada([[-45, -27], [-26, -24], [0, -25], [26, -24], [45, -27], [42, -12], [43, 0], [42, 12], [45, 27], [26, 24], [0, 25], [-26, 24], [-45, 27], [-42, 12], [-43, 0], [-42, -12], [-45, -27]]);

const COLA = curva([[308, 428], [292, 448], [258, 456], [226, 444]]); // la cola de Lestat, sobre su cuerpo

// La vela del barco. Recogida, la sujetan tres vueltas de cuerda que suben hasta un mismo nudo, en el mástil.
const VUELTAS_DE_LA_VELA = [190, 270, 350];
const NUDO = [270, 122];
const CUERDA_SUELTA = curva([[262, 104], [246, 122], [252, 142], [240, 160]]); // lo que queda del nudo al deshacerlo
// Suelta, cuelga del travesaño: por los lados se mete un poco y abajo se hincha.
const VELA_SUELTA = [
  ...curva([[134, 177], [152, 236], [157, 296], [154, 346]]),
  ...curva([[154, 346], [212, 362], [270, 367], [328, 362], [386, 346]]).slice(1),
  ...curva([[386, 346], [383, 296], [388, 236], [406, 177]]).slice(1),
];

const VUELTA = curva([[-16, 12], [-2, 6], [10, -6], [0, -15], [-10, -6], [2, 6], [16, 12]]); // la cuerda del icono

// Lleva unas piezas a otro sitio y a otro tamaño: su (0, 0) queda en (x, y), y miden `e` veces más.
const colocar = (piezas, x, y, e) => {
  const mover = (puntos) => puntos?.map(([px, py]) => [x + px * e, y + py * e]);
  const enCuatro = (cuatro) => cuatro && [x + cuatro[0] * e, y + cuatro[1] * e, cuatro[2] * e, cuatro[3] * e];
  return piezas.map(({ caja, elipse, puntos, linea, grosor = 3, ...resto }) => {
    const forma = Object.entries({ caja: enCuatro(caja), elipse: enCuatro(elipse), puntos: mover(puntos), linea: mover(linea) });
    return { ...resto, ...Object.fromEntries(forma.filter(([, valor]) => valor)), grosor: grosor * e };
  });
};

// Los dibujos de los banderines, que son también los de las ruedas del candado. Cada uno es una silueta de un solo color
// (`tinta`) con algún detalle en el de su fondo (`claro`): se distinguen por la forma, no por el color.
const DIBUJOS = {
  'dibujo-pez': (tinta, claro) => [
    { elipse: [-4, 0, 14, 10], color: tinta },
    { puntos: [[6, 0], [19, -11], [15, 0], [19, 11]], color: tinta },
    { puntos: [[-8, -8], [4, -15], [5, -7]], color: tinta },
    { elipse: [-11, -3, 2.2, 2.2], color: claro },
    { linea: curva([[-5, -6], [-2.5, 0], [-5, 6]]), borde: claro, grosor: 1.8 },
  ],
  // Una venera: cinco gajos que salen de la bisagra, con una raya entre uno y otro.
  'dibujo-concha': (tinta, claro) => {
    const gajo = (i) => -155 + 26 * i; // el ángulo donde empieza cada gajo
    const orilla = Array.from({ length: 5 }, (_, i) => trozo(...trozo(0, 14, 24, gajo(i) + 13, gajo(i) + 13)[0], 6, gajo(i) - 90 + 13, gajo(i) + 90 + 13)).flat();
    return [
      { puntos: [[0, 16], ...orilla], color: tinta },
      { puntos: [[-5, 11], [5, 11], [9, 19], [-9, 19]], color: tinta },
      ...[1, 2, 3, 4].map((i) => ({ linea: [trozo(0, 14, 7, gajo(i), gajo(i))[0], trozo(0, 14, 27, gajo(i), gajo(i))[0]], borde: claro, grosor: 1.8 })),
    ];
  },
  'dibujo-ancla': (tinta) => [
    { elipse: [0, -14.5, 3.6, 3.6], borde: tinta, grosor: 3 },
    { linea: [[0, -11], [0, 15]], borde: tinta, grosor: 4.5 },
    { linea: [[-8, -6], [8, -6]], borde: tinta, grosor: 4 },
    { linea: curva([[-15, 3], [-11, 12], [0, 16.5], [11, 12], [15, 3]]), borde: tinta, grosor: 4.5 },
    ...[-1, 1].map((lado) => ({ puntos: [[lado * 20, 6], [lado * 15.5, -4], [lado * 9, 5]], color: tinta })),
  ],
  'dibujo-huella': (tinta) => [
    { puntos: curva([[0, 0], [7, 4], [11, 11], [7, 17], [0, 15.5], [-7, 17], [-11, 11], [-7, 4], [0, 0]]), color: tinta },
    ...[[-14.5, -1, 3.8, 5.4], [-5.5, -11, 4.2, 6.2], [5.5, -11, 4.2, 6.2], [14.5, -1, 3.8, 5.4]].map((elipse) => ({ elipse, color: tinta })),
  ],
};

// Las formas de los banderines: el contorno, contado desde el centro de su borde de arriba y con 1 de ancho. Cuelgan, así
// que lo que las distingue es cómo terminan por abajo: en punta, rectas, en dos puntas o redondas.
const FORMAS_DE_BANDERIN = {
  triangulo: { contorno: [[-0.5, 0], [0.5, 0], [0, 1.15]], dibujo: { y: 0.33, lado: 0.48 } },
  cuadrado: { contorno: [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]], dibujo: { y: 0.5, lado: 0.66 } },
  golondrina: { contorno: [[-0.5, 0], [0.5, 0], [0.5, 1.15], [0, 0.8], [-0.5, 1.15]], dibujo: { y: 0.41, lado: 0.62 } },
  redondo: { contorno: [[-0.5, 0], [0.5, 0], ...trozo(0, 0.55, 0.5, 0, 180)], dibujo: { y: 0.48, lado: 0.64 } },
};

// Un banderín que cuelga del punto (x, y), con ese ancho; sin `dibujo`, va liso. Los colores: `tela` y `borde` son los del
// banderín; `tinta`, el de su dibujo. Una forma o un dibujo que no estén en las listas de arriba no se pintan. Cada pieza
// lleva en `clave` de qué banderín o de qué dibujo es: con eso el revisor nota si falta alguno (grupo 4c).
const banderin = ({ forma, dibujo }, x, y, ancho, { tela, borde = COLORES.cafe, grosor = 3, tinta = TINTA }) => {
  const suya = FORMAS_DE_BANDERIN[forma];
  if (!suya) return [];
  const { y: centro, lado } = suya.dibujo;
  return [
    { clave: `banderin-${forma}`, puntos: suya.contorno.map(([px, py]) => [x + px * ancho, y + py * ancho]), color: tela, borde, grosor },
    ...colocar(DIBUJOS[dibujo]?.(tinta, tela) ?? [], x, y + centro * ancho, (lado * ancho) / 40).map((pieza) => ({ ...pieza, clave: `dentro-${dibujo}` })),
  ];
};
// La tela de cada uno. Es solo para alegrar el muelle: en la tapa del baúl todos son del mismo color.
const TELAS = [COLORES.rosa, COLORES.crema, COLORES.mostaza, COLORES.verde];

// Una X pintada, con el centro en (x, y); `medio` es lo que mide cada brazo.
const equis = (x, y, medio, grosor) => [-1, 1].map((lado) => ({ linea: [[x - medio, y - medio * lado], [x + medio, y + medio * lado]], borde: COLORES.rosa, grosor }));

// Los contornos de la tapa del baúl: en la cubierta y de cerca.
const TAPA_LEJOS = [[25, 522], [25, 494], ...curva([[25, 494], [58, 474], [106, 468], [154, 474], [187, 494]]), [187, 522]];
const TAPA_CERCA = [[8, RUEDA.tapa], [8, 62], ...curva([[8, 62], [110, 18], [250, 4], [390, 18], [492, 62]]), [492, RUEDA.tapa]];

export const BOCETOS_1 = {
  // Los dibujos sueltos: son lo que enseñan las ruedas del candado.
  ...Object.fromEntries(Object.entries(DIBUJOS).map(([clave, pintar]) => [clave, { piezas: pintar(TINTA, COLORES.crema) }])),

  'capitulo-1-muelle': {
    piezas: [
      { caja: [0, 0, 540, 130], color: CIELO },
      { caja: [0, 130, 540, 120], color: MAR },
      ...deNoche([{ caja: [0, 0, 540, 130], color: NOCHE }, { caja: [0, 130, 540, 120], color: MAR_DE_NOCHE }]),
      { linea: [[250, 160], [280, 154], [310, 160], [340, 154]], borde: OLA },
      { linea: [[480, 172], [505, 166], [530, 172]], borde: OLA },
      // Las tablas del muelle.
      { caja: [0, 246, 540, 429], color: MADERA },
      { linea: [[0, 246], [540, 246]], borde: COLORES.cafe },
      ...tablas([304, 362, 420, 478, 536, 594, 652]),
      // El barco: el mástil, el casco con su franja y la argolla de donde sale su cuerda.
      { caja: [117, 66, 10, 104], color: POSTE, borde: COLORES.cafe },
      { puntos: [[18, 166], [226, 166], [196, 240], [52, 240]], color: COLORES.cafe },
      { puntos: [[22, 176], [222, 176], [217, 188], [27, 188]], color: COLORES.crema },
      { clave: 'argolla', elipse: [138, 214, 9, 9], borde: COLORES.mostaza, grosor: 4 },
      // La cuerda de los banderines, del mástil hacia la derecha, y los cuatro que cuelgan de ella.
      { linea: curva([[122, 70], [335, 69], [545, 60]]), borde: COLORES.cafe, grosor: 4 },
      ...BANDERINES.flatMap((uno, i) => banderin(uno, 254 + 81 * i, 66, 72, { tela: TELAS[i] })),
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
      ...deNoche([
        { caja: [0, 0, 540, 330], color: NOCHE },
        { caja: [0, 330, 540, 120], color: MAR_DE_NOCHE },
        ...EN_EL_CIELO.flatMap((grupo) => grupoDeEstrellas(grupo, 13, { raya: RAYA_DEL_CIELO, halos: RESPLANDOR, tinta: LUNA })).map((pieza) => ({ ...pieza, brilla: true })),
      ]),
      { linea: [[40, 362], [75, 355], [110, 362], [145, 355]], borde: OLA },
      { linea: [[390, 372], [425, 365], [460, 372], [495, 365]], borde: OLA },
      // La baranda.
      ...[30, 110, 190, 350, 430, 510].map((x) => ({ caja: [x - 7, 392, 14, 60], color: POSTE, borde: COLORES.cafe })),
      { caja: [-6, 380, 552, 16], color: POSTE, borde: COLORES.cafe },
      // El piso de la cubierta.
      { caja: [0, 448, 540, 227], color: MADERA },
      { linea: [[0, 448], [540, 448]], borde: COLORES.cafe },
      ...tablas([494, 540, 586, 632]),
      // La escotilla por la que se baja al camarote, abierta, con la punta de su escalera.
      { puntos: [[385, 515], [495, 515], [509, 567], [371, 567]], color: COLORES.cafe },
      { puntos: [[394, 523], [486, 523], [497, 559], [383, 559]], color: 0x4f2f1b },
      ...[418, 454].map((x) => ({ caja: [x, 502, 8, 56], color: POSTE })),
      ...[514, 530, 546].map((y) => ({ caja: [418, y, 44, 6], color: POSTE })),
      // Un barril, a la derecha, al pie de la baranda.
      { puntos: [...curva([[464, 426], [454, 466], [464, 508]]), ...curva([[528, 508], [538, 466], [528, 426]])], color: POSTE, borde: COLORES.cafe },
      { linea: [[458, 446], [534, 446]], borde: COLORES.cafe, grosor: 4 },
      { linea: [[458, 488], [534, 488]], borde: COLORES.cafe, grosor: 4 },
      { elipse: [496, 426, 32, 9], color: 0xc79566, borde: COLORES.cafe },
      // El baúl, a la izquierda. Abierto, se ve la tapa por dentro y el fondo vacío.
      ...cuando({ hecho: ['abrir-baul'] }, [
        { puntos: [[25, 522], [34, 456], [178, 456], [187, 522]], color: BAUL, borde: COLORES.cafe },
        { puntos: [[38, 514], [45, 466], [167, 466], [174, 514]], color: BAUL_POR_DENTRO },
      ]),
      { caja: [25, 522, 162, 68], color: BAUL, borde: COLORES.cafe },
      { linea: [[25, 556], [187, 556]], borde: BAUL_POR_DENTRO, grosor: 2 },
      ...cuando({ hecho: ['abrir-baul'] }, [{ puntos: [[36, 522], [176, 522], [168, 534], [44, 534]], color: BAUL_POR_DENTRO }]),
      ...cuando({ sinHacer: ['abrir-baul'] }, [
        { puntos: TAPA_LEJOS, color: BAUL, borde: COLORES.cafe },
        ...equis(106, 495, 13, 8),
      ]),
      ...[31, 169].map((x) => ({ caja: [x, 524, 12, 65], color: COLORES.mostaza, borde: COLORES.cafe, grosor: 2 })),
      ...cuando({ sinHacer: ['abrir-baul'] }, [
        { elipse: [106, 525, 8, 11], borde: COLORES.cafe, grosor: 5 },
        { caja: [91, 526, 30, 24], color: COLORES.mostaza, borde: COLORES.cafe },
      ]),
      // El mástil y su travesaño.
      { caja: [256, 84, 28, 426], color: POSTE, borde: COLORES.cafe },
      { elipse: [270, 510, 30, 9], color: POSTE, borde: COLORES.cafe },
      { caja: [122, 164, 296, 14], color: POSTE, borde: COLORES.cafe },
      // La vela recogida, con sus vueltas de cuerda y el nudo que las sujeta todas.
      ...cuando({ sinHacer: ['soltar-vela'] }, [
        { elipse: [270, 198, 138, 24], color: COLORES.crema, borde: COLORES.cafe },
        ...VUELTAS_DE_LA_VELA.flatMap((x) => [
          { linea: [NUDO, [x, 168]], borde: COLORES.cafe, grosor: 8 },
          { linea: [NUDO, [x, 168]], borde: SOGA, grosor: 4 },
          { caja: [x - 6, 168, 12, 54], color: SOGA, borde: COLORES.cafe, grosor: 2 },
        ]),
        // (el nudo: dos lazos, las dos puntas y el centro)
        { linea: [[262, 124], [248, 146]], borde: COLORES.cafe, grosor: 9 },
        { linea: [[278, 124], [292, 146]], borde: COLORES.cafe, grosor: 9 },
        { linea: [[262, 124], [249, 144]], borde: SOGA, grosor: 4 },
        { linea: [[278, 124], [291, 144]], borde: SOGA, grosor: 4 },
        { elipse: [246, 112, 19, 13], color: SOGA, borde: COLORES.cafe },
        { elipse: [294, 112, 19, 13], color: SOGA, borde: COLORES.cafe },
        ...[246, 294].map((x) => ({ elipse: [x, 112, 9, 5], color: CIELO, borde: COLORES.cafe, grosor: 2 })),
        { elipse: [...NUDO, 14, 13], color: SOGA, borde: COLORES.cafe },
      ]),
      // (de noche, por dentro de los lazos también se ve el cielo oscuro)
      ...cuando({ momento: 'noche', sinHacer: ['soltar-vela'] }, [246, 294].map((x) => ({ elipse: [x, 112, 8, 4], color: NOCHE }))),
      // La vela suelta, y la cuerda deshecha que queda colgando del mástil.
      ...cuando({ hecho: ['soltar-vela'] }, [
        { puntos: VELA_SUELTA, color: COLORES.crema, borde: COLORES.cafe },
        { linea: curva([[152, 236], [270, 246], [388, 236]]), borde: JUNTA, grosor: 2 },
        { linea: curva([[157, 296], [270, 310], [383, 296]]), borde: JUNTA, grosor: 2 },
        { linea: CUERDA_SUELTA, borde: COLORES.cafe, grosor: 8 },
        { linea: CUERDA_SUELTA, borde: SOGA, grosor: 4 },
      ]),
    ],
  },

  'capitulo-1-camarote': {
    piezas: [
      // La pared de tablas y el piso.
      { caja: [0, 0, 540, 520], color: PARED },
      ...[60, 120, 180, 240, 300, 360, 420, 480].map((x) => ({ linea: [[x, 0], [x, 520]], borde: 0xbd9464, grosor: 2 })),
      { caja: [0, 520, 540, 155], color: MADERA },
      { linea: [[0, 520], [540, 520]], borde: COLORES.cafe },
      ...tablas([566, 612, 658]),
      // La escalera por la que se sube a la cubierta.
      ...[150, 200, 250, 300, 350, 400, 450, 500].map((y) => ({ caja: [36, y, 72, 10], color: POSTE, borde: COLORES.cafe, grosor: 2 })),
      ...[28, 104].map((x) => ({ caja: [x, 60, 12, 482], color: POSTE, borde: COLORES.cafe })),
      // El ojo de buey, de día: el cielo, el sol y el mar.
      { elipse: [330, 214, 62, 62], color: CIELO },
      { elipse: [352, 190, 17, 17], color: COLORES.mostaza },
      { puntos: trozo(330, 214, 62, 15, 165), color: MAR },
      { linea: [[292, 246], [306, 242], [320, 246], [334, 242]], borde: OLA },
      // De noche, encima: el cielo oscuro, la luna y su brillo en el mar.
      ...deNoche([
        { elipse: [330, 214, 62, 62], color: NOCHE },
        { elipse: [346, 192, 32, 32], color: HALO },
        { elipse: [346, 192, 23, 23], color: LUNA },
        { puntos: trozo(330, 214, 62, 15, 165), color: MAR_DE_NOCHE },
        ...[[238, 17], [247, 11], [256, 6]].map(([y, medio]) => ({ linea: [[346 - medio, y], [346 + medio, y]], borde: LUNA })),
      ]),
      // El marco del ojo de buey, con sus tornillos.
      { elipse: [330, 214, 70, 70], borde: COLORES.mostaza, grosor: 16 },
      { elipse: [330, 214, 79, 79], borde: COLORES.cafe },
      { elipse: [330, 214, 61, 61], borde: COLORES.cafe },
      ...[45, 135, 225, 315].map((giro) => ({ elipse: [...trozo(330, 214, 70, giro, giro)[0], 4, 4], color: COLORES.cafe })),
      // Las dos cuerdas de las que cuelga la hamaca.
      { linea: [[126, 296], NUDOS[0]], borde: COLORES.cafe, grosor: 7 },
      { linea: [[532, 296], NUDOS[1]], borde: COLORES.cafe, grosor: 7 },
      // La hamaca: la tela que cuelga por fuera y, encima, el hueco donde se duerme.
      { puntos: [...ORILLA, ...[...ATRAS].reverse()], color: COLORES.rosa, borde: COLORES.cafe },
      { puntos: [...ATRAS, ...[...ADELANTE].reverse()], color: TELA, borde: COLORES.cafe },
      // La mitad libre: una almohada vacía.
      { puntos: ALMOHADA, color: 0xffffff, borde: COLORES.cafe },
      // (los pliegues de las esquinas y el hueco de la cabeza)
      ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([h, v]) => ({ linea: enLaAlmohada([[h * 38, v * 21], [h * 27, v * 13]]), borde: JUNTA, grosor: 2 })),
      { linea: enLaAlmohada([[-14, -3], [0, 5], [14, -3]]), borde: JUNTA, grosor: 2 },
      // Lestat, dormido en la otra mitad: el cuerpo, la cola que lo rodea, las orejas, la cabeza y la cara.
      { elipse: [252, 420, 62, 38], color: GRIS, borde: COLORES.cafe },
      { linea: COLA, borde: COLORES.cafe, grosor: 19 },
      { linea: COLA, borde: GRIS, grosor: 13 },
      { puntos: [[166, 392], [170, 362], [190, 378]], color: GRIS, borde: COLORES.cafe },
      { puntos: [[204, 376], [224, 362], [226, 392]], color: GRIS, borde: COLORES.cafe },
      { elipse: [197, 402, 36, 30], color: GRIS, borde: COLORES.cafe },
      { linea: [[176, 402], [182, 406], [188, 402]], borde: COLORES.cafe },
      { linea: [[204, 402], [210, 406], [216, 402]], borde: COLORES.cafe },
      { elipse: [196, 412, 4, 3], color: COLORES.cafe },
      // «Zzz»: se entiende en cualquier idioma.
      ...[[212, 340, 9], [228, 318, 12], [248, 290, 16]].map(([x, y, lado]) => ({ linea: [[x, y], [x + lado, y], [x, y + lado], [x + lado, y + lado]], borde: COLORES.cafe })),
      // La mesa, delante de todo, y el espejo de mano mientras no se recoja.
      ...[440, 516].map((x) => ({ caja: [x - 5, 552, 10, 50], color: POSTE, borde: COLORES.cafe })),
      { puntos: [[440, 534], [524, 534], [536, 552], [428, 552]], color: 0xc79566, borde: COLORES.cafe },
      { caja: [428, 552, 108, 9], color: POSTE, borde: COLORES.cafe },
      ...cuando({ sinHacer: ['recoger-espejo'] }, espejoDeMano(482, 505, 1.6)),
    ],
  },

  // Los banderines, de cerca: los mismos cuatro, en dos cuerdas. El cielo es el de la hora que sea.
  'vista-banderines': {
    piezas: [
      { caja: [0, 0, VISTA.dibujo.ancho, VISTA.dibujo.alto], color: CIELO },
      ...deNoche([{ caja: [0, 0, VISTA.dibujo.ancho, VISTA.dibujo.alto], color: NOCHE }]),
      ...[30, 268].map((y) => ({ linea: curva([[0, y - 6], [VISTA.dibujo.ancho / 2, y + 2], [VISTA.dibujo.ancho, y - 6]]), borde: COLORES.cafe, grosor: 6 })),
      ...BANDERINES.flatMap((uno, i) => banderin(uno, i % 2 === 0 ? 132 : 368, i < 2 ? 30 : 268, 178, { tela: TELAS[i], grosor: 5 })),
    ],
  },

  // Lo que ella dibuja en el cuaderno: los mismos, en fila y a lápiz.
  'cuaderno-banderines': {
    piezas: [
      { linea: curva([[0, 50], [115, 56], [230, 54], [345, 56], [HOJA.dibujo.ancho, 49]]), borde: LAPIZ, grosor: 3 },
      ...BANDERINES.flatMap((uno, i) => banderin(uno, 57 + 115 * i, 55, 106, { tela: 0xffffff, borde: LAPIZ, tinta: LAPIZ })),
    ],
  },

  // El mapa, de cerca. De día está en blanco, salvo la lunita. De noche se ve la tinta: el camino, desde el puerto (un
  // redondel) hasta las estrellas, y la lunita también brilla.
  'vista-mapa': {
    piezas: [
      ...papelDelMapa(0xc79566, PERGAMINO, ROLLO),
      { puntos: LUNITA_DEL_MAPA, color: COLORES.cafe },
      ...deNoche([
        ...papelDelMapa(MESA_DE_NOCHE, PERGAMINO_DE_NOCHE, ROLLO_DE_NOCHE),
        ...[44, 36].map((radio, i) => ({ elipse: [402, 102, radio, radio], color: [0x384779, 0x46558f][i] })),
        { puntos: LUNITA_DEL_MAPA, color: LUNA },
        ...conBrillo(aRayitas(RUTA)),
        ...[[18, BRILLO_DE_TINTA[0]], [14, BRILLO_DE_TINTA[1]], [9, TINTA_QUE_BRILLA]].map(([radio, color]) => ({ elipse: [...PUERTO, radio, radio], color })),
        ...grupoDeEstrellas(EN_EL_MAPA, 18, { raya: BRILLO_DE_TINTA[1], grosor: 4, halos: [0x36497f, BRILLO_DE_TINTA[0]], tinta: TINTA_QUE_BRILLA }),
      ]),
    ],
  },

  // Lo que ella copia en el cuaderno: el mismo grupo, al derecho y a lápiz.
  'cuaderno-estrellas': {
    piezas: grupoDeEstrellas({ ...EN_EL_MAPA, x: HOJA.dibujo.ancho / 2, y: HOJA.dibujo.alto / 2 }, 16, { raya: LAPIZ, grosor: 3, tinta: LAPIZ }),
  },

  // El baúl, de cerca: la tapa, con su X y sus tres banderines pintados, y el frente, donde cuelga el candado
  // (Candado.js). Cada banderín queda encima de su rueda.
  'vista-baul': {
    piezas: [
      { caja: [8, RUEDA.tapa, 484, VISTA.dibujo.alto - RUEDA.tapa], color: BAUL, borde: COLORES.cafe, grosor: 4 },
      ...[270, 350, 430].map((y) => ({ linea: [[8, y], [492, y]], borde: BAUL_POR_DENTRO, grosor: 2 })),
      { puntos: TAPA_CERCA, color: BAUL, borde: COLORES.cafe, grosor: 4 },
      ...equis(250, 38, 17, 11),
      ...TAPA_DEL_BAUL.flatMap((forma, i) => banderin({ forma }, puntoDeRueda(i, TAPA_DEL_BAUL.length).x, 78, 92, { tela: COLORES.crema, borde: BAUL_POR_DENTRO, grosor: 4 })),
      { linea: [[8, RUEDA.tapa], [492, RUEDA.tapa]], borde: COLORES.cafe, grosor: 6 },
    ],
  },

  // La meta de la amarra: una cuerda que da una vuelta.
  'meta-amarra': {
    piezas: [
      { linea: VUELTA, borde: COLORES.cafe, grosor: 8 },
      { linea: VUELTA, borde: SOGA, grosor: 3 },
    ],
  },

  // La meta de la vela: un barquito con la vela suelta.
  'meta-vela': {
    piezas: [
      { linea: [[0, -17], [0, 10]], borde: COLORES.cafe },
      { puntos: [[3, -15], [15, 6], [3, 6]], color: 0xffffff, borde: COLORES.cafe, grosor: 2 },
      { puntos: [[-3, -10], [-12, 6], [-3, 6]], color: 0xffffff, borde: COLORES.cafe, grosor: 2 },
      { puntos: [[-16, 10], [16, 10], [10, 17], [-10, 17]], color: POSTE, borde: COLORES.cafe, grosor: 2 },
    ],
  },

  // La meta del rumbo: una estrella.
  'meta-rumbo': {
    piezas: [
      { puntos: cincoPuntas(0, 1, 17, 7.5), color: 0xffffff, borde: COLORES.cafe, grosor: 2 },
    ],
  },

  // El espejo de mano, en la bandeja.
  'objeto-espejo': { piezas: espejoDeMano(0, -4, 0.85) },

  // El mapa, en la bandeja: un papel enrollado por arriba y por abajo, en blanco salvo una lunita en una esquina.
  'objeto-mapa': {
    piezas: [
      { caja: [-14, -14, 28, 28], color: PERGAMINO, borde: COLORES.cafe, grosor: 2 },
      { elipse: [6, -5, 5, 5], color: COLORES.cafe },
      { elipse: [8.5, -6.5, 4.5, 4.5], color: PERGAMINO },
      ...[-19, 12].map((y) => ({ caja: [-17, y, 34, 7], color: ROLLO, borde: COLORES.cafe, grosor: 2 })),
    ],
  },
};
