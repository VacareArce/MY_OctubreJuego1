// Textos de interfaz de el jardín y el álbum de postales.
// Los nombres de las plantas no están aquí: viven junto a su dato, en src/juegos/jardin/plantas.js.
// {planta} = nombre de la planta (en minúscula en las frases de semillas: «sinSemillas» y «regaloSemilla»).
export const JARDIN = {
  // --- Pantalla del jardín ---
  'jardin.irAlAlbum': { es: 'Álbum →', en: 'Album →' }, // botón de arriba a la derecha
  'jardin.cosecha': { es: 'Cosecha: {n}', en: 'Harvest: {n}' }, // rótulo de arriba en el centro
  'jardin.dia': { es: 'Día', en: 'Day' }, // junto al sol
  'jardin.noche': { es: 'Noche', en: 'Night' }, // junto a la luna
  'jardin.lista': { es: '¡lista!', en: 'Ready!' }, // sobre una planta que ya se puede cosechar
  'jardin.postalA': { es: 'postal a los {costo}', en: 'postcard at {costo}' }, // arriba a la derecha: cosecha para la siguiente postal
  'jardin.albumCompleto': { es: '¡álbum completo!', en: 'Album complete!' },
  'jardin.deDia': { es: 'de día', en: 'by day' }, // bajo cada semilla que crece de día
  'jardin.deNoche': { es: 'de noche', en: 'at night' }, // bajo cada semilla que crece de noche

  // --- Mensajes de la línea de abajo ---
  'jardin.elige': { es: 'Elige una semilla y toca una parcela', en: 'Pick a seed and tap a plot' },
  'jardin.sembrada': { es: '{planta} sembrada', en: '{planta} planted' },
  'jardin.sembrada.dia': { es: '{planta} sembrada: crece de día', en: '{planta} planted: grows by day' },
  'jardin.sembrada.noche': { es: '{planta} sembrada: crece de noche', en: '{planta} planted: grows at night' },
  'jardin.sinSemillas': { es: 'No te quedan semillas de {planta}', en: 'No {planta} seeds left' },
  'jardin.regada': { es: '¡Regada!', en: 'Watered!' },
  'jardin.semillaExtra': { es: '¡Salió una semilla de más!', en: 'An extra seed popped out!' },
  'jardin.creciendo': { es: 'Está creciendo…', en: 'It is growing…' },
  'jardin.duerme.dia': { es: 'Duerme: crece de día', en: 'Asleep: grows by day' },
  'jardin.duerme.noche': { es: 'Duerme: crece de noche', en: 'Asleep: grows at night' },
  'jardin.datosPlanta': { es: '{planta}: tarda {segundos} s y da {valor} de cosecha', en: '{planta}: takes {segundos} s, gives {valor} harvest' },
  'jardin.gatoDormido': { es: '¡Un gato se durmió! Tócalo para despertarlo', en: 'A cat fell asleep! Tap it to wake it' },

  // --- Los gatos ---
  'jardin.tocame': { es: '¡tócame!', en: 'Tap me!' }, // letrero sobre el gato dormido
  'jardin.miau': { es: '¡miau!', en: 'Meow!' }, // sube cuando se despierta
  'jardin.regaloSemilla': { es: '+1 semilla de {planta}', en: '+1 {planta} seed' }, // un gato regala una semilla

  // --- Cartel de postal ganada ---
  'jardin.nuevaPostal': { es: '¡Nueva postal!', en: 'New postcard!' },
  'jardin.numeroPostal': { es: '{numero} de {total}', en: '{numero} of {total}' },
  'jardin.seguir': { es: 'Seguir', en: 'Continue' },
  'jardin.verAlbum': { es: 'Ver álbum', en: 'See album' },

  // --- Álbum de postales ---
  'jardin.album.volver': { es: '← Jardín', en: '← Garden' },
  'jardin.album.titulo': { es: 'Álbum · {n} de {total}', en: 'Album · {n} of {total}' },
  'jardin.album.costo': { es: 'cosecha {costo}', en: 'harvest {costo}' }, // bajo el candado de una postal sin ganar
  'jardin.album.cerrar': { es: 'toca para cerrar', en: 'tap to close' },
  'jardin.album.ia': {
    es: 'Algunos elementos del jardín se generaron con IA a partir de su estilo.',
    en: 'Some garden elements were made with AI, based on her style.',
  },
};
