// Nivel 1: dónde está cada gato en cada ilustración.
// x, y = centro del gato; r = radio de la zona que cuenta como acierto.
// Las medidas están en píxeles de la ilustración original (1080 x 1350).
// Para añadir otro día, copia un bloque y ajusta las coordenadas.
// Truco: abre el juego con ?debug al final de la dirección para ver las zonas.

export const GATOS_ESCONDIDOS = [
  {
    clave: 'dia-01',
    gatos: [
      { x: 410, y: 350, r: 85 },
      { x: 880, y: 780, r: 105 },
    ],
  },
  {
    clave: 'dia-04',
    gatos: [
      { x: 170, y: 490, r: 115 },
      { x: 170, y: 930, r: 130 },
    ],
  },
  {
    clave: 'dia-05',
    gatos: [
      { x: 440, y: 300, r: 110 },
      { x: 210, y: 450, r: 110 },
    ],
  },
  {
    clave: 'dia-07',
    gatos: [
      { x: 125, y: 240, r: 100 },
      { x: 260, y: 510, r: 110 },
    ],
  },
  {
    clave: 'dia-11',
    gatos: [
      { x: 440, y: 265, r: 90 },
      { x: 545, y: 865, r: 90 },
    ],
  },
  {
    clave: 'dia-13',
    gatos: [
      { x: 545, y: 540, r: 75 },
      { x: 845, y: 650, r: 70 },
    ],
  },
];
