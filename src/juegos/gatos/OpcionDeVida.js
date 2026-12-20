// La opción de vida del nivel 1: cuando quedan pocas vidas, la protagonista
// ofrece algo (galleta, burbuja, ciruela, salvavidas o rehilete) y, si el
// jugador lo toca, recupera una vida. Mientras sigan quedando pocas vidas,
// vuelve a ofrecerlo de vez en cuando.
// Qué ofrece cada una y con qué poses está en esqueletos.js; aquí va la secuencia.
import Phaser from 'phaser';
import { OFERTA_DE_VIDA } from './rondas.js';
import { t } from '../../comun/idioma.js';

export default class OpcionDeVida {
  // escena = el nivel; debe tener marcar(), estrellas(), corazones, jugando y recuperarVida().
  constructor(escena, brazo) {
    this.escena = escena;
    this.brazo = brazo;
    this.ocupada = false; // true mientras dura una oferta (desde que mueve el brazo hasta que lo baja)
    this.proxima = null; // reloj que espera para volver a ofrecer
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
    let imagen;
    if (objeto.aspas) {
      // El rehilete son dos piezas: el palo, y las aspas, que pueden girar solas.
      const palo = this.escena.add.image(0, 0, objeto.aspas.palo);
      const aspas = this.escena.add.image(0, 0, objeto.aspas.imagen);
      const { centro } = objeto.aspas; // el centro de las aspas, en fracción del dibujo
      aspas.setOrigin(centro.x, centro.y).setPosition((centro.x - 0.5) * palo.width, (centro.y - 0.5) * palo.height);
      imagen = this.escena.add.container(0, 0, [palo, aspas]).setSize(palo.width, palo.height).setDepth(3.15);
      imagen.aspas = aspas;
    } else {
      imagen = this.escena.add.image(0, 0, objeto.imagen).setDepth(3.15);
    }
    imagen.escalaNormal = objeto.ancho / imagen.width;
    imagen.setScale(imagen.escalaNormal);
    this.brazo.sostener(imagen);
    return imagen;
  }

  // Manda el brazo a una pose y, si el cuerpo la acompaña con una postura
  // («acompana» en cuerpos.js), el cuerpo va con él. Devuelve lo que tarda el brazo.
  moverA(pose, opciones = {}) {
    const { cuerpo } = this.escena;
    const postura = cuerpo?.datos.acompana?.[pose];
    if (!postura) return this.brazo.irA(pose, opciones);
    cuerpo.irA(postura);
    return this.brazo.irA(pose, { ...opciones, hombro: cuerpo.hombroEn(postura) });
  }

  // Agranda o achica lo que lleva en la mano (1 = su tamaño normal), en ese tiempo.
  cambiarTamano(veces, milisegundos) {
    if (!this.objeto) return;
    this.escena.tweens.killTweensOf(this.objeto); // (por si aún estaba apareciendo: dos animaciones se pelearían)
    this.escena.tweens.add({ targets: this.objeto, scale: this.objeto.escalaNormal * veces, duration: milisegundos, ease: 'Sine.easeInOut' });
  }

  // Pausa (en milisegundos) que se hace al llegar a una pose, antes de seguir.
  pausa(pose) {
    return this.brazo.datos.poses[pose].pausa ?? 0;
  }

  // ---------- El gesto de entrada ----------
  // Al empezar el nivel, la protagonista hace algo con lo suyo («alEmpezar» en
  // esqueletos.js): se come una galleta o sopla su rehilete. Mientras tanto no ofrece nada.
  presentar() {
    const modo = this.brazo.datos.alEmpezar;
    if (!modo) return;
    this.ocupada = true;
    this.despues(700, () => (modo === 'comer' ? this.entrarComiendo() : this.entrarSoplando()));
  }

  finDelGesto() {
    this.ocupada = false;
    this.revisar(); // por si ya se perdieron vidas mientras tanto
  }

  // Saca una galleta del frasco y se la come.
  entrarComiendo() {
    const brazo = this.brazo;
    const espera = brazo.irA('anticipacion') * 0.8 + this.pausa('anticipacion');
    this.despues(espera, () => {
      this.despues(brazo.irA('tomar') + this.pausa('tomar'), () => {
        this.objeto = this.crearObjeto();
        this.objeto.setScale(0.1);
        this.escena.tweens.add({ targets: this.objeto, scale: this.objeto.escalaNormal, duration: 200, ease: 'Back.easeOut' });
        this.comer(() => this.despues(brazo.irA('reposo'), () => this.finDelGesto()));
      });
    });
  }

