// Imágenes del nivel 1 que se cargan al arrancar: gatos recortados, escenarios sin gatos y piezas del brazo.
// Los gatos están recortados por su contorno de la ilustración del día 1
// (los archivos están en public/derivados/recortes/ y los genera herramientas/imagenes/preparar_dia01.py).
//
// Cada gato tiene tres caras: la original, la de burla y la de sorpresa.
// Las dos últimas se pintan con código encima del recorte (ver juegos/gatos/caras.js),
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
// Los generan herramientas/imagenes/preparar_dia01.py y herramientas/imagenes/preparar_escenarios.py.
export const ESCENARIOS = ['dia-01', 'dia-07', 'dia-06', 'dia-11', 'dia-13'].map((dia) => ({
  clave: `${dia}-sin-gatos`,
  archivo: `${dia}-sin-gatos.jpg`,
}));

// Piezas sueltas recortadas de las ilustraciones (el brazo de la chica y la galleta).
// Las genera herramientas/imagenes/preparar_dia01.py.
// Las generan herramientas/imagenes/preparar_dia01.py y herramientas/imagenes/preparar_brazos.py.
export const PIEZAS = [
  'dia-01-brazo', 'dia-01-mano', 'dia-01-manga', 'galleta',
  'dia-07-brazo', 'dia-07-tapa', 'burbuja',
  'dia-06-brazo', 'dia-06-tapa', 'ciruela-suelta',
  'dia-06-tronco', 'dia-06-cabeza', 'dia-06-cuello', 'dia-06-canasta',
  'dia-11-brazo', 'dia-11-tapa', 'salvavidas-mini',
  'dia-13-brazo', 'dia-13-tapa', 'rehilete', 'rehilete-palo', 'rehilete-aspas',
  'dia-13-tronco', 'dia-13-brazo-izq', 'dia-13-cadera', 'dia-13-pierna-izq', 'dia-13-pierna-der', 'rehilete-suelo',
].map((clave) => ({
  clave,
  archivo: `${clave}.png`,
}));
