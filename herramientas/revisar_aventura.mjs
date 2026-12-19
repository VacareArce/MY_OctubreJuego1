// Revisa la aventura: datos, textos, una partida automática, las reglas y el guardado.
//
// Uso:  node herramientas/revisar_aventura.mjs [--guion es|en]
//
// Sin opciones hace seis cosas y sale con código 1 (y un mensaje claro) si algo falla:
//   1. Datos: claves únicas, referencias que existen, formas dentro de la pantalla, imágenes que existen.
//   2. Textos: cada texto tiene español e inglés, ninguna línea pasa del límite, y el catálogo de textos está completo.
//   3. Partida automática: recorre los lugares tocando zonas hasta cumplir todos los encargos y muestra la ruta.
//   4. Casos de reglas: pedir, recordar, recoger, «ya lo llevas», «no hace falta», cumplir, salida inexistente.
//   5. Guardado: ida y vuelta con un almacén falso, almacén roto, y limpieza de datos basura.
//   6. (con --guion) imprime todos los diálogos de corrido en ese idioma y no hace nada más.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ILUSTRACIONES } from '../src/comun/ilustraciones.js';
import { CALCOMANIAS } from '../src/comun/listaCalcomanias.js';
import { PIEZAS } from '../src/juegos/gatos/piezas.js';
import { LUGARES, LUGAR, LUGAR_INICIAL } from '../src/juegos/aventura/lugares.js';
import { OBJETOS, OBJETO } from '../src/juegos/aventura/objetos.js';
import { ENCARGOS, ENCARGO } from '../src/juegos/aventura/encargos.js';
import { PERSONAJES, PERSONAJE } from '../src/juegos/aventura/personajes.js';
import {
  crearAventura, seCumple, tiene, estadoDelEncargo, encargoDeLaZona, haceFalta, zonaEn,
  salidasAbiertas, pistas, objetivo, encargosCumplidos, todoCumplido, irA, tocarZona,
  zonasDe, fondoDe, viajarA, recibir, MOMENTOS, CABEN,
} from '../src/juegos/aventura/reglas.js';
import { LLAVE, guardar, cargar, limpiar, borrar } from '../src/juegos/aventura/guardado.js';

const ANCHO = 540;
const ALTO = 675;
const MAX_LETRAS = 110; // letras por línea de diálogo
const IDIOMAS = ['es', 'en'];
const LADOS = ['izquierda', 'derecha', 'arriba', 'abajo'];
const CAMPOS_DE_TEXTO = ['mirar', 'alRecoger', 'alCambiar'];

// ---------- Opción --guion ----------

const argumentos = process.argv.slice(2);
const posicionGuion = argumentos.indexOf('--guion');
if (posicionGuion >= 0) {
  const idioma = argumentos[posicionGuion + 1];
  if (!IDIOMAS.includes(idioma)) {
    console.error('Uso: node herramientas/revisar_aventura.mjs --guion es|en');
    process.exit(1);
  }
  imprimirGuion(idioma);
  process.exit(0);
}

function linea(l, idioma) {
  const quien = l.quien ? `${PERSONAJE[l.quien]?.nombre[idioma] ?? l.quien}: ` : '';
  return `  ${quien}${l[idioma]}`;
}

function imprimirGuion(idioma) {
  for (const lugar of LUGARES) {
    console.log(`\n=== ${lugar.nombre[idioma]} ===`);
    for (const zona of lugar.zonas) {
      for (const campo of CAMPOS_DE_TEXTO) {
        if (!zona[campo]) continue;
        console.log(`\n[${zona.clave} · ${campo}]`);
        zona[campo].forEach((l) => console.log(linea(l, idioma)));
      }
    }
  }
  for (const encargo of ENCARGOS) {
    console.log(`\n=== Encargo: ${encargo.titulo[idioma]} ===`);
    for (const [momento, lineas] of Object.entries(encargo.dialogos)) {
      console.log(`\n[${momento}]`);
      lineas.forEach((l) => console.log(linea(l, idioma)));
    }
  }
}

// ---------- Utilidades de la revisión ----------

let fallos = 0;
let avisos = 0;

// Corre un grupo de comprobaciones; si lanza, lo cuenta como fallo y sigue con el resto.
function grupo(titulo, comprobar) {
  try {
    comprobar();
    console.log(`ok   ${titulo}`);
  } catch (error) {
    fallos += 1;
    console.log(`FALLA ${titulo}`);
    console.log(`     ${String(error.message).split('\n').join('\n     ')}`);
  }
}

function aviso(texto) {
  avisos += 1;
  console.log(`aviso ${texto}`);
}

