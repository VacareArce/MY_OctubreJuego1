// Lugares de la aventura: cada ilustración es un sitio con salidas y zonas que se tocan.
// Las medidas están en píxeles del juego (540 x 675), la mitad de la ilustración original (1080 x 1350).
//
// Cada lugar tiene:
//   clave   = nombre corto del lugar.
//   nombre  = cómo se llama, en cada idioma ({ es, en }).
//   fondo   = ilustración de fondo (ver comun/ilustraciones.js).
//   salidas = por dónde se puede ir a otro lugar:
//               hacia = clave del lugar al que lleva;
//               lado  = 'izquierda', 'derecha', 'arriba' o 'abajo' (en qué borde está la flecha);
//               y     = altura de la flecha en los bordes izquierdo y derecho (en 'arriba' y 'abajo' sería x);
//               requiere (opcional) = condición para que la salida esté abierta (ver abajo).
//   zonas   = lugares de la ilustración que se pueden tocar. Las zonas pequeñas van
//             ANTES en la lista que las grandes que las tapen: gana la primera que contiene el toque.
//
// Cada zona tiene:
//   clave     = nombre corto de la zona (único dentro del lugar).
//   forma     = contorno de la zona: { elipse: [x, y, radioX, radioY] } o { puntos: [[x, y], …] }.
//   personaje = (opcional) gato que está ahí (ver personajes.js).
//   mirar     = (opcional) lo que se ve o se dice al tocarla cuando no pasa otra cosa: lista de líneas.
//   da        = (opcional) objeto que se recoge aquí (ver objetos.js), pero solo cuando hace falta.
//               Si todavía no hace falta y la zona tiene `mirar`, se muestra `mirar`.
//   alRecoger = (opcional) lo que se cuenta al recoger el objeto de `da`: lista de líneas.
//   pide      = (opcional, reservado) objeto que hay que llevar para poder usar la zona. Todavía no se usa.
//   requiere  = (opcional, reservado) condición para que la zona responda. Todavía no se usa en zonas.
//   puerta    = (opcional, reservado) clave de una salida que esta zona abre al tocarla. Todavía no se usa.
//
// Una línea de texto es { quien?, es, en }: sin `quien` es narración; con `quien` habla ese personaje.
// Una `requiere` es un objeto con cualquiera de estos campos (todos tienen que cumplirse):
//   cumplidos = encargos ya cumplidos; pedidos = encargos ya pedidos; tiene = objetos que se llevan;
//   momento   = (reservado) momento de la historia; todavía no se tiene en cuenta.
//
// Las coordenadas de los gatos y objetos salen de las medidas de gatos/escondites.js (días 1 y 6).

export const LUGAR_INICIAL = 'arbol';

