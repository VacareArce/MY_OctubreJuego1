# Decisiones

Aquí se anota lo que se decidió y por qué, para no volver a discutirlo ni deshacerlo sin querer. Solo entran las decisiones que alguien podría querer cambiar más adelante; las pequeñas no.

Cada entrada lleva la fecha, qué se eligió, qué se descartó (si quedó anotado) y por qué. Las nuevas van arriba.

Las entradas del 2026-12-17 al 2026-12-19 se reunieron el 2026-12-25 de lo que ya estaba escrito en el proyecto (comentarios del código, `CLAUDE.md`, las ideas realizadas y el historial de git). Si alguna no fue así, se corrige.

## 2026-12-26 · La aventura nueva ocupa la primera tarjeta del menú, y la campaña pasa a la lista de minijuegos

- **Se eligió:** seguir con dos tarjetas grandes. La primera es la aventura de acertijos («El mapa de la capitana») y la segunda, «Minijuegos». La campaña se llama ahora «La primera aventura», va la primera de esa lista, y al salir de ella se vuelve ahí. La estrella de la aventura nueva sale de su propia partida: no gasta un número.
- **Se descartó:** tres tarjetas en el menú principal, y meter la campaña dentro de `MINIJUEGOS`.
- **Por qué:** con tres, cada una sería más pequeña y no se sabría por dónde empezar. Y la campaña no es un minijuego: lo que recorre `MINIJUEGOS` la contaría como uno más. Así solo cambian la lista y el sitio al que se vuelve (`EN_LA_LISTA` y `menuDe`, en `src/menu/minijuegos.js`).
- **A cambio:** la lista se sigue llamando «Minijuegos» con una aventura dentro (lo aclaran su descripción y la de la tarjeta que la abre), ya no le cabe otro juego, y la estrella de la aventura nueva desaparece si se vuelve a empezar el capítulo.

## 2026-12-26 · El final del capítulo 1 se cuenta con narración y dos vistas de cerca, sin animar a los gatos

- **Se eligió:** contarlo tocando para pasar cada frase, sobre la cubierta y sobre dos vistas nuevas (el timón y el reverso del mapa). Lo único que se mueve es el timón, que gira, y el barco, que se mece.
- **Se descartó:** ver a Lois girar el timón y a Lestat levantarse y soltar la amarra.
- **Por qué:** no hay dibujos de ellos haciendo cada cosa, y los gatos no se hacen con IA. Con palabras se entiende igual, y cuando ella los dibuje se cambian los datos del final, no la escena.
- **A cambio:** el momento de Lestat, que se levanta por primera vez en todo el día, se lee pero no se ve. Es el dibujo que más se echa en falta.

## 2026-12-26 · El capítulo 1 empieza en la cubierta

- **Se eligió:** que la partida empiece en la cubierta, donde están Lois y el baúl, y que ella cuente allí qué se busca y qué tres cosas hacen falta. Se cuenta una sola vez por partida.
- **Se descartó:** empezar en el muelle, como hasta ahora, y contarlo allí o al llegar a la cubierta.
- **Por qué:** en la primera prueba, quien jugó no supo qué se buscaba ni qué eran las tres metas. Lois habla de «ese baúl»: tiene que verse mientras lo dice. Además, es como estaba pensado en papel.

## 2026-12-26 · Las pistas se piden con un botón «?», eligiendo el acertijo

- **Se eligió:** un botón en la barra de arriba que enseña los acertijos que se pueden intentar en ese momento. Al elegir uno, un gato da la pista siguiente (son tres, cada una más clara) y queda escrita para releerla. No cuestan nada y no hay que esperar. Se guarda cuántas se pidieron, solo para poder releerlas: ni se le muestra a quien juega ni le resta nada.
- **Se descartó:** pedirlas tocando a un gato y pedirlas tocando las metas.
- **Por qué:** los gatos están en un lugar concreto, y no se sabría de qué acertijo hablan. Y las metas son tres, pero los acertijos son cinco: del baúl y del mapa no se podría pedir ninguna.
- **A cambio:** la lista dice qué acertijos hay. Por eso sus nombres son neutros («El mapa», no «La tinta»), y cada uno sale solo cuando ya se puede intentar.

## 2026-12-26 · Un dibujo de los acertijos es su lista de piezas, y una pieza puede ser una imagen