function sinRepetidas(claves, que) {
  const vistas = new Set();
  for (const clave of claves) {
    assert.ok(typeof clave === 'string' && clave, `${que}: hay una clave vacía o que no es texto`);
    assert.ok(!vistas.has(clave), `${que}: la clave «${clave}» está repetida`);
    vistas.add(clave);
  }
}

const esTexto = (t) => t && typeof t === 'object' && typeof t.es === 'string' && typeof t.en === 'string';

// Todas las líneas de diálogo que hay en los datos, con un nombre para decir dónde están.
function todasLasLineas() {
  const lista = [];
  for (const lugar of LUGARES) {
    for (const zona of lugar.zonas) {
      for (const campo of CAMPOS_DE_TEXTO) {
        (zona[campo] ?? []).forEach((l, i) => lista.push([`lugar ${lugar.clave}, zona ${zona.clave}, ${campo}[${i}]`, l]));
      }
    }
  }
  for (const encargo of ENCARGOS) {
    for (const [momento, lineas] of Object.entries(encargo.dialogos ?? {})) {
      lineas.forEach((l, i) => lista.push([`encargo ${encargo.clave}, ${momento}[${i}]`, l]));
    }
  }
  return lista;
}

// Todos los textos { es, en } (nombres, títulos, diálogos…), recorriendo los datos a fondo.
function todosLosTextos(valor, ruta, lista = []) {
  if (Array.isArray(valor)) {
    valor.forEach((v, i) => todosLosTextos(v, `${ruta}[${i}]`, lista));
  } else if (valor && typeof valor === 'object') {
    if ('es' in valor || 'en' in valor) lista.push([ruta, valor]);
    else for (const [k, v] of Object.entries(valor)) todosLosTextos(v, `${ruta}.${k}`, lista);
  }
  return lista;
}

// Lee las claves que exporta un archivo de datos de imágenes, comprobando el texto si no se puede importar.
const clavesDe = (lista) => new Set(lista.map((e) => e.clave));
const ilustraciones = clavesDe(ILUSTRACIONES);
const calcomanias = clavesDe(CALCOMANIAS);
// Un icono puede ser una calcomanía o un recorte (una pieza) de las ilustraciones.
const iconos = new Set([...calcomanias, ...PIEZAS.map((pieza) => pieza.clave)]);

function formaDentro(forma, donde) {
  if (forma?.elipse) {
    const [x, y, rx, ry] = forma.elipse;
    assert.ok([x, y, rx, ry].every(Number.isFinite) && rx > 0 && ry > 0, `${donde}: la elipse debe ser [x, y, radioX, radioY]`);
    assert.ok(x - rx >= 0 && x + rx <= ANCHO && y - ry >= 0 && y + ry <= ALTO,
      `${donde}: la elipse [${forma.elipse}] se sale de ${ANCHO}x${ALTO}`);
  } else if (forma?.puntos) {
    assert.ok(Array.isArray(forma.puntos) && forma.puntos.length >= 3, `${donde}: un polígono necesita al menos 3 puntos`);
    for (const p of forma.puntos) {
      assert.ok(Array.isArray(p) && p.length === 2 && p.every(Number.isFinite), `${donde}: punto mal formado ${JSON.stringify(p)}`);
      assert.ok(p[0] >= 0 && p[0] <= ANCHO && p[1] >= 0 && p[1] <= ALTO, `${donde}: el punto [${p}] se sale de ${ANCHO}x${ALTO}`);
    }
  } else {
    assert.fail(`${donde}: la forma debe tener «elipse» o «puntos»`);
  }
}

// ---------- 1. Datos ----------

