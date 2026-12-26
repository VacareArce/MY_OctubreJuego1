// Revisa la aventura de acertijos: los datos del capítulo, sus textos, las reglas, una partida automática y el guardado.
//
// Uso:  node herramientas/revisar_acertijos.mjs     (también lo corre «npm run comprobar»)
//
// Usa las mismas reglas que el juego, no una copia. Sale con código 1 (y un mensaje claro) si algo falla:
//   1. Datos: no falta ni sobra ningún campo, los valores sirven y toda clave nombrada existe.
//   2. Textos: los dos idiomas, sin saltos de línea y sin pasar del largo máximo.
//   3. Zonas: caben en el dibujo, miden lo mínimo para el dedo y ninguna tapa el centro de otra.
//   4. Las cuerdas de la amarra: pocos cruces, y la del barco va de su argolla al poste bueno.
//   5. Reglas: no cambian lo que reciben, equivocarse no cambia nada y acertar cumple la meta.
//   6. Partida automática: se puede terminar.
//   7. Guardado: ida y vuelta, claves que ya no existen, datos dañados, almacén roto y partidas de una versión más nueva.
//   8. El propio revisor: con un capítulo de prueba y un error puesto a propósito cada vez, avisa.
//
// No comprueba lo que solo se ve jugando: que un acertijo se entienda, divierta o se lea bien en el teléfono.
// El recorrido de todas las partidas posibles llega en la etapa 2 (docs/motor-de-acertijos.md).
import assert from 'node:assert/strict';
import { ANCHO, ALTO, TOQUE_MINIMO } from '../src/comun/config.js';
import { ARTE } from '../src/comun/arte.js';
import { GENERADAS } from '../src/comun/generadas.js';
import { IDIOMAS } from '../src/comun/idioma.js';
import { cajaDe, contiene } from '../src/comun/formas.js';
import { PERSONAJE } from '../src/juegos/aventura/personajes.js';
import { CAPITULO_1 } from '../src/juegos/acertijos/capitulos/capitulo-1.js';
import { BOCETOS_1 } from '../src/juegos/acertijos/capitulos/capitulo-1-bocetos.js';
import { crucesDe } from '../src/juegos/acertijos/cuerdas.js';
import { encajar } from '../src/juegos/acertijos/encaje.js';
import { accionesDe, crearPartida, irA, lugarDe, metas, MOMENTOS, seCumple, terminado, tocar, zonaEn, zonasDe } from '../src/juegos/acertijos/reglas.js';
import { cargar, guardar, limpiar, LLAVE } from '../src/juegos/acertijos/guardado.js';
import { LLAVE as LLAVE_CAMPANA } from '../src/juegos/aventura/guardado.js';
import { almacenFalso, almacenRoto, grupo, sinProblemas, terminar } from './ayudas_de_revision.mjs';

const MAX_LETRAS = 110; // letras por línea de diálogo, como en la campaña
const MAX_CRUCES = 3; // cruces de cuerdas en la amarra (docs/capitulos/capitulo-1.md)
const LADOS = ['izquierda', 'derecha', 'arriba', 'abajo'];

// Qué campos lleva cada cosa. Un campo mal escrito no da error al jugar: simplemente no hace nada.
// Por eso se revisa que estén los obligatorios y que no haya ninguno que no se conozca.
const CAMPOS = {
  capitulo: { obligatorios: ['clave', 'dibujo', 'empieza', 'lugares', 'metas'] },
  dibujo: { obligatorios: ['ancho', 'alto'] },
  lugar: { obligatorios: ['clave', 'nombre', 'fondo', 'salidas', 'zonas'] },
  salida: { obligatorios: ['hacia', 'lado', 'donde'] },
  zona: { obligatorios: ['clave', 'forma', 'mirar'], opcionales: ['requiere'] },
  grupo: { obligatorios: ['clave', 'elegir', 'opciones', 'alAcertar'], opcionales: ['mirar', 'requiere'] },
  buena: { obligatorios: ['clave', 'forma', 'buena'] },
  otra: { obligatorios: ['clave', 'forma', 'responde'] },
  accion: { obligatorios: ['clave', 'dice'] },
  requiere: { obligatorios: [], opcionales: ['lugar', 'momento', 'hecho', 'sinHacer'] },
  meta: { obligatorios: ['clave', 'icono', 'listaCon'] },
  linea: { obligatorios: ['es', 'en'], opcionales: ['quien'] },
  boceto: { obligatorios: ['piezas'], opcionales: ['cuerdas', 'cruces', 'suelo', 'delante'] },
  pieza: { obligatorios: [], opcionales: ['clave', 'caja', 'elipse', 'puntos', 'linea', 'color', 'borde', 'grosor'] },
};
// Los campos que tienen que ser una lista.
const LISTAS = ['lugares', 'metas', 'salidas', 'zonas', 'opciones', 'hecho', 'sinHacer', 'piezas', 'cuerdas', 'cruces', 'delante'];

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

