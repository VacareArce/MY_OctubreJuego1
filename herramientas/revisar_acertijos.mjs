// Revisa la aventura de acertijos: los datos del capítulo, sus textos, las reglas, todas las partidas posibles y el guardado.
//
// Uso:  node herramientas/revisar_acertijos.mjs     (también lo corre «npm run comprobar»)
//
// Usa las mismas reglas que el juego, no una copia. Sale con código 1 (y un mensaje claro) si algo falla:
//   1. Datos: no falta ni sobra ningún campo, los valores sirven y toda clave nombrada existe.
//   2. Textos: los dos idiomas, sin saltos de línea y sin pasar del largo máximo.
//   3. Zonas: caben en el dibujo, miden lo mínimo para el dedo y nada tapa su centro: ni otra zona, ni un letrero, ni la pausa.
//   4. Las cuerdas de la amarra: pocos cruces, y la del barco va de su argolla al poste bueno.
//   5. Reglas: no cambian lo que reciben, equivocarse no cambia nada y acertar cumple la meta.
//   6. El recorrido: prueba todo lo que se puede hacer, en cualquier orden; desde cualquier punto se llega al final
//      y no hay nada escrito o dibujado que no salga nunca.
//   7. Guardado: ida y vuelta, claves que ya no existen, datos dañados, almacén roto y partidas de una versión más nueva.
//   8. El propio revisor: con un capítulo de prueba y un error o una trampa a propósito cada vez, avisa.
//
// No comprueba lo que solo se ve jugando: que un acertijo se entienda, divierta o se lea bien en el teléfono.
import assert from 'node:assert/strict';
import { ANCHO, ALTO, LETRA, TOQUE_MINIMO } from '../src/comun/config.js';
import { ARTE } from '../src/comun/arte.js';
import { GENERADAS } from '../src/comun/generadas.js';
import { IDIOMAS } from '../src/comun/idioma.js';
import { cajaDe, contiene } from '../src/comun/formas.js';
import { MARGEN_ROTULO } from '../src/comun/interfaz.js';
import { PERSONAJE } from '../src/juegos/aventura/personajes.js';
import { CAPITULO_1 } from '../src/juegos/acertijos/capitulos/capitulo-1.js';
import { BOCETOS_1 } from '../src/juegos/acertijos/capitulos/capitulo-1-bocetos.js';
import { crucesDe } from '../src/juegos/acertijos/cuerdas.js';
import { encajar } from '../src/juegos/acertijos/encaje.js';
import { textoDeSalida, toqueDePausa, toqueDeSalida } from '../src/juegos/acertijos/letreros.js';
import { accionesDe, crearPartida, irA, lugarDe, metas, MOMENTOS, seCumple, terminado, tocar, zonaEn, zonasDe } from '../src/juegos/acertijos/reglas.js';
import { cargar, guardar, limpiar, LLAVE } from '../src/juegos/acertijos/guardado.js';
import { LLAVE as LLAVE_CAMPANA } from '../src/juegos/aventura/guardado.js';
import { almacenFalso, almacenRoto, grupo, sinProblemas, terminar } from './ayudas_de_revision.mjs';

const MAX_LETRAS = 110; // letras por línea de diálogo, como en la campaña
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

