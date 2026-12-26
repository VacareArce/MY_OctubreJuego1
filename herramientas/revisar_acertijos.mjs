// Revisa la aventura de acertijos: los datos del capítulo, sus textos, las reglas, todas las partidas posibles y el guardado.
//
// Uso:  node herramientas/revisar_acertijos.mjs     (también lo corre «npm run comprobar»)
//
// Usa las mismas reglas que el juego, no una copia. Sale con código 1 (y un mensaje claro) si algo falla:
//   1. Datos: no falta ni sobra ningún campo, los valores sirven y toda clave nombrada existe, también la de cada imagen
//      de los dibujos y las que nombran el comienzo y el final (metas, lugares, vistas y gestos). Ninguna imagen tapa lo que es
//      la clave de un acertijo, y no hay ninguna de los acertijos que no se use.
//   2. Textos: los dos idiomas, sin saltos de línea y sin pasar del largo máximo.
//   3. Zonas: caben en el dibujo, miden lo mínimo para el dedo y nada tapa su centro: ni otra zona, ni un letrero, ni la
//      pausa, ni el botón del cuaderno, ni el de las pistas, ni la bandeja. Y las estrellas: las del mapa son las de uno solo de los grupos del
//      cielo, el bueno; los grupos se distinguen y se ven enteros, y sus estrellas no están demasiado juntas.
//   4. Las cuerdas de la amarra: pocos cruces, y la del barco va de su argolla al poste bueno. Y los banderines y las
//      estrellas: los pintados son los de los datos, y las estrellas caben donde se pintan.
//   5. Reglas: no cambian lo que reciben, equivocarse no cambia nada y acertar cumple la meta. Los objetos se llevan
//      mientras sirven, y solo se usa lo que se lleva. El cuaderno enseña lo que se miró, y un candado solo se abre con su
//      respuesta. El mapa se mira de cerca, y sin haber visto su tinta no se puede fijar el rumbo. Las pistas se piden de los
//      acertijos abiertos, de una en una, y pedirlas no cambia nada de lo que se puede hacer. El comienzo se cuenta una vez, y
//      tampoco cambia nada; el final va de un paso al siguiente sin perder nada de lo hecho.
//   6. El recorrido: prueba todo lo que se puede hacer, en cualquier orden, también usar cada objeto en cada sitio; desde
//      cualquier punto se llega al final, nunca se lleva más de lo que cabe y no hay nada escrito o dibujado que no
//      salga nunca. De cada candado prueba todas las combinaciones, y solo una abre. Lo que hay que saber (la clave, las
//      estrellas del mapa) se puede ver y dibujar antes de que haga falta. Y siempre hay algún acertijo del que pedir una
//      pista, y ninguno se ofrece antes de que se pueda intentar, ni después.
//   7. Guardado: ida y vuelta (también las pistas pedidas y si ya se contó el comienzo), partidas de etapas anteriores, claves que
//      ya no existen, datos dañados, almacén roto, partidas de una versión más nueva y borrarlo todo.
//   8. El propio revisor: con un capítulo de prueba y un error o una trampa a propósito cada vez, avisa.
//
// No comprueba lo que solo se ve jugando: que un acertijo se entienda, divierta o se lea bien en el teléfono.
import assert from 'node:assert/strict';
import { ANCHO, ALTO, LETRA, TOQUE_MINIMO } from '../src/comun/config.js';
import { ARTE } from '../src/comun/arte.js';
import { GENERADAS } from '../src/comun/generadas.js';
import { CALCOMANIAS } from '../src/comun/listaCalcomanias.js';
import { esDeLosAcertijos } from '../src/comun/imagenes.js';
import { IDIOMAS } from '../src/comun/idioma.js';
import { cajaDe, contiene } from '../src/comun/formas.js';
import { MARGEN_ROTULO, toqueEnPantalla } from '../src/comun/interfaz.js';
import { PERSONAJE } from '../src/juegos/aventura/personajes.js';
import { CAPITULO_1 } from '../src/juegos/acertijos/capitulos/capitulo-1.js';
import { BOCETOS_1 } from '../src/juegos/acertijos/capitulos/capitulo-1-bocetos.js';
import { crucesDe } from '../src/juegos/acertijos/cuerdas.js';
import { CARTEL, GESTOS } from '../src/juegos/acertijos/FinCapitulo.js';
import { ANCLAS, caberEnCaja, encajar } from '../src/juegos/acertijos/encaje.js';
import {
  anchoDePista, BANDEJA, BARRA, BOTON_PISTAS, FILA_DE_BOTONES, HOJA, HOJA_DE_PISTAS, PROBAR, puntoDeAcertijo, puntoDeCasilla, puntoDeRueda, RUEDA, textoDeSalida, toqueDeBandeja, toqueDeCuaderno, toqueDePausa,
  toqueDePistas, toqueDeSalida, VISTA,
} from '../src/juegos/acertijos/letreros.js';
import {
  abrirObjeto, accionesDe, accionesDeObjeto, acertijosAbiertos, apuntarEntrada, CABEN, crearPartida, faltaLaEntrada, irA, irAlPaso, llevados, lugarDe, metas, MOMENTOS, objetoDe, paginas, pedirPista, pistasPedidas,
  resolver, seCumple, terminado, tocablesDe, tocar, vistaDe, zonaEn, zonasDe,
} from '../src/juegos/acertijos/reglas.js';
import { borrar, cargar, guardar, limpiar, LLAVE } from '../src/juegos/acertijos/guardado.js';
import { LLAVE as LLAVE_CAMPANA } from '../src/juegos/aventura/guardado.js';
import { almacenFalso, almacenRoto, grupo, sinProblemas, terminar } from './ayudas_de_revision.mjs';

const MAX_LETRAS = 110; // letras por línea de diálogo, como en la campaña
const PISTAS_POR_ACERTIJO = 3; // cada una más clara; la última casi da la respuesta (docs/motor-de-acertijos.md)
const MAX_CRUCES = 3; // cruces de cuerdas en la amarra (docs/capitulos/capitulo-1.md)
const LADOS = ['izquierda', 'derecha', 'arriba', 'abajo'];
const CAMBIOS = ['momento']; // lo que puede cambiar un interruptor
// Cuántos estados distintos se recorren como mucho (grupo 6). Cada acción nueva puede doblar la cuenta. El
// capítulo 1 completo, con tres lugares, el día y la noche y unas diez acciones, no pasaría de unos 6000.
const TOPE_ESTADOS = 20000;
const MAX_CAMINOS = 5; // cuántos atascos se cuentan con su camino, para que el aviso no sea una lista eterna
// Lo que ocupa un letrero depende de su texto, y Node no sabe medir la letra. Se calcula por lo alto, en partes
// del tamaño de la letra: en «Patrick Hand» ninguna mayúscula ni la «m» pasan de 0,68 de ancho; las demás letras
// y los números no llegan a 0,5; el espacio, 0,23. Así puede avisar de un letrero que solo pasa rozando, pero no
// callarse uno que tapa. Si se cambia la fuente del juego, hay que volver a medirlas.
const ANCHO_LETRA = { grande: 0.7, normal: 0.5, espacio: 0.25 };
const ALTO_TEXTO = 25; // lo que mide de alto un renglón con LETRA.chica, medido en el juego
const ALTO_TEXTO_NORMAL = 29; // y con LETRA.normal
const MARGEN_DE_BOTON = 20; // lo que crearBoton (src/comun/interfaz.js) deja libre, entre los dos lados, antes de encoger su texto
// Cuánto se separan dos figuras de estrellas, sin contar su sitio ni su tamaño (0 = iguales; ver `diferencia`). Por debajo de
// MISMA_FIGURA son la misma. Por debajo de SE_CONFUNDEN, aunque haya que girarlas, de lejos parecen la misma: probado con once
// figuras, una un poco deformada no pasa de 0,25, y dos distintas no bajan de 0,48.
const MISMA_FIGURA = 0.05;
const SE_CONFUNDEN = 0.35;
const ENTRE_ESTRELLAS = 28; // lo mínimo entre dos estrellas de un grupo, en la pantalla: unos 19 puntos en un teléfono. Más juntas no se cuentan bien

// Qué campos lleva cada cosa. Un campo mal escrito no da error al jugar: simplemente no hace nada.
// Por eso se revisa que estén los obligatorios y que no haya ninguno que no se conozca.
const CAMPOS = {
  capitulo: { obligatorios: ['clave', 'numero', 'nombre', 'dibujo', 'empieza', 'lugares', 'metas', 'acertijos'], opcionales: ['entrada', 'final', 'objetos', 'vistas', 'cuaderno'] },
  pasoDeLaEntrada: { obligatorios: ['dice'], opcionales: ['senala', 'enciende'] },
  pasoDelFinal: { obligatorios: ['lugar', 'momento', 'dice'], opcionales: ['vista', 'gesto'] },
  lineaContada: { obligatorios: ['es', 'en'], opcionales: ['quien'] }, // las del comienzo y el final: se dicen siempre todas
  dibujo: { obligatorios: ['ancho', 'alto'] },
  objeto: { obligatorios: ['clave', 'nombre', 'icono', 'siNoSirve'], opcionales: ['seQueda'] },
  objetoConVista: { obligatorios: ['clave', 'nombre', 'icono', 'vista'], opcionales: ['acciones', 'seQueda'] }, // se abre, no se selecciona
  vista: { obligatorios: ['clave', 'fondo'], opcionales: ['banderines', 'estrellas'] },
  banderin: { obligatorios: ['forma', 'dibujo'] },
  pagina: { obligatorios: ['clave', 'nombre', 'dibujo'] },
  lugar: { obligatorios: ['clave', 'nombre', 'fondo', 'salidas', 'zonas'], opcionales: ['gatos'] },
  salida: { obligatorios: ['hacia', 'lado', 'donde'] },
  zona: { obligatorios: ['clave', 'forma', 'mirar'], opcionales: ['requiere'] },
  zonaConInterruptor: { obligatorios: ['clave', 'forma', 'interruptor'], opcionales: ['requiere'] },
  zonaConAcciones: { obligatorios: ['clave', 'forma', 'acciones'], opcionales: ['mirar', 'requiere'] },
  zonaConVista: { obligatorios: ['clave', 'forma', 'vista'], opcionales: ['acciones', 'mirar', 'requiere'] },
  gato: { obligatorios: ['clave', 'imagen', 'forma', 'mirar'] }, // sin `requiere`: la escena lo pone siempre
  interruptor: { obligatorios: ['cambia', 'dice'] },
  grupo: { obligatorios: ['clave', 'elegir', 'opciones', 'alAcertar'], opcionales: ['mirar', 'requiere', 'persigue', 'todaviaNo'] },
  buena: { obligatorios: ['clave', 'forma', 'buena'], opcionales: ['estrellas'] },
  otra: { obligatorios: ['clave', 'forma', 'responde'], opcionales: ['estrellas'] },
  accion: { obligatorios: ['clave', 'dice'], opcionales: ['da', 'dibuja', 'candado', 'requiere', 'opcional'] },
  accionDeObjeto: { obligatorios: ['clave', 'dice'], opcionales: ['da', 'dibuja', 'requiere', 'opcional'] },
  candado: { obligatorios: ['fondo', 'tapa', 'dibujos', 'solucion', 'siFalla'] },
  alAcertar: { obligatorios: ['clave', 'dice'], opcionales: ['da', 'dibuja', 'requiere', 'opcional'] },
  requiere: { obligatorios: [], opcionales: ['lugar', 'momento', 'tiene', 'usando', 'hecho', 'sinHacer'] },
  // Sin `usando`: el dibujo no cambia al seleccionar un objeto, uno que se abre deja la bandeja sin nada seleccionado, y si un
  // grupo es para usar algo, lo dice el `requiere` del grupo, no el de su `alAcertar`.
  requiereSinUsar: { obligatorios: [], opcionales: ['lugar', 'momento', 'tiene', 'hecho', 'sinHacer'] },
  meta: { obligatorios: ['clave', 'icono', 'listaCon'] },
  acertijo: { obligatorios: ['clave', 'nombre', 'seResuelveCon', 'pistas'], opcionales: ['requiere'] },
  pista: { obligatorios: ['quien', 'es', 'en'] }, // siempre la dice un gato, y a cualquier hora la misma
  linea: { obligatorios: ['es', 'en'], opcionales: ['quien', 'requiere'] },
  boceto: { obligatorios: ['piezas'], opcionales: ['cuerdas', 'cruces', 'suelo', 'delante'] },
  pieza: { obligatorios: [], opcionales: ['clave', 'requiere', 'brilla', 'caja', 'elipse', 'puntos', 'linea', 'color', 'borde', 'grosor'] },
  piezaConImagen: { obligatorios: ['imagen', 'caja'], opcionales: ['ancla', 'clave', 'requiere', 'brilla'] }, // sin colores ni otra forma
};
// Los campos que tienen que ser una lista.
const LISTAS = [
  'objetos', 'vistas', 'banderines', 'cuaderno', 'lugares', 'metas', 'salidas', 'zonas', 'gatos', 'opciones', 'acciones', 'mirar', 'responde', 'dice',
  'todaviaNo', 'estrellas', 'siNoSirve', 'siFalla', 'tapa', 'dibujos', 'solucion', 'hecho', 'sinHacer',
  'piezas', 'cuerdas', 'cruces', 'delante', 'acertijos', 'pistas', 'entrada', 'enciende', 'final',
];

// Las formas que se pueden escribir y cómo se sabe que cada una está bien escrita.
const cuatroNumeros = (valor) => Array.isArray(valor) && valor.length === 4 && valor.every(Number.isFinite);
const puntosDesde = (minimo) => (valor) => Array.isArray(valor) && valor.length >= minimo && valor.every((punto) => punto?.length === 2 && punto.every(Number.isFinite));
const FORMAS = { caja: cuatroNumeros, elipse: cuatroNumeros, puntos: puntosDesde(3), linea: puntosDesde(2) };

// Los capítulos que se revisan, con sus bocetos.
const CAPITULOS = [{ cap: CAPITULO_1, bocetos: BOCETOS_1 }];

// Las imágenes que puede nombrar una pieza de un boceto: las listas del juego. Al probar el revisor (grupo 8) se le pasan otras.
const DECLARADAS = { arte: ARTE, generadas: GENERADAS };
const recortes = new Set(CALCOMANIAS.map((calcomania) => calcomania.clave)); // sirven para un gato, que no tiene boceto

// ---------- Ayudas ----------

// Lista los campos que faltan o sobran en una cosa, y los que deberían ser una lista y no lo son.
function camposMal(tipo, cosa, donde) {
  if (!cosa || typeof cosa !== 'object') return [`${donde}: falta, o no es un objeto { … }`];
  const { obligatorios, opcionales = [] } = CAMPOS[tipo];
  return [
    ...LISTAS.filter((campo) => cosa[campo] !== undefined && !Array.isArray(cosa[campo])).map((campo) => `${donde}: «${campo}» debe ser una lista [ … ]`),
    ...obligatorios.filter((campo) => cosa[campo] === undefined).map((campo) => `${donde}: falta «${campo}»`),
    ...Object.keys(cosa).filter((campo) => !obligatorios.includes(campo) && !opcionales.includes(campo)).map((campo) => `${donde}: el campo «${campo}» no se conoce (¿está mal escrito?)`),
  ];
}

function repetidas(claves, donde) {
  return claves.filter((clave, i) => claves.indexOf(clave) !== i).map((clave) => `${donde}: la clave «${clave}» está repetida`);
}

// Todo lo que se dice en una zona: [[dónde está, lista de líneas], …]. Aguanta que falten campos, porque
// también se usa mientras se revisan.
function dialogosDeZona(lugar, zona) {
  const donde = `${lugar.clave}, ${zona.clave}`;
  return [
    [`${donde}, mirar`, zona.mirar],
    [`${donde}, interruptor`, zona.interruptor?.dice],
    [`${donde}, alAcertar`, zona.alAcertar?.dice],
    [`${donde}, todaviaNo`, zona.todaviaNo],
    ...(zona.acciones ?? []).flatMap((accion) => [[`${donde}, ${accion.clave}`, accion.dice], [`${donde}, ${accion.clave}, siFalla`, accion.candado?.siFalla]]),
    ...(zona.opciones ?? []).map((opcion) => [`${donde}, ${opcion.clave}`, opcion.responde]),
  ].filter(([, lineas]) => lineas);
}

// Lo que se dice de los objetos, igual: al usar uno donde no sirve, y al abrir uno de los que se miran de cerca.
const dialogosDeObjetos = (cap) =>
  (cap.objetos ?? [])
    .flatMap(({ clave, siNoSirve, acciones = [] }) => [[`objeto ${clave}, siNoSirve`, siNoSirve], ...acciones.map((accion) => [`objeto ${clave}, ${accion.clave}`, accion.dice])])
    .filter(([, lineas]) => lineas);

// Las pistas, igual: cada una es una lista con su única línea.
const dialogosDePistas = (cap) => cap.acertijos.flatMap(({ clave, pistas }) => pistas.map((pista, i) => [`acertijo ${clave}, pista ${i + 1}`, [pista]]));

// Lo que se cuenta al empezar y al terminar, igual: una lista por cada paso.
const dialogosContados = (cap) => ['entrada', 'final'].flatMap((cual) => (cap[cual] ?? []).map(({ dice }, i) => [`${cual}, paso ${i + 1}`, dice]));

// Todo lo que se dice en un capítulo, igual.
const dialogosDe = (cap) => [...dialogosContados(cap), ...dialogosDeObjetos(cap), ...dialogosDePistas(cap), ...cap.lugares.flatMap((lugar) => tocablesDe(lugar).flatMap((zona) => dialogosDeZona(lugar, zona)))];

// Todas las piezas de los bocetos: [[dónde está, pieza, clave de su boceto], …].
function piezasDe(bocetos) {
  return Object.entries(bocetos).flatMap(([clave, { piezas, delante = [] }]) => [...piezas, ...delante].map((pieza, i) => [`boceto ${clave}, pieza ${i + 1}`, pieza, clave]));
}

// La forma de una pieza, para medirla con cajaDe y contiene, que no saben de cajas: una caja, también la de una imagen, son sus
// cuatro esquinas. (La imagen puede ocupar menos que su caja; cuánto, solo se sabe con el archivo.) De una línea, sus puntos.
function formaDe({ caja, elipse, puntos, linea }) {
  if (!caja) return { elipse, puntos: puntos ?? linea };
  const [x, y, ancho, alto] = caja;
  return { puntos: [[x, y], [x + ancho, y], [x + ancho, y + alto], [x, y + alto]] };
}

// Lo que puede llevar una `vista` y acciones: lo que se toca en todos los lugares, y los objetos.
const abribles = (cap) => [...cap.lugares.flatMap(tocablesDe), ...(cap.objetos ?? [])];

// Las acciones de una zona, de un grupo o de un objeto, como están en los datos.
const suyas = (cosa) => [...(cosa.acciones ?? []), cosa.alAcertar].filter(Boolean);

// Los candados de un capítulo: [{ clave: la de su acción, candado, donde está }, …].
const candadosDe = (cap) =>
  cap.lugares.flatMap((lugar) =>
    lugar.zonas.flatMap((zona) => (zona.acciones ?? []).filter((accion) => accion.candado).map(({ clave, candado }) => ({ clave, candado, donde: `${lugar.clave}, ${zona.clave}, ${clave}` })))
  );

// Los elementos que salen más de una vez en una lista, cada uno una sola vez.
const dosVeces = (lista) => [...new Set(lista.filter((uno, i) => lista.indexOf(uno) !== i))];

// Congela algo y todo lo que lleva dentro: si después una regla intenta cambiarlo, salta un error.
function congelar(cosa) {
  if (cosa && typeof cosa === 'object' && !Object.isFrozen(cosa)) {
    Object.freeze(cosa);
    Object.values(cosa).forEach(congelar);
  }
  return cosa;
}

// ---------- Qué se revisa en los datos de un capítulo ----------

// Cada función devuelve la lista de lo que está mal (vacía si todo está bien). Van aparte de los grupos
// para poder probarlas también con un capítulo que tiene errores a propósito (grupo 8).

// Los campos: que no falte ni sobre ninguno. Es lo primero, porque lo demás cuenta con que estén.
function problemasDeCampos(cap, bocetos) {
  const problemas = camposMal('capitulo', cap, 'capítulo');
  const revisar = (tipo, cosa, donde) => problemas.push(...camposMal(tipo, cosa, donde));
  const lista = (valor) => (Array.isArray(valor) ? valor : []); // si no es una lista, ya se avisó

  // Una zona es de un tipo o de otro según el campo que lleve; si lleva varios, manda el primero de esta lista.
  const TIPOS = { elegir: 'grupo', interruptor: 'zonaConInterruptor', vista: 'zonaConVista', acciones: 'zonaConAcciones' };
  const tipoDeZona = (zona) => TIPOS[Object.keys(TIPOS).find((campo) => zona?.[campo] !== undefined)] ?? 'zona';

  if (cap.dibujo !== undefined) revisar('dibujo', cap.dibujo, 'capítulo, dibujo');
  for (const [cual, tipo] of [['entrada', 'pasoDeLaEntrada'], ['final', 'pasoDelFinal']]) {
    lista(cap[cual]).forEach((paso, i) => {
      revisar(tipo, paso, `${cual}, paso ${i + 1}`);
      lista(paso?.dice).forEach((linea, n) => revisar('lineaContada', linea, `${cual}, paso ${i + 1}, línea ${n + 1}`));
    });
  }
  for (const objeto of lista(cap.objetos)) {
    revisar(objeto?.vista === undefined ? 'objeto' : 'objetoConVista', objeto, `objeto ${objeto?.clave}`);
    if (objeto?.vista === undefined) continue;
    for (const accion of lista(objeto.acciones)) {
      revisar('accionDeObjeto', accion, `objeto ${objeto.clave}, ${accion?.clave}`);
      if (accion?.requiere !== undefined) revisar('requiereSinUsar', accion.requiere, `objeto ${objeto.clave}, ${accion.clave}, requiere`);
    }
  }
  for (const vista of lista(cap.vistas)) {
    revisar('vista', vista, `vista ${vista?.clave}`);
    lista(vista?.banderines).forEach((banderin, i) => revisar('banderin', banderin, `vista ${vista.clave}, banderín ${i + 1}`));
  }
  for (const pagina of lista(cap.cuaderno)) revisar('pagina', pagina, `página ${pagina?.clave}`);
  for (const lugar of lista(cap.lugares)) {
    revisar('lugar', lugar, `lugar ${lugar?.clave}`);
    for (const salida of lista(lugar?.salidas)) revisar('salida', salida, `${lugar.clave}, salida`);
    for (const gato of lista(lugar?.gatos)) revisar('gato', gato, `${lugar.clave}, ${gato?.clave}`);
    for (const zona of lista(lugar?.zonas)) {
      const donde = `${lugar.clave}, ${zona?.clave}`;
      revisar(tipoDeZona(zona), zona, donde);
      if (zona?.requiere !== undefined) revisar('requiere', zona.requiere, `${donde}, requiere`);
      if (zona?.alAcertar !== undefined) revisar('alAcertar', zona.alAcertar, `${donde}, alAcertar`);
      if (zona?.alAcertar?.requiere !== undefined) revisar('requiereSinUsar', zona.alAcertar.requiere, `${donde}, alAcertar, requiere`);
      if (zona?.interruptor !== undefined) revisar('interruptor', zona.interruptor, `${donde}, interruptor`);
      for (const accion of lista(zona?.acciones)) {
        revisar('accion', accion, `${donde}, ${accion?.clave}`);
        if (accion?.requiere !== undefined) revisar('requiere', accion.requiere, `${donde}, ${accion.clave}, requiere`);
        if (accion?.candado !== undefined) revisar('candado', accion.candado, `${donde}, ${accion.clave}, candado`);
      }
      for (const opcion of lista(zona?.opciones)) revisar(opcion?.buena ? 'buena' : 'otra', opcion, `${donde}, ${opcion?.clave}`);
    }
  }
  for (const meta of lista(cap.metas)) revisar('meta', meta, `meta ${meta?.clave}`);
  for (const acertijo of lista(cap.acertijos)) {
    const donde = `acertijo ${acertijo?.clave}`;
    revisar('acertijo', acertijo, donde);
    if (acertijo?.requiere !== undefined) revisar('requiereSinUsar', acertijo.requiere, `${donde}, requiere`);
    lista(acertijo?.pistas).forEach((pista, i) => revisar('pista', pista, `${donde}, pista ${i + 1}`));
  }
  // Las condiciones de las líneas de texto, cuando ya se sabe que lo que las contiene está en su sitio.
  if (problemas.length === 0) {
    for (const [donde, lineas] of dialogosDe(cap)) {
      for (const linea of lineas) if (linea?.requiere !== undefined) revisar('requiere', linea.requiere, `${donde}, requiere`);
    }
  }

  for (const [clave, boceto] of Object.entries(bocetos)) {
    revisar('boceto', boceto, `boceto ${clave}`);
    [...lista(boceto?.piezas), ...lista(boceto?.delante)].forEach((pieza, i) => {
      const donde = `boceto ${clave}, pieza ${i + 1}`;
      const conImagen = pieza?.imagen !== undefined;
      revisar(conImagen ? 'piezaConImagen' : 'pieza', pieza, donde);
      if (pieza?.requiere !== undefined) revisar('requiereSinUsar', pieza.requiere, `${donde}, requiere`);
      if (conImagen) {
        const cabeAlgo = cuatroNumeros(pieza.caja) && pieza.caja[2] > 0 && pieza.caja[3] > 0;
        if (pieza.caja !== undefined && !cabeAlgo) problemas.push(`${donde}: la «caja» de una imagen debe ser [x, y, ancho, alto], con el ancho y el alto mayores que cero`);
        return;
      }
      const formas = Object.keys(FORMAS).filter((forma) => pieza?.[forma] !== undefined);
      if (formas.length !== 1) problemas.push(`${donde}: debe tener una forma (${Object.keys(FORMAS).join(', ')}), y tiene ${formas.length}`);
      for (const forma of formas) if (!FORMAS[forma](pieza[forma])) problemas.push(`${donde}: «${forma}» está mal escrita`);
    });
  }
  return problemas;
}

// Los valores: que sirvan y que toda clave nombrada exista. `declaradas` son las imágenes que hay: { arte, generadas }.
function problemasDeDatos(cap, bocetos, { arte, generadas } = DECLARADAS) {
  const problemas = [];
  const acciones = accionesDe(cap);
  // Un campo vacío ('') también es un error: las reglas lo entenderían como «sin condición».
  const revisarRequiere = (requiere, donde) => {
    if (!requiere) return;
    if (requiere.lugar !== undefined && !lugarDe(cap, requiere.lugar)) problemas.push(`${donde}: «requiere» nombra el lugar «${requiere.lugar}», que no existe`);
    if (requiere.momento !== undefined && !MOMENTOS.includes(requiere.momento)) problemas.push(`${donde}: «requiere.momento» debe ser ${MOMENTOS.join(' o ')}`);
    for (const accion of [...(requiere.hecho ?? []), ...(requiere.sinHacer ?? [])]) {
      if (!acciones.includes(accion)) problemas.push(`${donde}: «requiere» nombra la acción «${accion}», que no existe`);
    }
    for (const campo of ['tiene', 'usando']) {
      if (requiere[campo] !== undefined && !objetoDe(cap, requiere[campo])) problemas.push(`${donde}: «requiere.${campo}» nombra el objeto «${requiere[campo]}», que no existe`);
    }
    if (objetoDe(cap, requiere.usando)?.vista) problemas.push(`${donde}: «requiere.usando» nombra «${requiere.usando}», que se abre al tocarlo y no se puede seleccionar`);
  };
  const revisarDibujo = (clave, donde) => {
    if (!bocetos[clave]) problemas.push(`${donde}: «${clave}» no es un boceto del capítulo (una imagen se pone como pieza de un boceto)`);
  };
  const imagenes = new Set([...arte, ...generadas].map((imagen) => imagen.clave));

  for (const medida of ['ancho', 'alto']) {
    if (!(Number.isFinite(cap.dibujo[medida]) && cap.dibujo[medida] > 0)) problemas.push(`capítulo, dibujo: «${medida}» debe ser un número mayor que cero`);
  }
  if (!lugarDe(cap, cap.empieza)) problemas.push(`empieza en «${cap.empieza}», que no es un lugar`);
  if (!(Number.isInteger(cap.numero) && cap.numero > 0)) problemas.push(`capítulo: «numero» debe ser un número entero desde 1, y es «${cap.numero}»`);
  problemas.push(...problemasDeLoContado(cap, bocetos));
  problemas.push(...repetidas(cap.lugares.map((lugar) => lugar.clave), 'lugares'), ...repetidas(acciones, 'acciones'));

  // Las acciones de una zona, de un grupo o de un objeto: lo que piden, dibujan y dan existe, y su orden está escrito.
  const cuaderno = cap.cuaderno ?? [];
  const revisarAcciones = (cosa, donde) => {
    for (const { clave, da, dibuja, requiere } of suyas(cosa)) {
      revisarRequiere(requiere, `${donde}, ${clave}`);
      if (dibuja !== undefined && !cuaderno.some((pagina) => pagina.clave === dibuja)) problemas.push(`${donde}, ${clave}: «dibuja» nombra la página «${dibuja}», que no existe`);
      if (da !== undefined && !objetoDe(cap, da)) problemas.push(`${donde}, ${clave}: «da» nombra el objeto «${da}», que no existe`);
    }
    if (cosa.acciones?.length === 0) problemas.push(`${donde}: «acciones» está vacía`);
    problemas.push(...accionesSinOrden(cap, cosa).map(([una, otra]) => `${donde}: «${una}» y «${otra}» se pueden hacer a la vez, y no está escrito cuál va primero`));
  };

  // Todo objeto se puede conseguir y sirve para algo. (Que además se consiga de verdad jugando lo mira el recorrido.)
  const objetos = cap.objetos ?? [];
  problemas.push(...repetidas(objetos.map((objeto) => objeto.clave), 'objetos'));
  for (const objeto of objetos) {
    const { clave, icono, seQueda, vista } = objeto;
    const { dan, piden } = accionesDeObjeto(cap, clave);
    if (vista !== undefined && !vistaDe(cap, vista)) problemas.push(`objeto ${clave}: «vista» nombra la vista «${vista}», que no existe`);
    revisarAcciones(objeto, `objeto ${clave}`);
    revisarDibujo(icono, `objeto ${clave}, icono`);
    if (dan.length === 0) problemas.push(`objeto ${clave}: no se puede conseguir, porque ninguna acción lo «da»`);
    if (seQueda !== undefined && seQueda !== true) problemas.push(`objeto ${clave}: «seQueda» solo puede ser true; si no se queda, se quita`);
    if (piden.length === 0 && !seQueda) problemas.push(`objeto ${clave}: no sirve para nada, porque ninguna acción lo pide con «tiene» ni con «usando»`);
  }

  // Toda vista la abre alguna zona o algún objeto, y toda página la dibuja alguna acción.
  const vistas = cap.vistas ?? [];
  problemas.push(...repetidas(vistas.map((vista) => vista.clave), 'vistas'), ...repetidas(cuaderno.map((pagina) => pagina.clave), 'cuaderno'));
  for (const { clave, fondo, banderines = [] } of vistas) {
    revisarDibujo(fondo, `vista ${clave}, fondo`);
    banderines.forEach(({ dibujo }, i) => revisarDibujo(dibujo, `vista ${clave}, banderín ${i + 1}`));
    if (![...abribles(cap), ...(cap.final ?? [])].some((cosa) => cosa.vista === clave)) problemas.push(`vista ${clave}: no la abre ninguna zona ni ningún objeto, ni sale en el final`);
  }
  for (const { clave, dibujo } of cuaderno) {
    revisarDibujo(dibujo, `página ${clave}, dibujo`);
    if (!abribles(cap).flatMap(suyas).some((accion) => accion.dibuja === clave)) problemas.push(`página ${clave}: ninguna acción la «dibuja»`);
  }
  for (const { candado, donde } of candadosDe(cap)) {
    revisarDibujo(candado.fondo, `${donde}, fondo`);
    candado.dibujos.forEach((dibujo) => revisarDibujo(dibujo, `${donde}, dibujos`));
    problemas.push(...problemasDeLaClave(cap, candado).map((problema) => `${donde}: ${problema}`));
  }

  for (const lugar of cap.lugares) {
    revisarDibujo(lugar.fondo, `${lugar.clave}, fondo`);
    // Las opciones de un grupo se tocan igual que las zonas: sus claves tampoco se repiten.
    problemas.push(...repetidas(tocablesDe(lugar).flatMap((zona) => [zona.clave, ...(zona.opciones ?? []).map((opcion) => opcion.clave)]), lugar.clave));
    for (const { hacia, lado, donde } of lugar.salidas) {
      const salida = `${lugar.clave}, salida hacia «${hacia}»`;
      if (!lugarDe(cap, hacia)) problemas.push(`${salida}: no lleva a ningún lugar`);
      if (!LADOS.includes(lado)) problemas.push(`${salida}: el lado «${lado}» no vale (${LADOS.join(', ')})`);
      // `donde` es una altura en los lados izquierdo y derecho, y una distancia desde la izquierda en los otros.
      const largo = ['izquierda', 'derecha'].includes(lado) ? cap.dibujo.alto : cap.dibujo.ancho;
      if (!(Number.isFinite(donde) && donde >= 0 && donde <= largo)) problemas.push(`${salida}: «donde» debe ser un número de 0 a ${largo}, y es «${donde}»`);
    }
    for (const { clave, imagen } of lugar.gatos ?? []) {
      if (!imagenes.has(imagen) && !recortes.has(imagen)) problemas.push(`${lugar.clave}, ${clave}: «${imagen}» no es una imagen (arte.js, generadas.js) ni un recorte (listaCalcomanias.js)`);
    }
    for (const zona of tocablesDe(lugar)) {
      const donde = `${lugar.clave}, ${zona.clave}`;
      revisarRequiere(zona.requiere, donde);
      if (zona.vista !== undefined && !vistaDe(cap, zona.vista)) problemas.push(`${donde}: «vista» nombra la vista «${zona.vista}», que no existe`);
      revisarAcciones(zona, donde);
      if (zona.interruptor && !CAMBIOS.includes(zona.interruptor.cambia)) problemas.push(`${donde}: «cambia» debe ser ${CAMBIOS.join(' o ')}, y es «${zona.interruptor.cambia}»`);
      if (!zona.elegir) continue;
      const buenas = zona.opciones.filter((opcion) => opcion.buena).length;
      if (buenas !== 1) problemas.push(`${donde}: tiene ${buenas} opciones buenas, y debe tener una sola`);
      if (zona.alAcertar.requiere && !zona.todaviaNo) problemas.push(`${donde}: «alAcertar» lleva «requiere», y falta «todaviaNo»: lo que se dice mientras no se puede elegir`);
      if (zona.todaviaNo && !zona.alAcertar.requiere) problemas.push(`${donde}: «todaviaNo» no se diría nunca, porque «alAcertar» no lleva «requiere»`);
      if (zona.persigue !== undefined && !lugar.gatos?.some((gato) => gato.clave === zona.persigue)) problemas.push(`${donde}: «persigue» nombra a «${zona.persigue}», que no es un gato de este lugar`);
    }
  }

  for (const [donde, lineas] of dialogosDe(cap)) lineas.forEach((linea) => revisarRequiere(linea?.requiere, donde));
  for (const [donde, pieza] of piezasDe(bocetos)) {
    revisarRequiere(pieza.requiere, donde);
    if (pieza.brilla !== undefined && pieza.brilla !== true) problemas.push(`${donde}: «brilla» solo puede ser true; si no brilla, se quita`);
    if (pieza.imagen === undefined) continue;
    if (pieza.ancla !== undefined && !Object.hasOwn(ANCLAS, pieza.ancla)) problemas.push(`${donde}: «ancla» debe ser ${Object.keys(ANCLAS).join(', ')}, y es «${pieza.ancla}»`);
    if (!imagenes.has(pieza.imagen)) problemas.push(`${donde}: la imagen «${pieza.imagen}» no está en arte.js ni en generadas.js`);
    // Sin decirlo se vería igual, pero se bajaría al arrancar el juego, para todos. Y si es una generada, la pausa de los
    // acertijos no avisaría de que está hecha con IA.
    for (const [archivo, lista] of [['arte.js', arte], ['generadas.js', generadas]]) {
      if (lista.some((imagen) => imagen.clave === pieza.imagen && !esDeLosAcertijos(imagen))) problemas.push(`${donde}: la imagen «${pieza.imagen}» está en ${archivo}, y le falta decir que es de este juego (juego: 'acertijos')`);
    }
  }
  problemas.push(...imagenesMalPuestas(cap, bocetos, [...arte, ...generadas]), ...clavesTapadas(cap, bocetos));

  if (cap.metas.length === 0) problemas.push('no hay ninguna meta: el capítulo estaría terminado al empezar');
  problemas.push(...repetidas(cap.metas.map((meta) => meta.clave), 'metas'));
  for (const meta of cap.metas) {
    revisarDibujo(meta.icono, `meta ${meta.clave}, icono`);
    if (!acciones.includes(meta.listaCon)) problemas.push(`meta ${meta.clave}: ninguna acción se llama «${meta.listaCon}»`);
    else if (!cap.acertijos.some((acertijo) => acertijo.seResuelveCon === meta.listaCon)) {
      problemas.push(`meta ${meta.clave}: la deja lista «${meta.listaCon}», que no resuelve ningún acertijo: no se podría pedir una pista`);
    }
  }

  // Los acertijos: cada uno se resuelve con una acción que existe, y es solo suya.
  problemas.push(...repetidas(cap.acertijos.map((acertijo) => acertijo.clave), 'acertijos'));
  for (const accion of dosVeces(cap.acertijos.map((acertijo) => acertijo.seResuelveCon))) {
    const suyos = cap.acertijos.filter((acertijo) => acertijo.seResuelveCon === accion).map((acertijo) => acertijo.clave);
    problemas.push(`acertijos «${suyos.join('» y «')}»: los dos se resuelven con «${accion}», y debe ser la de uno solo`);
  }
  for (const { clave, seResuelveCon, requiere, pistas } of cap.acertijos) {
    revisarRequiere(requiere, `acertijo ${clave}`);
    if (!acciones.includes(seResuelveCon)) problemas.push(`acertijo ${clave}: «seResuelveCon» nombra la acción «${seResuelveCon}», que no existe`);
    if (pistas.length !== PISTAS_POR_ACERTIJO) problemas.push(`acertijo ${clave}: tiene ${pistas.length} pistas, y deben ser ${PISTAS_POR_ACERTIJO}`);
  }
  return problemas;
}

