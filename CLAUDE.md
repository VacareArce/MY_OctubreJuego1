# Días de gatos — contexto para trabajar con una IA

## Qué es

Juego web (Phaser 3 + Vite, JavaScript) con una **aventura de acertijos** («El mapa de la capitana», por capítulos, protagonizada por los gatos Lois y Lestat), una **campaña** (la primera aventura: exploración con encargos, con los mismos gatos) y cuatro minijuegos (gatos, cosecha, jardín y pesca). El menú principal ofrece la aventura de acertijos y «Minijuegos»; en esa lista están la campaña, con el nombre «La primera aventura», y los cuatro minijuegos. Los minijuegos que tienen etapas las llaman **niveles**: gatos tiene 5; la cosecha, 2 (ciruelas y poción). Nació como **regalo para la autora de las ilustraciones**, que firma como «mayedecolores». El regalo ya se entregó (versión 6) y ahora el juego se hace crecer **con ella**, que dibuja arte nuevo, y con un músico que le pondrá sonido: hacia dónde va está en `docs/vision.md`. Quien lo desarrolla está aprendiendo a hacer videojuegos.

## Lo que no se negocia

- **Se conserva su estilo y su marca.** Personajes y escenarios salen de sus ilustraciones: las 16 originales (`public/ilustraciones/`), que no se modifican, y el arte nuevo que ella vaya dibujando (`public/arte/`, declarado en `src/comun/arte.js`). «mayedecolores» se mantiene visible en el juego.
- **Lo temporal se anota.** Mientras llega un dibujo suyo se puede usar un elemento temporal: formas simples con código, una imagen con IA o un recorte de sus dibujos. Cada uno se anota en `docs/arte.md`, nunca se presenta como suyo y se retira cuando llega el dibujo.
- **Lo derivado va aparte.** Recortes y escenarios sin gatos viven en `public/derivados/` y los produce un script de `herramientas/imagenes/`; no se retocan a mano. Para regenerar: `python herramientas/imagenes/regenerar.py [dia-NN]` (corre los scripts en orden: `preparar_dia01.py`, `preparar_escenarios.py`, `preparar_brazos.py`, `preparar_cuerpos.py`). Para revisar un recorte: `python herramientas/imagenes/ver_recortes.py dia-NN` (compara el reposo con el original y deja la imagen en `temp/recortes/`).
- **Imágenes generadas con IA:** permitidas solo para lo que no exista en sus dibujos o como elemento temporal, en `public/generadas/`, declaradas en `src/comun/generadas.js` y reconocidas en los créditos. El álbum de postales contiene solo originales.
- **Español en el código:** nombres y comentarios, pensados para principiante.
- **Dos idiomas para quien juega:** todo texto que se lee en el juego va en español e inglés (ver «Textos e idioma»). «Días de gatos» y «mayedecolores» no se traducen.

## Cómo está organizado

- `src/comun/` — lo que comparten todos los juegos (configuración, botones, carteles, calcomanías, sonido).
- `src/comun/textos/` — el catálogo de textos de interfaz, un archivo por parte del juego.
- `src/menu/` — arranque, menú, lista de minijuegos, opciones, fin de nivel, versiones.
- `src/juegos/<juego>/` — cada juego con su escena, sus datos y sus reglas: `aventura` (la campaña), `acertijos` (la aventura de acertijos: ver `docs/motor-de-acertijos.md`), `gatos`, `cosecha`, `jardin`, `pesca`.
- `herramientas/` — comprobar el proyecto, publicar, generar documentación y preparar imágenes.
- `docs/` — documentación; `mapa.md`, `referencia.md` y `bitacora.md` se generan. A mano van `guia.md` (recetas), `vision.md` (de dónde viene el juego, hacia dónde va y qué no entra), `rumbo.md` (qué sigue), `historia.md` (la historia de la aventura nueva), `capitulos/` (cada capítulo, pensado en papel), `motor-de-acertijos.md` (cómo se construye la aventura de acertijos: datos, reglas, revisor y etapas), `arte.md` (qué dibujos hacen falta y qué es temporal), `sonido.md` (qué música y sonidos hacen falta y cómo se entregan), `decisiones.md` (qué se decidió y por qué) e `ideas/` (las ideas guardadas).

El detalle archivo por archivo está en `docs/mapa.md`. Las recetas de cambios comunes, en `docs/guia.md`.

## Convenciones

