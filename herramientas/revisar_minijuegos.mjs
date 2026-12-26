// Revisa los minijuegos y el sonido: que sus datos, imágenes y sonidos estén completos y que las reglas del jardín y de la pesca funcionen.
//
// Uso:  node herramientas/revisar_minijuegos.mjs     (también lo corre «npm run comprobar»)
//
// Como los datos y las reglas no usan Phaser, aquí se importan y se prueban tal cual, sin abrir
// el juego. Hace ocho grupos de comprobaciones y sale con código 1 (y un mensaje claro) si alguno falla:
//   1. Imágenes: cada imagen declarada existe en public/ y ninguna clave está repetida.
//   2. Datos de «¿Dónde están los gatos?»: rondas, escondites, brazos y cuerpos.
//   3. Datos del jardín, la pesca y el menú: plantas, postales, peces, versiones, y lo que se declara de cada minijuego, de la
//      campaña y de la aventura de acertijos. También a qué menú se vuelve desde cada uno y cuándo lleva su estrella.
//   4. Reglas del jardín: sembrar, regar, crecer de día o de noche, cosechar y guardar.
//   5. Reglas de la pesca: lanzar, qué pez sale, la lucha y la libreta.
//   6. Sonidos: cada sonido de la lista tiene sus archivos en public/sonido/, con el nombre que toca.
//   7. Lo que se elige en «Opciones»: la música y los efectos se encienden, se apagan y se recuerdan.
//   8. Qué imágenes se bajan al arrancar el juego y cuáles al entrar en los acertijos: entre las dos veces, todas.
//
// Las pruebas de reglas no dependen de los números de dificultad: se pueden ajustar los
// tiempos de las plantas o el peso de los peces sin tocar este archivo. La única que mira la
// dificultad, y a propósito, es la del «jugador de prueba» de la pesca: avisa si al ajustar
// un pez queda casi imposible de pescar (ver PESCA_MINIMA, más abajo).
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ANCHO, ALTO, ESCALA_ILUSTRACION } from '../src/comun/config.js';
import { ILUSTRACIONES } from '../src/comun/ilustraciones.js';
import { CALCOMANIAS } from '../src/comun/listaCalcomanias.js';
import { GENERADAS } from '../src/comun/generadas.js';
import { esDeLosAcertijos, pedirImagenes, pedirImagenesUnaVez } from '../src/comun/imagenes.js';
import { ARTE } from '../src/comun/arte.js';
import { IDIOMAS } from '../src/comun/idioma.js';
import { marcarCompletado } from '../src/comun/progreso.js';
import { SONIDOS, SONIDO, CARPETA_SONIDO } from '../src/comun/sonidos.js';
import { GRUPOS_DE_SONIDO, sonidoEncendido, encenderSonido, archivosQueSirven } from '../src/comun/sonido.js';
import { GATOS, ESCENARIOS, PIEZAS } from '../src/juegos/gatos/piezas.js';
import { RONDAS, SENUELOS, OFERTA_DE_VIDA } from '../src/juegos/gatos/rondas.js';
import { ESCONDITES } from '../src/juegos/gatos/escondites.js';
import { ESQUELETOS } from '../src/juegos/gatos/esqueletos.js';
import { CUERPOS } from '../src/juegos/gatos/cuerpos.js';
import { PLANTAS } from '../src/juegos/jardin/plantas.js';
import { POSTALES } from '../src/juegos/jardin/postales.js';
import * as jardin from '../src/juegos/jardin/reglas.js';
import { PECES, ZONAS } from '../src/juegos/pesca/peces.js';
import * as pesca from '../src/juegos/pesca/reglas.js';
import { abrirPuerta, cerrarPuerta } from '../src/juegos/aventura/puerta.js';
import { CAPITULO_1 } from '../src/juegos/acertijos/capitulos/capitulo-1.js';
import { crearPartida } from '../src/juegos/acertijos/reglas.js';
import * as acertijos from '../src/juegos/acertijos/guardado.js';
import { AVENTURA_DE_ACERTIJOS, CAMPANA, EN_LA_LISTA, estaCompleto, menuDe, minijuego, MINIJUEGOS } from '../src/menu/minijuegos.js';
import { VERSION_ACTUAL, VERSIONES_PUBLICADAS, HISTORIA, BITACORA } from '../src/menu/historial.js';
import { RAIZ, rutaCorta, archivosDe, grupo, sinProblemas, almacenFalso, almacenRoto, conAlmacen, azarCon, terminar } from './ayudas_de_revision.mjs';

// ---------- Ayudas ----------

const esNumero = Number.isFinite;
const esEntero = Number.isInteger;
const clavesDe = (lista) => lista.map((elemento) => elemento.clave);

// Devuelve las claves que aparecen más de una vez en una lista.
function repetidas(claves) {
  return [...new Set(claves.filter((clave, i) => claves.indexOf(clave) !== i))];
}

// Revisa un contorno { elipse: [x, y, radioX, radioY] } o { puntos: [[x, y], …] }, en píxeles del juego.
// Devuelve la lista de problemas (vacía si está bien).
function problemasDeForma(forma, donde) {
  if (forma?.elipse) {
    const [x, y, rx, ry] = forma.elipse;
    if (![x, y, rx, ry].every(esNumero) || rx <= 0 || ry <= 0) return [`${donde}: la elipse debe ser [x, y, radioX, radioY]`];
    if (x - rx < 0 || x + rx > ANCHO || y - ry < 0 || y + ry > ALTO) return [`${donde}: la elipse [${forma.elipse}] se sale de ${ANCHO}x${ALTO}`];
    return [];
  }
  if (Array.isArray(forma?.puntos)) {
    if (forma.puntos.length < 3) return [`${donde}: un contorno de puntos necesita al menos 3`];
    return forma.puntos
      .filter((punto) => !Array.isArray(punto) || punto.length !== 2 || !punto.every(esNumero) || punto[0] < 0 || punto[0] > ANCHO || punto[1] < 0 || punto[1] > ALTO)
      .map((punto) => `${donde}: el punto ${JSON.stringify(punto)} está mal escrito o se sale de ${ANCHO}x${ALTO}`);
  }
  return [`${donde}: el contorno debe tener «elipse» o «puntos»`];
}

// Todas las imágenes que existen cuando el juego termina de cargar (lo que arma src/menu/Arranque.js):
// las de las listas, las dos caras extra de cada gato y la gotita del jardín, que se dibujan con código. Las de los
// acertijos no están: esa aventura las baja al entrar en ella, así que un minijuego no puede contar con ellas.
const texturas = new Set([
  ...clavesDe([...ILUSTRACIONES, ...CALCOMANIAS, ...GATOS, ...PIEZAS, ...ESCENARIOS, ...[...ARTE, ...GENERADAS].filter((imagen) => !esDeLosAcertijos(imagen))]),
  ...GATOS.flatMap((gato) => [`${gato.clave}-burla`, `${gato.clave}-sorpresa`]),
  'gota',
]);
const ilustraciones = new Set(clavesDe(ILUSTRACIONES));

// ---------- 1. Imágenes ----------

// Lo que está mal en una línea de generadas.js. Las imágenes generadas dicen en qué juego se usan, porque ese juego avisa de
// que tiene elementos hechos con IA. Solo valen los juegos que ya saben dar ese aviso (el álbum del jardín, la libreta de la
// pesca y la pausa de los acertijos). Que las de los acertijos se usen de verdad lo mira revisar_acertijos.mjs.
function problemasDeGenerada({ clave, archivo = '', juego }) {
  const problemas = [];
  if (!['jardin', 'pesca', 'acertijos'].includes(juego)) problemas.push(`generadas.js, «${clave}»: falta decir en qué juego se usa (juego: 'jardin', 'pesca' o 'acertijos'). Si es de otro juego, primero hay que enseñarle a avisar de que tiene imágenes hechas con IA`);
  // Un JPG no tiene transparencia: solo sirve para los fondos de los acertijos. Un pez saldría dentro de un rectángulo.
  const [formatos, cual] = juego === 'acertijos' ? [/^[a-z0-9-]+\.(png|jpg)$/, 'un PNG, o un JPG si es un fondo,'] : [/^[a-z0-9-]+\.png$/, 'un PNG'];
  if (!formatos.test(archivo)) problemas.push(`generadas.js, «${clave}»: el archivo debe ser ${cual} con nombre en minúsculas y sin espacios, y es «${archivo}»`);
  return problemas;
}

