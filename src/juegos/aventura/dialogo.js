// Diálogos de la aventura: una caja de papel con el retrato y el nombre de quien habla, y su texto, que avanza al tocar.
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { t } from '../../comun/idioma.js';
import { PERSONAJE } from './personajes.js';

// Medidas del diálogo, en píxeles del juego (la pantalla mide 540 x 675).
const VELO = { color: 0x3a2a1a, alfa: 0.15 }; // el velo del cartel se aclara para que se vea el dibujo
const CAJA = {
  ancho: 500, // ancho del papel
  altoMinimo: 110, // el papel nunca es más bajo que esto
  relleno: 14, // espacio entre el borde del papel y lo que lleva dentro
  margenAbajo: 14, // espacio entre el papel y el borde de abajo de la pantalla (caja abajo)
  yArriba: 124, // dónde empieza el papel cuando va arriba (debajo de la barra y de la guía)
};
const RETRATO = {
  lado: 88, // la calcomanía se ajusta para caber en un cuadrado de este tamaño
  separacion: 14, // espacio entre el retrato y el texto
};
const TEXTO = {
  tamano: LETRA.normal,
  color: '#5a3418', // color de lo que dicen los personajes
  colorNarracion: '#7a4a2b', // color de la narración (sin personaje)
  interlineado: -2, // se aprieta un poco el espacio entre renglones
  margenNarracion: 16, // la narración se estrecha un poco más a cada lado
};
const NOMBRE = {
  tamano: LETRA.normal,
  color: '#c25a6b', // el rosa de la paleta, un poco más oscuro para que se lea sobre el papel
  separacion: 2, // espacio entre el nombre y el texto
};
const INDICADOR = {
  ancho: 18, // el triangulito «▼» que dice «toca para seguir»
  alto: 14,
  reserva: 30, // espacio libre bajo el texto para el triangulito
  alfaMinimo: 0.25, // late entre opaco y este valor
  duracion: 500, // milisegundos de cada latido
};

// Muestra un diálogo con un cartel de pausa.
//   carteles  = los Carteles de la escena (el diálogo usa su velo y lo cierra al terminar).
//   lineas    = lista de { quien?, es, en }: con `quien` habla ese personaje (retrato y nombre);
//               sin `quien` es narración (texto centrado y en cursiva).
//   alTerminar = qué hacer cuando se toca después de la última línea.
//   arriba     = true para poner la caja arriba (cuando lo que habla está en la parte de abajo).
// Un toque en cualquier parte pasa a la siguiente línea. Con una lista vacía no se abre nada.
export function mostrarDialogo(carteles, lineas, { alTerminar, arriba = false } = {}) {
  if (!lineas?.length) {
    alTerminar?.();
    return;
  }
  const escena = carteles.escena;
  carteles.abrir();
  const velo = carteles.piezas[0];
  velo.setFillStyle(VELO.color, VELO.alfa);
  velo.input.cursor = 'pointer';

  // Las piezas se crean una sola vez; cada línea solo cambia sus textos y sus medidas.
  const papel = escena.add.rectangle(ANCHO / 2, ALTO / 2, CAJA.ancho, CAJA.altoMinimo, COLORES.crema).setStrokeStyle(4, COLORES.cafe);
  const retrato = escena.add.image(0, 0, PERSONAJE.lois.retrato);
  const nombre = escena.add.text(0, 0, '', estiloTexto(NOMBRE.tamano, NOMBRE.color));
  const texto = escena.add.text(0, 0, '', estiloTexto(TEXTO.tamano, TEXTO.color)).setLineSpacing(TEXTO.interlineado);
  const indicador = escena.add.triangle(0, 0, 0, 0, INDICADOR.ancho, 0, INDICADOR.ancho / 2, INDICADOR.alto, COLORES.cafe);
  carteles.poner([papel, retrato, nombre, texto, indicador]);
  escena.tweens.add({ targets: indicador, alpha: INDICADOR.alfaMinimo, duration: INDICADOR.duracion, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

  // Acomoda la caja para una línea: retrato y nombre si habla alguien, y la altura que pida el texto.
  const mostrarLinea = (linea) => {
    const hablante = linea.quien ? PERSONAJE[linea.quien] : null;
    const conRetrato = Boolean(hablante && escena.textures.exists(hablante.retrato));
    const izquierda = (ANCHO - CAJA.ancho) / 2;
    const derecha = izquierda + CAJA.ancho - CAJA.relleno;

    // Dónde empieza el texto y cuánto mide de ancho.
    let xTexto = izquierda + CAJA.relleno;
    if (conRetrato) xTexto += RETRATO.lado + RETRATO.separacion;
    const margen = hablante ? 0 : TEXTO.margenNarracion;
    const anchoTexto = derecha - xTexto - margen;

    texto.setWordWrapWidth(anchoTexto).setText(t(linea));
    texto.setColor(hablante ? TEXTO.color : TEXTO.colorNarracion);
    texto.setFontStyle(hablante ? '' : 'italic');
    texto.setAlign(hablante ? 'left' : 'center');
    nombre.setVisible(Boolean(hablante));
    if (hablante) nombre.setText(t(hablante.nombre));
    const altoNombre = hablante ? nombre.height + NOMBRE.separacion : 0;

    // El papel crece con el texto (y con el retrato, si hay).
    const alto = Math.max(
      CAJA.altoMinimo,
      CAJA.relleno + altoNombre + texto.height + INDICADOR.reserva,
      conRetrato ? RETRATO.lado + CAJA.relleno * 2 : 0
    );
    const techo = arriba ? CAJA.yArriba : ALTO - CAJA.margenAbajo - alto;
    papel.setSize(CAJA.ancho, alto).setOrigin(0.5).setPosition(ANCHO / 2, techo + alto / 2);

    if (hablante) {
      nombre.setOrigin(0, 0).setPosition(xTexto, techo + CAJA.relleno);
      texto.setOrigin(0, 0).setPosition(xTexto, techo + CAJA.relleno + altoNombre);
    } else {
      // La narración va centrada, en el espacio que queda sobre el triangulito.
      texto.setOrigin(0.5, 0).setPosition(ANCHO / 2, techo + (alto - INDICADOR.reserva - texto.height) / 2 + CAJA.relleno / 2);
    }

    retrato.setVisible(conRetrato);
    if (conRetrato) {
      retrato.setTexture(hablante.retrato);
      retrato.setScale(Math.min(RETRATO.lado / retrato.width, RETRATO.lado / retrato.height));
      retrato.setPosition(izquierda + CAJA.relleno + RETRATO.lado / 2, techo + alto / 2);
    }
    indicador.setPosition(derecha - INDICADOR.ancho / 2, techo + alto - CAJA.relleno / 2 - INDICADOR.alto / 2);
  };

  let indice = 0;
  let terminado = false;
  mostrarLinea(lineas[0]);

  // El velo cubre toda la pantalla: un toque en cualquier parte llega aquí.
  velo.on('pointerdown', () => {
    if (terminado) return;
    indice += 1;
    if (indice < lineas.length) {
      mostrarLinea(lineas[indice]);
      return;
    }
    terminado = true;
    escena.tweens.killTweensOf(indicador);
    carteles.cerrar();
    alTerminar?.();
  });
}
