// La opción de vida del nivel 1: cuando quedan pocas vidas, la protagonista
// ofrece algo (galleta, burbuja, ciruela, salvavidas o rehilete) y, si el
// jugador lo toca, recupera una vida.
// Qué ofrece cada una y con qué poses está en esqueletos.js; aquí va la secuencia.

export default class OpcionDeVida {
  // escena = el nivel; debe tener marcar(), estrellas(), corazones, jugando y recuperarVida().
  constructor(escena, brazo) {
    this.escena = escena;
    this.brazo = brazo;
    this.ofrecida = false; // solo se ofrece una vez por pantalla
    this.relojes = [];
    // Algunas ya llevan en la mano lo que van a ofrecer (la burbuja, el rehilete).
    this.objeto = brazo.datos.objeto.enMano ? this.crearObjeto() : null;
  }

  // ---------- La opción de vida ----------
  // Lo que ofrece la protagonista de cada pantalla (galleta, burbuja, ciruela…)
  // está descrito en juegos/gatos/esqueletos.js; aquí solo se sigue la secuencia.

  // Programa un paso de la secuencia y lo recuerda, para poder cancelarlo.
  despues(milisegundos, accion) {
    this.relojes.push(this.escena.time.delayedCall(milisegundos, accion));
  }

  // Crea el objeto que se ofrece y lo pone en la mano.
  crearObjeto() {
    const { objeto } = this.brazo.datos;
    const imagen = this.escena.add.image(0, 0, objeto.imagen).setDepth(3.15);
    imagen.escalaNormal = objeto.ancho / imagen.width;
    imagen.setScale(imagen.escalaNormal);
    this.brazo.sostener(imagen);
    return imagen;
  }

  ofrecer() {
    this.ofrecida = true;
    const brazo = this.brazo;
    const { poses, objeto, letrero } = brazo.datos;

    // 1. Anticipación: recoge un poco el brazo antes de moverse.
    brazo.irA('anticipacion', 160, 18);

    let listo = 900; // cuándo se puede tocar
    if (poses.tomar) {
      // 2. Va por el objeto, lo saca y lo acerca al jugador.
      this.despues(170, () => brazo.irA('tomar', 95, 15));
      this.despues(820, () => {
        this.objeto = this.crearObjeto();
        this.objeto.setScale(0.1);
        this.escena.tweens.add({ targets: this.objeto, scale: this.objeto.escalaNormal, duration: 200, ease: 'Back.easeOut' });
        brazo.irA('ofrecer', 70, 11);
      });
      listo = 1500;
    } else {
      // 2. Ya lo tiene en la mano: solo lo acerca.
      this.despues(170, () => brazo.irA('ofrecer', 70, 11));
    }

    // 3. Lo sostiene meciéndolo; ahora se puede tocar.
    this.despues(listo, () => {
      brazo.vaiven = 3;
      this.objeto.setInteractive({ useHandCursor: true });
      this.objeto.once('pointerdown', () => this.aceptar());
      this.escena.marcar(this.objeto.x, this.objeto.y - objeto.ancho / 2 - 18, letrero);
    });
    // 4. Si nadie lo toma, se lo come o lo guarda.
    this.despues(listo + 4100, () => this.nadieLoTomo());
  }

  // El jugador lo tocó: vuela a los corazones y devuelve una vida.
  aceptar() {
    if (!this.objeto || !this.escena.jugando) return;
    this.cancelarRelojes();
    const objeto = this.brazo.soltar();
    this.objeto = null;
    objeto.disableInteractive();
    this.brazo.vaiven = 0;
    this.brazo.irA('reposo', 60, 11);

    // La vida se suma ya; el vuelo es solo el adorno.
    this.escena.recuperarVida();

    this.escena.tweens.add({
      targets: objeto,
      x: this.escena.corazones.x - 40,
      y: this.escena.corazones.y,
      scale: objeto.scale * 0.6,
      angle: objeto.angle + 360,
      duration: 480,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.escena.estrellas(objeto.x, objeto.y);
        objeto.destroy();
      },
    });
  }

  nadieLoTomo() {
    if (!this.objeto) return;
    this.objeto.disableInteractive();
    this.brazo.vaiven = 0;

    if (this.brazo.datos.siNoLoToman !== 'comer') {
      if (this.brazo.datos.objeto.enMano) {
        // Ya era suyo: baja el brazo y se queda con él en la mano.
        this.brazo.irA('reposo', 60, 11);
        return;
      }
      // Lo había sacado para ofrecerlo: lo devuelve a su sitio.
      this.brazo.irA('tomar', 70, 12);
      this.despues(480, () => {
        const objeto = this.brazo.soltar();
        this.objeto = null;
        this.escena.tweens.add({ targets: objeto, scale: 0, duration: 200, onComplete: () => objeto.destroy() });
        this.brazo.irA('reposo', 60, 11);
      });
      return;
    }
    // Se lo lleva a la boca.
    this.brazo.irA('boca', 80, 13);
    this.despues(520, () => {
      const objeto = this.brazo.soltar();
      this.objeto = null;
      this.escena.marcar(objeto.x, objeto.y - 26, '¡ñam!');
      this.escena.tweens.add({ targets: objeto, scale: 0, duration: 220, onComplete: () => objeto.destroy() });
      this.brazo.irA('reposo', 60, 11);
    });
  }

  cancelarRelojes() {
    this.relojes.forEach((reloj) => reloj.remove());
    this.relojes = [];
  }

  // Al terminar la pantalla, la oferta se retira.
  retirar() {
    this.cancelarRelojes();
    this.brazo.vaiven = 0;
    this.brazo.irA('reposo', 60, 11);
    if (!this.objeto) return;
    this.objeto.disableInteractive();
    // Lo que ya llevaba en la mano se queda ahí; lo que sacó para ofrecer desaparece.
    if (!this.brazo.datos.objeto.enMano) {
      this.brazo.soltar();
      this.objeto.destroy();
      this.objeto = null;
    }
  }
}
