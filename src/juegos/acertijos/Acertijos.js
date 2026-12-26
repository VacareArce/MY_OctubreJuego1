// Escena de la aventura de acertijos: dibuja lo que dice el estado de la partida y responde a los toques.
//
// Los datos del capítulo están en capitulos/ y lo que pasa al tocar cada cosa lo deciden las reglas
// (reglas.js). Para cambiar de lugar o de hora se guarda, se hace un fundido y la escena empieza otra vez,
// sin pasarle datos: al empezar siempre lee la partida guardada (guardado.js).
//
// Todavía no sale en el menú: se abre con ?nivel=Acertijos en la dirección (docs/motor-de-acertijos.md).
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, MARCA as FIRMA, estiloTexto } from '../../comun/config.js'; // aquí MARCA es otra cosa: los brillos
import { Carteles, mostrarPausa } from '../../comun/carteles.js';
import { hayGeneradasEn } from '../../comun/generadas.js';
import { esDeLosAcertijos, pedirImagenesUnaVez } from '../../comun/imagenes.js';
import { crearBotonPausa, crearRotulo, hacerTocable } from '../../comun/interfaz.js';
import { cajaDe } from '../../comun/formas.js';
import { activa } from '../../comun/desarrollo.js';
import { t } from '../../comun/idioma.js';
import { mostrarDialogo } from '../aventura/dialogo.js';
import { CAPITULO_1 as CAPITULO } from './capitulos/capitulo-1.js';
import { BOCETOS_1 as BOCETOS } from './capitulos/capitulo-1-bocetos.js';
import {
  abrirObjeto, acertijosAbiertos, apuntarEntrada, crearPartida, faltaLaEntrada, irA, irAlPaso, llevados, lugarDe, metas, objetoDe, paginas, pedirPista, pistasPedidas, resolver, seCumple, terminado, tocar, vistaDe,
  zonaEn, zonasDe,
} from './reglas.js';
import { cargar, guardar } from './guardado.js';
import { encajar } from './encaje.js';
import { BARRA, haciaDeSalida, puntoDeSalida, SALIDA, textoDeSalida, VISTA } from './letreros.js';
import { ponerBrillos, ponerDibujo } from './Boceto.js';
import Bandeja from './Bandeja.js';
import Candado from './Candado.js';
import { nombrarMetas, senalar } from './Comienzo.js';
import Cuaderno, { BotonCuaderno } from './Cuaderno.js';
import { montarPaso, mostrarCartelDeFin } from './FinCapitulo.js';
import Persecucion from './Persecucion.js';
import Pistas, { crearBotonPistas } from './Pistas.js';
import Vista from './Vista.js';

// Medidas de la escena, en píxeles del juego (la pantalla mide 540 x 675). Las de la barra, los letreros de las
// salidas y la bandeja están en letreros.js, porque el revisor también las usa.
const META = {
  radio: 22, // cada meta es un redondel con su dibujo
  margen: 10, // espacio entre la última y el borde derecho
  separacion: 50, // de centro a centro
  velo: 0.65, // qué tanto se tapa el dibujo de una meta que falta, para que se vea apagada (de 0 a 1)
  crece: 1.3, // al encenderse da un salto hasta este tamaño (con más, se saldría de la pantalla)
  duracion: 260, // milisegundos de ida (y otros tantos de vuelta)
};
// Hacia dónde apunta la flecha de cada lado, en grados (0 = hacia la derecha).
const GIRO_FLECHA = { derecha: 0, abajo: 90, izquierda: 180, arriba: -90 };
const DIALOGO_ARRIBA_DESDE_Y = 540; // si lo que se tocó está más abajo que esto, el diálogo de abajo lo taparía: va arriba
// El dibujo del lugar está en 0 y los carteles van desde 60. `escudo` es lo que tapa los toques un momento, también los de un cartel.
const PROFUNDIDAD = { gatos: 0.5, velo: 1, brillos: 1.5, marcas: 2, barra: 20, adornos: 25, guias: 30, escudo: 90 };
// De noche, los lugares se ven a través de un velo azul, el mismo de la campaña (aventura/Aventura.js).
const NOCHE = { color: 0x1b2a5a, alfa: 0.38 };
// El fundido al cambiar de lugar o de hora. Tiempos en milisegundos.
const FUNDIDO = {
  color: { dia: [247, 236, 214], noche: [27, 42, 90] }, // rojo, verde y azul: de día es el papel; de noche, el azul del velo
  entrada: 350,
  salida: 300,
  salidaDormir: 900, // al cambiar de hora va más despacio: es quedarse dormido
};
// De aquí sale volando lo que se consigue en una vista de cerca, al cerrarla: la página que se acaba de dibujar.
const CENTRO_DE_VISTA = { x: VISTA.dibujo.x + VISTA.dibujo.ancho / 2, y: VISTA.dibujo.y + VISTA.dibujo.alto / 2 };
// Milisegundos que tarda la pantalla en responder después de abrir o cerrar algo de cerca. Los botones de abajo de una vista caen
// encima de la bandeja, y los del cuaderno, encima de los del candado: sin esta espera, un doble toque abriría el mapa y lo
// cerraría, o al revés. Y el que pide una pista se saltaría lo que dice el gato.
const ESPERA_DE_VISTA = 350;
// En el final, lo que se ve cada escena sin nadie que hable todavía, en milisegundos: así se nota qué cambió.
const RESPIRO = 700;
const TOQUE = { radio: 16, escala: 1.8, duracion: 260 }; // el aro que aparece donde se toca
// El brillo que marca cada sitio donde se puede usar el objeto seleccionado. Todos iguales: ninguno dice cuál es el bueno.
const MARCA = { puntas: 4, dentro: 5, fuera: 15, alfaMinimo: 0.35, duracion: 700 }; // late entre opaco y alfaMinimo
const ESTRELLAS = { cantidad: 6, alcance: 52, duracion: 520 }; // las estrellitas de una meta que se enciende

