// Plantas del jardín (nivel 4).
// calcomania = recorte que se muestra (ver comun/listaCalcomanias.js).
// segundos   = cuánto tarda en crecer.
// cuando     = 'dia' o 'noche': solo crece a esa hora.
// valor      = cuánta cosecha da al recogerla.
// semillas   = con cuántas semillas se empieza.

export const PLANTAS = [
  { clave: 'flor', nombre: 'Flor', calcomania: 'flor', segundos: 12, cuando: 'dia', valor: 1, semillas: 4 },
  { clave: 'mora', nombre: 'Mora', calcomania: 'mora', segundos: 18, cuando: 'dia', valor: 2, semillas: 2 },
  { clave: 'ciruela', nombre: 'Ciruela', calcomania: 'ciruela', segundos: 25, cuando: 'dia', valor: 3, semillas: 2 },
  { clave: 'hongo', nombre: 'Hongo', calcomania: 'hongo', segundos: 14, cuando: 'noche', valor: 3, semillas: 1 },
  { clave: 'estrella', nombre: 'Estrella', calcomania: 'estrella', segundos: 20, cuando: 'noche', valor: 4, semillas: 1 },
];

// Para buscar una planta por su clave: PLANTA.flor, PLANTA.mora…
export const PLANTA = Object.fromEntries(PLANTAS.map((p) => [p.clave, p]));
