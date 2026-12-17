// Nivel 1 · ¿Dónde están los gatos? (versión animada)
//
// 1. Calentamiento: los dos gatos están quietos en la ilustración; hay que tocarlos.
// 2. «¡Se escaparon!»: el escenario cambia a la copia sin gatos.
// 3. Rondas: los gatos se asoman por los escondites. Si los tocas, se sorprenden;
//    si se te escapan, se burlan. Cada ronda es más rápida (ver datos/rondas.js).
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, ESCALA_ILUSTRACION, estiloTexto } from '../config.js';
import { GATOS_ESCONDIDOS } from '../datos/gatosEscondidos.js';
import { ESCONDITES } from '../datos/escondites.js';
import { RONDAS, SENUELOS } from '../datos/rondas.js';
import { crearBoton, crearRotulo, crearBotonMenu, crearBotonVersiones } from '../utilidades/interfaz.js';
import { marcarCompletado } from '../utilidades/progreso.js';

const DIA = 'dia-01';
const LLAVE_INSTRUCTIVO = 'dias-de-gatos.atrapa.instructivo';
const VER_VENTANAS = new URLSearchParams(window.location.search).has('debug');

export default class NivelAtrapaGatos extends Phaser.Scene {
  constructor() {
    super('NivelAtrapaGatos');
  }

  create() {
    this.time.paused = false; // por si se salió con un cartel abierto
    this.capa = [];
    this.activos = []; // lo que está asomado ahora mismo
    this.pendientes = []; // relojes de las próximas apariciones
    this.jugando = false;

    this.fondo = this.add.image(0, 0, DIA).setOrigin(0).setDisplaySize(ANCHO, ALTO);
    this.fondo.setInteractive();
    this.fondo.on('pointerdown', (puntero) => this.marcar(puntero.worldX, puntero.worldY, '?'));

    crearBotonMenu(this, 52, 24);
    crearBotonVersiones(this);
    this.rotulo = crearRotulo(this, ANCHO / 2, 24, '');
    this.corazones = this.add.text(ANCHO - 12, 24, '', estiloTexto(24, '#d9737f')).setOrigin(1, 0.5).setDepth(20);
    this.corazones.setStroke('#fff8e7', 5);

    const ayuda = crearRotulo(this, ANCHO - 30, ALTO - 24, ' ? ', 22);
    ayuda.list[0].setInteractive({ useHandCursor: true });
    ayuda.list[0].on('pointerdown', () => this.mostrarInstructivo());

    this.crearVentanas();
    this.empezarCalentamiento();

    this.cameras.main.fadeIn(350, 247, 236, 214);
    if (!this.instructivoVisto()) this.mostrarInstructivo();
  }

  // ---------- 1. Calentamiento: gatos quietos ----------

  empezarCalentamiento() {
    const gatos = GATOS_ESCONDIDOS.find((dia) => dia.clave === DIA).gatos;
    this.encontrados = 0;
    this.adornos = [];
    this.rotulo.cambiarTexto(`Encuentra a los gatos · 0/${gatos.length}`);

    for (const gato of gatos) {
      const x = gato.x * ESCALA_ILUSTRACION;
      const y = gato.y * ESCALA_ILUSTRACION;
      const r = gato.r * ESCALA_ILUSTRACION;

      const zona = this.add.circle(x, y, r, 0xffffff, VER_VENTANAS ? 0.3 : 0);
      zona.setInteractive(new Phaser.Geom.Circle(r, r, r), Phaser.Geom.Circle.Contains);
      zona.once('pointerdown', () => {
        zona.disableInteractive();
        this.encontrados += 1;
        this.rotulo.cambiarTexto(`Encuentra a los gatos · ${this.encontrados}/${gatos.length}`);

        const aro = this.add.circle(x, y, r).setStrokeStyle(5, 0xfff8e7).setScale(0.3);
        this.tweens.add({ targets: aro, scale: 1, duration: 350, ease: 'Back.easeOut' });
        this.marcar(x, y - r, '¡miau!');
        this.adornos.push(aro);

        if (this.encontrados === gatos.length) this.time.delayedCall(900, () => this.seEscaparon());
      });
      this.adornos.push(zona);
    }
  }

  // ---------- 2. Los gatos se escapan ----------

  seEscaparon() {
    this.adornos.forEach((adorno) => adorno.destroy());
    this.cameras.main.flash(300, 255, 248, 231);
    this.fondo.setTexture(`${DIA}-sin-gatos`).setDisplaySize(ANCHO, ALTO);
    this.anunciar('¡Se escaparon!', 'Atrápalos cuando se asomen', () => this.empezarRonda(0));
  }

  // ---------- 3. Rondas ----------