grupo('1. Datos', () => {
  sinRepetidas(LUGARES.map((l) => l.clave), 'lugares');
  sinRepetidas(OBJETOS.map((o) => o.clave), 'objetos');
  sinRepetidas(ENCARGOS.map((e) => e.clave), 'encargos');
  sinRepetidas(PERSONAJES.map((p) => p.clave), 'personajes');
  assert.ok(LUGAR[LUGAR_INICIAL], `LUGAR_INICIAL «${LUGAR_INICIAL}» no es un lugar`);

  for (const p of PERSONAJES) {
    assert.ok(calcomanias.has(p.retrato), `personaje ${p.clave}: el retrato «${p.retrato}» no está en listaCalcomanias.js`);
  }
  for (const o of OBJETOS) {
    assert.ok(iconos.has(o.icono), `objeto ${o.clave}: el icono «${o.icono}» no está en listaCalcomanias.js ni en gatos/piezas.js`);
  }

  const seConsigue = new Set(); // objetos que se pueden conseguir
  for (const lugar of LUGARES) {
    // El fondo es una ilustración, o una para cada momento ({ dia, noche }).
    for (const momento of MOMENTOS) {
      const fondo = fondoDe(lugar, momento);
      assert.ok(ilustraciones.has(fondo), `lugar ${lugar.clave}: el fondo «${fondo}» (${momento}) no está en ilustraciones.js`);
    }
    sinRepetidas(lugar.zonas.map((z) => z.clave), `zonas de ${lugar.clave}`);
    for (const s of lugar.salidas) {
      assert.ok(LUGAR[s.hacia], `lugar ${lugar.clave}: la salida hacia «${s.hacia}» no existe`);
      assert.ok(LADOS.includes(s.lado), `lugar ${lugar.clave}: el lado «${s.lado}» de la salida no vale (${LADOS.join(', ')})`);
      assert.ok(Number.isFinite(s.y), `lugar ${lugar.clave}: la salida hacia ${s.hacia} necesita «y»`);
    }
    for (const z of lugar.zonas) {
      const donde = `lugar ${lugar.clave}, zona ${z.clave}`;
      formaDentro(z.forma, donde);
      if (z.personaje) assert.ok(PERSONAJE[z.personaje], `${donde}: el personaje «${z.personaje}» no existe`);
      if (z.da) {
        assert.ok(OBJETO[z.da], `${donde}: el objeto «${z.da}» de «da» no existe`);
        seConsigue.add(z.da);
      }
      if (z.juego) {
        assert.ok(typeof z.juego.escena === 'string' && z.juego.escena, `${donde}: «juego» necesita la escena del minijuego`);
        assert.ok(OBJETO[z.juego.da], `${donde}: el objeto «${z.juego.da}» de «juego» no existe`);
        assert.ok(!z.da, `${donde}: una zona no puede tener «da» y «juego» a la vez`);
        seConsigue.add(z.juego.da);
      }
      if (z.cambia) assert.ok(MOMENTOS.includes(z.cambia), `${donde}: «cambia» debe ser ${MOMENTOS.join(' o ')}`);
      if (z.requiere?.momento) assert.ok(MOMENTOS.includes(z.requiere.momento), `${donde}: «requiere.momento» debe ser ${MOMENTOS.join(' o ')}`);
      if (z.pide) assert.ok(OBJETO[z.pide], `${donde}: el objeto «${z.pide}» de «pide» no existe`);
      if (z.puerta) assert.ok(lugar.salidas.some((s) => s.hacia === z.puerta || s.clave === z.puerta), `${donde}: la puerta «${z.puerta}» no es una salida`);
    }
  }

  for (const e of ENCARGOS) {
    const donde = `encargo ${e.clave}`;
    assert.ok(LUGAR[e.lugar], `${donde}: el lugar «${e.lugar}» no existe`);
    assert.ok(LUGAR[e.lugar]?.zonas.some((z) => z.clave === e.zona), `${donde}: la zona «${e.zona}» no existe en ${e.lugar}`);
    assert.ok(Array.isArray(e.pide), `${donde}: «pide» debe ser una lista`);
    for (const o of e.pide) assert.ok(OBJETO[o], `${donde}: pide «${o}», que no existe en objetos.js`);
    if (e.premio !== null) {
      assert.ok(OBJETO[e.premio], `${donde}: el premio «${e.premio}» no existe en objetos.js`);
      seConsigue.add(e.premio);
    }
    const r = e.requiere ?? {};
    for (const c of [...(r.cumplidos ?? []), ...(r.pedidos ?? [])]) assert.ok(ENCARGO[c], `${donde}: «requiere» nombra el encargo «${c}», que no existe`);
    for (const o of r.tiene ?? []) assert.ok(OBJETO[o], `${donde}: «requiere.tiene» nombra el objeto «${o}», que no existe`);
    for (const momento of ['pedir', 'recordar', 'gracias', 'despues']) {
      assert.ok(Array.isArray(e.dialogos?.[momento]), `${donde}: falta la lista de diálogos «${momento}»`);
    }
  }
  for (const e of ENCARGOS) {
    for (const o of e.pide) assert.ok(seConsigue.has(o), `encargo ${e.clave}: pide «${o}», pero ninguna zona lo da (campo «da») ni es premio de otro encargo`);
  }

  for (const [donde, l] of todasLasLineas()) {
    if (l.quien !== undefined) assert.ok(PERSONAJE[l.quien], `${donde}: «quien» = «${l.quien}» no es un personaje (la protagonista no habla)`);
  }

  // Todos los lugares deben poder alcanzarse desde el inicial.
  const alcanzados = new Set([LUGAR_INICIAL]);
  for (let vuelta = 0; vuelta < LUGARES.length; vuelta++) {
    for (const clave of [...alcanzados]) LUGAR[clave].salidas.forEach((s) => alcanzados.add(s.hacia));
  }
  for (const l of LUGARES) assert.ok(alcanzados.has(l.clave), `el lugar «${l.clave}» no se puede alcanzar desde «${LUGAR_INICIAL}»`);
});

