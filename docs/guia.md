# Guía: cómo se hace cada cosa

Recetas para los cambios más comunes. Los números y nombres actuales están en [referencia.md](referencia.md), y dónde vive cada archivo en [mapa.md](mapa.md).

Después de cualquier cambio: probar en `npm run dev`, correr `npm run docs` y, antes de darlo por terminado, `npm run comprobar`.

## Reglas de la casa

- **Los datos van aparte de las escenas.** Lo que se puede ajustar (tiempos, tamaños, textos de la lista de peces o plantas) está en archivos de datos con cada número explicado. Las escenas solo dibujan.
- **Las reglas no usan Phaser.** `reglas.js` (jardín, pesca) y `esqueleto.js` son JavaScript puro: se pueden probar con Node sin abrir el juego.
- **Cada archivo empieza con un comentario que dice qué es.** De ahí sale el mapa del proyecto.
- **Todo en español**, con comentarios pensados para quien está aprendiendo.
- **Las ilustraciones originales no se tocan.** Lo que se derive de ellas va en `public/derivados/` y lo produce un script.
- **Se piensa primero en el teléfono.** La letra tiene un mínimo y lo que se toca responde en una zona amplia (ver «Tamaños de letra y zonas que se tocan»).

## Comprobar que no se rompió nada

```
npm run comprobar
```

Corre siete comprobaciones seguidas y al final dice cuáles pasaron. Si una falla, muestra lo que dijo.

| Paso | Qué mira | Para correrlo solo |
|---|---|---|
| Linter | Nombres mal escritos, cosas que se importan y no se usan, claves repetidas en una lista | `npm run lint` |
| Campaña | Datos y textos de la aventura, una partida automática, reglas y guardado | `npm run revisar` |
| Acertijos | Datos, textos y zonas del capítulo, los cruces de las cuerdas, que las estrellas del mapa sean las del cielo, las reglas, todas las partidas posibles (que ninguna se quede sin final y que nunca se lleve más de lo que cabe), todas las combinaciones del candado, que siempre se pueda pedir una pista de algo que se pueda intentar, que el comienzo y el final nombren cosas que existen, y el guardado | `node herramientas/revisar_acertijos.mjs` |
| Textos | Que cada clave pedida con `t()` exista, que no sobren claves y que a ningún texto le falte un idioma | `node herramientas/revisar_textos.mjs` |
| Minijuegos y sonido | Que las imágenes y los sonidos existan, que los datos cuadren (también lo que se lee en el menú), que de cada juego se vuelva al menú donde está y que las reglas del jardín y de la pesca funcionen | `node herramientas/revisar_minijuegos.mjs` |
| Documentación | Que `docs/` esté al día con el código | `npm run docs -- --comprobar` |
| Compilación | Que el juego compile: archivos y nombres importados que existen | `npm run build` |

Lo que no comprueba es cómo se ve y se siente el juego: para eso hay que abrirlo y jugar.

- Al agregar una regla al jardín o a la pesca (`reglas.js`), agregar su prueba en `herramientas/revisar_minijuegos.mjs` (grupos 4 y 5).
- Las pruebas de la pesca incluyen un «jugador de prueba» que sigue al pez con la red: si al ajustar un pez queda casi imposible de pescar, avisa.
- `npm run lint -- --fix` corrige solo lo que se puede corregir sin riesgo.

## Tamaños de letra y zonas que se tocan

En un teléfono el juego se ve a unos dos tercios de su tamaño: los 540 de ancho caben en unos 360 puntos. Por eso hay un mínimo, en `src/comun/config.js`:

| Nombre | Tamaño | Para qué |
|---|---|---|
| `LETRA.chica` | 22 | Lo más pequeño que se permite: rótulos, etiquetas y datos secundarios |
| `LETRA.normal` | 25 | Lo que se lee de corrido: diálogos, reglas y carteles |
| `LETRA.grande` | 30 | Subtítulos y avisos importantes |
| `LETRA.titulo` | 38 | Títulos de carteles y pantallas |
| `LETRA.desarrollo` | 18 | Solo las ayudas de quien desarrolla; quien juega no la ve |

- **Un texto nuevo** se escribe con `estiloTexto(LETRA.normal)` (o el nombre que toque), no con un número. `npm run comprobar` falla si aparece una letra de menos de 22.
- **Los textos se escriben de corrido**, sin saltos de línea a mano: quien los dibuja parte los renglones (`wordWrap`). Así no hay que medir cada idioma.
- **Algo que se toca** (un rótulo, un botoncito) se hace con `crearRotuloTocable` o con `hacerTocable`, de `src/comun/interfaz.js`. Responden al dedo en una zona de al menos `TOQUE_MINIMO` (68) aunque su dibujo sea más pequeño. Con `hacia: 'abajo'` (o `'arriba'`…) la zona crece solo hacia ese lado, para no pisar a un vecino.
- **Si un texto no cabe en su sitio**, antes de achicar la letra conviene darle más sitio o dejar que ocupe otro renglón. Los botones y las listas encogen el texto lo justo cuando una traducción sale más larga.

Quedan fuera, por ahora, los marcadores de dentro del jardín y de la pesca: siguen con su letra pequeña y el revisor los tiene anotados como pendientes.

## Ajustar la dificultad

| Juego | Archivo | Qué mover |
|---|---|---|
| Gatos | `src/juegos/gatos/rondas.js` | `asomado` (cuánto se quedan), `aLaVez`, `meta`, `fallos` |
| Cosecha y poción | `src/juegos/cosecha/NivelCosecha.js`, `NivelPocion.js` | `meta` y las listas de lo que cae |
| Jardín | `src/juegos/jardin/plantas.js`, `postales.js` | `segundos` de cada planta, costo de las postales |
| Pesca | `src/juegos/pesca/peces.js` | `red` (más chica, más difícil), `rapidez`, `fuerza` |

## Agregar un pez

1. En `src/juegos/pesca/peces.js`, copiar una línea de `PECES` y cambiar `clave`, `nombre`, `zona` y sus números.
2. Si no tiene `calcomania`, se dibuja solo con `color` y `forma` (`normal`, `larga`, `alta`, `redonda`). Si hay un dibujo propio con la clave `pez-<clave>` en `src/comun/arte.js`, se usa ese.
3. La libreta y el contador se actualizan solos.

## Agregar una planta al jardín

1. Si hace falta un recorte nuevo, agregarlo en `src/comun/listaCalcomanias.js` (centro y radios sobre la ilustración).
2. En `src/juegos/jardin/plantas.js`, agregar la planta con su `calcomania`, `segundos`, `cuando` y `valor`.
3. La barra de semillas tiene espacio para cinco; con una sexta hay que reducir el ancho de los botones en `Jardin.js` (`crearSemillas`).

