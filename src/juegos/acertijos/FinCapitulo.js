// El final de un capítulo de los acertijos: lo que se mueve en cada uno de sus pasos y el cartel de fin.
//
// Dónde ocurre cada paso, a qué hora, qué se ve de cerca y qué se dice está en los datos del capítulo (su `final`), y por
// dónde va lo sabe la escena. Aquí está solo lo que no cabe en datos. No se importa Phaser a propósito: el revisor
// (herramientas/revisar_acertijos.mjs) lee de aquí los gestos que hay.
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../../comun/config.js';
import { crearBoton } from '../../comun/interfaz.js';
import { t } from '../../comun/idioma.js';
import Vista from './Vista.js';

const GIRO = { grados: 360, duracion: 14000 }; // el timón: milisegundos que tarda en dar una vuelta entera
// El vaivén del barco. Para que al mecerse no asome el papel por los bordes, el dibujo crece un poco.
const VAIVEN = {
  escala: 1.04, // cuánto crece
  grados: 0.8, // cuánto se ladea hacia cada lado
  sube: 6, // cuánto sube y baja, en píxeles
  duracion: 5000, // milisegundos de una mecida entera
  arranque: 1200, // y los que tarda en mecerse del todo: empieza quieto
};
// El cartel de fin. Las alturas se cuentan desde el centro del papel.
export const CARTEL = {
  ancho: 420,
  alto: 370,
  margen: 24, // lo que queda libre a cada lado del nombre del capítulo: el revisor avisa si es más largo
  yTitulo: -134,
  yNombre: -82,
  yContinua: -34,
  yMenu: 38,
  yReiniciar: 114,
  anchoBoton: 260,
  espera: 900, // milisegundos que tardan los botones en aparecer y en responder
};

// El timón da vueltas despacio.
function girarTimon(escena, { dibujo }) {
  const timon = dibujo.getByName('timon');
  if (!timon) return () => {}; // su imagen no bajó: el final sigue sin ella
  const giro = escena.tweens.add({ targets: timon, angle: GIRO.grados, duration: GIRO.duracion, repeat: -1 });
  return () => giro.remove();
}

// El lugar entero se mece, como visto desde un barco que navega. Cada capa se mete en un contenedor que se mueve alrededor del
// centro de la pantalla: así lo que va dentro (un gato que da saltitos) sigue a lo suyo.
function zarpar(escena, { capas }) {
  const barco = capas.map((cosas) => escena.add.container(0, 0, cosas).setDepth(cosas[0].depth));
  const mecida = { vuelta: 0, fuerza: 0 };
  const mover = () => {
    const [seno, coseno] = [Math.sin(mecida.vuelta), Math.cos(mecida.vuelta)];
    const angulo = ((VAIVEN.grados * Math.PI) / 180) * seno * mecida.fuerza;
    const escala = 1 + (VAIVEN.escala - 1) * mecida.fuerza;
    // Dónde tiene que ir la esquina para que el centro de la pantalla se quede en su sitio, y lo que sube o baja.
    const [cx, cy, c, s] = [ANCHO / 2, ALTO / 2, Math.cos(angulo) * escala, Math.sin(angulo) * escala];
    const [x, y] = [cx - (cx * c - cy * s), cy - (cx * s + cy * c) + VAIVEN.sube * coseno * mecida.fuerza];
    barco.forEach((capa) => capa.setPosition(x, y).setScale(escala).setRotation(angulo));
  };
  const olas = [
    escena.tweens.add({ targets: mecida, vuelta: Math.PI * 2, duration: VAIVEN.duracion, repeat: -1, onUpdate: mover }),
    escena.tweens.add({ targets: mecida, fuerza: 1, duration: VAIVEN.arranque, ease: 'Sine.easeInOut' }),
  ];
  return () => {
    olas.forEach((ola) => ola.remove());
    mecida.fuerza = 0;
    mover();
  };
}

// Los gestos que puede nombrar un paso del `final`. Cada uno tiene:
//   mover = lo pone en marcha y devuelve la función que lo para. Recibe la escena y { dibujo: el de la vista del paso, si lleva;
//           capas: lo que se ve del lugar, en listas de cosas que van a la misma profundidad }.
//   pieza = (opcional) la `clave` de la pieza que mueve: el paso tiene que llevar una vista que la tenga. Sin ella, lo que se
//           mueve es el lugar: el paso no lleva vista, porque lo taparía.
export const GESTOS = {
  'girar-timon': { mover: girarTimon, pieza: 'timon' },
  zarpar: { mover: zarpar },
};

// Pone lo que se ve en un paso: su vista de cerca (`dibujo`, si la lleva) y su `gesto`. Devuelve la función que lo quita todo.
export function montarPaso(escena, { dibujo, gesto, capas }) {
  const vista = dibujo && new Vista(escena, { botones: [] }).poner(dibujo);
  const parar = gesto && GESTOS[gesto].mover(escena, { dibujo, capas });
  return () => {
    parar?.();
    vista?.cerrar();
  };
}

// El cartel de fin: qué capítulo era, que la historia sigue, y dos botones. `alReiniciar` es lo que hace «Volver a empezar».
export function mostrarCartelDeFin(carteles, { numero, nombre, alReiniciar }) {
  const { escena } = carteles;
  const [cx, cy, m] = [ANCHO / 2, ALTO / 2, CARTEL];
  const escribir = (y, texto, tamano, color) => escena.add.text(cx, cy + y, texto, estiloTexto(tamano, color)).setOrigin(0.5);
  carteles.abrir();
  carteles.poner([
    escena.add.rectangle(cx, cy, m.ancho, m.alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
    escribir(m.yTitulo, t('acertijos.fin.titulo', { n: numero }), LETRA.titulo, '#5a3418'),
    escribir(m.yNombre, t(nombre), LETRA.grande, '#c25a6b'),
    escribir(m.yContinua, t('acertijos.fin.continua'), LETRA.normal, '#8a6a4a'),
  ]);
  // Los botones se crean después que el papel: en un cartel, lo que se crea después queda encima.
  const botones = [
    crearBoton(escena, cx, cy + m.yMenu, 'comun.salirMenu', () => escena.scene.start('Menu'), m.anchoBoton),
    crearBoton(escena, cx, cy + m.yReiniciar, 'acertijos.fin.reiniciar', alReiniciar, m.anchoBoton),
  ];
  carteles.poner(botones);
  // El cartel sale con el mismo toque que cierra el diálogo. Los botones aparecen poco a poco y no responden hasta que terminan:
  // así unos toques rápidos de más no pulsan «Volver a empezar» sin querer.
  const papeles = botones.map((boton) => boton.list[0]); // lo que se toca de un botón es su papel
  papeles.forEach((papel) => papel.disableInteractive());
  escena.tweens.add({
    targets: botones,
    alpha: { from: 0, to: 1 },
    duration: m.espera,
    onComplete: () => papeles.forEach((papel) => papel.setInteractive()),
  });
}
