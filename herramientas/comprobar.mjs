// Comprueba todo el proyecto de una vez: el linter, los revisores, la documentación y que el juego compile.
//
//   npm run comprobar
//
// Es lo que se corre antes de dar un cambio por terminado. Hace siete pasos, uno tras otro,
// y al final dice cuáles pasaron. De los que pasan solo muestra una línea; de los que
// fallan, muestra todo lo que dijeron, para saber qué arreglar. Sale con código 1 si alguno falla.
//
// Cada paso también se puede correr aparte, con el comando que aparece en la lista de abajo.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { RAIZ } from './ayudas_de_revision.mjs';

// Los programas se llaman con el mismo Node que corre este archivo: así funciona igual
// en Windows, Mac y Linux, sin depender de «npx» ni de la consola que se use.
const eslint = join('node_modules', 'eslint', 'bin', 'eslint.js');
const vite = join('node_modules', 'vite', 'bin', 'vite.js');

// nombre  = lo que se lee en el resumen.
// aparte  = cómo correr solo ese paso.
// comando = lo que se le pasa a Node.
const PASOS = [
  { nombre: 'Linter (errores de escritura en el código)', aparte: 'npm run lint', comando: [eslint, '.'] },
  { nombre: 'Campaña (datos, textos, partida automática, reglas y guardado)', aparte: 'npm run revisar', comando: ['herramientas/revisar_aventura.mjs'] },
  { nombre: 'Acertijos (datos, textos, cuerdas, reglas, todas las partidas posibles y guardado)', aparte: 'node herramientas/revisar_acertijos.mjs', comando: ['herramientas/revisar_acertijos.mjs'] },
  { nombre: 'Textos (claves del catálogo y los dos idiomas)', aparte: 'node herramientas/revisar_textos.mjs', comando: ['herramientas/revisar_textos.mjs'] },
  { nombre: 'Minijuegos y sonido (datos, imágenes, sonidos y reglas del jardín y la pesca)', aparte: 'node herramientas/revisar_minijuegos.mjs', comando: ['herramientas/revisar_minijuegos.mjs'] },
  { nombre: 'Documentación generada al día', aparte: 'npm run docs -- --comprobar', comando: ['herramientas/generar_docs.mjs', '--comprobar'] },
  // Se compila en temp/ (que no se sube a GitHub) para no tocar dist/, donde queda lo que se publica.
  { nombre: 'El juego compila', aparte: 'npm run build', comando: [vite, 'build', '--outDir', 'temp/compilado-de-prueba', '--emptyOutDir', '--logLevel', 'warn'] },
];

const fallidos = [];
for (const paso of PASOS) {
  const inicio = Date.now();
  // maxBuffer: cuánto texto se le deja decir a cada paso (64 MB: de sobra, aunque falle con una lista larga).
  const resultado = spawnSync(process.execPath, paso.comando, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const segundos = ((Date.now() - inicio) / 1000).toFixed(1);
  const bien = resultado.status === 0;
  console.log(`${bien ? 'ok   ' : 'FALLA'} ${paso.nombre}  (${segundos} s)`);
  if (bien) continue;

  fallidos.push(paso);
  // Si el paso ni siquiera pudo arrancar, el motivo viene en «error».
  const salida = [resultado.stdout, resultado.stderr, resultado.error && String(resultado.error)].filter(Boolean).join('\n').trim() || 'no dijo nada';
  console.log(`\n----- lo que dijo «${paso.aparte}» -----`);
  console.log(salida);
  console.log('-----\n');
}

if (fallidos.length === 0) {
  console.log('\nTodo bien: se puede dar el cambio por terminado.');
} else {
  console.log(`\n${fallidos.length} de ${PASOS.length} pasos fallaron. Para repetir solo uno:`);
  for (const paso of fallidos) console.log(`  ${paso.aparte}`);
  process.exit(1);
}
