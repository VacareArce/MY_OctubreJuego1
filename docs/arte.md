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
| Miniatura de la aventura nueva | La primera tarjeta del menú y su portada | su ilustración del barco (día 11), entera y sin tocar | por definir |

Los gatos caminando miran a la izquierda. Las caras deben medir lo mismo que el recorte del gato al que reemplazan.

La miniatura de la aventura nueva no es un temporal: ya es un dibujo suyo. Pero es el mismo de la pesca, y no es de esa historia. Lo natural es hacerla cuando dibuje los lugares, con la forma de sus ilustraciones (4:5).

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
| Los tres lugares del capítulo 1 de los acertijos: tres fondos y 16 objetos sueltos (`cap1-…`) | 2026-12-26 | Cuatro láminas de objetos y dos fondos de Gemini; el cielo y el mar, de Astra (ChatGPT). El estilo se describió con palabras: no se le envió ningún dibujo de ella. Los objetos se recortaron con `herramientas/imagenes/recortar_lamina.py`; los fondos se compusieron con código, y sus tablas se oscurecieron para que las cuerdas claras se distingan. | Al pie del cartel de pausa: «Dibujos temporales, hechos con IA» |
| Las dos cosas que se ven de cerca en el final del capítulo 1 de los acertijos: el timón y el rollo de canela (`cap1-timon`, `cap1-rollo-de-canela`) | 2026-12-26 | Una lámina de Gemini, recortada con `herramientas/imagenes/recortar_lamina.py`. El estilo se describió con palabras. | Lo mismo |

Los peces son de lápiz de color, con escamas y contorno: más detallados que los dibujos de ella, que son planos. Los lugares de los acertijos se le acercan en la textura de papel y en los colores, pero la madera lleva vetas, y las cosas, sombras y volumen, que ella casi no usa. Encima llevan piezas planas hechas con código y el recorte de Lois, así que se mezclan tres maneras de dibujar. Falta enseñárselos y que esté de acuerdo antes de publicar una versión con ellos.

Para poner un temporal hecho con IA: el archivo va en `public/generadas/` y su línea, en `src/comun/generadas.js`, con el juego en que se usa (`juego: 'pesca'`). `npm run comprobar` avisa si falta el archivo, si no dice el juego o si ese juego todavía no sabe dar el aviso.

### Los temporales de la aventura nueva, uno por uno

Los dibujos del capítulo 1 están descritos en `src/juegos/acertijos/capitulos/capitulo-1-bocetos.js`. Del 2026-12-25 al 2026-12-26 fueron todos formas sencillas hechas con código; desde entonces, los tres lugares son imágenes con IA. Todavía no se le ha pedido ninguno a ella.

**Lo que es la clave de un acertijo sigue hecho con código** (las cuerdas, los banderines, el nudo, las estrellas, el mapa y los dibujos del candado). Tiene que verse igual en varios sitios, o caer justo donde se toca. Además, el revisor comprueba las cuerdas, los banderines y las estrellas leyendo sus puntos, y en una imagen no podría. Tampoco se hacen con IA los gatos.

