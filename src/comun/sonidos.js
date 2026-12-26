// Los sonidos del juego: la lista de la música y los efectos, con sus archivos y su volumen.
// Los archivos van en public/sonido/. Quien los hace sonar es src/comun/sonido.js.
//
// Cada renglón es un sonido:
//   clave    = el nombre con que el juego lo llama: sonar('efecto-recoger'), ponerMusica('musica-dia').
//              Es también el nombre de sus archivos. Una vez publicada, no se cambia.
//   tipo     = 'musica' (suena de fondo, una pieza a la vez) o 'efecto' (suena una vez, cuando pasa algo).
//              Es lo que se enciende y se apaga en «Opciones». La clave de una música empieza por
//              «musica-»; la de un efecto, por «efecto-» o por «voz-».
//   archivos = sus dos archivos, en este orden: ['musica-dia.ogg', 'musica-dia.m4a'].
//              El teléfono usa el primero que sepa leer (no todos los iPhone leen OGG).
//              Con la lista vacía, [], el sonido todavía no existe: el juego ya lo llama, pero no suena.
//   volumen  = qué tan fuerte suena, de 0 (nada) a 1 (tal como está grabado).
//   bucle    = solo para la música: false si se toca una vez y termina (un cierre). Sin este dato, se repite.
//   temporal = true si es un sonido de prueba, puesto mientras llega el de verdad. Su archivo se llama
//              «temporal-<clave>» y puede ser uno solo, también WAV. Se anota además en docs/sonido.md.
//
// Para poner un sonido: docs/guia.md, «Agregar un sonido».
// Los cuatro temporales de hoy los hace herramientas/sonido_de_prueba.mjs.

export const SONIDOS = [
  // --- Música ---
  // El menú ya pide su música, pero todavía no existe: se queda en silencio.
  { clave: 'musica-menu', tipo: 'musica', archivos: [], volumen: 0.5 },
  { clave: 'musica-dia', tipo: 'musica', archivos: ['temporal-musica-dia.wav'], volumen: 0.4, temporal: true },
  { clave: 'musica-noche', tipo: 'musica', archivos: ['temporal-musica-noche.wav'], volumen: 0.4, temporal: true },

  // --- Efectos ---
  { clave: 'efecto-tocar', tipo: 'efecto', archivos: ['temporal-efecto-tocar.wav'], volumen: 0.5, temporal: true },
  { clave: 'efecto-recoger', tipo: 'efecto', archivos: ['temporal-efecto-recoger.wav'], volumen: 0.6, temporal: true },
];

// Para buscar un sonido por su clave: SONIDO['musica-dia']…
export const SONIDO = Object.fromEntries(SONIDOS.map((sonido) => [sonido.clave, sonido]));

// La carpeta de los archivos, dentro de public/.
export const CARPETA_SONIDO = 'sonido/';

// Cuánto tardan los fundidos de la música, en milisegundos.
export const FUNDIDO = {
  entrePiezas: 1500, // pasar de una pieza a otra, o de la música al silencio, al cambiar de parte del juego
  interruptor: 400, // encender o apagar la música en «Opciones»: más corto, para que se note que el botón responde
};
