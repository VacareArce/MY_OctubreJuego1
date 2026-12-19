// Objetos que la protagonista puede recoger y entregar en la aventura.
//
// clave  = nombre corto del objeto (lo usan las zonas con `da` y los encargos con `pide`).
// nombre = cómo se llama, en cada idioma ({ es, en }).
// uno    = cómo se dice con artículo («una ciruela»), para frases como «te llevas…».
// icono  = imagen que se dibuja en el inventario: una calcomanía (comun/listaCalcomanias.js)
//          o un recorte (juegos/gatos/piezas.js).

export const OBJETOS = [
  { clave: 'ciruela', nombre: { es: 'Ciruela', en: 'Plum' }, uno: { es: 'una ciruela', en: 'a plum' }, icono: 'ciruela' },
  { clave: 'bellota', nombre: { es: 'Bellota', en: 'Acorn' }, uno: { es: 'una bellota', en: 'an acorn' }, icono: 'bellota' },
  { clave: 'leche', nombre: { es: 'Leche', en: 'Milk' }, uno: { es: 'la leche', en: 'the milk' }, icono: 'leche' },
  // La galleta no se recoge de ninguna zona: es el premio de un encargo.
  { clave: 'galleta', nombre: { es: 'Galleta', en: 'Cookie' }, uno: { es: 'una galleta', en: 'a cookie' }, icono: 'galleta' },
  { clave: 'flor', nombre: { es: 'Flor', en: 'Flower' }, uno: { es: 'una flor', en: 'a flower' }, icono: 'flor-prado' },
  // La poción tampoco se recoge: es el premio del encargo de la flor.
  { clave: 'pocion', nombre: { es: 'Poción', en: 'Potion' }, uno: { es: 'la poción de viento', en: 'the wind potion' }, icono: 'pocion' },
  { clave: 'rollo', nombre: { es: 'Rollo de canela', en: 'Cinnamon roll' }, uno: { es: 'un rollo de canela', en: 'a cinnamon roll' }, icono: 'rollo' },
  { clave: 'rehilete', nombre: { es: 'Rehilete', en: 'Pinwheel' }, uno: { es: 'un rehilete', en: 'a pinwheel' }, icono: 'rehilete' },
  { clave: 'mapa', nombre: { es: 'Mapa', en: 'Map' }, uno: { es: 'el mapa del tesoro', en: 'the treasure map' }, icono: 'mapa' },
  { clave: 'salvavidas', nombre: { es: 'Salvavidas', en: 'Life ring' }, uno: { es: 'el salvavidas', en: 'the life ring' }, icono: 'salvavidas' },
  { clave: 'mora', nombre: { es: 'Mora', en: 'Berry' }, uno: { es: 'una mora', en: 'a berry' }, icono: 'mora' },
  { clave: 'estrella', nombre: { es: 'Estrella', en: 'Star' }, uno: { es: 'una estrella', en: 'a star' }, icono: 'estrella' },
  // Estos dos se consiguen ganando un minijuego (zonas con `juego` en lugares.js).
  { clave: 'canasta', nombre: { es: 'Canasta', en: 'Basket' }, uno: { es: 'la canasta de ciruelas', en: 'the basket of plums' }, icono: 'canasta' },
  { clave: 'brebaje', nombre: { es: 'Brebaje', en: 'Brew' }, uno: { es: 'la poción de burbujas', en: 'the bubble potion' }, icono: 'burbuja' },
];

// Para buscar un objeto por su clave: OBJETO.ciruela…
export const OBJETO = Object.fromEntries(OBJETOS.map((o) => [o.clave, o]));
