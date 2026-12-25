// Pantalla discreta con las versiones antiguas de un juego.
// Se abre desde la etiqueta «versiones» que hay en la esquina de cada juego.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../comun/config.js';
import { VERSION_ACTUAL, HISTORIA } from './historial.js';
import { crearRotuloTocable, crearBotonMenu, hacerTocable } from '../comun/interfaz.js';
import { t } from '../comun/idioma.js';
import { menuDe } from './minijuegos.js';

// Las tarjetas, una por versión, en píxeles del juego (la pantalla mide 540 x 675).
const TARJETA = {
  ancho: 480,
  margen: 14, // espacio entre el borde de la tarjeta y lo de dentro
  altoMinimo: 96, // una tarjeta nunca es más baja que esto
  xCirculo: 72, // el círculo con el número de la versión
  radioCirculo: 26,
  xTexto: 112, // donde empiezan el título y la descripción
  anchoBoton: 76, // el botón «ver» de las versiones antiguas…
  altoBoton: 44, // …que se toca en una zona más grande que su dibujo
  primera: 150, // altura a la que empieza la primera tarjeta
  separacion: 14, // espacio entre una tarjeta y la siguiente
};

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

    crearRotuloTocable(this, 62, 28, t('menu.volver'), () => this.scene.start(this.nivel), { hacia: 'abajo' });
    // «← Menú» lleva a la lista de minijuegos, porque desde aquí se llegó desde un minijuego.
    crearBotonMenu(this, ANCHO - 54, 28, menuDe(this.nivel));

    this.add.text(ANCHO / 2, 82, t('menu.versiones.titulo'), estiloTexto(LETRA.chica, '#d9737f')).setOrigin(0.5);
    this.add.text(ANCHO / 2, 116, t(historia.nombre), estiloTexto(34)).setOrigin(0.5);

    // Las tarjetas se apilan: cada una mide lo que pida su texto.
    let arriba = TARJETA.primera;
    arriba += this.crearTarjeta(arriba, VERSION_ACTUAL, t('menu.versionActual'), t(historia.actual), null) + TARJETA.separacion;
    for (const version of historia.antes) {
      arriba += this.crearTarjeta(arriba, version.numero, t(version.titulo), t(version.descripcion), version) + TARJETA.separacion;
    }

    // Las versiones antiguas solo existen en el juego publicado. (Aviso para quien desarrolla.)
    if (import.meta.env.DEV && historia.antes.length > 0) {
      const aviso = { ...estiloTexto(LETRA.desarrollo, '#8a6a4a'), align: 'center', wordWrap: { width: 500 } };
      this.add.text(ANCHO / 2, ALTO - 28, 'En modo de desarrollo las versiones antiguas no están: se ven al publicar.', aviso).setOrigin(0.5);
    }
  }

  // Dibuja una tarjeta que empieza en la altura `arriba` y devuelve su alto.
  // version = null para la versión actual (no tiene botón).
  crearTarjeta(arriba, numero, titulo, descripcion, version) {
    const actual = version === null;
    const derecha = ANCHO / 2 + TARJETA.ancho / 2 - TARJETA.margen;
    // La descripción se parte sola en renglones; si hay botón «ver», le deja sitio a la derecha.
    const anchoTexto = derecha - TARJETA.xTexto - (actual ? 0 : TARJETA.anchoBoton + 12);
    // Los textos se crean primero, para medirlos; van por delante del papel de la tarjeta.
    const textoTitulo = this.add.text(TARJETA.xTexto, arriba + TARJETA.margen - 4, titulo, estiloTexto(LETRA.normal)).setDepth(1);
    const textoDescripcion = this.add
      .text(TARJETA.xTexto, textoTitulo.y + textoTitulo.height - 2, descripcion, { ...estiloTexto(LETRA.chica, '#8a6a4a'), wordWrap: { width: anchoTexto } })
      .setLineSpacing(-4)
      .setDepth(1);

    const alto = Math.max(TARJETA.altoMinimo, textoDescripcion.y + textoDescripcion.height + TARJETA.margen - arriba);
    const centro = arriba + alto / 2;
    this.add.rectangle(ANCHO / 2, centro, TARJETA.ancho, alto, actual ? 0xffffff : COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    this.add.circle(TARJETA.xCirculo, centro, TARJETA.radioCirculo, actual ? COLORES.mostaza : COLORES.papel).setStrokeStyle(2, COLORES.cafe);
    this.add.text(TARJETA.xCirculo, centro - 1, `${numero}`, estiloTexto(28)).setOrigin(0.5);
    if (actual) return alto;

    const fondo = this.add.rectangle(derecha - TARJETA.anchoBoton / 2, centro, TARJETA.anchoBoton, TARJETA.altoBoton, COLORES.mostaza).setStrokeStyle(2, COLORES.cafe);
    this.add.text(fondo.x, centro - 1, t('menu.verVersion'), estiloTexto(LETRA.chica, '#5a3418')).setOrigin(0.5);
    // Abre la versión antigua directamente en ese juego. Es una página aparte,
    // con un enlace para volver aquí.
    hacerTocable(fondo, () => {
      window.location.href = `versiones/${version.carpeta}/?nivel=${version.escena}&volver=${this.nivel}`;
    });
    return alto;
  }
}
