// Las cuerdas de un boceto: calcula su curva, dónde se cruzan y el tramo que se repinta en cada cruce.
//
// Aquí no hay nada de Phaser: lo usan Boceto.js, para pintarlas, y el revisor, para comprobar que los
// cruces son los que dicen los datos.

const PASOS = 12; // en cuántas rayitas se parte la curva entre un punto y el siguiente
const MISMO_CRUCE = 1; // dos cruces de la misma pareja a menos de esta distancia son el mismo

// La curva redondeada que pasa por todos los puntos, como una lista de puntos muy seguidos.
// (Es una curva de Catmull-Rom: en cada punto, la dirección la marcan el anterior y el siguiente.)
export function curva(puntos) {
  const lista = [];
  for (let i = 0; i < puntos.length - 1; i++) {
    const [p0, p1, p2, p3] = [puntos[i - 1] ?? puntos[i], puntos[i], puntos[i + 1], puntos[i + 2] ?? puntos[i + 1]];
    for (let paso = 0; paso < PASOS; paso++) {
      const u = paso / PASOS;
      const mezcla = (eje) =>
        0.5 *
        (2 * p1[eje] +
          (p2[eje] - p0[eje]) * u +
          (2 * p0[eje] - 5 * p1[eje] + 4 * p2[eje] - p3[eje]) * u ** 2 +
          (3 * p1[eje] - p0[eje] - 3 * p2[eje] + p3[eje]) * u ** 3);
      lista.push([mezcla(0), mezcla(1)]);
    }
  }
  lista.push(puntos.at(-1));
  return lista;
}

// Dónde se cruzan las rayitas a→b y c→d, o null si no se tocan.
function corte(a, b, c, d) {
  const [rx, ry, sx, sy] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]];
  const giro = rx * sy - ry * sx;
  if (giro === 0) return null; // van en paralelo
  const u = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / giro; // en qué parte de a→b (de 0 a 1)
  const v = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / giro; // en qué parte de c→d
  return u >= 0 && u < 1 && v >= 0 && v < 1 ? [a[0] + rx * u, a[1] + ry * u] : null;
}

// Todos los cruces entre las cuerdas: [{ entre: ['barco', 'cesta'], x, y }, …].
// Si dos cuerdas se cruzan justo donde termina una rayita y empieza la siguiente, las cuentas pueden dar el
// mismo cruce dos veces: uno que cae a menos de MISMO_CRUCE de otro de la misma pareja no se repite.
export function crucesDe(cuerdas) {
  const curvas = cuerdas.map((cuerda) => curva(cuerda.puntos));
  const cruces = [];
  for (let i = 0; i < cuerdas.length; i++) {
    for (let j = i + 1; j < cuerdas.length; j++) {
      const puntos = []; // los cruces de esta pareja
      for (let m = 1; m < curvas[i].length; m++) {
        for (let n = 1; n < curvas[j].length; n++) {
          const punto = corte(curvas[i][m - 1], curvas[i][m], curvas[j][n - 1], curvas[j][n]);
          const yaEsta = punto && puntos.some((otro) => Math.hypot(otro[0] - punto[0], otro[1] - punto[1]) < MISMO_CRUCE);
          if (punto && !yaEsta) puntos.push(punto);
        }
      }
      puntos.forEach(([x, y]) => cruces.push({ entre: [cuerdas[i].clave, cuerdas[j].clave], x, y }));
    }
  }
  return cruces;
}

// El tramo de una cuerda que queda a menos de `alcance` del punto (x, y). Es lo que se vuelve a pintar en
// un cruce para que esa cuerda quede por encima.
export function tramoCerca(cuerda, x, y, alcance) {
  return curva(cuerda.puntos).filter((punto) => Math.hypot(punto[0] - x, punto[1] - y) < alcance);
}
