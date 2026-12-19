// Pantalla discreta con las versiones antiguas de un juego.
// Se abre desde la etiqueta «versiones» que hay en la esquina de cada juego.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, estiloTexto } from '../comun/config.js';
import { VERSION_ACTUAL, HISTORIA } from './historial.js';
import { crearRotulo, crearBotonMenu } from '../comun/interfaz.js';
import { t } from '../comun/idioma.js';
import { menuDe } from './minijuegos.js';

export default class Versiones extends Phaser.Scene {
  constructor() {
    super('Versiones');
  }

  // nivel = nombre de la escena del juego desde el que se abrió.
  init(datos) {
    this.nivel = datos.nivel;
  }

  create() {
    const historia = HISTORIA[this.nivel];

    const volver = crearRotulo(this, 62, 28, t('menu.volver'), 18);
    volver.list[0].setInteractive({ useHandCursor: true });
    volver.list[0].on('pointerdown', () => this.scene.start(this.nivel));
    // «← Menú» lleva a la lista de minijuegos, porque desde aquí se llegó desde un minijuego.
    crearBotonMenu(this, ANCHO - 52, 28, menuDe(this.nivel));

    this.add.text(ANCHO / 2, 84, t('menu.versiones.titulo'), estiloTexto(22, '#d9737f')).setOrigin(0.5);
    this.add.text(ANCHO / 2, 116, t(historia.nombre), estiloTexto(34)).setOrigin(0.5);

    this.crearTarjeta(190, VERSION_ACTUAL, t('menu.versionActual'), t(historia.actual), null);
    historia.antes.forEach((version, i) => {
      this.crearTarjeta(300 + i * 110, version.numero, t(version.titulo), t(version.descripcion), version);
    });

    // Las versiones antiguas solo existen en el juego publicado.
    if (import.meta.env.DEV && historia.antes.length > 0) {
      this.add
        .text(ANCHO / 2, ALTO - 16, 'En modo de desarrollo las versiones antiguas no están: se ven al publicar.', estiloTexto(14, '#8a6a4a'))
        .setOrigin(0.5);
    }
  }

  // version = null para la versión actual (no tiene botón).
  crearTarjeta(y, numero, titulo, descripcion, version) {
    const actual = version === null;
    this.add.rectangle(ANCHO / 2, y, 480, 96, actual ? 0xffffff : COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    this.add.circle(72, y, 26, actual ? COLORES.mostaza : COLORES.papel).setStrokeStyle(2, COLORES.cafe);
    this.add.text(72, y - 1, `${numero}`, estiloTexto(28)).setOrigin(0.5);
    this.add.text(112, y - 40, titulo, estiloTexto(24));
    this.add.text(112, y - 9, descripcion, estiloTexto(16, '#8a6a4a')).setLineSpacing(-3);
    if (actual) return;

    const fondo = this.add.rectangle(452, y, 76, 40, COLORES.mostaza).setStrokeStyle(2, COLORES.cafe);
    this.add.text(452, y - 1, t('menu.verVersion'), estiloTexto(20, '#5a3418')).setOrigin(0.5);
    fondo.setInteractive({ useHandCursor: true });
    // Abre la versión antigua directamente en ese juego. Es una página aparte,
    // con un enlace para volver aquí.
    fondo.on('pointerdown', () => {
      window.location.href = `versiones/${version.carpeta}/?nivel=${version.escena}&volver=${this.nivel}`;
    });
  }
}
