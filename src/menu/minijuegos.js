// Los minijuegos y la campaña: lo que muestra el menú y la portada de cada uno
// (título, reglas, niveles si los tiene y opciones del modo desarrollador).
//
// clave       = nombre de la escena que se abre al empezar.
// numeros     = con qué números se guarda que ya se completó (uno por nivel que da estrella).
// reglas      = lo que explica el botón «Reglas» (y el «?» dentro del juego): un título, los pasos
//               ([icono, texto] o [icono, texto, anchoDelIcono]), el texto del botón y la llave con
//               que se recuerda que ya se vieron. El cartel se acomoda solo (src/comun/carteles.js).
// niveles     = lista de niveles, si el minijuego tiene varios. Un nivel con «escena»
//               se abre en esa escena; sin ella, es una ronda de la escena principal.
// desarrollo  = interruptores y datos guardados que ofrece el engranaje.
//
// Los textos que lee quien juega (titulo, descripcion, titulo y pasos de las reglas, boton,
// nombre de cada nivel) son { es, en }: se leen con t() al dibujar (src/comun/idioma.js).
// Se escriben de corrido, sin saltos de línea: quien los dibuja parte los renglones.
import { RONDAS } from '../juegos/gatos/rondas.js';
import { esPuerta } from '../juegos/aventura/puerta.js';

