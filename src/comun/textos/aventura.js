// Textos de interfaz de la campaña (la aventura de los encargos).
//
// Los textos de los lugares, objetos, personajes y diálogos no están aquí: viven junto a sus datos
// (src/juegos/aventura/) como { es, en }. Aquí solo van los de la pantalla: rótulos, guía y carteles.
export const AVENTURA = {
  // El rótulo de arriba a la derecha y el cartel con la lista de encargos.
  'aventura.encargos.boton': { es: 'Encargos {hechos}/{total}', en: 'Errands {hechos}/{total}' },
  'aventura.encargos.titulo': { es: 'Encargos', en: 'Errands' },
  'aventura.encargos.vacio': { es: 'Todavía nadie te ha pedido nada.', en: 'Nobody has asked you for anything yet.' },
  'aventura.encargos.pedido': { es: 'Pendiente', en: 'To do' },
  'aventura.encargos.cumplido': { es: 'Cumplido', en: 'Done' },
  'aventura.reiniciar': { es: 'Volver a empezar', en: 'Start over' },

  // La guía de debajo de la barra: dice qué toca hacer ahora.
  'aventura.guia.pide': { es: '{quien} quiere {que}', en: '{quien} wants {que}' },
  'aventura.guia.entrega': { es: 'Llévale {que} a {quien}', en: 'Take {que} to {quien}' },
  'aventura.guia.explorar': { es: 'Toca a los gatos para hablar con ellos', en: 'Tap the cats to talk to them' },
  'aventura.guia.todo': { es: '¡Todos los encargos cumplidos!', en: 'All errands done!' },
  'aventura.alguien': { es: 'Alguien', en: 'Someone' },


  // Avisos cortos que flotan sobre el dibujo.
  'aventura.nada.ya-lo-llevas': { es: 'Ya llevas {objeto}', en: 'You already have {objeto}' },
  'aventura.nada.no-hace-falta': { es: 'Ahora no hace falta', en: "You don't need that right now" },
  'aventura.miau': { es: '¡Miau!', en: 'Meow!' },

  // El cartel de «Encargo cumplido» y el cartel final.
  'aventura.cumplido.titulo': { es: '¡Encargo cumplido!', en: 'Errand complete!' },
  'aventura.fin.titulo': { es: '¡Bien hecho!', en: 'Well done!' },
  'aventura.fin.mensaje': { es: 'Lois y Lestat están felices. ¡Gracias por ayudarlos!', en: 'Lois and Lestat are happy. Thank you for helping them!' },
};
