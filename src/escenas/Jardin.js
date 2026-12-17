// Nivel 4 · El jardín de los gatos.
// Siembra, riega y cosecha. Los gatos pasean y a veces se duermen sobre una
// planta. Con la cosecha se desbloquean las postales del álbum.
// Las reglas están en utilidades/jardin.js; aquí solo se dibujan.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, estiloTexto } from '../config.js';
import { PLANTAS, PLANTA } from '../datos/plantas.js';
import { POSTALES } from '../datos/postales.js';
import { crearRotulo, crearBotonMenu } from '../utilidades/interfaz.js';
import { marcarCompletado } from '../utilidades/progreso.js';
import * as jardin from '../utilidades/jardin.js';

// Medidas de la cuadrícula.
const CELDA = 100;
const SEPARACION = 8;
const LADO = jardin.COLUMNAS * CELDA + (jardin.COLUMNAS - 1) * SEPARACION;
const IZQUIERDA = (ANCHO - LADO) / 2;
const ARRIBA = 100;

const TIERRA_SECA = 0xc29a6c;
const TIERRA_MOJADA = 0x94683f;
const ANCHO_PLANTA = 70; // ancho de una planta ya crecida
const TAMANO_ETAPA = [0.42, 0.7, 1]; // brote, mediana, lista

// Los dos gatos. Si existe la imagen generada se usa; si no, el recorte.
const GATOS = [
  {
    camina: ['gato-gris-camina', 'gato-tejado'],
    duerme: ['gato-gris-duerme', 'gato-echado'],
    ancho: 62,
  },
  {
    camina: ['gato-negro-camina', 'gato-rama'],
    duerme: ['gato-negro-duerme', 'gato-rama'],
    ancho: 48,
  },
];

export default class Jardin extends Phaser.Scene {
  constructor() {
    super('Jardin');
  }

  create() {
    this.estado = jardin.cargar();
    // Con ?rapido en la dirección el tiempo corre 10 veces más rápido (para probar).
    this.velocidad = new URLSearchParams(window.location.search).has('rapido') ? 10 : 1;
    this.seleccion = PLANTAS[0].clave;
    this.postales = jardin.postalesDesbloqueadas(this.estado.cosecha);
    this.sinGuardar = 0;

    this.crearFondo();
    this.crearBarraSuperior();
    this.crearParcelas();
    this.crearSemillas();
    this.crearGatos();

    this.aviso = this.add
      .text(ANCHO / 2, ALTO - 20, 'Elige una semilla y toca una parcela', estiloTexto(18, '#5a3418'))
      .setOrigin(0.5);

    this.actualizarTextos();
    this.events.once('shutdown', () => jardin.guardar(this.estado));
  }

  update(tiempo, delta) {
    const segundos = (delta / 1000) * this.velocidad;
    jardin.avanzar(this.estado, segundos, this.parcelasBloqueadas());

    this.parcelas.forEach((vista, indice) => this.dibujarParcela(vista, indice));
    this.dibujarHora();

    // Guarda cada cinco segundos por si se cierra la pestaña.
    this.sinGuardar += delta;
    if (this.sinGuardar > 5000) {
      this.sinGuardar = 0;
      jardin.guardar(this.estado);
    }
  }

  // ---------- Fondo y hora ----------

