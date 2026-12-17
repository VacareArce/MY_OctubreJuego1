// Un brazo con esqueleto y piel deformable.
//
// Se le dice a qué pose debe ir (brazo.irA('ofrecer')) y él solo mueve la mano
// con un resorte, calcula el codo y dobla el dibujo siguiendo una curva.
// La matemática está en juegos/gatos/esqueleto.js.
import Phaser from 'phaser';
import { crearResorte, avanzarResorte, resolverBrazo, curvaDelBrazo } from './esqueleto.js';

const PUNTOS = 16; // en cuántos tramos se dobla el dibujo del brazo
const ESCALA = 0.5; // las piezas están al doble de tamaño, para verse nítidas
const VER_HUESOS = new URLSearchParams(window.location.search).has('debug');

export default class Brazo {
  constructor(escena, datos) {
    this.escena = escena;
    this.datos = datos;
    this.destino = { ...datos.poses.reposo };
    this.resorte = crearResorte(this.destino.x, this.destino.y);
    this.vaiven = 0; // cuánto se mece la mano mientras sostiene algo
    this.reloj = 0;
    this.giroMano = null;
    this.sostenido = null;

    // Ángulo del antebrazo en reposo: la mano está dibujada para ese ángulo.
    // (El brazo puede estar doblado en el dibujo, así que se calcula con el codo.)
    const { hombro, poses } = datos;
    const enReposo = resolverBrazo(hombro, poses.reposo, datos.largoBrazo, datos.largoAntebrazo, datos.lado);
    this.anguloReposo = Math.atan2(enReposo.mano.y - enReposo.codo.y, enReposo.mano.x - enReposo.codo.x);

    // La «piel»: el dibujo del brazo estirado sobre una tira de puntos (Rope).
    // Solo existe con WebGL; sin él, el brazo se dibuja como una pieza rígida.
    this.flexible = escena.renderer.type === Phaser.WEBGL;
    if (this.flexible) {
      const puntos = Array.from({ length: PUNTOS }, () => new Phaser.Math.Vector2());
      this.piel = escena.add.rope(0, 0, datos.brazo, null, puntos, true).setScale(ESCALA).setDepth(3);
    } else {
      this.piel = escena.add.image(hombro.x, hombro.y, datos.brazo).setOrigin(0, 0.5).setScale(ESCALA).setDepth(3);
    }

    // La mano puede ser una pieza aparte (día 1) o venir dibujada en la punta del brazo.
    this.punta = { x: 0, y: 0 };
    if (datos.mano) {
      const textura = escena.textures.get(datos.mano).getSourceImage();
      this.mano = escena.add
        .image(0, 0, datos.mano)
        .setOrigin(datos.muneca.x / textura.width, datos.muneca.y / textura.height)
        .setScale(ESCALA)
        .setDepth(3.1);
    }

    // La tapa (una manga, por ejemplo) va encima y oculta la unión del hombro.
    if (datos.tapa) {
      this.tapa = escena.add.image(datos.tapa.x, datos.tapa.y, datos.tapa.imagen).setOrigin(0).setScale(ESCALA).setDepth(3.2);
    }

    if (VER_HUESOS) this.guia = escena.add.graphics().setDepth(31);
    this.actualizar(0);
  }

  // Manda la mano a una pose. rigidez más alta = movimiento más rápido.
  irA(pose, rigidez = 120, amortiguacion = 15) {
    this.destino = { ...this.datos.poses[pose] };
    this.resorte.rigidez = rigidez;
    this.resorte.amortiguacion = amortiguacion;
  }

  // Un objeto (la galleta) que viaja en la mano.
  sostener(objeto) {
    this.sostenido = objeto;
  }

  soltar() {
    const objeto = this.sostenido;
    this.sostenido = null;
    return objeto;
  }

  // Hay que llamarlo en cada cuadro, con los milisegundos que pasaron.
  actualizar(delta) {
    const { hombro, largoBrazo, largoAntebrazo, lado } = this.datos;
    this.reloj += delta;

    // 1. La mano persigue su destino con un resorte (más un leve vaivén).
    const destino = {
      x: this.destino.x + Math.sin(this.reloj / 420) * this.vaiven,
      y: this.destino.y + Math.cos(this.reloj / 300) * this.vaiven,
    };
    avanzarResorte(this.resorte, destino, delta / 1000);

    // 2. Con hombro y mano se calcula el codo.
    const { codo, mano } = resolverBrazo(hombro, this.resorte, largoBrazo, largoAntebrazo, lado);

    // 3. El dibujo del brazo se dobla sobre una curva suave.
    if (this.flexible) {
      const curva = curvaDelBrazo(hombro, codo, mano, PUNTOS);
      curva.forEach((punto, i) => this.piel.points[i].set(punto.x / ESCALA, punto.y / ESCALA));
      this.piel.setDirty();
    } else {
      this.piel.setRotation(Math.atan2(mano.y - hombro.y, mano.x - hombro.x));
    }

    // 4. La mano va en la punta y gira con el antebrazo, pero con un pequeño
    //    retraso: llega un instante después, y eso le da soltura.
    const anguloAntebrazo = Math.atan2(mano.y - codo.y, mano.x - codo.x);
    const giro = anguloAntebrazo - this.anguloReposo;
    if (this.giroMano === null) this.giroMano = giro;
    const falta = Phaser.Math.Angle.Wrap(giro - this.giroMano);
    this.giroMano += falta * Math.min(1, (delta / 1000) * 14);
    this.punta = mano;
    this.mano?.setPosition(mano.x, mano.y).setRotation(this.giroMano);

    // 5. Lo que lleve en la mano viaja con ella.
    if (this.sostenido) {
      const palma = this.palma();
      this.sostenido.setPosition(palma.x, palma.y);
      // Si el objeto gira con la mano (el rehilete), sigue su inclinación.
      if (this.datos.objeto.giraConLaMano) this.sostenido.setRotation(this.giroMano);
    }

    if (this.guia) {
      this.guia.clear().lineStyle(2, 0xff00ff);
      this.guia.lineBetween(hombro.x, hombro.y, codo.x, codo.y).lineBetween(codo.x, codo.y, mano.x, mano.y);
      this.guia.fillStyle(0xff00ff).fillCircle(codo.x, codo.y, 3).fillCircle(hombro.x, hombro.y, 3);
      this.guia.lineStyle(1, 0x00ffff).strokeCircle(this.destino.x, this.destino.y, 5);
    }
  }

  // Punto de la palma, donde se sostiene la galleta.
  palma() {
    // agarre = cuánto hacia adelante (a lo largo de la mano) y hacia un lado va el objeto.
    const { adelante, alLado = 0 } = this.datos.objeto.agarre;
    const angulo = this.anguloReposo + this.giroMano;
    return {
      x: this.punta.x + Math.cos(angulo) * adelante - Math.sin(angulo) * alLado,
      y: this.punta.y + Math.sin(angulo) * adelante + Math.cos(angulo) * alLado,
    };
  }

  // ¿Ya llegó (casi) a su destino y está quieta?
  quieta() {
    const lejos = Math.hypot(this.destino.x - this.resorte.x, this.destino.y - this.resorte.y);
    return lejos < 4 && Math.hypot(this.resorte.vx, this.resorte.vy) < 30;
  }
}