export default class Acertijos extends Phaser.Scene {
  constructor() {
    super('Acertijos');
    // ¿Hay una hoja del cuaderno sin ver? No se guarda, pero está aquí y no en create() para que dure al cambiar de lugar.
    this.hojaNueva = false;
    // Qué paso del final toca contar (el primero es el 0), o null si ya se contó y solo queda el cartel de fin. Está aquí por lo
    // mismo: al cambiar de lugar o de hora el final sigue por donde iba. Tampoco se guarda: al recargar la página con el
    // capítulo terminado, sale el cartel.
    this.pasoDelFinal = null;
  }

  // Las imágenes de esta aventura no se bajan al arrancar el juego, sino al entrar aquí, y todas de una vez: así no se espera
  // al llegar a cada lugar. Al cambiar de lugar o de hora la escena empieza otra vez, pero ya no pide nada: si alguna no bajó,
  // el juego sigue sin ella (Boceto.js) hasta que se vuelva a cargar la página.
  preload() {
    pedirImagenesUnaVez(this, esDeLosAcertijos);
    if (this.load.list.size === 0) return;
    // Mientras bajan, lo mismo que al arrancar el juego. Después lo tapa el papel de create().
    this.add.text(ANCHO / 2, ALTO / 2, t('comun.cargando', { marca: FIRMA }), estiloTexto(LETRA.chica)).setOrigin(0.5);
  }