export const MINIJUEGOS = [
  {
    clave: 'NivelAtrapaGatos',
    numeros: [1],
    miniatura: 'dia-01',
    titulo: { es: '¿Dónde están los gatos?', en: 'Where Are the Cats?' },
    descripcion: {
      es: 'Atrápalos cuando se asomen. Cada nivel es más difícil.',
      en: 'Catch them peeking out. Each level is harder.',
    },
    // El nombre de cada nivel ya viene en los dos idiomas desde rondas.js.
    niveles: RONDAS.map((ronda) => ({ nombre: ronda.lugar, miniatura: ronda.escenario })),
    reglas: {
      titulo: { es: 'Cómo atrapar a los gatos', en: 'How to catch the cats' },
      pasos: [
        ['recorte-hueco', { es: 'Los gatos se asoman por distintos lados. ¡Tócalos rápido!', en: 'Cats peek out from different places. Tap them fast!' }],
        ['recorte-banca', { es: 'Cada nivel es un dibujo nuevo, y cada vez son más rápidos.', en: 'Each level is a new drawing, and the cats get faster.' }],
        ['recorte-hueco-sorpresa', { es: 'Si lo tocas a tiempo, se sorprende y cuenta como atrapado.', en: 'Tap one in time and it gets surprised: it counts as caught.' }],
        ['recorte-hueco-burla', { es: 'Si se te escapa, se burla y pierdes un corazón.', en: 'If one gets away, it teases you and you lose a heart.' }],
        ['patito', { es: 'Ojo: no todo lo que se asoma es un gato. Tocar otra cosa es un fallo.', en: 'Careful: not all that peeks out is a cat. Tapping the rest is a miss.' }],
        ['galleta', { es: 'Si te quedan pocas vidas, acepta lo que te ofrezcan y recupera una.', en: 'Low on lives? Accept what you are offered and win one back.' }],
      ],
      boton: { es: '¡A buscarlos!', en: 'Find them!' },
      llave: 'dias-de-gatos.atrapa.instructivo',
    },
    desarrollo: {
      interruptores: [
        ['laboratorio', 'Laboratorio del brazo'],
        ['debug', 'Ver escondites y huesos'],
        ['todosLosNiveles', 'Todos los niveles abiertos'],
      ],
      guardado: [],
    },
  },
  {
    // La cosecha y la poción son dos niveles del mismo minijuego: atrapar lo que cae.
    clave: 'NivelCosecha',
    numeros: [2, 3],
    miniatura: 'dia-06',
    titulo: { es: 'La cosecha', en: 'The Harvest' },
    descripcion: {
      es: 'Atrapa lo que cae sin equivocarte. Primero ciruelas; después, una poción.',
      en: 'Catch what falls without slipping up. First plums, then a potion.',
    },
    niveles: [
      { nombre: { es: 'La cosecha', en: 'The Harvest' }, miniatura: 'dia-06', escena: 'NivelCosecha' },
      { nombre: { es: 'La poción', en: 'The Potion' }, miniatura: 'dia-04', escena: 'NivelPocion' },
    ],
    reglas: {
      titulo: { es: 'Cómo atrapar lo que cae', en: 'How to catch what falls' },
      pasos: [
        ['1', { es: 'Mueve la canasta o el caldero con ← → o arrastrando el dedo.', en: 'Move the basket or cauldron with ← → or by dragging your finger.' }],
        ['2', { es: 'En la cosecha, atrapa las ciruelas. Hojas y bellotas quitan una vida.', en: 'In the harvest, catch the plums. Leaves and acorns cost a life.' }],
        ['3', { es: 'En la poción, atrapa solo el ingrediente que pide la receta.', en: 'In the potion, catch only the ingredient the recipe asks for.' }],
        ['4', { es: 'La receta cambia cada cuatro aciertos: mira arriba.', en: 'The recipe changes every four catches: look above.' }],
        ['5', { es: 'Tienes tres vidas en cada nivel.', en: 'You have three lives per level.' }],
      ],
      boton: { es: '¡A atrapar!', en: "Let's go!" },
      llave: 'dias-de-gatos.cosecha.instructivo',
    },
    desarrollo: { interruptores: [['todosLosNiveles', 'Todos los niveles abiertos']], guardado: [] },
  },
  {
    clave: 'Jardin',
    numeros: [4],
    miniatura: 'dia-09',
    titulo: { es: 'El jardín', en: 'The Garden' },
    descripcion: {
      es: 'Siembra, riega y cosecha para llenar el álbum de postales.',
      en: 'Plant, water and harvest to fill the postcard album.',
    },
    reglas: {
      titulo: { es: 'Cómo cuidar el jardín', en: 'How to tend the garden' },
      pasos: [
        ['flor', { es: 'Elige una semilla abajo y toca una parcela para sembrarla.', en: 'Pick a seed below and tap a plot to plant it.' }],
        ['gota', { es: 'Cuando salga la gotita, toca la planta para regarla.', en: 'When the drop appears, tap the plant to water it.' }, 26],
        ['ciruela', { es: 'Cuando diga «¡lista!», tócala para cosechar.', en: 'When it says "Ready!", tap it to harvest.' }],
        ['luna', { es: 'Unas plantas crecen de día y otras solo de noche.', en: 'Some plants grow by day and others only at night.' }],
        ['gato-echado', {
          es: 'Si un gato se duerme sobre una planta, tócalo: mientras duerme, la planta no crece.',
          en: 'If a cat falls asleep on a plant, tap it: while it sleeps, the plant does not grow.',
        }],
        ['dia-01', { es: 'Con la cosecha ganas postales para el álbum.', en: 'Harvests earn you postcards for the album.' }],
      ],
      boton: { es: '¡A sembrar!', en: "Let's plant!" },
      llave: 'dias-de-gatos.jardin.instructivo',
    },
    desarrollo: {
      interruptores: [['rapido', 'Tiempo diez veces más rápido']],
      guardado: ['dias-de-gatos.jardin'],
    },
  },
  {
    clave: 'NivelPesca',
    numeros: [5],
    miniatura: 'dia-11',
    titulo: { es: 'La pesca', en: 'Fishing' },
    descripcion: {
      es: 'Lanza el anzuelo y no dejes escapar al pez. ¡Completa la libreta!',
      en: 'Cast the hook and do not let the fish get away. Fill the notebook!',
    },
    reglas: {
      titulo: { es: 'Cómo pescar', en: 'How to fish' },
      pasos: [
        ['1', { es: 'Toca para lanzar. Toca otra vez para elegir la zona: orilla, media u honda.', en: 'Tap to cast. Tap again to pick the zone: shallows, middle or deep.' }],
        ['2', { es: 'Espera quieto. Cuando salga el «!», ¡toca rápido!', en: 'Wait still. When the "!" shows up, tap fast!' }],
        ['3', { es: 'Mantén presionado para subir la red verde y suelta para que baje.', en: 'Hold down to raise the green net and release to lower it.' }],
        ['4', { es: 'Mantén al pez dentro de la red hasta llenar la barra amarilla.', en: 'Keep the fish inside the net until the yellow bar is full.' }],
        ['5', { es: 'En lo hondo viven los más difíciles. ¡Completa la libreta!', en: 'The hardest ones live in the deep. Fill the notebook!' }],
      ],
      boton: { es: '¡A pescar!', en: "Let's fish!" },
      llave: 'dias-de-gatos.pesca.instructivo',
    },
    desarrollo: { interruptores: [], guardado: ['dias-de-gatos.pesca'] },
  },
];