// ---------- 2. Textos ----------

grupo('2. Textos de los datos', () => {
  for (const [ruta, t] of [
    ...todosLosTextos(LUGARES, 'lugares'), ...todosLosTextos(OBJETOS, 'objetos'),
    ...todosLosTextos(ENCARGOS, 'encargos'), ...todosLosTextos(PERSONAJES, 'personajes'),
  ]) {
    for (const idioma of IDIOMAS) {
      assert.ok(typeof t[idioma] === 'string' && t[idioma].trim(), `${ruta}: falta el texto en «${idioma}» o está vacío`);
      assert.ok(!/[\r\n]/.test(t[idioma]), `${ruta} (${idioma}): no debe llevar saltos de línea a mano`);
    }
  }
  for (const [donde, l] of todasLasLineas()) {
    assert.ok(esTexto(l), `${donde}: la línea debe ser { quien?, es, en }`);
    for (const idioma of IDIOMAS) {
      assert.ok(l[idioma].length <= MAX_LETRAS, `${donde} (${idioma}): tiene ${l[idioma].length} letras y el máximo es ${MAX_LETRAS}`);
    }
  }
});

await grupoDelCatalogo();

async function grupoDelCatalogo() {
  const archivo = new URL('../src/comun/textos/catalogo.js', import.meta.url);
  if (!existsSync(archivo)) {
    aviso('2b. Catálogo de textos: todavía no existe src/comun/textos/catalogo.js; no se revisa.');
    return;
  }
  let CATALOGO;
  try {
    ({ CATALOGO } = await import(archivo.href));
  } catch (error) {
    fallos += 1;
    console.log('FALLA 2b. Catálogo de textos');
    console.log(`     No se pudo cargar catalogo.js desde Node: ${error.message}`);
    return;
  }
  grupo('2b. Catálogo de textos', () => {
    assert.ok(CATALOGO && typeof CATALOGO === 'object', 'catalogo.js debe exportar CATALOGO como un objeto { clave: { es, en } }');
    const huecos = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
    for (const [clave, t] of Object.entries(CATALOGO)) {
      for (const idioma of IDIOMAS) {
        assert.ok(typeof t?.[idioma] === 'string' && t[idioma].trim(), `catálogo «${clave}»: falta el texto en «${idioma}» o está vacío`);
      }
      assert.equal(huecos(t.es), huecos(t.en),
        `catálogo «${clave}»: los huecos {nombre} no coinciden (es: [${huecos(t.es)}], en: [${huecos(t.en)}])`);
    }
  });
}

// ---------- 3. Partida automática ----------

// El camino más corto (lista de lugares por los que hay que pasar) desde donde está la protagonista
// hasta el primer lugar que cumple `sirve`, usando solo salidas abiertas. Si no hay, null.
function caminoHasta(estado, sirve) {
  const pendientes = [[estado.lugar, []]];
  const vistos = new Set([estado.lugar]);
  while (pendientes.length > 0) {
    const [lugar, camino] = pendientes.shift();
    if (camino.length > 0 && sirve(lugar)) return camino;
    for (const salida of salidasAbiertas({ ...estado, lugar })) {
      if (vistos.has(salida.hacia)) continue;
      vistos.add(salida.hacia);
      pendientes.push([salida.hacia, [...camino, salida.hacia]]);
    }
  }
  return null;
}

