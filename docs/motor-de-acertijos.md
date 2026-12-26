# El motor de los acertijos: el plan

Cómo se construye la aventura de acertijos («El mapa de la capitana»): qué archivos tiene, cómo se escribe un capítulo como datos y en qué etapas se hace. Lo que el juego busca está en `docs/vision.md`; el primer capítulo, en `docs/capitulos/capitulo-1.md`.

Aprobado el 2026-12-25. Lo preparó un agente de planificación y se ajustó con la crítica de dos asesores. Se actualiza al cerrar cada etapa.

## En corto

- El motor es nuevo y va aparte de la campaña de encargos, que no se toca.
- Cada capítulo es un archivo de datos. Las reglas sirven para cualquier capítulo.
- Un revisor recorre todas las partidas posibles y avisa si alguna se queda sin final.
- Se hace en nueve etapas, y cada una se puede jugar de principio a fin.
- Hasta la última etapa no sale en el menú: se abre con `?nivel=Acertijos` en la dirección.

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
| `src/juegos/acertijos/capitulos/capitulo-1-bocetos.js` | Los dibujos temporales del capítulo 1, descritos con formas | 1 |
| `src/juegos/acertijos/Boceto.js` | Pone la imagen de un lugar o de una meta; si no existe, pinta su boceto | 1 |
| `src/juegos/acertijos/cuerdas.js` | La curva de las cuerdas y dónde se cruzan, sin Phaser | 1 |
| `src/juegos/acertijos/encaje.js` | La única función que pasa del dibujo a la pantalla, y al revés | 1 |
| `src/comun/formas.js` | Dice si un toque cae dentro de una forma. Sale de `aventura/reglas.js` | 1 |
| `src/comun/textos/acertijos.js` | Los textos de interfaz | 1 |
| `herramientas/revisar_acertijos.mjs` | El revisor; es un paso más de `npm run comprobar` | 1 y 2 |
| `Bandeja.js`, `Candado.js`, `Cuaderno.js`, `Vista.js`, `Pistas.js`, `FinCapitulo.js` | Las piezas de cada etapa | 3 a 8 |

De la campaña se aprovechan tal cual `aventura/dialogo.js` y `aventura/personajes.js`. Mover la función de las formas a `src/comun/formas.js` es lo único que cambia en la campaña.

## Cómo se escribe un capítulo

Un capítulo tiene: `clave`, `dibujo` (el tamaño del sistema de coordenadas), `empieza` (el lugar inicial), `entrada` (el diálogo del principio), `lugares`, `objetos`, `vistas`, `cuaderno`, `metas` y `acertijos`.

**Las coordenadas se miden sobre el dibujo, no sobre la pantalla.** El capítulo dice cuánto mide su dibujo (hoy, 540 × 675) y una sola función lo pasa a la pantalla. Si los dibujos nuevos acaban siendo más altos, cambian ese tamaño y esa función, no las zonas.

- **Lugar:** `nombre`, `fondo`, `salidas`, `zonas`, `gatos` y `capas` (imágenes que se ponen encima cuando se cumple su `requiere`).
- **Zona:** `clave`, `forma`, y lo que pasa al tocarla:
  - `acciones`: cosas que se hacen **una sola vez**. Cada una tiene `clave`, `requiere` y lo que cambia: `da` (un objeto), `dibuja` (una página del cuaderno) y `dice`.
  - `interruptor`: algo que se puede hacer **las veces que se quiera** y nunca queda «hecho». La hamaca es un interruptor que cambia el día por la noche.
  - `vista`: lo que se abre de cerca.
  - `mirar`: lo que se dice cuando no queda nada por hacer.
- **Elegir una:** un grupo de zonas grandes (los postes, las estrellas, a dónde apuntar la luz). Una es la `buena`; cada una de las otras tiene lo que `responde` al equivocarse. Tocar una ya es intentarlo.
- **Objeto:** `clave`, `nombre`, `icono`. Para usarlo se toca en la bandeja, queda seleccionado, y después se toca dónde. No se arrastra.
- **`requiere`:** puede pedir `lugar`, `momento` (día o noche), `tiene` (un objeto), `usando` (el objeto seleccionado), `hecho` y `sinHacer` (acciones).
- **Meta:** `clave`, `icono` y `listaCon` (la acción que la deja lista).
- **Acertijo:** `clave`, `nombre`, `seResuelveCon`, `seApoyaEn`, `requiere` (para no ofrecer su pista antes de tiempo) y sus tres `pistas`.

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

**Lo que no cabe en datos** y se programa una vez: el candado de ruedas (sirve para otros capítulos), el final animado y gestos sueltos, como la cesta que se ladea.

## Las reglas

