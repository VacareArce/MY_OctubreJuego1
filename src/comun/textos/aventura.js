// Textos de interfaz de la campaña (la aventura de los encargos).
//
// Los textos de los lugares, objetos, personajes y diálogos no están aquí: viven junto a sus datos
// (src/juegos/aventura/) como { es, en }. Aquí solo van los de la pantalla: rótulos, guía y carteles.
export const AVENTURA = {
  // El rótulo de arriba a la derecha y el cartel con la lista de encargos.
  'aventura.encargos.boton': { es: 'Encargos {hechos}/{total}', en: 'Errands {hechos}/{total}' },
  'aventura.encargos.titulo': { es: 'Encargos', en: 'Errands' },
  'aventura.encargos.vacio': { es: 'Todavía nadie te ha pedido nada.', en: 'Nobody has asked you for anything yet.' },
  'aventura.encargos.cumplido': { es: 'Cumplido', en: 'Done' },
  'aventura.reiniciar': { es: 'Empezar de nuevo', en: 'Start over' },

  // La guía de debajo de la barra: dice qué toca hacer ahora.
  'aventura.guia.pide': { es: '{quien} quiere {que}', en: '{quien} wants {que}' },
  'aventura.guia.entrega': { es: 'Llévale {que} a {quien}', en: 'Take {que} to {quien}' },
  'aventura.guia.explorar': { es: 'Toca a los gatos para hablar con ellos', en: 'Tap the cats to talk to them' },
  'aventura.guia.todo': { es: '¡Todos los encargos cumplidos!', en: 'All errands done!' },
  'aventura.alguien': { es: 'Alguien', en: 'Someone' },

  // El mapa para saltar a un lugar ya visitado.
  'aventura.mapa.boton': { es: 'Mapa', en: 'Map' },
  'aventura.mapa.titulo': { es: '¿A dónde vas?', en: 'Where to?' },

  // Cuando un objeto se consigue ganando un minijuego (y lo que dice el fin de nivel al volver).
  'aventura.puerta.pregunta': { es: '¿Juegas para conseguir {objeto}?', en: 'Play to get {objeto}?' },
  'aventura.puerta.jugar': { es: 'Jugar', en: 'Play' },
  'aventura.puerta.ahoraNo': { es: 'Ahora no', en: 'Not now' },
  'aventura.puerta.volver': { es: 'Volver a la aventura', en: 'Back to the adventure' },
  'aventura.puerta.ganaste': { es: 'Te llevas {objeto}.', en: 'You get {objeto}.' },
  'aventura.puerta.ayuda': { es: 'Los gatos te ayudan: te llevas {objeto}.', en: 'The cats help out: you get {objeto}.' },


  // Avisos cortos que flotan sobre el dibujo.
  'aventura.nada.ya-lo-llevas': { es: 'Ya llevas {objeto}', en: 'You already have {objeto}' },
  'aventura.nada.no-hace-falta': { es: 'Ahora no hace falta', en: "You don't need that right now" },
  'aventura.nada.no-cabe': { es: 'No te cabe nada más', en: 'Your hands are full' },
  'aventura.miau': { es: '¡Miau!', en: 'Meow!' },

  // El cartel de «Encargo cumplido» y la escena final.
  'aventura.cumplido.titulo': { es: '¡Encargo cumplido!', en: 'Errand complete!' },
  'aventura.fin.titulo': { es: '¡Bien hecho!', en: 'Well done!' },
  'aventura.fin.mensaje': { es: 'Lois y Lestat están felices. ¡Gracias por ayudarlos!', en: 'Lois and Lestat are happy. Thank you for helping them!' },
  'aventura.fin.cuento1': {
    es: 'Con todos los encargos cumplidos, por fin hay un rato de calma.',
    en: 'With every errand done, there is finally a quiet moment.',
  },
  'aventura.fin.cuento2': {
    es: 'Lois y Lestat posan quietos, y ella los dibuja a los dos.',
    en: 'Lois and Lestat sit still, and she draws them both.',
  },
  'aventura.fin.seguir': { es: 'Seguir paseando', en: 'Keep wandering' },
  'aventura.fin.ver': { es: 'Ver el final', en: 'See the ending' },
};
