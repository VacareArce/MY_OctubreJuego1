// Nivel 1: se muestra una ilustración y hay que tocar a los gatos escondidos.
import Phaser from 'phaser';
import { ANCHO, ALTO, ESCALA_ILUSTRACION, estiloTexto } from '../config.js';
import { GATOS_ESCONDIDOS } from '../datos/gatosEscondidos.js';
import { crearRotulo, crearBotonMenu } from '../utilidades/interfaz.js';
import { marcarCompletado } from '../utilidades/progreso.js';

const VER_ZONAS = new URLSearchParams(window.location.search).has('debug');

export default class NivelBuscaGatos extends Phaser.Scene {
  constructor() {
    super('NivelBuscaGatos');
  }

  // init recibe los datos con que se abrió la escena (qué día toca).
  init(datos) {
    this.indice = datos.indice ?? 0;
  }

  create() {
    const dia = GATOS_ESCONDIDOS[this.indice];
    this.encontrados = 0;
    this.total = dia.gatos.length;

    // La ilustración ocupa toda la pantalla.
    const ilustracion = this.add.image(0, 0, dia.clave).setOrigin(0).setDisplaySize(ANCHO, ALTO);
    ilustracion.setInteractive();
    ilustracion.on('pointerdown', (puntero) => this.fallo(puntero.worldX, puntero.worldY));

    this.rotulo = crearRotulo(this, ANCHO / 2, 24, '');
    this.actualizarRotulo();
    crearBotonMenu(this, 52, 24);

    // Una zona invisible encima de cada gato.
    for (const gato of dia.gatos) {
      const x = gato.x * ESCALA_ILUSTRACION;
      const y = gato.y * ESCALA_ILUSTRACION;
      const r = gato.r * ESCALA_ILUSTRACION;

      const zona = this.add.circle(x, y, r, 0xffffff, VER_ZONAS ? 0.35 : 0);
      zona.setInteractive(new Phaser.Geom.Circle(r, r, r), Phaser.Geom.Circle.Contains);
      zona.once('pointerdown', () => this.acierto(zona, x, y, r));
    }

    this.cameras.main.fadeIn(350, 247, 236, 214);
  }

  actualizarRotulo() {
    this.rotulo.cambiarTexto(
      `Día ${this.indice + 1} de ${GATOS_ESCONDIDOS.length} · Gatos ${this.encontrados}/${this.total}`
    );
  }

  acierto(zona, x, y, r) {
    zona.disableInteractive();
    this.encontrados += 1;
    this.actualizarRotulo();

    // Aro que aparece alrededor del gato.
    const aro = this.add.circle(x, y, r).setStrokeStyle(5, 0xfff8e7).setScale(0.3);
    this.tweens.add({ targets: aro, scale: 1, duration: 350, ease: 'Back.easeOut' });

    // «¡miau!» que sube y se desvanece.
    const miau = this.add.text(x, y - r, '¡miau!', estiloTexto(26, '#fff8e7')).setOrigin(0.5);
    miau.setStroke('#7a4a2b', 5);
    this.tweens.add({ targets: miau, y: y - r - 40, alpha: 0, duration: 1100, onComplete: () => miau.destroy() });

    if (this.encontrados === this.total) {
      this.time.delayedCall(1300, () => this.siguienteDia());
    }
  }

  fallo(x, y) {
    const marca = this.add.text(x, y, '?', estiloTexto(30, '#fff8e7')).setOrigin(0.5);
    marca.setStroke('#7a4a2b', 5);
    this.tweens.add({ targets: marca, alpha: 0, y: y - 20, duration: 500, onComplete: () => marca.destroy() });
  }

  siguienteDia() {
    if (this.indice + 1 < GATOS_ESCONDIDOS.length) {
      this.scene.restart({ indice: this.indice + 1 });
      return;
    }
    marcarCompletado(1);
    this.scene.start('FinNivel', {
      gano: true,
      titulo: '¡Los encontraste a todos!',
      mensaje: 'Ningún gato se te escapó.',
      repetir: 'NivelBuscaGatos',
      siguiente: 'NivelCosecha',
    });
  }
}
