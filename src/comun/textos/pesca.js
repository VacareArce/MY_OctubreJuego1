// Textos de interfaz de la pesca (la libreta, los carteles de captura y la frase guía de arriba).
// Los nombres de peces y zonas no están aquí: viven junto a su dato, en src/juegos/pesca/peces.js.
export const PESCA = {
  // La frase guía bajo la barra superior, una por momento del intento (se pide con la clave 'pesca.guia.<momento>').
  'pesca.guia.listo': { es: 'Toca para lanzar el anzuelo', en: 'Tap to cast your hook' },
  'pesca.guia.lanzando': { es: 'Toca otra vez: orilla, media u honda', en: 'Tap again: shallows, middle or deep' },
  // {zona} = el nombre de la zona en minúscula (campo «dentro» de ZONAS).
  'pesca.guia.esperando': { es: 'Zona {zona}. Espera a que pique…', en: 'Zone: {zona}. Wait for a bite…' },
  'pesca.guia.pica': { es: '¡PICA! ¡Toca ya!', en: 'BITE! Tap now!' },
  'pesca.guia.lucha': { es: 'Mantén presionado para subir la red', en: 'Hold down to raise the net' },

  // Cuando el intento falla, la guía dice por qué y vuelve a invitar a lanzar.
  'pesca.fallo.suelta': { es: '¡Se soltó! Toca para lanzar', en: 'It slipped away! Tap to cast' },
  'pesca.fallo.pronto': { es: '¡Muy pronto! Toca para lanzar', en: 'Too soon! Tap to cast' },
  'pesca.fallo.tarde': { es: 'Se fue… ¡toca más rápido! Toca para lanzar', en: 'It got away… tap faster! Tap to cast' },

  // El botón de arriba a la derecha que abre la libreta. {hechos}/{total} = especies pescadas y especies que hay.
  'pesca.libreta.boton': { es: 'Libreta {hechos}/{total}', en: 'Notebook {hechos}/{total}' },

  // El cartel de la libreta.
  'pesca.libreta.titulo': { es: 'Libreta de pesca · {hechos} de {total}', en: 'Fishing notebook · {hechos} of {total}' },
  // Pie de cada ficha de un pez ya pescado: cuántas veces y su récord.
  'pesca.libreta.dato': { es: '×{veces} · récord {cm} cm', en: '×{veces} · record {cm} cm' },
  // Pie de la ficha de un pez que todavía no se pesca: dónde buscarlo ({zona} en minúscula).
  'pesca.libreta.zona': { es: 'zona {zona}', en: 'zone: {zona}' },
  // Aviso al pie de la libreta mientras los peces sean temporales (ver src/comun/generadas.js).
  'pesca.libreta.ia': { es: 'Peces temporales, hechos con IA', en: 'Placeholder fish, made with AI' },

  // El cartel que sale al pescar.
  'pesca.captura.nueva': { es: '¡Pesca nueva!', en: 'New catch!' },
  'pesca.captura.repetida': { es: '¡Lo pescaste!', en: 'You caught it!' },
  'pesca.captura.medida': { es: '{cm} cm', en: '{cm} cm' },
  'pesca.captura.medida-record': { es: '{cm} cm · ¡nuevo récord!', en: '{cm} cm · new record!' },
  'pesca.captura.completa': { es: '¡Libreta completa!', en: 'Notebook complete!' },
  'pesca.captura.avance': { es: '{hechos} de {total} en la libreta', en: '{hechos} of {total} in the notebook' },
  'pesca.captura.seguir': { es: 'Seguir pescando', en: 'Keep fishing' },
};