// Todo lo que se dice en un capítulo: [[dónde está, lista de líneas], …].
function dialogosDe(cap) {
  const lista = [];
  for (const lugar of cap.lugares) {
    for (const zona of lugar.zonas) {
      const donde = `${lugar.clave}, ${zona.clave}`;
      if (zona.mirar) lista.push([`${donde}, mirar`, zona.mirar]);
      if (!zona.elegir) continue;
      lista.push([`${donde}, alAcertar`, zona.alAcertar.dice]);
      zona.opciones.filter((opcion) => opcion.responde).forEach((opcion) => lista.push([`${donde}, ${opcion.clave}`, opcion.responde]));
    }
  }
  return lista;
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
      revisar(zona?.elegir ? 'grupo' : 'zona', zona, donde);
      if (zona?.requiere !== undefined) revisar('requiere', zona.requiere, `${donde}, requiere`);
      if (zona?.alAcertar !== undefined) revisar('accion', zona.alAcertar, `${donde}, alAcertar`);
      for (const opcion of lista(zona?.opciones)) revisar(opcion?.buena ? 'buena' : 'otra', opcion, `${donde}, ${opcion?.clave}`);
    }
  }
  for (const meta of lista(cap.metas)) revisar('meta', meta, `meta ${meta?.clave}`);

  for (const [clave, boceto] of Object.entries(bocetos)) {
    revisar('boceto', boceto, `boceto ${clave}`);
    [...lista(boceto?.piezas), ...lista(boceto?.delante)].forEach((pieza, i) => {
      const donde = `boceto ${clave}, pieza ${i + 1}`;
      revisar('pieza', pieza, donde);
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
  const revisarRequiere = (requiere, donde) => {
    if (!requiere) return;
    if (requiere.lugar && !lugarDe(cap, requiere.lugar)) problemas.push(`${donde}: «requiere» nombra el lugar «${requiere.lugar}», que no existe`);
    if (requiere.momento && !MOMENTOS.includes(requiere.momento)) problemas.push(`${donde}: «requiere.momento» debe ser ${MOMENTOS.join(' o ')}`);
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
      if (!zona.elegir) continue;
      const buenas = zona.opciones.filter((opcion) => opcion.buena).length;
      if (buenas !== 1) problemas.push(`${donde}: tiene ${buenas} opciones buenas, y debe tener una sola`);
    }
  }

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

// Las zonas: que quepan en el dibujo, que se acierten con el dedo y que ninguna tape a otra.
function problemasDeZonas(cap) {
  const problemas = [];
  const { escala } = encajar(cap.dibujo);
  for (const lugar of cap.lugares) {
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
    });
  }
  return problemas;
}

// ---------- 1 a 3. Los datos de cada capítulo ----------

// Los demás grupos cuentan con que los campos estén en su sitio. Si no lo están, se saltan: así el aviso
// que importa no se pierde entre errores que solo son su consecuencia.
let camposBien = true;
function grupoConCampos(titulo, comprobar) {
  if (camposBien) grupo(titulo, comprobar);
  else console.log(`--   ${titulo}: no se revisa hasta corregir los campos`);
}

