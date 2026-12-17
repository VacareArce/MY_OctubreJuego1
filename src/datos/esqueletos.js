// Esqueletos: el brazo de la protagonista en cada ilustración que lo tenga.
// Las piezas (brazo, mano, manga) las genera scripts/preparar_dia01.py.
// Todas las medidas están en píxeles del juego (540 x 675).
//
// hombro     = articulación de la que cuelga el brazo (queda bajo la manga).
// largoBrazo = hombro a codo; largoAntebrazo = codo a muñeca.
// lado       = 1 o -1: hacia qué lado se dobla el codo.
// muneca     = punto de la imagen de la mano que va pegado al brazo (en píxeles de esa imagen).
// manga      = dónde se dibuja la manga, que tapa la unión del hombro.
// poses      = a dónde va la muñeca en cada pose. El brazo se acomoda solo.

export const ESQUELETOS = {
  'dia-01': {
    brazo: 'dia-01-brazo',
    mano: 'dia-01-mano',
    imagenManga: 'dia-01-manga',
    hombro: { x: 239.5, y: 358 },
    largoBrazo: 50,
    largoAntebrazo: 50,
    lado: -1,
    muneca: { x: 36, y: 6 },
    manga: { x: 212, y: 338 },
    poses: {
      reposo: { x: 225, y: 457 },
      anticipacion: { x: 234, y: 447 }, // lo recoge un poco antes de moverse
      frasco: { x: 176, y: 364 },
      ofrecer: { x: 190, y: 302 },
      boca: { x: 272, y: 305 },
    },
  },
};