## Agregar un nivel al minijuego de los gatos

1. **Quitar los gatos pintados.** En `herramientas/imagenes/preparar_escenarios.py`, agregar la ilustración a `ESCENARIOS` con sus parches (`difuminar` para dibujos suaves, `copiar` o `color` para los de trazo marcado). Correr el script y mirar el resultado en `public/derivados/escenarios/`.
2. **Cargarla.** Agregar el día a la lista `ESCENARIOS` de `src/juegos/gatos/piezas.js`.
3. **Escondites.** En `src/juegos/gatos/escondites.js`, agregar seis escondites para ese día. Abrir el juego con `?debug` para ver las ventanas y ajustarlas.
4. **Ronda.** En `src/juegos/gatos/rondas.js`, agregar la ronda con su `escenario` y `lugar`.
5. **Opción de vida** (opcional): ver la receta siguiente.

## Darle brazo animado a una protagonista

1. Medir sobre la ilustración el hombro, el codo (si el brazo está doblado) y la punta de la mano.
2. Agregar la ficha en `herramientas/imagenes/preparar_brazos.py`: huesos, contorno o anchos, la `tapa` (manga) si la hay, el objeto que ofrece y los parches para quitar el brazo del fondo.
3. Regenerar ese día: `python herramientas/imagenes/regenerar.py dia-NN`.
4. En `src/juegos/gatos/esqueletos.js`, agregar el esqueleto: `hombro`, largos (el script los imprime), `lado` del codo, el `objeto` y las poses.
5. Agregar las piezas nuevas a `PIEZAS` en `src/juegos/gatos/piezas.js`.
6. Comprobar que en reposo el brazo coincide con el dibujo original: `python herramientas/imagenes/ver_recortes.py dia-NN` (ver «Revisar un recorte»). Después, en el juego, con `?debug` y el ayudante de pruebas.

Para regenerar las imágenes derivadas (todas, o solo las de unos días):

```
python herramientas/imagenes/regenerar.py
python herramientas/imagenes/regenerar.py dia-11
```

Corre los scripts en el orden correcto (gatos, brazos, cuerpo). Necesitan Python con `opencv-python` y `numpy`.

## Revisar un recorte

```
python herramientas/imagenes/ver_recortes.py dia-11
```

Guarda en `temp/recortes/dia-11.png` cuatro vistas ampliadas y con cuadrícula de la misma zona: el dibujo original, el fondo, el fondo con el brazo y la manga puestos en su sitio, y esto último con las diferencias en rojo. Además escribe dos números:

- **piezas**: cuánto se diferencian del original el brazo y la manga ya colocados. Si sale alto, la pieza quedó corrida o deformada.
- **borde**: cuánto se diferencia lo que las rodea. Si sale alto, quedó un resto del brazo o se borró de más.

Por encima de 12 avisa con «REVISAR». En el baño y el molino «borde» sale alto sin ser un fallo, porque la burbuja, el rehilete y el cuerpo los dibuja el juego aparte. Los números de la cuadrícula son píxeles de la ilustración: sirven para medir huesos, contornos y parches.

## Revisar las poses de un brazo

Cuando un brazo se mueve raro, antes de tocar nada conviene mirar tres cosas:

1. **Los números de cada pose:**

   ```
   node herramientas/revisar_poses.mjs dia-06
   ```

   Dice cuánto se dobla el codo en cada pose (180° = estirado) y cuánto giran en total el hombro y el codo. Avisa si el codo queda muy cerrado (menos de 45°), si el brazo queda estirado al límite o si una articulación casi no se mueve: en ese caso el brazo gira como una bisagra. Un aviso no siempre es un error (en el baño el codo descansa a propósito en la tina).
2. **Las poses quietas:** en el laboratorio, `laboratorio.mostrar('poses')` dibuja cada pose con sus huesos encima. Con una lista muestra solo esas, más grandes: `laboratorio.mostrar('poses', ['ofrecer'])`.
3. **El camino:** `laboratorio.grabar()` y luego `laboratorio.mostrar('trazo')`. Si solo se ve la línea roja de la mano, el codo y el hombro no se están moviendo. Para ver un tramo en grande: `laboratorio.mostrar('tira', 4, { desde: 0.5, hasta: 1.9 })`.

**Ofrecer hacia el frente (escorzo).** Un brazo que apunta hacia quien mira se ve corto. En `esqueletos.js` una pose puede traer `escorzo: { antebrazo: 0.08 }` (qué parte del largo se ve de cada hueso; cerca de 0, casi solo la mano). `largoMano` dice cuánto del final es la mano, que no se acorta. Así ofrece la ciruela la protagonista del nivel 3: el codo no se mueve y la mano queda delante de él, sin cruzar al otro lado.

Lo aprendido con las ciruelas: si el antebrazo es más largo que el brazo, llevar la mano cerca del hombro obliga a plegar el codo del todo; es mejor una pose en que el hombro también se abra. Y si el brazo se aparta mucho de la manga, la manga tiene que girar con él (`pivote` y `sigue` en `esqueletos.js`).

## Probar rápido desde la consola (ayudante de pruebas)

En local (`npm run dev`) o con `?debug`, la consola del navegador tiene `window.pruebas` (`src/comun/pruebas.js`):

| Atajo | Qué hace |
|---|---|
| `await pruebas.nivel(4)` | abre el nivel 4 de los gatos, espera a que empiece y deja puesto «sin perder» |
| `pruebas.ofrecer()` | la protagonista ofrece la vida ahora |
| `pruebas.pose('ofrecer')` | lleva la mano a una pose de `esqueletos.js` |
| `pruebas.acercar(390, 430, 3)` / `pruebas.alejar()` | amplía la vista alrededor de un punto del juego |
| `pruebas.congelar()` / `pruebas.seguir()` | detiene y reanuda la escena |
| `await pruebas.esperar(900)` | deja pasar 900 milisegundos |
| `pruebas.estado()` | resumen: nivel, vidas, dónde están el codo y la mano |
| `pruebas.abrir('Jardin')` | abre cualquier escena por su clave |
| `pruebas.sonido()` | qué está encendido, qué música suena y por qué segundo va |
| `pruebas.reiniciarCapitulo()` | borra lo hecho en el capítulo de los acertijos y lo abre desde el principio, con su comienzo |
| `pruebas.casiTerminado('vela')` | deja hecho todo el capítulo menos lo que cumple esa meta (`'amarra'`, `'vela'` o `'rumbo'`), en el lugar y a la hora en que se hace: queda a un toque del final (con la vela, a dos) |
| `pruebas.acertijos()` | con los acertijos abiertos: el modo de la pantalla, el estado de la partida (con cuántas pistas se han pedido de cada acertijo y si ya se contó el comienzo), qué paso del final toca, lo que se lleva, el objeto seleccionado, las páginas del cuaderno, las metas listas y, si está abierto, lo que enseña el candado |
| `pruebas.momento('noche')` | hace de noche en los acertijos sin ir a la hamaca; con `'dia'`, vuelve el día |
| `pruebas.lugar('cubierta')` | lleva a un lugar de los acertijos sin recorrer los demás |
| `pruebas.objeto('espejo')` | da un objeto de los acertijos sin ir a buscarlo |
| `pruebas.accion('abrir-baul')` | deja hecha una acción de los acertijos, por su clave; con `'mirar-banderines'` o `'ver-tinta'`, dibuja su página en el cuaderno |

