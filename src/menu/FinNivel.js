// Pantalla que aparece al ganar o perder.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../comun/config.js';
import { crearBoton, ENTRE_BOTONES } from '../comun/interfaz.js';
import { crearCredito } from '../comun/creditos.js';
import { t } from '../comun/idioma.js';
import { minijuego, menuDe } from './minijuegos.js';
import { esPuerta, puertaPendiente, anotarFallo, cerrarPuerta } from '../juegos/aventura/puerta.js';
import { OBJETO } from '../juegos/aventura/objetos.js';
import { recibir } from '../juegos/aventura/reglas.js';
import { cargar, guardar } from '../juegos/aventura/guardado.js';

export default class FinNivel extends Phaser.Scene {
  constructor() {
    super('FinNivel');
  }

  init(datos) {
    this.datos = datos;
  }

  create() {
    const { gano, titulo, mensaje, repetir, siguiente } = this.datos;

    // Al ganar, el sol del día 15; al perder, la chimenea del día 2 para descansar.
    const ilustracion = this.add.image(ANCHO / 2, 190, gano ? 'dia-15' : 'dia-02').setDisplaySize(232, 290);
    this.add.rectangle(ANCHO / 2, 190, 232, 290).setStrokeStyle(4, COLORES.cafe);
    this.tweens.add({ targets: ilustracion, angle: { from: -1.5, to: 1.5 }, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // titulo y mensaje pueden llegar ya traducidos o como { es, en } / clave: t() acepta todo.
    this.add.text(ANCHO / 2, 380, t(titulo), estiloTexto(40)).setOrigin(0.5);
    this.add.text(ANCHO / 2, 424, t(mensaje), estiloTexto(22, '#8a6a4a')).setOrigin(0.5);

    // Si el minijuego se jugó para conseguir un objeto de la campaña, los botones son otros.
    if (esPuerta(repetir)) {
      this.botonesDeLaAventura(gano, repetir);
    } else {
      this.botonesDelMinijuego(gano, repetir, siguiente);
    }

    crearCredito(this, ANCHO / 2, ALTO - 20, LETRA.chica);

    this.cameras.main.fadeIn(350, 247, 236, 214);
  }

  // Lo normal: siguiente nivel (si hay), repetir y volver al menú.
  botonesDelMinijuego(gano, repetir, siguiente) {
    let y = 474; // con tres botones, el último queda justo encima del crédito
    if (gano && siguiente) {
      // Si lo que sigue es otro nivel del mismo minijuego, se entra directo;
      // si es otro minijuego, se va a su portada.
      const mismo = minijuego(siguiente) === minijuego(repetir);
      crearBoton(this, ANCHO / 2, y, t(mismo ? 'menu.siguienteNivel' : 'menu.siguienteMinijuego'), () =>
        mismo ? this.scene.start(siguiente) : this.scene.start('Portada', { juego: minijuego(siguiente).clave })
      );
      y += ENTRE_BOTONES;
    }
    crearBoton(this, ANCHO / 2, y, t(gano ? 'menu.jugarOtraVez' : 'menu.reintentar'), () => this.scene.start(repetir));
    y += ENTRE_BOTONES;
    // Vuelve a la lista de minijuegos si venía de un minijuego, y al menú principal si venía de la campaña.
    crearBoton(this, ANCHO / 2, y, t('menu.botonMenu'), () => this.scene.start(menuDe(repetir)));
  }

  // Se vino desde la campaña a ganar un objeto (ver juegos/aventura/puerta.js).
  // Al ganar se vuelve con el objeto; al perder se puede reintentar, y si ya se perdió
  // varias veces, los gatos lo dan de todos modos para que nadie se quede atascado.
  botonesDeLaAventura(gano, repetir) {
    const { objeto } = puertaPendiente();
    const ayuda = !gano && anotarFallo();
    // Se prueba en una copia de la partida si el objeto de verdad entra (cabe y no se lleva ya).
    const entra = recibir(cargar(), objeto);
    const volver = (conObjeto) => {
      if (conObjeto) {
        const estado = cargar();
        recibir(estado, objeto);
        guardar(estado);
      }
      cerrarPuerta();
      this.scene.start('Aventura');
    };

    let y = 500;
    if ((gano || ayuda) && entra) {
      const aviso = t(gano ? 'aventura.puerta.ganaste' : 'aventura.puerta.ayuda', { objeto: t(OBJETO[objeto].uno) });
      this.add.text(ANCHO / 2, 456, aviso, estiloTexto(22, '#5a8a55')).setOrigin(0.5);
      crearBoton(this, ANCHO / 2, y + 16, t('aventura.puerta.volver'), () => volver(true), 280);
      return;
    }
    crearBoton(this, ANCHO / 2, y, t('menu.reintentar'), () => this.scene.start(repetir));
    y += ENTRE_BOTONES;
    crearBoton(this, ANCHO / 2, y, t('aventura.puerta.volver'), () => volver(false), 280);
  }
}
