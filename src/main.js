// Punto de entrada: configura Phaser y registra las escenas del juego.
import Phaser from 'phaser';
import '@fontsource/patrick-hand';

import { ANCHO, ALTO, NITIDEZ } from './config.js';
import Arranque from './escenas/Arranque.js';
import Menu from './escenas/Menu.js';
import NivelBuscaGatos from './escenas/NivelBuscaGatos.js';
import NivelCosecha from './escenas/NivelCosecha.js';
import NivelPocion from './escenas/NivelPocion.js';
import FinNivel from './escenas/FinNivel.js';
import Jardin from './escenas/Jardin.js';
import Album from './escenas/Album.js';
import NivelPesca from './escenas/NivelPesca.js';
import NivelAtrapaGatos from './escenas/NivelAtrapaGatos.js';
import Versiones from './escenas/Versiones.js';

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
  scene: [Arranque, Menu, NivelBuscaGatos, NivelCosecha, NivelPocion, FinNivel, Jardin, Album, NivelPesca, NivelAtrapaGatos, Versiones],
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
    window.juego = new Phaser.Game(configuracion);
    abrirNivelPedido(window.juego);
  });