  // Acerca el rehilete a la cara y sopla: las aspas giran rápido y se van frenando.
  entrarSoplando() {
    const brazo = this.brazo;
    const { cuerpo } = this.escena;
    cuerpo?.irA('soplar');
    this.despues(brazo.irA('soplar', { hombro: cuerpo?.hombroEn('soplar') }) + 150, () => {
      if (!this.objeto) return;
      this.escena.marcar(this.objeto.x + 6, this.objeto.y - 46, t('gatos.sopla')); // encima del rehilete, sin taparle la cara
      const gira = this.objeto.aspas ?? this.objeto;
      this.escena.tweens.add({ targets: gira, angle: gira.angle + 360 * 5, duration: 2300, ease: 'Cubic.easeOut' });
      this.despues(1500, () => {
        cuerpo?.irA('de-pie');
        this.despues(brazo.irA('reposo'), () => this.finDelGesto());
      });
    });
  }

  // La escena avisa cada vez que se pierde una vida: si quedan pocas y no hay
  // una oferta en marcha ni en espera, se ofrece.
  revisar() {
    if (this.ocupada || this.proxima) return;
    if (this.escena.vidas <= OFERTA_DE_VIDA.conVidas) this.ofrecer();
  }

  // La oferta terminó (la tomaron o no). Tras un rato, si aún quedan pocas
  // vidas, se vuelve a ofrecer.
  terminar() {
    this.ocupada = false;
    const espera = Phaser.Math.Between(OFERTA_DE_VIDA.esperaMinima, OFERTA_DE_VIDA.esperaMaxima);
    this.proxima = this.escena.time.delayedCall(espera, () => {
      this.proxima = null;
      if (this.escena.jugando) this.revisar();
    });
  }

  // Baja el brazo y, cuando llega, da la oferta por terminada.
  bajarElBrazo() {
    this.despues(this.moverA('reposo'), () => this.terminar());
  }

  ofrecer() {
    this.ocupada = true;
    const brazo = this.brazo;
    const { poses, objeto, letrero } = brazo.datos;

    // Si ya llevaba el objeto en la mano y se lo tomaron antes, aparece otro.
    if (objeto.enMano && !this.objeto) {
      this.objeto = this.crearObjeto();
      this.objeto.setScale(0.1);
      this.escena.tweens.add({ targets: this.objeto, scale: this.objeto.escalaNormal, duration: 260, ease: 'Back.easeOut' });
    }

    // Cada paso empieza cuando el anterior terminó: los tiempos salen de cuánto
    // tarda el brazo en llegar a cada pose (más la pausa que pida esa pose).
    let cuando = 0;

    // 1. Anticipación: recoge un poco el brazo antes de moverse.
    cuando += this.moverA('anticipacion') * 0.8 + this.pausa('anticipacion');

    // Lo acerca al jugador. Si el cuerpo sabe tomar impulso, antes se recoge un
    // instante hacia el otro lado (la anticipación de todo el cuerpo).
    const acercar = () => {
      const ir = () => {
        const tarda = this.moverA('ofrecer');
        // Si viene hacia quien mira («crece» en esqueletos.js), se ve un poco más grande.
        if (objeto.crece) this.cambiarTamano(objeto.crece, tarda);
        this.despues(tarda + this.pausa('ofrecer'), () => this.esperarRespuesta(objeto, letrero));
      };
      const { cuerpo } = this.escena;
      if (cuerpo?.tiene('impulso')) this.despues(cuerpo.irA('impulso'), ir);
      else ir();
    };

    if (poses.tomar) {
      // 2. Va por el objeto, lo saca y lo acerca al jugador.
      this.despues(cuando, () => {
        const tarda = this.moverA('tomar') + this.pausa('tomar');
        this.despues(tarda, () => {
          this.objeto = this.crearObjeto();
          this.objeto.setScale(0.1);
          this.escena.tweens.add({ targets: this.objeto, scale: this.objeto.escalaNormal, duration: 200, ease: 'Back.easeOut' });
          acercar();
        });
      });
    } else {
      // 2. Ya lo tiene en la mano: solo lo acerca.
      this.despues(cuando, acercar);
    }
  }