// El comienzo y el final: lo que nombra cada paso existe. Lo que señala la entrada tiene que estar ahí a las dos horas: una partida
// nueva empieza de día, pero una vieja en la que no se hizo nada pudo quedarse de noche. El gesto que mueve una pieza necesita una
// vista que la tenga, y el que mueve el lugar, que ninguna lo tape. Los gestos son los del juego (FinCapitulo.js).
function problemasDeLoContado(cap, bocetos) {
  const problemas = [];
  for (const cual of ['entrada', 'final']) if (cap[cual]?.length === 0) problemas.push(`${cual}: está vacía; si no se cuenta nada, se quita`);
  const estaAhi = (clave, momento) => Boolean(lugarDe(cap, cap.empieza)) && zonasDe(cap, { ...crearPartida(cap), momento }).some((zona) => zona.clave === clave);
  (cap.entrada ?? []).forEach(({ senala, enciende }, i) => {
    const donde = `entrada, paso ${i + 1}`;
    const cuandoFalta = senala === undefined ? [] : MOMENTOS.filter((momento) => !estaAhi(senala, momento)).map((momento) => deQueHora({ momento }));
    if (cuandoFalta.length > 0) problemas.push(`${donde}: «senala» nombra «${senala}», que al empezar no se puede tocar en «${cap.empieza}» ${cuandoFalta.join(' ni ')}`);
    if (enciende?.length === 0) problemas.push(`${donde}: «enciende» está vacía; si no se enciende ninguna meta, se quita`);
    if (!enciende) return;
    for (const clave of enciende) if (!cap.metas.some((meta) => meta.clave === clave)) problemas.push(`${donde}: «enciende» nombra la meta «${clave}», que no existe`);
    problemas.push(...repetidas(enciende, `${donde}, enciende`));
  });
  (cap.final ?? []).forEach(({ lugar, momento, vista, gesto }, i) => {
    const donde = `final, paso ${i + 1}`;
    if (!lugarDe(cap, lugar)) problemas.push(`${donde}: «lugar» nombra «${lugar}», que no existe`);
    if (!MOMENTOS.includes(momento)) problemas.push(`${donde}: «momento» debe ser ${MOMENTOS.join(' o ')}, y es «${momento}»`);
    if (vista !== undefined && !vistaDe(cap, vista)) problemas.push(`${donde}: «vista» nombra la vista «${vista}», que no existe`);
    if (gesto === undefined) return;
    if (!Object.hasOwn(GESTOS, gesto)) {
      problemas.push(`${donde}: «gesto» debe ser ${Object.keys(GESTOS).join(' o ')}, y es «${gesto}»`);
      return;
    }
    const { pieza } = GESTOS[gesto];
    const suDibujo = bocetos[vistaDe(cap, vista)?.fondo];
    if (!pieza && vista !== undefined) problemas.push(`${donde}: el gesto «${gesto}» mueve el lugar, y la vista «${vista}» lo taparía`);
    if (pieza && !suDibujo?.piezas.some((una) => una.imagen && una.clave === pieza)) problemas.push(`${donde}: el gesto «${gesto}» mueve la imagen con clave: '${pieza}', y el dibujo de su vista no la tiene`);
  });
  return problemas;
}

// El hueco que ocupa entero cada dibujo del capítulo, por el nombre de su boceto: [x, y, ancho, alto]. Las medidas son las que
// dice la cabecera de capitulo-1-bocetos.js; un icono se cuenta desde su centro.
function dibujosEnteros(cap) {
  const icono = [-20, -20, 40, 40];
  const desdeSuEsquina = ({ ancho, alto }) => [0, 0, ancho, alto];
  const vistas = cap.vistas ?? [];
  const candados = candadosDe(cap).map(({ candado }) => candado);
  return Object.fromEntries([
    ...[...cap.metas, ...(cap.objetos ?? [])].map((cosa) => [cosa.icono, icono]),
    ...[...vistas.flatMap((vista) => vista.banderines ?? []).map((uno) => uno.dibujo), ...candados.flatMap((candado) => candado.dibujos)].map((dibujo) => [dibujo, icono]),
    ...(cap.cuaderno ?? []).map((pagina) => [pagina.dibujo, desdeSuEsquina(HOJA.dibujo)]),
    ...[...vistas, ...candados].map(({ fondo }) => [fondo, desdeSuEsquina(VISTA.dibujo)]),
    ...cap.lugares.map(({ fondo }) => [fondo, desdeSuEsquina(cap.dibujo)]),
  ]);
}

// Las piezas con imagen que no están donde deben. Ninguna cae entera fuera de su dibujo. Y un JPG, que no tiene transparencia,
// es un fondo: ocupa todo el dibujo y va el primero, porque lo que tenga detrás no se vería. (Detrás de un fondo sí puede haber
// otro: el de día y, encima, el de noche.)
function imagenesMalPuestas(cap, bocetos, declaradas) {
  const enteros = dibujosEnteros(cap);
  const esFondo = ({ imagen }) => imagen !== undefined && declaradas.some(({ clave, archivo }) => clave === imagen && archivo?.endsWith('.jpg'));
  const problemas = [];
  for (const [clave, { piezas, delante = [] }] of Object.entries(bocetos)) {
    if (!enteros[clave]) continue; // no lo nombra nadie: no se sabe cuánto mide
    const [x, y, ancho, alto] = enteros[clave];
    const todas = [...piezas, ...delante];
    todas.forEach((pieza, i) => {
      if (pieza.imagen === undefined) return;
      const donde = `boceto ${clave}, pieza ${i + 1}: la imagen «${pieza.imagen}»`;
      const caja = cajaDe(formaDe(pieza));
      if (!sePisan(caja, { x, y, ancho, alto })) problemas.push(`${donde} cae entera fuera de su dibujo ([${enteros[clave]}])`);
      if (!esFondo(pieza)) return;
      const llena = caja.x <= x && caja.y <= y && caja.x + caja.ancho >= x + ancho && caja.y + caja.alto >= y + alto;
      if (!llena) problemas.push(`${donde} es un JPG, sin transparencia: solo sirve de fondo, y su «caja» debe ocupar todo el dibujo ([${enteros[clave]}])`);
      else if (!todas.slice(0, i).every(esFondo)) problemas.push(`${donde} es un fondo y va la primera: lo que tiene detrás no se ve`);
    });
  }
  return problemas;
}

// Las imágenes que tapan lo que es la clave de un acertijo: las que se pintan después y cuya caja cubre su centro. Las claves
// son las piezas que ya busca el revisor por su `clave`, y las cuerdas: dónde se cruzan y por dónde pasan. Sus dos puntas no
// cuentan: es normal que el poste, o la cosa de la que sale, vaya por delante.
const ES_CLAVE = /^(argolla|estrella|(banderin|dentro)-.+)$/;
function clavesTapadas(cap, bocetos) {
  const problemas = [];
  for (const [boceto, { piezas, cuerdas = [], delante = [] }] of Object.entries(bocetos)) {
    // Todo en el orden en que se pinta (Boceto.js): las piezas, las cuerdas y lo de delante.
    const todas = [...piezas, ...delante].map((pieza, i) => ({ ...pieza, turno: i < piezas.length ? i : i + 1 }));
    const deLasCuerdas = [
      ...crucesDe(cuerdas).map(({ entre, x, y }) => ({ nombre: `el cruce de las cuerdas «${entre.join('» y «')}»`, x, y })),
      ...cuerdas.flatMap(({ clave, puntos }) => puntos.slice(1, -1).map(([x, y]) => ({ nombre: `la cuerda «${clave}»`, x, y }))),
    ].map((una) => ({ ...una, turno: piezas.length }));
    const claves = todas
      .filter((pieza) => ES_CLAVE.test(pieza.clave ?? ''))
      .map((pieza) => ({ nombre: `«${pieza.clave}»`, x: cajaDe(formaDe(pieza)).cx, y: cajaDe(formaDe(pieza)).cy, turno: pieza.turno, brilla: pieza.brilla, requiere: pieza.requiere }));
    // Lo que brilla se vuelve a pintar por encima de todo lo demás: solo lo tapa otra cosa que brille y vaya después.
    const vaEncima = (imagen, clave) => (Boolean(imagen.brilla) === Boolean(clave.brilla) ? imagen.turno > clave.turno : Boolean(imagen.brilla));
    todas.forEach((imagen, i) => {
      if (imagen.imagen === undefined) return;
      const caja = cajaDe(formaDe(imagen));
      const tapadas = [...claves, ...deLasCuerdas].filter((clave) => vaEncima(imagen, clave) && dentroDeCaja(caja, clave) && !seExcluyen(cap, imagen.requiere, clave.requiere));
      const nombres = [...new Set(tapadas.map((clave) => clave.nombre))];
      if (nombres.length > 0) problemas.push(`boceto ${boceto}, pieza ${i + 1}: la imagen «${imagen.imagen}» tapa ${nombres.join(', ')}. La clave de un acertijo se pinta después de las imágenes, para que quede encima`);
    });
  }
  return problemas;
}

// Las imágenes de los acertijos que se descargarían para nada, porque no las usa ningún dibujo de ningún capítulo, y las de
// arte.js con un `juego` que no existe. Una de ella también puede ser un gato del lugar; las hechas con IA, no: los gatos no se
// hacen con IA.
function imagenesQueSobran(capitulos, { arte, generadas }) {
  const enBocetos = capitulos.flatMap(({ bocetos }) => piezasDe(bocetos)).map(([, pieza]) => pieza.imagen);
  const deGatos = capitulos.flatMap(({ cap }) => cap.lugares.flatMap((lugar) => lugar.gatos ?? [])).map((gato) => gato.imagen);
  const sinUsar = (lista, usadas) => lista.filter((imagen) => esDeLosAcertijos(imagen) && !usadas.includes(imagen.clave)).map((imagen) => imagen.clave);
  return [
    ...sinUsar(generadas, enBocetos).map((clave) => `generadas.js, «${clave}»: no la usa ninguna pieza de ningún boceto, así que sobra (y su archivo, en public/generadas/)`),
    ...sinUsar(arte, [...enBocetos, ...deGatos]).map((clave) => `arte.js, «${clave}»: lleva juego: 'acertijos' y no la usa ningún dibujo de los acertijos. Si es de otro juego, se le quita: con él no se baja al arrancar, y ese juego no la encontraría`),
    ...arte.filter(({ juego }) => juego !== undefined && juego !== 'acertijos').map(({ clave, juego }) => `arte.js, «${clave}»: «juego» solo puede ser 'acertijos', y es «${juego}». Si es de otro juego, no se escribe`),
  ];
}

// La clave de un candado tiene que salir de los banderines: la forma pintada en la tapa dice cuál mirar, y el dibujo de ese
// es el de la rueda. Devuelve lo que no cuadra.
function problemasDeLaClave(cap, { tapa, dibujos, solucion }) {
  const banderines = (cap.vistas ?? []).flatMap((vista) => vista.banderines ?? []);
  const problemas = [
    ...dosVeces(banderines.map((uno) => uno.forma)).map((forma) => `hay dos banderines con la forma «${forma}», y no se sabría cuál mirar`),
    ...dosVeces(banderines.map((uno) => uno.dibujo)).map((dibujo) => `hay dos banderines con el dibujo «${dibujo}»`),
    ...dosVeces(tapa).map((forma) => `en la tapa está dos veces la forma «${forma}»`),
    ...dosVeces(dibujos).map((dibujo) => `las ruedas traen dos veces el dibujo «${dibujo}»`),
    ...banderines.filter(({ dibujo }) => !dibujos.includes(dibujo)).map(({ forma, dibujo }) => `las ruedas no traen «${dibujo}», el dibujo del banderín «${forma}»`),
  ];
  if (tapa.length === 0) problemas.push('en la tapa no hay ningún banderín: el candado no tendría ruedas');
  if (solucion.length !== tapa.length) problemas.push(`la solución tiene ${solucion.length} dibujos, y las ruedas son ${tapa.length}`);
  if (solucion.every((dibujo) => dibujo === dibujos[0])) problemas.push('las ruedas empiezan ya en la solución');
  tapa.forEach((forma, i) => {
    const suyo = banderines.find((uno) => uno.forma === forma);
    if (!suyo) problemas.push(`en la tapa está pintada la forma «${forma}», y ningún banderín la tiene`);
    else if (solucion[i] !== suyo.dibujo) problemas.push(`la rueda ${i + 1} se abre con «${solucion[i]}», pero el banderín de su forma («${forma}») lleva «${suyo.dibujo}»`);
  });
  return problemas;
}

// Los textos: los dos idiomas, sin saltos de línea y sin pasar del largo máximo.
function problemasDeTextos(cap) {
  const problemas = [];
  const revisarTexto = (texto, donde, maximo = Infinity) => {
    for (const { clave: idioma } of IDIOMAS) {
      const escrito = texto?.[idioma];
      if (typeof escrito !== 'string' || !escrito.trim()) problemas.push(`${donde}: falta el texto en «${idioma}»`);
      else if (/[\r\n]/.test(escrito)) problemas.push(`${donde} (${idioma}): no debe llevar saltos de línea a mano`);
      else if (escrito.length > maximo) problemas.push(`${donde} (${idioma}): tiene ${escrito.length} letras y el máximo es ${maximo}`);
    }
  };
  revisarTexto(cap.nombre, 'capítulo, nombre');
  const cabe = CARTEL.ancho - CARTEL.margen * 2; // va en un renglón del cartel de fin
  const anchos = IDIOMAS.map(({ clave: idioma }) => [idioma, Math.round(anchoDeTexto(cap.nombre?.[idioma] ?? '', LETRA.grande))]);
  problemas.push(...anchos.filter(([, mide]) => mide > cabe).map(([idioma, mide]) => `capítulo, nombre (${idioma}): puede medir ${mide} de ancho, y en el cartel de fin caben ${cabe}`));
  cap.lugares.forEach((lugar) => revisarTexto(lugar.nombre, `${lugar.clave}, nombre`));
  cap.objetos?.forEach((objeto) => revisarTexto(objeto.nombre, `objeto ${objeto.clave}, nombre`));
  cap.cuaderno?.forEach((pagina) => revisarTexto(pagina.nombre, `página ${pagina.clave}, nombre`));
  cap.acertijos.forEach((acertijo) => revisarTexto(acertijo.nombre, `acertijo ${acertijo.clave}, nombre`));
  for (const [donde, lineas] of dialogosDe(cap)) {
    if (!Array.isArray(lineas) || lineas.length === 0) {
      problemas.push(`${donde}: debe ser una lista con al menos una línea`);
      continue;
    }
    for (const linea of lineas) {
      problemas.push(...camposMal('linea', linea, donde));
      revisarTexto(linea, donde, MAX_LETRAS);
      if (linea?.quien !== undefined && !PERSONAJE[linea.quien]) problemas.push(`${donde}: «${linea.quien}» no es un personaje`);
    }
  }
  return problemas;
}

// ¿Dos condiciones no se pueden cumplir nunca a la vez? Entonces sus zonas pueden compartir sitio.
function seExcluyen(cap, una = {}, otra = {}) {
  const distinto = (campo) => una[campo] && otra[campo] && una[campo] !== otra[campo];
  const choca = (hechas = [], sinHacer = []) => hechas.some((accion) => sinHacer.includes(accion));
  // Con un objeto seleccionado solo existe lo que lo usa: lo que pide `usando` y lo que no, no coinciden nunca.
  const otroUso = (una.usando ?? null) !== (otra.usando ?? null);
  // Llevar un objeto (y para usarlo hay que llevarlo) quiere decir que ya se hizo alguna de las acciones que lo dan y
  // que falta alguna de las que lo piden (menos el que `seQueda`, que se lleva igual). Si la otra condición dice lo
  // contrario, no se cumplen a la vez.
  const sinObjeto = ({ tiene, usando }, { hecho = [], sinHacer = [] }) =>
    [tiene, usando].filter(Boolean).some((objeto) => {
      const { dan, piden } = accionesDeObjeto(cap, objeto);
      return dan.every((accion) => sinHacer.includes(accion)) || (!objetoDe(cap, objeto)?.seQueda && piden.every((accion) => hecho.includes(accion)));
    });
  return distinto('momento') || distinto('lugar') || otroUso || choca(una.hecho, otra.sinHacer) || choca(otra.hecho, una.sinHacer) || sinObjeto(una, otra) || sinObjeto(otra, una);
}

// Una condición que pide lo mismo que otras dos juntas.
const juntar = (una = {}, otra = {}) => ({ ...una, ...otra, hecho: [...(una.hecho ?? []), ...(otra.hecho ?? [])], sinHacer: [...(una.sinHacer ?? []), ...(otra.sinHacer ?? [])] });

// Las condiciones con las que una zona se queda con un toque: la suya y, por cada objeto que use alguna de sus
// acciones, la suya con ese objeto seleccionado. De la acción solo cuenta el objeto: aunque pida algo más y ahora no
// se pueda hacer, la zona sigue ahí y responde que no sirve (zonasDe, en reglas.js).
const condicionesDe = ({ requiere, acciones = [] }) => {
  const objetos = requiere?.usando ? [] : acciones.map((accion) => accion.requiere?.usando).filter(Boolean);
  return [requiere, ...objetos.map((usando) => ({ ...requiere, usando }))];
};

// Las parejas de acciones de una misma zona que se podrían hacer a la vez. El juego haría la primera de la lista: si
// eso es lo que se quiere, se escribe pidiéndola en el `hecho` de la segunda.
function accionesSinOrden(cap, { requiere, acciones = [] }) {
  // Una acción solo se puede hacer mientras no esté hecha.
  const condicion = (accion) => juntar(juntar(requiere, accion.requiere), { sinHacer: [accion.clave] });
  return acciones.flatMap((una, i) => acciones.slice(i + 1).filter((otra) => !seExcluyen(cap, condicion(una), condicion(otra))).map((otra) => [una.clave, otra.clave]));
}

// Lo que mide de ancho, como mucho, un texto en un solo renglón con esa letra.
const anchoDeTexto = (texto, letra) =>
  letra * [...texto].reduce((suma, una) => suma + (una === ' ' ? ANCHO_LETRA.espacio : una === 'm' || una !== una.toLowerCase() ? ANCHO_LETRA.grande : ANCHO_LETRA.normal), 0);

// Lo que mide, como mucho, un papel con un texto en LETRA.chica: el del más largo de los dos idiomas ({ es, en }). `escribir`
// dice lo que se lee de verdad en él.
const anchoDeRotulo = (nombre, escribir = (texto) => texto) => Math.max(...IDIOMAS.map(({ clave: idioma }) => anchoDeTexto(escribir(nombre?.[idioma] ?? ''), LETRA.chica))) + MARGEN_ROTULO.ancho;

// Lo que mide, como mucho, el papel del letrero de una salida.
const papelDeSalida = (cap, salida) => ({ ancho: anchoDeRotulo(lugarDe(cap, salida.hacia)?.nombre, (nombre) => textoDeSalida(salida, nombre)), alto: ALTO_TEXTO + MARGEN_ROTULO.alto });

// En cuántos renglones se parte un texto en un sitio de ese ancho, como mucho: cada palabra baja al siguiente si no cabe.
function renglonesDe(texto, ancho, letra) {
  let [renglones, escrito] = [1, ''];
  for (const palabra of texto.split(' ')) {
    const conElla = escrito ? `${escrito} ${palabra}` : palabra;
    if (escrito && anchoDeTexto(conElla, letra) > ancho) [renglones, escrito] = [renglones + 1, palabra];
    else escrito = conElla;
  }
  return renglones;
}

// La hoja de las pistas, en los dos idiomas: las de cada acertijo caben escritas, todas a la vez, y su nombre cabe en un renglón,
// en el título de su página y en su botón. (El botón encoge la letra si hace falta, pero no debería bajar de LETRA.chica.)
function problemasDeLaHoja(cap) {
  const { yTexto, retrato, entrePistas, margen, boton } = HOJA_DE_PISTAS;
  const cabe = VISTA.dibujo.alto - yTexto;
  const sitiosDelNombre = [
    { donde: 'el título de su página', letra: LETRA.grande, ancho: VISTA.dibujo.ancho - margen * 2 },
    { donde: 'su botón de la hoja', letra: LETRA.chica, ancho: boton.ancho - MARGEN_DE_BOTON },
  ];
  return cap.acertijos.flatMap(({ clave, nombre, pistas }) =>
    IDIOMAS.flatMap(({ clave: idioma }) => {
      const altos = pistas.map((pista) => Math.max(retrato, renglonesDe(pista[idioma] ?? '', anchoDePista(), LETRA.normal) * ALTO_TEXTO_NORMAL));
      const mide = altos.reduce((suma, alto) => suma + alto, entrePistas * (pistas.length - 1));
      const largos = sitiosDelNombre.map((sitio) => ({ ...sitio, mide: Math.round(anchoDeTexto(nombre?.[idioma] ?? '', sitio.letra)) })).filter((sitio) => sitio.mide > sitio.ancho);
      return [
        ...largos.map((sitio) => `acertijo ${clave}, nombre (${idioma}): puede medir ${sitio.mide} de ancho, y en ${sitio.donde} caben ${sitio.ancho}`),
        ...(mide > cabe ? [`acertijo ${clave} (${idioma}): sus pistas escritas pueden medir ${mide} de alto, y en la hoja caben ${cabe}`] : []),
      ];
    })
  );
}

// Lo que va por encima del dibujo y se queda con los toques: la pausa, los botones del cuaderno y de las pistas, la bandeja y
// los letreros de las salidas.
//   que = cómo se nombra en un aviso; caja = el rectángulo de la pantalla que responde por él.
function loDeEncima(cap, lugar) {
  const encaje = encajar(cap.dibujo);
  const letreros = lugar.salidas.map((salida) => {
    const { ancho, alto } = papelDeSalida(cap, salida);
    return { que: `el letrero hacia «${salida.hacia}»`, caja: toqueDeSalida(salida, ancho, alto, encaje) };
  });
  const fijos = [
    { que: 'el botón de pausa', caja: toqueDePausa() },
    { que: 'el botón del cuaderno', caja: toqueDeCuaderno() },
    { que: 'el botón de las pistas', caja: toqueDePistas() },
    { que: 'la bandeja', caja: toqueDeBandeja() },
  ];
  return [...fijos, ...letreros];
}

const dentroDeCaja = (caja, { x, y }) => x >= caja.x && x <= caja.x + caja.ancho && y >= caja.y && y <= caja.y + caja.alto;
const sePisan = (una, otra) => una.x < otra.x + otra.ancho && otra.x < una.x + una.ancho && una.y < otra.y + otra.alto && otra.y < una.y + una.alto;

// Las zonas: que quepan en el dibujo, que se acierten con el dedo y que nada las tape: ni otra zona, ni la
// pausa, ni un botón de la barra, ni la bandeja, ni un letrero. Tampoco pueden pisarse entre sí. Y el nombre del lugar, que va en
// el centro de la barra, no llega al último de sus botones.
function problemasDeZonas(cap) {
  const problemas = [];
  const { escala, aPantalla } = encajar(cap.dibujo);
  for (const lugar of cap.lugares) {
    const encima = loDeEncima(cap, lugar);
    const sitioDelNombre = (ANCHO / 2 - BOTON_PISTAS.x) * 2 - BOTON_PISTAS.ancho;
    const anchoDelNombre = anchoDeRotulo(lugar.nombre);
    if (anchoDelNombre > sitioDelNombre) problemas.push(`${lugar.clave}: su nombre puede medir ${Math.round(anchoDelNombre)} de ancho en la barra, y hasta el botón de las pistas solo hay sitio para ${sitioDelNombre}`);
    encima.forEach((uno, i) => {
      const otro = encima.slice(0, i).find((anterior) => sePisan(uno.caja, anterior.caja));
      if (otro) problemas.push(`${lugar.clave}: ${otro.que} y ${uno.que} están demasiado juntos, y al tocar uno puede responder el otro`);
    });
    // Cada cosa que se toca, con las condiciones que deciden si existe. Las que están mal escritas se apartan.
    const zonas = tocablesDe(lugar)
      .flatMap((zona) => (zona.opciones ?? [zona]).map(({ clave, forma }) => ({ clave, forma, condiciones: condicionesDe(zona) })))
      .filter(({ clave, forma }) => {
        const bienEscrita = forma?.elipse ? FORMAS.elipse(forma.elipse) : FORMAS.puntos(forma?.puntos);
        if (!bienEscrita) problemas.push(`${lugar.clave}, ${clave}: la forma debe ser { elipse: [x, y, radioX, radioY] } o { puntos: [[x, y], …] } con tres puntos o más`);
        return bienEscrita;
      });
    zonas.forEach(({ clave, forma, condiciones }, i) => {
      const donde = `${lugar.clave}, ${clave}`;
      const caja = cajaDe(forma);
      if (caja.x < 0 || caja.y < 0 || caja.x + caja.ancho > cap.dibujo.ancho || caja.y + caja.alto > cap.dibujo.alto) {
        problemas.push(`${donde}: se sale del dibujo (${cap.dibujo.ancho} x ${cap.dibujo.alto})`);
      }
      // El dedo toca la pantalla: el tamaño se mira ya pasado a ella.
      const lado = Math.min(caja.ancho, caja.alto) * escala;
      if (lado < TOQUE_MINIMO) problemas.push(`${donde}: mide ${Math.round(lado)} en la pantalla y el mínimo para el dedo es ${TOQUE_MINIMO}`);
      // Gana la primera de la lista: si una anterior cubre el centro de esta, no se podría tocar bien.
      // Dos que no pueden existir a la vez (una de día y otra de noche, o una para usar un objeto y otra no) sí
      // pueden compartir sitio.
      const coinciden = (otra) => otra.condiciones.some((una) => condiciones.some((suya) => !seExcluyen(cap, una, suya)));
      const tapa = zonas.slice(0, i).find((otra) => coinciden(otra) && contiene(otra.forma, caja.cx, caja.cy));
      if (tapa) problemas.push(`${donde}: la tapa «${tapa.clave}», que está antes en la lista`);
      const papel = encima.find((uno) => dentroDeCaja(uno.caja, aPantalla(caja.cx, caja.cy)));
      if (papel) problemas.push(`${donde}: su centro queda tapado por ${papel.que}, que se queda con el toque`);
    });
  }
  return problemas;
}

// Una figura de estrellas sin su sitio ni su tamaño: con el centro en (0, 0) y las estrellas, de media, a distancia 1 de él.
function normalizar(puntos) {
  const media = (valores) => valores.reduce((suma, valor) => suma + valor, 0) / valores.length;
  const [cx, cy] = [media(puntos.map(([x]) => x)), media(puntos.map(([, y]) => y))];
  const lejos = Math.sqrt(media(puntos.map(([x, y]) => (x - cx) ** 2 + (y - cy) ** 2)));
  return puntos.map(([x, y]) => [(x - cx) / lejos, (y - cy) / lejos]);
}

// Cuánto se separan dos figuras ya normalizadas: lo más lejos que queda una estrella de cualquiera de las dos de la más
// cercana de la otra. No importa en qué orden estén escritas.
function diferencia(una, otra) {
  const masLejos = (de, a) => Math.max(...de.map(([x, y]) => Math.min(...a.map((punto) => Math.hypot(punto[0] - x, punto[1] - y)))));
  return Math.max(masLejos(una, otra), masLejos(otra, una));
}

// ¿Son la misma figura, al derecho? Pueden medir distinto y estar en otro sitio.
const mismaFigura = (una, otra) => una.length === otra.length && diferencia(normalizar(una), normalizar(otra)) < MISMA_FIGURA;

// ¿Se podrían confundir? Con distinto número de estrellas, no. Con el mismo, si se parecen de alguna manera: también giradas o
// del revés, como en un espejo.
function seConfunden(una, otra) {
  if (una.length !== otra.length) return false;
  const [fija, suelta] = [una, otra].map(normalizar);
  const girada = (grados, lado) => {
    const [seno, coseno] = [Math.sin((grados * Math.PI) / 180), Math.cos((grados * Math.PI) / 180)];
    return suelta.map(([x, y]) => [lado * x * coseno - y * seno, lado * x * seno + y * coseno]);
  };
  const giros = Array.from({ length: 36 }, (_, i) => i * 10);
  return [1, -1].some((lado) => giros.some((grados) => diferencia(fija, girada(grados, lado)) < SE_CONFUNDEN));
}

// Las dos estrellas más juntas de un grupo, si no llegan a ENTRE_ESTRELLAS. `escala` es cuánto crece el dibujo en la pantalla.
function muyJuntas(estrellas, donde, escala = 1) {
  const parejas = estrellas.flatMap((una, i) => estrellas.slice(i + 1).map((otra, j) => ({ una: i + 1, otra: i + j + 2, hay: Math.hypot(una[0] - otra[0], una[1] - otra[1]) * escala })));
  const { una, otra, hay } = parejas.sort((a, b) => a.hay - b.hay)[0];
  return hay < ENTRE_ESTRELLAS ? [`${donde}: las estrellas ${una} y ${otra} están a ${Math.round(hay)} una de otra, y el mínimo para distinguirlas es ${ENTRE_ESTRELLAS}`] : [];
}

const vistasConEstrellas = (cap) => (cap.vistas ?? []).filter((vista) => vista.estrellas);

// Los grupos «elegir una» cuyas opciones son grupos de estrellas: [{ lugar, grupo, donde está }, …].
const cielosDe = (cap) =>
  cap.lugares.flatMap((lugar) => lugar.zonas.filter((zona) => zona.opciones?.some((opcion) => opcion.estrellas)).map((grupo) => ({ lugar, grupo, donde: `${lugar.clave}, ${grupo.clave}` })));

