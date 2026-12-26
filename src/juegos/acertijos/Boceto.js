// Pinta los dibujos de un capítulo: la imagen, si ya existe, o su boceto hecho con formas si todavía no.
import Phaser from 'phaser';
import { COLORES } from '../../comun/config.js';
import { crucesDe, curva, tramoCerca } from './cuerdas.js';

// Cómo se ven las cuerdas. Todas igual: el color no puede decir cuál es cuál.
const CUERDA = {
  color: 0xf6e7c4,
  borde: COLORES.cafe,
  grosor: 9, // ancho de la cuerda, sin contar el borde
  anchoBorde: 3, // el borde, a cada lado
  separacion: 4, // en un cruce, el hueco que se deja entre la de encima y la de abajo
  alcance: 24, // en un cruce, cuánto se repinta de la cuerda de encima, a cada lado del centro
};
const GROSOR = 3; // ancho del borde de una pieza, si sus datos no dicen otro
const LADOS_ELIPSE = 64; // una elipse se pinta como un contorno de tantos lados: con más, se ve más redonda

const enPuntos = (lista) => lista.map(([x, y]) => new Phaser.Math.Vector2(x, y));

// Pinta una pieza (una caja, una elipse, un contorno o una línea) con su relleno y su borde.
function pintarPieza(grafico, { caja, elipse, puntos, linea, color, borde, grosor = GROSOR }) {
  if (color !== undefined) grafico.fillStyle(color);
  if (borde !== undefined) grafico.lineStyle(grosor, borde);
  if (caja) {
    if (color !== undefined) grafico.fillRect(...caja);
    if (borde !== undefined) grafico.strokeRect(...caja);
  } else if (elipse) {
    const [x, y, rx, ry] = elipse;
    if (color !== undefined) grafico.fillEllipse(x, y, rx * 2, ry * 2, LADOS_ELIPSE);
    if (borde !== undefined) grafico.strokeEllipse(x, y, rx * 2, ry * 2, LADOS_ELIPSE);
  } else if (puntos) {
    if (color !== undefined) grafico.fillPoints(enPuntos(puntos), true);
    if (borde !== undefined) grafico.strokePoints(enPuntos(puntos), true, true);
  } else {
    grafico.strokePoints(enPuntos(linea));
  }
}

// Pinta las cuerdas. Primero todas enteras; después, en cada cruce, se vuelve a pintar un tramo de la que
// va por encima. Antes de repintarlo se pasa un trazo más ancho del color del suelo, que corta un poco la
// de abajo a los dos lados: así se ve sin dudar cuál pasa por debajo.
function pintarCuerdas(grafico, { cuerdas, cruces, suelo }) {
  const anchoTotal = CUERDA.grosor + CUERDA.anchoBorde * 2;
  const trazar = (puntos) => {
    // El trazo ancho y oscuro, y encima el más delgado y claro: lo que asoma es el borde.
    grafico.lineStyle(anchoTotal, CUERDA.borde).strokePoints(puntos);
    grafico.lineStyle(CUERDA.grosor, CUERDA.color).strokePoints(puntos);
  };
  cuerdas.forEach((cuerda) => trazar(enPuntos(curva(cuerda.puntos))));
  for (const { entre, x, y } of crucesDe(cuerdas)) {
    const { encima } = cruces.find((cruce) => entre.includes(cruce.encima) && entre.includes(cruce.debajo));
    const tramo = enPuntos(tramoCerca(cuerdas.find((cuerda) => cuerda.clave === encima), x, y, CUERDA.alcance));
    grafico.lineStyle(anchoTotal + CUERDA.separacion * 2, suelo).strokePoints(tramo);
    trazar(tramo);
  }
}

// Vuelve a pintar, en un dibujo aparte, solo las piezas de un boceto que llevan `brilla`: puesto en su mismo sitio y por
// encima del velo de la noche, se ven con su color de verdad. Con una imagen no pinta nada: lo suyo, si lo tiene, está en ella.
// Los demás datos, como en ponerDibujo. Devuelve lo que puso.
export function ponerBrillos(escena, clave, bocetos, { seVe = () => true } = {}) {
  const grafico = escena.add.graphics();
  if (escena.textures.exists(clave)) return grafico;
  const { piezas, delante = [] } = bocetos[clave];
  [...piezas, ...delante].filter((pieza) => pieza.brilla && seVe(pieza)).forEach((pieza) => pintarPieza(grafico, pieza));
  return grafico;
}

// Pone en la escena el dibujo que se llama `clave`, con su esquina o su centro en (0, 0) según sus coordenadas.
//   bocetos = los bocetos del capítulo (capitulos/capitulo-1-bocetos.js).
//   tamano  = { ancho, alto }: a qué tamaño se pone la imagen, si la hay.
//   seVe    = (opcional) función que recibe una pieza del boceto y dice si se pinta ahora. Sin ella se pintan
//             todas, también las que llevan `requiere`: la escena la pasa siempre.
//   centrado = (opcional) true para un icono: sus coordenadas se cuentan desde el centro.
// Devuelve lo que puso, para colocarlo y ponerle escala.
export function ponerDibujo(escena, clave, bocetos, { ancho, alto }, { seVe = () => true, centrado = false } = {}) {
  if (escena.textures.exists(clave)) {
    // Dentro de un contenedor, para que la escala que se le ponga después no le quite el tamaño.
    const imagen = escena.add.image(0, 0, clave).setOrigin(centrado ? 0.5 : 0).setDisplaySize(ancho, alto);
    return escena.add.container(0, 0, [imagen]);
  }
  const boceto = bocetos[clave];
  const grafico = escena.add.graphics();
  boceto.piezas.filter(seVe).forEach((pieza) => pintarPieza(grafico, pieza));
  if (boceto.cuerdas) pintarCuerdas(grafico, boceto);
  boceto.delante?.filter(seVe).forEach((pieza) => pintarPieza(grafico, pieza));
  return grafico;
}
