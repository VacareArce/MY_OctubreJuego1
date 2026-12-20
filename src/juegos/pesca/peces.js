// Lo que se puede pescar en el nivel 5.
//
// nombre    = cómo se llama, en los dos idiomas: { es, en }. Se lee con t().
// corto     = nombre corto para el espacio pequeño de la lucha, también { es, en }
//             (no se saca partiendo el nombre: en cada idioma se escribe a mano).
// zona      = dónde vive: 'orilla', 'media' u 'honda' (según qué tan lejos lances).
// peso      = qué tan seguido sale dentro de su zona (más alto = más común).
// cm        = tamaño mínimo y máximo.
// calcomania = recorte de una ilustración; si no tiene, el pez se dibuja con
//              código usando «color» y «forma» (o con la imagen generada
//              'pez-<clave>' si existe en public/generadas/).
//
// Cómo pelea (la columna de la lucha mide 1 de alto):
// red       = tamaño de tu red. Más pequeña = más difícil.
// rapidez   = qué tan rápido nada.
// salto     = cuánto se aleja como mucho en cada movimiento.
// pausa     = segundos mínimo y máximo entre un movimiento y otro.
// fuerza    = qué tan rápido se escapa cuando está fuera de la red.
// tendencia = 'abajo' o 'arriba' si le gusta irse a un extremo.

export const PECES = [
  // --- Orilla: fáciles ---
  { clave: 'patito',
    nombre: { es: 'Patito de hule', en: 'Rubber duck' }, corto: { es: 'Patito', en: 'Duck' },
    zona: 'orilla', peso: 3, cm: [8, 12], calcomania: 'patito',
    red: 0.34, rapidez: 0.25, salto: 0.3, pausa: [1.0, 1.8], fuerza: 0.1 },
  { clave: 'sardina',
    nombre: { es: 'Sardina', en: 'Sardine' }, corto: { es: 'Sardina', en: 'Sardine' },
    zona: 'orilla', peso: 5, cm: [10, 20], color: 0x8fa8c8, forma: 'larga',
    red: 0.3, rapidez: 0.45, salto: 0.4, pausa: [0.7, 1.4], fuerza: 0.13 },
  { clave: 'mojarra',
    nombre: { es: 'Mojarra', en: 'Sunfish' }, corto: { es: 'Mojarra', en: 'Sunfish' },
    zona: 'orilla', peso: 3, cm: [15, 30], color: 0xe0a93b, forma: 'alta',
    red: 0.28, rapidez: 0.6, salto: 0.5, pausa: [0.5, 1.1], fuerza: 0.15 },

  // --- Media: dan pelea ---
  { clave: 'salvavidas',
    nombre: { es: 'Salvavidas perdido', en: 'Lost life ring' }, corto: { es: 'Salvavidas', en: 'Life ring' },
    zona: 'media', peso: 2, cm: [40, 45], calcomania: 'salvavidas',
    red: 0.3, rapidez: 0.35, salto: 0.35, pausa: [0.9, 1.6], fuerza: 0.12 },
  { clave: 'bagre',
    nombre: { es: 'Bagre', en: 'Catfish' }, corto: { es: 'Bagre', en: 'Catfish' },
    zona: 'media', peso: 4, cm: [30, 60], color: 0x8a6a4a, forma: 'larga',
    red: 0.26, rapidez: 0.55, salto: 0.6, pausa: [0.6, 1.3], fuerza: 0.17, tendencia: 'abajo' },
  { clave: 'trucha',
    nombre: { es: 'Trucha saltarina', en: 'Leaping trout' }, corto: { es: 'Trucha', en: 'Trout' },
    zona: 'media', peso: 4, cm: [25, 50], color: 0xd9737f, forma: 'normal',
    red: 0.26, rapidez: 1.0, salto: 0.7, pausa: [0.35, 0.8], fuerza: 0.17 },

  // --- Honda: difíciles ---
  { clave: 'globo',
    nombre: { es: 'Pez globo', en: 'Pufferfish' }, corto: { es: 'Pez', en: 'Puffer' },
    zona: 'honda', peso: 4, cm: [20, 35], color: 0x7fa67a, forma: 'redonda',
    red: 0.23, rapidez: 0.9, salto: 0.45, pausa: [0.25, 0.6], fuerza: 0.19 },
  { clave: 'estrella',
    nombre: { es: 'Estrella caída', en: 'Fallen star' }, corto: { es: 'Estrella', en: 'Star' },
    zona: 'honda', peso: 3, cm: [5, 9], calcomania: 'estrella',
    red: 0.21, rapidez: 1.2, salto: 0.8, pausa: [0.4, 0.9], fuerza: 0.2, tendencia: 'arriba' },
  { clave: 'dorado',
    nombre: { es: 'Pez dorado', en: 'Goldfish' }, corto: { es: 'Pez', en: 'Goldfish' },
    zona: 'honda', peso: 1, cm: [40, 80], color: 0xf2c94c, forma: 'normal',
    red: 0.22, rapidez: 1.1, salto: 0.7, pausa: [0.3, 0.7], fuerza: 0.18 },
];

// Las zonas del medidor de lanzamiento.
// nombre = lo que dice el medidor, { es, en }.
// dentro = el mismo nombre para meterlo en una frase (en minúscula), { es, en }.
// hasta  = hasta dónde llega la zona en el medidor (de 0 a 1).
export const ZONAS = [
  { clave: 'orilla', nombre: { es: 'Orilla', en: 'Shallows' }, dentro: { es: 'orilla', en: 'shallows' }, hasta: 0.42 },
  { clave: 'media', nombre: { es: 'Media', en: 'Middle' }, dentro: { es: 'media', en: 'middle' }, hasta: 0.78 },
  { clave: 'honda', nombre: { es: 'Honda', en: 'Deep' }, dentro: { es: 'honda', en: 'deep' }, hasta: 1 },
];
