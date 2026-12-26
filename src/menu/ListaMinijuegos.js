// Lista que abre la tarjeta «Minijuegos»: una tarjeta por la primera aventura (la campaña) y una por cada minijuego, con un botón para volver al menú.
import Phaser from 'phaser';
import { ANCHO, COLORES, LETRA, estiloTexto } from '../comun/config.js';
import { crearBotonMenu, hacerTocable } from '../comun/interfaz.js';
import { t } from '../comun/idioma.js';
import { ponerMusica } from '../comun/sonido.js';
import { EN_LA_LISTA, estaCompleto } from './minijuegos.js';

const TITULO = { y: 56, tamano: 46 };
// Las tarjetas, en píxeles del juego (la pantalla mide 540 x 675). Lo de dentro se cuenta desde el centro de cada una.
// Con cinco, la última termina en 662: no cabe otra. (El revisor avisa: JUEGOS_QUE_CABEN, en revisar_minijuegos.mjs.)
const TARJETA = {
  ancho: 480,
  alto: 104,
  yPrimera: 154, // centro de la primera
  separacion: 114, // de centro a centro: entre una y otra quedan 10 libres
  miniatura: { x: -194, ancho: 72, alto: 90 }, // la ilustración, a la izquierda
  xTexto: -146, // donde empiezan el título y la descripción
  yTitulo: -47, // donde empieza el título
  yDescripcion: -11, // donde empieza la descripción: caben dos renglones
  anchoTexto: 372, // la descripción se parte en renglones para no pasar de aquí
  cinta: { y: 34, alto: 26, margen: 10 }, // «5 niveles», sobre el pie de la miniatura; `margen` = cuánto más ancha que su texto
  estrella: { x: 214, y: -30, tamano: 30 }, // la de completado, a la derecha del título
};

export default class Minijuegos extends Phaser.Scene {
  constructor() {
    super('Minijuegos');
  }

  create() {
    // Aquí se vuelve al salir de la campaña, y su música no se calla sola: se pide la del menú, que todavía no existe (sonidos.js).
    ponerMusica('musica-menu');

    this.add.text(ANCHO / 2, TITULO.y, t('menu.minijuegos'), estiloTexto(TITULO.tamano)).setOrigin(0.5);
    // Vuelve al menú principal.
    crearBotonMenu(this, 62, 28, 'Menu', t('menu.volver'));

    EN_LA_LISTA.forEach((juego, i) => this.crearTarjeta(juego, TARJETA.yPrimera + i * TARJETA.separacion));

    this.cameras.main.fadeIn(250, 247, 236, 214);
  }

  // La tarjeta de un juego, con el centro en la altura `y`.
  crearTarjeta(juego, y) {
    const { miniatura: hueco, cinta, estrella } = TARJETA;
    const fondo = this.add.rectangle(0, 0, TARJETA.ancho, TARJETA.alto, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    const miniatura = this.add.image(hueco.x, 0, juego.miniatura).setDisplaySize(hueco.ancho, hueco.alto);
    const marco = this.add.rectangle(hueco.x, 0, hueco.ancho, hueco.alto).setStrokeStyle(2, COLORES.cafe);
    const titulo = this.add.text(TARJETA.xTexto, TARJETA.yTitulo, t(juego.titulo), estiloTexto(LETRA.grande));
    const descripcion = this.add
      .text(TARJETA.xTexto, TARJETA.yDescripcion, t(juego.descripcion), { ...estiloTexto(LETRA.chica, '#8a6a4a'), wordWrap: { width: TARJETA.anchoTexto } })
      .setLineSpacing(-5);

    const piezas = [fondo, miniatura, marco, titulo, descripcion];
    // Los que tienen varios niveles lo dicen en una cinta, sobre el pie de la miniatura.
    if (juego.niveles) {
      const niveles = this.add.text(hueco.x, cinta.y - 1, t('menu.cuantosNiveles', { n: juego.niveles.length }), estiloTexto(LETRA.chica, '#5a3418')).setOrigin(0.5);
      const papel = this.add.rectangle(hueco.x, cinta.y, niveles.width + cinta.margen, cinta.alto, COLORES.crema).setStrokeStyle(2, COLORES.cafe);
      piezas.push(papel, niveles);
    }
    if (estaCompleto(juego)) {
      piezas.push(this.add.text(estrella.x, estrella.y, '★', estiloTexto(estrella.tamano, '#e0a93b')).setOrigin(0.5));
    }
    const tarjeta = this.add.container(ANCHO / 2, y, piezas);

    hacerTocable(fondo, () => this.scene.start('Portada', { juego: juego.clave }));
    fondo.on('pointerover', () => tarjeta.setScale(1.03));
    fondo.on('pointerout', () => tarjeta.setScale(1));
  }
}