Para agregar un atajo, sumarlo al objeto de `instalarPruebas` con un comentario de una línea. En el juego publicado no existe.

## Ajustar una animación del brazo (laboratorio)

El movimiento no se puede juzgar con una captura fija. Para verlo y medirlo, enciende «Laboratorio del brazo» en el engranaje ⚙ de la portada de «¿Dónde están los gatos?» y pulsa Empezar. También sirve la dirección:

```
http://localhost:5173/?laboratorio&nivel=NivelAtrapaGatos
```

Aparece un panel con deslizadores (ritmo, retrasos, firmeza, freno, vaivén…) y botones:

- **Repetir** y **Repetir aceptando**: vuelven a correr la secuencia en tiempo real.
- **Trazo**: el camino de la mano, el codo y el hombro, con un punto por cuadro. Puntos juntos es lento; separados, rápido.
- **Curvas**: velocidad y ángulos en el tiempo. Un alcance natural se ve como una sola joroba suave.
- **Tira**: la secuencia en cuadros fijos, para revisar cada pose.
- **Copiar ajustes**: deja los valores listos para pegarlos en `AJUSTES`, al inicio de `src/juegos/gatos/Brazo.js`.

Las grabaciones usan tiempo simulado, así que dan lo mismo cada vez, sin importar la velocidad del equipo. Desde la consola, `laboratorio.resumen()` da los números de cada tramo (duración, velocidad máxima, rebote, quién arranca primero).

Lo que se ajusta en cada sitio:

| Qué | Dónde |
|---|---|
| El carácter general del movimiento | `AJUSTES` en `Brazo.js` |
| Cuánto tarda en llegar a una pose y cuánto espera ahí | `dura` y `pausa` de la pose, en `esqueletos.js` |
| Dónde queda la mano y cómo gira | `x`, `y` y `giroMano` de la pose |

## Cerrar una versión nueva

1. Poner una etiqueta de git en el commit (`git tag v6`) y subirla.
2. En `src/menu/historial.js`: subir `VERSION_ACTUAL`, agregar la entrada a `BITACORA` y, si algún juego cambió mucho, agregar la versión anterior a su `HISTORIA` y a `VERSIONES_PUBLICADAS`.
3. `npm run publicar`.

## Poner en el juego un dibujo nuevo de mayedecolores

El arte que ella dibuja para el juego va en `public/arte/` y se declara en `src/comun/arte.js`. Los pasos, los nombres de archivo y lo que está pedido están en [arte.md](arte.md), en «Cómo entra al juego un dibujo nuevo».

## Agregar un sonido

Todo el sonido pasa por `src/comun/sonido.js`. La lista de sonidos es `src/comun/sonidos.js` y los archivos van en `public/sonido/`. Qué sonidos hacen falta y cómo se entregan está en [sonido.md](sonido.md).

1. **Los archivos.** Dos por sonido, con el nombre de su clave, en minúsculas y con guiones: `efecto-acierto.ogg` y `efecto-acierto.m4a`. Se copian a `public/sonido/`. Los WAV originales no van en el proyecto.
2. **El renglón**, en `src/comun/sonidos.js`:

   ```js
   { clave: 'efecto-acierto', tipo: 'efecto', archivos: ['efecto-acierto.ogg', 'efecto-acierto.m4a'], volumen: 0.6 },
   ```

   `tipo` es `'musica'` o `'efecto'`, y `volumen` va de 0 a 1. Una música que se toca una sola vez (un cierre) lleva además `bucle: false`.
3. **La llamada**, si el juego todavía no pide ese sonido. Las dos funciones se importan de `src/comun/sonido.js`:
   - Un efecto: `sonar('efecto-acierto')`, en el momento en que pasa.
   - Una música: `ponerMusica('musica-menu')`, en el `create` de la escena donde suena. Si ya es la que suena, no se corta; si suena otra, funde de una a la otra.
4. **Oírlo.** Con `npm run dev`, jugar hasta donde suena y ajustar `volumen` de oído. `pruebas.sonido()`, en la consola, dice qué música suena. Al final, `npm run comprobar`.

Si el renglón ya existía, no se añade otro: se cambian sus `archivos`.

- **Con la lista vacía (`archivos: []`)**, el juego ya llama a ese sonido pero todavía no existe: no suena. Así está hoy `musica-menu`.
- **Con `temporal: true`**, suena un sonido de prueba. Al llegar el de verdad se ponen sus dos archivos, se quita `temporal: true`, se borra el archivo `temporal-…` y se anota en la tabla «Lo temporal» de [sonido.md](sonido.md).

Para saber:

- Los efectos se cargan al arrancar el juego; cada música se descarga cuando se pide y se suelta cuando deja de sonar.
- El navegador no deja sonar nada hasta el primer toque. Si una música se pide antes, empieza con ese toque.
- La música y los efectos se encienden y se apagan por separado en «Opciones».
- Un sonido de prueba puede ser un solo archivo, también WAV, y se llama `temporal-<clave>`. Los cuatro de hoy los hace `node herramientas/sonido_de_prueba.mjs`.
- `npm run comprobar` falla si a un sonido le falta un archivo o uno de los dos formatos, si el nombre no coincide con la clave, si en `public/sonido/` hay un archivo que la lista no nombra, si el código pide un sonido que no está en la lista o si todo el sonido pasa de 8 MB.

## Usar una imagen generada con IA

