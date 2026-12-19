// Reglas de la aventura: qué pasa al tocar cada zona. Aquí no hay nada de Phaser ni se traduce
// nada: solo datos y funciones que cambian el estado; la escena se encarga de dibujar y de traducir.
//
// El «estado» de la aventura es un objeto así:
//   version:    1 (por si algún día cambia la forma de guardarlo)
//   lugar:      clave del lugar donde está la protagonista
//   inventario: lista de objetos que lleva (claves de objetos.js)
//   encargos:   { clave del encargo: 'pedido' | 'cumplido' }; si no aparece, todavía no lo conoce
//   visitados:  lugares donde ya estuvo, en orden
//   momento:    'dia' o 'noche' (se cambia tocando el sol o la luna en «El cielo»)
import { LUGAR, LUGAR_INICIAL } from './lugares.js';
import { ENCARGOS, ENCARGO } from './encargos.js';

export const MOMENTOS = ['dia', 'noche'];
export const CABEN = 4; // objetos que caben en el inventario (las casillas de abajo)

export function crearAventura() {
  return { version: 1, lugar: LUGAR_INICIAL, inventario: [], encargos: {}, visitados: [LUGAR_INICIAL], momento: 'dia' };
}

// --- Preguntas sobre el estado (no cambian nada) ---

// ¿Se cumple la condición? Vale {} o nada: entonces siempre se cumple.
// Campos: cumplidos, pedidos, tiene y momento ('dia' o 'noche'); todos los que estén tienen que cumplirse.
export function seCumple(estado, requiere) {
  if (!requiere) return true;
  const { cumplidos = [], pedidos = [], tiene: llevados = [], momento } = requiere;
  return (
    (!momento || momento === estado.momento) &&
    cumplidos.every((clave) => estadoDelEncargo(estado, clave) === 'cumplido') &&
    pedidos.every((clave) => estadoDelEncargo(estado, clave) !== 'sin-conocer') &&
    llevados.every((objeto) => tiene(estado, objeto))
  );
}

export function tiene(estado, objeto) {
  return estado.inventario.includes(objeto);
}

// 'sin-conocer' | 'pedido' | 'cumplido'
export function estadoDelEncargo(estado, clave) {
  const valor = Object.hasOwn(estado.encargos, clave) ? estado.encargos[clave] : null;
  return valor === 'pedido' || valor === 'cumplido' ? valor : 'sin-conocer';
}

// Primer encargo de esa zona que no está cumplido y cuya condición se cumple, o null.
export function encargoDeLaZona(estado, lugar, zona) {
  const encargo = ENCARGOS.find(
    (e) =>
      e.lugar === lugar &&
      e.zona === zona &&
      estadoDelEncargo(estado, e.clave) !== 'cumplido' &&
      seCumple(estado, e.requiere),
  );
  return encargo ?? null;
}

// ¿Algún encargo ya pedido y sin cumplir necesita este objeto?
export function haceFalta(estado, objeto) {
  return ENCARGOS.some((e) => estadoDelEncargo(estado, e.clave) === 'pedido' && e.pide.includes(objeto));
}

// La ilustración de fondo de un lugar: la misma siempre, o una para el día y otra para la noche.
export function fondoDe(lugar, momento = 'dia') {
  return typeof lugar.fondo === 'string' ? lugar.fondo : (lugar.fondo[momento] ?? lugar.fondo.dia);
}

// Las zonas de un lugar que existen ahora mismo (las que no tienen `requiere` o lo cumplen).
// `lugar` puede ser el objeto del lugar o su clave. Sin `estado` se devuelven todas.
export function zonasDe(lugar, estado) {
  const sitio = typeof lugar === 'string' ? LUGAR[lugar] : lugar;
  const zonas = sitio?.zonas ?? [];
  return estado ? zonas.filter((zona) => seCumple(estado, zona.requiere)) : zonas;
}

// Primera zona del lugar cuyo contorno contiene el punto (x, y), o null.
// Con `estado`, solo se miran las zonas que existen ahora (ver zonasDe).
export function zonaEn(lugar, x, y, estado) {
  return zonasDe(lugar, estado).find((zona) => contiene(zona.forma, x, y)) ?? null;
}