  create() {
    this.time.paused = false; // por si se salió con un cartel abierto
    // La pantalla está siempre en UN modo, y solo responde lo que es de ese modo:
    //   'cambiando'  = entrando o saliendo de un lugar, o cambiando de hora: no responde nada
    //   'explorando' = se tocan las zonas, las salidas, la bandeja, el cuaderno, las pistas y la pausa
    //   'usando'     = igual, pero con un objeto seleccionado: al tocar el dibujo, se usa ahí
    //   'animando'   = algo se mueve solo (un objeto que vuela, un gato que salta), o algo de cerca se acaba de abrir o de
    //                  cerrar: no responde nada
    //   'dialogo'    = alguien habla, o se cuenta el comienzo o el final: un toque pasa a la línea siguiente
    //   'vista'      = algo se ve de cerca: solo responde su botón de volver
    //   'candado'    = el candado, de cerca: responden sus ruedas y sus botones
    //   'cuaderno'   = el cuaderno abierto: solo responden sus botones
    //   'pistas'     = la hoja de las pistas: solo responden sus botones
    //   'pausa'      = el cartel de pausa
    //   'final'      = el cartel de fin del capítulo
    this.modo = 'cambiando';
    // El cartel de pausa se abre y se cierra por su cuenta (también con «Ver la pantalla»): por eso el
    // modo «pausa» lo ponen y lo quitan los propios carteles.
    this.carteles = new Carteles(this, {
      alAbrir: () => {
        if (this.responde()) this.modo = 'pausa';
      },
      alCerrar: () => {
        if (this.modo === 'pausa') this.explorar();
      },
    });
    this.estado = cargar(CAPITULO);
    if (!terminado(CAPITULO, this.estado)) this.pasoDelFinal = 0; // cuando se termine, el final se cuenta desde el principio
    this.lugar = lugarDe(CAPITULO, this.estado.lugar);
    this.fondo = []; // el dibujo del lugar y, aparte, lo que en él brilla (ver pintarLugar)
    this.insignias = []; // las metas que se ven arriba (ver pintarMetas)
    this.marcas = []; // los brillos de los sitios donde usar un objeto (ver pintarMarcas)
    this.guias = []; // solo con ?debug (ver pintarGuias)
    this.vista = null; // lo que se está viendo de cerca: una Vista, un Candado o la hoja de las Pistas
    this.quitarPaso = null; // la función que quita lo que puso el paso del final que se está contando
    this.encaje = encajar(CAPITULO.dibujo); // pasa las coordenadas del dibujo a la pantalla, y al revés

    // Detrás de todo, un papel del tamaño de la pantalla que recibe los toques.
    this.add
      .rectangle(0, 0, ANCHO, ALTO, COLORES.papel)
      .setOrigin(0)
      .setInteractive()
      .on('pointerdown', (puntero) => this.alTocar(puntero.worldX, puntero.worldY));
    this.pintarLugar();
    this.ponerGatos();
    if (this.estado.momento === 'noche') this.add.rectangle(0, 0, ANCHO, ALTO, NOCHE.color, NOCHE.alfa).setOrigin(0).setDepth(PROFUNDIDAD.velo);

    crearBotonPausa(this, BARRA.xPausa, BARRA.y, () => this.abrirPausa());
    if (paginas(CAPITULO, this.estado).length === 0) this.hojaNueva = false; // se empezó de nuevo
    this.botonCuaderno = new BotonCuaderno(this, { nueva: this.hojaNueva, alPulsar: () => this.responde() && this.abrirCuaderno() });
    crearBotonPistas(this, () => this.responde() && this.abrirPistas());
    crearRotulo(this, ANCHO / 2, BARRA.y, t(this.lugar.nombre));
    this.crearSalidas();
    this.pintarMetas();
    this.bandeja = new Bandeja(this, this.loQueLleva(), {
      dibujar: (icono) => this.dibujar(icono),
      alTocar: (objeto) => this.tocarObjeto(objeto),
    });
    this.pintarGuias();
    if (terminado(CAPITULO, this.estado)) this.esconderInterfaz();

    this.cameras.main.fadeIn(FUNDIDO.entrada, ...FUNDIDO.color[this.estado.momento]);
    this.cameras.main.once('camerafadeincomplete', () => this.seguir());
  }

  // Lo que toca cuando no hay nada abierto: explorar. Pero en una partida nueva va antes el comienzo y, si ya están todas las
  // metas, el final (o su cartel, al volver a una partida terminada).
  seguir() {
    if (terminado(CAPITULO, this.estado)) {
      this.esconderInterfaz();
      this.contarFinal();
    } else if (faltaLaEntrada(CAPITULO, this.estado)) {
      this.contarEntrada();
    } else {
      this.explorar();
    }
  }

  // Vuelve a responder a los toques, con el objeto que siga seleccionado, si hay alguno.
  explorar() {
    this.modo = this.bandeja.elegido ? 'usando' : 'explorando';
    this.pintarMarcas();
    this.pintarGuias();
  }

  // ¿Se puede tocar ahora el dibujo, una salida, la bandeja, el cuaderno, las pistas o la pausa?
  responde() {
    return this.modo === 'explorando' || this.modo === 'usando';
  }

  // Los objetos que se llevan ahora, como están en los datos.
  loQueLleva() {
    return llevados(CAPITULO, this.estado).map((clave) => objetoDe(CAPITULO, clave));
  }

  // ---------- Lo que se ve ----------

  // ¿Se pinta ahora esta pieza de un boceto? Solo si se cumple su `requiere`.
  seVe(pieza) {
    return seCumple(CAPITULO, this.estado, pieza.requiere);
  }

