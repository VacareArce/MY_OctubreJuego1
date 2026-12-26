# El motor de los acertijos: el plan

Cómo se construye la aventura de acertijos («El mapa de la capitana»): qué archivos tiene, cómo se escribe un capítulo como datos y en qué etapas se hace. Lo que el juego busca está en `docs/vision.md`; el primer capítulo, en `docs/capitulos/capitulo-1.md`.

Aprobado el 2026-12-25. Lo preparó un agente de planificación y se ajustó con la crítica de dos asesores. Se actualiza al cerrar cada etapa.

## En corto

- El motor es nuevo y va aparte de la campaña de encargos, que no se toca.
- Cada capítulo es un archivo de datos. Las reglas sirven para cualquier capítulo.
- Un revisor recorre todas las partidas posibles y avisa si alguna se queda sin final.
- Se hace en nueve etapas, y cada una se puede jugar de principio a fin.
- Es la primera tarjeta del menú principal, con su portada. Para ir directo sigue sirviendo `?nivel=Acertijos` en la dirección.

## Nombres que no se cambian

Una vez publicados, estos nombres no se renombran. El título de la historia es provisional, así que son neutros:

| Qué | Nombre |
|---|---|
| Carpeta | `src/juegos/acertijos/` |
| Escena | `Acertijos` |
| Llave de guardado | `dias-de-gatos.acertijos` |
| Primer capítulo | `capitulo-1` |

Tampoco se renombran las claves de lugares, zonas, objetos, acciones y acertijos de un capítulo publicado.

## Los archivos

| Archivo | Qué es | Etapa |
|---|---|---|
| `src/juegos/acertijos/Acertijos.js` | La escena: dibuja lo que dice el estado | 1 |
| `src/juegos/acertijos/reglas.js` | Las reglas, sin Phaser | 1 |
| `src/juegos/acertijos/guardado.js` | Leer y escribir la partida | 1 |
| `src/juegos/acertijos/capitulos/capitulo-1.js` | Los datos del capítulo 1 | 1 |
| `src/juegos/acertijos/capitulos/capitulo-1-bocetos.js` | Los dibujos del capítulo 1: listas de piezas, que son formas o imágenes | 1 y 6 |
| `src/juegos/acertijos/Boceto.js` | Pinta un dibujo, pieza por pieza y en orden. Aparte, lo que brilla de noche | 1, 5 y 6 |
| `src/juegos/acertijos/cuerdas.js` | La curva de las cuerdas y dónde se cruzan, sin Phaser | 1 |
| `src/juegos/acertijos/encaje.js` | La única función que pasa del dibujo a la pantalla, y al revés. Y cómo cabe una imagen en su caja | 1 y 6 |
| `src/juegos/acertijos/letreros.js` | Dónde van los letreros de las salidas, la pausa, los botones del cuaderno y de las pistas, la bandeja, las vistas de cerca y la hoja de las pistas, y qué parte de la pantalla responde por ellos, sin Phaser | 2 a 4 y 7 |
| `src/juegos/acertijos/Bandeja.js` | La bandeja: lo que se lleva y qué objeto está seleccionado (el que se mira de cerca se abre) | 3 y 5 |
| `src/juegos/acertijos/Persecucion.js` | La manchita de luz y el gato que salta detrás: el movimiento | 3 |
| `src/juegos/acertijos/movimiento.js` | Mover una cosa en un arco (el salto del gato, el vuelo de un objeto a la bandeja) | 3 |
| `src/juegos/acertijos/Vista.js` | Una vista de cerca: el papel grande, su dibujo y sus botones. De ella salen el candado, el cuaderno y la hoja de las pistas. El final la usa sin botones | 4, 7 y 8 |
| `src/juegos/acertijos/Candado.js` | El candado de ruedas, de cerca | 4 |
| `src/juegos/acertijos/Cuaderno.js` | El botón del cuaderno y la hoja con lo dibujado | 4 |
| `src/juegos/acertijos/Pistas.js` | El botón «?» y la hoja donde se piden las pistas y se vuelven a leer | 7 |
| `src/comun/formas.js` | Dice si un toque cae dentro de una forma. Sale de `aventura/reglas.js` | 1 |
| `src/comun/imagenes.js` | Qué imágenes se bajan al arrancar el juego y cuáles al entrar en los acertijos | 6 |
| `src/comun/textos/acertijos.js` | Los textos de interfaz | 1 |
| `src/juegos/acertijos/Comienzo.js` | Lo que se mueve mientras se cuenta el comienzo: el destello que señala algo y las metas que se encienden | 8 |
| `src/juegos/acertijos/FinCapitulo.js` | Lo que se mueve en cada paso del final (los gestos) y el cartel de fin. No importa Phaser: el revisor lee de aquí qué gestos hay | 8 |
| `src/menu/minijuegos.js` | Lo que se lee de la aventura en el menú y en su portada, sus reglas y cuándo lleva la estrella (`AVENTURA_DE_ACERTIJOS`). Lo comprueba `herramientas/revisar_minijuegos.mjs` | 9 |
| `herramientas/revisar_acertijos.mjs` | El revisor; es un paso más de `npm run comprobar` | 1 a 8 |

De la campaña se aprovechan tal cual `aventura/dialogo.js` y `aventura/personajes.js`. Mover la función de las formas a `src/comun/formas.js` es lo único que cambia en la campaña.

## Cómo se escribe un capítulo

Un capítulo tiene: `clave`, `numero` y `nombre` (se leen en el cartel de fin), `dibujo` (el tamaño del sistema de coordenadas), `empieza` (el lugar inicial), `entrada` (lo que se cuenta al empezar), `final` (lo que se cuenta al terminar), `lugares`, `objetos`, `vistas`, `cuaderno`, `metas` y `acertijos`.

**Las coordenadas se miden sobre el dibujo, no sobre la pantalla.** El capítulo dice cuánto mide su dibujo (hoy, 540 × 675) y una sola función lo pasa a la pantalla. Si los dibujos nuevos acaban siendo más altos, cambian ese tamaño y esa función, no las zonas.

- **Entrada:** una lista de pasos que se cuentan en orden, una sola vez por partida, en el lugar donde `empieza`. Cada uno lleva `dice` (sus líneas) y, si hace falta, `senala` (una zona de ese lugar, que un destello marca mientras se lee) y `enciende` (las metas que se encienden, una tras otra, mientras se lee).
- **Final:** otra lista de pasos, que se cuentan cuando todas las metas están listas. Cada uno dice en qué `lugar` ocurre y en qué `momento` (si no se está ya ahí, se va con un fundido), y lo que se `dice`. Puede llevar además una `vista` que se abre de cerca y un `gesto`, algo que se mueve mientras se lee. Los gestos están programados en `FinCapitulo.js`: `'girar-timon'` (gira la pieza `timon` de su vista) y `'zarpar'` (el lugar se mece). Después sale el cartel de fin.
- **Las líneas de la entrada y del final** son como las demás (sin `quien`, es narración), pero no llevan `requiere`: se dicen siempre todas.
- **Lugar:** `nombre`, `fondo`, `salidas`, `zonas` y `gatos`.
- **Dibujo:** el `fondo` de un lugar, el `icono` de una meta y los demás dibujos son el nombre de un **boceto** (`capitulo-1-bocetos.js`): una lista de `piezas` que se pintan en orden. Cada pieza es una de estas dos cosas, y las dos pueden llevar `requiere` (si se pinta), `brilla` (si se ve por encima del velo de la noche) y `clave`:
  - **Una forma:** `caja`, `elipse`, `puntos` o `linea`, con su `color`, su `borde` y su `grosor`.
  - **Una imagen:** `imagen`, su clave en `generadas.js` o en `arte.js`, y `caja`, el hueco `[x, y, ancho, alto]` donde entra entera y sin deformarse. `ancla` dice a qué lado se pega si sobra alto: `'centro'` (si no se dice), `'abajo'` o `'arriba'`.
