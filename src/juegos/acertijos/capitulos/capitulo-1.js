// Los datos del capítulo 1 de la aventura de acertijos, «Antes de zarpar»: sus lugares, sus objetos, lo que se toca y sus metas.
//
// El capítulo completo está pensado en papel en docs/capitulos/capitulo-1.md. Aquí solo está lo de las
// etapas 1 a 3 del plan (docs/motor-de-acertijos.md): los tres lugares, el acertijo de la amarra, la
// hamaca, que cambia el día por la noche, y el acertijo de la vela, con el espejo y Lois.
//
// Todas las coordenadas se miden sobre el dibujo del capítulo, no sobre la pantalla: `dibujo` dice cuánto
// mide, y encaje.js las pasa a la pantalla. Una vez publicado el capítulo, sus claves no se renombran:
// quedan guardadas en la partida de quien juega.
//
// El capítulo tiene:
//   clave   = nombre corto del capítulo.
//   dibujo  = { ancho, alto }: el tamaño sobre el que se miden todas las coordenadas.
//   empieza = clave del lugar donde empieza la partida.
//   objetos = (opcional) lo que se puede llevar en la bandeja (ver abajo).
//   lugares = los sitios que se recorren (ver abajo).
//   metas   = lo que hay que dejar listo para terminar; se ven siempre arriba, como dibujos que se encienden:
//               clave    = nombre corto de la meta;
//               icono    = su dibujo: una imagen del juego con ese nombre o, si no existe, un boceto (capitulo-1-bocetos.js);
//               listaCon = clave de la acción que la deja lista.
//
// Un objeto se consigue con una acción que lo `da` y se lleva mientras quede sin hacer alguna acción que lo pida:
// cuando ya no sirve para nada, sale solo de la bandeja. Para usarlo se toca en la bandeja, queda seleccionado, y
// después se toca dónde. Cada objeto tiene:
//   clave     = nombre corto del objeto.
//   nombre    = cómo se llama, con su artículo y en minúscula, porque va dentro de una frase: «Usando el espejo».
//   icono     = su dibujo en la bandeja: una imagen del juego con ese nombre o, si no existe, un boceto.
//   siNoSirve = lo que se cuenta al usarlo donde no hace nada. En cada sitio y a cada hora tiene que quedar una línea.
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
//   gatos   = (opcional) los gatos que se mueven por el lugar. Cada uno es una zona sola, sin `requiere` (están
//               siempre), que además lleva `imagen`: la imagen o el recorte (comun/listaCalcomanias.js) que se pone en
//               el centro de su forma y con su ancho. Se ven por delante del dibujo, así que ganan a las zonas.
//
// Una zona sola tiene:
//   clave    = nombre corto (no se repite dentro del lugar).
//   forma    = su contorno: { elipse: [x, y, radioX, radioY] } o { puntos: [[x, y], …] }.
//   mirar    = lo que se cuenta al tocarla.
//   requiere = (opcional) condición para que la zona exista (ver abajo).
//
// Una zona puede tener además `acciones`: cosas que se hacen una sola vez, como recoger algo. Al tocarla se hace la
// primera que se pueda; cuando no queda ninguna, se cuenta su `mirar`, que entonces es opcional. Cada acción tiene:
//   clave    = nombre corto (no se repite en todo el capítulo). Queda guardada en la partida.
//   dice     = lo que se cuenta al hacerla.
//   da       = (opcional) clave del objeto que se consigue.
//   requiere = (opcional) condición para poder hacerla. Si dos acciones de la misma zona se pueden hacer a la
//              vez, el revisor avisa: hay que escribir cuál va primero, con `hecho` en la segunda.
//   opcional = (opcional) true si se puede terminar el capítulo sin hacerla y está bien así. Sin esta marca, el
//              revisor avisa de toda acción que no haga falta: casi siempre es que a otra se le olvidó pedirla.
//
// Un interruptor es una zona que, en vez de `mirar`, lleva `interruptor`: algo que se puede hacer las veces que
// se quiera y nunca queda «hecho». Además de su clave, su forma y su `requiere`, tiene:
//   interruptor = { cambia, dice }:
//                   cambia = qué cambia. Por ahora solo hay uno: 'momento', que pasa del día a la noche y al revés;
//                   dice   = lo que se cuenta antes de que cambie.
//
// Un grupo «elegir una» son varias zonas grandes de las que solo una es la buena. Tocar una ya es intentarlo:
//   clave     = nombre corto del grupo.
//   elegir    = true.
//   opciones  = las zonas, cada una con su clave y su forma. Una lleva `buena: true`;
//               cada una de las demás, `responde`: lo que se cuenta al equivocarse.
//   alAcertar = la acción que queda hecha al tocar la buena: su clave, lo que se dice (`dice`) y, si hacen falta, `da`
//               y `opcional`, como en las acciones de una zona.
//   mirar     = (opcional) lo que se cuenta al tocar cualquiera cuando ya se acertó.
//   requiere  = (opcional) condición para que el grupo exista (ver abajo).
//   persigue  = (opcional) clave de un gato del lugar: se elige a dónde va una manchita de luz, y ese gato salta detrás.
//
// `requiere` lleva cualquiera de estos campos, y tienen que cumplirse todos: lugar (una clave), momento
// ('dia' o 'noche'), hecho (lista de acciones ya hechas), sinHacer (lista de acciones todavía sin hacer), tiene (un
// objeto que se lleva) y usando (el objeto que está seleccionado en la bandeja). Mientras hay un objeto seleccionado
// solo existe lo que lo pide con `usando`; al tocar cualquier otra cosa se cuenta el `siNoSirve` del objeto.
//
// Una línea de texto es { quien?, es, en, requiere? }: con `quien` habla ese gato (aventura/personajes.js); sin él,
// es narración. Con `requiere`, la línea solo se dice cuando se cumple: así se cuenta una cosa de día y otra de
// noche. En cada momento tiene que quedar al menos una línea; si no, el revisor avisa.

