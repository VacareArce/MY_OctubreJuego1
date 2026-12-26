# Rumbo: qué sigue

Aquí se ordenan las ideas. Los archivos de `docs/ideas/` siguen siendo el depósito: una idea puede quedarse allí para siempre sin volverse compromiso. Lo que el juego busca está en `docs/vision.md`.

Escrito el 2026-12-25. Se reordena cada vez que se cierra algo.

## Ahora

Lo que está en marcha: como mucho una cosa por carril, porque cada una depende de alguien distinto. (En el de código no hay nada en marcha: la aventura de acertijos, la tubería del sonido y la idea 6 ya están hechas y esperan una prueba en un teléfono de verdad.)

### Arte · Los peces nuevos de la pesca

- **Qué cambia para quien juega:** los seis peces que hoy son siluetas de un color pasan a ser dibujos de mayedecolores.
- **Qué queda fuera:** las reglas de la pesca y los tres objetos que ya son recortes suyos.
- **Cómo se sabe que está:** en la lucha, en la libreta y en el cartel de captura se ve su dibujo, y `docs/arte.md` los marca «puesto en el juego».
- **Preparado el 2026-12-25:** ya existe dónde va el arte nuevo (`public/arte/` y `src/comun/arte.js`). Falta recibir los dibujos; los pasos para ponerlos están en `docs/arte.md`.

### Música · 10.b: acordar con él la primera tanda

Se suma un músico. Hoy el juego no tiene ningún sonido.

- **Qué cambia para quien juega:** el juego empieza a sonar: una música en el menú, otra de día y otra de noche en la campaña, otra en los minijuegos, y doce efectos.
- **Qué queda fuera:** lo propio de cada minijuego, las voces de los gatos y la música de la aventura nueva.
- **Cómo se sabe que está:** él tiene la guía (`docs/sonido.md`), está hablado lo de «Para hablar con él» y existe una primera pieza para oírla en un teléfono.
- **Ya está preparado dónde entra el sonido** (10.a, en el carril de código): con una pieza suya en la mano, se sigue «Agregar un sonido», en `docs/guia.md`.

### Esperando un teléfono y a una persona · Idea 9: la aventura de acertijos, capítulo 1

El plan completo, con sus nueve etapas, está en `docs/motor-de-acertijos.md`. Aprobado el 2026-12-25.

**Las etapas 1 a 4 (el esqueleto y la amarra, el día y la noche, la bandeja y el espejo, y el baúl con el cuaderno) se hicieron el 2026-12-25. Falta probarlas en un teléfono de verdad,** sobre todo para saber si se entiende sin ayuda que la hamaca se puede tocar, que un objeto se toca primero en la bandeja y que la forma de la tapa del baúl dice qué banderín mirar.

**La etapa 5 (el mapa y el rumbo) se hizo el 2026-12-26: con ella se juegan los cinco acertijos del capítulo 1. Falta probarla en un teléfono de verdad,** sobre todo para saber si la lunita del mapa basta como pista y si el rumbo resulta demasiado fácil. La construyó un agente, la leyó un revisor y se jugó en el navegador.

**La etapa 6 (el arte temporal y la primera prueba) se hizo el 2026-12-26: los tres lugares se ven con 19 imágenes temporales hechas con IA, y el capítulo lo jugó entero, sin conocer las respuestas, un agente de IA. Falta que lo juegue una persona, y probarlo en un teléfono de verdad.** Lo que salió de la prueba, y cómo hacerla con una persona, está en `docs/capitulos/capitulo-1.md`: no se cambió nada todavía, es la lista para decidir. También falta enseñarle las imágenes a ella antes de publicar una versión que las lleve.

**La etapa 7 (las pistas) se hizo el 2026-12-26: un botón «?» enseña los acertijos que se pueden intentar y, al elegir uno, un gato da una pista; son tres por acertijo y las pedidas se pueden releer. Falta probarla en un teléfono de verdad,** y ver con una persona si las pistas ayudan sin dar la respuesta demasiado pronto. La construyó un agente, la leyó un revisor y se probó en el navegador.

**La etapa 8 (el comienzo y el final) se hizo el 2026-12-26: la partida empieza en la cubierta, donde Lois cuenta qué se busca y nombra las tres metas, y al tenerlas listas se cuenta el final (anochece, el timón, el barco sale y, al amanecer, el reverso del mapa) hasta el cartel de fin del capítulo. Falta probarla en un teléfono de verdad,** y ver con una persona si el comienzo basta para saber qué hacer. La construyó un agente, la leyó un revisor y se jugó en el navegador.

