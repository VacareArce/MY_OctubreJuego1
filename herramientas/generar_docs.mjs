// Genera la documentación viva: tablas y mapas que salen del propio código.
//
//   npm run docs                  escribe docs/referencia.md, docs/mapa.md y docs/bitacora.md
//   npm run docs -- --comprobar   no escribe nada; avisa si algún documento está atrasado
//
// Como los datos del juego son JavaScript sin Phaser, aquí se importan tal cual:
// si cambias un número en el juego y corres «npm run docs», la tabla cambia sola.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RONDAS, SENUELOS } from '../src/juegos/gatos/rondas.js';
import { ESCONDITES } from '../src/juegos/gatos/escondites.js';
import { ESQUELETOS } from '../src/juegos/gatos/esqueletos.js';
import { PECES, ZONAS } from '../src/juegos/pesca/peces.js';
import { PLANTAS } from '../src/juegos/jardin/plantas.js';
import { POSTALES } from '../src/juegos/jardin/postales.js';
import { DURACION_DIA, DURACION_NOCHE, COLUMNAS } from '../src/juegos/jardin/reglas.js';
import { BITACORA, HISTORIA, VERSION_ACTUAL } from '../src/menu/historial.js';
// Los textos del juego vienen en dos idiomas; t() da el español, que es el de la documentación.
import { t } from '../src/comun/idioma.js';

// Carpeta del proyecto: así funciona igual sin importar desde dónde se ejecute.
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const en = (ruta) => resolve(RAIZ, ruta);

const AVISO = '<!-- Generado por herramientas/generar_docs.mjs a partir del código. No editar a mano: corre «npm run docs». -->\n\n';

// ---------- Ayudas ----------

function tabla(encabezados, filas) {
  const linea = (celdas) => `| ${celdas.join(' | ')} |`;
  return [linea(encabezados), linea(encabezados.map(() => '---')), ...filas.map(linea)].join('\n') + '\n';
}

const porciento = (valor) => (valor ? `${Math.round(valor * 100)} %` : '—');
const segundos = (milisegundos) => `${(milisegundos / 1000).toFixed(2).replace(/\.?0+$/, '')} s`;

// ---------- docs/referencia.md ----------

