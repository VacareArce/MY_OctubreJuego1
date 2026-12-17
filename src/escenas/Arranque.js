// Primera escena: carga las ilustraciones y prepara las calcomanías.
import Phaser from 'phaser';
import { ANCHO, ALTO, MARCA, estiloTexto } from '../config.js';
import { ILUSTRACIONES } from '../datos/ilustraciones.js';
import { CALCOMANIAS } from '../datos/calcomanias.js';
import { GENERADAS } from '../datos/generadas.js';
import { crearCalcomania } from '../utilidades/calcomanias.js';

export default class Arranque extends Phaser.Scene {
  constructor() {
    super('Arranque');
  }

  preload() {
    this.add
      .text(ANCHO / 2, ALTO / 2, `Cargando los días de ${MARCA}…`, estiloTexto(22))
      .setOrigin(0.5);

    for (const ilustracion of ILUSTRACIONES) {
      this.load.image(ilustracion.clave, `ilustraciones/${ilustracion.archivo}`);
    }
    // Imágenes adicionales del jardín (pueden no existir todavía).
    for (const imagen of GENERADAS) {
      this.load.image(imagen.clave, `generadas/${imagen.archivo}`);
    }
  }

  create() {
    for (const datos of CALCOMANIAS) {
      crearCalcomania(this, datos);
    }
    this.scene.start('Menu');
  }
}