  crearFondo() {
    this.add.image(ANCHO / 2, ALTO / 2, 'dia-15').setDisplaySize(ANCHO, ALTO);
    this.fondoNoche = this.add
      .image(ANCHO / 2, ALTO / 2, 'dia-16')
      .setDisplaySize(ANCHO, ALTO)
      .setAlpha(jardin.esDeNoche(this.estado) ? 1 : 0);
    // Velo crema para que el jardín se lea bien encima de la ilustración.
    this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, COLORES.crema, 0.5);
  }

  crearBarraSuperior() {
    crearBotonMenu(this, 52, 28);

    const album = crearRotulo(this, ANCHO - 52, 28, 'Álbum →', 18);
    album.list[0].setInteractive({ useHandCursor: true });
    album.list[0].on('pointerdown', () => this.scene.start('Album'));

    this.rotuloCosecha = crearRotulo(this, ANCHO / 2, 28, 'Cosecha: 0', 18);

    // Sol o luna con una barrita que muestra cuánto falta para que cambie.
    this.astro = this.add.image(IZQUIERDA + 22, 70, 'sol');
    this.ajustarAncho(this.astro, 40);
    this.textoHora = this.add.text(IZQUIERDA + 50, 58, 'Día', estiloTexto(20, '#5a3418'));
    this.add.rectangle(IZQUIERDA + 110, 71, 170, 10, COLORES.crema).setOrigin(0, 0.5).setStrokeStyle(2, COLORES.cafe);
    this.barraHora = this.add.rectangle(IZQUIERDA + 110, 71, 170, 10, COLORES.mostaza).setOrigin(0, 0.5);
    this.textoPostal = this.add
      .text(IZQUIERDA + LADO, 58, '', estiloTexto(18, '#5a3418'))
      .setOrigin(1, 0);
    this.eraDeNoche = null;
  }

  dibujarHora() {
    const noche = jardin.esDeNoche(this.estado);
    this.barraHora.setSize(170 * (1 - jardin.avanceDeLaHora(this.estado)), 10);

    if (noche === this.eraDeNoche) return;
    this.eraDeNoche = noche;
    this.astro.setTexture(noche ? 'luna' : 'sol');
    this.ajustarAncho(this.astro, noche ? 32 : 40);
    this.textoHora.setText(noche ? 'Noche' : 'Día');
    this.barraHora.setFillStyle(noche ? 0x8c93c9 : COLORES.mostaza);
    this.tweens.add({ targets: this.fondoNoche, alpha: noche ? 1 : 0, duration: 1500 });
  }

  // ---------- Parcelas ----------

  centroDeParcela(indice) {
    const columna = indice % jardin.COLUMNAS;
    const fila = Math.floor(indice / jardin.COLUMNAS);
    return {
      x: IZQUIERDA + CELDA / 2 + columna * (CELDA + SEPARACION),
      y: ARRIBA + CELDA / 2 + fila * (CELDA + SEPARACION),
    };
  }

  crearParcelas() {
    this.crearTexturaGota();
    const hayTierra = this.textures.exists('parcela');

    this.parcelas = [];
    for (let indice = 0; indice < jardin.TOTAL_PARCELAS; indice++) {
      const { x, y } = this.centroDeParcela(indice);

      const tierra = hayTierra
        ? this.add.image(x, y, 'parcela').setDisplaySize(CELDA, CELDA)
        : this.add.rectangle(x, y, CELDA, CELDA, TIERRA_SECA).setStrokeStyle(3, COLORES.cafe);
      const planta = this.add.image(x, y + 4, 'flor').setVisible(false).setDepth(2);
      const gota = this.add.image(x + 30, y - 30, 'gota').setVisible(false).setDepth(3);
      const lista = this.add
        .text(x, y - 40, '¡lista!', estiloTexto(16, '#5a3418'))
        .setOrigin(0.5)
        .setVisible(false)
        .setDepth(3);

      tierra.setInteractive({ useHandCursor: true });
      tierra.on('pointerdown', () => this.tocarParcela(indice));

      // «dibujado» recuerda lo último que se pintó, para no repintar cada cuadro.
      this.parcelas.push({ tierra, planta, gota, lista, dibujado: '' });
    }
  }

  // Gotita de agua dibujada con código (no existe en las ilustraciones).
  crearTexturaGota() {
    if (this.textures.exists('gota')) return;
    const g = this.make.graphics({ add: false });
    g.fillStyle(0x6fb3d9);
    g.fillTriangle(12, 0, 2, 18, 22, 18);
    g.fillCircle(12, 20, 10);
    g.lineStyle(2, 0xffffff);
    g.strokeCircle(12, 20, 10);
    g.generateTexture('gota', 24, 32);
    g.destroy();
  }

  dibujarParcela(vista, indice) {
    const parcela = this.estado.parcelas[indice];
    const etapa = parcela ? jardin.etapa(parcela) : -1;
    const sed = parcela ? jardin.tieneSed(parcela) : false;
    const mojada = parcela ? parcela.regada : false;
    const despierta = parcela ? etapa === 2 || jardin.esSuHora(this.estado, parcela) : true;

    const ahora = `${parcela?.planta}|${etapa}|${sed}|${mojada}|${despierta}`;
    if (ahora === vista.dibujado) return;
    vista.dibujado = ahora;

    // Tierra seca o mojada.
    if (vista.tierra.type === 'Image') {
      const clave = mojada && this.textures.exists('parcela-regada') ? 'parcela-regada' : 'parcela';
      vista.tierra.setTexture(clave).setDisplaySize(CELDA, CELDA);
    } else {
      vista.tierra.setFillStyle(mojada ? TIERRA_MOJADA : TIERRA_SECA);
    }

    vista.gota.setVisible(sed);
    vista.lista.setVisible(etapa === 2);
    vista.planta.setVisible(Boolean(parcela));
    if (!parcela) return;

    // La planta: imagen generada de la etapa si existe; si no, el recorte más pequeño.
    const generada = ['brote', 'planta-mediana'][etapa];
    if (generada && this.textures.exists(generada)) {
      vista.planta.setTexture(generada);
      this.ajustarAncho(vista.planta, ANCHO_PLANTA * 0.8);
    } else {
      vista.planta.setTexture(PLANTA[parcela.planta].calcomania);
      this.ajustarAncho(vista.planta, ANCHO_PLANTA * TAMANO_ETAPA[etapa]);
    }
    // Más apagada cuando no es su hora de crecer (duerme).
    vista.planta.setAlpha(despierta ? 1 : 0.55);
  }

  tocarParcela(indice) {
    const { x, y } = this.centroDeParcela(indice);

    // 1. Si hay un gato dormido encima, se despierta.
    const gato = this.gatos.find((g) => g.dormido && g.parcela === indice);
    if (gato) {
      this.despertar(gato);
      return;
    }

    const parcela = this.estado.parcelas[indice];

    // 2. Parcela vacía: sembrar la semilla elegida.
    if (!parcela) {
      if (jardin.sembrar(this.estado, indice, this.seleccion)) {
        const planta = PLANTA[this.seleccion];
        const noche = jardin.esDeNoche(this.estado);
        const esSuHora = planta.cuando === (noche ? 'noche' : 'dia');
        this.decir(esSuHora ? `${planta.nombre} sembrada` : `${planta.nombre} sembrada: crece de ${planta.cuando === 'dia' ? 'día' : 'noche'}`);
      } else {
        this.decir(`No te quedan semillas de ${PLANTA[this.seleccion].nombre.toLowerCase()}`);
      }
      this.alCambiar();
      return;
    }

    // 3. Tiene sed: regar.
    if (jardin.regar(this.estado, indice)) {
      this.animarRegadera(x, y);
      this.decir('¡Regada!');
      this.alCambiar();
      return;
    }

    // 4. Está lista: cosechar.
    const recogido = jardin.cosechar(this.estado, indice);
    if (recogido) {
      this.flotar(x, y - 20, `+${recogido.valor}`);
      if (recogido.semillas > 1) this.decir('¡Salió una semilla de más!');
      this.revisarPostales();
      this.alCambiar();
      return;
    }

    // 5. Todavía está creciendo.
    this.decir(
      jardin.esSuHora(this.estado, parcela)
        ? 'Está creciendo…'
        : `Duerme: crece de ${PLANTA[parcela.planta].cuando === 'dia' ? 'día' : 'noche'}`
    );
  }

  animarRegadera(x, y) {
    const regadera = this.add.image(x - 20, y - 50, 'regadera').setDepth(15).setAngle(-10);
    this.ajustarAncho(regadera, 64);
    this.tweens.add({
      targets: regadera,
      angle: 20,
      duration: 350,
      yoyo: true,
      hold: 200,
      onComplete: () => regadera.destroy(),
    });
  }

  revisarPostales() {
    const ahora = jardin.postalesDesbloqueadas(this.estado.cosecha);
    if (ahora <= this.postales) return;
    this.postales = ahora;
    this.anunciarPostal(POSTALES[ahora - 1].clave);
    if (ahora === POSTALES.length) marcarCompletado(4);
  }

  // Muestra un momento la postal recién ganada.
  anunciarPostal(clave) {
    const postal = this.add.image(0, 10, clave).setDisplaySize(150, 188);
    const marco = this.add.rectangle(0, 10, 162, 200, 0xffffff).setStrokeStyle(3, COLORES.cafe);
    const titulo = this.add.text(0, -110, '¡Nueva postal!', estiloTexto(28, '#5a3418')).setOrigin(0.5);
    const papel = this.add.rectangle(0, 0, 230, 290, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    const cartel = this.add
      .container(ANCHO / 2, ALTO / 2, [papel, marco, postal, titulo])
      .setDepth(40)
      .setScale(0.2);

    this.tweens.add({ targets: cartel, scale: 1, duration: 300, ease: 'Back.easeOut' });
    this.tweens.add({
      targets: cartel,
      alpha: 0,
      delay: 2200,
      duration: 400,
      onComplete: () => cartel.destroy(),
    });
  }

  // ---------- Semillas ----------

  crearSemillas() {
    const anchoBoton = 84;
    const paso = anchoBoton + 12;
    const primerX = (ANCHO - (PLANTAS.length * paso - 12)) / 2 + anchoBoton / 2;

    this.botonesSemilla = PLANTAS.map((planta, i) => {
      const fondo = this.add.rectangle(0, 0, anchoBoton, 92, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
      const icono = this.add.image(-4, -8, planta.calcomania);
      this.ajustarAncho(icono, 44);
      const cantidad = this.add.text(30, -32, '0', estiloTexto(18, '#5a3418')).setOrigin(0.5);
      const hora = this.add
        .text(0, 30, planta.cuando === 'dia' ? 'de día' : 'de noche', estiloTexto(15, '#8a6a4a'))
        .setOrigin(0.5);
      this.add.container(primerX + i * paso, 588, [fondo, icono, cantidad, hora]);

      fondo.setInteractive({ useHandCursor: true });
      fondo.on('pointerdown', () => {
        this.seleccion = planta.clave;
        this.actualizarTextos();
        this.decir(`${planta.nombre}: tarda ${planta.segundos} s y da ${planta.valor} de cosecha`);
      });
      return { planta, fondo, cantidad };
    });
  }

  // ---------- Gatos ----------

  crearGatos() {
    this.gatos = GATOS.map((datos, i) => {
      const camina = this.primeraQueExista(datos.camina);
      const duerme = this.primeraQueExista(datos.duerme);
      // Empiezan en dos esquinas del jardín.
      const parcela = i === 0 ? jardin.COLUMNAS - 1 : jardin.TOTAL_PARCELAS - jardin.COLUMNAS;
      const { x, y } = this.centroDeParcela(parcela);
      const sprite = this.add.image(x, y - 22, camina).setDepth(10);
      this.ajustarAncho(sprite, datos.ancho);
      const zzz = this.add.text(0, 0, 'z z z', estiloTexto(18, '#5a3418')).setDepth(11).setVisible(false);

      const gato = { sprite, zzz, camina, duerme, ancho: datos.ancho, parcela, dormido: false };
      this.programarPaseo(gato);
      return gato;
    });
  }

  primeraQueExista(claves) {
    return claves.find((clave) => this.textures.exists(clave));
  }

  programarPaseo(gato) {
    this.time.delayedCall(Phaser.Math.Between(4000, 8000), () => this.pasear(gato));
  }

  pasear(gato) {
    if (gato.dormido) return;

    // Elige una parcela donde no esté el otro gato.
    const libres = [...Array(jardin.TOTAL_PARCELAS).keys()].filter(
      (indice) => !this.gatos.some((otro) => otro.parcela === indice)
    );
    const destino = Phaser.Utils.Array.GetRandom(libres);
    const { x, y } = this.centroDeParcela(destino);

    gato.parcela = destino;
    gato.sprite.setFlipX(x > gato.sprite.x); // los recortes miran a la izquierda
    this.tweens.add({
      targets: gato.sprite,
      x,
      y: y - 22,
      duration: Phaser.Math.Between(1400, 2200),
      ease: 'Sine.easeInOut',
      onComplete: () => this.alLlegar(gato),
    });
  }

  alLlegar(gato) {
    const parcela = this.estado.parcelas[gato.parcela];
    const creciendo = parcela && jardin.etapa(parcela) < 2;
    const suerte = Math.random();

    if (creciendo && suerte < 0.4) {
      this.dormir(gato);
      return;
    }
    if (suerte > 0.8) {
      const clave = jardin.regalarSemilla(this.estado);
      this.flotar(gato.sprite.x, gato.sprite.y - 30, `+1 semilla de ${PLANTA[clave].nombre.toLowerCase()}`);
      this.alCambiar();
    }
    this.programarPaseo(gato);
  }

  dormir(gato) {
    gato.dormido = true;
    gato.sprite.setTexture(gato.duerme);
    this.ajustarAncho(gato.sprite, gato.ancho);
    gato.zzz.setPosition(gato.sprite.x + 14, gato.sprite.y - 44).setVisible(true);
    this.decir('Un gato se durmió sobre una planta. ¡Tócalo!');
    // Si nadie lo despierta, se levanta solo al rato.
    gato.despertador = this.time.delayedCall(20000, () => this.despertar(gato));
  }

  despertar(gato) {
    if (!gato.dormido) return;
    gato.dormido = false;
    gato.despertador?.remove();
    gato.zzz.setVisible(false);
    gato.sprite.setTexture(gato.camina);
    this.ajustarAncho(gato.sprite, gato.ancho);
    this.flotar(gato.sprite.x, gato.sprite.y - 30, '¡miau!');
    this.tweens.add({ targets: gato.sprite, y: gato.sprite.y - 18, duration: 160, yoyo: true });
    this.time.delayedCall(700, () => this.pasear(gato));
  }

  parcelasBloqueadas() {
    return new Set(this.gatos.filter((gato) => gato.dormido).map((gato) => gato.parcela));
  }

  // ---------- Ayudas ----------

  // Pone una imagen a un ancho dado sin deformarla.
  ajustarAncho(imagen, ancho) {
    imagen.setScale(ancho / imagen.width);
  }

  // Después de cualquier cambio: refresca los números y guarda.
  alCambiar() {
    this.actualizarTextos();
    jardin.guardar(this.estado);
  }

  actualizarTextos() {
    this.rotuloCosecha.cambiarTexto(`Cosecha: ${this.estado.cosecha}`);

    const costo = jardin.costoSiguientePostal(this.estado.cosecha);
    this.textoPostal.setText(costo ? `postal a los ${costo}` : '¡álbum completo!');

    for (const boton of this.botonesSemilla) {
      boton.cantidad.setText(String(this.estado.semillas[boton.planta.clave]));
      const elegida = boton.planta.clave === this.seleccion;
      boton.fondo.setStrokeStyle(elegida ? 5 : 3, elegida ? COLORES.rosa : COLORES.cafe);
    }
  }

  // Mensaje en la línea de abajo.
  decir(texto) {
    this.aviso.setText(texto);
  }

  // Texto que sube y se desvanece.
  flotar(x, y, texto) {
    const letrero = this.add.text(x, y, texto, estiloTexto(22, '#5a3418')).setOrigin(0.5).setDepth(30);
    letrero.setStroke('#fff8e7', 5);
    letrero.x = Phaser.Math.Clamp(letrero.x, letrero.width / 2 + 4, ANCHO - letrero.width / 2 - 4);
    this.tweens.add({
      targets: letrero,
      y: y - 40,
      alpha: 0,
      duration: 1100,
      onComplete: () => letrero.destroy(),
    });
  }
}
