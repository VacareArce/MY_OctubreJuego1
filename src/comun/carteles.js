// Carteles con pausa: oscurecen la pantalla, detienen el juego y muestran algo
// encima (un instructivo, una postal ganada, la libreta de pesca…).
// Lo usan el jardín, la pesca y el nivel de los gatos.
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from './config.js';
import { crearBoton, ENTRE_BOTONES } from './interfaz.js';
import { t } from './idioma.js';
import { menuDe } from '../menu/minijuegos.js';

export class Carteles {
  // alAbrir y alCerrar: lo que cada juego necesita pausar y reanudar por su cuenta.
  constructor(escena, { alAbrir, alCerrar } = {}) {
    this.escena = escena;
    this.alAbrir = alAbrir;
    this.alCerrar = alCerrar;
    this.piezas = [];
  }

  get abierto() {
    return this.piezas.length > 0;
  }

  // Oscurece la escena, detiene sus relojes y deja listo el sitio para un cartel.
  abrir() {
    this.cerrar();
    this.escena.time.paused = true;
    this.alAbrir?.();

    const velo = this.escena.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x3a2a1a, 0.55);
    velo.setInteractive(); // tapa los toques para que no lleguen al juego
    this.poner([velo]);
  }

  // Añade piezas al cartel abierto (quedan por encima de todo lo demás).
  poner(piezas) {
    piezas.forEach((pieza) => pieza.setDepth(60 + this.piezas.length + 1));
    this.piezas.push(...piezas);
  }

  cerrar() {
    if (!this.abierto) return; // nada que cerrar: no se toca la pausa
    this.piezas.forEach((pieza) => pieza.destroy());
    this.piezas = [];
    this.escena.time.paused = false;
    this.alCerrar?.();
  }
}

// ¿Ya se mostró este instructivo alguna vez? (Se recuerda en el navegador.)
export function instructivoVisto(llave) {
  try {
    return localStorage.getItem(llave) === 'si';
  } catch {
    return true;
  }
}

// Medidas del instructivo (el cartel de reglas), en píxeles del juego. Con ellas se acomoda solo:
// ya no hace falta dar medidas por juego ni partir los renglones a mano.
const INSTRUCTIVO = {
  ancho: 508, // ancho del papel
  altoMaximo: ALTO - 12, // el papel nunca pasa de aquí
  margen: 20, // espacio entre el borde del papel y lo de dentro
  icono: 50, // ancho con que se ve el icono de cada paso (un paso puede traer el suyo)
  separacionIcono: 14, // espacio entre el icono y el texto
  pasoMinimo: 46, // alto mínimo de un paso, para que quepa su icono
  entrePasos: 12, // espacio entre un paso y el siguiente
  trasTitulo: 14, // espacio entre el título y el primer paso
  antesDelBoton: 14, // espacio entre el último paso y el botón
  // Tamaños de letra que se prueban para los pasos, del más grande al más chico, hasta que todo quepa.
  // Los dos últimos bajan del mínimo: son la salida de emergencia para que el cartel nunca se salga
  // de la pantalla. Con los textos de hoy no hacen falta (herramientas/revisar_minijuegos.mjs
  // limita cuántos pasos hay y cuánto mide cada uno).
  letras: [LETRA.normal, 24, 23, LETRA.chica, 21, 20],
};

