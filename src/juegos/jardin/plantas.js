// Plantas del jardín (nivel 4).
// clave           = nombre interno; es lo único que se guarda en la partida.
// nombre          = cómo se llama la planta, en los dos idiomas { es, en }.
// nombreMinuscula = el mismo nombre para el medio de una frase («semillas de flor»),
//                   porque pasar a minúsculas con código no sirve en todos los idiomas.
// calcomania      = recorte que se muestra (ver comun/listaCalcomanias.js).
// segundos        = cuánto tarda en crecer.
// cuando          = 'dia' o 'noche': solo crece a esa hora.
// valor           = cuánta cosecha da al recogerla.
// semillas        = con cuántas semillas se empieza.

export const PLANTAS = [
  { clave: 'flor', nombre: { es: 'Flor', en: 'Flower' }, nombreMinuscula: { es: 'flor', en: 'flower' }, calcomania: 'flor', segundos: 12, cuando: 'dia', valor: 1, semillas: 4 },
  { clave: 'mora', nombre: { es: 'Mora', en: 'Blackberry' }, nombreMinuscula: { es: 'mora', en: 'blackberry' }, calcomania: 'mora', segundos: 18, cuando: 'dia', valor: 2, semillas: 2 },
  { clave: 'ciruela', nombre: { es: 'Ciruela', en: 'Plum' }, nombreMinuscula: { es: 'ciruela', en: 'plum' }, calcomania: 'ciruela', segundos: 25, cuando: 'dia', valor: 3, semillas: 2 },
  { clave: 'hongo', nombre: { es: 'Hongo', en: 'Mushroom' }, nombreMinuscula: { es: 'hongo', en: 'mushroom' }, calcomania: 'hongo', segundos: 14, cuando: 'noche', valor: 3, semillas: 1 },
  { clave: 'estrella', nombre: { es: 'Estrella', en: 'Star' }, nombreMinuscula: { es: 'estrella', en: 'star' }, calcomania: 'estrella', segundos: 20, cuando: 'noche', valor: 4, semillas: 1 },
];

// Para buscar una planta por su clave: PLANTA.flor, PLANTA.mora…
export const PLANTA = Object.fromEntries(PLANTAS.map((p) => [p.clave, p]));