grupo('1. Imágenes', () => {
  const problemas = [];

  // Cada archivo declarado tiene que estar en su carpeta de public/.
  const carpetas = [
    ['ilustraciones', ILUSTRACIONES],
    ['derivados/recortes', [...GATOS, ...PIEZAS]],
    ['derivados/escenarios', ESCENARIOS],
    ['arte', ARTE],
    ['generadas', GENERADAS],
  ];
  for (const [carpeta, lista] of carpetas) {
    // Se compara con los nombres que hay en la carpeta, letra por letra: en Windows «Dia-01.png» y
    // «dia-01.png» son el mismo archivo, pero donde se publica el juego (GitHub Pages) no lo son.
    const ruta = join(RAIZ, 'public', carpeta);
    const nombres = new Set(existsSync(ruta) ? readdirSync(ruta) : []);
    for (const imagen of lista) {
      if (!nombres.has(imagen.archivo)) problemas.push(`«${imagen.clave}»: no existe el archivo public/${carpeta}/${imagen.archivo} (con ese nombre exacto, mayúsculas incluidas)`);
    }
  }

  // Todas las imágenes comparten un solo «cajón» de claves: si dos se llaman igual, una tapa a la otra.
  // También cuentan las que se dibujan con código (las caras de los gatos y la gotita). El arte nuevo
  // y las imágenes generadas sí pueden llamarse como una de esas: es la manera prevista de reemplazarlas
  // (ver src/comun/arte.js y generadas.js).
  const dibujadasConCodigo = [...GATOS.flatMap((gato) => [`${gato.clave}-burla`, `${gato.clave}-sorpresa`]), 'gota'];
  const todas = [
    ...clavesDe([...ILUSTRACIONES, ...CALCOMANIAS, ...GATOS, ...PIEZAS, ...ESCENARIOS]),
    ...dibujadasConCodigo,
    ...clavesDe(ARTE).filter((clave) => !dibujadasConCodigo.includes(clave)),
    // (Una clave que esté a la vez en el arte nuevo y en lo generado tiene su propio aviso, más abajo.)
    ...clavesDe(GENERADAS).filter((clave) => !dibujadasConCodigo.includes(clave) && !clavesDe(ARTE).includes(clave)),
  ];
  for (const clave of repetidas(todas)) problemas.push(`la clave de imagen «${clave}» está repetida (entre ilustraciones, calcomanías, recortes, escenarios, arte nuevo, generadas y las que se dibujan con código)`);
  for (const clave of repetidas(clavesDe(ARTE))) problemas.push(`arte.js: la clave «${clave}» está dos veces`);
  // Lo temporal se retira cuando llega su dibujo: una clave no puede estar en las dos listas.
  for (const clave of clavesDe(ARTE).filter((clave) => clavesDe(GENERADAS).includes(clave))) {
    problemas.push(`«${clave}» está en arte.js y en generadas.js: ya llegó su dibujo, así que el temporal se quita de generadas.js (y su archivo, de public/generadas/)`);
  }
  // Los archivos del arte nuevo: PNG, con el nombre en minúsculas y sin espacios, para que valga igual
  // en Windows y en el sitio publicado.
  for (const imagen of ARTE) {
    if (!/^[a-z0-9-]+\.png$/.test(imagen.archivo ?? '')) problemas.push(`arte.js, «${imagen.clave}»: el archivo debe ser un PNG con nombre en minúsculas y sin espacios, y es «${imagen.archivo}»`);
  }

  problemas.push(...GENERADAS.flatMap(problemasDeGenerada));
  // Un pez generado tiene que llamarse como una captura que existe: 'pez-' y su clave.
  for (const imagen of GENERADAS.filter((imagen) => imagen.juego === 'pesca')) {
    if (!PECES.some((pez) => imagen.clave === `pez-${pez.clave}`)) problemas.push(`generadas.js, «${imagen.clave}»: no hay ninguna captura con esa clave en src/juegos/pesca/peces.js`);
  }

  // Cada calcomanía se recorta de una ilustración que existe, con el centro dentro de ella.
  // (El borde del recorte sí puede asomarse un poco fuera, como el del gato mago: esa franja sale en blanco.)
  const anchoOriginal = ANCHO / ESCALA_ILUSTRACION;
  const altoOriginal = ALTO / ESCALA_ILUSTRACION;
  for (const c of CALCOMANIAS) {
    const donde = `calcomanía «${c.clave}»`;
    if (!ilustraciones.has(c.origen)) problemas.push(`${donde}: su origen «${c.origen}» no está en ilustraciones.js`);
    if (![c.x, c.y, c.rx, c.ry, c.ancho].every(esNumero) || c.rx <= 0 || c.ry <= 0 || c.ancho <= 0) {
      problemas.push(`${donde}: necesita x, y, rx, ry y ancho, todos números mayores que cero`);
    } else if (c.x < 0 || c.x > anchoOriginal || c.y < 0 || c.y > altoOriginal) {
      problemas.push(`${donde}: el centro del recorte (${c.x}, ${c.y}) cae fuera de la ilustración (${anchoOriginal}x${altoOriginal})`);
    }
  }

  sinProblemas(problemas, 'Hay imágenes mal declaradas:');
});

grupo('1b. El revisor avisa de una imagen generada mal declarada', () => {
  // Cada una con lo que tiene que decir; las que están bien, con null.
  const casos = [
    [{ clave: 'pez-globo', archivo: 'pez-globo.png', juego: 'pesca' }, null],
    [{ clave: 'cap1-boya', archivo: 'cap1-boya.png', juego: 'acertijos' }, null],
    [{ clave: 'cap1-fondo', archivo: 'cap1-fondo.jpg', juego: 'acertijos' }, null],
    [{ clave: 'pez-globo', archivo: 'pez-globo.jpg', juego: 'pesca' }, 'el archivo debe ser un PNG con nombre'],
    [{ clave: 'brote', archivo: 'brote.jpg', juego: 'jardin' }, 'el archivo debe ser un PNG con nombre'],
    [{ clave: 'cap1-boya', archivo: 'cap1-boya.webp', juego: 'acertijos' }, 'el archivo debe ser un PNG, o un JPG si es un fondo'],
    [{ clave: 'cap1-boya', archivo: 'Cap1 boya.png', juego: 'acertijos' }, 'con nombre en minúsculas y sin espacios'],
    [{ clave: 'cap1-boya', juego: 'acertijos' }, 'con nombre en minúsculas y sin espacios'],
    [{ clave: 'cap1-boya', archivo: 'cap1-boya.png' }, 'falta decir en qué juego se usa'],
    [{ clave: 'cap1-boya', archivo: 'cap1-boya.png', juego: 'acertijo' }, 'falta decir en qué juego se usa'],
  ];
  for (const [imagen, esperado] of casos) {
    const problemas = problemasDeGenerada(imagen);
    assert.ok(esperado === null ? problemas.length === 0 : problemas.length === 1 && problemas[0].includes(esperado), `«${imagen.archivo}» (${imagen.juego}): debía decir «${esperado}» y dijo «${problemas.join(' / ')}»`);
  }
});

// ---------- 2. Datos de «¿Dónde están los gatos?» ----------

grupo('2. Datos de los gatos: rondas, escondites, brazos y cuerpos', () => {
  const problemas = [];
  const exigir = (condicion, mensaje) => {
    if (!condicion) problemas.push(mensaje);
  };
  const gatos = new Set(clavesDe(GATOS));

  // Escondites de cada ilustración.
  const TIPOS = ['arriba', 'izquierda', 'derecha'];
  for (const [dia, lista] of Object.entries(ESCONDITES)) {
    for (const clave of repetidas(clavesDe(lista))) problemas.push(`escondites de ${dia}: la clave «${clave}» está repetida`);
    for (const escondite of lista) {
      const donde = `escondite «${escondite.clave}» de ${dia}`;
      exigir(TIPOS.includes(escondite.tipo), `${donde}: «tipo» debe ser ${TIPOS.join(', ')}`);
      exigir(gatos.has(escondite.gato), `${donde}: el gato «${escondite.gato}» no está en piezas.js`);
      exigir([escondite.x, escondite.y].every(esNumero), `${donde}: necesita «x» e «y»`);
      exigir(escondite.sobresale > 0 && escondite.ancho > 0, `${donde}: «sobresale» y «ancho» deben ser mayores que cero`);
      problemas.push(...problemasDeForma(escondite.ventana, `${donde}, ventana`));
    }
  }

  // Rondas: cada una se puede jugar y ganar con los datos que tiene.
  RONDAS.forEach((ronda, i) => {
    const donde = `ronda ${i + 1} (${ronda.escenario})`;
    const disponibles = ESCONDITES[ronda.escenario]?.length ?? 0;
    exigir(disponibles > 0, `${donde}: no hay escondites para «${ronda.escenario}» en escondites.js`);
    exigir(texturas.has(`${ronda.escenario}-sin-gatos`), `${donde}: falta el escenario sin gatos en piezas.js (ESCENARIOS)`);
    exigir(esEntero(ronda.escondites) && ronda.escondites >= 1 && ronda.escondites <= disponibles, `${donde}: usa ${ronda.escondites} escondites y hay ${disponibles}`);
    exigir(esEntero(ronda.aLaVez) && ronda.aLaVez >= 1 && ronda.aLaVez <= ronda.escondites, `${donde}: «aLaVez» (${ronda.aLaVez}) no puede pasar de los escondites que usa`);
    exigir(ronda.asomado > 0, `${donde}: «asomado» debe ser mayor que cero`);
    exigir(Array.isArray(ronda.pausa) && ronda.pausa[0] > 0 && ronda.pausa[0] <= ronda.pausa[1], `${donde}: «pausa» debe ser [mínimo, máximo]`);
    exigir(ronda.amague >= 0 && ronda.senuelo >= 0 && ronda.amague + ronda.senuelo < 1, `${donde}: «amague» + «senuelo» debe ser menor que 1, o nunca saldría un gato de verdad`);
    exigir(esEntero(ronda.meta) && ronda.meta >= 1, `${donde}: «meta» debe ser un número entero mayor que cero`);
    exigir(esEntero(ronda.fallos) && ronda.fallos >= 1, `${donde}: «fallos» debe ser un número entero mayor que cero`);
    exigir(ronda.senuelo === 0 || SENUELOS.length > 0, `${donde}: tiene señuelos pero la lista SENUELOS está vacía`);
  });
  for (const senuelo of SENUELOS) exigir(texturas.has(senuelo), `señuelo «${senuelo}»: no hay ninguna imagen con esa clave`);
  exigir(OFERTA_DE_VIDA.conVidas >= 1 && OFERTA_DE_VIDA.esperaMinima > 0 && OFERTA_DE_VIDA.esperaMinima <= OFERTA_DE_VIDA.esperaMaxima, 'OFERTA_DE_VIDA: «conVidas» debe ser 1 o más y «esperaMinima» no puede pasar de «esperaMaxima»');

  // Brazos: las imágenes existen y están las poses que el código pide por su nombre (OpcionDeVida.js).
  for (const [dia, esqueleto] of Object.entries(ESQUELETOS)) {
    const donde = `brazo de ${dia}`;
    const poses = esqueleto.poses ?? {};
    const imagenes = [esqueleto.brazo, esqueleto.mano, esqueleto.tapa?.imagen, esqueleto.objeto?.imagen, esqueleto.objeto?.aspas?.palo, esqueleto.objeto?.aspas?.imagen];
    for (const imagen of imagenes.filter((clave) => clave !== undefined)) exigir(texturas.has(imagen), `${donde}: la imagen «${imagen}» no está en piezas.js`);
    exigir(ESCONDITES[dia], `${donde}: ese día no tiene escondites, así que ninguna ronda lo usa`);
    exigir(esNumero(esqueleto.hombro?.x) && esNumero(esqueleto.hombro?.y), `${donde}: necesita «hombro» con x e y`);
    exigir(esqueleto.largoBrazo > 0 && esqueleto.largoAntebrazo > 0, `${donde}: «largoBrazo» y «largoAntebrazo» deben ser mayores que cero`);
    exigir([1, -1].includes(esqueleto.lado), `${donde}: «lado» debe ser 1 o -1`);
    exigir(esqueleto.objeto?.imagen, `${donde}: necesita un «objeto» que ofrecer`);

    const necesarias = ['reposo', 'anticipacion', 'ofrecer'];
    if (!esqueleto.objeto?.enMano) necesarias.push('tomar'); // tiene que ir por el objeto
    if (esqueleto.siNoLoToman === 'comer' || esqueleto.alEmpezar === 'comer') necesarias.push('boca');
    if (esqueleto.alEmpezar === 'soplar') necesarias.push('soplar');
    if (esqueleto.siNoLoToman === 'volar') necesarias.push('soltar', 'recoger');
    for (const pose of necesarias) exigir(poses[pose], `${donde}: falta la pose «${pose}»`);
    for (const [nombre, pose] of Object.entries(poses)) exigir(esNumero(pose.x) && esNumero(pose.y), `${donde}: la pose «${nombre}» necesita x e y`);

    exigir(['comer', 'guardar', 'volar'].includes(esqueleto.siNoLoToman), `${donde}: «siNoLoToman» debe ser comer, guardar o volar`);
    exigir([undefined, 'comer', 'soplar'].includes(esqueleto.alEmpezar), `${donde}: «alEmpezar» debe ser comer o soplar (o no estar)`);
    if (necesarias.includes('boca')) exigir(esqueleto.boca, `${donde}: se lo come, así que necesita los datos de «boca»`);
    if (esqueleto.siNoLoToman === 'volar') {
      const cuerpo = CUERPOS[dia];
      exigir(cuerpo?.suelo && cuerpo?.posturas?.agachada, `${donde}: con «volar» hace falta un cuerpo en cuerpos.js con «suelo» y la postura «agachada»`);
    }
  }

  // Cuerpos: van sobre un brazo, sus imágenes existen y las posturas que se nombran están.
  for (const [dia, cuerpo] of Object.entries(CUERPOS)) {
    const donde = `cuerpo de ${dia}`;
    exigir(ESQUELETOS[dia], `${donde}: ese día no tiene brazo en esqueletos.js`);
    exigir(esNumero(cuerpo.cintura?.x) && esNumero(cuerpo.cintura?.y), `${donde}: necesita «cintura» con x e y`);
    exigir(cuerpo.tronco?.imagen, `${donde}: necesita «tronco»`);
    exigir(cuerpo.posturas?.['de-pie'], `${donde}: falta la postura «de-pie»`);
    const partes = [cuerpo.tronco, cuerpo.cabeza, cuerpo.cuelloBlusa, cuerpo.delante, cuerpo.brazoIzq, cuerpo.cadera, cuerpo.suelo, ...(cuerpo.piernas ?? [])];
    for (const parte of partes.filter(Boolean)) exigir(texturas.has(parte.imagen), `${donde}: la imagen «${parte.imagen}» no está en piezas.js`);
    for (const [pose, postura] of Object.entries(cuerpo.acompana ?? {})) {
      exigir(ESQUELETOS[dia]?.poses?.[pose], `${donde}: «acompana» nombra la pose «${pose}», que su brazo no tiene`);
      exigir(cuerpo.posturas?.[postura], `${donde}: «acompana» nombra la postura «${postura}», que no existe`);
    }
  }

  sinProblemas(problemas, 'Hay datos de «¿Dónde están los gatos?» que no cuadran:');
});