  empezarRonda(numero) {
    this.numeroRonda = numero;
    this.ronda = RONDAS[numero];
    this.atrapados = 0;
    this.vidas = this.ronda.fallos;
    this.actualizarMarcador();

    this.anunciar(`Ronda ${numero + 1} de ${RONDAS.length}`, `Atrapa ${this.ronda.meta} gatos`, () => {
      this.jugando = true;
      this.rellenar();
    });
  }

  actualizarMarcador() {
    this.rotulo.cambiarTexto(`Ronda ${this.numeroRonda + 1} · Gatos ${this.atrapados}/${this.ronda.meta}`);
    this.corazones.setText('♥'.repeat(Math.max(0, this.vidas)));
  }

  // Programa apariciones hasta tener tantas como permite la ronda.
  rellenar() {
    if (!this.jugando) return;
    while (this.activos.length + this.pendientes.length < this.ronda.aLaVez) {
      const [minima, maxima] = this.ronda.pausa;
      const reloj = this.time.delayedCall(Phaser.Math.Between(minima, maxima), () => {
        this.pendientes = this.pendientes.filter((otro) => otro !== reloj);
        this.aparecer();
      });
      this.pendientes.push(reloj);
    }
  }

  aparecer() {
    if (!this.jugando) return;

    // Un escondite libre entre los que usa la ronda.
    const libres = ESCONDITES[DIA].slice(0, this.ronda.escondites).filter(
      (escondite) => !this.activos.some((activo) => activo.escondite === escondite)
    );
    if (libres.length === 0) return;
    const escondite = Phaser.Utils.Array.GetRandom(libres);

    // ¿Qué sale? Un señuelo, un amague (solo orejas) o un gato de verdad.
    const suerte = Math.random();
    let tipo = 'gato';
    if (suerte < this.ronda.senuelo) tipo = 'senuelo';
    else if (suerte < this.ronda.senuelo + this.ronda.amague) tipo = 'amague';

    const textura = tipo === 'senuelo' ? Phaser.Utils.Array.GetRandom(SENUELOS) : escondite.gato;
    const sprite = this.add.image(0, 0, textura).setDepth(5);
    const ancho = tipo === 'senuelo' ? 64 : escondite.ancho;
    sprite.setScale(ancho / sprite.width);
    sprite.setMask(this.ventanas[escondite.clave]);
    if (escondite.tipo === 'izquierda') sprite.setAngle(-22);

    const activo = { escondite, tipo, sprite, textura, atendido: false };
    this.activos.push(activo);
    this.colocar(activo, 0);

    // Primero asoma solo las orejas: es la pista.
    this.mover(activo, 0.28, 180, 'Sine.easeOut', () => {
      this.time.delayedCall(220, () => {
        if (activo.atendido) return;
        if (tipo === 'amague') {
          this.mover(activo, 0, 200, 'Sine.easeIn', () => this.retirar(activo));
          return;
        }
        // Sale del todo, con un pequeño rebote.
        this.mover(activo, 1, 220, 'Back.easeOut', () => this.asomado(activo));
      });
    });
  }

  // Ya está asomado: se puede tocar hasta que se acabe el tiempo.
  asomado(activo) {
    if (activo.atendido) return;
    const { sprite } = activo;
    sprite.setInteractive({ useHandCursor: true });
    sprite.once('pointerdown', () => this.tocar(activo));

    // Se aplasta un poquito al frenar.
    const escala = sprite.scaleY;
    this.tweens.add({ targets: sprite, scaleY: escala * 0.92, duration: 90, yoyo: true });

    activo.reloj = this.time.delayedCall(this.ronda.asomado, () => this.escapar(activo));
  }

  tocar(activo) {
    if (activo.atendido || !this.jugando) return;
    activo.atendido = true;
    activo.reloj?.remove();
    const { sprite } = activo;
    sprite.disableInteractive();

    if (activo.tipo === 'senuelo') {
      // No era un gato: cuenta como fallo.
      this.marcar(sprite.x, sprite.y - 46, '¡eso no es un gato!');
      this.cameras.main.shake(140, 0.006);
      this.mover(activo, 0, 220, 'Sine.easeIn', () => this.retirar(activo));
      this.fallar();
      return;
    }

    // ¡Atrapado! Cara de sorpresa, saltito, estrellas y se esconde rápido.
    sprite.setTexture(`${activo.textura}-sorpresa`);
    this.marcar(sprite.x, sprite.y - 60, '¡miau!');
    this.estrellas(sprite.x, sprite.y - 20);
    this.tweens.add({
      targets: sprite,
      y: sprite.y - 14,
      duration: 110,
      yoyo: true,
      onComplete: () =>
        this.time.delayedCall(260, () => this.mover(activo, 0, 150, 'Sine.easeIn', () => this.retirar(activo))),
    });

    this.atrapados += 1;
    this.actualizarMarcador();
    if (this.atrapados >= this.ronda.meta) this.rondaSuperada();
  }

