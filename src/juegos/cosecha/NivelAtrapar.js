// Minijuego «La cosecha»: caen cosas y se atrapan moviéndose de lado a lado.
// Esta es la base de sus dos niveles; cada uno solo indica sus dibujos y sus
// reglas (ver NivelCosecha.js y NivelPocion.js).
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, estiloTexto } from '../../comun/config.js';
import { t } from '../../comun/idioma.js';
import { ESCALA_CALCOMANIA } from '../../comun/calcomanias.js';
import { Corazones } from '../../comun/corazones.js';
import { crearRotulo, crearBotonMenu, crearBotonPausa, crearBotonVersiones } from '../../comun/interfaz.js';
import { Carteles, instructivoVisto, mostrarInstructivo, mostrarPausa } from '../../comun/carteles.js';
import { marcarCompletado, guardarNivelAlcanzado } from '../../comun/progreso.js';
import { minijuego } from '../../menu/minijuegos.js';

const VELOCIDAD_JUGADOR = 380;
const ALTURA_GATO = 124;

export default class NivelAtrapar extends Phaser.Scene {
  constructor(clave, opciones) {
    super(clave);
    this.opciones = opciones;
  }

  create() {
    const o = this.opciones;
    this.puntos = 0;
    this.vidas = 3;
    this.terminado = false;

    // Carteles con pausa: mientras hay uno abierto se detienen las caídas y el gato.
    this.time.paused = false;
    this.physics.resume();
    this.tweens.resumeAll();
    this.carteles = new Carteles(this, {
      alAbrir: () => {
        this.physics.pause();
        this.tweens.pauseAll();
      },
      alCerrar: () => {
        this.physics.resume();
        this.tweens.resumeAll();
      },
    });

    // Fondo: la ilustración original con un velo claro para que lo que cae resalte.
    this.add.image(0, 0, o.fondo).setOrigin(0).setDisplaySize(ANCHO, ALTO);
    this.add.rectangle(0, 0, ANCHO, ALTO, COLORES.crema, 0.45).setOrigin(0);

    // El gato pasea por arriba, de un lado a otro.
    this.gato = this.add.image(50, ALTURA_GATO, o.gato).setScale(ESCALA_CALCOMANIA);
    this.tweens.add({
      targets: this.gato,
      x: ANCHO - 50,
      duration: 3600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Jugador: canasta o caldero. Solo la parte de arriba atrapa.
    this.jugador = this.physics.add.image(ANCHO / 2, ALTO - 70, o.jugador).setScale(ESCALA_CALCOMANIA);
    this.jugador.setCollideWorldBounds(true);
    this.jugador.body.setSize(this.jugador.width * 0.75, this.jugador.height * 0.4);
    this.jugador.body.setOffset(this.jugador.width * 0.125, this.jugador.height * 0.1);

    // Grupo con todo lo que cae; al tocar al jugador se llama a atrapar().
    this.objetos = this.physics.add.group();
    this.physics.add.overlap(this.jugador, this.objetos, this.atrapar, null, this);

    // Controles: flechas, teclas A/D, o el dedo / ratón.
    this.flechas = this.input.keyboard.createCursorKeys();
    this.teclas = this.input.keyboard.addKeys('A,D');

    // Marcadores.
    crearBotonMenu(this, 52, 24);
    crearBotonVersiones(this);
    const datosReglas = minijuego(this.scene.key).reglas;
    const reglas = () => mostrarInstructivo(this.carteles, { ...datosReglas, boton: t('comun.seguir') });
    crearBotonPausa(this, 114, 24, () => mostrarPausa(this.carteles, { reglas }));
    this.rotuloPuntos = crearRotulo(this, ANCHO / 2, 24, '');
    this.corazones = new Corazones(this, ANCHO - 10, 24, this.vidas);

    if (o.conReceta) {
      this.objetivo = Phaser.Utils.Array.GetRandom(o.buenos);
      this.rotuloReceta = crearRotulo(this, ANCHO / 2 - 22, 60, t('cosecha.receta'), 18);
      this.iconoReceta = this.add.image(ANCHO / 2 + 68, 60, this.objetivo).setScale(ESCALA_CALCOMANIA * 0.8).setDepth(21);
    }
    this.actualizarMarcadores();

    const ayuda = crearRotulo(this, ANCHO / 2, ALTO / 2, t('cosecha.ayuda'), 22);
    this.tweens.add({ targets: ayuda, alpha: 0, delay: 2500, duration: 600, onComplete: () => ayuda.destroy() });

    this.programarCaida();
    // La primera vez se explican las reglas antes de empezar.
    if (!instructivoVisto(datosReglas.llave)) mostrarInstructivo(this.carteles, datosReglas);
    this.cameras.main.fadeIn(350, 247, 236, 214);
  }

  // Se ejecuta en cada cuadro (unas 60 veces por segundo).
  update() {
    if (this.terminado || this.carteles.abierto) return;

    let direccion = 0;
    if (this.flechas.left.isDown || this.teclas.A.isDown) direccion = -1;
    else if (this.flechas.right.isDown || this.teclas.D.isDown) direccion = 1;
    else if (this.input.activePointer.isDown) {
      const distancia = this.input.activePointer.worldX - this.jugador.x;
      if (Math.abs(distancia) > 8) direccion = Math.sign(distancia);
    }
    this.jugador.setVelocityX(direccion * VELOCIDAD_JUGADOR);

    // Lo que sale por abajo se elimina.
    for (const objeto of this.objetos.getChildren()) {
      if (objeto.y > ALTO + 40) objeto.destroy();
    }
  }

  // Suelta un objeto y programa el siguiente; cada vez caen más seguido.
  programarCaida() {
    const espera = Math.max(380, 950 - this.puntos * 22);
    this.time.delayedCall(espera, () => {
      if (this.terminado) return;
      this.soltar();
      this.programarCaida();
    });
  }

  soltar() {
    const o = this.opciones;
    let clave;
    let x = Phaser.Math.Between(30, ANCHO - 30);

    if (o.conReceta) {
      // Con receta: casi la mitad de las veces cae justo lo que se pide.
      clave = Math.random() < 0.45 ? this.objetivo : Phaser.Utils.Array.GetRandom(o.buenos);
    } else if (Math.random() < 0.3) {
      // Sin receta: a veces el gato tumba algo que no hay que atrapar.
      clave = Phaser.Utils.Array.GetRandom(o.malos);
      x = this.gato.x;
      this.tweens.add({ targets: this.gato, y: ALTURA_GATO - 12, duration: 110, yoyo: true });
    } else {
      clave = Phaser.Utils.Array.GetRandom(o.buenos);
    }

    const objeto = this.objetos.create(x, ALTURA_GATO + 30, clave).setScale(ESCALA_CALCOMANIA);
    objeto.setVelocityY(150 + this.puntos * 5);
    objeto.setAngularVelocity(Phaser.Math.Between(-120, 120));
  }

  atrapar(jugador, objeto) {
    if (this.terminado) return;
    const o = this.opciones;
    const clave = objeto.texture.key;
    const esBueno = o.conReceta ? clave === this.objetivo : o.buenos.includes(clave);
    const x = objeto.x;
    objeto.destroy();

    if (esBueno) {
      this.puntos += 1;
      this.avisar(x, '+1', '#7fa67a');
      // Pequeño rebote del jugador.
      this.tweens.add({
        targets: jugador,
        scaleY: ESCALA_CALCOMANIA * 0.82,
        duration: 80,
        yoyo: true,
      });
      if (o.conReceta && this.puntos % 4 === 0) this.cambiarReceta();
      if (this.puntos >= o.meta) this.terminar(true);
    } else {
      this.vidas -= 1;
      this.avisar(x, t('cosecha.ups'), '#d9737f');
      this.cameras.main.shake(160, 0.008);
      if (this.vidas <= 0) this.terminar(false);
    }
    this.actualizarMarcadores();
  }

  cambiarReceta() {
    const otros = this.opciones.buenos.filter((clave) => clave !== this.objetivo);
    this.objetivo = Phaser.Utils.Array.GetRandom(otros);
    this.iconoReceta.setTexture(this.objetivo);
    this.tweens.add({ targets: this.iconoReceta, scale: ESCALA_CALCOMANIA * 1.3, duration: 180, yoyo: true });
  }

  avisar(x, texto, color) {
    const aviso = this.add.text(x, this.jugador.y - 50, texto, estiloTexto(28, color)).setOrigin(0.5).setDepth(20);
    aviso.setStroke('#fff8e7', 6);
    this.tweens.add({ targets: aviso, y: aviso.y - 40, alpha: 0, duration: 700, onComplete: () => aviso.destroy() });
  }

  actualizarMarcadores() {
    const o = this.opciones;
    this.rotuloPuntos.cambiarTexto(t('cosecha.marcador', { nombre: t(o.nombreMeta), n: this.puntos, meta: o.meta }));
    this.corazones.mostrar(Math.max(0, this.vidas));
  }

  terminar(gano) {
    const o = this.opciones;
    this.terminado = true;
    this.jugador.setVelocityX(0);
    this.objetos.clear(true, true);
    if (gano) {
      marcarCompletado(o.numero);
      // Al ganar un nivel se abre el siguiente en la portada.
      if (o.siguiente) guardarNivelAlcanzado(minijuego(this.scene.key).clave, o.nivel + 1);
    }

    this.time.delayedCall(700, () => {
      this.scene.start('FinNivel', {
        gano,
        titulo: gano ? t(o.textoGanar) : t('cosecha.perder.titulo'),
        mensaje: gano ? t(o.mensajeGanar) : t('cosecha.perder.mensaje'),
        repetir: this.scene.key,
        siguiente: o.siguiente,
      });
    });
  }
}
