// Minijuego · La pesca, sobre la ilustración del barco (día 11).
//
// Cada intento tiene cuatro momentos (this.momento):
//   'listo'     → toca para empezar a lanzar
//   'lanzando'  → un medidor va y viene; al tocar se decide qué tan lejos cae
//   'esperando' → el corcho flota hasta que algo pica
//   'pica'      → ¡hay que tocar rápido!
//   'lucha'     → tira y afloja: mantén presionado para subir la red
// Las reglas están en juegos/pesca/reglas.js; aquí solo se dibujan.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { t } from '../../comun/idioma.js';
import { PECES, ZONAS } from './peces.js';
import { hayGeneradasEn } from '../../comun/generadas.js';
import { crearBoton, crearRotulo, crearRotuloTocable, crearBotonMenu, crearBotonPausa, crearBotonVersiones } from '../../comun/interfaz.js';
import { marcarCompletado } from '../../comun/progreso.js';
import * as pesca from './reglas.js';
import { Carteles, instructivoVisto, mostrarInstructivo, mostrarPausa } from '../../comun/carteles.js';
import { minijuego } from '../../menu/minijuegos.js';

const REGLAS = minijuego('NivelPesca').reglas;

// Caña y corcho (la mano de la chica está en la borda derecha del barco).
const MANO = { x: 407, y: 452 };
const PUNTA = { x: 486, y: 392 };
const CORCHO_Y = 606;

// Medidor de lanzamiento.
const MEDIDOR = { x: 70, y: 646, ancho: 400, alto: 18 };
const COLORES_ZONA = [0xa9c3e6, 0x6f8fc4, 0x3f5c96];

// Columna de la lucha.
const COLUMNA = { x: 60, arriba: 176, alto: 360, ancho: 46 };
const TIEMPO_PARA_REACCIONAR = 1000; // milisegundos para tocar cuando pica

// El cartel de la libreta: una fila por captura.
const LIBRETA = {
  ancho: 500, // medidas del papel
  alto: 652,
  margen: 22, // espacio entre el borde del papel y las filas
  yTitulo: 34, // altura del título, contada desde el borde de arriba del papel
  primera: 62, // dónde empieza la primera fila, contada igual
  fila: 53, // alto de cada fila
  icono: 46, // ancho con que se ve el dibujo de cada captura
  yNota: 557, // altura del aviso «peces temporales, hechos con IA», contada igual (solo sale si los hay)
  yBoton: 614, // altura del botón «Cerrar», contada desde el borde de arriba del papel
};

export default class NivelPesca extends Phaser.Scene {
  constructor() {
    super('NivelPesca');
  }

  create() {
    this.time.paused = false; // por si se salió con un cartel abierto
    this.libreta = pesca.cargarLibreta();
    this.momento = 'listo';
    this.presionando = false;
    // Carteles con pausa (instructivo, captura, libreta).
    this.carteles = new Carteles(this, { alCerrar: () => (this.presionando = false) });
    this.medidor = 0;
    this.sentidoMedidor = 1;
    this.reloj = 0;

    this.add.image(ANCHO / 2, ALTO / 2, 'dia-11').setDisplaySize(ANCHO, ALTO);
    this.crearTexturasDePeces();
    this.crearCana();
    this.crearMedidor();
    this.crearColumna();
    this.crearBarraSuperior();
    this.crearControles();

    this.cambiarMomento('listo');
    this.cameras.main.fadeIn(350, 247, 236, 214);
    if (!instructivoVisto(REGLAS.llave)) this.mostrarInstructivo();
  }

  update(tiempo, delta) {
    if (this.capa.length > 0) return; // con un cartel abierto el juego espera
    const segundos = delta / 1000;
    this.reloj += delta;

    // El corcho se mece con las olas.
    const olas = Math.sin(this.reloj / 420) * 3;
    this.dibujarSedal(this.corcho.visible ? CORCHO_Y + olas + this.hundimiento : null);

    if (this.momento === 'lanzando') {
      // El medidor va y viene; más rápido cerca de la zona honda.
      this.medidor += this.sentidoMedidor * segundos * (0.75 + this.medidor * 0.9);
      if (this.medidor >= 1) [this.medidor, this.sentidoMedidor] = [1, -1];
      if (this.medidor <= 0) [this.medidor, this.sentidoMedidor] = [0, 1];
      this.marcador.x = MEDIDOR.x + this.medidor * MEDIDOR.ancho;
    }

    if (this.momento === 'lucha') {
      const espacio = this.teclaEspacio.isDown;
      const resultado = pesca.avanzarLucha(this.lucha, segundos, this.presionando || espacio);
      this.dibujarLucha();
      if (resultado === 'pescado') this.pescado();
      if (resultado === 'escapo') this.seEscapo('pesca.fallo.suelta');
    }
  }