// Las estrellas: las que enseña un mapa son las de uno solo de los grupos del cielo, y ese es el bueno. Los del cielo se
// distinguen y no se pisan, y cada estrella se ve, en el cielo y en el mapa, separada de las demás: contarlas es la pista. (Un capítulo con dos cielos distintos pediría decir
// qué vista es de cuál: hoy se comparan todos con todas.)
function problemasDeEstrellas(cap) {
  const [cielos, mapas] = [cielosDe(cap), vistasConEstrellas(cap)];
  const opciones = cielos.flatMap(({ grupo, donde }) => grupo.opciones.map((opcion) => ({ ...opcion, donde: `${donde}, ${opcion.clave}` })));
  const malEscritas = [...mapas.map(({ clave, estrellas }) => ({ donde: `vista ${clave}`, estrellas })), ...opciones].filter(({ estrellas }) => !puntosDesde(3)(estrellas));
  if (malEscritas.length > 0) return malEscritas.map(({ donde }) => `${donde}: «estrellas» debe ser una lista de tres puntos o más: [[x, y], …]`);

  const problemas = [];
  if (cielos.length > 0 && mapas.length === 0) problemas.push(`${cielos[0].donde}: ninguna vista enseña las estrellas que hay que buscar`);
  for (const { clave, estrellas } of mapas) {
    const { ancho, alto } = VISTA.dibujo;
    estrellas.forEach(([x, y], n) => {
      if (!dentroDeCaja({ x: 0, y: 0, ancho, alto }, { x, y })) problemas.push(`vista ${clave}, estrella ${n + 1}: queda fuera del dibujo de la vista (${ancho} x ${alto})`);
    });
    problemas.push(...muyJuntas(estrellas, `vista ${clave}`));
    const iguales = opciones.filter((opcion) => mismaFigura(estrellas, opcion.estrellas));
    if (iguales.length === 0) problemas.push(`vista ${clave}: sus ${estrellas.length} estrellas no son las de ningún grupo del cielo`);
    if (iguales.length > 1) problemas.push(`vista ${clave}: sus estrellas son las de ${iguales.length} grupos del cielo (${iguales.map((una) => una.clave).join(', ')}), y deben ser las de uno solo`);
    if (iguales.length === 1 && !iguales[0].buena) problemas.push(`vista ${clave}: sus estrellas son las de «${iguales[0].clave}», que no es la opción buena`);
  }

  const { aPantalla, escala } = encajar(cap.dibujo);
  for (const { lugar, grupo, donde } of cielos) {
    // Lo que se ve encima del cielo. El cuaderno abierto también cuenta: por encima de su hoja se compara con el cielo.
    const papeles = [
      ...loDeEncima(cap, lugar),
      { que: 'la barra de arriba', caja: { x: 0, y: 0, ancho: ANCHO, alto: BARRA.y * 2 } },
      { que: 'la hoja del cuaderno abierto', caja: HOJA.papel },
    ];
    const pantalla = ({ forma }) => {
      const { x, y, ancho, alto } = cajaDe(forma);
      const [desde, hasta] = [aPantalla(x, y), aPantalla(x + ancho, y + alto)];
      return { ...desde, ancho: hasta.x - desde.x, alto: hasta.y - desde.y };
    };
    grupo.opciones.forEach((opcion, i) => {
      opcion.estrellas.forEach(([x, y], n) => {
        const estrella = `${donde}, ${opcion.clave}, estrella ${n + 1}`;
        if (!contiene(opcion.forma, x, y)) problemas.push(`${estrella}: queda fuera de su zona`);
        const papel = papeles.find((uno) => dentroDeCaja(uno.caja, aPantalla(x, y)));
        const gato = lugar.gatos?.find((uno) => contiene(uno.forma, x, y));
        if (papel || gato) problemas.push(`${estrella}: queda tapada por ${papel ? papel.que : `«${gato.clave}»`}, y no se podrían contar`);
      });
      problemas.push(...muyJuntas(opcion.estrellas, `${donde}, ${opcion.clave}`, escala));
      for (const otra of grupo.opciones.slice(0, i)) {
        if (sePisan(pantalla(otra), pantalla(opcion))) problemas.push(`${donde}: «${otra.clave}» y «${opcion.clave}» se pisan`);
        if (seConfunden(otra.estrellas, opcion.estrellas)) problemas.push(`${donde}: «${otra.clave}» y «${opcion.clave}» tienen ${opcion.estrellas.length} estrellas y casi la misma forma: no se distinguen`);
      }
    });
  }
  return problemas;
}

// ---------- El recorrido de todas las partidas posibles ----------

// Dos partidas son el mismo estado si coinciden en todo menos en dos cosas: el orden en que se hicieron las
// acciones, porque ninguna regla lo mira, y las pistas pedidas, porque no cambian lo que se puede hacer. Se parte
// del estado entero, sin nombrar sus campos: si algún día lleva uno nuevo, aquí ya cuenta.
// (JSON.stringify se salta lo que vale `undefined`: así se quitan las pistas.)
const llaveDe = (estado) => JSON.stringify({ ...estado, pistas: undefined, hechas: [...estado.hechas].sort() });

// Todo lo que se puede hacer en un estado: ir por cada salida, tocar cada zona, cada opción y cada interruptor, probar en
// cada candado su respuesta y otra que no es, y con cada objeto que se lleva, abrirlo si es de los que se miran de cerca o,
// si no, usarlo en cada cosa del lugar y también donde no hay nada. (Qué enseñan las ruedas no es parte del estado. Que ninguna otra respuesta abra lo mira problemasDeCandados.)
// Lo que pasa lo dicen las reglas del juego. De un toque sale también su `clave`, el objeto (`usando`, o `abierto` si se mira de
// cerca) y el `resultado`.
// Da por hecho que el dedo llega a todo: que nada esté tapado lo mira el grupo 3.
function pasosDesde(cap, estado) {
  const claves = (usando) => zonasDe(cap, estado, usando).map((zona) => zona.clave);
  const sinObjeto = claves(null);
  const toques = sinObjeto.map((clave) => ({ paso: `toca «${clave}»`, clave, ...tocar(cap, estado, clave) }));
  const candados = toques.filter(({ resultado }) => resultado.tipo === 'candado').flatMap(({ clave, resultado: { accion, candado } }) => {
    const { solucion, dibujos } = candado;
    const mala = [dibujos.find((dibujo) => dibujo !== solucion[0]), ...solucion.slice(1)];
    return [
      { paso: `abre «${accion}»`, clave, ...resolver(cap, estado, accion, solucion) },
      { paso: `prueba otra cosa en «${accion}»`, clave, ...resolver(cap, estado, accion, mala) },
    ];
  });
  return [
    ...lugarDe(cap, estado.lugar).salidas.map(({ hacia }) => ({ paso: `va a «${hacia}»`, estado: irA(cap, estado, hacia) })),
    ...toques,
    ...candados,
    ...llevados(cap, estado).flatMap((objeto) => {
      if (objetoDe(cap, objeto).vista) return [{ paso: `mira «${objeto}» de cerca`, abierto: objeto, ...abrirObjeto(cap, estado, objeto) }];
      return [...new Set([...claves(objeto), ...sinObjeto, null])].map((clave) => ({
        paso: `usa «${objeto}» ${clave ? `en «${clave}»` : 'donde no hay nada'}`, clave, usando: objeto, ...tocar(cap, estado, clave, objeto),
      }));
    }),
  ];
}

// Prueba todo, desde el inicio, y devuelve un nodo por cada estado distinto, del más cercano al más lejano:
//   estado = el de las reglas;            final      = true si con él se termina (de ahí ya no se sigue jugando);
//   viene  = el nodo desde el que se llegó la primera vez, y `paso`, lo que se hizo: sirven para contar el camino;
//   pasos  = lo que se puede hacer en él; anteriores = todos los nodos desde los que se llega a él.
// Si hay más estados que el `tope`, lanza un error: media verificación no puede pasar por una entera.
function recorrer(cap, tope = TOPE_ESTADOS) {
  const nodos = new Map();
  const anotar = (estado, viene, paso) => {
    const llave = llaveDe(estado);
    if (!nodos.has(llave)) {
      if (nodos.size >= tope) throw new Error(`verificación incompleta: hay más de ${tope} estados y no se recorrieron todos. No se sabe si hay atascos.`);
      nodos.set(llave, { estado, final: terminado(cap, estado), viene, paso, pasos: [], anteriores: [] });
    }
    return nodos.get(llave);
  };
  anotar(crearPartida(cap), null, null);
  // Los nodos que se anotan mientras se recorre la lista quedan al final de ella, y también les llega su turno.
  for (const nodo of nodos.values()) {
    if (nodo.final) continue;
    nodo.pasos = pasosDesde(cap, nodo.estado);
    for (const { paso, estado } of nodo.pasos) anotar(estado, nodo, paso).anteriores.push(nodo);
  }
  return [...nodos.values()];
}

// Los nodos desde los que se puede llegar a alguno que cumpla `esDestino`. Se busca hacia atrás, desde el destino. Con
// `sePuede(antes, despues)`, solo por los pasos que cumplan eso.
function lleganA(nodos, esDestino, sePuede = () => true) {
  const llegan = new Set(nodos.filter(esDestino));
  for (const nodo of llegan) nodo.anteriores.filter((anterior) => sePuede(anterior, nodo)).forEach((anterior) => llegan.add(anterior));
  return llegan;
}

// Lo que hay que hacer para llegar a un nodo, desde el inicio. Es uno de los caminos más cortos.
function caminoHasta(nodo) {
  const pasos = [];
  for (let actual = nodo; actual.viene; actual = actual.viene) pasos.unshift(actual.paso);
  return pasos.join(' → ') || 'nada más empezar';
}

// Las acciones que los datos marcan con `opcional: true`: se puede terminar sin ellas a propósito.
const opcionalesDe = (cap) => abribles(cap).flatMap(suyas).filter((accion) => accion.opcional === true).map((accion) => accion.clave);

// Todas las maneras de poner las ruedas de un candado. Se cuentan por posiciones, no por dibujos: si una rueda trajera dos
// veces el mismo dibujo, serían dos maneras.
const combinacionesDe = ({ tapa, dibujos }) => tapa.reduce((lista) => lista.flatMap((una) => dibujos.map((dibujo) => [...una, dibujo])), [[]]);

// Las vistas donde cuelgan los banderines que nombra la tapa de un candado: de ahí sale su clave.
const vistasDeLaClave = (cap, { tapa }) => (cap.vistas ?? []).filter((vista) => vista.banderines?.some((uno) => tapa.includes(uno.forma)));

// Las acciones con las que ella dibuja en el cuaderno lo que se ve en una vista.
const lasQueLaDibujan = (cap, vista) => abribles(cap).filter((cosa) => cosa.vista === vista.clave).flatMap(suyas).filter((accion) => accion.dibuja).map((accion) => accion.clave);

// Lo que hay que saber para hacer una acción está en una vista. Mientras la acción sigue sin hacer, ¿se puede abrir esa vista
// en alguna partida y, si hay una página para ella, llevarla en el cuaderno? Devuelve lo que falla: 'abrir', 'dibujar' o null.
function aDestiempo(cap, nodos, clave, vista) {
  const sinHacerla = nodos.filter((nodo) => !nodo.estado.hechas.includes(clave));
  if (!sinHacerla.some((nodo) => nodo.pasos.some(({ resultado }) => resultado?.vista === vista.clave))) return 'abrir';
  const laDibujan = lasQueLaDibujan(cap, vista);
  return laDibujan.length > 0 && !sinHacerla.some((nodo) => laDibujan.some((accion) => nodo.estado.hechas.includes(accion))) ? 'dibujar' : null;
}

// Los grupos de estrellas: las que hay que buscar se ven, y se pueden copiar en el cuaderno, antes de elegir; y no se puede
// acertar sin haberlas visto. (Con un candado sí se puede: son muchas combinaciones. Aquí se acertaría a la primera.)
function problemasDelCielo(cap, nodos) {
  const mapas = vistasConEstrellas(cap);
  return cielosDe(cap).flatMap(({ grupo: { alAcertar: { clave } }, donde }) =>
    mapas.flatMap((vista) => {
      const falla = aDestiempo(cap, nodos, clave, vista);
      if (falla === 'abrir') return [`${donde}: las estrellas que hay que buscar están en la vista «${vista.clave}», que no se puede abrir antes de elegir`];
      if (falla === 'dibujar') return [`${donde}: las estrellas de la vista «${vista.clave}» no se pueden dibujar en el cuaderno antes de elegir: habría que memorizarlas`];
      const vistas = lasQueLaDibujan(cap, vista);
      const aCiegas = nodos.find((nodo) => !nodo.estado.hechas.some((accion) => vistas.includes(accion)) && nodo.pasos.some(({ resultado }) => resultado?.accion === clave));
      return vistas.length > 0 && aCiegas ? [`${donde}: «${clave}» se puede hacer sin haber visto las estrellas de la vista «${vista.clave}» («${vistas.join('» o «')}»). Camino: ${caminoHasta(aCiegas)}`] : [];
    })
  );
}

// Los candados. Solo una combinación los abre, y las demás no cambian nada: se prueban todas, con las reglas del juego, en
// el primer estado en que se puede tocar cada uno. (Si no se puede nunca, ya lo dice problemasDelRecorrido.) Y la clave se
// tiene que poder ver, y llevar en el cuaderno si hay una página para ella, sin haberlo abierto todavía.
function problemasDeCandados(cap, nodos) {
  return candadosDe(cap).flatMap(({ clave, candado, donde }) => {
    const estado = nodos.find((nodo) => nodo.pasos.some(({ resultado }) => resultado?.tipo === 'candado' && resultado.accion === clave))?.estado;
    if (!estado) return [];
    const intentos = combinacionesDe(candado).map((una) => resolver(cap, estado, clave, una));
    const abren = intentos.filter(({ resultado }) => resultado.tipo === 'acierto');
    const cambian = intentos.filter((intento) => !abren.includes(intento) && intento.estado !== estado);
    const problemas = [];
    if (abren.length !== 1) problemas.push(`${donde}: el candado se abre con ${abren.length} combinaciones de ${intentos.length}, y debe abrirse con una sola`);
    if (cambian.length > 0) problemas.push(`${donde}: hay ${cambian.length} respuestas malas que cambian la partida`);

    for (const vista of vistasDeLaClave(cap, candado)) {
      const falla = aDestiempo(cap, nodos, clave, vista);
      if (falla === 'abrir') problemas.push(`${donde}: su clave está en la vista «${vista.clave}», que no se puede abrir antes que el candado: habría que acertar probando`);
      if (falla === 'dibujar') problemas.push(`${donde}: su clave se ve antes de abrirlo, pero no se puede dibujar en el cuaderno hasta después: habría que memorizarla`);
    }
    return problemas;
  });
}

// Los acertijos de los que se puede pedir una pista. Mientras no se termine siempre hay alguno; todos se ofrecen en alguna
// partida; y el que se ofrece se puede intentar de verdad: se llega a hacer su acción sin resolver antes otro acertijo. Si no,
// la pista hablaría de algo que quien juega todavía no puede ni ver. (Recoger algo o mirar una cosa sí puede ir antes.) Y al
// revés: el que ya se puede resolver se ofrece; si no, quien se atascara ahí no tendría a quién preguntar. Los estados desde los
// que no se llega al final no se miran: de esos ya avisa problemasDelRecorrido.
function problemasDeAcertijos(cap, nodos) {
  const conFinal = lleganA(nodos, (nodo) => nodo.final);
  const jugables = nodos.filter((nodo) => !nodo.final && conFinal.has(nodo));
  const abiertos = new Map(jugables.map((nodo) => [nodo, acertijosAbiertos(cap, nodo.estado).map((acertijo) => acertijo.clave)]));
  const problemas = [];
  const sinNinguno = jugables.find((nodo) => abiertos.get(nodo).length === 0);
  if (sinNinguno) problemas.push(`no hay ningún acertijo del que pedir una pista en «${sinNinguno.estado.lugar}», ${deQueHora(sinNinguno.estado)}, y todavía no se ha terminado. Camino: ${caminoHasta(sinNinguno)}`);

  // Cuántos acertijos van resueltos. Un paso que no cambia esta cuenta no resuelve ninguno.
  const resueltos = ({ estado }) => cap.acertijos.filter(({ seResuelveCon }) => estado.hechas.includes(seResuelveCon)).length;
  for (const { clave, seResuelveCon } of cap.acertijos) {
    const conEl = jugables.filter((nodo) => abiertos.get(nodo).includes(clave));
    if (conEl.length === 0) {
      problemas.push(`el acertijo «${clave}» no se ofrece en ninguna partida: nunca se cumple su «requiere» mientras sigue sin resolver`);
      continue;
    }
    const seHaceAqui = (nodo) => nodo.pasos.some(({ estado }) => estado.hechas.includes(seResuelveCon)) && !nodo.estado.hechas.includes(seResuelveCon);
    const seLlega = lleganA(nodos, seHaceAqui, (antes, despues) => resueltos(antes) === resueltos(despues));
    const aDestiempo = conEl.find((nodo) => !seLlega.has(nodo));
    if (aDestiempo) problemas.push(`el acertijo «${clave}» se ofrece cuando no se puede intentar: desde ahí no se llega a «${seResuelveCon}» sin resolver antes otro. Camino: ${caminoHasta(aDestiempo)}`);
    const tarde = jugables.find((nodo) => seHaceAqui(nodo) && !abiertos.get(nodo).includes(clave));
    if (tarde) problemas.push(`el acertijo «${clave}» se ofrece tarde: ya se puede hacer «${seResuelveCon}», que lo resuelve, y todavía no se puede pedir una pista. Camino: ${caminoHasta(tarde)}`);
  }
  return problemas;
}

const deQueHora = ({ momento }) => (momento === 'dia' ? 'de día' : 'de noche');

// Lo que está mal en las partidas posibles de un capítulo. `nodos` es lo que devuelve recorrer().
function problemasDelRecorrido(cap, nodos) {
  const problemas = [];

  // Sin atascos: desde cada estado se llega al final. De cada atasco se cuenta solo cómo se entra en él.
  const conFinal = lleganA(nodos, (nodo) => nodo.final);
  const entradas = nodos.filter((nodo) => !conFinal.has(nodo) && (!nodo.viene || conFinal.has(nodo.viene)));
  for (const nodo of entradas.slice(0, MAX_CAMINOS)) {
    const faltan = metas(cap, nodo.estado).filter((meta) => !meta.lista).map((meta) => meta.clave);
    problemas.push(`atasco en «${nodo.estado.lugar}», ${deQueHora(nodo.estado)}: ya no se llega al final (falta: ${faltan.join(', ')}). Camino: ${caminoHasta(nodo)}`);
  }
  if (entradas.length > MAX_CAMINOS) problemas.push(`… y ${entradas.length - MAX_CAMINOS} atascos más`);

  // Todos los lugares se pisan, y de todos se puede volver a donde se empezó.
  const conVuelta = lleganA(nodos, (nodo) => nodo.estado.lugar === cap.empieza);
  for (const { clave } of cap.lugares) {
    const suyos = nodos.filter((nodo) => nodo.estado.lugar === clave);
    if (suyos.length === 0) problemas.push(`a «${clave}» no se puede llegar`);
    const sinVuelta = suyos.find((nodo) => !nodo.final && !conVuelta.has(nodo));
    if (sinVuelta) problemas.push(`de «${clave}» no se puede volver a «${cap.empieza}». Camino: ${caminoHasta(sinVuelta)}`);
  }

  // Toda acción se puede hacer en alguna partida y hace falta: no hay ningún final al que se llegue sin ella, salvo
  // que esté marcada como opcional. No basta con mirar las de las metas: terminar es tenerlas hechas, así que esas
  // hacen falta siempre. El error que se busca es que una meta no pida lo que tenía que ir antes. Y al revés: la marca
  // en una que sí hace falta sobra, y callaría ese mismo error el día que cambie una meta.
  const opcionales = opcionalesDe(cap);
  const finales = nodos.filter((nodo) => nodo.final);
  for (const accion of accionesDe(cap)) {
    if (!nodos.some((nodo) => nodo.estado.hechas.includes(accion))) {
      problemas.push(`la acción «${accion}» no se puede hacer en ninguna partida`);
      continue;
    }
    const sinElla = finales.find((nodo) => !nodo.estado.hechas.includes(accion));
    if (sinElla && !opcionales.includes(accion)) problemas.push(`la acción «${accion}» no hace falta: se puede terminar sin ella. Camino: ${caminoHasta(sinElla)}`);
    if (finales.length > 0 && !sinElla && opcionales.includes(accion)) problemas.push(`la acción «${accion}» está marcada como opcional, pero no hay final sin ella`);
  }

  // Todo objeto se llega a llevar en alguna partida, y ninguno se queda en la bandeja para siempre: desde cualquier
  // estado en que se lleva se llega a otro en que ya no. Terminar con él está bien si aún se podía usar.
  const encima = new Map(nodos.map((nodo) => [nodo, llevados(cap, nodo.estado)])); // qué se lleva en cada estado
  for (const { clave } of cap.objetos ?? []) {
    const conEl = nodos.filter((nodo) => encima.get(nodo).includes(clave));
    if (conEl.length === 0) problemas.push(`el objeto «${clave}» no se lleva en ninguna partida: no se puede conseguir, o se consigue cuando ya no sirve`);
    if (objetoDe(cap, clave).seQueda) continue; // ese se queda a propósito
    const loSuelta = lleganA(nodos, (nodo) => !encima.get(nodo).includes(clave));
    const atrapado = conEl.find((nodo) => !nodo.final && !loSuelta.has(nodo));
    if (!atrapado) continue;
    const faltan = accionesDeObjeto(cap, clave).piden.filter((accion) => !atrapado.estado.hechas.includes(accion));
    problemas.push(`el objeto «${clave}» se queda en la bandeja para siempre: desde aquí ya no se pueden hacer todas las acciones que lo piden y faltan (${faltan.join(', ')}). Camino: ${caminoHasta(atrapado)}`);
  }
  // Y nunca se llevan más de los que caben.
  const lleno = nodos.find((nodo) => encima.get(nodo).length > CABEN);
  if (lleno) problemas.push(`se pueden llevar ${encima.get(lleno).length} objetos a la vez (${encima.get(lleno).join(', ')}), y en la bandeja caben ${CABEN}. Camino: ${caminoHasta(lleno)}`);

  // Al tocar algo que habla, siempre queda alguna línea que decir. De cada zona, y de cada objeto que se abre, se avisa una
  // sola vez; de un objeto que no sirve ahí, una por lugar.
  const mudas = new Set();
  for (const nodo of nodos) {
    for (const { clave, usando, abierto, resultado } of nodo.pasos) {
      const zona = resultado?.tipo === 'no-sirve' ? `objeto ${usando}, siNoSirve en «${nodo.estado.lugar}»` : abierto ? `objeto ${abierto}` : `${nodo.estado.lugar}, ${clave}`;
      if (resultado?.dice?.length !== 0 || mudas.has(zona)) continue;
      mudas.add(zona);
      problemas.push(`${zona}: al tocarla ${deQueHora(nodo.estado)} no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: ${caminoHasta(nodo)}`);
    }
  }
  return problemas;
}

// Lo que está en los datos y no sale nunca: una zona, una línea de texto o una pieza de un boceto cuya condición
// no se cumple en ninguna partida. No rompe nada, pero alguien lo escribió para que se viera.
function loQueNuncaSale(cap, bocetos, nodos) {
  const problemas = [];
  // Las líneas que se dicen en algún toque. Las reglas devuelven las mismas de los datos, no una copia.
  const dichas = new Set(nodos.flatMap((nodo) => nodo.pasos).flatMap(({ resultado }) => resultado?.dice ?? []));
  const revisarLineas = ([donde, lineas]) =>
    lineas.forEach((linea, i) => {
      if (!dichas.has(linea)) problemas.push(`${donde}: la línea ${i + 1} no se dice en ninguna partida`);
    });
  for (const lugar of cap.lugares) {
    // Con el capítulo terminado ya no se toca nada: esos estados no cuentan para las zonas.
    const aqui = nodos.filter((nodo) => !nodo.final && nodo.estado.lugar === lugar.clave);
    if (aqui.length === 0) continue; // si no se puede llegar, ya lo dice problemasDelRecorrido
    for (const zona of tocablesDe(lugar)) {
      if (!aqui.some(({ estado }) => [null, ...llevados(cap, estado)].some((usando) => seCumple(cap, estado, zona.requiere, usando)))) {
        problemas.push(`${lugar.clave}, ${zona.clave}: no existe en ninguna partida, porque nunca se cumple su «requiere»`);
        continue;
      }
      dialogosDeZona(lugar, zona).forEach(revisarLineas);
    }
  }
  // Lo que se dice al usar un objeto donde no sirve, o al abrirlo. Si no se lleva nunca, ya lo dice problemasDelRecorrido.
  const seLlevan = new Set(nodos.flatMap(({ estado }) => llevados(cap, estado)));
  dialogosDeObjetos({ objetos: cap.objetos?.filter(({ clave }) => seLlevan.has(clave)) }).forEach(revisarLineas);
  // Una pieza sí se ve con el capítulo terminado. La del fondo de un lugar, en él; las demás (la de un icono, una vista o
  // una página), en todos. Y la de una vista que solo sale en el final, en el lugar y a la hora de sus pasos.
  const finales = nodos.filter((nodo) => nodo.final);
  const enElFinal = (cap.final ?? []).flatMap(({ vista }, i) => finales.map(({ estado }) => ({ vista, estado: irAlPaso(cap, estado, i) })));
  for (const [donde, { requiere }, boceto] of piezasDe(bocetos)) {
    if (!requiere) continue;
    const deUnLugar = cap.lugares.some(({ fondo }) => fondo === boceto);
    const vistas = (cap.vistas ?? []).filter(({ fondo }) => fondo === boceto).map(({ clave }) => clave);
    const soloAlFinal = vistas.length > 0 && !abribles(cap).some((cosa) => vistas.includes(cosa.vista));
    const seVe = soloAlFinal ? enElFinal.filter(({ vista }) => vistas.includes(vista)) : [...nodos, ...enElFinal].filter(({ estado }) => !deUnLugar || lugarDe(cap, estado.lugar).fondo === boceto);
    if (seVe.length > 0 && !seVe.some(({ estado }) => seCumple(cap, estado, requiere))) {
      problemas.push(`${donde}: no se pinta en ninguna partida, porque nunca se cumple su «requiere»`);
    }
  }
  return problemas;
}

// ---------- 1 a 3. Los datos de cada capítulo ----------

// Los demás grupos cuentan con que los campos estén en su sitio. Si no lo están, se saltan: así el aviso
// que importa no se pierde entre errores que solo son su consecuencia.
let camposBien = true;
let datosBien = true; // que además toda clave nombrada exista: lo necesita el recorrido
function grupoConCampos(titulo, comprobar) {
  if (camposBien) grupo(titulo, comprobar);
  else console.log(`--   ${titulo}: no se revisa hasta corregir los campos`);
}

for (const { cap, bocetos } of CAPITULOS) {
  grupo(`1. Datos de «${cap.clave}»`, () => {
    let problemas = problemasDeCampos(cap, bocetos);
    if (problemas.length > 0) camposBien = false;
    else problemas = problemasDeDatos(cap, bocetos);
    if (problemas.length > 0) datosBien = false;
    sinProblemas(problemas, `Hay datos por corregir en ${cap.clave}:`);
  });
  grupoConCampos(`2. Textos de «${cap.clave}»`, () => sinProblemas([...problemasDeTextos(cap), ...problemasDeLaHoja(cap)], `Hay textos por corregir en ${cap.clave}:`));
  grupoConCampos(`3. Zonas de «${cap.clave}»`, () => sinProblemas(problemasDeZonas(cap), `Hay zonas por corregir en ${cap.clave}:`));
  grupoConCampos(`3b. Las estrellas de «${cap.clave}»`, () => sinProblemas(problemasDeEstrellas(cap), `Hay estrellas por corregir en ${cap.clave}:`));
}
grupoConCampos('3c. Las imágenes de los acertijos se usan todas', () => sinProblemas(imagenesQueSobran(CAPITULOS, DECLARADAS), 'Hay imágenes de más, o mal declaradas:'));

// ---------- 4. Las cuerdas de la amarra ----------

// Las cuerdas se pintan con código, por encima de las imágenes que lleve el muelle. Si algún día vinieran pintadas en una
// ilustración, esto fallaría a propósito: que la del barco llegue al poste bueno habría que mirarlo jugando.
if (BOCETOS_1['capitulo-1-muelle']) grupoConCampos('4. Las cuerdas de la amarra', () => {
  const { piezas, cuerdas = [], cruces = [] } = BOCETOS_1['capitulo-1-muelle'];
  const { opciones } = lugarDe(CAPITULO_1, 'muelle').zonas.find((zona) => zona.clave === 'postes');

  // Cada cuerda termina dentro del poste que dice, y a cada poste llega una.
  for (const { clave, hasta, puntos } of cuerdas) {
    const poste = opciones.find((opcion) => opcion.clave === hasta);
    assert.ok(poste, `la cuerda «${clave}» termina en «${hasta}», que no es un poste`);
    assert.ok(contiene(poste.forma, ...puntos.at(-1)), `la cuerda «${clave}» no llega hasta «${hasta}»`);
  }
  assert.deepEqual(cuerdas.map((cuerda) => cuerda.hasta).sort(), opciones.map((opcion) => opcion.clave).sort(), 'a cada poste llega una cuerda');
  // La del barco sale de verdad de su argolla y llega al poste bueno.
  const delBarco = cuerdas.find((cuerda) => cuerda.clave === 'barco');
  const argolla = piezas.find((pieza) => pieza.clave === 'argolla');
  assert.ok(argolla, 'falta la pieza con `clave: \'argolla\'`: es de donde sale la cuerda del barco');
  assert.ok(contiene(formaDe(argolla), ...delBarco.puntos[0]), `la cuerda «barco» empieza en [${delBarco.puntos[0]}], fuera de la argolla del barco`);
  assert.equal(delBarco.hasta, opciones.find((opcion) => opcion.buena).clave, 'la cuerda del barco debe llegar al poste bueno');

  // Los cruces que de verdad hay en el dibujo son los que dicen los datos.
  const pareja = (claves) => [...claves].sort().join(' y ');
  const hay = crucesDe(cuerdas);
  assert.ok(hay.length <= MAX_CRUCES, `las cuerdas se cruzan ${hay.length} veces, y el máximo es ${MAX_CRUCES}`);
  assert.deepEqual(hay.map((cruce) => pareja(cruce.entre)).sort(), cruces.map((cruce) => pareja([cruce.encima, cruce.debajo])).sort(), 'los cruces dibujados no son los que dice `cruces`');

  // La última pista de la amarra cuenta con palabras los dos cruces de la cuerda del barco: por encima de cuál pasa y por debajo
  // de cuál. Aquí están esas palabras: quien escriba la frase de otra manera las cambia también aquí.
  const [DE_LA, OF_THE] = [{ cesta: 'de la de la cesta', boya: 'de la de la boya' }, { cesta: "the basket's", boya: "the buoy's" }];
  const cruzaElBarco = cruces.filter((cruce) => [cruce.encima, cruce.debajo].includes('barco'));
  const { es, en } = CAPITULO_1.acertijos.find((acertijo) => acertijo.clave === 'amarra').pistas.at(-1);
  assert.equal(cruzaElBarco.length, 2, `la cuerda del barco se cruza ${cruzaElBarco.length} veces, y la última pista de la amarra cuenta dos`);
  for (const { encima, debajo } of cruzaElBarco) {
    const frases = encima === 'barco' ? [`por encima ${DE_LA[debajo]}`, `over ${OF_THE[debajo]}`] : [`por debajo ${DE_LA[encima]}`, `under ${OF_THE[encima]}`];
    [es, en].forEach((pista, i) => assert.ok(pista.includes(frases[i]), `la cuerda «${encima}» pasa por encima de «${debajo}», y la última pista de la amarra no dice «${frases[i]}»: «${pista}»`));
  }
});

grupo('4b. Un cruce no se cuenta dos veces', () => {
  // Estas dos cuerdas se cruzan justo en un punto que comparten: por el redondeo, la cuenta lo encontraba dos veces.
  const cruces = crucesDe([
    { clave: 'una', puntos: [[138, 222], [136, 262], [170, 292], [265, 330], [352, 362]] },
    { clave: 'otra', puntos: [[270, 262], [248, 282], [170, 292], [118, 328], [106, 366]] },
  ]);
  assert.equal(cruces.length, 1, `se cruzan una vez y salen ${cruces.length} cruces`);
  assert.deepEqual(cruces[0].entre, ['una', 'otra']);
  assert.ok(Math.hypot(cruces[0].x - 170, cruces[0].y - 292) < 1, 'el cruce está en el punto que comparten');
});

// Los banderines pintados en un boceto, en orden: [{ forma, dibujo, pieza }, …]. `dibujo` es lo que de verdad lleva pintado
// dentro (null si va liso). Lo dice la `clave` de cada pieza: «banderin-…» la tela y, detrás de ella, «dentro-…» su dibujo.
function banderinesPintados({ piezas }) {
  const lista = [];
  for (const pieza of piezas) {
    const [, que, nombre] = pieza.clave?.match(/^(banderin|dentro)-(.+)$/) ?? [];
    if (que === 'banderin') lista.push({ forma: nombre, dibujo: null, pieza });
    if (que === 'dentro' && lista.length > 0) lista.at(-1).dibujo = nombre;
  }
  return lista;
}

// Lo que no cuadra entre los banderines que pinta un boceto y los que `deberia` pintar ([{ forma, dibujo }, …]; sin
// `dibujo`, liso). Si el boceto no está, no se mira: que falta ya lo dice el grupo 1. El caso que se busca: llega la imagen de
// un solo dibujo, se pone en la rueda y se borran sus formas, que la rueda ya no usa, y los banderines pintados con código se
// quedan en blanco: sin ellos no se puede saber la clave.
function banderinesMalPintados(bocetos, boceto, deberia) {
  if (!bocetos[boceto]) return [];
  const pintados = banderinesPintados(bocetos[boceto]);
  const [hay, debia] = [pintados, deberia].map((lista) => lista.map((uno) => uno.forma).join(', '));
  if (hay !== debia) return [`boceto ${boceto}: los banderines pintados son «${hay}», y los de los datos, «${debia}»`];
  return deberia
    .map(({ forma, dibujo = null }, i) => ({ forma, debe: dibujo, tiene: pintados[i].dibujo }))
    .filter(({ debe, tiene }) => debe !== tiene)
    .map(({ forma, debe, tiene }) => `boceto ${boceto}: el banderín «${forma}» lleva pintado «${tiene ?? 'nada'}», y debía llevar «${debe ?? 'nada'}»`);
}

grupoConCampos('4c. Los banderines pintados son los de los datos', () => {
  // En el muelle, de cerca y en el cuaderno están los cuatro, cada uno con su dibujo; en la tapa del baúl, solo las formas,
  // cada una encima de su rueda y sin llegar a donde empieza el candado.
  const { banderines } = vistaDe(CAPITULO_1, 'banderines');
  const candados = candadosDe(CAPITULO_1).map(({ candado }) => candado);
  sinProblemas([
    ...['capitulo-1-muelle', 'vista-banderines', 'cuaderno-banderines'].flatMap((boceto) => banderinesMalPintados(BOCETOS_1, boceto, banderines)),
    ...candados.flatMap(({ fondo, tapa }) => banderinesMalPintados(BOCETOS_1, fondo, tapa.map((forma) => ({ forma })))),
  ], 'Hay banderines mal pintados:');
  for (const { fondo, tapa } of candados) {
    if (!BOCETOS_1[fondo]) continue;
    banderinesPintados(BOCETOS_1[fondo]).map(({ pieza }) => cajaDe(formaDe(pieza))).forEach((caja, i) => {
      assert.ok(Math.abs(caja.cx - puntoDeRueda(i, tapa.length).x) < 1, `el banderín ${i + 1} de la tapa no está encima de su rueda`);
      assert.ok(caja.y + caja.alto < RUEDA.tapa, `el banderín ${i + 1} se sale de la tapa`);
    });
  }
});

