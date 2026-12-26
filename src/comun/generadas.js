// Imágenes adicionales (no son ilustraciones originales de mayedecolores):
// elementos generados a partir de su estilo para lo que no existe en sus dibujos.
// Los archivos van en public/generadas/ como PNG con fondo transparente. Un fondo que llena todo el
// dibujo no necesita transparencia y va en JPG, que pesa mucho menos.
// El arte nuevo que dibuja ella NO va aquí: va en public/arte/ y se declara en src/comun/arte.js.
//
// El juego funciona sin ellas. Cuando tengas una imagen, guárdala en la carpeta
// y agrega su línea aquí; el jardín la usará en vez del dibujo de respaldo.
//
// Claves que el jardín reconoce:
//   'brote'              planta recién sembrada
//   'planta-mediana'     planta a medio crecer
//   'parcela'            cuadro de tierra seca
//   'parcela-regada'     cuadro de tierra mojada
//   'gato-gris-camina'   gato gris caminando de lado (mirando a la izquierda)
//   'gato-gris-duerme'   gato gris dormido
//   'gato-negro-camina'  gato negro caminando de lado (mirando a la izquierda)
//   'gato-negro-duerme'  gato negro dormido
//
// Claves que la pesca reconoce (peces mirando a la izquierda):
//   'pez-sardina', 'pez-mojarra', 'pez-bagre', 'pez-trucha', 'pez-globo', 'pez-dorado'
//
// Claves que el nivel 1 reconoce:
//   'recorte-hueco-burla', 'recorte-hueco-sorpresa'   caras del gato del árbol
//   'recorte-banca-burla', 'recorte-banca-sorpresa'   caras del gato de la banca
//   (deben tener el mismo tamaño que public/derivados/recortes/gato-hueco.png y gato-banca.png)
//
// Las de la aventura de acertijos no tienen claves fijas: cada una se usa donde la nombra una pieza de
// sus dibujos (src/juegos/acertijos/capitulos/capitulo-1-bocetos.js). Se llaman con el capítulo por
// delante, 'cap1-barco', y su archivo igual, 'cap1-barco.png'. No se bajan al arrancar el juego, sino
// al entrar en esa aventura (src/comun/imagenes.js). «npm run comprobar» avisa si alguna no se usa.
//
// Cada imagen dice además en qué juego se usa (juego: 'jardin', 'pesca' o 'acertijos'), porque ese juego
// avisa a quien juega de que tiene elementos hechos con IA: nunca se presentan como dibujos de ella.
//
// Ejemplo:  { clave: 'brote', archivo: 'brote.png', juego: 'jardin' },

export const GENERADAS = [
  // Los seis peces de la pesca. Son TEMPORALES: se hicieron con IA el 2026-12-25 mientras llegan
  // los de mayedecolores (ver docs/arte.md). Cuando llegue cada dibujo, su línea se quita de aquí.
  { clave: 'pez-sardina', archivo: 'pez-sardina.png', juego: 'pesca' },
  { clave: 'pez-mojarra', archivo: 'pez-mojarra.png', juego: 'pesca' },
  { clave: 'pez-bagre', archivo: 'pez-bagre.png', juego: 'pesca' },
  { clave: 'pez-trucha', archivo: 'pez-trucha.png', juego: 'pesca' },
  { clave: 'pez-globo', archivo: 'pez-globo.png', juego: 'pesca' },
  { clave: 'pez-dorado', archivo: 'pez-dorado.png', juego: 'pesca' },
  // Los tres lugares del capítulo 1 de los acertijos: el muelle, la cubierta y el camarote. También son
  // TEMPORALES: se hicieron con IA el 2026-12-26 mientras mayedecolores no los dibuje (ver docs/arte.md).
  { clave: 'cap1-fondo-muelle', archivo: 'cap1-fondo-muelle.jpg', juego: 'acertijos' },
  { clave: 'cap1-barco', archivo: 'cap1-barco.png', juego: 'acertijos' },
  { clave: 'cap1-cesta', archivo: 'cap1-cesta.png', juego: 'acertijos' },
  { clave: 'cap1-boya', archivo: 'cap1-boya.png', juego: 'acertijos' },
  { clave: 'cap1-poste', archivo: 'cap1-poste.png', juego: 'acertijos' },
  { clave: 'cap1-fondo-cubierta', archivo: 'cap1-fondo-cubierta.jpg', juego: 'acertijos' },
  { clave: 'cap1-baranda', archivo: 'cap1-baranda.png', juego: 'acertijos' },
  { clave: 'cap1-mastil', archivo: 'cap1-mastil.png', juego: 'acertijos' },
  { clave: 'cap1-vela-recogida', archivo: 'cap1-vela-recogida.png', juego: 'acertijos' },
  { clave: 'cap1-vela-suelta', archivo: 'cap1-vela-suelta.png', juego: 'acertijos' },
  { clave: 'cap1-baul-cerrado', archivo: 'cap1-baul-cerrado.png', juego: 'acertijos' },
  { clave: 'cap1-baul-abierto', archivo: 'cap1-baul-abierto.png', juego: 'acertijos' },
  { clave: 'cap1-barril', archivo: 'cap1-barril.png', juego: 'acertijos' },
  { clave: 'cap1-escotilla', archivo: 'cap1-escotilla.png', juego: 'acertijos' },
  { clave: 'cap1-fondo-camarote', archivo: 'cap1-fondo-camarote.jpg', juego: 'acertijos' },
  { clave: 'cap1-ojo-de-buey', archivo: 'cap1-ojo-de-buey.png', juego: 'acertijos' },
  { clave: 'cap1-hamaca', archivo: 'cap1-hamaca.png', juego: 'acertijos' },
  { clave: 'cap1-mesa', archivo: 'cap1-mesa.png', juego: 'acertijos' },
  { clave: 'cap1-espejo', archivo: 'cap1-espejo.png', juego: 'acertijos' },
  // Y las dos cosas que se ven de cerca en su final, hechas igual y también TEMPORALES.
  { clave: 'cap1-timon', archivo: 'cap1-timon.png', juego: 'acertijos' },
  { clave: 'cap1-rollo-de-canela', archivo: 'cap1-rollo-de-canela.png', juego: 'acertijos' },
];

// Dice si un juego usa alguna imagen generada, para que lo avise en su pantalla de créditos.
export function hayGeneradasEn(juego) {
  return GENERADAS.some((imagen) => imagen.juego === juego);
}
