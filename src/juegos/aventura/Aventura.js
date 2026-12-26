// Escena de la campaña: la aventura de los encargos, que dibuja lo que dice el estado guardado.
//
// Cada lugar es una ilustración con zonas que se tocan (ver lugares.js). Las reglas (reglas.js) dicen
// qué pasa al tocar una zona; esta escena solo lo dibuja y lo anima, y guarda la partida (guardado.js).
// Para cambiar de lugar se guarda, se hace un fundido y se reinicia la escena, sin pasarle datos:
// al empezar siempre lee el estado guardado.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { Carteles, instructivoVisto, mostrarInstructivo, mostrarPausa } from '../../comun/carteles.js';
import { crearBoton, crearRotulo, crearRotuloTocable, crearBotonPausa, hacerTocable } from '../../comun/interfaz.js';
import { marcarCompletado } from '../../comun/progreso.js';
import { activa } from '../../comun/desarrollo.js';
import { idioma, t } from '../../comun/idioma.js';
import { ponerMusica } from '../../comun/sonido.js';
import { CAMPANA } from '../../menu/minijuegos.js';
import { LUGAR, LUGARES } from './lugares.js';
import { OBJETO } from './objetos.js';
import { ENCARGOS, ENCARGO } from './encargos.js';
import { PERSONAJE } from './personajes.js';
import { zonaEn, zonasDe, fondoDe, tocarZona, irA, viajarA, salidasAbiertas, pistas, objetivo, encargosCumplidos, todoCumplido, estadoDelEncargo, tiene } from './reglas.js';
import { abrirPuerta, cerrarPuerta } from './puerta.js';
import { cargar, guardar, borrar } from './guardado.js';
import Inventario from './Inventario.js';
import { mostrarDialogo } from './dialogo.js';

// Medidas de la escena, en píxeles del juego (la pantalla mide 540 x 675).
const BARRA = {
  y: 30, // altura de la barra de arriba
  xPausa: 32, // botón de pausa (desde su cartel se sale al menú: en un teléfono no caben los dos botones)
  separacion: 14, // espacio entre el botón de pausa y el de «Mapa» (la zona de toque de la pausa es más ancha que su dibujo)
  margenDerecho: 10, // espacio entre el rótulo de encargos y el borde derecho
};
// El rótulo que dice qué toca hacer: empieza debajo de la barra y, si la frase es larga, ocupa dos renglones.
const GUIA = { arriba: 56, ancho: 520 };
const SALIDA = {
  margen: 6, // espacio entre el letrero y el borde de la pantalla
  yArriba: 146, // altura de un letrero de salida 'arriba' (su posición en x sale de los datos): debajo de la guía
  yAbajo: 584, // altura de un letrero de salida 'abajo'
  hueco: '    ', // espacios que dejan sitio a la flecha dentro del letrero
  flecha: 9, // largo de la flecha dibujada
  xFlecha: 14, // distancia de la flecha al borde del letrero
};
// Hacia dónde apunta la flecha de cada lado, en grados (0 = hacia la derecha).
const GIRO_FLECHA = { derecha: 0, abajo: 90, izquierda: 180, arriba: -90 };
const CAJA_ARRIBA_DESDE_Y = 430; // si la zona que habla está más abajo que esto, el diálogo va arriba
const PROFUNDIDAD = { pistas: 22, estrellas: 24, aviso: 25, guias: 30 }; // los rótulos están en 20 y los carteles desde 60
// De noche, los dibujos se ven a través de un velo azul (la ilustración no se toca). El cielo tiene su propio dibujo de noche.
const NOCHE = { color: 0x1b2a5a, alfa: 0.38, profundidad: 1 };
const FUNDIDO = { r: 247, g: 236, b: 214, entrada: 350, salida: 300 }; // el color es el papel; tiempos en milisegundos
// La pieza de música de cada momento (claves de src/comun/sonidos.js).
const MUSICA = { dia: 'musica-dia', noche: 'musica-noche' };
const FESTEJO = 750; // milisegundos entre las estrellas y el cartel de «Encargo cumplido»

