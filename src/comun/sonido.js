// El sonido del juego: el único módulo por el que pasan la música y los efectos.
//
// Las escenas no usan el sonido de Phaser directamente: llaman a estas funciones.
//   sonar('efecto-recoger')          suena un efecto, una vez
//   ponerMusica('musica-dia')        deja sonando esa pieza (si ya sonaba, no la corta)
//   sonidoEncendido('musica')        ¿está encendido ese grupo? ('musica' o 'efecto')
//   encenderSonido('efecto', false)  enciende o apaga un grupo, y lo recuerda
//
// Qué sonidos hay, con qué archivos y a qué volumen, está en sonidos.js.
//
// La música la lleva este módulo y no las escenas, porque la campaña reinicia su escena cada vez
// que se cambia de dibujo: si la pieza fuera de la escena, volvería a empezar en cada lugar.
// Aquí, pedir la pieza que ya suena no hace nada, y pedir otra funde de una a la otra.
//
// Este archivo no importa Phaser: el juego le llega en prepararSonido(), al arrancar.
import { SONIDOS, SONIDO, CARPETA_SONIDO, FUNDIDO } from './sonidos.js';

// ---------- Lo que se elige en «Opciones» ----------

// Dónde se recuerda en el navegador qué grupos están encendidos: {"musica":true,"efecto":false}.
const LLAVE = 'dias-de-gatos.sonido';

// Los grupos que se encienden y se apagan: los mismos nombres que el «tipo» de cada sonido.
export const GRUPOS_DE_SONIDO = ['musica', 'efecto'];

// Lo elegido cuando el navegador no deja guardar: dura hasta cerrar la página.
let sinGuardar = null;

function leerGuardado() {
  try {
    return JSON.parse(localStorage.getItem(LLAVE)) ?? {};
  } catch {
    return {}; // sin navegador (Node), sin permiso para leer o con el dato dañado: todo encendido
  }
}

// ¿Está encendido ese grupo? Todo empieza encendido: solo está apagado lo que se apagó en «Opciones».
export function sonidoEncendido(tipo) {
  return (sinGuardar ?? leerGuardado())[tipo] !== false;
}

// Enciende o apaga un grupo ('musica' o 'efecto') y lo recuerda.
export function encenderSonido(tipo, encendido) {
  if (!GRUPOS_DE_SONIDO.includes(tipo)) return;
  const elegido = Object.fromEntries(GRUPOS_DE_SONIDO.map((grupo) => [grupo, sonidoEncendido(grupo)]));
  elegido[tipo] = Boolean(encendido);
  try {
    localStorage.setItem(LLAVE, JSON.stringify(elegido));
    sinGuardar = null;
  } catch {
    sinGuardar = elegido; // sin permiso para guardar: el cambio vale mientras la página siga abierta
  }
  // La música se calla o vuelve a sonar en el momento. Con los efectos no hay nada que hacer:
  // cada uno pregunta si puede sonar cuando le toca.
  if (tipo === 'musica') ajustarMusica(FUNDIDO.interruptor);
}

// ---------- Arranque y efectos ----------

let juego = null; // el juego de Phaser; llega en prepararSonido()

// Se llama una vez, al arrancar (dentro de preload, en src/menu/Arranque.js): recuerda el juego y
// pone a descargar los efectos, que son cortos y tienen que estar listos para sonar al instante.
// La música no se carga aquí: cada pieza se descarga cuando se pide (ver ponerMusica).
export function prepararSonido(escena) {
  if (juego) return; // ya estaba preparado
  juego = escena.game;
  juego.events.on('step', avanzarFundidos); // Phaser avisa en cada cuadro: ahí avanzan los fundidos
  for (const sonido of SONIDOS) {
    if (sonido.tipo === 'efecto' && sonido.archivos.length > 0) cargarEfecto(sonido);
  }
}

// Descarga un efecto y lo deja guardado en el juego, listo para sonar. Hasta que termina (un
// instante), o si no se pudo descargar, ese efecto simplemente no suena.
async function cargarEfecto(datos) {
  const audio = await descargar(datos);
  if (audio) juego.cache.audio.add(datos.clave, audio);
}

// Los datos de un sonido, si está en la lista y es del tipo que se espera. Si no, devuelve null
// y avisa en la consola (solo al desarrollar): una clave mal escrita no rompe el juego, pero no suena.
function datosDe(clave, tipo) {
  const datos = Object.hasOwn(SONIDO, clave) ? SONIDO[clave] : null;
  if (datos?.tipo === tipo) return datos;
  if (import.meta.env?.DEV) {
    console.warn(
      datos
        ? `El sonido «${clave}» es de tipo «${datos.tipo}»: la música se pone con ponerMusica() y los efectos, con sonar().`
        : `Falta el sonido «${clave}» en src/comun/sonidos.js`
    );
  }
  return null;
}