| Qué | Dónde se ve | Hoy es | Archivo previsto |
|---|---|---|---|
| El muelle: las tablas, el cielo y el mar de día, el bote, la cesta, la boya y los tres postes | El capítulo 1 | **Imágenes con IA** | `capitulo-1-muelle.png` |
| La argolla del bote, las tres cuerdas y los cuatro banderines que cuelgan de su mástil | El muelle | Código: son la clave de la amarra y del baúl | Por acordar con ella |
| La cubierta: las tablas, el cielo y el mar de día, la baranda, el mástil, el barril y la escotilla por la que se baja al camarote | El capítulo 1 | **Imágenes con IA** | `capitulo-1-cubierta.png` |
| El baúl cerrado, con una X en la tapa y su candado | La cubierta, hasta que se abre | **Imagen con IA** | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| El baúl abierto y vacío | La cubierta, después | **Imagen con IA** | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| Los cuatro banderines, de cerca | Al tocarlos en el muelle | Código: es la clave del baúl | `vista-banderines.png` |
| La tapa del baúl, de cerca: la X y los tres banderines pintados | Detrás del candado | Código: es la clave del baúl | `vista-baul.png` |
| El candado, de cerca: el cuerpo y el arco de metal, y las tres ruedas | Al tocar el baúl | Código | Sin decidir: puede quedarse hecho con código (`Candado.js`) |
| Los dibujos de las ruedas: un pez, una huella de gato, un ancla y una concha | El candado | Código: es la clave del baúl | `dibujo-pez.png`, `dibujo-huella.png`, `dibujo-ancla.png`, `dibujo-concha.png` |
| El cuaderno: su botón, la hoja con sus anillas y la hojita que vuela hasta él | Arriba a la izquierda, y al abrirlo | Código | Sin decidir: puede quedarse hecho con código (`Cuaderno.js`) |
| El botón «?» y la hoja de las pistas: un papel con la lista de acertijos o, de uno, sus pistas escritas con la cara de quien las dijo (los mismos recortes de los diálogos) | Arriba a la izquierda, al lado del cuaderno, y al abrirlo | Código | Sin decidir: puede quedarse hecho con código (`Pistas.js`) |
| La página de los banderines, a lápiz | El cuaderno, después de mirarlos | Código: es la clave del baúl | `cuaderno-banderines.png` |
| El mapa, de cerca y de día: un papel enrollado por arriba y por abajo, en blanco salvo una lunita en la esquina de arriba a la derecha | Al tocarlo en la bandeja | Código: la lunita es la pista | `vista-mapa.png` |
| El mapa, de cerca y de noche: el mismo papel a oscuras, con la lunita, el camino y las siete estrellas brillando | Lo mismo, de noche | Código: es la clave del rumbo | Sin decidir: irá en un archivo aparte, encima del de día |
| La página de las estrellas, a lápiz | El cuaderno, después de ver la tinta | Código: es la clave del rumbo | `cuaderno-estrellas.png` |
| Los tres grupos de estrellas: un triángulo de seis, un zigzag de cinco y un cazo de siete | La cubierta, solo de noche | Código: es la clave del rumbo | Sin decidir: irán en un archivo aparte, encima de la cubierta y sin el velo de la noche |
| El cielo y el mar oscuros | El muelle y la cubierta, solo de noche | Código | Sin decidir: irán en un archivo aparte, encima de cada lugar |
| La vela recogida: el rollo de tela | La cubierta, hasta que Lois deshace el nudo | **Imagen con IA** | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| Las tres vueltas de cuerda de la vela y el nudo en lo alto del mástil que las sujeta | Lo mismo | Código: el nudo es la clave de la vela | Por acordar con ella |
| La vela suelta | La cubierta, después | **Imagen con IA** | Sin decidir: irá en un archivo aparte, encima de la cubierta |
| La cuerda deshecha, colgando del mástil | Lo mismo | Código | Sin decidir |
| El camarote: la pared, el piso, la escalera, el aro del ojo de buey, la hamaca con su almohada vacía y la mesa | El capítulo 1 | **Imágenes con IA** | `capitulo-1-camarote.png` |
| Lestat, dormido en la mitad izquierda de la hamaca, y su «Zzz» | El camarote | Código: los gatos no se hacen con IA | `capitulo-1-camarote.png`, o uno aparte |
| Lo que se ve por el ojo de buey: de día, el cielo, el sol y el mar; de noche, el cielo oscuro, la luna y su brillo en el mar | El camarote | Código: cambia con la hora | Sin decidir: la noche irá en un archivo aparte, encima del camarote |
| El espejo de mano sobre la mesa | El camarote, hasta que se recoge | **Imagen con IA** | Sin decidir: irá en un archivo aparte, encima del camarote |
| El icono del espejo de mano | La bandeja de lo que se lleva | **Imagen con IA** (la misma) | `objeto-espejo.png` |
| El icono del mapa: un papel en blanco con una lunita en una esquina | La bandeja de lo que se lleva | Código | `objeto-mapa.png` |
| El timón | De cerca, en el final del capítulo | **Imagen con IA** | `vista-timon.png`, con lo de la fila siguiente, o uno aparte para que gire |
| Lo que rodea al timón: el cielo de noche con las siete estrellas del mapa, el mar, el piso y el soporte | Lo mismo | Código: las estrellas tienen que ser las del mapa | `vista-timon.png` |
| El rollo de canela | De cerca, en el reverso del mapa, al final del capítulo | **Imagen con IA** | `vista-reverso.png`, con lo de la fila siguiente |
| El reverso del mapa: el mismo papel visto por detrás, con la lunita transparentándose al revés y renglones de garabatos, como una receta escrita a mano que no se puede leer | Lo mismo | Código | `vista-reverso.png` |
| La pata de Lestat, con dos dedos manchados de tinta, que asoma por el borde del papel | Lo mismo | Código, con su mismo gris: los gatos no se hacen con IA | Sin decidir: `vista-reverso.png`, o uno aparte |
| La manchita de luz del espejo: un redondel claro con su halo | La cubierta, cuando Lois la persigue | Código | Puede quedarse hecha con código |
| El icono de la meta «amarra»: una cuerda que da una vuelta | Arriba a la derecha, en los acertijos | Código | `meta-amarra.png` |
| El icono de la meta «vela»: un barquito con la vela suelta | Arriba a la derecha, en los acertijos | Código | `meta-vela.png` |
| El icono de la meta «rumbo»: una estrella | Arriba a la derecha, en los acertijos | Código | `meta-rumbo.png` |

Además hay un recorte de un dibujo suyo que ocupa el lugar de otro:

| Qué | Dónde se ve | Hoy se suple con | Archivo previsto |
|---|---|---|---|
| Lois en la cubierta: subida a la baranda, saltando tras la luz y arañando el nudo | La cubierta, en los acertijos | El recorte ovalado `gato-tejado`, del dibujo del día 9, movido y volteado con código. Es el mismo de sus diálogos | `capitulo-1-lois.png`, y sus poses de salto si las dibuja |

