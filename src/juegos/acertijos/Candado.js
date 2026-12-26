// El candado de ruedas, de cerca: cada rueda enseña un dibujo y pasa al siguiente al tocarla, y un botón prueba a abrirlo.
//
// Sirve para cualquier capítulo: los dibujos, cuántas ruedas son y lo que se ve detrás llegan de los datos. Si la
// respuesta es buena lo dicen las reglas (resolver); aquí solo está lo que se ve. Lo que enseñan las ruedas no se guarda:
// dura mientras la vista esté abierta, aunque se abra el cuaderno encima.
import { COLORES } from '../../comun/config.js';
import { crearBoton, hacerTocable } from '../../comun/interfaz.js';
import { PROBAR, puntoDeRueda, RUEDA, VISTA } from './letreros.js';
import Vista from './Vista.js';

// Las medidas de las ruedas y del botón están en letreros.js, porque el revisor también las usa.
const METAL = 0xbdb5ab;
const CUERPO = { margen: 16, esquina: 18 }; // cuánto sobresale de las ruedas, y lo redondeadas que son sus esquinas
const ARCO = { radioX: 58, radioY: 42, grosor: 15, borde: 4 }; // el arco de metal, a media altura detrás del cuerpo
const DIBUJO = { escala: 2.1, y: -5 }; // el dibujo de una rueda (mide 40 de lado antes de crecer) y cuánto va por encima del centro
const SOMBRA = { alto: 15, alfa: 0.2 }; // la franja oscura de arriba y de abajo, para que parezca que la rueda se curva
const FLECHA = { ancho: 20, alto: 10, y: 45 }; // la flechita que dice que la rueda pasa a otro dibujo
const GIRO = { desde: 0.1, duracion: 130 }; // al girar, el dibujo nuevo se estira desde casi nada
const SACUDIDA = { x: 9, duracion: 45, veces: 3 }; // si no abre, va de un lado a otro
const ABRIRSE = { sube: 20, duracion: 260, espera: 350 }; // si abre, el arco salta y se deja ver un momento

export default class Candado extends Vista {
  //   datos    = el `candado` de la acción, como está en el capítulo.
  //   fondo    = lo que se ve detrás, ya puesto en la escena.
  //   dibujar  = función que recibe el nombre de un dibujo y lo pone en la escena, con su centro en (0, 0).
  //   responde = función que dice si ahora se pueden tocar las ruedas.
  //   alProbar = función que recibe lo que enseñan las ruedas, de izquierda a derecha.
  //   botones  = los de la fila de abajo (ver Vista.js).
  constructor(escena, { datos, fondo, dibujar, responde, alProbar, botones }) {
    super(escena, { botones });
    this.dibujos = datos.dibujos;
    this.dibujar = dibujar;
    this.responde = responde;
    const { add } = escena;
    const ruedas = datos.tapa.map((_, lugar) => puntoDeRueda(lugar, datos.tapa.length));
    this.arco = this.crearArco(ruedas);
    this.cerradura = add.container(0, 0, [this.arco, this.crearCuerpo(ruedas)]); // todo lo que se sacude junto
    this.ruedas = ruedas.map((punto) => this.crearRueda(punto));
    this.poner(
      fondo,
      this.cerradura,
      crearBoton(escena, VISTA.dibujo.ancho / 2, PROBAR.y, 'acertijos.candado.probar', () => {
        if (this.responde()) alProbar(this.respuesta);
      }, PROBAR.ancho)
    );
  }

  // Lo que enseñan ahora las ruedas, de izquierda a derecha.
  get respuesta() {
    return this.ruedas.map((rueda) => this.dibujos[rueda.posicion]);
  }

  // ---------- Lo que se ve ----------

