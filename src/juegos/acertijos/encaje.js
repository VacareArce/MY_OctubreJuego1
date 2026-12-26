// El encaje: pasa las coordenadas del dibujo de un capítulo a la pantalla y al revés, y calcula cómo cabe una imagen en su caja.
//
// Es el único sitio donde se hacen esas cuentas. Hoy el dibujo mide lo mismo que la pantalla (540 x 675) y no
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

// A qué lado de su caja se pega una imagen cuando sobra alto. El número es qué parte de lo que sobra le queda por encima.
export const ANCLAS = { arriba: 0, centro: 0.5, abajo: 1 };

// Cómo se pone una imagen en una `caja` ([x, y, ancho, alto], como las de los bocetos): entera, tan grande como quepa y sin
// deformarse. A lo ancho va siempre centrada; a lo alto, donde diga `ancla`. Recibe lo que mide la imagen ({ width, height })
// y devuelve dónde queda su esquina de arriba a la izquierda (x, y) y su escala.
export function caberEnCaja([x, y, ancho, alto], { width, height }, ancla = 'centro') {
  const escala = Math.min(ancho / width, alto / height);
  return { x: x + (ancho - width * escala) / 2, y: y + (alto - height * escala) * ANCLAS[ancla], escala };
}