- **Zona:** `clave`, `forma`, y lo que pasa al tocarla:
  - `acciones`: cosas que se hacen **una sola vez**. Cada una tiene `clave`, `requiere` y lo que cambia: `da` (un objeto), `dibuja` (una página del cuaderno) y `dice`. Con `opcional: true` se dice que se puede terminar sin hacerla. Con `candado`, no se hace al tocar: antes hay que abrirlo.
  - `interruptor`: algo que se puede hacer **las veces que se quiera** y nunca queda «hecho». Lleva qué `cambia` (por ahora solo `'momento'`) y lo que se `dice`. La hamaca es un interruptor que cambia el día por la noche.
  - `vista`: lo que se abre de cerca, todas las veces que se toque. También puede llevarla un objeto.
  - `mirar`: lo que se dice cuando no queda nada por hacer.
- **Elegir una:** un grupo de zonas grandes (los postes, las estrellas, a dónde apuntar la luz). Una es la `buena`; cada una de las otras tiene lo que `responde` al equivocarse. Tocar una ya es intentarlo. Si `alAcertar` lleva `requiere`, hasta que se cumpla cualquiera responde con `todaviaNo`. Si son grupos de estrellas, cada opción dice dónde está cada una (`estrellas`).
- **Candado:** `fondo` (lo que se ve detrás, con la tapa), `tapa` (las formas de los banderines pintados en ella), `dibujos` (los que enseña cada rueda), `solucion` (el de cada rueda, de izquierda a derecha) y `siFalla` (lo que se dice al probar otra cosa).
- **Vista:** `clave`, `fondo` y, si en ella cuelgan banderines, `banderines`: la `forma` y el `dibujo` de cada uno. De ahí sale la clave del candado. Si enseña estrellas que hay que buscar en el cielo, `estrellas`: dónde está cada una. Lo que cambia con la hora son las piezas de su dibujo, con `requiere`. La abre una zona, un objeto o un paso del final.
- **Página del cuaderno:** `clave`, `nombre` y `dibujo`.
- **Objeto:** `clave`, `nombre`, `icono` y, según de qué clase sea:
  - **El que se usa en un sitio** lleva `siNoSirve` (lo que se dice al usarlo donde no hace nada). Se toca en la bandeja, queda seleccionado, y después se toca dónde. No se arrastra.
  - **El que se mira de cerca** lleva `vista`, y se abre al tocarlo en la bandeja: no se selecciona nunca. Puede llevar `acciones`, como una zona pero sin candado: se hace la primera que se pueda al abrirlo.
  - Los dos pueden llevar `seQueda: true`: entonces no salen nunca de la bandeja.
- **`requiere`:** puede pedir `lugar`, `momento` (día o noche), `tiene` (un objeto), `usando` (el objeto seleccionado), `hecho` y `sinHacer` (acciones). Lo llevan las zonas y los grupos (si existen), las líneas de texto (si se dicen), las piezas de un boceto (si se pintan), el `alAcertar` de un grupo (si ya se puede elegir) y los acertijos (si ya se ofrecen sus pistas).
- **Meta:** `clave`, `icono` y `listaCon` (la acción que la deja lista).
- **Acertijo:** es de lo que se puede pedir una pista; cómo se resuelve lo dicen las zonas y los objetos. Lleva `clave`, `nombre` (se lee antes de resolverlo: no descubre nada), `seResuelveCon` (la acción que lo da por resuelto, solo suya), `requiere` (desde cuándo se ofrece; sin él, desde el principio) y sus tres `pistas`, cada una más clara. Una pista es `{ quien, es, en }`: siempre la dice un gato, y es la misma a cualquier hora.

Si dos acciones de una misma zona se pueden hacer a la vez, el orden tiene que estar escrito a propósito: el revisor avisa.

Ejemplo, con los sitios y los dibujos inventados (el papel no los trae):

```js
// En el muelle: tres postes. Elegir uno ya es intentarlo.
{ clave: 'postes', elegir: true,
  opciones: [
    { clave: 'poste-1', forma: { elipse: [110, 520, 45, 50] },
      responde: [{ es: 'La cesta se ladea. Esa no era.', en: 'The basket tips. Not that one.' }] },
    { clave: 'poste-2', forma: { elipse: [270, 540, 45, 50] }, buena: true },
    { clave: 'poste-3', forma: { elipse: [430, 520, 45, 50] },
      responde: [{ es: 'La boya se mueve. Esa no era.', en: 'The buoy bobs. Not that one.' }] },
  ],
  alAcertar: { clave: 'soltar-amarra',
    dice: [{ quien: 'lois', es: '¡Amarra lista!', en: 'Mooring ready!' }] } },

// En las metas del capítulo:
{ clave: 'amarra', icono: 'meta-amarra', listaCon: 'soltar-amarra' },
```

**Lo que no cabe en datos** y se programa una vez: el candado de ruedas (sirve para otros capítulos) y gestos sueltos, como los del final o el gato que salta tras la luz.

## Las reglas

En `reglas.js`, sin Phaser. Reciben primero el capítulo y **nunca cambian lo que reciben**: devuelven un estado nuevo.

| Función | Qué devuelve |
|---|---|
| `crearPartida(cap)` | El estado inicial |
| `seCumple(cap, estado, requiere, usando)` | Sí o no |
| `llevados`, `paginas`, `metas`, `terminado` | Lo que se lleva, el cuaderno, qué metas están listas y si lo están todas |
| `accionesDeObjeto(cap, objeto)` | Las acciones que lo dan y las que lo piden |
| `zonaEn(cap, estado, x, y, usando)` | La zona que hay ahí, o nada |
| `faltaLaEntrada(cap, estado)` | Si ahora hay que contar el comienzo: no se contó, no hay nada hecho y se está donde empieza el capítulo |
| `apuntarEntrada(cap, estado)` | El estado con el comienzo ya contado |
| `irA(cap, estado, destino)` | El estado nuevo |
| `irAlPaso(cap, estado, cual)` | El estado en el lugar y a la hora de un paso del final, aunque no haya salida hacia allí. El mismo, si ya se está |
| `tocar(cap, estado, clave, usando)` | `{ estado, resultado }`: qué pasó, qué se dice y si se abre una vista |
| `abrirObjeto(cap, estado, objeto)` | Lo mismo, al tocar en la bandeja un objeto que se mira de cerca |
| `resolver(cap, estado, accion, respuesta)` | Lo mismo, y si se acertó. Es para el candado; `respuesta` es la lista de lo que enseñan sus ruedas |
| `acertijosAbiertos(cap, estado)` | Los que ya se pueden intentar y siguen sin resolver, en el orden de los datos |
| `pistasPedidas(cap, estado, acertijo)` | Las que ya se pidieron de uno, para volver a leerlas |
| `pedirPista(cap, estado, acertijo)` | `{ estado, resultado }`: la pista que toca (`dice`), cuál es (`cual`) y cuántas hay (`cuantas`). En el estado queda apuntada. Si no hay ninguna que dar, `{ tipo: 'nada' }` |

## La interfaz: un solo modo

