// Los datos del capítulo 1 de la aventura de acertijos, «Antes de zarpar»: cómo empieza y cómo termina, sus lugares, sus objetos, lo que se toca, sus metas y sus pistas.
//
// El capítulo completo está pensado en papel en docs/capitulos/capitulo-1.md. Aquí solo está lo de las
// etapas 1 a 8 del plan (docs/motor-de-acertijos.md): el comienzo y el final, los tres lugares, la hamaca, que cambia
// el día por la noche, y los cinco acertijos, con sus pistas: la amarra; la vela, con el espejo y Lois; el baúl, con los
// banderines, el cuaderno y el candado; la tinta de noche, en el mapa; y el rumbo, con las estrellas.
//
// Todas las coordenadas se miden sobre el dibujo del capítulo, no sobre la pantalla: `dibujo` dice cuánto
// mide, y encaje.js las pasa a la pantalla. Una vez publicado el capítulo, sus claves no se renombran:
// quedan guardadas en la partida de quien juega.
//
// El capítulo tiene:
//   clave   = nombre corto del capítulo.
//   numero  = qué capítulo es: 1, 2… Se lee en el cartel de fin.
//   nombre  = su título, en cada idioma ({ es, en }). También se lee ahí.
//   dibujo  = { ancho, alto }: el tamaño sobre el que se miden todas las coordenadas.
//   empieza = clave del lugar donde empieza la partida.
//   entrada = (opcional) lo que se cuenta al empezar, una sola vez por partida (ver abajo).
//   final   = (opcional) lo que se cuenta cuando todas las metas están listas (ver abajo). Después sale el cartel de fin.
//   objetos = (opcional) lo que se puede llevar en la bandeja (ver abajo).
//   vistas  = (opcional) lo que se puede ver de cerca (ver abajo).
//   cuaderno = (opcional) las páginas que ella puede dibujar en su cuaderno (ver abajo).
//   lugares = los sitios que se recorren (ver abajo).
//   metas   = lo que hay que dejar listo para terminar; se ven siempre arriba, como dibujos que se encienden:
//               clave    = nombre corto de la meta;
//               icono    = el nombre de su dibujo (capitulo-1-bocetos.js);
//               listaCon = clave de la acción que la deja lista.
//   acertijos = de qué se puede pedir una pista (ver abajo).
//
// La `entrada` es una lista de pasos, que se cuentan en orden en el lugar donde `empieza` la partida. Cada uno tiene:
//   dice     = lo que se cuenta: una lista de líneas (ver abajo), sin `requiere`. Se pasan tocando.
//   senala   = (opcional) clave de una zona, o de un gato, de ese lugar: un destello la señala mientras se lee. Tiene que
//              estar ahí de día y de noche.
//   enciende = (opcional) claves de metas, en orden: sus dibujos de arriba se encienden uno tras otro mientras se lee, y al
//              pasar al siguiente quedan otra vez apagados. Así se entiende qué son.
//
// El `final` es otra lista de pasos, que se cuentan en orden. Mientras tanto no responde nada más. Cada uno tiene:
//   lugar   = clave del lugar donde ocurre, y
//   momento = si es de 'dia' o de 'noche'. Si no se está ya ahí a esa hora, se va con un fundido.
//   dice    = lo que se cuenta, igual que en la entrada.
//   vista   = (opcional) clave de la vista que se ve de cerca mientras se cuenta.
//   gesto   = (opcional) algo que se mueve mientras se cuenta. Los que hay están programados en FinCapitulo.js (GESTOS):
//               'girar-timon' = el timón de la vista da vueltas despacio;
//               'zarpar'      = el lugar se mece, como un barco que navega.
//
// Un objeto se consigue con una acción que lo `da` y se lleva mientras quede sin hacer alguna acción que lo pida:
// cuando ya no sirve para nada, sale solo de la bandeja. Hay dos clases: el que se usa en un sitio (se toca en la
// bandeja, queda seleccionado, y después se toca dónde) y el que se mira de cerca (al tocarlo en la bandeja se abre). El
// que lleva `vista` es de los segundos: no se selecciona nunca. Cada objeto tiene:
//   clave     = nombre corto del objeto.
//   nombre    = cómo se llama, con su artículo y en minúscula, porque va dentro de una frase: «Usando el espejo».
//   icono     = el nombre de su dibujo en la bandeja.
//   siNoSirve = (solo el que se usa) lo que se cuenta al usarlo donde no hace nada. En cada sitio y a cada hora tiene
//               que quedar una línea.
//   vista     = (solo el que se mira) clave de la vista que se abre al tocarlo.
//   acciones  = (opcional, solo el que se mira) lo que se hace una sola vez al abrirlo, como las acciones de una zona,
//               pero sin `candado`. Si no toca hacer ninguna, se abre y no se cuenta nada.
//   seQueda   = (opcional) true si no sale nunca de la bandeja, aunque ninguna acción lo pida.
//
// Una vista es un dibujo que se abre de cerca al tocar la zona, o el objeto de la bandeja, que la nombra, o en el paso del
// `final` que la nombra. Si cambia con la hora, sus piezas llevan `requiere`, como las de un lugar. Cada una tiene:
//   clave = nombre corto de la vista.
//   fondo = el nombre de su dibujo. Mide lo que dice VISTA.dibujo (letreros.js), y sus coordenadas se cuentan desde su
//           esquina.
//   banderines = (opcional) los banderines que se ven en ella, de izquierda a derecha: [{ forma, dibujo }, …]. De aquí
//           sale la clave de un candado, y el revisor lo comprueba. `forma` es la del banderín (las que se saben pintar
//           están en capitulo-1-bocetos.js) y `dibujo`, el nombre de lo que lleva dentro, como en las ruedas.
//   estrellas = (opcional) las estrellas que se ven en ella: [[x, y], …]. Tienen que ser las del grupo `bueno` del cielo,
//           con la misma forma y al derecho, aunque midan otra cosa. El revisor lo comprueba.
//
// Una página del cuaderno aparece cuando se hace la acción que la `dibuja`, y se queda. Cada una tiene:
//   clave  = nombre corto de la página.
//   nombre = el título que se lee arriba, en cada idioma.
//   dibujo = el nombre de lo que ella dibujó. Mide lo que dice HOJA.dibujo (letreros.js).
//
// Cada lugar tiene:
//   clave   = nombre corto del lugar.
//   nombre  = cómo se llama, en cada idioma ({ es, en }).
//   fondo   = el nombre de su dibujo (capitulo-1-bocetos.js).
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
//   vista    = (opcional) clave de la vista que se abre al tocarla, todas las veces. Con ella, `mirar` es opcional: si
//              está, se cuenta encima de la vista.
//   requiere = (opcional) condición para que la zona exista (ver abajo).
//
// Una zona puede tener además `acciones`: cosas que se hacen una sola vez, como recoger algo. Al tocarla se hace la
// primera que se pueda; cuando no queda ninguna, se cuenta su `mirar`, que entonces es opcional. Cada acción tiene:
//   clave    = nombre corto (no se repite en todo el capítulo). Queda guardada en la partida.
//   dice     = lo que se cuenta al hacerla.
//   da       = (opcional) clave del objeto que se consigue.
//   dibuja   = (opcional) clave de la página que ella dibuja en su cuaderno.
//   candado  = (opcional) si hay que abrir un candado para hacerla (ver abajo). Hasta entonces no se cuenta su `dice`.
//   requiere = (opcional) condición para poder hacerla. Si dos acciones de la misma zona se pueden hacer a la
//              vez, el revisor avisa: hay que escribir cuál va primero, con `hecho` en la segunda.
//   opcional = (opcional) true si se puede terminar el capítulo sin hacerla y está bien así. Sin esta marca, el
//              revisor avisa de toda acción que no haga falta: casi siempre es que a otra se le olvidó pedirla. Y si la
//              lleva una que sí hace falta, también avisa.
//
// Un candado tiene tantas ruedas como banderines hay pintados en su tapa. Al tocar la zona se ve de cerca; cada rueda
// cambia de dibujo al tocarla, y solo se abre con la respuesta buena. Tiene:
//   fondo    = el nombre del dibujo que se ve detrás, con la tapa. Mide lo mismo que el de una vista.
//   tapa     = las formas de los banderines pintados en la tapa, de izquierda a derecha. Cada una dice qué banderín hay
//              que mirar: el dibujo que ese banderín lleva dentro es el que va en su rueda.
//   dibujos  = los nombres de los dibujos que enseña cada rueda, en el orden en que salen. Todas empiezan por el primero.
//   solucion = el dibujo que tiene que enseñar cada rueda. El revisor comprueba que es el que sale de los banderines.
//   siFalla  = lo que se cuenta al probar a abrirlo con otra respuesta.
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
//               cada una de las demás, `responde`: lo que se cuenta al equivocarse. Si son grupos de estrellas, cada
//               una lleva además `estrellas`: dónde está cada una, en el dibujo del lugar ([[x, y], …]).
//   alAcertar = la acción que queda hecha al tocar la buena: su clave, lo que se dice (`dice`) y, si hacen falta, `da`,
//               `dibuja` y `opcional`, como en las acciones de una zona. Con `requiere`, el grupo se ve y se toca, pero
//               todavía no se puede elegir: hasta que se cumpla, cualquiera responde con `todaviaNo`.
//   todaviaNo = (solo si `alAcertar` lleva `requiere`) lo que se cuenta mientras no se puede elegir.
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
//
// Un acertijo es algo de lo que se puede pedir una pista, con el botón «?» de la barra de arriba. No cambia nada de cómo se
// resuelve: eso lo dicen las zonas, los objetos y las acciones. El botón enseña los que se pueden intentar en ese momento, en
// el orden de la lista. Mientras el capítulo no esté terminado tiene que haber alguno. Cada uno tiene:
//   clave    = nombre corto (no se repite). Queda guardada en la partida, con cuántas pistas se han pedido.
//   nombre   = lo que se lee en el botón para elegirlo. Se ve antes de resolverlo: que no descubra nada.
//   seResuelveCon = clave de la acción que lo da por resuelto: desde entonces ya no se ofrece. Toda acción que deja lista una
//              meta tiene que ser la de algún acertijo.
//   requiere = (opcional) desde cuándo se ofrece, con los mismos campos de arriba, menos `usando`. Sin él, desde el principio.
//              No se puede ofrecer uno que todavía no se pueda resolver sin resolver antes otro, ni dejar sin ofrecer uno
//              que ya se pueda resolver: el revisor comprueba las dos cosas.
//   pistas   = tres, en el orden en que se piden: cada una más clara, y la última casi da la respuesta. Cada una es
//              { quien, es, en }: siempre la dice un gato. Se puede pedir a cualquier hora y en cualquier lugar: tiene que ser
//              verdad de día y de noche. Eso no lo mira el revisor.

