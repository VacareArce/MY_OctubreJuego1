// El cuaderno de los acertijos: el botón que lo abre, siempre a la vista en la barra de arriba, y la hoja con lo que ella ha dibujado.
//
// Qué páginas hay lo dicen las reglas (paginas). Cada una es un dibujo que se llama como dicen los datos: una imagen, si
// el juego la tiene, o un boceto.
import { ANCHO, COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { hacerTocable } from '../../comun/interfaz.js';
import { t } from '../../comun/idioma.js';
import { BARRA, BOTON_CUADERNO, HOJA } from './letreros.js';
import { moverEnArco } from './movimiento.js';
import Vista from './Vista.js';

const PROFUNDIDAD = { boton: 20, vuelo: 28, hoja: 50 }; // la hoja, por encima de una vista (40): se abre delante del candado
const BORDE = 3; // el grosor del borde de la tapa, de la hojita y de las anillas
// El cuadernito del botón, medido desde su centro.
const LOMO = { dentro: 5, ancho: 7, alfa: 0.45 }; // la franja oscura de la izquierda; `dentro`, su distancia al borde
const ETIQUETA = { x: 4, y: -6, ancho: 22, alto: 16, borde: 1.5 }; // el papelito de la tapa
const RENGLONES = { alturas: [-9, -4], ancho: 13, alto: 2 }; // lo escrito en la etiqueta
const ESTRELLA = { x: 18, y: 18, puntas: 5, dentro: 6, fuera: 13, borde: 2 }; // la de «hay algo nuevo», en la esquina de abajo
const AL_PASAR = 1.08; // cuánto crece con el ratón encima, como los demás botones
// La hojita que vuela, medida también desde su centro. Cada renglón es [altura, ancho]; el último es más corto.
const HOJITA = { ancho: 60, alto: 70, renglones: [[-18, 40], [-4, 40], [10, 40], [24, 24]], grosor: 3, alfa: 0.6 };
const VELO = 0.3; // apaga poco lo de detrás: delante del candado, la tapa del baúl se tiene que seguir viendo
const TITULO = { y: 34 }; // a qué distancia del borde de arriba del papel
const ANILLAS = { cuantas: 12, radio: 6 }; // las que sujetan las hojas, a lo largo del borde de arriba
const VACIO = { margen: 40 }; // cuánto se estrecha, a cada lado, el texto de cuando no hay nada
const VUELO = { arco: 60, duracion: 650, desde: 1.7, hasta: 0.45 }; // el de la hojita hasta el botón, y a qué escala sale y llega
const SALTITO = { escala: 1.3, duracion: 150 }; // el del botón, cuando llega
const LATIDO = { escala: 1.25, duracion: 600 }; // el de la estrella que dice que hay algo nuevo

// El botón: un cuadernito cerrado. Mientras haya una hoja que no se ha visto, lleva una estrella que late.
export class BotonCuaderno {
  //   nueva = si hay una hoja nueva sin ver.
  constructor(escena, { nueva, alPulsar }) {
    this.escena = escena;
    const { add } = escena;
    const { x, ancho, alto, hacia } = BOTON_CUADERNO;
    const tapa = add.rectangle(0, 0, ancho, alto, COLORES.rosa).setStrokeStyle(BORDE, COLORES.cafe);
    const lomo = add.rectangle(LOMO.dentro - ancho / 2, 0, LOMO.ancho, alto - BORDE, COLORES.cafe, LOMO.alfa);
    const etiqueta = add.rectangle(ETIQUETA.x, ETIQUETA.y, ETIQUETA.ancho, ETIQUETA.alto, COLORES.crema).setStrokeStyle(ETIQUETA.borde, COLORES.cafe);
    const renglones = RENGLONES.alturas.map((y) => add.rectangle(ETIQUETA.x, y, RENGLONES.ancho, RENGLONES.alto, COLORES.cafe));
    this.estrella = add.star(ESTRELLA.x, ESTRELLA.y, ESTRELLA.puntas, ESTRELLA.dentro, ESTRELLA.fuera, COLORES.mostaza).setStrokeStyle(ESTRELLA.borde, COLORES.crema);
    this.boton = add.container(x, BARRA.y, [tapa, lomo, etiqueta, ...renglones, this.estrella]).setDepth(PROFUNDIDAD.boton);
    hacerTocable(tapa, alPulsar, { hacia });
    tapa.on('pointerover', () => this.boton.setScale(AL_PASAR));
    tapa.on('pointerout', () => this.boton.setScale(1));
    this.marcar(nueva);
  }

  // Pone o quita la estrella de «hay algo nuevo».
  marcar(nueva) {
    this.escena.tweens.killTweensOf(this.estrella);
    this.estrella.setVisible(nueva).setScale(1);
    if (nueva) this.escena.tweens.add({ targets: this.estrella, scale: LATIDO.escala, duration: LATIDO.duracion, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // Una hojita recién dibujada vuela desde `desde` ({ x, y }) hasta el botón, que da un salto y se queda con la estrella.
  recibir(desde, alTerminar) {
    const { add, tweens } = this.escena;
    const hojita = add.container(desde.x, desde.y, [
      add.rectangle(0, 0, HOJITA.ancho, HOJITA.alto, 0xffffff).setStrokeStyle(BORDE, COLORES.cafe),
      ...HOJITA.renglones.map(([y, ancho]) => add.rectangle(0, y, ancho, HOJITA.grosor, COLORES.cafe, HOJITA.alfa)),
    ]);
    hojita.setScale(VUELO.desde).setDepth(PROFUNDIDAD.vuelo);
    moverEnArco(this.escena, hojita, this.boton, {
      arco: VUELO.arco,
      duracion: VUELO.duracion,
      escala: VUELO.hasta,
      alTerminar: () => {
        hojita.destroy();
        this.marcar(true);
        tweens.add({ targets: this.boton, scale: { from: 1, to: SALTITO.escala }, duration: SALTITO.duracion, yoyo: true, ease: 'Sine.easeOut', onComplete: alTerminar });
      },
    });
  }
}

// El cuaderno abierto: enseña una página cada vez, empezando por la última que se dibujó.
export default class Cuaderno extends Vista {
  //   paginas = las que ya están dibujadas, como están en los datos.
  //   dibujar = función que recibe el nombre de un dibujo y lo pone en la escena, con su esquina en (0, 0).
  //   responde = función que dice si ahora se pueden tocar sus botones.
  constructor(escena, paginas, { dibujar, responde, alCerrar }) {
    const otra = ['acertijos.cuaderno.otra', () => responde() && this.pasarHoja()];
    const cerrar = ['comun.cerrar', () => responde() && alCerrar()];
    super(escena, { medidas: HOJA, profundidad: PROFUNDIDAD.hoja, velo: VELO, botones: [...(paginas.length > 1 ? [otra] : []), cerrar] });
    this.paginas = paginas;
    this.dibujar = dibujar;
    this.abierta = paginas.length - 1; // cuál se está viendo
    const { papel, dibujo } = HOJA;
    const { add } = escena;
    this.titulo = add.text(ANCHO / 2, papel.y + TITULO.y, '', estiloTexto(LETRA.grande, '#5a3418')).setOrigin(0.5);
    this.todo.add(this.titulo);
    for (let i = 0; i < ANILLAS.cuantas; i++) {
      const x = papel.x + (papel.ancho * (i + 0.5)) / ANILLAS.cuantas;
      this.todo.add(add.circle(x, papel.y, ANILLAS.radio, COLORES.papel).setStrokeStyle(BORDE, COLORES.cafe));
    }
    if (paginas.length > 0) {
      this.ensenar();
      return;
    }
    const vacio = add.text(dibujo.ancho / 2, dibujo.alto / 2, t('acertijos.cuaderno.vacio'), {
      ...estiloTexto(LETRA.normal, '#8a6a4a'),
      align: 'center',
      wordWrap: { width: dibujo.ancho - VACIO.margen * 2 },
    });
    this.poner(vacio.setOrigin(0.5));
  }

  // Pone la página que toca, con su título.
  ensenar() {
    const { nombre, dibujo } = this.paginas[this.abierta];
    this.titulo.setText(t(nombre));
    this.contenido.removeAll(true);
    this.poner(this.dibujar(dibujo));
  }

  // Pasa a la página siguiente; después de la última, vuelve a la primera.
  pasarHoja() {
    this.abierta = (this.abierta + 1) % this.paginas.length;
    this.ensenar();
  }
}
