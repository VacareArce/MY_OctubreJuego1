// Carteles con pausa: oscurecen la pantalla, detienen el juego y muestran algo
// encima (un instructivo, una postal ganada, la libreta de pesca…).
// Lo usan el jardín, la pesca y el nivel de los gatos.
import { ANCHO, ALTO, COLORES, estiloTexto } from './config.js';
import { crearBoton } from './interfaz.js';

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

// Muestra un instructivo: título, una lista de pasos y un botón para empezar.
//   pasos = lista de [icono, texto] o [icono, texto, anchoDelIcono].
//           icono es la clave de una imagen, o un número ('1', '2'…) para un círculo numerado.
//   Las medidas (alto del papel, dónde va el título, etc.) las da cada juego.
export function mostrarInstructivo(carteles, opciones) {
  const { titulo, tamanoTitulo = 34, yTitulo, alto, primerPaso, separacion, pasos, anchoIcono = 50, xTexto = 128, boton, yBoton, llave } = opciones;
  const escena = carteles.escena;
  const cx = ANCHO / 2;
  carteles.abrir();

  const piezas = [
    escena.add.rectangle(cx, 330, 470, alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
    escena.add.text(cx, yTitulo, titulo, estiloTexto(tamanoTitulo, '#5a3418')).setOrigin(0.5),
  ];

  pasos.forEach(([icono, texto, ancho = anchoIcono], i) => {
    const y = primerPaso + i * separacion;
    if (escena.textures.exists(icono)) {
      const imagen = escena.add.image(84, y, icono);
      imagen.setScale(ancho / imagen.width);
      piezas.push(imagen);
    } else {
      // Sin imagen: un círculo con el número del paso.
      piezas.push(
        escena.add.circle(78, y, 20, COLORES.mostaza).setStrokeStyle(2, COLORES.cafe),
        escena.add.text(78, y - 1, icono, estiloTexto(24, '#5a3418')).setOrigin(0.5)
      );
    }
    piezas.push(escena.add.text(xTexto, y, texto, estiloTexto(19, '#5a3418')).setOrigin(0, 0.5).setLineSpacing(-4));
  });

  piezas.push(
    crearBoton(escena, cx, yBoton, boton, () => {
      try {
        localStorage.setItem(llave, 'si');
      } catch {
        // Sin permiso para guardar: se volverá a mostrar la próxima vez.
      }
      carteles.cerrar();
    })
  );
  carteles.poner(piezas);
}

// Cartel de pausa: el juego se detiene hasta elegir.
//   reglas = función que muestra las reglas (opcional).
//   dibujo = clave de la ilustración original de esta pantalla (opcional):
//            agrega «Ver el dibujo», para mirarla con calma y sin nada encima.
export function mostrarPausa(carteles, opciones = {}) {
  if (carteles.abierto) return;
  const { reglas, dibujo } = opciones;
  const escena = carteles.escena;
  const cx = ANCHO / 2;
  carteles.abrir();

  const botones = [['Seguir', () => carteles.cerrar()]];
  if (dibujo) botones.push(['Ver el dibujo', () => mostrarDibujo(carteles, dibujo, opciones)]);
  if (reglas) botones.push(['Reglas', reglas]);
  botones.push(['Salir al menú', () => escena.scene.start('Menu')]);

  const alto = 110 + botones.length * 62;
  const arriba = ALTO / 2 - alto / 2;
  const piezas = [
    escena.add.rectangle(cx, ALTO / 2, 320, alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
    escena.add.text(cx, arriba + 44, 'Pausa', estiloTexto(38, '#5a3418')).setOrigin(0.5),
  ];
  botones.forEach(([texto, alPulsar], i) => piezas.push(crearBoton(escena, cx, arriba + 112 + i * 62, texto, alPulsar)));
  carteles.poner(piezas);
}

// La ilustración original a pantalla completa, con el juego detenido. Al tocarla
// se vuelve al cartel de pausa.
function mostrarDibujo(carteles, dibujo, opciones) {
  const escena = carteles.escena;
  carteles.abrir();
  const imagen = escena.add.image(ANCHO / 2, ALTO / 2, dibujo).setDisplaySize(ANCHO, ALTO).setInteractive({ useHandCursor: true });
  const aviso = escena.add.text(ANCHO / 2, ALTO - 16, 'toca para volver', estiloTexto(16, '#5a3418')).setOrigin(0.5).setStroke('#fff8e7', 5);
  // El aviso se desvanece para dejar el dibujo limpio.
  escena.tweens.add({ targets: aviso, alpha: 0, delay: 1800, duration: 700 });
  imagen.on('pointerdown', () => {
    carteles.cerrar();
    mostrarPausa(carteles, opciones);
  });
  carteles.poner([imagen, aviso]);
}
