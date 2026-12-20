// Lugares de la aventura: cada ilustración es un sitio con salidas y zonas que se tocan.
// Las medidas están en píxeles del juego (540 x 675), la mitad de la ilustración original (1080 x 1350).
//
// Cada lugar tiene:
//   clave   = nombre corto del lugar.
//   nombre  = cómo se llama, en cada idioma ({ es, en }).
//   fondo   = ilustración de fondo (ver comun/ilustraciones.js), o { dia, noche } si cambia con el momento.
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
//   juego     = (opcional) { escena, da }: el objeto `da` se consigue ganando ese minijuego (ver puerta.js).
//   cambia    = (opcional) 'noche' o 'dia': al tocarla cambia el momento. `alCambiar` = lo que se cuenta al hacerlo.
//   requiere  = (opcional) condición para que la zona exista (por ejemplo { momento: 'noche' }).
//   pide      = (opcional, reservado) objeto que hay que llevar para poder usar la zona. Todavía no se usa.
//   puerta    = (opcional, reservado) clave de una salida que esta zona abre al tocarla. Todavía no se usa.
//
// Una línea de texto es { quien?, es, en }: sin `quien` es narración; con `quien` habla ese personaje.
// Una `requiere` es un objeto con cualquiera de estos campos (todos tienen que cumplirse):
//   cumplidos = encargos ya cumplidos; pedidos = encargos ya pedidos; tiene = objetos que se llevan;
//   momento   = 'dia' o 'noche'.
//
// Las coordenadas de los gatos y objetos de los días 1 y 6 salen de las medidas de gatos/escondites.js;
// las de los demás lugares se midieron sobre cada ilustración (con ?debug se ven los contornos).
//
// El mapa: pociones ← cocina ← árbol → ciruelas → molino → prado; y del prado, hacia abajo, el barco.
// Del árbol se sube al cielo, y de las ciruelas se baja a las moras.

export const LUGAR_INICIAL = 'arbol';