// Dónde está Lois. Lo comparten ella y la zona que hay en su sitio cuando se usa el espejo.
const SITIO_DE_LOIS = { elipse: [100, 340, 50, 44] };

// Los banderines del muelle, de izquierda a derecha. Es la única lista: con ella se pintan los que cuelgan en el muelle,
// los de la vista y los del cuaderno (capitulo-1-bocetos.js), y con ella comprueba el revisor la clave del candado.
export const BANDERINES = [
  { forma: 'cuadrado', dibujo: 'dibujo-concha' },
  { forma: 'golondrina', dibujo: 'dibujo-huella' },
  { forma: 'redondo', dibujo: 'dibujo-pez' }, // este no está en la tapa del baúl
  { forma: 'triangulo', dibujo: 'dibujo-ancla' },
];

// Las formas de los banderines pintados en la tapa del baúl, de izquierda a derecha.
export const TAPA_DEL_BAUL = ['triangulo', 'cuadrado', 'golondrina'];

// Las figuras que forman las estrellas. Cada una es una lista de puntos contados desde su centro, en el orden en que los une
// la raya (capitulo-1-bocetos.js). Se distinguen por cuántas estrellas tienen y por su forma, nunca por el color.
const FIGURAS = {
  triangulo: [[-1, -62], [20, 0], [43, 60], [1, 56], [-41, 50], [-20, -8]], // seis: las tres puntas y una en medio de cada lado
  zigzag: [[-44, -18], [-22, 24], [0, -12], [22, 26], [44, -24]], // cinco, en zigzag
  cazo: [[43, -64], [31, -34], [16, -6], [6, 22], [-38, 17], [-33, 55], [9, 64]], // siete: el mango y, desde la cuarta, la olla
};