La escena está siempre en un modo: explorando, con un objeto seleccionado, en un diálogo, en una vista de cerca, en el candado, en el cuaderno, en las pistas o en el final. Solo responde lo que es de ese modo, y durante un cambio de lugar no responde nada. Así un toque no atraviesa un cartel ni cae en medio de una animación.

El comienzo y el final no son un modo aparte: se cuentan con diálogos (`dialogo`), y entre uno y otro la pantalla está `animando`. `final` es el cartel de fin.

## El guardado

- **Llave:** `dias-de-gatos.acertijos`.
- **Forma:** `{ version: 1, actual: 'capitulo-1', capitulos: { 'capitulo-1': { lugar, momento, hechas, pistas, entradaContada } } }`.
- **Se guarda lo que se hizo, no lo que resulta.** El inventario, el cuaderno y las metas se calculan a partir de `hechas`: así no pueden contradecirse.
- **`pistas` es `{ clave del acertijo: cuántas se han pedido }`.** Va aparte porque no sale de lo hecho, y se guarda al pedir cada una, antes de que hable el gato. Al cargar se quedan las de los acertijos que existen, si es un número entero de 0 a las que tiene; lo demás se descarta.
- **`entradaContada` dice si ya se contó el comienzo.** Es `true` o `false`, y va aparte de `hechas` a propósito: no es algo que haga quien juega, y como acción más ensuciaría el recorrido del revisor. Se apunta al cerrar su última línea: si se recarga a mitad, se cuenta otra vez, porque perderse lo que hay que hacer sería peor que leerlo dos veces. Al cargar solo vale un `true`; cualquier otra cosa se queda en `false`.
- **Una partida de antes de la etapa 8 no trae ese dato, y sirve igual:** se queda en `false`, y por eso `version` no sube. Que no se le cuente el comienzo a quien ya había empezado lo dice la regla (`faltaLaEntrada`): con algo hecho, no se cuenta nunca. Si no había hecho nada, se cuenta al llegar a la cubierta.
- **No se guarda** lo que es solo de la pantalla: el objeto seleccionado, la vista abierta, la posición de las ruedas o por dónde va el final.
- **Si los datos cambian después de publicar:** al cargar se quitan las acciones que ya no existan y, si el lugar ya no existe, se vuelve al inicial. No se «repite» la partida. Un cambio que rompa partidas guardadas sube `version` y lleva su función que convierte las viejas; antes de convertir se guarda una copia.
- **Una partida de una versión más nueva no se toca nunca.** Si la `version` guardada es mayor que la que conoce el código, no se escribe en el almacén: se juega una partida que solo dura mientras la página esté abierta, y la más nueva queda como estaba. Hace falta porque las versiones antiguas del juego se siguen abriendo en la misma dirección web y comparten lo guardado, y su código ya no se puede corregir. Se mira en cada guardado, por si la partida más nueva la escribió otra pestaña.

## El revisor

`herramientas/revisar_acertijos.mjs`. Usa las mismas reglas que el juego, no una copia.

- **Los datos:** que no falte ningún campo, que toda clave nombrada exista, los textos en los dos idiomas, las formas dentro del dibujo y del tamaño mínimo de toque, una sola opción buena y una respuesta para cada error y que no haya dos acciones a la vez sin orden. De cada acertijo, que tenga justo tres pistas, dichas por un gato que existe, y que la acción que lo resuelve exista y no sea la de otro; y de cada meta, que la deje lista la acción de un acertijo. De cada objeto, que alguna acción lo dé y que alguna lo pida. De cada imagen, que esté declarada con `juego: 'acertijos'`, que no caiga fuera del dibujo y que la use algún dibujo (o, si es de mayedecolores, algún gato). Un JPG, que no tiene transparencia, llena todo el dibujo y va el primero.
- **El comienzo y el final:** cada línea, en los dos idiomas y dicha por un gato que existe, o por nadie. Las metas que enciende la entrada existen, y lo que señala se puede tocar donde empieza la partida, de día y de noche (una partida vieja sin nada hecho pudo quedarse de noche). Cada paso del final nombra un lugar, una hora, una vista y un gesto que existen. Si el gesto mueve una pieza, el dibujo de su vista la tiene; si mueve el lugar, no hay una vista que lo tape. El nombre del capítulo cabe en un renglón del cartel de fin. Las estrellas que se ven desde el timón son las del mapa. Y desde cualquier partida terminada se recorren todos los pasos sin perder nada de lo hecho.
- **Lo que tapa una imagen:** avisa si la caja de una cubre el centro de una pieza que es clave de un acertijo (la argolla, un banderín o su dibujo, una estrella) o una cuerda, y se pinta después que ella. Las puntas de las cuerdas no cuentan: los postes van por delante a propósito.
- **Lo que queda debajo:** que el centro de una zona no caiga bajo otra zona, bajo el botón de pausa, bajo el del cuaderno, bajo el de las pistas, bajo la bandeja ni bajo el letrero de una salida, y que nada de eso esté tan junto que se pise. Tampoco el nombre del lugar, en el centro de la barra, puede llegar al botón de las pistas. Usa las mismas medidas que la escena (`letreros.js`). El ancho de un letrero depende del texto y Node no sabe medirlo: lo calcula por lo alto, con el nombre más largo de los dos idiomas, así que puede avisar de uno que solo pasa rozando.
- **La hoja de las pistas:** que las tres de cada acertijo quepan escritas a la vez, en los dos idiomas (también calculado por lo alto), que su nombre quepa en un renglón, en el título y en su botón, y que quepa un botón por cada acertijo del capítulo. La última pista de la amarra cuenta con palabras los cruces de la cuerda del barco: avisa si la frase y los cruces no dicen lo mismo.
- **El recorrido:** desde el inicio prueba todo lo que se puede hacer (cada salida, cada zona, cada opción, cada interruptor, en cada candado su respuesta y otra que no es, y cada objeto que se lleva: abierto, si se mira de cerca, o usado en cada cosa del lugar y también donde no hay nada) y apunta cada estado distinto: lugar, momento y acciones hechas, sin importar en qué orden. De un estado terminado no sigue, porque el juego tampoco deja. La salida dice cuántos estados recorrió y cuál es el final más corto. Con eso comprueba:
  - **que no haya atascos:** desde cada estado se llega al final. Si no, dice en qué lugar y a qué hora se entra en el atasco, qué metas faltan y el camino hasta él;
  - **que todos los lugares se pisen,** y que desde cualquier estado se pueda volver al lugar donde se empezó;
  - **que toda acción se pueda hacer** en alguna partida, y **que haga falta:** sin ella no hay final. Las que no hacen falta a propósito llevan `opcional: true`; si no, es que a otra se le olvidó pedirla. La marca en una que sí hace falta también es un aviso;
  - **que los objetos cuadren:** cada uno se llega a llevar en alguna partida, ninguno se queda en la bandeja para siempre (desde cualquier punto se puede acabar de usar), menos los que llevan `seQueda`, y nunca se llevan más de los que caben (cuatro);
  - **que nada se quede mudo:** al tocar algo que habla, o al usar un objeto donde no sirve, siempre queda al menos una línea que decir a esa hora;
  - **que nada sobre:** toda zona existe, toda línea se dice y toda pieza de un boceto se pinta en alguna partida. Las de una vista que solo sale en el final se miran en el lugar y a la hora de su paso.
  - **que contar el comienzo no cambie nada:** en cada estado, ya contado, se puede hacer lo mismo y pasa lo mismo.
