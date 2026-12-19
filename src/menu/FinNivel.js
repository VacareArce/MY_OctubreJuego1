// Pantalla que aparece al ganar o perder.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, estiloTexto } from '../comun/config.js';
import { crearBoton } from '../comun/interfaz.js';
import { crearCredito } from '../comun/creditos.js';
import { t } from '../comun/idioma.js';
import { minijuego, menuDe } from './minijuegos.js';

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

    // titulo y mensaje pueden llegar ya traducidos o como { es, en } / clave: t() acepta todo.
    this.add.text(ANCHO / 2, 380, t(titulo), estiloTexto(40)).setOrigin(0.5);
    this.add.text(ANCHO / 2, 424, t(mensaje), estiloTexto(22, '#8a6a4a')).setOrigin(0.5);

    let y = 490;
    if (gano && siguiente) {
      // Si lo que sigue es otro nivel del mismo minijuego, se entra directo;
      // si es otro minijuego, se va a su portada.
      const mismo = minijuego(siguiente) === minijuego(repetir);
      crearBoton(this, ANCHO / 2, y, t(mismo ? 'menu.siguienteNivel' : 'menu.siguienteMinijuego'), () =>
        mismo ? this.scene.start(siguiente) : this.scene.start('Portada', { juego: minijuego(siguiente).clave })
      );
      y += 62;
    }
    crearBoton(this, ANCHO / 2, y, t(gano ? 'menu.jugarOtraVez' : 'menu.reintentar'), () => this.scene.start(repetir));
    y += 62;
    // Vuelve a la lista de minijuegos si venía de un minijuego, y al menú principal si venía de la campaña.
    crearBoton(this, ANCHO / 2, y, t('menu.botonMenu'), () => this.scene.start(menuDe(repetir)));

    crearCredito(this, ANCHO / 2, ALTO - 18, 17);

    this.cameras.main.fadeIn(350, 247, 236, 214);
  }
}