El juego puede usar imágenes que no son de mayedecolores para lo que no exista en sus dibujos, pero quedan separadas y los créditos lo dicen. Van en `public/generadas/` y se declaran en `src/comun/generadas.js`, donde están las claves que el juego reconoce. Cada línea dice en qué juego se usa (`juego: 'pesca'`) y ese juego lo avisa en pantalla: el álbum del jardín, la libreta de la pesca y la pausa de los acertijos ya saben hacerlo. En los acertijos, además, hay que escribirla en el dibujo donde va: ver «Poner una imagen en un dibujo de los acertijos». Si la imagen es un temporal mientras llega un dibujo de ella, se anota además en [arte.md](arte.md).

## Agregar una ayuda al modo desarrollador

El engranaje ⚙ de la portada de cada minijuego abre el modo desarrollador.

1. En `src/menu/minijuegos.js`, agregar a `desarrollo.interruptores` del minijuego un par `['clave', 'Texto que se lee']`.
2. En el código del juego, preguntar con `activa('clave')` (de `src/comun/desarrollo.js`) y hacer lo que corresponda.

Los interruptores se apagan al cerrar la pestaña. La misma clave funciona en la dirección: `?clave`.

## Cambiar las reglas de un minijuego

Los pasos que muestra el botón «Reglas» (y el «?» o la pausa dentro del juego) están en `reglas.pasos` de cada uno, en `src/menu/minijuegos.js`. Ahí están también los de la primera aventura (`CAMPANA`) y los de la aventura de acertijos (`AVENTURA_DE_ACERTIJOS`). Cada paso es `[icono, texto]`, y el texto va en los dos idiomas: `{ es: '…', en: '…' }`.

El texto se escribe de corrido. El cartel parte los renglones, elige la letra más grande con la que todo quepa en la pantalla y se acomoda solo: ya no lleva medidas por juego.

## Cambiar lo que se ve en el menú

El menú principal tiene dos tarjetas: la aventura de acertijos («El mapa de la capitana») y «Minijuegos», que abre una lista con la campaña («La primera aventura») y los cuatro minijuegos. Cada tarjeta de un juego abre su portada.

Todo lo que se lee de un juego en su tarjeta y en su portada está en `src/menu/minijuegos.js`, con cada campo explicado al principio. Hay tres sitios:

- `AVENTURA_DE_ACERTIJOS`: la primera tarjeta del menú principal.
- `CAMPANA`: la primera de la lista. Va aparte porque no es un minijuego.
- `MINIJUEGOS`: los demás de la lista, en ese orden.

1. **Cambiar un título, una descripción o una miniatura:** se cambia ahí. En la lista, la descripción ocupa dos renglones como mucho (80 letras). La de la aventura de acertijos puede ser un poco más larga (110: con tres renglones pisaría el título en su portada) y lleva el nombre del capítulo, igual que en sus datos.
2. **Agregar un minijuego:** se copia uno de `MINIJUEGOS`, con una `clave` nueva (la de su escena, que además se registra en `src/main.js`), unos `numeros` que no use nadie y su propia `llave` de las reglas. En la lista ya no cabe una sexta tarjeta: antes hay que hacerle sitio en `src/menu/ListaMinijuegos.js` (`TARJETA`).
3. **La estrella de completado** sale de los `numeros` ya guardados, que se apuntan con `marcarCompletado`. Un juego que lo sepa por su propia partida lleva, en vez de `numeros`, una función `completado`: el ejemplo es la aventura de acertijos.
4. **A dónde se vuelve al salir** lo dice `menuDe`, según en qué lista esté el juego: no hay que escribirlo en cada escena.
5. **Lo que borra el engranaje** son las llaves de `desarrollo.guardado`. Si el juego recuerda su partida también en la memoria, lleva además `alBorrar`, una función que la olvida.
6. **Comprobarlo:** `npm run comprobar` avisa si falta un idioma, una imagen, la escena en `src/main.js` o de dónde sale la estrella, y si dos juegos comparten clave, número o llave. Del tamaño solo cuenta: cuántas letras tiene cada descripción y cada paso de las reglas, cuántos pasos hay y cuántos juegos hay en la lista. No mide los títulos, ni cómo se parte cada texto en renglones: hay que mirarlos en los dos idiomas.

Después de publicar no se cambian ni las claves, ni los `numeros`, ni las llaves: están en lo guardado de quien juega. El título y la descripción, sí.

## Dar cuerpo articulado a una protagonista (agacharse, inclinarse)

Normalmente solo el brazo es una pieza suelta; el cuerpo está pintado en el fondo. En el nivel del molino (día 13) la protagonista es una marioneta completa: tronco, cadera, dos piernas y el brazo que cuelga, todo recortado de su ilustración.

1. **Recortes.** En `herramientas/imagenes/preparar_cuerpos.py`, agregar una ficha: silueta aproximada, altura de la cintura, huesos de cada pierna (cadera, rodilla, planta del pie) y cómo rellenar el fondo detrás de ella. Ejecutar, en este orden:
   ```
   python herramientas/imagenes/preparar_escenarios.py
   python herramientas/imagenes/preparar_brazos.py
   python herramientas/imagenes/preparar_cuerpos.py
   ```
   El último imprime dónde va cada pieza y el largo de las piernas.
2. **Datos.** Copiar esos números a `src/juegos/gatos/cuerpos.js` y declarar las piezas en `piezas.js`.
3. **Posturas.** Cada postura son tres números: `baja` (cuánto baja la cadera), `avanza` y `inclina` (grados del tronco). Los pies no se mueven: las rodillas se doblan solas.
4. **Comprobar de pie.** Con la postura `de-pie` debe verse igual que el dibujo original.

Para que recoja algo del suelo, la pose `recoger` del brazo (en `esqueletos.js`) dice a dónde lleva la mano, y `siNoLoToman: 'volar'` activa la secuencia (está en `OpcionDeVida.js`).

## Que el cuerpo acompañe un gesto (inclinarse, ladear la cabeza)

Un brazo que se mueve pegado a un cuerpo inmóvil se ve como un títere. En las ciruelas (nivel 3) el cuerpo acompaña: se inclina un poco hacia lo que ofrece y ladea la cabeza. La idea es mover **poco** (3° a 5°) y **desfasado**: primero la cabeza, luego el tronco, y el brazo encima.

