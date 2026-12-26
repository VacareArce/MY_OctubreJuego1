// Las pistas de los acertijos: el botón «?» de la barra de arriba y la hoja donde se piden y se vuelven a leer.
//
// De qué acertijos se puede pedir una pista y cuál toca lo dicen las reglas (acertijosAbiertos y pedirPista). La pista la dice
// un gato en un diálogo, por encima de la hoja: eso lo hace la escena. Aquí solo está lo que se ve.
import { COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { crearBoton, hacerTocable } from '../../comun/interfaz.js';
import { t } from '../../comun/idioma.js';
import { PERSONAJE } from '../aventura/personajes.js';
import { anchoDePista, BARRA, BOTON_PISTAS, HOJA_DE_PISTAS, puntoDeAcertijo, VISTA } from './letreros.js';
import Vista from './Vista.js';

// Las medidas del botón y de la hoja están en letreros.js, porque el revisor también las usa.
const PROFUNDIDAD_DEL_BOTON = 20; // la de toda la barra de arriba
const BORDE = 2; // el del papelito del botón, como el de la pausa
const AL_PASAR = 1.08; // cuánto crece con el ratón encima, como los demás botones
const TINTA = { titulo: '#5a3418', pista: '#5a3418', frase: '#8a6a4a' }; // los colores de lo escrito

// El botón: un papelito con un «?». Al tocarlo se hace `alPulsar`.
export function crearBotonPistas(escena, alPulsar) {
  const { x, ancho, alto, hacia } = BOTON_PISTAS;
  const papel = escena.add.rectangle(0, 0, ancho, alto, COLORES.crema).setStrokeStyle(BORDE, COLORES.cafe);
  const boton = escena.add.container(x, BARRA.y, [papel, escena.add.text(0, 0, '?', estiloTexto(LETRA.grande)).setOrigin(0.5)]);
  hacerTocable(papel, alPulsar, { hacia });
  papel.on('pointerover', () => boton.setScale(AL_PASAR));
  papel.on('pointerout', () => boton.setScale(1));
  return boton.setDepth(PROFUNDIDAD_DEL_BOTON);
}

// La hoja. Tiene dos páginas: la lista de los acertijos que se pueden intentar y la de uno, con las pistas ya pedidas y el
// botón de pedir la siguiente. Si solo hay un acertijo, se abre directamente en el suyo.
export default class Pistas extends Vista {
  //   acertijos = los que se pueden intentar ahora, como están en los datos.
  //   pedidas   = función que recibe la clave de uno y devuelve sus pistas ya pedidas.
  //   responde  = función que dice si ahora se pueden tocar sus botones.
  //   alPasar   = lo que se hace al pasar de una página a la otra.
  //   alPedir   = lo que se hace al pedir una pista: recibe el acertijo. Cuando ya esté pedida, la escena llama a `ensenar`.
  constructor(escena, { acertijos, pedidas, responde, alPasar, alPedir, alCerrar }) {
    super(escena, { botones: [] });
    this.acertijos = acertijos;
    this.pedidas = pedidas;
    this.responde = responde;
    this.alPasar = alPasar;
    this.alPedir = alPedir;
    this.alCerrar = alCerrar;
    if (acertijos.length === 1) this.ensenar(acertijos[0]);
    else this.listar();
  }

  // La página de la lista: un botón por acertijo. Si no queda ninguno, lo dice.
  listar() {
    this.empezarPagina('acertijos.pistas.titulo');
    this.frase(this.acertijos.length > 0 ? 'acertijos.pistas.elegir' : 'acertijos.pistas.nada');
    this.acertijos.forEach((acertijo, lugar) => {
      const { x, y } = puntoDeAcertijo(lugar);
      this.poner(crearBoton(this.escena, x, y, acertijo.nombre, this.siResponde(() => this.pasarA(() => this.ensenar(acertijo))), HOJA_DE_PISTAS.boton.ancho));
    });
    this.ponerBotones([['comun.cerrar', this.siResponde(this.alCerrar)]]);
  }

  // La página de un acertijo: las pistas que ya se pidieron y, si queda alguna, el botón de pedirla.
  ensenar(acertijo) {
    this.empezarPagina(acertijo.nombre);
    const pistas = this.pedidas(acertijo.clave);
    if (pistas.length === 0) this.frase('acertijos.pistas.ninguna');
    let y = HOJA_DE_PISTAS.yTexto;
    for (const pista of pistas) y += this.escribir(pista, y) + HOJA_DE_PISTAS.entrePistas;

    const faltan = acertijo.pistas.length - pistas.length;
    const cual = faltan === 1 ? 'acertijos.pistas.ultima' : pistas.length === 0 ? 'acertijos.pistas.primera' : 'acertijos.pistas.otra';
    const pedir = [cual, this.siResponde(() => this.alPedir(acertijo))];
    // Con un solo acertijo no hay lista a la que volver.
    const salir = this.acertijos.length === 1 ? ['comun.cerrar', this.siResponde(this.alCerrar)] : ['acertijos.vista.volver', this.siResponde(() => this.pasarA(() => this.listar()))];
    this.ponerBotones(faltan > 0 ? [pedir, salir] : [salir]);
  }

  // ---------- Piezas por dentro ----------

  // Lo que se hace al tocar un botón, pero solo si la hoja está respondiendo.
  siResponde(hacer) {
    return () => {
      if (this.responde()) hacer();
    };
  }

  // Cambia de página.
  pasarA(pagina) {
    pagina();
    this.alPasar();
  }

  // Quita lo que hubiera y pone el título.
  empezarPagina(titulo) {
    this.contenido.removeAll(true);
    this.poner(this.escena.add.text(VISTA.dibujo.ancho / 2, HOJA_DE_PISTAS.yTitulo, t(titulo), estiloTexto(LETRA.grande, TINTA.titulo)).setOrigin(0.5));
  }

  // Una frase centrada, debajo del título.
  frase(texto) {
    const estilo = { ...estiloTexto(LETRA.normal, TINTA.frase), align: 'center', wordWrap: { width: VISTA.dibujo.ancho - HOJA_DE_PISTAS.margen * 2 } };
    this.poner(this.escena.add.text(VISTA.dibujo.ancho / 2, HOJA_DE_PISTAS.yTexto, t(texto), estilo).setOrigin(0.5, 0));
  }

  // Escribe una pista a partir de la altura `y`, con el retrato de quien la dijo a la izquierda. Devuelve cuánto ocupa de alto.
  escribir(pista, y) {
    const { margen, retrato: lado, separacion } = HOJA_DE_PISTAS;
    const { add, textures } = this.escena;
    const texto = add.text(margen + lado + separacion, 0, t(pista), { ...estiloTexto(LETRA.normal, TINTA.pista), wordWrap: { width: anchoDePista() } }).setOrigin(0, 0.5);
    const alto = Math.max(lado, texto.height);
    this.poner(texto.setY(y + alto / 2));
    const { retrato } = PERSONAJE[pista.quien];
    if (textures.exists(retrato)) {
      const cara = add.image(margen + lado / 2, y + alto / 2, retrato);
      this.poner(cara.setScale(Math.min(lado / cara.width, lado / cara.height)));
    }
    return alto;
  }
}
