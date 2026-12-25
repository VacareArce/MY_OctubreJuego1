# Idea 6 — Textos y elementos más grandes en móvil

Estado: 6.a y 6.b hechas en el código el 2026-12-25; falta probarlas en un teléfono de verdad. Anotada el 2026-12-18.

- **6.a** Los textos se ven muy pequeños en el teléfono: agrandarlos.
- **6.b** Algunos elementos (botones, rótulos, zonas que se tocan) también
  quedan muy pequeños en móvil: corregirlos.

## Lo que quedó fuera (anotado el 2026-12-25)

- **6.c** Los marcadores de dentro del jardín y de la pesca (la hora, las semillas, el medidor) siguen con letra pequeña.
- **6.d** Usar el alto libre del teléfono: el juego ocupa el 58 % de la pantalla porque tiene la forma de las ilustraciones (4:5). Se deja para lo que se construya nuevo: conviene decidirlo con ella al empezar la aventura de acertijos (idea 9), porque afecta a la forma de los dibujos.

## Lo que se decidió al empezar (2026-12-25)

- Se agranda siempre, no solo en pantallas pequeñas.
- Mínimos para todo el juego, en `src/comun/config.js`: letra de 22 y zona de toque de 68.
- Lo que más costaba: leer los diálogos y la guía, tocar botones y rótulos pequeños, y leer las reglas y los carteles.

## Por decidir cuando se empiece (como se anotó el 2026-12-18)

- Cuáles pantallas y elementos son los que más cuesta leer o tocar (menú,
  campaña, cada minijuego): conviene revisarlos uno por uno en un teléfono.
- Si se agranda todo siempre o solo cuando la pantalla es pequeña.
- Un tamaño mínimo de letra y de zona tocable para todo el juego, puesto en
  `src/comun/config.js`, en vez de ajustar cada texto por separado.