1. **Piezas.** En `herramientas/imagenes/preparar_cuerpos.py`, una ficha en `MEDIOS_CUERPOS`: la caja de la cabeza, el contorno de la blusa, los hombros que tapa el pelo, el otro brazo y lo que va por delante sin moverse (la canasta). El script recorta las piezas y deja cielo detrás.
2. **Datos.** En `src/juegos/gatos/cuerpos.js`: la cintura (donde gira el tronco), el cuello (donde gira la cabeza) y dónde va cada pieza. Esos números los imprime el script; si cambian y no se copian, el visor lo delata.
3. **Reposo.** `python herramientas/imagenes/ver_recortes.py dia-06` coloca también las piezas del cuerpo: debe decir «bien».
4. **Posturas.** En `cuerpos.js`, cada postura dice cuánto `inclina` el tronco y cuánto `ladea` la cabeza, y en `espera` quién arranca después. `acompana` dice qué postura toma el cuerpo con cada pose del brazo; si hay una postura `impulso`, se hace justo antes de ofrecer (la anticipación).
5. **Mirar.** En el laboratorio, `laboratorio.mostrar('poses')` ya coloca el cuerpo en cada pose, y la tira muestra la secuencia.

Qué no mover: lo que sirve de escondite a un gato (la canasta) y lo que toca el suelo. Declarar las piezas nuevas en `src/juegos/gatos/piezas.js`.

## Agregar o cambiar un texto (español e inglés)

Todo lo que lee quien juega va en los dos idiomas y se pide con `t()` de `src/comun/idioma.js`.

- **Si el texto pertenece a un dato** (el nombre de un pez, un diálogo, un paso de las reglas): se escribe junto al dato como `{ es: 'Ciruela', en: 'Plum' }` y se pinta con `t(dato.nombre)`.
- **Si es un texto de la pantalla** (un botón, un aviso): se añade al archivo de esa parte del juego en `src/comun/textos/` con una clave, por ejemplo `'pesca.aviso': { es: '…', en: '…' }`, y se pinta con `t('pesca.aviso')`.
- **Si lleva un número o un nombre dentro**, se deja un hueco: `'Encargos {hechos}/{total}'` y `t('aventura.encargos.boton', { hechos: 1, total: 3 })`. Nunca se pegan trozos de frases: cada idioma ordena las palabras a su manera.
- `t()` se llama al dibujar (dentro de `create` o de una función que pinta), no en una constante al principio del archivo: así el texto cambia con el idioma.

`npm run comprobar` avisa si a algún texto le falta un idioma, si se pide una clave que no existe o si en el catálogo sobra alguna.

## Agregar un lugar, un objeto o un encargo a la campaña

La campaña (`src/juegos/aventura/`), que en el juego se llama «La primera aventura», se arma con datos; la escena no se toca.

1. **Un lugar:** una entrada nueva en `lugares.js` con su `clave`, su `nombre`, el `fondo` (la clave de la ilustración) y sus `zonas`. Para llegar a él, añadir una `salida` en un lugar vecino y otra de vuelta.
2. **Una zona:** dentro del lugar, con su `forma` (`elipse: [x, y, radioX, radioY]`, en píxeles del juego). Abrir el juego con `?debug` dibuja las zonas y escribe en la consola la coordenada de cada toque, para medirlas. Una zona puede dar un objeto (`da`), hablar (`mirar`) o ser de un gato (`personaje`). El objeto de `da` solo se recoge cuando algún encargo ya pedido lo necesita; mientras tanto, la zona muestra su `mirar`.
   - **Que el objeto se gane en un minijuego:** en vez de `da`, la zona lleva `juego: { escena: 'NivelCosecha', da: 'canasta' }`. Al tocarla se pregunta si se quiere jugar; al ganar (o al perder dos veces) se vuelve con el objeto. Solo sirven los minijuegos que terminan en la pantalla de fin de nivel.
   - **Que solo exista de día o de noche:** `requiere: { momento: 'noche' }`. Para algo que cambia con el momento se ponen dos zonas con la misma `forma`, una para cada uno (ver las moras).
   - **Que cambie el momento:** `cambia: 'noche'` (o `'dia'`) y, si se quiere contar algo, `alCambiar`. Así funcionan el sol y la luna de «El cielo», que además usa `fondo: { dia, noche }`.
3. **Un objeto:** una entrada en `objetos.js` con su `nombre`, `uno` («una ciruela») e `icono` (una calcomanía de `src/comun/listaCalcomanias.js`).
4. **Un encargo:** una entrada en `encargos.js`: en qué `lugar` y `zona` se pide, qué objetos `pide`, qué `premio` da (un objeto, o `null`), qué `requiere` para aparecer (por ejemplo `{ cumplidos: ['antojo-de-ciruela'] }`, para encadenarlo con otro; también admite `momento`), y los diálogos `pedir`, `recordar`, `gracias` y `despues`. Cada línea es `{ quien: 'lois', es: '…', en: '…' }`; sin `quien` es narración. Máximo 110 letras por línea.
5. Correr `npm run revisar`: comprueba que todo exista, que no falte ningún idioma y juega la partida sola para ver que se puede terminar. Con `node herramientas/revisar_aventura.mjs --guion en` se imprimen los diálogos de corrido para corregirlos.

En el inventario caben cuatro objetos (`CABEN`, en `reglas.js`): al encadenar encargos conviene que no se puedan llevar más a la vez. El revisor avisa si su partida se pasa.

Las claves de lugares, zonas, objetos y encargos quedan guardadas en el progreso de quien juega: después de publicar, no se renombran.

## Agregar una zona a un capítulo de acertijos

La aventura de acertijos (`src/juegos/acertijos/`) se arma con datos, igual que la campaña. Es la primera tarjeta del menú; para ir directo, `http://localhost:5173/?nivel=Acertijos`. El plan está en [motor-de-acertijos.md](motor-de-acertijos.md).

1. **Medirla.** Abrir el juego con `?nivel=Acertijos&debug`: se ven los contornos de las zonas, y cada toque escribe en la consola su coordenada **sobre el dibujo**, que es la que va en los datos.
2. **Escribirla** en las `zonas` de su lugar, en `capitulos/capitulo-1.js`. Cada campo está explicado al principio de ese archivo.
   - Algo que solo se mira:

     ```js
     { clave: 'vela', forma: { elipse: [270, 196, 150, 62] }, mirar: [{ es: '…', en: '…' }] },
     ```

   - Elegir una entre varias: un grupo con `elegir: true` y sus `opciones`. Una lleva `buena: true`; cada una de las demás, lo que `responde`. `alAcertar` es la acción que queda hecha. El ejemplo es `postes`, en el muelle.
   - Algo que se puede hacer las veces que se quiera: un `interruptor`, en vez de `mirar`. Por ahora solo cambia la hora:

     ```js
     { clave: 'hamaca', forma: { puntos: [ … ] }, interruptor: { cambia: 'momento', dice: [{ quien: 'lestat', es: '…', en: '…' }] } },
     ```

