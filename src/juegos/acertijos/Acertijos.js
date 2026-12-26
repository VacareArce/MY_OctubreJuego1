// Escena de la aventura de acertijos: dibuja lo que dice el estado de la partida y responde a los toques.
//
// Los datos del capítulo están en capitulos/ y lo que pasa al tocar cada cosa lo deciden las reglas
// (reglas.js). Para cambiar de lugar se guarda, se hace un fundido y la escena empieza otra vez, sin
// pasarle datos: al empezar siempre lee la partida guardada (guardado.js).
//
// Todavía no sale en el menú: se abre con ?nivel=Acertijos en la dirección (docs/motor-de-acertijos.md).
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { Carteles, mostrarPausa } from '../../comun/carteles.js';
import { crearBoton, crearBotonPausa, crearRotulo, hacerTocable } from '../../comun/interfaz.js';
import { cajaDe } from '../../comun/formas.js';
import { activa } from '../../comun/desarrollo.js';
import { t } from '../../comun/idioma.js';
import { mostrarDialogo } from '../aventura/dialogo.js';
import { CAPITULO_1 as CAPITULO } from './capitulos/capitulo-1.js';
import { BOCETOS_1 as BOCETOS } from './capitulos/capitulo-1-bocetos.js';
import { crearPartida, irA, lugarDe, metas, terminado, tocar, zonaEn, zonasDe } from './reglas.js';
import { cargar, guardar } from './guardado.js';
import { encajar } from './encaje.js';
import { ponerDibujo } from './Boceto.js';

// Medidas de la escena, en píxeles del juego (la pantalla mide 540 x 675).
const BARRA = { y: 30, xPausa: 32 }; // la barra de arriba y el botón de pausa (desde su cartel se sale al menú)
const META = {
  radio: 22, // cada meta es un redondel con su dibujo
  margen: 10, // espacio entre la última y el borde derecho
  separacion: 50, // de centro a centro
  icono: 40, // lado del cuadro donde cabe el dibujo
  velo: 0.65, // qué tanto se tapa el dibujo de una meta que falta, para que se vea apagada (de 0 a 1)
  crece: 1.3, // al encenderse da un salto hasta este tamaño (con más, se saldría de la pantalla)
  duracion: 260, // milisegundos de ida (y otros tantos de vuelta)
};
const SALIDA = {
  margen: 6, // espacio entre el letrero y el borde de la pantalla
  yArriba: 108, // altura de un letrero de 'arriba': debajo de la barra
  yAbajo: 584, // altura de un letrero de 'abajo': deja libre la franja donde irá la bandeja (etapa 3)
  hueco: '    ', // espacios que dejan sitio a la flecha dentro del letrero
  flecha: 9, // largo de la flecha dibujada
  xFlecha: 14, // distancia de la flecha al borde del letrero
};
// Hacia dónde apunta la flecha de cada lado, en grados (0 = hacia la derecha).
const GIRO_FLECHA = { derecha: 0, abajo: 90, izquierda: 180, arriba: -90 };
const DIALOGO_ARRIBA_DESDE_Y = 540; // si lo que se tocó está más abajo que esto, el diálogo de abajo lo taparía: va arriba
const PROFUNDIDAD = { barra: 20, adornos: 25, guias: 30 }; // los carteles van desde 60
const FUNDIDO = { r: 247, g: 236, b: 214, entrada: 350, salida: 300 }; // el color es el papel; tiempos en milisegundos
const TOQUE = { radio: 16, escala: 1.8, duracion: 260 }; // el aro que aparece donde se toca
const ESTRELLAS = { cantidad: 6, alcance: 52, duracion: 520 }; // las estrellitas de una meta que se enciende
// El cartel de final. Las alturas se cuentan desde el centro del papel.
const CARTEL_FINAL = {
  ancho: 420,
  alto: 330,
  margen: 24,
  yTitulo: -118,
  yTexto: -44,
  yMenu: 46,
  yReiniciar: 114,
  anchoBoton: 260,
  espera: 500, // milisegundos que tardan los botones en aparecer y en responder
};

export default class Acertijos extends Phaser.Scene {
  constructor() {
    super('Acertijos');
  }