  // ---------- Momentos ----------

  cambiarMomento(momento) {
    this.momento = momento;
    this.temporizador?.remove();

    const lanzando = momento === 'listo' || momento === 'lanzando';
    this.piezasMedidor.forEach((pieza) => pieza.setVisible(lanzando));
    this.marcador.setVisible(momento === 'lanzando');
    this.piezasColumna.forEach((pieza) => pieza.setVisible(momento === 'lucha'));
    this.corcho.setVisible(momento === 'esperando' || momento === 'pica' || momento === 'lucha');
    this.alerta.setVisible(momento === 'pica');
    this.hundimiento = momento === 'pica' || momento === 'lucha' ? 10 : 0;

    // Cada momento tiene su frase en src/comun/textos/pesca.js.
    this.guia.cambiarTexto(t(`pesca.guia.${momento}`, { zona: this.zona ? t(this.zona.dentro) : '' }));
  }

  // Un toque en la pantalla (o la barra espaciadora) según el momento.
  alTocar() {
    if (this.momento === 'listo') {
      this.medidor = 0;
      this.sentidoMedidor = 1;
      this.cambiarMomento('lanzando');
    } else if (this.momento === 'lanzando') {
      this.zona = pesca.zonaDelLanzamiento(this.medidor);
      this.cambiarMomento('esperando');
      // Algo pica después de un rato que no se puede adivinar.
      this.temporizador = this.time.delayedCall(Phaser.Math.Between(1300, 4200), () => this.picar());
    } else if (this.momento === 'esperando') {
      this.seEscapo('pesca.fallo.pronto');
    } else if (this.momento === 'pica') {
      this.lucha = pesca.crearLucha(this.pez);
      this.prepararColumna();
      this.cambiarMomento('lucha');
    }
  }

  picar() {
    this.pez = pesca.elegirPez(this.zona.clave);
    this.cambiarMomento('pica');
    this.cameras.main.shake(140, 0.004);
    this.tweens.add({ targets: this.alerta, scale: { from: 0.4, to: 1 }, duration: 180, ease: 'Back.easeOut' });
    // Si no se toca a tiempo, se va.
    this.temporizador = this.time.delayedCall(TIEMPO_PARA_REACCIONAR, () => this.seEscapo('pesca.fallo.tarde'));
  }

  // clave = la frase completa del catálogo que explica por qué se escapó.
  seEscapo(clave) {
    this.cambiarMomento('listo');
    this.guia.cambiarTexto(t(clave));
  }

  pescado() {
    const cm = pesca.medirPez(this.pez);
    const aviso = pesca.anotarCaptura(this.libreta, this.pez, cm);
    this.cambiarMomento('listo');
    this.actualizarLibreta();
    this.mostrarCaptura(this.pez, cm, aviso);
  }

  // ---------- Caña, sedal y corcho ----------

  crearCana() {
    const cana = this.add.graphics().setDepth(2);
    cana.lineStyle(5, COLORES.cafe).lineBetween(MANO.x, MANO.y, PUNTA.x, PUNTA.y);

    this.sedal = this.add.graphics().setDepth(2);

    // Corcho rojo y blanco dibujado con código.
    this.corcho = this.add.container(PUNTA.x, CORCHO_Y, [
      this.add.circle(0, 0, 9, 0xffffff).setStrokeStyle(2, COLORES.cafe),
      this.add.arc(0, 0, 9, 180, 360, false, COLORES.rosa),
    ]).setDepth(3);

    this.alerta = this.add
      .text(PUNTA.x, CORCHO_Y - 58, '!', estiloTexto(64, '#d9737f'))
      .setOrigin(0.5)
      .setStroke('#fff8e7', 8)
      .setDepth(4);
    this.hundimiento = 0;
  }

  // Dibuja el hilo desde la punta de la caña hasta el corcho (o recogido).
  dibujarSedal(yCorcho) {
    this.sedal.clear().lineStyle(2, 0xffffff, 0.9);
    if (yCorcho === null) {
      this.sedal.lineBetween(PUNTA.x, PUNTA.y, PUNTA.x, PUNTA.y + 26);
      return;
    }
    this.corcho.y = yCorcho;
    this.sedal.lineBetween(PUNTA.x, PUNTA.y, PUNTA.x, yCorcho);
  }