// La campaña (la aventura con los gatos Lois y Lestat) tiene la misma forma que un
// minijuego, pero va aparte: el menú la ofrece en su propia tarjeta y no está en MINIJUEGOS.
// No tiene «niveles»: es una sola escena ('Aventura') que se recorre de dibujo en dibujo.
// Sus textos son { es, en } porque se leen con t() al dibujar (src/comun/idioma.js).
export const CAMPANA = {
  clave: 'Aventura',
  numeros: [6],
  miniatura: 'dia-10',
  titulo: { es: 'Los encargos de los gatos', en: "The Cats' Errands" },
  descripcion: {
    es: 'Recorre los dibujos y ayuda a Lois y Lestat con sus encargos.',
    en: 'Wander through the drawings and help Lois and Lestat with their errands.',
  },
  reglas: {
    titulo: { es: 'Cómo ayudar a los gatos', en: 'How to help the cats' },
    pasos: [
      ['1', { es: 'Toca a los gatos para hablar con ellos.', en: 'Tap the cats to talk to them.' }],
      ['2', { es: 'Te piden encargos: cumple cada uno con calma.', en: 'They will ask you for errands: take each one at your own pace.' }],
      ['3', { es: 'Toca las cosas del dibujo para recogerlas: lo que llevas se ve abajo.', en: 'Tap things in the drawing to pick them up: they show at the bottom.' }],
      ['4', { es: 'Toca los letreros de los bordes para ir a otro dibujo, o usa el mapa.', en: 'Tap the signs at the edges to go to another drawing, or use the map.' }],
      ['5', { es: 'Algunas cosas solo salen de noche, y otras se ganan en un minijuego.', en: 'Some things only come out at night, and some are won in a minigame.' }],
      ['6', { es: 'El progreso se guarda solo.', en: 'Your progress is saved automatically.' }],
    ],
    boton: { es: '¡A ayudar!', en: "Let's help!" },
    llave: 'dias-de-gatos.aventura.instructivo',
  },
  desarrollo: {
    interruptores: [['debug', { es: 'Ver zonas y coordenadas', en: 'Show zones and coordinates' }]],
    guardado: ['dias-de-gatos.aventura'],
  },
};

// Busca un minijuego (o la campaña) por la clave de su escena, o la de alguno de sus niveles.
export function minijuego(clave) {
  return [...MINIJUEGOS, CAMPANA].find((juego) => juego.clave === clave || juego.niveles?.some((nivel) => nivel.escena === clave));
}

// ¿A qué lista vuelve quien sale de esta escena? Un minijuego (o uno de sus niveles) vuelve a
// la lista 'Minijuegos'; la campaña y todo lo demás, al menú principal ('Menu').
// Lo usan los botones «← Menú», la pausa y el fin de nivel.
export function menuDe(claveEscena) {
  // Si este minijuego se está jugando para conseguir un objeto de la campaña, se vuelve a ella.
  if (esPuerta(claveEscena)) return 'Aventura';
  const esMinijuego = MINIJUEGOS.some((juego) => juego.clave === claveEscena || juego.niveles?.some((nivel) => nivel.escena === claveEscena));
  return esMinijuego ? 'Minijuegos' : 'Menu';
}