**La etapa 9 (la entrada en el menú) se hizo el 2026-12-26: con ella están hechas las nueve etapas del plan. La aventura, «El mapa de la capitana», es la primera tarjeta del menú, y la campaña, con el nombre «La primera aventura», está en la lista de minijuegos. No se publicó ninguna versión.** Antes de publicar falta enseñarle a ella las imágenes temporales, que la juegue una persona en un teléfono de verdad, decidir qué se cambia de lo que salió de la primera prueba (`docs/capitulos/capitulo-1.md`) y decidir cómo se avisa cuando la partida no se está guardando.

La ficha de la etapa 9:

- **Qué cambia para quien juega:** al abrir el juego, la primera tarjeta del menú es la aventura nueva, «El mapa de la capitana», con su portada (qué es, cómo se juega y empezar); desde ahí se juega el capítulo 1. La campaña de encargos pasa a llamarse «La primera aventura» y está en la lista de minijuegos, la primera. Las partidas guardadas de las dos siguen ahí.
- **Qué queda fuera:** publicar una versión (antes falta enseñarle a ella las imágenes temporales, probarla en un teléfono y con una persona, y decidir cómo se avisa cuando la partida no se está guardando); lo que salió de la primera prueba; y más capítulos.
- **Cómo se sabe que está:** `npm run comprobar` pasa; desde el menú se entra en la aventura, se juega y se vuelve; la campaña se abre desde la lista y vuelve a ella, también al terminarla y al volver de un minijuego que se juega por un encargo; las cinco tarjetas de la lista caben y se tocan bien en un teléfono, en los dos idiomas; `?nivel=Acertijos` sigue funcionando; y no se pierde nada de lo guardado.

### Esperando un teléfono · 10.a: la tubería del sonido

**Hecha en el código el 2026-12-25. Falta probarla en un teléfono de verdad** antes de darla por cerrada. Es lo que le faltaba al carril de la música para poder oír una pieza dentro del juego.

- **Qué cambia para quien juega:** el juego puede sonar. En «Opciones» se encienden y apagan la música y los efectos por separado, y el juego lo recuerda. Mientras llega la música de verdad se oyen sonidos de prueba hechos con código: uno al tocar un botón, otro al recoger un objeto y un bucle en la campaña, uno de día y otro de noche.
- **Qué queda fuera:** la música y los efectos definitivos (10.b), los sonidos propios de cada minijuego y las voces de los gatos (10.c), la música por capas (10.e), el script que convierte los WAV del músico a `.ogg` y `.m4a` (10.f) y un volumen que se pueda graduar (10.g).
- **Cómo se sabe que está:** `npm run comprobar` pasa; con `npm run dev` se oye el sonido de prueba al tocar un botón; se apaga desde «Opciones» y sigue apagado al recargar; no suena nada antes del primer toque; al cambiar de dibujo en la campaña la música sigue sin volver a empezar; y la consola no muestra errores. Todo esto se comprobó el 2026-12-25 en el navegador de un computador, mirando lo que el juego mandaba a sonar: nadie lo ha escuchado todavía con sus oídos.
- **Falta, en un iPhone y en un Android:** que suene tras el primer toque, que la música siga bien al volver de otra pestaña o de la pantalla bloqueada, qué pasa con el interruptor de silencio del iPhone y que los bucles empalmen. La lista está en `docs/sonido.md`, en «Lo que falta».
- **Por decidir antes de publicar una versión:** si sale con los sonidos de prueba o en silencio (`docs/sonido.md`, «Lo temporal»).

### Esperando un teléfono · Idea 6: textos y elementos más grandes en móvil

**Hecha en el código el 2026-12-25. Falta probarla en un teléfono de verdad** antes de darla por cerrada.

- **Qué cambia para quien juega:** los diálogos, la guía, las reglas y los carteles se leen sin esfuerzo en el teléfono, y los botones y rótulos pequeños (pausa, mapa, salidas, «?», «versiones», «← Menú») se aciertan al primer toque.
- **Qué queda fuera:** usar el alto libre del teléfono (el juego ocupa el 58 % de la pantalla porque tiene la forma de las ilustraciones; eso se deja para lo que se construya nuevo), y los marcadores de dentro de los minijuegos.
- **Cómo se sabe que está:** en un teléfono de 360 de ancho, lo que se lee mide al menos 22 del juego (unos 15 puntos) y lo que se toca responde en una zona de al menos 68 (unos 45 puntos); se mira en el navegador con tamaño de teléfono, en español y en inglés; y `npm run comprobar` pasa.

