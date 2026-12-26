<!-- Generado por herramientas/generar_docs.mjs a partir del código. No editar a mano: corre «npm run docs». -->

# Mapa del proyecto

Cada archivo con la frase de su primera línea. Si creas un archivo, empieza por un comentario que diga qué es y aparecerá aquí.

## `src/` — el juego

- `main.js` — Punto de entrada: configura Phaser y registra las escenas del juego.
- **comun/**
  - `arte.js` — Arte nuevo de mayedecolores: los dibujos que hace para el juego, aparte de sus 16 ilustraciones originales.
  - `calcomanias.js` — Crea una «calcomanía»: un recorte ovalado de una ilustración con borde blanco.
  - `carteles.js` — Carteles con pausa: oscurecen la pantalla, detienen el juego y muestran algo encima (un instructivo, una postal ganada, la libreta de pesca…).
  - `config.js` — Valores que usa todo el juego.
  - `corazones.js` — Corazones de vida pintados «a mano»: el relleno es un trozo de crayón tomado de una ilustración, con contorno irregular y algún hueco sin pintar, como cuando se colorea con lápiz.
  - `creditos.js` — El crédito de la artista: «ilustraciones de», el icono de Instagram y su cuenta con @.
  - `desarrollo.js` — Opciones del modo desarrollador: ayudas para probar y ajustar el juego.
  - `formas.js` — Las formas de las zonas que se tocan: dice si un punto cae dentro de una y cuánto sitio ocupa.
  - `generadas.js` — Imágenes adicionales (no son ilustraciones originales de mayedecolores): elementos generados a partir de su estilo para lo que no existe en sus dibujos.
  - `idioma.js` — El idioma del juego: cuál está elegido, cómo cambiarlo y la función t() que devuelve cada texto en ese idioma.
  - `ilustraciones.js` — Lista de las ilustraciones de mayedecolores que carga el juego.
  - `imagenes.js` — Pide las imágenes que se declaran en listas aparte, el arte nuevo (arte.js) y las generadas con IA (generadas.js): casi todas al arrancar, y las de los acertijos al entrar en ellos.
  - `interfaz.js` — Piezas de interfaz que se repiten: botones y rótulos de papel.
  - `listaCalcomanias.js` — Calcomanías: recortes ovalados de las ilustraciones, con borde blanco, que se usan como personajes y objetos en los niveles 2 a 5.
  - `progreso.js` — Guarda en el navegador qué minijuegos ya se completaron y hasta qué nivel se llegó.
  - `pruebas.js` — Ayudante de pruebas: atajos para probar el juego desde la consola del navegador (window.pruebas).
  - `sonido.js` — El sonido del juego: el único módulo por el que pasan la música y los efectos.
  - `sonidos.js` — Los sonidos del juego: la lista de la música y los efectos, con sus archivos y su volumen.
  - **textos/**
    - `acertijos.js` — Textos de interfaz de la aventura de acertijos.
    - `aventura.js` — Textos de interfaz de la campaña (la aventura de los encargos).
    - `catalogo.js` — El catálogo: todos los textos de interfaz del juego, reunidos de los archivos de esta carpeta.
    - `comun.js` — Textos que comparten todos los juegos: botones, pausa y opciones.
    - `cosecha.js` — Textos de interfaz de la cosecha y la poción.
    - `gatos.js` — Textos de interfaz de «¿Dónde están los gatos?».
    - `jardin.js` — Textos de interfaz de el jardín y el álbum de postales.
    - `menu.js` — Textos del menú principal, la lista de minijuegos, la portada y el fin de nivel.
    - `pesca.js` — Textos de interfaz de la pesca (la libreta, los carteles de captura y la frase guía de arriba).
- **juegos/**
  - **acertijos/**
    - `Acertijos.js` — Escena de la aventura de acertijos: dibuja lo que dice el estado de la partida y responde a los toques.
    - `Bandeja.js` — La bandeja de los acertijos: lo que se lleva, en casillas, y cuál de esos objetos está seleccionado para usarlo.
    - `Boceto.js` — Pinta los dibujos de un capítulo, pieza por pieza y en orden: cada pieza es una forma hecha con código o una imagen.
    - `Candado.js` — El candado de ruedas, de cerca: cada rueda enseña un dibujo y pasa al siguiente al tocarla, y un botón prueba a abrirlo.
    - `Comienzo.js` — El comienzo de un capítulo de los acertijos: lo que se señala en el dibujo y las metas que se encienden mientras un gato lo cuenta.
    - `Cuaderno.js` — El cuaderno de los acertijos: el botón que lo abre, siempre a la vista en la barra de arriba, y la hoja con lo que ella ha dibujado.
    - `cuerdas.js` — Las cuerdas de un boceto: calcula su curva, dónde se cruzan y el tramo que se repinta en cada cruce.
    - `encaje.js` — El encaje: pasa las coordenadas del dibujo de un capítulo a la pantalla y al revés, y calcula cómo cabe una imagen en su caja.
    - `FinCapitulo.js` — El final de un capítulo de los acertijos: lo que se mueve en cada uno de sus pasos y el cartel de fin.
    - `guardado.js` — El guardado de los acertijos en el navegador (localStorage): siempre devuelve una partida válida al cargar.
    - `letreros.js` — Los letreros de las salidas, los botones de arriba, la bandeja y las vistas de cerca de los acertijos: dónde van y qué parte de la pantalla responde por ellos.
    - `movimiento.js` — Mueve una cosa de un punto a otro en un arco: lo usan los objetos que vuelan a la bandeja y el gato que salta.
    - `Persecucion.js` — La persecución de la luz: la manchita del espejo va hasta un sitio y un gato salta detrás y lo araña.
    - `Pistas.js` — Las pistas de los acertijos: el botón «?» de la barra de arriba y la hoja donde se piden y se vuelven a leer.
    - `reglas.js` — Las reglas de los acertijos: qué se puede hacer en un capítulo y qué pasa al tocar cada cosa.
    - `Vista.js` — Una vista de cerca: un papel grande por encima del lugar, con su dibujo y una fila de botones.
    - **capitulos/**
      - `capitulo-1-bocetos.js` — Los bocetos del capítulo 1: sus dibujos, escritos como listas de piezas, que son formas sencillas o imágenes.
      - `capitulo-1.js` — Los datos del capítulo 1 de la aventura de acertijos, «Antes de zarpar»: cómo empieza y cómo termina, sus lugares, sus objetos, lo que se toca, sus metas y sus pistas.
  - **aventura/**
    - `Aventura.js` — Escena de la campaña: la aventura de los encargos, que dibuja lo que dice el estado guardado.
    - `dialogo.js` — Diálogos de la aventura: una caja de papel con el retrato y el nombre de quien habla, y su texto, que avanza al tocar.
    - `encargos.js` — Encargos de la aventura: lo que un gato le pide a la protagonista y cómo lo agradece.
    - `Final.js` — Escena final de la campaña: el dibujo del día 14 (ella dibujando a los gatos), la despedida y la firma de la artista.
    - `guardado.js` — Guardado de la aventura en el navegador (localStorage), siempre con un estado válido al cargar.
    - `Inventario.js` — Inventario de la aventura: la bandeja de abajo con lo que lleva la protagonista, y los vuelos de los objetos.
    - `lugares.js` — Lugares de la aventura: cada ilustración es un sitio con salidas y zonas que se tocan.
    - `objetos.js` — Objetos que la protagonista puede recoger y entregar en la aventura.
    - `personajes.js` — Personajes que hablan en la aventura: los dos gatos grises, Lois y Lestat.
    - `puerta.js` — La «puerta» de la aventura: recuerda que se salió a un minijuego para ganar un objeto.
    - `reglas.js` — Reglas de la aventura: qué pasa al tocar cada zona.
  - **cosecha/**
    - `NivelAtrapar.js` — Minijuego «La cosecha»: caen cosas y se atrapan moviéndose de lado a lado.
    - `NivelCosecha.js` — La cosecha, nivel 1: atrapar ciruelas con la canasta.
    - `NivelPocion.js` — La cosecha, nivel 2 (la poción): al caldero solo entra el ingrediente que pide la receta, y la receta cambia cada cuatro aciertos.
  - **gatos/**
    - `Boca.js` — La boca de la protagonista cuando mastica.
    - `Brazo.js` — Un brazo con esqueleto y piel deformable.
    - `caras.js` — Crea las caras de burla y de sorpresa de un gato pintando encima de su recorte.
    - `Cuerpo.js` — El cuerpo articulado de la protagonista: una marioneta hecha con recortes de su ilustración.
    - `cuerpos.js` — Datos del cuerpo articulado de las protagonistas que lo tienen (el molino y las ciruelas).
    - `escondites.js` — Escondites del nivel 1: por dónde se asoman los gatos en cada escenario.
    - `esqueleto.js` — Matemática para mover un brazo con esqueleto.
    - `esqueletos.js` — Esqueletos: el brazo de la protagonista en cada ilustración que lo tenga.
    - `laboratorio.js` — Laboratorio de animación: permite VER y MEDIR el movimiento del brazo.
    - `NivelAtrapaGatos.js` — Minijuego · ¿Dónde están los gatos?
    - `OpcionDeVida.js` — La opción de vida del nivel 1: cuando quedan pocas vidas, la protagonista ofrece algo (galleta, burbuja, ciruela, salvavidas o rehilete) y, si el jugador lo toca, recupera una vida.
    - `piezas.js` — Imágenes del nivel 1 que se cargan al arrancar: gatos recortados, escenarios sin gatos y piezas del brazo.
    - `rondas.js` — Rondas del nivel 1 «Atrapa a los gatos».
  - **jardin/**
    - `Album.js` — Álbum: las 16 ilustraciones originales, que se desbloquean con la cosecha del jardín.
    - `Jardin.js` — Minijuego · El jardín de los gatos.
    - `plantas.js` — Plantas del jardín (nivel 4).
    - `postales.js` — Postales del álbum: las 16 ilustraciones originales de mayedecolores.
    - `reglas.js` — Reglas del jardín (nivel 4).
  - **pesca/**
    - `NivelPesca.js` — Minijuego · La pesca, sobre la ilustración del barco (día 11).
    - `peces.js` — Lo que se puede pescar en el nivel 5.
    - `reglas.js` — Reglas de la pesca (nivel 5).
- **menu/**
  - `Arranque.js` — Primera escena: carga las ilustraciones y los efectos de sonido, y prepara las calcomanías.
  - `FinNivel.js` — Pantalla que aparece al ganar o perder.
  - `historial.js` — Versiones antiguas del juego, para ver cómo fue creciendo.
  - `ListaMinijuegos.js` — Lista que abre la tarjeta «Minijuegos»: una tarjeta por la primera aventura (la campaña) y una por cada minijuego, con un botón para volver al menú.
  - `Menu.js` — Menú principal: título, crédito de la artista y dos tarjetas grandes, la aventura de acertijos y los minijuegos.
  - `minijuegos.js` — La aventura de acertijos, la campaña y los minijuegos: lo que muestra el menú y la portada de cada uno (título, reglas, niveles si los tiene y opciones del modo desarrollador).
  - `opciones.js` — Cartel de opciones del menú principal: elegir el idioma del juego, y encender o apagar la música y los efectos.
  - `Portada.js` — Portada de un minijuego, de la campaña o de la aventura de acertijos: se ve al elegirlo en el menú.
  - `Versiones.js` — Pantalla discreta con las versiones antiguas de un juego.

## `herramientas/` — lo que se corre a mano

- `ayudas_de_revision.mjs` — Ayudas que comparten los revisores (revisar_acertijos.mjs, revisar_textos.mjs y revisar_minijuegos.mjs): correr grupos de comprobaciones y dar el resultado.
- `comprobar.mjs` — Comprueba todo el proyecto de una vez: el linter, los revisores, la documentación y que el juego compile.
- `generar_docs.mjs` — Genera la documentación viva: tablas y mapas que salen del propio código.
- `publicar.mjs` — Publica el juego en GitHub Pages, con las versiones antiguas incluidas.
- `revisar_acertijos.mjs` — Revisa la aventura de acertijos: los datos del capítulo, sus textos, las reglas, todas las partidas posibles y el guardado.
- `revisar_aventura.mjs` — Revisa la aventura: datos, textos, una partida automática, las reglas y el guardado.
- `revisar_minijuegos.mjs` — Revisa los minijuegos y el sonido: que sus datos, imágenes y sonidos estén completos y que las reglas del jardín y de la pesca funcionen.
- `revisar_poses.mjs` — Revisa las poses de los brazos: dice cuánto se dobla el codo en cada una y avisa si alguna es incómoda.
- `revisar_textos.mjs` — Revisa los textos de todo el juego: claves del catálogo que faltan o sobran, y textos sin alguno de sus idiomas.
- `sonido_de_prueba.mjs` — Genera los sonidos temporales de public/sonido/: archivos WAV hechos con código, para probar el sonido mientras llega la música de verdad.
- **imagenes/**
  - `preparar_brazos.py` — Prepara el brazo de la protagonista en cada ilustración del nivel 1.
  - `preparar_cuerpos.py` — Prepara el cuerpo articulado de la protagonista (día 13: cuerpo entero; día 6: de la cintura para arriba).
  - `preparar_dia01.py` — Prepara las piezas del día 1 para el nivel «Atrapa a los gatos».
  - `preparar_escenarios.py` — Quita los gatos pintados de las ilustraciones que usa el nivel 1.
  - `recortar_lamina.py` — Recorta los objetos de una lámina hecha con IA sobre fondo verde y guarda cada uno suelto, con fondo transparente.
  - `regenerar.py` — Regenera las imágenes derivadas, todas o solo las de unos días, en el orden correcto.
  - `ver_recortes.py` — Muestra, ampliados y con cuadrícula, los recortes del brazo de un día y avisa si en reposo no coinciden con el dibujo.

## `public/` — imágenes y sonido

- **ilustraciones/** — las 16 ilustraciones originales de mayedecolores. No se modifican.
- **derivados/recortes/** — gatos, brazos y objetos recortados de las ilustraciones (los generan los scripts de `herramientas/imagenes/`).
- **derivados/escenarios/** — ilustraciones sin gatos ni brazo, para el minijuego de los gatos (también generadas).
- **arte/** — el arte nuevo que mayedecolores dibuja para el juego (ver `src/comun/arte.js` y `docs/arte.md`).
- **generadas/** — imágenes hechas con IA, si algún día se agregan (ver `src/comun/generadas.js`).
- **sonido/** — la música y los efectos (ver `src/comun/sonidos.js` y `docs/sonido.md`).