function contiene(forma, x, y) {
  if (forma.elipse) {
    const [cx, cy, rx, ry] = forma.elipse;
    return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  }
  if (forma.puntos) {
    // Polígono: se cuentan las veces que un rayo hacia la derecha cruza sus lados (impar = dentro).
    let dentro = false;
    const p = forma.puntos;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i];
      const [xj, yj] = p[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }
  return false;
}

// Salidas del lugar actual que se pueden usar ahora (su condición se cumple y el destino existe).
export function salidasAbiertas(estado) {
  const salidas = LUGAR[estado.lugar]?.salidas ?? [];
  return salidas.filter((s) => LUGAR[s.hacia] && seCumple(estado, s.requiere));
}

// Qué zonas del lugar actual conviene señalar:
//   'pedir' = hay un encargo que todavía no se ha pedido; 'entregar' = ya se lleva lo que piden;
//   'recoger' = hay un objeto que hace falta y todavía no se lleva.
export function pistas(estado) {
  const lugar = LUGAR[estado.lugar];
  const lista = [];
  for (const zona of zonasDe(lugar, estado)) {
    const encargo = encargoDeLaZona(estado, lugar.clave, zona.clave);
    if (encargo) {
      if (estadoDelEncargo(estado, encargo.clave) === 'sin-conocer') {
        lista.push({ zona: zona.clave, tipo: 'pedir' });
      } else if (encargo.pide.every((o) => tiene(estado, o))) {
        lista.push({ zona: zona.clave, tipo: 'entregar' });
      }
    }
    // Lo que se consigue en la zona: recogiéndolo (`da`) o ganando un minijuego (`juego`).
    const consigue = zona.da ?? zona.juego?.da;
    if (consigue && !tiene(estado, consigue) && haceFalta(estado, consigue)) {
      lista.push({ zona: zona.clave, tipo: 'recoger' });
    }
  }
  return lista;
}

// El encargo pedido y sin cumplir más antiguo (el primero que se pidió), o null.
// El orden de estado.encargos es el orden en que se fueron pidiendo.
export function objetivo(estado) {
  const clave = Object.keys(estado.encargos).find((c) => estadoDelEncargo(estado, c) === 'pedido');
  return clave ? (ENCARGO[clave] ?? null) : null;
}

export function encargosCumplidos(estado) {
  return ENCARGOS.filter((e) => estadoDelEncargo(estado, e.clave) === 'cumplido').length;
}

export function todoCumplido(estado) {
  return ENCARGOS.every((e) => estadoDelEncargo(estado, e.clave) === 'cumplido');
}

// --- Acciones (cambian el estado) ---

// Cruza una salida abierta del lugar actual. Devuelve true si se pudo.
export function irA(estado, destino) {
  if (!salidasAbiertas(estado).some((s) => s.hacia === destino)) return false;
  estado.lugar = destino;
  if (!estado.visitados.includes(destino)) estado.visitados.push(destino);
  return true;
}

// Salta a un lugar donde ya se estuvo (el mapa). Devuelve true si se pudo.
export function viajarA(estado, destino) {
  if (!LUGAR[destino] || destino === estado.lugar || !estado.visitados.includes(destino)) return false;
  estado.lugar = destino;
  return true;
}

// Mete un objeto en el inventario (por ejemplo, el que se gana en un minijuego). Devuelve true si entró.
export function recibir(estado, objeto) {
  if (tiene(estado, objeto) || estado.inventario.length >= CABEN) return false;
  estado.inventario.push(objeto);
  return true;
}

