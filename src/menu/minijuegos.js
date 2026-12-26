// La aventura de acertijos, la campaña y los minijuegos: lo que muestra el menú y la portada de cada uno
// (título, reglas, niveles si los tiene y opciones del modo desarrollador).
//
// Dónde sale cada uno: la aventura de acertijos, en la primera tarjeta del menú principal; la campaña y los
// minijuegos, en la lista que abre la segunda (EN_LA_LISTA, más abajo).
//
// clave       = nombre de la escena que se abre al empezar.
// numeros     = con qué números se guarda que ya se completó (uno por nivel que da estrella).
// completado  = en vez de `numeros`: una función que dice si ya se completó. Es para el juego que lo sabe por su
//               propia partida guardada. Si lleva la estrella se pregunta siempre con estaCompleto(), más abajo.
// miniatura   = la clave de la ilustración de su tarjeta y de su portada.
// titulo y descripcion = lo que se lee en su tarjeta y en su portada.
// reglas      = lo que explica el botón «Reglas» (y el «?» dentro del juego): un título, los pasos
//               ([icono, texto] o [icono, texto, anchoDelIcono]), el texto del botón y la llave con
//               que se recuerda que ya se vieron. El cartel se acomoda solo (src/comun/carteles.js).
// niveles     = lista de niveles, si el minijuego tiene varios. Un nivel con «escena»
//               se abre en esa escena; sin ella, es una ronda de la escena principal.
// desarrollo  = lo que ofrece el engranaje: sus `interruptores` ([clave, texto]), las llaves de lo `guardado`, que se
//               borran con «borrar», y `alBorrar` (opcional), una función que se llama además entonces. Es para el juego
//               que recuerda su partida también en la memoria.
//
// Los textos que lee quien juega (titulo, descripcion, titulo y pasos de las reglas, boton,
// nombre de cada nivel) son { es, en }: se leen con t() al dibujar (src/comun/idioma.js).
// Se escriben de corrido, sin saltos de línea: quien los dibuja parte los renglones.
import { nivelesCompletados } from '../comun/progreso.js';
import { RONDAS } from '../juegos/gatos/rondas.js';
import { esPuerta } from '../juegos/aventura/puerta.js';
import { CAPITULO_1 } from '../juegos/acertijos/capitulos/capitulo-1.js';
import { terminado } from '../juegos/acertijos/reglas.js';
import { borrar as borrarAcertijos, cargar as cargarAcertijos, LLAVE as LLAVE_DE_ACERTIJOS } from '../juegos/acertijos/guardado.js';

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

