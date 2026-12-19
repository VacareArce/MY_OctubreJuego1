// La cosecha, nivel 2 (la poción): al caldero solo entra el ingrediente que pide la receta,
// y la receta cambia cada cuatro aciertos.
import NivelAtrapar from './NivelAtrapar.js';

export default class NivelPocion extends NivelAtrapar {
  constructor() {
    super('NivelPocion', {
      numero: 3,
      nivel: 1,
      fondo: 'dia-04',
      jugador: 'caldero',
      gato: 'gato-mago',
      buenos: ['hongo', 'estrella', 'manzana', 'patito'],
      malos: [],
      conReceta: true,
      meta: 16,
      // Los textos de abajo son { es, en }; la escena los pide con t() al dibujar.
      nombreMeta: { es: 'Poción', en: 'Potion' }, // nombre de la meta en el marcador
      textoGanar: { es: '¡Poción lista!', en: 'Potion ready!' }, // título al ganar
      mensajeGanar: { es: 'Los gatos magos están orgullosos.', en: 'The wizard cats are so proud.' },
      siguiente: null,
    });
  }
}
