# Guía de arte: qué dibujos hacen falta

Aquí se anota qué arte necesita el juego, qué se le pidió a mayedecolores y qué se está usando de forma temporal mientras llega. Se actualiza a medida que el juego avanza.

Cada dibujo pasa por estos estados: **candidato** (haría falta, pero no se ha pedido) → **pedido** → **entregado** → **puesto en el juego**.

## Cómo se pide un dibujo

Para que un dibujo entre al juego sin retocarlo:

- **Formato:** PNG con fondo transparente, un archivo por dibujo, sin texto dentro.
- **Tamaño:** grande. El juego lo encoge; nunca lo agranda. Como referencia, las ilustraciones originales miden 1080 × 1350.
- **Nombre del archivo:** el que dice cada tabla (en minúsculas y sin espacios).
- **Hacia dónde mira:** lo que dice cada tabla. Si un personaje camina, basta un lado: el juego lo voltea.

## Pedido ahora: los peces de la pesca

En la pesca hay nueve capturas. Tres ya son recortes de sus dibujos; las otras seis son siluetas de un solo color hechas con código, y son las que se pidieron.

- **Hacia dónde miran:** a la izquierda, como las siluetas de hoy.
- **Tamaño:** el pez se ve, como mucho, de 120 de ancho en la pantalla del juego (240 puntos reales en el teléfono). Dibujarlo de unos 600 de ancho o más da margen de sobra.
- **Que se reconozca por la silueta:** antes de pescarlo por primera vez, el pez se ve como una sombra.

| Captura | Zona | Cómo es en el juego | Hoy se ve como | Estado | Archivo |
|---|---|---|---|---|---|
| Sardina | orilla | 10 a 20 cm; la más común | silueta larga, azul gris | pedido | `pez-sardina.png` |
| Mojarra | orilla | 15 a 30 cm; algo más rápida | silueta alta, mostaza | pedido | `pez-mojarra.png` |
| Bagre | media | 30 a 60 cm; tira hacia el fondo | silueta larga, café | pedido | `pez-bagre.png` |
| Trucha saltarina | media | 25 a 50 cm; muy rápida | silueta normal, rosa | pedido | `pez-trucha.png` |
| Pez globo | honda | 20 a 35 cm; nervioso, se mueve a cada rato | silueta redonda, verde | pedido | `pez-globo.png` |
| Pez dorado | honda | 40 a 80 cm; el más raro de todos | silueta normal, dorada | pedido | `pez-dorado.png` |
| Patito de hule | orilla | 8 a 12 cm | recorte de su dibujo del baño | ya es suyo | — |
| Salvavidas perdido | media | 40 a 45 cm | recorte de su dibujo del barco | ya es suyo | — |
| Estrella caída | honda | 5 a 9 cm; tira hacia arriba | recorte de su dibujo de la luna | ya es suyo | — |

Falta confirmar si el pedido incluye redibujar también las tres que hoy son recortes.

Los datos de cada pez (zona, tamaño, cómo pelea) están en `src/juegos/pesca/peces.js`.

## Candidatos: lo que hoy se suple con código o con recortes

Nada de esto se ha pedido. Es la lista de lo que el juego resuelve sin un dibujo propio.

| Qué | Dónde | Hoy se suple con | Archivo previsto |
|---|---|---|---|
| Parcela de tierra, seca y regada | El jardín | cuadros cafés (idea 2.a) | `parcela.png`, `parcela-regada.png` |
| Brote y planta a medio crecer | El jardín | el recorte de la planta ya crecida, más pequeño | `brote.png`, `planta-mediana.png` |
| Gato gris caminando y dormido | El jardín | recortes de gatos quietos | `gato-gris-camina.png`, `gato-gris-duerme.png` |
| Gato negro caminando y dormido | El jardín | un mismo recorte para las dos cosas | `gato-negro-camina.png`, `gato-negro-duerme.png` |
| Caras de burla y de sorpresa de los dos gatos | ¿Dónde están los gatos? | ojos y boca pintados con código sobre su recorte | `recorte-hueco-burla.png`, `recorte-hueco-sorpresa.png`, `recorte-banca-burla.png`, `recorte-banca-sorpresa.png` |
| Gotita de agua | El jardín | una gota dibujada con código | `gota.png` |
| Corazones de vida | Los minijuegos | corazones pintados con código | por definir |

Los gatos caminando miran a la izquierda. Las caras deben medir lo mismo que el recorte del gato al que reemplazan.

## Elementos temporales

Mientras llega un dibujo se puede usar algo temporal, hecho de cualquiera de estas tres maneras:

- **Formas simples con código** (como las siluetas de los peces).
- **Imágenes con IA.** Van en `public/generadas/`, declaradas en `src/comun/generadas.js`.
- **Recortes de sus dibujos** que ya existen.

Reglas:

- Todo temporal se anota en esta página, en la fila de lo que suple.
- Nunca se presenta como dibujo suyo. Si un temporal hecho con IA llega a publicarse, los créditos tienen que decirlo. Hoy no hay ninguno.
- Se retira cuando llega su dibujo, y la fila pasa a «puesto en el juego».

## Cómo entra al juego un dibujo nuevo

Pendiente: se arma cuando llegue el primero. La propuesta es una carpeta propia, `public/arte/`, con su lista en `src/comun/arte.js`, aparte de las 16 ilustraciones originales y de las imágenes generadas, para que el arte nuevo de ella no se confunda con ninguna de las dos.

El juego ya busca las imágenes por los nombres de las tablas: al declarar el archivo, lo usa en lugar de la silueta o del recorte, sin tocar las escenas.