  create() {
    this.time.paused = false; // por si se salió con un cartel abierto
    // La pantalla está siempre en UN modo, y solo responde lo que es de ese modo:
    //   'cambiando'  = entrando o saliendo de un lugar: no responde nada
    //   'explorando' = se tocan las zonas, las salidas y la pausa
    //   'dialogo'    = alguien habla: un toque pasa a la línea siguiente
    //   'pausa'      = el cartel de pausa
    //   'final'      = el cartel de final
    this.modo = 'cambiando';
    // El cartel de pausa se abre y se cierra por su cuenta (también con «Ver la pantalla»): por eso el
    // modo «pausa» lo ponen y lo quitan los propios carteles.
    this.carteles = new Carteles(this, {
      alAbrir: () => {
        if (this.modo === 'explorando') this.modo = 'pausa';
      },
      alCerrar: () => {
        if (this.modo === 'pausa') this.modo = 'explorando';
      },
    });
    this.estado = cargar(CAPITULO);
    this.lugar = lugarDe(CAPITULO, this.estado.lugar);
    this.insignias = []; // las metas que se ven arriba (ver pintarMetas)
    this.encaje = encajar(CAPITULO.dibujo); // pasa las coordenadas del dibujo a la pantalla, y al revés

    // Detrás de todo, un papel del tamaño de la pantalla que recibe los toques.
    this.add
      .rectangle(0, 0, ANCHO, ALTO, COLORES.papel)
      .setOrigin(0)
      .setInteractive()
      .on('pointerdown', (puntero) => this.alTocar(puntero.worldX, puntero.worldY));
    ponerDibujo(this, this.lugar.fondo, BOCETOS, CAPITULO.dibujo).setPosition(this.encaje.x, this.encaje.y).setScale(this.encaje.escala);

    crearBotonPausa(this, BARRA.xPausa, BARRA.y, () => this.abrirPausa());
    crearRotulo(this, ANCHO / 2, BARRA.y, t(this.lugar.nombre));
    this.crearSalidas();
    this.pintarMetas();
    if (activa('debug')) this.dibujarGuias();

    this.cameras.main.fadeIn(FUNDIDO.entrada, FUNDIDO.r, FUNDIDO.g, FUNDIDO.b);
    this.cameras.main.once('camerafadeincomplete', () => this.seguir());
  }

  // Lo que toca cuando no hay nada abierto: explorar o, si ya están todas las metas, el final.
  // Pasa también al volver a una partida terminada: así nadie se queda sin ver el final.
  seguir() {
    if (terminado(CAPITULO, this.estado)) this.mostrarFinal();
    else this.modo = 'explorando';
  }

  // ---------- Lo que se ve ----------

  // Un letrero tocable en el borde por cada salida, con una flecha hacia donde lleva.
  crearSalidas() {
    for (const salida of this.lugar.salidas) {
      // La flecha va a la derecha del nombre solo cuando la salida es por la derecha.
      const aLaDerecha = salida.lado === 'derecha';
      const nombre = t(lugarDe(CAPITULO, salida.hacia).nombre);
      const rotulo = crearRotulo(this, 0, 0, aLaDerecha ? nombre + SALIDA.hueco : SALIDA.hueco + nombre);
      const papel = rotulo.list[0];
      const mitad = SALIDA.flecha / 2;
      const flecha = this.add.triangle((aLaDerecha ? 1 : -1) * (papel.width / 2 - SALIDA.xFlecha), 0, -mitad, -mitad, -mitad, mitad, mitad, 0, COLORES.cafe);
      flecha.setOrigin(0).setAngle(GIRO_FLECHA[salida.lado]);
      rotulo.add(flecha);

      // `donde` es una altura o una distancia desde la izquierda, según el lado; la otra medida la pone el borde.
      const punto = this.encaje.aPantalla(salida.donde, salida.donde);
      const [izquierda, derecha] = [SALIDA.margen + papel.width / 2, ANCHO - SALIDA.margen - papel.width / 2];
      const x = { izquierda, derecha }[salida.lado] ?? Phaser.Math.Clamp(punto.x, izquierda, derecha);
      const y = { arriba: SALIDA.yArriba, abajo: SALIDA.yAbajo }[salida.lado] ?? punto.y;
      rotulo.setPosition(x, y);
      // La zona de toque crece hacia el dibujo, no hacia la barra ni hacia la franja de abajo.
      hacerTocable(papel, () => this.cruzar(salida), { hacia: { arriba: 'abajo', abajo: 'arriba' }[salida.lado] });
    }
  }

