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
];

// Para buscar un objeto por su clave: OBJETO.ciruela…
export const OBJETO = Object.fromEntries(OBJETOS.map((o) => [o.clave, o]));
