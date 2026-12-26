// Escena de la aventura de acertijos: dibuja lo que dice el estado de la partida y responde a los toques.
//
// Los datos del capítulo están en capitulos/ y lo que pasa al tocar cada cosa lo deciden las reglas
// (reglas.js). Para cambiar de lugar o de hora se guarda, se hace un fundido y la escena empieza otra vez,
// sin pasarle datos: al empezar siempre lee la partida guardada (guardado.js).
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
import { crearPartida, irA, lugarDe, metas, seCumple, terminado, tocar, zonaEn, zonasDe } from './reglas.js';
import { cargar, guardar } from './guardado.js';
import { encajar } from './encaje.js';
import { BARRA, haciaDeSalida, puntoDeSalida, SALIDA, textoDeSalida } from './letreros.js';
import { ponerDibujo } from './Boceto.js';

// Medidas de la escena, en píxeles del juego (la pantalla mide 540 x 675). Las de la barra y los letreros de las
// salidas están en letreros.js, porque el revisor también las usa.
const META = {
  radio: 22, // cada meta es un redondel con su dibujo
  margen: 10, // espacio entre la última y el borde derecho
  separacion: 50, // de centro a centro
  icono: 40, // lado del cuadro donde cabe el dibujo
  velo: 0.65, // qué tanto se tapa el dibujo de una meta que falta, para que se vea apagada (de 0 a 1)
  crece: 1.3, // al encenderse da un salto hasta este tamaño (con más, se saldría de la pantalla)
  duracion: 260, // milisegundos de ida (y otros tantos de vuelta)
};
// Hacia dónde apunta la flecha de cada lado, en grados (0 = hacia la derecha).
const GIRO_FLECHA = { derecha: 0, abajo: 90, izquierda: 180, arriba: -90 };
const DIALOGO_ARRIBA_DESDE_Y = 540; // si lo que se tocó está más abajo que esto, el diálogo de abajo lo taparía: va arriba
const PROFUNDIDAD = { velo: 1, barra: 20, adornos: 25, guias: 30 }; // el dibujo del lugar está en 0 y los carteles van desde 60
// De noche, los lugares se ven a través de un velo azul, el mismo de la campaña (aventura/Aventura.js).
const NOCHE = { color: 0x1b2a5a, alfa: 0.38 };
// El fundido al cambiar de lugar o de hora. Tiempos en milisegundos.
const FUNDIDO = {
  color: { dia: [247, 236, 214], noche: [27, 42, 90] }, // rojo, verde y azul: de día es el papel; de noche, el azul del velo
  entrada: 350,
  salida: 300,
  salidaDormir: 900, // al cambiar de hora va más despacio: es quedarse dormido
};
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
    //   'cambiando'  = entrando o saliendo de un lugar, o cambiando de hora: no responde nada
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
    this.fondo = null; // el dibujo del lugar (ver pintarLugar)
    this.insignias = []; // las metas que se ven arriba (ver pintarMetas)
    this.guias = []; // solo con ?debug (ver pintarGuias)
    this.encaje = encajar(CAPITULO.dibujo); // pasa las coordenadas del dibujo a la pantalla, y al revés

    // Detrás de todo, un papel del tamaño de la pantalla que recibe los toques.
    this.add
      .rectangle(0, 0, ANCHO, ALTO, COLORES.papel)
      .setOrigin(0)
      .setInteractive()
      .on('pointerdown', (puntero) => this.alTocar(puntero.worldX, puntero.worldY));
    this.pintarLugar();
    if (this.estado.momento === 'noche') this.add.rectangle(0, 0, ANCHO, ALTO, NOCHE.color, NOCHE.alfa).setOrigin(0).setDepth(PROFUNDIDAD.velo);

    crearBotonPausa(this, BARRA.xPausa, BARRA.y, () => this.abrirPausa());
    crearRotulo(this, ANCHO / 2, BARRA.y, t(this.lugar.nombre));
    this.crearSalidas();
    this.pintarMetas();
    this.pintarGuias();

    this.cameras.main.fadeIn(FUNDIDO.entrada, ...FUNDIDO.color[this.estado.momento]);
    this.cameras.main.once('camerafadeincomplete', () => this.seguir());
  }

  // Lo que toca cuando no hay nada abierto: explorar o, si ya están todas las metas, el final.
  // Pasa también al volver a una partida terminada: así nadie se queda sin ver el final.
  seguir() {
    if (terminado(CAPITULO, this.estado)) this.mostrarFinal();
    else this.modo = 'explorando';
  }

  // ---------- Lo que se ve ----------

  // Pone un dibujo del capítulo. De un boceto se pintan solo las piezas cuyo `requiere` se cumple ahora.
  dibujar(clave, tamano, opciones) {
    return ponerDibujo(this, clave, BOCETOS, tamano, { ...opciones, seVe: (pieza) => seCumple(CAPITULO, this.estado, pieza.requiere) });
  }

  // El dibujo del lugar. Se vuelve a pintar cuando se hace algo, por si con eso aparece o desaparece una pieza.
  pintarLugar() {
    this.fondo?.destroy();
    this.fondo = this.dibujar(this.lugar.fondo, CAPITULO.dibujo).setPosition(this.encaje.x, this.encaje.y).setScale(this.encaje.escala);
  }

  // Un letrero tocable en el borde por cada salida, con una flecha hacia donde lleva.
  crearSalidas() {
    for (const salida of this.lugar.salidas) {
      const rotulo = crearRotulo(this, 0, 0, textoDeSalida(salida, t(lugarDe(CAPITULO, salida.hacia).nombre)));
      const papel = rotulo.list[0];
      const mitad = SALIDA.flecha / 2;
      const flecha = this.add.triangle((salida.lado === 'derecha' ? 1 : -1) * (papel.width / 2 - SALIDA.xFlecha), 0, -mitad, -mitad, -mitad, mitad, mitad, 0, COLORES.cafe);
      flecha.setOrigin(0).setAngle(GIRO_FLECHA[salida.lado]);
      rotulo.add(flecha);

      const { x, y } = puntoDeSalida(salida, papel.width, this.encaje);
      rotulo.setPosition(x, y);
      hacerTocable(papel, () => this.cruzar(salida), { hacia: haciaDeSalida(salida) });
    }
  }

  // Las metas, arriba a la derecha: apagadas las que faltan y encendidas las que ya están listas.
  pintarMetas() {
    this.insignias.forEach((insignia) => insignia.destroy());
    this.insignias = metas(CAPITULO, this.estado).map(({ icono, lista }, i, todas) => {
      const redondel = this.add.circle(0, 0, META.radio, lista ? COLORES.mostaza : COLORES.crema).setStrokeStyle(lista ? 4 : 2, COLORES.cafe);
      const piezas = [redondel, this.dibujar(icono, { ancho: META.icono, alto: META.icono }, { centrado: true })];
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

  // Solo con ?debug: el contorno de cada zona con su nombre, para ajustar las formas. Se repinta cuando se
  // hace algo, igual que el dibujo: con eso puede aparecer o desaparecer una zona.
  pintarGuias() {
    if (!activa('debug')) return;
    this.guias.forEach((pieza) => pieza.destroy());
    const { x, y, escala, aPantalla } = this.encaje;
    const guia = this.add.graphics().setPosition(x, y).setScale(escala).setDepth(PROFUNDIDAD.guias).lineStyle(2, 0xff00ff);
    this.guias = [guia];
    for (const { clave, forma } of zonasDe(CAPITULO, this.estado)) {
      const caja = cajaDe(forma);
      if (forma.elipse) guia.strokeEllipse(caja.cx, caja.cy, caja.ancho, caja.alto);
      else guia.strokePoints(forma.puntos.map((punto) => ({ x: punto[0], y: punto[1] })), true);
      const centro = aPantalla(caja.cx, caja.cy);
      this.guias.push(this.add.text(centro.x, centro.y, clave, estiloTexto(LETRA.desarrollo, '#ff00ff')).setOrigin(0.5).setStroke('#fff8e7', 3).setDepth(PROFUNDIDAD.guias));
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
    const { cx, cy } = cajaDe(zona.forma);
    const arriba = this.encaje.aPantalla(cx, cy).y > DIALOGO_ARRIBA_DESDE_Y;
    if (resultado.tipo === 'momento') {
      // Primero se habla y después cambia la hora: hasta que la pantalla funde, sigue siendo la que se ve.
      this.hablar(resultado.dice, arriba, () => this.pasarA(estado, FUNDIDO.salidaDormir));
      return;
    }
    if (resultado.tipo === 'acierto') {
      // Se guarda antes de animar: así no se pierde si se sale a medias.
      this.estado = estado;
      guardar(CAPITULO, estado);
      this.pintarLugar();
      this.pintarGuias();
      this.encenderMetas(antes);
    }
    this.hablar(resultado.dice, arriba);
  }

  // Muestra un diálogo. Al terminar se sigue explorando, o se hace lo que diga `alTerminar`.
  hablar(lineas, arriba, alTerminar = () => this.seguir()) {
    this.modo = 'dialogo';
    mostrarDialogo(this.carteles, lineas, { arriba, alTerminar });
  }

  // Cruza una salida hacia otro lugar.
  cruzar(salida) {
    if (this.modo !== 'explorando') return;
    this.pasarA(irA(CAPITULO, this.estado, salida.hacia));
  }

  // Cambia la partida por `estado` (otro lugar, otra hora o una nueva): se guarda, la pantalla funde y la escena
  // empieza otra vez. Mientras tanto no responde ningún toque.
  pasarA(estado, duracion = FUNDIDO.salida) {
    this.modo = 'cambiando';
    this.estado = estado;
    guardar(CAPITULO, estado);
    this.cameras.main.fadeOut(duracion, ...FUNDIDO.color[estado.momento]);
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
    this.carteles.cerrar();
    this.pasarA(crearPartida(CAPITULO));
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