  // Las metas, arriba a la derecha: apagadas las que faltan y encendidas las que ya están listas.
  pintarMetas() {
    this.insignias.forEach((insignia) => insignia.destroy());
    this.insignias = metas(CAPITULO, this.estado).map(({ icono, lista }, i, todas) => {
      const redondel = this.add.circle(0, 0, META.radio, lista ? COLORES.mostaza : COLORES.crema).setStrokeStyle(lista ? 4 : 2, COLORES.cafe);
      const piezas = [redondel, ponerDibujo(this, icono, BOCETOS, { ancho: META.icono, alto: META.icono }, { centrado: true })];
      if (!lista) {
        piezas.push(this.add.circle(0, 0, META.radio - 1, COLORES.crema, META.velo));
      } else {
        // Una marca de «listo», para que no dependa solo del color.
        const marca = this.add.graphics();
        marca.fillStyle(COLORES.verde).fillCircle(0, 0, 9).lineStyle(2, COLORES.crema).strokeCircle(0, 0, 9);
        marca.lineStyle(3, COLORES.crema).strokePoints([{ x: -4, y: 0 }, { x: -1, y: 4 }, { x: 5, y: -4 }]);
        piezas.push(marca.setPosition(META.radio * 0.75, META.radio * 0.75));
      }
      const x = ANCHO - META.margen - META.radio - (todas.length - 1 - i) * META.separacion;
      return this.add.container(x, BARRA.y, piezas).setDepth(PROFUNDIDAD.barra);
    });
  }

  // Vuelve a pintar las metas y celebra las que acaban de encenderse (las que no lo estaban en `antes`).
  encenderMetas(antes) {
    this.pintarMetas();
    const estaban = metas(CAPITULO, antes);
    metas(CAPITULO, this.estado).forEach((meta, i) => {
      if (!meta.lista || estaban[i].lista) return;
      const insignia = this.insignias[i];
      this.tweens.add({ targets: insignia, scale: META.crece, duration: META.duracion, yoyo: true, ease: 'Sine.easeOut' });
      this.estrellas(insignia.x, insignia.y);
    });
  }

  // Solo con ?debug: el contorno de cada zona con su nombre, para ajustar las formas.
  dibujarGuias() {
    const { x, y, escala, aPantalla } = this.encaje;
    const guia = this.add.graphics().setPosition(x, y).setScale(escala).setDepth(PROFUNDIDAD.guias).lineStyle(2, 0xff00ff);
    for (const { clave, forma } of zonasDe(CAPITULO, this.estado)) {
      const caja = cajaDe(forma);
      if (forma.elipse) guia.strokeEllipse(caja.cx, caja.cy, caja.ancho, caja.alto);
      else guia.strokePoints(forma.puntos.map((punto) => ({ x: punto[0], y: punto[1] })), true);
      const centro = aPantalla(caja.cx, caja.cy);
      this.add.text(centro.x, centro.y, clave, estiloTexto(LETRA.desarrollo, '#ff00ff')).setOrigin(0.5).setStroke('#fff8e7', 3).setDepth(PROFUNDIDAD.guias);
    }
  }

  // ---------- Toques ----------

  // Llega un toque en un punto de la pantalla.
  alTocar(px, py) {
    const { x, y } = this.encaje.aDibujo(px, py);
    const zona = zonaEn(CAPITULO, this.estado, x, y);
    if (activa('debug')) {
      console.log(`[acertijos] toque en (${Math.round(x)}, ${Math.round(y)}) del dibujo · ${this.lugar.clave} · ${zona ? zona.clave : 'sin zona'} · ${this.modo}`);
    }
    if (this.modo !== 'explorando') return;
    this.ondita(px, py);
    if (zona) this.tocarZona(zona);
  }

  // Aplica las reglas a la zona tocada y muestra lo que pasó.
  tocarZona(zona) {
    const antes = this.estado;
    const { estado, resultado } = tocar(CAPITULO, antes, zona.clave);
    if (resultado.tipo === 'nada') return;
    if (resultado.tipo === 'acierto') {
      // Se guarda antes de animar: así no se pierde si se sale a medias.
      this.estado = estado;
      guardar(CAPITULO, estado);
      this.encenderMetas(antes);
    }
    const { cx, cy } = cajaDe(zona.forma);
    this.hablar(resultado.dice, this.encaje.aPantalla(cx, cy).y > DIALOGO_ARRIBA_DESDE_Y);
  }

