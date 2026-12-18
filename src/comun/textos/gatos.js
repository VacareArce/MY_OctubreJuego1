// Textos de interfaz de «¿Dónde están los gatos?».
// Los nombres de los lugares y lo que dice al ofrecer cada cosa NO están aquí:
// son contenido de datos y viven en juegos/gatos/rondas.js y esqueletos.js.
export const GATOS = {
  // El cartel que aparece al empezar cada nivel. {n} = número del nivel, {total} = cuántos hay,
  // {lugar} = nombre del lugar (ya traducido), {meta} = gatos que hay que atrapar.
  'gatos.anuncio.titulo': { es: 'Nivel {n} de {total} · {lugar}', en: 'Level {n} of {total} · {lugar}' },
  'gatos.anuncio.detalle': { es: 'Atrapa {meta} gatos cuando se asomen', en: 'Catch {meta} cats as they peek out' },
  'gatos.empezar': { es: 'Empezar', en: 'Start' },

  // El rótulo de arriba durante la partida. {atrapados} y {meta} = gatos atrapados y los que hacen falta.
  'gatos.marcador': { es: 'Nivel {n} · Gatos {atrapados}/{meta}', en: 'Level {n} · Cats {atrapados}/{meta}' },

  // Lo que sube y se desvanece junto a un gato o un objeto.
  'gatos.senuelo': { es: '¡eso no es un gato!', en: "that's not a cat!" }, // tocar algo que no era un gato
  'gatos.atrapado': { es: '¡miau!', en: 'meow!' }, // gato atrapado
  'gatos.burla': { es: '¡ñaña!', en: 'nyah nyah!' }, // gato que se escapa y se burla
  'gatos.sopla': { es: 'fuuu…', en: 'fwoo…' }, // la protagonista sopla el rehilete
  'gatos.mordisco': { es: '¡ñam!', en: 'nom nom!' }, // la protagonista muerde lo que ofrecía
  'gatos.seVolo': { es: '¡se voló!', en: 'it flew away!' }, // el viento se lleva el rehilete

  // La pantalla de fin de nivel (se pasan a FinNivel).
  'gatos.fin.gano.titulo': { es: '¡Los atrapaste a todos!', en: 'You caught them all!' },
  'gatos.fin.gano.mensaje': { es: 'Ningún gato se burló de ti al final.', en: 'No cat teased you at the end.' },
  'gatos.fin.perdio.titulo': { es: '¡Se burlaron de ti!', en: 'They teased you!' },
  'gatos.fin.perdio.mensaje': { es: 'Llegaste al nivel {n} de {total}.', en: 'You reached level {n} of {total}.' },
};
