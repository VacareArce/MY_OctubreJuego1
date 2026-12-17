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

  // Pausa (en milisegundos) que se hace al llegar a una pose, antes de seguir.
  pausa(pose) {
    return this.brazo.datos.poses[pose].pausa ?? 0;
  }

  ofrecer() {
    this.ofrecida = true;
    const brazo = this.brazo;
    const { poses, objeto, letrero } = brazo.datos;

    // Cada paso empieza cuando el anterior terminó: los tiempos salen de cuánto
    // tarda el brazo en llegar a cada pose (más la pausa que pida esa pose).
    let cuando = 0;

    // 1. Anticipación: recoge un poco el brazo antes de moverse.
    cuando += brazo.irA('anticipacion') * 0.8 + this.pausa('anticipacion');

    if (poses.tomar) {
      // 2. Va por el objeto, lo saca y lo acerca al jugador.
      this.despues(cuando, () => {
        const tarda = brazo.irA('tomar') + this.pausa('tomar');
        this.despues(tarda, () => {
          this.objeto = this.crearObjeto();
          this.objeto.setScale(0.1);
          this.escena.tweens.add({ targets: this.objeto, scale: this.objeto.escalaNormal, duration: 200, ease: 'Back.easeOut' });
          this.despues(brazo.irA('ofrecer') + this.pausa('ofrecer'), () => this.esperarRespuesta(objeto, letrero));
        });
      });
    } else {
      // 2. Ya lo tiene en la mano: solo lo acerca.
      this.despues(cuando, () => {
        this.despues(brazo.irA('ofrecer') + this.pausa('ofrecer'), () => this.esperarRespuesta(objeto, letrero));
      });
    }
  }

  // 3. Lo sostiene meciéndolo; ahora se puede tocar. Si nadie lo toma, se lo come o lo guarda.
  esperarRespuesta(objeto, letrero) {
    this.brazo.vaiven = 1;
    this.objeto.setInteractive({ useHandCursor: true });
    this.objeto.on('pointerdown', () => this.aceptar());
    this.escena.marcar(this.objeto.x, this.objeto.y - objeto.ancho / 2 - 18, letrero);
    this.despues(4100, () => this.nadieLoTomo());
  }

  // El jugador lo tocó: vuela a los corazones y devuelve una vida.
  aceptar() {
    if (!this.objeto || !this.escena.jugando) return;
    this.cancelarRelojes();
    const objeto = this.brazo.soltar();
    this.objeto = null;
    objeto.disableInteractive();
    this.brazo.vaiven = 0;
    this.brazo.irA('reposo');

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
        this.brazo.irA('reposo');
        return;
      }
      // Lo había sacado para ofrecerlo: lo devuelve a su sitio.
      this.despues(this.brazo.irA('tomar'), () => {
        const objeto = this.brazo.soltar();
        this.objeto = null;
        this.escena.tweens.add({ targets: objeto, scale: 0, duration: 200, onComplete: () => objeto.destroy() });
        this.brazo.irA('reposo');
      });
      return;
    }

    // Se lo lleva a la boca, lo muerde y mastica un momento antes de bajar el brazo.
    this.despues(this.brazo.irA('boca'), () => {
      const objeto = this.brazo.soltar();
      this.objeto = null;
      this.escena.marcar(objeto.x, objeto.y - 26, '¡ñam!');
      this.escena.tweens.add({ targets: objeto, scale: 0, duration: 220, onComplete: () => objeto.destroy() });
      this.escena.boca?.masticar(1300);
      this.despues(340 + this.pausa('boca'), () => this.brazo.irA('reposo'));
    });
  }

  cancelarRelojes() {
    this.relojes.forEach((reloj) => reloj.remove());
    this.relojes = [];
  }

  // Al terminar la pantalla, la oferta se retira.
  retirar() {
    this.cancelarRelojes();
    this.escena.boca?.parar();
    this.brazo.vaiven = 0;
    this.brazo.irA('reposo');
    if (!this.objeto) return;
    this.objeto.disableInteractive();
    // Lo que ya llevaba en la mano se queda ahí; lo que sacó para ofrecer desaparece.
    if (!this.brazo.datos.objeto.enMano) {
      this.brazo.soltar();
      this.escena.tweens.killTweensOf(this.objeto);
      this.objeto.destroy();
      this.objeto = null;
    }
  }
}
