// Los letreros de las salidas, los botones de arriba, la bandeja y las vistas de cerca de los acertijos: dónde van y qué parte de la pantalla responde por ellos.
//
// Aquí no hay nada de Phaser: lo usan la escena, para colocarlos, y el revisor, para avisar si alguno queda
// encima de algo que se tiene que tocar. Van por encima del dibujo: donde hay uno, el toque es suyo.
import { ANCHO, TOQUE_MINIMO } from '../../comun/config.js';
import { PAUSA, toqueEnPantalla } from '../../comun/interfaz.js';
import { CABEN } from './reglas.js';

// Las medidas, en píxeles del juego (la pantalla mide 540 x 675).
export const BARRA = { y: 30, xPausa: 32 }; // la barra de arriba y el botón de pausa (desde su cartel se sale al menú)
// El botón del cuaderno, en la barra, al lado de la pausa: justo a la distancia en que sus zonas de toque no se pisan.
export const BOTON_CUADERNO = { x: BARRA.xPausa + TOQUE_MINIMO, ancho: 40, alto: 44, hacia: 'abajo' };
// El de las pistas, el «?», a la misma distancia del cuaderno. A su derecha, en el centro de la barra, va el nombre del lugar.
export const BOTON_PISTAS = { x: BOTON_CUADERNO.x + TOQUE_MINIMO, ancho: 40, alto: 40, hacia: 'abajo' };
export const SALIDA = {
  margen: 6, // espacio entre el letrero y el borde de la pantalla
  yArriba: 108, // altura de un letrero de 'arriba': debajo de la barra
  yAbajo: 584, // altura de un letrero de 'abajo': deja libre la franja de la bandeja
  hueco: '    ', // espacios que dejan sitio a la flecha dentro del letrero
  flecha: 9, // largo de la flecha dibujada
  xFlecha: 14, // distancia de la flecha al borde del letrero
};
// La bandeja: un papel con las casillas y, pegada a su izquierda, la pestaña que dice «Llevas» o qué se está usando.
// (En la campaña la pestaña va encima del papel; aquí ese sitio es de los letreros de 'abajo'.)
export const BANDEJA = {
  y: 641, // altura del centro
  x: 180, // borde izquierdo del papel, donde se juntan los dos
  casilla: 52, // lado de cada casilla
  paso: TOQUE_MINIMO, // de centro a centro: así cada casilla tiene su zona de toque sin pisar la de al lado
  borde: 5, // cuánto sobresale el papel por arriba y por abajo de las casillas
  sube: 6, // cuánto se levanta la casilla del objeto seleccionado, y con ella su zona de toque
  pestana: 166, // ancho máximo de la pestaña: un texto más largo se parte en renglones
};

// Una vista de cerca es un papel grande que tapa el lugar, con su dibujo y, debajo, una fila de botones. La barra de
// arriba se sigue viendo, apagada. Las coordenadas de su dibujo se cuentan desde la esquina de `dibujo`.
export const VISTA = {
  papel: { x: 14, y: 56, ancho: 512, alto: 608 },
  dibujo: { x: 20, y: 62, ancho: 500, alto: 510 },
};
// La hoja del cuaderno es una vista más baja: delante del candado deja a la vista la tapa del baúl, y así se compara
// una cosa con la otra sin memorizar nada.
export const HOJA = {
  papel: { x: 14, y: 262, ancho: 512, alto: 402 },
  dibujo: { x: 40, y: 322, ancho: 460, alto: 240 },
};
// La hoja de las pistas mide lo mismo que una vista. Las medidas van sobre su dibujo.
export const HOJA_DE_PISTAS = {
  yTitulo: 38, // altura del centro del título
  yTexto: 76, // dónde empieza lo que va debajo: una frase o las pistas ya pedidas, una debajo de otra
  margen: 16, // espacio a cada lado de una pista escrita
  retrato: 56, // lado del cuadrado donde cabe el retrato de quien la dice, a su izquierda
  separacion: 14, // entre el retrato y el texto
  entrePistas: 20, // entre una pista y la siguiente
  boton: { y: 150, paso: 80, ancho: 320 }, // los de elegir acertijo: el centro del primero y cuánto baja cada uno. Caben cinco
};
export const FILA_DE_BOTONES = { y: 622, anchoMaximo: 240, separacion: 14 }; // la de abajo de una vista o de la hoja
// Las ruedas de un candado, medidas sobre el dibujo de su vista. `tapa` es hasta dónde puede llegar, hacia abajo, lo
// pintado en la tapa: más abajo están el candado y la hoja del cuaderno.
export const RUEDA = { ancho: 112, alto: 124, paso: 136, y: 316, tapa: 196 };
export const PROBAR = { y: 446, ancho: 250 }; // el botón de probar a abrir, debajo de las ruedas

// Dónde va el centro de la rueda número `lugar` (0 = la de la izquierda) de un candado de `cuantas`, sobre el dibujo de
// su vista. En la tapa, el banderín de cada rueda se pinta en su misma `x`.
export const puntoDeRueda = (lugar, cuantas) => ({ x: VISTA.dibujo.ancho / 2 + (lugar - (cuantas - 1) / 2) * RUEDA.paso, y: RUEDA.y });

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

// Dónde va el centro de la casilla número `lugar` de la bandeja (0 = la de la izquierda).
export const puntoDeCasilla = (lugar) => ({ x: BANDEJA.x + BANDEJA.paso * (lugar + 0.5), y: BANDEJA.y });

// El rectángulo de la pantalla que se queda la bandeja: las casillas, también levantadas, y la pestaña en su ancho máximo.
export const toqueDeBandeja = () => ({
  x: BANDEJA.x - BANDEJA.pestana,
  y: BANDEJA.y - TOQUE_MINIMO / 2 - BANDEJA.sube,
  ancho: BANDEJA.pestana + BANDEJA.paso * CABEN,
  alto: TOQUE_MINIMO + BANDEJA.sube,
});

// El rectángulo de la pantalla que responde por el botón de pausa.
export const toqueDePausa = () => toqueEnPantalla(BARRA.xPausa, BARRA.y, PAUSA.ancho, PAUSA.alto, PAUSA.hacia);

// Y el que responde por el del cuaderno.
export const toqueDeCuaderno = () => toqueEnPantalla(BOTON_CUADERNO.x, BARRA.y, BOTON_CUADERNO.ancho, BOTON_CUADERNO.alto, BOTON_CUADERNO.hacia);

// Y el que responde por el de las pistas.
export const toqueDePistas = () => toqueEnPantalla(BOTON_PISTAS.x, BARRA.y, BOTON_PISTAS.ancho, BOTON_PISTAS.alto, BOTON_PISTAS.hacia);

// Dónde va, en la hoja de las pistas, el centro del botón del acertijo número `lugar` (0 = el de arriba), sobre su dibujo.
export const puntoDeAcertijo = (lugar) => ({ x: VISTA.dibujo.ancho / 2, y: HOJA_DE_PISTAS.boton.y + HOJA_DE_PISTAS.boton.paso * lugar });

// El ancho que le queda al texto de una pista escrita en la hoja.
export const anchoDePista = () => VISTA.dibujo.ancho - HOJA_DE_PISTAS.margen * 2 - HOJA_DE_PISTAS.retrato - HOJA_DE_PISTAS.separacion;