const TOQUE = { radio: 16, escala: 1.8, duracion: 260 }; // el aro que aparece donde se toca
const PISTA = {
  puntas: 4, // el destello es una estrella de cuatro puntas
  interior: 4, // radios de la estrella: de las puntas hacia adentro y hacia afuera
  exterior: 13,
  alfaMinimo: 0.35, // late entre opaco y este valor
  escalaMaxima: 1.25,
  duracion: 700, // milisegundos de cada latido
};
const AVISO = { tamano: 26, sube: 34, duracion: 900 }; // texto flotante: tamaño de letra, cuánto sube y cuánto dura
const ESTRELLAS = { cantidad: 6, alcance: 52, duracion: 520, tamano: 22 }; // las estrellitas de la celebración

// El cartel con la lista de encargos.
const LISTA = {
  ancho: 500,
  margen: 18, // espacio entre el borde del papel y las filas
  cabecera: 76, // espacio de arriba, donde va el título
  yTitulo: 38, // altura del título, contada desde el borde de arriba del papel
  fila: 58, // alto de cada fila cuando hay pocas
  filaMinima: 30, // alto de cada fila cuando hay tantas que no caben a su alto normal
  altoMaximo: 662, // alto máximo del cartel (la pantalla mide 675)
  separacionEstado: 14, // espacio mínimo entre el nombre del encargo y lo que va a su derecha
  boton: 66, // alto reservado para cada botón de abajo
  pie: 14, // espacio de abajo
  anchoBoton: 220,
  anchoPareja: 198, // ancho de cada botón cuando van dos en la misma fila…
  xPareja: 103, // …y cuánto se aparta cada uno del centro
  letra: LETRA.chica, // tamaño de letra de cada fila
  colorCumplido: '#5a8a55',
  colorPendiente: '#b07a1c',
};
// El cartel de «¡Encargo cumplido!». Las alturas se cuentan desde el centro del papel.
const CARTEL_CUMPLIDO = { ancho: 380, alto: 270, yEstrella: -88, radioEstrella: 30, yTitulo: -26, yEncargo: 24, yBoton: 92 };
// El cartel que pregunta si se quiere jugar un minijuego para conseguir un objeto.
const CARTEL_PUERTA = { ancho: 420, alto: 320, yIcono: -104, icono: 72, yPregunta: -30, yJugar: 46, yAhoraNo: 112, anchoBoton: 200 };
// El mapa: una cuadrícula con la miniatura de cada lugar visitado.
const MAPA = {
  ancho: 480, // medidas del papel
  alto: 610,
  yTitulo: -272, // altura del título, contada desde el centro del papel
  columnas: 3,
  miniatura: { ancho: 104, alto: 130 }, // cada ilustración en pequeño
  pasoX: 146, // distancia entre columnas y entre filas
  pasoY: 158,
  yPrimera: -178, // centro de la primera fila de miniaturas, desde el centro del papel
  yNombre: 78, // el nombre va debajo de la miniatura, a esta distancia de su centro
  tamanoNombre: LETRA.chica,
  yCerrar: 272,
  anchoBoton: 200,
};

// Los textos del catálogo (src/comun/textos/aventura.js) que dependen de un dato.
const TEXTO_NADA = {
  'ya-lo-llevas': 'aventura.nada.ya-lo-llevas',
  'no-hace-falta': 'aventura.nada.no-hace-falta',
  'no-cabe': 'aventura.nada.no-cabe',
};

// Medidas útiles de una forma: su centro y la altura de su parte de arriba.
function medidasDe(forma) {
  if (forma.elipse) {
    const [x, y, , ry] = forma.elipse;
    return { x, y, techo: y - ry };
  }
  const media = (valores) => valores.reduce((suma, valor) => suma + valor, 0) / valores.length;
  const ys = forma.puntos.map((punto) => punto[1]);
  return { x: media(forma.puntos.map((punto) => punto[0])), y: media(ys), techo: Math.min(...ys) };
}

// Une una lista de objetos en una frase en el idioma actual: «una ciruela y una poción».
function listaDe(objetos) {
  const nombres = objetos.map((objeto) => t(OBJETO[objeto].uno));
  return new Intl.ListFormat(idioma(), { style: 'long', type: 'conjunction' }).format(nombres);
}

export default class Aventura extends Phaser.Scene {
  constructor() {
    super('Aventura');
  }

