// Nivel 3: al caldero solo entra el ingrediente que pide la receta,
// y la receta cambia cada cuatro aciertos.
import NivelAtrapar from './NivelAtrapar.js';

export default class NivelPocion extends NivelAtrapar {
  constructor() {
    super('NivelPocion', {
      numero: 3,
      fondo: 'dia-04',
      jugador: 'caldero',
      gato: 'gato-mago',
      buenos: ['hongo', 'estrella', 'manzana', 'patito'],
      malos: [],
      conReceta: true,
      meta: 16,
      nombreMeta: 'Poción',
      textoGanar: '¡Poción lista!',
      mensajeGanar: 'Los gatos magos están orgullosos.',
      siguiente: null,
    });
  }
}
