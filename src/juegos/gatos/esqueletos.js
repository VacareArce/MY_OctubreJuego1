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
//                Con «pivote», gira alrededor de ese punto acompañando al brazo;
//                «sigue» es qué parte del giro del brazo copia (0.45 = casi la mitad).
// boca       = dónde está la boca y qué tan ancha es, para que mastique. Opcional.
// objeto     = lo que ofrece para recuperar una vida:
//                imagen, ancho con que se ve,
//                agarre: dónde va respecto a la muñeca (adelante = a lo largo de la mano),
//                enMano: true si ya lo lleva en la mano desde el principio,
//                giraConLaMano: true si se inclina con la mano.
// siNoLoToman = 'comer' (se lo lleva a la boca), 'guardar' (baja el brazo y lo conserva) o
//               'volar' (se le escapa con el viento y se agacha a recoger otro; ver cuerpos.js).
// alEmpezar  = gesto que hace al empezar el nivel: 'comer' o 'soplar'. Opcional.
// letrero    = lo que dice al ofrecerlo.
// poses      = a dónde va la muñeca en cada pose. El brazo se acomoda solo.
//                Cada pose puede traer «giroMano» (grados que gira la mano por su cuenta)
//                «dura» (milisegundos que tarda en llegar; si falta, sale de cuánto gira)
//                y «pausa» (milisegundos que espera al llegar, antes de seguir).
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
    tapa: { imagen: 'dia-01-manga', x: 212, y: 328, pivote: { x: 239.5, y: 358 }, sigue: 0.45 },
    boca: { x: 294, y: 269.5, ancho: 16 },
    objeto: { imagen: 'galleta', ancho: 34, agarre: { adelante: 20 } },
    alEmpezar: 'comer',
    siNoLoToman: 'comer',
    letrero: '¿una galleta?',
    poses: {
      reposo: { x: 225, y: 457, dura: 880 }, // baja sin prisa
      anticipacion: { x: 236, y: 444, dura: 240 }, // lo recoge un poco antes de moverse
      tomar: { x: 176, y: 364, giroMano: 18, dura: 430, pausa: 160 }, // el frasco de galletas: llega rápido y agarra
      ofrecer: { x: 190, y: 302, giroMano: -14, dura: 620 }, // la sube despacio
      boca: { x: 270, y: 300, giroMano: 16, dura: 520 },
    },
  },

  // El baño: el brazo descansa en el borde de la tina y ya sostiene una burbuja.
  'dia-07': {
    brazo: 'dia-07-brazo',
    hombro: { x: 379, y: 443 },
    largoBrazo: 73.7,
    largoAntebrazo: 85.9,
    lado: -1,
    // No hay manga: un disco de piel sobre el hombro oculta la unión con el cuello.
    tapa: { imagen: 'dia-07-tapa', x: 354, y: 420 },
    objeto: { imagen: 'burbuja', ancho: 37, agarre: { adelante: 4, alLado: 10 }, enMano: true },
    siNoLoToman: 'guardar',
    letrero: '¿una burbuja?',
    // El codo se queda apoyado en el borde de la bañera (cerca de 324, 492):
    // las poses solo giran el antebrazo alrededor de él.
    poses: {
      reposo: { x: 247, y: 454 },
      anticipacion: { x: 243, y: 463 },
      ofrecer: { x: 263, y: 431 },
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
    // La manga es una pieza suelta que gira con el brazo, para que salga por ella y no por un lado de la blusa.
    tapa: { imagen: 'dia-11-tapa', x: 392, y: 386, pivote: { x: 405, y: 395 }, sigue: 0.6 },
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
    objeto: {
      imagen: 'rehilete', ancho: 74, agarre: { adelante: 5, alLado: -44 }, enMano: true, giraConLaMano: true,
      // Palo y aspas por separado, para que las aspas giren solas (centro = fracción del dibujo).
      aspas: { palo: 'rehilete-palo', imagen: 'rehilete-aspas', centro: { x: 0.52, y: 0.437 } },
    },
    alEmpezar: 'soplar',
    siNoLoToman: 'volar', // se le escapa con el viento y recoge otro del suelo (necesita cuerpos.js)
    letrero: '¿un rehilete?',
    poses: {
      reposo: { x: 254, y: 444 },
      anticipacion: { x: 249, y: 449 },
      ofrecer: { x: 262, y: 398 },
      soltar: { x: 270, y: 386, giroMano: -22, dura: 220 }, // el tironcito con que se le escapa
      soplar: { x: 210, y: 362, giroMano: 152, dura: 560 }, // sube la mano al pecho: el rehilete queda frente a la boca
      recoger: { x: 302, y: 606 }, // el rehilete del suelo, por arriba (ella está agachada)
    },
  },
};