- **De qué se pide una pista:** mientras no se termine siempre hay algún acertijo abierto; todos llegan a ofrecerse en alguna partida; y el que se ofrece se puede intentar de verdad: desde ahí se llega a su acción sin resolver antes otro (recoger algo o mirar una cosa sí puede ir antes). Y al revés, el que ya se puede resolver se ofrece: si no, quien se atascara ahí no podría pedir una pista. Y pedirlas no cambia nada: en cada estado, con todas pedidas, se puede hacer lo mismo y pasa lo mismo.
- **El guardado:** guardar y cargar devuelve la misma partida, con las pistas que se pidieron y si ya se contó el comienzo; las de etapas anteriores se cargan bien; una partida con claves desconocidas no rompe nada; una de una versión más nueva queda intacta, igual que la partida de la campaña.
- **El propio revisor:** con un capítulo pequeño de prueba y un error puesto a propósito cada vez, comprueba que avisa. Una comprobación nueva de los datos lleva su error en esa lista (grupo 8).
- **El candado:** prueba todas las combinaciones con las reglas del juego: solo una abre y las demás no cambian nada. Las cuenta por posiciones de las ruedas, así que un dibujo repetido en una rueda se nota.
- **La clave del candado:** la `solucion` es, rueda por rueda, el dibujo del banderín que tiene la forma pintada en la tapa. Las formas de la tapa existen entre los banderines y no se repiten; los banderines no repiten forma ni dibujo, y todos sus dibujos están en las ruedas. Comprueba también que los banderines pintados en el muelle, en la vista, en el cuaderno y en la tapa son los de los datos, cada uno con su dibujo dentro (en la tapa, lisos).
- **La clave se puede ver a tiempo:** con el candado todavía cerrado, en alguna partida se llega a abrir la vista donde están sus banderines y, si hay una página para ellos, a dibujarla en el cuaderno.
- **Las estrellas:** las que enseña el mapa son las de uno solo de los grupos del cielo, con la misma forma y al derecho, y ese es el `bueno`. Dos grupos del cielo se distinguen por cuántas estrellas tienen o, si tienen las mismas, por una forma claramente distinta, también girada o como en un espejo. No se pisan, y cada estrella está dentro de su zona y a la vista: ni bajo la barra, un botón, un letrero o un gato, ni bajo la hoja del cuaderno abierto. Las del mapa quedan dentro del dibujo de su vista, y dos de un mismo grupo no están nunca a menos de `ENTRE_ESTRELLAS`. Comprueba también que las pintadas en la cubierta, en el mapa y en el cuaderno son las de los datos, que caben enteras (en el mapa, dentro de su papel), que no se pisan y que ninguna se ve de día.
- **Las estrellas se ven a tiempo:** antes de elegir se puede abrir el mapa y tener su página en el cuaderno. Y no se puede acertar sin haberlas visto: a diferencia del candado, aquí se acertaría a la primera por suerte.
- **Si hay demasiados estados** (más de `TOPE_ESTADOS`, hoy 20 000), el resultado es «verificación incompleta» y el paso falla. No dice nada de lo que alcanzó a recorrer.
- **Capítulos con trampa** (grupo 8b): al mismo capítulo de prueba se le pone una trampa cada vez (un lugar sin salida, una acción que deja de poder hacerse, un acertijo que sobra…) y se comprueba que el recorrido da exactamente los avisos que tocan. Una comprobación nueva del recorrido lleva allí su trampa.

**No demuestra** que un acertijo se entienda o divierta, ni que el poste bueno coincida con lo dibujado. De lo que se tapa solo mira el centro de cada zona, contra la pausa, los botones del cuaderno y de las pistas, los letreros, la bandeja y las demás zonas: no avisa si un letrero tapa una parte, ni si algo queda escondido detrás del nombre del lugar, de las metas o de un dibujo. De una imagen solo conoce su caja: no sabe qué se ve en ella, y solo avisa si tapa el centro de una clave, no una parte ni otra cosa. Todo eso se mira jugando.

## Las etapas

Todas terminan con `npm run docs`, `npm run comprobar` y una partida entera a mano, en tamaño de teléfono y en los dos idiomas.

| Etapa | Qué se puede jugar al terminarla | Arte | Estado |
|---|---|---|---|
| 1 · El esqueleto y la amarra | Ir del muelle a la cubierta, elegir el poste, cartel de final provisional, guardar y recargar | Formas con código | Hecha el 2026-12-25. Falta probarla en un teléfono |
| 2 · Día y noche | La hamaca, el camarote y el recorrido del revisor | El velo de noche que ya existe | Hecha el 2026-12-25. Falta probarla en un teléfono |
| 3 · La vela | La bandeja y el espejo: dos acertijos | Recortes de gatos que ya existen | Hecha el 2026-12-25. Falta probarla en un teléfono |
| 4 · El baúl | El candado y el cuaderno: tres acertijos | Banderines con código | Hecha el 2026-12-25. Falta probarla en un teléfono |
| 5 · El mapa y el rumbo | La vista del mapa y las estrellas: los cinco acertijos | Estrellas con código | Hecha el 2026-12-26. Falta probarla en un teléfono |
| 6 · Arte temporal | Lo mismo, con imágenes hechas con IA. Lo juega alguien que no sepa las respuestas | Imágenes con IA | Hecha el 2026-12-26. La jugó a ciegas un agente de IA: falta una persona, y un teléfono |
| 7 · Las pistas | Pedirlas y releerlas | Ninguno | Hecha el 2026-12-26. Falta probarla en un teléfono |
| 8 · Comienzo y final | La historia completa del capítulo | El reverso del mapa | Hecha el 2026-12-26. Falta probarla en un teléfono |
| 9 · El menú | Entrar desde la portada; la campaña pasa a ser «La primera aventura» | Una miniatura | Hecha el 2026-12-26. Falta probarla en un teléfono. No se ha publicado |

La etapa 6 va antes de pulir las pistas y el final porque ver jugar a alguien puede cambiar los acertijos.

## Lo que se precisó al construir

### Etapa 1

Lo que el plan no decía o decía de otra manera:

- **El fondo de un lugar y el icono de una meta** son el nombre de un boceto. Para poner en él un dibujo no se tocan las zonas ni la escena. (Hasta la etapa 6, una imagen que se llamara igual reemplazaba al boceto entero.)
- **Una salida** lleva `hacia`, `lado` y `donde`: en qué parte de ese borde va el letrero, medido sobre el dibujo.
- **`requiere` en una zona o en un grupo** dice si existe. Servirá para las estrellas, que solo salen de noche. Por ahora admite `lugar`, `momento`, `hecho` y `sinHacer`; `tiene` y `usando` llegan con los objetos (etapa 3), y con ellos el parámetro `usando` de `tocar` y `seCumple`.
- **`mirar` en un grupo «elegir una»** es lo que se dice al tocar cualquiera de sus opciones cuando ya se acertó. Sin él, no pasa nada.
- **`pistas`** es `{ clave del acertijo: cuántas se han pedido }`. Hasta la etapa 7 está vacío, y al cargar se descarta lo que traiga: esa etapa tiene que enseñarle a `limpiar`, en `guardado.js`, a conservarlo. (La etapa 7 lo hizo, sin cambiar la forma de lo guardado.)
- **Los campos que todavía no se usan** (`entrada`, `objetos`, `vistas`, `cuaderno`, `acertijos`, `gatos`, `acciones`) no están en los datos, y el revisor los rechaza como desconocidos. Cada etapa añade los suyos a la lista `CAMPOS` del revisor.
- **Una partida terminada** muestra el final otra vez al volver a abrirla. El cartel provisional tiene además «Empezar de nuevo». (Desde la etapa 8 se abre directamente en el cartel de fin.)
- **Hay un modo más, la pausa,** aparte de los que nombra «un solo modo».
- **El revisor sí comprueba el poste bueno, mientras las cuerdas se pinten con código:** las sigue y avisa si la del barco no empieza en su argolla (la pieza con `clave: 'argolla'`) o no llega a la opción `buena`. Si algún día vinieran pintadas en una imagen, fallaría a propósito: eso habría que mirarlo jugando.