  // El arco de metal, por detrás del cuerpo: medio óvalo, con su borde.
  crearArco(ruedas) {
    const { radioX, radioY, grosor, borde } = ARCO;
    const [x, y] = [(ruedas[0].x + ruedas.at(-1).x) / 2, RUEDA.y - RUEDA.alto / 2 - CUERPO.margen];
    const puntos = Array.from({ length: 33 }, (_, i) => ({ x: x + Math.cos((Math.PI * i) / 32) * radioX, y: y - Math.sin((Math.PI * i) / 32) * radioY }));
    // Las dos patas bajan por detrás del cuerpo: así, al abrirse, el arco sube sin despegarse.
    const forma = [{ x: x + radioX, y: y + ABRIRSE.sube + borde }, ...puntos, { x: x - radioX, y: y + ABRIRSE.sube + borde }];
    const arco = this.escena.add.graphics();
    return arco.lineStyle(grosor, COLORES.cafe).strokePoints(forma).lineStyle(grosor - borde * 2, METAL).strokePoints(forma);
  }

  crearCuerpo(ruedas) {
    const { margen, esquina } = CUERPO;
    const x = ruedas[0].x - RUEDA.ancho / 2 - margen;
    const caja = [x, RUEDA.y - RUEDA.alto / 2 - margen, ruedas.at(-1).x + RUEDA.ancho / 2 + margen - x, RUEDA.alto + margen * 2, esquina];
    return this.escena.add.graphics().fillStyle(METAL).fillRoundedRect(...caja).lineStyle(4, COLORES.cafe).strokeRoundedRect(...caja);
  }

  // Una rueda: su papel, que se toca entero, el dibujo que enseña, las dos sombras y la flechita.
  crearRueda({ x, y }) {
    const { add } = this.escena;
    const papel = add.rectangle(0, 0, RUEDA.ancho, RUEDA.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const sombras = [-1, 1].map((lado) => add.rectangle(0, (lado * (RUEDA.alto - SOMBRA.alto)) / 2, RUEDA.ancho, SOMBRA.alto, COLORES.cafe, SOMBRA.alfa));
    const flecha = add.triangle(0, FLECHA.y, -FLECHA.ancho / 2, 0, FLECHA.ancho / 2, 0, 0, FLECHA.alto, COLORES.cafe).setOrigin(0);
    const sitio = add.container(0, DIBUJO.y); // aquí se cambia un dibujo por otro
    const rueda = { sitio, posicion: 0 };
    this.cerradura.add(add.container(x, y, [papel, ...sombras, flecha, sitio]));
    hacerTocable(papel, () => {
      if (this.responde()) this.girar(rueda);
    });
    this.ensenar(rueda);
    return rueda;
  }

  // Pone en la rueda el dibujo de su posición.
  ensenar({ sitio, posicion }) {
    sitio.removeAll(true);
    sitio.add(this.dibujar(this.dibujos[posicion]).setScale(DIBUJO.escala));
  }

  // ---------- Lo que se mueve ----------

  // Pasa al dibujo siguiente; después del último, vuelve al primero.
  girar(rueda) {
    rueda.posicion = (rueda.posicion + 1) % this.dibujos.length;
    this.ensenar(rueda);
    this.escena.tweens.killTweensOf(rueda.sitio); // con dos toques seguidos, solo cuenta el último giro
    this.escena.tweens.add({ targets: rueda.sitio, scaleY: { from: GIRO.desde, to: 1 }, duration: GIRO.duracion, ease: 'Sine.easeOut' });
  }

  // No era: el candado se sacude y se queda como estaba.
  sacudir(alTerminar) {
    this.escena.tweens.add({
      targets: this.cerradura,
      x: { from: -SACUDIDA.x, to: SACUDIDA.x },
      duration: SACUDIDA.duracion,
      yoyo: true,
      repeat: SACUDIDA.veces,
      onComplete: () => {
        this.cerradura.setX(0);
        alTerminar();
      },
    });
  }

  // Era: el arco salta.
  abrirse(alTerminar) {
    this.escena.tweens.add({ targets: this.arco, y: -ABRIRSE.sube, duration: ABRIRSE.duracion, ease: 'Back.easeOut', completeDelay: ABRIRSE.espera, onComplete: alTerminar });
  }
}
