// Escena final de la campaña: el dibujo del día 14 (ella dibujando a los gatos), la despedida y la firma de la artista.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, estiloTexto } from '../../comun/config.js';
import { crearBoton } from '../../comun/interfaz.js';
import { crearCredito } from '../../comun/creditos.js';
import { t } from '../../comun/idioma.js';

// Medidas de la escena, en píxeles del juego (la pantalla mide 540 x 675).
const CUADRO = { ilustracion: 'dia-14', y: 222, ancho: 320, alto: 400, vaiven: 1.2, duracion: 2400 }; // el dibujo, enmarcado
const TITULO = { y: 452, tamano: 36 };
const CUENTO = { y: 490, paso: 25, tamano: 19, ancho: 500, color: '#8a6a4a' }; // las dos líneas de despedida
const BOTONES = { y: 574, separacion: 126, ancho: 236 }; // dos botones, uno al lado del otro
const CREDITO = { y: ALTO - 30, tamano: 18 };
const FUNDIDO = { r: 247, g: 236, b: 214, entrada: 600 }; // el color es el papel; el tiempo, en milisegundos

export default class Final extends Phaser.Scene {
  constructor() {
    super('Final');
  }

  create() {
    const cx = ANCHO / 2;

    // El dibujo original, entero y con su firma, meciéndose un poquito.
    const cuadro = this.add.image(cx, CUADRO.y, CUADRO.ilustracion).setDisplaySize(CUADRO.ancho, CUADRO.alto);
    const marco = this.add.rectangle(cx, CUADRO.y, CUADRO.ancho, CUADRO.alto).setStrokeStyle(4, COLORES.cafe);
    this.tweens.add({
      targets: [cuadro, marco],
      angle: { from: -CUADRO.vaiven, to: CUADRO.vaiven },
      duration: CUADRO.duracion,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add.text(cx, TITULO.y, t('aventura.fin.titulo'), estiloTexto(TITULO.tamano, '#5a3418')).setOrigin(0.5);
    const cuento = { ...estiloTexto(CUENTO.tamano, CUENTO.color), align: 'center', wordWrap: { width: CUENTO.ancho } };
    this.add.text(cx, CUENTO.y, t('aventura.fin.cuento1'), cuento).setOrigin(0.5);
    this.add.text(cx, CUENTO.y + CUENTO.paso, t('aventura.fin.cuento2'), cuento).setOrigin(0.5);

    // Para volver a empezar está el botón de la lista de encargos, dentro de la aventura.
    crearBoton(this, cx - BOTONES.separacion, BOTONES.y, t('aventura.fin.seguir'), () => this.scene.start('Aventura'), BOTONES.ancho);
    crearBoton(this, cx + BOTONES.separacion, BOTONES.y, t('comun.menu'), () => this.scene.start('Menu'), BOTONES.ancho);

    crearCredito(this, cx, CREDITO.y, CREDITO.tamano);

    this.cameras.main.fadeIn(FUNDIDO.entrada, FUNDIDO.r, FUNDIDO.g, FUNDIDO.b);
  }
}
