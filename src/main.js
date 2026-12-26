// Punto de entrada: configura Phaser y registra las escenas del juego.
import Phaser from 'phaser';
import '@fontsource/patrick-hand';

import { ANCHO, ALTO, NITIDEZ } from './comun/config.js';
import { activa } from './comun/desarrollo.js';
import { ajustarPagina } from './comun/interfaz.js';
import { instalarPruebas } from './comun/pruebas.js';
import Arranque from './menu/Arranque.js';
import Menu from './menu/Menu.js';
import Minijuegos from './menu/ListaMinijuegos.js';
import NivelCosecha from './juegos/cosecha/NivelCosecha.js';
import NivelPocion from './juegos/cosecha/NivelPocion.js';
import FinNivel from './menu/FinNivel.js';
import Jardin from './juegos/jardin/Jardin.js';
import Album from './juegos/jardin/Album.js';
import NivelPesca from './juegos/pesca/NivelPesca.js';
import NivelAtrapaGatos from './juegos/gatos/NivelAtrapaGatos.js';
import Versiones from './menu/Versiones.js';
import Portada from './menu/Portada.js';
import Aventura from './juegos/aventura/Aventura.js';
import Final from './juegos/aventura/Final.js';
import Acertijos from './juegos/acertijos/Acertijos.js';

// Hace que la cámara de cada escena amplíe x2 desde la esquina, para que el
// lienzo grande muestre el mismo mundo de 540 x 675.
class CamaraNitida extends Phaser.Plugins.ScenePlugin {
  boot() {
    this.systems.events.on('start', () => {
      this.systems.cameras.main.setOrigin(0, 0).setZoom(NITIDEZ);
    });
  }
}

const configuracion = {
  type: Phaser.AUTO,
  parent: 'juego',
  width: ANCHO * NITIDEZ,
  height: ALTO * NITIDEZ,
  backgroundColor: '#f7ecd6',
  scale: {
    mode: Phaser.Scale.FIT, // se adapta a la pantalla sin deformarse
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade', // físicas sencillas: velocidad y choques
    arcade: { debug: false, width: ANCHO, height: ALTO }, // el mundo sigue midiendo 540 x 675
  },
  plugins: {
    scene: [{ key: 'CamaraNitida', plugin: CamaraNitida, mapping: 'camaraNitida' }],
  },
  // La primera escena de la lista es la que arranca.
  scene: [Arranque, Menu, NivelCosecha, NivelPocion, FinNivel, Jardin, Album, NivelPesca, NivelAtrapaGatos, Versiones, Portada, Minijuegos, Aventura, Final, Acertijos],
};

// Si la dirección trae ?nivel=Jardin (por ejemplo al volver de una versión
// antigua), se abre ese juego en cuanto aparece el menú.
function abrirNivelPedido(juego) {
  const nivel = new URLSearchParams(window.location.search).get('nivel');
  if (!nivel) return;
  let intentos = 0;
  const espera = setInterval(() => {
    if (++intentos > 150) clearInterval(espera); // no esperar para siempre
    if (!juego.scene || !juego.scene.isActive('Menu')) return; // aún está arrancando
    clearInterval(espera);
    if (juego.scene.keys[nivel]) juego.scene.getScene('Menu').scene.start(nivel);
  }, 100);
}

// Esperamos a que la letra esté lista para que los textos no salgan con otra.
document.fonts
  .load('20px "Patrick Hand"')
  .catch(() => {})
  .finally(() => {
    ajustarPagina(); // pone el idioma elegido en <html lang> y en el título de la pestaña
    window.juego = new Phaser.Game(configuracion);
    abrirNivelPedido(window.juego);
    // Atajos para probar desde la consola (window.pruebas): solo en local o con ?debug.
    if (import.meta.env.DEV || activa('debug')) instalarPruebas(window.juego);
  });