- **Se eligió:** que un dibujo sea siempre su boceto, y que poner una imagen sea escribirla en esa lista, con el hueco donde va. Una ilustración completa es una pieza que ocupa todo el dibujo, y lo que cambia encima de ella, otras piezas con `requiere`.
- **Se descartó:** una imagen completa por lugar más unas `capas` encima, y que una imagen con el mismo nombre que un boceto lo reemplazara sola.
- **Por qué:** con el cambio automático, al llegar el dibujo de un lugar desaparecían sin aviso las cuerdas, los banderines y las estrellas, que son la clave de los acertijos, y el revisor dejaba de mirarlos. Con piezas se puede ir poco a poco, y lo que es clave sigue pintado con código por encima.
- **A cambio:** poner una imagen pide escribir una línea más, con su sitio.

## 2026-12-26 · En los acertijos, un objeto se selecciona o se abre, pero no las dos cosas

- **Se eligió:** que tocar el mapa en la bandeja lo abra de cerca, y que no se pueda seleccionar ni usar en ningún sitio. Lo dice el dato: el objeto que lleva `vista` se abre.
- **Se descartó:** seleccionarlo primero y abrirlo con un segundo toque o con un botón, y que un mismo objeto hiciera las dos cosas.
- **Por qué:** un toque hace una sola cosa, y el mapa no se usa en ningún sitio: se mira. A cambio, un objeto que haya que leer y también usar pediría pensar otra manera.

## 2026-12-26 · El rumbo no se puede acertar sin haber visto la tinta del mapa

- **Se eligió:** que las estrellas se vean y se toquen desde la primera noche, pero que Lois diga que no sabe a cuáles ir, toque la que toque, hasta haber visto el mapa de noche.
- **Se descartó:** permitirlo, como con el candado del baúl, y no enseñar las estrellas hasta entonces.
- **Por qué:** el candado tiene 64 combinaciones y aquí hay tres grupos: se acertaría a la primera por suerte, sin abrir el mapa. Y ver las estrellas antes ayuda a reconocerlas después en el papel.

## 2026-12-25 · Un candado se puede abrir probando, sin haber visto la clave

- **Se eligió:** que el candado del baúl se abra con la combinación buena aunque no se hayan mirado los banderines, y que equivocarse no cueste nada.
- **Se descartó:** pedir que antes se miren los banderines (quien ya sepa la clave se encontraría con que la buena no abre) y castigar los fallos.
- **Por qué:** son 64 combinaciones: probarlas todas cansa más que mirar los banderines, y nadie se queda atascado.

## 2026-12-25 · El cuaderno se abre delante del candado y deja ver la tapa

- **Se eligió:** una hoja que ocupa la parte de abajo de la pantalla, por encima del candado, que se queda como estaba.
- **Se descartó:** una hoja a pantalla completa: habría que recordar las tres formas de la tapa mientras se mira.
- **Por qué:** el acertijo es darse cuenta de que la forma dice qué banderín mirar, no tener buena memoria.

## 2026-12-25 · En los acertijos, con un objeto seleccionado solo se puede usar ese objeto

- **Se eligió:** mientras hay un objeto seleccionado, tocar cualquier sitio es intentar usarlo ahí. Si no sirve, se dice algo y sigue seleccionado; para mirar, elegir un poste o acostarse, primero se suelta. Las salidas y la pausa sí funcionan.
- **Se descartó:** que lo que no usa el objeto respondiera como siempre.
- **Por qué:** un toque hace una sola cosa, y el mismo sitio puede responder distinto con el objeto en la mano y sin él. A cambio, quien se olvide de soltarlo no puede acostarse en la hamaca hasta que lo suelte.

## 2026-12-25 · En los acertijos, los sitios donde usar un objeto se marcan solo si hay que elegir uno

- **Se eligió:** un brillo pequeño e igual en cada opción de un grupo «elegir una» (los cuatro sitios a los que puede ir la luz).
- **Se descartó:** no marcar nada (habría que adivinar dónde se puede tocar) y marcar también las zonas sueltas (la marca daría la respuesta).
- **Por qué:** el acertijo de la vela es entender a Lois, no encontrar un sitio escondido.

## 2026-12-25 · En los acertijos, lo que cambia con la hora lleva `requiere`; no hay un dibujo de día y otro de noche