// Hace sonar un efecto, una vez. Si los efectos están apagados, o si el sonido todavía no tiene
// archivo, no pasa nada: el juego nunca depende de que algo suene.
export function sonar(clave) {
  const datos = datosDe(clave, 'efecto');
  if (!datos || !juego || !sonidoEncendido('efecto')) return;
  if (!juego.cache.audio.exists(clave)) return; // todavía no tiene archivo, o no se pudo cargar
  // Si el motor de sonido del navegador está dormido (antes del primer toque, o al volver de otra
  // aplicación), el efecto se pierde. Si se dejara pendiente, sonaría tarde y junto con todos
  // los que se hubieran pedido mientras tanto.
  const contexto = juego.sound.context;
  if (contexto && contexto.state !== 'running') return;
  try {
    juego.sound.play(clave, { volume: datos.volumen });
  } catch (error) {
    console.warn(`No se pudo hacer sonar «${clave}»:`, error?.message ?? error);
  }
}

// ---------- Música ----------

// La clave de la pieza que toca ahora (aunque la música esté apagada o todavía se esté descargando).
let pedida = null;

// La clave de una pieza sin bucle que ya sonó entera: no vuelve a empezar hasta que se pida otra.
let terminada = null;

// Las piezas que están sonando: la que toca y, durante un fundido, las que se van callando.
// Cada una es { clave, sonido, volumen, nivel, hacia, duracion }:
//   sonido   = el sonido de Phaser.
//   volumen  = el de su renglón en sonidos.js.
//   nivel    = por dónde va su fundido: de 0 (callada) a 1 (entera).
//   hacia    = a qué nivel va: 1 si es la que toca, 0 si se está callando.
//   duracion = milisegundos que tarda un fundido entero.
const pistas = [];

// Las claves de las piezas que se están descargando.
const cargando = new Set();

// Lo que marcaba el reloj del sonido en el cuadro anterior, en segundos (ver avanzarFundidos).
let relojAnterior = 0;

// Deja sonando una pieza de música. Se llama al entrar en cada parte del juego (en create).
//   - Si es la que ya suena, no la toca: por eso no se corta al cambiar de dibujo en la campaña.
//   - Si suena otra, funde de una a la otra.
//   - Si la pieza todavía no tiene archivo (ver sonidos.js), esa parte se queda en silencio.
export function ponerMusica(clave) {
  if (!datosDe(clave, 'musica')) return;
  if (clave !== pedida) terminada = null; // al cambiar de pieza, la que había terminado puede volver a pedirse
  pedida = clave;
  ajustarMusica(FUNDIDO.entrePiezas);
}

// La pieza que tiene que oírse ahora mismo, o null si toca silencio.
function laQueToca() {
  if (!pedida || pedida === terminada) return null;
  if (!sonidoEncendido('musica') || SONIDO[pedida].archivos.length === 0) return null;
  return pedida;
}

// Hace que lo que suena coincida con lo que toca: sube la pieza que toca y calla las demás.
//   duracion = milisegundos que tarda el fundido.
function ajustarMusica(duracion) {
  if (!juego) return;
  const clave = laQueToca();
  if (clave && !pistas.some((pista) => pista.clave === clave)) {
    // Todavía no está aquí: se descarga y, cuando esté lista, entra con su fundido.
    // Mientras tanto sigue sonando la anterior.
    cargarPista(clave, duracion);
    return;
  }
  fundirHacia(clave, duracion);
}

// La pieza con esa clave va subiendo y todas las demás se van callando (con null, se callan todas).
function fundirHacia(clave, duracion) {
  for (const pista of pistas) {
    const hacia = pista.clave === clave ? 1 : 0;
    // Un fundido que ya iba hacia ahí no se alarga: se queda con la más corta de las dos duraciones.
    pista.duracion = pista.hacia === hacia ? Math.min(pista.duracion, duracion) : duracion;
    pista.hacia = hacia;
  }
}

// Descarga una pieza y la pone a sonar desde el silencio, para que el fundido la vaya subiendo.
//   duracion = milisegundos que tardará ese fundido.
async function cargarPista(clave, duracion) {
  if (cargando.has(clave)) return; // ya se está descargando
  cargando.add(clave);
  const audio = await descargar(SONIDO[clave]);
  cargando.delete(clave);
  // Mientras se descargaba pudo cambiar lo que toca: se fue a otro lugar o se apagó la música.
  if (clave !== laQueToca()) return;

  if (audio) {
    try {
      const datos = SONIDO[clave];
      juego.cache.audio.add(clave, audio);
      const sonido = juego.sound.add(clave, { loop: datos.bucle !== false, volume: 0 });
      const pista = { clave, sonido, volumen: datos.volumen, nivel: 0, hacia: 1, duracion };
      // Una pieza sin bucle, al terminar, se suelta sola y no vuelve a empezar hasta que se pida otra.
      sonido.once('complete', () => {
        terminada = clave;
        soltar(pista);
      });
      sonido.play();
      pistas.push(pista);
    } catch (error) {
      console.warn(`No se pudo poner la música «${clave}»:`, error?.message ?? error);
    }
  }
  // Con la pieza nueva ya sonando, las demás se callan. Si no se pudo descargar, se callan
  // igual: esta parte del juego se queda sin música, y se vuelve a intentar la próxima vez que se pida.
  fundirHacia(clave, duracion);
}

