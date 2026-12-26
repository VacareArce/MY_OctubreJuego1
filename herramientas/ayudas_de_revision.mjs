// Ayudas que comparten los revisores (revisar_acertijos.mjs, revisar_textos.mjs y revisar_minijuegos.mjs): correr grupos de comprobaciones y dar el resultado.
//
// Un «grupo» es un conjunto de comprobaciones con un título. Si alguna falla, se anota,
// se muestra el porqué y se sigue con los demás grupos: así una sola corrida lo dice todo.
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Carpeta del proyecto: así funciona igual sin importar desde dónde se ejecute.
export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// La ruta de un archivo contada desde la carpeta del proyecto y con «/», para los mensajes.
export const rutaCorta = (ruta) => relative(RAIZ, ruta).replaceAll('\\', '/');

let fallos = 0; // cuántos grupos han fallado

// Corre un grupo de comprobaciones; si lanza un error, lo cuenta como fallo y sigue con el resto.
// Las comprobaciones van de corrido, sin «async»: lo que haya que esperar (un import, por
// ejemplo) se espera antes de llamar a grupo().
export function grupo(titulo, comprobar) {
  try {
    const devuelto = comprobar();
    if (devuelto instanceof Promise) throw new Error('grupo() no espera promesas: quita el «async» de la comprobación y espera antes lo que haga falta.');
    console.log(`ok   ${titulo}`);
  } catch (error) {
    fallos += 1;
    console.log(`FALLA ${titulo}`);
    console.log(`     ${String(error.message).split('\n').join('\n     ')}`);
  }
}

// Para un grupo que junta varios problemas antes de fallar: si la lista no está vacía,
// falla y los muestra todos de una vez (en lugar de detenerse en el primero).
export function sinProblemas(problemas, explicacion) {
  assert.ok(problemas.length === 0, `${explicacion}\n${problemas.map((problema) => `- ${problema}`).join('\n')}`);
}

// Todos los archivos de una carpeta y de las que tiene dentro, en orden alfabético.
//   extension = qué archivos cuentan (por defecto, los .js).
export function archivosDe(carpeta, extension = /\.js$/) {
  const lista = [];
  for (const nombre of readdirSync(carpeta).sort()) {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) lista.push(...archivosDe(ruta, extension));
    else if (extension.test(nombre)) lista.push(ruta);
  }
  return lista;
}

// ---------- Para probar el guardado sin navegador ----------

// Un «localStorage» de mentira que guarda en la memoria, para probar el guardado desde Node.
export function almacenFalso() {
  const datos = new Map();
  return {
    datos,
    getItem: (llave) => (datos.has(llave) ? datos.get(llave) : null),
    setItem: (llave, valor) => datos.set(llave, String(valor)),
    removeItem: (llave) => datos.delete(llave),
  };
}

// Un «localStorage» que siempre falla, como cuando el navegador no deja guardar.
export function almacenRoto() {
  const fallar = () => {
    throw new Error('el navegador no deja guardar');
  };
  return { getItem: fallar, setItem: fallar, removeItem: fallar };
}

// Pone un almacén como el «localStorage» del momento, hace algo y lo deja todo como estaba.
// Sirve para las reglas que guardan por su cuenta (jardín y pesca).
export function conAlmacen(almacen, hacer) {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { value: almacen, configurable: true, writable: true });
  try {
    return hacer();
  } finally {
    if (anterior) Object.defineProperty(globalThis, 'localStorage', anterior);
    else delete globalThis.localStorage;
  }
}

// ---------- Para probar lo que depende de la suerte ----------

// Un «azar» que no es azar: con la misma semilla da siempre los mismos números (de 0 a 1,
// como Math.random). Así una prueba con suerte da lo mismo cada vez que se corre.
export function azarCon(semilla) {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Dice el resultado y deja anotado con qué código termina el programa: 0 si todo fue bien,
// 1 si algún grupo falló. (Se anota en vez de cortar con process.exit() para que alcance a
// salir todo lo escrito cuando otro programa, como comprobar.mjs, está leyendo la salida.)
export function terminar() {
  console.log(fallos === 0 ? '\nTodo bien.' : `\n${fallos} comprobación(es) fallaron.`);
  process.exitCode = fallos === 0 ? 0 : 1;
}
