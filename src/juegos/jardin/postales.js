// Postales del álbum: las 16 ilustraciones originales de mayedecolores.
// costo = cosecha acumulada que hace falta para desbloquear cada una
// (4, 12, 24, 40… cada postal cuesta un poco más que la anterior).
import { ILUSTRACIONES } from '../../comun/ilustraciones.js';

export const POSTALES = ILUSTRACIONES.map((ilustracion, i) => ({
  clave: ilustracion.clave,
  costo: 2 * (i + 1) * (i + 2),
}));
