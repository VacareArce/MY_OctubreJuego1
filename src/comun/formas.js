// Las formas de las zonas que se tocan: dice si un punto cae dentro de una y cuánto sitio ocupa.
//
// Una forma se escribe de una de estas dos maneras (igual en la campaña y en los acertijos):
//   { elipse: [x, y, radioX, radioY] }   el centro y los dos radios
//   { puntos: [[x, y], [x, y], …] }      un contorno, punto por punto
// Aquí no hay nada de Phaser: lo usan las reglas de los juegos y también los revisores.

// ¿El punto (x, y) cae dentro de la forma?
export function contiene(forma, x, y) {
  if (forma.elipse) {
    const [cx, cy, rx, ry] = forma.elipse;
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  }
  if (forma.puntos) {
    // Polígono: se cuentan las veces que un rayo hacia la derecha cruza sus lados (impar = dentro).
    let dentro = false;
    const p = forma.puntos;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i];
      const [xj, yj] = p[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }
  return false;
}

// El rectángulo que ocupa la forma: su esquina de arriba a la izquierda (x, y), su ancho, su alto y su centro (cx, cy).
export function cajaDe(forma) {
  let izquierda, derecha, arriba, abajo;
  if (forma.elipse) {
    const [x, y, rx, ry] = forma.elipse;
    [izquierda, derecha, arriba, abajo] = [x - rx, x + rx, y - ry, y + ry];
  } else {
    const xs = forma.puntos.map((punto) => punto[0]);
    const ys = forma.puntos.map((punto) => punto[1]);
    [izquierda, derecha, arriba, abajo] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  }
  return { x: izquierda, y: arriba, ancho: derecha - izquierda, alto: abajo - arriba, cx: (izquierda + derecha) / 2, cy: (arriba + abajo) / 2 };
}
