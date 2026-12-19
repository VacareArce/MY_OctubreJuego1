// La cosecha, nivel 1: atrapar ciruelas con la canasta. El gato tumba hojas y bellotas.
import NivelAtrapar from './NivelAtrapar.js';

export default class NivelCosecha extends NivelAtrapar {
  constructor() {
    super('NivelCosecha', {
      numero: 2, // con qué número se guarda que ya se completó
      nivel: 0,
      fondo: 'dia-06',
      jugador: 'canasta',
      gato: 'gato-banca',
      buenos: ['ciruela'],
      malos: ['hoja', 'bellota'],
      conReceta: false,
      meta: 20,
      // Los textos de abajo son { es, en }; la escena los pide con t() al dibujar.
      nombreMeta: { es: 'Ciruelas', en: 'Plums' }, // nombre de la meta en el marcador
      textoGanar: { es: '¡Canasta llena!', en: 'Basket full!' }, // título al ganar
      mensajeGanar: { es: 'Veinte ciruelas y ni una hoja de más.', en: 'Twenty plums, and not one stray leaf.' },
      siguiente: 'NivelPocion',
    });
  }
}