3. **Si es para una meta,** la meta lleva en `listaCon` la clave de esa acción. Esa acción tiene que ser la de algún acertijo, para poder pedir una pista (ver «Agregar un acertijo con sus pistas»). Si va antes de otra cosa, esa otra la pide con `requiere: { hecho: [ … ] }`. Y si de verdad se puede terminar sin hacerla, la acción lleva `opcional: true`: sin esa marca, el revisor avisa de que no hace falta.
4. **Dibujarla.** Se añaden sus piezas al boceto del lugar, en `capitulos/capitulo-1-bocetos.js`: formas o una imagen (ver la receta siguiente).
5. **Comprobarla:** `node herramientas/revisar_acertijos.mjs` avisa si falta un campo o un idioma, si la zona es pequeña para el dedo, si se sale del dibujo o si la tapa otra zona, un letrero, la bandeja, la pausa o los botones del cuaderno y de las pistas. También prueba todas las partidas posibles y, si alguna se queda sin final, muestra el camino que lleva a ella. Para volver a empezar el capítulo: `pruebas.reiniciarCapitulo()` en la consola.

Después de publicar el capítulo, las claves de sus lugares, zonas y acciones no se renombran: quedan guardadas en la partida de quien juega.

## Poner una imagen en un dibujo de los acertijos

Un dibujo de los acertijos es una lista de piezas, y una pieza puede ser una imagen. Las zonas y los datos del acertijo no se tocan.

1. **El archivo,** un PNG con fondo transparente, recortado casi sin márgenes y de unas dos veces lo que mide su hueco, porque el juego se pinta al doble. El de una imagen con IA va en `public/generadas/`, y su nombre empieza por el capítulo: `cap1-barco.png`. El de un dibujo de mayedecolores va en `public/arte/`.
   - Un fondo con IA que llena todo el lugar va en `.jpg`, que pesa mucho menos: `cap1-fondo-muelle.jpg`.
   - Para sacar varios objetos con IA de una vez, se pide una lámina con todos separados sobre un verde liso, y `python herramientas/imagenes/recortar_lamina.py` guarda cada uno suelto. Cómo se usa está al principio de ese archivo. Los recortes salen al tamaño que tienen en la lámina: después hay que llevar cada uno, con cualquier editor de imágenes, al doble de su caja. Los puntos de aire que deja alrededor no estorban, porque la caja es el hueco y se ajusta mirando.
2. **Su línea,** en `src/comun/generadas.js` (o en `src/comun/arte.js`), siempre con `juego: 'acertijos'`. Así se baja al entrar en la aventura y no al arrancar el juego:

   ```js
   { clave: 'cap1-barco', archivo: 'cap1-barco.png', juego: 'acertijos' },
   ```

3. **Su pieza,** en la lista del dibujo (`capitulos/capitulo-1-bocetos.js`), en el lugar de las formas a las que reemplaza:

   ```js
   { imagen: 'cap1-barco', caja: [18, 66, 208, 174], ancla: 'abajo' },
   ```

   - `caja` es el hueco donde va: `[x, y, ancho, alto]`. La imagen entra entera y no se deforma. Si sobra sitio a lo ancho, queda centrada; si sobra a lo alto, `ancla` dice a qué lado se pega: `'abajo'`, `'arriba'` o `'centro'`, que es lo que pasa si no se escribe.
   - Admite `requiere` (para que salga solo de noche, o antes o después de hacer algo), `brilla` y `clave`, como las demás piezas. No lleva colores ni otra forma.
   - El orden de la lista es el orden en que se pinta. Lo que es la clave de un acertijo (los banderines, las estrellas, la argolla) va después de las imágenes, para que ninguna lo tape. Las cuerdas se pintan siempre encima de todas las `piezas`. El cielo y el mar de noche van justo después del fondo.
   - Si la imagen es el piso donde se pintan las cuerdas, `suelo` tiene que ser su color medio: con él se separan en cada cruce.
4. **Ver si cae donde se toca:** con `?nivel=Acertijos&debug` se ven los contornos de las zonas encima del dibujo.
5. **Comprobarla:** `npm run comprobar` avisa si falta el archivo, si la imagen no está en ninguna de las dos listas, si le falta `juego: 'acertijos'`, si la pieza está mal escrita o cae fuera del dibujo, si tapa el centro de una clave o una cuerda, si un JPG no es un fondo o si una imagen de los acertijos no se usa en ningún dibujo. Cómo se ve, y que no tape otra cosa, hay que mirarlo jugando, de día y de noche.

Una ilustración completa se pone igual: una sola pieza que ocupa todo el dibujo (`caja: [0, 0, 540, 675]`), y lo que aparece o cambia, en otras piezas con `requiere`. Si un archivo no baja, su pieza no se pinta y el juego sigue.

## Agregar un objeto a un capítulo de acertijos

Un objeto se recoge en un sitio y sale en la bandeja. Al tocarlo ahí pasa una de estas dos cosas, nunca las dos:

- **Se selecciona,** si sirve para usarlo en algún sitio: después se toca dónde. El ejemplo es el espejo, y es lo que explica esta receta.
- **Se abre,** si lo que tiene de interesante es él mismo: algo que se lee o se mira de cerca. El ejemplo es el mapa. Lleva `vista` en vez de `siNoSirve` (ver la receta siguiente).

Todo va en `capitulos/capitulo-1.js`, menos el dibujo.

1. **El objeto,** en la lista `objetos`:

   ```js
   { clave: 'espejo', nombre: { es: 'el espejo', en: 'the mirror' }, icono: 'objeto-espejo', siNoSirve: [{ es: '…', en: '…' }] },
   ```

   El `nombre` va con su artículo y en minúscula, porque se lee en «Usando el espejo». `siNoSirve` es lo que se dice al usarlo donde no hace nada: con `requiere: { lugar: 'muelle' }` o `{ momento: 'noche' }` cambia según dónde y cuándo.
2. **Dónde se recoge:** una zona con una acción que lo `da`. Con `requiere`, la zona desaparece al recogerlo:

   ```js
   { clave: 'espejo', forma: { … }, requiere: { sinHacer: ['recoger-espejo'] },
     acciones: [{ clave: 'recoger-espejo', da: 'espejo', dice: [{ es: '…', en: '…' }] }] },
   ```

3. **Para qué sirve:** `requiere: { usando: 'espejo' }` en un grupo «elegir una», en una zona o en una de sus `acciones`. Si basta con llevarlo encima, sin seleccionarlo, es `tiene` en vez de `usando`.
   - Solo cuentan las acciones: un interruptor o una zona que solo se mira pueden llevar ese `requiere`, pero no son «pedir» el objeto. Si nada más lo pide, no llega a la bandeja, y el revisor lo dice.
