// Piezas de interfaz que se repiten: botones y rótulos de papel.
// Los textos que reciben pueden ser una cadena, una clave del catálogo o { es, en }:
// todos pasan por t() para salir en el idioma elegido (src/comun/idioma.js).
import { ALTO, COLORES, LETRA, MARCA, TOQUE_MINIMO, estiloTexto } from './config.js';
import { idioma, t } from './idioma.js';
import { menuDe } from '../menu/minijuegos.js';
import { sonar } from './sonido.js';

// Ajusta la página al idioma elegido: el atributo lang de <html> y el título de la pestaña.
// Se llama al arrancar (src/main.js) y cada vez que se dibuja el menú, que es donde se cambia el idioma.
export function ajustarPagina() {
  document.documentElement.lang = idioma();
  document.title = t('comun.tituloPagina', { marca: MARCA });
}

// ---------- Zonas de toque ----------

// La zona que responde al dedo para un dibujo de ese ancho y alto: nunca menos de `minimo`
// por lado. Lo que falta se reparte a los dos lados, o se va entero hacia donde diga `hacia`
// ('abajo', 'arriba', 'izquierda' o 'derecha'), para no pisar a un vecino.
function zonaDeToque(ancho, alto, hacia, minimo) {
  const faltaX = Math.max(0, minimo - ancho);
  const faltaY = Math.max(0, minimo - alto);
  let x = -faltaX / 2;
  let y = -faltaY / 2;
  if (hacia === 'derecha') x = 0;
  if (hacia === 'izquierda') x = -faltaX;
  if (hacia === 'abajo') y = 0;
  if (hacia === 'arriba') y = -faltaY;
  return { x, y, width: ancho + faltaX, height: alto + faltaY };
}

// El rectángulo de la pantalla que responde al dedo por un papel de ese ancho y alto con el centro en (x, y).
// Es para saber de antemano qué queda debajo (lo usan los acertijos y su revisor): { x, y, ancho, alto }.
export function toqueEnPantalla(x, y, ancho, alto, hacia, minimo = TOQUE_MINIMO) {
  const zona = zonaDeToque(ancho, alto, hacia, minimo);
  return { x: x - ancho / 2 + zona.x, y: y - alto / 2 + zona.y, ancho: zona.width, alto: zona.height };
}

const dentroDe = (zona, x, y) => x >= zona.x && x <= zona.x + zona.width && y >= zona.y && y <= zona.y + zona.height;

// Hace que un rectángulo (el papel de un rótulo, un botoncito…) se pueda tocar, con una zona
// de al menos TOQUE_MINIMO de lado aunque se vea más pequeño. El toque no pasa a lo de atrás.
//   alPulsar = lo que se hace al tocarlo.
//   hacia    = hacia dónde crece la zona si el dibujo es pequeño (ver zonaDeToque).
// Si el rectángulo cambia de tamaño después, hay que llamar a fondo.ajustarToque().
export function hacerTocable(fondo, alPulsar, { hacia, minimo = TOQUE_MINIMO } = {}) {
  const medir = () => zonaDeToque(fondo.width, fondo.height, hacia, minimo);
  fondo.setInteractive({ hitArea: medir(), hitAreaCallback: dentroDe, useHandCursor: true });
  fondo.ajustarToque = () => Object.assign(fondo.input.hitArea, medir());
  fondo.on('pointerdown', (puntero, x, y, evento) => {
    evento.stopPropagation();
    alPulsar();
  });
  return fondo;
}

// ---------- Botones y rótulos ----------

const ALTO_BOTON = 60; // alto de los botones con texto
// Cuando van varios botones uno debajo de otro, de centro a centro se deja esta distancia:
// así la zona de toque de cada uno (TOQUE_MINIMO) casi no pisa la del vecino.
export const ENTRE_BOTONES = 66;

// Botón con texto. alPulsar es la función que se ejecuta al tocarlo.
export function crearBoton(escena, x, y, texto, alPulsar, ancho = 240) {
  const fondo = escena.add
    .rectangle(0, 0, ancho, ALTO_BOTON, COLORES.mostaza)
    .setStrokeStyle(3, COLORES.cafe);
  const etiqueta = escena.add.text(0, -2, t(texto), estiloTexto(LETRA.normal, '#5a3418')).setOrigin(0.5);
  // Si el texto no cabe (pasa con algunas traducciones), se encoge lo justo para que quepa.
  if (etiqueta.width > ancho - 20) etiqueta.setScale((ancho - 20) / etiqueta.width);
  const boton = escena.add.container(x, y, [fondo, etiqueta]);

  // Suena después de hacer lo suyo: así el botón que apaga los efectos ya no suena, y el que los enciende, sí.
  hacerTocable(fondo, () => {
    alPulsar();
    sonar('efecto-tocar');
  });
  fondo.on('pointerover', () => boton.setScale(1.05));
  fondo.on('pointerout', () => boton.setScale(1));
  return boton;
}