// Qué campos lleva cada cosa. Un campo mal escrito no da error al jugar: simplemente no hace nada.
// Por eso se revisa que estén los obligatorios y que no haya ninguno que no se conozca.
const CAMPOS = {
  capitulo: { obligatorios: ['clave', 'dibujo', 'empieza', 'lugares', 'metas'] },
  dibujo: { obligatorios: ['ancho', 'alto'] },
  lugar: { obligatorios: ['clave', 'nombre', 'fondo', 'salidas', 'zonas'] },
  salida: { obligatorios: ['hacia', 'lado', 'donde'] },
  zona: { obligatorios: ['clave', 'forma', 'mirar'], opcionales: ['requiere'] },
  zonaConInterruptor: { obligatorios: ['clave', 'forma', 'interruptor'], opcionales: ['requiere'] },
  interruptor: { obligatorios: ['cambia', 'dice'] },
  grupo: { obligatorios: ['clave', 'elegir', 'opciones', 'alAcertar'], opcionales: ['mirar', 'requiere'] },
  buena: { obligatorios: ['clave', 'forma', 'buena'] },
  otra: { obligatorios: ['clave', 'forma', 'responde'] },
  accion: { obligatorios: ['clave', 'dice'] },
  requiere: { obligatorios: [], opcionales: ['lugar', 'momento', 'hecho', 'sinHacer'] },
  meta: { obligatorios: ['clave', 'icono', 'listaCon'] },
  linea: { obligatorios: ['es', 'en'], opcionales: ['quien', 'requiere'] },
  boceto: { obligatorios: ['piezas'], opcionales: ['cuerdas', 'cruces', 'suelo', 'delante'] },
  pieza: { obligatorios: [], opcionales: ['clave', 'requiere', 'caja', 'elipse', 'puntos', 'linea', 'color', 'borde', 'grosor'] },
};
// Los campos que tienen que ser una lista.
const LISTAS = ['lugares', 'metas', 'salidas', 'zonas', 'opciones', 'mirar', 'responde', 'dice', 'hecho', 'sinHacer', 'piezas', 'cuerdas', 'cruces', 'delante'];

// Las formas que se pueden escribir y cómo se sabe que cada una está bien escrita.
const cuatroNumeros = (valor) => Array.isArray(valor) && valor.length === 4 && valor.every(Number.isFinite);
const puntosDesde = (minimo) => (valor) => Array.isArray(valor) && valor.length >= minimo && valor.every((punto) => punto?.length === 2 && punto.every(Number.isFinite));
const FORMAS = { caja: cuatroNumeros, elipse: cuatroNumeros, puntos: puntosDesde(3), linea: puntosDesde(2) };

// Los capítulos que se revisan, con sus bocetos.
const CAPITULOS = [{ cap: CAPITULO_1, bocetos: BOCETOS_1 }];

// Las imágenes que el juego carga y que pueden reemplazar a un boceto.
const imagenes = new Set([...ARTE, ...GENERADAS].map((imagen) => imagen.clave));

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
    ...(zona.opciones ?? []).map((opcion) => [`${donde}, ${opcion.clave}`, opcion.responde]),
  ].filter(([, lineas]) => lineas);
}

// Todo lo que se dice en un capítulo, igual.
const dialogosDe = (cap) => cap.lugares.flatMap((lugar) => lugar.zonas.flatMap((zona) => dialogosDeZona(lugar, zona)));

// Todas las piezas de los bocetos: [[dónde está, pieza, clave de su boceto], …].
function piezasDe(bocetos) {
  return Object.entries(bocetos).flatMap(([clave, { piezas, delante = [] }]) => [...piezas, ...delante].map((pieza, i) => [`boceto ${clave}, pieza ${i + 1}`, pieza, clave]));
}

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

  if (cap.dibujo !== undefined) revisar('dibujo', cap.dibujo, 'capítulo, dibujo');
  for (const lugar of lista(cap.lugares)) {
    revisar('lugar', lugar, `lugar ${lugar?.clave}`);
    for (const salida of lista(lugar?.salidas)) revisar('salida', salida, `${lugar.clave}, salida`);
    for (const zona of lista(lugar?.zonas)) {
      const donde = `${lugar.clave}, ${zona?.clave}`;
      const conInterruptor = zona?.interruptor !== undefined;
      revisar(zona?.elegir ? 'grupo' : conInterruptor ? 'zonaConInterruptor' : 'zona', zona, donde);
      if (zona?.requiere !== undefined) revisar('requiere', zona.requiere, `${donde}, requiere`);
      if (zona?.alAcertar !== undefined) revisar('accion', zona.alAcertar, `${donde}, alAcertar`);
      if (conInterruptor) revisar('interruptor', zona.interruptor, `${donde}, interruptor`);
      for (const opcion of lista(zona?.opciones)) revisar(opcion?.buena ? 'buena' : 'otra', opcion, `${donde}, ${opcion?.clave}`);
    }
  }
  for (const meta of lista(cap.metas)) revisar('meta', meta, `meta ${meta?.clave}`);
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
      revisar('pieza', pieza, donde);
      if (pieza?.requiere !== undefined) revisar('requiere', pieza.requiere, `${donde}, requiere`);
      const formas = Object.keys(FORMAS).filter((forma) => pieza?.[forma] !== undefined);
      if (formas.length !== 1) problemas.push(`${donde}: debe tener una forma (${Object.keys(FORMAS).join(', ')}), y tiene ${formas.length}`);
      for (const forma of formas) if (!FORMAS[forma](pieza[forma])) problemas.push(`${donde}: «${forma}» está mal escrita`);
    });
  }
  return problemas;
}

