// Calcomanías: recortes ovalados de las ilustraciones, con borde blanco,
// que se usan como personajes y objetos en los niveles 2 a 5.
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

  // Nivel 4 · El jardín
  { clave: 'flor', origen: 'dia-09', x: 360, y: 275, rx: 150, ry: 105, ancho: 80 },
  { clave: 'mora', origen: 'dia-12', x: 735, y: 435, rx: 62, ry: 62, ancho: 60 },
  { clave: 'regadera', origen: 'dia-09', x: 545, y: 990, rx: 115, ry: 80, ancho: 70 },
  { clave: 'gato-tejado', origen: 'dia-09', x: 232, y: 768, rx: 88, ry: 78, ancho: 66 },
  { clave: 'gato-echado', origen: 'dia-09', x: 792, y: 805, rx: 88, ry: 72, ancho: 66 },
  { clave: 'gato-rama', origen: 'dia-12', x: 815, y: 640, rx: 78, ry: 112, ancho: 52 },
  { clave: 'sol', origen: 'dia-15', x: 540, y: 390, rx: 310, ry: 310, ancho: 60 },
  { clave: 'luna', origen: 'dia-16', x: 560, y: 690, rx: 480, ry: 580, ancho: 50 },

  // Nivel 5 · La pesca
  { clave: 'salvavidas', origen: 'dia-11', x: 262, y: 975, rx: 54, ry: 54, ancho: 48 },

  // La campaña
  { clave: 'leche', origen: 'dia-01', x: 182, y: 832, rx: 44, ry: 54, ancho: 40 },
  { clave: 'flor-prado', origen: 'dia-10', x: 185, y: 490, rx: 42, ry: 38, ancho: 44 },
  { clave: 'pocion', origen: 'dia-04', x: 190, y: 1215, rx: 34, ry: 48, ancho: 34 },
  { clave: 'rollo', origen: 'dia-05', x: 868, y: 678, rx: 48, ry: 38, ancho: 46 },
  { clave: 'mapa', origen: 'dia-10', x: 772, y: 765, rx: 118, ry: 105, ancho: 56 },

  // Nivel 1 · Atrapa a los gatos (señuelo)
  { clave: 'sombrero', origen: 'dia-11', x: 490, y: 240, rx: 58, ry: 36, ancho: 60 },
];
