// Versiones antiguas del juego, para ver cómo fue creciendo.
//
// VERSIONES_PUBLICADAS = las que se compilan y se suben a versiones/<carpeta>/
//   (etiqueta = marca de git de donde sale el código; ver herramientas/publicar.mjs).
// HISTORIA = por cada juego, qué versiones antiguas vale la pena mostrar.
//   escena = nombre que tenía ese juego en aquella versión.
//   nombre, actual, titulo y descripcion son textos que lee quien juega: { es, en },
//   se leen con t() al dibujar (src/menu/Versiones.js). La BITACORA es solo para la
//   documentación y se queda en español.

export const VERSION_ACTUAL = 7;

export const VERSIONES_PUBLICADAS = [
  { numero: 1, carpeta: 'v1', etiqueta: 'v1' },
  { numero: 2, carpeta: 'v2', etiqueta: 'v2' },
  { numero: 4, carpeta: 'v4', etiqueta: 'v4' },
];

export const HISTORIA = {
  NivelAtrapaGatos: {
    nombre: { es: '¿Dónde están los gatos?', en: 'Where Are the Cats?' },
    actual: {
      es: 'Cinco niveles: los gatos se asoman por los escondites y se burlan.',
      en: 'Five levels: the cats peek out of their hiding spots and tease you.',
    },
    antes: [
      {
        numero: 4, carpeta: 'v4', escena: 'NivelBuscaGatos', titulo: { es: 'Gatos quietos', en: 'Still cats' },
        descripcion: { es: 'Seis ilustraciones para buscar a los gatos escondidos.', en: 'Six drawings to search for the hidden cats.' },
      },
    ],
  },
  NivelCosecha: {
    nombre: { es: 'La cosecha', en: 'The Harvest' },
    actual: {
      es: 'Nítida en celulares y con la canasta que sigue al dedo.',
      en: 'Sharp on phones; the basket follows your finger.',
    },
    antes: [
      {
        numero: 1, carpeta: 'v1', escena: 'NivelCosecha', titulo: { es: 'La primera cosecha', en: 'The first harvest' },
        descripcion: { es: 'Tal como salió el primer día, antes de ajustarla para celular.', en: 'Just as it came out on day one, before tuning it for phones.' },
      },
    ],
  },
  NivelPocion: {
    nombre: { es: 'La poción', en: 'The Potion' },
    actual: {
      es: 'Nítida en celulares y con el caldero que sigue al dedo.',
      en: 'Sharp on phones; the cauldron follows your finger.',
    },
    antes: [
      {
        numero: 1, carpeta: 'v1', escena: 'NivelPocion', titulo: { es: 'La primera poción', en: 'The first potion' },
        descripcion: { es: 'Tal como salió el primer día, antes de ajustarla para celular.', en: 'Just as it came out on day one, before tuning it for phones.' },
      },
    ],
  },
  Jardin: {
    nombre: { es: 'El jardín', en: 'The Garden' },
    actual: {
      es: 'Con instructivo, pausa en las postales y gatos dormidos visibles.',
      en: 'Instructions, a pause on postcards and sleeping cats you can see.',
    },
    antes: [
      {
        numero: 2, carpeta: 'v2', escena: 'Jardin', titulo: { es: 'El primer jardín', en: 'The first garden' },
        descripcion: {
          es: 'Sin instructivo ni pausa, y con los gatos dormidos casi invisibles.',
          en: 'No instructions or pause, and sleeping cats were barely visible.',
        },
      },
    ],
  },
  NivelPesca: {
    nombre: { es: 'La pesca', en: 'Fishing' },
    actual: {
      es: 'Nació en la versión 4 y sigue igual: todavía no tiene pasado.',
      en: 'Started in version 4 and still the same: no past yet.',
    },
    antes: [],
  },
};

// Bitácora: qué trajo cada versión, en orden. De aquí sale docs/bitacora.md
// (lo escribe herramientas/generar_docs.mjs). Al cerrar una versión nueva,
// se agrega su entrada aquí.
export const BITACORA = [
  {
    numero: 1,
    titulo: 'El comienzo',
    cambios: [
      'Menú y tres niveles: buscar a los gatos, la cosecha y la poción.',
      'Calcomanías: recortes ovalados de las ilustraciones, con su borde blanco.',
    ],
  },
  {
    numero: 2,
    titulo: 'Llega el jardín',
    cambios: ['Nivel 4: sembrar, regar y cosechar, con día y noche y gatos que pasean.', 'Álbum de 16 postales que se desbloquean con la cosecha.'],
  },
  {
    numero: 3,
    titulo: 'Lista para el celular',
    cambios: ['Instructivo del jardín, gatos dormidos visibles y pausa al ganar una postal.', 'Pantalla nítida y página adaptada a teléfonos.'],
  },
  {
    numero: 4,
    titulo: 'Llega la pesca',
    cambios: ['Nivel 5: lanzar, esperar el pique y luchar con el pez.', 'Nueve capturas distintas y libreta de pesca.'],
  },
  {
    numero: 5,
    titulo: 'Los gatos cobran vida',
    cambios: [
      'Nivel 1 animado: los gatos se asoman por escondites, se sorprenden o se burlan.',
      'Cinco pantallas, una por ilustración, cada vez más difíciles.',
      'Opción de vida: la protagonista ofrece algo con el brazo animado por esqueleto.',
      'Versiones anteriores visibles desde cada juego.',
      'Proyecto reordenado por juegos y con documentación viva.',
      'Minijuegos con portada (empezar, reglas, niveles), pausa y modo desarrollador.',
      'La cosecha y la poción, unidas como dos niveles. Corazones pintados a mano.',
    ],
  },
  {
    numero: 6,
    titulo: 'Llega la campaña',
    cambios: [
      'Campaña: una aventura por nueve lugares con catorce encargos de Lois y Lestat.',
      'Inventario, mapa, día y noche, y dos minijuegos que sirven de puerta para ganar objetos.',
      'Pantalla final con el dibujo del día 14.',
      'El menú principal ofrece dos caminos: la campaña o los minijuegos.',
      'Todo el juego en español e inglés, con el idioma en «Opciones».',
    ],
  },
  {
    numero: 7,
    titulo: 'Se lee y se toca mejor en el teléfono',
    cambios: [
      'Letra más grande en diálogos, reglas y carteles, con un tamaño mínimo para todo el juego.',
      'Los botones y rótulos pequeños (pausa, mapa, salidas, «?») responden en una zona más amplia.',
      'Las reglas de cada juego se acomodan solas en su cartel.',
      'El inventario de la campaña es una bandeja fija, con sus cuatro casillas a la vista.',
      'La libreta de pesca pasa a ser una lista, con una fila por captura.',
      'Por dentro: un comando que comprueba todo el proyecto, y la visión, el rumbo y la guía de arte del juego.',
    ],
  },
];

