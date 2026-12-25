# Rumbo: qué sigue

Aquí se ordenan las ideas. Los archivos de `docs/ideas/` siguen siendo el depósito: una idea puede quedarse allí para siempre sin volverse compromiso. Lo que el juego busca está en `docs/vision.md`.

Escrito el 2026-12-25. Se reordena cada vez que se cierra algo.

## Ahora

Lo que está en marcha: como mucho una cosa por carril, porque cada una depende de alguien distinto.

### Arte · Los peces nuevos de la pesca

- **Qué cambia para quien juega:** los seis peces que hoy son siluetas de un color pasan a ser dibujos de mayedecolores.
- **Qué queda fuera:** las reglas de la pesca y los tres objetos que ya son recortes suyos.
- **Cómo se sabe que está:** en la lucha, en la libreta y en el cartel de captura se ve su dibujo, y `docs/arte.md` los marca «puesto en el juego».
- **Preparado el 2026-12-25:** ya existe dónde va el arte nuevo (`public/arte/` y `src/comun/arte.js`). Falta recibir los dibujos; los pasos para ponerlos están en `docs/arte.md`.

### Código · Idea 6: textos y elementos más grandes en móvil

**Hecha en el código el 2026-12-25. Falta probarla en un teléfono de verdad** antes de darla por cerrada.

- **Qué cambia para quien juega:** los diálogos, la guía, las reglas y los carteles se leen sin esfuerzo en el teléfono, y los botones y rótulos pequeños (pausa, mapa, salidas, «?», «versiones», «← Menú») se aciertan al primer toque.
- **Qué queda fuera:** usar el alto libre del teléfono (el juego ocupa el 58 % de la pantalla porque tiene la forma de las ilustraciones; eso se deja para lo que se construya nuevo), y los marcadores de dentro de los minijuegos.
- **Cómo se sabe que está:** en un teléfono de 360 de ancho, lo que se lee mide al menos 22 del juego (unos 15 puntos) y lo que se toca responde en una zona de al menos 68 (unos 45 puntos); se mira en el navegador con tamaño de teléfono, en español y en inglés; y `npm run comprobar` pasa.

Medido el 2026-12-25 en un teléfono de 375 × 812: una letra de 14 se veía de 9,7 puntos; un botón, de 35 de alto; un rótulo que se toca, de 21.

### Diseño · Definir lo que viene, con ella

- **Qué sale de aquí:** `docs/vision.md` sin la sección «Lo que falta decidir»: si es una evolución o un juego nuevo, qué historia tiene, cuáles son sus mecánicas centrales y cómo se enlaza todo.
- **Qué queda fuera:** construir. Esto se piensa y se escribe antes.
- **Cómo se sabe que está:** las ideas nuevas quedan en `docs/ideas/` y las primeras tres o cuatro, ordenadas aquí.

## Después (en orden, máximo cinco)

Este orden es una propuesta: se cambia cuando haga falta.

1. **7.5.a · Que se note que el regalo se puede tomar** (el rehilete del molino).
2. **5.p · Confirmar con ella cuál gato es Lois y cuál Lestat** en cada dibujo, y ajustar retratos y diálogos.
3. **5.n · Puertas para el jardín y la pesca.** Pide darles una pantalla de «ganaste».
4. **4 · Puntaje.** Con los pilares nuevos (más reto y que no aburra) gana peso. La lista compartida sigue por decidir: pide un servidor.
5. **2.a · Parcelas del jardín que no sean cuadros cafés.** Es un candidato de `docs/arte.md`.

## Más adelante (sin orden ni compromiso)

- **1 · Movimiento en las escenas** (hojas, burbujas, oleaje, el molino).
- **3 · Que los gatos caminen y salten.**
- **5.o · Un velo de noche con estrellas** o con un tono por lugar.

Sugerencias de la revisión del 2026-12-25 (todavía no son ideas del proyecto): sonido; icono de pestaña y vista previa al compartir el enlace.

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
