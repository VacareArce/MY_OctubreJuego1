// Piezas de interfaz que se repiten: botones y rótulos de papel.
import { ALTO, COLORES, estiloTexto } from './config.js';

// Botón con texto. alPulsar es la función que se ejecuta al hacer clic.
export function crearBoton(escena, x, y, texto, alPulsar, ancho = 240) {
  const fondo = escena.add
    .rectangle(0, 0, ancho, 50, COLORES.mostaza)
    .setStrokeStyle(3, COLORES.cafe);
  const etiqueta = escena.add.text(0, -2, texto, estiloTexto(24, '#5a3418')).setOrigin(0.5);
  const boton = escena.add.container(x, y, [fondo, etiqueta]);

  fondo.setInteractive({ useHandCursor: true });
  fondo.on('pointerover', () => boton.setScale(1.05));
  fondo.on('pointerout', () => boton.setScale(1));
  fondo.on('pointerdown', alPulsar);
  return boton;
}

// Rótulo de papel, como los «Día 1» de las ilustraciones.
export function crearRotulo(escena, x, y, texto, tamano = 20) {
  const etiqueta = escena.add.text(0, -1, texto, estiloTexto(tamano)).setOrigin(0.5);
  const fondo = escena.add
    .rectangle(0, 0, etiqueta.width + 24, etiqueta.height + 8, COLORES.crema)
    .setStrokeStyle(2, COLORES.cafe);
  const rotulo = escena.add.container(x, y, [fondo, etiqueta]).setDepth(20);

  // Para cambiar el texto y que el papel se ajuste.
  rotulo.cambiarTexto = (nuevo) => {
    etiqueta.setText(nuevo);
    fondo.setSize(etiqueta.width + 24, etiqueta.height + 8);
    fondo.setOrigin(0.5);
  };
  return rotulo;
}

// Botoncito «Menú» para salir de un nivel.
export function crearBotonMenu(escena, x, y) {
  const rotulo = crearRotulo(escena, x, y, '← Menú', 18);
  rotulo.list[0].setInteractive({ useHandCursor: true });
  rotulo.list[0].on('pointerdown', (puntero, lx, ly, evento) => {
    evento.stopPropagation();
    escena.scene.start('Menu');
  });
  return rotulo;
}

// Botón de pausa: un papelito con dos barras. alPulsar abre el cartel de pausa.
export function crearBotonPausa(escena, x, y, alPulsar) {
  const fondo = escena.add.rectangle(0, 0, 36, 32, COLORES.crema).setStrokeStyle(2, COLORES.cafe);
  const barras = [escena.add.rectangle(-5, 0, 5, 15, COLORES.cafe), escena.add.rectangle(5, 0, 5, 15, COLORES.cafe)];
  const boton = escena.add.container(x, y, [fondo, ...barras]).setDepth(20);
  fondo.setInteractive({ useHandCursor: true });
  fondo.on('pointerover', () => boton.setScale(1.08));
  fondo.on('pointerout', () => boton.setScale(1));
  fondo.on('pointerdown', (puntero, lx, ly, evento) => {
    evento.stopPropagation();
    alPulsar();
  });
  return boton;
}

// Etiqueta pequeña «versiones» en la esquina de abajo a la izquierda: abre las
// versiones antiguas del juego. Es discreta, pero se alcanza a leer.
export function crearBotonVersiones(escena) {
  const etiqueta = escena.add.text(0, -1, 'versiones', estiloTexto(14, '#7a4a2b')).setOrigin(0.5);
  const fondo = escena.add
    .rectangle(0, 0, etiqueta.width + 14, 22, COLORES.crema, 0.9)
    .setStrokeStyle(1.5, COLORES.cafe);
  const boton = escena.add.container(6 + fondo.width / 2, ALTO - 15, [fondo, etiqueta]).setDepth(20);

  fondo.setInteractive({ useHandCursor: true });
  fondo.on('pointerover', () => boton.setScale(1.08));
  fondo.on('pointerout', () => boton.setScale(1));
  fondo.on('pointerdown', (puntero, x, y, evento) => {
    evento.stopPropagation();
    escena.scene.start('Versiones', { nivel: escena.scene.key });
  });
  return boton;
}
