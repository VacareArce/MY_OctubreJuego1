// Los bocetos del capítulo 1: sus dibujos, escritos como listas de piezas, que son formas sencillas o imágenes.
//
// Cada boceto se busca por el nombre que pide el capítulo (`fondo` de un lugar, de una vista o de un candado; `icono` de
// una meta o de un objeto; `dibujo` de una página del cuaderno, de un banderín o de una rueda).
// Para poner una imagen se escribe como una pieza más de su lista, en vez de las formas a las que reemplaza: no hay que tocar
// ni las zonas ni la escena. Una ilustración completa es una pieza que ocupa todo el dibujo.
// Los que son temporales están anotados en docs/arte.md. Quien los pinta es Boceto.js.
//
// Las coordenadas de un lugar son las del dibujo del capítulo (540 x 675); las de una vista y las de una página, las de
// su papel (VISTA.dibujo y HOJA.dibujo, en letreros.js). Las de un icono, y las de los dibujos de los banderines, se
// cuentan desde su centro y caben en un cuadro de 40 x 40.
//
// Un boceto tiene:
//   piezas  = lo que se pinta, en orden: la primera queda al fondo.
//   cuerdas = (opcional) cuerdas que se pintan encima de las piezas, todas iguales:
//               clave  = de qué cosa sale;
//               hasta  = clave de la zona donde termina;
//               puntos = por dónde pasa. La curva se redondea sola (cuerdas.js).
//   cruces  = (si hay cuerdas) qué cuerda va por `encima` y cuál por `debajo` en cada cruce. El sitio exacto
//             del cruce no se escribe: se calcula.
//   suelo   = (si hay cuerdas) el color de lo que hay detrás de ellas; separa a las dos en cada cruce.
//   delante = (opcional) piezas que se pintan encima de las cuerdas.
//
// Una pieza puede ser una forma con sus colores:
//   caja: [x, y, ancho, alto], elipse: [x, y, radioX, radioY], puntos: [[x, y], …] (cerrada) o linea: [[x, y], …];
//   color  = relleno (sin él, solo se ve el borde);
//   borde  = color del borde o de la línea; grosor = su ancho (3 si no se dice).
// O una imagen:
//   imagen = su clave en src/comun/generadas.js o en src/comun/arte.js, donde su línea lleva `juego: 'acertijos'`. Si es un JPG,
//            es un fondo: ocupa todo el dibujo y va el primero, porque no deja ver nada de lo que tenga detrás;
//   caja   = [x, y, ancho, alto]: el hueco donde va. La imagen entra entera, tan grande como quepa y sin deformarse;
//   ancla  = (opcional) a qué lado del hueco se pega si sobra alto: 'centro' (si no se dice), 'abajo' (lo que está apoyado en
//            el suelo) o 'arriba' (lo que cuelga). A lo ancho va siempre centrada.
//   Si su archivo no baja, no se pinta. Lo que es la clave de un acertijo (las cuerdas, los banderines, las estrellas…) va
//   después de las imágenes en la lista, para que ninguna lo tape.
// Las dos pueden llevar además:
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
const CIELO = 0xfbe9c6; // el de los banderines, de cerca
const CIELO_PINTADO = 0xc7c9c6; // los colores medios del cielo y del mar de los fondos: los que se ven por el ojo de buey
const MAR_PINTADO = 0x859fab;
const OLA = 0xd3e8e2;
const MADERA = 0xd8b88c; // el color medio de las tablas del muelle (cap1-fondo-muelle.jpg)
const POSTE = 0xa8754a;
const SOMBRA = 0xb8986c; // la de una cosa sobre las tablas
const SOGA = 0xf6e7c4; // el mismo color de las cuerdas (Boceto.js)
const GRIS = 0xaeaaae; // el pelo de Lestat
const NOCHE = 0x222b57; // el cielo, de noche
const HALO = 0x46558f; // el resplandor alrededor de la luna
const MAR_DE_NOCHE = 0x35507e;
const LUNA = 0xfff6cf;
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
const PISO_DE_NOCHE = 0x5f4436; // lo que rodea al timón, a oscuras
const TRANSPARENTADO = 0xefdcb0; // la lunita del mapa, vista por detrás del papel
const MANCHA = 0x2e3263; // la tinta en la pata de Lestat

