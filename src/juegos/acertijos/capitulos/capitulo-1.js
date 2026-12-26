// Los datos del capítulo 1 de la aventura de acertijos, «Antes de zarpar»: sus lugares, lo que se toca y sus metas.
//
// El capítulo completo está pensado en papel en docs/capitulos/capitulo-1.md. Aquí solo está lo de la
// etapa 1 del plan (docs/motor-de-acertijos.md): el muelle, la cubierta y el acertijo de la amarra.
//
// Todas las coordenadas se miden sobre el dibujo del capítulo, no sobre la pantalla: `dibujo` dice cuánto
// mide, y encaje.js las pasa a la pantalla. Una vez publicado el capítulo, sus claves no se renombran:
// quedan guardadas en la partida de quien juega.
//
// El capítulo tiene:
//   clave   = nombre corto del capítulo.
//   dibujo  = { ancho, alto }: el tamaño sobre el que se miden todas las coordenadas.
//   empieza = clave del lugar donde empieza la partida.
//   lugares = los sitios que se recorren (ver abajo).
//   metas   = lo que hay que dejar listo para terminar; se ven siempre arriba, como dibujos que se encienden:
//               clave    = nombre corto de la meta;
//               icono    = su dibujo: una imagen del juego con ese nombre o, si no existe, un boceto (capitulo-1-bocetos.js);
//               listaCon = clave de la acción que la deja lista.
//
// Cada lugar tiene:
//   clave   = nombre corto del lugar.
//   nombre  = cómo se llama, en cada idioma ({ es, en }).
//   fondo   = su dibujo: una imagen del juego con ese nombre o, si no existe, un boceto (capitulo-1-bocetos.js).
//   salidas = por dónde se va a otro lugar:
//               hacia = clave del lugar al que lleva;
//               lado  = 'izquierda', 'derecha', 'arriba' o 'abajo' (en qué borde está el letrero);
//               donde = en qué parte de ese borde: la altura, si es 'izquierda' o 'derecha'; la distancia
//                       desde la izquierda, si es 'arriba' o 'abajo'.
//   zonas   = lo que se puede tocar. Si dos se pisan, gana la primera de la lista.
//
// Una zona sola tiene:
//   clave    = nombre corto (no se repite dentro del lugar).
//   forma    = su contorno: { elipse: [x, y, radioX, radioY] } o { puntos: [[x, y], …] }.
//   mirar    = lo que se cuenta al tocarla.
//   requiere = (opcional) condición para que la zona exista (ver abajo).
//
// Un grupo «elegir una» son varias zonas grandes de las que solo una es la buena. Tocar una ya es intentarlo:
//   clave     = nombre corto del grupo.
//   elegir    = true.
//   opciones  = las zonas, cada una con su clave y su forma. Una lleva `buena: true`;
//               cada una de las demás, `responde`: lo que se cuenta al equivocarse.
//   alAcertar = la acción que queda hecha al tocar la buena: su clave y lo que se dice (`dice`).
//   mirar     = (opcional) lo que se cuenta al tocar cualquiera cuando ya se acertó.
//   requiere  = (opcional) condición para que el grupo exista (ver abajo).
//
// `requiere` lleva cualquiera de estos campos, y tienen que cumplirse todos: lugar (una clave), momento
// ('dia' o 'noche'), hecho (lista de acciones ya hechas) y sinHacer (lista de acciones todavía sin hacer).
//
// Una línea de texto es { quien?, es, en }: con `quien` habla ese gato (aventura/personajes.js); sin él, es narración.

export const CAPITULO_1 = {
  clave: 'capitulo-1',
  dibujo: { ancho: 540, alto: 675 },
  empieza: 'muelle',

  lugares: [
    {
      clave: 'muelle',
      nombre: { es: 'El muelle', en: 'The dock' },
      fondo: 'capitulo-1-muelle',
      salidas: [{ hacia: 'cubierta', lado: 'arriba', donde: 122 }],
      zonas: [
        {
          // La amarra: hay que seguir con la vista la cuerda que sale del barco. Qué cuerda llega a cada
          // poste está en el dibujo (capitulo-1-bocetos.js); el revisor avisa si no coincide con la buena.
          clave: 'postes',
          elegir: true,
          opciones: [
            {
              clave: 'poste-1',
              forma: { elipse: [100, 515, 52, 62] },
              responde: [
                {
                  es: 'La boya se mueve y la cuerda vuelve a tensarse. Esa no era.',
                  en: 'The buoy bobs and the rope pulls tight again. Not that one.',
                },
              ],
            },
            {
              clave: 'poste-2',
              forma: { elipse: [270, 515, 52, 62] },
              responde: [
                {
                  es: 'La cesta se ladea y la cuerda vuelve a tensarse. Esa no era.',
                  en: 'The basket tips and the rope pulls tight again. Not that one.',
                },
              ],
            },
            { clave: 'poste-3', forma: { elipse: [440, 515, 52, 62] }, buena: true },
          ],
          alAcertar: {
            clave: 'soltar-amarra',
            dice: [{ quien: 'lois', es: '¡Amarra lista!', en: 'Mooring ready!' }],
          },
        },
      ],
    },
    {
      clave: 'cubierta',
      nombre: { es: 'La cubierta', en: 'The deck' },
      fondo: 'capitulo-1-cubierta',
      salidas: [{ hacia: 'muelle', lado: 'abajo', donde: 270 }],
      zonas: [
        {
          // La vela recogida. Por ahora solo se mira: su acertijo es de la etapa 3.
          clave: 'vela',
          forma: { elipse: [270, 196, 150, 62] },
          mirar: [
            {
              es: 'La vela está recogida y atada en lo alto del mástil.',
              en: 'The sail is furled and tied at the top of the mast.',
            },
          ],
        },
      ],
    },
  ],

  metas: [{ clave: 'amarra', icono: 'meta-amarra', listaCon: 'soltar-amarra' }],
};
