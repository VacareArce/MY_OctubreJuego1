// Reglas de la aventura: qué pasa al tocar cada zona. Aquí no hay nada de Phaser ni se traduce
// nada: solo datos y funciones que cambian el estado; la escena se encarga de dibujar y de traducir.
//
// El «estado» de la aventura es un objeto así:
//   version:    1 (por si algún día cambia la forma de guardarlo)
//   lugar:      clave del lugar donde está la protagonista
//   inventario: lista de objetos que lleva (claves de objetos.js)
//   encargos:   { clave del encargo: 'pedido' | 'cumplido' }; si no aparece, todavía no lo conoce
//   visitados:  lugares donde ya estuvo, en orden
import { LUGAR, LUGAR_INICIAL } from './lugares.js';
import { ENCARGOS, ENCARGO } from './encargos.js';

export function crearAventura() {
  return { version: 1, lugar: LUGAR_INICIAL, inventario: [], encargos: {}, visitados: [LUGAR_INICIAL] };
}

// --- Preguntas sobre el estado (no cambian nada) ---

// ¿Se cumple la condición? Vale {} o nada: entonces siempre se cumple.
// Campos: cumplidos, pedidos, tiene (todos tienen que cumplirse). `momento` está reservado y se ignora.
export function seCumple(estado, requiere) {
  if (!requiere) return true;
  const { cumplidos = [], pedidos = [], tiene: llevados = [] } = requiere;
  return (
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

// Primera zona del lugar cuyo contorno contiene el punto (x, y), o null.
// `lugar` puede ser el objeto del lugar o su clave.
export function zonaEn(lugar, x, y) {
  const sitio = typeof lugar === 'string' ? LUGAR[lugar] : lugar;
  return sitio?.zonas.find((zona) => contiene(zona.forma, x, y)) ?? null;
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
  for (const zona of lugar?.zonas ?? []) {
    const encargo = encargoDeLaZona(estado, lugar.clave, zona.clave);
    if (encargo) {
      if (estadoDelEncargo(estado, encargo.clave) === 'sin-conocer') {
        lista.push({ zona: zona.clave, tipo: 'pedir' });
      } else if (encargo.pide.every((o) => tiene(estado, o))) {
        lista.push({ zona: zona.clave, tipo: 'entregar' });
      }
    }
    if (zona.da && !tiene(estado, zona.da) && haceFalta(estado, zona.da)) {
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

// Toca una zona del lugar actual y cuenta qué pasó. Devuelve siempre un objeto con `tipo`:
//   'cumplido' { encargo, entregado, premio, dialogo, fin }  se entregó lo pedido
//   'pedido'   { encargo, dialogo }                          el gato pide algo por primera vez
//   'recordar' { encargo, falta, dialogo }                   vuelve sin traer todo lo pedido
//   'recogido' { objeto, dialogo }                           se recoge un objeto
//   'nada'     { motivo?, objeto? }  motivo = 'ya-lo-llevas' | 'no-hace-falta' (zonas con `da`)
//   'mirar'    { dialogo }                                   solo se mira o se escucha
// `encargo` es la clave del encargo; `dialogo` es la lista de líneas tal cual está en los datos.
export function tocarZona(estado, claveZona) {
  const zona = LUGAR[estado.lugar]?.zonas.find((z) => z.clave === claveZona);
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

  // 4-5. Una zona de la que se recoge un objeto.
  if (zona.da) {
    if (!tiene(estado, zona.da) && haceFalta(estado, zona.da)) {
      estado.inventario.push(zona.da);
      return { tipo: 'recogido', objeto: zona.da, dialogo: zona.alRecoger ?? [] };
    }
    if (tiene(estado, zona.da)) return { tipo: 'nada', motivo: 'ya-lo-llevas', objeto: zona.da };
    // Todavía no hace falta: si la zona tiene algo que mirar, se mira (más abajo); si no, se avisa.
    if (!zona.mirar) return { tipo: 'nada', motivo: 'no-hace-falta', objeto: zona.da };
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
