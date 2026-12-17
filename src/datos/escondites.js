// Escondites del nivel 1: por dónde se asoman los gatos en cada escenario.
// Las medidas están en píxeles del juego (540 x 675).
//
// tipo      = 'arriba' (sale hacia arriba) o 'izquierda' (sale hacia la izquierda).
// x, y      = para 'arriba': x es el centro del gato e y es el borde del que sale.
//             para 'izquierda': x es el borde del que sale e y es el centro del gato.
// sobresale = cuántos píxeles se asoma.
// gato      = qué gato sale por ahí; ancho = con qué ancho se ve.
// ventana   = contorno de la zona donde el gato se puede ver (lo demás queda
//             «detrás» del dibujo). Se da como puntos [x, y] o como elipse.
// Truco: abre el juego con ?debug para ver las ventanas dibujadas.
//
// Están ordenados del más fácil al más difícil: las rondas usan los primeros.

export const ESCONDITES = {
  'dia-01': [
    {
      clave: 'hueco', tipo: 'arriba', x: 210, y: 214, sobresale: 100, gato: 'recorte-hueco', ancho: 116,
      ventana: { elipse: [210, 161, 60, 54] },
    },
    {
      clave: 'banca', tipo: 'arriba', x: 440, y: 441, sobresale: 90, gato: 'recorte-banca', ancho: 122,
      ventana: { puntos: [[372, 300], [520, 300], [520, 441], [372, 441]] },
    },
    {
      clave: 'arbusto-derecho', tipo: 'arriba', x: 500, y: 350, sobresale: 66, gato: 'recorte-hueco', ancho: 107,
      ventana: { puntos: [[440, 240], [540, 240], [540, 338], [500, 342], [470, 362], [440, 372]] },
    },
    {
      clave: 'frasco', tipo: 'arriba', x: 152, y: 366, sobresale: 54, gato: 'recorte-hueco', ancho: 90,
      ventana: { puntos: [[104, 270], [198, 270], [198, 374], [184, 364], [122, 364], [104, 378]] },
    },
    {
      clave: 'arbusto-izquierdo', tipo: 'arriba', x: 40, y: 380, sobresale: 74, gato: 'recorte-banca', ancho: 106,
      ventana: { puntos: [[0, 260], [96, 260], [96, 400], [60, 386], [30, 373], [0, 375]] },
    },
    {
      clave: 'tronco', tipo: 'izquierda', x: 127, y: 292, sobresale: 66, gato: 'recorte-hueco', ancho: 107,
      ventana: { puntos: [[30, 232], [127, 232], [127, 352], [30, 352]] },
    },
  ],
};