// Los contornos de las estrellas de un boceto: los de sus piezas con `clave: 'estrella'` (si es una imagen, el de su caja).
const contornosDeEstrellas = ({ piezas }) => piezas.filter((pieza) => pieza.clave === 'estrella').map((pieza) => formaDe(pieza).puntos);

// Dónde está pintada cada estrella de un boceto: el centro de su contorno.
const estrellasPintadas = (boceto) => contornosDeEstrellas(boceto).map((puntos) => [0, 1].map((eje) => puntos.reduce((suma, punto) => suma + punto[eje], 0) / puntos.length));

// Las estrellas de los datos que un boceto no pinta en su sitio, o que pinta de más. Si el boceto no está, no se mira: que
// falta ya lo dice el grupo 1.
function estrellasMalPintadas(bocetos, boceto, deberia) {
  if (!bocetos[boceto]) return [];
  const pintadas = estrellasPintadas(bocetos[boceto]);
  const juntas = (una, otra) => Math.hypot(una[0] - otra[0], una[1] - otra[1]) < 1;
  if (pintadas.length !== deberia.length) return [`boceto ${boceto}: tiene pintadas ${pintadas.length} estrellas, y en los datos hay ${deberia.length}`];
  return deberia.filter((una) => !pintadas.some((otra) => juntas(una, otra))).map((una) => `boceto ${boceto}: no hay ninguna estrella pintada en [${una.map(Math.round)}], donde dicen los datos`);
}

// Las estrellas pintadas en un boceto que no caben enteras, o que se pisan. El boceto mide { ancho, alto }; si en él hay
// pintado un papel (una pieza con `clave: 'papel'`), tienen que caber en el papel.
function estrellasMalPuestas(bocetos, boceto, { ancho, alto }) {
  if (!bocetos[boceto]) return [];
  const papel = bocetos[boceto].piezas.find((pieza) => pieza.clave === 'papel');
  const hueco = papel ? cajaDe(formaDe(papel)) : { x: 0, y: 0, ancho, alto };
  const contornos = contornosDeEstrellas(bocetos[boceto]);
  const estrellas = estrellasPintadas(bocetos[boceto]).map(([x, y], i) => ({ x, y, radio: Math.max(...contornos[i].map((punto) => Math.hypot(punto[0] - x, punto[1] - y))) }));
  const sitio = ({ x, y }) => `[${Math.round(x)},${Math.round(y)}]`;
  const cabe = ({ x, y, radio }) => dentroDeCaja(hueco, { x: x - radio, y: y - radio }) && dentroDeCaja(hueco, { x: x + radio, y: y + radio });
  return [
    ...estrellas.filter((una) => !cabe(una)).map((una) => `boceto ${boceto}: la estrella pintada en ${sitio(una)} no cabe entera en ${papel ? 'el papel' : `su dibujo (${ancho} x ${alto})`}`),
    ...estrellas.flatMap((una, i) =>
      estrellas.slice(i + 1).filter((otra) => Math.hypot(una.x - otra.x, una.y - otra.y) < una.radio + otra.radio).map((otra) => `boceto ${boceto}: las estrellas pintadas en ${sitio(una)} y ${sitio(otra)} se pisan`)
    ),
  ];
}

grupoConCampos('4d. Las estrellas pintadas son las de los datos, y caben', () => {
  // En el cielo de la cubierta y en el mapa, cada una en su sitio; en el cuaderno, la misma figura que en el mapa. En los tres,
  // enteras y sin pisarse.
  const { fondo, estrellas } = vistaDe(CAPITULO_1, 'mapa');
  const [{ lugar, grupo: { opciones } }] = cielosDe(CAPITULO_1);
  const { dibujo } = CAPITULO_1.cuaderno.find((pagina) => pagina.clave === 'estrellas');
  sinProblemas([
    ...estrellasMalPintadas(BOCETOS_1, lugar.fondo, opciones.flatMap((opcion) => opcion.estrellas)),
    ...estrellasMalPintadas(BOCETOS_1, fondo, estrellas),
    ...estrellasMalPuestas(BOCETOS_1, lugar.fondo, CAPITULO_1.dibujo),
    ...estrellasMalPuestas(BOCETOS_1, fondo, VISTA.dibujo),
    ...estrellasMalPuestas(BOCETOS_1, dibujo, HOJA.dibujo),
  ], 'Hay estrellas mal pintadas:');
  if (BOCETOS_1[dibujo]) assert.ok(mismaFigura(estrellasPintadas(BOCETOS_1[dibujo]), estrellas), 'las estrellas del cuaderno no son las del mapa');
  // Y en el final, las que se ven desde el timón son esas mismas.
  const { fondo: elTimon } = vistaDe(CAPITULO_1, 'timon');
  sinProblemas(estrellasMalPuestas(BOCETOS_1, elTimon, VISTA.dibujo), 'Hay estrellas mal pintadas:');
  assert.ok(mismaFigura(estrellasPintadas(BOCETOS_1[elTimon]), estrellas), 'las estrellas que se ven desde el timón no son las del mapa');
  // De día no se ve ninguna, y de noche las del cielo van por encima del velo.
  const piezas = (boceto) => BOCETOS_1[boceto]?.piezas.filter((pieza) => pieza.clave === 'estrella') ?? [];
  assert.ok([...piezas(lugar.fondo), ...piezas(fondo)].every(({ requiere }) => requiere?.momento === 'noche'), 'hay estrellas que se ven de día');
  assert.ok(piezas(lugar.fondo).every(({ brilla }) => brilla), 'hay estrellas del cielo que se quedan detrás del velo');
});

// ---------- 5. Reglas ----------

grupoConCampos('5. Reglas', () => {
  // Con todo congelado, una regla que cambie lo que recibe no pasa de aquí.
  const cap = congelar(CAPITULO_1);
  const nueva = congelar(crearPartida(cap));
  assert.deepEqual(nueva, { lugar: 'cubierta', momento: 'dia', hechas: [], pistas: {}, entradaContada: false });
  const inicio = congelar({ ...nueva, lugar: 'muelle' }); // donde está la amarra, que no depende de nada
  assert.deepEqual(metas(cap, inicio), [
    { clave: 'amarra', icono: 'meta-amarra', lista: false },
    { clave: 'vela', icono: 'meta-vela', lista: false },
    { clave: 'rumbo', icono: 'meta-rumbo', lista: false },
  ]);
  assert.equal(terminado(cap, inicio), false);

  // Dónde cae un toque.
  assert.equal(zonaEn(cap, inicio, 100, 515).clave, 'poste-1');
  assert.equal(zonaEn(cap, inicio, 440, 515).clave, 'poste-3');
  assert.equal(zonaEn(cap, inicio, 185, 620), null, 'entre las tablas no hay nada');

  // Equivocarse responde y no cambia nada.
  for (const clave of ['poste-1', 'poste-2']) {
    const { estado, resultado } = tocar(cap, inicio, clave);
    assert.equal(estado, inicio, `equivocarse con ${clave} no debe cambiar el estado`);
    assert.equal(resultado.tipo, 'error');
    assert.ok(resultado.dice.length > 0);
  }

  // Acertar deja hecha la acción y cumple la meta, sin tocar el estado de antes.
  const acierto = tocar(cap, inicio, 'poste-3');
  congelar(acierto.estado);
  assert.deepEqual([acierto.resultado.tipo, acierto.resultado.accion], ['acierto', 'soltar-amarra']);
  assert.deepEqual(acierto.estado, { ...inicio, hechas: ['soltar-amarra'] });
  assert.deepEqual(inicio.hechas, []);
  assert.deepEqual(metas(cap, acierto.estado).map((meta) => meta.lista), [true, false, false], 'solo la amarra queda lista');
  assert.equal(terminado(cap, acierto.estado), false, 'faltan la vela y el rumbo');

  // Después de acertar, los postes ya no hacen nada: la acción no se repite.
  for (const clave of ['poste-1', 'poste-3']) {
    assert.deepEqual(tocar(cap, acierto.estado, clave), { estado: acierto.estado, resultado: { tipo: 'nada' } });
  }

  // Ir a otro lugar, y no poder ir a donde no hay salida.
  const cubierta = congelar(irA(cap, inicio, 'cubierta'));
  assert.deepEqual(cubierta, { ...inicio, lugar: 'cubierta' });
  assert.equal(irA(cap, cubierta, 'muelle').lugar, 'muelle');
  assert.equal(irA(cap, inicio, 'muelle'), inicio);
  assert.equal(irA(cap, inicio, 'lugar-que-no-existe'), inicio);

  // Lo que solo se mira, y tocar algo que no está en este lugar.
  assert.equal(tocar(cap, cubierta, 'vela').resultado.tipo, 'mirar');
  assert.equal(tocar(cap, cubierta, 'poste-3').resultado.tipo, 'nada', 'el poste está en el muelle, no en la cubierta');
  assert.equal(tocar(cap, inicio, 'zona-que-no-existe').resultado.tipo, 'nada');

  // Las condiciones: cada campo por separado y varios a la vez.
  const { estado: hecho } = acierto;
  assert.equal(seCumple(cap, inicio, undefined), true);
  assert.equal(seCumple(cap, inicio, {}), true);
  assert.equal(seCumple(cap, inicio, { lugar: 'muelle' }), true);
  assert.equal(seCumple(cap, inicio, { lugar: 'cubierta' }), false);
  assert.equal(seCumple(cap, inicio, { momento: 'noche' }), false);
  assert.equal(seCumple(cap, inicio, { hecho: ['soltar-amarra'] }), false);
  assert.equal(seCumple(cap, hecho, { hecho: ['soltar-amarra'] }), true);
  assert.equal(seCumple(cap, inicio, { sinHacer: ['soltar-amarra'] }), true);
  assert.equal(seCumple(cap, hecho, { sinHacer: ['soltar-amarra'] }), false);
  assert.equal(seCumple(cap, hecho, { momento: 'dia', lugar: 'cubierta' }), false, 'tienen que cumplirse todos');

  // La hamaca: cambia la hora las veces que se quiera y no deja nada hecho.
  const camarote = congelar(irA(cap, cubierta, 'camarote'));
  assert.equal(camarote.lugar, 'camarote');
  let ahora = camarote;
  for (const momento of ['noche', 'dia', 'noche']) {
    const { estado, resultado } = tocar(cap, ahora, 'hamaca');
    assert.deepEqual(estado, { ...camarote, momento });
    assert.deepEqual([resultado.tipo, resultado.momento], ['momento', momento]);
    // Se dice lo de la hora en que se acostó, no lo de la hora en que despierta.
    assert.deepEqual(resultado.dice.map((linea) => linea.requiere.momento), [ahora.momento]);
    ahora = congelar(estado);
  }
  // Mirar lo mismo cuenta una cosa de día y otra de noche.
  const [deDiaSeVe, deNocheSeVe] = [camarote, ahora].map((estado) => tocar(cap, estado, 'ojo-de-buey').resultado);
  assert.deepEqual([deDiaSeVe.tipo, deDiaSeVe.dice.length, deNocheSeVe.tipo, deNocheSeVe.dice.length], ['mirar', 1, 'mirar', 1]);
  assert.notDeepEqual(deDiaSeVe.dice, deNocheSeVe.dice);
  // La amarra se resuelve igual de noche.
  const muelleDeNoche = congelar({ ...inicio, momento: 'noche' });
  assert.equal(tocar(cap, muelleDeNoche, 'poste-1').resultado.tipo, 'error');
  assert.deepEqual(tocar(cap, muelleDeNoche, 'poste-3'), { estado: { ...muelleDeNoche, hechas: ['soltar-amarra'] }, resultado: acierto.resultado });

  // Lo que los datos de hoy todavía no usan: una zona que solo existe de noche, un grupo con `mirar` y líneas con
  // `requiere` al equivocarse y al acertar.
  const linea = [{ es: 'x', en: 'x' }];
  const forma = { elipse: [100, 100, 50, 50] };
  const soloDeNoche = { es: 'n', en: 'n', requiere: { momento: 'noche' } };
  const [antesDeHacerla, yaHecha] = [{ es: 'a', en: 'a', requiere: { sinHacer: ['x'] } }, { es: 'h', en: 'h', requiere: { hecho: ['x'] } }];
  const deMentira = congelar({
    empieza: 'a',
    metas: [],
    lugares: [{
      clave: 'a', salidas: [],
      zonas: [
        { clave: 'luna', forma, mirar: linea, requiere: { momento: 'noche' } },
        {
          clave: 'g', elegir: true, alAcertar: { clave: 'x', dice: [antesDeHacerla, yaHecha] }, mirar: linea,
          opciones: [{ clave: 'g-1', forma, buena: true }, { clave: 'g-2', forma: { elipse: [300, 100, 50, 50] }, responde: [...linea, soloDeNoche] }],
        },
      ],
    }],
  });
  const deDia = crearPartida(deMentira);
  assert.equal(zonaEn(deMentira, deDia, 100, 100).clave, 'g-1');
  assert.equal(zonaEn(deMentira, { ...deDia, momento: 'noche' }, 100, 100).clave, 'luna');
  assert.equal(tocar(deMentira, deDia, 'luna').resultado.tipo, 'nada', 'de día la luna no existe');
  assert.deepEqual(tocar(deMentira, tocar(deMentira, deDia, 'g-1').estado, 'g-1').resultado, { tipo: 'mirar', dice: linea });
  assert.deepEqual(tocar(deMentira, deDia, 'g-2').resultado.dice, linea, 'al equivocarse de día no se dice lo de la noche');
  assert.deepEqual(tocar(deMentira, { ...deDia, momento: 'noche' }, 'g-2').resultado.dice, [...linea, soloDeNoche]);
  assert.deepEqual(tocar(deMentira, deDia, 'g-1').resultado.dice, [antesDeHacerla], 'lo que se dice al acertar todavía no cuenta esa acción como hecha');
});

grupoConCampos('5b. Los objetos: recoger, llevar y usar', () => {
  const cap = congelar(CAPITULO_1);
  const inicio = congelar(crearPartida(cap));
  const en = (lugar, momento, ...hechas) => congelar({ ...inicio, lugar, momento, hechas });
  const quienHabla = (resultado) => resultado.dice.map((linea) => linea.quien ?? 'nadie');

  // Recoger: la acción queda hecha, el espejo pasa a la bandeja y ya no se puede volver a tocar en la mesa.
  const camarote = en('camarote', 'dia');
  assert.deepEqual(llevados(cap, camarote), []);
  const recoger = tocar(cap, camarote, 'espejo');
  assert.deepEqual([recoger.resultado.tipo, recoger.resultado.accion], ['accion', 'recoger-espejo']);
  assert.deepEqual(recoger.estado, { ...camarote, hechas: ['recoger-espejo'] });
  assert.deepEqual(camarote.hechas, [], 'el estado de antes no cambia');
  assert.deepEqual(llevados(cap, recoger.estado), ['espejo']);
  assert.equal(tocar(cap, recoger.estado, 'espejo').resultado.tipo, 'nada', 'en la mesa ya no hay nada');
  // La manchita de luz en la pared solo se cuenta de día.
  assert.equal(recoger.resultado.dice.length, 2);
  assert.equal(tocar(cap, en('camarote', 'noche'), 'espejo').resultado.dice.length, 1);

  // En la cubierta, de día y con el espejo seleccionado, se elige a dónde va la luz. Sin seleccionarlo, no hay dónde.
  const cubierta = en('cubierta', 'dia', 'recoger-espejo');
  const deLuz = ['luz-nudo', 'luz-baranda', 'luz-mastil', 'luz-barril', 'luz-en-lois'];
  assert.deepEqual(zonasDe(cap, cubierta).map((zona) => zona.clave), ['lois', 'vela', 'baul']);
  assert.deepEqual(zonasDe(cap, cubierta, 'espejo').map((zona) => zona.clave), deLuz, 'con el espejo solo existe lo que lo usa');
  assert.equal(zonaEn(cap, cubierta, 270, 122).clave, 'vela', 'sin el espejo, el nudo es parte de la vela');
  assert.equal(zonaEn(cap, cubierta, 270, 122, 'espejo').clave, 'luz-nudo');
  assert.equal(tocar(cap, cubierta, 'luz-nudo').resultado.tipo, 'nada', 'sin seleccionar el espejo no hay luz');

  // Apuntar a otro sitio responde y no cambia nada: el espejo se sigue llevando.
  for (const clave of ['luz-baranda', 'luz-mastil', 'luz-barril']) {
    const { estado, resultado } = tocar(cap, cubierta, clave, 'espejo');
    assert.equal(estado, cubierta, `apuntar a ${clave} no debe cambiar el estado`);
    assert.equal(resultado.tipo, 'error');
    assert.equal(resultado.dice.length, 1, 'se dice una sola frase');
  }
  assert.deepEqual([tocar(cap, cubierta, 'luz-en-lois', 'espejo').resultado].map((r) => [r.tipo, ...quienHabla(r)]), [['mirar', 'lois']]);

  // Apuntar al nudo suelta la vela, y el espejo sale solo: ya no queda nada que lo pida.
  const nudo = tocar(cap, cubierta, 'luz-nudo', 'espejo');
  assert.deepEqual([nudo.resultado.tipo, nudo.resultado.accion], ['acierto', 'soltar-vela']);
  assert.deepEqual(metas(cap, nudo.estado).map((meta) => meta.lista), [false, true, false]);
  assert.deepEqual(llevados(cap, congelar(nudo.estado)), []);
  assert.equal(tocar(cap, nudo.estado, 'luz-nudo', 'espejo').resultado.tipo, 'nada', 'ya no se lleva: no se puede usar');
  // Las tres metas, en cualquier orden. (El recorrido, en el grupo 6, prueba todos los órdenes.)
  const conRumbo = { ...nudo.estado, hechas: [...nudo.estado.hechas, 'abrir-baul', 'ver-tinta', 'fijar-rumbo'] };
  assert.equal(terminado(cap, tocar(cap, { ...nudo.estado, lugar: 'muelle' }, 'poste-3').estado), false, 'falta el rumbo');
  assert.equal(terminado(cap, tocar(cap, { ...conRumbo, lugar: 'muelle' }, 'poste-3').estado), true);
  assert.equal(terminado(cap, tocar(cap, en('cubierta', 'dia', 'abrir-baul', 'ver-tinta', 'fijar-rumbo', 'soltar-amarra', 'recoger-espejo'), 'luz-nudo', 'espejo').estado), true);

  // Donde no sirve, se dice algo y no cambia nada: en cualquier sitio, en cualquier zona y donde no hay ninguna.
  const noSirve = (estado, clave) => {
    const respuesta = tocar(cap, estado, clave, 'espejo');
    assert.equal(respuesta.estado, estado);
    assert.equal(respuesta.resultado.tipo, 'no-sirve', `el espejo en ${estado.lugar}, ${clave}`);
    assert.equal(respuesta.resultado.dice.length, 1);
    return respuesta.resultado.dice[0];
  };
  const deNoche = noSirve(en('cubierta', 'noche', 'recoger-espejo'), 'luz-nudo');
  assert.deepEqual(deNoche.requiere, { momento: 'noche' }, 'de noche no hay sol, y se dice');
  for (const lugar of ['muelle', 'camarote', 'cubierta']) assert.equal(noSirve(en(lugar, 'noche', 'recoger-espejo'), null), deNoche);
  assert.equal(noSirve(cubierta, null).requiere.lugar, 'cubierta');
  // Con el espejo seleccionado no se elige un poste ni se acuesta en la hamaca.
  for (const clave of ['poste-1', 'poste-3', null]) assert.equal(noSirve(en('muelle', 'dia', 'recoger-espejo'), clave).requiere.lugar, 'muelle');
  for (const clave of ['hamaca', 'lestat', 'ojo-de-buey', undefined]) assert.equal(noSirve(en('camarote', 'dia', 'recoger-espejo'), clave).requiere.lugar, 'camarote');
  // Si no se lleva, da igual lo que se diga que se está usando: es un toque normal.
  assert.deepEqual(tocar(cap, en('cubierta', 'dia'), 'luz-nudo', 'espejo').resultado, { tipo: 'nada' });
  assert.equal(tocar(cap, en('cubierta', 'dia'), 'vela', 'espejo').resultado.tipo, 'mirar');

  // Las condiciones: tener algo y estar usándolo.
  assert.equal(seCumple(cap, cubierta, { tiene: 'espejo' }), true);
  assert.equal(seCumple(cap, camarote, { tiene: 'espejo' }), false);
  assert.equal(seCumple(cap, nudo.estado, { tiene: 'espejo' }), false, 'cuando ya no sirve, no se tiene');
  assert.equal(seCumple(cap, cubierta, { usando: 'espejo' }), false);
  assert.equal(seCumple(cap, cubierta, { usando: 'espejo' }, 'espejo'), true);
  assert.equal(seCumple(cap, cubierta, { usando: 'espejo' }, 'otra-cosa'), false);
  assert.equal(seCumple(cap, cubierta, { usando: 'espejo', momento: 'noche' }, 'espejo'), false, 'tienen que cumplirse todos');

  // Lo que los datos de hoy todavía no usan: un cofre con dos acciones en orden, una con la llave en la mano y otra que
  // solo pide tenerla. La llave no se va hasta que las dos estén hechas.
  const linea = (es) => [{ es, en: es }];
  const [forma, clave] = [{ elipse: [100, 100, 50, 50] }, 'cofre'];
  const conCofre = congelar({
    empieza: 'a',
    metas: [],
    objetos: [{ clave: 'llave', siNoSirve: linea('no') }, { clave: 'moneda', siNoSirve: linea('no') }],
    lugares: [{
      clave: 'a', salidas: [],
      zonas: [
        {
          clave, forma, mirar: linea('mirar'),
          acciones: [
            { clave: 'abrir', dice: linea('abrir'), requiere: { usando: 'llave' }, da: 'moneda' },
            { clave: 'cerrar', dice: linea('cerrar'), requiere: { tiene: 'llave', hecho: ['abrir'] } },
          ],
        },
        { clave: 'gancho', forma, acciones: [{ clave: 'descolgar', dice: linea('descolgar'), da: 'llave' }] },
        { clave: 'hucha', forma, acciones: [{ clave: 'ahorrar', dice: linea('ahorrar'), requiere: { usando: 'moneda' } }] },
      ],
    }],
  });
  assert.deepEqual(accionesDeObjeto(conCofre, 'llave'), { dan: ['descolgar'], piden: ['abrir', 'cerrar'] });
  let ahora = crearPartida(conCofre);
  const hacer = (que, usando, tipo, lleva) => {
    const { estado, resultado } = tocar(conCofre, ahora, que, usando);
    assert.deepEqual([resultado.tipo, llevados(conCofre, estado)], [tipo, lleva], `${que}, con ${usando}`);
    ahora = congelar(estado);
  };
  hacer(clave, null, 'mirar', []); // sin la llave en la mano, solo se mira
  hacer('gancho', null, 'accion', ['llave']);
  hacer('gancho', null, 'nada', ['llave']); // no se recoge dos veces
  hacer('gancho', 'llave', 'no-sirve', ['llave']);
  hacer(clave, null, 'mirar', ['llave']); // tenerla no es usarla
  hacer(clave, 'llave', 'accion', ['llave', 'moneda']); // en el orden en que se recogieron
  hacer(clave, 'moneda', 'no-sirve', ['llave', 'moneda']);
  hacer(clave, 'llave', 'no-sirve', ['llave', 'moneda']); // con la llave ya no queda nada que hacer ahí
  hacer(clave, null, 'accion', ['moneda']); // «cerrar» solo pide tenerla
  hacer(clave, null, 'mirar', ['moneda']);
  hacer('hucha', 'moneda', 'accion', []);
});

grupoConCampos('5c. El baúl: los banderines, el cuaderno, el candado y el mapa', () => {
  const cap = congelar(CAPITULO_1);
  const inicio = congelar({ ...crearPartida(cap), lugar: 'muelle' });
  const en = (lugar, ...hechas) => congelar({ ...inicio, lugar, hechas });
  const lasPaginas = (estado) => paginas(cap, estado).map((pagina) => pagina.clave);

  // Mirar los banderines: la primera vez se abren de cerca, se cuenta algo y queda la página; después, solo se abren.
  assert.deepEqual(lasPaginas(crearPartida(cap)), [], 'el cuaderno empieza vacío');
  const mirar = tocar(cap, inicio, 'banderines');
  congelar(mirar.estado);
  assert.deepEqual([mirar.resultado.tipo, mirar.resultado.accion, mirar.resultado.vista, mirar.resultado.dice.length], ['accion', 'mirar-banderines', 'banderines', 1]);
  assert.deepEqual(mirar.estado, { ...inicio, hechas: ['mirar-banderines'] });
  assert.deepEqual(paginas(cap, mirar.estado), [cap.cuaderno[0]], 'la página, tal como está en los datos');
  assert.deepEqual(tocar(cap, mirar.estado, 'banderines'), { estado: mirar.estado, resultado: { tipo: 'vista', vista: 'banderines' } });
  assert.deepEqual(lasPaginas(en('cubierta', 'soltar-amarra', 'mirar-banderines', 'recoger-espejo')), ['banderines'], 'se tiene en cualquier lugar');

  // Tocar el baúl no lo abre: solo dice que hay un candado. Las ruedas no son parte de la partida.
  const cubierta = en('cubierta');
  const { candado } = candadosDe(cap)[0];
  assert.deepEqual(tocar(cap, cubierta, 'baul'), { estado: cubierta, resultado: { tipo: 'candado', accion: 'abrir-baul', candado } });
  // Una respuesta mala no cambia nada: como empiezan las ruedas, la buena en otro orden, con uno de menos o de más, y vacía.
  const buena = candado.solucion;
  // Tampoco si no llega ninguna respuesta.
  for (const mala of [buena.map(() => candado.dibujos[0]), [...buena].reverse(), buena.slice(0, 2), [...buena, buena[0]], [], null, undefined]) {
    const { estado, resultado } = resolver(cap, cubierta, 'abrir-baul', mala);
    assert.equal(estado, cubierta, `con [${mala}] no debe cambiar el estado`);
    assert.deepEqual([resultado.tipo, resultado.dice.length], ['error', 1]);
  }
  // La buena lo abre, aunque no se hayan mirado los banderines: da el mapa, y todavía ninguna meta.
  const abrir = resolver(cap, cubierta, 'abrir-baul', buena);
  congelar(abrir.estado);
  assert.deepEqual([abrir.resultado.tipo, abrir.resultado.accion, abrir.resultado.dice.length], ['acierto', 'abrir-baul', 2]);
  assert.deepEqual(abrir.estado, { ...cubierta, hechas: ['abrir-baul'] });
  assert.deepEqual(metas(cap, abrir.estado).map((meta) => meta.lista), [false, false, false], 'abrir el baúl ya no fija el rumbo');
  assert.deepEqual(llevados(cap, abrir.estado), ['mapa']);
  // Ya abierto, solo se mira. Y no se puede probar un candado de otro lugar, uno ya abierto ni algo que no es un candado.
  assert.equal(tocar(cap, abrir.estado, 'baul').resultado.tipo, 'mirar');
  for (const [estado, clave] of [[inicio, 'abrir-baul'], [abrir.estado, 'abrir-baul'], [en('camarote'), 'recoger-espejo'], [cubierta, 'no-existe']]) {
    assert.deepEqual(resolver(cap, estado, clave, buena), { estado, resultado: { tipo: 'nada' } });
  }

  // El mapa se queda, también cuando ya se vio su tinta y no queda nada que lo pida.
  assert.deepEqual(accionesDeObjeto(cap, 'mapa'), { dan: ['abrir-baul'], piden: ['ver-tinta'] });
  assert.deepEqual(llevados(cap, en('cubierta', 'abrir-baul', 'recoger-espejo')), ['mapa', 'espejo']);
  assert.deepEqual(llevados(cap, en('cubierta', 'recoger-espejo', 'soltar-vela', 'abrir-baul', 'ver-tinta')), ['mapa']);
  // Con el espejo en la mano, ni los banderines ni el baúl se miran de cerca.
  assert.equal(tocar(cap, en('muelle', 'recoger-espejo'), 'banderines', 'espejo').resultado.tipo, 'no-sirve');
  assert.equal(tocar(cap, en('cubierta', 'recoger-espejo'), 'baul', 'espejo').resultado.tipo, 'no-sirve');

  // Lo que los datos de hoy todavía no usan: una vista que además cuenta algo cada vez; un candado que espera a otra
  // acción y que solo habla de noche al fallar; un objeto que se queda aunque se use; y varias páginas.
  const linea = (es, requiere) => ({ es, en: es, ...(requiere && { requiere }) });
  const forma = { elipse: [100, 100, 50, 50] };
  const conCaja = congelar({
    empieza: 'a', metas: [],
    objetos: [{ clave: 'lupa', seQueda: true, siNoSirve: [linea('no')] }],
    cuaderno: [{ clave: 'una' }, { clave: 'otra' }],
    lugares: [{
      clave: 'a', salidas: [],
      zonas: [
        { clave: 'cuadro', forma, vista: 'cuadro', mirar: [linea('mirar')], acciones: [{ clave: 'copiar', dibuja: 'otra', dice: [linea('copiar')] }] },
        {
          clave: 'caja', forma,
          acciones: [
            { clave: 'tomar', da: 'lupa', dibuja: 'una', dice: [linea('tomar')] },
            { clave: 'abrir', candado: { solucion: ['x', 'y'], siFalla: [linea('dia', { momento: 'dia' }), linea('noche', { momento: 'noche' })] }, dice: [linea('abrir')], requiere: { hecho: ['tomar'] } },
          ],
        },
        { clave: 'mancha', forma, acciones: [{ clave: 'limpiar', dice: [linea('limpiar')], requiere: { usando: 'lupa' } }] },
      ],
    }],
  });
  const nueva = crearPartida(conCaja);
  assert.deepEqual(resolver(conCaja, nueva, 'abrir', ['x', 'y']).resultado, { tipo: 'nada' }, 'todavía no se puede');
  const conLupa = congelar(tocar(conCaja, nueva, 'caja').estado);
  assert.deepEqual([tocar(conCaja, conLupa, 'caja').resultado].map(({ tipo, accion }) => [tipo, accion]), [['candado', 'abrir']]);
  assert.deepEqual(resolver(conCaja, conLupa, 'abrir', ['x', 'x']).resultado.dice, [linea('dia', { momento: 'dia' })]);
  assert.deepEqual(resolver(conCaja, { ...conLupa, momento: 'noche' }, 'abrir', ['x', 'x']).resultado.dice, [linea('noche', { momento: 'noche' })]);
  const copiado = congelar(tocar(conCaja, conLupa, 'cuadro').estado);
  assert.deepEqual(tocar(conCaja, copiado, 'cuadro').resultado, { tipo: 'mirar', dice: [linea('mirar')], vista: 'cuadro' });
  assert.deepEqual(paginas(conCaja, copiado).map((pagina) => pagina.clave), ['una', 'otra'], 'en el orden en que se dibujaron');
  assert.deepEqual(llevados(conCaja, tocar(conCaja, copiado, 'mancha', 'lupa').estado), ['lupa'], 'se usó, y se queda igual');
});

grupo('5d. Las casillas de la bandeja', () => {
  // Todas caben en lo que se reserva para la bandeja, y ninguna responde por la de al lado.
  const casillas = Array.from({ length: CABEN }, (_, lugar) => puntoDeCasilla(lugar)).map(({ x, y }) => toqueEnPantalla(x, y, BANDEJA.casilla, BANDEJA.casilla));
  const todo = toqueDeBandeja();
  const cabe = (caja) => dentroDeCaja(todo, caja) && dentroDeCaja(todo, { x: caja.x + caja.ancho, y: caja.y + caja.alto });
  casillas.forEach((caja, i) => {
    assert.ok(cabe(caja), `la casilla ${i + 1} se sale de la bandeja`);
    assert.ok(cabe({ ...caja, y: caja.y - BANDEJA.sube }), `la casilla ${i + 1}, levantada, se sale de la bandeja`);
    assert.ok(!casillas.slice(0, i).some((anterior) => sePisan(caja, anterior)), `la casilla ${i + 1} pisa a otra`);
  });
  assert.ok(todo.x >= 0 && todo.x + todo.ancho <= ANCHO && todo.y + todo.alto <= ALTO, 'la bandeja cabe en la pantalla');
});

grupoConCampos('5e. Las vistas de cerca, el candado y la hoja del cuaderno', () => {
  const cabe = (fuera, dentro) => dentroDeCaja(fuera, dentro) && dentroDeCaja(fuera, { x: dentro.x + dentro.ancho, y: dentro.y + dentro.alto });
  // El papel cabe en la pantalla, y su dibujo, en el papel y por encima de los botones.
  // (Un botón mide menos de alto que TOQUE_MINIMO, pero responde como si lo midiera.)
  const botones = toqueEnPantalla(ANCHO / 2, FILA_DE_BOTONES.y, FILA_DE_BOTONES.anchoMaximo, TOQUE_MINIMO);
  for (const [que, { papel, dibujo }] of [['la vista', VISTA], ['la hoja', HOJA]]) {
    assert.ok(cabe({ x: 0, y: 0, ancho: ANCHO, alto: ALTO }, papel), `${que} cabe en la pantalla`);
    assert.ok(cabe(papel, dibujo), `el dibujo de ${que} cabe en su papel`);
    assert.ok(dibujo.y + dibujo.alto <= botones.y && botones.y + botones.alto <= papel.y + papel.alto, `los botones de ${que} van debajo de su dibujo, y dentro del papel`);
  }
  // Las ruedas de cada candado: grandes para el dedo, dentro del dibujo y sin pisarse, ni entre sí ni con el botón de probar.
  for (const { clave, candado: { tapa } } of CAPITULOS.flatMap(({ cap }) => candadosDe(cap))) {
    const ruedas = tapa.map((_, i) => puntoDeRueda(i, tapa.length)).map(({ x, y }) => toqueEnPantalla(x, y, RUEDA.ancho, RUEDA.alto));
    const probar = toqueEnPantalla(VISTA.dibujo.ancho / 2, PROBAR.y, PROBAR.ancho, TOQUE_MINIMO);
    [...ruedas, probar].forEach((caja, i, todas) => {
      assert.ok(Math.min(caja.ancho, caja.alto) >= TOQUE_MINIMO);
      assert.ok(cabe({ x: 0, y: RUEDA.tapa, ancho: VISTA.dibujo.ancho, alto: VISTA.dibujo.alto - RUEDA.tapa }, caja), `${clave}: lo que se toca del candado queda debajo de la tapa y dentro del dibujo`);
      assert.ok(!todas.slice(0, i).some((anterior) => sePisan(caja, anterior)), `${clave}: dos cosas del candado se pisan`);
    });
  }
  // Los botones de la hoja de las pistas: uno por acertijo, aunque se ofrecieran todos a la vez. Debajo de la frase, dentro del
  // dibujo y sin pisarse.
  for (const { clave, acertijos } of CAPITULOS.map(({ cap }) => cap)) {
    const { yTexto, boton } = HOJA_DE_PISTAS;
    const suyos = acertijos.map((_, i) => puntoDeAcertijo(i)).map(({ x, y }) => toqueEnPantalla(x, y, boton.ancho, TOQUE_MINIMO));
    const sitio = { x: 0, y: yTexto + ALTO_TEXTO_NORMAL, ancho: VISTA.dibujo.ancho, alto: VISTA.dibujo.alto - yTexto - ALTO_TEXTO_NORMAL };
    suyos.forEach((caja, i) => {
      assert.ok(cabe(sitio, caja), `${clave}: en la hoja de las pistas no cabe el botón de su acertijo número ${i + 1}`);
      assert.ok(!suyos.slice(0, i).some((anterior) => sePisan(caja, anterior)), `${clave}: dos botones de la hoja de las pistas se pisan`);
    });
  }
  // Con el cuaderno abierto delante del candado, la tapa se sigue viendo entera.
  assert.ok(VISTA.dibujo.y + RUEDA.tapa <= HOJA.papel.y, 'la hoja del cuaderno tapa los banderines pintados en el baúl');
});