- Los **datos** (listas, tiempos, coordenadas) van en archivos propios, con cada campo explicado en un comentario. Las escenas no llevan números mágicos de diseño.
- Las **reglas** (`reglas.js`, `esqueleto.js`) no importan Phaser, para poder probarlas con Node.
- Cada archivo **empieza con un comentario de una frase** que dice qué es: de ahí se genera el mapa.
- El juego mide 540×675 (se pinta al doble con zoom de cámara). Las coordenadas de las ilustraciones originales son 1080×1350; las del juego, la mitad.
- El progreso se guarda en `localStorage` con llaves `dias-de-gatos.*`.
- **Se piensa primero en el teléfono**, donde el juego se ve a dos tercios de su tamaño. La letra se elige por nombre (`LETRA.chica`, `normal`, `grande`, `titulo`, en `src/comun/config.js`) y nunca baja de `LETRA.chica`. Lo que se toca se hace con `crearRotuloTocable` o `hacerTocable` (`src/comun/interfaz.js`), que dan una zona de al menos `TOQUE_MINIMO`. Los textos se escriben de corrido, sin `\n`: quien los dibuja parte los renglones.
- **El sonido pasa por `src/comun/sonido.js`:** `sonar(clave)` para un efecto y `ponerMusica(clave)` para la música; las escenas no usan `this.sound`. Los sonidos se declaran en `src/comun/sonidos.js` y sus archivos van en `public/sonido/`. El juego nunca depende de que algo suene.

## Textos e idioma

- El idioma se elige en «Opciones», en el menú principal, y se guarda en `dias-de-gatos.idioma`. Todo texto se pide con `t()` de `src/comun/idioma.js`.
- El texto que es **contenido de un dato** (un nombre, un diálogo, un paso de las reglas) va junto al dato: `{ es: 'Ciruela', en: 'Plum' }`.
- El texto de **interfaz** escrito en una escena va al catálogo, en `src/comun/textos/<parte>.js`, con una clave: `'jardin.lista': { es: '¡lista!', en: 'ready!' }`.
- `t()` se llama al dibujar, nunca en constantes de módulo ni al declarar datos. Frases completas con huecos (`{n}`), nunca trozos pegados.
- Lo que se guarda en `localStorage` son claves, nunca textos.

## La campaña

- Una sola escena (`Aventura`) que dibuja lo que dice el estado guardado; cambiar de lugar la reinicia. Los lugares, objetos, encargos y personajes son datos: añadir contenido no debería pedir tocar la escena.
- Las claves de lugares, zonas, objetos y encargos se guardan en el progreso: una vez publicadas no se renombran.
- El estado guarda también el `momento` (`dia` o `noche`), que se cambia en «El cielo». De noche se pinta un velo azul sobre el dibujo; la ilustración no se toca.
- Un objeto puede ganarse en un minijuego (zona con `juego`): `puerta.js` recuerda, solo en memoria, que se salió de la campaña, y `FinNivel` devuelve a ella con el objeto.
- Al cumplir el último encargo se abre la escena `Final` (el dibujo del día 14).
- `npm run revisar` comprueba los datos y los textos y juega la partida sola; `node herramientas/revisar_aventura.mjs --guion en` imprime los diálogos de corrido.

## La aventura de acertijos

- Una sola escena (`Acertijos`) que dibuja lo que dice el estado guardado; cambiar de lugar o de hora la reinicia. Cada capítulo es datos (`src/juegos/acertijos/capitulos/capitulo-N.js`) y sus dibujos van aparte (`capitulo-N-bocetos.js`): añadir contenido no debería pedir tocar la escena. Cómo se escribe un capítulo y qué comprueba su revisor está en `docs/motor-de-acertijos.md`.
- Las claves de lugares, zonas, objetos, acciones y acertijos se guardan en el progreso (`dias-de-gatos.acertijos`): una vez publicadas no se renombran.
- Un dibujo es su lista de piezas: formas hechas con código o imágenes. Lo que es la clave de un acertijo y tiene que coincidir en varios sitios (las cuerdas, los banderines, las estrellas) se pinta con código, encima de las imágenes.
- Los dibujos de hoy son temporales: imágenes hechas con IA (`public/generadas/cap1-…`, declaradas con `juego: 'acertijos'`, que se descargan al entrar en la aventura) y formas. El juego lo avisa en su cartel de pausa. **Los gatos no se hacen con IA.**
- `npm run comprobar` recorre todas las partidas posibles del capítulo y falla si alguna se queda sin final.

## Cómo se prueba

