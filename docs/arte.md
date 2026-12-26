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

En la pesca hay nueve capturas. Tres ya son recortes de sus dibujos; las otras seis son las que se pidieron. Mientras llegan, desde el 2026-12-25 se ven con un temporal hecho con IA; antes eran siluetas de un solo color hechas con código.

- **Hacia dónde miran:** a la izquierda, como los temporales de hoy.
- **Tamaño:** el pez se ve, como mucho, de 120 de ancho en la pantalla del juego (240 puntos reales en el teléfono). Dibujarlo de unos 600 de ancho o más da margen de sobra.
- **Que se reconozca por la silueta:** antes de pescarlo por primera vez, el pez se ve como una sombra.

| Captura | Zona | Cómo es en el juego | Hoy se ve como | Estado | Archivo |
|---|---|---|---|---|---|
| Sardina | orilla | 10 a 20 cm; la más común | temporal con IA: larga, azul gris | pedido | `pez-sardina.png` |
| Mojarra | orilla | 15 a 30 cm; algo más rápida | temporal con IA: alta, mostaza | pedido | `pez-mojarra.png` |
| Bagre | media | 30 a 60 cm; tira hacia el fondo | temporal con IA: larga, café, con bigotes | pedido | `pez-bagre.png` |
| Trucha saltarina | media | 25 a 50 cm; muy rápida | temporal con IA: rosa, con motitas | pedido | `pez-trucha.png` |
| Pez globo | honda | 20 a 35 cm; nervioso, se mueve a cada rato | temporal con IA: redonda, verde, con púas | pedido | `pez-globo.png` |
| Pez dorado | honda | 40 a 80 cm; el más raro de todos | temporal con IA: dorada, de aletas largas | pedido | `pez-dorado.png` |
| Patito de hule | orilla | 8 a 12 cm | recorte de su dibujo del baño | ya es suyo | `pez-patito.png`, si lo redibuja |
| Salvavidas perdido | media | 40 a 45 cm | recorte de su dibujo del barco | ya es suyo | `pez-salvavidas.png`, si lo redibuja |
| Estrella caída | honda | 5 a 9 cm; tira hacia arriba | recorte de su dibujo de la luna | ya es suyo | `pez-estrella.png`, si lo redibuja |

Falta confirmar si el pedido incluye redibujar también las tres que hoy son recortes. Si llegan, el juego usa el dibujo nuevo en lugar del recorte.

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

## Lo que va a pedir la aventura nueva

Todavía no se ha pedido nada: primero hace falta la historia (`docs/historia.md`). Sirve para saber de qué tamaño es el encargo. El primer capítulo ya tiene su propia lista, más larga que este cálculo, en `docs/capitulos/capitulo-1.md`.

El primer capítulo son tres lugares y unos cinco acertijos. Con eso, pedirá más o menos:

| Qué | Cuántos | Cómo |
|---|---|---|
| Lugares | 3 | Una ilustración completa cada uno, como las 16 actuales (su forma está por decidir: ver abajo) |
| Objetos que se recogen | 5 o 6 | Cada uno suelto, en PNG con fondo transparente |
| Cosas que cambian | 2 o 3 | Lo que se abre, se mueve o aparece al resolver un acertijo, en un archivo aparte que se pone encima del lugar |
| Retratos | Los que falten | Si aparece un personaje nuevo que habla |

### Antes de dibujar un lugar de la aventura

Conviene acordarlo con ella antes, para que no tenga que rehacer un dibujo:

- **La forma del dibujo.** Los de hoy miden 1080 × 1350 (4:5) y en un teléfono dejan vacío el 42 % de la pantalla. Hay que decidir, antes del primero, si los lugares nuevos siguen así o son más altos.
- **Primero el acertijo, después el dibujo.** El lugar se prueba con elementos temporales; el dibujo se pide cuando el acertijo ya funciona.
- **Lo que se toca, grande y separado.** Cada cosa que se puede tocar debe medir al menos unos 140 de lado en el dibujo de 1080 × 1350, o estar a esa distancia de la siguiente. En el teléfono eso es el ancho de un dedo.
- **Dos franjas sin nada importante.** Arriba, unos 190 de alto: ahí van la barra y la guía. Abajo, unos 180: ahí va la bandeja del inventario. El dibujo sigue debajo, pero lo que haga falta ver o tocar va en el centro.
- **Lo que cambia, aparte.** Lo que se mueve, se abre o desaparece va en su propio archivo, del mismo tamaño que el lugar y con lo demás transparente.
- **Las pistas, a la vista.** Un detalle que es pista debe distinguirse sin lupa en un teléfono.
- **Sin letras que haya que leer.** El juego está en español y en inglés: una pista no puede depender de una palabra escrita en el dibujo. Los números y los símbolos sí valen.
- **Su firma, donde no la tape la interfaz.**

## Elementos temporales

Mientras llega un dibujo se puede usar algo temporal, hecho de cualquiera de estas tres maneras:

