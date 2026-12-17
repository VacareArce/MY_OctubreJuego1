// Pantalla que aparece al ganar o perder un nivel.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, MARCA, estiloTexto } from '../comun/config.js';
import { crearBoton } from '../comun/interfaz.js';

export default class FinNivel extends Phaser.Scene {
  constructor() {
    super('FinNivel');
  }

  init(datos) {
    this.datos = datos;
  }

  create() {
    const { gano, titulo, mensaje, repetir, siguiente } = this.datos;

    // Al ganar, el sol del día 15; al perder, la chimenea del día 2 para descansar.
    const ilustracion = this.add.image(ANCHO / 2, 190, gano ? 'dia-15' : 'dia-02').setDisplaySize(232, 290);
    this.add.rectangle(ANCHO / 2, 190, 232, 290).setStrokeStyle(4, COLORES.cafe);
    this.tweens.add({ targets: ilustracion, angle: { from: -1.5, to: 1.5 }, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.text(ANCHO / 2, 380, titulo, estiloTexto(40)).setOrigin(0.5);
    this.add.text(ANCHO / 2, 424, mensaje, estiloTexto(22, '#8a6a4a')).setOrigin(0.5);

    let y = 490;
    if (gano && siguiente) {
      crearBoton(this, ANCHO / 2, y, 'Siguiente nivel', () => this.scene.start(siguiente));
      y += 62;
    }
    crearBoton(this, ANCHO / 2, y, gano ? 'Jugar otra vez' : 'Reintentar', () => this.scene.start(repetir));
    y += 62;
    crearBoton(this, ANCHO / 2, y, 'Menú', () => this.scene.start('Menu'));

    this.add
      .text(ANCHO / 2, ALTO - 18, `ilustraciones de ${MARCA}`, estiloTexto(18, '#d9737f'))
      .setOrigin(0.5);

    this.cameras.main.fadeIn(350, 247, 236, 214);
  }
}