  // Pone un dibujo del capítulo, con las piezas que ahora se ven. Queda en la esquina de la pantalla: quien lo pide lo coloca.
  dibujar(clave) {
    return ponerDibujo(this, clave, BOCETOS, { seVe: (pieza) => this.seVe(pieza) });
  }

  // El dibujo del lugar y, por encima del velo de la noche, lo que en él brilla. Se vuelven a pintar cuando se hace algo,
  // por si con eso aparece o desaparece una pieza.
  pintarLugar() {
    this.fondo.forEach((dibujo) => dibujo.destroy());
    const brillos = ponerBrillos(this, this.lugar.fondo, BOCETOS, { seVe: (pieza) => this.seVe(pieza) }).setDepth(PROFUNDIDAD.brillos);
    this.fondo = [this.dibujar(this.lugar.fondo), brillos];
    this.fondo.forEach((dibujo) => dibujo.setPosition(this.encaje.x, this.encaje.y).setScale(this.encaje.escala));
  }

  // Los gatos que se mueven por el lugar, cada uno en el centro de su forma y con su ancho.
  ponerGatos() {
    this.gatos = {};
    for (const { clave, imagen, forma } of this.lugar.gatos ?? []) {
      const { cx, cy, ancho } = cajaDe(forma);
      const { x, y } = this.encaje.aPantalla(cx, cy);
      const gato = this.add.image(x, y, imagen).setDepth(PROFUNDIDAD.gatos);
      this.gatos[clave] = new Persecucion(this, gato.setScale((ancho * this.encaje.escala) / gato.width));
    }
  }

