// Una vista de cerca: un papel grande por encima del lugar, con su dibujo y una fila de botones. De ella salen el candado, el cuaderno y la hoja de las pistas.
//
// No es un cartel (comun/carteles.js) a propósito: de esos solo puede haber uno abierto, y encima de una vista se habla
// y, delante del candado, se abre el cuaderno. Por eso va por debajo de los carteles y por encima de todo lo demás.
// Mientras está abierta se queda con todos los toques. Qué responde en cada momento lo decide la escena (su `modo`).
import { ANCHO, ALTO, COLORES } from '../../comun/config.js';
import { crearBoton } from '../../comun/interfaz.js';
import { FILA_DE_BOTONES, VISTA } from './letreros.js';

const PROFUNDIDAD = 40; // la bandeja y lo que vuela llegan hasta 30, y los carteles van desde 60
const VELO = { color: 0x3a2a1a, alfa: 0.55 }; // lo que apaga el lugar que queda detrás: el mismo velo de los carteles

export default class Vista {
  //   botones     = los de la fila de abajo, de izquierda a derecha: [[texto, qué se hace al tocarlo], …].
  //   medidas     = (opcional) dónde van el papel y el dibujo: VISTA o HOJA (letreros.js).
  //   profundidad = (opcional) para ponerla encima de otra vista.
  //   velo        = (opcional) cuánto apaga lo de detrás, de 0 a 1.
  // El dibujo se pone después, con `poner`.
  constructor(escena, { botones, medidas = VISTA, profundidad = PROFUNDIDAD, velo = VELO.alfa }) {
    this.escena = escena;
    const { papel, dibujo } = medidas;
    const { add } = escena;
    this.contenido = add.container(dibujo.x, dibujo.y); // sus coordenadas son las del dibujo de la vista
    this.todo = add.container(0, 0, [
      add.rectangle(0, 0, ANCHO, ALTO, VELO.color, velo).setOrigin(0).setInteractive(), // tapa los toques de lo que queda detrás
      add.rectangle(papel.x + papel.ancho / 2, papel.y + papel.alto / 2, papel.ancho, papel.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
      this.contenido,
    ]);
    this.todo.setDepth(profundidad);
    this.anchoDelPapel = papel.ancho;
    this.fila = []; // los botones de abajo que hay ahora
    this.ponerBotones(botones);
  }

  // Pone los botones de la fila de abajo, como los recibe el constructor, en lugar de los que hubiera. Se reparten el ancho
  // del papel.
  ponerBotones(botones) {
    this.fila.forEach((boton) => boton.destroy());
    const { y, anchoMaximo, separacion } = FILA_DE_BOTONES;
    const ancho = Math.min(anchoMaximo, (this.anchoDelPapel - separacion * (botones.length + 1)) / botones.length);
    this.fila = botones.map(([texto, alPulsar], i) => crearBoton(this.escena, ANCHO / 2 + (i - (botones.length - 1) / 2) * (ancho + separacion), y, texto, alPulsar, ancho));
    this.todo.add(this.fila);
  }

  // Añade cosas al dibujo: quedan encima de las que ya estaban.
  poner(...cosas) {
    this.contenido.add(cosas);
    return this;
  }

  cerrar() {
    this.todo.destroy(); // y con él, todo lo que lleva dentro
  }
}