### Etapa 2

- **Una zona con `interruptor` no lleva `mirar`:** siempre se puede usar, así que nunca se diría. El interruptor es `{ cambia: 'momento', dice }` y `tocar` devuelve `{ tipo: 'momento', momento, dice }`.
- **Una línea de texto puede llevar `requiere`.** Así se cuenta una cosa de día y otra de noche sin repetir la zona. Se mira con el estado de **antes** del toque: al acostarse de día, Lestat dice lo que es de día, y lo que se dice al acertar todavía no cuenta esa acción como hecha.
- **La hora cambia al terminar el diálogo,** cuando la pantalla empieza a fundir, y en ese momento se guarda. Si se recarga con el diálogo abierto, sigue siendo la hora que se veía.
- **El fundido lleva el color de la hora a la que se va:** papel de día y azul de noche, también al cambiar de lugar. Acostarse funde más despacio (`salidaDormir`) que cruzar una salida.
- **Una pieza de un boceto puede llevar `requiere`:** se pinta solo cuando se cumple, y se vuelve a mirar después de cada acierto. La luna del ojo de buey es la primera.
- **El plan preveía unas `capas`** para los dibujos de verdad: imágenes encima del fondo, con su `requiere`. La etapa 6 las hizo innecesarias: una imagen es una pieza más.
- **El velo de noche tapa todo el dibujo,** también lo que solo sale de noche. Por eso la luna del ojo de buey no brilla más que lo demás. Lo que tiene que brillar de verdad lleva `brilla` (etapa 5).
- **La mesa del camarote no está dibujada.** Llega con el espejo, en la etapa 3.
- **La pausa y los letreros se quedan con el toque,** porque van por encima del dibujo. Sus medidas viven en `letreros.js`, para que el revisor sepa qué tapan. Quien ponga algo más por encima (la bandeja, en la etapa 3) lo añade allí y a `loDeEncima`, en el revisor.
- **El recorrido reemplaza a la partida automática** de la etapa 1, que con un interruptor podía quedarse cambiando la hora sin parar.
- **Hoy toda acción es de un acertijo.** Cuando lleguen las que no lo son (mirar un banderín, por ejemplo), «que haga falta» se tiene que mirar solo en las de `acertijos`. (La etapa 3 lo resolvió de otra manera: se miran todas, menos las marcadas con `opcional: true`.)

### Etapa 3

- **Con un objeto seleccionado solo existe lo que lo usa,** es decir, lo que lo pide con `usando`: la zona entera o una de sus acciones. Tocar otra cosa, o un sitio vacío, siempre responde con el `siNoSirve` del objeto, y el objeto sigue seleccionado. Por eso el nudo, que solo se toca con el espejo, puede estar encima de la zona de la vela, que solo se mira sin él, y el revisor no avisa.
- **`siNoSirve` es del objeto, no de cada zona.** Con `requiere: { lugar, momento }` cambia según dónde y cuándo. Para que una zona responda algo propio, se pone otra en el mismo sitio con `requiere: { usando: … }` y su `mirar`: así Lois protesta si la luz le da en los ojos (`luz-en-lois`).
- **`tiene` y `usando` nombran un solo objeto.** Los llevan las zonas, los grupos, las acciones y las líneas. Una pieza de un boceto no puede llevar `usando`: el dibujo no se repinta al seleccionar algo.
- **Lo que se lleva se calcula solo:** un objeto está en la bandeja desde que se hace la acción que lo `da` y mientras quede sin hacer alguna acción que lo pida. No hay que escribir cuándo se va.
- **`acciones` de una zona:** al tocarla se hace la primera que se pueda, y `mirar` pasa a ser opcional. `tocar` devuelve `{ tipo: 'accion', accion, dice }`. Con dos acciones que se podrían hacer a la vez, el revisor pide escribir el orden (`hecho` en la segunda).
- **Un gato de `gatos` es una zona con `imagen`:** se toca igual y su recorte se pone en el centro de su forma, con su ancho. Van por delante de las zonas y están siempre: no llevan `requiere`. Lestat sigue siendo parte del boceto del camarote, porque no se mueve.
- **`persigue` en un grupo «elegir una»** nombra a un gato del lugar: la manchita de luz va a la opción que se toca y ese gato salta detrás. El movimiento es el mismo en la buena y en las demás. Es el primer «gesto suelto» de los que el plan dejaba para programar una vez.
- **Los sitios donde usar un objeto se marcan solo en los grupos «elegir una»,** con el mismo brillo en todos. En una zona suelta la marca daría la respuesta: ahí se prueba.
- **Hay un modo más, `animando`,** para lo que se mueve solo (el objeto que vuela a la bandeja, el gato que salta): no responde nada. La partida se guarda antes de la animación.
- **La pestaña de la bandeja va a su izquierda,** no encima como en la campaña: encima están los letreros de `abajo`. Con algo seleccionado dice «Usando el espejo»; por eso el `nombre` de un objeto se escribe con su artículo y en minúscula.
- **«Que haga falta» se mira en todas las acciones,** no solo en las que dejan lista una meta: esas hacen falta siempre, porque terminar es justo tenerlas hechas. Lo que se busca es una meta que se olvidó de pedir lo que iba antes, como un rumbo que se puede fijar sin abrir el baúl. La que de verdad no haga falta (mirar un banderín, o una de dos maneras de hacer lo mismo) lleva `opcional: true`. En el capítulo de hoy no hay ninguna.
- **Un objeto con dos usos que se excluyen no sale nunca de la bandeja,** porque el que ya no se puede hacer sigue «sin hacer». El revisor avisa. Terminar el capítulo con un objeto que todavía se podía usar sí está permitido.
- **Una zona con una acción que usa un objeto se queda con el toque de ese objeto siempre,** aunque la acción pida además otra cosa que ahora no se cumple: responde que no sirve. Si algo tiene que ocupar su sitio a otra hora, la hora va en el `requiere` de la zona, no en el de la acción. El revisor avisa si la tapa.

### Etapa 4

