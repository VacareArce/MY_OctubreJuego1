// Álbum: las 16 ilustraciones originales, que se desbloquean con la cosecha del jardín.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { crearCredito } from '../../comun/creditos.js';
import { POSTALES } from './postales.js';
import { hayGeneradasEn } from '../../comun/generadas.js';
import { crearRotulo, crearRotuloTocable, crearBotonMenu } from '../../comun/interfaz.js';
import { cargar } from './reglas.js';
import { t } from '../../comun/idioma.js';

const COLUMNAS = 4;
const ANCHO_POSTAL = 100;
const ALTO_POSTAL = 125;
const SEPARACION_X = 12;
const SEPARACION_Y = 8;
const IZQUIERDA = (ANCHO - (COLUMNAS * ANCHO_POSTAL + (COLUMNAS - 1) * SEPARACION_X)) / 2;
const ARRIBA = 72;

export default class Album extends Phaser.Scene {
  constructor() {
    super('Album');
  }

  create() {
    const { cosecha } = cargar();
    const desbloqueadas = POSTALES.filter((postal) => cosecha >= postal.costo).length;

    crearRotuloTocable(this, 60, 28, t('jardin.album.volver'), () => this.scene.start('Jardin'), { hacia: 'abajo' });
    crearBotonMenu(this, ANCHO - 52, 28);

    this.add
      .text(ANCHO / 2, 28, t('jardin.album.titulo', { n: desbloqueadas, total: POSTALES.length }), estiloTexto(28))
      .setOrigin(0.5);

    POSTALES.forEach((postal, i) => {
      const x = IZQUIERDA + ANCHO_POSTAL / 2 + (i % COLUMNAS) * (ANCHO_POSTAL + SEPARACION_X);
      const y = ARRIBA + ALTO_POSTAL / 2 + Math.floor(i / COLUMNAS) * (ALTO_POSTAL + SEPARACION_Y);
      if (cosecha >= postal.costo) this.crearPostal(postal, x, y);
      else this.crearCandado(postal, x, y);
    });

    // Créditos: la obra original y su Instagram; y, si las hay, lo añadido con IA.
    const conIA = hayGeneradasEn('jardin');
    crearCredito(this, ANCHO / 2, ALTO - (conIA ? 52 : 34), LETRA.chica);
    if (conIA) {
      this.add
        .text(ANCHO / 2, ALTO - 20, t('jardin.album.ia'), estiloTexto(LETRA.chica, '#8a6a4a'))
        .setOrigin(0.5);
    }
  }

  crearPostal(postal, x, y) {
    const imagen = this.add.image(x, y, postal.clave).setDisplaySize(ANCHO_POSTAL, ALTO_POSTAL);
    this.add.rectangle(x, y, ANCHO_POSTAL, ALTO_POSTAL).setStrokeStyle(2, COLORES.cafe);
    imagen.setInteractive({ useHandCursor: true });
    imagen.on('pointerdown', () => this.verEnGrande(postal.clave));
  }

  crearCandado(postal, x, y) {
    this.add.rectangle(x, y, ANCHO_POSTAL, ALTO_POSTAL, COLORES.crema).setStrokeStyle(2, COLORES.cafe);
    this.add.text(x, y - 24, '?', estiloTexto(44, '#c9b08f')).setOrigin(0.5);
    // «cosecha 544» no cabe en un renglón dentro de la postal: se parte siempre en dos (palabra y número).
    const costo = { ...estiloTexto(LETRA.chica, '#8a6a4a'), align: 'center', wordWrap: { width: ANCHO_POSTAL - 26 } };
    this.add.text(x, y + 30, t('jardin.album.costo', { costo: postal.costo }), costo).setOrigin(0.5).setLineSpacing(-6);
  }

  // Muestra la ilustración a pantalla completa; un toque la cierra.
  verEnGrande(clave) {
    const imagen = this.add.image(ANCHO / 2, ALTO / 2, clave).setDisplaySize(ANCHO, ALTO).setDepth(50);
    const cerrar = crearRotulo(this, ANCHO / 2, ALTO - 28, t('jardin.album.cerrar'), 18).setDepth(51);
    imagen.setInteractive();
    imagen.once('pointerdown', () => {
      imagen.destroy();
      cerrar.destroy();
    });
  }
}
