// Los minijuegos: lo que muestra el menú y la portada de cada uno
// (título, reglas, niveles si los tiene y opciones del modo desarrollador).
//
// clave       = nombre de la escena que se abre al empezar.
// numeros     = con qué números se guarda que ya se completó (uno por nivel que da estrella).
// reglas      = pasos que explica el botón «Reglas» (y el «?» dentro del juego);
//               las medidas dicen cómo se acomodan en el cartel.
// niveles     = lista de niveles, si el minijuego tiene varios. Un nivel con «escena»
//               se abre en esa escena; sin ella, es una ronda de la escena principal.
// desarrollo  = interruptores y datos guardados que ofrece el engranaje.
import { RONDAS } from '../juegos/gatos/rondas.js';

export const MINIJUEGOS = [
  {
    clave: 'NivelAtrapaGatos',
    numeros: [1],
    miniatura: 'dia-01',
    titulo: '¿Dónde están los gatos?',
    descripcion: 'Atrápalos cuando se asomen.\nCada nivel es más difícil.',
    niveles: RONDAS.map((ronda) => ({ nombre: ronda.lugar, miniatura: ronda.escenario })),
    reglas: {
      titulo: 'Cómo atrapar a los gatos',
      tamanoTitulo: 32,
      yTitulo: 116,
      alto: 500,
      primerPaso: 170,
      separacion: 61,
      anchoIcono: 54,
      xTexto: 126,
      pasos: [
        ['recorte-hueco', 'Los gatos se asoman por distintos\nlados. ¡Tócalos rápido!'],
        ['recorte-banca', 'Cada nivel es un dibujo nuevo,\ny cada vez son más rápidos.'],
        ['recorte-hueco-sorpresa', 'Si lo tocas a tiempo, se sorprende\ny cuenta como atrapado.'],
        ['recorte-hueco-burla', 'Si se te escapa, se burla y pierdes\nun corazón.'],
        ['patito', 'Ojo: no todo lo que se asoma es un\ngato. Tocar otra cosa es un fallo.'],
        ['galleta', 'Si te quedan pocas vidas, acepta\nlo que te ofrezcan y recupera una.'],
      ],
      boton: '¡A buscarlos!',
      yBoton: 540,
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
    titulo: 'La cosecha',
    descripcion: 'Atrapa lo que cae sin equivocarte.\nPrimero ciruelas; después, una poción.',
    niveles: [
      { nombre: 'La cosecha', miniatura: 'dia-06', escena: 'NivelCosecha' },
      { nombre: 'La poción', miniatura: 'dia-04', escena: 'NivelPocion' },
    ],
    reglas: {
      titulo: 'Cómo atrapar lo que cae',
      tamanoTitulo: 32,
      yTitulo: 104,
      alto: 520,
      primerPaso: 172,
      separacion: 76,
      xTexto: 112,
      pasos: [
        ['1', 'Mueve la canasta o el caldero con\n← → o arrastrando el dedo.'],
        ['2', 'En la cosecha, atrapa las ciruelas.\nHojas y bellotas quitan una vida.'],
        ['3', 'En la poción, atrapa solo el\ningrediente que pide la receta.'],
        ['4', 'La receta cambia cada cuatro\naciertos: mira arriba.'],
        ['5', 'Tienes tres vidas en cada nivel.'],
      ],
      boton: '¡A atrapar!',
      yBoton: 546,
      llave: 'dias-de-gatos.cosecha.instructivo',
    },
    desarrollo: { interruptores: [['todosLosNiveles', 'Todos los niveles abiertos']], guardado: [] },
  },
  {
    clave: 'Jardin',
    numeros: [4],
    miniatura: 'dia-09',
    titulo: 'El jardín',
    descripcion: 'Siembra, riega y cosecha para\nllenar el álbum de postales.',
    reglas: {
      titulo: 'Cómo cuidar el jardín',
      yTitulo: 84,
      alto: 560,
      primerPaso: 144,
      separacion: 68,
      pasos: [
        ['flor', 'Elige una semilla abajo y toca\nuna parcela para sembrarla.'],
        ['gota', 'Cuando salga la gotita, toca\nla planta para regarla.', 26],
        ['ciruela', 'Cuando diga «¡lista!», tócala\npara cosechar.'],
        ['luna', 'Unas plantas crecen de día\ny otras solo de noche.'],
        ['gato-echado', 'Si un gato se duerme sobre una\nplanta, tócalo: mientras duerme,\nla planta no crece.'],
        ['dia-01', 'Con la cosecha ganas postales\npara el álbum.'],
      ],
      boton: '¡A sembrar!',
      yBoton: 572,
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
    titulo: 'La pesca',
    descripcion: 'Lanza el anzuelo y no dejes escapar\nal pez. ¡Completa la libreta!',
    reglas: {
      titulo: 'Cómo pescar',
      yTitulo: 96,
      alto: 540,
      primerPaso: 166,
      separacion: 76,
      xTexto: 112,
      pasos: [
        ['1', 'Toca para lanzar. Toca otra vez para\nelegir la zona: orilla, media u honda.'],
        ['2', 'Espera quieto. Cuando salga el «!»,\n¡toca rápido!'],
        ['3', 'Mantén presionado para subir la red\nverde y suelta para que baje.'],
        ['4', 'Mantén al pez dentro de la red hasta\nllenar la barra amarilla.'],
        ['5', 'En lo hondo viven los más difíciles.\n¡Completa la libreta!'],
      ],
      boton: '¡A pescar!',
      yBoton: 556,
      llave: 'dias-de-gatos.pesca.instructivo',
    },
    desarrollo: { interruptores: [], guardado: ['dias-de-gatos.pesca'] },
  },
];

// Busca un minijuego por la clave de su escena (o la de alguno de sus niveles).
export function minijuego(clave) {
  return MINIJUEGOS.find((juego) => juego.clave === clave || juego.niveles?.some((nivel) => nivel.escena === clave));
}
