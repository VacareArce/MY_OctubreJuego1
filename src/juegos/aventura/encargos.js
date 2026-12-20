// Encargos de la aventura: lo que un gato le pide a la protagonista y cómo lo agradece.
//
// clave     = nombre corto del encargo.
// titulo    = cómo se llama, en cada idioma ({ es, en }).
// lugar     = lugar donde está quien lo pide (ver lugares.js).
// zona      = zona de ese lugar donde se pide y se entrega.
// pide      = lista de objetos que hay que entregar (ver objetos.js).
// premio    = objeto que se recibe al cumplirlo, o null si no hay.
// requiere  = condición para que el encargo esté disponible; {} = siempre. Admite
//             { cumplidos: [encargos], pedidos: [encargos], tiene: [objetos], momento: 'dia' | 'noche' }.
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
  {
    // Lestat, de mago, junto al caldero. Al cumplirlo regala la poción de viento.
    clave: 'flor-para-la-pocion',
    titulo: { es: 'El ingrediente que falta', en: 'The missing ingredient' },
    lugar: 'pociones',
    zona: 'lestat-caldero',
    pide: ['flor'],
    premio: 'pocion',
    requiere: { cumplidos: ['antojo-de-ciruela'] },
    dialogos: {
      pedir: [
        {
          es: 'Lestat revuelve el caldero con una pata, sin ninguna prisa.',
          en: 'Lestat stirs the cauldron with one paw, in no hurry at all.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... a esta poción... le falta algo amarillo... una flor del prado...',
          en: 'Mmm... this potion... is missing something yellow... a flower from the meadow...',
        },
        {
          quien: 'lestat',
          es: 'El prado queda lejos... pasando el molino... Yo iría... pero la capa pesa mucho...',
          en: 'The meadow is far... past the windmill... I would go... but this cape is so heavy...',
        },
      ],
      recordar: [
        {
          quien: 'lestat',
          es: 'La flor... amarilla... del prado... El caldero y yo... esperamos...',
          en: 'The flower... yellow... from the meadow... The cauldron and I... will wait...',
        },
      ],
      gracias: [
        {
          es: 'Lestat deja caer la flor en el caldero. La poción se pone verde y empieza a silbar.',
          en: 'Lestat drops the flower into the cauldron. The potion turns green and starts to whistle.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... poción de viento... me salió... Toma un frasquito... yo no lo necesito...',
          en: 'Mmm... wind potion... it worked... Take a little bottle... I do not need it...',
        },
      ],
      despues: [
        {
          quien: 'lestat',
          es: 'Mmm... ser mago cansa... voy a descansar... un siglo o dos...',
          en: 'Mmm... being a wizard is tiring... I am going to rest... a century or two...',
        },
      ],
    },
  },
  {
    // Lois, saltando hacia las aspas del molino. La poción solo sale del encargo de la flor.
    clave: 'viento-para-el-molino',
    titulo: { es: 'Más viento', en: 'More wind' },
    lugar: 'molino',
    zona: 'lois-aspas',
    pide: ['pocion'],
    premio: null,
    requiere: { cumplidos: ['bellota-saltarina'] },
    dialogos: {
      pedir: [
        {
          quien: 'lois',
          es: '¡Estas aspas son lentísimas! ¡Así no hay quien juegue! ¡Les falta viento!',
          en: 'These blades are so slow! Nobody can play like this! They need more wind!',
        },
        {
          quien: 'lois',
          es: '¡Dicen que con las pociones se hace viento! ¡Tráeme un poco! ¡Mucho! ¡Ya!',
          en: 'They say you can make wind with potions! Bring me a little! A lot! Now!',
        },
      ],
      recordar: [
        {
          quien: 'lois',
          es: '¿Y el viento? ¿Ya? ¡Pregunta donde las pociones, pasando la cocina! ¡Corre!',
          en: 'And the wind? Yet? Ask over at the potions, past the kitchen! Run!',
        },
      ],
      gracias: [
        {
          es: 'Destapas el frasquito. Sale una brisa verde y las aspas empiezan a girar de verdad.',
          en: 'You open the little bottle. A green breeze comes out and the blades really start to spin.',
        },
        {
          quien: 'lois',
          es: '¡¡Sííí!! ¡Ahora sí! ¡Mira cómo giran! ¡Mira cómo salto!',
          en: 'Yesss!! Now we are talking! Look at them spin! Look at me jump!',
        },
      ],
      despues: [
        {
          quien: 'lois',
          es: '¡Giran, giran, giran! ¡Y yo salto, salto, salto!',
          en: 'They spin, spin, spin! And I jump, jump, jump!',
        },
      ],
    },
  },
  {
    // Lestat, asomado a la ventana del molino.
    clave: 'pan-para-el-molinero',
    titulo: { es: 'El molinero con hambre', en: 'The hungry miller' },
    lugar: 'molino',
    zona: 'lestat-ventana',
    pide: ['rollo'],
    premio: null,
    requiere: { cumplidos: ['leche-fresca'] },
    dialogos: {
      pedir: [
        {
          quien: 'lestat',
          es: 'Mmm... aquí se muele harina todo el día... y yo nunca pruebo el pan...',
          en: 'Mmm... flour gets ground here all day long... and I never get to taste the bread...',
        },
        {
          quien: 'lestat',
          es: 'En la cocina... huele a rollos de canela... ¿Me traes uno?... Yo vigilo el molino...',
          en: 'In the kitchen... it smells of cinnamon rolls... Bring me one?... I will watch the mill...',
        },
      ],
      recordar: [
        {
          quien: 'lestat',
          es: 'El rollo de canela... está en un platito... en la cocina... junto al árbol...',
          en: 'The cinnamon roll... is on a little plate... in the kitchen... next to the tree...',
        },
      ],
      gracias: [
        {
          es: 'Lestat huele el rollo un buen rato antes de darle el primer mordisco.',
          en: 'Lestat sniffs the roll for a good while before taking the first bite.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... canela... valió la pena... moler tanta harina... Gracias...',
          en: 'Mmm... cinnamon... it was worth it... grinding all that flour... Thank you...',
        },
      ],
      despues: [
        {
          quien: 'lestat',
          es: 'Zzz... el molinero... hace la siesta... vuelva más tarde... Zzz...',
          en: 'Zzz... the miller... is having a nap... come back later... Zzz...',
        },
      ],
    },
  },
  {
    // Lois, en la ventana de la cocina, cuando ya vio girar las aspas con la poción.
    clave: 'algo-que-gire',
    titulo: { es: 'Algo que gire', en: 'Something that spins' },
    lugar: 'cocina',
    zona: 'lois-ventana',
    pide: ['rehilete'],
    premio: null,
    requiere: { cumplidos: ['viento-para-el-molino'] },
    dialogos: {
      pedir: [
        {
          quien: 'lois',
          es: '¡Desde aquí no se ven las aspas! ¡Y en esta ventana no gira nada! ¡Nada de nada!',
          en: 'You cannot see the blades from here! And nothing spins in this window! Nothing at all!',
        },
        {
          quien: 'lois',
          es: '¡Quiero un rehilete! ¡De los que hay en el campo del molino! ¡Para mi ventana!',
          en: 'I want a pinwheel! One of those in the field by the windmill! For my window!',
        },
      ],
      recordar: [
        {
          quien: 'lois',
          es: '¿Mi rehilete? ¡Están clavados en el campo, junto al molino! ¡Hay un montón!',
          en: 'My pinwheel? They are stuck in the field, by the windmill! There are loads!',
        },
      ],
      gracias: [
        {
          es: 'Pones el rehilete en la ventana. Con la primera brisa empieza a girar.',
          en: 'You put the pinwheel in the window. With the first breeze it starts to spin.',
        },
        {
          quien: 'lois',
          es: '¡Gira! ¡Gira solo! ¡Es el mejor regalo del mundo! ¡No lo toques, es mío!',
          en: 'It spins! It spins by itself! It is the best present in the world! Hands off, it is mine!',
        },
      ],
      despues: [
        {
          es: 'Lois le da golpecitos al rehilete con la pata para que no pare nunca.',
          en: 'Lois taps the pinwheel with her paw so that it never stops.',
        },
      ],
    },
  },
  {
    // Lois, pirata con parche, en la cubierta del barco.
    clave: 'mapa-del-tesoro',
    titulo: { es: 'El mapa de la capitana', en: "The captain's map" },
    lugar: 'barco',
    zona: 'lois-pirata',
    pide: ['mapa'],
    premio: null,
    requiere: { cumplidos: ['galleta-para-lois'] },
    dialogos: {
      pedir: [
        {
          quien: 'lois',
          es: '¡Soy la capitana Lois! ¡Tengo barco! ¡Tengo parche! ¡Pero no tengo mapa!',
          en: 'I am Captain Lois! I have a boat! I have an eye patch! But I have no map!',
        },
        {
          quien: 'lois',
          es: '¡Sin mapa no hay tesoro! ¡Dejé uno tirado en el prado! ¡Tráelo, marinera!',
          en: 'No map, no treasure! I left one lying in the meadow! Fetch it, sailor!',
        },
      ],
      recordar: [
        {
          quien: 'lois',
          es: '¿Y mi mapa? ¡Está en el prado, sobre el pasto! ¡Una capitana no espera!',
          en: 'And my map? It is in the meadow, on the grass! A captain does not wait!',
        },
      ],
      gracias: [
        {
          es: 'Lois desenrolla el mapa y lo mira del derecho, del revés y otra vez del derecho.',
          en: 'Lois unrolls the map and looks at it right side up, upside down and right side up again.',
        },
        {
          quien: 'lois',
          es: '¡La equis! ¡Ahí está el tesoro! ¡Seguro que son galletas! ¡Leven anclas!',
          en: 'The X! That is where the treasure is! It must be cookies! Anchors aweigh!',
        },
      ],
      despues: [
        {
          quien: 'lois',
          es: '¡Rumbo a la equis! ¡A toda vela! ¡Bueno, cuando el vigía se despierte!',
          en: 'Set course for the X! Full sail! Well, as soon as the lookout wakes up!',
        },
      ],
    },
  },
  {
    // Lestat, echado en el prado, cuando ya comió su rollo de canela.
    clave: 'almohada-redonda',
    titulo: { es: 'Una almohada redonda', en: 'A round pillow' },
    lugar: 'prado',
    zona: 'lestat-echado',
    pide: ['salvavidas'],
    premio: null,
    requiere: { cumplidos: ['pan-para-el-molinero'] },
    dialogos: {
      pedir: [
        {
          quien: 'lestat',
          es: 'Mmm... con la barriga llena... toca siesta... pero al pasto... le falta almohada...',
          en: 'Mmm... with a full belly... it is nap time... but this grass... has no pillow...',
        },
        {
          quien: 'lestat',
          es: 'En el barco... cuelga algo redondo y blandito... rosado... Eso serviría...',
          en: 'On the boat... hangs something round and soft... pink... That would do...',
        },
      ],
      recordar: [
        {
          quien: 'lestat',
          es: 'La almohada rosada... la del barco... bajando por el prado... Yo espero aquí...',
          en: 'The pink pillow... the one on the boat... down past the meadow... I will wait here...',
        },
      ],
      gracias: [
        {
          es: 'Lestat apoya la cabeza en el salvavidas y cierra los ojos antes de decir nada.',
          en: 'Lestat rests his head on the life ring and closes his eyes before saying a word.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... perfecta... gracias... buenas... noches...',
          en: 'Mmm... perfect... thank you... good... night...',
        },
      ],
      despues: [
        {
          quien: 'lestat',
          es: 'Zzz... Zzz... Zzz...',
          en: 'Zzz... Zzz... Zzz...',
        },
      ],
    },
  },
  {
    // Lestat, en su hoja de las moras. Enseña que hay cosas que solo pasan de noche.
    clave: 'moras-de-luna',
    titulo: { es: 'Moras de luna', en: 'Moonlight berries' },
    lugar: 'moras',
    zona: 'lestat-hoja',
    pide: ['mora'],
    premio: null,
    requiere: { cumplidos: ['flor-para-la-pocion'] },
    dialogos: {
      pedir: [
        {
          quien: 'lestat',
          es: 'Mmm... llevo todo el día... mirando esa mora... y no se suelta...',
          en: 'Mmm... I have spent all day... staring at that berry... and it will not let go...',
        },
        {
          quien: 'lestat',
          es: 'Solo maduran de noche... Sube al cielo... por el árbol... y manda al sol a dormir...',
          en: 'They only ripen at night... Go up to the sky... by the tree... and send the sun to bed...',
        },
      ],
      recordar: [
        {
          quien: 'lestat',
          es: 'La mora... de noche... El cielo queda... arriba del árbol... Hazle cosquillas al sol... con cariño...',
          en: 'The berry... at night... The sky is... above the tree... Tickle the sun... gently...',
        },
      ],
      gracias: [
        {
          es: 'Lestat se come la mora muy despacio. Le queda el bigote morado.',
          en: 'Lestat eats the berry very slowly. His whiskers end up purple.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... dulce... como la noche... Gracias... valió la espera...',
          en: 'Mmm... sweet... like the night... Thank you... worth the wait...',
        },
      ],
      despues: [
        {
          quien: 'lestat',
          es: 'Mmm... ahora espero... la siguiente... sin prisa...',
          en: 'Mmm... now I wait... for the next one... no rush...',
        },
      ],
    },
  },
  {
    // La capitana Lois, cuando ya tiene su mapa: para navegar de noche hace falta una estrella.
    clave: 'estrella-para-navegar',
    titulo: { es: 'Una estrella para el barco', en: 'A star for the boat' },
    lugar: 'barco',
    zona: 'lois-pirata',
    pide: ['estrella'],
    premio: null,
    requiere: { cumplidos: ['mapa-del-tesoro'] },
    dialogos: {
      pedir: [
        {
          quien: 'lois',
          es: '¡Ya tengo mapa! ¡Pero las capitanas de verdad navegan siguiendo una estrella!',
          en: 'Now I have a map! But real captains sail by following a star!',
        },
        {
          quien: 'lois',
          es: '¡Quiero una! ¡Una mía! ¡De noche hay un montón en el cielo, arriba del árbol!',
          en: 'I want one! One of my own! At night there are loads in the sky, above the tree!',
        },
      ],
      recordar: [
        {
          quien: 'lois',
          es: '¿Mi estrella? ¡Solo salen de noche! ¡Sube al cielo y duerme al sol, marinera!',
          en: 'My star? They only come out at night! Go up to the sky and put the sun to bed, sailor!',
        },
      ],
      gracias: [
        {
          es: 'Lois cuelga la estrella en lo alto del mástil. El barco entero se ilumina.',
          en: 'Lois hangs the star at the top of the mast. The whole boat lights up.',
        },
        {
          quien: 'lois',
          es: '¡Mi estrella! ¡Brilla! ¡Con mapa y con estrella no se me escapa ningún tesoro!',
          en: 'My star! It shines! With a map and a star, no treasure can get away from me!',
        },
      ],
      despues: [
        {
          quien: 'lois',
          es: '¡Capitana con estrella! ¡Que tiemblen los siete mares!',
          en: 'A captain with a star! Let the seven seas tremble!',
        },
      ],
    },
  },
  {
    // Lestat, encima del horno. La canasta se consigue ganando el minijuego de la cosecha.
    clave: 'canasta-de-ciruelas',
    titulo: { es: 'Tarta de ciruela', en: 'Plum pie' },
    lugar: 'cocina',
    zona: 'lestat-horno',
    pide: ['canasta'],
    premio: null,
    requiere: { cumplidos: ['pan-para-el-molinero'] },
    dialogos: {
      pedir: [
        {
          quien: 'lestat',
          es: 'Mmm... el rollo estaba bueno... pero este horno... pide una tarta de ciruela...',
          en: 'Mmm... the roll was good... but this oven... is asking for a plum pie...',
        },
        {
          quien: 'lestat',
          es: 'Hace falta... otra canasta llena... Hay que atraparlas... cuando caen del árbol...',
          en: 'It takes... another full basket... You have to catch them... as they fall from the tree...',
        },
      ],
      recordar: [
        {
          quien: 'lestat',
          es: 'La canasta... en las ciruelas... Veinte ciruelas... yo las contaría... pero me duermo...',
          en: 'The basket... at the plum trees... Twenty plums... I would count them... but I doze off...',
        },
      ],
      gracias: [
        {
          es: 'Dejas la canasta junto al horno. Lestat la huele sin levantarse.',
          en: 'You set the basket down by the oven. Lestat sniffs it without getting up.',
        },
        {
          quien: 'lestat',
          es: 'Mmm... veinte... las conté con la nariz... Habrá tarta... Gracias...',
          en: 'Mmm... twenty... I counted them with my nose... There will be pie... Thank you...',
        },
      ],
      despues: [
        {
          quien: 'lestat',
          es: 'Zzz... tarta... tibia... Zzz...',
          en: 'Zzz... pie... warm... Zzz...',
        },
      ],
    },
  },
  {
    // Lois, en la repisa de las pociones. El brebaje se consigue ganando el minijuego de la poción.
    clave: 'pocion-de-burbujas',
    titulo: { es: 'La poción de Lois', en: "Lois's potion" },
    lugar: 'pociones',
    zona: 'lois-repisa',
    pide: ['brebaje'],
    premio: null,
    requiere: { cumplidos: ['algo-que-gire'] },
    dialogos: {
      pedir: [
        {
          quien: 'lois',
          es: '¡Lestat hizo una poción! ¡Yo también quiero una! ¡Una que haga burbujas!',
          en: 'Lestat made a potion! I want one too! One that makes bubbles!',
        },
        {
          quien: 'lois',
          es: '¡Pero no me dejan tocar el caldero! ¡Hazla tú! ¡Con cuidado! ¡Pero rápido!',
          en: 'But I am not allowed to touch the cauldron! You make it! Carefully! But fast!',
        },
      ],
      recordar: [
        {
          quien: 'lois',
          es: '¿Mi poción? ¡El caldero está ahí abajo! ¡Echa lo que dice la receta y nada más!',
          en: 'My potion? The cauldron is right down there! Put in what the recipe says and nothing else!',
        },
      ],
      gracias: [
        {
          es: 'Destapas el brebaje y la repisa se llena de burbujas de colores.',
          en: 'You uncork the brew and the shelf fills up with coloured bubbles.',
        },
        {
          quien: 'lois',
          es: '¡¡Burbujas!! ¡Esa es mía! ¡Y esa! ¡Y esa! ¡Esta es la mejor poción del mundo!',
          en: 'Bubbles!! That one is mine! And that one! And that one! This is the best potion in the world!',
        },
      ],
      despues: [
        {
          es: 'Lois salta de burbuja en burbuja. Ya rompió casi todas.',
          en: 'Lois leaps from bubble to bubble. She has popped nearly all of them.',
        },
      ],
    },
  },
];

// Para buscar un encargo por su clave: ENCARGO['antojo-de-ciruela']…
export const ENCARGO = Object.fromEntries(ENCARGOS.map((e) => [e.clave, e]));