4. **Sus dibujos:** el icono, un boceto con el nombre de `icono`, que cabe en un cuadro de 40 × 40; y sus piezas en el boceto del lugar, con el mismo `requiere` que la zona.
5. **Comprobarlo:** `node herramientas/revisar_acertijos.mjs` avisa si nadie lo da, si no sirve para nada, si se queda en la bandeja para siempre, si se pueden llevar más de cuatro a la vez o si en algún sitio no dice nada. Para tenerlo sin ir a buscarlo: `pruebas.objeto('espejo')` en la consola.

No hay que escribir cuándo se va: sale solo de la bandeja cuando ya no queda ninguna acción que lo pida. Si tiene que quedarse siempre, como el mapa, lleva `seQueda: true`. Después de publicar, su clave no se renombra.

## Que un objeto se mire de cerca

Al tocarlo en la bandeja se abre en grande, en vez de quedar seleccionado. El ejemplo es el mapa del capítulo 1.

1. **El objeto** lleva `vista`, y no lleva `siNoSirve`. Lo que se hace una sola vez al abrirlo va en `acciones`, como en una zona:

   ```js
   { clave: 'mapa', nombre: { es: 'el mapa', en: 'the map' }, icono: 'objeto-mapa', seQueda: true,
     vista: 'mapa',
     acciones: [{ clave: 'ver-tinta', requiere: { momento: 'noche' }, dibuja: 'estrellas', dice: [{ es: '…', en: '…' }] }] },
   ```

   Si no toca hacer ninguna acción, se abre y no se dice nada. Con `seQueda: true` se puede volver a mirar siempre; sin ella, sale de la bandeja cuando se hayan hecho todas sus acciones.
2. **La vista,** en la lista `vistas`: `{ clave: 'mapa', fondo: 'vista-mapa' }`.
3. **Su dibujo,** un boceto de 500 × 510 (`VISTA.dibujo`, en `letreros.js`). Para que cambie de noche, sus piezas llevan `requiere: { momento: 'noche' }`. Una vista no lleva el velo azul: su noche se pinta entera, también el fondo.
4. **Lo que espera a haberlo visto** lo pide con `requiere: { hecho: ['ver-tinta'] }`. Con `usando` no se puede pedir: no se selecciona nunca, y el revisor avisa.
5. **Comprobarlo:** en la consola, `pruebas.objeto('mapa')` lo da, y `pruebas.momento('noche')` hace de noche.

## Algo que brilla de noche

De noche, todo el dibujo de un lugar se ve a través de un velo azul, que apaga hasta lo que debería brillar. Para que una pieza de un boceto se vea con su color de verdad:

```js
{ puntos: [ … ], color: LUNA, requiere: { momento: 'noche' }, brilla: true },
```

- Se pinta por encima del velo y también por delante de todo lo demás del lugar, gatos incluidos: va donde no haya nada que la tape.
- Vale igual para una pieza con imagen (un farol encendido, por ejemplo).
- Sin fondo oscuro no parece que brille. El cielo y el mar de noche son piezas normales, sin `brilla`, que se pintan encima de los de día.
- El resplandor se hace con dos o tres formas, cada vez más pequeñas y más claras. El ejemplo es `grupoDeEstrellas`, en `capitulo-1-bocetos.js`.

**Para cambiar las estrellas del rumbo** no se tocan los bocetos: están en `FIGURAS`, `EN_EL_CIELO` y `EN_EL_MAPA`, en `capitulo-1.js`, y con esas listas se pintan el cielo, el mapa, el cuaderno y lo que se ve desde el timón, en el final. El revisor avisa si las del mapa no son las del grupo `bueno`, si dos grupos se confunden, si algo tapa una estrella, si están demasiado juntas o si no caben en el papel del mapa o en la hoja del cuaderno (`e`, en `EN_EL_MAPA`, cambia el tamaño en los dos).

## Agregar un candado

Un candado de ruedas se abre con una clave que está a la vista en otro sitio. El ejemplo es el baúl del capítulo 1: las formas pintadas en su tapa dicen qué banderines del muelle mirar, y el dibujo de cada uno es el de su rueda. Todo va en `capitulos/capitulo-1.js`, menos los dibujos.

1. **Los banderines,** en una vista (`vistas`), con la forma y el dibujo de cada uno. No se repite ni una cosa ni la otra. La zona que los enseña lleva `vista`, y una acción que los `dibuja` en el cuaderno (ver la receta siguiente).
2. **El candado,** en una acción de la zona que lo tiene:

   ```js
   { clave: 'abrir-baul', da: 'mapa', dice: [ … ],
     candado: {
       fondo: 'vista-baul',
       tapa: ['triangulo', 'cuadrado', 'golondrina'],
       dibujos: ['dibujo-pez', 'dibujo-huella', 'dibujo-ancla', 'dibujo-concha'],
       solucion: ['dibujo-ancla', 'dibujo-concha', 'dibujo-huella'],
       siFalla: [{ es: '…', en: '…' }],
     } },
   ```

   Hay una rueda por cada forma de la `tapa` (con más de tres no caben). Todas empiezan por el primero de `dibujos`: conviene que ese no esté en la `solucion`, para que haya que girarlas todas.
3. **Sus dibujos,** en `capitulo-1-bocetos.js`: el `fondo`, del tamaño de una vista, y cada uno de los `dibujos`, que cabe en un cuadro de 40 × 40. Tienen que reconocerse sin leer y sin fijarse en el color.
4. **Comprobarlo:** `node herramientas/revisar_acertijos.mjs` prueba todas las combinaciones y avisa si no abre exactamente una, si la `solucion` no es la que sale de los banderines, si en la tapa hay una forma que ninguno tiene o si los banderines no se pueden ver antes de abrirlo. En la consola, `pruebas.acertijos().ruedas` dice qué enseñan las ruedas.

## Agregar una página al cuaderno

Lo que ella mira y es una pista queda dibujado en su cuaderno, que se abre en cualquier lugar.

1. **La página,** en la lista `cuaderno` del capítulo:

   ```js
   { clave: 'banderines', nombre: { es: 'Los banderines del muelle', en: 'The pennants on the dock' }, dibujo: 'cuaderno-banderines' },
   ```

