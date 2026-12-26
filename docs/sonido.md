# Música y sonidos: guía para quien compone

Esta guía es para el músico que se suma al juego. Dice qué hace falta, cómo entregarlo y, si quiere integrarlo él mismo, cómo pasar de Unity a este proyecto.

Escrita el 2026-12-25. **Hoy el juego solo tiene sonidos de prueba**, hechos con código (ver «Lo temporal»): ya está construido por dónde entra el sonido y falta la música de verdad. Lo que aquí se llama «por crear» todavía no existe. Los números son una propuesta revisada con dos asesores; se ajustan cuando se oiga la primera pieza dentro del juego.

## El juego, en un minuto

- **Qué es:** «Días de gatos», un juego que se abre en el navegador del teléfono. Tiene una campaña de encargos con dos gatos, Lois y Lestat, y cuatro minijuegos. Se juega aquí: https://vacarearce.github.io/MY_OctubreJuego1/
- **Cómo se ve:** todo sale de las ilustraciones de **mayedecolores**, dibujadas a mano. Es un juego tranquilo y tierno.
- **Qué viene:** una aventura de acertijos con una historia larga, «El mapa de la capitana» (`docs/vision.md` y `docs/historia.md`). Se juega pensando y leyendo, sin prisa.
- **En qué idiomas:** español e inglés.

## Lo que la música tiene que cuidar

1. **Acompaña a los dibujos.** El arte de ella manda; la música lo arropa. Conviene que suene hecha a mano, como los dibujos. Qué instrumentos, se decide entre los tres.
2. **Deja leer.** En la campaña y en la aventura se leen diálogos todo el rato: ahí, sin melodías que pidan atención.
3. **Se oye muchas veces.** Cada pieza se repite en bucle durante minutos. Nada insistente ni con un final que anuncie la vuelta.
4. **Suena en el altavoz de un teléfono.** Por debajo de unos 120 Hz casi no se oye. La mezcla se comprueba en un teléfono, a volumen bajo y en mono.
5. **Mucha gente juega en silencio.** El sonido suma, pero nunca hace falta: ningún acertijo puede depender solo de oír algo.
6. **Sin letra.** El juego está en dos idiomas. Si hay voz, que no diga palabras.

## Qué hace falta

Por tandas, para oír pronto el juego con sonido y no hacerlo todo antes de saber si funciona.

### Primera tanda: lo mínimo para que el juego suene

| Clave | Qué es | Dónde suena | Duración | Bucle |
|---|---|---|---|---|
| `musica-menu` | El tema del juego | Menú y portadas | 60 a 90 s | Sí |
| `musica-dia` | Explorar con calma | La campaña, de día | 60 a 120 s | Sí |
| `musica-noche` | El mismo tema, más quieto | La campaña, de noche | 60 a 120 s | Sí |
| `musica-minijuego` | Más viva, con pulso | Los cuatro minijuegos | 30 a 60 s | Sí |
| `musica-final` | Un cierre | El final de la campaña | 15 a 30 s | No |

| Clave | Cuándo suena |
|---|---|
| `efecto-tocar` | Al tocar un botón |
| `efecto-cartel` | Al abrir o cerrar un cartel (reglas, pausa, mapa, encargos) |
| `efecto-dialogo` | Al pasar al siguiente texto de un diálogo |
| `efecto-recoger` | Al recoger un objeto: entra en la bandeja «Llevas» |
| `efecto-encargo` | Al cumplir un encargo |
| `efecto-lugar` | Al pasar de un dibujo a otro |
| `efecto-anochece` | Al cambiar de día a noche, y al revés |
| `efecto-acierto` | Un acierto en un minijuego |
| `efecto-fallo` | Un fallo: suave, que no regañe |
| `efecto-corazon` | Al perder una vida |
| `efecto-ganar` | Al terminar bien un nivel |
| `efecto-perder` | Al quedarse sin vidas |

### Segunda tanda: lo propio de cada minijuego

