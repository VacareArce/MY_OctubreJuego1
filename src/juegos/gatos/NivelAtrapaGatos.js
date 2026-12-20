// Minijuego · ¿Dónde están los gatos?
//
// Cada nivel es una ilustración distinta, con sus propios escondites, y más
// difícil que el anterior (ver rondas.js).
// Los gatos se asoman por los escondites. Si los tocas, se sorprenden;
// si se te escapan, se burlan y pierdes un corazón.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, estiloTexto } from '../../comun/config.js';
import { ESCONDITES } from './escondites.js';
import { RONDAS, SENUELOS } from './rondas.js';
import { ESQUELETOS } from './esqueletos.js';
import { Corazones } from '../../comun/corazones.js';
import Brazo from './Brazo.js';
import Cuerpo from './Cuerpo.js';
import { CUERPOS } from './cuerpos.js';
import OpcionDeVida from './OpcionDeVida.js';
import Boca from './Boca.js';
import { Carteles, instructivoVisto, mostrarInstructivo, mostrarPausa } from '../../comun/carteles.js';
import { crearBoton, crearRotulo, crearBotonMenu, crearBotonPausa, crearBotonVersiones } from '../../comun/interfaz.js';
import { marcarCompletado, guardarNivelAlcanzado } from '../../comun/progreso.js';
import { activa } from '../../comun/desarrollo.js';
import { t } from '../../comun/idioma.js';
import { minijuego } from '../../menu/minijuegos.js';

const REGLAS = minijuego('NivelAtrapaGatos').reglas;
// En qué nivel va la partida. Se guarda en el registro del juego (no en los
// datos de la escena) para que «Reintentar» repita el mismo nivel. El menú
// lo borra, así que entrar desde el menú siempre empieza en el primero.
const LLAVE_RONDA = 'atrapa.ronda';

export default class NivelAtrapaGatos extends Phaser.Scene {
  constructor() {
    super('NivelAtrapaGatos');
  }

  init() {
    this.numeroRonda = this.registry.get(LLAVE_RONDA) ?? 0;
    guardarNivelAlcanzado('NivelAtrapaGatos', this.numeroRonda); // queda abierto en la portada
    this.ronda = RONDAS[this.numeroRonda];
    this.dia = this.ronda.escenario;
  }

  create() {
    // Por si se salió con el instructivo abierto: relojes y animaciones en marcha.
    this.time.paused = false;
    this.tweens.resumeAll();
    // Cartel del instructivo: mientras está abierto, también se detienen las animaciones.
    this.carteles = new Carteles(this, {
      alAbrir: () => this.tweens.pauseAll(),
      alCerrar: () => this.tweens.resumeAll(),
    });
    this.activos = []; // lo que está asomado ahora mismo
    this.pendientes = []; // relojes de las próximas apariciones
    this.jugando = false;

    this.fondo = this.add.image(0, 0, `${this.dia}-sin-gatos`).setOrigin(0).setDisplaySize(ANCHO, ALTO);
    this.fondo.setInteractive();
    this.fondo.on('pointerdown', (puntero) => this.marcar(puntero.worldX, puntero.worldY, '?'));

    crearBotonMenu(this, 52, 24);
    crearBotonVersiones(this);
    crearBotonPausa(this, 114, 24, () => mostrarPausa(this.carteles, { reglas: () => this.mostrarInstructivo(true) }));
    this.rotulo = crearRotulo(this, ANCHO / 2, 24, '');
    this.corazones = new Corazones(this, ANCHO - 10, 24, this.ronda.fallos);

    const ayuda = crearRotulo(this, ANCHO - 30, ALTO - 24, ' ? ', 22);
    ayuda.list[0].setInteractive({ useHandCursor: true });
    ayuda.list[0].on('pointerdown', () => this.mostrarInstructivo());

    // El brazo de la protagonista (si esta ilustración tiene esqueleto).
    this.brazo = ESQUELETOS[this.dia] ? new Brazo(this, ESQUELETOS[this.dia]) : null;
    // Y, si la tiene, el resto del cuerpo como marioneta (para agacharse).
    this.cuerpo = this.brazo && CUERPOS[this.dia] && Cuerpo.sePuede(this, CUERPOS[this.dia]) ? new Cuerpo(this, CUERPOS[this.dia], this.brazo) : null;
    // La boca, para cuando mastica (si esta protagonista la tiene definida).
    const boca = this.brazo?.datos.boca;
    this.boca = boca ? new Boca(this, boca, `${this.dia}-sin-gatos`) : null;
    // Lo que ofrece para recuperar una vida (ver OpcionDeVida.js).
    this.vida = this.brazo ? new OpcionDeVida(this, this.brazo) : null;

    // Laboratorio de animación: se enciende en el modo desarrollador (o con ?laboratorio).
    if (this.brazo && activa('laboratorio')) {
      import('./laboratorio.js').then((modulo) => modulo.instalarLaboratorio(this));
    }

    this.crearVentanas();
    this.empezarRonda();

    this.cameras.main.fadeIn(350, 247, 236, 214);
    if (!instructivoVisto(REGLAS.llave)) this.mostrarInstructivo();
  }