export const LUGARES = [
  {
    clave: 'arbol',
    nombre: { es: 'El árbol', en: 'The tree' },
    fondo: 'dia-01',
    salidas: [
      { hacia: 'ciruelas', lado: 'derecha', y: 250 },
      { hacia: 'cocina', lado: 'izquierda', y: 320 },
      { hacia: 'cielo', lado: 'arriba', y: 400 },
    ],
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
    salidas: [
      { hacia: 'arbol', lado: 'izquierda', y: 337 },
      { hacia: 'molino', lado: 'derecha', y: 240 },
      { hacia: 'moras', lado: 'abajo', y: 340 },
    ],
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
        // La canasta que ella lleva: para llenarla hay que ganar el minijuego de la cosecha.
        clave: 'canasta',
        forma: { elipse: [192, 362, 50, 38] },
        juego: { escena: 'NivelCosecha', da: 'canasta' },
        mirar: [
          {
            es: 'Esta canasta ya tiene dueña: es la merienda. Para una tarta habría que llenar otra.',
            en: 'This basket is already spoken for: it is the snack. A pie would need another one.',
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
  {
    clave: 'cocina',
    nombre: { es: 'La cocina', en: 'The kitchen' },
    fondo: 'dia-05',
    salidas: [
      { hacia: 'arbol', lado: 'derecha', y: 418 },
      { hacia: 'pociones', lado: 'izquierda', y: 420 },
    ],
    zonas: [
      {
        // Lois echada en la ventana, mirando hacia afuera.
        clave: 'lois-ventana',
        forma: { elipse: [220, 152, 50, 38] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Desde esta ventana se ve todo! ¡El árbol! ¡Las ciruelas! ¡Un pájaro! ¡Otro pájaro!',
            en: 'You can see everything from this window! The tree! The plums! A bird! Another bird!',
          },
        ],
      },
      {
        // Lestat acostado encima del horno, que está calientito.
        clave: 'lestat-horno',
        forma: { elipse: [103, 225, 55, 28] },
        personaje: 'lestat',
        mirar: [
          {
            es: 'Lestat está echado sobre el horno, tibio como un pan.',
            en: 'Lestat is lying on top of the oven, warm as a loaf of bread.',
          },
          {
            quien: 'lestat',
            es: 'Mmm... el mejor sitio de la casa... calientito... y huele a canela...',
            en: 'Mmm... the best spot in the house... toasty... and it smells of cinnamon...',
          },
        ],
      },
      {
        // El rollo de canela servido en el platito, junto al florero.
        clave: 'rollo',
        forma: { elipse: [434, 340, 28, 22] },
        da: 'rollo',
        alRecoger: [
          {
            es: 'Tomas el rollo de canela del platito. Todavía está tibio.',
            en: 'You take the cinnamon roll from the little plate. It is still warm.',
          },
        ],
        mirar: [{ es: 'Un rollo de canela recién hecho, servido en un platito.', en: 'A freshly baked cinnamon roll, served on a little plate.' }],
      },
      {
        // La puerta del horno, con los rollos dorándose.
        clave: 'horno',
        forma: { elipse: [100, 312, 75, 40] },
        mirar: [{ es: 'Los rollos de canela se doran en el horno. Les falta un ratito.', en: 'The cinnamon rolls are browning in the oven. They need a little longer.' }],
      },
      {
        // El libro de recetas abierto sobre la mesa.
        clave: 'recetario',
        forma: { elipse: [412, 487, 60, 45] },
        mirar: [
          {
            es: 'El recetario está abierto en los rollos de canela. La página tiene huellas de gato.',
            en: 'The recipe book is open at the cinnamon rolls. The page has paw prints on it.',
          },
        ],
      },
    ],
  },
  {
    clave: 'pociones',
    nombre: { es: 'Las pociones', en: 'The potions' },
    fondo: 'dia-04',
    salidas: [{ hacia: 'cocina', lado: 'derecha', y: 425 }],
    zonas: [
      {
        // Lois, con sombrero azul, empujando un frasco desde la repisa de la ventana.
        clave: 'lois-repisa',
        forma: { elipse: [82, 240, 48, 65] },
        personaje: 'lois',
        mirar: [
          {
            es: 'Lois empuja un frasco con la pata, poquito a poco, hasta el borde de la repisa.',
            en: 'Lois nudges a bottle with her paw, little by little, to the edge of the shelf.',
          },
          {
            quien: 'lois',
            es: '¡Yo no fui! ¡Se cayó solo! ¡Además, a la poción le faltaba algo naranja!',
            en: 'It was not me! It fell on its own! Besides, the potion needed something orange!',
          },
        ],
      },
      {
        // Lestat, con sombrero rojo y capa, apoyado en el caldero.
        clave: 'lestat-caldero',
        forma: { elipse: [72, 470, 50, 85] },
        personaje: 'lestat',
      },
      {
        // El caldero con la poción a medio hacer.
        clave: 'caldero',
        forma: { elipse: [145, 510, 48, 38] },
        juego: { escena: 'NivelPocion', da: 'brebaje' },
        mirar: [{ es: 'El caldero burbujea despacio. Huele a menta y a lluvia.', en: 'The cauldron bubbles slowly. It smells of mint and rain.' }],
      },
      {
        // Las notas amarillas clavadas en la pared.
        clave: 'notas',
        forma: { elipse: [370, 210, 65, 40] },
        mirar: [
          {
            es: 'Notas con dibujos: dos corazones, dos árboles, una vela y una que solo dice «Zzz».',
            en: 'Notes with drawings: two hearts, two trees, a candle and one that just says "Zzz".',
          },
        ],
      },
    ],
  },
  {
    clave: 'molino',
    nombre: { es: 'El molino', en: 'The windmill' },
    fondo: 'dia-13',
    salidas: [
      { hacia: 'ciruelas', lado: 'izquierda', y: 250 },
      { hacia: 'prado', lado: 'derecha', y: 475 },
    ],
    zonas: [
      {
        // Lois en pleno salto hacia las aspas del molino.
        clave: 'lois-aspas',
        forma: { elipse: [272, 268, 40, 28] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Salto! ¡Y otro salto! ¡Un día de estos atrapo un aspa y doy la vuelta entera!',
            en: 'Jump! And another jump! One of these days I will catch a blade and go all the way round!',
          },
        ],
      },
      {
        // Lestat asomado a la ventana del molino.
        clave: 'lestat-ventana',
        forma: { elipse: [420, 325, 28, 32] },
        personaje: 'lestat',
        mirar: [
          {
            quien: 'lestat',
            es: 'Mmm... desde esta ventana... veo girar las aspas... una... y otra... y me da sueño...',
            en: 'Mmm... from this window... I watch the blades turn... one... and another... and I get sleepy...',
          },
        ],
      },
      {
        // Uno de los rehiletes clavados en el campo.
        clave: 'rehiletes',
        forma: { elipse: [52, 545, 34, 36] },
        da: 'rehilete',
        alRecoger: [{ es: 'Sacas un rehilete de la tierra. Gira en cuanto lo levantas.', en: 'You pull a pinwheel out of the ground. It spins the moment you lift it.' }],
        mirar: [{ es: 'Rehiletes clavados en el campo, como molinos chiquitos.', en: 'Pinwheels stuck in the field, like tiny windmills.' }],
      },
      {
        // La puerta redonda del molino.
        clave: 'puerta',
        forma: { elipse: [420, 410, 34, 34] },
        mirar: [{ es: 'La puerta del molino está cerrada. Adentro huele a harina.', en: 'The windmill door is closed. Inside, it smells of flour.' }],
      },
      {
        // Las aspas grandes del molino (van al final: son la zona más grande).
        clave: 'aspas',
        forma: { elipse: [405, 150, 90, 90] },
        mirar: [{ es: 'Las aspas giran despacio, sin apuro.', en: 'The blades turn slowly, in no hurry.' }],
      },
    ],
  },
  {
    clave: 'prado',
    nombre: { es: 'El prado', en: 'The meadow' },
    fondo: 'dia-10',
    salidas: [
      { hacia: 'molino', lado: 'izquierda', y: 150 },
      { hacia: 'barco', lado: 'abajo', y: 420 },
    ],
    zonas: [
      {
        // Lois panza arriba, a la izquierda (collar azul).
        clave: 'lois-panza',
        forma: { elipse: [172, 302, 42, 58] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Mira! ¡Esa nube parece un pez! ¡Y esa otra, un pez más grande! ¡Me dio hambre!',
            en: 'Look! That cloud looks like a fish! And that other one, a bigger fish! Now I am hungry!',
          },
        ],
      },
      {
        // Lestat echado a la derecha (collar rosado).
        clave: 'lestat-echado',
        forma: { elipse: [408, 280, 62, 40] },
        personaje: 'lestat',
        mirar: [
          {
            quien: 'lestat',
            es: 'Mmm... el pasto está tibio... no pienso moverme... en todo el día...',
            en: 'Mmm... the grass is warm... I do not plan to move... all day...',
          },
        ],
      },
      {
        // El mapa del tesoro, sobre el pasto.
        clave: 'mapa',
        forma: { elipse: [386, 382, 55, 48] },
        da: 'mapa',
        alRecoger: [{ es: 'Enrollas el mapa del tesoro con cuidado.', en: 'You roll up the treasure map carefully.' }],
        mirar: [
          {
            es: 'Un mapa del tesoro: un barquito, un camino de puntos y una equis rosada.',
            en: 'A treasure map: a little boat, a dotted path and a pink X.',
          },
        ],
      },
      {
        // La brújula que cuelga del cinturón.
        clave: 'brujula',
        forma: { elipse: [247, 332, 16, 18] },
        mirar: [{ es: 'La brújula señala hacia el mar, como si tuviera prisa.', en: 'The compass points toward the sea, as if it were in a hurry.' }],
      },
      {
        // Una de las flores amarillas del prado.
        clave: 'flores',
        forma: { elipse: [92, 245, 28, 26] },
        da: 'flor',
        alRecoger: [{ es: 'Cortas una flor amarilla, la más abierta.', en: 'You pick a yellow flower, the most open one.' }],
        mirar: [{ es: 'Flores amarillas que se mecen con el viento.', en: 'Yellow flowers swaying in the wind.' }],
      },
    ],
  },
  {
    clave: 'barco',
    nombre: { es: 'El barco', en: 'The boat' },
    fondo: 'dia-11',
    salidas: [{ hacia: 'prado', lado: 'arriba', y: 430 }],
    zonas: [
      {
        // Lestat con sombrero rojo, echado en la cesta del mástil.
        clave: 'lestat-vigia',
        forma: { elipse: [222, 135, 50, 32] },
        personaje: 'lestat',
        mirar: [
          {
            quien: 'lestat',
            es: 'Mmm... soy el vigía... vigilo... con los ojos cerrados... se oye mejor el mar...',
            en: 'Mmm... I am the lookout... I keep watch... with my eyes closed... you hear the sea better...',
          },
        ],
      },
      {
        // Lois con parche de pirata, sentada en la cubierta.
        clave: 'lois-pirata',
        forma: { elipse: [272, 436, 40, 38] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Soy la capitana Lois! ¡Terror de los siete mares! ¡Y de los ratones!',
            en: 'I am Captain Lois! Terror of the seven seas! And of mice!',
          },
        ],
      },
      {
        // El salvavidas rosado que cuelga del casco.
        clave: 'salvavidas',
        forma: { elipse: [131, 487, 28, 28] },
        da: 'salvavidas',
        alRecoger: [{ es: 'Descuelgas el salvavidas. Es blandito, como una almohada.', en: 'You unhook the life ring. It is soft, like a pillow.' }],
        mirar: [{ es: 'Un salvavidas rosado, por si algún gato se cae al agua.', en: 'A pink life ring, in case some cat falls into the water.' }],
      },
      {
        // La vela blanca con sus dos parches (va al final: es la zona más grande).
        clave: 'vela',
        forma: { elipse: [200, 310, 135, 105] },
        mirar: [{ es: 'La vela tiene dos parches, uno rosado y uno amarillo, cosidos con cariño.', en: 'The sail has two patches, one pink and one yellow, sewn on with love.' }],
      },
    ],
  },
  {
    // El cielo cambia de dibujo: de día es el sol (día 15) y de noche la luna (día 16).
    // Sus zonas llevan `requiere.momento`, porque en cada dibujo hay cosas distintas.
    clave: 'cielo',
    nombre: { es: 'El cielo', en: 'The sky' },
    fondo: { dia: 'dia-15', noche: 'dia-16' },
    salidas: [{ hacia: 'arbol', lado: 'derecha', y: 340 }],
    zonas: [
      {
        // De día: Lois, con su flor morada.
        clave: 'lois-flor',
        requiere: { momento: 'dia' },
        forma: { elipse: [100, 545, 85, 95] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Soy una flor! ¡La flor más rápida del jardín! ¡Mira mis pétalos!',
            en: 'I am a flower! The fastest flower in the garden! Look at my petals!',
          },
        ],
      },
      {
        // De día: Lestat, con su flor rosada.
        clave: 'lestat-flor',
        requiere: { momento: 'dia' },
        forma: { elipse: [425, 555, 90, 90] },
        personaje: 'lestat',
        mirar: [
          {
            quien: 'lestat',
            es: 'Mmm... ser flor... es lo mío... no hay que moverse... solo tomar el sol...',
            en: 'Mmm... being a flower... suits me... no moving at all... just soaking up the sun...',
          },
        ],
      },
      {
        // De día: el sol. Al tocarlo se va a dormir y se hace de noche.
        clave: 'sol',
        requiere: { momento: 'dia' },
        forma: { elipse: [270, 190, 150, 140] },
        cambia: 'noche',
        alCambiar: [
          {
            es: 'Le haces cosquillas al sol. Bosteza, se pone colorado y se va a dormir.',
            en: 'You tickle the sun. It yawns, blushes and goes off to sleep.',
          },
          { es: 'Se hace de noche en todos los dibujos.', en: 'Night falls over every drawing.' },
        ],
      },
      {
        // De noche: la estrella blanca que ella sostiene, sentada en la luna.
        clave: 'estrella',
        requiere: { momento: 'noche' },
        forma: { elipse: [75, 352, 24, 24] },
        da: 'estrella',
        alRecoger: [{ es: 'La estrella cabe en la mano y da un poquito de calor.', en: 'The star fits in your hand and feels a little bit warm.' }],
        mirar: [{ es: 'Una estrella pequeña que se dejó atrapar.', en: 'A small star that let itself be caught.' }],
      },
      {
        // De noche: Lestat, estirado en la punta de la luna.
        clave: 'lestat-luna',
        requiere: { momento: 'noche' },
        forma: { elipse: [385, 97, 75, 45] },
        personaje: 'lestat',
        mirar: [
          {
            quien: 'lestat',
            es: 'Mmm... la luna... es la mejor cama... que he probado... y he probado... muchas...',
            en: 'Mmm... the moon... is the best bed... I have ever tried... and I have tried... many...',
          },
        ],
      },
      {
        // De noche: Lois, colgada de la parte de abajo de la luna.
        clave: 'lois-luna',
        requiere: { momento: 'noche' },
        forma: { elipse: [205, 440, 52, 55] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Estoy en la luna! ¡De verdad! ¡Desde aquí se ven todas las estrellas! ¡Todas!',
            en: 'I am on the moon! For real! You can see every star from here! Every single one!',
          },
        ],
      },
      {
        // De noche: la cara dormida de la luna. Al tocarla despierta al sol y se hace de día.
        clave: 'luna',
        requiere: { momento: 'noche' },
        forma: { elipse: [400, 340, 85, 150] },
        cambia: 'dia',
        alCambiar: [
          {
            es: 'Le soplas despacito a la luna. Sin abrir los ojos, le hace sitio al sol.',
            en: 'You blow softly on the moon. Without opening her eyes, she makes room for the sun.',
          },
          { es: 'Se hace de día en todos los dibujos.', en: 'Day breaks over every drawing.' },
        ],
      },
    ],
  },
  {
    clave: 'moras',
    nombre: { es: 'Las moras', en: 'The berries' },
    fondo: 'dia-12',
    salidas: [{ hacia: 'ciruelas', lado: 'arriba', y: 430 }],
    zonas: [
      {
        // Lestat sentado en una hoja, a la derecha.
        clave: 'lestat-hoja',
        forma: { elipse: [407, 320, 42, 58] },
        personaje: 'lestat',
      },
      {
        // Lois acurrucada en el tazón que ella lleva en el brazo.
        clave: 'lois-tazon',
        forma: { elipse: [200, 395, 50, 36] },
        personaje: 'lois',
        mirar: [
          {
            quien: 'lois',
            es: '¡Este tazón era para moras! ¡Ahora es para mí! ¡Yo soy la mora más grande!',
            en: 'This bowl was for berries! Now it is for me! I am the biggest berry of all!',
          },
        ],
      },
      {
        // La mora grande que ella está por tocar. De día todavía no se deja coger…
        clave: 'moras-de-dia',
        requiere: { momento: 'dia' },
        forma: { elipse: [367, 217, 34, 34] },
        mirar: [
          {
            es: 'De día las moras están duras y agarradas a su rama. Dicen que maduran con la luna.',
            en: 'By day the berries are hard and cling to their vine. They say they ripen by moonlight.',
          },
        ],
      },
      {
        // …y de noche sí: es la misma mora, en el mismo sitio.
        clave: 'moras-de-noche',
        requiere: { momento: 'noche' },
        forma: { elipse: [367, 217, 34, 34] },
        da: 'mora',
        alRecoger: [{ es: 'A la luz de la luna, la mora se suelta sola y cae en tu mano.', en: 'In the moonlight, the berry lets go by itself and drops into your hand.' }],
        mirar: [{ es: 'Las moras brillan un poquito a la luz de la luna.', en: 'The berries glow a little in the moonlight.' }],
      },
    ],
  },
];

// Para buscar un lugar por su clave: LUGAR.arbol, LUGAR.ciruelas…
export const LUGAR = Object.fromEntries(LUGARES.map((l) => [l.clave, l]));