- **Formas simples con código** (como las siluetas de los peces).
- **Imágenes con IA.** Van en `public/generadas/`, declaradas en `src/comun/generadas.js`.
- **Recortes de sus dibujos** que ya existen.

Reglas:

- Todo temporal se anota en esta página, en la fila de lo que suple.
- Nunca se presenta como dibujo suyo. El juego que usa un temporal hecho con IA lo avisa en su propia pantalla.
- Se retira cuando llega su dibujo, y la fila pasa a «puesto en el juego».

### Los temporales hechos con IA que hay ahora

| Qué | Desde | Cómo se hizo | Dónde lo avisa el juego |
|---|---|---|---|
| Los seis peces de la pesca | 2026-12-25 | Una sola lámina de Gemini, recortada con código. El estilo se describió con palabras: no se le envió ningún dibujo de ella. | Al pie de la libreta: «Peces temporales, hechos con IA» |

Son de lápiz de color, con escamas y contorno: más detallados que los dibujos de ella, que son planos. Falta enseñárselos y que esté de acuerdo antes de publicar una versión con ellos.

Para poner un temporal hecho con IA: el archivo va en `public/generadas/` y su línea, en `src/comun/generadas.js`, con el juego en que se usa (`juego: 'pesca'`). `npm run comprobar` avisa si falta el archivo, si no dice el juego o si ese juego todavía no sabe dar el aviso.

### Los temporales hechos con código de la aventura nueva

Desde el 2026-12-25, los lugares del capítulo 1 que ya se pueden jugar se ven con bocetos: formas sencillas descritas en `src/juegos/acertijos/capitulos/capitulo-1-bocetos.js`. Todavía no se le ha pedido ninguno a ella.

| Qué | Dónde se ve | Archivo previsto |
|---|---|---|
| El muelle: el barco, los cuatro banderines que cuelgan de su mástil, la cesta, la boya, las tres cuerdas y los tres postes | El capítulo 1 | `capitulo-1-muelle.png` |
| La cubierta: la baranda, el mástil, el barril y la escotilla por la que se baja al camarote | El capítulo 1 | `capitulo-1-cubierta.png` |
| El baúl cerrado, con una X en la tapa y su candado | La cubierta, hasta que se abre | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| El baúl abierto y vacío | La cubierta, después | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| Los cuatro banderines, de cerca | Al tocarlos en el muelle | `vista-banderines.png` |
| La tapa del baúl, de cerca: la X y los tres banderines pintados | Detrás del candado | `vista-baul.png` |
| El candado, de cerca: el cuerpo y el arco de metal, y las tres ruedas | Al tocar el baúl | Sin decidir: puede quedarse hecho con código (`Candado.js`) |
| Los dibujos de las ruedas: un pez, una huella de gato, un ancla y una concha | El candado | `dibujo-pez.png`, `dibujo-huella.png`, `dibujo-ancla.png`, `dibujo-concha.png` |
| El cuaderno: su botón, la hoja con sus anillas y la hojita que vuela hasta él | Arriba a la izquierda, y al abrirlo | Sin decidir: puede quedarse hecho con código (`Cuaderno.js`) |
| La página de los banderines, a lápiz | El cuaderno, después de mirarlos | `cuaderno-banderines.png` |
| El mapa, de cerca y de día: un papel enrollado por arriba y por abajo, en blanco salvo una lunita en la esquina de arriba a la derecha | Al tocarlo en la bandeja | `vista-mapa.png` |
| El mapa, de cerca y de noche: el mismo papel a oscuras, con la lunita, el camino y las siete estrellas brillando | Lo mismo, de noche | Sin decidir: irá en un archivo aparte, encima del de día |
| La página de las estrellas, a lápiz | El cuaderno, después de ver la tinta | `cuaderno-estrellas.png` |
| Los tres grupos de estrellas: un triángulo de seis, un zigzag de cinco y un cazo de siete | La cubierta, solo de noche | Sin decidir: irán en un archivo aparte, encima de la cubierta y sin el velo de la noche |
| El cielo y el mar oscuros | El muelle y la cubierta, solo de noche | Sin decidir: irán en un archivo aparte, encima de cada lugar |
| La vela recogida, con las tres vueltas de cuerda y el nudo en lo alto del mástil que las sujeta | La cubierta, hasta que Lois deshace el nudo | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| La vela suelta, y la cuerda deshecha colgando del mástil | La cubierta, después | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| El camarote: la escalera, el ojo de buey, la hamaca con su almohada vacía, Lestat dormido en la otra mitad y la mesa | El capítulo 1 | `capitulo-1-camarote.png` |
| El espejo de mano sobre la mesa | El camarote, hasta que se recoge | Sin decidir: irá en un archivo aparte, encima del camarote |
| El icono del espejo de mano | La bandeja de lo que se lleva | `objeto-espejo.png` |
| El icono del mapa: un papel en blanco con una lunita en una esquina | La bandeja de lo que se lleva | `objeto-mapa.png` |
| La manchita de luz del espejo: un redondel claro con su halo | La cubierta, cuando Lois la persigue | Puede quedarse hecha con código |
| La noche en el ojo de buey: el cielo oscuro, la luna y su brillo en el mar | El camarote, solo de noche | Sin decidir: irá en un archivo aparte, encima del camarote |
| El icono de la meta «amarra»: una cuerda que da una vuelta | Arriba a la derecha, en los acertijos | `meta-amarra.png` |
| El icono de la meta «vela»: un barquito con la vela suelta | Arriba a la derecha, en los acertijos | `meta-vela.png` |
| El icono de la meta «rumbo»: una estrella | Arriba a la derecha, en los acertijos | `meta-rumbo.png` |