// Los valores: que sirvan y que toda clave nombrada exista.
function problemasDeDatos(cap, bocetos) {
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
  };
  const revisarDibujo = (clave, donde) => {
    if (!imagenes.has(clave) && !bocetos[clave]) problemas.push(`${donde}: «${clave}» no es una imagen (arte.js, generadas.js) ni un boceto`);
  };

  for (const medida of ['ancho', 'alto']) {
    if (!(Number.isFinite(cap.dibujo[medida]) && cap.dibujo[medida] > 0)) problemas.push(`capítulo, dibujo: «${medida}» debe ser un número mayor que cero`);
  }
  if (!lugarDe(cap, cap.empieza)) problemas.push(`empieza en «${cap.empieza}», que no es un lugar`);
  problemas.push(...repetidas(cap.lugares.map((lugar) => lugar.clave), 'lugares'), ...repetidas(acciones, 'acciones'));

  for (const lugar of cap.lugares) {
    revisarDibujo(lugar.fondo, `${lugar.clave}, fondo`);
    // Las opciones de un grupo se tocan igual que las zonas: sus claves tampoco se repiten.
    problemas.push(...repetidas(lugar.zonas.flatMap((zona) => [zona.clave, ...(zona.opciones ?? []).map((opcion) => opcion.clave)]), lugar.clave));
    for (const { hacia, lado, donde } of lugar.salidas) {
      const salida = `${lugar.clave}, salida hacia «${hacia}»`;
      if (!lugarDe(cap, hacia)) problemas.push(`${salida}: no lleva a ningún lugar`);
      if (!LADOS.includes(lado)) problemas.push(`${salida}: el lado «${lado}» no vale (${LADOS.join(', ')})`);
      // `donde` es una altura en los lados izquierdo y derecho, y una distancia desde la izquierda en los otros.
      const largo = ['izquierda', 'derecha'].includes(lado) ? cap.dibujo.alto : cap.dibujo.ancho;
      if (!(Number.isFinite(donde) && donde >= 0 && donde <= largo)) problemas.push(`${salida}: «donde» debe ser un número de 0 a ${largo}, y es «${donde}»`);
    }
    for (const zona of lugar.zonas) {
      const donde = `${lugar.clave}, ${zona.clave}`;
      revisarRequiere(zona.requiere, donde);
      if (zona.interruptor && !CAMBIOS.includes(zona.interruptor.cambia)) problemas.push(`${donde}: «cambia» debe ser ${CAMBIOS.join(' o ')}, y es «${zona.interruptor.cambia}»`);
      if (!zona.elegir) continue;
      const buenas = zona.opciones.filter((opcion) => opcion.buena).length;
      if (buenas !== 1) problemas.push(`${donde}: tiene ${buenas} opciones buenas, y debe tener una sola`);
    }
  }

  for (const [donde, lineas] of dialogosDe(cap)) lineas.forEach((linea) => revisarRequiere(linea?.requiere, donde));
  for (const [donde, pieza] of piezasDe(bocetos)) revisarRequiere(pieza.requiere, donde);

  if (cap.metas.length === 0) problemas.push('no hay ninguna meta: el capítulo estaría terminado al empezar');
  problemas.push(...repetidas(cap.metas.map((meta) => meta.clave), 'metas'));
  for (const meta of cap.metas) {
    revisarDibujo(meta.icono, `meta ${meta.clave}, icono`);
    if (!acciones.includes(meta.listaCon)) problemas.push(`meta ${meta.clave}: ninguna acción se llama «${meta.listaCon}»`);
  }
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
  cap.lugares.forEach((lugar) => revisarTexto(lugar.nombre, `${lugar.clave}, nombre`));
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
function seExcluyen(una = {}, otra = {}) {
  const distinto = (campo) => una[campo] && otra[campo] && una[campo] !== otra[campo];
  const choca = (hechas = [], sinHacer = []) => hechas.some((accion) => sinHacer.includes(accion));
  return distinto('momento') || distinto('lugar') || choca(una.hecho, otra.sinHacer) || choca(otra.hecho, una.sinHacer);
}