En `reglas.js`, sin Phaser. Reciben primero el capítulo y **nunca cambian lo que reciben**: devuelven un estado nuevo.

| Función | Qué devuelve |
|---|---|
| `crearPartida(cap)` | El estado inicial |
| `seCumple(cap, estado, requiere, usando)` | Sí o no |
| `llevados`, `paginas`, `metas`, `terminado` | Lo que se lleva, el cuaderno, qué metas están listas y si lo están todas |
| `zonaEn(cap, estado, x, y)` | La zona que hay ahí, o nada |
| `irA(cap, estado, destino)` | El estado nuevo |
| `tocar(cap, estado, clave, usando)` | `{ estado, resultado }`: qué pasó, qué se dice y si se abre una vista |
| `resolver(cap, estado, accion, respuesta)` | Lo mismo, y si se acertó. Es para el candado |
| `acertijosAbiertos(cap, estado)` | Los que ya se pueden intentar y siguen sin resolver |
| `pedirPista(cap, estado, acertijo)` | La pista que toca y por cuál paso va |

## La interfaz: un solo modo

La escena está siempre en un modo: explorando, con un objeto seleccionado, en un diálogo, en una vista de cerca, en el candado, en el cuaderno, en las pistas o en el final. Solo responde lo que es de ese modo, y durante un cambio de lugar no responde nada. Así un toque no atraviesa un cartel ni cae en medio de una animación.

## El guardado

- **Llave:** `dias-de-gatos.acertijos`.
- **Forma:** `{ version: 1, actual: 'capitulo-1', capitulos: { 'capitulo-1': { lugar, momento, hechas, pistas } } }`.
- **Se guarda lo que se hizo, no lo que resulta.** El inventario, el cuaderno y las metas se calculan a partir de `hechas`: así no pueden contradecirse.
- **No se guarda** lo que es solo de la pantalla: el objeto seleccionado, la vista abierta o la posición de las ruedas.
- **Si los datos cambian después de publicar:** al cargar se quitan las acciones que ya no existan y, si el lugar ya no existe, se vuelve al inicial. No se «repite» la partida. Un cambio que rompa partidas guardadas sube `version` y lleva su función que convierte las viejas; antes de convertir se guarda una copia.
- **Una partida de una versión más nueva no se toca nunca.** Si la `version` guardada es mayor que la que conoce el código, no se escribe en el almacén: se juega una partida que solo dura mientras la página esté abierta, y la más nueva queda como estaba. Hace falta porque las versiones antiguas del juego se siguen abriendo en la misma dirección web y comparten lo guardado, y su código ya no se puede corregir. Se mira en cada guardado, por si la partida más nueva la escribió otra pestaña.

## El revisor

`herramientas/revisar_acertijos.mjs`. Usa las mismas reglas que el juego, no una copia.

- **Los datos:** que no falte ningún campo, que toda clave nombrada exista, los textos en los dos idiomas, las formas dentro del dibujo y del tamaño mínimo de toque, una sola opción buena y una respuesta para cada error, tres pistas por acertijo y que no haya dos acciones a la vez sin orden.
- **El recorrido** (etapa 2): desde el inicio prueba todo lo que se puede hacer y apunta cada estado (lugar, momento y acciones hechas). Después comprueba que desde cada uno se llega al final. Si alguno no llega, muestra el camino hasta él.
- **Que cada acertijo haga falta:** sin su acción no se puede terminar.
- **El guardado:** guardar y cargar devuelve la misma partida; una partida con claves desconocidas no rompe nada; una de una versión más nueva queda intacta, igual que la partida de la campaña.
- **El propio revisor:** con un capítulo pequeño de prueba y un error puesto a propósito cada vez, comprueba que avisa. Una comprobación nueva de los datos lleva su error en esa lista (grupo 8).
- **El candado** (etapa 4): prueba todas las combinaciones y solo una abre.
- **Si hay demasiados estados,** el resultado es «verificación incompleta», no «todo bien».
- **Un capítulo con trampa,** hecho a propósito, prueba que el revisor detecta un atasco.

**No demuestra** que un acertijo se entienda o divierta, ni que una zona no quede tapada por un dibujo, ni que el poste bueno coincida con lo dibujado. Eso se mira jugando.

## Las etapas

Todas terminan con `npm run docs`, `npm run comprobar` y una partida entera a mano, en tamaño de teléfono y en los dos idiomas.