Además hay un recorte de un dibujo suyo que ocupa el lugar de otro:

| Qué | Dónde se ve | Hoy se suple con | Archivo previsto |
|---|---|---|---|
| Lois en la cubierta: subida a la baranda, saltando tras la luz y arañando el nudo | La cubierta, en los acertijos | El recorte ovalado `gato-tejado`, del dibujo del día 9, movido y volteado con código. Es el mismo de sus diálogos | `capitulo-1-lois.png`, y sus poses de salto si las dibuja |

Al llegar una imagen con ese nombre, el juego la usa en lugar del boceto, que entonces se borra de ese archivo. **El dibujo del muelle tiene que traer las cuerdas**, porque las del boceto desaparecen con él: tres cuerdas iguales, tres cruces como mucho en los que se vea cuál va por encima, y la del barco terminando en el poste de la derecha (o en otro, si se cambia la opción `buena` en los datos).

**Los banderines son la clave del baúl, y se dibujan en cinco sitios que tienen que coincidir:** colgados en el muelle, de cerca, en la página del cuaderno, pintados en la tapa y en las ruedas. Cada uno se reconoce por su forma (cuadrado, cola de golondrina, redondo y triángulo, de izquierda a derecha en el muelle) y por lo que lleva dentro (una concha, una huella, un pez y un ancla), nunca por el color. En la tapa van solo las formas, sin dibujo: triángulo, cuadrado y cola de golondrina, cada una encima de su rueda. Si llega antes la imagen de un dibujo suelto (`dibujo-ancla.png`), su boceto **no se borra** todavía: lo siguen usando los banderines del muelle, de la vista y del cuaderno mientras sean bocetos. Si se borra, el revisor avisa.

**En el dibujo de la cubierta, la vela y el baúl no van:** cambian al resolver su acertijo, así que se dibujan aparte: la vela, recogida y suelta; el baúl, cerrado y abierto. El nudo tiene que verse de lejos y quedar en lo alto del mástil, separado de los otros tres sitios a los que puede ir la luz (la baranda de la derecha, el pie del mástil y el barril).

**Las estrellas del mapa se dibujan en tres sitios que tienen que coincidir:** en el cielo de la cubierta, en el mapa y en la página del cuaderno. Son siete, con la misma forma y al derecho; solo cambia el tamaño. Los otros dos grupos del cielo se distinguen de ese por cuántas estrellas tienen y por su forma, nunca por el color. En la cubierta, los tres van en la parte de arriba (hasta los 490 de alto en un dibujo de 1080 × 1350), separados y sin nada delante: el cuaderno abierto tapa de ahí para abajo, y así se comparan. Si cambian de sitio o de forma, se miden otra vez en los datos (`estrellas`).

**La lunita del mapa es la pista de su acertijo:** de día es lo único dibujado en el papel, y tiene que verse de un vistazo en un teléfono.

**En el dibujo del camarote tiene que verse que en la hamaca hay sitio:** Lestat ocupa solo la mitad izquierda, y en la derecha hay una almohada sin nadie. El camarote se dibuja de día; la noche es el velo azul más lo que se ponga encima.

## Cómo entra al juego un dibujo nuevo

El arte nuevo tiene su propia carpeta, `public/arte/`, y su lista, `src/comun/arte.js`, aparte de las 16 ilustraciones originales y de las imágenes generadas, para que no se confunda con ninguna de las dos.

Cuando llega un dibujo:

1. Guardar el archivo en `public/arte/` con el nombre que dice su tabla.
2. Agregar su línea en `src/comun/arte.js`: `{ clave: 'pez-sardina', archivo: 'pez-sardina.png' },`. La clave es el nombre del archivo sin «.png».
3. Si había un temporal con esa clave en `src/comun/generadas.js`, quitarlo de allí y borrar su archivo.
4. Marcarlo aquí como «puesto en el juego» y correr `npm run comprobar`, que avisa si falta el archivo, si el nombre no coincide o si el temporal sigue puesto.

No hay que tocar las escenas: el juego busca las imágenes por esos nombres y usa el dibujo en lugar de la silueta, del recorte o del temporal. Se probó el 2026-12-25 con dos dibujos de prueba en la pesca, que después se retiraron.

Un dibujo para algo que no está en estas tablas pide, además, enseñarle a la escena a usarlo.