// Lo que mide, como mucho, el papel del letrero de una salida: el del nombre más largo de los dos idiomas.
function papelDeSalida(cap, salida) {
  const anchoDe = (texto) =>
    [...texto].reduce((suma, letra) => suma + (letra === ' ' ? ANCHO_LETRA.espacio : letra === 'm' || letra !== letra.toLowerCase() ? ANCHO_LETRA.grande : ANCHO_LETRA.normal), 0);
  const nombre = lugarDe(cap, salida.hacia)?.nombre;
  const anchos = IDIOMAS.map(({ clave: idioma }) => anchoDe(textoDeSalida(salida, nombre?.[idioma] ?? '')));
  return { ancho: Math.max(...anchos) * LETRA.chica + MARGEN_ROTULO.ancho, alto: ALTO_TEXTO + MARGEN_ROTULO.alto };
}

// Lo que va por encima del dibujo y se queda con los toques: el botón de pausa y los letreros de las salidas.
//   que = cómo se nombra en un aviso; caja = el rectángulo de la pantalla que responde por él.
function loDeEncima(cap, lugar) {
  const encaje = encajar(cap.dibujo);
  const letreros = lugar.salidas.map((salida) => {
    const { ancho, alto } = papelDeSalida(cap, salida);
    return { que: `el letrero hacia «${salida.hacia}»`, caja: toqueDeSalida(salida, ancho, alto, encaje) };
  });
  return [{ que: 'el botón de pausa', caja: toqueDePausa() }, ...letreros];
}

const dentroDeCaja = (caja, { x, y }) => x >= caja.x && x <= caja.x + caja.ancho && y >= caja.y && y <= caja.y + caja.alto;
const sePisan = (una, otra) => una.x < otra.x + otra.ancho && otra.x < una.x + una.ancho && una.y < otra.y + otra.alto && otra.y < una.y + una.alto;