- **El candado es una acción, no una zona.** `tocar` nunca la hace: devuelve `{ tipo: 'candado', accion, candado }`, y solo `resolver` la deja hecha. Al tocar la zona después se cuenta su `mirar`.
- **`vista` es un campo de la zona.** `tocar` la añade a su resultado (`{ tipo: 'accion', …, vista }` la primera vez y `{ tipo: 'vista', vista }` después). Lo que se dice sale encima de la vista; lo que cambia en la pantalla (la página que vuela al cuaderno) espera a que se cierre.
- **Los banderines se escriben una sola vez,** en `BANDERINES` (`capitulo-1.js`), y las formas de la tapa, en `TAPA_DEL_BAUL`. Con esas dos listas se pintan los bocetos y las usa el revisor: no pueden contradecirse. La forma se distingue por cómo termina abajo el banderín (en punta, recto, en dos puntas o redondo), y los dibujos son siluetas de un solo color.
- **Abrir el candado probando se permite,** como estaba propuesto: mirar los banderines lleva `opcional: true`.
- **El color de los banderines no dice nada:** en la tapa del baúl todos son del mismo.
- **Las vistas no son carteles.** `Carteles` solo puede tener uno abierto, y encima de una vista se habla y, delante del candado, se abre el cuaderno. Van en profundidades propias: 40 la vista, 50 el cuaderno y desde 60 los carteles.
- **La hoja del cuaderno es más baja que una vista:** delante del candado deja a la vista la tapa del baúl, para comparar sin memorizar. El revisor avisa si la llega a tapar.
- **Las ruedas no se recuerdan.** Duran mientras el candado esté abierto, también con el cuaderno encima. Al volver al lugar o al recargar, empiezan otra vez por el primer dibujo.
- **La estrella del botón del cuaderno** (hay una hoja sin ver) dura al cambiar de lugar, pero no se guarda: al recargar desaparece.
- **Un objeto con `seQueda`** no cuenta para «se queda en la bandeja para siempre» ni para «no sirve para nada»; sí para que no se lleven más de cuatro.
- **El baúl ocupa el sitio del barril,** a la izquierda de la cubierta. El barril pasó a la derecha, delante de la baranda, y la luz de la baranda se corrió hacia el mástil para no juntarse con él.

### Etapa 5

- **Un objeto con `vista` se abre al tocarlo; uno sin ella se selecciona.** Nunca las dos cosas: el que se abre no lleva `siNoSirve`, y nada puede pedirlo con `usando` (sí con `tiene`). Al abrirlo se suelta el que estuviera seleccionado, igual que al tocar cualquier otro.
- **Las acciones de un objeto piden, sin escribirlo, llevarlo.** Por eso «la tinta no se ve sin el mapa» no está en los datos: sale de que `ver-tinta` es del mapa. Cuentan como cualquier otra acción para el cuaderno, la bandeja, el guardado y el revisor.
- **La vista del mapa es una sola,** no una de día y otra de noche: sus piezas llevan `requiere`, como las de un lugar. Mientras está abierta no se repinta, y no hace falta: la hora no cambia con ella abierta.
- **El mapa se abre de día sin decir nada.** Lo de la lunita se decía en la etapa 4 porque no había dibujo. Ahora se ve, y decirlo sería dar la pista.
- **`requiere` en `alAcertar`** no es lo mismo que en el grupo: el del grupo dice si existe (las estrellas, solo de noche) y el de `alAcertar`, si ya se puede elegir (haber visto la tinta). Mientras no se puede, cualquiera responde lo mismo, también la buena: así no se descubre cuál es probando.
- **Las estrellas se escriben una sola vez,** en `FIGURAS`, `EN_EL_CIELO` y `EN_EL_MAPA` (`capitulo-1.js`). Con ellas se pintan el cielo, el mapa y el cuaderno, y las usa el revisor. El del mapa es el cazo, de siete; los otros dos son un triángulo de seis y un zigzag de cinco.
- **Los grupos quedan por encima de la hoja del cuaderno** (`HOJA`, en `letreros.js`): con él abierto en la cubierta se ven los tres y se comparan sin memorizar.
- **`brilla: true` en una pieza** la vuelve a pintar por encima del velo, en un dibujo aparte y en su mismo sitio (`ponerBrillos`, en `Boceto.js`). Queda por delante de todo lo del lugar, también de los gatos y de la vela: va donde no haya nada que la tape, y su resplandor tampoco debe tocar lo de al lado (el revisor no lo mira). Una vista de cerca no lo necesita, porque se abre por encima del velo.
- **De noche, el cielo y el mar del muelle y de la cubierta son otras piezas,** oscuras. En el muelle no hay estrellas: habría que explicar por qué esas no son.
- **Al abrir o cerrar algo de cerca, la pantalla tarda un momento en responder** (`ESPERA_DE_VISTA`): la vista, el candado y el cuaderno. Sus botones de abajo caen encima de la bandeja, y los del cuaderno, encima de los del candado: un doble toque abría el mapa y lo cerraba, o lo cerraba y lo volvía a abrir.
- **Una partida terminada en la etapa 4** vuelve a tener una meta por hacer, el rumbo, y se puede acabar.

### Etapa 6

- **Un dibujo es siempre su lista de piezas, y una pieza puede ser una imagen.** El plan decía que el fondo sería una imagen completa, con `capas` encima. Así, el día que llegara la del muelle desaparecerían sin aviso las cuerdas y los banderines. Ahora una imagen se escribe en la lista, y nunca reemplaza a nada por llamarse igual (ver `docs/decisiones.md`).
- **La `caja` es el hueco, no el tamaño de la imagen.** Entra entera y sin deformarse, así que casi siempre sobra sitio por algún lado: a lo ancho se centra, y a lo alto lo dice `ancla`. La cuenta está en `encaje.js` (`caberEnCaja`), sin Phaser.
- **Lo que es la clave de un acertijo va después de las imágenes en la lista,** para que ninguna lo tape. Las cuerdas van siempre encima de las `piezas`, y `delante`, encima de las cuerdas.
- **`ponerDibujo` y `ponerBrillos` devuelven un contenedor.** Dentro, las formas seguidas comparten un `Graphics` y cada imagen es un objeto aparte: así se respeta el orden. Quien los llama lo coloca y le da escala y profundidad igual que antes. Ya no hay que decirles un tamaño ni si va centrado: las coordenadas de las piezas lo dicen.
- **Las imágenes con `juego: 'acertijos'` se bajan al entrar en la aventura,** todas de una vez (`src/comun/imagenes.js` y el `preload` de la escena). Mientras bajan se lee «Cargando…». Con un segundo capítulo habrá que pedir solo las del que se abre.
- **Solo se espera por ellas la primera vez.** Al cambiar de lugar o de hora la escena empieza otra vez, pero ya no pide nada. Si una no bajó, su pieza no se pinta y el juego sigue sin ella hasta que se vuelva a cargar la página. Volver a pedirla dejaría la pantalla en «Cargando…» en cada salida, sin botón de pausa, a quien tenga mala cobertura.
- **El aviso de que hay dibujos hechos con IA está al pie de la pausa,** y sale solo mientras haya alguno en `generadas.js`. Para eso `mostrarPausa` admite una `nota`.
- **Para ver si una imagen cae donde se toca** ya estaban los contornos de `?debug`, desde la etapa 1.
- **Los tres lugares llevan 19 imágenes temporales hechas con IA:** un fondo cada uno y 16 objetos. No cambió ninguna zona: lo que se movió fueron las imágenes, hasta caer donde se toca.
- **Lo que se queda en código, por encima de ellas:** la argolla del bote y las cuerdas, los banderines, las vueltas y el nudo de la vela, las estrellas, lo que se ve por el ojo de buey, y Lestat. Unas cosas son clave de un acertijo, otras cambian con la hora, y los gatos no se hacen con IA. `docs/arte.md` lo dice una por una.
- **`suelo` es el color medio de las tablas** (`0xd8b88c`). Con él se pinta el hueco de cada cruce de cuerdas, que es lo que deja ver cuál va por encima. Si cambia el fondo del muelle, hay que medirlo otra vez, y mirar que las cuerdas claras se sigan distinguiendo.
- **La argolla lleva un filo oscuro** y bajó unos puntos: en el casco pintado caía sobre la franja clara y se perdía. El arranque de su cuerda bajó con ella.
- **Los lazos del nudo ya no van rellenos con el color del cielo** para fingir el hueco: son un trazo ancho y cerrado, y por dentro se ve lo que haya detrás. Con eso sobró la versión de noche.
- **De noche, el cielo y el mar oscuros van justo después del fondo** y antes de todas las cosas. Son dos rectángulos lisos, y terminan justo en el horizonte y en el piso de cada fondo.
- **Lestat está dentro de la hamaca sin partir la imagen:** su cuerpo se corta por la orilla de delante de la tela (`ORILLA`, en `capitulo-1-bocetos.js`), medida sobre la imagen. Si la hamaca se mueve o se cambia, hay que medirla de nuevo.
- **Los fondos son JPG:** no necesitan transparencia y pesan unas ocho veces menos que en PNG. El revisor de minijuegos admite los dos.

