// Revisa los textos de todo el juego: claves del catálogo que faltan o sobran, y textos sin alguno de sus idiomas.
//
// Uso:  node herramientas/revisar_textos.mjs     (también lo corre «npm run comprobar»)
//
// Lee el código de src/ como texto, sin ejecutarlo: por eso alcanza también a las escenas,
// que usan Phaser y no se pueden abrir desde Node. Hace cinco comprobaciones y sale con
// código 1 (y un mensaje claro) si alguna falla:
//   1. Claves pedidas: toda clave del catálogo que se escribe en el código existe de verdad.
//   2. Claves sin uso: toda clave del catálogo se pide en algún sitio.
//   3. Catálogo: ninguna clave está en dos archivos de src/comun/textos/, y todos están reunidos en catalogo.js.
//   4. Idiomas: todo texto { es, en } escrito en el código tiene todos los idiomas, y ninguno vacío.
//   5. Letra mínima: ningún texto se escribe con una letra más pequeña que LETRA.chica.
//
// Límites, por leer el código como texto:
//   - Solo ve las claves escritas enteras ('menu.opciones') o con el final variable
//     (`pesca.guia.${momento}`). Una clave armada pegando trozos ('menu.' + algo) no la ve,
//     y de una con el final variable no sabe si existe cada final posible.
//   - Un texto { es, en } que lleve otro objeto dentro de sus llaves no lo revisa.
//   - Una expresión regular con comillas o con «//» dentro (por ejemplo /["']/) lo confunde.
//     Hoy no hay ninguna en src/; si hiciera falta, conviene armarla con new RegExp('…').
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CATALOGO } from '../src/comun/textos/catalogo.js';
import { IDIOMAS, FORMA_DE_CLAVE } from '../src/comun/idioma.js';
import { LETRA } from '../src/comun/config.js';
import { RAIZ, rutaCorta, archivosDe, grupo, sinProblemas, terminar } from './ayudas_de_revision.mjs';

const SRC = join(RAIZ, 'src');
const TEXTOS = join(SRC, 'comun', 'textos'); // aquí se definen las claves: escribirlas aquí no cuenta como usarlas
const CODIGOS_DE_IDIOMA = IDIOMAS.map((idioma) => idioma.clave); // ['es', 'en']

// Claves del catálogo que sí se usan, pero de una forma que este revisor no alcanza a ver.
// Lo normal es que esté vacía. Si algún día hace falta, se anota aquí la clave con un
// comentario que diga dónde se usa.
const SE_USAN_SIN_VERSE = [];

// Archivos que todavía escriben letra más pequeña que la mínima, y por qué. Son los marcadores
// de dentro de dos minijuegos, que quedaron fuera de la idea 6 (ver docs/ideas/). Al arreglar
// uno, se quita de esta lista para que el revisor lo cuide desde entonces.
const LETRA_PEQUENA_PENDIENTE = ['src/juegos/jardin/Jardin.js', 'src/juegos/pesca/NivelPesca.js'];

// ---------- Leer el código como texto ----------

// Encuentra un comentario (// … o /* … */) o una cadena entre comillas ('…', "…" o `…`).
const COMENTARIO_O_CADENA = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g;

// Lee un archivo y separa sus cadenas del resto.
//   cadenas   = lista de { texto, plantilla, linea }; «plantilla» es true si lleva un hueco ${…}.
//   esqueleto = el código sin comentarios y con cada cadena cambiada por "S0", "S1"… (su número
//               en la lista). Así las llaves y comillas de dentro de los textos no estorban al buscar.
function leerCodigo(ruta) {
  const codigo = readFileSync(ruta, 'utf8');
  const cadenas = [];
  const esqueleto = codigo.replace(COMENTARIO_O_CADENA, (trozo, comentario, simple, doble, invertida, posicion) => {
    // Se conservan los saltos de línea para que los números de línea sigan siendo los del archivo.
    const saltos = trozo.replace(/[^\n]/g, '');
    if (comentario !== undefined) return saltos;
    cadenas.push({
      texto: simple ?? doble ?? invertida,
      plantilla: invertida !== undefined && invertida.includes('${'),
      linea: codigo.slice(0, posicion).split('\n').length,
    });
    return `"S${cadenas.length - 1}"${saltos}`;
  });
  return { ruta, cadenas, esqueleto };
}