- **Antes de dar un cambio por terminado: `npm run comprobar`.** Corre el linter, los revisores (campaña, acertijos, textos y minijuegos), mira que la documentación generada esté al día y compila el juego. Tarda unos diez segundos; si un paso falla, muestra lo que dijo y cómo repetir solo ese. No reemplaza abrir el juego: cómo se ve y se siente solo se comprueba jugando.
- Los revisores viven en `herramientas/`: `revisar_aventura.mjs` (la campaña), `revisar_acertijos.mjs` (la aventura de acertijos: datos, reglas, partida automática y guardado), `revisar_textos.mjs` (claves del catálogo que faltan o sobran, y textos sin algún idioma, en todo `src/`) y `revisar_minijuegos.mjs` (imágenes, datos, sonidos y las reglas del jardín y la pesca). Una regla nueva en `reglas.js` lleva su prueba en el revisor que le toca.
- `npm run dev` y abrir `http://localhost:5173`. `window.juego` es la instancia de Phaser y `window.pruebas` (`src/comun/pruebas.js`, solo en local o con `?debug`) trae atajos: `await pruebas.nivel(4)`, `pruebas.ofrecer()`, `pruebas.acercar(x, y, veces)`, `pruebas.congelar()`, `pruebas.estado()`, `pruebas.sonido()`. La aventura de acertijos es la primera tarjeta del menú y también se abre directo con `?nivel=Acertijos`; `pruebas.reiniciarCapitulo()` la vuelve a empezar, `pruebas.acertijos()` enseña su estado y `pruebas.casiTerminado('rumbo')` la deja a un toque del final.
- `?debug` (escondites y huesos), `?rapido` (jardín ×10), `?laboratorio` (animación del brazo), `?nivel=<Escena>` (abre un juego directo). Las tres primeras también se encienden con el engranaje de la portada (modo desarrollador, `src/comun/desarrollo.js`).
- Cada minijuego, la campaña y la aventura de acertijos se declaran en `src/menu/minijuegos.js` (título, reglas, niveles, opciones de desarrollo); su portada es `src/menu/Portada.js`.
- Las animaciones corren lento si la pestaña está en segundo plano: probar con la pestaña visible.
- Tras cambiar datos: `npm run docs`. Antes de publicar no hace falta: `npm run publicar` lo hace.

## Ideas guardadas

Las ideas para el juego se anotan en `docs/ideas/`, dentro del repositorio.

- **Cuando den una idea nueva:** guardarla allí, en un archivo `idea-NN-<tema>.md` (o dentro del que ya trate ese tema), con su numeración (`1.4.a` = idea 1, nivel 4, variante a) y la fecha.
- **Cuando pidan las ideas guardadas:** leer esa carpeta y mostrarlas.
- **Cuando una idea se cumpla:** pasarla de su archivo a `docs/ideas/realizadas.md`, con la fecha en que se hizo. En el archivo original solo quedan las pendientes.

## Rumbo y decisiones

- **Qué es el juego:** `docs/vision.md` (de dónde viene, hacia dónde va, los pilares y qué no entra). Si una idea no sirve a ningún pilar, se dice antes de hacerla.
- **La historia de la aventura nueva:** `docs/historia.md` (la semilla, la sinopsis, los capítulos y los personajes); cada capítulo se piensa primero en papel, en `docs/capitulos/`. El plan del motor que la hace funcionar está en `docs/motor-de-acertijos.md`. Lo que viene después de la versión 7 es una aventura de acertijos: ver la idea 9 en `docs/ideas/`.
- **Qué sigue:** `docs/rumbo.md` ordena las ideas: en «Ahora», como mucho una cosa por carril (arte, música, código y diseño); hasta cinco en «Después»; y el resto sin compromiso. Trae también los cinco pasos de cada cambio (elegir, delimitar, hacer por etapas jugables, verificar, cerrar).
- **Antes de empezar un cambio:** llenar su ficha en el rumbo (qué cambia para quien juega, qué queda fuera y cómo se sabe que está).
- **Qué arte hace falta:** `docs/arte.md`. Al necesitar un dibujo que no existe o al usar un elemento temporal, anotarlo allí; al recibir un dibujo de ella, marcarlo. Estos documentos se van escribiendo a medida que el juego avanza, no por adelantado.
- **Qué música y sonidos hacen falta:** `docs/sonido.md`, que es además la guía para el músico (qué se le pide, cómo entrega y cómo se integra). Hoy solo hay sonidos de prueba, anotados allí como temporales; la receta es «Agregar un sonido», en `docs/guia.md`, y lo que falta está en la idea 10 de `docs/ideas/`.
- **Al tomar una decisión que alguien podría querer deshacer** (de diseño o de estructura): anotarla arriba en `docs/decisiones.md`, en cuatro líneas, con lo que se descartó y por qué.

## Publicación

`npm run publicar` compila la versión actual y las antiguas (desde las etiquetas `v1`, `v2`… de git) y sube `dist/` a la rama `gh-pages` del repositorio `VacareArce/MY_OctubreJuego1`. No hay publicación automática.
