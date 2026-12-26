// Inventario de la aventura: la bandeja de abajo con lo que lleva la protagonista, y los vuelos de los objetos.
//
// La bandeja está siempre a la vista, con su rótulo («Llevas») y sus cuatro casillas: las vacías
// se ven como huecos, para que se note cuánto cabe y dónde va a caer lo que se recoja.
import Phaser from 'phaser';
import { COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { t } from '../../comun/idioma.js';
import { ESCALA_CALCOMANIA } from '../../comun/calcomanias.js';
import { sonar } from '../../comun/sonido.js';
import { OBJETO } from './objetos.js';
import { CABEN } from './reglas.js';

// Medidas del inventario, en píxeles del juego (la pantalla mide 540 x 675).
const FILA = {
  y: 641, // altura del centro de las casillas
  xMinimo: 170, // la bandeja cabe entre estas dos posiciones (así no tapa la firma de la artista)
  xMaximo: 370,
  casilla: 44, // lado de cada casilla
  hueco: 4, // espacio entre una casilla y la siguiente
  maximo: CABEN, // casillas que hay (las reglas no dejan llevar más)
  icono: 34, // lado del cuadrado donde se ajusta el icono dentro de la casilla
};
// La bandeja: el papel que hay debajo de las casillas y la pestaña con su rótulo.
const BANDEJA = {
  borde: 6, // cuánto sobresale el papel alrededor de las casillas
  colorHueco: 0xe6d6b8, // una casilla vacía: un poco más oscura que el papel, como un hueco
  altoPestana: 28, // la pestaña del rótulo, pegada arriba a la izquierda
  margenPestana: 8, // espacio a cada lado del texto de la pestaña
};
const PROFUNDIDAD = { casillas: 21, vuelo: 28 }; // los rótulos están en 20 y los carteles desde 60
const MOVER = 150; // milisegundos que tarda una casilla en hacerle sitio a otra
const SALTITO = { escala: 1.18, duracion: 100 }; // el saltito de la casilla cuando llega un objeto
const VUELO = {
  duracion: 550, // milisegundos que dura el vuelo entre la casilla y el dibujo
  arco: 40, // cuánto sube el objeto a mitad de camino (para que no vaya en línea recta)
  escalaSalida: 0.8, // al salir de la casilla hacia el dibujo, el objeto termina a este tamaño natural
  desvanecerDesde: 0.7, // al salir hacia el dibujo, empieza a desvanecerse cuando lleva este tramo del viaje
};

export default class Inventario {
  constructor(escena) {
    this.escena = escena;
    this.objetos = []; // claves de los objetos que lleva, en el orden de las casillas
    this.casillas = new Map(); // clave del objeto -> su casilla (un contenedor)
    this.crearBandeja();
  }

  // La bandeja vacía: la pestaña con el rótulo, el papel y un hueco por cada casilla.
  crearBandeja() {
    const ancho = FILA.xMaximo - FILA.xMinimo;
    const alto = FILA.casilla + BANDEJA.borde * 2;
    const centro = (FILA.xMinimo + FILA.xMaximo) / 2;
    const arriba = FILA.y - alto / 2;

    const rotulo = this.escena.add.text(0, 0, t('aventura.inventario'), estiloTexto(LETRA.chica, '#5a3418')).setOrigin(0, 0.5);
    const anchoPestana = rotulo.width + BANDEJA.margenPestana * 2;
    // La pestaña se mete un poco detrás del papel, para que se vean pegados.
    const yPestana = arriba - BANDEJA.altoPestana / 2 + 3;
    const pestana = this.escena.add.rectangle(FILA.xMinimo + anchoPestana / 2, yPestana, anchoPestana, BANDEJA.altoPestana, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    rotulo.setPosition(FILA.xMinimo + BANDEJA.margenPestana, yPestana - 2);
    const papel = this.escena.add.rectangle(centro, FILA.y, ancho, alto, COLORES.crema).setStrokeStyle(3, COLORES.cafe);

    const piezas = [pestana, papel, rotulo];
    for (let lugar = 0; lugar < FILA.maximo; lugar++) {
      const { x, y } = this.posicion(lugar);
      piezas.push(this.escena.add.rectangle(x, y, FILA.casilla, FILA.casilla, BANDEJA.colorHueco).setStrokeStyle(1.5, COLORES.cafe, 0.45));
    }
    piezas.forEach((pieza) => pieza.setDepth(PROFUNDIDAD.casillas));
    this.escena.children.bringToTop(rotulo); // el texto se creó primero: se sube para que no lo tape la pestaña
  }

  // Dibuja de cero lo que dice el estado (al entrar en la escena).
  pintar(lista) {
    this.casillas.forEach((casilla) => casilla.destroy());
    this.casillas.clear();
    this.objetos = lista.slice(0, FILA.maximo);
    this.objetos.forEach((objeto) => this.casillas.set(objeto, this.crearCasilla(objeto)));
    this.recolocar(false);
  }

  // Dónde está (o dónde quedaría, si todavía no se lleva) la casilla de un objeto: { x, y }.
  posicionDe(objeto) {
    const lugar = this.objetos.indexOf(objeto);
    return this.posicion(lugar >= 0 ? lugar : this.objetos.length);
  }

  // El objeto vuela desde `desde` ({ x, y }) hasta su casilla y se queda en ella.
  anadir(objeto, desde, alTerminar) {
    if (this.objetos.includes(objeto) || this.objetos.length >= FILA.maximo) {
      alTerminar?.();
      return;
    }
    this.objetos.push(objeto);
    const casilla = this.crearCasilla(objeto).setVisible(false); // aparece cuando llega el objeto
    this.casillas.set(objeto, casilla);
    this.recolocar(true);

    const volador = this.crearIcono(objeto);
    this.volar(volador, desde, this.posicionDe(objeto), {
      escalaInicio: ESCALA_CALCOMANIA, // sale del dibujo con su tamaño de dibujo
      escalaFin: this.escalaDeIcono(volador),
      alTerminar: () => {
        volador.destroy();
        casilla.setVisible(true);
        sonar('efecto-recoger'); // suena cuando el objeto entra en la bandeja
        this.escena.tweens.add({ targets: casilla, scale: SALTITO.escala, duration: SALTITO.duracion, yoyo: true });
        alTerminar?.();
      },
    });
  }

  // El objeto sale de su casilla y vuela hasta `hacia` ({ x, y }), desvaneciéndose al llegar.
  quitar(objeto, hacia, alTerminar) {
    const lugar = this.objetos.indexOf(objeto);
    if (lugar < 0) {
      alTerminar?.();
      return;
    }
    const desde = this.posicionDe(objeto);
    this.casillas.get(objeto)?.destroy();
    this.casillas.delete(objeto);
    this.objetos.splice(lugar, 1);
    this.recolocar(true);

    const volador = this.crearIcono(objeto);
    this.volar(volador, desde, hacia, {
      escalaInicio: this.escalaDeIcono(volador),
      escalaFin: ESCALA_CALCOMANIA * VUELO.escalaSalida,
      desvanecer: true,
      alTerminar: () => {
        volador.destroy();
        alTerminar?.();
      },
    });
  }

  // --- Piezas por dentro ---

  // Centro de la casilla número `lugar` (0 = la de la izquierda). Las casillas no se mueven de sitio:
  // lo que se lleva las va llenando de izquierda a derecha.
  posicion(lugar) {
    const ancho = FILA.maximo * FILA.casilla + (FILA.maximo - 1) * FILA.hueco;
    const primera = (FILA.xMinimo + FILA.xMaximo) / 2 - ancho / 2 + FILA.casilla / 2;
    return { x: primera + lugar * (FILA.casilla + FILA.hueco), y: FILA.y };
  }

  // Una casilla llena: un cuadrito blanco con el icono del objeto dentro, que tapa su hueco.
  crearCasilla(objeto) {
    const fondo = this.escena.add.rectangle(0, 0, FILA.casilla, FILA.casilla, 0xffffff).setStrokeStyle(2, COLORES.cafe);
    const icono = this.crearIcono(objeto);
    icono.setScale(this.escalaDeIcono(icono));
    const { x, y } = this.posicionDe(objeto);
    return this.escena.add.container(x, y, [fondo, icono]).setDepth(PROFUNDIDAD.casillas);
  }

  // La imagen del objeto (su calcomanía), sin colocar todavía.
  crearIcono(objeto) {
    return this.escena.add.image(0, 0, OBJETO[objeto].icono).setDepth(PROFUNDIDAD.vuelo);
  }

  // Escala para que el icono quepa en el cuadrado de la casilla.
  escalaDeIcono(imagen) {
    return FILA.icono / Math.max(imagen.width, imagen.height);
  }

  // Pone cada casilla en su sitio; con `animar`, deslizándose para hacerle sitio a la que llega o sale.
  recolocar(animar) {
    this.objetos.forEach((objeto, lugar) => {
      const casilla = this.casillas.get(objeto);
      const { x, y } = this.posicion(lugar);
      if (animar && casilla.visible) {
        this.escena.tweens.add({ targets: casilla, x, y, duration: MOVER, ease: 'Sine.easeOut' });
      } else {
        casilla.setPosition(x, y);
      }
    });
  }

  // Mueve una imagen de `desde` a `hacia` en un arco suave, cambiando su tamaño por el camino.
  volar(imagen, desde, hacia, { escalaInicio, escalaFin, desvanecer = false, alTerminar }) {
    imagen.setPosition(desde.x, desde.y).setScale(escalaInicio);
    this.escena.tweens.addCounter({
      from: 0,
      to: 1,
      duration: VUELO.duracion,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        const avance = tween.getValue();
        imagen.x = Phaser.Math.Linear(desde.x, hacia.x, avance);
        imagen.y = Phaser.Math.Linear(desde.y, hacia.y, avance) - Math.sin(Math.PI * avance) * VUELO.arco;
        imagen.setScale(Phaser.Math.Linear(escalaInicio, escalaFin, avance));
        if (desvanecer) imagen.setAlpha(1 - Math.max(0, (avance - VUELO.desvanecerDesde) / (1 - VUELO.desvanecerDesde)));
      },
      onComplete: alTerminar,
    });
  }
}