// Las zonas: que quepan en el dibujo, que se acierten con el dedo y que nada las tape: ni otra zona, ni la
// pausa, ni un letrero. Tampoco pueden pisarse entre sí los letreros y la pausa.
function problemasDeZonas(cap) {
  const problemas = [];
  const { escala, aPantalla } = encajar(cap.dibujo);
  for (const lugar of cap.lugares) {
    const encima = loDeEncima(cap, lugar);
    encima.forEach((uno, i) => {
      const otro = encima.slice(0, i).find((anterior) => sePisan(uno.caja, anterior.caja));
      if (otro) problemas.push(`${lugar.clave}: ${otro.que} y ${uno.que} están demasiado juntos, y al tocar uno puede responder el otro`);
    });
    // Cada cosa que se toca, con el `requiere` que decide si existe. Las que están mal escritas se apartan.
    const zonas = lugar.zonas
      .flatMap((zona) => (zona.opciones ?? [zona]).map(({ clave, forma }) => ({ clave, forma, requiere: zona.requiere })))
      .filter(({ clave, forma }) => {
        const bienEscrita = forma?.elipse ? FORMAS.elipse(forma.elipse) : FORMAS.puntos(forma?.puntos);
        if (!bienEscrita) problemas.push(`${lugar.clave}, ${clave}: la forma debe ser { elipse: [x, y, radioX, radioY] } o { puntos: [[x, y], …] } con tres puntos o más`);
        return bienEscrita;
      });
    zonas.forEach(({ clave, forma, requiere }, i) => {
      const donde = `${lugar.clave}, ${clave}`;
      const caja = cajaDe(forma);
      if (caja.x < 0 || caja.y < 0 || caja.x + caja.ancho > cap.dibujo.ancho || caja.y + caja.alto > cap.dibujo.alto) {
        problemas.push(`${donde}: se sale del dibujo (${cap.dibujo.ancho} x ${cap.dibujo.alto})`);
      }
      // El dedo toca la pantalla: el tamaño se mira ya pasado a ella.
      const lado = Math.min(caja.ancho, caja.alto) * escala;
      if (lado < TOQUE_MINIMO) problemas.push(`${donde}: mide ${Math.round(lado)} en la pantalla y el mínimo para el dedo es ${TOQUE_MINIMO}`);
      // Gana la primera de la lista: si una anterior cubre el centro de esta, no se podría tocar bien.
      // Dos que no pueden existir a la vez (una de día y otra de noche) sí pueden compartir sitio.
      const tapa = zonas.slice(0, i).find((otra) => !seExcluyen(otra.requiere, requiere) && contiene(otra.forma, caja.cx, caja.cy));
      if (tapa) problemas.push(`${donde}: la tapa «${tapa.clave}», que está antes en la lista`);
      const papel = encima.find((uno) => dentroDeCaja(uno.caja, aPantalla(caja.cx, caja.cy)));
      if (papel) problemas.push(`${donde}: su centro queda tapado por ${papel.que}, que se queda con el toque`);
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

// Todo lo que se puede hacer en un estado: ir por cada salida y tocar cada zona, cada opción y cada interruptor.
// Lo que pasa lo dicen las reglas del juego. De un toque sale también su `clave` y el `resultado`.
// Da por hecho que el dedo llega a todo: que nada esté tapado lo mira el grupo 3.
function pasosDesde(cap, estado) {
  return [
    ...lugarDe(cap, estado.lugar).salidas.map(({ hacia }) => ({ paso: `va a «${hacia}»`, estado: irA(cap, estado, hacia) })),
    ...zonasDe(cap, estado).map(({ clave }) => ({ paso: `toca «${clave}»`, clave, ...tocar(cap, estado, clave) })),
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

// Los nodos desde los que se puede llegar a alguno que cumpla `esDestino`. Se busca hacia atrás, desde el destino.
function lleganA(nodos, esDestino) {
  const llegan = new Set(nodos.filter(esDestino));
  for (const nodo of llegan) nodo.anteriores.forEach((anterior) => llegan.add(anterior));
  return llegan;
}

// Lo que hay que hacer para llegar a un nodo, desde el inicio. Es uno de los caminos más cortos.
function caminoHasta(nodo) {
  const pasos = [];
  for (let actual = nodo; actual.viene; actual = actual.viene) pasos.unshift(actual.paso);
  return pasos.join(' → ') || 'nada más empezar';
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

  // Cada acertijo hace falta: no hay ningún final al que se llegue sin su acción. (Hoy todas las acciones son
  // de un acertijo. Cuando lleguen las que no lo son, en la etapa 3, aquí se mirarán solo las de los acertijos.)
  for (const accion of accionesDe(cap)) {
    if (!nodos.some((nodo) => nodo.estado.hechas.includes(accion))) {
      problemas.push(`la acción «${accion}» no se puede hacer en ninguna partida`);
      continue;
    }
    const sinElla = nodos.find((nodo) => nodo.final && !nodo.estado.hechas.includes(accion));
    if (sinElla) problemas.push(`la acción «${accion}» no hace falta: se puede terminar sin ella. Camino: ${caminoHasta(sinElla)}`);
  }

  // Al tocar algo que habla, siempre queda alguna línea que decir. De cada zona se avisa una sola vez.
  const mudas = new Set();
  for (const nodo of nodos) {
    for (const { clave, resultado } of nodo.pasos) {
      const zona = `${nodo.estado.lugar}, ${clave}`;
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
  for (const lugar of cap.lugares) {
    // Con el capítulo terminado ya no se toca nada: esos estados no cuentan para las zonas.
    const aqui = nodos.filter((nodo) => !nodo.final && nodo.estado.lugar === lugar.clave);
    if (aqui.length === 0) continue; // si no se puede llegar, ya lo dice problemasDelRecorrido
    for (const zona of lugar.zonas) {
      if (!aqui.some((nodo) => seCumple(cap, nodo.estado, zona.requiere))) {
        problemas.push(`${lugar.clave}, ${zona.clave}: no existe en ninguna partida, porque nunca se cumple su «requiere»`);
        continue;
      }
      for (const [donde, lineas] of dialogosDeZona(lugar, zona)) {
        lineas.forEach((linea, i) => {
          if (!dichas.has(linea)) problemas.push(`${donde}: la línea ${i + 1} no se dice en ninguna partida`);
        });
      }
    }
  }
  // Una pieza sí se ve con el capítulo terminado. La de un fondo, en su lugar; la del icono de una meta, en todos.
  for (const [donde, { requiere }, boceto] of piezasDe(bocetos)) {
    if (!requiere) continue;
    const esIcono = cap.metas.some((meta) => meta.icono === boceto);
    const seVe = nodos.filter(({ estado }) => esIcono || lugarDe(cap, estado.lugar).fondo === boceto);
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
  grupoConCampos(`2. Textos de «${cap.clave}»`, () => sinProblemas(problemasDeTextos(cap), `Hay textos por corregir en ${cap.clave}:`));
  grupoConCampos(`3. Zonas de «${cap.clave}»`, () => sinProblemas(problemasDeZonas(cap), `Hay zonas por corregir en ${cap.clave}:`));
}

// ---------- 4. Las cuerdas de la amarra ----------

// Solo se puede comprobar mientras el muelle sea un boceto. Con una imagen en su lugar, que la cuerda del
// barco llegue al poste bueno hay que mirarlo jugando.
if (BOCETOS_1['capitulo-1-muelle']) grupoConCampos('4. Las cuerdas de la amarra', () => {
  const { piezas, cuerdas, cruces } = BOCETOS_1['capitulo-1-muelle'];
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
  assert.ok(contiene(argolla, ...delBarco.puntos[0]), `la cuerda «barco» empieza en [${delBarco.puntos[0]}], fuera de la argolla del barco`);
  assert.equal(delBarco.hasta, opciones.find((opcion) => opcion.buena).clave, 'la cuerda del barco debe llegar al poste bueno');

  // Los cruces que de verdad hay en el dibujo son los que dicen los datos.
  const pareja = (claves) => [...claves].sort().join(' y ');
  const hay = crucesDe(cuerdas);
  assert.ok(hay.length <= MAX_CRUCES, `las cuerdas se cruzan ${hay.length} veces, y el máximo es ${MAX_CRUCES}`);
  assert.deepEqual(hay.map((cruce) => pareja(cruce.entre)).sort(), cruces.map((cruce) => pareja([cruce.encima, cruce.debajo])).sort(), 'los cruces dibujados no son los que dice `cruces`');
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

// ---------- 5. Reglas ----------

grupoConCampos('5. Reglas', () => {
  // Con todo congelado, una regla que cambie lo que recibe no pasa de aquí.
  const cap = congelar(CAPITULO_1);
  const inicio = congelar(crearPartida(cap));
  assert.deepEqual(inicio, { lugar: 'muelle', momento: 'dia', hechas: [], pistas: {} });
  assert.deepEqual(metas(cap, inicio), [{ clave: 'amarra', icono: 'meta-amarra', lista: false }]);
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
  assert.equal(metas(cap, acierto.estado)[0].lista, true);
  assert.equal(terminado(cap, acierto.estado), true);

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

grupo('5b. El encaje del dibujo en la pantalla', () => {
  // Con el dibujo de hoy no cambia nada; con uno más alto, cabe entero, centrado, y un toque vuelve a su sitio.
  assert.deepEqual(encajar({ ancho: ANCHO, alto: ALTO }).aPantalla(100, 515), { x: 100, y: 515 });
  const alto = encajar({ ancho: 540, alto: 1080 });
  assert.equal(alto.escala, ALTO / 1080);
  assert.deepEqual(alto.aPantalla(270, 0), { x: ANCHO / 2, y: 0 });
  assert.deepEqual(alto.aPantalla(270, 1080), { x: ANCHO / 2, y: ALTO });
  const ida = alto.aPantalla(123, 456);
  const vuelta = alto.aDibujo(ida.x, ida.y);
  assert.ok(Math.abs(vuelta.x - 123) < 1e-9 && Math.abs(vuelta.y - 456) < 1e-9, 'ir a la pantalla y volver da el mismo punto');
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
    sinProblemas([...problemasDelRecorrido(cap, nodos), ...loQueNuncaSale(cap, bocetos, nodos)], `Hay cosas por corregir en las partidas de ${cap.clave}:`);
  });
}

// ---------- 7. Guardado ----------

grupoConCampos('7. Guardado', () => {
  const cap = CAPITULO_1;
  const nueva = crearPartida(cap);
  const avanzada = { ...nueva, lugar: 'cubierta', hechas: ['soltar-amarra'] };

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

  // Guardar un capítulo no toca lo guardado de otro.
  const otro = { ...cap, clave: 'otro-capitulo' };
  guardar(otro, nueva, almacen);
  assert.deepEqual(cargar(cap, almacen), avanzada);
  assert.equal(JSON.parse(almacen.datos.get(LLAVE)).actual, 'otro-capitulo');

  // Claves que ya no existen: se quitan y lo demás se conserva.
  const vieja = { lugar: 'lugar-fantasma', momento: 'tarde', hechas: ['accion-fantasma', 'soltar-amarra', 'soltar-amarra', 7], pistas: { fantasma: 2 }, sobra: true };
  assert.deepEqual(limpiar(cap, vieja), { ...nueva, hechas: ['soltar-amarra'] });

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
  const futura = '{"version":2,"actual":"capitulo-1","capitulos":{"capitulo-1":{"lugar":"cubierta"}},"nuevo":true}';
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
  guardar(cap, nueva, almacenFalso()); // para no dejar nada en la memoria
});

// ---------- 8. El propio revisor ----------

// Un capítulo pequeño y correcto, distinto cada vez que se pide, para estropearlo a propósito.
function capituloDePrueba() {
  const dice = [{ es: 'x', en: 'x' }];
  const nombre = { es: 'x', en: 'x' };
  return {
    cap: {
      clave: 'de-prueba',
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
    },
    bocetos: { fondo: { piezas: [{ caja: [0, 0, 540, 675], color: 0 }, { elipse: [270, 90, 9, 9], color: 0, requiere: { momento: 'noche' } }] }, icono: { piezas: [{ linea: [[0, 0], [9, 9]], borde: 0 }] } },
  };
}

grupo('8. El revisor avisa de los errores puestos a propósito', () => {
  const revisar = ({ cap, bocetos }) => {
    const campos = problemasDeCampos(cap, bocetos);
    return campos.length > 0 ? campos : [...problemasDeDatos(cap, bocetos), ...problemasDeTextos(cap), ...problemasDeZonas(cap)];
  };
  // Correcto tal como está; de paso, prueba que una zona de día y otra de noche pueden compartir sitio.
  assert.deepEqual(revisar(capituloDePrueba()), []);

  // Dos zonas en el mismo sitio, según sus condiciones: true si se tienen que tapar.
  const enElMismoSitio = (sol, luna) => {
    const prueba = capituloDePrueba();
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
  ];
  for (const [estropear, esperado] of errores) {
    const prueba = capituloDePrueba();
    estropear(prueba);
    const problemas = revisar(prueba);
    assert.ok(problemas.some((problema) => problema.includes(esperado)), `debía decir «${esperado}» y dijo: ${problemas.join(' / ') || 'nada'}`);
  }

  // Lo que queda debajo de un letrero o de la pausa: qué se cambia y todos los avisos que tiene que dar.
  const tapados = [
    ['la opción buena, bajo la pausa', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [36, 40, 35, 35] }; }, ['a, una: su centro queda tapado por el botón de pausa, que se queda con el toque']],
    ['la opción buena, bajo un letrero', ([a]) => { a.zonas[2].opciones[0].forma = { elipse: [500, 600, 35, 35] }; }, ['a, una: su centro queda tapado por el letrero hacia «b», que se queda con el toque']],
    ['un letrero más largo en inglés que en español', ([a, b]) => { b.nombre = { es: 'x', en: 'The old lighthouse' }; a.zonas[2].opciones[1].forma = { elipse: [390, 600, 35, 35] }; }, ['a, otra: su centro queda tapado por el letrero hacia «b», que se queda con el toque']],
    ['dos letreros en el mismo sitio', ([a]) => { a.salidas.push({ ...a.salidas[0] }); }, ['a: el letrero hacia «b» y el letrero hacia «b» están demasiado juntos, y al tocar uno puede responder el otro']],
    ['dos letreros del mismo lado que se rozan', ([a]) => { a.salidas.push({ ...a.salidas[0], donde: 540 }); }, ['a: el letrero hacia «b» y el letrero hacia «b» están demasiado juntos, y al tocar uno puede responder el otro']],
    ['dos letreros del mismo lado, separados', ([a]) => { a.salidas.push({ ...a.salidas[0], donde: 530 }); }, []],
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
  const recorrido = (cambiar = () => {}) => {
    const { cap } = capituloDePrueba();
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
    ['un acertijo que no hace falta', ([a]) => { a.zonas.push(palanca); }, ['la acción «romper» no hace falta: se puede terminar sin ella. Camino: toca «una»']],
    ['algo que de noche no dice nada', ([a]) => { a.zonas[1].mirar = [{ ...dice[0], requiere: { momento: 'dia' } }]; }, [
      'a, luna: al tocarla de noche no dice nada, porque no se cumple el «requiere» de ninguna línea. Camino: va a «b» → toca «cama» → va a «a»',
    ]],
  ];
  for (const [trampa, cambiar, esperados] of trampas) assert.deepEqual(recorrido(cambiar), esperados, trampa);

  // El tope: con seis estados cabe justo; con uno menos no se da por bueno nada, ni siquiera lo ya recorrido.
  assert.equal(recorrer(capituloDePrueba().cap, 6).length, 6);
  assert.throws(() => recorrer(capituloDePrueba().cap, 5), /verificación incompleta: hay más de 5 estados/);
});

grupo('8c. El recorrido avisa de lo que nunca sale', () => {
  const nuncaSale = (cambiar = () => {}) => {
    const { cap, bocetos } = capituloDePrueba();
    cambiar(cap.lugares, bocetos);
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
  ];
  for (const [que, cambiar, esperados] of casos) assert.deepEqual(nuncaSale(cambiar), esperados, que);
});

terminar();
