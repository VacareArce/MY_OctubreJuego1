// Arte nuevo de mayedecolores: los dibujos que hace para el juego, aparte de sus 16 ilustraciones originales.
// Los archivos van en public/arte/, como PNG con fondo transparente.
//
// No hay que tocar las escenas para usarlos: cada dibujo reemplaza, por su clave, a lo que el juego
// ponía en su lugar (una silueta hecha con código, un recorte o una imagen temporal).
// Para poner uno:
//   1. Guardar el archivo en public/arte/ con el nombre que dice docs/arte.md.
//   2. Agregar aquí su línea:  { clave: 'pez-sardina', archivo: 'pez-sardina.png' },
//   3. Si había un temporal con esa misma clave en src/comun/generadas.js, quitarlo de allí.
//   4. Marcarlo como «puesto en el juego» en docs/arte.md y correr «npm run comprobar».
//
// Claves que el juego ya reconoce (la clave es el nombre del archivo sin «.png»):
//
//   La pesca (peces mirando a la izquierda). Reemplazan a la silueta o al recorte de cada captura:
//     'pez-sardina', 'pez-mojarra', 'pez-bagre', 'pez-trucha', 'pez-globo', 'pez-dorado',
//     'pez-patito', 'pez-salvavidas', 'pez-estrella'
//
//   El jardín:
//     'parcela', 'parcela-regada'               cuadro de tierra, seca y mojada
//     'brote', 'planta-mediana'                 planta recién sembrada y a medio crecer
//     'gato-gris-camina', 'gato-gris-duerme'    el gato gris (caminando, mira a la izquierda)
//     'gato-negro-camina', 'gato-negro-duerme'  el gato negro (igual)
//     'gota'                                    la gotita que pide agua
//
//   ¿Dónde están los gatos? (del mismo tamaño que el recorte del gato al que reemplazan):
//     'recorte-hueco-burla', 'recorte-hueco-sorpresa', 'recorte-banca-burla', 'recorte-banca-sorpresa'
//
// La aventura de acertijos es distinta: ahí un dibujo no reemplaza a nada por llamarse igual. Se usa donde lo nombra una
// pieza de sus bocetos (src/juegos/acertijos/capitulos/capitulo-1-bocetos.js), y su línea lleva además `juego: 'acertijos'`,
// para que se baje al entrar en esa aventura y no al arrancar el juego. Los demás dibujos no llevan `juego`: con él, los otros
// juegos no los encontrarían.
//
// Un dibujo para algo que el juego todavía no reconoce pide, además, enseñarle a la escena a usarlo.

export const ARTE = [];