  // 3. Lo sostiene meciéndolo; ahora se puede tocar. Si nadie lo toma, se lo come o lo guarda.
  esperarRespuesta(objeto, letrero) {
    this.brazo.vaiven = 1;
    this.objeto.setInteractive({ useHandCursor: true });
    this.objeto.off('pointerdown'); // (por si ya se había ofrecido antes este mismo objeto)
    this.objeto.on('pointerdown', () => this.aceptar());
    this.escena.marcar(this.objeto.x, this.objeto.y - objeto.ancho / 2 - 18, t(letrero));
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
    if (this.escena.cuerpo && this.brazo.datos.objeto.enMano) {
      // Se quedó con la mano vacía: se agacha a recoger otro del suelo.
      this.despues(380, () => this.recogerDelSuelo());
    } else {
      this.bajarElBrazo();
    }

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

    if (this.brazo.datos.siNoLoToman === 'volar' && this.escena.cuerpo) {
      this.seVuela();
      return;
    }

    if (this.brazo.datos.siNoLoToman !== 'comer') {
      if (this.brazo.datos.objeto.enMano) {
        // Ya era suyo: baja el brazo y se queda con él en la mano.
        this.bajarElBrazo();
        return;
      }
      // Lo había sacado para ofrecerlo: lo devuelve a su sitio, con la misma calma
      // con que lo sacó (si la pose «ofrecer» fija cuánto dura).
      const vuelve = this.moverA('tomar', { dura: this.brazo.datos.poses.ofrecer.dura });
      if (this.brazo.datos.objeto.crece) this.cambiarTamano(1, vuelve * 0.8);
      this.despues(vuelve, () => {
        const objeto = this.brazo.soltar();
        this.objeto = null;
        this.escena.tweens.add({ targets: objeto, scale: 0, duration: 200, onComplete: () => objeto.destroy() });
        this.bajarElBrazo();
      });
      return;
    }

    this.comer(() => this.bajarElBrazo());
  }

  // Se lo lleva a la boca, lo muerde y mastica un momento; después hace «alTerminar».
  comer(alTerminar) {
    this.despues(this.brazo.irA('boca'), () => {
      const objeto = this.brazo.soltar();
      this.objeto = null;
      this.escena.marcar(objeto.x, objeto.y - 26, t('gatos.mordisco'));
      this.escena.tweens.add({ targets: objeto, scale: 0, duration: 220, onComplete: () => objeto.destroy() });
      this.escena.boca?.masticar(1300);
      this.despues(340 + this.pausa('boca'), alTerminar);
    });
  }

  // Se le escapa: sale volando con el viento, y ella recoge otro del suelo.
  seVuela() {
    this.despues(this.brazo.irA('soltar'), () => {
      const objeto = this.brazo.soltar();
      this.objeto = null;
      this.escena.marcar(objeto.x, objeto.y - 40, t('gatos.seVolo'));
      // El viento se lo lleva hacia la derecha: sube en curva, girando cada vez más rápido.
      this.escena.tweens.add({ targets: objeto, x: 620, duration: 1500, ease: 'Sine.easeIn' });
      this.escena.tweens.add({ targets: objeto, y: objeto.y - 190, duration: 1500, ease: 'Sine.easeOut' });
      this.escena.tweens.add({
        targets: objeto,
        angle: objeto.angle + 1260,
        scale: objeto.scale * 0.7,
        duration: 1500,
        ease: 'Quad.easeIn',
        onComplete: () => objeto.destroy(),
      });
      this.despues(520, () => this.recogerDelSuelo());
    });
  }

  // Se agacha, toma el rehilete del suelo y se levanta con él en la mano.
  recogerDelSuelo() {
    const { cuerpo } = this.escena;
    const baja = cuerpo.irA('agachada');
    this.brazo.irA('recoger', { hombro: cuerpo.hombroEn('agachada'), dura: baja * 0.9 });
    this.despues(baja + 200, () => {
      cuerpo.arrancarDelSuelo();
      this.objeto = this.crearObjeto();
      this.despues(260, () => {
        const sube = cuerpo.irA('de-pie');
        this.brazo.irA('reposo', { dura: sube });
        this.despues(sube + 160, () => this.terminar());
      });
    });
  }

  cancelarRelojes() {
    this.relojes.forEach((reloj) => reloj.remove());
    this.relojes = [];
  }

  // Al terminar la pantalla, la oferta se retira.
  retirar() {
    this.cancelarRelojes();
    this.proxima?.remove();
    this.proxima = null;
    this.ocupada = true; // ya no se ofrece más en esta partida
    this.escena.boca?.parar();
    this.brazo.vaiven = 0;
    this.brazo.irA('reposo');
    this.escena.cuerpo?.irA('de-pie');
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
