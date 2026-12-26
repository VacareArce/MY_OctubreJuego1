// Pide las imágenes que se declaran en listas aparte, el arte nuevo (arte.js) y las generadas con IA (generadas.js): casi todas al arrancar, y las de los acertijos al entrar en ellos.
//
// Las de los acertijos llevan `juego: 'acertijos'` y esperan porque van a ser muchas: quien viene a otro juego no tiene por qué
// descargarlas. Aquí no hay nada de Phaser: lo usan las escenas en su `preload`, y también un revisor.
import { ARTE } from './arte.js';
import { GENERADAS } from './generadas.js';

// ¿Esta imagen es de la aventura de acertijos? Las que no, se bajan al arrancar el juego.
export const esDeLosAcertijos = ({ juego }) => juego === 'acertijos';

// Las dos listas, cada una con el nombre de su carpeta en public/. El arte nuevo de mayedecolores va antes que lo generado: si
// una clave estuviera en las dos, se queda con su dibujo.
const LISTAS = { arte: ARTE, generadas: GENERADAS };

// Pide las imágenes que cumplan `cuales` (una función que recibe la imagen, como está en su lista), menos las que el juego ya
// tiene. Se llama en el `preload` de una escena, que no empieza hasta que todas lleguen o fallen.
export function pedirImagenes(escena, cuales, listas = LISTAS) {
  for (const [carpeta, lista] of Object.entries(listas)) {
    for (const { clave, archivo } of lista.filter(cuales)) {
      if (!escena.textures.exists(clave)) escena.load.image(clave, `${carpeta}/${archivo}`);
    }
  }
}

// Lo mismo, pero solo la primera vez que empieza esa escena; las demás no pide nada, tampoco lo que falló. Es para una escena
// que vuelve a empezar a menudo: con mala cobertura, volver a pedir una imagen que no llega la dejaría esperando cada vez.
export function pedirImagenesUnaVez(escena, cuales, listas) {
  if (escena.imagenesPedidas) return;
  escena.imagenesPedidas = true; // la escena es la misma aunque vuelva a empezar: dura mientras la página esté abierta
  pedirImagenes(escena, cuales, listas);
}
