// La boca de la protagonista cuando mastica.
//
// Igual que las caras de los gatos: se tapa la boca del dibujo con el color de
// la piel y se pinta encima otra forma. Alternando unas pocas formas parece
// que mastica. Mientras no come, no se dibuja nada y se ve la boca original.

import { ANCHO } from '../../comun/config.js';

const CUADROS_POR_SEGUNDO = 7;

export default class Boca {
  // datos = { x, y, ancho } de la boca en la ilustración (píxeles del juego);
  // fondo = clave de la imagen de donde se toman los colores.
  constructor(escena, datos, fondo) {
    this.escena = escena;
    this.datos = datos;
    this.dibujo = escena.add.graphics().setDepth(3.3).setVisible(false);
    this.reloj = null;

    // Colores tomados del propio dibujo: la piel de al lado y el tono de los labios.
    const escala = escena.textures.get(fondo).getSourceImage().width / ANCHO; // la ilustración mide el doble que el juego
    const color = (x, y) => escena.textures.getPixel(Math.round(x * escala), Math.round(y * escala), fondo).color;
    this.piel = color(datos.x, datos.y + datos.ancho * 0.8);
    this.labios = color(datos.x, datos.y);
  }

  // Mastica durante unos milisegundos y luego vuelve a la boca del dibujo.
  masticar(milisegundos) {
    this.parar();
    let cuadro = 0;
    this.dibujo.setVisible(true);
    this.pintar(cuadro);
    this.reloj = this.escena.time.addEvent({
      delay: 1000 / CUADROS_POR_SEGUNDO,
      repeat: Math.floor((milisegundos / 1000) * CUADROS_POR_SEGUNDO),
      callback: () => {
        cuadro += 1;
        this.pintar(cuadro);
        if (this.reloj.getRepeatCount() === 0) this.parar();
      },
    });
  }

  parar() {
    this.reloj?.remove();
    this.reloj = null;
    this.dibujo.clear().setVisible(false);
  }

  // Cuatro formas que se repiten: abierta, cerrada a un lado, entreabierta, cerrada al otro.
  pintar(cuadro) {
    const { x, y, ancho } = this.datos;
    const g = this.dibujo;
    g.clear();

    // Tapa la boca original.
    g.fillStyle(this.piel).fillEllipse(x, y, ancho * 1.5, ancho * 0.8);

    const forma = cuadro % 4;
    if (forma === 0) {
      // Abierta.
      g.fillStyle(this.labios).fillEllipse(x, y + 1, ancho * 0.7, ancho * 0.6);
    } else if (forma === 2) {
      // Entreabierta.
      g.fillStyle(this.labios).fillEllipse(x, y + 0.5, ancho * 0.8, ancho * 0.32);
    } else {
      // Cerrada, corrida hacia un lado: es lo que da el gesto de masticar.
      const lado = forma === 1 ? -1 : 1;
      g.lineStyle(2.2, this.labios);
      g.beginPath();
      g.moveTo(x - ancho * 0.45 + lado * 1.5, y + lado * 0.8);
      g.lineTo(x + lado * 1.5, y - 0.8);
      g.lineTo(x + ancho * 0.45 + lado * 1.5, y - lado * 0.8);
      g.strokePath();
      // Mejilla abultada del lado hacia donde mastica.
      g.fillStyle(this.piel).fillCircle(x + lado * ancho * 0.95, y + 1, ancho * 0.22);
    }
  }
}