- **¿Dónde están los gatos?:** un gato se asoma; atrapado, se sorprende; se escapa y se burla.
- **La cosecha:** algo cae en la canasta; cae lo que no era.
- **El jardín:** sembrar, regar, «¡lista!», cosechar, una postal nueva en el álbum.
- **La pesca:** lanzar el anzuelo, pica («!»), la lucha, la captura, el pez que se escapa.
- **Las voces de los gatos:** maullidos cortos para los diálogos. Lois es hiperactiva y Lestat, tranquilo: de tres a cinco distintos por gato, para que no cansen.

### Tercera tanda: la aventura nueva

Depende de la historia, que todavía se está escribiendo: el tema de «El mapa de la capitana», una música por parada del viaje, y los sonidos de pedir una pista, resolver un acertijo y terminar un capítulo.

## Cómo entregar

**Los originales**

- En **WAV de 24 bits a 48 kHz** (o a 44,1, pero todo igual). La música, en estéreo; los efectos, en mono.
- Los originales no van en el repositorio, porque pesan: van a una carpeta compartida (por acordar).
- Con cada pieza de música: tempo, compás, tonalidad, cuántos compases dura y dónde empalma el bucle.

**Los bucles**

- Tienen que empalmar sin que se note. La cola de la reverberación del final va impresa al principio.
- El empalme se comprueba con el archivo ya comprimido y dentro del juego, en un iPhone y en un Android: al comprimir puede aparecer un silencio que en el WAV no estaba.

**El volumen**

- Todas las músicas, al mismo nivel entre sí. Propuesta: **−18 LUFS integrados**, con picos por debajo de −1,5 dBTP. Los asesores dieron entre −23 y −18; se afina oyendo.
- Los efectos se equilibran de oído contra una música de referencia, por familias (interfaz, aciertos, voces). El juego baja después la música donde haga falta.
- Los efectos empiezan sin silencio delante.

**Los nombres**

- En minúsculas, sin espacios ni acentos, con guiones: `musica-dia.wav`, `efecto-recoger.wav`, `voz-lois-2.wav`.
- El nombre es la clave con la que el juego lo llama. Una vez publicado, no se cambia.

**Lo que entra en el juego**

- Cada sonido va en **dos formatos: `.ogg` y `.m4a`** (por dentro, Vorbis y AAC). No todos los iPhone leen OGG: el juego prueba primero el `.ogg` y, si el teléfono no lo entiende, usa el `.m4a`. MP3 no, porque rompe los bucles.
- La música, a 96–128 kbps; los efectos, a unos 64 kbps en mono.
- **El peso importa.** Todos los dibujos del juego pesan hoy 4,8 MB. La meta es que todo el sonido pese menos de 8 MB.
- La conversión la hará un script del proyecto (por crear), para que todo salga igual. Si prefiere exportar él, se acuerdan los ajustes.

**Lo temporal**

Vale la misma regla que con los dibujos: mientras llega una pieza suya se puede usar un sonido temporal, pero se anota aquí y nunca se presenta como suyo. Para que no se confunda, el archivo de un temporal se llama `temporal-<clave>` y su renglón en `src/comun/sonidos.js` lleva `temporal: true`.

Los cuatro de hoy son sonidos de prueba hechos con código (`node herramientas/sonido_de_prueba.mjs`): sirven para comprobar por dónde entra el sonido, no quieren ser música. Suenan en el juego tal como está: si se publica una versión antes de tener los de verdad, saldría con ellos. Para callar uno sin tocar nada más, se deja su renglón con `archivos: []` y se borra su archivo.

| Qué | Temporal en uso | Estado |
|---|---|---|
| `efecto-tocar` | `temporal-efecto-tocar.wav`: un «tic» de 0,09 s | en el juego desde el 2026-12-25 |
| `efecto-recoger` | `temporal-efecto-recoger.wav`: dos notas que suben, 0,37 s | en el juego desde el 2026-12-25 |
| `musica-dia` | `temporal-musica-dia.wav`: un bucle de ocho notas, 4 s | en el juego desde el 2026-12-25 |
| `musica-noche` | `temporal-musica-noche.wav`: un bucle de seis notas, más graves y más lentas, 4,8 s | en el juego desde el 2026-12-25 |

