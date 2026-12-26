// Genera los sonidos temporales de public/sonido/: archivos WAV hechos con código, para probar el sonido mientras llega la música de verdad.
//
// Uso:  node herramientas/sonido_de_prueba.mjs
//
// No son música ni quieren serlo: son señales de prueba, para comprobar por dónde entra el sonido.
// Cada uno está anotado como temporal en src/comun/sonidos.js y en docs/sonido.md, y se borra
// cuando llega el sonido de verdad. Los archivos no se retocan a mano: si hay que cambiarlos,
// se cambia este archivo y se vuelve a correr (da siempre el mismo resultado).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, rutaCorta } from './ayudas_de_revision.mjs';

const CARPETA = join(RAIZ, 'public', 'sonido');

// Cuántas muestras por segundo lleva cada archivo. Es una medida corriente, que cualquier teléfono
// sabe leer, y la mitad de la habitual (44100) para que pesen menos: son notas suaves y no se nota.
const MUESTRAS = 22050;

// Las notas que se usan, en hercios (vibraciones por segundo).
const NOTA = { la3: 220, do4: 261.63, re4: 293.66, mi4: 329.63, sol4: 392, do5: 523.25, re5: 587.33, mi5: 659.26, sol5: 783.99, la5: 880 };

// ---------- Ayudas ----------

// Cuánto vale, en el instante t (segundos desde que empieza), una nota que se apaga sola, como
// la de una cajita de música: un tono puro con un poco de brillo.
//   hz      = qué nota es.
//   apagado = en cuántos segundos baja a un tercio de su fuerza.
//   dura    = cuánto dura en total; al final se desvanece del todo.
function nota(hz, t, apagado, dura) {
  const entrada = Math.min(1, t / 0.005); // sube en 5 milésimas, para que no empiece con un «clic»
  const salida = Math.min(1, (dura - t) / 0.02); // y baja a cero en las últimas 20
  const tono = Math.sin(2 * Math.PI * hz * t) + 0.25 * Math.sin(2 * Math.PI * hz * 2 * t);
  return entrada * salida * Math.exp(-t / apagado) * tono;
}

// Un sonido corto: varias notas, cada una con su comienzo.
//   notas = lista de { hz, empieza, apagado, dura } (tiempos en segundos); fuerza = de 0 a 1.
function efecto(notas, fuerza) {
  const total = Math.max(...notas.map((n) => n.empieza + n.dura));
  const muestras = new Array(Math.ceil(total * MUESTRAS)).fill(0);
  for (const n of notas) {
    for (let i = 0; i < n.dura * MUESTRAS; i++) {
      muestras[Math.floor(n.empieza * MUESTRAS) + i] += fuerza * nota(n.hz, i / MUESTRAS, n.apagado, n.dura);
    }
  }
  return muestras;
}

// Un bucle: una nota cada `paso` segundos. La cola de las últimas notas se suma al principio,
// para que al repetirse empalme sin que se note (lo mismo que se le pide a la música de verdad).
function bucle(notas, paso, apagado, fuerza) {
  const total = Math.round(notas.length * paso * MUESTRAS);
  const muestras = new Array(total).fill(0);
  const dura = apagado * 5; // cada nota se deja sonar hasta que casi no se oye
  notas.forEach((hz, numero) => {
    const empieza = Math.round(numero * paso * MUESTRAS);
    for (let i = 0; i < dura * MUESTRAS; i++) {
      muestras[(empieza + i) % total] += fuerza * nota(hz, i / MUESTRAS, apagado, dura);
    }
  });
  return muestras;
}

// Escribe un archivo WAV de un canal (mono) y 16 bits.
//   muestras   = lista de números entre -1 y 1.
//   porSegundo = cuántas muestras hay en cada segundo.
function escribirWav(nombre, muestras, porSegundo) {
  const BYTES_POR_MUESTRA = 2;
  const CABECERA = 44; // lo que ocupa la «etiqueta» que dice cómo leer el archivo
  const bytes = muestras.length * BYTES_POR_MUESTRA;
  const archivo = Buffer.alloc(CABECERA + bytes);
  archivo.write('RIFF', 0);
  archivo.writeUInt32LE(CABECERA - 8 + bytes, 4); // tamaño de todo lo que sigue
  archivo.write('WAVE', 8);
  archivo.write('fmt ', 12);
  archivo.writeUInt32LE(16, 16); // tamaño de este bloque
  archivo.writeUInt16LE(1, 20); // formato 1: sin comprimir
  archivo.writeUInt16LE(1, 22); // un canal
  archivo.writeUInt32LE(porSegundo, 24);
  archivo.writeUInt32LE(porSegundo * BYTES_POR_MUESTRA, 28); // bytes por segundo
  archivo.writeUInt16LE(BYTES_POR_MUESTRA, 32);
  archivo.writeUInt16LE(16, 34); // bits por muestra
  archivo.write('data', 36);
  archivo.writeUInt32LE(bytes, 40);
  muestras.forEach((muestra, i) => {
    const recortada = Math.max(-1, Math.min(1, muestra));
    archivo.writeInt16LE(Math.round(recortada * 32767), CABECERA + i * BYTES_POR_MUESTRA);
  });
  const ruta = join(CARPETA, nombre);
  writeFileSync(ruta, archivo);
  console.log(`${rutaCorta(ruta)}  ${(muestras.length / porSegundo).toFixed(2)} s  ${Math.round(archivo.length / 1024)} KB`);
}

// ---------- Los cuatro sonidos ----------

mkdirSync(CARPETA, { recursive: true });

// Al tocar un botón: un «tic» corto.
escribirWav('temporal-efecto-tocar.wav', efecto([{ hz: NOTA.la5, empieza: 0, apagado: 0.02, dura: 0.09 }], 0.5), MUESTRAS);

// Al recoger un objeto: dos notas que suben.
escribirWav(
  'temporal-efecto-recoger.wav',
  efecto(
    [
      { hz: NOTA.mi5, empieza: 0, apagado: 0.06, dura: 0.2 },
      { hz: NOTA.la5, empieza: 0.09, apagado: 0.08, dura: 0.28 },
    ],
    0.45
  ),
  MUESTRAS
);

// La campaña de día: ocho notas que suben y bajan. Sirve para oír que, al cambiar de dibujo,
// la música sigue por donde iba en vez de volver a la primera nota.
escribirWav('temporal-musica-dia.wav', bucle([NOTA.do5, NOTA.mi5, NOTA.sol5, NOTA.la5, NOTA.sol5, NOTA.mi5, NOTA.re5, NOTA.mi5], 0.5, 0.3, 0.3), MUESTRAS);

// La campaña de noche: seis notas más graves y más lentas, para oír el fundido entre las dos.
escribirWav('temporal-musica-noche.wav', bucle([NOTA.la3, NOTA.do4, NOTA.mi4, NOTA.sol4, NOTA.mi4, NOTA.re4], 0.8, 0.6, 0.3), MUESTRAS);
