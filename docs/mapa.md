<!-- Generado por herramientas/generar_docs.mjs a partir del código. No editar a mano: corre «npm run docs». -->

# Mapa del proyecto

Cada archivo con la frase de su primera línea. Si creas un archivo, empieza por un comentario que diga qué es y aparecerá aquí.

## `src/` — el juego

- `main.js` — Punto de entrada: configura Phaser y registra las escenas del juego.
- **comun/**
  - `calcomanias.js` — Crea una «calcomanía»: un recorte ovalado de una ilustración con borde blanco.
  - `carteles.js` — Carteles con pausa: oscurecen la pantalla, detienen el juego y muestran algo encima (un instructivo, una postal ganada, la libreta de pesca…).
  - `config.js` — Valores que usa todo el juego.
  - `corazones.js` — Corazones de vida pintados «a mano»: el relleno es un trozo de crayón tomado de una ilustración, con contorno irregular y algún hueco sin pintar, como cuando se colorea con lápiz.
  - `creditos.js` — El crédito de la artista: «ilustraciones de», el icono de Instagram y su cuenta con @.
  - `desarrollo.js` — Opciones del modo desarrollador: ayudas para probar y ajustar el juego.
  - `generadas.js` — Imágenes adicionales (no son ilustraciones originales de mayedecolores): elementos generados a partir de su estilo para lo que no existe en sus dibujos.
  - `ilustraciones.js` — Lista de las ilustraciones de mayedecolores que carga el juego.
  - `interfaz.js` — Piezas de interfaz que se repiten: botones y rótulos de papel.
  - `listaCalcomanias.js` — Calcomanías: recortes ovalados de las ilustraciones, con borde blanco, que se usan como personajes y objetos en los niveles 2 a 5.
  - `progreso.js` — Guarda en el navegador qué minijuegos ya se completaron y hasta qué nivel se llegó.
  - `pruebas.js` — Ayudante de pruebas: atajos para probar el juego desde la consola del navegador (window.pruebas).
- **juegos/**
  - **cosecha/**
    - `NivelAtrapar.js` — Minijuego «La cosecha»: caen cosas y se atrapan moviéndose de lado a lado.
    - `NivelCosecha.js` — La cosecha, nivel 1: atrapar ciruelas con la canasta.
    - `NivelPocion.js` — La cosecha, nivel 2 (la poción): al caldero solo entra el ingrediente que pide la receta, y la receta cambia cada cuatro aciertos.
  - **gatos/**
    - `Boca.js` — La boca de la protagonista cuando mastica.
    - `Brazo.js` — Un brazo con esqueleto y piel deformable.
    - `caras.js` — Crea las caras de burla y de sorpresa de un gato pintando encima de su recorte.
    - `Cuerpo.js` — El cuerpo articulado de la protagonista: una marioneta hecha con recortes de su ilustración (tronco, cadera, piernas y el brazo que cuelga).
    - `cuerpos.js` — Datos del cuerpo articulado de la protagonista (por ahora, solo la del molino).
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
  - `Arranque.js` — Primera escena: carga las ilustraciones y prepara las calcomanías.
  - `FinNivel.js` — Pantalla que aparece al ganar o perder.
  - `historial.js` — Versiones antiguas del juego, para ver cómo fue creciendo.
  - `Menu.js` — Menú principal: título, crédito de la artista y una tarjeta por minijuego.
  - `minijuegos.js` — Los minijuegos: lo que muestra el menú y la portada de cada uno (título, reglas, niveles si los tiene y opciones del modo desarrollador).
  - `Portada.js` — Portada de un minijuego: se ve al elegirlo en el menú.
  - `Versiones.js` — Pantalla discreta con las versiones antiguas de un juego.

## `herramientas/` — lo que se corre a mano

- `generar_docs.mjs` — Genera la documentación viva: tablas y mapas que salen del propio código.
- `publicar.mjs` — Publica el juego en GitHub Pages, con las versiones antiguas incluidas.
- `revisar_poses.mjs` — Revisa las poses de los brazos: dice cuánto se dobla el codo en cada una y avisa si alguna es incómoda.
- **imagenes/**
  - `preparar_brazos.py` — Prepara el brazo de la protagonista en cada ilustración del nivel 1.
  - `preparar_cuerpos.py` — Prepara el cuerpo articulado de la protagonista (por ahora, la del día 13).
  - `preparar_dia01.py` — Prepara las piezas del día 1 para el nivel «Atrapa a los gatos».
  - `preparar_escenarios.py` — Quita los gatos pintados de las ilustraciones que usa el nivel 1.
  - `regenerar.py` — Regenera las imágenes derivadas, todas o solo las de unos días, en el orden correcto.
  - `ver_recortes.py` — Muestra, ampliados y con cuadrícula, los recortes del brazo de un día y avisa si en reposo no coinciden con el dibujo.

## `public/` — imágenes

- **ilustraciones/** — las 16 ilustraciones originales de mayedecolores. No se modifican.
- **derivados/recortes/** — gatos, brazos y objetos recortados de las ilustraciones (los generan los scripts de `herramientas/imagenes/`).
- **derivados/escenarios/** — ilustraciones sin gatos ni brazo, para el minijuego de los gatos (también generadas).
- **generadas/** — imágenes hechas con IA, si algún día se agregan (ver `src/comun/generadas.js`).