  // ---------- Medidor de lanzamiento ----------

  crearMedidor() {
    this.piezasMedidor = [];
    let desde = 0;
    ZONAS.forEach((zona, i) => {
      const x = MEDIDOR.x + desde * MEDIDOR.ancho;
      const ancho = (zona.hasta - desde) * MEDIDOR.ancho;
      this.piezasMedidor.push(
        this.add.rectangle(x, MEDIDOR.y, ancho, MEDIDOR.alto, COLORES_ZONA[i]).setOrigin(0, 0.5).setStrokeStyle(2, COLORES.cafe),
        this.add
          .text(x + ancho / 2, MEDIDOR.y - 22, t(zona.nombre), estiloTexto(17, '#ffffff'))
          .setOrigin(0.5)
          .setStroke('#3f5c96', 4)
      );
      desde = zona.hasta;
    });
    this.piezasMedidor.forEach((pieza) => pieza.setDepth(5));
    this.marcador = this.add.triangle(MEDIDOR.x, MEDIDOR.y, 0, 26, 9, 0, 18, 26, COLORES.mostaza).setStrokeStyle(2, COLORES.cafe).setDepth(6);
  }

  // ---------- Columna de la lucha ----------

  crearColumna() {
    const { x, arriba, alto, ancho } = COLUMNA;
    const centroY = arriba + alto / 2;

    const papel = this.add.rectangle(x + 12, centroY + 2, 110, alto + 64, COLORES.crema).setStrokeStyle(3, COLORES.cafe);
    const agua = this.add.rectangle(x, centroY, ancho, alto, 0x8fb0dc).setStrokeStyle(2, COLORES.cafe);
    this.red = this.add.rectangle(x, 0, ancho - 4, 10, COLORES.verde, 0.85).setOrigin(0.5, 1).setStrokeStyle(2, 0x4d7349);
    this.iconoPez = this.add.image(x, centroY, 'pez-sardina');

    // Barra de captura, al lado.
    const barraX = x + 42;
    const marcoBarra = this.add.rectangle(barraX, centroY, 14, alto, 0xffffff).setStrokeStyle(2, COLORES.cafe);
    this.barraCaptura = this.add.rectangle(barraX, arriba + alto, 10, 10, COLORES.mostaza).setOrigin(0.5, 1);
    this.nombreEnLucha = this.add.text(x + 12, arriba - 16, '???', estiloTexto(17, '#5a3418')).setOrigin(0.5);

    this.piezasColumna = [papel, agua, this.red, this.iconoPez, marcoBarra, this.barraCaptura, this.nombreEnLucha];
    this.piezasColumna.forEach((pieza, i) => pieza.setDepth(10 + i));
  }

  prepararColumna() {
    const conocido = Boolean(this.libreta[this.pez.clave]);
    this.nombreEnLucha.setText(conocido ? t(this.pez.corto) : '???');
    this.iconoPez.setTexture(this.texturaDe(this.pez));
    this.ajustarAncho(this.iconoPez, 38);
    // Si todavía no lo has pescado, solo se ve la sombra.
    if (conocido) this.iconoPez.clearTint();
    else this.iconoPez.setTintFill(0x2f3e63);
    this.red.setSize(COLUMNA.ancho - 4, this.pez.red * COLUMNA.alto).setOrigin(0.5, 1);
    this.dibujarLucha();
  }

  dibujarLucha() {
    const { arriba, alto } = COLUMNA;
    const fondo = arriba + alto;
    this.red.y = fondo - this.lucha.red * alto;
    this.red.setFillStyle(this.lucha.dentro ? COLORES.verde : 0xb7c9b2, 0.85);
    this.iconoPez.y = fondo - this.lucha.pezY * alto;
    this.barraCaptura.setSize(10, Math.max(2, this.lucha.captura * alto)).setOrigin(0.5, 1);
    this.barraCaptura.setFillStyle(this.lucha.captura < 0.25 ? COLORES.rosa : COLORES.mostaza);
  }

  // ---------- Barra superior y controles ----------

