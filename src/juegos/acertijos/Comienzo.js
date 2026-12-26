// El comienzo de un capítulo de los acertijos: lo que se señala en el dibujo y las metas que se encienden mientras un gato lo cuenta.
//
// Qué se dice, qué se señala y qué metas se nombran está en los datos del capítulo (su `entrada`). Las dos funciones ponen algo
// en marcha, que se repite hasta que se llama a la función que devuelven: quien lee despacio también llega a verlo.
// (Van con `tweens` y no con el reloj de la escena, porque mientras hay un diálogo abierto ese reloj está parado.)
import { COLORES } from '../../comun/config.js';

const PROFUNDIDAD = 25; // por encima del dibujo y de los letreros, y por debajo de los diálogos
// El destello: un aro claro con un filo de color, que crece alrededor de la cosa y se apaga al final. Las escalas se cuentan sobre
// lo que mide la cosa.
const DESTELLO = { grosor: 6, filo: 13, desde: 0.75, hasta: 1.12, duracion: 1200, espera: 200 };
// Las metas: milisegundos que tarda en encenderse la primera, los que hay entre una y otra, y los que se quedan todas encendidas
// antes de apagarse y volver a empezar.
const METAS = { primera: 700, cada: 800, todas: 1500 };

// Señala algo del dibujo con un destello. `x` e `y` son su centro en la pantalla; `ancho` y `alto`, lo que mide.
export function senalar(escena, { x, y, ancho, alto }) {
  const trazo = (grosor, color) => escena.add.ellipse(0, 0, ancho, alto).setStrokeStyle(grosor, color);
  const aro = escena.add.container(x, y, [trazo(DESTELLO.filo, COLORES.mostaza), trazo(DESTELLO.grosor, COLORES.crema)]).setDepth(PROFUNDIDAD);
  const latido = escena.tweens.add({
    targets: aro,
    scale: { from: DESTELLO.desde, to: DESTELLO.hasta, ease: 'Sine.easeOut' },
    alpha: { from: 1, to: 0, ease: 'Quad.easeIn' },
    duration: DESTELLO.duracion,
    repeat: -1,
    repeatDelay: DESTELLO.espera,
  });
  return () => {
    latido.remove();
    aro.destroy();
  };
}

// Enciende las metas una tras otra, en el orden de la lista, y las apaga todas. `insignias` son sus dibujos de arriba
// (Acertijos.js, pintarMetas); con cada una que se enciende se llama a `alEncender`.
export function nombrarMetas(escena, insignias, alEncender) {
  let encendidas = 0;
  const encender = (cuantas) => {
    if (cuantas === encendidas) return;
    insignias.forEach((insignia, i) => insignia.encender(i < cuantas));
    if (cuantas > encendidas) alEncender(insignias[cuantas - 1]);
    encendidas = cuantas;
  };
  const total = METAS.primera + METAS.cada * (insignias.length - 1) + METAS.todas;
  const reloj = escena.tweens.addCounter({
    from: 0,
    to: total,
    duration: total,
    repeat: -1,
    onUpdate: (tween) => {
      const cuantas = Math.floor((tween.getValue() - METAS.primera) / METAS.cada) + 1;
      encender(Math.max(0, Math.min(insignias.length, cuantas)));
    },
  });
  return () => {
    reloj.remove();
    encender(0);
  };
}
