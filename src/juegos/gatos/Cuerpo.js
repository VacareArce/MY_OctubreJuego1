// El cuerpo articulado de la protagonista: una marioneta hecha con recortes
// de su ilustración (tronco, cadera, piernas y el brazo que cuelga).
// De pie queda exactamente como en el dibujo; puede agacharse y levantarse.
// Los datos (piezas, articulaciones y posturas) están en cuerpos.js.
import Phaser from 'phaser';
import { resolverBrazo, curvaDelBrazo, girar, minimoTiron } from './esqueleto.js';

const ESCALA = 0.5; // las piezas están recortadas al tamaño del dibujo original
const PUNTOS = 16; // puntos de la tira de cada pierna

// Qué parte del movimiento espera el tronco antes de inclinarse: la cadera
// arranca primero y el tronco la sigue, como hace una persona.
const RETRASO_TRONCO = 0.16;

export default class Cuerpo {
  // Solo funciona con WebGL (las piernas son tiras flexibles).
  static sePuede(escena) {
    return escena.renderer.type === Phaser.WEBGL;
  }

  // brazo = el Brazo de la protagonista: su hombro seguirá al tronco.
  constructor(escena, datos, brazo) {
    this.escena = escena;
    this.datos = datos;
    this.brazo = brazo;

    // Cada número de la postura avanza por su cuenta hacia su meta.
    this.partes = {
      baja: this.crearParte(),
      avanza: this.crearParte(),
      inclina: this.crearParte(),
    };

    // Las piezas, de atrás hacia adelante.
    this.piernas = datos.piernas.map((pierna, i) => {
      const puntos = Array.from({ length: PUNTOS }, () => new Phaser.Math.Vector2());
      return escena.add.rope(0, 0, pierna.imagen, null, puntos, true).setScale(ESCALA).setDepth(2.6 + i * 0.02);
    });
    this.cadera = this.crearPieza(datos.cadera, datos.cintura, 2.7);
    this.brazoIzq = this.crearPieza(datos.brazoIzq, datos.brazoIzq.hombro, 2.75);
    this.tronco = this.crearPieza(datos.tronco, datos.cintura, 2.8);

    // El rehilete clavado en el suelo, que puede recoger.
    const { suelo } = datos;
    this.suelo = escena.add.image(suelo.x, suelo.y, suelo.imagen).setOrigin(0).setScale(ESCALA).setDepth(2.5);
    // (Se ancla por la base del palo, para que «brote» desde el suelo.)
    this.suelo.setOrigin(0.56, 0.97).setPosition(suelo.x + this.suelo.displayWidth * 0.56, suelo.y + this.suelo.displayHeight * 0.97);

    this.actualizar(0);
  }

  crearParte() {
    return { desde: 0, hasta: 0, avance: 1, duracion: 1, espera: 0, valor: 0 };
  }

  // Una pieza rígida que gira alrededor de «pivote».
  crearPieza({ imagen, x, y }, pivote, profundidad) {
    const pieza = this.escena.add.image(0, 0, imagen).setScale(ESCALA).setDepth(profundidad);
    pieza.setOrigin((pivote.x - x) / pieza.displayWidth, (pivote.y - y) / pieza.displayHeight);
    return pieza.setPosition(pivote.x, pivote.y);
  }

  // Manda el cuerpo a una postura. Devuelve los milisegundos que tarda.
  irA(nombre, { dura } = {}) {
    const postura = this.datos.posturas[nombre];
    const duracion = dura ?? postura.dura;
    for (const [clave, parte] of Object.entries(this.partes)) {
      const retraso = clave === 'inclina' ? RETRASO_TRONCO : 0;
      parte.desde = parte.valor;
      parte.hasta = postura[clave];
      parte.espera = duracion * retraso;
      parte.duracion = duracion * (1 - retraso);
      parte.avance = 0;
    }
    return duracion;
  }

  // Dónde quedan la cintura y el giro del tronco con unos números de postura.
  colocar({ baja, avanza, inclina }) {
    const { cintura } = this.datos;
    return {
      corrido: { x: avanza, y: baja },
      giro: Phaser.Math.DegToRad(inclina),
      cintura: { x: cintura.x + avanza, y: cintura.y + baja },
    };
  }

  // Dónde estará el hombro del brazo cuando el cuerpo llegue a una postura
  // (el brazo lo necesita para saber cómo alcanzar algo desde ahí).
  hombroEn(nombre) {
    const { corrido, giro } = this.colocar(this.datos.posturas[nombre]);
    const girado = girar(this.brazo.datos.hombro, this.datos.cintura, giro);
    return { x: girado.x + corrido.x, y: girado.y + corrido.y };
  }

  // Se lleva el rehilete del suelo; al rato brota otro en el mismo sitio.
  arrancarDelSuelo() {
    const escala = this.suelo.scale;
    this.escena.tweens.add({ targets: this.suelo, scale: 0, duration: 120 });
    this.escena.time.delayedCall(this.datos.suelo.brota, () => {
      this.escena.tweens.add({ targets: this.suelo, scale: { from: 0, to: escala }, duration: 420, ease: 'Back.easeOut' });
    });
  }

  quieto() {
    return Object.values(this.partes).every((parte) => parte.avance >= 1);
  }

  // Hay que llamarlo en cada cuadro, con los milisegundos que pasaron.
  actualizar(delta) {
    for (const parte of Object.values(this.partes)) {
      if (parte.espera > 0) parte.espera -= delta;
      else if (parte.avance < 1) parte.avance = Math.min(1, parte.avance + delta / parte.duracion);
      parte.valor = parte.desde + (parte.hasta - parte.desde) * minimoTiron(parte.avance);
    }
    const { baja, avanza, inclina } = this.partes;
    const { corrido, giro, cintura } = this.colocar({ baja: baja.valor, avanza: avanza.valor, inclina: inclina.valor });
    const base = this.datos.cintura;

    // Tronco y cadera: la cadera gira solo un poco, para no despegarse de las piernas.
    this.tronco.setPosition(cintura.x, cintura.y).setRotation(giro);
    this.cadera.setPosition(cintura.x, cintura.y).setRotation(giro * 0.25);

    // Piernas: la cadera baja, el pie no se mueve y la rodilla sale sola.
    this.datos.piernas.forEach((pierna, i) => {
      const arriba = girar(pierna.cadera, base, giro * 0.25);
      arriba.x += corrido.x;
      arriba.y += corrido.y;
      const { codo: rodilla, mano: pie } = resolverBrazo(arriba, pierna.pie, pierna.largoMuslo, pierna.largoPierna, pierna.lado);
      const curva = curvaDelBrazo(arriba, rodilla, pie, PUNTOS);
      curva.forEach((punto, j) => this.piernas[i].points[j].set(punto.x / ESCALA, punto.y / ESCALA));
      this.piernas[i].setDirty();
    });

    // El brazo que cuelga: va con su hombro, pero sigue colgando casi vertical.
    const hombroIzq = girar(this.datos.brazoIzq.hombro, base, giro);
    this.brazoIzq.setPosition(hombroIzq.x + corrido.x, hombroIzq.y + corrido.y).setRotation(giro * 0.15);

    // El brazo que ofrece: su hombro va pegado al tronco.
    const hombro = girar(this.brazo.datos.hombro, base, giro);
    this.brazo.seguirTronco(
      { x: hombro.x + corrido.x - this.brazo.datos.hombro.x, y: hombro.y + corrido.y - this.brazo.datos.hombro.y, pivote: corrido },
      base,
      giro
    );
  }
}