  update(tiempo, delta) {
    // Con el instructivo abierto, el brazo también se queda quieto.
    if (this.capa.length === 0) {
      this.cuerpo?.actualizar(delta); // primero el cuerpo: mueve el hombro del brazo
      this.brazo?.actualizar(delta);
    }
  }

  // ---------- Rondas ----------

  empezarRonda() {
    this.atrapados = 0;
    this.vidas = this.ronda.fallos;
    this.actualizarMarcador();

    const titulo = t('gatos.anuncio.titulo', { n: this.numeroRonda + 1, total: RONDAS.length, lugar: t(this.ronda.lugar) });
    this.anunciar(titulo, t('gatos.anuncio.detalle', { meta: this.ronda.meta }), () => {
      this.jugando = true;
      this.rellenar();
      // Al pulsar «Empezar» hace su gesto de entrada (comerse una galleta, soplar el
      // rehilete…). Con el laboratorio encendido no, para que sus grabaciones
      // empiecen siempre igual.
      if (!activa('laboratorio')) this.vida?.presentar();
    });
  }

  actualizarMarcador() {
    this.rotulo.cambiarTexto(t('gatos.marcador', { n: this.numeroRonda + 1, atrapados: this.atrapados, meta: this.ronda.meta }));
    this.corazones.mostrar(Math.max(0, this.vidas));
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
    const libres = ESCONDITES[this.dia].slice(0, this.ronda.escondites).filter(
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
    // Los que salen de lado asoman la cabeza inclinada.
    if (escondite.tipo === 'izquierda') sprite.setAngle(-22);
    if (escondite.tipo === 'derecha') sprite.setAngle(22);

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
      this.marcar(sprite.x, sprite.y - 46, t('gatos.senuelo'));
      this.cameras.main.shake(140, 0.006);
      this.mover(activo, 0, 220, 'Sine.easeIn', () => this.retirar(activo));
      this.fallar();
      return;
    }

    // ¡Atrapado! Cara de sorpresa, saltito, estrellas y se esconde rápido.
    sprite.setTexture(`${activo.textura}-sorpresa`);
    this.marcar(sprite.x, sprite.y - 60, t('gatos.atrapado'));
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
    this.marcar(sprite.x, sprite.y - 60, t('gatos.burla'));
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
    if (this.vidas <= 0) {
      this.perder();
      return;
    }
    // Con pocas vidas, la protagonista ofrece algo para recuperarse; y lo
    // repite de vez en cuando mientras sigan faltando (ver OFERTA_DE_VIDA en rondas.js).
    this.vida?.revisar();
  }

