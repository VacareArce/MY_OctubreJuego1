// Datos del cuerpo articulado de la protagonista (por ahora, solo la del molino).
// Con esto Cuerpo.js la arma como una marioneta y la hace agacharse.
// Las medidas están en píxeles del juego; las imprime herramientas/imagenes/preparar_cuerpos.py.
//
// cintura   = punto alrededor del cual gira el tronco.
// tronco    = cabeza, pelo y blusa: imagen y esquina de arriba a la izquierda.
// brazoIzq  = el brazo que cuelga; «hombro» es de dónde cuelga.
// cadera    = parte alta del pantalón, que tapa la unión de las piernas.
// piernas   = cada una: imagen (una tira cadera → pie), dónde están la cadera y
//             la planta del pie, largo del muslo y de la pierna, y hacia qué lado
//             dobla la rodilla (-1 = hacia la derecha de la pantalla).
// suelo     = el rehilete clavado en el suelo: imagen, esquina y cuánto tarda en brotar otro
//             (a dónde lleva la mano para agarrarlo es la pose «recoger» de esqueletos.js).
// posturas  = cada postura con tres números:
//               baja    = cuánto baja la cadera (píxeles),
//               avanza  = cuánto se va hacia adelante (derecha),
//               inclina = cuánto se inclina el tronco hacia adelante (grados),
//             y «dura», los milisegundos que tarda en llegar.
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
};