// Cuánto más grande que su texto es el papel de un rótulo.
export const MARGEN_ROTULO = { ancho: 24, alto: 8 };

// Rótulo de papel, como los «Día 1» de las ilustraciones.
//   tamano      = tamaño de la letra; nunca queda por debajo de LETRA.chica.
//   anchoMaximo = si se da, el texto se parte en renglones para no pasar de ese ancho.
export function crearRotulo(escena, x, y, texto, tamano = LETRA.chica, anchoMaximo = null) {
  const estilo = estiloTexto(Math.max(tamano, LETRA.chica));
  if (anchoMaximo) Object.assign(estilo, { align: 'center', wordWrap: { width: anchoMaximo - MARGEN_ROTULO.ancho } });
  const etiqueta = escena.add.text(0, -1, t(texto), estilo).setOrigin(0.5).setLineSpacing(-4);
  const fondo = escena.add
    .rectangle(0, 0, etiqueta.width + MARGEN_ROTULO.ancho, etiqueta.height + MARGEN_ROTULO.alto, COLORES.crema)
    .setStrokeStyle(2, COLORES.cafe);
  const rotulo = escena.add.container(x, y, [fondo, etiqueta]).setDepth(20);

  // Para cambiar el texto y que el papel (y su zona de toque, si la tiene) se ajuste.
  rotulo.cambiarTexto = (nuevo) => {
    etiqueta.setText(nuevo);
    fondo.setSize(etiqueta.width + MARGEN_ROTULO.ancho, etiqueta.height + MARGEN_ROTULO.alto);
    fondo.setOrigin(0.5);
    fondo.ajustarToque?.();
  };
  return rotulo;
}

// Rótulo de papel que se puede tocar: llama a alPulsar. Los demás datos, como en crearRotulo;
// `hacia` dice hacia dónde crece su zona de toque (ver hacerTocable).
export function crearRotuloTocable(escena, x, y, texto, alPulsar, { tamano = LETRA.chica, hacia } = {}) {
  const rotulo = crearRotulo(escena, x, y, texto, tamano);
  hacerTocable(rotulo.list[0], alPulsar, { hacia });
  return rotulo;
}

// Botoncito «Menú» para salir de un nivel. Sin destino, vuelve a la lista de minijuegos
// si la escena es un minijuego, y al menú principal si no (ver menuDe en src/menu/minijuegos.js).
// Con destino y texto también sirve de «← Volver» hacia otra escena.
export function crearBotonMenu(escena, x, y, destino = menuDe(escena.scene.key), texto = 'comun.menu') {
  // Va en la barra de arriba: su zona de toque crece hacia abajo.
  return crearRotuloTocable(escena, x, y, texto, () => escena.scene.start(destino), { hacia: 'abajo' });
}

// El papelito del botón de pausa. Va en la barra de arriba: su zona de toque crece hacia abajo.
export const PAUSA = { ancho: 44, alto: 36, hacia: 'abajo' };

// Botón de pausa: un papelito con dos barras. alPulsar abre el cartel de pausa.
export function crearBotonPausa(escena, x, y, alPulsar) {
  const fondo = escena.add.rectangle(0, 0, PAUSA.ancho, PAUSA.alto, COLORES.crema).setStrokeStyle(2, COLORES.cafe);
  const barras = [escena.add.rectangle(-6, 0, 6, 18, COLORES.cafe), escena.add.rectangle(6, 0, 6, 18, COLORES.cafe)];
  const boton = escena.add.container(x, y, [fondo, ...barras]).setDepth(20);
  hacerTocable(fondo, alPulsar, { hacia: PAUSA.hacia });
  fondo.on('pointerover', () => boton.setScale(1.08));
  fondo.on('pointerout', () => boton.setScale(1));
  return boton;
}

// Etiqueta «versiones» en la esquina de abajo a la izquierda: abre las versiones antiguas
// del juego. Es discreta, pero se lee y se acierta con el dedo.
//   y = altura de su centro, por si en algún juego la esquina está ocupada.
export function crearBotonVersiones(escena, y = ALTO - 20) {
  const etiqueta = escena.add.text(0, -1, t('comun.versiones'), estiloTexto(LETRA.chica, '#7a4a2b')).setOrigin(0.5);
  const fondo = escena.add
    .rectangle(0, 0, etiqueta.width + 16, 30, COLORES.crema, 0.9)
    .setStrokeStyle(1.5, COLORES.cafe);
  const boton = escena.add.container(6 + fondo.width / 2, y, [fondo, etiqueta]).setDepth(20);

  // Está abajo: su zona de toque crece hacia arriba.
  hacerTocable(fondo, () => escena.scene.start('Versiones', { nivel: escena.scene.key }), { hacia: 'arriba' });
  fondo.on('pointerover', () => boton.setScale(1.08));
  fondo.on('pointerout', () => boton.setScale(1));
  return boton;
}