// La caja de una imagen que ocupa todo el dibujo de un lugar: los fondos. Con ellos, el horizonte queda en y = 130 en el muelle
// y en 330 en la cubierta, y el piso empieza en 246, en 448 y, en el camarote, en 520.
const TODO = [0, 0, 540, 675];

// Un poste de amarre. Los tres son la misma imagen: ninguno da pistas.
const poste = (x) => ({ imagen: 'cap1-poste', caja: [x - 44, 462, 88, 116], ancla: 'abajo' });

// Las piezas de una lista, pero solo cuando se cumple una condición.
const cuando = (requiere, piezas) => piezas.map((pieza) => ({ ...pieza, requiere }));
const deNoche = (piezas) => cuando({ momento: 'noche' }, piezas);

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

// Un renglón de garabatos, como escrito a mano deprisa: «palabras» que son solo una rayita ondulada, para que no se lea nada en
// ningún idioma. Empieza en (x, y); `largos` es lo que mide cada palabra.
const ONDA = { paso: 6, alto: [5, 3, 6, 4], hueco: 13 }; // lo que avanza cada subida o bajada, cuánto sube o baja y lo que separa dos palabras
const renglon = (x, y, largos, grosor = 2.5) =>
  largos.map((largo, i) => {
    const desde = x + largos.slice(0, i).reduce((suma, otro) => suma + otro + ONDA.hueco, 0);
    const puntos = Array.from({ length: Math.round(largo / ONDA.paso) + 1 }, (_, n) => [desde + n * ONDA.paso, y + ONDA.alto[(n + i) % 4] * (n % 2 === 0 ? 1 : -1)]);
    return { linea: curva(puntos), borde: TINTA, grosor };
  });
// Un ingrediente de la receta: un punto y su renglón.
const ingrediente = (x, y, largos) => [{ elipse: [x, y, 3.5, 3.5], color: TINTA }, ...renglon(x + 13, y, largos)];

// La pata de Lestat, que asoma por el borde derecho de la vista: el brazo, que ahí se corta, la mano y tres dedos, dos de ellos
// manchados de tinta. Debajo de cada parte va otra igual, un poco más grande y oscura: lo que sobresale es el contorno.
const BRAZO = [curva([[424, 336], [464, 341], [VISTA.dibujo.ancho, 358]]), curva([[424, 394], [462, 406], [VISTA.dibujo.ancho, 432]])]; // el borde de arriba y el de abajo
const MANO_Y_DEDOS = [[420, 365, 34, 30], [391, 344, 15, 13], [381, 365, 15, 13], [391, 386, 15, 13]];
const pataManchada = [
  ...BRAZO.map((linea) => ({ linea, borde: COLORES.cafe, grosor: 8 })),
  ...MANO_Y_DEDOS.map(([x, y, rx, ry]) => ({ elipse: [x, y, rx + 4, ry + 4], color: COLORES.cafe })),
  { puntos: [...BRAZO[0], ...[...BRAZO[1]].reverse()], color: GRIS },
  ...MANO_Y_DEDOS.map((elipse) => ({ elipse, color: GRIS })),
  ...[[388, 343, 11, 10], [377, 364, 10, 10], [394, 354, 10, 9], [404, 345, 5, 4]].map((elipse) => ({ elipse, color: MANCHA })),
  ...[[[376, 354], [398, 356]], [[376, 376], [398, 375]]].map((linea) => ({ linea, borde: COLORES.cafe })), // entre los dedos
];

// La orilla de delante de la hamaca, medida sobre su imagen, de izquierda a derecha. Lo que está dentro se ve solo por encima
// de ella: `enLaHamaca` corta un contorno por ahí, para que la tela tape el resto.
const ORILLA = [[144, 350], [160, 366], [180, 384], [200, 400], [220, 410], [240, 419], [260, 427], [280, 432], [300, 436], [340, 440]];
const enLaHamaca = (puntos) =>
  puntos.map(([x, y]) => {
    const i = Math.max(1, ORILLA.findIndex(([hasta]) => x <= hasta)); // entre qué dos puntos de la orilla cae
    const [[x0, y0], [x1, y1]] = [ORILLA[i - 1], ORILLA[i]];
    return [x, Math.min(y, y0 + ((x - x0) * (y1 - y0)) / (x1 - x0))];
  });

const COLA = curva([[300, 426], [309, 446], [304, 466], [288, 474]]); // la cola de Lestat, que cuelga por fuera