- **Se eligió:** un solo dibujo por lugar, visto de noche a través del velo azul. Lo que solo sale a una hora (una pieza, una zona o una línea de texto) lleva `requiere: { momento: 'noche' }`, la misma condición que ya usaban las zonas.
- **Se descartó:** un `fondo` con `{ dia, noche }`, como en «El cielo» de la campaña.
- **Por qué:** pide un solo dibujo por lugar en vez de dos, y la misma condición sirve para lo que aparece al resolver algo. A cambio, el velo también apaga lo que solo sale de noche.

## 2026-12-25 · El fondo de un lugar es un nombre: imagen si existe, boceto si no

- **Cambió el 2026-12-26:** sigue siendo un nombre, pero siempre el de un boceto. Ver «Un dibujo de los acertijos es su lista de piezas, y una pieza puede ser una imagen».
- **Se eligió:** que el `fondo` de un lugar y el `icono` de una meta sean un nombre. Si el juego tiene una imagen con ese nombre, la usa; si no, pinta con código el boceto que se llama igual.
- **Se descartó:** dibujar los lugares temporales dentro de la escena, o esperar a tener imágenes para empezar.
- **Por qué:** cambiar un boceto por un dibujo no pide tocar las zonas ni la escena. A cambio, el revisor solo puede comprobar el poste bueno mientras las cuerdas sean un boceto: el dibujo del muelle tiene que traerlas pintadas igual.

## 2026-12-25 · El motor de los acertijos va aparte de la campaña, y con nombres fijos

- **Se eligió:** un motor nuevo en `src/juegos/acertijos/`, que de la campaña solo aprovecha los diálogos, los personajes y la función de las formas. Carpeta, escena y llave de guardado se llaman `acertijos`, porque el título de la historia es provisional.
- **Se descartó:** generalizar la campaña (allí un objeto solo se recoge si alguien lo pidió, y se gasta al entregarlo) o copiarla entera.
- **Cuesta deshacerlo:** los nombres, una vez publicados.

## 2026-12-25 · En los acertijos se guarda lo que se hizo, y nada se «repite» al cargar

- **Se eligió:** guardar el lugar, el momento, las acciones hechas y las pistas pedidas. El inventario, el cuaderno y las metas se calculan.
- **Se descartó:** guardar cada lista por separado (podrían contradecirse) y rehacer la partida acción por acción cuando cambien los datos (los dos asesores lo vieron arriesgado: una partida válida podía perder progreso).
- **Cuesta deshacerlo:** la forma de lo guardado, una vez publicada. Por eso lleva `version`.

## 2026-12-25 · Las coordenadas de un capítulo se miden sobre el dibujo

- **Se eligió:** que cada capítulo diga cuánto mide su dibujo y que una sola función lo pase a la pantalla.
- **Se descartó:** escribir las zonas en coordenadas de pantalla, como en la campaña.
- **Por qué:** la forma de los dibujos nuevos está sin decidir. Así, si acaban siendo más altos, no hay que reescribir el capítulo.

## 2026-12-25 · Un objeto se usa tocándolo y después tocando dónde

- **Se eligió:** seleccionar el objeto en la bandeja y después tocar el sitio. Elegir entre varias zonas (los postes, las estrellas) es tocar una directamente.
- **Se descartó:** arrastrar (tapa la vista y pide puntería) y que tocar el objeto abra sus opciones (solo sirve si el objeto tiene un único uso).

## 2026-12-25 · El sonido pasa por un solo módulo, y la música no es de ninguna escena

- **Se eligió:** `sonar` y `ponerMusica`, de `src/comun/sonido.js`; las escenas no usan el sonido de Phaser. La música la lleva el módulo: pedir la pieza que ya suena no la corta, y pedir otra funde de una a la otra.
- **Se descartó:** que cada escena maneje su música.
- **Por qué:** la campaña reinicia su escena en cada cambio de dibujo, y la música volvería a empezar cada vez.

## 2026-12-25 · El juego descarga cada sonido por su cuenta, y la música solo mientras suena

- **Se eligió:** los efectos se descargan al arrancar y cada música cuando se pide; al dejar de sonar, se suelta de la memoria. El módulo los baja y los descifra él mismo, probando el `.ogg` y después el `.m4a`.
- **Se descartó:** cargar toda la música al arrancar (un minuto ya descifrado ocupa unos 20 MB) y usar el cargador de la escena (`this.load.audio`): se pierde si la escena se reinicia a media descarga y no prueba el segundo formato cuando el primero falla.
- **A cambio:** al volver a una música ya soltada hay que descifrarla otra vez, y el juego no espera a los efectos para empezar (tardan un instante).