grupo('3. Partida automática', () => {
  const estado = crearAventura();
  const ruta = [`Empieza en «${estado.lugar}»`];
  // Lugares ya probados desde el último avance; se apuntan con su momento («moras|noche»),
  // porque un mismo lugar puede dar cosas distintas de día y de noche.
  const marca = () => `${estado.lugar}|${estado.momento}`;
  const sinProgreso = new Set([marca()]);
  let cambios = 0; // veces que se cambió el momento desde el último avance
  let pasos = 0;

  while (!todoCumplido(estado)) {
    assert.ok(++pasos < 400, 'la partida automática da vueltas sin terminar');
    let avanzo = false;
    for (const zona of zonasDe(estado.lugar, estado)) {
      if (zona.cambia) continue; // el sol y la luna solo se tocan a propósito (más abajo)
      for (let intento = 0; intento < 5; intento++) {
        const r = tocarZona(estado, zona.clave);
        if (r.tipo === 'puerta') {
          // Un minijuego: aquí se da por ganado, y el objeto entra como al volver de él.
          assert.ok(recibir(estado, r.objeto), `no se pudo recibir «${r.objeto}» al ganar ${r.escena}`);
          avanzo = true;
          ruta.push(`[${estado.lugar}] toca ${zona.clave}: gana ${r.escena} y recibe «${r.objeto}»`);
          continue;
        }
        if (!['pedido', 'cumplido', 'recogido'].includes(r.tipo)) break;
        avanzo = true;
        const que = r.tipo === 'recogido' ? `recoge «${r.objeto}»` : `${r.tipo === 'pedido' ? 'le piden' : 'cumple'} «${r.encargo}»`;
        ruta.push(`[${estado.lugar}] toca ${zona.clave}: ${que}`);
      }
      assert.ok(estado.inventario.length <= CABEN, `se llevan ${estado.inventario.length} objetos y solo caben ${CABEN}`);
    }
    if (todoCumplido(estado)) break;
    if (avanzo) {
      sinProgreso.clear();
      sinProgreso.add(marca());
      cambios = 0;
      continue;
    }
    // Camina hacia el lugar más cercano que todavía no se probó desde el último avance.
    let camino = caminoHasta(estado, (lugar) => !sinProgreso.has(`${lugar}|${estado.momento}`));
    if (!camino && cambios < MOMENTOS.length) {
      // Ya se probó todo en este momento: se va a donde se cambia (el sol o la luna) y se toca.
      const cambia = (lugar) => zonasDe(lugar, estado).find((z) => z.cambia);
      const hasta = cambia(estado.lugar) ? [] : caminoHasta(estado, (lugar) => Boolean(cambia(lugar)));
      if (hasta) {
        for (const lugar of hasta) {
          irA(estado, lugar);
          ruta.push(`va a «${estado.lugar}»`);
        }
        const zona = cambia(estado.lugar);
        assert.equal(tocarZona(estado, zona.clave).tipo, 'momento');
        ruta.push(`[${estado.lugar}] toca ${zona.clave}: se hace de ${estado.momento}`);
        cambios += 1;
        sinProgreso.add(marca());
        continue;
      }
    }
    if (!camino) {
      const pendientes = ENCARGOS.filter((e) => estadoDelEncargo(estado, e.clave) !== 'cumplido').map((e) => {
        const situacion = estadoDelEncargo(estado, e.clave);
        if (situacion === 'sin-conocer') return `«${e.clave}» (nunca se llega a pedir: ¿su «requiere» se cumple y su zona es alcanzable?)`;
        return `«${e.clave}» (pedido, pero falta ${e.pide.filter((o) => !tiene(estado, o)).join(', ') || 'llegar a entregarlo'})`;
      });
      assert.fail(`la partida se atascó en «${estado.lugar}». No se puede cumplir: ${pendientes.join('; ')}`);
    }
    for (const lugar of camino) {
      irA(estado, lugar);
      ruta.push(`va a «${estado.lugar}»`);
    }
    sinProgreso.add(marca());
  }
  assert.equal(encargosCumplidos(estado), ENCARGOS.length);
  assert.deepEqual(estado.inventario.filter((o) => ENCARGOS.some((e) => e.pide.includes(o))), [], 'al terminar no deben sobrar objetos pedidos');
  console.log('     Ruta de la partida automática:');
  ruta.forEach((paso, i) => console.log(`       ${i + 1}. ${paso}`));
});

// ---------- 4. Casos de reglas ----------