// La vela del barco. Recogida, la sujetan tres vueltas de cuerda que suben hasta un mismo nudo, en el mástil.
const VUELTAS_DE_LA_VELA = [190, 270, 350];
const NUDO = [270, 122];
// Los dos lazos del nudo: cada uno empieza y termina por dentro, debajo del centro del nudo, para que no se vea la unión.
const LAZOS = [[246, 0], [294, 180]].map(([x, desde]) => trozo(0, 0, 1, desde, desde + 360).map(([px, py]) => [x + px * 16, 112 + py * 10]));
const CUERDA_SUELTA = curva([[262, 104], [246, 122], [252, 142], [240, 160]]); // lo que queda del nudo al deshacerlo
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

// El contorno de la tapa del baúl, de cerca.
const TAPA_CERCA = [[8, RUEDA.tapa], [8, 62], ...curva([[8, 62], [110, 18], [250, 4], [390, 18], [492, 62]]), [492, RUEDA.tapa]];

export const BOCETOS_1 = {
  // Los dibujos sueltos: son lo que enseñan las ruedas del candado.
  ...Object.fromEntries(Object.entries(DIBUJOS).map(([clave, pintar]) => [clave, { piezas: pintar(TINTA, COLORES.crema) }])),

  'capitulo-1-muelle': {
    piezas: [
      { imagen: 'cap1-fondo-muelle', caja: TODO },
      ...deNoche([{ caja: [0, 0, 540, 130], color: NOCHE }, { caja: [0, 130, 540, 116], color: MAR_DE_NOCHE }]),
      { imagen: 'cap1-barco', caja: [18, 66, 208, 174], ancla: 'abajo' },
      { imagen: 'cap1-cesta', caja: [230, 178, 80, 92], ancla: 'abajo' },
      { imagen: 'cap1-boya', caja: [394, 144, 72, 90], ancla: 'abajo' },
      // La argolla del bote, de donde sale su cuerda, con un filo oscuro para que se distinga del casco.
      { elipse: [138, 219, 9, 9], borde: COLORES.cafe, grosor: 8 },
      { clave: 'argolla', elipse: [138, 219, 9, 9], borde: COLORES.mostaza, grosor: 4 },
      // La cuerda de los banderines, del mástil hacia la derecha, y los cuatro que cuelgan de ella.
      { linea: curva([[136, 71], [335, 69], [545, 60]]), borde: COLORES.cafe, grosor: 4 },
      ...BANDERINES.flatMap((uno, i) => banderin(uno, 254 + 81 * i, 66, 72, { tela: TELAS[i] })),
    ],
    cuerdas: [
      { clave: 'barco', hasta: 'poste-3', puntos: [[138, 227], [136, 262], [185, 302], [265, 330], [352, 362], [424, 404], [440, 446], [440, 500]] },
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
    delante: [poste(100), poste(270), poste(440)],
  },

  'capitulo-1-cubierta': {
    piezas: [
      { imagen: 'cap1-fondo-cubierta', caja: TODO },
      ...deNoche([
        { caja: [0, 0, 540, 330], color: NOCHE },
        { caja: [0, 330, 540, 118], color: MAR_DE_NOCHE },
        ...EN_EL_CIELO.flatMap((grupo) => grupoDeEstrellas(grupo, 13, { raya: RAYA_DEL_CIELO, halos: RESPLANDOR, tinta: LUNA })).map((pieza) => ({ ...pieza, brilla: true })),
      ]),
      { imagen: 'cap1-baranda', caja: [-6, 380, 552, 76], ancla: 'arriba' },
      { imagen: 'cap1-barril', caja: [455, 407, 84, 96], ancla: 'abajo' },
      // La escotilla por la que se baja al camarote, abierta.
      { imagen: 'cap1-escotilla', caja: [364, 491, 138, 92] },
      // El baúl, a la izquierda. La base mide lo mismo cerrado que abierto: solo cambia la tapa.
      ...cuando({ sinHacer: ['abrir-baul'] }, [{ imagen: 'cap1-baul-cerrado', caja: [31, 462, 150, 128], ancla: 'abajo' }]),
      ...cuando({ hecho: ['abrir-baul'] }, [{ imagen: 'cap1-baul-abierto', caja: [31, 431, 150, 159], ancla: 'abajo' }]),
      // El mástil, con su sombra en el piso: sin ella parecía flotar.
      { elipse: [272, 512, 37, 9], color: SOMBRA },
      { imagen: 'cap1-mastil', caja: [122, 84, 296, 435] },
      // La vela recogida: el rollo de tela y, encima, sus vueltas de cuerda y el nudo que las sujeta todas.
      ...cuando({ sinHacer: ['soltar-vela'] }, [
        { imagen: 'cap1-vela-recogida', caja: [132, 174, 276, 66] },
        ...VUELTAS_DE_LA_VELA.flatMap((x) => [
          { linea: [NUDO, [x, 172]], borde: COLORES.cafe, grosor: 8 },
          { linea: [NUDO, [x, 172]], borde: SOGA, grosor: 4 },
          { caja: [x - 6, 170, 12, 73], color: SOGA, borde: COLORES.cafe, grosor: 2 },
        ]),
        // (el nudo: dos lazos, las dos puntas y el centro. Los lazos son solo un trazo ancho: por el hueco se ve lo de detrás)
        { linea: [[262, 124], [248, 146]], borde: COLORES.cafe, grosor: 9 },
        { linea: [[278, 124], [292, 146]], borde: COLORES.cafe, grosor: 9 },
        { linea: [[262, 124], [249, 144]], borde: SOGA, grosor: 4 },
        { linea: [[278, 124], [291, 144]], borde: SOGA, grosor: 4 },
        ...LAZOS.flatMap((puntos) => [{ puntos, borde: COLORES.cafe, grosor: 9 }, { puntos, borde: SOGA, grosor: 4 }]),
        { elipse: [...NUDO, 14, 13], color: SOGA, borde: COLORES.cafe },
      ]),
      // La vela suelta, y la cuerda deshecha que queda colgando del mástil.
      ...cuando({ hecho: ['soltar-vela'] }, [
        { imagen: 'cap1-vela-suelta', caja: [134, 169, 272, 190], ancla: 'arriba' },
        { linea: CUERDA_SUELTA, borde: COLORES.cafe, grosor: 8 },
        { linea: CUERDA_SUELTA, borde: SOGA, grosor: 4 },
      ]),
    ],
  },

  'capitulo-1-camarote': {
    piezas: [
      { imagen: 'cap1-fondo-camarote', caja: TODO },
      // Lo que se ve por el ojo de buey, de día: el cielo, el sol y el mar.
      { elipse: [330, 214, 60, 60], color: CIELO_PINTADO },
      { elipse: [348, 194, 14, 14], color: COLORES.mostaza },
      { puntos: trozo(330, 214, 60, 12, 168), color: MAR_PINTADO },
      { linea: [[302, 240], [314, 236], [326, 240], [338, 236]], borde: OLA },
      // De noche, encima: el cielo oscuro, la luna y su brillo en el mar.
      ...deNoche([
        { elipse: [330, 214, 60, 60], color: NOCHE },
        { elipse: [342, 196, 26, 26], color: HALO },
        { elipse: [342, 196, 18, 18], color: LUNA },
        { puntos: trozo(330, 214, 60, 12, 168), color: MAR_DE_NOCHE },
        ...[[234, 14], [242, 9], [250, 5]].map(([y, medio]) => ({ linea: [[342 - medio, y], [342 + medio, y]], borde: LUNA })),
      ]),
      { imagen: 'cap1-ojo-de-buey', caja: [250, 134, 160, 160] },
      { imagen: 'cap1-hamaca', caja: [99, 290, 460, 212] },
      // Lestat, dormido en la mitad izquierda: la cola, que cuelga por fuera, el cuerpo, que se hunde en la tela, las orejas, la
      // cabeza, apoyada en la orilla, y la cara.
      { linea: COLA, borde: COLORES.cafe, grosor: 17 },
      { elipse: [...COLA.at(-1), 8.5, 8.5], color: COLORES.cafe },
      { linea: COLA, borde: GRIS, grosor: 11 },
      { elipse: [...COLA.at(-1), 5.5, 5.5], color: GRIS },
      { puntos: enLaHamaca(trozo(0, 0, 1, 0, 360).map(([x, y]) => [268 + x * 58, 412 + y * 38])), color: GRIS, borde: COLORES.cafe },
      { puntos: [[181, 375], [185, 345], [205, 361]], color: GRIS, borde: COLORES.cafe },
      { puntos: [[219, 359], [239, 345], [241, 375]], color: GRIS, borde: COLORES.cafe },
      { elipse: [212, 385, 34, 28], color: GRIS, borde: COLORES.cafe },
      { linea: [[191, 385], [197, 389], [203, 385]], borde: COLORES.cafe },
      { linea: [[219, 385], [225, 389], [231, 385]], borde: COLORES.cafe },
      { elipse: [211, 395, 4, 3], color: COLORES.cafe },
      // «Zzz»: se entiende en cualquier idioma.
      ...[[214, 326, 9], [230, 304, 12], [250, 276, 16]].map(([x, y, lado]) => ({ linea: [[x, y], [x + lado, y], [x, y + lado], [x + lado, y + lado]], borde: COLORES.crema })),
      // La mesa, delante de todo, y el espejo de mano mientras no se recoja.
      { imagen: 'cap1-mesa', caja: [428, 534, 108, 76], ancla: 'abajo' },
      ...cuando({ sinHacer: ['recoger-espejo'] }, [{ imagen: 'cap1-espejo', caja: [466, 477, 32, 64], ancla: 'abajo' }]),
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

  // El timón, de cerca, en el final: el cielo de noche con el mismo grupo de estrellas del mapa, el mar y, delante, el timón en su
  // soporte. La pieza lleva `clave`: así la encuentra el gesto que la hace girar (FinCapitulo.js).
  'vista-timon': {
    piezas: [
      { caja: [0, 0, VISTA.dibujo.ancho, VISTA.dibujo.alto], color: NOCHE },
      ...[[38, 52], [96, 150], [142, 34], [62, 232], [394, 40], [458, 118], [360, 170], [432, 214]].map(([x, y]) => ({ elipse: [x, y, 2, 2], color: RAYA_DEL_CIELO })),
      { caja: [0, 286, VISTA.dibujo.ancho, 170], color: MAR_DE_NOCHE },
      ...[[30, 316, 40], [404, 308, 52], [66, 366, 34], [420, 372, 44], [18, 414, 48]].map(([x, y, largo]) => ({ linea: [[x, y], [x + largo, y]], borde: HALO })),
      ...grupoDeEstrellas({ figura: EN_EL_MAPA.figura, x: VISTA.dibujo.ancho / 2, y: 98, e: 1.05 }, 15, { raya: RAYA_DEL_CIELO, grosor: 3, halos: RESPLANDOR, tinta: LUNA }),
      { caja: [0, 440, VISTA.dibujo.ancho, 70], color: PISO_DE_NOCHE },
      ...[440, 475].map((y) => ({ linea: [[0, y], [VISTA.dibujo.ancho, y]], borde: BAUL_POR_DENTRO, grosor: 4 })),
      { puntos: [[232, 330], [268, 330], [282, 470], [218, 470]], color: BAUL, borde: BAUL_POR_DENTRO, grosor: 4 },
      { clave: 'timon', imagen: 'cap1-timon', caja: [120, 198, 260, 260] },
    ],
  },

  // El mapa visto por detrás, en el final: el mismo papel, de día, con la lunita transparentándose al revés. Es una receta: un
  // rollo de canela y renglones de garabatos. Por el borde asoma una pata gris manchada de tinta, que nadie nombra.
  'vista-reverso': {
    piezas: [
      ...papelDelMapa(0xc79566, PERGAMINO, ROLLO),
      { puntos: LUNITA_DEL_MAPA.map(([x, y]) => [VISTA.dibujo.ancho - x, y]), color: TRANSPARENTADO },
      ...renglon(168, 82, [54, 36, 60], 4), // el título
      ...[[158, [48]], [188, [30]], [218, [54]], [248, [36]], [278, [48]]].flatMap(([y, largos]) => ingrediente(58, y, largos)),
      ...[[158, [30]], [188, [48]], [218, [36]], [248, [54]], [278, [30]]].flatMap(([y, largos]) => ingrediente(372, y, largos)),
      { imagen: 'cap1-rollo-de-canela', caja: [150, 112, 200, 200] },
      ...[[340, [60, 36, 72, 48]], [370, [42, 78, 54, 30]], [400, [72, 30, 48, 60]], [430, [48, 66]]].flatMap(([y, largos]) => renglon(58, y, largos)),
      ...[[352, 352, 4], [340, 366, 2.5], [356, 384, 2.5]].map(([x, y, radio]) => ({ elipse: [x, y, radio, radio], color: MANCHA })), // gotas, en el papel
      ...pataManchada,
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
  'objeto-espejo': { piezas: [{ imagen: 'cap1-espejo', caja: [-20, -19, 40, 38] }] },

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