grupo('5f. El encaje del dibujo en la pantalla, y el de una imagen en su caja', () => {
  // Con el dibujo de hoy no cambia nada; con uno más alto, cabe entero, centrado, y un toque vuelve a su sitio.
  assert.deepEqual(encajar({ ancho: ANCHO, alto: ALTO }).aPantalla(100, 515), { x: 100, y: 515 });
  const alto = encajar({ ancho: 540, alto: 1080 });
  assert.equal(alto.escala, ALTO / 1080);
  assert.deepEqual(alto.aPantalla(270, 0), { x: ANCHO / 2, y: 0 });
  assert.deepEqual(alto.aPantalla(270, 1080), { x: ANCHO / 2, y: ALTO });
  const ida = alto.aPantalla(123, 456);
  const vuelta = alto.aDibujo(ida.x, ida.y);
  assert.ok(Math.abs(vuelta.x - 123) < 1e-9 && Math.abs(vuelta.y - 456) < 1e-9, 'ir a la pantalla y volver da el mismo punto');
  // Una imagen cabe entera en su caja, sin deformarse y centrada a lo ancho; si sobra alto, `ancla` dice dónde se pega.
  const caja = [100, 200, 80, 120];
  const apaisada = { width: 400, height: 200 }; // llena el ancho: mide 80 x 40, y sobran 80 de alto
  assert.deepEqual(caberEnCaja(caja, apaisada), { x: 100, y: 240, escala: 0.2 }, 'sin ancla, centrada');
  assert.deepEqual(caberEnCaja(caja, apaisada, 'centro'), caberEnCaja(caja, apaisada));
  assert.deepEqual(caberEnCaja(caja, apaisada, 'arriba'), { x: 100, y: 200, escala: 0.2 });
  assert.deepEqual(caberEnCaja(caja, apaisada, 'abajo'), { x: 100, y: 280, escala: 0.2 });
  const alargada = { width: 30, height: 60 }; // llena el alto y crece: mide 60 x 120, y sobran 20 de ancho
  for (const ancla of Object.keys(ANCLAS)) assert.deepEqual(caberEnCaja(caja, alargada, ancla), { x: 110, y: 200, escala: 2 }, `sin alto de sobra, «${ancla}» no cambia nada`);
});

grupoConCampos('5g. El mapa y el rumbo: mirar un objeto de cerca y elegir las estrellas', () => {
  const cap = congelar(CAPITULO_1);
  const inicio = congelar(crearPartida(cap));
  const en = (lugar, momento, ...hechas) => congelar({ ...inicio, lugar, momento, hechas });
  const lasPaginas = (estado) => paginas(cap, estado).map((pagina) => pagina.clave);
  const nada = (estado) => ({ estado, resultado: { tipo: 'nada' } });

  // Sin el mapa no hay nada que abrir, y el espejo no es de los que se abren: se selecciona.
  for (const momento of ['dia', 'noche']) assert.deepEqual(abrirObjeto(cap, en('cubierta', momento), 'mapa'), nada(en('cubierta', momento)));
  const conEspejo = en('cubierta', 'noche', 'recoger-espejo');
  for (const clave of ['espejo', 'no-existe', null, undefined]) assert.deepEqual(abrirObjeto(cap, conEspejo, clave), nada(conEspejo));

  // De día se abre en cualquier lugar, no dice nada y no cambia nada. De noche, la primera vez se ve la tinta y queda la página;
  // después, solo se abre.
  for (const { clave: lugar } of cap.lugares) {
    const deDia = en(lugar, 'dia', 'abrir-baul');
    assert.deepEqual(abrirObjeto(cap, deDia, 'mapa'), { estado: deDia, resultado: { tipo: 'vista', vista: 'mapa' } });
    const deNoche = en(lugar, 'noche', 'abrir-baul');
    const { estado, resultado } = abrirObjeto(cap, deNoche, 'mapa');
    congelar(estado);
    assert.deepEqual([resultado.tipo, resultado.accion, resultado.vista, resultado.dice.length], ['accion', 'ver-tinta', 'mapa', 1]);
    assert.deepEqual(estado, { ...deNoche, hechas: ['abrir-baul', 'ver-tinta'] });
    assert.deepEqual([lasPaginas(deNoche), lasPaginas(estado), llevados(cap, estado)], [[], ['estrellas'], ['mapa']]);
    assert.deepEqual(abrirObjeto(cap, estado, 'mapa'), { estado, resultado: { tipo: 'vista', vista: 'mapa' } });
  }
  assert.deepEqual(lasPaginas(en('muelle', 'dia', 'mirar-banderines', 'abrir-baul', 'ver-tinta')), ['banderines', 'estrellas'], 'las dos, en el orden en que se dibujaron');

  // Nunca se usa en un sitio. Si alguien lo intenta con las reglas (la escena no lo hace), es un toque normal: de día y de noche,
  // en cada cosa de cada lugar y donde no hay nada.
  for (const { clave: lugar } of cap.lugares) {
    for (const momento of MOMENTOS) {
      const estado = en(lugar, momento, 'abrir-baul');
      for (const clave of [...zonasDe(cap, estado).map((zona) => zona.clave), null, 'no-existe']) assert.deepEqual(tocar(cap, estado, clave, 'mapa'), tocar(cap, estado, clave), `el mapa en ${lugar}, ${clave}`);
    }
  }

  // Las estrellas solo están de noche. Antes de ver la tinta, cualquiera responde lo mismo, también la buena, y no pasa nada.
  const grupos = ['estrellas-1', 'estrellas-2', 'estrellas-3'];
  const { todaviaNo, mirar, alAcertar } = lugarDe(cap, 'cubierta').zonas.find((zona) => zona.clave === 'estrellas');
  for (const clave of grupos) {
    assert.equal(tocar(cap, en('cubierta', 'dia', 'abrir-baul', 'ver-tinta'), clave).resultado.tipo, 'nada', 'de día no se ven');
    for (const estado of [en('cubierta', 'noche'), en('cubierta', 'noche', 'abrir-baul')]) {
      assert.deepEqual(tocar(cap, estado, clave), { estado, resultado: { tipo: 'mirar', dice: todaviaNo } });
    }
  }
  assert.equal(zonaEn(cap, en('cubierta', 'noche'), 364, 102).clave, 'estrellas-2', 'en su sitio, las estrellas ganan a la vela');
  assert.equal(zonaEn(cap, en('cubierta', 'dia'), 364, 102).clave, 'vela');

  // Con la tinta vista, la que no es responde y no cambia nada; la buena fija el rumbo.
  const conTinta = en('cubierta', 'noche', 'abrir-baul', 'ver-tinta');
  for (const clave of ['estrellas-1', 'estrellas-2']) {
    const { estado, resultado } = tocar(cap, conTinta, clave);
    assert.equal(estado, conTinta, `equivocarse con ${clave} no debe cambiar el estado`);
    assert.deepEqual([resultado.tipo, resultado.dice.length, resultado.dice[0].quien], ['error', 1, 'lois']);
  }
  const fijar = tocar(cap, conTinta, 'estrellas-3');
  congelar(fijar.estado);
  assert.deepEqual(fijar, { estado: { ...conTinta, hechas: ['abrir-baul', 'ver-tinta', 'fijar-rumbo'] }, resultado: { tipo: 'acierto', accion: 'fijar-rumbo', dice: alAcertar.dice } });
  assert.deepEqual(metas(cap, fijar.estado).map((meta) => meta.lista), [false, false, true]);
  // Ya fijado, tocar cualquiera solo lo cuenta. Y con el espejo en la mano, de noche no hay luz con que apuntar a ninguna.
  for (const clave of grupos) assert.deepEqual(tocar(cap, fijar.estado, clave), { estado: fijar.estado, resultado: { tipo: 'mirar', dice: mirar } });
  assert.equal(tocar(cap, en('cubierta', 'noche', 'recoger-espejo', 'abrir-baul', 'ver-tinta'), 'estrellas-3', 'espejo').resultado.tipo, 'no-sirve');

  // Lo que los datos de hoy todavía no usan: un objeto que se abre, da otra cosa y, cuando ya no guarda nada, sale solo de la
  // bandeja; con dos acciones en orden.
  const dice = [{ es: 'x', en: 'x' }];
  const conCaja = congelar({
    empieza: 'a', metas: [], cuaderno: [{ clave: 'hoja' }],
    objetos: [
      { clave: 'caja', vista: 'caja', acciones: [{ clave: 'leer', dibuja: 'hoja', dice, requiere: { momento: 'noche' } }, { clave: 'vaciar', da: 'llave', dice, requiere: { hecho: ['leer'] } }] },
      { clave: 'llave', siNoSirve: dice, seQueda: true },
    ],
    lugares: [{ clave: 'a', salidas: [], zonas: [{ clave: 'estante', forma: { elipse: [100, 100, 50, 50] }, acciones: [{ clave: 'tomar', da: 'caja', dice }] }] }],
  });
  const conLaCaja = congelar(tocar(conCaja, crearPartida(conCaja), 'estante').estado);
  assert.deepEqual(abrirObjeto(conCaja, conLaCaja, 'caja').resultado, { tipo: 'vista', vista: 'caja' }, 'de día todavía no se hace nada');
  const leida = congelar(abrirObjeto(conCaja, { ...conLaCaja, momento: 'noche' }, 'caja').estado);
  assert.deepEqual([leida.hechas, llevados(conCaja, leida)], [['tomar', 'leer'], ['caja']]);
  const vacia = abrirObjeto(conCaja, leida, 'caja').estado;
  assert.deepEqual([vacia.hechas, llevados(conCaja, vacia)], [['tomar', 'leer', 'vaciar'], ['llave']]);
});

grupoConCampos('5h. Las pistas: de qué acertijos se piden, y pedirlas', () => {
  const cap = congelar(CAPITULO_1);
  const inicio = congelar(crearPartida(cap));
  const con = (...hechas) => congelar({ ...inicio, hechas });
  const abiertos = (estado) => acertijosAbiertos(cap, estado).map((acertijo) => acertijo.clave);
  const suyas = (clave) => cap.acertijos.find((acertijo) => acertijo.clave === clave).pistas;

  // Cuáles se ofrecen: al empezar, los tres que no dependen de nada. El baúl trae el mapa, y ver la tinta trae el rumbo.
  assert.deepEqual(abiertos(inicio), ['baul', 'amarra', 'vela']);
  assert.deepEqual(acertijosAbiertos(cap, inicio)[0], cap.acertijos[0], 'como están en los datos');
  assert.deepEqual(abiertos(con('soltar-amarra')), ['baul', 'vela']);
  assert.deepEqual(abiertos(con('abrir-baul')), ['tinta', 'amarra', 'vela'], 'en el orden de los datos');
  assert.deepEqual(abiertos(con('abrir-baul', 'ver-tinta')), ['amarra', 'vela', 'rumbo']);
  assert.deepEqual(abiertos(con('abrir-baul', 'ver-tinta', 'soltar-amarra', 'soltar-vela')), ['rumbo']);
  // Lo que no resuelve ninguno no cambia nada, ni tampoco el lugar o la hora.
  assert.deepEqual(abiertos(congelar({ ...con('mirar-banderines', 'recoger-espejo'), lugar: 'camarote', momento: 'noche' })), ['baul', 'amarra', 'vela']);
  const todoHecho = con('abrir-baul', 'ver-tinta', 'soltar-amarra', 'soltar-vela', 'fijar-rumbo');
  assert.deepEqual([terminado(cap, todoHecho), abiertos(todoHecho)], [true, []]);

  // Pedirlas, de una en una: sale la que toca y queda apuntada, sin tocar el estado de antes ni nada más de la partida.
  assert.deepEqual(pistasPedidas(cap, inicio, 'baul'), []);
  let ahora = inicio;
  for (const cual of [1, 2, 3]) {
    const { estado, resultado } = pedirPista(cap, ahora, 'baul');
    assert.deepEqual(resultado, { tipo: 'pista', dice: [suyas('baul')[cual - 1]], cual, cuantas: 3 });
    assert.deepEqual(estado, { ...inicio, pistas: { baul: cual } });
    assert.deepEqual(pistasPedidas(cap, estado, 'baul'), suyas('baul').slice(0, cual));
    ahora = congelar(estado);
  }
  // Con las tres ya no hay más. Las de otro van aparte.
  const nada = (estado, clave) => {
    const respuesta = pedirPista(cap, estado, clave);
    assert.equal(respuesta.estado, estado, `pedir una de «${clave}» no debe cambiar el estado`);
    assert.deepEqual(respuesta.resultado, { tipo: 'nada' });
  };
  nada(ahora, 'baul');
  const conOtra = congelar(pedirPista(cap, ahora, 'vela').estado);
  assert.deepEqual(conOtra.pistas, { baul: 3, vela: 1 });
  // Tampoco de uno que no existe, que todavía no se ofrece o que ya se resolvió. De este se conservan las que se pidieron.
  for (const clave of ['no-existe', 'toString', '', null, undefined, 'tinta', 'rumbo']) nada(inicio, clave);
  const abierto = congelar({ ...conOtra, hechas: ['abrir-baul'] });
  nada(abierto, 'baul');
  assert.deepEqual([pistasPedidas(cap, abierto, 'baul').length, pistasPedidas(cap, abierto, 'tinta'), pistasPedidas(cap, abierto, 'no-existe')], [3, [], []]);
  assert.equal(pedirPista(cap, abierto, 'tinta').resultado.cual, 1);
  nada(todoHecho, 'rumbo');
  // A media partida, en otro lugar y de noche, tampoco cambia nada más: ni el lugar, ni la hora, ni lo hecho, ni las de otro.
  const aMedias = congelar({ lugar: 'cubierta', momento: 'noche', hechas: ['recoger-espejo', 'abrir-baul', 'ver-tinta'], pistas: { tinta: 3, rumbo: 1 } });
  assert.deepEqual(pedirPista(cap, aMedias, 'rumbo'), {
    estado: { lugar: 'cubierta', momento: 'noche', hechas: ['recoger-espejo', 'abrir-baul', 'ver-tinta'], pistas: { tinta: 3, rumbo: 2 } },
    resultado: { tipo: 'pista', dice: [suyas('rumbo')[1]], cual: 2, cuantas: 3 },
  });

  // Pedirlas todas no cambia nada de lo que se puede hacer: en cada estado de cada partida se puede hacer lo mismo, y pasa lo mismo.
  const todas = Object.fromEntries(cap.acertijos.map(({ clave, pistas }) => [clave, pistas.length]));
  const sinPistas = (pasos) => pasos.map(({ estado, ...paso }) => ({ ...paso, estado: { ...estado, pistas: null } }));
  for (const { estado, final, pasos } of recorrer(cap)) {
    if (final) continue;
    const conTodas = pasosDesde(cap, congelar({ ...estado, pistas: todas }));
    assert.deepEqual(sinPistas(conTodas), sinPistas(pasos));
    assert.ok(conTodas.every((paso) => paso.estado.pistas === todas), 'y ninguna se olvida al jugar');
  }
});

grupoConCampos('5i. El comienzo y el final', () => {
  const cap = congelar(CAPITULO_1);
  const nueva = congelar(crearPartida(cap));
  // El comienzo se cuenta en una partida nueva, en el lugar donde empieza, y una sola vez. Contarlo no cambia nada más.
  assert.equal(faltaLaEntrada(cap, nueva), true);
  const contada = congelar(apuntarEntrada(cap, nueva));
  assert.deepEqual(contada, { ...nueva, entradaContada: true });
  assert.equal(faltaLaEntrada(cap, contada), false);
  assert.equal(faltaLaEntrada(cap, irA(cap, irA(cap, contada, 'muelle'), 'cubierta')), false, 'no vuelve al volver a la cubierta');
  // En otro lugar todavía no: Lois habla del baúl, que está en la cubierta. De noche, sí.
  assert.equal(faltaLaEntrada(cap, irA(cap, nueva, 'muelle')), false);
  assert.equal(faltaLaEntrada(cap, irA(cap, irA(cap, nueva, 'muelle'), 'cubierta')), true);
  assert.equal(faltaLaEntrada(cap, { ...nueva, momento: 'noche' }), true);
  // Con algo ya hecho es una partida de antes de que hubiera comienzo: no se cuenta.
  for (const accion of accionesDe(cap)) assert.equal(faltaLaEntrada(cap, { ...nueva, hechas: [accion] }), false, accion);
  // Un capítulo sin comienzo empieza directamente.
  assert.equal(faltaLaEntrada({ ...cap, entrada: undefined }, nueva), false);
  // Que se haya contado no cambia nada de lo que se puede hacer: en cada estado se puede hacer lo mismo, y pasa lo mismo.
  const sinEntrada = (pasos) => pasos.map(({ estado, ...paso }) => ({ ...paso, estado: { ...estado, entradaContada: null } }));
  for (const { estado, final, pasos } of recorrer(cap)) {
    if (final) continue;
    const conElla = pasosDesde(cap, congelar({ ...estado, entradaContada: true }));
    assert.deepEqual(sinEntrada(conElla), sinEntrada(pasos));
    assert.ok(conElla.every((paso) => paso.estado.entradaContada), 'y no se olvida al jugar');
  }

  // El final, desde cada partida terminada: cada paso va a su lugar y a su hora, sigue terminada y no se pierde nada de lo hecho.
  const finales = recorrer(cap).filter((nodo) => nodo.final).map((nodo) => congelar({ ...nodo.estado, pistas: { baul: 1 }, entradaContada: true }));
  for (const terminada of finales) {
    let ahora = terminada;
    cap.final.forEach(({ lugar, momento }, i) => {
      const estado = congelar(irAlPaso(cap, ahora, i));
      assert.deepEqual(estado, { ...terminada, lugar, momento }, `paso ${i + 1}`);
      assert.equal(irAlPaso(cap, estado, i), estado, 'si ya se está ahí, no cambia nada');
      assert.equal(terminado(cap, estado), true);
      ahora = estado;
    });
  }
});

// ---------- 6. El recorrido ----------

// Que se pueda terminar no basta: aquí se comprueba que no hay ninguna manera de jugar que deje sin final.
for (const { cap, bocetos } of CAPITULOS) {
  grupoConCampos(`6. El recorrido de «${cap.clave}»: todas las partidas posibles`, () => {
    assert.ok(datosBien, 'verificación incompleta: no se recorre hasta corregir los datos (grupo 1)');
    const nodos = recorrer(cap);
    const finales = nodos.filter((nodo) => nodo.final);
    console.log(`     «${cap.clave}»: ${nodos.length} estados recorridos (el tope es ${TOPE_ESTADOS}), ${finales.length} de ellos finales.`);
    if (finales.length > 0) console.log(`     El final más corto: ${caminoHasta(finales[0])}`);
    for (const { clave, candado } of candadosDe(cap)) console.log(`     El candado de «${clave}»: ${combinacionesDe(candado).length} combinaciones probadas.`);
    sinProblemas([...problemasDelRecorrido(cap, nodos), ...problemasDeCandados(cap, nodos), ...problemasDelCielo(cap, nodos), ...problemasDeAcertijos(cap, nodos), ...loQueNuncaSale(cap, bocetos, nodos)], `Hay cosas por corregir en las partidas de ${cap.clave}:`);
  });
}

// ---------- 7. Guardado ----------

grupoConCampos('7. Guardado', () => {
  const cap = CAPITULO_1;
  const nueva = crearPartida(cap);
  const avanzada = { ...nueva, lugar: 'muelle', hechas: ['soltar-amarra', 'recoger-espejo'], entradaContada: true };

  // Ida y vuelta, con la forma que dice el plan.
  const almacen = almacenFalso();
  assert.deepEqual(cargar(cap, almacen), nueva, 'sin nada guardado se empieza de nuevo');
  assert.equal(guardar(cap, avanzada, almacen), true);
  assert.deepEqual(cargar(cap, almacen), avanzada);
  assert.deepEqual(JSON.parse(almacen.datos.get(LLAVE)), { version: 1, actual: 'capitulo-1', capitulos: { 'capitulo-1': avanzada } });
  assert.equal(LLAVE, 'dias-de-gatos.acertijos');

  // De noche y en el camarote, al volver sigue siendo de noche y en el camarote.
  const deNoche = tocar(cap, { ...nueva, lugar: 'camarote' }, 'hamaca').estado;
  assert.equal(deNoche.momento, 'noche');
  guardar(cap, deNoche, almacen);
  assert.deepEqual(cargar(cap, almacen), deNoche);
  guardar(cap, avanzada, almacen);
  // El espejo no se guarda en ninguna lista de objetos: se sigue llevando porque lo dice lo hecho.
  assert.deepEqual(llevados(cap, cargar(cap, almacen)), ['espejo']);
  // Una partida de la etapa 2, terminada cuando solo había una meta, sigue sirviendo: ahora le falta la vela.
  const deAntes = almacenFalso();
  deAntes.setItem(LLAVE, '{"version":1,"actual":"capitulo-1","capitulos":{"capitulo-1":{"lugar":"muelle","momento":"noche","hechas":["soltar-amarra"],"pistas":{}}}}');
  assert.deepEqual(cargar(cap, deAntes), { ...nueva, lugar: 'muelle', momento: 'noche', hechas: ['soltar-amarra'] });
  assert.equal(terminado(cap, cargar(cap, deAntes)), false);
  // Como ninguna de antes de la etapa 8, no dice si se contó el comienzo. Con algo hecho no se cuenta, ni al llegar a la cubierta.
  for (const estado of [cargar(cap, deAntes), irA(cap, cargar(cap, deAntes), 'cubierta')]) assert.equal(faltaLaEntrada(cap, estado), false);
  // Y una de la etapa 3, terminada con dos metas: ahora le falta el rumbo, y el cuaderno está vacío.
  deAntes.setItem(LLAVE, '{"version":1,"actual":"capitulo-1","capitulos":{"capitulo-1":{"lugar":"cubierta","momento":"dia","hechas":["soltar-amarra","recoger-espejo","soltar-vela"],"pistas":{}}}}');
  assert.deepEqual(cargar(cap, deAntes), { ...nueva, lugar: 'cubierta', hechas: ['soltar-amarra', 'recoger-espejo', 'soltar-vela'] });
  assert.deepEqual([terminado(cap, cargar(cap, deAntes)), paginas(cap, cargar(cap, deAntes))], [false, []]);
  // Y una de la etapa 4 con todo hecho, terminada con abrir el baúl: ahora le falta el rumbo, y se puede acabar.
  deAntes.setItem(LLAVE, '{"version":1,"actual":"capitulo-1","capitulos":{"capitulo-1":{"lugar":"cubierta","momento":"dia","hechas":["soltar-amarra","mirar-banderines","recoger-espejo","soltar-vela","abrir-baul"],"pistas":{}}}}');
  const deLaCuatro = cargar(cap, deAntes);
  assert.deepEqual(deLaCuatro, { ...nueva, lugar: 'cubierta', hechas: ['soltar-amarra', 'mirar-banderines', 'recoger-espejo', 'soltar-vela', 'abrir-baul'] });
  assert.deepEqual([metas(cap, deLaCuatro).map((meta) => meta.lista), llevados(cap, deLaCuatro)], [[true, true, false], ['mapa']]);
  const acostada = tocar(cap, irA(cap, deLaCuatro, 'camarote'), 'hamaca').estado;
  guardar(cap, abrirObjeto(cap, irA(cap, acostada, 'cubierta'), 'mapa').estado, deAntes);
  // Al recargar a media partida, lo que ella vio en el mapa sigue ahí.
  const recargada = cargar(cap, deAntes);
  assert.deepEqual([recargada.lugar, recargada.momento, paginas(cap, recargada).map((pagina) => pagina.clave)], ['cubierta', 'noche', ['banderines', 'estrellas']]);
  assert.equal(terminado(cap, recargada), false);
  assert.equal(terminado(cap, tocar(cap, recargada, 'estrellas-3').estado), true);
  // Y una de la etapa 7 en la que no se hizo nada, guardada en el muelle: sigue ahí, y el comienzo se cuenta al llegar a la cubierta.
  deAntes.setItem(LLAVE, '{"version":1,"actual":"capitulo-1","capitulos":{"capitulo-1":{"lugar":"muelle","momento":"dia","hechas":[],"pistas":{"amarra":1}}}}');
  const sinHacerNada = cargar(cap, deAntes);
  assert.deepEqual(sinHacerNada, { ...nueva, lugar: 'muelle', pistas: { amarra: 1 } });
  assert.deepEqual([sinHacerNada, irA(cap, sinHacerNada, 'cubierta')].map((estado) => faltaLaEntrada(cap, estado)), [false, true]);
  // El mapa y la página tampoco se guardan aparte: salen de lo hecho. De las ruedas no se guarda nada.
  const conMapa = resolver(cap, { ...nueva, lugar: 'cubierta', hechas: ['mirar-banderines'] }, 'abrir-baul', candadosDe(cap)[0].candado.solucion).estado;
  guardar(cap, conMapa, almacen);
  assert.deepEqual(JSON.parse(almacen.datos.get(LLAVE)).capitulos['capitulo-1'], { lugar: 'cubierta', momento: 'dia', hechas: ['mirar-banderines', 'abrir-baul'], pistas: {}, entradaContada: false });
  assert.deepEqual([llevados(cap, cargar(cap, almacen)), paginas(cap, cargar(cap, almacen)).length], [['mapa'], 1]);
  guardar(cap, avanzada, almacen);

  // Las pistas pedidas: se guardan, siguen ahí al volver y no se pierden al seguir jugando.
  const conPistas = [pedirPista, pedirPista].reduce((estado, pedir) => pedir(cap, estado, 'baul').estado, pedirPista(cap, avanzada, 'vela').estado);
  guardar(cap, conPistas, almacen);
  assert.deepEqual(JSON.parse(almacen.datos.get(LLAVE)), { version: 1, actual: 'capitulo-1', capitulos: { 'capitulo-1': { ...avanzada, pistas: { vela: 1, baul: 2 } } } });
  assert.deepEqual(cargar(cap, almacen), conPistas);
  assert.deepEqual(pistasPedidas(cap, cargar(cap, almacen), 'baul'), cap.acertijos[0].pistas.slice(0, 2));
  guardar(cap, irA(cap, cargar(cap, almacen), 'cubierta'), almacen);
  assert.deepEqual([cargar(cap, almacen).lugar, cargar(cap, almacen).pistas], ['cubierta', { vela: 1, baul: 2 }]);
  guardar(cap, avanzada, almacen);

  // Si ya se contó el comienzo: se guarda, sigue ahí al volver y no se pierde al seguir jugando. Al empezar de nuevo, se cuenta.
  const conEntrada = apuntarEntrada(cap, nueva);
  guardar(cap, conEntrada, almacen);
  assert.deepEqual(JSON.parse(almacen.datos.get(LLAVE)), { version: 1, actual: 'capitulo-1', capitulos: { 'capitulo-1': { ...nueva, entradaContada: true } } });
  assert.deepEqual(cargar(cap, almacen), conEntrada);
  assert.equal(faltaLaEntrada(cap, cargar(cap, almacen)), false);
  guardar(cap, irA(cap, cargar(cap, almacen), 'camarote'), almacen);
  assert.equal(cargar(cap, almacen).entradaContada, true);
  guardar(cap, crearPartida(cap), almacen);
  assert.equal(faltaLaEntrada(cap, cargar(cap, almacen)), true);
  // Solo vale un «true» de verdad: cualquier otra cosa se descarta, sin perder lo demás.
  for (const raro of [false, 'true', 1, null, undefined, {}, []]) assert.deepEqual(limpiar(cap, { ...avanzada, entradaContada: raro }), { ...avanzada, entradaContada: false }, `con ${JSON.stringify(raro)}`);
  guardar(cap, avanzada, almacen);

  // Guardar un capítulo no toca lo guardado de otro.
  const otro = { ...cap, clave: 'otro-capitulo' };
  guardar(otro, nueva, almacen);
  assert.deepEqual(cargar(cap, almacen), avanzada);
  assert.equal(JSON.parse(almacen.datos.get(LLAVE)).actual, 'otro-capitulo');

  // Claves que ya no existen: se quitan y lo demás se conserva.
  const vieja = { lugar: 'lugar-fantasma', momento: 'tarde', hechas: ['accion-fantasma', 'soltar-amarra', 'soltar-amarra', 7], pistas: { fantasma: 2 }, sobra: true };
  assert.deepEqual(limpiar(cap, vieja), { ...nueva, hechas: ['soltar-amarra'] });

  // De las pistas se quedan las de los acertijos que existen, si es un número entero de 0 a las que tiene. Lo demás se quita, sin
  // perder lo que está bien.
  for (const cuantas of [0, 1, 3]) assert.deepEqual(limpiar(cap, { ...avanzada, pistas: { baul: cuantas, fantasma: 1 } }), { ...avanzada, pistas: { baul: cuantas } });
  for (const cuantas of [4, -1, 1.5, '2', null, true, [1], {}, NaN, Infinity]) {
    assert.deepEqual(limpiar(cap, { ...avanzada, pistas: { baul: cuantas, vela: 2 } }), { ...avanzada, pistas: { vela: 2 } }, `con ${cuantas} pistas del baúl`);
  }
  for (const pistas of [null, undefined, 5, 'baul', [1, 2], ['baul']]) assert.deepEqual(limpiar(cap, { ...avanzada, pistas }), avanzada);

  // Datos dañados: siempre sale una partida válida.
  for (const basura of [null, undefined, 42, 'texto', true, [], {}, { lugar: 7, hechas: 'x', pistas: 5 }]) {
    assert.deepEqual(limpiar(cap, basura), nueva, `limpiar(${JSON.stringify(basura)}) debe dar una partida nueva`);
  }
  for (const texto of ['{esto no es json', 'null', '7', '"texto"', '[]', '{}', '{"version":1}', '{"version":1,"capitulos":"abc"}']) {
    almacen.setItem(LLAVE, texto);
    assert.deepEqual(cargar(cap, almacen), nueva, `con «${texto}» guardado se empieza de nuevo`);
    assert.equal(guardar(cap, avanzada, almacen), true, `con «${texto}» guardado se puede volver a guardar`);
    assert.deepEqual(cargar(cap, almacen), avanzada);
  }

  // Sin poder guardar (almacén roto, lleno o sin almacén), la partida sigue en la memoria…
  const lleno = { ...almacenFalso(), setItem: almacenRoto().setItem };
  for (const malo of [almacenRoto(), lleno, null]) {
    assert.equal(guardar(cap, avanzada, malo), false);
    assert.deepEqual(cargar(cap, malo), avanzada, 'si no se pudo guardar, se recuerda lo último');
    // …hasta que se puede guardar de verdad.
    const bueno = almacenFalso();
    assert.equal(guardar(cap, nueva, bueno), true);
    assert.deepEqual(cargar(cap, bueno), nueva);
    assert.deepEqual(cargar(cap, almacenRoto()), nueva, 'después de guardar bien, la memoria ya no se usa');
  }

  // Una partida de una versión más nueva no se toca: se juega solo en la memoria y ella queda como estaba.
  const futura = '{"version":2,"actual":"capitulo-1","capitulos":{"capitulo-1":{"lugar":"camarote"}},"nuevo":true}';
  const conFutura = almacenFalso();
  conFutura.setItem(LLAVE, futura);
  assert.deepEqual(cargar(cap, conFutura), nueva, 'una partida más nueva no se sabe leer: se empieza otra');
  for (const estado of [avanzada, nueva, avanzada]) {
    assert.equal(guardar(cap, estado, conFutura), false);
    assert.deepEqual(cargar(cap, conFutura), estado, 'mientras la página siga abierta, se recuerda lo jugado');
    assert.equal(conFutura.datos.get(LLAVE), futura, 'la partida más nueva no se puede tocar');
  }
  // También si aparece a media partida, porque la guardó otra pestaña.
  const compartido = almacenFalso();
  assert.equal(guardar(cap, nueva, compartido), true);
  compartido.setItem(LLAVE, futura);
  assert.equal(guardar(cap, avanzada, compartido), false);
  assert.deepEqual(cargar(cap, compartido), avanzada);
  assert.equal(compartido.datos.get(LLAVE), futura);

  // La campaña guarda en el mismo sitio, con otra llave: los acertijos no la tocan, se pueda guardar o no.
  const partidaDeCampana = '{"version":1,"lugar":"arbol","inventario":["ciruela"]}';
  for (const deLosAcertijos of [null, '{esto no es json', futura]) {
    const conCampana = almacenFalso();
    conCampana.setItem(LLAVE_CAMPANA, partidaDeCampana);
    if (deLosAcertijos) conCampana.setItem(LLAVE, deLosAcertijos);
    cargar(cap, conCampana);
    guardar(cap, avanzada, conCampana);
    cargar(cap, conCampana);
    assert.equal(conCampana.datos.get(LLAVE_CAMPANA), partidaDeCampana, 'la partida de la campaña no se toca');
  }

  // Borrar (lo hace el modo desarrollador) lo quita todo: lo guardado, sea de la versión que sea, y lo que solo estaba en la memoria.
  for (const habia of [null, futura]) {
    const conTodo = almacenFalso();
    conTodo.setItem(LLAVE_CAMPANA, partidaDeCampana);
    if (habia) conTodo.setItem(LLAVE, habia);
    assert.equal(guardar(cap, avanzada, conTodo), !habia);
    borrar(conTodo);
    assert.deepEqual(cargar(cap, conTodo), nueva, 'después de borrar se empieza de nuevo');
    assert.deepEqual([...conTodo.datos.keys()], [LLAVE_CAMPANA], 'y la partida de la campaña sigue ahí');
  }
  for (const malo of [almacenRoto(), null]) {
    guardar(cap, avanzada, malo);
    assert.doesNotThrow(() => borrar(malo));
    assert.deepEqual(cargar(cap, malo), nueva, 'también si el navegador no deja guardar');
  }
});

// ---------- 8. El propio revisor ----------

