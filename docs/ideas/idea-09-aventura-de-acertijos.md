# Idea 9 — Una aventura de acertijos con una historia larga

Estado: definida el 2026-12-25; en construcción desde ese día. Del plan del motor (`docs/motor-de-acertijos.md`) están hechas las etapas 1 a 8: el capítulo 1 se juega entero, con su comienzo y su final, con arte temporal y con pistas, abriendo el juego con `?nivel=Acertijos`. Ya están construidas las ideas 9.c, 9.e, 9.g, 9.i y 9.j; pasarán a `realizadas.md` cuando la aventura salga en el menú (etapa 9). Es lo que viene después de la versión 7 (ver `docs/vision.md`).

La numeración es `9.<letra>`.

## Lo decidido

- **9.a El corazón del juego son los acertijos.** Quien juega observa, deduce y combina; no hace recados. Los minijuegos aparecen solo en momentos clave.
- **9.b Una historia larga, por capítulos.** Parte de la semilla «El mapa de la capitana»: Lois encuentra un mapa lleno de acertijos y el barco zarpa; cada capítulo es una parada. La historia se escribe en `docs/historia.md`.
- **9.c Los gatos dan pistas, solo si se les piden.** En tres pasos: primero orientan («¿has mirado el jardín de noche?»), después señalan dónde mirar y al final casi lo dicen. Las pistas ya vistas se pueden volver a leer.
- **9.d El primer capítulo es pequeño:** tres lugares y unos cinco acertijos, con dos que se puedan resolver en cualquier orden y algo que se descubre al final. Sale con dibujos nuevos terminados.
- **9.f Lo que existe se queda como está.** La campaña de encargos pasa a ser una opción más junto a los minijuegos («La primera aventura») y la aventura nueva ocupa el lugar principal del menú.

## Cómo se construye

El plan aprobado, con el formato de los datos y las nueve etapas, está en `docs/motor-de-acertijos.md`.

- **9.e Los acertijos son datos.** Cada acción dice qué pide (objetos, cosas ya hechas, si es de día o de noche), qué hace quien juega y qué cambia (aparece, desaparece o se abre algo). Así no hay que programar cada acertijo por separado.
- **9.g Un revisor que comprueba que nadie se queda atascado.** No basta con que exista una manera de terminar: desde cualquier punto al que se pueda llegar tiene que seguir habiendo un camino al final. Se comprueba capítulo por capítulo.
- **9.h El orden de trabajo:** la sinopsis (media página) → el primer capítulo, con elementos temporales → que lo juegue alguien que no sepa las respuestas → los dibujos definitivos → el capítulo siguiente.
- **9.i El cuaderno.** Cuando ella mira algo que es una pista, lo dibuja, y el cuaderno se abre en cualquier lugar: nadie tiene que memorizar un dibujo para usarlo en otro sitio. Salió el 2026-12-25 del primer capítulo en papel.
- **9.j Las metas a la vista:** unos pocos dibujos que se encienden cuando cada parte del capítulo está lista, para que la meta no dependa de recordar un diálogo.

## Tipos de acertijo, del más fácil de construir al más difícil

1. **Observar:** tocar un detalle del dibujo que no salta a la vista.
2. **Usar un objeto** sobre algo del dibujo (una llave oxidada que antes necesita aceite).
3. **Entender a un gato:** lo que dice sirve en otro lugar.
4. **Combinar dos objetos** del inventario (un imán y una cuerda).
5. **Seguir un orden:** tocar varias cosas en la secuencia que enseña una pista dibujada.
6. **Copiar símbolos** vistos en un dibujo para abrir algo en otro.
7. **Cambiar el momento:** de noche se ve lo que de día no (el día y la noche ya existen).
8. **Atar cabos entre lugares:** resolver algo aquí cambia algo allá.

Más adelante, si hacen falta: ordenar las piezas de una imagen, o descubrir quién miente comparando lo que dicen los personajes.

## Los riesgos, según los dos asesores

- **Volver a los recados, disfrazados.** Cada acertijo tiene que pedir una idea.
- **Agotar a la ilustradora.** Reutilizar lugares con pequeños cambios encima, y no pedir un dibujo hasta que su acertijo funcione.
- **Confundir difícil con frustrante.** Solo se sabe viendo jugar a alguien que no conoce las respuestas.
- **Hacer demasiado antes de saber si divierte.** Por eso el primer capítulo es pequeño.

## Por decidir

- La sinopsis: tiene un borrador provisional en `docs/historia.md` y el primer capítulo está en papel en `docs/capitulos/capitulo-1.md`. Falta ajustarlos con ella, sobre todo qué hay en la X.
- Cuántos capítulos.
- Si los minijuegos y la campaña actual se integran, y cómo.
- Cuánto dura el primer capítulo: los asesores dijeron entre 5 y 20 minutos.
