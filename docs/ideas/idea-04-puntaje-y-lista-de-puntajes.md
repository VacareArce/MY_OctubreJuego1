# Idea 4 — Puntaje y lista de puntajes

Estado: idea sin empezar. Anotada el 2026-12-18.

- **4.a** Agregar un puntaje (score) a los minijuegos.
- **4.b** Guardar el puntaje en algún lugar de datos, y conservar el más alto.
- **4.c** Permitir que quien juega escriba su nombre para registrar su puntaje
  en una lista de puntajes.

## Por decidir cuando se empiece

- Dónde se guarda. Hoy el progreso vive en `localStorage` (llaves
  `dias-de-gatos.*`), que es solo de cada teléfono o computador. Una lista
  compartida entre varias personas necesitaría un servicio externo, porque la
  página publicada en GitHub Pages no tiene dónde guardar datos.
- Si el puntaje es por minijuego, por nivel o uno general.
- Cómo se calcula en cada minijuego (gatos atrapados, vidas que sobran, tiempo…).