for (const { cap, bocetos } of CAPITULOS) {
  grupo(`1. Datos de «${cap.clave}»`, () => {
    const problemas = problemasDeCampos(cap, bocetos);
    if (problemas.length > 0) camposBien = false;
    sinProblemas(problemas.length > 0 ? problemas : problemasDeDatos(cap, bocetos), `Hay datos por corregir en ${cap.clave}:`);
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

  // Lo que los datos de hoy todavía no usan: una zona que solo existe de noche y un grupo con `mirar`.
  const linea = [{ es: 'x', en: 'x' }];
  const forma = { elipse: [100, 100, 50, 50] };
  const deMentira = congelar({
    empieza: 'a',
    metas: [],
    lugares: [{
      clave: 'a', salidas: [],
      zonas: [
        { clave: 'luna', forma, mirar: linea, requiere: { momento: 'noche' } },
        { clave: 'g', elegir: true, opciones: [{ clave: 'g-1', forma, buena: true }], alAcertar: { clave: 'x', dice: linea }, mirar: linea },
      ],
    }],
  });
  const deDia = crearPartida(deMentira);
  assert.equal(zonaEn(deMentira, deDia, 100, 100).clave, 'g-1');
  assert.equal(zonaEn(deMentira, { ...deDia, momento: 'noche' }, 100, 100).clave, 'luna');
  assert.equal(tocar(deMentira, deDia, 'luna').resultado.tipo, 'nada', 'de día la luna no existe');
  assert.deepEqual(tocar(deMentira, tocar(deMentira, deDia, 'g-1').estado, 'g-1').resultado, { tipo: 'mirar', dice: linea });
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

// ---------- 6. Partida automática ----------

// Juega sola: en cada lugar toca todo lo que hay, y va pasando a los lugares que no ha visitado desde el
// último acierto. No es el recorrido de todas las partidas posibles: eso llega en la etapa 2.
grupoConCampos('6. Partida automática', () => {
  for (const { cap } of CAPITULOS) {
    let estado = crearPartida(cap);
    const ruta = [`empieza en «${estado.lugar}»`];
    const caminos = [estado.lugar]; // por dónde se vino, para poder volver atrás
    let vistos = new Set(caminos);
    while (!terminado(cap, estado)) {
      for (const { clave } of zonasDe(cap, estado)) {
        const { estado: siguiente, resultado } = tocar(cap, estado, clave);
        ruta.push(`toca «${clave}»: ${resultado.tipo}${resultado.accion ? ` («${resultado.accion}»)` : ''}`);
        if (siguiente !== estado) vistos = new Set([estado.lugar]); // algo cambió: vale la pena volver a mirar todo
        estado = siguiente;
      }
      if (terminado(cap, estado)) break;
      const nuevo = lugarDe(cap, estado.lugar).salidas.map((salida) => salida.hacia).find((lugar) => !vistos.has(lugar));
      if (nuevo) caminos.push(nuevo);
      else caminos.pop();
      assert.ok(caminos.length > 0, `la partida se atascó en «${estado.lugar}». Faltan las metas: ${metas(cap, estado).filter((meta) => !meta.lista).map((meta) => meta.clave).join(', ')}`);
      const destino = caminos.at(-1);
      vistos.add(destino);
      const llega = irA(cap, estado, destino);
      assert.notEqual(llega, estado, `de «${estado.lugar}» no se puede ir a «${destino}»`);
      estado = llega;
      ruta.push(`va a «${destino}»`);
    }
    console.log(`     Ruta de «${cap.clave}»: ${ruta.join(' → ')}`);
  }
});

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
        { clave: 'b', nombre, fondo: 'fondo', salidas: [{ hacia: 'a', lado: 'arriba', donde: 500 }], zonas: [] },
      ],
      metas: [{ clave: 'meta', icono: 'icono', listaCon: 'hacer' }],
    },
    bocetos: { fondo: { piezas: [{ caja: [0, 0, 540, 675], color: 0 }] }, icono: { piezas: [{ linea: [[0, 0], [9, 9]], borde: 0 }] } },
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
    [({ bocetos }) => { bocetos.fondo.delante = [{ caja: [0, 0, 540], color: 0 }]; }, 'pieza 2: «caja» está mal escrita'],
    [({ cap }) => { const grupoMalo = cap.lugares[0].zonas[2]; grupoMalo.alAcerta = grupoMalo.alAcertar; delete grupoMalo.alAcertar; }, 'falta «alAcertar»'],
    [({ cap }) => { cap.lugares[0].zonas = {}; }, '«zonas» debe ser una lista'],
    [({ cap }) => { cap.metas = undefined; }, 'falta «metas»'],
  ];
  for (const [estropear, esperado] of errores) {
    const prueba = capituloDePrueba();
    estropear(prueba);
    const problemas = revisar(prueba);
    assert.ok(problemas.some((problema) => problema.includes(esperado)), `debía decir «${esperado}» y dijo: ${problemas.join(' / ') || 'nada'}`);
  }
});

terminar();