// Toca una zona del lugar actual y cuenta qué pasó. Devuelve siempre un objeto con `tipo`:
//   'cumplido' { encargo, entregado, premio, dialogo, fin }  se entregó lo pedido
//   'pedido'   { encargo, dialogo }                          el gato pide algo por primera vez
//   'recordar' { encargo, falta, dialogo }                   vuelve sin traer todo lo pedido
//   'recogido' { objeto, dialogo }                           se recoge un objeto
//   'puerta'   { escena, objeto }                            hay que ganar un minijuego para conseguir el objeto
//   'momento'  { momento, dialogo }                          se hizo de día o de noche
//   'nada'     { motivo?, objeto? }  motivo = 'ya-lo-llevas' | 'no-hace-falta' | 'no-cabe'
//   'mirar'    { dialogo }                                   solo se mira o se escucha
// `encargo` es la clave del encargo; `dialogo` es la lista de líneas tal cual está en los datos.
export function tocarZona(estado, claveZona) {
  const zona = zonasDe(estado.lugar, estado).find((z) => z.clave === claveZona);
  if (!zona) return { tipo: 'nada' };

  // 1-3. Un encargo de esta zona que se puede pedir, recordar o entregar.
  const encargo = encargoDeLaZona(estado, estado.lugar, claveZona);
  if (encargo) {
    const situacion = estadoDelEncargo(estado, encargo.clave);
    // Solo se entrega algo ya pedido: así un objeto que se lleva por otro encargo no salta el «pedir».
    if (situacion === 'pedido' && encargo.pide.every((o) => tiene(estado, o))) {
      estado.inventario = estado.inventario.filter((o) => !encargo.pide.includes(o));
      estado.encargos[encargo.clave] = 'cumplido';
      const premio = encargo.premio ?? null;
      if (premio && !tiene(estado, premio)) estado.inventario.push(premio);
      return {
        tipo: 'cumplido',
        encargo: encargo.clave,
        entregado: [...encargo.pide],
        premio,
        dialogo: encargo.dialogos.gracias,
        fin: todoCumplido(estado),
      };
    }
    if (situacion === 'sin-conocer') {
      estado.encargos[encargo.clave] = 'pedido';
      return { tipo: 'pedido', encargo: encargo.clave, dialogo: encargo.dialogos.pedir };
    }
    const falta = encargo.pide.filter((o) => !tiene(estado, o));
    return { tipo: 'recordar', encargo: encargo.clave, falta, dialogo: encargo.dialogos.recordar };
  }

  // 4-5. Una zona de la que se consigue un objeto: recogiéndolo (`da`) o ganando un minijuego (`juego`).
  const consigue = zona.da ?? zona.juego?.da;
  if (consigue) {
    if (!tiene(estado, consigue) && haceFalta(estado, consigue)) {
      if (estado.inventario.length >= CABEN) return { tipo: 'nada', motivo: 'no-cabe', objeto: consigue };
      if (zona.juego) return { tipo: 'puerta', escena: zona.juego.escena, objeto: consigue };
      estado.inventario.push(consigue);
      return { tipo: 'recogido', objeto: consigue, dialogo: zona.alRecoger ?? [] };
    }
    if (tiene(estado, consigue)) return { tipo: 'nada', motivo: 'ya-lo-llevas', objeto: consigue };
    // Todavía no hace falta: si la zona tiene algo que mirar, se mira (más abajo); si no, se avisa.
    if (!zona.mirar) return { tipo: 'nada', motivo: 'no-hace-falta', objeto: consigue };
  }

  // 5b. Una zona que cambia el momento: el sol trae la noche y la luna trae el día.
  if (zona.cambia && zona.cambia !== estado.momento) {
    estado.momento = zona.cambia;
    return { tipo: 'momento', momento: zona.cambia, dialogo: zona.alCambiar ?? [] };
  }

  // 6. Algo que decir: lo que cuenta un encargo ya cumplido (`despues`) o lo que se ve en la zona (`mirar`).
  const cumplido = ENCARGOS.find(
    (e) => e.lugar === estado.lugar && e.zona === claveZona && estadoDelEncargo(estado, e.clave) === 'cumplido',
  );
  if (cumplido?.dialogos.despues?.length) return { tipo: 'mirar', dialogo: cumplido.dialogos.despues };
  if (zona.mirar) return { tipo: 'mirar', dialogo: zona.mirar };

  // 7. Nada que hacer aquí.
  return { tipo: 'nada' };
}