  create() {
    // Por si se salió con un cartel abierto: los relojes en marcha.
    this.time.paused = false;
    this.carteles = new Carteles(this);
    cerrarPuerta(); // si se volvió de un minijuego sin terminarlo, la puerta se olvida
    this.estado = cargar();
    this.lugar = LUGAR[this.estado.lugar];
    // La escena empieza de nuevo en cada dibujo, pero la música no: si ya suena la pieza de este
    // momento, sigue por donde iba; si se hizo de día o de noche, se funde con la otra.
    ponerMusica(MUSICA[this.estado.momento]);
    this.pistasPuestas = []; // los destellos que se ven ahora
    // Los toques se ignoran mientras algo se anima (también durante el fundido de entrada).
    this.ocupada = true;

    this.fondo = this.add.image(0, 0, fondoDe(this.lugar, this.estado.momento)).setOrigin(0).setDisplaySize(ANCHO, ALTO);
    // El velo de la noche, solo en los lugares que no tienen un dibujo propio para la noche.
    if (this.estado.momento === 'noche' && typeof this.lugar.fondo === 'string') {
      this.add.rectangle(0, 0, ANCHO, ALTO, NOCHE.color, NOCHE.alfa).setOrigin(0).setDepth(NOCHE.profundidad);
    }
    this.fondo.setInteractive();
    this.fondo.on('pointerdown', (puntero) => this.alTocar(puntero.worldX, puntero.worldY));

    this.crearBarra();
    this.crearSalidas();
    this.inventario = new Inventario(this);
    this.inventario.pintar(this.estado.inventario);
    if (activa('debug')) this.dibujarGuias();
    this.refrescar();

    this.cameras.main.fadeIn(FUNDIDO.entrada, FUNDIDO.r, FUNDIDO.g, FUNDIDO.b);
    this.cameras.main.once('camerafadeincomplete', () => {
      this.ocupada = false;
    });
    // La primera vez se explican las reglas.
    if (!instructivoVisto(CAMPANA.reglas.llave)) mostrarInstructivo(this.carteles, CAMPANA.reglas);
  }

  // ---------- Interfaz fija ----------

  crearBarra() {
    // La zona de toque de los tres crece hacia abajo, que es donde hay sitio.
    const pausa = crearBotonPausa(this, BARRA.xPausa, BARRA.y, () => this.abrirPausa());
    const mapa = crearRotuloTocable(this, 0, BARRA.y, t('aventura.mapa.boton'), () => this.mostrarMapa(), { hacia: 'abajo' });
    mapa.x = pausa.x + pausa.list[0].width / 2 + BARRA.separacion + mapa.list[0].width / 2;

    this.rotuloLugar = crearRotulo(this, ANCHO / 2, BARRA.y, t(this.lugar.nombre));
    this.rotuloEncargos = crearRotuloTocable(this, ANCHO, BARRA.y, '', () => this.mostrarEncargos(), { hacia: 'abajo' });

    this.guia = crearRotulo(this, ANCHO / 2, GUIA.arriba, '', LETRA.normal, GUIA.ancho);
  }

  // Un letrero tocable en el borde por cada salida abierta, con una flecha hacia donde lleva.
  crearSalidas() {
    for (const salida of salidasAbiertas(this.estado)) {
      // La flecha se dibuja (no es una letra): así se ve igual en cualquier teléfono.
      // Va a la derecha del nombre solo cuando la salida es por la derecha.
      const aLaDerecha = salida.lado === 'derecha';
      const nombre = t(LUGAR[salida.hacia].nombre);
      const rotulo = crearRotulo(this, 0, 0, aLaDerecha ? nombre + SALIDA.hueco : SALIDA.hueco + nombre);
      const fondo = rotulo.list[0];
      const mitad = SALIDA.flecha / 2;
      const flecha = this.add.triangle((aLaDerecha ? 1 : -1) * (fondo.width / 2 - SALIDA.xFlecha), 0, -mitad, -mitad, -mitad, mitad, mitad, 0, COLORES.cafe);
      flecha.setOrigin(0).setAngle(GIRO_FLECHA[salida.lado]);
      rotulo.add(flecha);
      if (salida.lado === 'izquierda') rotulo.setPosition(SALIDA.margen + fondo.width / 2, salida.y);
      else if (salida.lado === 'derecha') rotulo.setPosition(ANCHO - SALIDA.margen - fondo.width / 2, salida.y);
      else {
        // En 'arriba' y 'abajo', el dato `y` dice la posición en x.
        const x = Phaser.Math.Clamp(salida.y, SALIDA.margen + fondo.width / 2, ANCHO - SALIDA.margen - fondo.width / 2);
        rotulo.setPosition(x, salida.lado === 'arriba' ? SALIDA.yArriba : SALIDA.yAbajo);
      }
      // La zona de toque de las salidas de arriba y de abajo crece hacia el dibujo, no hacia la guía ni hacia el inventario.
      hacerTocable(fondo, () => this.cruzar(salida), { hacia: { arriba: 'abajo', abajo: 'arriba' }[salida.lado] });
    }
  }