export const LUGARES = [
  {
    clave: 'arbol',
    nombre: { es: 'El árbol', en: 'The tree' },
    fondo: 'dia-01',
    salidas: [{ hacia: 'ciruelas', lado: 'derecha', y: 250 }],
    zonas: [
      {
        // Lestat sentado en la banca: es quien pide el encargo.
        clave: 'lestat-banca',
        forma: { elipse: [440, 395, 48, 58] },
        personaje: 'lestat',
      },
      {
        // Lois asomada al hueco del tronco: apura y da la pista de ir al ciruelo.
        clave: 'lois-hueco',
        forma: { elipse: [208, 168, 55, 54] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Hola, hola! ¡Rápido, rápido! ¡Hay algo riquísimo en el ciruelo, a la derecha!',
            en: 'Hi, hi! Quick, quick! There is something super yummy in the plum tree, to the right!',
          },
          {
            quien: 'lois',
            es: '¡Ve ya! ¡Lestat no se va a mover solo, ya sabes cómo es!',
            en: 'Go now! Lestat is not going to move on his own, you know how he is!',
          },
        ],
      },
      {
        // El frasco de galletas sobre la banca.
        clave: 'frasco',
        forma: { elipse: [150, 400, 36, 44] },
        mirar: [
          {
            es: 'Un frasco lleno de galletas. La tapa está amarrada con un nudo que no hay quien suelte.',
            en: 'A jar full of cookies. The lid is tied down with a knot nobody could ever undo.',
          },
        ],
      },
      {
        // El cartón de leche, en la punta izquierda de la banca.
        clave: 'leche',
        forma: { elipse: [91, 416, 24, 30] },
        da: 'leche',
        alRecoger: [{ es: 'Tomas el cartón de leche. Todavía está fresco.', en: 'You take the milk carton. It is still cool.' }],
        mirar: [{ es: 'Un cartón de leche sobre la banca.', en: 'A carton of milk on the bench.' }],
      },
      {
        // Las bellotas que el árbol dejó caer al suelo.
        clave: 'bellotas',
        forma: { elipse: [192, 545, 28, 26] },
        da: 'bellota',
        alRecoger: [{ es: 'Escoges la bellota más redonda de todas.', en: 'You pick the roundest acorn of them all.' }],
        mirar: [
          {
            es: 'Bellotas y hojas secas. El árbol las deja caer cuando le da la gana.',
            en: 'Acorns and dry leaves. The tree drops them whenever it feels like it.',
          },
        ],
      },
    ],
  },
  {
    clave: 'ciruelas',
    nombre: { es: 'Las ciruelas', en: 'The plum trees' },
    fondo: 'dia-06',
    salidas: [{ hacia: 'arbol', lado: 'izquierda', y: 337 }],
    zonas: [
      {
        // Lois panza arriba, jugando con una ciruela (abajo a la izquierda).
        // Llegó antes que nadie, como siempre; en el cuento los dos gatos salen en los dos dibujos.
        clave: 'lois-pasto',
        forma: { elipse: [105, 610, 55, 35] },
        personaje: 'lois',
        mirar: [
          {
            es: 'Lois rueda panza arriba con una ciruela entre las patas.',
            en: 'Lois rolls belly-up with a plum between her paws.',
          },
          {
            quien: 'lois',
            es: '¡Llegué primero! ¡Te gané, te gané! Esta ciruela es mía, mía, mía... ¡no se comparte!',
            en: 'I got here first! I beat you, I beat you! This plum is mine, mine, mine... no sharing!',
          },
          {
            quien: 'lois',
            es: '¿Y Lestat en el pozo? ¡Nadie lo vio llegar! ¡Es un ninja perezoso!',
            en: 'And Lestat on the well? Nobody saw him get there! He is a lazy ninja!',
          },
        ],
      },
      {
        // Lestat sentado en el pozo amarillo.
        clave: 'lestat-pozo',
        forma: { elipse: [462, 465, 40, 40] },
        personaje: 'lestat',
        mirar: [
          {
            es: 'Lestat te mira desde el pozo sin mover ni un bigote.',
            en: 'Lestat watches you from the well without moving a single whisker.',
          },
          {
            quien: 'lestat',
            es: 'Mmm... desde aquí vigilo las ciruelas... ninguna se me escapa...',
            en: 'Mmm... from up here I keep an eye on the plums... not one gets away...',
          },
          {
            quien: 'lestat',
            es: 'Pero bajar a cogerlas... eso no... Para eso están... las manos de otros...',
            en: "But climbing down to pick them... no... That is what... other people's hands are for...",
          },
        ],
      },
      {
        // El árbol pequeño de la derecha: de aquí se coge la ciruela.
        clave: 'ciruelo',
        forma: { elipse: [425, 310, 100, 100] },
        da: 'ciruela',
        alRecoger: [
          {
            es: 'Estiras la mano y arrancas una ciruela morada, bien madura.',
            en: 'You reach up and pick a ripe, purple plum.',
          },
        ],
      },
    ],
  },
];

// Para buscar un lugar por su clave: LUGAR.arbol, LUGAR.ciruelas…
export const LUGAR = Object.fromEntries(LUGARES.map((l) => [l.clave, l]));
