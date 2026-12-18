// Datos del cuerpo articulado de las protagonistas que lo tienen (el molino y las ciruelas).
// Con esto Cuerpo.js las arma como marionetas: la del molino se agacha; la de las
// ciruelas solo se inclina un poco y ladea la cabeza.
// Las medidas están en píxeles del juego; las imprime herramientas/imagenes/preparar_cuerpos.py.
//
// Todas las partes son opcionales menos la cintura, el tronco y las posturas.
//
// cintura   = punto alrededor del cual gira el tronco.
// tronco    = la blusa (en el molino, también cabeza y pelo): imagen y esquina de arriba a la izquierda.
// cabeza    = pelo, cara y cuello, si es pieza aparte; «cuello» es el punto donde gira.
//             Va por delante del tronco (el pelo cae sobre los hombros).
// cuelloBlusa = el cuello de la blusa, que va por delante del pelo y se mueve con el tronco.
// delante   = algo que no se mueve pero se dibuja por delante del tronco (la canasta).
// brazoIzq  = el brazo que cuelga; «hombro» es de dónde cuelga.
// cadera    = parte alta del pantalón, que tapa la unión de las piernas.
// piernas   = cada una: imagen (una tira cadera → pie), dónde están la cadera y
//             la planta del pie, largo del muslo y de la pierna, y hacia qué lado
//             dobla la rodilla (-1 = hacia la derecha de la pantalla).
// suelo     = el rehilete clavado en el suelo: imagen, esquina y cuánto tarda en brotar otro
//             (a dónde lleva la mano para agarrarlo es la pose «recoger» de esqueletos.js).
// posturas  = cada postura con sus números (los que falten valen 0):
//               baja    = cuánto baja la cadera (píxeles),
//               avanza  = cuánto se va hacia la derecha (píxeles),
//               inclina = cuánto se inclina el tronco hacia la derecha (grados),
//               ladea   = cuánto gira la cabeza respecto al tronco (grados),
//             «dura», los milisegundos que tarda en llegar,
//             y «espera»: qué parte del movimiento aguarda cada número antes de
//             arrancar (0.3 = casi un tercio). Así no arrancan todos a la vez.
//             Si falta, el tronco espera un poco (0.16) y lo demás nada.
// acompana  = qué postura toma el cuerpo cuando el brazo va a cada pose (ver esqueletos.js).
//             Así el cuerpo acompaña el gesto del brazo. Opcional.
export const CUERPOS = {
  'dia-13': {
    cintura: { x: 159, y: 450 },
    tronco: { imagen: 'dia-13-tronco', x: 99.5, y: 262 },
    brazoIzq: { imagen: 'dia-13-brazo-izq', x: 100, y: 417, hombro: { x: 114, y: 413 } },
    cadera: { imagen: 'dia-13-cadera', x: 112, y: 442 },
    piernas: [
      { imagen: 'dia-13-pierna-izq', cadera: { x: 141, y: 467.5 }, pie: { x: 145, y: 653 }, largoMuslo: 92.6, largoPierna: 93, lado: -1 },
      { imagen: 'dia-13-pierna-der', cadera: { x: 176, y: 467.5 }, pie: { x: 256, y: 621 }, largoMuslo: 87.2, largoPierna: 85.9, lado: -1 },
    ],
    suelo: { imagen: 'rehilete-suelo', x: 274, y: 581, brota: 2600 }, // «brota» = ms que tarda en salir otro
    posturas: {
      'de-pie': { baja: 0, avanza: 0, inclina: 0, dura: 620 },
      soplar: { baja: 0, avanza: 0, inclina: 6, dura: 480 }, // se inclina apenas hacia el rehilete
      agachada: { baja: 80, avanza: 30, inclina: 58, dura: 780 },
    },
  },

  // Las ciruelas: de la cintura para arriba. El pantalón, los pies y la canasta no se mueven.
  'dia-06': {
    cintura: { x: 235, y: 329 },
    tronco: { imagen: 'dia-06-tronco', x: 155.5, y: 214 },
    cabeza: { imagen: 'dia-06-cabeza', x: 164.5, y: 75.5, cuello: { x: 231, y: 221 } },
    cuelloBlusa: { imagen: 'dia-06-cuello', x: 201, y: 215.5 },
    delante: { imagen: 'dia-06-canasta', x: 143, y: 321 },
    acompana: { tomar: 'mirar-canasta', ofrecer: 'ofrecer', reposo: 'de-pie' },
    posturas: {
      'de-pie': { dura: 520, espera: { ladea: 0.25 } }, // se endereza: primero el tronco, luego la cabeza
      'mirar-canasta': { ladea: -4, dura: 380 }, // baja la mirada hacia la canasta
      impulso: { inclina: -1, ladea: -4, dura: 240 }, // anticipación: se recoge apenas hacia el lado contrario
      ofrecer: { inclina: 1.5, ladea: 3, avanza: 0.5, dura: 640, espera: { inclina: 0.18, avanza: 0.18 } }, // la cabeza arranca primero
    },
  },
};
