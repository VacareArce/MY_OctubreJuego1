// Menú principal: título, crédito de la artista y una tarjeta por minijuego.
import Phaser from 'phaser';
import { ANCHO, COLORES, estiloTexto } from '../comun/config.js';
import { ESCALA_CALCOMANIA } from '../comun/calcomanias.js';
import { nivelesCompletados } from '../comun/progreso.js';
import { crearRotulo } from '../comun/interfaz.js';
import { crearCredito } from '../comun/creditos.js';
import { MINIJUEGOS } from './minijuegos.js';

export default class Menu extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    // Al volver al menú, los minijuegos con niveles empiezan otra vez desde el primero.
    this.registry.remove('atrapa.ronda');
    this.add.text(ANCHO / 2, 42, 'Días de gatos', estiloTexto(46)).setOrigin(0.5);
    crearCredito(this, ANCHO / 2, 82, 19);

    // Dos gatos de adorno que se balancean.
    const gatoIzq = this.add.image(52, 46, 'gato-banca').setScale(ESCALA_CALCOMANIA * 0.9).setAngle(-8);
    const gatoDer = this.add.image(ANCHO - 52, 46, 'gato-mago').setScale(ESCALA_CALCOMANIA * 0.8).setAngle(8);
    this.tweens.add({ targets: gatoIzq, angle: 6, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: gatoDer, angle: -6, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const album = crearRotulo(this, ANCHO / 2, 118, 'Álbum de postales', 18);
    album.list[0].setInteractive({ useHandCursor: true });
    album.list[0].on('pointerdown', () => this.scene.start('Album'));

    const completados = nivelesCompletados();
    MINIJUEGOS.forEach((juego, i) => {
      const completo = juego.numeros.every((numero) => completados.includes(numero));
      this.crearTarjeta(juego, 204 + i * 124, completo);
    });
  }

  crearTarjeta(juego, y, completo) {
    const fondo = this.add.rectangle(0, 0, 480, 114, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    const miniatura = this.add.image(-186, 0, juego.miniatura).setDisplaySize(78, 98);
    const marco = this.add.rectangle(-186, 0, 78, 98).setStrokeStyle(2, COLORES.cafe);
    const titulo = this.add.text(-134, -40, juego.titulo, estiloTexto(27));
    const descripcion = this.add.text(-134, -4, juego.descripcion, estiloTexto(17, '#8a6a4a')).setLineSpacing(-3);

    const piezas = [fondo, miniatura, marco, titulo, descripcion];
    // Los que tienen varios niveles lo dicen en una esquina.
    if (juego.niveles) {
      piezas.push(this.add.text(228, 40, `${juego.niveles.length} niveles`, estiloTexto(15, '#d9737f')).setOrigin(1, 0.5));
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
