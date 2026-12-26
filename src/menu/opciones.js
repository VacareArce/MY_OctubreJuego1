// Cartel de opciones del menú principal: elegir el idioma del juego, y encender o apagar la música y los efectos.
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../comun/config.js';
import { crearBoton } from '../comun/interfaz.js';
import { IDIOMAS, idioma, cambiarIdioma, t } from '../comun/idioma.js';
import { sonidoEncendido, encenderSonido } from '../comun/sonido.js';

// Medidas del cartel, en píxeles del juego. Las alturas se cuentan desde el centro del papel.
// Entre una fila de botones y la siguiente hay más de TOQUE_MINIMO (68), para que el dedo no pise dos.
const PAPEL = { ancho: 400, alto: 420 }; // el papel crema del fondo
const Y_TITULO = -166; // dónde va «Opciones»
const Y_IDIOMA = -116; // dónde va la palabra «Idioma»
const Y_BOTONES = -64; // dónde van los botones de los idiomas
const Y_SONIDO = -4; // dónde va la palabra «Sonido»
const Y_INTERRUPTORES = 48; // dónde van los botones de la música y de los efectos
const Y_CERRAR = 144; // dónde va el botón «Cerrar»
const SEPARACION = 180; // distancia entre un botón y el que tiene al lado
const ANCHO_BOTON = 164; // ancho de cada botón de idioma o de sonido

// Los dos interruptores de sonido: qué grupo encienden (ver src/comun/sonido.js) y la clave del
// texto que llevan encendidos y apagados.
const INTERRUPTORES = [
  { tipo: 'musica', si: 'opciones.musica.si', no: 'opciones.musica.no' },
  { tipo: 'efecto', si: 'opciones.efectos.si', no: 'opciones.efectos.no' },
];

// Muestra el cartel de opciones.
//   carteles = los Carteles de la escena que lo abre.
//   alCerrar = lo que se hace al cerrarlo (en el menú: volver a dibujarlo,
//              para que todo salga en el idioma recién elegido).
export function mostrarOpciones(carteles, alCerrar) {
  const escena = carteles.escena;
  const cx = ANCHO / 2;
  const cy = ALTO / 2;
  carteles.abrir();
  // Después de cada cambio el cartel se abre otra vez, para que salga con lo recién elegido.
  const redibujar = () => mostrarOpciones(carteles, alCerrar);
  // Dónde va cada botón de una fila de `cuantos`, centrados entre todos.
  const xDe = (i, cuantos) => cx + (i - (cuantos - 1) / 2) * SEPARACION;

  const piezas = [
    escena.add.rectangle(cx, cy, PAPEL.ancho, PAPEL.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
    escena.add.text(cx, cy + Y_TITULO, t('opciones.titulo'), estiloTexto(36, '#5a3418')).setOrigin(0.5),
    // La palabra va en los dos idiomas para que cualquiera la entienda.
    escena.add.text(cx, cy + Y_IDIOMA, 'Idioma · Language', estiloTexto(LETRA.chica, '#8a6a4a')).setOrigin(0.5),
    escena.add.text(cx, cy + Y_SONIDO, t('opciones.sonido'), estiloTexto(LETRA.chica, '#8a6a4a')).setOrigin(0.5),
  ];

  // Un botón por idioma; el que está elegido se pinta de verde.
  IDIOMAS.forEach((opcion, i) => {
    const boton = crearBoton(
      escena,
      xDe(i, IDIOMAS.length),
      cy + Y_BOTONES,
      opcion.nombre,
      () => {
        cambiarIdioma(opcion.clave);
        redibujar();
      },
      ANCHO_BOTON
    );
    if (opcion.clave === idioma()) boton.list[0].setFillStyle(COLORES.verde);
    piezas.push(boton);
  });

  // Un botón para la música y otro para los efectos: verde si está encendido, del color del papel si no.
  // Al tocarlo cambia, y el juego lo recuerda.
  INTERRUPTORES.forEach((interruptor, i) => {
    const encendido = sonidoEncendido(interruptor.tipo);
    const boton = crearBoton(
      escena,
      xDe(i, INTERRUPTORES.length),
      cy + Y_INTERRUPTORES,
      t(encendido ? interruptor.si : interruptor.no),
      () => {
        encenderSonido(interruptor.tipo, !encendido);
        redibujar();
      },
      ANCHO_BOTON
    );
    boton.list[0].setFillStyle(encendido ? COLORES.verde : COLORES.papel);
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