// Las tres pistas de un acertijo de prueba.
const tresPistas = () => Array.from({ length: PISTAS_POR_ACERTIJO }, () => ({ quien: 'lois', es: 'x', en: 'x' }));

// Un capítulo pequeño y correcto, distinto cada vez que se pide, para estropearlo a propósito.
function capituloDePrueba() {
  const dice = [{ es: 'x', en: 'x' }];
  const nombre = { es: 'x', en: 'x' };
  return {
    cap: {
      clave: 'de-prueba',
      numero: 1,
      nombre: { ...nombre },
      dibujo: { ancho: 540, alto: 675 },
      empieza: 'a',
      lugares: [
        {
          clave: 'a', nombre, fondo: 'fondo', salidas: [{ hacia: 'b', lado: 'derecha', donde: 600 }],
          zonas: [
            { clave: 'sol', forma: { elipse: [100, 200, 50, 50] }, mirar: dice, requiere: { momento: 'dia' } },
            { clave: 'luna', forma: { elipse: [100, 200, 50, 50] }, mirar: dice, requiere: { momento: 'noche' } },
            {
              clave: 'grupo', elegir: true, alAcertar: { clave: 'hacer', dice },
              opciones: [
                { clave: 'una', forma: { elipse: [100, 500, 50, 50] }, buena: true },
                { clave: 'otra', forma: { elipse: [300, 500, 50, 50] }, responde: dice },
              ],
            },
          ],
        },
        {
          clave: 'b', nombre, fondo: 'fondo', salidas: [{ hacia: 'a', lado: 'arriba', donde: 500 }],
          zonas: [{ clave: 'cama', forma: { elipse: [100, 200, 50, 50] }, interruptor: { cambia: 'momento', dice: [{ es: 'x', en: 'x', requiere: { momento: 'dia' } }, { es: 'y', en: 'y', requiere: { momento: 'noche' } }] } }],
        },
      ],
      metas: [{ clave: 'meta', icono: 'icono', listaCon: 'hacer' }],
      acertijos: [{ clave: 'acertar', nombre: { ...nombre }, seResuelveCon: 'hacer', pistas: tresPistas() }],
    },
    bocetos: { fondo: { piezas: [{ caja: [0, 0, 540, 675], color: 0 }, { elipse: [270, 90, 9, 9], color: 0, requiere: { momento: 'noche' } }] }, icono: { piezas: [{ linea: [[0, 0], [9, 9]], borde: 0 }] } },
  };
}

// El mismo, con un objeto y un gato: la llave se recoge en «b», y sin usarla no se puede elegir en «a».
function capituloConLlave() {
  const prueba = capituloDePrueba();
  const { cap } = prueba;
  const [a, b] = cap.lugares;
  const dice = [{ es: 'x', en: 'x' }];
  cap.objetos = [{ clave: 'llave', nombre: { es: 'x', en: 'x' }, icono: 'icono', siNoSirve: dice }];
  a.gatos = [{ clave: 'gato', imagen: 'gato-tejado', forma: { elipse: [300, 350, 50, 50] }, mirar: dice }];
  Object.assign(a.zonas[2], { requiere: { usando: 'llave' }, persigue: 'gato' });
  b.zonas.push({ clave: 'gancho', forma: { elipse: [300, 200, 50, 50] }, requiere: { sinHacer: ['descolgar'] }, acciones: [{ clave: 'descolgar', da: 'llave', dice }] });
  return prueba;
}

// El mismo, con un candado: en «a» cuelgan tres banderines, que se ven de cerca y quedan en el cuaderno, y en «b» hay una
// caja con dos ruedas. Dentro está la carta, que se queda en la bandeja, y sin abrirla no se puede elegir en «a».
function capituloConCandado() {
  const prueba = capituloDePrueba();
  const { cap, bocetos } = prueba;
  const [a, b] = cap.lugares;
  const dice = [{ es: 'x', en: 'x' }];
  const nombre = { es: 'x', en: 'x' };
  const dibujos = ['pez', 'ancla', 'concha'];
  for (const dibujo of [...dibujos, 'gota']) bocetos[dibujo] = { piezas: [{ elipse: [0, 0, 9, 9], color: 0 }] };
  cap.objetos = [{ clave: 'carta', nombre, icono: 'icono', seQueda: true, siNoSirve: dice }];
  cap.vistas = [{ clave: 'cuerda', fondo: 'fondo', banderines: [{ forma: 'punta', dibujo: 'ancla' }, { forma: 'recta', dibujo: 'concha' }, { forma: 'curva', dibujo: 'pez' }] }];
  cap.cuaderno = [{ clave: 'hoja', nombre, dibujo: 'icono' }];
  a.zonas[2].requiere = { hecho: ['abrir'] };
  a.zonas.push({ clave: 'banderines', forma: { elipse: [300, 200, 50, 50] }, vista: 'cuerda', acciones: [{ clave: 'mirarlos', dibuja: 'hoja', opcional: true, dice }] });
  b.zonas.push({
    clave: 'caja', forma: { elipse: [300, 350, 50, 50] }, mirar: dice,
    acciones: [{ clave: 'abrir', da: 'carta', dice, candado: { fondo: 'fondo', tapa: ['punta', 'recta'], dibujos, solucion: ['ancla', 'concha'], siFalla: dice } }],
  });
  return prueba;
}

// Las figuras de las estrellas de prueba, contadas desde su centro: la cruz y el arco tienen las mismas, y el tres, menos.
const FIGURAS_DE_PRUEBA = {
  arco: [[-38, -20], [-27, 12], [0, 24], [27, 12], [38, -20]],
  cruz: [[0, 0], [0, -40], [0, 40], [-40, 0], [40, 0]],
  tres: [[0, -35], [30, 25], [-30, 25]],
};
const figuraEn = (figura, x, y, e = 1) => FIGURAS_DE_PRUEBA[figura].map(([dx, dy]) => [x + dx * e, y + dy * e]);

// El mismo, con un mapa y un cielo: en «b» se recoge el mapa, que se mira de cerca. De noche enseña unas estrellas, que quedan en
// el cuaderno, y en «a» se elige ese grupo entre tres.
function capituloConEstrellas() {
  const prueba = capituloDePrueba();
  const { cap } = prueba;
  const [a, b] = cap.lugares;
  const dice = [{ es: 'x', en: 'x' }];
  const nombre = { es: 'x', en: 'x' };
  cap.objetos = [{ clave: 'mapa', nombre, icono: 'icono', seQueda: true, vista: 'papel', acciones: [{ clave: 'mirarlo', dibuja: 'hoja', dice, requiere: { momento: 'noche' } }] }];
  cap.vistas = [{ clave: 'papel', fondo: 'fondo', estrellas: figuraEn('arco', 250, 250, 2) }];
  cap.cuaderno = [{ clave: 'hoja', nombre, dibujo: 'icono' }];
  const opcion = (clave, x, figura, resto) => ({ clave, forma: { elipse: [x, 170, 50, 50] }, estrellas: figuraEn(figura, x, 170), ...resto });
  a.zonas[2] = {
    clave: 'cielo', elegir: true, requiere: { momento: 'noche' }, todaviaNo: dice,
    opciones: [opcion('una', 220, 'arco', { buena: true }), opcion('otra', 340, 'cruz', { responde: dice }), opcion('mas', 460, 'tres', { responde: dice })],
    alAcertar: { clave: 'hacer', dice, requiere: { hecho: ['mirarlo'] } },
  };
  b.zonas.push({ clave: 'gancho', forma: { elipse: [300, 200, 50, 50] }, requiere: { sinHacer: ['descolgar'] }, acciones: [{ clave: 'descolgar', da: 'mapa', dice }] });
  return prueba;
}

// El mismo, con imágenes en sus dibujos, mezcladas con las formas: en el fondo, una entre dos formas y otra que solo sale de
// noche y brilla; en el icono, una suelta. `declaradas` son las imágenes que hay en este juego de prueba.
function capituloConImagenes() {
  const prueba = capituloDePrueba();
  prueba.declaradas = {
    arte: [{ clave: 'suya', archivo: 'suya.png', juego: 'acertijos' }, { clave: 'trucha', archivo: 'trucha.png' }],
    generadas: [
      { clave: 'barco', archivo: 'barco.png', juego: 'acertijos' }, { clave: 'farol', archivo: 'farol.png', juego: 'acertijos' },
      { clave: 'mar', archivo: 'mar.jpg', juego: 'acertijos' }, { clave: 'pez', archivo: 'pez.png', juego: 'pesca' },
    ],
  };
  prueba.bocetos.fondo.piezas.splice(1, 0, { imagen: 'barco', caja: [100, 300, 200, 100], ancla: 'abajo' });
  prueba.bocetos.fondo.delante = [{ imagen: 'farol', caja: [10, 20, 30, 40], requiere: { momento: 'noche' }, brilla: true }];
  prueba.bocetos.icono.piezas = [{ imagen: 'suya', caja: [-20, -20, 40, 40], clave: 'icono' }];
  return prueba;
}

// El mismo, con lo que es la clave de un acertijo pintado después de las imágenes: en el fondo, una argolla, un banderín con su
// dibujo, una estrella de noche que brilla y dos cuerdas que se cruzan en [300, 450]. Delante, un poste sobre la punta de una.
function capituloConClaves() {
  const prueba = capituloConImagenes();
  const { fondo } = prueba.bocetos;
  const deNoche = { requiere: { momento: 'noche' }, brilla: true };
  fondo.piezas.push(
    { clave: 'argolla', elipse: [150, 350, 9, 9], borde: 0 },
    { clave: 'banderin-punta', puntos: [[380, 80], [420, 80], [400, 130]], color: 0 },
    { clave: 'dentro-ancla', linea: [[395, 100], [405, 110]], borde: 0 },
    { clave: 'estrella', puntos: [[90, 90], [110, 90], [100, 110]], color: 0, ...deNoche }
  );
  fondo.cuerdas = [
    { clave: 'larga', hasta: 'una', puntos: [[200, 400], [250, 425], [300, 450], [350, 475], [400, 500]] },
    { clave: 'corta', hasta: 'otra', puntos: [[400, 400], [350, 425], [300, 450], [250, 475], [200, 500]] },
  ];
  fondo.delante.push({ imagen: 'barco', caja: [380, 480, 40, 80] });
  return prueba;
}

// El mismo, con un comienzo que señala una zona y enciende la meta, y un final de dos pasos: el segundo, en «b», de día y con una
// vista de cerca que no abre nadie más, donde gira un timón.
function capituloConFinal() {
  const prueba = capituloDePrueba();
  const { cap, bocetos } = prueba;
  const dice = () => [{ quien: 'lois', es: 'x', en: 'x' }, { es: 'x', en: 'x' }];
  prueba.declaradas = { arte: [], generadas: [{ clave: 'rueda', archivo: 'rueda.png', juego: 'acertijos' }] };
  bocetos.cubierta = { piezas: [{ caja: [0, 0, 500, 510], color: 0, requiere: { momento: 'dia' } }, { clave: 'timon', imagen: 'rueda', caja: [100, 100, 200, 200] }] };
  cap.vistas = [{ clave: 'timon', fondo: 'cubierta' }];
  cap.entrada = [{ dice: dice() }, { senala: 'una', enciende: ['meta'], dice: dice() }];
  cap.final = [{ lugar: 'a', momento: 'noche', gesto: 'zarpar', dice: dice() }, { lugar: 'b', momento: 'dia', vista: 'timon', gesto: 'girar-timon', dice: dice() }];
  return prueba;
}

