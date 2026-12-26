// Las reglas de los acertijos: qué se puede hacer en un capítulo y qué pasa al tocar cada cosa.
//
// Aquí no hay nada de Phaser ni se traduce nada. Todas las funciones reciben primero el capítulo
// (capitulos/capitulo-1.js) y nunca cambian lo que reciben: si algo cambia, devuelven un estado nuevo.
//
// El «estado» de un capítulo es un objeto así:
//   lugar:   clave del lugar donde se está
//   momento: 'dia' o 'noche' (en la etapa 1 siempre es de día)
//   hechas:  lista de las acciones ya hechas, en el orden en que se hicieron
//   pistas:  { clave del acertijo: cuántas pistas se han pedido } (vacío hasta la etapa 7)
// Lo demás (qué metas están listas, si se terminó) no se guarda: se calcula a partir de `hechas`.
import { contiene } from '../../comun/formas.js';

export const MOMENTOS = ['dia', 'noche'];

export function crearPartida(cap) {
  return { lugar: cap.empieza, momento: 'dia', hechas: [], pistas: {} };
}

// --- Preguntas (no cambian nada) ---

export function lugarDe(cap, clave) {
  return cap.lugares.find((lugar) => lugar.clave === clave) ?? null;
}

// Las claves de todas las acciones que se pueden hacer en el capítulo.
export function accionesDe(cap) {
  return cap.lugares.flatMap((lugar) => lugar.zonas.filter((zona) => zona.elegir).map((grupo) => grupo.alAcertar.clave));
}

// ¿Se cumple la condición? Sin condición, siempre. Los campos están explicados en capitulos/capitulo-1.js.
export function seCumple(cap, estado, requiere) {
  if (!requiere) return true;
  const { lugar, momento, hecho = [], sinHacer = [] } = requiere;
  return (
    (!lugar || lugar === estado.lugar) &&
    (!momento || momento === estado.momento) &&
    hecho.every((accion) => estado.hechas.includes(accion)) &&
    !sinHacer.some((accion) => estado.hechas.includes(accion))
  );
}

// Las metas del capítulo, en orden, y si cada una ya está lista: [{ clave, icono, lista }, …].
export function metas(cap, estado) {
  return cap.metas.map(({ clave, icono, listaCon }) => ({ clave, icono, lista: estado.hechas.includes(listaCon) }));
}

export function terminado(cap, estado) {
  return metas(cap, estado).every((meta) => meta.lista);
}

// Todo lo que se puede tocar ahora en el lugar donde se está. De un grupo «elegir una» sale cada una de
// sus opciones, con el `grupo` al que pertenece.
export function zonasDe(cap, estado) {
  return lugarDe(cap, estado.lugar)
    .zonas.filter((zona) => seCumple(cap, estado, zona.requiere))
    .flatMap((zona) => (zona.elegir ? zona.opciones.map((opcion) => ({ ...opcion, grupo: zona })) : [zona]));
}

// La zona que hay en el punto (x, y) del dibujo, o null.
export function zonaEn(cap, estado, x, y) {
  return zonasDe(cap, estado).find((zona) => contiene(zona.forma, x, y)) ?? null;
}

// --- Acciones (devuelven un estado nuevo) ---

// Va a otro lugar por una de las salidas de donde se está. Si no hay salida hacia allí, el estado queda igual.
export function irA(cap, estado, destino) {
  const hay = lugarDe(cap, estado.lugar).salidas.some((salida) => salida.hacia === destino);
  return hay ? { ...estado, lugar: destino } : estado;
}

// Toca una zona del lugar donde se está. Devuelve { estado, resultado }; el resultado dice qué pasó:
//   { tipo: 'acierto', accion, dice }  se eligió la buena: la acción queda hecha
//   { tipo: 'error', dice }            se eligió otra: no cambia nada
//   { tipo: 'mirar', dice }            solo se mira
//   { tipo: 'nada' }                   no hay nada que hacer ahí
// `dice` es la lista de líneas tal como está en los datos, sin traducir.
export function tocar(cap, estado, clave) {
  const zona = zonasDe(cap, estado).find((z) => z.clave === clave);
  if (!zona) return { estado, resultado: { tipo: 'nada' } };

  const { grupo } = zona;
  if (grupo && !estado.hechas.includes(grupo.alAcertar.clave)) {
    if (!zona.buena) return { estado, resultado: { tipo: 'error', dice: zona.responde } };
    const { clave: accion, dice } = grupo.alAcertar;
    return { estado: { ...estado, hechas: [...estado.hechas, accion] }, resultado: { tipo: 'acierto', accion, dice } };
  }

  const mirar = (grupo ?? zona).mirar;
  return { estado, resultado: mirar ? { tipo: 'mirar', dice: mirar } : { tipo: 'nada' } };
}
