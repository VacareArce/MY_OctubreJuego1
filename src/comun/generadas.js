// Imágenes adicionales (no son ilustraciones originales de mayedecolores):
// elementos generados a partir de su estilo para lo que no existe en sus dibujos.
// Los archivos van en public/generadas/ como PNG con fondo transparente.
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
// Ejemplo:  { clave: 'brote', archivo: 'brote.png' },

export const GENERADAS = [];
