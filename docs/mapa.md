<!-- Generado por herramientas/generar_docs.mjs a partir del código. No editar a mano: corre «npm run docs». -->

# Mapa del proyecto

Cada archivo con la frase de su primera línea. Si creas un archivo, empieza por un comentario que diga qué es y aparecerá aquí.

## `src/` — el juego

- `main.js` — Punto de entrada: configura Phaser y registra las escenas del juego.
- **comun/**
  - `calcomanias.js` — Crea una «calcomanía»: un recorte ovalado de una ilustración con borde blanco.
  - `carteles.js` — Carteles con pausa: oscurecen la pantalla, detienen el juego y muestran algo encima (un instructivo, una postal ganada, la libreta de pesca…).
  - `config.js` — Valores que usa todo el juego.
  - `generadas.js` — Imágenes adicionales (no son ilustraciones originales de mayedecolores): elementos generados a partir de su estilo para lo que no existe en sus dibujos.
  - `ilustraciones.js` — Lista de las ilustraciones de mayedecolores que carga el juego.
  - `interfaz.js` — Piezas de interfaz que se repiten: botones y rótulos de papel.
  - `listaCalcomanias.js` — Calcomanías: recortes ovalados de las ilustraciones, con borde blanco, que se usan como personajes y objetos en los niveles 2 a 5.
  - `progreso.js` — Guarda en el navegador qué niveles ya se completaron.
- **juegos/**
  - **cosecha/**
    - `NivelAtrapar.js` — Base compartida por los niveles 2 y 3: caen cosas y se atrapan moviéndose de lado a lado.
    - `NivelCosecha.js` — Nivel 2: atrapar ciruelas con la canasta.
    - `NivelPocion.js` — Nivel 3: al caldero solo entra el ingrediente que pide la receta, y la receta cambia cada cuatro aciertos.
  - **gatos/**
    - `Boca.js` — La boca de la protagonista cuando mastica.
    - `Brazo.js` — Un brazo con esqueleto y piel deformable.
    - `caras.js` — Crea las caras de burla y de sorpresa de un gato pintando encima de su recorte.
    - `escondites.js` — Escondites del nivel 1: por dónde se asoman los gatos en cada escenario.
    - `esqueleto.js` — Matemática para mover un brazo con esqueleto.
    - `esqueletos.js` — Esqueletos: el brazo de la protagonista en cada ilustración que lo tenga.
    - `laboratorio.js` — Laboratorio de animación: permite VER y MEDIR el movimiento del brazo.
    - `NivelAtrapaGatos.js` — Nivel 1 · ¿Dónde están los gatos? (versión animada)
    - `OpcionDeVida.js` — La opción de vida del nivel 1: cuando quedan pocas vidas, la protagonista ofrece algo (galleta, burbuja, ciruela, salvavidas o rehilete) y, si el jugador lo toca, recupera una vida.
    - `piezas.js` — Imágenes del nivel 1 que se cargan al arrancar: gatos recortados, escenarios sin gatos y piezas del brazo.
    - `rondas.js` — Rondas del nivel 1 «Atrapa a los gatos».
  - **jardin/**
    - `Album.js` — Álbum: las 16 ilustraciones originales, que se desbloquean con la cosecha del jardín.
    - `Jardin.js` — Nivel 4 · El jardín de los gatos.
    - `plantas.js` — Plantas del jardín (nivel 4).
    - `postales.js` — Postales del álbum: las 16 ilustraciones originales de mayedecolores.
    - `reglas.js` — Reglas del jardín (nivel 4).
  - **pesca/**
    - `NivelPesca.js` — Nivel 5 · La pesca, sobre la ilustración del barco (día 11).
    - `peces.js` — Lo que se puede pescar en el nivel 5.
    - `reglas.js` — Reglas de la pesca (nivel 5).
- **menu/**
  - `Arranque.js` — Primera escena: carga las ilustraciones y prepara las calcomanías.
  - `FinNivel.js` — Pantalla que aparece al ganar o perder un nivel.
  - `historial.js` — Versiones antiguas del juego, para ver cómo fue creciendo.
  - `Menu.js` — Menú principal: título, marca de la artista y las tarjetas de nivel.
  - `Versiones.js` — Pantalla discreta con las versiones antiguas de un juego.

## `herramientas/` — lo que se corre a mano

- `generar_docs.mjs` — Genera la documentación viva: tablas y mapas que salen del propio código.
- `publicar.mjs` — Publica el juego en GitHub Pages, con las versiones antiguas incluidas.
- **imagenes/**
  - `preparar_brazos.py` — Prepara el brazo de la protagonista en cada ilustración del nivel 1.
  - `preparar_dia01.py` — Prepara las piezas del día 1 para el nivel «Atrapa a los gatos».
  - `preparar_escenarios.py` — Quita los gatos pintados de las ilustraciones que usa el nivel 1.

## `public/` — imágenes

- **ilustraciones/** — las 16 ilustraciones originales de mayedecolores. No se modifican.
- **derivados/recortes/** — gatos, brazos y objetos recortados de las ilustraciones (los generan los scripts de `herramientas/imagenes/`).
- **derivados/escenarios/** — ilustraciones sin gatos ni brazo, para el nivel 1 (también generadas).
- **generadas/** — imágenes hechas con IA, si algún día se agregan (ver `src/comun/generadas.js`).