| Etapa | Qué se puede jugar al terminarla | Arte | Estado |
|---|---|---|---|
| 1 · El esqueleto y la amarra | Ir del muelle a la cubierta, elegir el poste, cartel de final provisional, guardar y recargar | Formas con código | Hecha el 2026-12-25. Falta probarla en un teléfono |
| 2 · Día y noche | La hamaca, el camarote y el recorrido del revisor | El velo de noche que ya existe | |
| 3 · La vela | La bandeja y el espejo: dos acertijos | Recortes de gatos que ya existen | |
| 4 · El baúl | El candado y el cuaderno: tres acertijos | Banderines con código | |
| 5 · El mapa y el rumbo | La vista del mapa y las estrellas: los cinco acertijos | Estrellas con código | |
| 6 · Arte temporal | Lo mismo, con imágenes hechas con IA. Lo juega alguien que no sepa las respuestas | Imágenes con IA | |
| 7 · Las pistas | Pedirlas y releerlas | Ninguno | |
| 8 · Comienzo y final | La historia completa del capítulo | El reverso del mapa | |
| 9 · El menú | Entrar desde la portada; la campaña pasa a ser «La primera aventura» | Una miniatura | |

La etapa 6 va antes de pulir las pistas y el final porque ver jugar a alguien puede cambiar los acertijos.

## Lo que se precisó al construir

### Etapa 1

Lo que el plan no decía o decía de otra manera:

- **El fondo de un lugar y el icono de una meta** son un nombre. Si el juego tiene una imagen con ese nombre, la usa; si no, pinta el boceto que se llama igual. Para cambiar un boceto por un dibujo no se tocan las zonas ni la escena.
- **Una salida** lleva `hacia`, `lado` y `donde`: en qué parte de ese borde va el letrero, medido sobre el dibujo.
- **`requiere` en una zona o en un grupo** dice si existe. Servirá para las estrellas, que solo salen de noche. Por ahora admite `lugar`, `momento`, `hecho` y `sinHacer`; `tiene` y `usando` llegan con los objetos (etapa 3), y con ellos el parámetro `usando` de `tocar` y `seCumple`.
- **`mirar` en un grupo «elegir una»** es lo que se dice al tocar cualquiera de sus opciones cuando ya se acertó. Sin él, no pasa nada.
- **`pistas`** es `{ clave del acertijo: cuántas se han pedido }`. Hasta la etapa 7 está vacío, y al cargar se descarta lo que traiga: esa etapa tiene que enseñarle a `limpiar`, en `guardado.js`, a conservarlo.
- **Los campos que todavía no se usan** (`entrada`, `objetos`, `vistas`, `cuaderno`, `acertijos`, `gatos`, `capas`, `acciones`, `interruptor`) no están en los datos, y el revisor los rechaza como desconocidos. Cada etapa añade los suyos a la lista `CAMPOS` del revisor.
- **Una partida terminada** muestra el final otra vez al volver a abrirla. El cartel provisional tiene además «Empezar de nuevo».
- **Hay un modo más, la pausa,** aparte de los que nombra «un solo modo».
- **El revisor sí comprueba el poste bueno, pero solo en el boceto:** sigue las cuerdas y avisa si la del barco no empieza en su argolla (la pieza con `clave: 'argolla'`) o no llega a la opción `buena`. Con una imagen en su lugar, eso vuelve a mirarse jugando.

## Por decidir

- **La forma de la pantalla.** Hoy el juego mide 540 × 675 en todas partes. Con dibujos más altos cambiarían también los carteles y los diálogos. Hay que decidirlo, con ella, antes de la etapa 6; conviene probar pronto la pantalla alta en un teléfono.
- **Cómo se piden las pistas.** La propuesta: un botón que muestra los acertijos abiertos; al elegir uno, habla el gato.
- **El final, de noche.** El barco sale de noche, pero la última meta puede ser la vela, que se hace de día. La propuesta: que el final empiece anocheciendo en la cubierta.
- **Qué pasa si se abre el candado probando,** sin haber mirado los banderines. La propuesta: se permite.
- **Avisar cuando la partida no se está guardando.** Pasa si el navegador no deja guardar o si hay una partida de una versión más nueva: se juega, pero al recargar se empieza de nuevo y hoy nadie lo dice. Hay que decidirlo antes de publicar.
- **La música de esta aventura.** La escena todavía no pide ninguna.

## Anotado para más adelante

Sugerencias de la revisión de la etapa 1 que se dejaron fuera a propósito:

- Que una misma pareja de cuerdas pueda cruzarse dos veces, una por encima y otra por debajo. Hoy el dibujo usa siempre el primer cruce declarado.
- Que la comprobación de los cruces sirva para cualquier boceto con cuerdas, no solo para el muelle.
- Llevar a `src/comun` los letreros de salida y el aro del toque, que hoy están copiados de la campaña.
- Lo que se ve en pantalla no lo cubre `npm run comprobar`: cada cartel nuevo se mira a mano.

## Lo que no está verificado

- Si la bandeja, las metas y los botones caben bien en un teléfono.
- La rapidez del revisor con el capítulo completo.
