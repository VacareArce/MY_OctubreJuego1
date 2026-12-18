// Rondas del nivel 1 «Atrapa a los gatos». Cada ronda es una pantalla
// distinta (otra ilustración) y es más difícil que la anterior.
//
// escenario  = ilustración donde ocurre (sus escondites están en juegos/gatos/escondites.js).
// lugar      = nombre que se anuncia al empezar, en los dos idiomas: { es, en } (se lee con t()).
// asomado    = milisegundos que el gato se queda asomado antes de burlarse e irse.
// pausa      = milisegundos mínimo y máximo entre una aparición y la siguiente.
// aLaVez     = cuántas cosas pueden estar asomadas al mismo tiempo.
// escondites = cuántos escondites se usan (los primeros de juegos/gatos/escondites.js).
// amague     = probabilidad (0 a 1) de que solo asome las orejas y se arrepienta.
// senuelo    = probabilidad de que salga algo que NO es un gato (tocarlo es fallo).
// meta       = gatos que hay que atrapar para pasar de ronda.
// fallos     = cuántos fallos se permiten en la ronda (gato que se escapa o señuelo tocado).

export const RONDAS = [
  { escenario: 'dia-01', lugar: { es: 'El árbol', en: 'The tree' }, asomado: 2200, pausa: [700, 1300], aLaVez: 1, escondites: 3, amague: 0, senuelo: 0, meta: 5, fallos: 4 },
  { escenario: 'dia-07', lugar: { es: 'El baño', en: 'The bathroom' }, asomado: 1700, pausa: [600, 1100], aLaVez: 1, escondites: 4, amague: 0, senuelo: 0, meta: 6, fallos: 4 },
  { escenario: 'dia-06', lugar: { es: 'Las ciruelas', en: 'The plums' }, asomado: 1400, pausa: [500, 1000], aLaVez: 1, escondites: 5, amague: 0.2, senuelo: 0, meta: 7, fallos: 4 },
  { escenario: 'dia-11', lugar: { es: 'El barco', en: 'The boat' }, asomado: 1200, pausa: [450, 900], aLaVez: 2, escondites: 6, amague: 0.2, senuelo: 0.2, meta: 8, fallos: 4 },
  { escenario: 'dia-13', lugar: { es: 'El molino', en: 'The windmill' }, asomado: 950, pausa: [350, 750], aLaVez: 2, escondites: 6, amague: 0.25, senuelo: 0.25, meta: 10, fallos: 4 },
];

// Cosas que salen en vez de un gato (calcomanías ya existentes).
export const SENUELOS = ['patito', 'sombrero'];

// La opción de vida: cuándo ofrece algo la protagonista para recuperar un corazón.
export const OFERTA_DE_VIDA = {
  conVidas: 2, // se ofrece cuando quedan estas vidas o menos
  esperaMinima: 9000, // después de una oferta, espera al menos esto (ms) antes de repetir…
  esperaMaxima: 15000, // …y como mucho esto
};