  // Vuelve a dibujar lo que cambia con la partida: la guía, el contador de encargos y los destellos.
  refrescar() {
    this.rotuloEncargos.cambiarTexto(t('aventura.encargos.boton', { hechos: encargosCumplidos(this.estado), total: ENCARGOS.length }));
    this.pegarADerecha(this.rotuloEncargos);
    this.guia.cambiarTexto(this.textoDeLaGuia());
    this.guia.y = GUIA.arriba + this.guia.list[0].height / 2; // crece hacia abajo cuando ocupa dos renglones
    this.pintarPistas();
  }

  // El rótulo se acomoda contra el borde derecho de la barra, sea cual sea su ancho.
  pegarADerecha(rotulo) {
    const fondo = rotulo.list[0];
    rotulo.x = ANCHO - BARRA.margenDerecho - fondo.width / 2;
  }

  // La frase que dice qué toca hacer ahora.
  textoDeLaGuia() {
    if (todoCumplido(this.estado)) return t('aventura.guia.todo');
    const encargo = objetivo(this.estado);
    if (!encargo) return t('aventura.guia.explorar');
    const quien = this.quienPide(encargo);
    const faltan = encargo.pide.filter((objeto) => !tiene(this.estado, objeto));
    if (faltan.length > 0) return t('aventura.guia.pide', { quien, que: listaDe(faltan) });
    return t('aventura.guia.entrega', { que: listaDe(encargo.pide), quien });
  }

  // El nombre de quien pidió el encargo: el personaje de la zona donde se pide.
  quienPide(encargo) {
    const zona = LUGAR[encargo.lugar]?.zonas.find((z) => z.clave === encargo.zona);
    const personaje = PERSONAJE[zona?.personaje];
    return personaje ? t(personaje.nombre) : t('aventura.alguien');
  }

