# Días de gatos

Un juego web hecho como regalo para **mayedecolores**, la autora de las 16 ilustraciones que lo protagonizan. Los personajes son recortes de sus ilustraciones y los fondos son las ilustraciones mismas, menos lo temporal: mientras no haya un dibujo suyo, seis peces de la pesca y casi todo lo que se ve en la aventura nueva son imágenes hechas con IA, y el juego lo avisa.

**Jugar:** https://vacarearce.github.io/MY_OctubreJuego1/

## Los juegos

El menú principal tiene dos tarjetas:

- **El mapa de la capitana** (nombre provisional): una aventura de acertijos, por capítulos. Está el primero, con dibujos temporales hechos con IA mientras no haya dibujos suyos. Todavía no está en la versión publicada: ahí la primera tarjeta es la aventura de los encargos, con el nombre de «Campaña».
- **Minijuegos:** la lista con «La primera aventura», donde se cumplen los encargos de los gatos Lois y Lestat, y cuatro minijuegos.

Al elegir uno se abre su portada, con «Empezar», «Reglas» y, si tiene varios, «Niveles».

| Minijuego | De qué trata | Niveles |
|---|---|---|
| ¿Dónde están los gatos? | Atrapar a los gatos cuando se asoman | 5, cada uno en un dibujo distinto y más rápido |
| La cosecha | Atrapar lo que cae sin equivocarse | 2: las ciruelas y la poción |
| El jardín | Sembrar, regar y cosechar para llenar un álbum de postales | — |
| La pesca | Lanzar el anzuelo y no dejar escapar al pez | — |

## Correrlo en tu computador

Hace falta [Node.js](https://nodejs.org) (versión 20 o más reciente).

```
npm install
npm run dev
```

Y abrir http://localhost:5173. Los cambios en el código se ven al instante.

Trucos para probar, agregando al final de la dirección:

Estas ayudas también se encienden con el engranaje ⚙ de la portada de cada minijuego (modo desarrollador).

- `?debug` muestra los escondites de los gatos y los huesos del brazo.
- `?rapido` hace correr el tiempo del jardín diez veces más rápido.
- `?nivel=Jardin` abre un juego directamente (`Acertijos`, `Aventura`, `NivelAtrapaGatos`, `NivelCosecha`, `NivelPocion`, `Jardin`, `NivelPesca`).

## Comprobar que todo sigue bien

```
npm run comprobar
```

Revisa el código, los datos y los textos, prueba las reglas y compila el juego, todo en unos diez segundos. Conviene correrlo después de cualquier cambio: si algo falla, dice qué y dónde. El detalle de cada paso está en [docs/guia.md](docs/guia.md).

## Publicar

```
npm run publicar
```

Pone al día la documentación, compila la versión actual y las versiones antiguas, y lo sube a GitHub Pages. Con `npm run publicar -- --sin-subir` solo compila; se revisa con `npm run preview`.

## Documentación

| Documento | Qué tiene | Cómo se mantiene |
|---|---|---|
| [docs/mapa.md](docs/mapa.md) | Cada carpeta y archivo, con una frase | Se genera del código |
| [docs/referencia.md](docs/referencia.md) | Tablas de dificultad, peces, plantas y postales | Se genera del código |
| [docs/bitacora.md](docs/bitacora.md) | Qué trajo cada versión | Se genera de `src/menu/historial.js` |
| [docs/guia.md](docs/guia.md) | Recetas: cómo agregar un pez, un nivel, etc. | A mano |
| [docs/vision.md](docs/vision.md) | De dónde viene el juego, hacia dónde va y qué no entra | A mano |
| [docs/rumbo.md](docs/rumbo.md) | Qué sigue, en orden, y cómo se hace cada cambio | A mano |
| [docs/historia.md](docs/historia.md) | La historia de la aventura nueva | A mano |
| [docs/capitulos/](docs/capitulos/) | Cada capítulo de la aventura nueva, pensado en papel | A mano |
| [docs/motor-de-acertijos.md](docs/motor-de-acertijos.md) | Cómo se construye la aventura de acertijos: datos, reglas, revisor y etapas | A mano |
| [docs/arte.md](docs/arte.md) | Qué dibujos hacen falta y qué es temporal | A mano |
| [docs/sonido.md](docs/sonido.md) | Qué música y sonidos hacen falta, y la guía para el músico | A mano |
| [docs/decisiones.md](docs/decisiones.md) | Qué se decidió y por qué | A mano |
| [docs/ideas/](docs/ideas/) | Las ideas guardadas y las ya realizadas | A mano |
| [CLAUDE.md](CLAUDE.md) | Contexto y reglas para trabajar con una IA | A mano |

Los tres primeros no se editan: se regeneran con `npm run docs`. Para saber si están al día, `npm run docs -- --comprobar`.

## Con qué está hecho

[Phaser 3](https://phaser.io) para el juego, [Vite](https://vite.dev) para correrlo y compilarlo, y Python con OpenCV para preparar los recortes de las ilustraciones.