// Muestra un instructivo: título, una lista de pasos y un botón para empezar.
//   titulo = título del cartel.
//   pasos  = lista de [icono, texto] o [icono, texto, anchoDelIcono].
//            icono es la clave de una imagen, o un número ('1', '2'…) para un círculo numerado.
//   boton  = texto del botón; llave = con qué nombre se recuerda que ya se vio.
// titulo, texto de cada paso y boton pueden ser cadenas, claves del catálogo o { es, en }: todos
// pasan por t(). Los textos se escriben de corrido: el cartel parte los renglones y elige la letra.
export function mostrarInstructivo(carteles, opciones) {
  const { titulo, pasos, boton, llave } = opciones;
  const escena = carteles.escena;
  const cx = ANCHO / 2;
  const m = INSTRUCTIVO;
  const anchoUtil = m.ancho - m.margen * 2;
  carteles.abrir();

  // El papel se crea primero para que quede detrás de todo; su alto se pone al final, cuando se sabe.
  const papel = escena.add.rectangle(cx, ALTO / 2, m.ancho, 10, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
  const textoTitulo = escena.add.text(cx, 0, t(titulo), estiloTexto(LETRA.titulo, '#5a3418')).setOrigin(0.5, 0);
  if (textoTitulo.width > anchoUtil) textoTitulo.setScale(anchoUtil / textoTitulo.width);
  const botonCerrar = crearBoton(escena, cx, 0, t(boton), () => {
    try {
      localStorage.setItem(llave, 'si');
    } catch {
      // Sin permiso para guardar: se volverá a mostrar la próxima vez.
    }
    carteles.cerrar();
  });
  const altoBoton = botonCerrar.list[0].height;
  const altoFijo = m.margen * 2 + textoTitulo.displayHeight + m.trasTitulo + m.antesDelBoton + altoBoton;

  // Los textos de los pasos, con la letra más grande con la que todo el cartel quepa en la pantalla.
  const anchoTexto = anchoUtil - m.icono - m.separacionIcono;
  // Cada paso mide, como poco, lo que mida su icono (un dibujo alto pide más sitio que un círculo).
  const altoIcono = ([icono, , anchoIcono = m.icono]) => {
    if (!escena.textures.exists(icono)) return m.pasoMinimo;
    const imagen = escena.textures.get(icono).getSourceImage();
    return Math.max(m.pasoMinimo, (imagen.height * anchoIcono) / imagen.width);
  };
  const altosDeIcono = pasos.map(altoIcono);
  let textos = [];
  let altoPasos = 0;
  for (const letra of m.letras) {
    textos.forEach((texto) => texto.destroy());
    textos = pasos.map(([, texto]) =>
      escena.add.text(0, 0, t(texto), { ...estiloTexto(letra, '#5a3418'), wordWrap: { width: anchoTexto } }).setOrigin(0, 0.5).setLineSpacing(-4)
    );
    altoPasos = textos.reduce((suma, texto, i) => suma + Math.max(texto.height, altosDeIcono[i]), 0) + m.entrePasos * (pasos.length - 1);
    if (altoFijo + altoPasos <= m.altoMaximo) break;
  }

  // Todo se coloca de arriba abajo, con el papel centrado en la pantalla.
  const alto = altoFijo + altoPasos;
  const izquierda = cx - m.ancho / 2 + m.margen;
  let y = ALTO / 2 - alto / 2 + m.margen;
  papel.setSize(m.ancho, alto).setOrigin(0.5);
  const piezas = [papel, textoTitulo];
  textoTitulo.y = y;
  y += textoTitulo.displayHeight + m.trasTitulo;

  pasos.forEach(([icono, , anchoIcono = m.icono], i) => {
    const texto = textos[i];
    const altoPaso = Math.max(texto.height, altosDeIcono[i]);
    const centro = y + altoPaso / 2;
    const xIcono = izquierda + m.icono / 2;
    if (escena.textures.exists(icono)) {
      const imagen = escena.add.image(xIcono, centro, icono);
      imagen.setScale(anchoIcono / imagen.width);
      piezas.push(imagen);
    } else {
      // Sin imagen: un círculo con el número del paso.
      piezas.push(
        escena.add.circle(xIcono, centro, 20, COLORES.mostaza).setStrokeStyle(2, COLORES.cafe),
        escena.add.text(xIcono, centro - 1, icono, estiloTexto(LETRA.normal, '#5a3418')).setOrigin(0.5)
      );
    }
    texto.setPosition(izquierda + m.icono + m.separacionIcono, centro);
    piezas.push(texto);
    y += altoPaso + m.entrePasos;
  });

  botonCerrar.setPosition(cx, y - m.entrePasos + m.antesDelBoton + altoBoton / 2);
  piezas.push(botonCerrar);
  carteles.poner(piezas);
}

const NOTA_DE_PAUSA = { ancho: 284, margen: 18 }; // el ancho de sus renglones y su distancia al borde de abajo del cartel

// Cartel de pausa: el juego se detiene hasta elegir.
//   reglas  = función que muestra las reglas (opcional).
//   nota    = un aviso con letra pequeña al pie del cartel, que crece lo que haga falta (opcional). Como los demás textos,
//             pasa por t().
//   destino = escena a la que lleva «Salir al menú» (opcional: por defecto, el menú donde
//             está ese juego, la lista de minijuegos o el menú principal: ver menuDe).
// «Ver la pantalla» quita el cartel y deja el juego detenido tal como está,
// para mirarlo con calma.
export function mostrarPausa(carteles, opciones = {}) {
  if (carteles.abierto) return;
  const { reglas, nota, destino = menuDe(carteles.escena.scene.key) } = opciones;
  const escena = carteles.escena;
  const cx = ANCHO / 2;
  carteles.abrir();

  const botones = [[t('comun.seguir'), () => carteles.cerrar()]];
  botones.push([t('comun.verPantalla'), () => mostrarPantalla(carteles, opciones)]);
  if (reglas) botones.push([t('comun.reglas'), reglas]);
  botones.push([t('comun.salirMenu'), () => escena.scene.start(destino)]);

  // El papel se crea primero para que quede detrás de todo; su alto se pone después, cuando se sabe cuánto ocupa la nota.
  const papel = escena.add.rectangle(cx, ALTO / 2, 320, 10, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
  const pie = nota && escena.add.text(cx, 0, t(nota), { ...estiloTexto(LETRA.chica, '#8a6a4a'), align: 'center', wordWrap: { width: NOTA_DE_PAUSA.ancho } });
  const alto = 110 + botones.length * ENTRE_BOTONES + (pie ? pie.height : 0);
  const arriba = ALTO / 2 - alto / 2;
  papel.setSize(320, alto).setOrigin(0.5);
  const piezas = [papel, escena.add.text(cx, arriba + 44, t('comun.pausa'), estiloTexto(38, '#5a3418')).setOrigin(0.5)];
  botones.forEach(([texto, alPulsar], i) => piezas.push(crearBoton(escena, cx, arriba + 114 + i * ENTRE_BOTONES, texto, alPulsar)));
  if (pie) piezas.push(pie.setOrigin(0.5, 1).setY(arriba + alto - NOTA_DE_PAUSA.margen));
  carteles.poner(piezas);
}

// Quita el cartel y el velo oscuro, con el juego todavía detenido. Al tocar
// en cualquier parte se vuelve al cartel de pausa.
function mostrarPantalla(carteles, opciones) {
  const escena = carteles.escena;
  carteles.abrir();
  // El velo sigue ahí para recibir el toque, pero casi invisible.
  const velo = carteles.piezas[0];
  velo.setFillStyle(0x3a2a1a, 0.001);
  velo.input.cursor = 'pointer';
  const aviso = escena.add.text(ANCHO / 2, ALTO - 16, t('comun.enPausa'), estiloTexto(LETRA.chica, '#5a3418')).setOrigin(0.5).setStroke('#fff8e7', 5);
  velo.on('pointerdown', () => {
    carteles.cerrar();
    mostrarPausa(carteles, opciones);
  });
  carteles.poner([aviso]);
}
