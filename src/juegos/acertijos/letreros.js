// Los letreros de las salidas y el botón de pausa de los acertijos: dónde van y qué parte de la pantalla responde por ellos.
//
// Aquí no hay nada de Phaser: lo usan la escena, para colocarlos, y el revisor, para avisar si alguno queda
// encima de algo que se tiene que tocar. Van por encima del dibujo: donde hay uno, el toque es suyo.
import { ANCHO } from '../../comun/config.js';
import { PAUSA, toqueEnPantalla } from '../../comun/interfaz.js';

// Las medidas, en píxeles del juego (la pantalla mide 540 x 675).
export const BARRA = { y: 30, xPausa: 32 }; // la barra de arriba y el botón de pausa (desde su cartel se sale al menú)
export const SALIDA = {
  margen: 6, // espacio entre el letrero y el borde de la pantalla
  yArriba: 108, // altura de un letrero de 'arriba': debajo de la barra
  yAbajo: 584, // altura de un letrero de 'abajo': deja libre la franja donde irá la bandeja (etapa 3)
  hueco: '    ', // espacios que dejan sitio a la flecha dentro del letrero
  flecha: 9, // largo de la flecha dibujada
  xFlecha: 14, // distancia de la flecha al borde del letrero
};

// Lo que pone el letrero: el nombre del lugar y el hueco de la flecha, que va a la derecha solo si se sale por ahí.
export const textoDeSalida = ({ lado }, nombre) => (lado === 'derecha' ? nombre + SALIDA.hueco : SALIDA.hueco + nombre);

// Hacia dónde crece su zona de toque: hacia el dibujo, no hacia la barra ni hacia la franja de abajo.
export const haciaDeSalida = ({ lado }) => ({ arriba: 'abajo', abajo: 'arriba' })[lado];

// Dónde va el centro del letrero, según el ancho de su papel. `donde` es una altura o una distancia desde la
// izquierda, según el lado; la otra medida la pone el borde. `encaje` es el de encaje.js.
export function puntoDeSalida({ lado, donde }, ancho, encaje) {
  const punto = encaje.aPantalla(donde, donde);
  const [izquierda, derecha] = [SALIDA.margen + ancho / 2, ANCHO - SALIDA.margen - ancho / 2];
  return {
    x: { izquierda, derecha }[lado] ?? Math.max(izquierda, Math.min(derecha, punto.x)),
    y: { arriba: SALIDA.yArriba, abajo: SALIDA.yAbajo }[lado] ?? punto.y,
  };
}

// El rectángulo de la pantalla que responde por el letrero de una salida, con un papel de ese ancho y alto.
export function toqueDeSalida(salida, ancho, alto, encaje) {
  const { x, y } = puntoDeSalida(salida, ancho, encaje);
  return toqueEnPantalla(x, y, ancho, alto, haciaDeSalida(salida));
}

// El rectángulo de la pantalla que responde por el botón de pausa.
export const toqueDePausa = () => toqueEnPantalla(BARRA.xPausa, BARRA.y, PAUSA.ancho, PAUSA.alto, PAUSA.hacia);