function referencia() {
  let md = AVISO + '# Referencia del juego\n\nTodos los números de esta página salen de los archivos de datos. Para cambiarlos, edita el archivo indicado en cada sección.\n';

  // Minijuego de los gatos
  md += '\n## ¿Dónde están los gatos?\n\nDatos: `src/juegos/gatos/rondas.js`, `escondites.js` y `esqueletos.js`.\n\n### Dificultad por pantalla\n\n';
  md += tabla(
    ['Nivel', 'Lugar', 'Ilustración', 'Asomado', 'Gatos a la vez', 'Escondites', 'Amagues', 'Señuelos', 'Meta', 'Fallos permitidos'],
    RONDAS.map((ronda, i) => [
      i + 1, t(ronda.lugar), ronda.escenario, segundos(ronda.asomado), ronda.aLaVez, ronda.escondites,
      porciento(ronda.amague), porciento(ronda.senuelo), `${ronda.meta} gatos`, ronda.fallos,
    ])
  );
  md += `\nSeñuelos (lo que sale en vez de un gato): ${SENUELOS.join(', ')}.\n`;

  md += '\n### Escondites de cada nivel\n\nEstán ordenados del más fácil al más difícil; cada nivel usa los primeros.\n\n';
  md += tabla(
    ['Ilustración', 'Escondites'],
    Object.entries(ESCONDITES).map(([dia, lista]) => [dia, lista.map((escondite) => escondite.clave).join(', ')])
  );

  md += '\n### Opción de vida\n\nCon dos corazones o menos, la protagonista ofrece algo; si siguen faltando vidas, lo repite de vez en cuando.\n\n';
  md += tabla(
    ['Ilustración', 'Qué ofrece', 'Ya lo lleva en la mano', 'Si no lo toman', 'Largo del brazo'],
    Object.entries(ESQUELETOS).map(([dia, esqueleto]) => [
      dia, t(esqueleto.letrero).replace(/[¿?]/g, ''), esqueleto.objeto.enMano ? 'sí' : 'no',
      esqueleto.siNoLoToman === 'comer' ? 'se lo come' : 'lo guarda',
      `${Math.round(esqueleto.largoBrazo + esqueleto.largoAntebrazo)} px`,
    ])
  );

  // Jardín
  md += `\n## El jardín\n\nDatos: \`src/juegos/jardin/plantas.js\`, \`postales.js\` y \`reglas.js\`.\n\nEl jardín tiene ${COLUMNAS * COLUMNAS} parcelas. El día dura ${DURACION_DIA} s y la noche ${DURACION_NOCHE} s.\n\n`;
  md += tabla(
    ['Planta', 'Tarda en crecer', 'Crece de', 'Cosecha que da', 'Semillas al empezar'],
    PLANTAS.map((planta) => [t(planta.nombre), `${planta.segundos} s`, planta.cuando === 'dia' ? 'día' : 'noche', planta.valor, planta.semillas])
  );
  md += '\n### Postales del álbum\n\nCosecha acumulada que desbloquea cada una.\n\n';
  md += tabla(['Postal', 'Ilustración', 'Cosecha'], POSTALES.map((postal, i) => [i + 1, postal.clave, postal.costo]));

  // Pesca
  md += '\n## La pesca\n\nDatos: `src/juegos/pesca/peces.js`.\n\nLa red y el pez se mueven en una columna de alto 1: «red» es qué parte de la columna cubre tu red (más pequeña, más difícil).\n\n';
  for (const zona of ZONAS) {
    md += `### Zona ${t(zona.nombre).toLowerCase()}\n\n`;
    md += tabla(
      ['Captura', 'Qué tan seguido', 'Tamaño', 'Red', 'Rapidez', 'Fuerza al escapar', 'Maña'],
      PECES.filter((pez) => pez.zona === zona.clave).map((pez) => [
        t(pez.nombre), pez.peso, `${pez.cm[0]}–${pez.cm[1]} cm`, porciento(pez.red), pez.rapidez, pez.fuerza,
        pez.tendencia ? `tira hacia ${pez.tendencia}` : '—',
      ])
    );
    md += '\n';
  }
  return md;
}

// ---------- docs/mapa.md ----------

