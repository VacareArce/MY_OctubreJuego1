// Reglas de la pesca (nivel 5). Aquí no hay nada de Phaser.
//
// La lucha es un «tira y afloja»: el pez sube y baja por una columna y tú
// mueves una red. Mientras presionas, la red sube; al soltar, cae. Si el pez
// está dentro de la red, la barra de captura se llena; si está fuera, se vacía.
import { PECES, ZONAS } from '../datos/peces.js';

const EMPUJE = 3.0; // cuánto acelera la red hacia arriba al presionar
const GRAVEDAD = 2.4; // cuánto acelera hacia abajo al soltar
const VELOCIDAD_MAXIMA = 1.3;
const REBOTE = 0.35; // qué tanto rebota la red en el fondo
const CAPTURA_POR_SEGUNDO = 0.25;
const CAPTURA_INICIAL = 0.28;

// --- Lanzar ---

// Según dónde se detuvo el medidor (de 0 a 1), a qué zona cayó el anzuelo.
export function zonaDelLanzamiento(medidor) {
  return ZONAS.find((zona) => medidor <= zona.hasta) ?? ZONAS[ZONAS.length - 1];
}

// Elige un pez de la zona. Los de más «peso» salen más seguido.
export function elegirPez(claveZona, azar = Math.random) {
  const candidatos = PECES.filter((pez) => pez.zona === claveZona);
  const total = candidatos.reduce((suma, pez) => suma + pez.peso, 0);
  let tiro = azar() * total;
  for (const pez of candidatos) {
    tiro -= pez.peso;
    if (tiro < 0) return pez;
  }
  return candidatos[candidatos.length - 1];
}

export function medirPez(pez, azar = Math.random) {
  const [minimo, maximo] = pez.cm;
  return Math.round(minimo + azar() * (maximo - minimo));
}

// --- Luchar ---

export function crearLucha(pez) {
  return {
    pez,
    red: 0, // parte de abajo de la red (0 = fondo)
    velocidadRed: 0,
    pezY: 0.5, // dónde está el pez (0 = fondo, 1 = arriba)
    destino: 0.5, // hacia dónde nada
    espera: 0.6, // segundos hasta que elige otro destino
    captura: CAPTURA_INICIAL, // de 0 (se escapó) a 1 (pescado)
    dentro: false,
  };
}

// Hace pasar el tiempo. Devuelve 'sigue', 'pescado' o 'escapo'.
export function avanzarLucha(lucha, segundos, presionando, azar = Math.random) {
  const { pez } = lucha;

  // 1. La red: sube si presionas, cae si sueltas.
  lucha.velocidadRed += (presionando ? EMPUJE : -GRAVEDAD) * segundos;
  lucha.velocidadRed = Math.max(-VELOCIDAD_MAXIMA, Math.min(VELOCIDAD_MAXIMA, lucha.velocidadRed));
  lucha.red += lucha.velocidadRed * segundos;

  const tope = 1 - pez.red;
  if (lucha.red <= 0) {
    lucha.red = 0;
    lucha.velocidadRed = lucha.velocidadRed < -0.3 ? -lucha.velocidadRed * REBOTE : 0;
  } else if (lucha.red >= tope) {
    lucha.red = tope;
    lucha.velocidadRed = 0;
  }

  // 2. El pez: cada tanto elige un destino nuevo y nada hacia él.
  lucha.espera -= segundos;
  if (lucha.espera <= 0) {
    const [minima, maxima] = pez.pausa;
    lucha.espera = minima + azar() * (maxima - minima);

    let cambio = (azar() * 2 - 1) * pez.salto;
    if (pez.tendencia === 'abajo') cambio -= pez.salto * 0.3;
    if (pez.tendencia === 'arriba') cambio += pez.salto * 0.3;
    lucha.destino = Math.max(0, Math.min(1, lucha.pezY + cambio));
  }
  const distancia = lucha.destino - lucha.pezY;
  const paso = pez.rapidez * segundos;
  lucha.pezY += Math.abs(distancia) <= paso ? distancia : Math.sign(distancia) * paso;

  // 3. La barra de captura.
  lucha.dentro = lucha.pezY >= lucha.red && lucha.pezY <= lucha.red + pez.red;
  lucha.captura += (lucha.dentro ? CAPTURA_POR_SEGUNDO : -pez.fuerza) * segundos;

  if (lucha.captura >= 1) return 'pescado';
  if (lucha.captura <= 0) return 'escapo';
  return 'sigue';
}

// --- Libreta de pesca (se guarda en el navegador) ---
// Para cada pez: { veces: cuántos has pescado, record: el más grande en cm }.

const LLAVE = 'dias-de-gatos.pesca';

export function cargarLibreta() {
  const libreta = {};
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE)) ?? {};
    for (const pez of PECES) {
      const dato = guardado[pez.clave];
      if (dato && Number.isFinite(dato.veces) && Number.isFinite(dato.record)) {
        libreta[pez.clave] = { veces: dato.veces, record: dato.record };
      }
    }
  } catch {
    // Datos dañados: libreta vacía.
  }
  return libreta;
}

// Anota una captura. Devuelve { nuevo, record } para avisar al jugador.
export function anotarCaptura(libreta, pez, cm) {
  const anterior = libreta[pez.clave];
  libreta[pez.clave] = {
    veces: (anterior?.veces ?? 0) + 1,
    record: Math.max(anterior?.record ?? 0, cm),
  };
  try {
    localStorage.setItem(LLAVE, JSON.stringify(libreta));
  } catch {
    // Si el navegador no deja guardar, el juego sigue igual.
  }
  return { nuevo: !anterior, record: Boolean(anterior) && cm > anterior.record };
}

export function especiesPescadas(libreta) {
  return PECES.filter((pez) => libreta[pez.clave]).length;
}
