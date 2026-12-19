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
  {
    // Se abre cuando Lestat ya tiene su ciruela: Lois también quiere algo.
    clave: 'bellota-saltarina',
    titulo: { es: 'Una bellota que ruede', en: 'An acorn that rolls' },
    lugar: 'arbol',
    zona: 'lois-hueco',
    pide: ['bellota'],
    premio: null,
    requiere: { cumplidos: ['antojo-de-ciruela'] },
    dialogos: {
      pedir: [
        {
          quien: 'lois',
          es: '¡Oye, oye! ¡Ya que andas haciendo mandados...! ¡Yo quiero una bellota! ¡De las que ruedan!',
          en: 'Hey, hey! Since you are running errands anyway...! I want an acorn! The rolling kind!',
        },
        {
          quien: 'lois',
          es: '¡Hay un montón en el suelo, delante de la banca! ¡Corre, corre!',
          en: 'There are loads on the ground, in front of the bench! Run, run!',
        },
      ],
      recordar: [
        {
          quien: 'lois',
          es: '¿Y mi bellota? ¡Están en el suelo, entre las hojas! ¡No es tan difícil!',
          en: 'Where is my acorn? They are on the ground, among the leaves! It is not that hard!',
        },
      ],
      gracias: [
        {
          es: 'Lois atrapa la bellota en el aire y la hace rodar por todo el hueco.',
          en: 'Lois snatches the acorn out of the air and sends it rolling all around the hollow.',
        },
        {
          quien: 'lois',
          es: '¡Rueda, rueda, rueda! ¡Es perfecta! ¡Gracias, gracias, gracias!',
          en: 'It rolls, it rolls, it rolls! It is perfect! Thank you, thank you, thank you!',
        },
      ],
      despues: [
        {
          quien: 'lois',
          es: '¡No me distraigas, que la bellota se me escapa!',
          en: 'Do not distract me, my acorn is getting away!',
        },
      ],
    },
  },
  {
    // Lestat, ahora desde el pozo. Al cumplirlo regala la galleta que tenía escondida.
    clave: 'leche-fresca',
    titulo: { es: 'Sed de gato', en: 'A thirsty cat' },
    lugar: 'ciruelas',
    zona: 'lestat-pozo',
    pide: ['leche'],
    premio: 'galleta',
    requiere: { cumplidos: ['antojo-de-ciruela'] },
    dialogos: {
      pedir: [
        {
          quien: 'lestat',
          es: 'Mmm... la ciruela estaba buena... pero ahora... tengo sed...',
          en: 'Mmm... the plum was good... but now... I am thirsty...',
        },
        {
          quien: 'lestat',
          es: 'Hay leche... en la banca del árbol... Yo iría... pero el pozo está tan cómodo...',
          en: 'There is milk... on the bench by the tree... I would go... but this well is so comfy...',
        },
      ],
      recordar: [
        {
          quien: 'lestat',
          es: 'La leche... está en la banca... junto al frasco... Sin prisa... tengo todo el día...',
          en: 'The milk... is on the bench... next to the jar... No rush... I have all day...',
        },
      ],
      gracias: [
        {
          es: 'Lestat bebe la leche a lengüetazos lentos, uno... por... uno.',
          en: 'Lestat laps up the milk slowly, one... lick... at a time.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... gracias... Toma... guardaba esto... para una ocasión especial...',
          en: 'Mmm... thank you... Here... I was saving this... for a special occasion...',
        },
        {
          es: 'De detrás del pozo saca una galleta. Nadie sabe cómo logró abrir el frasco.',
          en: 'From behind the well he pulls out a cookie. Nobody knows how he got the jar open.',
        },
      ],
      despues: [
        {
          quien: 'lestat',
          es: 'Zzz... leche... ciruela... qué buen día... Zzz...',
          en: 'Zzz... milk... plum... what a good day... Zzz...',
        },
      ],
    },
  },
  {
    // Lois, en el pasto, cuando ya jugó con su bellota. La galleta solo sale del encargo de la leche.
    clave: 'galleta-para-lois',
    titulo: { es: 'Hambre de tanto jugar', en: 'Hungry from playing' },
    lugar: 'ciruelas',
    zona: 'lois-pasto',
    pide: ['galleta'],
    premio: null,
    requiere: { cumplidos: ['bellota-saltarina'] },
    dialogos: {
      pedir: [
        {
          quien: 'lois',
          es: '¡Jugar da hambre! ¡Mucha hambre! ¡Quiero una galleta! ¡Una, una, una!',
          en: 'Playing makes me hungry! So hungry! I want a cookie! One, one, one!',
        },
        {
          quien: 'lois',
          es: '¡Pero el frasco no se abre! ¡Lo intenté con las dos patas! ¡Y con los dientes!',
          en: 'But the jar will not open! I tried with both paws! And with my teeth!',
        },
      ],
      recordar: [
        {
          quien: 'lois',
          es: '¿Galleta? ¿Ya? ¿No? ¡Pregúntale al dormilón del pozo, que siempre esconde cosas!',
          en: 'Cookie? Yet? No? Ask the sleepyhead on the well, he is always hiding things!',
        },
      ],
      gracias: [
        {
          es: 'Lois se sienta de golpe, por primera vez en todo el día.',
          en: 'Lois sits down all at once, for the first time all day.',
        },
        {
          quien: 'lois',
          es: '¡¡Galleta!! ¡Eres la mejor! ¡La mejor, la mejor!',
          en: 'Cookie!! You are the best! The best, the best!',
        },
        {
          es: 'Se la come en tres mordiscos y sale corriendo otra vez.',
          en: 'She eats it in three bites and dashes off again.',
        },
      ],
      despues: [
        {
          quien: 'lois',
          es: '¡Atrápame si puedes! ¡No puedes! ¡Ja!',
          en: 'Catch me if you can! You cannot! Ha!',
        },
      ],
    },
  },
];

// Para buscar un encargo por su clave: ENCARGO['antojo-de-ciruela']…
export const ENCARGO = Object.fromEntries(ENCARGOS.map((e) => [e.clave, e]));