## 2026-12-25 · Un sonido se llama como su archivo, y el juego puede pedirlo antes de que exista

- **Se eligió:** la clave es el nombre del archivo (`musica-dia`). Un renglón con `archivos: []` es un sonido que el juego ya pide y todavía no existe: no suena. Un temporal se llama `temporal-<clave>` y lleva `temporal: true`.
- **Se descartó:** claves cortas distintas del archivo (`'dia'`), y que pedir un sonido que no está en la lista pasara sin avisar: un nombre mal escrito no se notaría nunca.
- **Por qué:** así el músico pone sus archivos y cambia un renglón, sin tocar las escenas, y `npm run comprobar` avisa de cualquier nombre que no cuadre.

## 2026-12-25 · Los sonidos de prueba suenan en el juego, y todo empieza encendido

- **Se eligió:** tratarlos como a los dibujos temporales: suenan en el juego tal como está y se anotan en `docs/sonido.md`. La música y los efectos están encendidos la primera vez, y en «Opciones» solo se encienden o se apagan.
- **Se descartó:** que los de prueba solo se oyeran al desarrollar, y un volumen graduable (queda como idea 10.g).
- **Por decidir:** si se publica una versión antes de tener sonido de verdad, hay que elegir si sale con ellos o en silencio.

## 2026-12-25 · Mientras llegan sus dibujos, lo que falta se genera con IA

- **Se eligió:** no esperar los dibujos para avanzar. Lo que falta se genera con IA como temporal, empezando por los seis peces de la pesca.
- **Se descartó:** seguir con las siluetas de un color hasta que lleguen los suyos.
- **Con qué límites:** el estilo se describe con palabras, sin enviarle sus dibujos a la IA; cada imagen generada dice en qué juego se usa y ese juego lo avisa en pantalla; y se retira cuando llega su dibujo.
- **Por confirmar con ella:** que está de acuerdo con que el juego lleve temporales hechos con IA, antes de publicar una versión con ellos.

## 2026-12-25 · Lo que viene es una aventura de acertijos con una historia larga

- **Se eligió:** que quien juega pase el tiempo pensando (observar, deducir, combinar objetos, abrir caminos), dentro de una historia con principio, nudo y final, contada por capítulos. Los minijuegos, solo en momentos clave.
- **Se descartó:** «vivir los días» (conseguir cosas con poco tiempo y cocinarlas), «buscar y coleccionar», y que los minijuegos fueran lo principal.
- **Por qué:** el reto tiene que salir de pensar, no de los reflejos, y hoy el juego aburre muy rápido.

## 2026-12-25 · La historia parte de «El mapa de la capitana»

- **Se eligió:** Lois encuentra un mapa lleno de acertijos y el barco zarpa; cada capítulo es una parada del viaje. El nombre es provisional.
- **Se descartó:** «los colores perdidos» y «la noche que no llega».
- **Por confirmar con ella:** la semilla misma, y el misterio, la respuesta y el final (`docs/historia.md`).

## 2026-12-25 · Los gatos dan pistas, solo si se les piden

- **Se eligió:** tres pasos (orientan, señalan dónde mirar y, al final, casi lo dicen).
- **Se descartó:** que el juego ofrezca la pista por su cuenta al pasar un rato, y no dar pistas.
- **Por qué:** el reto queda entero para quien no las pide, y nadie abandona por quedarse atascado.

## 2026-12-25 · Lo que existe se queda como está

- **Se eligió:** la campaña de encargos y los cuatro minijuegos siguen iguales, como una opción aparte; la aventura nueva ocupa el lugar principal del menú.
- **Se descartó, por ahora:** transformar la campaña actual en la aventura nueva.
- **Por decidir:** si más adelante se integran, y cómo.

## 2026-12-25 · El primer capítulo sale con dibujos nuevos terminados

- **Se eligió:** tres lugares y unos cinco acertijos, con arte definitivo de ella.
- **Se descartó:** hacerlo sobre ilustraciones que ya existen, o sobre bocetos rápidos. Es lo que aconsejaban los dos asesores, para saber antes si divierte.
- **Para no rehacer dibujos:** los acertijos se prueban primero con elementos temporales y el dibujo se pide cuando el acertijo ya funciona. Es una propuesta: falta hablarla con ella.

