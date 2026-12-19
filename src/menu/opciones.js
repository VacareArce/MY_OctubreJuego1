// Cartel de opciones del menú principal: por ahora, elegir el idioma del juego.
import { ANCHO, ALTO, COLORES, estiloTexto } from '../comun/config.js';
import { crearBoton } from '../comun/interfaz.js';
import { IDIOMAS, idioma, cambiarIdioma, t } from '../comun/idioma.js';

// Medidas del cartel, en píxeles del juego.
const PAPEL = { ancho: 360, alto: 300 }; // el papel crema del fondo
const Y_TITULO = -104; // dónde va «Opciones», contado desde el centro del papel
const Y_IDIOMA = -48; // dónde va la palabra «Idioma»
const Y_BOTONES = 8; // dónde van los botones de los idiomas
const SEPARACION = 160; // distancia entre un botón de idioma y el siguiente
const ANCHO_BOTON = 140; // ancho de cada botón de idioma
const Y_CERRAR = 96; // dónde va el botón «Cerrar»

// Muestra el cartel de opciones.
//   carteles = los Carteles de la escena que lo abre.
//   alCerrar = lo que se hace al cerrarlo (en el menú: volver a dibujarlo,
//              para que todo salga en el idioma recién elegido).
export function mostrarOpciones(carteles, alCerrar) {
  const escena = carteles.escena;
  const cx = ANCHO / 2;
  const cy = ALTO / 2;
  carteles.abrir();

  const piezas = [
    escena.add.rectangle(cx, cy, PAPEL.ancho, PAPEL.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
    escena.add.text(cx, cy + Y_TITULO, t('opciones.titulo'), estiloTexto(36, '#5a3418')).setOrigin(0.5),
    // La palabra va en los dos idiomas para que cualquiera la entienda.
    escena.add.text(cx, cy + Y_IDIOMA, 'Idioma · Language', estiloTexto(22, '#8a6a4a')).setOrigin(0.5),
  ];

  // Un botón por idioma; el que está elegido se pinta de verde.
  const primero = cx - ((IDIOMAS.length - 1) * SEPARACION) / 2;
  IDIOMAS.forEach((opcion, i) => {
    const boton = crearBoton(
      escena,
      primero + i * SEPARACION,
      cy + Y_BOTONES,
      opcion.nombre,
      () => {
        cambiarIdioma(opcion.clave);
        // Se abre otra vez para que el cartel mismo salga en el idioma nuevo.
        mostrarOpciones(carteles, alCerrar);
      },
      ANCHO_BOTON
    );
    if (opcion.clave === idioma()) boton.list[0].setFillStyle(COLORES.verde);
    piezas.push(boton);
  });

  piezas.push(
    crearBoton(escena, cx, cy + Y_CERRAR, t('comun.cerrar'), () => {
      carteles.cerrar();
      alCerrar?.();
    })
  );
  carteles.poner(piezas);
}
