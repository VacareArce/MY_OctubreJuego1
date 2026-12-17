// Nivel 5 · La pesca, sobre la ilustración del barco (día 11).
//
// Cada intento tiene cuatro momentos (this.momento):
//   'listo'     → toca para empezar a lanzar
//   'lanzando'  → un medidor va y viene; al tocar se decide qué tan lejos cae
//   'esperando' → el corcho flota hasta que algo pica
//   'pica'      → ¡hay que tocar rápido!
//   'lucha'     → tira y afloja: mantén presionado para subir la red
// Las reglas están en utilidades/pesca.js; aquí solo se dibujan.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, estiloTexto } from '../config.js';
import { PECES, ZONAS } from '../datos/peces.js';
import { crearBoton, crearRotulo, crearBotonMenu, crearBotonVersiones } from '../utilidades/interfaz.js';
import { marcarCompletado } from '../utilidades/progreso.js';
import * as pesca from '../utilidades/pesca.js';

const LLAVE_INSTRUCTIVO = 'dias-de-gatos.pesca.instructivo';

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

export default class NivelPesca extends Phaser.Scene {
  constructor() {
    super('NivelPesca');
  }

  create() {
    this.time.paused = false; // por si se salió con un cartel abierto
    this.libreta = pesca.cargarLibreta();
    this.momento = 'listo';
    this.presionando = false;
    this.capa = [];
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
    if (!this.instructivoVisto()) this.mostrarInstructivo();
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
      if (resultado === 'escapo') this.seEscapo('¡Se soltó!');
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

    const textos = {
      listo: 'Toca para lanzar el anzuelo',
      lanzando: 'Toca otra vez: orilla, media u honda',
      esperando: `Zona ${this.zona?.nombre.toLowerCase()}. Espera a que pique…`,
      pica: '¡PICA! ¡Toca ya!',
      lucha: 'Mantén presionado para subir la red',
    };
    this.guia.cambiarTexto(textos[momento]);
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
      this.seEscapo('¡Muy pronto!');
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
    this.temporizador = this.time.delayedCall(TIEMPO_PARA_REACCIONAR, () => this.seEscapo('Se fue… ¡toca más rápido!'));
  }

  seEscapo(mensaje) {
    this.cambiarMomento('listo');
    this.guia.cambiarTexto(`${mensaje} Toca para lanzar`);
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
          .text(x + ancho / 2, MEDIDOR.y - 22, zona.nombre, estiloTexto(17, '#ffffff'))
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
    this.nombreEnLucha.setText(conocido ? this.pez.nombre.split(' ')[0] : '???');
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
    crearBotonMenu(this, 52, 28);
    crearBotonVersiones(this);

    this.botonLibreta = crearRotulo(this, ANCHO - 76, 28, 'Libreta 0/9', 18);
    this.botonLibreta.list[0].setInteractive({ useHandCursor: true });
    this.botonLibreta.list[0].on('pointerdown', () => this.mostrarLibreta());
    this.actualizarLibreta();

    const ayuda = crearRotulo(this, ANCHO - 30, ALTO - 24, ' ? ', 22);
    ayuda.list[0].setInteractive({ useHandCursor: true });
    ayuda.list[0].on('pointerdown', () => this.mostrarInstructivo());

    this.guia = crearRotulo(this, ANCHO / 2, 74, '', 20);
  }