### Etapa 7

- **Las pistas se piden con un botón «?»,** en la barra de arriba, al lado del cuaderno. Abre una hoja con los acertijos que se pueden intentar en ese momento; si solo hay uno, entra directo en él (ver `docs/decisiones.md`).
- **`seApoyaEn`,** que estaba en el plan, se quitó: no lo usaba nada.
- **El de la tinta se llama «El mapa».** Los nombres se leen antes de resolver: no pueden decir que hay una tinta escondida ni unas estrellas que buscar.
- **Cuándo se ofrece cada uno:** el baúl, la amarra y la vela, desde el principio; el mapa, al abrir el baúl; y el rumbo, al ver la tinta. Se dejan de ofrecer al resolverse, y con ellos se dejan de poder releer sus pistas: ya no hacen falta.
- **Pedir una pista la guarda y la dice el gato, por encima de la hoja.** Al cerrar el diálogo está escrita, con la cara de quien la dijo. Si se recarga con el diálogo abierto, ya cuenta como pedida y se puede leer en la hoja.
- **Pedir una pista no suelta el objeto seleccionado.** La hoja se puede abrir con el espejo en la mano, y al cerrarla sigue en la mano.
- **La misma espera de las vistas (`ESPERA_DE_VISTA`)** va al abrir la hoja, al cerrarla, al pasar de la lista a un acertijo y al revés, y también entre pedir la pista y que hable el gato: sin ella, un doble toque en el botón cerraría el diálogo antes de leerlo.
- **La fila de abajo lleva dos botones como mucho:** pedir y salir. Si hay varios acertijos, de uno se vuelve primero a la lista («Volver») y de ella se sale («Cerrar»); si solo hay uno, se cierra directamente. Un tercer botón, para cerrar desde cualquier página, cabría: la letra se quedaría en 24,8. `Vista` tiene desde ahora `ponerBotones`, que cambia esa fila sin cerrar la hoja.
- **La hoja mide lo mismo que una vista,** y las pistas van con `LETRA.normal`. El caso más largo, las tres del baúl en inglés, ocupa hasta los 377 de los 510 que tiene de alto.
- **Una pista tiene que ser verdad a cualquier hora,** porque se pide de día y de noche. Cuatro no lo eran en el papel y se cambiaron: la tercera del mapa (de noche mandaba a dormir, y amanecía), la segunda de la vela («con este sol») y la primera y la tercera del rumbo (de día el mapa está en blanco). El revisor no puede mirarlo: se lee cada una pensando en las dos horas.
- **En los datos, los puntos suspensivos se escriben con tres puntos,** como en los demás diálogos, aunque el papel lleve «…».
- **Lo que se lee cuando no queda ningún acertijo no se ve todavía jugando:** en el capítulo 1, tenerlos todos resueltos es haber terminado, y entonces sale el cartel de final.

### Etapa 8

- **La partida empieza en la cubierta,** donde están Lois y el baúl. El camino más corto hasta el final sigue siendo de doce pasos, pero ahora acaba en el muelle, con la amarra.
- **El comienzo son tres pasos:** Lois saluda, dice que el mapa está en el baúl (un destello lo señala) y nombra las tres cosas que hacen falta (sus metas se encienden una tras otra). Su primera frase iba a ser una sola, pero pasaba del largo máximo: se partió justo donde señala el baúl.
- **Lo que se enciende y lo que se señala se repite** mientras no se pase de línea: quien lee despacio mira después. Al pasar, las metas quedan apagadas.
- **El diálogo del comienzo va arriba,** debajo de las metas: abajo taparía el baúl.
- **El final son cuatro pasos:** la cubierta de noche, el timón de cerca, la cubierta que se mece y, al amanecer, el reverso del mapa. Dos se cuentan sobre la cubierta y dos sobre una vista nueva.
- **Cada línea del comienzo y del final es un diálogo aparte,** con una capa invisible encima que se queda con los toques durante `ESPERA_DE_VISTA`. Así un doble toque no se salta una frase, y no hizo falta tocar el diálogo de la campaña. El resto de los diálogos de la aventura sigue como estaba.
- **En el final desaparecen la barra, los letreros, el nombre del lugar y la bandeja.** No responden, y un letrero hacia el muelle no tendría sentido con el barco ya lejos. Quedan las tres metas, encendidas.
- **Durante el final no se puede abrir la pausa,** como en cualquier diálogo. Nadie se queda sin salida: son ocho toques, y el cartel de fin tiene «Salir al menú».
- **Por dónde va el final (`pasoDelFinal`) vive en la escena,** no en lo guardado: dura cuando la escena empieza otra vez al cambiar de hora, y se pierde al recargar. Entonces, con todas las metas listas, sale directamente el cartel.
- **El cartel de fin** lleva el número y el nombre del capítulo, que son datos. Sus botones tardan casi un segundo en responder, porque llega detrás de una fila de toques.
- **Una pieza con imagen que lleva `clave` se puede mover:** su imagen se queda con ese nombre (`getByName`) y se coloca por su centro. El timón es la primera.
- **La lunita del mapa se ve en su reverso,** al revés y muy clara: dice que es el mismo papel sin escribir nada.
- **La pata de Lestat** lleva dos dedos manchados. La mancha no puede quedar suelta en medio de la pata: se leía como un ojo, y la pata, como la cabeza de otro animal.

### Etapa 9

- **La aventura se declara como los minijuegos,** en `src/menu/minijuegos.js` (`AVENTURA_DE_ACERTIJOS`), y usa su misma portada. En el capítulo no cambió nada: solo se le puso una puerta.
- **La estrella no gasta un número de `progreso.js`.** La declaración lleva `completado`, una función que mira la partida guardada con `terminado`, en vez de los `numeros` de los demás juegos. Así tiene estrella también quien terminó el capítulo antes de que la aventura estuviera en el menú. A cambio, al «Volver a empezar» desaparece, y la de la campaña, no.
- **La lista de minijuegos es `EN_LA_LISTA`:** la campaña y después `MINIJUEGOS`. De ella salen las tarjetas y también `menuDe`, que dice a qué menú se vuelve: no pueden contradecirse.
- **Con cinco tarjetas, la lista quedó llena.** Cada una mide 104 de alto (antes, 114) y van de 114 en 114. La letra no bajó: la descripción cabe en dos renglones, de hasta 80 letras. El revisor avisa si se añade un juego más o si una descripción se alarga.
- **Al volver a la lista se pide la música del menú,** como en el menú principal. Antes la campaña salía siempre al menú, que era quien callaba su música: sin esto seguiría sonando en la lista y en los minijuegos.
- **Las reglas no salen solas al empezar,** a diferencia de los demás juegos: se leen con el botón «Reglas» de la portada. Lo que hay que hacer ya lo cuenta Lois en el comienzo. Por eso el texto de su botón («¡A zarpar!») no se ve nunca, y la llave `dias-de-gatos.acertijos.instructivo` se guarda al cerrarlas, pero nadie la lee. Están en los datos porque la declaración es la misma para todos los juegos, y servirán si algún día salen al entrar.
- **«Borrar lo guardado», en el modo desarrollador, olvida también lo que solo está en la memoria** (`borrar`, en `guardado.js`). Sin eso, con una partida de una versión más nueva en el almacén, la estrella y lo jugado seguían ahí. Es lo único que quita una partida más nueva, porque es pedirlo a propósito.
- **La descripción lleva escrito el nombre del capítulo,** que también está en sus datos. El revisor avisa si dejan de coincidir.