// Los tres grupos del cielo de la cubierta, y el que enseña el mapa: qué figura es, dónde va su centro (x, y) y cuántas veces
// más grande que en la lista de arriba (`e`). Son la única lista: con ella se pintan los del cielo, el del mapa, el del
// cuaderno y el que se ve desde el timón, en el final (capitulo-1-bocetos.js), y con ella comprueba el revisor que el del mapa es el bueno.
// Los del cielo quedan por encima de la hoja del cuaderno abierto (HOJA, en letreros.js): así se comparan sin memorizar.
export const EN_EL_CIELO = [
  { figura: 'triangulo', x: 63, y: 160 },
  { figura: 'zigzag', x: 370, y: 102 }, // deja sitio, a su izquierda, al nudo de la vela
  { figura: 'cazo', x: 476, y: 168 },
];
export const EN_EL_MAPA = { figura: 'cazo', x: 172, y: 168, e: 1.5 };

// Dónde queda cada estrella de un grupo.
export const estrellasDe = ({ figura, x, y, e = 1 }) => FIGURAS[figura].map(([dx, dy]) => [x + dx * e, y + dy * e]);

export const CAPITULO_1 = {
  clave: 'capitulo-1',
  numero: 1,
  nombre: { es: 'Antes de zarpar', en: 'Before setting sail' },
  dibujo: { ancho: 540, alto: 675 },
  empieza: 'cubierta', // donde están Lois y el baúl

  // Lois cuenta qué se busca y dónde está, y nombra las tres metas.
  entrada: [
    {
      dice: [
        {
          quien: 'lois',
          es: '¡Marinera! ¡Hoy zarpamos! ¡Tengo barco, tengo parche y ahora tengo un mapa DE VERDAD!',
          en: 'Sailor! We set sail today! I have a boat, I have an eyepatch, and now I have a REAL map!',
        },
      ],
    },
    {
      senala: 'baul',
      dice: [{ quien: 'lois', es: '¡Está en ese baúl, el de la X! ...¡que no se abre!', en: "It's in that chest, the one with the X! ...And it won't open!" }],
    },
    {
      enciende: ['vela', 'amarra', 'rumbo'], // en el orden en que las dice, que no es el de la barra
      dice: [
        {
          quien: 'lois',
          es: '¡Para zarpar hacen falta tres cosas! ¡La vela suelta! ¡La amarra lista! ¡Y saber a dónde vamos!',
          en: "To set sail we need three things! The sail untied! The mooring ready! And to know where we're going!",
        },
      ],
    },
  ],

  // Todo pasa a la vez y de noche. Lo que hace cada gato se cuenta con palabras: no hay dibujos de ellos haciéndolo.
  final: [
    {
      lugar: 'cubierta',
      momento: 'noche',
      dice: [
        {
          // La última meta se puede cumplir de día o ya de noche: la frase vale en los dos casos.
          es: 'La noche está despejada. La vela está suelta, la amarra está lista y el mapa ya dijo a dónde ir.',
          en: 'The night is clear. The sail is untied, the mooring is ready, and the map has already said where to go.',
        },
        { quien: 'lois', es: '¡TODO LISTO! ¡Tripulación, a sus puestos! ¡ZARPAMOS!', en: "ALL SET! Crew, to your posts! WE'RE SETTING SAIL!" },
      ],
    },
    {
      lugar: 'cubierta',
      momento: 'noche',
      vista: 'timon',
      gesto: 'girar-timon',
      dice: [
        {
          es: 'Lois salta al timón y lo gira hacia las estrellas del mapa.',
          en: 'Lois jumps to the wheel and turns it toward the stars on the map.',
        },
      ],
    },
    {
      lugar: 'cubierta',
      momento: 'noche',
      gesto: 'zarpar',
      dice: [
        {
          es: 'Lestat se levanta por primera vez en todo el día... y suelta la amarra. No duda ni un momento de cuál es.',
          en: 'Lestat gets up for the first time all day... and unties the mooring. He knows right away which one it is.',
        },
        {
          es: 'La vela se hincha. El barco se aparta del muelle, despacito, en plena noche.',
          en: 'The sail fills with wind. The boat pulls away from the dock, nice and slow, in the middle of the night.',
        },
      ],
    },
    {
      // Lo que se descubre. La pata manchada de tinta que asoma en la vista es la de Lestat: nadie lo dice.
      lugar: 'cubierta',
      momento: 'dia',
      vista: 'reverso',
      dice: [
        {
          es: 'Amanece en alta mar. Con el sol de frente, al mapa se le transparenta algo por detrás...',
          en: 'Dawn breaks on the open sea. With the sun shining through the map, something shows on the back...',
        },
        {
          quien: 'lois',
          es: '¡Es la hoja del rollo de canela! ¡La de NUESTRA cocina! ¡¿Quién anda arrancando hojas de mi recetario?!',
          en: "It's the cinnamon roll page! From OUR kitchen! Who's been tearing pages out of my recipe book?!",
        },
        { quien: 'lestat', es: '...Qué cosas...', en: '...Fancy that...' },
      ],
    },
  ],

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
    {
      // Se mira de cerca. De día está en blanco, salvo una lunita en una esquina, que es la pista: hay que mirarlo de
      // noche. Entonces brilla la tinta, y ella copia las estrellas en el cuaderno. De día se abre sin decir nada: que
      // hay una luna tiene que verlo quien juega.
      clave: 'mapa',
      nombre: { es: 'el mapa', en: 'the map' },
      icono: 'objeto-mapa',
      seQueda: true,
      vista: 'mapa',
      acciones: [
        {
          clave: 'ver-tinta',
          requiere: { momento: 'noche' },
          dibuja: 'estrellas',
          dice: [
            {
              es: 'En la oscuridad, la tinta brilla: un camino y, al final, unas estrellas. Quedan dibujadas en el cuaderno.',
              en: 'In the dark, the ink glows: a path and, at the end of it, some stars. Into the notebook they go.',
            },
          ],
        },
      ],
    },
  ],

  vistas: [
    { clave: 'banderines', fondo: 'vista-banderines', banderines: BANDERINES },
    { clave: 'mapa', fondo: 'vista-mapa', estrellas: estrellasDe(EN_EL_MAPA) },
    // Las dos del final. La del timón también enseña las estrellas del mapa, pero no lleva `estrellas`: ahí ya no hay que buscarlas.
    { clave: 'timon', fondo: 'vista-timon' },
    { clave: 'reverso', fondo: 'vista-reverso' },
  ],

  cuaderno: [
    { clave: 'banderines', nombre: { es: 'Los banderines del muelle', en: 'The pennants on the dock' }, dibujo: 'cuaderno-banderines' },
    { clave: 'estrellas', nombre: { es: 'Las estrellas del mapa', en: 'The stars on the map' }, dibujo: 'cuaderno-estrellas' },
  ],

  lugares: [
    {
      clave: 'muelle',
      nombre: { es: 'El muelle', en: 'The dock' },
      fondo: 'capitulo-1-muelle',
      salidas: [{ hacia: 'cubierta', lado: 'arriba', donde: 122 }],
      zonas: [
        {
          // Los cuatro banderines que cuelgan del mástil: la clave del baúl. Se puede abrir probando, sin haberlos
          // mirado: por eso la acción es opcional.
          clave: 'banderines',
          forma: { puntos: [[212, 58], [538, 58], [538, 152], [212, 152]] },
          vista: 'banderines',
          acciones: [
            {
              clave: 'mirar-banderines',
              dibuja: 'banderines',
              opcional: true,
              dice: [
                {
                  es: 'Cuatro banderines al viento, todos distintos. Quedan dibujados en el cuaderno.',
                  en: 'Four pennants in the wind, all different. Into the notebook they go.',
                },
              ],
            },
          ],
        },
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
              forma: { elipse: [390, 388, 58, 46] },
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
              forma: { elipse: [496, 466, 42, 46] },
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
          // El rumbo: de noche hay tres grupos de estrellas, y uno es el que dibuja el mapa. Se tocan desde el principio,
          // pero hasta no haber visto la tinta Lois no sabe a cuáles ir.
          clave: 'estrellas',
          elegir: true,
          requiere: { momento: 'noche' },
          todaviaNo: [
            {
              quien: 'lois',
              es: '¡Tres grupos de estrellas! ¡Tres! ¿Y a cuál vamos? ¡Ni idea! ¡Pero qué ganas de ir!',
              en: "Three bunches of stars! Three! And which one do we sail to? No idea! But I can't wait to go!",
            },
          ],
          opciones: [
            {
              clave: 'estrellas-1',
              forma: { puntos: [[4, 84], [122, 84], [122, 240], [4, 240]] },
              estrellas: estrellasDe(EN_EL_CIELO[0]),
              responde: [
                {
                  quien: 'lois',
                  es: '¡A toda vela hacia...! ¡Mmm! ¡No, no! ¡Ese no es el del mapa!',
                  en: "Full sail toward...! Hmm! No, no! That's not the one on the map!",
                },
              ],
            },
            {
              clave: 'estrellas-2',
              forma: { puntos: [[310, 60], [426, 60], [426, 142], [310, 142]] },
              estrellas: estrellasDe(EN_EL_CIELO[1]),
              responde: [
                {
                  quien: 'lois',
                  es: '¡Mmm! ¡Ese no es el del mapa! ¡Y yo que ya tenía una pata en el timón!',
                  en: "Hmm! That's not the one on the map! And I already had a paw on the wheel!",
                },
              ],
            },
            { clave: 'estrellas-3', forma: { puntos: [[426, 88], [538, 88], [538, 248], [426, 248]] }, estrellas: estrellasDe(EN_EL_CIELO[2]), buena: true },
          ],
          alAcertar: {
            clave: 'fijar-rumbo',
            requiere: { hecho: ['ver-tinta'] },
            dice: [
              { quien: 'lois', es: '¡ESE! ¡ESE ES! ¡Igualito al del mapa! ¡Lo encontramos!', en: "THAT ONE! THAT'S IT! Just like the one on the map! We found it!" },
              {
                quien: 'lois',
                es: '¡Al timón! ¡Gira, gira, gira...! ¡Uy, me pasé! ¡Un poquito para acá! ¡Rumbo listo!',
                en: 'To the wheel! Turn, turn, turn...! Oops, too far! A tiny bit back! Course ready!',
              },
            ],
          },
          mirar: [
            {
              quien: 'lois',
              es: '¡Ya tenemos rumbo! ¡Que nadie toque el timón! ...¡Bueno, yo sí! ¡Un poquito!',
              en: "We have our course! Nobody touch the wheel! ...Well, I can! Just a little!",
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
        {
          // El baúl de la X. La forma de cada banderín pintado en la tapa dice cuál mirar en el muelle, y el dibujo de ese
          // es el que va en la rueda, de izquierda a derecha.
          clave: 'baul',
          forma: { puntos: [[22, 466], [190, 466], [190, 594], [22, 594]] },
          acciones: [
            {
              clave: 'abrir-baul',
              candado: {
                fondo: 'vista-baul',
                tapa: TAPA_DEL_BAUL,
                dibujos: ['dibujo-pez', 'dibujo-huella', 'dibujo-ancla', 'dibujo-concha'],
                solucion: ['dibujo-ancla', 'dibujo-concha', 'dibujo-huella'],
                siFalla: [{ es: 'Clac, clac... El candado no se abre.', en: "Click, clack... The padlock won't open." }],
              },
              da: 'mapa',
              dice: [
                { es: 'Clic. El candado se abre. Dentro del baúl hay un papel enrollado.', en: 'Click. The padlock opens. Inside the chest there is a rolled-up sheet of paper.' },
                {
                  quien: 'lois',
                  es: '¡LO SABÍA! ¡Un mapa! ¡Un mapa DE VERDAD! ¡Ya sabemos a dónde vamos! ...¿A dónde vamos?',
                  en: 'I KNEW IT! A map! A REAL map! Now we know where we are going! ...Where are we going?',
                },
              ],
            },
          ],
          mirar: [{ es: 'El baúl está abierto. Dentro ya no queda nada.', en: 'The chest is open. There is nothing left inside.' }],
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
    { clave: 'rumbo', icono: 'meta-rumbo', listaCon: 'fijar-rumbo' },
  ],

  // El baúl, el mapa y el rumbo van en cadena: cada uno se ofrece cuando se resuelve el anterior. La amarra y la vela, desde
  // el principio.
  acertijos: [
    {
      clave: 'baul',
      nombre: { es: 'El baúl', en: 'The chest' },
      seResuelveCon: 'abrir-baul',
      pistas: [
        {
          quien: 'lois',
          es: '¡Tres rueditas con dibujos! ¡Quien lo cerró dejó la clave a la vista, seguro! ¡Yo lo haría!',
          en: 'Three little dials with pictures! Whoever locked it left the answer in plain sight, for sure! I would!',
        },
        {
          quien: 'lois',
          es: '¡En la tapa hay banderines pintados! ¡Y en el muelle cuelgan banderines! ¡Qué casualidad!',
          en: 'There are pennants painted on the lid! And there are pennants hanging on the dock! What a coincidence!',
        },
        {
          quien: 'lestat',
          es: 'La forma te dice cuál banderín mirar... su dibujo es el que va en la rueda... de izquierda a derecha...',
          en: 'The shape tells you which pennant to look at... its picture goes on the dial... from left to right...',
        },
      ],
    },
    {
      // La tinta de noche. Se llama «El mapa» para no decir que hay una tinta que ver.
      clave: 'tinta',
      nombre: { es: 'El mapa', en: 'The map' },
      seResuelveCon: 'ver-tinta',
      requiere: { hecho: ['abrir-baul'] },
      pistas: [
        {
          quien: 'lois',
          es: '¡Un mapa en blanco! ¡Nadie guarda un mapa vacío bajo candado! ¡Algo esconde!',
          en: "A blank map! Nobody keeps an empty map under lock and key! It's hiding something!",
        },
        {
          quien: 'lois',
          es: '¡Mira esa esquinita! ¿Para qué dibujarían una luna tan pequeña?',
          en: 'Look at that little corner! Why would anyone draw such a tiny moon?',
        },
        {
          quien: 'lestat',
          es: 'Yo volvería a abrirlo con la luna fuera... y si todavía es de día... una siestecita antes...',
          en: 'I would open it again with the moon out... and if it is still day... a little nap first...',
        },
      ],
    },
    {
      clave: 'amarra',
      nombre: { es: 'La amarra', en: 'The mooring' },
      seResuelveCon: 'soltar-amarra',
      pistas: [
        {
          quien: 'lois',
          es: '¡Tres cuerdas y un solo barco! ¡Soltar la que no es sería un desastre!',
          en: 'Three ropes and only one boat! Untying the wrong one would be a disaster!',
        },
        {
          quien: 'lois',
          es: '¡Empieza por el barco y síguela con el dedo! ¡Ojo cuando se cruzan!',
          en: 'Start at the boat and follow its rope with your finger! Watch out where they cross!',
        },
        {
          // Cuenta los `cruces` del boceto del muelle (capitulo-1-bocetos.js): si la frase y los cruces no dicen lo mismo, el
          // revisor avisa.
          quien: 'lestat',
          es: 'La del barco... pasa por encima de la de la cesta... y por debajo de la de la boya...',
          en: "The boat's rope... goes over the basket's... and under the buoy's...",
        },
      ],
    },
    {
      clave: 'vela',
      nombre: { es: 'La vela', en: 'The sail' },
      seResuelveCon: 'soltar-vela',
      pistas: [
        {
          quien: 'lestat',
          es: 'A Lois no se le pide nada... se le pone algo delante...',
          en: "You don't ask Lois for anything... you put something in front of her...",
        },
        {
          quien: 'lestat',
          es: 'El espejo del camarote... al sol... hace una manchita de luz muy tentadora...',
          en: 'The mirror in the cabin... in the sun... makes a very tempting little spot of light...',
        },
        {
          quien: 'lestat',
          es: 'Apunta la luz al nudo de la vela... ella hará el resto...',
          en: 'Point the light at the knot on the sail... she will do the rest...',
        },
      ],
    },
    {
      clave: 'rumbo',
      nombre: { es: 'El rumbo', en: 'The course' },
      seResuelveCon: 'fijar-rumbo',
      requiere: { hecho: ['ver-tinta'] },
      pistas: [
        {
          quien: 'lois',
          es: '¡De noche el mapa brilla! ¡Y al final del camino hay estrellas! ¡Estrellas de verdad, digo yo!',
          en: 'At night the map glows! And there are stars at the end of the path! Real stars, if you ask me!',
        },
        {
          quien: 'lois',
          es: '¡Sube a cubierta de noche y mira arriba! ¡Alguno de esos grupos se parece!',
          en: 'Go up on deck at night and look up! One of those bunches looks familiar!',
        },
        {
          quien: 'lestat',
          es: 'Cuenta las estrellas del cuaderno... y busca en el cielo el grupo que tiene las mismas... y la misma forma...',
          en: 'Count the stars in the notebook... then find the bunch in the sky with just as many... in the same shape...',
        },
      ],
    },
  ],
};