grupo('4. Casos de reglas', () => {
  const ID = 'antojo-de-ciruela';
  const e = crearAventura();

  // Estado inicial y consultas.
  assert.deepEqual(e, { version: 1, lugar: 'arbol', inventario: [], encargos: {}, visitados: ['arbol'], momento: 'dia' });
  assert.equal(seCumple(e, undefined), true);
  assert.equal(seCumple(e, {}), true);
  assert.equal(seCumple(e, { cumplidos: [ID] }), false);
  assert.equal(seCumple(e, { pedidos: [ID] }), false);
  assert.equal(seCumple(e, { tiene: ['ciruela'] }), false);
  assert.equal(estadoDelEncargo(e, ID), 'sin-conocer');
  assert.equal(encargoDeLaZona(e, 'arbol', 'lestat-banca')?.clave, ID);
  assert.equal(encargoDeLaZona(e, 'arbol', 'frasco'), null);
  assert.equal(haceFalta(e, 'ciruela'), false);
  assert.equal(objetivo(e), null);
  assert.equal(todoCumplido(e), false);
  assert.equal(encargosCumplidos(e), 0);
  assert.deepEqual(pistas(e), [{ zona: 'lestat-banca', tipo: 'pedir' }]);
  assert.deepEqual(salidasAbiertas(e).map((s) => s.hacia), ['ciruelas', 'cocina', 'cielo']);

  // zonaEn: elipse, fuera, y polígono.
  assert.equal(zonaEn(LUGAR.arbol, 440, 395)?.clave, 'lestat-banca');
  assert.equal(zonaEn('arbol', 208, 168)?.clave, 'lois-hueco');
  assert.equal(zonaEn(LUGAR.arbol, 5, 5), null);
  const conPoligono = { zonas: [{ clave: 'triangulo', forma: { puntos: [[0, 0], [100, 0], [0, 100]] } }] };
  assert.equal(zonaEn(conPoligono, 20, 20)?.clave, 'triangulo');
  assert.equal(zonaEn(conPoligono, 80, 80), null);

  // Irse sin salida.
  assert.equal(irA(e, 'lugar-que-no-existe'), false);
  assert.equal(irA(e, 'arbol'), false);
  assert.equal(e.lugar, 'arbol');

  // «No hace falta»: la ciruela no se recoge antes de que la pidan.
  assert.equal(irA(e, 'ciruelas'), true);
  assert.deepEqual(e.visitados, ['arbol', 'ciruelas']);
  assert.deepEqual(tocarZona(e, 'ciruelo'), { tipo: 'nada', motivo: 'no-hace-falta', objeto: 'ciruela' });
  assert.deepEqual(e.inventario, []);
  assert.equal(tocarZona(e, 'lois-pasto').tipo, 'mirar');
  assert.equal(tocarZona(e, 'zona-inexistente').tipo, 'nada');
  assert.equal(irA(e, 'arbol'), true);
  assert.equal(e.visitados.length, 2, 'volver a un lugar no lo repite en visitados');
  assert.equal(tocarZona(e, 'frasco').tipo, 'mirar');
  assert.equal(tocarZona(e, 'lois-hueco').tipo, 'mirar');

  // Pedir.
  const pedido = tocarZona(e, 'lestat-banca');
  assert.equal(pedido.tipo, 'pedido');
  assert.equal(pedido.encargo, ID);
  assert.equal(pedido.dialogo, ENCARGO[ID].dialogos.pedir, 'las reglas devuelven los textos tal cual, sin traducir');
  assert.equal(estadoDelEncargo(e, ID), 'pedido');
  assert.equal(objetivo(e)?.clave, ID);
  assert.equal(haceFalta(e, 'ciruela'), true);
  assert.deepEqual(pistas(e), []);

  // Recordar.
  const recuerdo = tocarZona(e, 'lestat-banca');
  assert.deepEqual([recuerdo.tipo, recuerdo.falta], ['recordar', ['ciruela']]);
  assert.equal(recuerdo.dialogo, ENCARGO[ID].dialogos.recordar);

  // Recoger y «ya lo llevas».
  irA(e, 'ciruelas');
  assert.deepEqual(pistas(e), [{ zona: 'ciruelo', tipo: 'recoger' }]);
  const recogido = tocarZona(e, 'ciruelo');
  assert.deepEqual([recogido.tipo, recogido.objeto], ['recogido', 'ciruela']);
  assert.deepEqual(e.inventario, ['ciruela']);
  assert.deepEqual(tocarZona(e, 'ciruelo'), { tipo: 'nada', motivo: 'ya-lo-llevas', objeto: 'ciruela' });
  assert.deepEqual(e.inventario, ['ciruela'], 'no se recoge dos veces');
  assert.deepEqual(pistas(e), []);

  // Cumplir.
  irA(e, 'arbol');
  assert.deepEqual(pistas(e), [{ zona: 'lestat-banca', tipo: 'entregar' }]);
  const cumplido = tocarZona(e, 'lestat-banca');
  assert.equal(cumplido.tipo, 'cumplido');
  assert.equal(cumplido.encargo, ID);
  assert.deepEqual(cumplido.entregado, ['ciruela']);
  assert.equal(cumplido.premio, null);
  // Solo es el final si no queda ningún otro encargo.
  assert.equal(cumplido.fin, ENCARGOS.length === 1);
  assert.equal(cumplido.dialogo, ENCARGO[ID].dialogos.gracias);
  assert.deepEqual(e.inventario, []);
  assert.equal(estadoDelEncargo(e, ID), 'cumplido');
  assert.equal(todoCumplido(e), ENCARGOS.length === 1);
  assert.equal(encargosCumplidos(e), 1);
  assert.equal(objetivo(e), null);
  assert.equal(haceFalta(e, 'ciruela'), false);
  assert.equal(encargoDeLaZona(e, 'arbol', 'lestat-banca'), null);

  // Después de cumplido, Lestat dice su línea de «despues».
  const despues = tocarZona(e, 'lestat-banca');
  assert.equal(despues.tipo, 'mirar');
  assert.equal(despues.dialogo, ENCARGO[ID].dialogos.despues);
  irA(e, 'ciruelas');
  assert.equal(tocarZona(e, 'ciruelo').motivo, 'no-hace-falta');

  // Encargos encadenados: al cumplir el primero se abren otros, y uno da un premio.
  assert.equal(tocarZona(e, 'lestat-pozo').tipo, 'pedido', 'Lestat pide la leche cuando ya tiene su ciruela');
  irA(e, 'arbol');
  // Una zona con `da` y `mirar`: se mira mientras el objeto no hace falta, y se recoge cuando sí.
  assert.equal(tocarZona(e, 'bellotas').tipo, 'mirar');
  assert.equal(tocarZona(e, 'leche').tipo, 'recogido');
  assert.deepEqual(tocarZona(e, 'leche'), { tipo: 'nada', motivo: 'ya-lo-llevas', objeto: 'leche' });
  irA(e, 'ciruelas');
  const conPremio = tocarZona(e, 'lestat-pozo');
  assert.equal(conPremio.tipo, 'cumplido');
  assert.equal(conPremio.premio, 'galleta');
  assert.deepEqual(e.inventario, ['galleta'], 'el premio queda en el inventario');
  // Lois todavía no pide la galleta: falta cumplir el encargo de la bellota.
  assert.equal(tocarZona(e, 'lois-pasto').tipo, 'mirar');

  // El mapa: solo se salta a lugares ya visitados, y no al mismo donde se está.
  assert.equal(viajarA(e, 'barco'), false, 'no se viaja a un lugar sin visitar');
  assert.equal(viajarA(e, 'ciruelas'), false, 'no se viaja al lugar donde ya se está');
  assert.equal(viajarA(e, 'lugar-que-no-existe'), false);
  assert.equal(viajarA(e, 'arbol'), true);
  assert.equal(e.lugar, 'arbol');

  // Día y noche: en el cielo, el sol trae la noche y la luna trae el día; las zonas cambian con el momento.
  const n = crearAventura();
  assert.equal(seCumple(n, { momento: 'dia' }), true);
  assert.equal(seCumple(n, { momento: 'noche' }), false);
  irA(n, 'cielo');
  assert.equal(fondoDe(LUGAR.cielo, 'dia'), 'dia-15');
  assert.equal(fondoDe(LUGAR.cielo, 'noche'), 'dia-16');
  assert.equal(fondoDe(LUGAR.arbol, 'noche'), 'dia-01', 'un lugar con un solo dibujo lo usa siempre');
  assert.ok(zonasDe('cielo', n).some((z) => z.clave === 'sol'));
  assert.ok(!zonasDe('cielo', n).some((z) => z.clave === 'luna'), 'de día no existe la zona de la luna');
  assert.equal(tocarZona(n, 'luna').tipo, 'nada', 'una zona que no existe ahora no responde');
  const anochece = tocarZona(n, 'sol');
  assert.deepEqual([anochece.tipo, anochece.momento, n.momento], ['momento', 'noche', 'noche']);
  assert.equal(tocarZona(n, 'sol').tipo, 'nada', 'de noche ya no existe la zona del sol');
  assert.equal(tocarZona(n, 'estrella').tipo, 'mirar', 'la estrella se mira mientras nadie la pide');
  assert.equal(tocarZona(n, 'luna').tipo, 'momento');
  assert.equal(n.momento, 'dia');

  // Una puerta: el objeto se consigue ganando un minijuego, y solo cuando hace falta y cabe.
  const p = crearAventura();
  irA(p, 'ciruelas');
  assert.equal(tocarZona(p, 'canasta').tipo, 'mirar', 'sin encargo, la canasta solo se mira');
  p.encargos['canasta-de-ciruelas'] = 'pedido';
  assert.deepEqual(pistas(p).filter((x) => x.zona === 'canasta'), [{ zona: 'canasta', tipo: 'recoger' }]);
  assert.deepEqual(tocarZona(p, 'canasta'), { tipo: 'puerta', escena: 'NivelCosecha', objeto: 'canasta' });
  assert.deepEqual(p.inventario, [], 'tocar la puerta no da el objeto: hay que ganar');
  p.inventario = ['bellota', 'leche', 'galleta', 'flor'];
  assert.deepEqual(tocarZona(p, 'canasta'), { tipo: 'nada', motivo: 'no-cabe', objeto: 'canasta' });
  assert.equal(recibir(p, 'canasta'), false, 'con el inventario lleno no entra nada');
  p.inventario = ['bellota'];
  assert.equal(recibir(p, 'canasta'), true);
  assert.equal(recibir(p, 'canasta'), false, 'no se recibe dos veces');
  assert.deepEqual(tocarZona(p, 'canasta'), { tipo: 'nada', motivo: 'ya-lo-llevas', objeto: 'canasta' });
});

