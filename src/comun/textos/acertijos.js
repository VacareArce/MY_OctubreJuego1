// Textos de interfaz de la aventura de acertijos.
//
// Los nombres de los lugares y lo que se dice al tocar cada cosa no están aquí: viven junto a sus datos
// (src/juegos/acertijos/capitulos/) como { es, en }.
export const ACERTIJOS = {
  // La pestaña de la bandeja: lo de siempre y, con un objeto seleccionado, cuál es ({objeto} = «el espejo»).
  'acertijos.bandeja.llevas': { es: 'Llevas', en: 'Carrying' },
  'acertijos.bandeja.usando': { es: 'Usando {objeto}', en: 'Using {objeto}' },
  // Lo que se ve de cerca y el candado.
  'acertijos.vista.volver': { es: 'Volver', en: 'Go back' },
  'acertijos.candado.probar': { es: 'Probar a abrir', en: 'Try to open it' },
  // El cuaderno: su botón delante del candado, pasar a otra hoja (si hay más de una) y la hoja de cuando está vacío.
  'acertijos.cuaderno.abrir': { es: 'El cuaderno', en: 'The notebook' },
  'acertijos.cuaderno.otra': { es: 'Otra hoja', en: 'Next page' },
  'acertijos.cuaderno.vacio': {
    es: 'Todavía está en blanco. Lo que parezca una pista quedará dibujado aquí.',
    en: 'Still blank. Anything that looks like a clue will be drawn here.',
  },
  // La hoja de las pistas: la lista de acertijos (o lo que dice si no queda ninguno), la de uno del que todavía no se ha pedido
  // nada, y el botón de pedir, que cuenta cuál toca.
  'acertijos.pistas.titulo': { es: 'Las pistas', en: 'Hints' },
  'acertijos.pistas.elegir': { es: '¿Sobre qué quieres una pista?', en: 'What do you want a hint about?' },
  'acertijos.pistas.nada': {
    es: 'Ya está todo resuelto: no quedan pistas que pedir.',
    en: 'Everything is solved: there are no hints left to ask for.',
  },
  'acertijos.pistas.ninguna': {
    es: 'De esto todavía no has pedido ninguna pista. Cada una dice un poco más que la anterior.',
    en: "You haven't asked for a hint about this yet. Each one says a little more than the last.",
  },
  'acertijos.pistas.primera': { es: 'Una pista', en: 'A hint' },
  'acertijos.pistas.otra': { es: 'Otra pista', en: 'Another hint' },
  'acertijos.pistas.ultima': { es: 'La última pista', en: 'The last hint' },
  // Aviso al pie del cartel de pausa mientras haya dibujos temporales hechos con IA (ver src/comun/generadas.js).
  'acertijos.pausa.ia': { es: 'Dibujos temporales, hechos con IA', en: 'Temporary drawings, made with AI' },
  // El cartel de final. Es provisional: el final de verdad llega en la etapa 8 (docs/motor-de-acertijos.md).
  'acertijos.fin.titulo': { es: '¡Todo listo!', en: 'All set!' },
  'acertijos.fin.texto': {
    es: 'Hasta aquí llega el capítulo por ahora. Lo que falta está en camino.',
    en: 'This is as far as the chapter goes for now. The rest is on its way.',
  },
  'acertijos.fin.reiniciar': { es: 'Empezar de nuevo', en: 'Start over' },
};
