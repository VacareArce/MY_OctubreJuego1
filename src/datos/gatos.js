// Los gatos del nivel 1, recortados por su contorno de la ilustración del día 1
// (los archivos están en public/recortes/ y los genera scripts/preparar_dia01.py).
//
// Cada gato tiene tres caras: la original, la de burla y la de sorpresa.
// Las dos últimas se pintan con código encima del recorte (ver utilidades/caras.js),
// salvo que exista una imagen generada con la clave '<gato>-burla' o '<gato>-sorpresa'.
//
// ojos, boca = posición en píxeles dentro del recorte.
// radioOjo   = tamaño de los ojos de sorpresa.

export const GATOS = [
  {
    clave: 'recorte-hueco',
    archivo: 'gato-hueco.png',
    ojos: [[126, 126], [199, 121]],
    boca: [164, 159],
    radioOjo: 15,
  },
  {
    clave: 'recorte-banca',
    archivo: 'gato-banca.png',
    ojos: [[140, 152], [226, 146]],
    boca: [186, 204],
    radioOjo: 19,
  },
];

// Escenarios sin los gatos pintados (para que puedan salir por otros lados).
export const ESCENARIOS = [{ clave: 'dia-01-sin-gatos', archivo: 'dia-01-sin-gatos.jpg' }];