## 2026-12-25 · El arte nuevo va en su propia carpeta

- **Se eligió:** los dibujos que mayedecolores hace para el juego van en `public/arte/`, declarados en `src/comun/arte.js`. Reemplazan por su clave a la silueta, al recorte o al temporal, sin tocar las escenas.
- **Se descartó:** ponerlos junto a las 16 originales (el álbum guarda solo esas) o en `public/generadas/` (que es para lo hecho con IA y así se reconoce en los créditos).
- **Por qué:** que su arte nuevo no se confunda con ninguna de las dos cosas. Si una clave está a la vez en el arte y en lo generado, gana su dibujo y el revisor pide retirar el temporal.

## 2026-12-25 · En el teléfono: agrandar ahora; usar todo el alto, después

- **Se eligió:** subir la letra y las zonas de toque dentro del juego actual (540 × 675), con un mínimo para todo el juego.
- **Se descartó, por ahora:** alargar el juego para usar el alto libre del teléfono (hoy ocupa el 58 % de la pantalla, porque tiene la forma de las ilustraciones). Habría que recolocar las 14 escenas.
- **Por qué:** ese trabajo se perdería si el proyecto se refunda. Queda para lo que se construya nuevo, pensando el dibujo y la interfaz a la vez.

## 2026-12-25 · En la campaña se sale al menú desde la pausa

- **Se eligió:** quitar el botón «← Menú» de la barra de la campaña; el cartel de pausa ya tiene «Salir al menú».
- **Por qué:** con la letra legible en el teléfono no caben en la barra los dos botones, el mapa, el nombre del lugar y los encargos.

## 2026-12-25 · El inventario es una bandeja fija

- **Se eligió:** una bandeja siempre a la vista, con el rótulo «Llevas» y cuatro casillas; las vacías se ven como huecos.
- **Se descartó:** mostrar solo las casillas de lo que se lleva, centradas, como hasta ese día.
- **Por qué:** así a veces no parecía un inventario.

## 2026-12-25 · El juego sigue, ahora con la ilustradora

- **Se eligió:** después de entregar el regalo (versión 6), hacer crecer el juego con arte nuevo dibujado por mayedecolores. Se busca un juego más grande, más enlazado y con mecánicas mejor definidas.
- **Por decidir:** si será una evolución de este juego o un proyecto nuevo. Al principio se agranda este.
- **Por qué:** el regalo gustó tanto que ahora lo siguen entre los dos.

## 2026-12-25 · Más reto, mejores mecánicas y más historia

- **Se eligió:** un juego un poco más retador que el actual, que dé razones para seguir jugando.
- **Se descartó:** «calma antes que reto» como pilar. Así se hizo la versión 6, con ayudas para que nadie se quedara atascado; hay que ver cuáles se quedan.
- **Por qué:** hoy el juego aburre muy rápido, y se quiere más divertido.

## 2026-12-25 · Elementos temporales mientras llega el arte

- **Se eligió:** avanzar con elementos temporales hechos con formas simples de código, con imágenes de IA o con recortes de sus dibujos, y llevar en `docs/arte.md` la lista de lo que hace falta dibujar.
- **Con un límite:** lo temporal se anota, nunca se presenta como suyo y se retira cuando llega su dibujo.
- **Por qué:** ella dibuja a su ritmo y el juego no debe esperar cada dibujo. El primer pedido son los peces de la pesca.

## 2026-12-25 · Las ideas viven en el repositorio

- **Se eligió:** las ideas y el rumbo van en `docs/ideas/` y `docs/rumbo.md`, y se suben a GitHub.
- **Se descartó:** tenerlas en `temp/ideacion/`, fuera de GitHub, como hasta ese día.
- **Por qué:** lo pidió quien desarrolla al empezar a trabajar con la ilustradora.

## 2026-12-25 · Forma de trabajar: visión, rumbo y decisiones

- **Se eligió:** páginas cortas (`docs/vision.md`, `docs/rumbo.md`, `docs/arte.md` y este archivo) y cinco pasos por cada cambio. En «Ahora» va, como mucho, una cosa por carril: arte, código y diseño.
- **Se descartó:** sprints, estimaciones, fechas y un documento de diseño largo.
- **Por qué:** la IA construye más rápido de lo que se decide qué construir; hacía falta rumbo, no más técnica.

