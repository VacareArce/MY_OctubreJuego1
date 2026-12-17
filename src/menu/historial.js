// Versiones antiguas del juego, para ver cómo fue creciendo.
//
// VERSIONES_PUBLICADAS = las que se compilan y se suben a versiones/<carpeta>/
//   (etiqueta = marca de git de donde sale el código; ver herramientas/publicar.mjs).
// HISTORIA = por cada juego, qué versiones antiguas vale la pena mostrar.
//   escena = nombre que tenía ese juego en aquella versión.

export const VERSION_ACTUAL = 5;

export const VERSIONES_PUBLICADAS = [
  { numero: 1, carpeta: 'v1', etiqueta: 'v1' },
  { numero: 2, carpeta: 'v2', etiqueta: 'v2' },
  { numero: 4, carpeta: 'v4', etiqueta: 'v4' },
];

export const HISTORIA = {
  NivelAtrapaGatos: {
    nombre: '¿Dónde están los gatos?',
    actual: 'Cinco niveles: los gatos se asoman\npor los escondites y se burlan.',
    antes: [
      {
        numero: 4, carpeta: 'v4', escena: 'NivelBuscaGatos', titulo: 'Gatos quietos',
        descripcion: 'Seis ilustraciones para buscar\na los gatos escondidos.',
      },
    ],
  },
  NivelCosecha: {
    nombre: 'La cosecha',
    actual: 'Nítida en celulares y con\nla canasta que sigue al dedo.',
    antes: [
      {
        numero: 1, carpeta: 'v1', escena: 'NivelCosecha', titulo: 'La primera cosecha',
        descripcion: 'Tal como salió el primer día,\nantes de ajustarla para celular.',
      },
    ],
  },
  NivelPocion: {
    nombre: 'La poción',
    actual: 'Nítida en celulares y con\nel caldero que sigue al dedo.',
    antes: [
      {
        numero: 1, carpeta: 'v1', escena: 'NivelPocion', titulo: 'La primera poción',
        descripcion: 'Tal como salió el primer día,\nantes de ajustarla para celular.',
      },
    ],
  },
  Jardin: {
    nombre: 'El jardín',
    actual: 'Con instructivo, pausa en las\npostales y gatos dormidos visibles.',
    antes: [
      {
        numero: 2, carpeta: 'v2', escena: 'Jardin', titulo: 'El primer jardín',
        descripcion: 'Sin instructivo ni pausa, y con\nlos gatos dormidos casi invisibles.',
      },
    ],
  },
  NivelPesca: {
    nombre: 'La pesca',
    actual: 'Nació en la versión 4 y sigue\nigual: todavía no tiene pasado.',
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
];