// ---------- 5. Guardado ----------

grupo('5. Guardado', () => {
  const almacenFalso = () => {
    const datos = new Map();
    return {
      datos,
      getItem: (k) => (datos.has(k) ? datos.get(k) : null),
      setItem: (k, v) => datos.set(k, String(v)),
      removeItem: (k) => datos.delete(k),
    };
  };
  const almacenRoto = { getItem: () => { throw new Error('roto'); }, setItem: () => { throw new Error('lleno'); }, removeItem: () => { throw new Error('roto'); } };

  // Ida y vuelta.
  const almacen = almacenFalso();
  const e = crearAventura();
  irA(e, 'ciruelas');
  e.encargos['antojo-de-ciruela'] = 'pedido';
  e.inventario.push('ciruela');
  assert.equal(guardar(e, almacen), true);
  assert.ok(almacen.datos.has(LLAVE), `se guarda con la llave ${LLAVE}`);
  assert.deepEqual(cargar(almacen), e);
  borrar(almacen);
  assert.deepEqual(cargar(almacen), crearAventura(), 'sin nada guardado se empieza de nuevo');

  // Datos dañados o basura: siempre sale un estado válido.
  almacen.setItem(LLAVE, '{esto no es json');
  assert.deepEqual(cargar(almacen), crearAventura());
  const nuevo = crearAventura();
  for (const basura of [null, undefined, 42, 'texto', true, [], [1, 2], {}, { lugar: 7, inventario: 'x', encargos: [], visitados: 5 }]) {
    assert.deepEqual(limpiar(basura), nuevo, `limpiar(${JSON.stringify(basura)}) debe dar un estado nuevo`);
  }

  // Claves que ya no existen.
  const viejo = limpiar({
    lugar: 'lugar-fantasma',
    inventario: ['ciruela', 'objeto-fantasma', 3, 'ciruela', 'constructor'],
    encargos: { fantasma: 'pedido', 'antojo-de-ciruela': 'cumplido', raro: 'otra-cosa', constructor: 'pedido', toString: 'cumplido' },
    visitados: ['arbol', 'lugar-fantasma', 'ciruelas', 'ciruelas'],
  });
  assert.deepEqual(viejo, {
    version: 1, lugar: LUGAR_INICIAL, inventario: ['ciruela'],
    encargos: { 'antojo-de-ciruela': 'cumplido' }, visitados: ['arbol', 'ciruelas'], momento: 'dia',
  });
  // El momento: se respeta si es válido; si falta o es raro, es de día.
  assert.equal(limpiar({ momento: 'noche' }).momento, 'noche');
  assert.equal(limpiar({ momento: 'tarde' }).momento, 'dia');
  assert.equal(limpiar({ lugar: 'ciruelas' }).lugar, 'ciruelas');
  assert.ok(limpiar({ lugar: 'ciruelas' }).visitados.includes('ciruelas'), 'el lugar actual cuenta como visitado');

  // Almacén roto: el último estado se recuerda en memoria y solo entonces se usa.
  const e2 = crearAventura();
  e2.encargos['antojo-de-ciruela'] = 'pedido';
  assert.equal(guardar(e2, almacenRoto), false);
  assert.deepEqual(cargar(almacenRoto), e2, 'si guardar falló, cargar devuelve el último estado recordado');
  const bueno = almacenFalso();
  assert.equal(guardar(crearAventura(), bueno), true);
  assert.deepEqual(cargar(bueno), crearAventura(), 'tras un guardado correcto la memoria ya no se usa');
  assert.deepEqual(cargar(almacenRoto), crearAventura(), 'un almacén roto sin memoria da una partida nueva');
});

// ---------- Resultado ----------

console.log(fallos === 0 ? `\nTodo bien${avisos ? ` (${avisos} aviso${avisos > 1 ? 's' : ''})` : ''}.` : `\n${fallos} comprobación(es) fallaron.`);
process.exit(fallos === 0 ? 0 : 1);