Medido el 2026-12-25 en un teléfono de 375 × 812: una letra de 14 se veía de 9,7 puntos; un botón, de 35 de alto; un rótulo que se toca, de 21.

### Diseño · 9.b: la sinopsis de «El mapa de la capitana», con ella

El 2026-12-25 quedó definido qué viene: una aventura de acertijos con una historia larga (idea 9 y `docs/vision.md`). Lo que sigue es escribir la historia en pequeño.

- **Qué sale de aquí:** media página en `docs/historia.md` con el misterio, la respuesta y el final, y los capítulos en una frase cada uno.
- **Qué queda fuera:** escribir los diálogos y diseñar los acertijos. Eso es del primer capítulo.
- **Cómo se sabe que está:** el primer capítulo tiene escrito dónde para el barco y qué se descubre al final, y ella está de acuerdo.

De paso se resuelve con ella la idea 5.p: cuál gato es Lois y cuál Lestat en cada dibujo.

**Hay un borrador provisional desde el 2026-12-25:** la sinopsis y los capítulos, en `docs/historia.md`, y el primer capítulo en papel (9.d), en `docs/capitulos/capitulo-1.md`. Falta ajustarlos con ella.

## Después (en orden, máximo cinco)

Este orden es una propuesta: se cambia cuando haga falta.

1. **Lo que salió de la primera prueba del capítulo 1** (`docs/capitulos/capitulo-1.md`): decidir qué se cambia. Lo más claro: la amarra y el rumbo salen sin pensar, y hay toques que no responden mientras algo vuela.
2. **Publicar la versión 8,** con la aventura en el menú, cuando ella haya visto las imágenes temporales y la haya jugado una persona en un teléfono. Antes hay que decidir cómo se avisa cuando la partida no se está guardando.
3. **6.d · Probar la pantalla alta en un teléfono,** antes de pedirle los dibujos definitivos.

## Más adelante (sin orden ni compromiso)

De la aventura nueva y del sonido:

- **10.c y 10.d · Los sonidos de cada minijuego, las voces de los gatos y la música de la aventura nueva.**
- **10.e · Música que cambia por capas.**
- **10.f · El script que convierte los WAV a `.ogg` y `.m4a`.** Hará falta cuando llegue la primera pieza, y pide instalar `ffmpeg`.
- **10.g · Un volumen que se pueda graduar** para la música y para los efectos, en vez de solo encender y apagar.

Lo que mejora los juegos que ya existen, que ahora quedan como opción aparte:

- **7.5.a · Que se note que el regalo se puede tomar** (el rehilete del molino).
- **5.n · Puertas para el jardín y la pesca.** Pide darles una pantalla de «ganaste».
- **4 · Puntaje.** La lista compartida sigue por decidir: pide un servidor.
- **2.a · Parcelas del jardín que no sean cuadros cafés.** Es un candidato de `docs/arte.md`.
- **1 · Movimiento en las escenas** (hojas, burbujas, oleaje, el molino).
- **3 · Que los gatos caminen y salten.**
- **5.o · Un velo de noche con estrellas** o con un tono por lugar.
- **6.c · Marcadores del jardín y de la pesca** con letra más grande.

Sugerencias de la revisión del 2026-12-25 (todavía no son ideas del proyecto): icono de pestaña y vista previa al compartir el enlace.

## Cuidado del proyecto (solo cuando estorbe o desbloquee algo)

- Poner al día el README, la guía y la referencia con la campaña.
- Llevar colores, tamaños de letra y efectos repetidos a `src/comun`. Conviene hacerlo junto con la idea 6: la deja en un cambio de un solo archivo.
- Sacar los carteles de `Aventura.js` a archivos propios.

## Cómo se hace un cambio

1. **Elegir** algo de «Ahora». Si no sirve a ningún pilar de la visión, vuelve a las ideas.
2. **Delimitar:** llenar su ficha (qué cambia para quien juega, qué queda fuera, cómo se sabe que está).
3. **Hacer** por etapas que se puedan jugar de principio a fin, en su rama. Si hace falta un dibujo que no existe, se usa un elemento temporal y se anota en `docs/arte.md`.
4. **Verificar:** `npm run comprobar` y jugar a mano, también en el teléfono y en los dos idiomas.
5. **Cerrar:** anotar en `docs/decisiones.md` lo que se haya decidido, pasar la idea a `docs/ideas/realizadas.md` y subir a «Ahora» la primera de «Después».

En cada versión nueva: que la juegue una persona que no la conozca, sin instrucciones, y mirar dónde duda.