  hablar(lineas, arriba) {
    this.modo = 'dialogo';
    mostrarDialogo(this.carteles, lineas, { arriba, alTerminar: () => this.seguir() });
  }

  // Cruza una salida: se guarda y la escena empieza otra vez en el lugar nuevo.
  cruzar(salida) {
    if (this.modo !== 'explorando') return;
    this.estado = irA(CAPITULO, this.estado, salida.hacia);
    guardar(CAPITULO, this.estado);
    this.reiniciarConFundido();
  }

  reiniciarConFundido() {
    this.modo = 'cambiando';
    this.cameras.main.fadeOut(FUNDIDO.salida, FUNDIDO.r, FUNDIDO.g, FUNDIDO.b);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
  }

  // ---------- Carteles ----------

  abrirPausa() {
    if (this.modo !== 'explorando') return;
    mostrarPausa(this.carteles, { destino: 'Menu' });
  }

  // El cartel de final, provisional: el de verdad llega en la etapa 8.
  mostrarFinal() {
    this.modo = 'final';
    const [cx, cy, m] = [ANCHO / 2, ALTO / 2, CARTEL_FINAL];
    this.carteles.abrir();
    const texto = { ...estiloTexto(LETRA.normal, '#8a6a4a'), align: 'center', wordWrap: { width: m.ancho - m.margen * 2 } };
    this.carteles.poner([
      this.add.rectangle(cx, cy, m.ancho, m.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
      this.add.text(cx, cy + m.yTitulo, t('acertijos.fin.titulo'), estiloTexto(LETRA.titulo, '#5a3418')).setOrigin(0.5),
      this.add.text(cx, cy + m.yTexto, t('acertijos.fin.texto'), texto).setOrigin(0.5),
    ]);
    // Los botones se crean después que el papel: en un cartel, lo que se crea después queda encima.
    const botones = [
      crearBoton(this, cx, cy + m.yMenu, t('comun.salirMenu'), () => this.scene.start('Menu'), m.anchoBoton),
      crearBoton(this, cx, cy + m.yReiniciar, t('acertijos.fin.reiniciar'), () => this.empezarDeNuevo(), m.anchoBoton),
    ];
    this.carteles.poner(botones);
    // El cartel sale con el mismo toque que cierra el diálogo. Los botones aparecen poco a poco y no responden
    // hasta que terminan: así unos toques rápidos de más no pulsan «Empezar de nuevo» sin querer.
    const papeles = botones.map((boton) => boton.list[0]); // lo que se toca de un botón es su papel
    papeles.forEach((papel) => papel.disableInteractive());
    this.tweens.add({
      targets: botones,
      alpha: { from: 0, to: 1 },
      duration: m.espera,
      onComplete: () => papeles.forEach((papel) => papel.setInteractive()),
    });
  }

  // Cambia la partida del capítulo por una nueva.
  empezarDeNuevo() {
    guardar(CAPITULO, crearPartida(CAPITULO));
    this.carteles.cerrar();
    this.reiniciarConFundido();
  }

  // ---------- Adornos ----------

  // Un aro que se abre donde se tocó, para que se note que el toque llegó.
  ondita(x, y) {
    const aro = this.add.circle(x, y, TOQUE.radio).setStrokeStyle(3, COLORES.mostaza).setDepth(PROFUNDIDAD.adornos);
    this.tweens.add({ targets: aro, scale: TOQUE.escala, alpha: 0, duration: TOQUE.duracion, onComplete: () => aro.destroy() });
  }

  // Unas estrellitas que salen de un punto hacia todos lados.
  estrellas(x, y) {
    for (let i = 0; i < ESTRELLAS.cantidad; i++) {
      const angulo = (Math.PI * 2 * i) / ESTRELLAS.cantidad;
      const estrella = this.add.star(x, y, 5, 5, 11, COLORES.mostaza).setStrokeStyle(2, COLORES.crema).setDepth(PROFUNDIDAD.adornos);
      this.tweens.add({
        targets: estrella,
        x: x + Math.cos(angulo) * ESTRELLAS.alcance,
        y: y + Math.sin(angulo) * ESTRELLAS.alcance,
        alpha: 0,
        angle: 180,
        duration: ESTRELLAS.duracion,
        ease: 'Cubic.easeOut',
        onComplete: () => estrella.destroy(),
      });
    }
  }
}