## Por decidir

- **La forma de la pantalla.** Hoy el juego mide 540 × 675 en todas partes. Con dibujos más altos cambiarían también los carteles y los diálogos. La etapa 6 siguió en 540 × 675, porque sus imágenes son temporales y no comprometen los dibujos definitivos. Sigue por decidir, con ella, antes de pedirle los lugares; conviene probar pronto la pantalla alta en un teléfono.
- **Avisar cuando la partida no se está guardando.** Pasa si el navegador no deja guardar o si hay una partida de una versión más nueva: se juega, pero al recargar se empieza de nuevo y hoy nadie lo dice. Hay que decidirlo antes de publicar.
- **La música de esta aventura.** La escena todavía no pide ninguna.

## Anotado para más adelante

Sugerencias de la revisión de la etapa 1 que se dejaron fuera a propósito:

- Que una misma pareja de cuerdas pueda cruzarse dos veces, una por encima y otra por debajo. Hoy el dibujo usa siempre el primer cruce declarado.
- Que la comprobación de los cruces sirva para cualquier boceto con cuerdas, no solo para el muelle.
- Llevar a `src/comun` los letreros de salida y el aro del toque, que hoy están copiados de la campaña.
- Lo que se ve en pantalla no lo cubre `npm run comprobar`: cada cartel nuevo se mira a mano.

De la etapa 2:

- La escalera del camarote y la escotilla de la cubierta son solo dibujo: para pasar se toca su letrero, que coge también la mitad de abajo de la escotilla.

De la etapa 3:

- Solo hay sitio para dos letreros de `abajo` con la bandeja debajo, y la franja de la bandeja (los últimos 74 de alto: las casillas y lo que se levanta la seleccionada) no sirve para nada que se toque.
- Al llegar un dibujo de Lois hay que cambiar su `imagen` en los datos: hoy apunta a un recorte que ya usan otros sitios del juego. El salto la voltea si va hacia la derecha, contando con que el dibujo mira a la izquierda (`Persecucion.js`).

De la etapa 4:

- El cuaderno enseña una página cada vez, empezando por la última que se dibujó. Con más de dos, «Otra hoja» puede hacerse largo.

De la etapa 5:

- Con una imagen de la cubierta, las zonas y los puntos de `estrellas` siguen valiendo mientras las estrellas se pinten con código encima de ella. Si vienen dibujadas en otra (una pieza con `imagen` y `brilla`), se miden otra vez.
- Si un capítulo tiene dos cielos distintos, el revisor compara todas las vistas con todos los grupos: habría que escribir qué mapa es de cuál.
- No hay un timón dibujado en la cubierta: Lois dice que lo gira. Desde la etapa 8 se ve de cerca en el final, pero en la cubierta sigue sin estar.

De la etapa 6:

- Lo que salió de la primera prueba a ciegas está en `docs/capitulos/capitulo-1.md` («La primera prueba»), con lo que se podría hacer en cada caso. Nada de eso se cambió.
- Mientras algo vuela (la hoja al cuaderno, un objeto a la bandeja) la pantalla no responde. Al cerrar el mapa la primera vez de noche son 0,87 s, y un toque en las estrellas en ese rato se pierde: parece que ese grupo no es.
- Un gato de `gatos` cuya imagen no haya bajado saldría con el cuadro verde de Phaser: `ponerGatos` no lo mira. Hoy no puede pasar, porque Lois es un recorte que se baja al arrancar; habrá que mirarlo cuando llegue su dibujo.
- En la primera entrada, una petición que se quede colgada deja la pantalla en «Cargando…» hasta que el navegador la corte. No se le puso un límite corto porque con red lenta descartaría imágenes que sí iban a llegar.
- Se mezclan tres maneras de dibujar: lo pintado con volumen (las imágenes), lo plano con borde (lo que es código) y el recorte ovalado de Lois. Se resuelve con los dibujos de ella.

De la etapa 7:

- En la barra de arriba ya no cabe otro botón, y el nombre de un lugar no puede pasar de unas doce letras: el revisor avisa.

De la etapa 8:

- La última meta se guarda antes de que hable el gato, como cualquier acción. Si se recarga justo ahí, se vuelve a abrir en el cartel de fin, sin haber visto el final. Para volver a verlo hay que empezar el capítulo de nuevo.
- «Volver a empezar» borra la partida terminada sin preguntar.
- Los dos gestos son para este capítulo: otro que quiera los suyos los añade a `GESTOS`, en `FinCapitulo.js`, y el revisor los conoce solo.

De la etapa 9:

- Con un segundo capítulo hay que decidir qué dice la tarjeta, cuándo sale la estrella y desde dónde se elige capítulo. Hoy la descripción y `completado` hablan solo del primero.
- La pausa de la aventura no tiene «Reglas»: para leerlas hay que salir a la portada.
- En el modo desarrollador de su portada, «Volver a mostrar las reglas al entrar» no hace nada, porque al entrar no salen.

## Lo que no está verificado

- Si se entiende sin ayuda que la forma pintada en la tapa dice qué banderín mirar. Es la idea del acertijo, y solo se sabe viéndolo jugar.
- Si la bandeja, las metas y los botones caben bien en un teléfono de verdad. En el navegador, a 375 × 812, caben.
- Si se entiende sin ayuda que un objeto se usa tocándolo primero en la bandeja, y que el mapa, en cambio, se abre.
- Si la lunita del mapa basta para pensar en la noche, y si alguien vuelve a abrirlo cuando anochece.
- Si el rumbo es demasiado fácil: son tres grupos, y equivocarse no cuesta nada. En la primera prueba salió a la primera y sin dudar.
- Si se entiende sin ayuda que el «?» da pistas, si alguien se atreve a pedirlas, y si las tres ayudan lo justo: que la primera no lo cuente todo y que con la tercera se salga del atasco.
- Si con el comienzo se entiende qué se busca y qué son las tres metas, y si el final se lee sin prisa: que nadie se lo salte tocando.
- Si quien ya jugaba la campaña la encuentra en «Minijuegos», con su nombre nuevo.
- Todo lo anterior, con una persona: la primera prueba la hizo un agente de IA, que no dice si el capítulo divierte ni si se entiende con el dedo.
- Cuánto tardan en bajar las imágenes de la aventura (2,8 MB) con datos móviles.
- La rapidez del revisor con el capítulo completo. Con capítulos inventados de tres lugares, el día y la noche y diez acciones (6144 estados), el recorrido tardó unas dos décimas de segundo; con doce acciones se pasa del tope. Con objetos hay más que probar en cada estado: el capítulo 1 con cuatro objetos inventados de más (2673 estados) tardó cerca de un segundo. El capítulo 1 tenía 140 estados en la etapa 4 y tiene 284 en la 5; el revisor entero tarda menos de un segundo.