// Dónde está Lois. Lo comparten ella y la zona que hay en su sitio cuando se usa el espejo.
const SITIO_DE_LOIS = { elipse: [100, 340, 50, 44] };

export const CAPITULO_1 = {
  clave: 'capitulo-1',
  dibujo: { ancho: 540, alto: 675 },
  empieza: 'muelle',

  objetos: [
    {
      clave: 'espejo',
      nombre: { es: 'el espejo', en: 'the mirror' },
      icono: 'objeto-espejo',
      siNoSirve: [
        {
          requiere: { momento: 'noche' },
          es: 'Es de noche. Sin sol, el espejo no da luz.',
          en: 'It is night. With no sun, the mirror gives no light.',
        },
        {
          requiere: { momento: 'dia', lugar: 'muelle' },
          es: 'La manchita de luz baila por las tablas. Aquí no hay quien la persiga.',
          en: 'The spot of light dances along the planks. There is no one here to chase it.',
        },
        {
          requiere: { momento: 'dia', lugar: 'cubierta' },
          es: 'Ahí la manchita de luz casi no se ve.',
          en: 'You can hardly see the spot of light there.',
        },
        {
          requiere: { momento: 'dia', lugar: 'camarote' },
          es: 'La manchita de luz pasa por encima de Lestat. Él abre un ojo... y lo vuelve a cerrar.',
          en: 'The spot of light slides over Lestat. He opens one eye... and closes it again.',
        },
      ],
    },
  ],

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
      salidas: [
        { hacia: 'muelle', lado: 'abajo', donde: 270 },
        { hacia: 'camarote', lado: 'abajo', donde: 440 },
      ],
      gatos: [
        {
          // Lois, subida a la baranda. Dice que ya va a soltar la vela, y no va.
          clave: 'lois',
          imagen: 'gato-tejado',
          forma: SITIO_DE_LOIS,
          mirar: [
            {
              quien: 'lois',
              requiere: { sinHacer: ['soltar-vela'] },
              es: '¡Ya voy, ya voy! ¡Ahora mismo suelto la vela! ¡Un segundito! ...¡Uy, una mosca!',
              en: "I'm going, I'm going! I'll untie the sail right now! Just a second! ...Ooh, a fly!",
            },
            {
              quien: 'lois',
              requiere: { hecho: ['soltar-vela'] },
              es: '¿Viste la vela? ¡La solté yo! ¡Yo solita! ¡Ya te dije que iba!',
              en: 'Did you see the sail? I untied it! All by myself! I told you I was going!',
            },
          ],
        },
      ],
      zonas: [
        {
          // El acertijo de la vela: con el espejo y de día se elige a dónde apuntar la luz, y Lois salta detrás.
          // Lo que toca, lo araña: si la luz va al nudo, lo deshace.
          clave: 'luz',
          elegir: true,
          requiere: { usando: 'espejo', momento: 'dia' },
          persigue: 'lois',
          opciones: [
            { clave: 'luz-nudo', forma: { elipse: [270, 122, 58, 46] }, buena: true },
            {
              clave: 'luz-baranda',
              forma: { elipse: [440, 388, 58, 46] },
              responde: [
                {
                  quien: 'lois',
                  es: '¡La tengo! ¡La...! ¡Uy, uy, que me caigo al agua! ¡No la tengo!',
                  en: "Got it! Got...! Whoa, whoa, I'm falling in the water! Nope, lost it!",
                },
              ],
            },
            {
              clave: 'luz-mastil',
              forma: { elipse: [270, 478, 52, 46] },
              responde: [
                {
                  quien: 'lois',
                  es: '¡Quieta ahí! ¡Quieta! ¿Dónde se metió? ¡Estaba justo debajo de mi pata!',
                  en: 'Stay still! Still! Where did it go? It was right under my paw!',
                },
              ],
            },
            {
              clave: 'luz-barril',
              forma: { elipse: [88, 546, 54, 48] },
              responde: [
                {
                  es: 'Lois araña el barril con todas sus ganas. La luz sigue ahí, tan tranquila.',
                  en: 'Lois scratches the barrel as hard as she can. The light is still there, not bothered at all.',
                },
              ],
            },
          ],
          alAcertar: {
            clave: 'soltar-vela',
            dice: [
              { es: 'Zas, zas, zas. El nudo se deshace y la vela cae, suelta.', en: 'Swish, swish, swish. The knot comes undone and the sail drops open.' },
              {
                quien: 'lois',
                es: '¡Casi la atrapo! ...¿Eh? ¿La vela? ¡Claro que fui yo! ¡Vela lista!',
                en: 'I almost caught it! ...Huh? The sail? Of course that was me! Sail ready!',
              },
            ],
          },
        },
        {
          // Usar el espejo en la propia Lois: la luz hay que ponérsela delante.
          clave: 'luz-en-lois',
          forma: SITIO_DE_LOIS,
          requiere: { usando: 'espejo', momento: 'dia' },
          mirar: [
            {
              quien: 'lois',
              es: '¡Eh! ¡En los ojos no! ¡Pero qué brillo! ¡Si se moviera, lo atrapaba! ¡Seguro!',
              en: "Hey! Not in my eyes! But so shiny! If it moved, I'd catch it! For sure!",
            },
          ],
        },
        {
          // La vela y el nudo que la sujeta, donde ella no llega.
          clave: 'vela',
          forma: { elipse: [270, 172, 150, 94] },
          mirar: [
            {
              requiere: { sinHacer: ['soltar-vela'] },
              es: 'La vela está recogida. La sujeta un nudo, en lo alto del mástil. Desde aquí no se alcanza.',
              en: 'The sail is furled. A knot holds it, at the top of the mast. It is out of reach from here.',
            },
            {
              requiere: { hecho: ['soltar-vela'] },
              es: 'La vela cuelga suelta y se mueve con el viento.',
              en: 'The sail hangs loose and sways in the wind.',
            },
          ],
        },
      ],
    },
    {
      clave: 'camarote',
      nombre: { es: 'El camarote', en: 'The cabin' },
      fondo: 'capitulo-1-camarote',
      salidas: [{ hacia: 'cubierta', lado: 'arriba', donde: 84 }],
      zonas: [
        {
          // El espejo de mano, sobre la mesa. Al recogerlo, la zona desaparece con él.
          clave: 'espejo',
          forma: { elipse: [482, 520, 46, 40] },
          requiere: { sinHacer: ['recoger-espejo'] },
          acciones: [
            {
              clave: 'recoger-espejo',
              da: 'espejo',
              dice: [
                { es: 'Un espejo de mano. Cabe justo en el bolsillo.', en: 'A hand mirror. It fits just right in a pocket.' },
                {
                  requiere: { momento: 'dia' },
                  es: 'Le da el sol, y una manchita de luz baila por la pared.',
                  en: 'The sun hits it, and a little spot of light dances on the wall.',
                },
              ],
            },
          ],
        },
        {
          // La mitad libre de la hamaca, la de la almohada vacía: acostarse cambia el día por la noche, y al revés.
          clave: 'hamaca',
          forma: { puntos: [[322, 372], [524, 336], [516, 420], [440, 496], [322, 512]] },
          interruptor: {
            cambia: 'momento',
            dice: [
              {
                quien: 'lestat',
                requiere: { momento: 'dia' },
                es: 'Mmm... échate... hay sitio... Cuando despiertes... ya habrá luna...',
                en: 'Mmm... lie down... there is room... When you wake up... the moon will be out...',
              },
              {
                quien: 'lestat',
                requiere: { momento: 'noche' },
                es: 'Mmm... otra siestecita... y sale el sol... Pobre... siempre trabajando...',
                en: 'Mmm... one more little nap... and the sun comes up... Poor thing... always working...',
              },
            ],
          },
        },
        {
          // Lestat, dormido en la otra mitad.
          clave: 'lestat',
          forma: { puntos: [[128, 336], [320, 358], [320, 512], [220, 496], [140, 420]] },
          mirar: [
            {
              quien: 'lestat',
              es: 'Zzz... yo solo uso la mitad... la otra... está libre... Zzz...',
              en: 'Zzz... I only use half of it... the other half... is free... Zzz...',
            },
          ],
        },
        {
          // El ojo de buey: por él se ve si es de día o de noche.
          clave: 'ojo-de-buey',
          forma: { elipse: [330, 214, 80, 80] },
          mirar: [
            {
              requiere: { momento: 'dia' },
              es: 'Por el ojo de buey se ve el mar, lleno de sol.',
              en: 'Through the porthole you can see the sea, full of sunlight.',
            },
            {
              requiere: { momento: 'noche' },
              es: 'La luna se asoma al ojo de buey y brilla sobre el mar.',
              en: 'The moon peeks in through the porthole and shines on the sea.',
            },
          ],
        },
      ],
    },
  ],

  metas: [
    { clave: 'amarra', icono: 'meta-amarra', listaCon: 'soltar-amarra' },
    { clave: 'vela', icono: 'meta-vela', listaCon: 'soltar-vela' },
  ],
};
