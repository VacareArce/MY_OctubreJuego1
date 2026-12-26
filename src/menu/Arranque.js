// Primera escena: carga las ilustraciones y los efectos de sonido, y prepara las calcomanías.
import Phaser from 'phaser';
import { ANCHO, ALTO, MARCA, estiloTexto } from '../comun/config.js';
import { ILUSTRACIONES } from '../comun/ilustraciones.js';
import { CALCOMANIAS } from '../comun/listaCalcomanias.js';
import { GENERADAS } from '../comun/generadas.js';
import { ARTE } from '../comun/arte.js';
import { GATOS, ESCENARIOS, PIEZAS } from '../juegos/gatos/piezas.js';
import { crearCaras } from '../juegos/gatos/caras.js';
import { crearCalcomania, crearGota } from '../comun/calcomanias.js';
import { prepararSonido } from '../comun/sonido.js';
import { t } from '../comun/idioma.js';

export default class Arranque extends Phaser.Scene {
  constructor() {
    super('Arranque');
  }

  preload() {
    this.add
      .text(ANCHO / 2, ALTO / 2, t('comun.cargando', { marca: MARCA }), estiloTexto(22))
      .setOrigin(0.5);

    for (const ilustracion of ILUSTRACIONES) {
      this.load.image(ilustracion.clave, `ilustraciones/${ilustracion.archivo}`);
    }
    // Gatos recortados por su contorno y escenarios sin gatos (nivel 1).
    for (const pieza of [...GATOS, ...PIEZAS]) {
      this.load.image(pieza.clave, `derivados/recortes/${pieza.archivo}`);
    }
    for (const escenario of ESCENARIOS) {
      this.load.image(escenario.clave, `derivados/escenarios/${escenario.archivo}`);
    }
    // El arte nuevo de mayedecolores. Va antes que lo generado: si una clave estuviera en las dos
    // listas, se queda con su dibujo.
    for (const imagen of ARTE) {
      this.load.image(imagen.clave, `arte/${imagen.archivo}`);
    }
    // Imágenes generadas con IA (pueden no existir todavía).
    for (const imagen of GENERADAS) {
      this.load.image(imagen.clave, `generadas/${imagen.archivo}`);
    }
    // Los efectos de sonido empiezan a descargarse ya (src/comun/sonidos.js). La música no: cada pieza se descarga al entrar en su parte del juego.
    prepararSonido(this);
  }

  create() {
    for (const datos of CALCOMANIAS) {
      crearCalcomania(this, datos);
    }
    crearGota(this); // la gotita del jardín, dibujada con código
    for (const gato of GATOS) {
      crearCaras(this, gato);
    }
    this.scene.start('Menu');
  }
}