grupo('8. El revisor avisa de los errores puestos a propósito', () => {
  const revisar = ({ cap, bocetos, declaradas }) => {
    const campos = problemasDeCampos(cap, bocetos);
    return campos.length > 0 ? campos : [...problemasDeDatos(cap, bocetos, declaradas), ...problemasDeTextos(cap), ...problemasDeLaHoja(cap), ...problemasDeZonas(cap), ...problemasDeEstrellas(cap)];
  };
  // Correcto tal como está; de paso, prueba que una zona de día y otra de noche pueden compartir sitio.
  assert.deepEqual(revisar(capituloDePrueba()), []);
  assert.deepEqual(revisar(capituloConLlave()), []);
  assert.deepEqual(revisar(capituloConCandado()), []);
  assert.deepEqual(revisar(capituloConEstrellas()), []);
  assert.deepEqual(revisar(capituloConImagenes()), []);
  assert.deepEqual(revisar(capituloConClaves()), []);
  assert.deepEqual(revisar(capituloConFinal()), []);

  // Dos zonas en el mismo sitio, según sus condiciones: true si se tienen que tapar.
  const enElMismoSitio = (sol, luna) => {
    const prueba = capituloConLlave();
    [prueba.cap.lugares[0].zonas[0].requiere, prueba.cap.lugares[0].zonas[1].requiere] = [sol, luna];
    return revisar(prueba).some((problema) => problema.includes('la tapa «sol»'));
  };
  assert.equal(enElMismoSitio({ momento: 'noche' }, { momento: 'noche' }), true, 'las dos de noche');
  assert.equal(enElMismoSitio({ momento: 'dia' }, { hecho: ['hacer'] }), true, 'condiciones distintas que se pueden cumplir a la vez');
  assert.equal(enElMismoSitio({ hecho: ['hacer'] }, { hecho: ['hacer'] }), true, 'las dos después de la misma acción');
  assert.equal(enElMismoSitio(undefined, { momento: 'noche' }), true, 'una que existe siempre');
  assert.equal(enElMismoSitio({ hecho: ['hacer'] }, { sinHacer: ['hacer'] }), false, 'una después de la acción y otra antes');
  assert.equal(enElMismoSitio({ sinHacer: ['hacer'] }, { hecho: ['hacer'] }), false, 'una antes de la acción y otra después');
  assert.equal(enElMismoSitio({ lugar: 'a' }, { lugar: 'b' }), false, 'en lugares distintos');
  assert.equal(enElMismoSitio({ usando: 'llave' }, { usando: 'llave' }), true, 'las dos con el mismo objeto seleccionado');
  assert.equal(enElMismoSitio({ usando: 'llave' }, undefined), false, 'una con el objeto seleccionado y otra sin él');
  assert.equal(enElMismoSitio(undefined, { usando: 'llave' }), false, 'una sin él y otra con el objeto seleccionado');
  assert.equal(enElMismoSitio({ usando: 'llave' }, { usando: 'otra' }), false, 'con objetos distintos seleccionados');
  assert.equal(enElMismoSitio({ tiene: 'llave' }, undefined), true, 'llevar algo no quita lo que existe siempre');
  assert.equal(enElMismoSitio({ tiene: 'llave' }, { hecho: ['descolgar'] }), true, 'llevarla y haberla recogido');
  assert.equal(enElMismoSitio({ tiene: 'llave' }, { sinHacer: ['descolgar'] }), false, 'llevarla y no haberla recogido');
  assert.equal(enElMismoSitio({ sinHacer: ['descolgar'] }, { tiene: 'llave' }), false, 'no haberla recogido y llevarla');
  assert.equal(enElMismoSitio({ hecho: ['hacer'] }, { tiene: 'llave' }), false, 'cuando ya no sirve, no se lleva');
  assert.equal(enElMismoSitio({ usando: 'llave' }, { usando: 'llave', sinHacer: ['descolgar'] }), false, 'usarla sin haberla recogido');
  // Un objeto que se queda se lleva aunque ya no lo pida nada: que se haya hecho todo lo suyo no quita que se tenga.
  const conCarta = (requiere) => {
    const prueba = capituloConCandado();
    prueba.cap.lugares[0].zonas[0].requiere = { tiene: 'carta' };
    prueba.cap.lugares[0].zonas[1].requiere = requiere;
    return revisar(prueba).some((problema) => problema.includes('la tapa «sol»'));
  };
  assert.equal(conCarta({ hecho: ['hacer'] }), true, 'llevarla, después de cualquier cosa');
  assert.equal(conCarta({ sinHacer: ['abrir'] }), false, 'llevarla y no haberla sacado');

  // Un error cada vez: cómo se estropea el capítulo y qué tiene que decir el revisor.
  const errores = [
    [({ cap }) => { cap.dibujo = { ancho: 540, altp: 675 }; }, 'dibujo: falta «alto»'],
    [({ cap }) => { cap.dibujo.ancho = -540; }, '«ancho» debe ser un número mayor que cero'],
    [({ cap }) => { cap.dibujo.alto = '675'; }, '«alto» debe ser un número mayor que cero'],
    [({ cap }) => { cap.lugares[0].salidas[0].donde = 'centro'; }, '«donde» debe ser un número de 0 a 675'],
    [({ cap }) => { cap.lugares[0].salidas[0].donde = 900; }, '«donde» debe ser un número de 0 a 675'],
    [({ cap }) => { cap.lugares[1].salidas[0].donde = 600; }, '«donde» debe ser un número de 0 a 540'],
    [({ bocetos }) => { bocetos.fondo.piezas = [{ cja: [0, 0, 540, 675], color: 0 }]; }, 'pieza 1: debe tener una forma'],
    [({ bocetos }) => { bocetos.fondo.piezas[0].elipse = [9, 9, 9, 9]; }, 'y tiene 2'],
    [({ bocetos }) => { bocetos.fondo.delante = [{ caja: [0, 0, 540], color: 0 }]; }, 'pieza 3: «caja» está mal escrita'],
    [({ cap }) => { const grupoMalo = cap.lugares[0].zonas[2]; grupoMalo.alAcerta = grupoMalo.alAcertar; delete grupoMalo.alAcertar; }, 'falta «alAcertar»'],
    [({ cap }) => { cap.lugares[0].zonas = {}; }, '«zonas» debe ser una lista'],
    [({ cap }) => { cap.metas = undefined; }, 'falta «metas»'],
    [({ cap }) => { cap.lugares[1].zonas[0].interruptor.cambia = 'clima'; }, 'b, cama: «cambia» debe ser momento'],
    [({ cap }) => { delete cap.lugares[1].zonas[0].interruptor.dice; }, 'b, cama, interruptor: falta «dice»'],
    [({ cap }) => { cap.lugares[1].zonas[0].mirar = [{ es: 'x', en: 'x' }]; }, 'b, cama: el campo «mirar» no se conoce'],
    [({ cap }) => { delete cap.lugares[1].zonas[0].interruptor.dice[1].en; }, 'b, cama, interruptor: falta el texto en «en»'],
    [({ cap }) => { cap.lugares[1].zonas[0].interruptor.dice[1].requiere.momento = 'tarde'; }, 'b, cama, interruptor: «requiere.momento» debe ser dia o noche'],
    [({ cap }) => { cap.lugares[1].zonas[0].interruptor.dice[1].requiere = { momentos: 'noche' }; }, 'b, cama, interruptor, requiere: el campo «momentos» no se conoce'],
    [({ cap }) => { cap.lugares[0].zonas[0].mirar = { es: 'x', en: 'x' }; }, 'a, sol: «mirar» debe ser una lista'],
    [({ cap }) => { cap.lugares[0].zonas[0].requiere.momento = ''; }, 'a, sol: «requiere.momento» debe ser dia o noche'],
    [({ cap }) => { cap.lugares[0].zonas[0].requiere = { lugar: '' }; }, 'a, sol: «requiere» nombra el lugar «», que no existe'],
    [({ bocetos }) => { bocetos.fondo.piezas[1].requiere.momento = 'tarde'; }, 'boceto fondo, pieza 2: «requiere.momento» debe ser dia o noche'],
    [({ bocetos }) => { bocetos.fondo.piezas[1].requiere = { hecho: ['volar'] }; }, 'boceto fondo, pieza 2: «requiere» nombra la acción «volar», que no existe'],
    [({ bocetos }) => { bocetos.fondo.piezas[1].requiere = { hora: 'noche' }; }, 'boceto fondo, pieza 2, requiere: el campo «hora» no se conoce'],
    [({ bocetos }) => { bocetos.fondo.piezas[1].brilla = false; }, 'boceto fondo, pieza 2: «brilla» solo puede ser true'],
  ];
  // Los de los acertijos y sus pistas.
  const acertar = ({ cap }) => cap.acertijos[0];
  const otroAcertijo = (resto) => ({ cap }) => cap.acertijos.push({ clave: 'otro', nombre: { es: 'x', en: 'x' }, seResuelveCon: 'hacer', pistas: tresPistas(), ...resto });
  const erroresConAcertijos = [
    [({ cap }) => { delete cap.acertijos; }, 'capítulo: falta «acertijos»'],
    [({ cap }) => { cap.acertijos = { acertar: {} }; }, 'capítulo: «acertijos» debe ser una lista'],
    [(p) => { delete acertar(p).seResuelveCon; }, 'acertijo acertar: falta «seResuelveCon»'],
    [(p) => { acertar(p).seApoyaEn = ['x']; }, 'acertijo acertar: el campo «seApoyaEn» no se conoce'],
    [(p) => { acertar(p).seResuelveCon = 'volar'; }, 'acertijo acertar: «seResuelveCon» nombra la acción «volar», que no existe'],
    [(p) => { acertar(p).seResuelveCon = 'volar'; }, 'meta meta: la deja lista «hacer», que no resuelve ningún acertijo'],
    [({ cap }) => { cap.acertijos = []; }, 'meta meta: la deja lista «hacer», que no resuelve ningún acertijo'],
    [otroAcertijo(), 'acertijos «acertar» y «otro»: los dos se resuelven con «hacer», y debe ser la de uno solo'],
    [otroAcertijo({ clave: 'acertar' }), 'acertijos: la clave «acertar» está repetida'],
    [(p) => { acertar(p).requiere = { hecho: ['volar'] }; }, 'acertijo acertar: «requiere» nombra la acción «volar», que no existe'],
    [(p) => { acertar(p).requiere = { momento: 'tarde' }; }, 'acertijo acertar: «requiere.momento» debe ser dia o noche'],
    [(p) => { acertar(p).requiere = { hechas: ['hacer'] }; }, 'acertijo acertar, requiere: el campo «hechas» no se conoce'],
    [(p) => { acertar(p).requiere = { usando: 'llave' }; }, 'acertijo acertar, requiere: el campo «usando» no se conoce'],
    [(p) => { delete acertar(p).nombre.en; }, 'acertijo acertar, nombre: falta el texto en «en»'],
    [(p) => { acertar(p).pistas = 'x'; }, 'acertijo acertar: «pistas» debe ser una lista'],
    [(p) => { acertar(p).pistas.pop(); }, 'acertijo acertar: tiene 2 pistas, y deben ser 3'],
    [(p) => { acertar(p).pistas.push(...tresPistas()); }, 'acertijo acertar: tiene 6 pistas, y deben ser 3'],
    [(p) => { delete acertar(p).pistas[1].quien; }, 'acertijo acertar, pista 2: falta «quien»'],
    [(p) => { acertar(p).pistas[1].quien = 'loro'; }, 'acertijo acertar, pista 2: «loro» no es un personaje'],
    [(p) => { delete acertar(p).pistas[2].en; }, 'acertijo acertar, pista 3: falta «en»'],
    [(p) => { acertar(p).pistas[2].es = ' '; }, 'acertijo acertar, pista 3: falta el texto en «es»'],
    [(p) => { acertar(p).pistas[0].en = 'x\nx'; }, 'acertijo acertar, pista 1 (en): no debe llevar saltos de línea a mano'],
    [(p) => { acertar(p).pistas[0].en = 'x'.repeat(MAX_LETRAS + 1); }, `acertijo acertar, pista 1 (en): tiene ${MAX_LETRAS + 1} letras y el máximo es ${MAX_LETRAS}`],
    [(p) => { acertar(p).pistas[0].requiere = { momento: 'dia' }; }, 'acertijo acertar, pista 1: el campo «requiere» no se conoce'],
    // Un nombre que no cabe: ni en el título ni en el botón, o solo en el botón (29 letras: 435 de 468, y 319 de 300).
    [(p) => { acertar(p).nombre.en = 'x'.repeat(100); }, 'acertijo acertar, nombre (en): puede medir 1500 de ancho, y en el título de su página caben 468'],
    [(p) => { acertar(p).nombre.en = 'x'.repeat(100); }, 'acertijo acertar, nombre (en): puede medir 1100 de ancho, y en su botón de la hoja caben 300'],
    [(p) => { acertar(p).nombre.es = 'x'.repeat(29); }, 'acertijo acertar, nombre (es): puede medir 319 de ancho, y en su botón de la hoja caben 300'],
    // Seis palabras tan anchas que cada una ocupa su renglón, en las tres pistas: 18 renglones y dos separaciones.
    [(p) => { acertar(p).pistas.forEach((pista) => { pista.en = Array(6).fill('M'.repeat(16)).join(' '); }); }, `acertijo acertar (en): sus pistas escritas pueden medir ${18 * ALTO_TEXTO_NORMAL + 2 * HOJA_DE_PISTAS.entrePistas} de alto, y en la hoja caben `],
  ];
  // Lo mismo, con el capítulo que tiene un objeto y un gato. `gancho` es la zona donde se recoge la llave.
  const [objeto, grupoA, gancho] = [({ cap }) => cap.objetos[0], ({ cap }) => cap.lugares[0].zonas[2], ({ cap }) => cap.lugares[1].zonas[1]];
  const otraAccion = (requiere) => ({ clave: 'mirarlo', dice: [{ es: 'x', en: 'x' }], ...(requiere && { requiere }) });
  const erroresConLlave = [
    [(p) => { delete gancho(p).acciones[0].da; }, 'objeto llave: no se puede conseguir, porque ninguna acción lo «da»'],
    [(p) => { delete grupoA(p).requiere; }, 'objeto llave: no sirve para nada, porque ninguna acción lo pide'],
    [(p) => { grupoA(p).requiere.usando = 'ganzua'; }, 'a, grupo: «requiere.usando» nombra el objeto «ganzua», que no existe'],
    [(p) => { grupoA(p).requiere.usando = ''; }, 'a, grupo: «requiere.usando» nombra el objeto «», que no existe'],
    [(p) => { gancho(p).requiere = { tiene: 'ganzua' }; }, 'b, gancho: «requiere.tiene» nombra el objeto «ganzua», que no existe'],
    [(p) => { gancho(p).acciones[0].requiere = { hecho: ['volar'] }; }, 'b, gancho, descolgar: «requiere» nombra la acción «volar», que no existe'],
    [(p) => { gancho(p).acciones[0].da = 'ganzua'; }, 'b, gancho, descolgar: «da» nombra el objeto «ganzua», que no existe'],
    [(p) => { grupoA(p).alAcertar.da = 'ganzua'; }, 'a, grupo, hacer: «da» nombra el objeto «ganzua», que no existe'],
    [(p) => { p.cap.objetos.push({ ...objeto(p) }); }, 'objetos: la clave «llave» está repetida'],
    [(p) => { objeto(p).icono = 'nada'; }, 'objeto llave, icono: «nada» no es un boceto'],
    [(p) => { delete objeto(p).siNoSirve; }, 'objeto llave: falta «siNoSirve»'],
    [(p) => { delete objeto(p).nombre.en; }, 'objeto llave, nombre: falta el texto en «en»'],
    [(p) => { delete objeto(p).siNoSirve[0].en; }, 'objeto llave, siNoSirve: falta el texto en «en»'],
    [(p) => { gancho(p).acciones = []; }, 'b, gancho: «acciones» está vacía'],
    [(p) => { gancho(p).acciones[0].dibuja = 'x'; }, 'b, gancho, descolgar: «dibuja» nombra la página «x», que no existe'],
    [(p) => { p.cap.lugares[0].gatos[0].imagen = 'gato-azul'; }, 'a, gato: «gato-azul» no es una imagen'],
    [(p) => { p.cap.lugares[0].gatos[0].clave = 'sol'; }, 'a: la clave «sol» está repetida'],
    [(p) => { p.cap.lugares[0].gatos[0].requiere = { momento: 'dia' }; }, 'a, gato: el campo «requiere» no se conoce'],
    [(p) => { grupoA(p).persigue = 'perro'; }, 'a, grupo: «persigue» nombra a «perro», que no es un gato de este lugar'],
    [(p) => { p.bocetos.fondo.piezas[1].requiere = { usando: 'llave' }; }, 'boceto fondo, pieza 2, requiere: el campo «usando» no se conoce'],
    // Dos acciones de una zona que se pueden hacer a la vez.
    [(p) => { gancho(p).acciones.push(otraAccion()); }, 'b, gancho: «descolgar» y «mirarlo» se pueden hacer a la vez, y no está escrito cuál va primero'],
    [(p) => { gancho(p).acciones.push(otraAccion({ momento: 'dia' })); }, 'b, gancho: «descolgar» y «mirarlo» se pueden hacer a la vez'],
    // Con la llave en la mano, el cofre (que la pide en una de sus acciones) sí es del mismo momento que el grupo.
    [({ cap }) => { cap.lugares[0].zonas.unshift({ clave: 'cofre', forma: { elipse: [100, 500, 50, 50] }, acciones: [otraAccion({ usando: 'llave' })] }); }, 'a, una: la tapa «cofre», que está antes en la lista'],
    // También si su acción es de día y el grupo de noche: con la llave en la mano, de noche el cofre sigue respondiendo.
    [(p) => { grupoA(p).requiere.momento = 'noche'; p.cap.lugares[0].zonas.unshift({ clave: 'cofre', forma: { elipse: [100, 500, 50, 50] }, acciones: [otraAccion({ usando: 'llave', momento: 'dia' })] }); }, 'a, una: la tapa «cofre», que está antes en la lista'],
  ];
  // Lo mismo, con el capítulo que tiene un candado.
  const [cuelgan, mirarlos, abrir, elCandado] = [
    ({ cap }) => cap.vistas[0].banderines, ({ cap }) => cap.lugares[0].zonas[3], ({ cap }) => cap.lugares[1].zonas[1].acciones[0], ({ cap }) => cap.lugares[1].zonas[1].acciones[0].candado,
  ];
  const erroresConCandado = [
    // La clave no sale de los banderines.
    [(p) => { elCandado(p).solucion = ['concha', 'ancla']; }, 'b, caja, abrir: la rueda 1 se abre con «concha», pero el banderín de su forma («punta») lleva «ancla»'],
    [(p) => { elCandado(p).solucion[1] = 'pez'; }, 'b, caja, abrir: la rueda 2 se abre con «pez», pero el banderín de su forma («recta») lleva «concha»'],
    [(p) => { cuelgan(p)[0].dibujo = 'pez'; cuelgan(p)[2].dibujo = 'ancla'; }, 'b, caja, abrir: la rueda 1 se abre con «ancla», pero el banderín de su forma («punta») lleva «pez»'],
    [(p) => { elCandado(p).tapa[0] = 'rombo'; }, 'b, caja, abrir: en la tapa está pintada la forma «rombo», y ningún banderín la tiene'],
    [(p) => { delete p.cap.vistas[0].banderines; }, 'b, caja, abrir: en la tapa está pintada la forma «punta», y ningún banderín la tiene'],
    [(p) => { elCandado(p).tapa[1] = 'punta'; }, 'b, caja, abrir: en la tapa está dos veces la forma «punta»'],
    [(p) => { cuelgan(p)[2].forma = 'punta'; }, 'b, caja, abrir: hay dos banderines con la forma «punta»'],
    [(p) => { cuelgan(p)[2].dibujo = 'ancla'; }, 'b, caja, abrir: hay dos banderines con el dibujo «ancla»'],
    [(p) => { cuelgan(p)[2].dibujo = 'gota'; }, 'b, caja, abrir: las ruedas no traen «gota», el dibujo del banderín «curva»'],
    [(p) => { elCandado(p).dibujos.push('ancla'); }, 'b, caja, abrir: las ruedas traen dos veces el dibujo «ancla»'],
    [(p) => { elCandado(p).solucion.pop(); }, 'b, caja, abrir: la solución tiene 1 dibujos, y las ruedas son 2'],
    [(p) => { elCandado(p).tapa = []; }, 'b, caja, abrir: en la tapa no hay ningún banderín'],
    [(p) => { elCandado(p).tapa = ['curva']; elCandado(p).solucion = ['pez']; }, 'b, caja, abrir: las ruedas empiezan ya en la solución'],
    [(p) => { elCandado(p).dibujos[0] = 'pulpo'; }, 'b, caja, abrir, dibujos: «pulpo» no es un boceto'],
    [(p) => { elCandado(p).fondo = 'nada'; }, 'b, caja, abrir, fondo: «nada» no es un boceto'],
    // Los campos y los textos.
    [(p) => { delete elCandado(p).solucion; }, 'b, caja, abrir, candado: falta «solucion»'],
    [(p) => { elCandado(p).ruedas = 3; }, 'b, caja, abrir, candado: el campo «ruedas» no se conoce'],
    [(p) => { elCandado(p).tapa = 'punta'; }, 'b, caja, abrir, candado: «tapa» debe ser una lista'],
    [(p) => { delete elCandado(p).siFalla[0].en; }, 'b, caja, abrir, siFalla: falta el texto en «en»'],
    [(p) => { elCandado(p).siFalla = []; }, 'b, caja, abrir, siFalla: debe ser una lista con al menos una línea'],
    // Las vistas, el cuaderno y lo que se queda.
    [(p) => { mirarlos(p).vista = 'cuerdas'; }, 'a, banderines: «vista» nombra la vista «cuerdas», que no existe'],
    [(p) => { delete mirarlos(p).vista; }, 'vista cuerda: no la abre ninguna zona ni ningún objeto'],
    [(p) => { p.cap.vistas[0].fondo = 'nada'; }, 'vista cuerda, fondo: «nada» no es un boceto'],
    [(p) => { cuelgan(p)[0].dibujo = 'pulpo'; }, 'vista cuerda, banderín 1: «pulpo» no es un boceto'],
    [(p) => { delete cuelgan(p)[0].forma; }, 'vista cuerda, banderín 1: falta «forma»'],
    [(p) => { p.cap.vistas.push({ ...p.cap.vistas[0] }); }, 'vistas: la clave «cuerda» está repetida'],
    [(p) => { mirarlos(p).acciones[0].dibuja = 'hojas'; }, 'a, banderines, mirarlos: «dibuja» nombra la página «hojas», que no existe'],
    [(p) => { delete mirarlos(p).acciones[0].dibuja; }, 'página hoja: ninguna acción la «dibuja»'],
    [(p) => { p.cap.cuaderno[0].dibujo = 'nada'; }, 'página hoja, dibujo: «nada» no es un boceto'],
    [(p) => { delete p.cap.cuaderno[0].nombre.en; }, 'página hoja, nombre: falta el texto en «en»'],
    [(p) => { p.cap.cuaderno.push({ ...p.cap.cuaderno[0] }); }, 'cuaderno: la clave «hoja» está repetida'],
    [(p) => { objeto(p).seQueda = 'sí'; }, 'objeto carta: «seQueda» solo puede ser true'],
    [(p) => { delete objeto(p).seQueda; }, 'objeto carta: no sirve para nada, porque ninguna acción lo pide'],
    [(p) => { delete abrir(p).da; }, 'objeto carta: no se puede conseguir'],
  ];
  // Lo mismo, con el capítulo que tiene un mapa y un cielo con tres grupos de estrellas.
  const [mapa, papel, cielo] = [objeto, ({ cap }) => cap.vistas[0], grupoA];
  const noSonDelCielo = (n) => `vista papel: sus ${n} estrellas no son las de ningún grupo del cielo`;
  const erroresConEstrellas = [
    // Las del mapa no son las del cielo: son otras, falta una, están del revés, o son las de un grupo que no es el bueno.
    [(p) => { papel(p).estrellas = [[0, 0], [60, 0], [60, 60], [0, 60]]; }, noSonDelCielo(4)],
    [(p) => { papel(p).estrellas.pop(); }, noSonDelCielo(4)],
    [(p) => { papel(p).estrellas = papel(p).estrellas.map(([x, y]) => [x, -y]); }, noSonDelCielo(5)],
    [(p) => { papel(p).estrellas[0][1] += 30; }, noSonDelCielo(5)],
    [(p) => { cielo(p).opciones[0].estrellas = figuraEn('tres', 220, 170); }, noSonDelCielo(5)],
    [(p) => { papel(p).estrellas = figuraEn('cruz', 250, 250); }, 'vista papel: sus estrellas son las de «otra», que no es la opción buena'],
    [(p) => { delete papel(p).estrellas; }, 'a, cielo: ninguna vista enseña las estrellas que hay que buscar'],
    // Dos grupos del cielo iguales, o el mismo girado: las del mapa serían las de los dos, o no se sabría cuál es cuál.
    [(p) => { cielo(p).opciones[1].estrellas = figuraEn('arco', 340, 170); }, 'vista papel: sus estrellas son las de 2 grupos del cielo (una, otra), y deben ser las de uno solo'],
    [(p) => { cielo(p).opciones[1].estrellas = figuraEn('arco', 340, 170); }, 'a, cielo: «una» y «otra» tienen 5 estrellas y casi la misma forma: no se distinguen'],
    [(p) => { cielo(p).opciones[1].estrellas = FIGURAS_DE_PRUEBA.arco.map(([x, y]) => [340 + y, 170 + x]); }, 'a, cielo: «una» y «otra» tienen 5 estrellas y casi la misma forma: no se distinguen'],
    // Dónde están: cada una en su zona, sin nada encima, y los grupos separados.
    [(p) => { cielo(p).opciones[1].estrellas[0] = [340, 100]; }, 'a, cielo, otra, estrella 1: queda fuera de su zona'],
    [(p) => { cielo(p).opciones[1].forma = { elipse: [340, 90, 50, 50] }; cielo(p).opciones[1].estrellas = figuraEn('cruz', 340, 90); }, 'a, cielo, otra, estrella 2: queda tapada por la barra de arriba, y no se podrían contar'],
    [(p) => { cielo(p).opciones[1].forma = { elipse: [340, 230, 50, 50] }; cielo(p).opciones[1].estrellas = figuraEn('cruz', 340, 230); }, 'a, cielo, otra, estrella 3: queda tapada por la hoja del cuaderno abierto, y no se podrían contar'],
    [(p) => { cielo(p).opciones[1].forma = { elipse: [100, 90, 50, 50] }; cielo(p).opciones[1].estrellas = figuraEn('cruz', 100, 105); }, 'a, cielo, otra, estrella 2: queda tapada por el botón del cuaderno, y no se podrían contar'],
    [(p) => { p.cap.lugares[0].gatos = [{ clave: 'gato', imagen: 'gato-tejado', forma: { elipse: [380, 200, 50, 50] }, mirar: [{ es: 'x', en: 'x' }] }]; }, 'a, cielo, otra, estrella 5: queda tapada por «gato», y no se podrían contar'],
    [(p) => { cielo(p).opciones[1].forma = { elipse: [310, 170, 50, 50] }; }, 'a, cielo: «una» y «otra» se pisan'],
    [(p) => { delete cielo(p).opciones[1].estrellas; }, 'a, cielo, otra: «estrellas» debe ser una lista de tres puntos o más'],
    [(p) => { papel(p).estrellas = [[1, 2], [3, 4]]; }, 'vista papel: «estrellas» debe ser una lista de tres puntos o más'],
    [(p) => { papel(p).estrellas = 'arco'; }, 'vista papel: «estrellas» debe ser una lista'],
    // Que se puedan contar: las del mapa, dentro de su dibujo; y las de cualquier grupo, separadas unas de otras.
    [(p) => { papel(p).estrellas = figuraEn('arco', 480, 250, 2); }, 'vista papel, estrella 4: queda fuera del dibujo de la vista (500 x 510)'],
    [(p) => { papel(p).estrellas = figuraEn('arco', 250, 20, 2); }, 'vista papel, estrella 1: queda fuera del dibujo de la vista (500 x 510)'],
    [(p) => { papel(p).estrellas = figuraEn('arco', 250, 250, 8); }, 'vista papel, estrella 1: queda fuera del dibujo de la vista (500 x 510)'],
    [(p) => { papel(p).estrellas = figuraEn('arco', 250, 250, 0.2); }, 'vista papel: las estrellas 2 y 3 están a 6 una de otra, y el mínimo para distinguirlas es 28'],
    [(p) => { cielo(p).opciones[2].estrellas = figuraEn('tres', 460, 170, 0.4); }, 'a, cielo, mas: las estrellas 2 y 3 están a 24 una de otra, y el mínimo para distinguirlas es 28'],
    [(p) => { papel(p).estrellas.push([...papel(p).estrellas[0]]); }, 'vista papel: las estrellas 1 y 6 están a 0 una de otra'],
    // Lo que se dice mientras no se puede elegir.
    [(p) => { delete cielo(p).todaviaNo; }, 'a, cielo: «alAcertar» lleva «requiere», y falta «todaviaNo»'],
    [(p) => { delete cielo(p).alAcertar.requiere; }, 'a, cielo: «todaviaNo» no se diría nunca, porque «alAcertar» no lleva «requiere»'],
    [(p) => { cielo(p).todaviaNo = [{ es: 'x' }]; }, 'a, cielo, todaviaNo: falta el texto en «en»'],
    [(p) => { cielo(p).alAcertar.requiere = { hecho: ['volar'] }; }, 'a, cielo, hacer: «requiere» nombra la acción «volar», que no existe'],
    [(p) => { cielo(p).alAcertar.requiere = { usando: 'mapa' }; }, 'a, cielo, alAcertar, requiere: el campo «usando» no se conoce'],
    // Un objeto que se abre no se usa en ningún sitio.
    [(p) => { mapa(p).siNoSirve = [{ es: 'x', en: 'x' }]; }, 'objeto mapa: el campo «siNoSirve» no se conoce'],
    [(p) => { cielo(p).requiere.usando = 'mapa'; }, 'a, cielo: «requiere.usando» nombra «mapa», que se abre al tocarlo y no se puede seleccionar'],
    [(p) => { mapa(p).vista = 'papeles'; }, 'objeto mapa: «vista» nombra la vista «papeles», que no existe'],
    [(p) => { mapa(p).acciones = []; }, 'objeto mapa: «acciones» está vacía'],
    [(p) => { mapa(p).acciones[0].candado = {}; }, 'objeto mapa, mirarlo: el campo «candado» no se conoce'],
    [(p) => { mapa(p).acciones[0].dibuja = 'hojas'; }, 'objeto mapa, mirarlo: «dibuja» nombra la página «hojas», que no existe'],
    [(p) => { mapa(p).acciones[0].requiere = { momento: 'tarde' }; }, 'objeto mapa, mirarlo: «requiere.momento» debe ser dia o noche'],
    [(p) => { delete mapa(p).acciones[0].dice[0].en; }, 'objeto mapa, mirarlo: falta el texto en «en»'],
    [(p) => { mapa(p).acciones.push(otraAccion()); mapa(p).acciones[1].clave = 'olerlo'; }, 'objeto mapa: «mirarlo» y «olerlo» se pueden hacer a la vez, y no está escrito cuál va primero'],
  ];
  // Lo mismo, con el que tiene imágenes: la del barco es la pieza 2 del fondo.
  const barco = ({ bocetos }) => bocetos.fondo.piezas[1];
  const erroresConImagenes = [
    [(p) => { delete barco(p).caja; }, 'boceto fondo, pieza 2: falta «caja»'],
    [(p) => { barco(p).caja = [100, 300, 200]; }, 'boceto fondo, pieza 2: la «caja» de una imagen debe ser [x, y, ancho, alto]'],
    [(p) => { barco(p).caja = [100, 300, 200, '100']; }, 'boceto fondo, pieza 2: la «caja» de una imagen debe ser [x, y, ancho, alto]'],
    [(p) => { barco(p).caja[2] = 0; }, 'pieza 2: la «caja» de una imagen debe ser [x, y, ancho, alto], con el ancho y el alto mayores que cero'],
    [(p) => { barco(p).caja[3] = -100; }, 'pieza 2: la «caja» de una imagen debe ser [x, y, ancho, alto], con el ancho y el alto mayores que cero'],
    ...['color', 'borde', 'grosor'].map((campo) => [(p) => { barco(p)[campo] = 3; }, `boceto fondo, pieza 2: el campo «${campo}» no se conoce`]),
    [(p) => { barco(p).elipse = [200, 350, 100, 50]; }, 'boceto fondo, pieza 2: el campo «elipse» no se conoce'],
    [(p) => { barco(p).puntos = [[0, 0], [9, 0], [9, 9]]; }, 'boceto fondo, pieza 2: el campo «puntos» no se conoce'],
    [(p) => { barco(p).linea = [[0, 0], [9, 9]]; }, 'boceto fondo, pieza 2: el campo «linea» no se conoce'],
    [(p) => { barco(p).ancla = 'suelo'; }, 'boceto fondo, pieza 2: «ancla» debe ser arriba, centro, abajo, y es «suelo»'],
    [(p) => { barco(p).ancla = ''; }, 'boceto fondo, pieza 2: «ancla» debe ser arriba, centro, abajo, y es «»'],
    [({ bocetos }) => { bocetos.fondo.piezas[0].ancla = 'abajo'; }, 'boceto fondo, pieza 1: el campo «ancla» no se conoce'],
    [(p) => { barco(p).imagen = 'barca'; }, 'boceto fondo, pieza 2: la imagen «barca» no está en arte.js ni en generadas.js'],
    [(p) => { barco(p).imagen = ''; }, 'boceto fondo, pieza 2: la imagen «» no está en arte.js ni en generadas.js'],
    [(p) => { barco(p).imagen = 'pez'; }, 'boceto fondo, pieza 2: la imagen «pez» está en generadas.js, y le falta decir que es de este juego'],
    [(p) => { delete p.declaradas.generadas[0].juego; }, 'boceto fondo, pieza 2: la imagen «barco» está en generadas.js, y le falta decir que es de este juego'],
    [({ bocetos }) => { bocetos.fondo.delante[0].imagen = 'faro'; }, 'boceto fondo, pieza 4: la imagen «faro» no está en arte.js ni en generadas.js'],
    [({ bocetos }) => { bocetos.fondo.delante[0].brilla = 1; }, 'boceto fondo, pieza 4: «brilla» solo puede ser true'],
    [({ bocetos }) => { bocetos.fondo.delante[0].requiere = { momento: 'tarde' }; }, 'boceto fondo, pieza 4: «requiere.momento» debe ser dia o noche'],
    [(p) => { delete p.declaradas.arte[0].juego; }, 'boceto icono, pieza 1: la imagen «suya» está en arte.js, y le falta decir que es de este juego'],
    [(p) => { p.declaradas.arte[0].juego = 'acertijo'; }, 'boceto icono, pieza 1: la imagen «suya» está en arte.js, y le falta decir que es de este juego'],
    // Un JPG es un fondo: llena el dibujo y no tiene nada detrás.
    [(p) => { barco(p).imagen = 'mar'; }, 'boceto fondo, pieza 2: la imagen «mar» es un JPG, sin transparencia: solo sirve de fondo, y su «caja» debe ocupar todo el dibujo ([0,0,540,675])'],
    [(p) => { Object.assign(barco(p), { imagen: 'mar', caja: [0, 0, 540, 675] }); }, 'boceto fondo, pieza 2: la imagen «mar» es un fondo y va la primera'],
    [({ bocetos }) => { bocetos.icono.piezas = [{ imagen: 'mar', caja: [0, 0, 40, 40] }]; }, 'boceto icono, pieza 1: la imagen «mar» es un JPG, sin transparencia: solo sirve de fondo, y su «caja» debe ocupar todo el dibujo ([-20,-20,40,40])'],
    [(p) => { barco(p).caja[0] = 1800; }, 'boceto fondo, pieza 2: la imagen «barco» cae entera fuera de su dibujo ([0,0,540,675])'],
    [({ bocetos }) => { bocetos.icono.piezas[0].caja = [20, 0, 40, 40]; }, 'boceto icono, pieza 1: la imagen «suya» cae entera fuera de su dibujo'],
    // Una imagen con el nombre que pide el capítulo no hace de dibujo: tiene que ser la pieza de un boceto.
    [({ cap }) => { cap.lugares[0].fondo = 'suya'; }, 'a, fondo: «suya» no es un boceto'],
    [({ cap }) => { cap.metas[0].icono = 'barco'; }, 'meta meta, icono: «barco» no es un boceto'],
  ];
  // Y con el que tiene claves: `tapar` pone una imagen al final de las piezas; `delante`, delante de las cuerdas.
  const imagenEn = (caja, resto) => ({ imagen: 'barco', caja, ...resto });
  const tapar = (caja, resto) => ({ bocetos }) => bocetos.fondo.piezas.push(imagenEn(caja, resto));
  const delante = (caja, resto) => ({ bocetos }) => bocetos.fondo.delante.push(imagenEn(caja, resto));
  const TODO = [0, 0, 540, 675];
  const erroresConClaves = [
    [tapar([130, 330, 40, 40]), 'boceto fondo, pieza 8: la imagen «barco» tapa «argolla»'],
    [tapar([380, 80, 40, 60]), 'boceto fondo, pieza 8: la imagen «barco» tapa «banderin-punta», «dentro-ancla»'],
    [({ bocetos }) => { bocetos.fondo.piezas.push(bocetos.fondo.piezas.splice(1, 1)[0]); }, 'boceto fondo, pieza 7: la imagen «barco» tapa «argolla»'],
    [({ bocetos }) => { bocetos.fondo.piezas.push({ clave: 'estrella', elipse: [200, 200, 9, 9], color: 0 }, imagenEn([180, 180, 40, 40])); }, 'boceto fondo, pieza 9: la imagen «barco» tapa «estrella»'],
    [tapar([80, 70, 40, 50], { brilla: true }), 'boceto fondo, pieza 8: la imagen «barco» tapa «estrella»'],
    [({ bocetos }) => { bocetos.fondo.piezas.unshift(imagenEn([130, 330, 40, 40], { brilla: true })); }, 'boceto fondo, pieza 1: la imagen «barco» tapa «argolla»'],
    [({ bocetos }) => { bocetos.fondo.piezas[1].brilla = true; bocetos.fondo.piezas[1].caja = [280, 430, 40, 40]; }, 'boceto fondo, pieza 2: la imagen «barco» tapa el cruce de las cuerdas «larga» y «corta»'],
    [delante([280, 430, 40, 40]), 'boceto fondo, pieza 10: la imagen «barco» tapa el cruce de las cuerdas «larga» y «corta», la cuerda «larga», la cuerda «corta»'],
    [delante([230, 410, 40, 30]), 'boceto fondo, pieza 10: la imagen «barco» tapa la cuerda «larga»'],
    [delante(TODO), 'boceto fondo, pieza 10: la imagen «barco» tapa «argolla», «banderin-punta», «dentro-ancla», el cruce de las cuerdas «larga» y «corta»'],
    [({ bocetos }) => { bocetos.fondo.piezas.push({ imagen: 'mar', caja: TODO }); }, 'boceto fondo, pieza 8: la imagen «mar» es un fondo y va la primera'],
  ];
  // Y con el que tiene comienzo y final. `alEmpezar` es el segundo paso del comienzo; `enA` y `enB`, los dos del final.
  const [alEmpezar, enA, enB] = [({ cap }) => cap.entrada[1], ({ cap }) => cap.final[0], ({ cap }) => cap.final[1]];
  const erroresConFinal = [
    [({ cap }) => { delete cap.numero; }, 'capítulo: falta «numero»'],
    [({ cap }) => { cap.numero = '1'; }, 'capítulo: «numero» debe ser un número entero desde 1, y es «1»'],
    [({ cap }) => { cap.numero = 0; }, 'capítulo: «numero» debe ser un número entero desde 1, y es «0»'],
    [({ cap }) => { delete cap.nombre; }, 'capítulo: falta «nombre»'],
    [({ cap }) => { delete cap.nombre.en; }, 'capítulo, nombre: falta el texto en «en»'],
    [({ cap }) => { cap.nombre.en = 'x'.repeat(25); }, 'capítulo, nombre (en): puede medir 375 de ancho, y en el cartel de fin caben 372'],
    [({ cap }) => { cap.entrada = { dice: [] }; }, 'capítulo: «entrada» debe ser una lista'],
    [({ cap }) => { cap.entrada = []; }, 'entrada: está vacía'],
    [(p) => { alEmpezar(p).enciende = ['meta', 'faro']; }, 'entrada, paso 2: «enciende» nombra la meta «faro», que no existe'],
    [(p) => { alEmpezar(p).enciende = ['meta', 'meta']; }, 'entrada, paso 2, enciende: la clave «meta» está repetida'],
    [(p) => { alEmpezar(p).enciende = 'meta'; }, 'entrada, paso 2: «enciende» debe ser una lista'],
    [(p) => { alEmpezar(p).enciende = []; }, 'entrada, paso 2: «enciende» está vacía'],
    // Lo que se señala no existe, está en otro lugar o falta a una de las dos horas.
    [(p) => { alEmpezar(p).senala = 'baul'; }, 'entrada, paso 2: «senala» nombra «baul», que al empezar no se puede tocar en «a» de día ni de noche'],
    [(p) => { alEmpezar(p).senala = 'cama'; }, 'entrada, paso 2: «senala» nombra «cama», que al empezar no se puede tocar en «a» de día ni de noche'],
    [(p) => { alEmpezar(p).senala = 'luna'; }, 'entrada, paso 2: «senala» nombra «luna», que al empezar no se puede tocar en «a» de día'],
    [(p) => { alEmpezar(p).senala = 'sol'; }, 'entrada, paso 2: «senala» nombra «sol», que al empezar no se puede tocar en «a» de noche'],
    [(p) => { alEmpezar(p).lugar = 'b'; }, 'entrada, paso 2: el campo «lugar» no se conoce'],
    [(p) => { delete alEmpezar(p).dice; }, 'entrada, paso 2: falta «dice»'],
    [(p) => { alEmpezar(p).dice = []; }, 'entrada, paso 2: debe ser una lista con al menos una línea'],
    [(p) => { delete alEmpezar(p).dice[1].en; }, 'entrada, paso 2, línea 2: falta «en»'],
    [(p) => { alEmpezar(p).dice[0].es = ' '; }, 'entrada, paso 2: falta el texto en «es»'],
    [(p) => { alEmpezar(p).dice[0].quien = 'loro'; }, 'entrada, paso 2: «loro» no es un personaje'],
    [(p) => { alEmpezar(p).dice[0].requiere = { momento: 'dia' }; }, 'entrada, paso 2, línea 1: el campo «requiere» no se conoce'],
    [(p) => { alEmpezar(p).dice[0].en = 'x'.repeat(MAX_LETRAS + 1); }, `entrada, paso 2 (en): tiene ${MAX_LETRAS + 1} letras y el máximo es ${MAX_LETRAS}`],
    [({ cap }) => { cap.final = []; }, 'final: está vacía'],
    [(p) => { delete enA(p).lugar; }, 'final, paso 1: falta «lugar»'],
    [(p) => { enA(p).lugar = 'c'; }, 'final, paso 1: «lugar» nombra «c», que no existe'],
    [(p) => { delete enA(p).momento; }, 'final, paso 1: falta «momento»'],
    [(p) => { enA(p).momento = 'tarde'; }, 'final, paso 1: «momento» debe ser dia o noche, y es «tarde»'],
    [(p) => { enA(p).enciende = ['meta']; }, 'final, paso 1: el campo «enciende» no se conoce'],
    [(p) => { enB(p).vista = 'timones'; }, 'final, paso 2: «vista» nombra la vista «timones», que no existe'],
    [(p) => { delete enB(p).vista; delete enB(p).gesto; }, 'vista timon: no la abre ninguna zona ni ningún objeto, ni sale en el final'],
    [(p) => { enB(p).gesto = 'bailar'; }, 'final, paso 2: «gesto» debe ser girar-timon o zarpar, y es «bailar»'],
    [(p) => { enB(p).gesto = 'toString'; }, 'final, paso 2: «gesto» debe ser girar-timon o zarpar, y es «toString»'],
    [(p) => { enA(p).vista = 'timon'; }, 'final, paso 1: el gesto «zarpar» mueve el lugar, y la vista «timon» lo taparía'],
    [(p) => { enA(p).gesto = 'girar-timon'; }, "final, paso 1: el gesto «girar-timon» mueve la imagen con clave: 'timon', y el dibujo de su vista no la tiene"],
    [({ bocetos }) => { delete bocetos.cubierta.piezas[1].clave; }, "final, paso 2: el gesto «girar-timon» mueve la imagen con clave: 'timon', y el dibujo de su vista no la tiene"],
    [(p) => { delete enB(p).dice[1].es; }, 'final, paso 2, línea 2: falta «es»'],
    [(p) => { enB(p).dice[1].quien = 'capitana'; }, 'final, paso 2: «capitana» no es un personaje'],
    [(p) => { enB(p).dice[1].es = 'x\nx'; }, 'final, paso 2 (es): no debe llevar saltos de línea a mano'],
  ];
  const probar = (lista, capitulo) => {
    for (const [estropear, esperado] of lista) {
      const prueba = capitulo();
      estropear(prueba);
      const problemas = revisar(prueba);
      assert.ok(problemas.some((problema) => problema.includes(esperado)), `debía decir «${esperado}» y dijo: ${problemas.join(' / ') || 'nada'}`);
    }
  };
  probar(errores, capituloDePrueba);
  probar(erroresConAcertijos, capituloDePrueba);
  probar(erroresConLlave, capituloConLlave);
  probar(erroresConCandado, capituloConCandado);
  probar(erroresConEstrellas, capituloConEstrellas);
  probar(erroresConImagenes, capituloConImagenes);
  probar(erroresConClaves, capituloConClaves);
  probar(erroresConFinal, capituloConFinal);
  // Imágenes que no tapan nada, aunque estén cerca de una clave o en su mismo sitio.
  const sinTapar = {
    'debajo de lo que brilla': tapar([80, 70, 40, 50]),
    'de día, sobre algo que solo sale de noche': tapar([80, 70, 40, 50], { requiere: { momento: 'dia' }, brilla: true }),
    'sobre las dos puntas de una cuerda': ({ bocetos }) => bocetos.fondo.delante.push(imagenEn([180, 380, 40, 40]), imagenEn([380, 480, 40, 40])),
    'en las piezas, antes que las cuerdas': tapar([280, 430, 40, 40]),
    'al lado de la argolla': tapar([165, 330, 40, 40]),
    'un fondo de noche encima del de día': ({ bocetos }) => bocetos.fondo.piezas.splice(0, 1, { imagen: 'mar', caja: TODO }, { imagen: 'mar', caja: TODO, requiere: { momento: 'noche' } }),
  };
  for (const [que, poner] of Object.entries(sinTapar)) {
    const prueba = capituloConClaves();
    poner(prueba);
    assert.deepEqual(revisar(prueba), [], que);
  }
  // Las imágenes que sobran, contando todos los capítulos. Las de otro juego no se miran.
  const deMas = (capitulos, cambiarListas = () => {}) => {
    const { declaradas } = capituloConImagenes();
    cambiarListas(declaradas);
    return imagenesQueSobran(capitulos, declaradas).map((problema) => problema.slice(0, problema.indexOf('»') + 1));
  };
  const conMar = capituloConImagenes();
  conMar.bocetos.fondo.piezas.unshift({ imagen: 'mar', caja: TODO });
  const sinImagenes = capituloDePrueba();
  assert.deepEqual(deMas([conMar]), []);
  assert.deepEqual(deMas([sinImagenes, conMar]), [], 'basta con que la use un capítulo');
  assert.deepEqual(deMas([sinImagenes]), ['generadas.js, «barco»', 'generadas.js, «farol»', 'generadas.js, «mar»', 'arte.js, «suya»']);
  // De arte.js: un dibujo de otro juego no lleva `juego`, y el de un gato de los acertijos sí puede llevarlo.
  assert.deepEqual(deMas([conMar], ({ arte }) => { arte[1].juego = 'acertijos'; }), ['arte.js, «trucha»'], 'la pesca no la encontraría');
  assert.deepEqual(deMas([conMar], ({ arte }) => { arte[1].juego = 'pesca'; }), ['arte.js, «trucha»']);
  assert.deepEqual(deMas([conMar], ({ arte }) => { arte[0].juego = 'acertijo'; }), ['arte.js, «suya»']);
  const conGato = capituloConLlave();
  conGato.cap.lugares[0].gatos[0].imagen = 'trucha';
  assert.deepEqual(deMas([conMar, conGato], ({ arte }) => { arte[1].juego = 'acertijos'; }), [], 'la lleva un gato');
  conGato.cap.lugares[0].gatos[0].imagen = 'sobra';
  assert.deepEqual(deMas([conMar, conGato], ({ generadas }) => { generadas.push({ clave: 'sobra', archivo: 'sobra.png', juego: 'acertijos' }); }), ['generadas.js, «sobra»'], 'los gatos no se hacen con IA');
  // Si lo que es de día es el cofre entero, y no solo su acción, no tapa a lo que es de noche.
  const deDiaYDeNoche = capituloConLlave();
  grupoA(deDiaYDeNoche).requiere.momento = 'noche';
  deDiaYDeNoche.cap.lugares[0].zonas.unshift({ clave: 'cofre', forma: { elipse: [100, 500, 50, 50] }, requiere: { momento: 'dia' }, acciones: [otraAccion({ usando: 'llave' })] });
  assert.deepEqual(revisar(deDiaYDeNoche), []);
  // Dos acciones de una zona con el orden escrito, o que nunca coinciden, están bien.
  for (const requiere of [{ hecho: ['descolgar'] }, { usando: 'llave' }]) {
    const prueba = capituloConLlave();
    const zona = gancho(prueba);
    delete zona.requiere;
    zona.acciones.push(otraAccion(requiere));
    assert.deepEqual(revisar(prueba), []);
  }

  // Los banderines de un boceto: qué piezas tiene, además de una antes y otra después que no son suyas, y qué se avisa.
  const [punta, recta] = [{ forma: 'punta', dibujo: 'ancla' }, { forma: 'recta', dibujo: 'pez' }];
  const malPintados = [
    ['tal como deben', ['banderin-punta', 'dentro-ancla', 'dentro-ancla', 'banderin-recta', 'dentro-pez'], [punta, recta], []],
    ['uno sin su dibujo, en medio', ['banderin-punta', 'banderin-recta', 'dentro-pez'], [punta, recta], ['boceto cuerda: el banderín «punta» lleva pintado «nada», y debía llevar «ancla»']],
    ['uno sin su dibujo, al final', ['banderin-punta', 'dentro-ancla', 'banderin-recta'], [punta, recta], ['boceto cuerda: el banderín «recta» lleva pintado «nada», y debía llevar «pez»']],
    ['uno con el dibujo de otro', ['banderin-punta', 'dentro-pez', 'banderin-recta', 'dentro-pez'], [punta, recta], ['boceto cuerda: el banderín «punta» lleva pintado «pez», y debía llevar «ancla»']],
    ['falta uno', ['banderin-recta', 'dentro-pez'], [punta, recta], ['boceto cuerda: los banderines pintados son «recta», y los de los datos, «punta, recta»']],
    ['en una tapa, lisos', ['banderin-punta', 'banderin-recta'], [{ forma: 'punta' }, { forma: 'recta' }], []],
    ['en una tapa, uno que enseña la respuesta', ['banderin-punta', 'banderin-recta', 'dentro-pez'], [{ forma: 'punta' }, { forma: 'recta' }], ['boceto cuerda: el banderín «recta» lleva pintado «pez», y debía llevar «nada»']],
  ];
  const unaImagen = { imagen: 'barco', caja: [0, 0, 9, 9] }; // entre las demás piezas, no cambia nada de lo que se mira
  for (const [que, claves, deberia, esperados] of malPintados) {
    const piezas = ['argolla', ...claves, undefined].map((clave) => ({ elipse: [0, 0, 9, 9], color: 0, clave }));
    assert.deepEqual(banderinesMalPintados({ cuerda: { piezas } }, 'cuerda', deberia), esperados, que);
    assert.deepEqual(banderinesMalPintados({ cuerda: { piezas: piezas.flatMap((pieza) => [unaImagen, pieza]) } }, 'cuerda', deberia), esperados, `${que}, con imágenes en medio`);
  }
  assert.deepEqual(banderinesMalPintados({}, 'cuerda', [punta, recta]), [], 'si no está el boceto, ya lo dice el grupo 1');

  // Las estrellas de un boceto: las que pinta, entre otras piezas, y las que debería pintar.
  const pintada = ([x, y]) => ({ clave: 'estrella', puntos: [[x - 5, y - 5], [x + 5, y - 5], [x + 5, y + 5], [x - 5, y + 5]], color: 0 });
  const conPintadas = (puntos) => ({ cielo: { piezas: [{ caja: [0, 0, 9, 9], color: 0 }, ...puntos.flatMap((punto) => [unaImagen, pintada(punto)])] } });
  const [dos, corrida] = [[[50, 50], [90, 60]], [[90, 60], [50, 70]]];
  assert.deepEqual(estrellasMalPintadas(conPintadas([...dos].reverse()), 'cielo', dos), [], 'en cualquier orden');
  assert.deepEqual(estrellasMalPintadas(conPintadas(dos.slice(1)), 'cielo', dos), ['boceto cielo: tiene pintadas 1 estrellas, y en los datos hay 2']);
  assert.deepEqual(estrellasMalPintadas(conPintadas(corrida), 'cielo', dos), ['boceto cielo: no hay ninguna estrella pintada en [50,50], donde dicen los datos']);
  assert.deepEqual(estrellasMalPintadas({}, 'cielo', dos), [], 'si no está el boceto, ya lo dice el grupo 1');
  // Y si caben enteras, en la hoja o en el papel que haya pintado, y no se pisan. (Las pintadas de prueba miden 7 de radio.)
  const hoja = { x: 400, y: 300, ancho: 100, alto: 80 }; // su sitio en la pantalla no cuenta: el boceto se mide desde su esquina
  const conPapel = (puntos) => ({ cielo: { piezas: [{ clave: 'papel', puntos: [[20, 0], [80, 0], [80, 80], [20, 80]], color: 0 }, ...conPintadas(puntos).cielo.piezas] } });
  assert.deepEqual(estrellasMalPuestas(conPintadas(dos), 'cielo', hoja), []);
  assert.deepEqual(estrellasMalPuestas(conPintadas([[50, 50], [95, 60]]), 'cielo', hoja), ['boceto cielo: la estrella pintada en [95,60] no cabe entera en su dibujo (100 x 80)']);
  assert.deepEqual(estrellasMalPuestas(conPintadas([[50, 5], [50, 76]]), 'cielo', hoja), ['boceto cielo: la estrella pintada en [50,5] no cabe entera en su dibujo (100 x 80)', 'boceto cielo: la estrella pintada en [50,76] no cabe entera en su dibujo (100 x 80)']);
  assert.deepEqual(estrellasMalPuestas(conPapel(dos), 'cielo', hoja), ['boceto cielo: la estrella pintada en [90,60] no cabe entera en el papel']);
  assert.deepEqual(estrellasMalPuestas(conPintadas([[50, 50], [60, 50]]), 'cielo', hoja), ['boceto cielo: las estrellas pintadas en [50,50] y [60,50] se pisan']);
  assert.deepEqual(estrellasMalPuestas({}, 'cielo', hoja), [], 'si no está el boceto, ya lo dice el grupo 1');
  // Lo mismo si el papel o las estrellas son imágenes: cuenta su caja. (Las de aquí miden 10 de lado: también 7 de radio.)
  const enImagenes = (puntos) => ({ cielo: { piezas: [{ clave: 'papel', imagen: 'papel', caja: [20, 0, 60, 80] }, ...puntos.map(([x, y]) => ({ clave: 'estrella', imagen: 'brillo', caja: [x - 5, y - 5, 10, 10] }))] } });
  assert.deepEqual(estrellasMalPintadas(enImagenes(dos), 'cielo', dos), []);
  assert.deepEqual(estrellasMalPintadas(enImagenes(corrida), 'cielo', dos), ['boceto cielo: no hay ninguna estrella pintada en [50,50], donde dicen los datos']);
  assert.deepEqual(estrellasMalPuestas(enImagenes(dos), 'cielo', hoja), ['boceto cielo: la estrella pintada en [90,60] no cabe entera en el papel']);

  // Lo que queda debajo de un letrero, de la pausa o de la bandeja: qué se cambia y todos los avisos que tiene que dar.
  const tapados = [
    ['la opción buena, bajo la pausa', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [36, 40, 35, 35] }; }, ['a, una: su centro queda tapado por el botón de pausa, que se queda con el toque']],
    ['la opción buena, bajo el botón del cuaderno', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [104, 40, 35, 35] }; }, ['a, una: su centro queda tapado por el botón del cuaderno, que se queda con el toque']],
    ['la opción buena, bajo el botón de las pistas', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [172, 40, 35, 35] }; }, ['a, una: su centro queda tapado por el botón de las pistas, que se queda con el toque']],
    ['un lugar con un nombre que llega al botón de las pistas', ([a]) => { a.nombre = { es: 'x', en: 'The old lighthouse' }; }, ['a: su nombre puede medir 215 de ancho en la barra, y hasta el botón de las pistas solo hay sitio para 164']],
    ['la opción buena, bajo un letrero', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [500, 600, 35, 35] }; }, ['a, una: su centro queda tapado por el letrero hacia «b», que se queda con el toque']],
    ['un letrero más largo en inglés que en español', ([a, b]) => { b.nombre = { es: 'x', en: 'The lookout' }; a.salidas[0].donde = 560; a.zonas[2].opciones[1].forma = { elipse: [390, 560, 35, 35] }; }, ['a, otra: su centro queda tapado por el letrero hacia «b», que se queda con el toque']],
    ['dos letreros en el mismo sitio', ([a]) => { a.salidas.push({ ...a.salidas[0] }); }, ['a: el letrero hacia «b» y el letrero hacia «b» están demasiado juntos, y al tocar uno puede responder el otro']],
    ['dos letreros del mismo lado que se rozan', ([a]) => { a.salidas.push({ ...a.salidas[0], donde: 540 }); }, ['a: el letrero hacia «b» y el letrero hacia «b» están demasiado juntos, y al tocar uno puede responder el otro']],
    ['dos letreros del mismo lado, separados', ([a]) => { a.salidas.push({ ...a.salidas[0], donde: 530 }); }, []],
    ['la opción buena, bajo la bandeja', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [300, 630, 35, 35] }; }, ['a, una: su centro queda tapado por la bandeja, que se queda con el toque']],
    ['la opción buena, bajo la pestaña de la bandeja', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [60, 635, 35, 35] }; }, ['a, una: su centro queda tapado por la bandeja, que se queda con el toque']],
    ['la opción buena, donde llega la casilla levantada', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [282, 604, 35, 35] }; }, ['a, una: su centro queda tapado por la bandeja, que se queda con el toque']],
    ['la opción buena, justo encima de la bandeja', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [300, 600, 35, 35] }; }, []],
    ['un letrero sobre la bandeja', ([a]) => { a.salidas[0] = { hacia: 'b', lado: 'izquierda', donde: 600 }; }, ['a: la bandeja y el letrero hacia «b» están demasiado juntos, y al tocar uno puede responder el otro']],
    ['un letrero bajo la pausa', ([a]) => { a.salidas[0] = { hacia: 'b', lado: 'izquierda', donde: 60 }; }, ['a: el botón de pausa y el letrero hacia «b» están demasiado juntos, y al tocar uno puede responder el otro']],
  ];
  for (const [que, cambiar, esperados] of tapados) {
    const prueba = capituloDePrueba();
    cambiar(prueba.cap.lugares);
    assert.deepEqual(revisar(prueba), esperados, que);
  }
});