  // Un destello que late sobre cada zona que conviene tocar ahora (ver pistas() en reglas.js).
  pintarPistas() {
    this.pistasPuestas.forEach((destello) => destello.destroy());
    this.pistasPuestas = [];
    for (const pista of pistas(this.estado)) {
      const zona = zonasDe(this.lugar, this.estado).find((z) => z.clave === pista.zona);
      if (!zona) continue;
      const { x, techo } = medidasDe(zona.forma);
      const destello = this.add
        .star(x, techo, PISTA.puntas, PISTA.interior, PISTA.exterior, COLORES.mostaza)
        .setStrokeStyle(2, COLORES.crema)
        .setDepth(PROFUNDIDAD.pistas);
      this.tweens.add({
        targets: destello,
        alpha: PISTA.alfaMinimo,
        scale: PISTA.escalaMaxima,
        duration: PISTA.duracion,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.pistasPuestas.push(destello);
    }
  }

  // Solo con ?debug: el contorno de cada zona con su nombre, para ajustar las formas.
  dibujarGuias() {
    const guia = this.add.graphics().setDepth(PROFUNDIDAD.guias);
    guia.lineStyle(2, 0xff00ff);
    for (const zona of zonasDe(this.lugar, this.estado)) {
      const { forma } = zona;
      if (forma.elipse) {
        const [x, y, rx, ry] = forma.elipse;
        guia.strokeEllipse(x, y, rx * 2, ry * 2);
      } else {
        guia.strokePoints(forma.puntos.map(([x, y]) => new Phaser.Geom.Point(x, y)), true);
      }
      const { x, y } = medidasDe(forma);
      this.add.text(x, y, zona.clave, estiloTexto(LETRA.desarrollo, '#ff00ff')).setOrigin(0.5).setStroke('#fff8e7', 3).setDepth(PROFUNDIDAD.guias);
    }
  }

  // ---------- Toques ----------

  alTocar(x, y) {
    if (activa('debug')) {
      const zona = zonaEn(this.lugar, x, y, this.estado);
      console.log(`[aventura] toque en (${Math.round(x)}, ${Math.round(y)}) · ${this.lugar.clave} · ${zona ? zona.clave : 'sin zona'}`);
    }
    if (this.ocupada || this.carteles.abierto) return;
    this.ondita(x, y);

    const zona = zonaEn(this.lugar, x, y, this.estado);
    if (!zona) return;
    const resultado = tocarZona(this.estado, zona.clave);
    // Lo que cambió ya está en el estado: se guarda antes de animar, así no se pierde si se sale a medias.
    if (['pedido', 'cumplido', 'recogido', 'momento'].includes(resultado.tipo)) guardar(this.estado);
    // La estrella de la campaña se anota ya, por si se sale al menú antes de que termine la celebración.
    if (resultado.fin) CAMPANA.numeros.forEach(marcarCompletado);
    this.mostrarResultado(zona, resultado);
  }

  // Anima lo que pasó al tocar una zona.
  mostrarResultado(zona, resultado) {
    const centro = medidasDe(zona.forma);
    const arriba = centro.y > CAJA_ARRIBA_DESDE_Y; // si la zona está abajo, la caja de diálogo va arriba

    switch (resultado.tipo) {
      case 'pedido':
      case 'recordar':
      case 'mirar':
        this.hablar(resultado.dialogo, arriba);
        break;
      case 'recogido':
        // El objeto vuela de la zona al inventario y después se cuenta lo que pasó.
        this.ocupada = true;
        this.inventario.anadir(resultado.objeto, centro, () => this.hablar(resultado.dialogo, arriba));
        break;
      case 'cumplido':
        this.entregar(centro, resultado, arriba);
        break;
      case 'momento':
        // Se hizo de día o de noche: se cuenta y el lugar se vuelve a dibujar con su nuevo aspecto.
        this.hablar(resultado.dialogo, arriba, () => this.reiniciarConFundido());
        break;
      case 'puerta':
        this.preguntarPuerta(resultado);
        break;
      case 'nada':
        if (resultado.motivo) {
          this.flotar(centro.x, centro.y, t(TEXTO_NADA[resultado.motivo], { objeto: t(OBJETO[resultado.objeto].uno) }));
        }
        break;
      default:
        break;
    }
  }

  // Muestra un diálogo; al terminar actualiza la guía y, si no hay nada más, libera los toques.
  hablar(lineas, arriba, alTerminar) {
    this.ocupada = true;
    mostrarDialogo(this.carteles, lineas, {
      arriba,
      alTerminar: () => {
        this.refrescar();
        if (alTerminar) alTerminar();
        else this.ocupada = false;
      },
    });
  }

  // Se entregó lo pedido: los objetos vuelan al gato, él da las gracias y se celebra.
  entregar(centro, resultado, arriba) {
    this.ocupada = true;
    const encargo = ENCARGO[resultado.encargo];

    const celebrar = () => {
      this.estrellas(centro.x, centro.y);
      this.flotar(centro.x, centro.y - AVISO.sube, t('aventura.miau'));
      // Si el encargo da un premio, vuela de la zona al inventario mientras se celebra.
      if (resultado.premio) this.inventario.anadir(resultado.premio, centro);
      this.esperar(FESTEJO, () => this.cartelCumplido(encargo, resultado.fin));
    };
    const alEntregar = () => this.hablar(resultado.dialogo, arriba, celebrar);

    // Los objetos salen del inventario hacia la zona; cuando llegan todos, empieza el diálogo.
    let faltan = resultado.entregado.length;
    if (faltan === 0) {
      alEntregar();
      return;
    }
    for (const objeto of resultado.entregado) {
      this.inventario.quitar(objeto, centro, () => {
        faltan -= 1;
        if (faltan === 0) alEntregar();
      });
    }
  }

  // Cruza una salida: se guarda, se hace el fundido y la escena empieza otra vez en el lugar nuevo.
  cruzar(salida) {
    if (this.ocupada || this.carteles.abierto) return;
    if (!irA(this.estado, salida.hacia)) return;
    guardar(this.estado);
    this.reiniciarConFundido();
  }

  reiniciarConFundido() {
    this.ocupada = true;
    this.cameras.main.fadeOut(FUNDIDO.salida, FUNDIDO.r, FUNDIDO.g, FUNDIDO.b);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart());
  }

  // Una espera que sigue corriendo aunque haya un cartel abierto (los relojes se detienen con los carteles).
  esperar(milisegundos, alTerminar) {
    this.tweens.addCounter({ from: 0, to: 1, duration: milisegundos, onComplete: alTerminar });
  }

  // ---------- Carteles ----------

  abrirPausa() {
    if (this.ocupada || this.carteles.abierto) return;
    mostrarPausa(this.carteles, {
      destino: 'Menu',
      reglas: () => mostrarInstructivo(this.carteles, { ...CAMPANA.reglas, boton: t('comun.seguir') }),
    });
  }

  // La lista de los encargos que ya conoce: los pendientes dicen dónde espera el gato.
  // Si ya están todos, ofrece ver el final otra vez o volver a empezar.
  mostrarEncargos() {
    if (this.ocupada || this.carteles.abierto) return;
    const cx = ANCHO / 2;
    const conocidos = ENCARGOS.filter((encargo) => estadoDelEncargo(this.estado, encargo.clave) !== 'sin-conocer');
    const final = todoCumplido(this.estado);
    const filas = Math.max(1, conocidos.length);
    const botones = final ? 2 : 1; // filas de botones
    // Con muchos encargos, las filas se aprietan para que el cartel no se salga de la pantalla.
    const fijo = LISTA.cabecera + botones * LISTA.boton + LISTA.pie;
    const altoFila = Phaser.Math.Clamp(Math.floor((LISTA.altoMaximo - fijo) / filas), LISTA.filaMinima, LISTA.fila);
    const alto = fijo + filas * altoFila;
    const techo = ALTO / 2 - alto / 2;
    const izquierda = cx - LISTA.ancho / 2 + LISTA.margen;
    const derecha = cx + LISTA.ancho / 2 - LISTA.margen;

    this.carteles.abrir();
    const piezas = [
      this.add.rectangle(cx, ALTO / 2, LISTA.ancho, alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
      this.add.text(cx, techo + LISTA.yTitulo, t('aventura.encargos.titulo'), estiloTexto(34, '#5a3418')).setOrigin(0.5),
    ];

    if (conocidos.length === 0) {
      const vacio = { ...estiloTexto(LISTA.letra, '#8a6a4a'), align: 'center', wordWrap: { width: LISTA.ancho - LISTA.margen * 2 } };
      piezas.push(this.add.text(cx, techo + LISTA.cabecera + altoFila / 2, t('aventura.encargos.vacio'), vacio).setOrigin(0.5));
    }
    conocidos.forEach((encargo, i) => {
      const y = techo + LISTA.cabecera + i * altoFila + altoFila / 2;
      const cumplido = estadoDelEncargo(this.estado, encargo.clave) === 'cumplido';
      // A la derecha: «Cumplido», o el lugar donde espera el gato si todavía está pendiente.
      const textoEstado = cumplido ? t('aventura.encargos.cumplido') : t(LUGAR[encargo.lugar].nombre);
      const estado = this.add.text(derecha, y, textoEstado, estiloTexto(LISTA.letra, cumplido ? LISTA.colorCumplido : LISTA.colorPendiente)).setOrigin(1, 0.5);
      // El nombre va en un solo renglón; si no cabe junto al estado, se encoge lo justo.
      const nombre = this.add.text(izquierda, y, t(encargo.titulo), estiloTexto(LISTA.letra, '#5a3418')).setOrigin(0, 0.5);
      const sitio = derecha - izquierda - estado.width - LISTA.separacionEstado;
      if (nombre.width > sitio) nombre.setScale(sitio / nombre.width);
      piezas.push(this.add.rectangle(cx, y - altoFila / 2, LISTA.ancho - LISTA.margen * 2, 2, COLORES.mostaza, 0.6), nombre, estado);
    });

    // Los botones: «Ver el final» y «Empezar de nuevo», uno junto al otro (solo si ya está todo), y debajo «Cerrar».
    let yBoton = techo + LISTA.cabecera + filas * altoFila + LISTA.boton / 2;
    if (final) {
      piezas.push(
        crearBoton(this, cx - LISTA.xPareja, yBoton, t('aventura.fin.ver'), () => {
          this.carteles.cerrar();
          this.irAlFinal();
        }, LISTA.anchoPareja),
        crearBoton(this, cx + LISTA.xPareja, yBoton, t('aventura.reiniciar'), () => this.reiniciar(), LISTA.anchoPareja)
      );
      yBoton += LISTA.boton;
    }
    piezas.push(crearBoton(this, cx, yBoton, t('comun.cerrar'), () => this.carteles.cerrar(), LISTA.anchoBoton));
    this.carteles.poner(piezas);
  }

  // «¡Encargo cumplido!» con el título del encargo. Si era el último, sigue el cartel final.
  cartelCumplido(encargo, fin) {
    const cx = ANCHO / 2;
    const cy = ALTO / 2;
    this.carteles.abrir();
    const texto = { ...estiloTexto(24, '#8a6a4a'), align: 'center', wordWrap: { width: CARTEL_CUMPLIDO.ancho - 40 } };
    this.carteles.poner([
      this.add.rectangle(cx, cy, CARTEL_CUMPLIDO.ancho, CARTEL_CUMPLIDO.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
      this.add
        .star(cx, cy + CARTEL_CUMPLIDO.yEstrella, 5, CARTEL_CUMPLIDO.radioEstrella / 2, CARTEL_CUMPLIDO.radioEstrella, COLORES.mostaza)
        .setStrokeStyle(3, COLORES.cafe),
      this.add.text(cx, cy + CARTEL_CUMPLIDO.yTitulo, t('aventura.cumplido.titulo'), estiloTexto(34, '#5a3418')).setOrigin(0.5),
      this.add.text(cx, cy + CARTEL_CUMPLIDO.yEncargo, t(encargo.titulo), texto).setOrigin(0.5, 0),
      crearBoton(this, cx, cy + CARTEL_CUMPLIDO.yBoton, t('comun.seguir'), () => {
        this.carteles.cerrar();
        this.refrescar();
        if (fin) this.irAlFinal();
        else this.ocupada = false;
      }),
    ]);
  }

  // Ya están todos los encargos: se pasa a la escena final (el dibujo del día 14).
  irAlFinal() {
    this.ocupada = true;
    this.cameras.main.fadeOut(FUNDIDO.salida, FUNDIDO.r, FUNDIDO.g, FUNDIDO.b);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Final'));
  }

  // El mapa: una miniatura por cada lugar visitado; al tocar una, se va directo allí.
  mostrarMapa() {
    if (this.ocupada || this.carteles.abierto) return;
    const cx = ANCHO / 2;
    const cy = ALTO / 2;
    this.carteles.abrir();
    const piezas = [
      this.add.rectangle(cx, cy, MAPA.ancho, MAPA.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
      this.add.text(cx, cy + MAPA.yTitulo, t('aventura.mapa.titulo'), estiloTexto(34, '#5a3418')).setOrigin(0.5),
    ];
    const visitados = LUGARES.filter((lugar) => this.estado.visitados.includes(lugar.clave));
    visitados.forEach((lugar, i) => {
      const columna = i % MAPA.columnas;
      const fila = Math.floor(i / MAPA.columnas);
      const x = cx + (columna - (MAPA.columnas - 1) / 2) * MAPA.pasoX;
      const y = cy + MAPA.yPrimera + fila * MAPA.pasoY;
      const aqui = lugar.clave === this.estado.lugar;
      const miniatura = this.add.image(x, y, fondoDe(lugar, this.estado.momento)).setDisplaySize(MAPA.miniatura.ancho, MAPA.miniatura.alto);
      // El lugar donde ya se está lleva el marco más grueso y no se puede tocar.
      const marco = this.add.rectangle(x, y, MAPA.miniatura.ancho, MAPA.miniatura.alto).setStrokeStyle(aqui ? 5 : 3, aqui ? COLORES.mostaza : COLORES.cafe);
      const nombre = this.add.text(x, y + MAPA.yNombre, t(lugar.nombre), estiloTexto(MAPA.tamanoNombre, '#5a3418')).setOrigin(0.5);
      if (!aqui) {
        miniatura.setInteractive({ useHandCursor: true });
        miniatura.on('pointerdown', (puntero, lx, ly, evento) => {
          evento.stopPropagation();
          if (!viajarA(this.estado, lugar.clave)) return;
          guardar(this.estado);
          this.carteles.cerrar();
          this.reiniciarConFundido();
        });
      }
      piezas.push(miniatura, marco, nombre);
    });
    piezas.push(crearBoton(this, cx, cy + MAPA.yCerrar, t('comun.cerrar'), () => this.carteles.cerrar(), MAPA.anchoBoton));
    this.carteles.poner(piezas);
  }

  // Para conseguir este objeto hay que ganar un minijuego: se pregunta antes de salir de la aventura.
  preguntarPuerta({ escena, objeto }) {
    const cx = ANCHO / 2;
    const cy = ALTO / 2;
    this.carteles.abrir();
    // El papel se crea antes que el icono: en un cartel, lo que se crea después queda encima.
    const papel = this.add.rectangle(cx, cy, CARTEL_PUERTA.ancho, CARTEL_PUERTA.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
    const icono = this.add.image(cx, cy + CARTEL_PUERTA.yIcono, OBJETO[objeto].icono);
    icono.setScale(CARTEL_PUERTA.icono / Math.max(icono.width, icono.height));
    const pregunta = { ...estiloTexto(24, '#5a3418'), align: 'center', wordWrap: { width: CARTEL_PUERTA.ancho - 50 } };
    this.carteles.poner([
      papel,
      icono,
      this.add.text(cx, cy + CARTEL_PUERTA.yPregunta, t('aventura.puerta.pregunta', { objeto: t(OBJETO[objeto].uno) }), pregunta).setOrigin(0.5),
      crearBoton(this, cx, cy + CARTEL_PUERTA.yJugar, t('aventura.puerta.jugar'), () => {
        abrirPuerta(escena, objeto);
        this.scene.start(escena);
      }, CARTEL_PUERTA.anchoBoton),
      crearBoton(this, cx, cy + CARTEL_PUERTA.yAhoraNo, t('aventura.puerta.ahoraNo'), () => this.carteles.cerrar(), CARTEL_PUERTA.anchoBoton),
    ]);
  }

  // Borra la partida y empieza de nuevo desde el primer dibujo.
  reiniciar() {
    borrar();
    this.carteles.cerrar();
    this.reiniciarConFundido();
  }

  // ---------- Avisos y adornos ----------

  // Texto que sube y se desvanece.
  flotar(x, y, texto) {
    const aviso = this.add.text(x, y, texto, estiloTexto(AVISO.tamano, '#fff8e7')).setOrigin(0.5).setDepth(PROFUNDIDAD.aviso);
    aviso.setStroke('#7a4a2b', 5);
    aviso.x = Phaser.Math.Clamp(aviso.x, aviso.width / 2 + 4, ANCHO - aviso.width / 2 - 4);
    this.tweens.add({ targets: aviso, y: y - AVISO.sube, alpha: 0, duration: AVISO.duracion, onComplete: () => aviso.destroy() });
  }

  estrellas(x, y) {
    for (let i = 0; i < ESTRELLAS.cantidad; i++) {
      const angulo = (Math.PI * 2 * i) / ESTRELLAS.cantidad + Math.random() * 0.5;
      const estrella = this.add.text(x, y, '★', estiloTexto(ESTRELLAS.tamano, '#e0a93b')).setOrigin(0.5).setDepth(PROFUNDIDAD.estrellas);
      estrella.setStroke('#fff8e7', 4);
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

  // Un aro que se abre donde se tocó, para que se note que el toque llegó.
  ondita(x, y) {
    const aro = this.add.circle(x, y, TOQUE.radio).setStrokeStyle(3, COLORES.mostaza).setDepth(PROFUNDIDAD.aviso);
    this.tweens.add({ targets: aro, scale: TOQUE.escala, alpha: 0, duration: TOQUE.duracion, onComplete: () => aro.destroy() });
  }
}