Al llegar el sonido de verdad: se copian sus dos archivos, se cambia su renglón, se borra el temporal y se tacha aquí.

## De Unity a este proyecto

El juego está hecho con **Phaser 3**, en JavaScript, y corre en el navegador. Lo que cambia, en lo que toca al sonido:

| En Unity | Aquí |
|---|---|
| El editor y el Inspector | No hay editor visual: el juego es código y archivos de datos, que se abren con un editor de texto. |
| C# | JavaScript. Los nombres y los comentarios del proyecto están en español. |
| Una escena, con sus objetos | Una escena es una pantalla del juego escrita en código (`preload` carga, `create` arma). |
| `AudioClip` | Un archivo en `public/sonido/` y su renglón en la lista `src/comun/sonidos.js`. El juego lo carga solo. |
| `AudioSource` | `ponerMusica('musica-dia')`. No se cuelga de un objeto de la escena: la música es del juego entero y sigue sonando al cambiar de pantalla. |
| `PlayOneShot` | `sonar('efecto-recoger')`. |
| `AudioMixer` y sus grupos | No existe. Cada sonido tiene su volumen en la lista, y hay dos grupos, música y efectos, que quien juega enciende y apaga en «Opciones». |
| Efectos en vivo (reverberación, ecualizador) | No hay: van impresos en el archivo. |
| Snapshots | No existen. Los cambios se hacen con fundidos de volumen. |
| Sonido 3D, `AudioListener` | No hace falta: el juego es plano. Como mucho, izquierda y derecha (`pan`). |
| Ajustes de importación | Se deciden al exportar. Cada archivo se descarga por internet y se descomprime entero en la memoria: un minuto en estéreo ocupa unos 20 MB. |
| Darle a «Play» | `npm run dev` y abrir el navegador. Al guardar un archivo, la página se recarga sola. |

Tres cosas que son del navegador y en Unity no pasan:

- **No suena nada hasta el primer toque.** Phaser lo resuelve solo, pero la música del menú no puede empezar antes de que toquen la pantalla.
- **Al salir de la pestaña, el sonido se pausa.** Hay que probar que al volver sigue bien.
- **Un iPhone con el interruptor de silencio puesto** normalmente no deja sonar una página. Se comprueba en un teléfono de verdad.

## Si quiere integrarlo él mismo

No es necesario para aportar: con componer y entregar, alcanza. Si quiere, hay tres niveles, y cada uno sirve sin el siguiente.

1. **Solo componer.** Entrega los WAV y sus datos. No toca el proyecto.
2. **Oír su música en el juego.** Instala Node, descarga el proyecto, corre `npm install` y `npm run dev`, copia sus archivos a `public/sonido/` y pone su renglón en la lista (`src/comun/sonidos.js`). Con eso ya suenan los sonidos que el juego llama (ver «Dónde suena ya»). Aprende lo básico de Git: su rama, un commit y un pull request.
3. **Decidir cuándo suena cada cosa.** Añade las llamadas en las escenas (`sonar('efecto-recoger')`, `ponerMusica('musica-noche')`) y ajusta volúmenes y fundidos. Aprende JavaScript básico y a leer una escena de Phaser.

Los pasos, uno por uno, están en `docs/guia.md`, en «Agregar un sonido».

Para no romper nada:

- Trabaja en su propia rama y, antes de pedir que se junte, corre `npm run comprobar`.
- No toca las ilustraciones ni los archivos que se generan solos (`docs/mapa.md`, `docs/referencia.md`, `docs/bitacora.md`).
- El resto de reglas del proyecto está en `CLAUDE.md` y las recetas, en `docs/guia.md`.

### Lo que ya está construido

La tubería del sonido (idea 10.a) se hizo el 2026-12-25. Con ella son posibles los niveles 2 y 3:

