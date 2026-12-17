// Punto de entrada: configura Phaser y registra las escenas del juego.
import Phaser from 'phaser';
import '@fontsource/patrick-hand';

import { ANCHO, ALTO } from './config.js';
import Arranque from './escenas/Arranque.js';
import Menu from './escenas/Menu.js';
import NivelBuscaGatos from './escenas/NivelBuscaGatos.js';
import NivelCosecha from './escenas/NivelCosecha.js';
import NivelPocion from './escenas/NivelPocion.js';
import FinNivel from './escenas/FinNivel.js';
import Jardin from './escenas/Jardin.js';
import Album from './escenas/Album.js';

const configuracion = {
  type: Phaser.AUTO,
  parent: 'juego',
  width: ANCHO,
  height: ALTO,
  backgroundColor: '#f7ecd6',
  scale: {
    mode: Phaser.Scale.FIT, // se adapta a la pantalla sin deformarse
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade', // físicas sencillas: velocidad y choques
    arcade: { debug: false },
  },
  // La primera escena de la lista es la que arranca.
  scene: [Arranque, Menu, NivelBuscaGatos, NivelCosecha, NivelPocion, FinNivel, Jardin, Album],
};

// Esperamos a que la letra esté lista para que los textos no salgan con otra.
document.fonts
  .load('20px "Patrick Hand"')
  .catch(() => {})
  .finally(() => {
    window.juego = new Phaser.Game(configuracion);
  });