2. **Cuándo se dibuja:** la acción que la consigue lleva `dibuja: 'banderines'`. Si el capítulo se puede terminar sin hacerla, lleva además `opcional: true`.
3. **Para verla de cerca** antes de dibujarla, la zona (o el objeto) lleva `vista: '…'`, con la clave de una de las `vistas` del capítulo. Es aparte: una acción puede dibujar una página sin abrir ninguna vista.
4. **Su dibujo:** un boceto con el nombre de `dibujo`, de 460 × 240 (`HOJA.dibujo`, en `letreros.js`).
5. **Comprobarla:** el revisor avisa si ninguna acción la dibuja o si falta su nombre en algún idioma. Para tenerla sin ir a buscarla: `pruebas.accion('mirar-banderines')` en la consola.

No se guarda nada nuevo: el cuaderno se calcula a partir de lo hecho.

## Agregar un acertijo con sus pistas

Un acertijo se resuelve con lo que ya explican las recetas de arriba: zonas, objetos, un candado… Aquí solo se dice que existe, para que se pueda pedir una pista de él con el botón «?». Va en la lista `acertijos` del capítulo (`capitulos/capitulo-1.js`):

```js
{ clave: 'rumbo', nombre: { es: 'El rumbo', en: 'The course' },
  seResuelveCon: 'fijar-rumbo',
  requiere: { hecho: ['ver-tinta'] },
  pistas: [
    { quien: 'lois', es: '…', en: '…' },
    { quien: 'lois', es: '…', en: '…' },
    { quien: 'lestat', es: '…', en: '…' },
  ] },
```

1. **El nombre** se lee antes de resolverlo: que no descubra nada. El de la tinta de noche es «El mapa». Y corto, de unas 25 letras como mucho, para que quepa en su botón.
2. **`seResuelveCon`** es la clave de la acción que lo da por resuelto. Desde entonces ya no se ofrece. Dos acertijos no pueden compartirla.
3. **`requiere`** dice desde cuándo se ofrece; sin él, desde el principio. Lo normal es pedir la acción del acertijo que va antes. Si se ofrece demasiado pronto, su pista hablaría de algo que todavía no se puede ver; si se ofrece tarde, quien se atasque antes no podría pedirla.
4. **Las pistas** son siempre tres, en orden: la primera dice en qué fijarse, la segunda une las dos cosas y la tercera casi da la respuesta. Lois habla a gritos; Lestat, medio dormido y con puntos suspensivos. Hasta 110 letras cada una. Una pista no lleva `requiere` y se puede pedir a cualquier hora: tiene que ser verdad de día y de noche. Eso no lo mira el revisor: se lee pensando en las dos horas.
5. **Comprobarlo:** `node herramientas/revisar_acertijos.mjs` avisa si no son tres, si falta un idioma, si no caben escritas en la hoja, si el nombre es muy largo, si alguna meta se queda sin acertijo, si en algún momento de la partida no hay ninguno del que pedir una pista o si uno se ofrece antes de que se pueda intentar, o después. En la consola, `pruebas.accion('ver-tinta')` deja hecho lo que va antes, y `pruebas.acertijos().pistas` dice cuántas se han pedido.

En la hoja caben cinco acertijos a la vez. Después de publicar, su clave no se renombra: queda guardada con las pistas pedidas.

## Cambiar el comienzo o el final de un capítulo de acertijos

Los dos son listas de pasos, en `capitulos/capitulo-1.js`, que se cuentan en orden. Para cambiar una frase, basta con cambiarla ahí, en los dos idiomas. Hasta 110 letras cada una; sin `quien`, es narración.

```js
entrada: [
  { senala: 'baul', dice: [{ quien: 'lois', es: '…', en: '…' }] },
  { enciende: ['vela', 'amarra', 'rumbo'], dice: [ … ] },
],

final: [
  { lugar: 'cubierta', momento: 'noche', dice: [{ es: '…', en: '…' }] },
  { lugar: 'cubierta', momento: 'noche', vista: 'timon', gesto: 'girar-timon', dice: [ … ] },
],
```

1. **En la `entrada`,** `senala` marca con un destello una zona del lugar donde empieza la partida, que tiene que estar ahí de día y de noche, y `enciende` nombra las metas que se encienden un momento, en ese orden. Los dos se pueden quitar.
2. **En el `final`,** cada paso dice dónde y a qué hora ocurre: si no se está ahí, se va con un fundido. Con `vista` se abre de cerca una de las `vistas` del capítulo (su dibujo, un boceto de 500 × 510). El diálogo tapa sus últimos 70 de alto: ahí no va nada que haya que ver.
3. **Un `gesto` es algo que se mueve.** Hoy hay dos: `'girar-timon'`, que mueve la pieza con `clave: 'timon'` de su vista, y `'zarpar'`, que mece el lugar (ese paso no lleva `vista`: lo taparía). Uno nuevo se programa en `FinCapitulo.js` y se apunta en su lista, `GESTOS`.
4. **El cartel de fin** lee el `numero` y el `nombre` del capítulo, que va en un solo renglón: unas 24 letras.
5. **Comprobarlo:** `node herramientas/revisar_acertijos.mjs` avisa si se nombra una meta, un lugar, una vista o un gesto que no existe, o si falta un idioma. Para verlos sin jugar: `pruebas.reiniciarCapitulo()` abre el comienzo, y `pruebas.casiTerminado('rumbo')` deja a un toque del final. Al recargar la página con el capítulo terminado sale solo el cartel.

El comienzo se cuenta una vez por partida. Lo que se guarda es solo eso, que ya se contó: cambiar sus frases no afecta a las partidas guardadas.

## Hacer que algo solo pase de noche (o de día) en los acertijos

Se escribe `requiere: { momento: 'noche' }` en lo que tenga que cambiar. Sirve en tres sitios:

- **En una pieza de un boceto** (`capitulo-1-bocetos.js`): solo se pinta de noche. El ejemplo es la luna del ojo de buey. De noche todo se ve a través del velo azul, también esa pieza: conviene elegir un color más vivo de lo que se quiere ver, o ponerle `brilla` (ver «Algo que brilla de noche»).
- **En una línea de texto** (`capitulo-1.js`): solo se dice de noche. Hay que dejar otra para el día, o el revisor avisa de que a esa hora no se dice nada.

  ```js
  mirar: [
    { requiere: { momento: 'dia' }, es: '…', en: '…' },
    { requiere: { momento: 'noche' }, es: '…', en: '…' },
  ],
  ```

- **En una zona o en un grupo:** solo existe de noche. Una de día y otra de noche pueden ocupar el mismo sitio.

`requiere` también puede pedir `hecho` o `sinHacer`, con una lista de acciones: así una pieza aparece o desaparece al resolver algo. Con `tiene` y `usando` pide un objeto (ver la receta anterior).

Para verlo sin ir a la hamaca: `pruebas.momento('noche')` en la consola.
