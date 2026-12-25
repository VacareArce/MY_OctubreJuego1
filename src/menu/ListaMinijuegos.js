// Lista de los cuatro minijuegos: una tarjeta por cada uno, con un botón para volver al menú.
import Phaser from 'phaser';
import { ANCHO, COLORES, LETRA, estiloTexto } from '../comun/config.js';
import { nivelesCompletados } from '../comun/progreso.js';
import { crearBotonMenu } from '../comun/interfaz.js';
import { t } from '../comun/idioma.js';
import { MINIJUEGOS } from './minijuegos.js';

// Dónde cae la primera tarjeta y cuánto baja cada una (las tarjetas miden 114 de alto).
const Y_PRIMERA_TARJETA = 204;
const SEPARACION_TARJETAS = 124;

export default class Minijuegos extends Phaser.Scene {
  constructor() {
    super('Minijuegos');
  }

  create() {
    this.add.text(ANCHO / 2, 60, t('menu.minijuegos'), estiloTexto(46)).setOrigin(0.5);
    // Vuelve al menú principal (Campaña / Minijuegos).
    crearBotonMenu(this, 62, 28, 'Menu', t('menu.volver'));

    const completados = nivelesCompletados();
    MINIJUEGOS.forEach((juego, i) => {
      const completo = juego.numeros.every((numero) => completados.includes(numero));
      this.crearTarjeta(juego, Y_PRIMERA_TARJETA + i * SEPARACION_TARJETAS, completo);
    });

    this.cameras.main.fadeIn(250, 247, 236, 214);
  }

  crearTarjeta(juego, y, completo) {
    const fondo = this.add.rectangle(0, 0, 480, 114, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    const miniatura = this.add.image(-186, 0, juego.miniatura).setDisplaySize(78, 98);
    const marco = this.add.rectangle(-186, 0, 78, 98).setStrokeStyle(2, COLORES.cafe);
    const titulo = this.add.text(-134, -52, t(juego.titulo), estiloTexto(27));
    // La descripción se parte sola en renglones, hasta el borde derecho de la tarjeta.
    const descripcion = this.add
      .text(-134, -18, t(juego.descripcion), { ...estiloTexto(LETRA.chica, '#8a6a4a'), wordWrap: { width: 356 } })
      .setLineSpacing(-5);

    const piezas = [fondo, miniatura, marco, titulo, descripcion];
    // Los que tienen varios niveles lo dicen en una cinta, sobre el pie de la miniatura.
    if (juego.niveles) {
      const niveles = this.add.text(-186, 36, t('menu.cuantosNiveles', { n: juego.niveles.length }), estiloTexto(LETRA.chica, '#5a3418')).setOrigin(0.5);
      const cinta = this.add.rectangle(-186, 37, niveles.width + 10, 26, COLORES.crema).setStrokeStyle(2, COLORES.cafe);
      piezas.push(cinta, niveles);
    }
    if (completo) {
      piezas.push(this.add.text(214, -34, '★', estiloTexto(30, '#e0a93b')).setOrigin(0.5));
    }
    const tarjeta = this.add.container(ANCHO / 2, y, piezas);

    fondo.setInteractive({ useHandCursor: true });
    fondo.on('pointerover', () => tarjeta.setScale(1.03));
    fondo.on('pointerout', () => tarjeta.setScale(1));
    fondo.on('pointerdown', () => this.scene.start('Portada', { juego: juego.clave }));
  }
}
