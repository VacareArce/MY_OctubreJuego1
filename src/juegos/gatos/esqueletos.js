// Esqueletos: el brazo de la protagonista en cada ilustración que lo tenga.
// Las piezas las generan herramientas/imagenes/preparar_dia01.py y herramientas/imagenes/preparar_brazos.py.
// Todas las medidas están en píxeles del juego (540 x 675).
//
// hombro     = articulación de la que cuelga el brazo (queda bajo la manga).
// largoBrazo = hombro a codo; largoAntebrazo = codo a muñeca.
// lado       = 1 o -1: hacia qué lado se dobla el codo.
// mano       = imagen de la mano, si es una pieza aparte (si no, viene en la punta del brazo).
// muneca     = punto de la imagen de la mano que va pegado al brazo (en píxeles de esa imagen).
// tapa       = pieza que se dibuja encima para ocultar la unión del hombro (la manga). Opcional.
// objeto     = lo que ofrece para recuperar una vida:
//                imagen, ancho con que se ve,
//                agarre: dónde va respecto a la muñeca (adelante = a lo largo de la mano),
//                enMano: true si ya lo lleva en la mano desde el principio,
//                giraConLaMano: true si se inclina con la mano.
// siNoLoToman = 'comer' (se lo lleva a la boca) o 'guardar' (baja el brazo y lo conserva).
// letrero    = lo que dice al ofrecerlo.
// poses      = a dónde va la muñeca en cada pose. El brazo se acomoda solo.
//                reposo, anticipacion, ofrecer; tomar (si hay que ir por el objeto);
//                boca (si se lo come).

export const ESQUELETOS = {
  'dia-01': {
    brazo: 'dia-01-brazo',
    mano: 'dia-01-mano',
    hombro: { x: 239.5, y: 358 },
    largoBrazo: 50,
    largoAntebrazo: 50,
    lado: -1,
    muneca: { x: 36, y: 6 },
    tapa: { imagen: 'dia-01-manga', x: 212, y: 338 },
    objeto: { imagen: 'galleta', ancho: 34, agarre: { adelante: 20 } },
    siNoLoToman: 'comer',
    letrero: '¿una galleta?',
    poses: {
      reposo: { x: 225, y: 457 },
      anticipacion: { x: 234, y: 447 }, // lo recoge un poco antes de moverse
      tomar: { x: 176, y: 364 }, // el frasco de galletas
      ofrecer: { x: 190, y: 302 },
      boca: { x: 272, y: 305 },
    },
  },

  // El baño: el brazo está dentro de la tina y ya sostiene una burbuja.
  'dia-07': {
    brazo: 'dia-07-brazo',
    hombro: { x: 374, y: 442 },
    largoBrazo: 74.6,
    largoAntebrazo: 82.6,
    lado: -1,
    objeto: { imagen: 'burbuja', ancho: 38, agarre: { adelante: 13 }, enMano: true },
    siNoLoToman: 'guardar',
    letrero: '¿una burbuja?',
    poses: {
      reposo: { x: 250, y: 451 },
      anticipacion: { x: 256, y: 457 },
      ofrecer: { x: 238, y: 392 },
    },
  },

  // Las ciruelas: el brazo que sostiene la canasta toma una ciruela.
  'dia-06': {
    brazo: 'dia-06-brazo',
    hombro: { x: 280, y: 286 },
    largoBrazo: 61.4,
    largoAntebrazo: 93.6,
    lado: -1,
    tapa: { imagen: 'dia-06-tapa', x: 259, y: 257.5 },
    objeto: { imagen: 'ciruela-suelta', ancho: 30, agarre: { adelante: -6 } },
    siNoLoToman: 'comer',
    letrero: '¿una ciruela?',
    poses: {
      reposo: { x: 212, y: 403 },
      anticipacion: { x: 219, y: 408 },
      tomar: { x: 200, y: 346 }, // la canasta
      ofrecer: { x: 316, y: 240 }, // sobre el cielo, donde no se confunde con las ciruelas del árbol
      boca: { x: 243, y: 186 },
    },
  },

  // El barco: saca un salvavidas pequeño de detrás de la borda.
  'dia-11': {
    brazo: 'dia-11-brazo',
    hombro: { x: 405, y: 395 },
    largoBrazo: 37,
    largoAntebrazo: 37.1,
    lado: 1,
    tapa: { imagen: 'dia-11-tapa', x: 320, y: 385 },
    objeto: { imagen: 'salvavidas-mini', ancho: 38, agarre: { adelante: -4 } },
    siNoLoToman: 'guardar',
    letrero: '¿un salvavidas?',
    poses: {
      reposo: { x: 408, y: 469 },
      anticipacion: { x: 405, y: 464 },
      tomar: { x: 414, y: 470 },
      ofrecer: { x: 452, y: 428 },
    },
  },

  // El molino: ofrece el rehilete que lleva en la mano.
  'dia-13': {
    brazo: 'dia-13-brazo',
    hombro: { x: 184, y: 386 },
    largoBrazo: 45.4,
    largoAntebrazo: 45.5,
    lado: 1,
    tapa: { imagen: 'dia-13-tapa', x: 165, y: 357.5 },
    objeto: { imagen: 'rehilete', ancho: 74, agarre: { adelante: 5, alLado: -44 }, enMano: true, giraConLaMano: true },
    siNoLoToman: 'guardar',
    letrero: '¿un rehilete?',
    poses: {
      reposo: { x: 254, y: 444 },
      anticipacion: { x: 249, y: 449 },
      ofrecer: { x: 262, y: 398 },
    },
  },
};