  // Con un objeto seleccionado, un brillo en cada opción de los grupos donde se usa. Solo en los grupos: en una
  // zona suelta, la marca diría la respuesta.
  pintarMarcas() {
    this.tweens.killTweensOf(this.marcas); // su latido no termina solo
    this.marcas.forEach((marca) => marca.destroy());
    const { elegido } = this.bandeja;
    const opciones = elegido ? zonasDe(CAPITULO, this.estado, elegido).filter((zona) => zona.grupo) : [];
    this.marcas = opciones.map(({ forma }) => {
      const { cx, cy } = cajaDe(forma);
      const { x, y } = this.encaje.aPantalla(cx, cy);
      return this.add.star(x, y, MARCA.puntas, MARCA.dentro, MARCA.fuera, COLORES.crema).setStrokeStyle(2, COLORES.mostaza).setDepth(PROFUNDIDAD.marcas);
    });
    if (this.marcas.length > 0) this.tweens.add({ targets: this.marcas, alpha: MARCA.alfaMinimo, duration: MARCA.duracion, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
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
    this.insignias = metas(CAPITULO, this.estado).map(({ clave, icono, lista }, i, todas) => {
      const redondel = this.add.circle(0, 0, META.radio);
      const velo = this.add.circle(0, 0, META.radio - 1, COLORES.crema, META.velo);
      const x = ANCHO - META.margen - META.radio - (todas.length - 1 - i) * META.separacion;
      const insignia = this.add.container(x, BARRA.y, [redondel, this.dibujar(icono), velo]).setDepth(PROFUNDIDAD.barra).setName(clave);
      // Cambia solo cómo se ve: en el comienzo, una meta se enciende un momento sin estar lista (Comienzo.js).
      insignia.encender = (si) => {
        redondel.setFillStyle(si ? COLORES.mostaza : COLORES.crema).setStrokeStyle(si ? 4 : 2, COLORES.cafe);
        velo.setVisible(!si);
      };
      insignia.encender(lista);
      if (lista) {
        // Una marca de «listo», para que no dependa solo del color.
        const marca = this.add.graphics();
        marca.fillStyle(COLORES.verde).fillCircle(0, 0, 9).lineStyle(2, COLORES.crema).strokeCircle(0, 0, 9);
        marca.lineStyle(3, COLORES.crema).strokePoints([{ x: -4, y: 0 }, { x: -1, y: 4 }, { x: 5, y: -4 }]);
        insignia.add(marca.setPosition(META.radio * 0.75, META.radio * 0.75));
      }
      return insignia;
    });
  }

  // El salto que da una meta al encenderse.
  saltar(insignia) {
    this.tweens.add({ targets: insignia, scale: META.crece, duration: META.duracion, yoyo: true, ease: 'Sine.easeOut' });
  }

  // Vuelve a pintar las metas y celebra las que acaban de encenderse (las que no lo estaban en `antes`).
  encenderMetas(antes) {
    this.pintarMetas();
    const estaban = metas(CAPITULO, antes);
    metas(CAPITULO, this.estado).forEach((meta, i) => {
      if (!meta.lista || estaban[i].lista) return;
      const insignia = this.insignias[i];
      this.saltar(insignia);
      this.estrellas(insignia.x, insignia.y);
    });
  }

  // Quita de la vista los botones de la barra, el nombre del lugar, los letreros y la bandeja. Es para el final, cuando ya no
  // responden: el barco se va, y un letrero hacia el muelle no tendría sentido. Las metas, encendidas, se quedan.
  esconderInterfaz() {
    const esInterfaz = (cosa) => cosa.depth >= PROFUNDIDAD.barra && !this.insignias.includes(cosa);
    this.children.list.filter(esInterfaz).forEach((cosa) => cosa.setVisible(false));
  }

  // Solo con ?debug: el contorno de cada zona con su nombre, para ajustar las formas. Se repinta cuando se
  // hace algo o se selecciona un objeto: con eso puede aparecer o desaparecer una zona.
  pintarGuias() {
    if (!activa('debug')) return;
    this.guias.forEach((pieza) => pieza.destroy());
    const { x, y, escala, aPantalla } = this.encaje;
    const guia = this.add.graphics().setPosition(x, y).setScale(escala).setDepth(PROFUNDIDAD.guias).lineStyle(2, 0xff00ff);
    this.guias = [guia];
    for (const { clave, forma } of zonasDe(CAPITULO, this.estado, this.bandeja.elegido)) {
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
    const zona = zonaEn(CAPITULO, this.estado, x, y, this.bandeja.elegido);
    if (activa('debug')) {
      console.log(`[acertijos] toque en (${Math.round(x)}, ${Math.round(y)}) del dibujo · ${this.lugar.clave} · ${zona ? zona.clave : 'sin zona'} · ${this.modo}`);
    }
    if (!this.responde()) return;
    this.ondita(px, py);
    this.tocarZona(zona, { x: px, y: py });
  }

  // Toca la casilla de un objeto. Uno que se mira de cerca se abre; cualquier otro queda seleccionado o, si ya lo estaba, se
  // suelta. En los dos casos, el que estuviera seleccionado antes deja de estarlo.
  tocarObjeto(objeto) {
    if (!this.responde()) return;
    const seAbre = Boolean(objetoDe(CAPITULO, objeto).vista);
    this.bandeja.elegir(seAbre || objeto === this.bandeja.elegido ? null : objeto);
    this.explorar();
    if (seAbre) this.verDeCerca(abrirObjeto(CAPITULO, this.estado, objeto));
  }

  // Aplica las reglas a lo que se tocó y muestra lo que pasó. `zona` es null si ahí no hay ninguna, y `toque`, el
  // punto de la pantalla: con un objeto seleccionado, un sitio vacío también responde.
  tocarZona(zona, toque) {
    const { estado, resultado } = tocar(CAPITULO, this.estado, zona?.clave, this.bandeja.elegido);
    if (resultado.tipo === 'nada') return;
    const caja = zona && cajaDe(zona.forma);
    const sitio = caja ? this.encaje.aPantalla(caja.cx, caja.cy) : toque;
    const arriba = sitio.y > DIALOGO_ARRIBA_DESDE_Y;
    if (resultado.tipo === 'momento') {
      // Primero se habla y después cambia la hora: hasta que la pantalla funde, sigue siendo la que se ve.
      this.hablar(resultado.dice, arriba, () => this.pasarA(estado, FUNDIDO.salidaDormir));
      return;
    }
    if (resultado.tipo === 'candado') {
      this.abrirCandado(resultado, sitio);
      return;
    }
    if (resultado.vista) {
      this.verDeCerca({ estado, resultado });
      return;
    }
    const antes = this.estado;
    const seHizo = this.anotar(estado);
    // Lo que se ve después del toque (o cuando llega el gato, si salta) y lo que se dice.
    const contar = (alTerminar) => {
      if (seHizo) this.mostrarLoHecho(antes, sitio, (llegaAlgo) => this.hablar(resultado.dice, arriba || llegaAlgo, alTerminar));
      else this.hablar(resultado.dice, arriba, alTerminar);
    };
    const gato = this.gatos[zona?.grupo?.persigue];
    if (gato && ['acierto', 'error'].includes(resultado.tipo)) this.perseguir(gato, sitio, contar);
    else contar();
  }

  // Pasa a `estado`, si es otro porque se hizo una acción, y lo guarda antes de animar nada: así no se pierde si se sale a
  // medias. Devuelve si se hizo algo.
  anotar(estado) {
    if (estado === this.estado) return false; // las reglas devuelven el mismo si no cambia nada
    this.estado = estado;
    guardar(CAPITULO, estado);
    // Lo usado ya no está seleccionado. Su casilla sigue marcada hasta mostrarLoHecho: apagarla ahora diría, antes
    // de que llegue el gato, que ese era el sitio bueno.
    this.bandeja.elegido = null;
    return true;
  }

  // Lo que cambia en la pantalla al hacer una acción: el dibujo, las metas, el cuaderno y la bandeja, donde la casilla de
  // lo que se usó deja de verse marcada. La página o el objeto nuevos llegan volando desde `sitio`. Al acabar llama a
  // `alTerminar` y le dice si llegó algo a la bandeja (y entonces el diálogo no debe taparla).
  mostrarLoHecho(antes, sitio, alTerminar) {
    this.modo = 'animando';
    this.bandeja.elegir(null);
    this.pintarMarcas();
    this.pintarLugar();
    this.pintarGuias();
    this.encenderMetas(antes);
    const lleva = this.loQueLleva();
    const llegaAlgo = lleva.some(({ clave }) => !llevados(CAPITULO, antes).includes(clave));
    const actualizarBandeja = () => this.bandeja.actualizar(lleva, sitio, () => alTerminar(llegaAlgo));
    if (paginas(CAPITULO, this.estado).length > paginas(CAPITULO, antes).length) {
      this.hojaNueva = true;
      this.botonCuaderno.recibir(sitio, actualizarBandeja);
    } else {
      actualizarBandeja();
    }
  }

  // La luz va hasta `sitio` y el gato salta detrás. Al llegar se hace `contar`, y después vuelve a donde estaba.
  perseguir(gato, sitio, contar) {
    this.modo = 'animando';
    this.marcas.forEach((marca) => marca.setVisible(false));
    gato.ir(sitio, () =>
      contar(() => {
        this.modo = 'animando';
        gato.volver(() => this.seguir());
      })
    );
  }

  // Muestra un diálogo. Al terminar se sigue explorando, o se hace lo que diga `alTerminar`.
  hablar(lineas, arriba, alTerminar = () => this.seguir()) {
    this.modo = 'dialogo';
    mostrarDialogo(this.carteles, lineas, { arriba, alTerminar });
  }

  // Cruza una salida hacia otro lugar.
  cruzar(salida) {
    if (!this.responde()) return;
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

  // ---------- De cerca ----------

  // Lo que se hace al tocar un botón de una vista, pero solo si la pantalla está en ese modo.
  soloEn(modo, hacer) {
    return () => {
      if (this.modo === modo) hacer();
    };
  }

  // Al abrir o cerrar algo de cerca: la pantalla no responde a nada durante un momento, y después se hace `hacer`.
  trasUnMomento(hacer, cuanto = ESPERA_DE_VISTA) {
    this.modo = 'animando';
    this.time.delayedCall(cuanto, hacer);
  }

  cerrarVista() {
    this.vista.cerrar();
    this.vista = null;
  }

  // Abre la vista de una zona o de un objeto, con lo que dijeron las reglas al tocarlo. Lo que se dice sale encima de la vista;
  // lo que cambia en la pantalla espera a que se cierre, que es cuando se ve.
  verDeCerca({ estado, resultado }) {
    const antes = this.estado;
    const seHizo = this.anotar(estado);
    const seguir = () => this.trasUnMomento(() => this.seguir());
    this.abrirVista(resultado.vista, resultado.dice, () => (seHizo ? this.mostrarLoHecho(antes, CENTRO_DE_VISTA, seguir) : seguir()));
  }

  // Abre una vista (su clave, en los datos) y, encima, dice lo que haya que decir. `alCerrar` es lo que pasa al volver.
  abrirVista(clave, lineas, alCerrar) {
    const volver = () => {
      this.cerrarVista();
      alCerrar();
    };
    this.vista = new Vista(this, { botones: [['acertijos.vista.volver', this.soloEn('vista', volver)]] });
    this.vista.poner(this.dibujar(vistaDe(CAPITULO, clave).fondo));
    this.hablar(lineas, false, () =>
      this.trasUnMomento(() => {
        this.modo = 'vista';
      })
    );
  }

  // Abre el candado de una acción. `sitio` es dónde está en el lugar: de ahí sale lo que haya dentro.
  abrirCandado({ accion, candado }, sitio) {
    this.trasUnMomento(() => {
      this.modo = 'candado';
    });
    const volver = () => {
      this.cerrarVista();
      this.trasUnMomento(() => this.seguir());
    };
    this.vista = new Candado(this, {
      datos: candado,
      fondo: this.dibujar(candado.fondo),
      dibujar: (clave) => this.dibujar(clave),
      responde: () => this.modo === 'candado',
      alProbar: (respuesta) => this.probarCandado(accion, respuesta, sitio),
      botones: [
        ['acertijos.cuaderno.abrir', this.soloEn('candado', () => this.abrirCuaderno())],
        ['acertijos.vista.volver', this.soloEn('candado', volver)],
      ],
    });
  }

  // Prueba a abrir el candado con lo que enseñan sus ruedas. Si no es, se sacude, se dice y sigue como estaba.
  probarCandado(accion, respuesta, sitio) {
    const antes = this.estado;
    const { estado, resultado } = resolver(CAPITULO, antes, accion, respuesta);
    this.modo = 'animando';
    if (resultado.tipo !== 'acierto') {
      this.vista.sacudir(() =>
        this.hablar(resultado.dice, false, () => {
          this.modo = 'candado';
        })
      );
      return;
    }
    this.estado = estado;
    guardar(CAPITULO, estado); // antes de animar, como en anotar
    this.vista.abrirse(() => {
      this.cerrarVista();
      this.mostrarLoHecho(antes, sitio, (llegaAlgo) => this.hablar(resultado.dice, llegaAlgo || sitio.y > DIALOGO_ARRIBA_DESDE_Y));
    });
  }

  // Abre el cuaderno, desde el lugar o delante del candado. Al cerrarlo se vuelve a donde se estaba: el candado sigue
  // debajo, con las ruedas como se dejaron.
  abrirCuaderno() {
    const delanteDe = this.modo;
    this.trasUnMomento(() => {
      this.modo = 'cuaderno';
    });
    this.hojaNueva = false;
    this.botonCuaderno.marcar(false);
    const cuaderno = new Cuaderno(this, paginas(CAPITULO, this.estado), {
      dibujar: (clave) => this.dibujar(clave),
      responde: () => this.modo === 'cuaderno',
      alCerrar: () => {
        cuaderno.cerrar();
        this.trasUnMomento(() => {
          this.modo = delanteDe;
        });
      },
    });
  }

  // Abre la hoja de las pistas, con los acertijos que se pueden intentar ahora. Al cerrarla se sigue como se estaba, también con
  // un objeto seleccionado.
  abrirPistas() {
    const responder = () =>
      this.trasUnMomento(() => {
        this.modo = 'pistas';
      });
    this.vista = new Pistas(this, {
      acertijos: acertijosAbiertos(CAPITULO, this.estado),
      pedidas: (clave) => pistasPedidas(CAPITULO, this.estado, clave),
      responde: () => this.modo === 'pistas',
      alPasar: responder,
      alPedir: (acertijo) => this.darPista(acertijo, responder),
      alCerrar: () => {
        this.cerrarVista();
        this.trasUnMomento(() => this.seguir());
      },
    });
    responder();
  }

  // Da la pista siguiente de un acertijo: queda guardada, la dice un gato y, al cerrar el diálogo, está escrita en la hoja.
  // Después se hace `alTerminar`.
  darPista(acertijo, alTerminar) {
    const { estado, resultado } = pedirPista(CAPITULO, this.estado, acertijo.clave);
    this.estado = estado;
    guardar(CAPITULO, estado); // antes de que hable, como en anotar
    this.trasUnMomento(() =>
      this.hablar(resultado.dice, false, () => {
        this.vista.ensenar(acertijo);
        alTerminar();
      })
    );
  }

  // ---------- El comienzo y el final ----------

  // Cuenta unas líneas del comienzo o del final, de una en una, y después hace `alTerminar`. Se pasan tocando, como en cualquier
  // diálogo, pero cada una tarda un momento en responder: así un doble toque no se salta la siguiente.
  contar([linea, ...siguientes], arriba, alTerminar) {
    this.hablar([linea], arriba, () => (siguientes.length > 0 ? this.contar(siguientes, arriba, alTerminar) : alTerminar()));
    // Una capa que no se ve, por encima del diálogo, que se queda con los toques. Se quita con un `tween` porque el reloj de la
    // escena está parado mientras hay un diálogo.
    const escudo = this.add.zone(0, 0, ANCHO, ALTO).setOrigin(0).setDepth(PROFUNDIDAD.escudo).setInteractive();
    this.tweens.addCounter({ from: 0, to: 1, duration: ESPERA_DE_VISTA, onComplete: () => escudo.destroy() });
  }

  // Cuenta el comienzo del capítulo desde el paso número `cual`. Se apunta al acabar: si se recarga a mitad, se cuenta otra vez.
  contarEntrada(cual = 0) {
    const paso = CAPITULO.entrada[cual];
    if (!paso) {
      this.estado = apuntarEntrada(CAPITULO, this.estado);
      guardar(CAPITULO, this.estado);
      this.trasUnMomento(() => this.seguir());
      return;
    }
    const { senala, enciende, dice } = paso;
    const sitio = senala && this.sitioDe(senala);
    const quitar = [
      sitio && senalar(this, sitio),
      enciende && nombrarMetas(this, enciende.map((clave) => this.insignias.find((insignia) => insignia.name === clave)), (insignia) => this.saltar(insignia)),
    ].filter(Boolean);
    // El diálogo va arriba, debajo de las metas: abajo taparía el baúl.
    this.contar(dice, true, () => {
      quitar.forEach((quitarlo) => quitarlo());
      this.contarEntrada(cual + 1);
    });
  }

  // Dónde está en la pantalla, y cuánto mide, algo que ahora se puede tocar en este lugar (su clave). Si no está, null.
  sitioDe(clave) {
    const zona = zonasDe(CAPITULO, this.estado).find((una) => una.clave === clave);
    if (!zona) return null;
    const { cx, cy, ancho, alto } = cajaDe(zona.forma);
    return { ...this.encaje.aPantalla(cx, cy), ancho: ancho * this.encaje.escala, alto: alto * this.encaje.escala };
  }

  // Cuenta el paso del final que toca y después los siguientes, hasta el cartel de fin. Si un paso es en otro lugar o a otra hora,
  // va allí: la escena empieza otra vez y sigue por ese mismo paso.
  contarFinal() {
    const cual = this.pasoDelFinal;
    const paso = cual === null ? null : CAPITULO.final?.[cual];
    const estado = paso ? irAlPaso(CAPITULO, this.estado, cual) : this.estado;
    if (estado !== this.estado) {
      this.pasarA(estado, FUNDIDO.salidaDormir);
      return;
    }
    this.quitarPaso?.();
    this.quitarPaso = null;
    if (!paso) {
      this.pasoDelFinal = null;
      this.modo = 'final';
      mostrarCartelDeFin(this.carteles, { numero: CAPITULO.numero, nombre: CAPITULO.nombre, alReiniciar: () => this.empezarDeNuevo() });
      return;
    }
    const [dibujoDelLugar, brillos] = this.fondo;
    const gatos = Object.values(this.gatos).map((persecucion) => persecucion.gato);
    this.quitarPaso = montarPaso(this, { dibujo: paso.vista && this.dibujar(vistaDe(CAPITULO, paso.vista).fondo), gesto: paso.gesto, capas: [[dibujoDelLugar, ...gatos], [brillos]] });
    this.trasUnMomento(
      () =>
        this.contar(paso.dice, false, () => {
          this.pasoDelFinal = cual + 1;
          this.contarFinal();
        }),
      RESPIRO
    );
  }

  // Cambia la partida del capítulo por una nueva.
  empezarDeNuevo() {
    this.carteles.cerrar();
    this.pasarA(crearPartida(CAPITULO));
  }

  // ---------- Carteles ----------

  abrirPausa() {
    if (!this.responde()) return;
    // Si algún dibujo es un temporal hecho con IA, la pausa lo dice: no son dibujos de mayedecolores.
    mostrarPausa(this.carteles, { destino: 'Menu', nota: hayGeneradasEn('acertijos') ? 'acertijos.pausa.ia' : undefined });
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
