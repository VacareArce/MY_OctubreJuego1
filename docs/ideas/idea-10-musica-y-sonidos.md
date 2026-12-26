# Idea 10 — Música y sonidos

Estado: 10.a hecha en el código el 2026-12-25; falta probarla en un teléfono de verdad. Lo demás, sin empezar. Anotada el 2026-12-25, cuando se supo que se suma un músico. Hoy el juego solo tiene sonidos de prueba, hechos con código. La guía para él está en `docs/sonido.md`.

La numeración es `10.<letra>`.

- **10.a La tubería del sonido.** Dónde van los archivos (`public/sonido/`), la lista que los declara (`src/comun/sonidos.js`), un solo módulo por el que pasa todo (`src/comun/sonido.js`), música y efectos que se encienden y apagan por separado en «Opciones», y un aviso de `npm run comprobar` si a un sonido le falta un archivo. Se puede hacer antes de tener música, probando con un sonido temporal.
- **10.b La primera tanda:** cinco músicas (menú, día, noche, minijuegos y final) y doce efectos comunes.
- **10.c Lo propio de cada minijuego,** y las voces de los gatos en los diálogos.
- **10.d La música de la aventura nueva:** el tema de «El mapa de la capitana» y una música por parada del viaje.
- **10.e Música que cambia por capas.** Solo si hace falta: para empezar basta fundir entre la pieza del día y la de la noche.

## Lo que quedó fuera de 10.a (anotado el 2026-12-25)

- **10.f El script que convierte** los WAV del músico a `.ogg` y `.m4a`, para que todo salga igual. Pide instalar `ffmpeg`. Hará falta cuando llegue la primera pieza.
- **10.g Un volumen que se pueda graduar** para la música y para los efectos. Hoy cada grupo solo se enciende o se apaga.
- Las llamadas de los demás sonidos de la primera tanda: se añaden con 10.b, al llegar cada uno. Las que ya existen están en `docs/sonido.md`, en «Dónde suena ya».

## Lo que hay que cuidar

- **Ningún acertijo depende solo del sonido:** mucha gente juega con el teléfono en silencio.
- **El peso:** todos los dibujos pesan hoy 4,8 MB; la meta es que todo el sonido pese menos de 8 MB.
- **Probar en teléfonos de verdad,** un iPhone y un Android: el primer toque, volver de otra pestaña, el interruptor de silencio y que los bucles empalmen.

## Por decidir

Con él: el estilo, si está de acuerdo con que su música sea pública, los derechos, cómo firma, hasta dónde quiere integrar y dónde se guardan los originales. La lista está en `docs/sonido.md`, en «Para hablar con él».