const archivos = archivosDe(SRC).map(leerCodigo);
const fueraDelCatalogo = archivos.filter((archivo) => !archivo.ruta.startsWith(TEXTOS));

// ---------- Qué claves hay y cuáles se usan ----------

const definidas = new Set(Object.keys(CATALOGO));
// Las «partes» del catálogo: la primera palabra de cada clave (menu, jardin, pesca…).
const partes = new Set([...definidas].map((clave) => clave.split('.')[0]));
// El comienzo de una clave con el final variable: «pesca.guia.» en `pesca.guia.${momento}`.
const COMIENZO_DE_CLAVE = /^[a-zA-Z0-9-]+\.[a-zA-Z0-9.-]*$/;

const usadas = new Set(SE_USAN_SIN_VERSE);
const faltan = [];
for (const archivo of fueraDelCatalogo) {
  // Las cadenas escritas directamente dentro de t('…'): esas son claves seguro.
  const dentroDeT = new Set([...archivo.esqueleto.matchAll(/\bt\(\s*"S(\d+)"/g)].map((hallazgo) => Number(hallazgo[1])));

  archivo.cadenas.forEach((cadena, numero) => {
    const donde = `${rutaCorta(archivo.ruta)}:${cadena.linea}`;

    if (cadena.plantilla) {
      // `pesca.guia.${momento}` usa todas las claves que empiezan por «pesca.guia.».
      const comienzo = cadena.texto.slice(0, cadena.texto.indexOf('${'));
      if (!COMIENZO_DE_CLAVE.test(comienzo)) return; // no empieza como una clave: es otro texto
      // Cuenta si va dentro de t(`…`) o si empieza como las claves del catálogo.
      if (!dentroDeT.has(numero) && !partes.has(comienzo.split('.')[0])) return;
      const coinciden = [...definidas].filter((clave) => clave.startsWith(comienzo));
      coinciden.forEach((clave) => usadas.add(clave));
      if (coinciden.length === 0) faltan.push(`${donde}  ninguna clave del catálogo empieza por «${comienzo}»`);
      return;
    }

    if (!FORMA_DE_CLAVE.test(cadena.texto)) return; // no tiene forma de clave: es un texto cualquiera
    if (definidas.has(cadena.texto)) {
      usadas.add(cadena.texto);
      return;
    }
    // No existe. Es un error si va dentro de t('…') o si empieza como las claves del catálogo
    // (así también se ven las que llegan a t() dando un rodeo, como crearBoton(…, 'comun.cerrar')).
    if (dentroDeT.has(numero) || partes.has(cadena.texto.split('.')[0])) faltan.push(`${donde}  «${cadena.texto}»`);
  });
}

grupo('1. Las claves que pide el código existen', () => {
  sinProblemas(faltan, 'El código pide textos que no están en el catálogo (src/comun/textos/). La clave está mal escrita o falta añadirla:');
});

grupo('2. Las claves del catálogo se usan', () => {
  const sobran = [...definidas].filter((clave) => !usadas.has(clave)).map((clave) => `«${clave}»`);
  sinProblemas(
    sobran,
    'Hay textos en el catálogo que ningún archivo pide. Bórralos; o, si se usan de una forma que este revisor no ve, anótalos en SE_USAN_SIN_VERSE (herramientas/revisar_textos.mjs):'
  );
});

// ---------- Los archivos del catálogo ----------

// Cada archivo de src/comun/textos/ (menos catalogo.js) exporta un objeto { clave: { es, en } }.
const dondeEsta = new Map(); // clave → archivo donde se define
const repetidas = [];
const sinReunir = [];
for (const ruta of archivosDe(TEXTOS)) {
  if (ruta.endsWith('catalogo.js')) continue;
  const modulo = await import(pathToFileURL(ruta).href);
  for (const parte of Object.values(modulo)) {
    // Solo cuentan los objetos { clave: texto }; si el archivo exporta otra cosa, se deja pasar.
    if (!parte || typeof parte !== 'object' || Array.isArray(parte)) continue;
    for (const clave of Object.keys(parte).filter((nombre) => FORMA_DE_CLAVE.test(nombre))) {
      if (dondeEsta.has(clave)) repetidas.push(`«${clave}» está en ${dondeEsta.get(clave)} y en ${rutaCorta(ruta)}`);
      else dondeEsta.set(clave, rutaCorta(ruta));
      if (!definidas.has(clave)) sinReunir.push(`«${clave}» (${rutaCorta(ruta)})`);
    }
  }
}

grupo('3. Los archivos del catálogo', () => {
  sinProblemas(repetidas, 'Una misma clave está en dos archivos: al reunirlos, uno de los dos textos se pierde sin avisar.');
  sinProblemas(sinReunir, 'Estas claves no llegan al catálogo: falta importar su archivo y añadirlo a CATALOGO en src/comun/textos/catalogo.js.');
});

// ---------- Todos los idiomas ----------

grupo(`4. Cada texto tiene todos los idiomas (${CODIGOS_DE_IDIOMA.join(', ')})`, () => {
  const problemas = [];
  // Un idioma escrito dentro de un texto:  es: "S12"
  const unIdioma = new RegExp(`\\b(${CODIGOS_DE_IDIOMA.join('|')})\\s*:\\s*"S(\\d+)"`, 'g');
  for (const archivo of archivos) {
    // Cada par de llaves { … } que no lleva otras dentro: ahí es donde se escribe un texto { es, en }.
    for (const bloque of archivo.esqueleto.matchAll(/\{([^{}]*)\}/g)) {
      const escritos = new Map(); // idioma → la cadena que lleva
      for (const [, codigo, numero] of bloque[1].matchAll(unIdioma)) escritos.set(codigo, archivo.cadenas[Number(numero)]);
      if (escritos.size === 0) continue; // estas llaves no son un texto

      const primera = [...escritos.values()][0];
      const donde = `${rutaCorta(archivo.ruta)}:${primera.linea}`;
      for (const codigo of CODIGOS_DE_IDIOMA) {
        const cadena = escritos.get(codigo);
        if (!cadena) problemas.push(`${donde}  falta «${codigo}» en el texto que dice «${primera.texto}»`);
        else if (!cadena.texto.trim()) problemas.push(`${donde}  «${codigo}» está vacío`);
      }
    }
  }
  sinProblemas(problemas, 'Todo lo que lee quien juega va en todos los idiomas:');
});

// ---------- La letra mínima ----------

grupo(`5. Ningún texto usa letra más pequeña que LETRA.chica (${LETRA.chica})`, () => {
  const problemas = [];
  for (const archivo of archivos) {
    if (LETRA_PEQUENA_PENDIENTE.includes(rutaCorta(archivo.ruta))) continue;
    // estiloTexto(16, …): un tamaño escrito con un número. Con un nombre (LETRA.chica) nunca es menor que el mínimo.
    for (const hallazgo of archivo.esqueleto.matchAll(/\bestiloTexto\(\s*(\d+(?:\.\d+)?)/g)) {
      const tamano = Number(hallazgo[1]);
      if (tamano >= LETRA.chica) continue;
      const linea = archivo.esqueleto.slice(0, hallazgo.index).split('\n').length;
      problemas.push(`${rutaCorta(archivo.ruta)}:${linea}  letra de ${tamano}`);
    }
  }
  sinProblemas(
    problemas,
    `En un teléfono el juego se ve a dos tercios de su tamaño: por debajo de ${LETRA.chica} no se lee. Usa LETRA.chica o una mayor (src/comun/config.js); para una ayuda de quien desarrolla, LETRA.desarrollo:`
  );
});

terminar();
