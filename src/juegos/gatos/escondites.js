// Escondites del nivel 1: por dónde se asoman los gatos en cada escenario.
// Las medidas están en píxeles del juego (540 x 675).
//
// tipo      = 'arriba' (sale hacia arriba), 'izquierda' o 'derecha' (sale de lado).
// x, y      = para 'arriba': x es el centro del gato e y es el borde del que sale.
//             para 'izquierda' y 'derecha': x es el borde del que sale e y es el centro del gato.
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
  'dia-07': [
    {
      clave: 'tina', tipo: 'arriba', x: 140, y: 440, sobresale: 84, gato: 'recorte-banca', ancho: 116,
      ventana: { puntos: [[70, 330], [212, 330], [212, 440], [70, 440]] },
    },
    {
      clave: 'repisa', tipo: 'arriba', x: 76, y: 151, sobresale: 82, gato: 'recorte-banca', ancho: 108,
      ventana: { puntos: [[16, 58], [136, 58], [136, 151], [16, 151]] },
    },
    {
      clave: 'ventana', tipo: 'arriba', x: 232, y: 148, sobresale: 62, gato: 'recorte-hueco', ancho: 94,
      ventana: { puntos: [[183, 72], [281, 72], [281, 148], [183, 148]] },
    },
    {
      clave: 'burbuja', tipo: 'arriba', x: 131, y: 290, sobresale: 76, gato: 'recorte-hueco', ancho: 88,
      ventana: { elipse: [131, 247, 46, 45] },
    },
    {
      clave: 'toalla', tipo: 'arriba', x: 488, y: 368, sobresale: 62, gato: 'recorte-hueco', ancho: 96,
      ventana: { puntos: [[436, 286], [540, 286], [540, 368], [436, 368]] },
    },
    {
      clave: 'maceta', tipo: 'arriba', x: 52, y: 436, sobresale: 72, gato: 'recorte-banca', ancho: 102,
      ventana: { puntos: [[0, 340], [106, 340], [106, 436], [0, 436]] },
    },
  ],
  'dia-06': [
    {
      clave: 'pozo', tipo: 'arriba', x: 465, y: 488, sobresale: 84, gato: 'recorte-banca', ancho: 108,
      ventana: { puntos: [[408, 392], [522, 392], [522, 488], [408, 488]] },
    },
    {
      clave: 'canasta', tipo: 'arriba', x: 192, y: 334, sobresale: 62, gato: 'recorte-hueco', ancho: 96,
      ventana: { puntos: [[140, 246], [246, 246], [246, 334], [140, 334]] },
    },
    {
      clave: 'arbusto', tipo: 'arriba', x: 66, y: 322, sobresale: 76, gato: 'recorte-banca', ancho: 108,
      ventana: { puntos: [[6, 228], [128, 228], [128, 322], [6, 322]] },
    },
    {
      clave: 'copa', tipo: 'arriba', x: 430, y: 208, sobresale: 62, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[376, 118], [486, 118], [486, 208], [376, 208]] },
    },
    {
      clave: 'tronco', tipo: 'izquierda', x: 427, y: 420, sobresale: 62, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[336, 368], [427, 368], [427, 472], [336, 472]] },
    },
    {
      clave: 'arbol', tipo: 'derecha', x: 166, y: 104, sobresale: 60, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[166, 52], [262, 52], [262, 156], [166, 156]] },
    },
  ],
  'dia-11': [
    {
      clave: 'canastilla', tipo: 'arriba', x: 217, y: 143, sobresale: 66, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[164, 54], [270, 54], [270, 143], [164, 143]] },
    },
    {
      clave: 'borda-centro', tipo: 'arriba', x: 272, y: 441, sobresale: 86, gato: 'recorte-banca', ancho: 112,
      ventana: { puntos: [[212, 348], [332, 348], [332, 441], [212, 441]] },
    },
    {
      clave: 'borda-izquierda', tipo: 'arriba', x: 126, y: 446, sobresale: 64, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[72, 356], [182, 356], [182, 446], [72, 446]] },
    },
    {
      clave: 'borda-derecha', tipo: 'arriba', x: 452, y: 439, sobresale: 62, gato: 'recorte-hueco', ancho: 96,
      ventana: { puntos: [[402, 352], [502, 352], [502, 439], [402, 439]] },
    },
    {
      clave: 'mar', tipo: 'arriba', x: 150, y: 640, sobresale: 64, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[92, 560], [208, 560], [208, 640], [92, 640]] },
    },
    {
      clave: 'nube', tipo: 'arriba', x: 440, y: 204, sobresale: 60, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[386, 112], [494, 112], [494, 204], [386, 204]] },
    },
  ],
  'dia-13': [
    {
      clave: 'puerta', tipo: 'arriba', x: 424, y: 437, sobresale: 50, gato: 'recorte-hueco', ancho: 64,
      ventana: { puntos: [[397, 437], [397, 400], [405, 386], [424, 379], [443, 386], [451, 400], [451, 437]] },
    },
    {
      clave: 'colina', tipo: 'arriba', x: 52, y: 331, sobresale: 78, gato: 'recorte-banca', ancho: 106,
      ventana: { puntos: [[0, 238], [108, 238], [108, 331], [0, 331]] },
    },
    {
      clave: 'nube', tipo: 'arriba', x: 250, y: 216, sobresale: 62, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[196, 126], [304, 126], [304, 216], [196, 216]] },
    },
    {
      clave: 'molino', tipo: 'izquierda', x: 345, y: 360, sobresale: 60, gato: 'recorte-hueco', ancho: 100,
      ventana: { puntos: [[256, 310], [345, 310], [345, 412], [256, 412]] },
    },
    {
      clave: 'ventana', tipo: 'arriba', x: 419, y: 345, sobresale: 44, gato: 'recorte-hueco', ancho: 54,
      ventana: { puntos: [[400, 295], [439, 295], [439, 345], [400, 345]] },
    },
    {
      clave: 'detras', tipo: 'derecha', x: 492, y: 402, sobresale: 44, gato: 'recorte-hueco', ancho: 96,
      ventana: { puntos: [[492, 352], [540, 352], [540, 452], [492, 452]] },
    },
  ],
};