  crearBarraSuperior() {
    crearBotonMenu(this, 53, 28);
    crearBotonVersiones(this, ALTO - 62); // más arriba que en los demás juegos: en la esquina está el medidor
    crearBotonPausa(this, 140, 28, () => mostrarPausa(this.carteles, { reglas: () => this.mostrarInstructivo(true) }));

    const textoLibreta = t('pesca.libreta.boton', { hechos: 0, total: PECES.length });
    this.botonLibreta = crearRotuloTocable(this, ANCHO - 76, 28, textoLibreta, () => this.mostrarLibreta(), { hacia: 'abajo' });
    this.actualizarLibreta();

    crearRotuloTocable(this, ANCHO - 32, ALTO - 22, ' ? ', () => this.mostrarInstructivo(), { tamano: LETRA.normal, hacia: 'abajo' });

    this.guia = crearRotulo(this, ANCHO / 2, 74, '', 20);
  }

  actualizarLibreta() {
    this.botonLibreta.cambiarTexto(t('pesca.libreta.boton', { hechos: pesca.especiesPescadas(this.libreta), total: PECES.length }));
  }

  crearControles() {
    // Zona invisible que recibe los toques del juego. Los botones quedan
    // por encima, así que tocarlos no cuenta como lanzar.
    const zona = this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0xffffff, 0).setDepth(1).setInteractive();
    zona.on('pointerdown', () => {
      this.presionando = true;
      this.alTocar();
    });
    this.input.on('pointerup', () => (this.presionando = false));

