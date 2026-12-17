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
    actual: 'Cinco pantallas: los gatos se asoman\npor los escondites y se burlan.',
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
