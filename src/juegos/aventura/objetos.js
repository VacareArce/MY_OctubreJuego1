// Objetos que la protagonista puede recoger y entregar en la aventura.
//
// clave  = nombre corto del objeto (lo usan las zonas con `da` y los encargos con `pide`).
// nombre = cómo se llama, en cada idioma ({ es, en }).
// uno    = cómo se dice con artículo («una ciruela»), para frases como «te llevas…».
// icono  = calcomanía que se dibuja en el inventario (ver comun/listaCalcomanias.js).

export const OBJETOS = [
  { clave: 'ciruela', nombre: { es: 'Ciruela', en: 'Plum' }, uno: { es: 'una ciruela', en: 'a plum' }, icono: 'ciruela' },
];

// Para buscar un objeto por su clave: OBJETO.ciruela…
export const OBJETO = Object.fromEntries(OBJETOS.map((o) => [o.clave, o]));
