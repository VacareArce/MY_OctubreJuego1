// Calcomanías: recortes ovalados de las ilustraciones, con borde blanco,
// que se usan como personajes y objetos en los niveles 2 y 3.
// origen = ilustración de la que se recorta.
// x, y   = centro del recorte; rx, ry = medio ancho y medio alto.
// (Medidas en píxeles de la ilustración original, 1080 x 1350.)
// ancho  = ancho con que se ve en el juego.

export const CALCOMANIAS = [
  // Nivel 2 · La cosecha
  { clave: 'canasta', origen: 'dia-06', x: 385, y: 725, rx: 105, ry: 80, ancho: 120 },
  { clave: 'ciruela', origen: 'dia-06', x: 860, y: 521, rx: 25, ry: 25, ancho: 46 },
  { clave: 'hoja', origen: 'dia-01', x: 295, y: 1195, rx: 65, ry: 42, ancho: 60 },
  { clave: 'bellota', origen: 'dia-01', x: 385, y: 1090, rx: 38, ry: 38, ancho: 44 },
  { clave: 'gato-banca', origen: 'dia-01', x: 880, y: 785, rx: 85, ry: 105, ancho: 74 },

  // Nivel 3 · La poción
  { clave: 'caldero', origen: 'dia-04', x: 290, y: 990, rx: 115, ry: 75, ancho: 136 },
  { clave: 'gato-mago', origen: 'dia-04', x: 130, y: 520, rx: 135, ry: 155, ancho: 80 },
  { clave: 'hongo', origen: 'dia-02', x: 598, y: 335, rx: 42, ry: 42, ancho: 48 },
  { clave: 'estrella', origen: 'dia-16', x: 123, y: 413, rx: 55, ry: 55, ancho: 48 },
  { clave: 'manzana', origen: 'dia-03', x: 545, y: 885, rx: 48, ry: 48, ancho: 48 },
  { clave: 'patito', origen: 'dia-07', x: 760, y: 515, rx: 42, ry: 42, ancho: 48 },
];