// La campaña (la aventura de los encargos, con los gatos Lois y Lestat) tiene la misma forma que un minijuego,
// pero va aparte: sale la primera en la lista de minijuegos y no está en MINIJUEGOS, porque no es uno de ellos.
// No tiene «niveles»: es una sola escena ('Aventura') que se recorre de dibujo en dibujo.
// Quien juega la conoce por su título. En el código y en docs/ se le sigue diciendo «la campaña».
export const CAMPANA = {
  clave: 'Aventura',
  numeros: [6],
  miniatura: 'dia-10',
  titulo: { es: 'La primera aventura', en: 'The First Adventure' },
  descripcion: {
    es: 'Los encargos de los gatos: recorre los dibujos y ayuda a Lois y a Lestat.',
    en: "The cats' errands: wander through the drawings and help Lois and Lestat.",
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

// La aventura de acertijos es la primera tarjeta del menú principal. También tiene la misma forma que un minijuego.
// Su título es provisional (docs/historia.md) y se puede cambiar: lo que se guarda es su llave, no su nombre.
export const AVENTURA_DE_ACERTIJOS = {
  clave: 'Acertijos',
  // La estrella sale al terminar el capítulo 1, el único que hay. No se guarda aparte: lo dice su partida.
  completado: () => terminado(CAPITULO_1, cargarAcertijos(CAPITULO_1)),
  miniatura: 'dia-11',
  titulo: { es: 'El mapa de la capitana', en: "The Captain's Map" },
  // Lleva el nombre del capítulo como está en sus datos (capitulo-1.js): el revisor avisa si dejan de coincidir.
  descripcion: {
    es: 'Capítulo 1: Antes de zarpar. Resuelve los acertijos para que el barco pueda salir.',
    en: 'Chapter 1: Before setting sail. Solve the puzzles so the boat can leave.',
  },
  // Se leen con el botón «Reglas» de la portada. Al empezar no salen solas: ahí es Lois quien cuenta qué hay que hacer.
  // Por eso su `boton` no se ve nunca (la portada pone «Entendido») y su `llave` se guarda, pero nadie la lee.
  reglas: {
    titulo: { es: 'Cómo resolver los acertijos', en: 'How to solve the puzzles' },
    pasos: [
      ['1', { es: 'Toca las cosas del dibujo para mirarlas o usarlas.', en: 'Tap things in the drawing to look at them or use them.' }],
      ['2', {
        es: 'Lo que llevas está abajo: tócalo para mirarlo de cerca o para usarlo en algún sitio.',
        en: 'What you carry is at the bottom: tap it to look at it up close or to use it somewhere.',
      }],
      ['3', { es: 'Lo que parezca una pista queda dibujado en el cuaderno.', en: 'Anything that looks like a clue gets drawn in the notebook.' }],
      ['4', { es: 'Arriba se ve lo que falta para zarpar: cada cosa se enciende al estar lista.', en: 'The top shows what you need to set sail: each thing lights up when it is ready.' }],
      ['5', { es: 'Si te atascas, toca el «?» y un gato te dará una pista.', en: 'If you get stuck, tap the "?" and a cat will give you a hint.' }],
      ['6', { es: 'La partida se guarda sola.', en: 'Your game is saved automatically.' }],
    ],
    boton: { es: '¡A zarpar!', en: "Let's set sail!" },
    llave: 'dias-de-gatos.acertijos.instructivo',
  },
  desarrollo: {
    interruptores: [['debug', { es: 'Ver zonas y coordenadas', en: 'Show zones and coordinates' }]],
    guardado: [LLAVE_DE_ACERTIJOS],
    alBorrar: () => borrarAcertijos(),
  },
};

// Lo que enseña la lista de minijuegos, en orden: primero la campaña y después los minijuegos.
export const EN_LA_LISTA = [CAMPANA, ...MINIJUEGOS];

// ¿Es esa la clave de la escena de este juego, o la de alguno de sus niveles?
const seAbreEn = (juego, clave) => juego.clave === clave || Boolean(juego.niveles?.some((nivel) => nivel.escena === clave));

// Busca un minijuego (o la campaña, o la aventura de acertijos) por la clave de su escena, o la de alguno de sus niveles.
export function minijuego(clave) {
  return [AVENTURA_DE_ACERTIJOS, ...EN_LA_LISTA].find((juego) => seAbreEn(juego, clave));
}

// ¿Lleva este juego la estrella de completado? Lo dice su función `completado` o, si no la tiene, lo guardado con sus `numeros`.
export function estaCompleto({ numeros, completado }) {
  if (completado) return completado();
  const guardados = nivelesCompletados();
  return numeros.every((numero) => guardados.includes(numero));
}

// ¿A qué menú vuelve quien sale de esta escena? Lo que está en la lista (la campaña, un minijuego o uno de sus niveles)
// vuelve a ella ('Minijuegos'); la aventura de acertijos y todo lo demás, al menú principal ('Menu').
// Lo usan los botones «← Menú» y «← Volver», la pausa, el fin de nivel y el final de la campaña.
export function menuDe(claveEscena) {
  // Si este minijuego se está jugando para conseguir un objeto de la campaña, se vuelve a ella.
  if (esPuerta(claveEscena)) return CAMPANA.clave;
  return EN_LA_LISTA.some((juego) => seAbreEn(juego, claveEscena)) ? 'Minijuegos' : 'Menu';
}