    this.teclaEspacio = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.teclaEspacio.on('down', () => {
      if (this.capa.length === 0) this.alTocar();
    });
  }

  // ---------- Peces dibujados con código ----------

  // Clave de la imagen de un pez: generada, recorte o dibujo con código.
  texturaDe(pez) {
    // Si hay un dibujo propio de esta captura ('pez-<clave>', ver src/comun/arte.js), se usa ese,
    // aunque la captura tuviera un recorte.
    const propia = `pez-${pez.clave}`;
    if (this.textures.exists(propia)) return propia;
    return pez.calcomania ?? propia;
  }

  // Para los peces sin imagen se pinta una silueta sencilla, mirando a la izquierda.
  crearTexturasDePeces() {
    const formas = {
      normal: { largo: 44, alto: 24 },
      larga: { largo: 52, alto: 16 },
      alta: { largo: 38, alto: 32 },
      redonda: { largo: 34, alto: 32 },
    };
    for (const pez of PECES) {
      const clave = `pez-${pez.clave}`;
      if (pez.calcomania || this.textures.exists(clave)) continue;

      const { largo, alto } = formas[pez.forma];
      const g = this.make.graphics({ add: false });
      const cy = 20;
      g.lineStyle(3, 0xffffff);
      g.fillStyle(pez.color);
      g.fillTriangle(largo - 4, cy, largo + 14, cy - 12, largo + 14, cy + 12); // cola
      g.strokeTriangle(largo - 4, cy, largo + 14, cy - 12, largo + 14, cy + 12);
      g.fillEllipse(largo / 2 + 2, cy, largo, alto); // cuerpo
      g.strokeEllipse(largo / 2 + 2, cy, largo, alto);
      g.fillStyle(0x3a2a1a).fillCircle(12, cy - 3, 2.5); // ojo
      g.generateTexture(clave, largo + 18, 40);
      g.destroy();
    }
  }

  // ---------- Carteles ----------

  mostrarCaptura(pez, cm, aviso) {
    this.abrirCapa();
    const cx = ANCHO / 2;
    const total = pesca.especiesPescadas(this.libreta);
    const completa = total === PECES.length;
    if (completa) marcarCompletado(5);

    const papel = this.add.rectangle(cx, 330, 340, 380, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const titulo = this.add
      .text(cx, 182, t(aviso.nuevo ? 'pesca.captura.nueva' : 'pesca.captura.repetida'), estiloTexto(36, '#5a3418'))
      .setOrigin(0.5);
    const imagen = this.add.image(cx, 280, this.texturaDe(pez));
    this.ajustarAncho(imagen, 120);
    const nombre = this.add.text(cx, 366, t(pez.nombre), estiloTexto(28, '#5a3418')).setOrigin(0.5);

    // Primer renglón: la medida (y si es récord). Segundo: cómo va la libreta (solo si es una especie nueva).
    const renglones = [t(aviso.record ? 'pesca.captura.medida-record' : 'pesca.captura.medida', { cm })];
    if (aviso.nuevo && completa) renglones.push(t('pesca.captura.completa'));
    else if (aviso.nuevo) renglones.push(t('pesca.captura.avance', { hechos: total, total: PECES.length }));
    const detalle = renglones.join('\n');
    const texto = this.add
      .text(cx, 414, detalle, { ...estiloTexto(LETRA.chica, '#d9737f'), align: 'center' })
      .setOrigin(0.5);
    const seguir = crearBoton(this, cx, 480, t('pesca.captura.seguir'), () => this.cerrarCapa());

    this.ponerEnCapa([papel, titulo, imagen, nombre, texto, seguir]);
    this.tweens.add({ targets: imagen, angle: { from: -12, to: 12 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  mostrarLibreta() {
    if (this.capa.length > 0 || this.momento === 'lucha' || this.momento === 'pica') return;
    this.abrirCapa();
    const cx = ANCHO / 2;

    const arriba = ALTO / 2 - LIBRETA.alto / 2;
    const izquierda = cx - LIBRETA.ancho / 2 + LIBRETA.margen;
    const derecha = cx + LIBRETA.ancho / 2 - LIBRETA.margen;
    const papel = this.add.rectangle(cx, ALTO / 2, LIBRETA.ancho, LIBRETA.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const textoTitulo = t('pesca.libreta.titulo', { hechos: pesca.especiesPescadas(this.libreta), total: PECES.length });
    const titulo = this.add.text(cx, arriba + LIBRETA.yTitulo, textoTitulo, estiloTexto(28, '#5a3418')).setOrigin(0.5);
    const piezas = [papel, titulo];

    // Una fila por captura: su dibujo, su nombre y, a la derecha, cuántas van y el récord
    // (o en qué zona vive, si todavía no se ha pescado).
    PECES.forEach((pez, i) => {
      const y = arriba + LIBRETA.primera + i * LIBRETA.fila + LIBRETA.fila / 2;
      const dato = this.libreta[pez.clave];
      const zona = t(ZONAS.find((z) => z.clave === pez.zona).dentro);

      const raya = this.add.rectangle(cx, y - LIBRETA.fila / 2, derecha - izquierda, 2, COLORES.mostaza, 0.6);
      const imagen = this.add.image(izquierda + LIBRETA.icono / 2, y, this.texturaDe(pez));
      this.ajustarAncho(imagen, LIBRETA.icono);
      if (!dato) imagen.setTintFill(0xc9b08f);
      const textoPie = dato ? t('pesca.libreta.dato', { veces: dato.veces, cm: dato.record }) : t('pesca.libreta.zona', { zona });
      const pie = this.add.text(derecha, y, textoPie, estiloTexto(LETRA.chica, '#8a6a4a')).setOrigin(1, 0.5);
      // El nombre va en un solo renglón; si no cabe junto al dato, se encoge lo justo.
      const nombre = this.add.text(izquierda + LIBRETA.icono + 12, y, dato ? t(pez.nombre) : '???', estiloTexto(LETRA.chica, '#5a3418')).setOrigin(0, 0.5);
      const sitio = pie.x - pie.width - 12 - nombre.x;
      if (nombre.width > sitio) nombre.setScale(sitio / nombre.width);
      piezas.push(raya, imagen, nombre, pie);
    });

    // Si algún pez es un temporal hecho con IA, la libreta lo dice: no son dibujos de ella.
    if (hayGeneradasEn('pesca')) {
      piezas.push(this.add.text(cx, arriba + LIBRETA.yNota, t('pesca.libreta.ia'), estiloTexto(LETRA.chica, '#8a6a4a')).setOrigin(0.5));
    }

    piezas.push(crearBoton(this, cx, arriba + LIBRETA.yBoton, t('comun.cerrar'), () => this.cerrarCapa(), 160));
    this.ponerEnCapa(piezas);
  }

  // enPausa = true cuando se abre desde el cartel de pausa (lo reemplaza).
  mostrarInstructivo(enPausa = false) {
    if (!enPausa && (this.capa.length > 0 || this.momento === 'lucha' || this.momento === 'pica')) return;
    mostrarInstructivo(this.carteles, enPausa ? { ...REGLAS, boton: t('comun.seguir') } : REGLAS);
  }

  // Atajos al cartel de esta escena.
  get capa() {
    return this.carteles.piezas;
  }

  abrirCapa() {
    this.carteles.abrir();
  }

  ponerEnCapa(piezas) {
    this.carteles.poner(piezas);
  }

  cerrarCapa() {
    this.carteles.cerrar();
  }

  // Pone una imagen a un ancho dado sin deformarla. Si es más alta que ancha, se ajusta
  // por el alto: así un dibujo alargado hacia arriba tampoco se sale de su sitio.
  ajustarAncho(imagen, ancho) {
    imagen.setScale(ancho / Math.max(imagen.width, imagen.height));
  }
}
