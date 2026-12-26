// La persecución de la luz: la manchita del espejo va hasta un sitio y un gato salta detrás y lo araña.
//
// Es el gesto de un grupo «elegir una» que lleva `persigue`. Aquí solo está el movimiento: qué pasa cuando el gato
// llega lo decide la escena. El movimiento es igual con el sitio bueno que con los demás, para no dar pistas antes.
import { COLORES } from '../../comun/config.js';
import { moverEnArco } from './movimiento.js';

// La manchita de luz: un halo y, dentro, un redondel más claro. Medidas en píxeles del juego; tiempos en milisegundos.
const LUZ = { halo: 34, centro: 22, color: 0xfff1a8, alfaHalo: 0.55, alfaCentro: 0.8, duracion: 650, apagar: 250 };
const PATAS = { x: 28, y: 26 }; // a qué distancia de su centro tiene las patas de delante: ahí cae la luz, y no en su cara
const AGACHARSE = { escala: 0.9, duracion: 160 }; // el gato se encoge un momento antes de saltar
const SALTO = { arco: 70, duracion: 480 };
const ZARPAZOS = { grados: 9, duracion: 70, veces: 3 }; // se ladea de un lado a otro sobre la luz
const VUELTA = { arco: 50, duracion: 420 }; // el salto de vuelta a su sitio
const INQUIETO = { sube: 7, duracion: 170, espera: 1100 }; // los saltitos que da mientras no pasa nada
const PROFUNDIDAD = { gato: 26, luz: 27 }; // durante la persecución van por delante de los letreros (20) y la bandeja (21)

export default class Persecucion {
  // `gato` es su imagen, ya puesta en su sitio y con su tamaño.
  constructor(escena, gato) {
    this.escena = escena;
    this.gato = gato;
    this.sitio = { x: gato.x, y: gato.y };
    this.escala = gato.scale;
    this.profundidad = gato.depth;
    this.inquietarse();
  }

  // Los saltitos en su sitio: es un gato que no para quieto.
  inquietarse() {
    const { sube, duracion, espera } = INQUIETO;
    this.saltitos = this.escena.tweens.add({ targets: this.gato, y: this.sitio.y - sube, duration: duracion, yoyo: true, repeat: -1, repeatDelay: espera, ease: 'Sine.easeOut' });
  }

  // La luz aparece a los pies del gato y va hasta `hasta` ({ x, y }); él se agacha, salta detrás y la araña.
  ir(hasta, alLlegar) {
    const { escena, gato } = this;
    this.saltitos.remove();
    gato.setPosition(this.sitio.x, this.sitio.y).setDepth(PROFUNDIDAD.gato);
    this.mirarHacia(hasta);
    const adelante = gato.flipX ? PATAS.x : -PATAS.x;
    this.luz = escena.add.container(gato.x + adelante, gato.y + PATAS.y, [
      escena.add.circle(0, 0, LUZ.halo, LUZ.color, LUZ.alfaHalo),
      escena.add.circle(0, 0, LUZ.centro, 0xffffff, LUZ.alfaCentro).setStrokeStyle(2, COLORES.mostaza, 0.7),
    ]);
    this.luz.setDepth(PROFUNDIDAD.luz);
    escena.tweens.add({ targets: this.luz, x: hasta.x, y: hasta.y, duration: LUZ.duracion, ease: 'Sine.easeInOut' });
    escena.tweens.add({
      targets: gato,
      scale: this.escala * AGACHARSE.escala,
      duration: AGACHARSE.duracion,
      delay: LUZ.duracion - AGACHARSE.duracion,
      onComplete: () => moverEnArco(escena, gato, { x: hasta.x - adelante, y: hasta.y - PATAS.y }, { ...SALTO, escala: this.escala, alTerminar: () => this.aranar(alLlegar) }),
    });
  }

  aranar(alTerminar) {
    const { grados, duracion, veces } = ZARPAZOS;
    this.escena.tweens.add({
      targets: this.gato,
      angle: { from: -grados, to: grados },
      duration: duracion,
      yoyo: true,
      repeat: veces,
      onComplete: () => {
        this.gato.setAngle(0);
        alTerminar();
      },
    });
  }

  // La luz se apaga y el gato vuelve a su sitio de un salto.
  volver(alTerminar) {
    const { escena, gato, luz } = this;
    escena.tweens.add({ targets: luz, alpha: 0, duration: LUZ.apagar, onComplete: () => luz.destroy() });
    this.mirarHacia(this.sitio);
    moverEnArco(escena, gato, this.sitio, {
      ...VUELTA,
      alTerminar: () => {
        gato.setDepth(this.profundidad).setFlipX(false);
        this.inquietarse();
        alTerminar();
      },
    });
  }

  // El recorte de hoy mira a la izquierda: si va hacia la derecha, se voltea.
  mirarHacia({ x }) {
    this.gato.setFlipX(x > this.gato.x);
  }
}
