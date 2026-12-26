// La bandeja de los acertijos: lo que se lleva, en casillas, y cuál de esos objetos está seleccionado para usarlo.
//
// Se parece a la de la campaña (aventura/Inventario.js), pero aquí las casillas se tocan. Está siempre a la vista:
// las casillas vacías se ven como huecos, para que se note cuánto cabe y dónde va a caer lo que se recoja.
// Qué se lleva lo dicen las reglas (llevados); qué pasa al tocar una casilla (seleccionar el objeto, o abrirlo si es de los
// que se miran de cerca) lo decide la escena.
import { COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { hacerTocable } from '../../comun/interfaz.js';
import { sonar } from '../../comun/sonido.js';
import { t } from '../../comun/idioma.js';
import { CABEN } from './reglas.js';
import { BANDEJA, puntoDeCasilla } from './letreros.js';
import { moverEnArco } from './movimiento.js';

// Las medidas del papel y de las casillas están en letreros.js, porque el revisor también las usa.
const COLOR_HUECO = 0xe6d6b8; // una casilla vacía: un poco más oscura que el papel
const PESTANA = { alto: 28, margen: 8 }; // lo que mide como poco, y el espacio alrededor de su texto
const ICONO = { escala: 1.2, volando: 1.6 }; // el dibujo en su casilla, y al salir volando de donde estaba
// La casilla del objeto seleccionado cambia de color, tiene el borde más ancho y se levanta un poco (BANDEJA.sube).
const ELEGIDA = { color: COLORES.mostaza, borde: 4, duracion: 120 };
const VUELO = { arco: 40, duracion: 550 }; // milisegundos y píxeles, como en la campaña
const SALTITO = { escala: 1.18, duracion: 100 }; // el de la casilla cuando llega un objeto
const SALIR = { escala: 0.4, duracion: 350 }; // el objeto que ya no sirve se encoge y se va
const MOVER = 150; // milisegundos que tarda una casilla en correrse cuando sale otra
const PROFUNDIDAD = { casillas: 21, vuelo: 28 }; // los letreros están en 20 y los carteles desde 60

export default class Bandeja {
  //   objetos = lo que se lleva al empezar: los objetos del capítulo, con su nombre y su icono.
  //   dibujar = función que recibe el nombre de un icono y lo pone en la escena, con su centro en (0, 0).
  //   alTocar = función que recibe la clave del objeto cuya casilla se tocó.
  constructor(escena, objetos, { dibujar, alTocar }) {
    this.escena = escena;
    this.dibujar = dibujar;
    this.alTocar = alTocar;
    this.elegido = null; // clave del objeto seleccionado, o null
    this.objetos = [...objetos]; // lo que se ve, en el orden de las casillas
    this.casillas = new Map(); // clave del objeto -> su casilla (un contenedor)
    this.crearPapel();
    this.objetos.forEach((objeto) => this.crearCasilla(objeto));
    this.escribirPestana();
  }

  // El papel, un hueco por cada casilla y la pestaña. El papel y la pestaña reciben los toques para que no
  // pasen al dibujo que queda detrás, pero no hacen nada.
  crearPapel() {
    const { add } = this.escena;
    const ancho = BANDEJA.paso * CABEN;
    this.pestana = add.rectangle(0, BANDEJA.y, BANDEJA.pestana, PESTANA.alto, COLORES.crema).setStrokeStyle(3, COLORES.cafe).setInteractive();
    this.rotulo = add.text(0, BANDEJA.y - 1, '', { ...estiloTexto(LETRA.chica, '#5a3418'), align: 'center', wordWrap: { width: BANDEJA.pestana - PESTANA.margen * 2 } });
    this.rotulo.setOrigin(0.5).setLineSpacing(-6);
    const papel = add.rectangle(BANDEJA.x + ancho / 2, BANDEJA.y, ancho, BANDEJA.casilla + BANDEJA.borde * 2, COLORES.crema);
    papel.setStrokeStyle(3, COLORES.cafe).setInteractive();
    const huecos = Array.from({ length: CABEN }, (_, lugar) => {
      const { x, y } = puntoDeCasilla(lugar);
      return add.rectangle(x, y, BANDEJA.casilla, BANDEJA.casilla, COLOR_HUECO).setStrokeStyle(1.5, COLORES.cafe, 0.45);
    });
    [this.pestana, this.rotulo, papel, ...huecos].forEach((pieza) => pieza.setDepth(PROFUNDIDAD.casillas));
  }

  // Escribe en la pestaña «Llevas» o, con algo seleccionado, qué se está usando. El papelito se ajusta al texto,
  // siempre pegado al borde izquierdo del papel.
  escribirPestana() {
    const objeto = this.objetos.find(({ clave }) => clave === this.elegido);
    this.rotulo.setText(objeto ? t('acertijos.bandeja.usando', { objeto: t(objeto.nombre) }) : t('acertijos.bandeja.llevas'));
    const ancho = this.rotulo.width + PESTANA.margen * 2;
    this.pestana.setSize(ancho, Math.max(PESTANA.alto, this.rotulo.height + PESTANA.margen)).setOrigin(0.5);
    this.pestana.setX(BANDEJA.x - ancho / 2).setFillStyle(objeto ? ELEGIDA.color : COLORES.crema);
    this.rotulo.setX(this.pestana.x);
  }

  // Una casilla llena: un cuadrito blanco con el icono dentro, que tapa su hueco y se puede tocar.
  crearCasilla(objeto) {
    const { x, y } = puntoDeCasilla(this.objetos.indexOf(objeto));
    const fondo = this.escena.add.rectangle(0, 0, BANDEJA.casilla, BANDEJA.casilla, 0xffffff).setStrokeStyle(2, COLORES.cafe);
    const icono = this.dibujar(objeto.icono).setScale(ICONO.escala);
    const casilla = this.escena.add.container(x, y, [fondo, icono]).setDepth(PROFUNDIDAD.casillas);
    hacerTocable(fondo, () => this.alTocar(objeto.clave));
    this.casillas.set(objeto.clave, casilla);
    return casilla;
  }

  // Selecciona un objeto (por su clave) o, con null, suelta el que hubiera. Se nota en su casilla y en la pestaña.
  elegir(clave) {
    this.elegido = clave;
    this.casillas.forEach((casilla, suya) => {
      const elegida = suya === clave;
      casilla.list[0].setFillStyle(elegida ? ELEGIDA.color : 0xffffff).setStrokeStyle(elegida ? ELEGIDA.borde : 2, COLORES.cafe);
      this.escena.tweens.add({ targets: casilla, y: BANDEJA.y - (elegida ? BANDEJA.sube : 0), duration: ELEGIDA.duracion });
    });
    this.escribirPestana();
  }

  // Pone la bandeja al día con lo que se lleva ahora (`objetos`): lo que ya no está se va, y lo nuevo llega volando
  // desde `desde` ({ x, y }). Llama a `alTerminar` cuando todo está en su sitio; si no cambia nada, enseguida.
  actualizar(objetos, desde, alTerminar) {
    const sobran = this.objetos.filter((objeto) => !objetos.includes(objeto));
    const nuevos = objetos.filter((objeto) => !this.objetos.includes(objeto));
    this.objetos = [...objetos];
    let faltan = sobran.length + nuevos.length; // cuántas animaciones quedan por terminar
    const alAcabarUna = () => {
      faltan -= 1;
      if (faltan === 0) alTerminar();
    };
    this.objetos.forEach((objeto, lugar) => {
      const casilla = this.casillas.get(objeto.clave);
      if (casilla) this.escena.tweens.add({ targets: casilla, x: puntoDeCasilla(lugar).x, duration: MOVER, ease: 'Sine.easeOut' });
    });
    sobran.forEach((objeto) => this.quitar(objeto, alAcabarUna));
    nuevos.forEach((objeto) => this.recoger(objeto, desde, alAcabarUna));
    if (faltan === 0) alTerminar();
  }

  // --- Piezas por dentro ---

  // El objeto vuela hasta su casilla y se queda en ella.
  recoger(objeto, desde, alTerminar) {
    const casilla = this.crearCasilla(objeto).setVisible(false); // aparece cuando llega el objeto
    const volador = this.dibujar(objeto.icono).setPosition(desde.x, desde.y).setScale(ICONO.volando).setDepth(PROFUNDIDAD.vuelo);
    moverEnArco(this.escena, volador, puntoDeCasilla(this.objetos.indexOf(objeto)), {
      ...VUELO,
      escala: ICONO.escala,
      alTerminar: () => {
        volador.destroy();
        casilla.setVisible(true);
        sonar('efecto-recoger'); // suena cuando el objeto entra en la bandeja
        this.escena.tweens.add({ targets: casilla, scale: SALTITO.escala, duration: SALTITO.duracion, yoyo: true });
        alTerminar();
      },
    });
  }

  // El objeto que ya no sirve para nada sale solo.
  quitar({ clave }, alTerminar) {
    const casilla = this.casillas.get(clave);
    this.casillas.delete(clave);
    casilla.list[0].disableInteractive();
    this.escena.tweens.add({
      targets: casilla,
      scale: SALIR.escala,
      alpha: 0,
      duration: SALIR.duracion,
      ease: 'Sine.easeIn',
      onComplete: () => {
        casilla.destroy();
        alTerminar();
      },
    });
  }
}