  // Devuelve una vida (la llama la opción de vida cuando el jugador la acepta).
  recuperarVida() {
    this.vidas = Math.min(this.vidas + 1, this.ronda.fallos);
    this.actualizarMarcador();
  }

  retirar(activo) {
    activo.sprite.destroy();
    this.activos = this.activos.filter((otro) => otro !== activo);
    this.rellenar();
  }

  // Detiene la ronda y quita todo lo que esté asomado o por salir.
  detener() {
    this.jugando = false;
    this.vida?.retirar();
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
        // Siguiente nivel: otra ilustración, más difícil.
        this.cameras.main.fadeOut(300, 247, 236, 214);
        this.registry.set(LLAVE_RONDA, siguiente);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
        return;
      }
      marcarCompletado(1);
      this.registry.remove(LLAVE_RONDA); // «Jugar otra vez» empieza desde el principio
      this.scene.start('FinNivel', {
        gano: true,
        titulo: t('gatos.fin.gano.titulo'),
        mensaje: t('gatos.fin.gano.mensaje'),
        repetir: 'NivelAtrapaGatos',
        siguiente: 'NivelCosecha',
      });
    });
  }

  perder() {
    this.detener();
    const nivel = this.numeroRonda + 1; // «Reintentar» repetirá este mismo nivel
    this.time.delayedCall(1100, () =>
      this.scene.start('FinNivel', {
        gano: false,
        titulo: t('gatos.fin.perdio.titulo'),
        mensaje: t('gatos.fin.perdio.mensaje', { n: nivel, total: RONDAS.length }),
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
    for (const escondite of ESCONDITES[this.dia]) {
      const forma = this.make.graphics({ add: false });
      forma.fillStyle(0xffffff);
      this.dibujarVentana(forma, escondite.ventana, true);
      this.ventanas[escondite.clave] = forma.createGeometryMask();
      formas.push(forma);

      if (activa('debug')) {
        const guia = this.add.graphics().setDepth(30);
        guia.lineStyle(2, 0xff00ff);
        this.dibujarVentana(guia, escondite.ventana, false);
      }
    }
    // Al salir se sueltan las formas de las ventanas.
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
    if (escondite.tipo === 'derecha') {
      return { x: escondite.x + asoma - sprite.displayWidth / 2, y: escondite.y };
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
  // El cartel se queda hasta que se pulse «Empezar»: así da tiempo de leerlo.
  anunciar(titulo, detalle, despues) {
    const papel = this.add.rectangle(0, 18, 380, 176, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const seguir = () => {
      if (!cartel.active) return; // ya se cerró
      this.saltarAnuncio = null;
      cartel.destroy();
      despues();
    };
    const cartel = this.add
      .container(ANCHO / 2, ALTO / 2 - 40, [
        papel,
        this.add.text(0, -36, titulo, estiloTexto(36, '#5a3418')).setOrigin(0.5),
        this.add.text(0, 8, detalle, estiloTexto(21, '#8a6a4a')).setOrigin(0.5),
        crearBoton(this, 0, 66, t('gatos.empezar'), seguir, 180),
      ])
      .setDepth(40)
      .setScale(0.3);
    this.tweens.add({ targets: cartel, scale: 1, duration: 260, ease: 'Back.easeOut' });
    // También vale la tecla Enter. (saltarAnuncio lo usa el ayudante de pruebas.)
    this.input.keyboard?.once('keydown-ENTER', seguir);
    this.saltarAnuncio = seguir;
  }

  // ---------- Instructivo ----------

  // enPausa = true cuando se abre desde el cartel de pausa (lo reemplaza).
  mostrarInstructivo(enPausa = false) {
    if (this.carteles.abierto && !enPausa) return;
    mostrarInstructivo(this.carteles, enPausa ? { ...REGLAS, boton: t('comun.seguir') } : REGLAS);
  }

  // Piezas del cartel abierto (vacío si no hay ninguno).
  get capa() {
    return this.carteles.piezas;
  }
}
