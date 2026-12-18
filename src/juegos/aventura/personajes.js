// Personajes que hablan en la aventura: los dos gatos grises, Lois y Lestat.
// La protagonista (la chica pelirroja) no habla nunca, por eso no está en esta lista.
//
// clave   = nombre corto que se usa en los diálogos (campo `quien`) y en las zonas (campo `personaje`).
// nombre  = cómo se escribe su nombre en cada idioma ({ es, en }).
// retrato = calcomanía que se muestra junto a lo que dice (ver comun/listaCalcomanias.js).
//
// Lois es hembra: hiperactiva y decidida, habla rápido y con exclamaciones.
// Lestat es macho: tranquilo y lento, habla con pausas y puntos suspensivos.

export const PERSONAJES = [
  { clave: 'lois', nombre: { es: 'Lois', en: 'Lois' }, retrato: 'gato-tejado' },
  { clave: 'lestat', nombre: { es: 'Lestat', en: 'Lestat' }, retrato: 'gato-banca' },
];

// Para buscar un personaje por su clave: PERSONAJE.lois, PERSONAJE.lestat…
export const PERSONAJE = Object.fromEntries(PERSONAJES.map((p) => [p.clave, p]));
