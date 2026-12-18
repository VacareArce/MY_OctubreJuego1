// Encargos de la aventura: lo que un gato le pide a la protagonista y cómo lo agradece.
//
// clave     = nombre corto del encargo.
// titulo    = cómo se llama, en cada idioma ({ es, en }).
// lugar     = lugar donde está quien lo pide (ver lugares.js).
// zona      = zona de ese lugar donde se pide y se entrega.
// pide      = lista de objetos que hay que entregar (ver objetos.js).
// premio    = objeto que se recibe al cumplirlo, o null si no hay.
// requiere  = condición para que el encargo esté disponible; {} = siempre. Admite
//             { cumplidos: [encargos], pedidos: [encargos], tiene: [objetos], momento }.
//             (`momento` está reservado: todavía no se tiene en cuenta.)
// dialogos  = cuatro listas de líneas { quien?, es, en } (sin `quien` es narración):
//   pedir    = al hablar por primera vez, cuando el gato cuenta lo que quiere;
//   recordar = al volver sin lo que pidió;
//   gracias  = al entregarlo;
//   despues  = al hablar de nuevo cuando ya está cumplido.

export const ENCARGOS = [
  {
    clave: 'antojo-de-ciruela',
    titulo: { es: 'Un antojo morado', en: 'A purple craving' },
    lugar: 'arbol',
    zona: 'lestat-banca',
    pide: ['ciruela'],
    premio: null,
    requiere: {},
    dialogos: {
      pedir: [
        {
          quien: 'lestat',
          es: 'Mmm... tengo un antojo, ¿sabes?... Algo morado... y jugoso...',
          en: 'Mmm... I have a craving, you know?... Something purple... and juicy...',
        },
        {
          quien: 'lestat',
          es: 'Pero ir hasta allá... da tanta pereza... ¿Me ayudas?...',
          en: 'But going all the way there... is just so much effort... Could you help me?...',
        },
        {
          es: 'Lestat estira una pata, despacio, hacia los ciruelos de la derecha.',
          en: 'Lestat slowly stretches out a paw toward the plum trees on the right.',
        },
      ],
      recordar: [
        {
          quien: 'lestat',
          es: 'Algo morado... y jugoso... ya sabes... Los ciruelos están a la derecha...',
          en: 'Something purple... and juicy... you know... The plum trees are to the right...',
        },
        {
          quien: 'lestat',
          es: 'Sin prisa... bueno... con un poquito de prisa...',
          en: 'No rush... well... maybe a tiny bit of a rush...',
        },
      ],
      gracias: [
        {
          es: 'Le acercas la ciruela y Lestat la huele muy despacio.',
          en: 'You hold out the plum and Lestat sniffs it very slowly.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... morada... jugosa... perfecta... Gracias...',
          en: 'Mmm... purple... juicy... perfect... Thank you...',
        },
        {
          quien: 'lestat',
          es: 'Ahora sí... puedo seguir descansando... en paz...',
          en: 'Now... I can keep on resting... in peace...',
        },
      ],
      despues: [
        {
          quien: 'lestat',
          es: 'Zzz... qué ciruela... tan buena... Zzz...',
          en: 'Zzz... what a plum... so good... Zzz...',
        },
      ],
    },
  },
];

// Para buscar un encargo por su clave: ENCARGO['antojo-de-ciruela']…
export const ENCARGO = Object.fromEntries(ENCARGOS.map((e) => [e.clave, e]));
