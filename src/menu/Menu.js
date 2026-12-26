// Menú principal: título, crédito de la artista y dos tarjetas grandes, la aventura de acertijos y los minijuegos.
import Phaser from 'phaser';
import { ANCHO, COLORES, LETRA, estiloTexto } from '../comun/config.js';
import { ESCALA_CALCOMANIA } from '../comun/calcomanias.js';
import { crearRotuloTocable, hacerTocable, ajustarPagina } from '../comun/interfaz.js';
import { crearCredito } from '../comun/creditos.js';
import { Carteles } from '../comun/carteles.js';
import { t } from '../comun/idioma.js';
import { ponerMusica } from '../comun/sonido.js';
import { mostrarOpciones } from './opciones.js';
import { AVENTURA_DE_ACERTIJOS, CAMPANA, estaCompleto } from './minijuegos.js';

// Las dos tarjetas grandes, en píxeles del juego (la pantalla mide 540 x 675). Lo de dentro se cuenta desde su centro.
const TARJETA = {
  ancho: 480,
  alto: 224,
  yPrimera: 272, // centro de la tarjeta de arriba
  separacion: 240, // cuánto más abajo está la segunda
  miniatura: { x: -148, ancho: 140, alto: 175 }, // la ilustración, a la izquierda
  xTexto: -56, // donde empiezan el título y la descripción
  yTitulo: -90, // donde empieza el título
  trasTitulo: 6, // espacio entre el título, ocupe los renglones que ocupe, y la descripción
  anchoTitulo: 240, // un título largo se parte en renglones para no pasar de aquí: a su derecha está la estrella
  anchoTexto: 270, // lo mismo para la descripción
  estrella: { x: 210, y: -82, tamano: 34 }, // la de completado, en la esquina de arriba a la derecha
};
const SEPARACION_ROTULOS = 12; // espacio entre «Álbum de postales» y «Opciones»

export default class Menu extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    // Al volver al menú, los minijuegos con niveles empiezan otra vez desde el primero.
    this.registry.remove('atrapa.ronda');
    this.carteles = new Carteles(this);
    ajustarPagina(); // al cambiar el idioma en Opciones, el menú se redibuja y la página se actualiza
    ponerMusica('musica-menu'); // todavía no existe (src/comun/sonidos.js): por ahora, el menú está en silencio

    this.add.text(ANCHO / 2, 42, 'Días de gatos', estiloTexto(46)).setOrigin(0.5);
    crearCredito(this, ANCHO / 2, 82, LETRA.chica);

    // Dos gatos de adorno que se balancean.
    const gatoIzq = this.add.image(52, 46, 'gato-banca').setScale(ESCALA_CALCOMANIA * 0.9).setAngle(-8);
    const gatoDer = this.add.image(ANCHO - 52, 46, 'gato-mago').setScale(ESCALA_CALCOMANIA * 0.8).setAngle(8);
    this.tweens.add({ targets: gatoIzq, angle: 6, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: gatoDer, angle: -6, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.crearRotulosDeAbajo();

    this.crearTarjeta({
      y: TARJETA.yPrimera,
      miniatura: AVENTURA_DE_ACERTIJOS.miniatura,
      titulo: t(AVENTURA_DE_ACERTIJOS.titulo),
      descripcion: t(AVENTURA_DE_ACERTIJOS.descripcion),
      completo: estaCompleto(AVENTURA_DE_ACERTIJOS),
      alPulsar: () => this.scene.start('Portada', { juego: AVENTURA_DE_ACERTIJOS.clave }),
    });
    this.crearTarjeta({
      y: TARJETA.yPrimera + TARJETA.separacion,
      miniatura: 'dia-01',
      titulo: t('menu.minijuegos'),
      descripcion: t('menu.minijuegos.descripcion', { aventura: t(CAMPANA.titulo) }),
      completo: false,
      alPulsar: () => this.scene.start('Minijuegos'),
    });
  }

  // Los rótulos «Álbum de postales» y «Opciones», lado a lado y centrados juntos
  // (su ancho cambia con el idioma, por eso se colocan al final).
  crearRotulosDeAbajo() {
    const y = 118;
    // Su zona de toque crece hacia abajo: arriba está el crédito de la artista, que también se toca.
    const album = crearRotuloTocable(this, 0, y, t('menu.album'), () => this.scene.start('Album'), { hacia: 'abajo' });
    // Al cerrar las opciones se vuelve a dibujar el menú, ya en el idioma elegido.
    const abrirOpciones = () => mostrarOpciones(this.carteles, () => this.scene.restart());
    const opciones = crearRotuloTocable(this, 0, y, t('menu.opciones'), abrirOpciones, { hacia: 'abajo' });

    const anchoAlbum = album.list[0].width;
    const anchoOpciones = opciones.list[0].width;
    const izquierda = (ANCHO - (anchoAlbum + SEPARACION_ROTULOS + anchoOpciones)) / 2;
    album.x = izquierda + anchoAlbum / 2;
    opciones.x = izquierda + anchoAlbum + SEPARACION_ROTULOS + anchoOpciones / 2;
  }

  // Una tarjeta grande de papel crema con borde café: ilustración, título y descripción.
  crearTarjeta({ y, miniatura, titulo, descripcion, completo, alPulsar }) {
    const fondo = this.add.rectangle(0, 0, TARJETA.ancho, TARJETA.alto, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    const imagen = this.add.image(TARJETA.miniatura.x, 0, miniatura).setDisplaySize(TARJETA.miniatura.ancho, TARJETA.miniatura.alto);
    const marco = this.add.rectangle(TARJETA.miniatura.x, 0, TARJETA.miniatura.ancho, TARJETA.miniatura.alto).setStrokeStyle(3, COLORES.cafe);
    const textoTitulo = this.add
      .text(TARJETA.xTexto, TARJETA.yTitulo, titulo, { ...estiloTexto(LETRA.titulo), wordWrap: { width: TARJETA.anchoTitulo } })
      .setLineSpacing(-6);
    const yDescripcion = TARJETA.yTitulo + textoTitulo.height + TARJETA.trasTitulo;
    const textoDescripcion = this.add
      .text(TARJETA.xTexto, yDescripcion, descripcion, { ...estiloTexto(LETRA.chica, '#8a6a4a'), wordWrap: { width: TARJETA.anchoTexto } })
      .setLineSpacing(-3);

    const piezas = [fondo, imagen, marco, textoTitulo, textoDescripcion];
    if (completo) {
      const { x, y: yEstrella, tamano } = TARJETA.estrella;
      piezas.push(this.add.text(x, yEstrella, '★', estiloTexto(tamano, '#e0a93b')).setOrigin(0.5));
    }
    const tarjeta = this.add.container(ANCHO / 2, y, piezas);

    hacerTocable(fondo, alPulsar);
    fondo.on('pointerover', () => tarjeta.setScale(1.03));
    fondo.on('pointerout', () => tarjeta.setScale(1));
  }
}