// El comentario con que empieza un archivo dice qué es: se toma su primera frase.
function descripcion(ruta) {
  const lineas = readFileSync(ruta, 'utf8').split('\n');
  const comentario = [];
  for (const linea of lineas) {
    const texto = linea.trim();
    if (texto.startsWith('//')) comentario.push(texto.replace(/^\/\/\s*/, ''));
    else if (texto.startsWith('"""')) comentario.push(texto.replace(/"""/g, '').trim());
    else break;
    if (comentario[comentario.length - 1] === '') break; // línea en blanco: fin del primer párrafo
  }
  const parrafo = comentario.join(' ').trim();
  if (!parrafo) return '(sin descripción: agrega un comentario en la primera línea)';
  // Hasta el primer punto seguido de espacio (o hasta el final).
  const frase = parrafo.match(/^(.*?\.)(\s|$)/);
  return (frase ? frase[1] : parrafo).replace(/:$/, '.');
}

function arbol(carpeta, sangria = '') {
  let md = '';
  const nombres = readdirSync(carpeta).sort((a, b) => {
    const [da, db] = [a, b].map((n) => statSync(`${carpeta}/${n}`).isDirectory());
    return da === db ? a.localeCompare(b) : da ? 1 : -1; // archivos primero, luego carpetas
  });
  for (const nombre of nombres) {
    const ruta = `${carpeta}/${nombre}`;
    if (statSync(ruta).isDirectory()) {
      if (nombre === '__pycache__') continue;
      md += `${sangria}- **${nombre}/**\n${arbol(ruta, sangria + '  ')}`;
    } else if (/\.(js|mjs|py)$/.test(nombre)) {
      md += `${sangria}- \`${nombre}\` — ${descripcion(ruta)}\n`;
    }
  }
  return md;
}

function mapa() {
  let md = AVISO + '# Mapa del proyecto\n\nCada archivo con la frase de su primera línea. Si creas un archivo, empieza por un comentario que diga qué es y aparecerá aquí.\n';
  md += '\n## `src/` — el juego\n\n' + arbol(en('src'));
  md += '\n## `herramientas/` — lo que se corre a mano\n\n' + arbol(en('herramientas'));
  md += '\n## `public/` — imágenes y sonido\n\n';
  md += '- **ilustraciones/** — las 16 ilustraciones originales de mayedecolores. No se modifican.\n';
  md += '- **derivados/recortes/** — gatos, brazos y objetos recortados de las ilustraciones (los generan los scripts de `herramientas/imagenes/`).\n';
  md += '- **derivados/escenarios/** — ilustraciones sin gatos ni brazo, para el minijuego de los gatos (también generadas).\n';
  md += '- **arte/** — el arte nuevo que mayedecolores dibuja para el juego (ver `src/comun/arte.js` y `docs/arte.md`).\n';
  md += '- **generadas/** — imágenes hechas con IA, si algún día se agregan (ver `src/comun/generadas.js`).\n';
  md += '- **sonido/** — la música y los efectos (ver `src/comun/sonidos.js` y `docs/sonido.md`).\n';
  return md;
}

// ---------- docs/bitacora.md ----------

function bitacora() {
  let md = AVISO + `# Bitácora\n\nCómo fue creciendo el juego. La versión actual es la ${VERSION_ACTUAL}. Se edita en \`src/menu/historial.js\`.\n`;
  for (const version of [...BITACORA].reverse()) {
    md += `\n## Versión ${version.numero} · ${version.titulo}\n\n${version.cambios.map((cambio) => `- ${cambio}`).join('\n')}\n`;
  }
  md += '\n## Versiones antiguas que se pueden jugar\n\nDesde la etiqueta «versiones» de cada juego.\n\n';
  md += tabla(
    ['Juego', 'Versiones antiguas'],
    Object.values(HISTORIA).map((juego) => [
      t(juego.nombre), juego.antes.length ? juego.antes.map((antes) => `versión ${antes.numero} («${t(antes.titulo)}»)`).join(', ') : 'ninguna todavía',
    ])
  );
  return md;
}

// ---------- Escribir o comprobar ----------

// Devuelve la lista de documentos que estaban atrasados. Con escribir = true, los actualiza.
export function generarDocs({ escribir = true } = {}) {
  const documentos = { 'docs/referencia.md': referencia(), 'docs/mapa.md': mapa(), 'docs/bitacora.md': bitacora() };
  const atrasados = [];
  for (const [ruta, contenido] of Object.entries(documentos)) {
    const actual = existsSync(en(ruta)) ? readFileSync(en(ruta), 'utf8').replace(/\r\n/g, '\n') : null;
    if (actual === contenido) continue;
    atrasados.push(ruta);
    if (escribir) {
      mkdirSync(en('docs'), { recursive: true });
      writeFileSync(en(ruta), contenido);
    }
  }
  return atrasados;
}

// Solo al correrlo directamente (no cuando lo importa publicar.mjs).
// (Se comparan las rutas sin distinguir mayúsculas, porque en Windows pueden diferir.)
const esteArchivo = fileURLToPath(import.meta.url).toLowerCase();
if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === esteArchivo) {
  const comprobar = process.argv.includes('--comprobar');
  const atrasados = generarDocs({ escribir: !comprobar });
  if (atrasados.length === 0) {
    console.log('La documentación está al día.');
  } else if (comprobar) {
    console.log(`Documentación atrasada: ${atrasados.join(', ')}\nCorre: npm run docs`);
    process.exit(1);
  } else {
    console.log(`Actualizado: ${atrasados.join(', ')}`);
  }
}