// De los archivos de un sonido, los que este teléfono dice que sabe leer, en el orden en que están.
//   puede = lo que sabe leer, por extensión: { ogg: true, m4a: false, wav: true… }
export function archivosQueSirven(archivos, puede) {
  return archivos.filter((archivo) => puede[archivo.split('.').pop()]);
}

// Descarga un sonido y lo descifra. Devuelve el audio listo para sonar, o null si no se pudo.
// Se hace aquí «a mano», y no con el cargador de la escena (this.load), por dos razones: la escena
// de la campaña se reinicia al cambiar de dibujo y se llevaría consigo una descarga a medias; y
// así, si el teléfono dice que sabe leer un formato pero falla al descifrarlo, se prueba el otro.
async function descargar(datos) {
  const contexto = juego.sound.context; // el «motor» de sonido del navegador (Web Audio)
  if (!contexto) return null; // un navegador sin Web Audio se queda sin sonido
  // Se prueba cada formato que sirve, en orden, hasta que uno funcione.
  for (const archivo of archivosQueSirven(datos.archivos, juego.device.audio)) {
    try {
      const respuesta = await fetch(CARPETA_SONIDO + archivo);
      if (!respuesta.ok) throw new Error(`el servidor respondió ${respuesta.status}`);
      const bytes = await respuesta.arrayBuffer();
      // El navegador avisa de dos maneras según lo nuevo que sea: llamando a estas dos funciones
      // o con una promesa. Se atienden las dos, para que un archivo dañado no deje un error suelto.
      return await new Promise((listo, fallo) => contexto.decodeAudioData(bytes, listo, fallo)?.then(listo, fallo));
    } catch (error) {
      console.warn(`No se pudo cargar el sonido «${archivo}»:`, error?.message ?? error);
    }
  }
  return null;
}

// En cada cuadro del juego: acerca cada pieza al nivel al que va y suelta las que ya se callaron.
function avanzarFundidos() {
  const contexto = juego.sound.context; // sin Web Audio no hay música (ver descargar), así que no hay nada que fundir
  if (!contexto) return;
  // El tiempo se mide con el reloj del sonido y no con el del juego, porque es el que marca lo que
  // de verdad se oye: no corre antes del primer toque (el navegador no deja sonar nada hasta
  // entonces) ni mientras Phaser tiene el sonido en pausa porque el juego quedó en otra pestaña,
  // y no se atrasa si el juego va lento.
  const paso = (contexto.currentTime - relojAnterior) * 1000; // milisegundos desde el cuadro anterior
  relojAnterior = contexto.currentTime;
  for (const pista of [...pistas]) {
    if (pista.nivel !== pista.hacia) {
      // (Como poco 1: así un fundido puesto en 0 es un cambio al instante y no una división entre cero.)
      const cambio = paso / Math.max(1, pista.duracion);
      pista.nivel = pista.hacia > pista.nivel ? Math.min(pista.hacia, pista.nivel + cambio) : Math.max(pista.hacia, pista.nivel - cambio);
      pista.sonido.setVolume(pista.volumen * pista.nivel);
    }
    if (pista.nivel === 0 && pista.hacia === 0) soltar(pista);
  }
}

// Quita una pieza que ya no suena y libera su memoria (un minuto de música ocupa unos 20 MB
// una vez descifrado). Si se vuelve a pedir, se descarga otra vez.
function soltar(pista) {
  const lugar = pistas.indexOf(pista);
  if (lugar < 0) return; // ya se había soltado
  pistas.splice(lugar, 1);
  pista.sonido.destroy();
  juego.cache.audio.remove(pista.clave);
}

// ---------- Para probar ----------

// Un resumen de cómo está el sonido, para comprobarlo sin oírlo (lo usa pruebas.sonido()).
export function estadoDelSonido() {
  const redondo = (numero) => Math.round(numero * 100) / 100;
  return {
    encendido: Object.fromEntries(GRUPOS_DE_SONIDO.map((grupo) => [grupo, sonidoEncendido(grupo)])),
    // true hasta el primer toque: antes, el navegador no deja sonar nada.
    esperaElPrimerToque: Boolean(juego?.sound.locked),
    // Cómo está el motor de sonido del navegador: 'running' si suena; 'suspended' o 'interrupted' si está dormido.
    motor: juego?.sound.context?.state ?? 'sin Web Audio',
    pedida,
    cargando: [...cargando],
    // «segundo» es por dónde va cada pieza: si al cambiar de dibujo sigue creciendo, no volvió a empezar.
    pistas: pistas.map((pista) => ({ clave: pista.clave, nivel: redondo(pista.nivel), hacia: pista.hacia, segundo: redondo(pista.sonido.seek) })),
  };
}