- `public/sonido/`: la carpeta de la música y los efectos. Hoy tiene los cuatro temporales.
- `src/comun/sonidos.js`: la lista de sonidos, como `src/comun/arte.js` lo es de los dibujos nuevos. Cada renglón dice la clave, si es música o efecto, sus archivos y su volumen.
- `src/comun/sonido.js`: el único módulo por el que pasa todo. `sonar(clave)` hace sonar un efecto y `ponerMusica(clave)` deja sonando una pieza. La campaña reinicia su escena al cambiar de dibujo, así que la música no vive en la escena: la lleva el módulo, que no corta una pieza que ya está sonando y funde de una a otra en un segundo y medio.
- En «Opciones» se encienden y se apagan la música y los efectos por separado. Se recuerda, como el idioma. Todo empieza encendido.
- Los efectos se descargan al arrancar. Cada música se descarga cuando se pide y se suelta de la memoria cuando deja de sonar.
- Si el sonido del navegador está dormido (antes del primer toque, o al volver de otra aplicación), un efecto que se pida se pierde, para que no suenen todos juntos al despertar. Una música que se pida entonces empieza en cuanto se pueda oír.
- `npm run comprobar` falla si a un sonido le falta un archivo o uno de sus dos formatos, si el nombre no es el de su clave, si sobra un archivo en la carpeta o si todo el sonido pasa de 8 MB.

### Dónde suena ya

| Clave | Dónde lo llama el juego | Hoy |
|---|---|---|
| `musica-menu` | Al entrar en el menú principal y en la lista de minijuegos | todavía no existe: los dos quedan en silencio |
| `musica-dia` | En la campaña, de día | temporal |
| `musica-noche` | En la campaña, de noche | temporal |
| `efecto-tocar` | Al tocar cualquier botón | temporal |
| `efecto-recoger` | Cuando un objeto entra en la bandeja «Llevas» | temporal |

La música de la campaña sigue sonando en el minijuego que se abre desde un encargo y en el final, y se calla al volver a la lista de minijuegos, que es donde está su tarjeta. Los demás sonidos de la primera tanda todavía no tienen llamada: se añade al llegar cada uno (10.b).

### Lo que falta

- **Probarlo en teléfonos de verdad**, un iPhone y un Android. Hasta ahora solo se probó en el navegador de un computador. Hay que mirar: que suene tras el primer toque, que la música siga bien al volver de otra pestaña o de la pantalla bloqueada, qué pasa con el interruptor de silencio del iPhone y que los bucles empalmen.
- **El script que convierte** los WAV a `.ogg` y `.m4a`. Necesita un programa que hoy no está instalado (`ffmpeg`).
- **Un volumen que se pueda graduar.** Hoy cada grupo solo se enciende o se apaga.

## Música que cambia

- **Para empezar:** el día y la noche son dos piezas distintas y el juego funde de una a otra. Ya funciona así, en un segundo y medio (`FUNDIDO`, en `src/comun/sonidos.js`). Es lo más ligero y nunca se desacompasa.
- **Más adelante, si hace falta:** capas que entran y salen. Como mucho dos, exactamente del mismo largo y arrancadas a la vez; si la segunda arranca cuando pasa algo, pierde el compás.
- **Cuándo no vale la pena:** donde se lee mucho (basta bajar el volumen), en minijuegos cortos, o si se pasa del peso: cada capa es otro archivo entero.

## Para hablar con él

- **El estilo:** qué instrumentos y qué referencias, viendo los dibujos con ella.
- **Que su música será pública.** El juego está en un sitio abierto y el repositorio también es público: cualquiera puede descargar los archivos. ¿Está de acuerdo?
- **Los derechos:** que las muestras y los instrumentos que use permitan publicarla, y con qué permiso queda su música en el juego.
- **Cómo quiere firmar** en los créditos.
- **Hasta dónde quiere llegar:** solo componer, o también integrar.
- **Cuánto puede hacer y cuándo**, para ordenar las tandas.
- **Dónde se guardan los originales.**