grupo('8b. El recorrido encuentra las trampas puestas a propósito', () => {
  // Los avisos del recorrido con el capítulo de prueba, después de cambiarle algo.
  const recorrido = (cambiar = () => {}, capitulo = capituloDePrueba) => {
    const { cap } = capitulo();
    cambiar(cap.lugares, cap);
    return problemasDelRecorrido(cap, recorrer(cap));
  };
  // Una palanca de adorno: un acertijo más, con su acción «romper».
  const dice = [{ es: 'x', en: 'x' }];
  const palanca = { clave: 'palancas', elegir: true, opciones: [{ clave: 'palanca', forma: { elipse: [300, 200, 50, 50] }, buena: true }], alAcertar: { clave: 'romper', dice } };

  // Tal como está no tiene trampas: dos lugares, de día y de noche, y el final con cada hora.
  assert.deepEqual(recorrido(), []);
  assert.equal(recorrer(capituloDePrueba().cap).length, 6);
  // El recorrido usa el interruptor: si la acción solo se puede hacer de noche, se acuesta y la hace.
  assert.deepEqual(recorrido(([a]) => { a.zonas[2].requiere = { momento: 'noche' }; }), []);

  // Dos acciones que no dependen una de otra, en el mismo lugar: el orden en que se hacen no da estados distintos.
  // Con ninguna o con una sola hecha, dos lugares y dos horas (3 x 4); con las dos se termina, y siempre en «a» (2).
  const conDos = capituloDePrueba().cap;
  conDos.lugares[0].zonas.push(palanca);
  conDos.metas.push({ clave: 'otra-meta', icono: 'icono', listaCon: 'romper' });
  assert.equal(recorrer(conDos).length, 14);
  assert.deepEqual(problemasDelRecorrido(conDos, recorrer(conDos)), []);
  // Qué distingue a dos estados: todo, menos el orden de lo hecho y las pistas. También lo que aún no existe.
  const uno = { ...crearPartida(conDos), hechas: ['hacer', 'romper'] };
  assert.equal(llaveDe(uno), llaveDe({ ...uno, hechas: ['romper', 'hacer'], pistas: { hacer: 2 } }));
  for (const cambio of [{ lugar: 'b' }, { momento: 'noche' }, { hechas: ['hacer'] }, { algoNuevo: 1 }]) assert.notEqual(llaveDe(uno), llaveDe({ ...uno, ...cambio }));

  // Con la llave: sin recogerla (4), con ella (4) y los finales, de día y de noche (2). El recorrido la recoge, vuelve y
  // la usa, y prueba también a usarla en todo lo demás y donde no hay nada.
  assert.deepEqual(recorrido(() => {}, capituloConLlave), []);
  const conLlave = recorrer(capituloConLlave().cap);
  assert.equal(conLlave.length, 10);
  assert.equal(caminoHasta(conLlave.find((nodo) => nodo.final)), 'va a «b» → toca «gancho» → va a «a» → usa «llave» en «una»');
  const usos = (lugar) => conLlave.find(({ estado }) => estado.lugar === lugar && llevados(capituloConLlave().cap, estado).length > 0).pasos.filter(({ usando }) => usando).map(({ paso, resultado }) => [paso, resultado.tipo]);
  assert.deepEqual(usos('a'), [
    ['usa «llave» en «una»', 'acierto'], ['usa «llave» en «otra»', 'error'], ['usa «llave» en «gato»', 'no-sirve'], ['usa «llave» en «sol»', 'no-sirve'], ['usa «llave» donde no hay nada', 'no-sirve'],
  ]);
  assert.deepEqual(usos('b'), [['usa «llave» en «cama»', 'no-sirve'], ['usa «llave» donde no hay nada', 'no-sirve']]);

  // Cada trampa: qué se cambia y todos los avisos que tiene que dar, ni uno más ni uno menos.
  const trampas = [
    ['un lugar sin salida', ([, b]) => { b.salidas = []; }, [
      'atasco en «b», de día: ya no se llega al final (falta: meta). Camino: va a «b»',
      'de «b» no se puede volver a «a». Camino: va a «b»',
    ]],
    // Se puede terminar, y jugando en orden no se nota: solo se atasca quien toque antes la palanca.
    ['una acción que deja de poder hacerse', ([a, b]) => { a.zonas[2].requiere = { sinHacer: ['romper'] }; b.zonas.push(palanca); }, [
      'atasco en «b», de día: ya no se llega al final (falta: meta). Camino: va a «b» → toca «palanca»',
      'atasco en «b», de noche: ya no se llega al final (falta: meta). Camino: va a «b» → toca «cama» → toca «palanca»',
      'la acción «romper» no hace falta: se puede terminar sin ella. Camino: toca «una»',
    ]],
    ['una acción necesaria que no se puede hacer', ([a, b]) => { a.zonas[2].requiere = { momento: 'noche' }; b.zonas = []; }, [
      'atasco en «a», de día: ya no se llega al final (falta: meta). Camino: nada más empezar',
      'la acción «hacer» no se puede hacer en ninguna partida',
    ]],
    ['un lugar al que no se llega', ([a]) => { a.salidas = []; }, ['a «b» no se puede llegar']],
    ['un lugar del que no se vuelve, aunque allí se termine', ([a, b]) => { b.zonas.push(a.zonas.pop()); b.salidas = []; }, ['de «b» no se puede volver a «a». Camino: va a «b»']],
    // Como un baúl que la meta se olvidó de pedir: se puede abrir, pero se termina sin abrirlo.
    ['una acción que no es de ninguna meta y no hace falta', ([a]) => { a.zonas.push(palanca); }, ['la acción «romper» no hace falta: se puede terminar sin ella. Camino: toca «una»']],
    ['la misma, y la meta sí la pide', ([a]) => { a.zonas.push(palanca); a.zonas[2].requiere = { hecho: ['romper'] }; }, []],
    ['la misma, marcada como opcional', ([a]) => { a.zonas.push({ ...palanca, alAcertar: { ...palanca.alAcertar, opcional: true } }); }, []],
    ['una acción que hace falta, marcada como opcional', ([a]) => { a.zonas.push({ ...palanca, alAcertar: { ...palanca.alAcertar, opcional: true } }); a.zonas[2].requiere = { hecho: ['romper'] }; }, [
      'la acción «romper» está marcada como opcional, pero no hay final sin ella',
    ]],
    ['algo que de noche no dice nada', ([a]) => { a.zonas[1].mirar = [{ ...dice[0], requiere: { momento: 'dia' } }]; }, [
      'a, luna: al tocarla de noche no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: va a «b» → toca «cama» → va a «a»',
    ]],
  ];
  for (const [trampa, cambiar, esperados] of trampas) assert.deepEqual(recorrido(cambiar), esperados, trampa);

  // Las trampas con objetos.
  const cosa = (i) => ({ clave: `cosa-${i}`, nombre: { es: 'x', en: 'x' }, icono: 'icono', siNoSirve: dice });
  const estante = (i) => ({ clave: `estante-${i}`, forma: { elipse: [400, 200, 50, 50] }, requiere: { sinHacer: [`tomar-${i}`] }, acciones: [{ clave: `tomar-${i}`, da: `cosa-${i}`, dice, opcional: true }] });
  // `cuantas` cosas para recoger en «a», y un pozo en «b» donde se echa cada una. Se puede terminar sin ellas, o con
  // alguna en la bandeja.
  const conCosas = (cuantas) => ([a, b], cap) => {
    const numeros = Array.from({ length: cuantas }, (_, i) => i + 1);
    cap.objetos.push(...numeros.map(cosa));
    a.zonas.push(...numeros.map(estante));
    b.zonas.push({ clave: 'pozo', forma: { elipse: [400, 400, 50, 50] }, acciones: numeros.map((i) => ({ clave: `echar-${i}`, dice, opcional: true, requiere: { usando: `cosa-${i}` } })) });
  };
  // Dos usos más de la llave, en «b». `condicion` es lo que pide cada uno además de la llave.
  const conDosUsos = (deUno, deOtro) => ([, b]) => {
    const uso = (clave, y, condicion) => ({ clave: `sitio-${clave}`, forma: { elipse: [400, y, 50, 50] }, acciones: [{ clave, dice, opcional: true, requiere: { usando: 'llave', ...condicion } }] });
    b.zonas.push(uso('limar', 350, deUno), uso('forzar', 480, deOtro));
  };
  const trampasConLlave = [
    ['cuatro objetos a la vez, que caben justo', conCosas(CABEN - 1), []],
    ['cinco objetos a la vez', conCosas(CABEN), [
      'se pueden llevar 5 objetos a la vez (cosa-1, cosa-2, cosa-3, cosa-4, llave), y en la bandeja caben 4. Camino: toca «estante-1» → toca «estante-2» → toca «estante-3» → toca «estante-4» → va a «b» → toca «gancho»',
    ]],
    ['un objeto con dos usos más, que se pueden hacer los dos', conDosUsos({}, { hecho: ['limar'] }), []],
    // Desde que se recoge ya se sabe: hacer uno impide el otro, que se queda sin hacer.
    ['un objeto con dos usos que se excluyen', conDosUsos({ sinHacer: ['forzar'] }, { sinHacer: ['limar'] }), [
      'el objeto «llave» se queda en la bandeja para siempre: desde aquí ya no se pueden hacer todas las acciones que lo piden y faltan (hacer, limar, forzar). Camino: va a «b» → toca «gancho»',
    ]],
    // Aquí depende del orden: solo se queda si se fuerza antes de limar.
    ['un objeto con un uso que otro impide después', conDosUsos({ sinHacer: ['forzar'] }, {}), [
      'el objeto «llave» se queda en la bandeja para siempre: desde aquí ya no se pueden hacer todas las acciones que lo piden y faltan (hacer, limar). Camino: va a «b» → toca «gancho» → usa «llave» en «sitio-forzar»',
    ]],
    // La llave se pide y hay quien la dé, pero recogerla pide lo que se hace con ella.
    ['un objeto que no se puede conseguir', ([, b]) => { b.zonas[1].acciones[0].requiere = { hecho: ['hacer'] }; }, [
      'atasco en «a», de día: ya no se llega al final (falta: meta). Camino: nada más empezar',
      'la acción «hacer» no se puede hacer en ninguna partida',
      'la acción «descolgar» no se puede hacer en ninguna partida',
      'el objeto «llave» no se lleva en ninguna partida: no se puede conseguir, o se consigue cuando ya no sirve',
    ]],
    ['un objeto que a alguna hora no dice nada donde no sirve', (lugares, cap) => { cap.objetos[0].siNoSirve = [{ ...dice[0], requiere: { momento: 'dia' } }]; }, [
      'objeto llave, siNoSirve en «b»: al tocarla de noche no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: va a «b» → toca «cama» → toca «gancho»',
      'objeto llave, siNoSirve en «a»: al tocarla de noche no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: va a «b» → toca «cama» → toca «gancho» → va a «a»',
    ]],
  ];
  for (const [trampa, cambiar, esperados] of trampasConLlave) assert.deepEqual(recorrido(cambiar, capituloConLlave), esperados, trampa);

  // Con el candado: sin abrirlo (dos lugares, dos horas y la página o no: 8), abierto (otros 8) y los finales (4). El
  // recorrido prueba en él su respuesta y otra que no es, y la que no es no lleva a ningún estado nuevo.
  const todoLoDelCandado = (cambiar = () => {}) => {
    const { cap } = capituloConCandado();
    cambiar(cap.lugares, cap);
    const nodos = recorrer(cap);
    return [...problemasDelRecorrido(cap, nodos), ...problemasDeCandados(cap, nodos)];
  };
  assert.deepEqual(todoLoDelCandado(), []);
  const conCandado = recorrer(capituloConCandado().cap);
  assert.equal(conCandado.length, 20);
  assert.equal(caminoHasta(conCandado.find((nodo) => nodo.final)), 'va a «b» → abre «abrir» → va a «a» → toca «una»');
  const enLaCaja = conCandado.find(({ estado }) => estado.lugar === 'b');
  assert.deepEqual(enLaCaja.pasos.filter(({ clave }) => clave === 'caja').map(({ paso, estado, resultado }) => [paso, resultado.tipo, estado === enLaCaja.estado]), [
    ['toca «caja»', 'candado', true], ['abre «abrir»', 'acierto', false], ['prueba otra cosa en «abrir»', 'error', true],
  ]);
  // Todas las combinaciones, contadas por posiciones: tres dibujos en dos ruedas son 9, y con uno repetido, 16.
  assert.equal(combinacionesDe({ tapa: ['a', 'b'], dibujos: ['x', 'y', 'z'] }).length, 9);
  const suCandado = ([, b]) => b.zonas[1].acciones[0].candado;
  const conCosasSueltas = (cuantas) => (lugares, cap) => {
    const numeros = Array.from({ length: cuantas }, (_, i) => i + 1);
    cap.objetos.push(...numeros.map((i) => ({ ...cosa(i), seQueda: true })));
    lugares[0].zonas.push(...numeros.map(estante));
  };
  const trampasConCandado = [
    ['un candado que abre con dos combinaciones', (lugares) => { suCandado(lugares).dibujos.push('ancla'); }, ['b, caja, abrir: el candado se abre con 2 combinaciones de 16, y debe abrirse con una sola']],
    ['un candado que no abre con ninguna', (lugares) => { suCandado(lugares).dibujos[1] = 'gota'; }, ['b, caja, abrir: el candado se abre con 0 combinaciones de 9, y debe abrirse con una sola']],
    ['un candado que no hace falta abrir', ([a]) => { delete a.zonas[2].requiere; }, ['la acción «abrir» no hace falta: se puede terminar sin ella. Camino: toca «una»']],
    ['un candado que al fallar de noche no dice nada', (lugares) => { suCandado(lugares).siFalla = [{ ...dice[0], requiere: { momento: 'dia' } }]; }, [
      'b, caja: al tocarla de noche no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: va a «b» → toca «cama»',
    ]],
    ['mirar los banderines sin la marca de opcional', ([a]) => { delete a.zonas[3].acciones[0].opcional; }, ['la acción «mirarlos» no hace falta: se puede terminar sin ella. Camino: va a «b» → abre «abrir» → va a «a» → toca «una»']],
    // La clave tiene que estar a la vista mientras el candado sigue cerrado, y poder quedar en el cuaderno.
    ['los banderines solo se ven con la caja abierta', ([a]) => { a.zonas[3].requiere = { hecho: ['abrir'] }; }, [
      'b, caja, abrir: su clave está en la vista «cuerda», que no se puede abrir antes que el candado: habría que acertar probando',
    ]],
    ['los banderines se ven siempre, pero solo se dibujan con la caja abierta', ([a]) => { a.zonas[3].acciones[0].requiere = { hecho: ['abrir'] }; }, [
      'b, caja, abrir: su clave se ve antes de abrirlo, pero no se puede dibujar en el cuaderno hasta después: habría que memorizarla',
    ]],
    ['los banderines solo se ven de noche, y se puede hacer de noche', ([a]) => { a.zonas[3].requiere = { momento: 'noche' }; }, []],
    ['los banderines se ven, y no hay página para ellos', ([a], cap) => { delete a.zonas[3].acciones; delete cap.cuaderno; }, []],
    // Lo que se queda no sale nunca, y eso está bien; pero ocupa su casilla.
    ['cuatro objetos que se quedan', conCosasSueltas(CABEN - 1), []],
    ['cinco objetos que se quedan', conCosasSueltas(CABEN), [
      'se pueden llevar 5 objetos a la vez (cosa-1, cosa-2, cosa-3, cosa-4, carta), y en la bandeja caben 4. Camino: toca «estante-1» → toca «estante-2» → toca «estante-3» → toca «estante-4» → va a «b» → abre «abrir»',
    ]],
  ];
  for (const [trampa, cambiar, esperados] of trampasConCandado) assert.deepEqual(todoLoDelCandado(cambiar), esperados, trampa);

  // Con el mapa: sin él, con él y con sus estrellas ya vistas, en dos lugares y a dos horas (12), y un solo final, de noche y
  // en «a». El mapa se mira de cerca, y nunca se prueba a usarlo en un sitio.
  const todoLoDelCielo = (cambiar = () => {}) => {
    const { cap } = capituloConEstrellas();
    cambiar(cap.lugares, cap);
    const nodos = recorrer(cap);
    return [...problemasDelRecorrido(cap, nodos), ...problemasDelCielo(cap, nodos)];
  };
  assert.deepEqual(todoLoDelCielo(), []);
  const conCielo = recorrer(capituloConEstrellas().cap);
  assert.equal(conCielo.length, 13);
  assert.equal(caminoHasta(conCielo.find((nodo) => nodo.final)), 'va a «b» → toca «cama» → toca «gancho» → va a «a» → mira «mapa» de cerca → toca «una»');
  const conMapa = conCielo.filter(({ estado, final }) => !final && estado.hechas.includes('descolgar'));
  assert.ok(conMapa.every(({ pasos }) => pasos.filter(({ abierto }) => abierto === 'mapa').length === 1 && !pasos.some(({ usando }) => usando)));
  const elCielo = ([a]) => a.zonas[2];
  const sinCondicion = (lugares) => { delete elCielo(lugares).alAcertar.requiere; delete elCielo(lugares).todaviaNo; };
  const aCiegas = (camino) => `a, cielo: «hacer» se puede hacer sin haber visto las estrellas de la vista «papel» («mirarlo»). Camino: ${camino}`;
  const trampasConEstrellas = [
    ['elegir las estrellas no pide nada', sinCondicion, [
      'la acción «descolgar» no hace falta: se puede terminar sin ella. Camino: va a «b» → toca «cama» → va a «a» → toca «una»',
      'la acción «mirarlo» no hace falta: se puede terminar sin ella. Camino: va a «b» → toca «cama» → va a «a» → toca «una»',
      aCiegas('va a «b» → toca «cama» → va a «a»'),
    ]],
    ['elegir las estrellas pide llevar el mapa, pero no haberlo visto de noche', (lugares) => { elCielo(lugares).alAcertar.requiere = { tiene: 'mapa' }; }, [
      'la acción «mirarlo» no hace falta: se puede terminar sin ella. Camino: va a «b» → toca «cama» → toca «gancho» → va a «a» → toca «una»',
      aCiegas('va a «b» → toca «cama» → toca «gancho» → va a «a»'),
    ]],
    // Marcarla como opcional calla el primer aviso, pero no el segundo.
    ['lo mismo, con el mapa marcado como opcional', (lugares, cap) => { elCielo(lugares).alAcertar.requiere = { tiene: 'mapa' }; cap.objetos[0].acciones[0].opcional = true; }, [aCiegas('va a «b» → toca «cama» → toca «gancho» → va a «a»')]],
    ['las estrellas se dibujan cuando ya se eligió', (lugares, cap) => { elCielo(lugares).alAcertar.requiere = { tiene: 'mapa' }; cap.objetos[0].acciones[0].requiere = { hecho: ['hacer'] }; }, [
      'la acción «mirarlo» no se puede hacer en ninguna partida',
      'a, cielo: las estrellas de la vista «papel» no se pueden dibujar en el cuaderno antes de elegir: habría que memorizarlas',
    ]],
    ['el mapa se consigue cuando ya se eligió', (lugares) => { sinCondicion(lugares); lugares[1].zonas[1].acciones[0].requiere = { hecho: ['hacer'] }; }, [
      'la acción «descolgar» no se puede hacer en ninguna partida',
      'la acción «mirarlo» no se puede hacer en ninguna partida',
      'el objeto «mapa» no se lleva en ninguna partida: no se puede conseguir, o se consigue cuando ya no sirve',
      'a, cielo: las estrellas que hay que buscar están en la vista «papel», que no se puede abrir antes de elegir',
    ]],
    ['al ver las estrellas del mapa no se dice nada', (lugares, cap) => { cap.objetos[0].acciones[0].dice = [{ ...dice[0], requiere: { momento: 'dia' } }]; }, [
      'objeto mapa: al tocarla de noche no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: va a «b» → toca «cama» → toca «gancho»',
    ]],
    ['sin haber visto el mapa, el cielo no dice nada', (lugares) => { elCielo(lugares).todaviaNo = [{ ...dice[0], requiere: { hecho: ['descolgar'] } }]; }, ['una', 'otra', 'mas'].map((cual) =>
      `a, ${cual}: al tocarla de noche no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: va a «b» → toca «cama» → va a «a»`
    )],
    ['un mapa que no se queda sale solo al verlo, y se termina igual', (lugares, cap) => { delete cap.objetos[0].seQueda; }, []],
  ];
  for (const [trampa, cambiar, esperados] of trampasConEstrellas) assert.deepEqual(todoLoDelCielo(cambiar), esperados, trampa);

  // De qué se puede pedir una pista. `acertijo` es otro más, que se resuelve con la acción `accion`.
  const loDeLosAcertijos = (cambiar = () => {}, capitulo = capituloDePrueba) => {
    const { cap } = capitulo();
    cambiar(cap.lugares, cap);
    return problemasDeAcertijos(cap, recorrer(cap));
  };
  const acertijo = (accion, resto) => ({ clave: `de-${accion}`, nombre: { es: 'x', en: 'x' }, seResuelveCon: accion, pistas: tresPistas(), ...resto });
  const esperaA = (...hecho) => (lugares, cap) => { cap.acertijos[0].requiere = { hecho }; };
  const juntas = (...cambios) => (...todo) => cambios.forEach((cambiar) => cambiar(...todo));
  const conLaCaja = (lugares, cap) => { cap.acertijos.push(acertijo('abrir')); };
  // Tal como están, en todos se puede pedir. Ir antes a por la llave, o a ver el mapa de noche, no es resolver otro acertijo.
  for (const capitulo of [capituloDePrueba, capituloConLlave, capituloConCandado, capituloConEstrellas]) assert.deepEqual(loDeLosAcertijos(() => {}, capitulo), [], capitulo.name);
  const trampasConAcertijos = [
    ['dos en cadena: el segundo espera al primero', juntas(conLaCaja, esperaA('abrir')), capituloConCandado, []],
    ['dos en cadena, y el segundo se ofrece desde el principio', conLaCaja, capituloConCandado, [
      'el acertijo «acertar» se ofrece cuando no se puede intentar: desde ahí no se llega a «hacer» sin resolver antes otro. Camino: nada más empezar',
    ]],
    ['uno que solo se ofrece de noche, y no hay otro', (lugares, cap) => { cap.acertijos[0].requiere = { momento: 'noche' }; }, capituloDePrueba, [
      'no hay ningún acertijo del que pedir una pista en «a», de día, y todavía no se ha terminado. Camino: nada más empezar',
      'el acertijo «acertar» se ofrece tarde: ya se puede hacer «hacer», que lo resuelve, y todavía no se puede pedir una pista. Camino: nada más empezar',
    ]],
    // Entre uno y otro hay un hueco: abierta la caja, no se ofrece nada hasta haber mirado los banderines.
    ['dos en cadena, y el segundo espera a algo más', juntas(conLaCaja, esperaA('abrir', 'mirarlos')), capituloConCandado, [
      'no hay ningún acertijo del que pedir una pista en «b», de día, y todavía no se ha terminado. Camino: va a «b» → abre «abrir»',
      'el acertijo «acertar» se ofrece tarde: ya se puede hacer «hacer», que lo resuelve, y todavía no se puede pedir una pista. Camino: va a «b» → abre «abrir» → va a «a»',
    ]],
    // Siempre hay otro del que pedir: solo se nota mirando este. Se resuelve desde el principio, y espera a la palanca.
    ['uno que se ofrece tarde', juntas(([a], cap) => { a.zonas.push(palanca); cap.acertijos.push(acertijo('romper')); }, esperaA('romper')), capituloDePrueba, [
      'el acertijo «acertar» se ofrece tarde: ya se puede hacer «hacer», que lo resuelve, y todavía no se puede pedir una pista. Camino: nada más empezar',
    ]],
    ['uno que espera a algo que de verdad va antes', juntas(([a], cap) => { a.zonas.push(palanca); a.zonas[2].requiere = { hecho: ['romper'] }; cap.acertijos.push(acertijo('romper')); }, esperaA('romper')), capituloDePrueba, []],
    ['uno que no se ofrece nunca', ([a], cap) => { a.zonas.push(palanca); cap.acertijos.push(acertijo('romper', { requiere: { hecho: ['romper'] } })); }, capituloDePrueba, [
      'el acertijo «de-romper» no se ofrece en ninguna partida: nunca se cumple su «requiere» mientras sigue sin resolver',
    ]],
    // La palanca sobra para terminar, pero se ofrece; y si antes se recoge la llave, ya no se puede romper.
    ['uno que deja de poder resolverse', ([a], cap) => { a.zonas.push({ ...palanca, requiere: { sinHacer: ['descolgar'] } }); cap.acertijos.push(acertijo('romper')); }, capituloConLlave, [
      'el acertijo «de-romper» se ofrece cuando no se puede intentar: desde ahí no se llega a «romper» sin resolver antes otro. Camino: va a «b» → toca «gancho»',
    ]],
    // De un atasco ya avisa el recorrido: aquí no se repite.
    ['un atasco', ([, b]) => { b.salidas = []; }, capituloDePrueba, []],
  ];
  for (const [trampa, cambiar, capitulo, esperados] of trampasConAcertijos) assert.deepEqual(loDeLosAcertijos(cambiar, capitulo), esperados, trampa);

  // El tope: con seis estados cabe justo; con uno menos no se da por bueno nada, ni siquiera lo ya recorrido.
  assert.equal(recorrer(capituloDePrueba().cap, 6).length, 6);
  assert.throws(() => recorrer(capituloDePrueba().cap, 5), /verificación incompleta: hay más de 5 estados/);
});

grupo('8c. El recorrido avisa de lo que nunca sale', () => {
  const nuncaSale = (cambiar = () => {}, capitulo = capituloDePrueba) => {
    const { cap, bocetos } = capitulo();
    cambiar(cap.lugares, bocetos, cap);
    return loQueNuncaSale(cap, bocetos, recorrer(cap));
  };
  const cuando = (requiere) => ({ es: 'z', en: 'z', requiere });
  const casos = [
    ['tal como está, todo sale', () => {}, []],
    ['una zona que espera a que se termine', ([a]) => { a.zonas[0].requiere = { hecho: ['hacer'] }; }, ['a, sol: no existe en ninguna partida, porque nunca se cumple su «requiere»']],
    ['una línea de noche en una zona de día', ([a]) => { a.zonas[0].mirar = [...a.zonas[0].mirar, cuando({ momento: 'noche' })]; }, ['a, sol, mirar: la línea 2 no se dice en ninguna partida']],
    ['una respuesta que espera a que se acierte', ([a]) => { a.zonas[2].opciones[1].responde = [...a.zonas[2].opciones[1].responde, cuando({ hecho: ['hacer'] })]; }, ['a, grupo, otra: la línea 2 no se dice en ninguna partida']],
    ['al acertar, una línea que ya la da por hecha', ([a]) => { a.zonas[2].alAcertar.dice = [cuando({ sinHacer: ['hacer'] }), cuando({ hecho: ['hacer'] })]; }, ['a, grupo, alAcertar: la línea 2 no se dice en ninguna partida']],
    // Sin la cama no se hace nunca de noche: se queda sin salir todo lo de la noche.
    ['nunca se hace de noche', ([, b]) => { b.zonas = []; }, [
      'a, luna: no existe en ninguna partida, porque nunca se cumple su «requiere»',
      'boceto fondo, pieza 2: no se pinta en ninguna partida, porque nunca se cumple su «requiere»',
    ]],
    ['una pieza que sale al terminar sí se ve', (lugares, bocetos) => { bocetos.fondo.piezas[1].requiere = { hecho: ['hacer'] }; }, []],
    ['una pieza de un icono que no sale', (lugares, bocetos) => { bocetos.icono.piezas[0].requiere = { hecho: ['hacer'], sinHacer: ['hacer'] }; }, ['boceto icono, pieza 1: no se pinta en ninguna partida, porque nunca se cumple su «requiere»']],
    ['una imagen que no sale', (lugares, bocetos) => { bocetos.fondo.piezas.push({ imagen: 'barco', caja: [0, 0, 9, 9], requiere: { hecho: ['hacer'], sinHacer: ['hacer'] } }); }, ['boceto fondo, pieza 3: no se pinta en ninguna partida, porque nunca se cumple su «requiere»']],
    ['una imagen de noche sí sale', (lugares, bocetos) => { bocetos.fondo.piezas.push({ imagen: 'barco', caja: [0, 0, 9, 9], requiere: { momento: 'noche' } }); }, []],
  ];
  for (const [que, cambiar, esperados] of casos) assert.deepEqual(nuncaSale(cambiar), esperados, que);

  const casosConLlave = [
    ['con la llave, todo sale: también lo que solo existe al usarla', () => {}, []],
    ['un gato con una línea que espera a que se termine', ([a]) => { a.gatos[0].mirar = [...a.gatos[0].mirar, cuando({ hecho: ['hacer'] })]; }, ['a, gato, mirar: la línea 2 no se dice en ninguna partida']],
    ['al recoger la llave, una línea que ya la da por recogida', ([, b]) => { const [accion] = b.zonas[1].acciones; accion.dice = [...accion.dice, cuando({ tiene: 'llave' })]; }, ['b, gancho, descolgar: la línea 2 no se dice en ninguna partida']],
    ['la llave donde no sirve, con una línea que no sale', (lugares, bocetos, cap) => { cap.objetos[0].siNoSirve = [...cap.objetos[0].siNoSirve, cuando({ sinHacer: ['descolgar'] })]; }, ['objeto llave, siNoSirve: la línea 2 no se dice en ninguna partida']],
    ['una pieza que se ve mientras se lleva la llave', (lugares, bocetos) => { bocetos.fondo.piezas[1].requiere = { tiene: 'llave' }; }, []],
  ];
  for (const [que, cambiar, esperados] of casosConLlave) assert.deepEqual(nuncaSale(cambiar, capituloConLlave), esperados, que);

  const casosConCandado = [
    ['con el candado, todo sale: también lo que se dice al fallar', () => {}, []],
    ['al fallar, una línea que espera a que se abra', ([, b]) => { const { candado } = b.zonas[1].acciones[0]; candado.siFalla = [...candado.siFalla, cuando({ hecho: ['abrir'] })]; }, ['b, caja, abrir, siFalla: la línea 2 no se dice en ninguna partida']],
    ['una pieza de una vista que no sale', (lugares, bocetos, cap) => { cap.vistas[0].fondo = 'de-cerca'; bocetos['de-cerca'] = { piezas: [{ caja: [0, 0, 9, 9], color: 0, requiere: { hecho: ['abrir'], sinHacer: ['abrir'] } }] }; }, ['boceto de-cerca, pieza 1: no se pinta en ninguna partida, porque nunca se cumple su «requiere»']],
  ];
  for (const [que, cambiar, esperados] of casosConCandado) assert.deepEqual(nuncaSale(cambiar, capituloConCandado), esperados, que);

  const casosConEstrellas = [
    ['con el mapa y el cielo, todo sale: también lo que se dice mientras no se puede elegir', () => {}, []],
    ['lo que se dice mientras no se puede elegir, con una línea que espera a que se pueda', ([a]) => { a.zonas[2].todaviaNo = [...a.zonas[2].todaviaNo, cuando({ hecho: ['mirarlo'] })]; }, ['a, cielo, todaviaNo: la línea 2 no se dice en ninguna partida']],
    ['al mirar el mapa, una línea de día en algo que se hace de noche', (lugares, bocetos, cap) => { const [accion] = cap.objetos[0].acciones; accion.dice = [...accion.dice, cuando({ momento: 'dia' })]; }, ['objeto mapa, mirarlo: la línea 2 no se dice en ninguna partida']],
  ];
  for (const [que, cambiar, esperados] of casosConEstrellas) assert.deepEqual(nuncaSale(cambiar, capituloConEstrellas), esperados, que);

  const casosConFinal = [
    ['con el comienzo y el final, todo sale', () => {}, []],
    // En «b» de noche no ocurre ningún paso, aunque jugando sí se llegue de noche a «b».
    ['una pieza de noche en una vista que solo sale en el final, de día', (lugares, bocetos) => { bocetos.cubierta.piezas[0].requiere = { momento: 'noche' }; }, ['boceto cubierta, pieza 1: no se pinta en ninguna partida, porque nunca se cumple su «requiere»']],
    ['la misma, si además la abre una zona', ([a], bocetos) => { bocetos.cubierta.piezas[0].requiere = { momento: 'noche' }; a.zonas.push({ clave: 'cartel', forma: { elipse: [300, 350, 50, 50] }, vista: 'timon' }); }, []],
    // Se termina en «a»: que ya esté hecho en «b» solo se ve en el final.
    ['una pieza de un lugar que solo se ve en el final', ([, b], bocetos) => { b.fondo = 'otro'; bocetos.otro = { piezas: [{ caja: [0, 0, 9, 9], color: 0, requiere: { hecho: ['hacer'] } }] }; }, []],
  ];
  for (const [que, cambiar, esperados] of casosConFinal) assert.deepEqual(nuncaSale(cambiar, capituloConFinal), esperados, que);
});

terminar();
