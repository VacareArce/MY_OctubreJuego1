// El encaje: pasa las coordenadas del dibujo de un capítulo a la pantalla, y las de la pantalla al dibujo.
//
// Es el único sitio donde se hace esa cuenta. Hoy el dibujo mide lo mismo que la pantalla (540 x 675) y no
// cambia nada; si los dibujos nuevos acaban siendo más altos, se cambia `dibujo` en el capítulo y, si hace
// falta, esta función. Las zonas no se tocan.
import { ANCHO, ALTO } from '../../comun/config.js';

// Recibe el tamaño del dibujo ({ ancho, alto }) y devuelve:
//   escala    = cuánto crece o se encoge el dibujo para caber entero en la pantalla;
//   x, y      = dónde queda su esquina de arriba a la izquierda (va centrado);
//   aPantalla = de un punto del dibujo a uno de la pantalla;
//   aDibujo   = de un punto de la pantalla (un toque) a uno del dibujo.
export function encajar({ ancho, alto }) {
  const escala = Math.min(ANCHO / ancho, ALTO / alto);
  const x = (ANCHO - ancho * escala) / 2;
  const y = (ALTO - alto * escala) / 2;
  return {
    escala,
    x,
    y,
    aPantalla: (dx, dy) => ({ x: x + dx * escala, y: y + dy * escala }),
    aDibujo: (px, py) => ({ x: (px - x) / escala, y: (py - y) / escala }),
  };
}