  // Se acabó el tiempo y nadie lo tocó.
  escapar(activo) {
    if (activo.atendido || !this.jugando) return;
    activo.atendido = true;
    const { sprite } = activo;
    sprite.disableInteractive();

    if (activo.tipo === 'senuelo') {
      // Un señuelo que se va solo no cuenta.
      this.mover(activo, 0, 260, 'Sine.easeIn', () => this.retirar(activo));
      return;
    }

    // Burla: saca la lengua, se menea y baja despacio.
    sprite.setTexture(`${activo.textura}-burla`);
    this.marcar(sprite.x, sprite.y - 60, '¡ñaña!');
    const angulo = sprite.angle;
    this.tweens.add({
      targets: sprite,
      angle: { from: angulo - 9, to: angulo + 9 },
      duration: 130,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        sprite.setAngle(angulo);
        this.mover(activo, 0, 420, 'Sine.easeIn', () => this.retirar(activo));
      },
    });
    this.fallar();
  }

  fallar() {
    this.vidas -= 1;
    this.actualizarMarcador();
    if (this.vidas <= 0) this.perder();
  }

  retirar(activo) {
    activo.sprite.destroy();
    this.activos = this.activos.filter((otro) => otro !== activo);
    this.rellenar();
  }

  // Detiene la ronda y quita todo lo que esté asomado o por salir.
  detener() {
    this.jugando = false;
    this.pendientes.forEach((reloj) => reloj.remove());
    this.pendientes = [];
    for (const activo of this.activos) {
      activo.reloj?.remove();
      if (!activo.atendido) {
        activo.atendido = true;
        activo.sprite.disableInteractive();
        this.tweens.killTweensOf(activo.sprite); // por si estaba a medio salir
        this.mover(activo, 0, 250, 'Sine.easeIn', () => this.retirar(activo));
      }
    }
  }

  rondaSuperada() {
    this.detener();
    const siguiente = this.numeroRonda + 1;
    this.time.delayedCall(900, () => {
      if (siguiente < RONDAS.length) {
        this.empezarRonda(siguiente);
        return;
      }
      marcarCompletado(1);
      this.scene.start('FinNivel', {
        gano: true,
        titulo: '¡Los atrapaste a todos!',
        mensaje: 'Ningún gato se burló de ti al final.',
        repetir: 'NivelAtrapaGatos',
        siguiente: 'NivelCosecha',
      });
    });
  }

  perder() {
    this.detener();
    const ronda = this.numeroRonda + 1;
    this.time.delayedCall(1100, () =>
      this.scene.start('FinNivel', {
        gano: false,
        titulo: '¡Se burlaron de ti!',
        mensaje: `Llegaste a la ronda ${ronda} de ${RONDAS.length}.`,
        repetir: 'NivelAtrapaGatos',
      })
    );
  }

  // ---------- Escondites ----------

  // Una «ventana» por escondite: el gato solo se ve dentro de ella,
  // así parece que sale de atrás del dibujo.
  crearVentanas() {
    this.ventanas = {};
    const formas = [];
    for (const escondite of ESCONDITES[DIA]) {
      const forma = this.make.graphics({ add: false });
      forma.fillStyle(0xffffff);
      this.dibujarVentana(forma, escondite.ventana, true);
      this.ventanas[escondite.clave] = forma.createGeometryMask();
      formas.push(forma);

      if (VER_VENTANAS) {
        const guia = this.add.graphics().setDepth(30);
        guia.lineStyle(2, 0xff00ff);
        this.dibujarVentana(guia, escondite.ventana, false);
      }
    }
    // Al salir del nivel se sueltan las formas de las ventanas.
    this.events.once('shutdown', () => formas.forEach((forma) => forma.destroy()));
  }

  dibujarVentana(graficos, ventana, relleno) {
    if (ventana.elipse) {
      const [x, y, rx, ry] = ventana.elipse;
      if (relleno) graficos.fillEllipse(x, y, rx * 2, ry * 2);
      else graficos.strokeEllipse(x, y, rx * 2, ry * 2);
      return;
    }
    const puntos = ventana.puntos.map(([x, y]) => new Phaser.Geom.Point(x, y));
    if (relleno) graficos.fillPoints(puntos, true);
    else graficos.strokePoints(puntos, true);
  }

  // Dónde va el sprite según cuánto se asoma (0 = escondido, 1 = asomado del todo).
  posicion(activo, cuanto) {
    const { escondite, sprite } = activo;
    const asoma = escondite.sobresale * cuanto - 4 * (1 - cuanto);
    if (escondite.tipo === 'izquierda') {
      return { x: escondite.x - asoma + sprite.displayWidth / 2, y: escondite.y };
    }
    return { x: escondite.x, y: escondite.y - asoma + sprite.displayHeight / 2 };
  }

  colocar(activo, cuanto) {
    const { x, y } = this.posicion(activo, cuanto);
    activo.sprite.setPosition(x, y);
  }

  mover(activo, cuanto, duracion, suavizado, alTerminar) {
    const { x, y } = this.posicion(activo, cuanto);
    this.tweens.add({ targets: activo.sprite, x, y, duration: duracion, ease: suavizado, onComplete: alTerminar });
  }

  // ---------- Avisos y adornos ----------

  // Texto que sube y se desvanece.
  marcar(x, y, texto) {
    const marca = this.add.text(x, y, texto, estiloTexto(26, '#fff8e7')).setOrigin(0.5).setDepth(25);
    marca.setStroke('#7a4a2b', 5);
    marca.x = Phaser.Math.Clamp(marca.x, marca.width / 2 + 4, ANCHO - marca.width / 2 - 4);
    this.tweens.add({ targets: marca, y: y - 34, alpha: 0, duration: 900, onComplete: () => marca.destroy() });
  }

  estrellas(x, y) {
    for (let i = 0; i < 6; i++) {
      const angulo = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
      const estrella = this.add.text(x, y, '★', estiloTexto(22, '#e0a93b')).setOrigin(0.5).setDepth(24);
      estrella.setStroke('#fff8e7', 4);
      this.tweens.add({
        targets: estrella,
        x: x + Math.cos(angulo) * 52,
        y: y + Math.sin(angulo) * 52,
        alpha: 0,
        angle: 180,
        duration: 520,
        ease: 'Cubic.easeOut',
        onComplete: () => estrella.destroy(),
      });
    }
  }

  // Cartel que aparece un momento en el centro y luego sigue el juego.
  anunciar(titulo, detalle, despues) {
    const papel = this.add.rectangle(0, 0, 380, 110, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const cartel = this.add
      .container(ANCHO / 2, ALTO / 2 - 40, [
        papel,
        this.add.text(0, -22, titulo, estiloTexto(36, '#5a3418')).setOrigin(0.5),
        this.add.text(0, 22, detalle, estiloTexto(21, '#8a6a4a')).setOrigin(0.5),
      ])
      .setDepth(40)
      .setScale(0.3);
    this.tweens.add({ targets: cartel, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.time.delayedCall(1500, () => {
      cartel.destroy();
      despues();
    });
  }

  // ---------- Instructivo ----------

  instructivoVisto() {
    try {
      return localStorage.getItem(LLAVE_INSTRUCTIVO) === 'si';
    } catch {
      return true;
    }
  }

  mostrarInstructivo() {
    if (this.capa.length > 0) return;
    this.time.paused = true;
    this.tweens.pauseAll();
    const cx = ANCHO / 2;

    const velo = this.add.rectangle(cx, ALTO / 2, ANCHO, ALTO, 0x3a2a1a, 0.55).setInteractive();
    const papel = this.add.rectangle(cx, 330, 470, 500, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const titulo = this.add.text(cx, 116, 'Cómo atrapar a los gatos', estiloTexto(32, '#5a3418')).setOrigin(0.5);
    const piezas = [velo, papel, titulo];

    const pasos = [
      ['recorte-banca', 'Primero encuéntralos: están\nquietos en el dibujo.'],
      ['recorte-hueco', 'Luego se escapan y se asoman por\ndistintos lados. ¡Tócalos rápido!'],
      ['recorte-hueco-sorpresa', 'Si lo tocas a tiempo, se sorprende\ny cuenta como atrapado.'],
      ['recorte-hueco-burla', 'Si se te escapa, se burla y pierdes\nun corazón.'],
      ['patito', 'Ojo: no todo lo que se asoma es un\ngato. Tocar otra cosa es un fallo.'],
    ];
    pasos.forEach(([icono, texto], i) => {
      const y = 178 + i * 70;
      const imagen = this.add.image(84, y, icono);
      imagen.setScale(54 / imagen.width);
      piezas.push(imagen, this.add.text(126, y, texto, estiloTexto(19, '#5a3418')).setOrigin(0, 0.5).setLineSpacing(-4));
    });

    piezas.push(
      crearBoton(this, cx, 540, '¡A buscarlos!', () => {
        try {
          localStorage.setItem(LLAVE_INSTRUCTIVO, 'si');
        } catch {
          // Sin permiso para guardar: se volverá a mostrar la próxima vez.
        }
        this.capa.forEach((pieza) => pieza.destroy());
        this.capa = [];
        this.time.paused = false;
        this.tweens.resumeAll();
      })
    );
    piezas.forEach((pieza, i) => pieza.setDepth(60 + i));
    this.capa = piezas;
  }
}