## 2026-12-25 · Comprobaciones con programas de Node, sin framework de pruebas

- **Se eligió:** `npm run comprobar`, que corre el linter, los revisores de `herramientas/` y la compilación.
- **Se descartó:** pasar el código a TypeScript y montar pruebas automáticas en el navegador.
- **Por qué:** los datos y las reglas no usan Phaser y se prueban tal cual; lo demás sería más peso que ayuda para un proyecto de este tamaño.

## 2026-12-19 · Las claves guardadas no se renombran

- **Se eligió:** una vez publicadas, las claves de lugares, zonas, objetos y encargos se quedan como están.
- **Por qué:** están guardadas en el progreso de quien juega; cambiarlas le borraría la partida.

## 2026-12-19 · Los minijuegos son «puertas» de la campaña

- **Se eligió:** algunos objetos se ganan en un minijuego; si se pierde dos veces, los gatos lo dan igual. La puerta vive solo en la memoria, no en el guardado.
- **Por qué:** que nadie se quede atascado, y que jugar un minijuego desde su propio menú nunca regale objetos de la campaña.
- **Dónde se ve:** `src/juegos/aventura/puerta.js`.

## 2026-12-19 · La noche es un velo, no otro dibujo

- **Se eligió:** de noche se pinta un velo azul encima de la ilustración. Solo «El cielo» cambia de dibujo, porque ya existen el del sol y el de la luna.
- **Por qué:** las ilustraciones originales no se tocan.

## 2026-12-18 · La campaña es una aventura de encargos

- **Se eligió:** las ilustraciones son lugares conectados y la protagonista resuelve pedidos de los gatos con objetos.
- **Se descartó:** una cocina con recetas (se parecía al jardín y a la poción) y un rompecabezas con las ilustraciones (fácil, pero sin más estructura).
- **Por qué:** usa los dibujos tal como son, es más compleja en estructura que en reflejos y aprovecha lo que ya existía.

## 2026-12-18 · La campaña es una sola escena que dibuja lo guardado

- **Se eligió:** una escena (`Aventura`) que pinta lo que dice el estado guardado; los lugares, objetos, encargos y diálogos son datos.
- **Por qué:** añadir contenido no pide tocar la escena, y las reglas se pueden probar sin abrir el juego.

## 2026-12-18 · Hablan los gatos; la protagonista no

- **Se eligió:** los encargos se cuentan con diálogos de Lois y Lestat; ella nunca habla.
- **Por confirmar:** cómo se escriben los nombres y cuál gato es cuál en cada dibujo (idea 5.p).

## 2026-12-18 · Todo en español e inglés

- **Se eligió:** todo texto que se lee en el juego va en los dos idiomas y se pide con `t()`. «Días de gatos» y «mayedecolores» no se traducen.
- **Dónde se ve:** `src/comun/idioma.js` y `src/comun/textos/`.

## 2026-12-17 · Los datos y las reglas van aparte de las escenas

- **Se eligió:** una carpeta por juego; los números de diseño en archivos de datos comentados; las reglas sin Phaser; las escenas solo dibujan.
- **Por qué:** ajustar el juego sin leer las escenas, y probar las reglas con Node.

## 2026-12-17 · La documentación se genera del código

- **Se eligió:** el mapa, la referencia y la bitácora los escribe `npm run docs`; lo demás de `docs/` se escribe a mano.
- **Por qué:** una tabla escrita a mano se queda atrás en cuanto cambia un número.

## 2026-12-17 · Las versiones antiguas siguen jugables

- **Se eligió:** cada versión lleva una etiqueta de git y las anteriores se publican junto a la actual.
- **Por qué:** para ver cómo fue creciendo el juego.

## 2026-12-17 · Todo sale de sus ilustraciones

- **Se eligió:** personajes y objetos son recortes de las ilustraciones (calcomanías); lo derivado va en `public/derivados/` y lo produce un script, nunca a mano.
- **Con un límite:** una imagen hecha con IA solo vale para lo que no exista en sus dibujos, va en `public/generadas/` y se reconoce en los créditos.
- **Por qué:** es un regalo para la autora: se conservan su trazo y su marca.
