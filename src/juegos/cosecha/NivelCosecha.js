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
      nombreMeta: 'Ciruelas',
      textoGanar: '¡Canasta llena!',
      mensajeGanar: 'Veinte ciruelas y ni una hoja de más.',
      siguiente: 'NivelPocion',
    });
  }
}
