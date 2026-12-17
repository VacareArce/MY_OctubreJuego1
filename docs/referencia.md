<!-- Generado por herramientas/generar_docs.mjs a partir del código. No editar a mano: corre «npm run docs». -->

# Referencia del juego

Todos los números de esta página salen de los archivos de datos. Para cambiarlos, edita el archivo indicado en cada sección.

## Nivel 1 · ¿Dónde están los gatos?

Datos: `src/juegos/gatos/rondas.js`, `escondites.js` y `esqueletos.js`.

### Dificultad por pantalla

| Pantalla | Lugar | Ilustración | Asomado | Gatos a la vez | Escondites | Amagues | Señuelos | Meta | Fallos permitidos |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | El árbol | dia-01 | 2.2 s | 1 | 3 | — | — | 5 gatos | 4 |
| 2 | El baño | dia-07 | 1.7 s | 1 | 4 | — | — | 6 gatos | 4 |
| 3 | Las ciruelas | dia-06 | 1.4 s | 1 | 5 | 20 % | — | 7 gatos | 4 |
| 4 | El barco | dia-11 | 1.2 s | 2 | 6 | 20 % | 20 % | 8 gatos | 4 |
| 5 | El molino | dia-13 | 0.95 s | 2 | 6 | 25 % | 25 % | 10 gatos | 4 |

Señuelos (lo que sale en vez de un gato): patito, sombrero.

### Escondites de cada pantalla

Están ordenados del más fácil al más difícil; cada pantalla usa los primeros.

| Ilustración | Escondites |
| --- | --- |
| dia-01 | hueco, banca, arbusto-derecho, frasco, arbusto-izquierdo, tronco |
| dia-07 | tina, repisa, ventana, burbuja, toalla, maceta |
| dia-06 | pozo, canasta, arbusto, copa, tronco, arbol |
| dia-11 | canastilla, borda-centro, borda-izquierda, borda-derecha, mar, nube |
| dia-13 | puerta, colina, nube, molino, ventana, detras |

### Opción de vida

Con dos corazones o menos, la protagonista ofrece algo una vez por pantalla.

| Ilustración | Qué ofrece | Ya lo lleva en la mano | Si no lo toman | Largo del brazo |
| --- | --- | --- | --- | --- |
| dia-01 | una galleta | no | se lo come | 100 px |
| dia-07 | una burbuja | sí | lo guarda | 157 px |
| dia-06 | una ciruela | no | se lo come | 155 px |
| dia-11 | un salvavidas | no | lo guarda | 74 px |
| dia-13 | un rehilete | sí | lo guarda | 91 px |

## Nivel 4 · El jardín

Datos: `src/juegos/jardin/plantas.js`, `postales.js` y `reglas.js`.

El jardín tiene 16 parcelas. El día dura 40 s y la noche 25 s.

| Planta | Tarda en crecer | Crece de | Cosecha que da | Semillas al empezar |
| --- | --- | --- | --- | --- |
| Flor | 12 s | día | 1 | 4 |
| Mora | 18 s | día | 2 | 2 |
| Ciruela | 25 s | día | 3 | 2 |
| Hongo | 14 s | noche | 3 | 1 |
| Estrella | 20 s | noche | 4 | 1 |

### Postales del álbum

Cosecha acumulada que desbloquea cada una.

| Postal | Ilustración | Cosecha |
| --- | --- | --- |
| 1 | dia-01 | 4 |
| 2 | dia-02 | 12 |
| 3 | dia-03 | 24 |
| 4 | dia-04 | 40 |
| 5 | dia-05 | 60 |
| 6 | dia-06 | 84 |
| 7 | dia-07 | 112 |
| 8 | dia-08 | 144 |
| 9 | dia-09 | 180 |
| 10 | dia-10 | 220 |
| 11 | dia-11 | 264 |
| 12 | dia-12 | 312 |
| 13 | dia-13 | 364 |
| 14 | dia-14 | 420 |
| 15 | dia-15 | 480 |
| 16 | dia-16 | 544 |

## Nivel 5 · La pesca

Datos: `src/juegos/pesca/peces.js`.

La red y el pez se mueven en una columna de alto 1: «red» es qué parte de la columna cubre tu red (más pequeña, más difícil).

### Zona orilla

| Captura | Qué tan seguido | Tamaño | Red | Rapidez | Fuerza al escapar | Maña |
| --- | --- | --- | --- | --- | --- | --- |
| Patito de hule | 3 | 8–12 cm | 34 % | 0.25 | 0.1 | — |
| Sardina | 5 | 10–20 cm | 30 % | 0.45 | 0.13 | — |
| Mojarra | 3 | 15–30 cm | 28 % | 0.6 | 0.15 | — |

### Zona media

| Captura | Qué tan seguido | Tamaño | Red | Rapidez | Fuerza al escapar | Maña |
| --- | --- | --- | --- | --- | --- | --- |
| Salvavidas perdido | 2 | 40–45 cm | 30 % | 0.35 | 0.12 | — |
| Bagre | 4 | 30–60 cm | 26 % | 0.55 | 0.17 | tira hacia abajo |
| Trucha saltarina | 4 | 25–50 cm | 26 % | 1 | 0.17 | — |

### Zona honda

| Captura | Qué tan seguido | Tamaño | Red | Rapidez | Fuerza al escapar | Maña |
| --- | --- | --- | --- | --- | --- | --- |
| Pez globo | 4 | 20–35 cm | 23 % | 0.9 | 0.19 | — |
| Estrella caída | 3 | 5–9 cm | 21 % | 1.2 | 0.2 | tira hacia arriba |
| Pez dorado | 1 | 40–80 cm | 22 % | 1.1 | 0.18 | — |