// ---------- 3. Datos del jardín, la pesca y el menú ----------

const MAXIMO_DE_PASOS = 6; // pasos que caben en el cartel de reglas
const LETRAS_POR_PASO = 95; // letras que caben en un paso sin achicar la letra
const JUEGOS_QUE_CABEN = 5; // tarjetas que caben en la lista de minijuegos (TARJETA, en src/menu/ListaMinijuegos.js)
const LETRAS_EN_LA_LISTA = 80; // letras de una descripción en su tarjeta de la lista: caben dos renglones
const LETRAS_EN_LA_PORTADA = 110; // letras de la descripción de la primera tarjeta: en su portada caben dos renglones; con tres pisaría el título

// Las claves de las escenas que registra src/main.js. Las escenas usan Phaser y no se pueden abrir desde Node, así que se leen
// como texto: la lista `scene: [Arranque, Menu, …]`, de qué archivo sale cada una y la clave que lleva en su super('…').
function escenasRegistradas() {
  const principal = readFileSync(join(RAIZ, 'src', 'main.js'), 'utf8');
  const lista = principal.match(/\bscene: \[\s*(\w+(?:,\s*\w+)*),?\s*\]/)?.[1].split(/,\s*/) ?? [];
  assert.ok(lista.includes('Menu'), 'no se encontró la lista de escenas en src/main.js: ¿se escribe de otra manera? (escenasRegistradas, en revisar_minijuegos.mjs)');
  return new Set(
    lista.map((nombre) => {
      const archivo = principal.match(new RegExp(`import ${nombre} from '\\./([^']+)'`))?.[1];
      const clave = archivo && readFileSync(join(RAIZ, 'src', archivo), 'utf8').match(/\bsuper\('(\w+)'/)?.[1];
      assert.ok(clave, `src/main.js registra la escena ${nombre}, pero no se encontró su clave, la de su super('…')`);
      return clave;
    })
  );
}

// Lo que está mal en lo que declara src/menu/minijuegos.js.
//   principal = el juego de la primera tarjeta del menú; lista = los de la lista de minijuegos, en orden.
//   nombre    = el del capítulo que se juega en el principal, { es, en }: su descripción tiene que llevarlo.
//   escenas   = las claves de las escenas que existen.
function problemasDeLosJuegos({ principal, lista, nombre, escenas }) {
  const problemas = [];
  const exigir = (condicion, mensaje) => {
    if (!condicion) problemas.push(`minijuegos.js${mensaje}`);
  };
  const juegos = [principal, ...lista];
  for (const clave of repetidas(clavesDe(juegos))) exigir(false, `: la clave «${clave}» está repetida`);
  for (const numero of repetidas(juegos.flatMap((juego) => juego.numeros ?? []))) {
    exigir(false, `: el número ${numero} de «numeros» está en dos juegos: completar uno marcaría la estrella del otro`);
  }
  for (const llave of repetidas(juegos.flatMap((juego) => [juego.reglas.llave, ...juego.desarrollo.guardado]))) {
    exigir(false, `: la llave «${llave}» está dos veces, entre las de las reglas y las de «guardado»: una cosa taparía a la otra`);
  }
  exigir(lista.length <= JUEGOS_QUE_CABEN, `: hay ${lista.length} juegos en la lista de minijuegos y en la pantalla caben ${JUEGOS_QUE_CABEN}`);

  for (const juego of juegos) {
    const donde = `, «${juego.clave}»`;
    // Lo que se abre al empezar. Con una clave que no existe, «Empezar» dejaría la pantalla vacía.
    for (const escena of [juego.clave, ...(juego.niveles ?? []).map((nivel) => nivel.escena).filter(Boolean)]) {
      exigir(escenas.has(escena), `${donde}: src/main.js no registra ninguna escena «${escena}»`);
    }
    // De dónde sale su estrella: de los números guardados o de una función, pero no de las dos cosas.
    exigir((juego.numeros === undefined) !== (juego.completado === undefined), `${donde}: para su estrella hace falta «numeros» o «completado», uno de los dos y solo uno`);
    if (juego.numeros !== undefined) exigir(juego.numeros.length > 0 && juego.numeros.every((numero) => esEntero(numero) && numero >= 1), `${donde}: «numeros» debe traer números enteros`);
    if (juego.completado !== undefined) exigir(typeof juego.completado === 'function', `${donde}: «completado» debe ser una función`);

    exigir(texturas.has(juego.miniatura), `${donde}: la miniatura «${juego.miniatura}» no existe`);
    for (const nivel of juego.niveles ?? []) exigir(texturas.has(nivel.miniatura), `${donde}: la miniatura «${nivel.miniatura}» de un nivel no existe`);

    // Los textos: en todos los idiomas y sin saltos de línea a mano, porque quien los dibuja ya parte los renglones.
    const textos = [
      ['el título', juego.titulo],
      ['la descripción', juego.descripcion],
      ['el título de las reglas', juego.reglas.titulo],
      ['el botón de las reglas', juego.reglas.boton],
      ...juego.reglas.pasos.map(([, texto]) => ['un paso de las reglas', texto]),
      ...(juego.niveles ?? []).map((nivel) => ['el nombre de un nivel', nivel.nombre]),
      // Un interruptor puede llevar una cadena suelta, porque es para quien desarrolla. Si trae idiomas, van todos.
      ...juego.desarrollo.interruptores.filter(([, texto]) => typeof texto !== 'string').map(([, texto]) => ['el texto de un interruptor', texto]),
    ];
    for (const [cual, texto] of textos) {
      for (const { clave: idioma } of IDIOMAS) {
        const frase = texto?.[idioma];
        if (typeof frase !== 'string' || frase.trim() === '') exigir(false, `${donde}: falta «${idioma}» en ${cual}`);
        else exigir(!frase.includes('\n'), `${donde}: ${cual} (${idioma}) lleva un salto de línea a mano; los renglones se parten solos`);
      }
    }

    // El icono de un paso es una imagen o un número; cualquier otra cosa saldría escrita dentro de un círculo.
    for (const [icono] of juego.reglas.pasos) exigir(/^\d+$/.test(icono) || texturas.has(icono), `${donde}: el icono «${icono}» de las reglas no es una imagen ni un número`);
    // El cartel de reglas se acomoda solo, pero la pantalla tiene un límite: con más pasos o textos más largos no cabe con letra legible.
    exigir(juego.reglas.pasos.length <= MAXIMO_DE_PASOS, `${donde}: las reglas tienen ${juego.reglas.pasos.length} pasos y caben ${MAXIMO_DE_PASOS}`);
    for (const [, texto] of juego.reglas.pasos) {
      for (const [idioma, frase] of Object.entries(texto)) {
        exigir(frase.length <= LETRAS_POR_PASO, `${donde}: un paso de las reglas (${idioma}) tiene ${frase.length} letras y el máximo es ${LETRAS_POR_PASO}: «${frase.slice(0, 40)}…»`);
      }
    }
    for (const llave of [juego.reglas.llave, ...juego.desarrollo.guardado]) exigir(String(llave).startsWith('dias-de-gatos.'), `${donde}: la llave «${llave}» debe empezar por «dias-de-gatos.»`);
    exigir(['undefined', 'function'].includes(typeof juego.desarrollo.alBorrar), `${donde}: «alBorrar» debe ser una función (o no estar)`);

    const [caben, sitio] = juego === principal ? [LETRAS_EN_LA_PORTADA, 'en su portada'] : [LETRAS_EN_LA_LISTA, 'en su tarjeta de la lista'];
    for (const [idioma, frase] of Object.entries(juego.descripcion)) {
      exigir(frase.length <= caben, `${donde}: la descripción (${idioma}) tiene ${frase.length} letras y ${sitio} caben ${caben}`);
    }
  }

  for (const [idioma, frase] of Object.entries(nombre)) {
    exigir(principal.descripcion[idioma]?.includes(frase), `, «${principal.clave}»: la descripción (${idioma}) no lleva el nombre del capítulo, «${frase}»`);
  }
  return problemas;
}

grupo('3. Datos del jardín, la pesca, el menú y las versiones', () => {
  const problemas = [];
  const exigir = (condicion, mensaje) => {
    if (!condicion) problemas.push(mensaje);
  };

  // Plantas.
  for (const clave of repetidas(clavesDe(PLANTAS))) problemas.push(`plantas: la clave «${clave}» está repetida`);
  for (const planta of PLANTAS) {
    const donde = `planta «${planta.clave}»`;
    exigir(texturas.has(planta.calcomania), `${donde}: la calcomanía «${planta.calcomania}» no existe`);
    exigir(planta.segundos > 0, `${donde}: «segundos» debe ser mayor que cero`);
    exigir(['dia', 'noche'].includes(planta.cuando), `${donde}: «cuando» debe ser dia o noche`);
    exigir(planta.valor >= 1, `${donde}: «valor» debe ser 1 o más`);
    exigir(esEntero(planta.semillas) && planta.semillas >= 0, `${donde}: «semillas» debe ser un número entero, 0 o más`);
  }
  exigir(PLANTAS.some((planta) => planta.semillas > 0), 'plantas: ninguna empieza con semillas, así que no se podría sembrar nada');

  // Postales: el álbum lleva solo las ilustraciones originales, cada una más cara que la anterior.
  exigir(POSTALES.length === ILUSTRACIONES.length, `postales: hay ${POSTALES.length} y las ilustraciones son ${ILUSTRACIONES.length}`);
  for (const clave of repetidas(clavesDe(POSTALES))) problemas.push(`postales: la ilustración «${clave}» está dos veces en el álbum`);
  POSTALES.forEach((postal, i) => {
    exigir(ilustraciones.has(postal.clave), `postal ${i + 1}: «${postal.clave}» no es una ilustración original`);
    exigir(postal.costo > (POSTALES[i - 1]?.costo ?? 0), `postal ${i + 1}: su costo (${postal.costo}) debe ser mayor que el de la anterior`);
  });

  // Zonas y peces.
  for (const clave of repetidas(clavesDe(ZONAS))) problemas.push(`zonas de pesca: la clave «${clave}» está repetida`);
  ZONAS.forEach((zona, i) => {
    exigir(zona.hasta > (ZONAS[i - 1]?.hasta ?? 0), `zona «${zona.clave}»: «hasta» debe ser mayor que el de la zona anterior`);
    exigir(PECES.some((pez) => pez.zona === zona.clave), `zona «${zona.clave}»: no vive ningún pez ahí, y lanzar a esa zona fallaría`);
  });
  exigir(ZONAS.at(-1)?.hasta === 1, 'zonas de pesca: la última debe llegar hasta 1 (el final del medidor)');

  const FORMAS = ['normal', 'larga', 'alta', 'redonda'];
  for (const clave of repetidas(clavesDe(PECES))) problemas.push(`peces: la clave «${clave}» está repetida`);
  for (const pez of PECES) {
    const donde = `pez «${pez.clave}»`;
    exigir(ZONAS.some((zona) => zona.clave === pez.zona), `${donde}: la zona «${pez.zona}» no existe`);
    exigir(pez.peso > 0, `${donde}: «peso» debe ser mayor que cero`);
    exigir(Array.isArray(pez.cm) && pez.cm[0] > 0 && pez.cm[0] <= pez.cm[1], `${donde}: «cm» debe ser [mínimo, máximo]`);
    exigir(pez.red > 0 && pez.red < 1, `${donde}: «red» debe estar entre 0 y 1`);
    exigir(pez.rapidez > 0 && pez.salto > 0 && pez.fuerza > 0, `${donde}: «rapidez», «salto» y «fuerza» deben ser mayores que cero`);
    exigir(Array.isArray(pez.pausa) && pez.pausa[0] > 0 && pez.pausa[0] <= pez.pausa[1], `${donde}: «pausa» debe ser [mínimo, máximo]`);
    exigir([undefined, 'abajo', 'arriba'].includes(pez.tendencia), `${donde}: «tendencia» debe ser abajo o arriba (o no estar)`);
    if (pez.calcomania !== undefined) exigir(texturas.has(pez.calcomania), `${donde}: la calcomanía «${pez.calcomania}» no existe`);
    else exigir(esNumero(pez.color) && FORMAS.includes(pez.forma), `${donde}: sin calcomanía necesita «color» y una «forma» (${FORMAS.join(', ')})`);
  }

  // La aventura de acertijos, la campaña y los minijuegos, tal como los declara el menú.
  problemas.push(...problemasDeLosJuegos({ principal: AVENTURA_DE_ACERTIJOS, lista: EN_LA_LISTA, nombre: CAPITULO_1.nombre, escenas: escenasRegistradas() }));

  // Versiones y bitácora.
  const VERSIONES_QUE_CABEN = 3; // tarjetas de versiones antiguas que caben en su pantalla
  exigir(BITACORA.every((version, i) => version.numero === i + 1), 'historial.js: la BITACORA debe ir numerada 1, 2, 3… sin saltos');
  exigir(BITACORA.at(-1)?.numero === VERSION_ACTUAL, `historial.js: VERSION_ACTUAL es ${VERSION_ACTUAL} pero la última entrada de la BITACORA es la ${BITACORA.at(-1)?.numero}`);
  for (const carpeta of repetidas(VERSIONES_PUBLICADAS.map((version) => version.carpeta))) problemas.push(`historial.js: la carpeta «${carpeta}» está repetida en VERSIONES_PUBLICADAS`);
  for (const version of VERSIONES_PUBLICADAS) exigir(version.numero < VERSION_ACTUAL, `historial.js: la versión publicada ${version.numero} no es anterior a la actual`);
  for (const [escena, historia] of Object.entries(HISTORIA)) {
    exigir(minijuego(escena), `historial.js: «${escena}» no es ningún minijuego ni ninguno de sus niveles`);
    exigir(historia.antes.length <= VERSIONES_QUE_CABEN, `historial.js, «${escena}»: tiene ${historia.antes.length} versiones antiguas y en su pantalla caben ${VERSIONES_QUE_CABEN}`);
    for (const antes of historia.antes) {
      const publicada = VERSIONES_PUBLICADAS.some((version) => version.carpeta === antes.carpeta && version.numero === antes.numero);
      exigir(publicada, `historial.js, «${escena}»: la versión ${antes.numero} (${antes.carpeta}) no está en VERSIONES_PUBLICADAS, y su botón «ver» no abriría nada`);
    }
  }

  sinProblemas(problemas, 'Hay datos que no cuadran:');
});

grupo('3b. El revisor avisa de un juego mal declarado en el menú', () => {
  // Un menú pequeño y bien declarado: la aventura, y tantos juegos en la lista como se pidan. A cada caso se le estropea una cosa.
  const texto = (es) => ({ es, en: `${es} (en)` });
  const juegoDePrueba = (clave, estrella) => ({
    clave,
    ...estrella,
    miniatura: 'dia-01',
    titulo: texto('Un juego'),
    descripcion: texto('Uno: El principio.'),
    reglas: { titulo: texto('Cómo se juega'), pasos: [['1', texto('Se toca.')], ['patito', texto('Y ya.')]], boton: texto('¡Ya!'), llave: `dias-de-gatos.${clave}.instructivo` },
    desarrollo: { interruptores: [['debug', texto('Ver zonas')], ['rapido', 'Más rápido']], guardado: [`dias-de-gatos.${clave}`] },
  });
  const menu = (cuantos = 2) => {
    const lista = Array.from({ length: cuantos }, (_, i) => juegoDePrueba(`juego-${i + 1}`, { numeros: [i + 1] }));
    return {
      principal: juegoDePrueba('principal', { completado: () => false }),
      lista,
      nombre: { es: 'El principio', en: 'El principio' },
      escenas: new Set(['principal', ...clavesDe(lista)]),
    };
  };

  assert.deepEqual(problemasDeLosJuegos(menu(JUEGOS_QUE_CABEN)), [], 'el menú de prueba está bien declarado');
  assert.equal(problemasDeLosJuegos(menu(JUEGOS_QUE_CABEN + 1)).length, 1, 'un juego de más en la lista da un aviso');

  const casos = [
    [({ principal }) => delete principal.completado, 'hace falta «numeros» o «completado»'],
    [({ principal }) => (principal.numeros = [9]), 'hace falta «numeros» o «completado»'],
    [({ principal }) => (principal.completado = true), '«completado» debe ser una función'],
    [({ lista }) => (lista[0].numeros = []), '«numeros» debe traer números enteros'],
    [({ lista }) => (lista[1].numeros = [1]), 'el número 1 de «numeros» está en dos juegos'],
    [({ principal }) => (principal.clave = 'juego-1'), 'la clave «juego-1» está repetida'],
    [({ principal }) => (principal.clave = 'sin-escena'), 'src/main.js no registra ninguna escena «sin-escena»'],
    [({ lista }) => (lista[0].niveles = [{ nombre: texto('Uno'), miniatura: 'dia-01', escena: 'sin-escena' }]), '«juego-1»: src/main.js no registra ninguna escena «sin-escena»'],
    [({ principal }) => (principal.miniatura = 'cap1-barco'), 'la miniatura «cap1-barco» no existe'], // las de los acertijos no se bajan al arrancar
    [({ lista }) => (lista[0].niveles = [{ nombre: texto('Uno'), miniatura: 'dia-99' }]), 'la miniatura «dia-99» de un nivel no existe'],
    [({ lista }) => (lista[0].niveles = [{ nombre: { es: 'Uno' }, miniatura: 'dia-01' }]), 'falta «en» en el nombre de un nivel'],
    [({ principal }) => delete principal.titulo.en, 'falta «en» en el título'],
    [({ principal }) => (principal.reglas.boton.es = ' '), 'falta «es» en el botón de las reglas'],
    [({ lista }) => (lista[0].descripcion.es = 'Dos\nrenglones'), 'la descripción (es) lleva un salto de línea a mano'],
    [({ principal }) => (principal.reglas.pasos[0][1].en = 'Uno\ndos'), 'un paso de las reglas (en) lleva un salto de línea a mano'],
    [({ principal }) => (principal.reglas.pasos[0][0] = 'cuaderno'), 'el icono «cuaderno» de las reglas no es una imagen ni un número'],
    [({ principal }) => (principal.reglas.pasos = Array(MAXIMO_DE_PASOS + 1).fill(['1', texto('Otro.')])), `las reglas tienen ${MAXIMO_DE_PASOS + 1} pasos`],
    [({ principal }) => (principal.reglas.pasos[0][1].es = 'a'.repeat(LETRAS_POR_PASO + 1)), `un paso de las reglas (es) tiene ${LETRAS_POR_PASO + 1} letras`],
    [({ lista }) => (lista[0].descripcion.en = 'a'.repeat(LETRAS_EN_LA_LISTA + 1)), `la descripción (en) tiene ${LETRAS_EN_LA_LISTA + 1} letras y en su tarjeta de la lista`],
    [({ principal }) => (principal.descripcion.es = 'El principio'.padEnd(LETRAS_EN_LA_PORTADA + 1, 'o')), `la descripción (es) tiene ${LETRAS_EN_LA_PORTADA + 1} letras y en su portada`],
    [({ principal }) => delete principal.desarrollo.interruptores[0][1].en, 'falta «en» en el texto de un interruptor'],
    [({ principal }) => (principal.desarrollo.alBorrar = 'dias-de-gatos.principal'), '«alBorrar» debe ser una función'],
    [({ principal }) => (principal.reglas.llave = 'dias-de-gatos.juego-1.instructivo'), 'la llave «dias-de-gatos.juego-1.instructivo» está dos veces'],
    [({ principal }) => (principal.reglas.llave = 'dias-de-gatos.principal'), 'la llave «dias-de-gatos.principal» está dos veces'], // borraría su propia partida
    [({ principal }) => (principal.desarrollo.guardado = ['acertijos']), 'la llave «acertijos» debe empezar por «dias-de-gatos.»'],
    [({ principal }) => (principal.descripcion.es = 'Dos: El final.'), 'la descripción (es) no lleva el nombre del capítulo, «El principio»'],
  ];
  for (const [estropear, esperado] of casos) {
    const uno = menu();
    estropear(uno);
    const problemas = problemasDeLosJuegos(uno);
    assert.ok(problemas.length === 1 && problemas[0].includes(esperado), `debía decir solo «${esperado}» y dijo «${problemas.join(' / ')}»`);
  }
});

grupo('3c. A qué menú se vuelve desde cada juego, y cuándo lleva su estrella', () => {
  // La campaña va la primera de la lista y no es uno de los minijuegos.
  assert.deepEqual(EN_LA_LISTA, [CAMPANA, ...MINIJUEGOS]);
  assert.ok(!MINIJUEGOS.includes(CAMPANA) && !EN_LA_LISTA.includes(AVENTURA_DE_ACERTIJOS));

  // Cada escena se encuentra por su clave y vuelve al menú donde está su tarjeta. (La clave de un nivel lleva a su minijuego.)
  for (const juego of [AVENTURA_DE_ACERTIJOS, ...EN_LA_LISTA]) {
    const escenas = [juego.clave, ...(juego.niveles ?? []).map((nivel) => nivel.escena).filter(Boolean)];
    for (const escena of escenas) {
      assert.equal(minijuego(escena), juego, `«${escena}» se encuentra por su clave`);
      assert.equal(menuDe(escena), juego === AVENTURA_DE_ACERTIJOS ? 'Menu' : 'Minijuegos', `a dónde vuelve «${escena}»`);
    }
  }
  assert.equal(minijuego('no-existe'), undefined);
  assert.equal(menuDe('no-existe'), 'Menu', 'lo que no está en la lista vuelve al menú principal');

  // Un minijuego que se juega por un encargo de la campaña vuelve a ella; los demás, a la lista, como siempre.
  try {
    abrirPuerta('NivelPocion', 'brebaje');
    assert.equal(menuDe('NivelPocion'), 'Aventura', 'por un encargo, se vuelve a la campaña');
    assert.equal(menuDe('NivelCosecha'), 'Minijuegos');
    assert.equal(menuDe('Aventura'), 'Minijuegos', 'salir de la campaña lleva a la lista también con un encargo a medias');
  } finally {
    cerrarPuerta();
  }
  assert.equal(menuDe('NivelPocion'), 'Minijuegos');

  // La estrella. Estos números están en las partidas guardadas: no se cambian ni se reparten de otra manera.
  const conEstrella = () => [AVENTURA_DE_ACERTIJOS, ...EN_LA_LISTA].filter(estaCompleto).map((juego) => juego.clave);
  conAlmacen(almacenFalso(), () => {
    assert.deepEqual(conEstrella(), [], 'al empezar, ninguna');
    marcarCompletado(6);
    assert.deepEqual(conEstrella(), ['Aventura']);
    marcarCompletado(2);
    assert.deepEqual(conEstrella(), ['Aventura'], 'la cosecha pide sus dos niveles');
    for (const numero of [3, 1, 4, 5]) marcarCompletado(numero);
    assert.deepEqual(conEstrella(), ['Aventura', 'NivelAtrapaGatos', 'NivelCosecha', 'Jardin', 'NivelPesca'], 'y la aventura de acertijos no gasta ningún número');
  });

  // La de la aventura de acertijos sale de su partida: cuando están listas todas las metas del capítulo 1.
  const almacen = almacenFalso();
  conAlmacen(almacen, () => {
    const metas = CAPITULO_1.metas.map((meta) => meta.listaCon);
    const partida = { ...crearPartida(CAPITULO_1), hechas: metas.slice(1) };
    acertijos.guardar(CAPITULO_1, partida);
    assert.deepEqual(conEstrella(), [], 'con una meta por hacer, todavía no');
    acertijos.guardar(CAPITULO_1, { ...partida, hechas: metas });
    assert.deepEqual(conEstrella(), ['Acertijos']);
    assert.deepEqual([...almacen.datos.keys()], AVENTURA_DE_ACERTIJOS.desarrollo.guardado, 'no se guarda nada más, y es justo lo que borra el modo desarrollador');
    almacen.setItem(acertijos.LLAVE, '{esto no es json');
    assert.deepEqual(conEstrella(), [], 'con la partida dañada no hay estrella, y el menú se abre igual');

    // Una partida de una versión más nueva no se sabe leer, aunque diga que está todo hecho: ni da estrella ni se toca.
    const futura = JSON.stringify({ version: acertijos.VERSION + 1, actual: CAPITULO_1.clave, capitulos: { [CAPITULO_1.clave]: { ...partida, hechas: metas } } });
    almacen.setItem(acertijos.LLAVE, futura);
    assert.deepEqual(conEstrella(), [], 'una partida más nueva no da estrella');
    // Lo que se juegue así va solo en la memoria, y la da mientras la página siga abierta. El modo desarrollador lo borra todo.
    acertijos.guardar(CAPITULO_1, { ...partida, hechas: metas });
    assert.deepEqual(conEstrella(), ['Acertijos']);
    assert.equal(almacen.datos.get(acertijos.LLAVE), futura, 'la partida más nueva sigue como estaba');
    AVENTURA_DE_ACERTIJOS.desarrollo.alBorrar();
    assert.deepEqual([conEstrella(), almacen.datos.size], [[], 0], 'después de borrar no queda nada, tampoco en la memoria');
  });
  conAlmacen(almacenRoto(), () => assert.deepEqual(conEstrella(), [], 'si el navegador no deja leer, el menú se abre igual'));
});

// ---------- 4. Reglas del jardín ----------

// Deja pasar el tiempo de a medio segundo hasta que se cumpla algo (o falla si no llega nunca).
function pasarHasta(estado, listo, que, bloqueadas) {
  for (let pasos = 0; pasos < 4000 && !listo(); pasos++) jardin.avanzar(estado, 0.5, bloqueadas);
  assert.ok(listo(), `después de mucho rato no pasó lo esperado: ${que}`);
}

grupo('4. Reglas del jardín', () => {
  const diurna = PLANTAS.find((planta) => planta.cuando === 'dia');
  const nocturna = PLANTAS.find((planta) => planta.cuando === 'noche');
  assert.ok(diurna && nocturna, 'hace falta al menos una planta de día y otra de noche para probar las reglas');

  // Un jardín nuevo.
  const nuevo = jardin.crearJardin();
  assert.equal(nuevo.parcelas.length, jardin.TOTAL_PARCELAS);
  assert.ok(nuevo.parcelas.every((parcela) => parcela === null), 'un jardín nuevo empieza vacío');
  for (const planta of PLANTAS) assert.equal(nuevo.semillas[planta.clave], planta.semillas, `semillas de ${planta.clave} al empezar`);
  assert.equal(jardin.esDeNoche(nuevo), false, 'un jardín nuevo empieza de día');

  // Sembrar gasta una semilla y pide una parcela libre.
  const e = jardin.crearJardin();
  e.semillas[diurna.clave] = 2;
  assert.equal(jardin.sembrar(e, 0, diurna.clave), true);
  assert.deepEqual(e.parcelas[0], { planta: diurna.clave, progreso: 0, regada: false });
  assert.equal(e.semillas[diurna.clave], 1, 'sembrar gasta una semilla');
  assert.equal(jardin.sembrar(e, 0, diurna.clave), false, 'no se siembra en una parcela ocupada (aunque queden semillas)');
  assert.equal(e.semillas[diurna.clave], 1, 'un intento fallido no gasta semilla');
  assert.equal(jardin.sembrar(e, 2, diurna.clave), true);
  assert.equal(jardin.sembrar(e, 1, diurna.clave), false, 'no se siembra sin semillas (aunque la parcela esté libre)');
  assert.equal(jardin.sembrar(e, 1, 'planta-que-no-existe'), false, 'no se siembra una planta que no existe');
  e.parcelas[2] = null; // la segunda siembra era solo para gastar la semilla

  // Crece hasta la mitad, pide agua y no sigue hasta que la riegan.
  assert.equal(jardin.regar(e, 0), false, 'un brote todavía no tiene sed');
  pasarHasta(e, () => jardin.tieneSed(e.parcelas[0]), 'la planta llega a la mitad y pide agua');
  assert.equal(jardin.etapa(e.parcelas[0]), 1);
  const aMedias = e.parcelas[0].progreso;
  assert.equal(aMedias, diurna.segundos / 2, 'pide agua justo a la mitad de lo que tarda en crecer');
  for (let i = 0; i < 20; i++) jardin.avanzar(e, 0.5);
  assert.equal(e.parcelas[0].progreso, aMedias, 'sin agua no sigue creciendo');
  assert.equal(jardin.cosechar(e, 0), null, 'no se cosecha lo que no está listo');
  assert.equal(jardin.regar(e, 0), true);
  assert.equal(jardin.regar(e, 0), false, 'no se riega dos veces');
  pasarHasta(e, () => jardin.etapa(e.parcelas[0]) === 2, 'ya regada, termina de crecer');

  // Cosechar suma la cosecha y devuelve la semilla (a veces, una de más).
  const sinSuerte = jardin.cosechar(e, 0, () => 0.99);
  assert.deepEqual(sinSuerte, { planta: diurna.clave, valor: diurna.valor, semillas: 1 });
  assert.equal(e.parcelas[0], null, 'la parcela queda libre');
  assert.equal(e.cosecha, diurna.valor);
  assert.equal(e.semillas[diurna.clave], 1, 'vuelve la semilla que se sembró (había 0 y ahora hay 1)');
  e.parcelas[0] = { planta: diurna.clave, progreso: diurna.segundos, regada: true };
  assert.equal(jardin.cosechar(e, 0, () => 0).semillas, 2, 'con suerte da una semilla de más');
  assert.equal(jardin.cosechar(e, 0), null, 'no se cosecha una parcela vacía');

  // De día crecen unas plantas y de noche otras.
  const d = jardin.crearJardin();
  d.semillas[diurna.clave] = 1;
  d.semillas[nocturna.clave] = 1;
  jardin.sembrar(d, 0, diurna.clave);
  jardin.sembrar(d, 1, nocturna.clave);
  jardin.avanzar(d, 0.5);
  assert.ok(d.parcelas[0].progreso > 0, 'la planta de día crece de día');
  assert.equal(d.parcelas[1].progreso, 0, 'la planta de noche no crece de día');
  d.hora = jardin.DURACION_DIA; // anochece
  assert.equal(jardin.esDeNoche(d), true);
  const loCrecidoDeDia = d.parcelas[0].progreso;
  jardin.avanzar(d, 0.5);
  assert.equal(d.parcelas[0].progreso, loCrecidoDeDia, 'la planta de día no crece de noche');
  assert.ok(d.parcelas[1].progreso > 0, 'la planta de noche crece de noche');

  // Con un gato dormido encima, la planta no crece.
  const g = jardin.crearJardin();
  g.semillas[diurna.clave] = 2;
  jardin.sembrar(g, 0, diurna.clave);
  jardin.sembrar(g, 1, diurna.clave);
  jardin.avanzar(g, 0.5, new Set([0]));
  assert.equal(g.parcelas[0].progreso, 0, 'con un gato dormido encima no crece');
  assert.ok(g.parcelas[1].progreso > 0, 'la de al lado sí crece');

  // La hora: la barrita va de 0 a 1 y, al acabar la noche, vuelve a amanecer.
  const h = jardin.crearJardin();
  assert.equal(jardin.avanceDeLaHora(h), 0);
  h.hora = jardin.DURACION_DIA / 2;
  assert.equal(jardin.avanceDeLaHora(h), 0.5);
  h.hora = jardin.DURACION_DIA + jardin.DURACION_NOCHE / 2;
  assert.equal(jardin.esDeNoche(h), true);
  assert.equal(jardin.avanceDeLaHora(h), 0.5);
  jardin.avanzar(h, jardin.DURACION_NOCHE / 2);
  assert.equal(jardin.esDeNoche(h), false, 'después de la noche vuelve a amanecer');
  // El reloj suma justo lo que pasa y, al dar la vuelta, no pierde lo que sobra.
  const ciclo = jardin.DURACION_DIA + jardin.DURACION_NOCHE;
  const reloj = jardin.crearJardin();
  jardin.avanzar(reloj, 3);
  jardin.avanzar(reloj, 4);
  assert.equal(reloj.hora, 7, 'tres segundos y cuatro más son siete');
  reloj.hora = ciclo - 1;
  jardin.avanzar(reloj, 3);
  assert.equal(reloj.hora, 2, 'al pasar de la noche al día se conservan los segundos que sobran');
  reloj.hora = 0;
  jardin.avanzar(reloj, ciclo * 2 + 5);
  assert.equal(reloj.hora, 5, 'dos días enteros y cinco segundos dejan el reloj en cinco');

  // Postales: cada una se desbloquea justo al llegar a su costo.
  assert.equal(jardin.postalesDesbloqueadas(0), 0);
  POSTALES.forEach((postal, i) => {
    assert.equal(jardin.postalesDesbloqueadas(postal.costo), i + 1, `con ${postal.costo} de cosecha se tienen ${i + 1} postales`);
    assert.equal(jardin.postalesDesbloqueadas(postal.costo - 1), i, `con ${postal.costo - 1} todavía se tienen ${i}`);
    assert.equal(jardin.costoSiguientePostal(postal.costo - 1), postal.costo);
  });
  assert.equal(jardin.costoSiguientePostal(POSTALES.at(-1).costo), null, 'con el álbum completo no hay siguiente postal');

  // El regalo de un gato es una semilla de cualquier planta.
  const r = jardin.crearJardin();
  assert.equal(jardin.regalarSemilla(r, () => 0), PLANTAS[0].clave);
  assert.equal(r.semillas[PLANTAS[0].clave], PLANTAS[0].semillas + 1);
  assert.equal(jardin.regalarSemilla(r, () => 0.999), PLANTAS.at(-1).clave);

  // Guardar y cargar: ida y vuelta, datos dañados y datos que ya no valen.
  const almacen = almacenFalso();
  conAlmacen(almacen, () => {
    const guardado = jardin.crearJardin();
    guardado.semillas[diurna.clave] = 3;
    jardin.sembrar(guardado, 5, diurna.clave);
    guardado.cosecha = 7;
    guardado.hora = 12;
    jardin.guardar(guardado);
    assert.equal(almacen.datos.size, 1, 'el jardín se guarda con una sola llave');
    assert.deepEqual(jardin.cargar(), guardado, 'lo que se carga es lo que se guardó');

    const [llave] = almacen.datos.keys();
    almacen.setItem(llave, '{esto no es json');
    assert.deepEqual(jardin.cargar(), jardin.crearJardin(), 'con datos dañados se empieza un jardín nuevo');

    almacen.setItem(llave, JSON.stringify({
      parcelas: [{ planta: 'planta-fantasma', progreso: 3 }, { planta: diurna.clave, progreso: 'mucho', regada: 1 }],
      semillas: { [diurna.clave]: -5, 'planta-fantasma': 9 },
      cosecha: -1,
      hora: ciclo * 3 + 2,
    }));
    const limpio = jardin.cargar();
    assert.equal(limpio.parcelas.length, jardin.TOTAL_PARCELAS);
    assert.equal(limpio.parcelas[0], null, 'una planta que ya no existe se descarta');
    assert.deepEqual(limpio.parcelas[1], { planta: diurna.clave, progreso: 0, regada: true }, 'lo que no es un número vuelve a cero');
    assert.equal(limpio.semillas[diurna.clave], diurna.semillas, 'unas semillas negativas no valen: quedan las del principio');
    assert.ok(!('planta-fantasma' in limpio.semillas), 'no se cuelan semillas de plantas que no existen');
    assert.equal(limpio.cosecha, 0, 'una cosecha negativa no vale');
    assert.equal(limpio.hora, 2, 'la hora se lleva dentro del ciclo de día y noche');
  });
  conAlmacen(almacenRoto(), () => {
    assert.doesNotThrow(() => jardin.guardar(jardin.crearJardin()), 'si el navegador no deja guardar, el juego sigue');
    assert.deepEqual(jardin.cargar(), jardin.crearJardin());
  });
});

// ---------- 5. Reglas de la pesca ----------

const CUADRO = 1 / 60; // el juego avanza unas 60 veces por segundo

// Juega una lucha entera con un «jugador de prueba» y dice cómo acabó: 'pescado', 'escapo' o 'sigue'.
//   presiona(lucha) = la decisión del jugador en cada cuadro: true para subir la red.
function luchar(pez, presiona, semilla, segundos = 90) {
  const azar = azarCon(semilla);
  const lucha = pesca.crearLucha(pez);
  for (let cuadro = 0; cuadro < segundos / CUADRO; cuadro++) {
    const resultado = pesca.avanzarLucha(lucha, CUADRO, presiona(lucha), azar);
    if (resultado !== 'sigue') return resultado;
  }
  return 'sigue';
}

// Un jugador que juega bien sin ser perfecto: sube la red cuando el pez queda por encima de su centro
// (mirando un poco hacia dónde va la red), y la suelta si no.
const sigueAlPez = (lucha) => lucha.pezY > lucha.red + lucha.pez.red / 2 + lucha.velocidadRed * 0.2;
const noTocaNada = () => false;

grupo('5. Reglas de la pesca', () => {
  // Lanzar: cada parte del medidor cae en su zona.
  ZONAS.forEach((zona, i) => {
    const desde = ZONAS[i - 1]?.hasta ?? 0;
    assert.equal(pesca.zonaDelLanzamiento((desde + zona.hasta) / 2).clave, zona.clave, `la mitad de la zona ${zona.clave}`);
    assert.equal(pesca.zonaDelLanzamiento(zona.hasta).clave, zona.clave, `el borde de la zona ${zona.clave}`);
  });
  assert.equal(pesca.zonaDelLanzamiento(0).clave, ZONAS[0].clave);
  assert.equal(pesca.zonaDelLanzamiento(5).clave, ZONAS.at(-1).clave, 'pasarse del medidor cuenta como la última zona');

  // Qué pez sale: siempre uno de la zona, y cada uno tan seguido como dice su «peso».
  const TIROS = 2000;
  for (const zona of ZONAS) {
    const candidatos = PECES.filter((pez) => pez.zona === zona.clave);
    const pesoTotal = candidatos.reduce((suma, pez) => suma + pez.peso, 0);
    const veces = new Map();
    for (let tiro = 0; tiro < TIROS; tiro++) {
      const pez = pesca.elegirPez(zona.clave, () => (tiro + 0.5) / TIROS);
      assert.equal(pez.zona, zona.clave, `en la zona ${zona.clave} salió «${pez.clave}», que es de otra`);
      veces.set(pez.clave, (veces.get(pez.clave) ?? 0) + 1);
    }
    for (const pez of candidatos) {
      const esperadas = (pez.peso / pesoTotal) * TIROS;
      assert.ok(Math.abs((veces.get(pez.clave) ?? 0) - esperadas) <= 2, `«${pez.clave}» salió ${veces.get(pez.clave) ?? 0} veces de ${TIROS} y por su peso tocaban unas ${Math.round(esperadas)}`);
    }
  }

  // Medir: el tamaño sale entero y dentro de lo que dice «cm».
  for (const pez of PECES) {
    const [minimo, maximo] = pez.cm.map(Math.round);
    assert.equal(pesca.medirPez(pez, () => 0), minimo, `el «${pez.clave}» más chico`);
    assert.equal(pesca.medirPez(pez, () => 0.999999), maximo, `el «${pez.clave}» más grande`);
    const mediano = pesca.medirPez(pez, () => 0.5);
    assert.ok(esEntero(mediano) && mediano >= minimo && mediano <= maximo, `«${pez.clave}» mediano midió ${mediano}`);
  }

  // La lucha: la red y el pez nunca se salen de la columna, se juegue como se juegue:
  // apretando sin soltar (la red llega al techo), sin tocar (se queda en el fondo) o a lo loco.
  const MANERAS = { 'sin soltar': () => true, 'sin tocar': () => false, 'a lo loco': (azar) => azar() < 0.5 };
  for (const pez of PECES) {
    const alEmpezar = pesca.crearLucha(pez).captura;
    assert.ok(alEmpezar > 0 && alEmpezar < 1, 'la lucha no empieza ni ganada ni perdida');
    for (const [manera, presiona] of Object.entries(MANERAS)) {
      const azar = azarCon(7);
      const lucha = pesca.crearLucha(pez);
      // Se sigue aunque la lucha ya haya acabado: aquí lo que se mira son los bordes.
      for (let cuadro = 0; cuadro < 60 * 20; cuadro++) {
        const resultado = pesca.avanzarLucha(lucha, CUADRO, presiona(azar), azar);
        assert.ok(['sigue', 'pescado', 'escapo'].includes(resultado), `resultado desconocido: ${resultado}`);
        assert.ok(lucha.red >= 0 && lucha.red <= 1 - pez.red + 1e-9, `«${pez.clave}», ${manera}: la red se salió de la columna (${lucha.red})`);
        assert.ok(lucha.pezY >= 0 && lucha.pezY <= 1, `«${pez.clave}», ${manera}: el pez se salió de la columna (${lucha.pezY})`);
      }
      if (manera === 'sin soltar') assert.ok(Math.abs(lucha.red - (1 - pez.red)) < 1e-9, `«${pez.clave}»: apretando sin soltar, la red debe quedar pegada al techo`);
      if (manera === 'sin tocar') assert.ok(lucha.red < 0.01, `«${pez.clave}»: sin tocar, la red debe quedar en el fondo`);
    }
  }

  // Jugar bien tiene premio. Esta es la única prueba que mira la dificultad, y a propósito:
  //   - quien sigue al pez con la red pesca cada pez al menos PESCA_MINIMA de las veces;
  //     si al ajustar un pez queda casi imposible, se nota aquí;
  //   - entre todos los peces, se pesca más siguiéndolos que sin tocar nada;
  //   - y sin tocar nada, alguno se escapa (si no, los peces habrían dejado de escaparse).
  const PARTIDAS = 40; // luchas que juega cada jugador de prueba con cada pez
  const PESCA_MINIMA = 0.6; // parte de las luchas que debe ganar el que juega bien
  const cuantos = (resultados, cual) => resultados.filter((resultado) => resultado === cual).length;
  let pescadosJugandoBien = 0;
  let pescadosSinTocar = 0;
  let escapadosSinTocar = 0;
  for (const pez of PECES) {
    const partidas = (jugador) => Array.from({ length: PARTIDAS }, (_, partida) => luchar(pez, jugador, partida + 1));
    const jugandoBien = cuantos(partidas(sigueAlPez), 'pescado');
    const sinTocar = partidas(noTocaNada);
    assert.ok(jugandoBien >= PARTIDAS * PESCA_MINIMA, `«${pez.clave}»: un jugador que sigue al pez con la red solo lo pesca ${jugandoBien} de ${PARTIDAS} veces. Quedó demasiado difícil.`);
    pescadosJugandoBien += jugandoBien;
    pescadosSinTocar += cuantos(sinTocar, 'pescado');
    escapadosSinTocar += cuantos(sinTocar, 'escapo');
  }
  assert.ok(pescadosJugandoBien > pescadosSinTocar, `siguiendo al pez se pescaron ${pescadosJugandoBien} y sin tocar nada ${pescadosSinTocar}: la red no está sirviendo de nada`);
  assert.ok(escapadosSinTocar > 0, 'sin tocar nada no se escapó ningún pez: los peces dejaron de escaparse');

  // La libreta: cuenta las capturas, recuerda el más grande y se guarda sola.
  const [unPez, otroPez] = PECES;
  const almacen = almacenFalso();
  conAlmacen(almacen, () => {
    const libreta = pesca.cargarLibreta();
    assert.deepEqual(libreta, {}, 'la libreta empieza vacía');
    assert.deepEqual(pesca.anotarCaptura(libreta, unPez, 10), { nuevo: true, record: false }, 'la primera captura es «nuevo»');
    assert.deepEqual(pesca.anotarCaptura(libreta, unPez, 12), { nuevo: false, record: true }, 'uno más grande es «récord»');
    assert.deepEqual(pesca.anotarCaptura(libreta, unPez, 11), { nuevo: false, record: false });
    assert.deepEqual(libreta[unPez.clave], { veces: 3, record: 12 });
    assert.equal(pesca.especiesPescadas(libreta), 1);
    assert.deepEqual(pesca.cargarLibreta(), libreta, 'la libreta se guarda sola al anotar');
    pesca.anotarCaptura(libreta, otroPez, 5);
    assert.equal(pesca.especiesPescadas(libreta), 2);

    const [llave] = almacen.datos.keys();
    almacen.setItem(llave, '{esto no es json');
    assert.deepEqual(pesca.cargarLibreta(), {}, 'con datos dañados la libreta empieza vacía');
    almacen.setItem(llave, JSON.stringify({
      'pez-fantasma': { veces: 1, record: 2 },
      [unPez.clave]: { veces: 'muchas', record: 3 },
      [otroPez.clave]: { veces: 2, record: 30 },
    }));
    assert.deepEqual(pesca.cargarLibreta(), { [otroPez.clave]: { veces: 2, record: 30 } }, 'solo se conserva lo que tiene la forma esperada');
  });
  conAlmacen(almacenRoto(), () => {
    assert.doesNotThrow(() => pesca.anotarCaptura({}, unPez, 9), 'si el navegador no deja guardar, el juego sigue');
    assert.deepEqual(pesca.cargarLibreta(), {});
  });
});

// ---------- 6. Sonidos ----------

grupo('6. Sonidos: la lista y sus archivos', () => {
  const problemas = [];
  const exigir = (condicion, mensaje) => {
    if (!condicion) problemas.push(mensaje);
  };
  const PESO_MAXIMO = 8; // megas que puede pesar todo el sonido junto (la meta de docs/sonido.md)
  // Por cuál palabra empieza la clave de cada tipo de sonido.
  const COMIENZOS = { musica: ['musica-'], efecto: ['efecto-', 'voz-'] };

  // Se compara con los nombres que hay en la carpeta, letra por letra: en Windows «Musica-Dia.ogg» y
  // «musica-dia.ogg» son el mismo archivo, pero donde se publica el juego (GitHub Pages) no lo son.
  const carpeta = join(RAIZ, 'public', CARPETA_SONIDO);
  const enLaCarpeta = existsSync(carpeta) ? readdirSync(carpeta) : [];
  const declarados = new Set();

  for (const clave of repetidas(clavesDe(SONIDOS))) problemas.push(`sonidos.js: la clave «${clave}» está repetida`);
  for (const sonido of SONIDOS) {
    const { clave, archivos } = sonido;
    const donde = `sonidos.js, «${clave}»`;
    exigir(/^[a-z0-9]+(-[a-z0-9]+)+$/.test(clave ?? ''), `${donde}: la clave va en minúsculas, sin espacios ni acentos y con guiones`);
    if (!GRUPOS_DE_SONIDO.includes(sonido.tipo)) problemas.push(`${donde}: «tipo» debe ser ${GRUPOS_DE_SONIDO.join(' o ')}`);
    else exigir(COMIENZOS[sonido.tipo].some((comienzo) => String(clave).startsWith(comienzo)), `${donde}: la clave de un sonido de tipo «${sonido.tipo}» empieza por ${COMIENZOS[sonido.tipo].map((comienzo) => `«${comienzo}»`).join(' o ')}`);
    exigir(esNumero(sonido.volumen) && sonido.volumen > 0 && sonido.volumen <= 1, `${donde}: «volumen» debe ser mayor que 0 y como mucho 1`);
    exigir(sonido.bucle === undefined || (typeof sonido.bucle === 'boolean' && sonido.tipo === 'musica'), `${donde}: «bucle» es true o false, y solo lo lleva la música`);
    if (!Array.isArray(archivos)) {
      problemas.push(`${donde}: «archivos» debe ser una lista (vacía, [], si el sonido todavía no existe)`);
      continue;
    }
    exigir(new Set(archivos).size === archivos.length, `${donde}: repite un archivo`);
    for (const archivo of archivos) {
      declarados.add(archivo);
      exigir(enLaCarpeta.includes(archivo), `${donde}: no existe el archivo public/${CARPETA_SONIDO}${archivo} (con ese nombre exacto, mayúsculas incluidas)`);
    }

    if (archivos.length === 0) {
      // Todavía no existe: el juego ya lo llama, pero no suena.
      exigir(!sonido.temporal, `${donde}: no tiene archivos, así que «temporal» sobra`);
    } else if (sonido.temporal) {
      // Un temporal se reconoce por su nombre, para que nunca se confunda con la música de verdad.
      const nombre = new RegExp(`^temporal-${clave}\\.(wav|ogg|m4a)$`);
      for (const archivo of archivos) exigir(nombre.test(archivo), `${donde}: es temporal, así que su archivo se llama «temporal-${clave}» (.wav, .ogg o .m4a), y se llama «${archivo}»`);
    } else {
      // Uno de verdad va en dos formatos, con el nombre de su clave.
      const [ogg, m4a] = [`${clave}.ogg`, `${clave}.m4a`];
      const faltan = [ogg, m4a].filter((archivo) => !archivos.includes(archivo));
      const sobran = archivos.filter((archivo) => archivo !== ogg && archivo !== m4a);
      if (faltan.length > 0) problemas.push(`${donde}: le falta ${faltan.join(' y ')}. Cada sonido va en dos formatos, .ogg y .m4a, porque no todos los iPhone leen OGG. (Si es un sonido de prueba, lleva «temporal: true» y su archivo se llama «temporal-${clave}».)`);
      if (sobran.length > 0) problemas.push(`${donde}: «${sobran.join('», «')}» no se llama como su clave. Sus archivos son ${ogg} y ${m4a}`);
      if (faltan.length === 0 && sobran.length === 0) exigir(archivos[0] === ogg, `${donde}: el .ogg va primero; el .m4a queda para los teléfonos que no leen OGG`);
    }
  }

  // En la carpeta no hay nada de más: lo que no está en la lista se descargaría con el juego sin sonar nunca.
  for (const nombre of enLaCarpeta.filter((nombre) => !declarados.has(nombre))) {
    problemas.push(`public/${CARPETA_SONIDO}${nombre} no está en sonidos.js: o se declara o se borra (los WAV originales no van en el proyecto)`);
  }
  const megas = enLaCarpeta.reduce((suma, nombre) => suma + statSync(join(carpeta, nombre)).size, 0) / (1024 * 1024);
  exigir(megas <= PESO_MAXIMO, `public/${CARPETA_SONIDO} pesa ${megas.toFixed(1)} MB y la meta es no pasar de ${PESO_MAXIMO}`);

  // Las claves escritas en el código: toda la que se pide está en la lista, y toda la de la lista se pide.
  // Se lee el código como texto (sin los comentarios) y se buscan las cadenas con forma de clave de sonido.
  // Límite: una clave armada pegando trozos (`voz-lois-${numero}`) no se ve.
  const pedidas = new Map(); // clave → dónde se pide
  for (const ruta of archivosDe(join(RAIZ, 'src'))) {
    if (ruta.endsWith(join('comun', 'sonidos.js'))) continue; // ahí se declaran: escribirlas ahí no es pedirlas
    const codigo = readFileSync(ruta, 'utf8').replace(/\/\/[^\n]*/g, '');
    for (const [, , clave] of codigo.matchAll(/(['"`])((?:musica|efecto|voz)-[a-z0-9-]+)\1/g)) pedidas.set(clave, rutaCorta(ruta));
  }
  for (const [clave, ruta] of pedidas) exigir(Object.hasOwn(SONIDO, clave), `${ruta} pide el sonido «${clave}», que no está en sonidos.js (¿está mal escrito?)`);
  for (const clave of clavesDe(SONIDOS)) exigir(pedidas.has(clave), `sonidos.js, «${clave}»: nadie lo pide. Falta su llamada (sonar o ponerMusica) o sobra su renglón`);

  sinProblemas(problemas, 'Hay sonidos mal declarados:');
});

// ---------- 7. Lo que se elige en «Opciones» ----------

grupo('7. Sonido: la música y los efectos se encienden, se apagan y se recuerdan', () => {
  const LLAVE = 'dias-de-gatos.sonido';
  const almacen = almacenFalso();
  conAlmacen(almacen, () => {
    for (const tipo of GRUPOS_DE_SONIDO) assert.equal(sonidoEncendido(tipo), true, `«${tipo}» empieza encendido`);

    encenderSonido('efecto', false);
    assert.equal(sonidoEncendido('efecto'), false, 'los efectos se apagan');
    assert.equal(sonidoEncendido('musica'), true, 'apagar los efectos no apaga la música');
    assert.deepEqual([...almacen.datos.keys()], [LLAVE], 'se guarda con una sola llave, la acordada');
    assert.deepEqual(JSON.parse(almacen.datos.get(LLAVE)), { musica: true, efecto: false }, 'lo guardado dice qué está encendido');

    encenderSonido('musica', false);
    encenderSonido('efecto', true);
    assert.equal(sonidoEncendido('musica'), false, 'la música se apaga');
    assert.equal(sonidoEncendido('efecto'), true, 'los efectos se vuelven a encender');
    encenderSonido('otra-cosa', false);
    assert.deepEqual(JSON.parse(almacen.datos.get(LLAVE)), { musica: false, efecto: true }, 'un grupo que no existe no cambia nada');

    // Datos dañados o con otra forma: todo encendido, que es como empieza.
    for (const danado of ['{esto no es json', 'null', '7', JSON.stringify({ musica: 'no', efecto: 0 })]) {
      almacen.setItem(LLAVE, danado);
      for (const tipo of GRUPOS_DE_SONIDO) assert.equal(sonidoEncendido(tipo), true, `con «${danado}» guardado, «${tipo}» queda encendido`);
    }
  });
  conAlmacen(almacenRoto(), () => {
    assert.doesNotThrow(() => encenderSonido('efecto', false), 'si el navegador no deja guardar, el juego sigue');
    assert.equal(sonidoEncendido('efecto'), false, 'y el cambio vale mientras la página siga abierta');
    assert.equal(sonidoEncendido('musica'), true);
  });
  conAlmacen(almacenFalso(), () => {
    encenderSonido('efecto', true);
    assert.equal(sonidoEncendido('efecto'), true, 'cuando se puede guardar otra vez, manda lo guardado');
  });

  // Qué archivo se usa: el primero que el teléfono sepa leer.
  const dos = ['musica-dia.ogg', 'musica-dia.m4a'];
  assert.deepEqual(archivosQueSirven(dos, { ogg: true, m4a: true }), dos, 'si lee los dos, el .ogg va primero');
  assert.deepEqual(archivosQueSirven(dos, { ogg: false, m4a: true }), ['musica-dia.m4a'], 'un iPhone que no lee OGG usa el .m4a');
  assert.deepEqual(archivosQueSirven(dos, {}), [], 'si no lee ninguno, no hay nada que cargar');
});

// ---------- 8. Qué imágenes se bajan, y cuándo ----------

grupo('8. Las imágenes de los acertijos se bajan al entrar en ellos, una vez, y las demás al arrancar', () => {
  // Una escena de mentira: `tiene` son las imágenes que el juego ya cargó, y `pedidas`, los archivos que se le piden.
  const escenaFalsa = (tiene = []) => {
    const pedidas = [];
    return { pedidas, tiene, textures: { exists: (clave) => tiene.includes(clave) }, load: { image: (clave, ruta) => pedidas.push(ruta) } };
  };
  const alArrancar = (imagen) => !esDeLosAcertijos(imagen); // como en src/menu/Arranque.js

  // Con las listas de verdad: entre las dos veces se pide todo, y nada dos veces.
  const juego = escenaFalsa();
  pedirImagenes(juego, alArrancar);
  const deLosAcertijos = [...ARTE, ...GENERADAS].filter(esDeLosAcertijos).map((imagen) => imagen.archivo);
  assert.ok(!juego.pedidas.some((ruta) => deLosAcertijos.includes(ruta.split('/')[1])), 'al arrancar no se pide ninguna de los acertijos');
  pedirImagenesUnaVez(juego, esDeLosAcertijos);
  const todas = [...ARTE.map(({ archivo }) => `arte/${archivo}`), ...GENERADAS.map(({ archivo }) => `generadas/${archivo}`)];
  assert.deepEqual([...juego.pedidas].sort(), todas.sort());
  for (const ruta of juego.pedidas) assert.ok(existsSync(join(RAIZ, 'public', ruta)), `se pide public/${ruta}, que no existe`);

  // Lo mismo con listas de mentira: hoy no hay arte nuevo con el que probarlo. Lo de ella va primero, y no se pide lo que ya está.
  const listas = {
    arte: [{ clave: 'suya', archivo: 'suya.png' }, { clave: 'cap1-suya', archivo: 'cap1-suya.png', juego: 'acertijos' }],
    generadas: [{ clave: 'pez', archivo: 'pez.png', juego: 'pesca' }, { clave: 'cap1-barco', archivo: 'cap1-barco.png', juego: 'acertijos' }],
  };
  const pedir = (cuales, tiene) => {
    const escena = escenaFalsa(tiene);
    pedirImagenes(escena, cuales, listas);
    return escena.pedidas;
  };
  assert.deepEqual(pedir(alArrancar), ['arte/suya.png', 'generadas/pez.png']);
  assert.deepEqual(pedir(esDeLosAcertijos), ['arte/cap1-suya.png', 'generadas/cap1-barco.png']);
  assert.deepEqual(pedir(alArrancar, ['suya']), ['generadas/pez.png']);
  assert.deepEqual(pedir(esDeLosAcertijos, ['cap1-suya', 'cap1-barco']), []);

  // Los acertijos vuelven a empezar en cada cambio de lugar o de hora. La primera vez se espera por todas; si una falla, las
  // siguientes no la piden otra vez: con mala cobertura, esa petición dejaría la pantalla en «Cargando…» sin poder salir.
  const acertijos = escenaFalsa();
  pedirImagenesUnaVez(acertijos, esDeLosAcertijos, listas);
  assert.deepEqual(acertijos.pedidas, ['arte/cap1-suya.png', 'generadas/cap1-barco.png'], 'la primera entrada espera por las dos');
  acertijos.tiene.push('cap1-suya'); // bajó una, y la otra falló
  acertijos.pedidas.length = 0;
  for (let vez = 2; vez <= 4; vez++) pedirImagenesUnaVez(acertijos, esDeLosAcertijos, listas);
  assert.deepEqual(acertijos.pedidas, [], 'las siguientes no esperan por nada');
});

terminar();