Una imagen, suya o temporal, entra en uno de estos dibujos cuando se escribe como una pieza más de su boceto, en vez de las formas a las que reemplaza (la receta es «Poner una imagen en un dibujo de los acertijos», en [guia.md](guia.md)). Llamarse igual no basta: nada se cambia solo. Lo que es la clave de un acertijo se sigue pintando con código, por encima de las imágenes, hasta que se quite a propósito. **Las cuerdas del muelle pueden quedarse así.** Si las dibuja ella, tienen que ser tres cuerdas iguales, con tres cruces como mucho en los que se vea cuál va por encima, y la del barco terminando en el poste de la derecha (o en otro, si se cambia la opción `buena` en los datos).

**Antes de que dibuje un lugar hay que acordar con ella qué claves seguirán pintadas con código,** encima de su dibujo, y cuáles hará ella. Lo que se quede en código debería parecerse a su trazo; lo que dibuje ella habrá que medirlo otra vez sobre su dibujo, y el revisor dejará de poder comprobarlo.

**Los banderines son la clave del baúl, y se dibujan en cinco sitios que tienen que coincidir:** colgados en el muelle, de cerca, en la página del cuaderno, pintados en la tapa y en las ruedas. Cada uno se reconoce por su forma (cuadrado, cola de golondrina, redondo y triángulo, de izquierda a derecha en el muelle) y por lo que lleva dentro (una concha, una huella, un pez y un ancla), nunca por el color. En la tapa van solo las formas, sin dibujo: triángulo, cuadrado y cola de golondrina, cada una encima de su rueda. Si llega antes la imagen de un dibujo suelto (`dibujo-ancla.png`), se pone en el boceto de la rueda, y las formas de ese dibujo **no se borran** todavía: con ellas se pintan los banderines del muelle, de la vista y del cuaderno. Si se borran, el revisor avisa.

**En el dibujo de la cubierta, la vela y el baúl no van:** cambian al resolver su acertijo, así que se dibujan aparte: la vela, recogida y suelta; el baúl, cerrado y abierto. El nudo tiene que verse de lejos y quedar en lo alto del mástil, separado de los otros tres sitios a los que puede ir la luz (la baranda de la derecha, el pie del mástil y el barril).

**Las estrellas del mapa se dibujan en cuatro sitios que tienen que coincidir:** en el cielo de la cubierta, en el mapa, en la página del cuaderno y, en el final, en la vista del timón. Son siete, con la misma forma y al derecho; solo cambia el tamaño. Los otros dos grupos del cielo se distinguen de ese por cuántas estrellas tienen y por su forma, nunca por el color. En la cubierta, los tres van en la parte de arriba (hasta los 490 de alto en un dibujo de 1080 × 1350), separados y sin nada delante: el cuaderno abierto tapa de ahí para abajo, y así se comparan. Si cambian de sitio o de forma, se miden otra vez en los datos (`estrellas`).

**En el reverso del mapa no puede haber letras que se lean:** el juego está en dos idiomas. Y la mancha de la pata tiene que caer en los dedos: suelta en medio, parecía un ojo. Nadie dice de quién es, así que tiene que reconocerse por el color. En el final tampoco se ve a los gatos haciendo lo que se cuenta: Lois al timón y Lestat soltando la amarra serían los dibujos que más se echan en falta.

**La lunita del mapa es la pista de su acertijo:** de día es lo único dibujado en el papel, y tiene que verse de un vistazo en un teléfono.

**En el dibujo del camarote tiene que verse que en la hamaca hay sitio:** Lestat ocupa solo la mitad izquierda, y en la derecha hay una almohada sin nadie. El camarote se dibuja de día; la noche es el velo azul más lo que se ponga encima.

## Cómo entra al juego un dibujo nuevo

El arte nuevo tiene su propia carpeta, `public/arte/`, y su lista, `src/comun/arte.js`, aparte de las 16 ilustraciones originales y de las imágenes generadas, para que no se confunda con ninguna de las dos.

Cuando llega un dibujo:

1. Guardar el archivo en `public/arte/` con el nombre que dice su tabla.
2. Agregar su línea en `src/comun/arte.js`: `{ clave: 'pez-sardina', archivo: 'pez-sardina.png' },`. La clave es el nombre del archivo sin «.png».
3. Si había un temporal con esa clave en `src/comun/generadas.js`, quitarlo de allí y borrar su archivo.
4. Marcarlo aquí como «puesto en el juego» y correr `npm run comprobar`, que avisa si falta el archivo, si el nombre no coincide o si el temporal sigue puesto.

En los minijuegos no hay que hacer nada más: buscan las imágenes por esos nombres y usan el dibujo en lugar de la silueta, del recorte o del temporal. Se probó el 2026-12-25 con dos dibujos de prueba en la pesca, que después se retiraron.

En la aventura de acertijos, además, hay que escribir la imagen en el dibujo donde va, y su línea lleva `juego: 'acertijos'` (ver «Poner una imagen en un dibujo de los acertijos», en [guia.md](guia.md)).

Un dibujo para algo que no está en estas tablas pide, además, enseñarle a la escena a usarlo.