  actualizarLibreta() {
    this.botonLibreta.cambiarTexto(`Libreta ${pesca.especiesPescadas(this.libreta)}/${PECES.length}`);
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
    return pez.calcomania ?? `pez-${pez.clave}`;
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
      .text(cx, 182, aviso.nuevo ? '¡Pesca nueva!' : '¡Lo pescaste!', estiloTexto(36, '#5a3418'))
      .setOrigin(0.5);
    const imagen = this.add.image(cx, 280, this.texturaDe(pez));
    this.ajustarAncho(imagen, 120);
    const nombre = this.add.text(cx, 366, pez.nombre, estiloTexto(28, '#5a3418')).setOrigin(0.5);

    let detalle = `${cm} cm`;
    if (aviso.record) detalle += ' · ¡nuevo récord!';
    if (aviso.nuevo && completa) detalle += '\n¡Libreta completa!';
    else if (aviso.nuevo) detalle += `\n${total} de ${PECES.length} en la libreta`;
    const texto = this.add
      .text(cx, 414, detalle, { ...estiloTexto(20, '#d9737f'), align: 'center' })
      .setOrigin(0.5);
    const seguir = crearBoton(this, cx, 480, 'Seguir pescando', () => this.cerrarCapa());

    this.ponerEnCapa([papel, titulo, imagen, nombre, texto, seguir]);
    this.tweens.add({ targets: imagen, angle: { from: -12, to: 12 }, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  mostrarLibreta() {
    if (this.capa.length > 0 || this.momento === 'lucha' || this.momento === 'pica') return;
    this.abrirCapa();
    const cx = ANCHO / 2;

    const papel = this.add.rectangle(cx, 338, 490, 590, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const titulo = this.add
      .text(cx, 76, `Libreta de pesca · ${pesca.especiesPescadas(this.libreta)} de ${PECES.length}`, estiloTexto(28, '#5a3418'))
      .setOrigin(0.5);
    const piezas = [papel, titulo];

    PECES.forEach((pez, i) => {
      const x = 112 + (i % 3) * 158;
      const y = 172 + Math.floor(i / 3) * 150;
      const dato = this.libreta[pez.clave];
      const zona = ZONAS.find((z) => z.clave === pez.zona).nombre.toLowerCase();

      const tarjeta = this.add.rectangle(x, y, 146, 138, 0xffffff).setStrokeStyle(2, COLORES.cafe);
      const imagen = this.add.image(x, y - 30, this.texturaDe(pez));
      this.ajustarAncho(imagen, 62);
      if (!dato) imagen.setTintFill(0xc9b08f);
      const nombre = this.add
        .text(x, y + 16, dato ? pez.nombre : '???', { ...estiloTexto(17, '#5a3418'), align: 'center', wordWrap: { width: 138 } })
        .setOrigin(0.5, 0);
      const pie = this.add
        .text(x, y + 62, dato ? `×${dato.veces} · récord ${dato.record} cm` : `zona ${zona}`, estiloTexto(14, '#8a6a4a'))
        .setOrigin(0.5, 1);
      piezas.push(tarjeta, imagen, nombre, pie);
    });

    piezas.push(crearBoton(this, cx, 596, 'Cerrar', () => this.cerrarCapa(), 160));
    this.ponerEnCapa(piezas);
  }

  instructivoVisto() {
    try {
      return localStorage.getItem(LLAVE_INSTRUCTIVO) === 'si';
    } catch {
      return true;
    }
  }

  mostrarInstructivo() {
    if (this.capa.length > 0 || this.momento === 'lucha' || this.momento === 'pica') return;
    this.abrirCapa();
    const cx = ANCHO / 2;

    const papel = this.add.rectangle(cx, 330, 470, 540, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const titulo = this.add.text(cx, 96, 'Cómo pescar', estiloTexto(34, '#5a3418')).setOrigin(0.5);
    const piezas = [papel, titulo];

    const pasos = [
      ['1', 'Toca para lanzar. Toca otra vez para\nelegir la zona: orilla, media u honda.'],
      ['2', 'Espera quieto. Cuando salga el «!»,\n¡toca rápido!'],
      ['3', 'Mantén presionado para subir la red\nverde y suelta para que baje.'],
      ['4', 'Mantén al pez dentro de la red hasta\nllenar la barra amarilla.'],
      ['5', 'En lo hondo viven los más difíciles.\n¡Completa la libreta!'],
    ];
    pasos.forEach(([numero, texto], i) => {
      const y = 166 + i * 76;
      piezas.push(
        this.add.circle(78, y, 20, COLORES.mostaza).setStrokeStyle(2, COLORES.cafe),
        this.add.text(78, y - 1, numero, estiloTexto(24, '#5a3418')).setOrigin(0.5),
        this.add.text(112, y, texto, estiloTexto(19, '#5a3418')).setOrigin(0, 0.5).setLineSpacing(-4)
      );
    });

    piezas.push(
      crearBoton(this, cx, 556, '¡A pescar!', () => {
        try {
          localStorage.setItem(LLAVE_INSTRUCTIVO, 'si');
        } catch {
          // Sin permiso para guardar: se volverá a mostrar la próxima vez.
        }
        this.cerrarCapa();
      })
    );
    this.ponerEnCapa(piezas);
  }

  // Oscurece la escena y pone el juego en espera mientras haya un cartel.
  abrirCapa() {
    this.cerrarCapa();
    this.time.paused = true;
    const velo = this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x3a2a1a, 0.55).setInteractive();
    this.ponerEnCapa([velo]);
  }

  ponerEnCapa(piezas) {
    piezas.forEach((pieza) => pieza.setDepth(60 + this.capa.length + 1));
    this.capa.push(...piezas);
  }

  cerrarCapa() {
    this.capa.forEach((pieza) => pieza.destroy());
    this.capa = [];
    this.time.paused = false;
    this.presionando = false;
  }

  // Pone una imagen a un ancho dado sin deformarla.
  ajustarAncho(imagen, ancho) {
    imagen.setScale(ancho / imagen.width);
  }
}
