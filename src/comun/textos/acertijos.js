// Textos de interfaz de la aventura de acertijos.
//
// Los nombres de los lugares y lo que se dice al tocar cada cosa no están aquí: viven junto a sus datos
// (src/juegos/acertijos/capitulos/) como { es, en }.
export const ACERTIJOS = {
  // La pestaña de la bandeja: lo de siempre y, con un objeto seleccionado, cuál es ({objeto} = «el espejo»).
  'acertijos.bandeja.llevas': { es: 'Llevas', en: 'Carrying' },
  'acertijos.bandeja.usando': { es: 'Usando {objeto}', en: 'Using {objeto}' },
  // El cartel de final. Es provisional: el final de verdad llega en la etapa 8 (docs/motor-de-acertijos.md).
  'acertijos.fin.titulo': { es: '¡Todo listo!', en: 'All set!' },
  'acertijos.fin.texto': {
    es: 'Hasta aquí llega el capítulo por ahora. Lo que falta está en camino.',
    en: 'This is as far as the chapter goes for now. The rest is on its way.',
  },
  'acertijos.fin.reiniciar': { es: 'Empezar de nuevo', en: 'Start over' },
};
