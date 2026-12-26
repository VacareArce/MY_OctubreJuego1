// Pinta los dibujos de un capítulo, pieza por pieza y en orden: cada pieza es una forma hecha con código o una imagen.
//
// Un dibujo es siempre su lista de piezas (capitulos/capitulo-1-bocetos.js). Poner una imagen es escribirla en la lista: nunca
// se cambia sola por otra que se llame igual, porque con ella desaparecería lo que es la clave de un acertijo.
import Phaser from 'phaser';
import { COLORES } from '../../comun/config.js';
import { crucesDe, curva, tramoCerca } from './cuerdas.js';
import { caberEnCaja } from './encaje.js';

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

// Pinta una forma (una caja, una elipse, un contorno o una línea) con su relleno y su borde.
function pintarForma(grafico, { caja, elipse, puntos, linea, color, borde, grosor = GROSOR }) {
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

// Las formas seguidas se pintan juntas en un mismo «lienzo» (un Graphics de Phaser), pero una imagen es un objeto aparte: lo que
// venga detrás de ella necesita otro lienzo, para quedar encima. Devuelve el que toca ahora en `dibujo` (un contenedor): el
// último o, si lo último que se puso es una imagen, o todavía no hay nada, uno nuevo.
function lienzoDe(dibujo) {
  const ultimo = dibujo.list.at(-1);
  if (ultimo instanceof Phaser.GameObjects.Graphics) return ultimo;
  const lienzo = dibujo.scene.add.graphics();
  dibujo.add(lienzo);
  return lienzo;
}

// Pone una imagen encima de lo que ya hay en `dibujo`, dentro de su `caja`. Si su archivo no bajó, no se pone nada: sin mirarlo
// antes, Phaser pondría un cuadro verde.
//
// Si la pieza lleva `clave`, la imagen se queda con ese nombre: quien tiene el dibujo la encuentra con getByName para moverla. Se
// coloca por su centro, que es alrededor de lo que gira.
function ponerImagen(dibujo, { clave: nombre, imagen: clave, caja, ancla }) {
  const { textures, add } = dibujo.scene;
  if (!textures.exists(clave)) return;
  const imagen = add.image(0, 0, clave);
  const { x, y, escala } = caberEnCaja(caja, imagen, ancla);
  imagen.setPosition(x + (imagen.width * escala) / 2, y + (imagen.height * escala) / 2).setScale(escala);
  dibujo.add(nombre ? imagen.setName(nombre) : imagen);
}

// Pone unas piezas en `dibujo`, en el orden de la lista: cada una queda encima de las anteriores.
function ponerPiezas(dibujo, piezas) {
  for (const pieza of piezas) {
    if (pieza.imagen) ponerImagen(dibujo, pieza);
    else pintarForma(lienzoDe(dibujo), pieza);
  }
}

// Vuelve a poner, en un dibujo aparte, solo las piezas de un boceto que llevan `brilla`: puesto en su mismo sitio y por
// encima del velo de la noche, se ven con su color de verdad. Los datos y lo que devuelve, como en ponerDibujo.
export function ponerBrillos(escena, clave, bocetos, { seVe = () => true } = {}) {
  const { piezas, delante = [] } = bocetos[clave];
  const dibujo = escena.add.container(0, 0);
  ponerPiezas(dibujo, [...piezas, ...delante].filter((pieza) => pieza.brilla && seVe(pieza)));
  return dibujo;
}

// Pone en la escena el dibujo que se llama `clave`. Sus coordenadas se cuentan desde (0, 0), que es su esquina o, en un icono,
// su centro.
//   bocetos = los bocetos del capítulo (capitulos/capitulo-1-bocetos.js).
//   seVe    = (opcional) función que recibe una pieza del boceto y dice si se pinta ahora. Sin ella se pintan
//             todas, también las que llevan `requiere`: la escena la pasa siempre.
// Devuelve un contenedor con todo dentro, para colocarlo, ponerle escala y profundidad, o meterlo en otro.
export function ponerDibujo(escena, clave, bocetos, { seVe = () => true } = {}) {
  const { piezas, cuerdas, cruces, suelo, delante = [] } = bocetos[clave];
  const dibujo = escena.add.container(0, 0);
  ponerPiezas(dibujo, piezas.filter(seVe));
  if (cuerdas) pintarCuerdas(lienzoDe(dibujo), { cuerdas, cruces, suelo });
  ponerPiezas(dibujo, delante.filter(seVe));
  return dibujo;
}
