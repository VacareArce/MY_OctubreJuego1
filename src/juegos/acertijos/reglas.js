// Las reglas de los acertijos: qué se puede hacer en un capítulo y qué pasa al tocar cada cosa.
//
// Aquí no hay nada de Phaser ni se traduce nada. Todas las funciones reciben primero el capítulo
// (capitulos/capitulo-1.js) y nunca cambian lo que reciben: si algo cambia, devuelven un estado nuevo.
//
// El «estado» de un capítulo es un objeto así:
//   lugar:   clave del lugar donde se está
//   momento: 'dia' o 'noche' (se cambia con un interruptor, como la hamaca)
//   hechas:  lista de las acciones ya hechas, en el orden en que se hicieron
//   pistas:  { clave del acertijo: cuántas pistas se han pedido } (vacío hasta la etapa 7)
// Lo demás (qué metas están listas, qué se lleva, si se terminó) no se guarda: se calcula a partir de `hechas`.
//
// El objeto que se tiene seleccionado en la bandeja no es parte del estado: es solo de la pantalla. A las
// funciones que lo necesitan se les pasa aparte, en `usando` (su clave, o nada si no hay ninguno).
import { contiene } from '../../comun/formas.js';

export const MOMENTOS = ['dia', 'noche'];
export const CABEN = 4; // cuántos objetos caben en la bandeja. El revisor comprueba que nunca se lleven más

export function crearPartida(cap) {
  return { lugar: cap.empieza, momento: 'dia', hechas: [], pistas: {} };
}

// --- Preguntas (no cambian nada) ---

export function lugarDe(cap, clave) {
  return cap.lugares.find((lugar) => lugar.clave === clave) ?? null;
}

export function objetoDe(cap, clave) {
  return cap.objetos?.find((objeto) => objeto.clave === clave) ?? null;
}

// Todo lo que se puede tocar en un lugar, exista ahora o no: primero sus gatos, que se ven por delante, y
// después sus zonas y sus grupos «elegir una».
export function tocablesDe(lugar) {
  return [...(lugar.gatos ?? []), ...lugar.zonas];
}

// Cada acción del capítulo, con el objeto que da (si da alguno) y todas las condiciones que pide: las suyas y
// las de su zona o su grupo. [{ clave, da, condiciones }, …]
function fichasDeAcciones(cap) {
  return cap.lugares.flatMap(tocablesDe).flatMap((zona) => {
    const acciones = zona.elegir ? [zona.alAcertar] : (zona.acciones ?? []);
    return acciones.map(({ clave, da, requiere }) => ({ clave, da, condiciones: [zona.requiere, requiere].filter(Boolean) }));
  });
}

// Las claves de todas las acciones que se pueden hacer en el capítulo.
export function accionesDe(cap) {
  return fichasDeAcciones(cap).map((accion) => accion.clave);
}

// Las acciones que tienen que ver con un objeto: las que lo `dan` y las que lo `piden` (con `tiene` o con `usando`).
export function accionesDeObjeto(cap, objeto) {
  const fichas = fichasDeAcciones(cap);
  const loPide = ({ tiene, usando }) => tiene === objeto || usando === objeto;
  return {
    dan: fichas.filter((accion) => accion.da === objeto).map((accion) => accion.clave),
    piden: fichas.filter((accion) => accion.condiciones.some(loPide)).map((accion) => accion.clave),
  };
}

// Las claves de los objetos que se llevan ahora, en el orden en que se recogieron. Un objeto se lleva desde que
// se hace la acción que lo da y mientras quede sin hacer alguna que lo pida: cuando ya no sirve, sale solo.
export function llevados(cap, estado) {
  const fichas = fichasDeAcciones(cap);
  const dados = estado.hechas.map((hecha) => fichas.find((accion) => accion.clave === hecha)?.da).filter(Boolean);
  return [...new Set(dados)].filter((objeto) => accionesDeObjeto(cap, objeto).piden.some((accion) => !estado.hechas.includes(accion)));
}

// ¿Se cumple la condición? Sin condición, siempre. Los campos están explicados en capitulos/capitulo-1.js.
export function seCumple(cap, estado, requiere, usando = null) {
  if (!requiere) return true;
  const { lugar, momento, tiene, hecho = [], sinHacer = [] } = requiere;
  return (
    (!lugar || lugar === estado.lugar) &&
    (!momento || momento === estado.momento) &&
    (!tiene || llevados(cap, estado).includes(tiene)) &&
    (!requiere.usando || requiere.usando === usando) &&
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

// ¿Esta zona hace algo con el objeto que se tiene seleccionado? Lo dice su `requiere` o el de alguna de sus acciones.
const usaObjeto = (zona, usando) => [zona, ...(zona.acciones ?? [])].some(({ requiere }) => requiere?.usando === usando);

// Todo lo que se puede tocar ahora en el lugar donde se está. De un grupo «elegir una» sale cada una de
// sus opciones, con el `grupo` al que pertenece.
// Con un objeto seleccionado solo existe lo que lo usa: un toque es siempre o usarlo o que ahí no sirva.
export function zonasDe(cap, estado, usando = null) {
  return tocablesDe(lugarDe(cap, estado.lugar))
    .filter((zona) => seCumple(cap, estado, zona.requiere, usando) && (!usando || usaObjeto(zona, usando)))
    .flatMap((zona) => (zona.elegir ? zona.opciones.map((opcion) => ({ ...opcion, grupo: zona })) : [zona]));
}

// La zona que hay en el punto (x, y) del dibujo, o null.
export function zonaEn(cap, estado, x, y, usando = null) {
  return zonasDe(cap, estado, usando).find((zona) => contiene(zona.forma, x, y)) ?? null;
}

// --- Acciones (devuelven un estado nuevo) ---

// Va a otro lugar por una de las salidas de donde se está. Si no hay salida hacia allí, el estado queda igual.
export function irA(cap, estado, destino) {
  const hay = lugarDe(cap, estado.lugar).salidas.some((salida) => salida.hacia === destino);
  return hay ? { ...estado, lugar: destino } : estado;
}

// Toca una zona del lugar donde se está, con un objeto seleccionado (`usando`) o sin ninguno. Devuelve
// { estado, resultado }; el resultado dice qué pasó:
//   { tipo: 'acierto', accion, dice }  se eligió la buena: la acción queda hecha
//   { tipo: 'error', dice }            se eligió otra: no cambia nada
//   { tipo: 'accion', accion, dice }   se hizo una acción de la zona, como recoger algo: queda hecha
//   { tipo: 'momento', momento, dice } era un interruptor: se hace de noche o de día (`momento` es el nuevo)
//   { tipo: 'mirar', dice }            solo se mira
//   { tipo: 'no-sirve', dice }         el objeto seleccionado no hace nada ahí: no cambia nada
//   { tipo: 'nada' }                   no hay nada que hacer ahí
// Con un objeto seleccionado también se puede tocar donde no hay ninguna zona (con `clave` vacía): no sirve.
// `dice` es la lista de líneas como están en los datos, sin traducir. Si alguna lleva `requiere`, solo sale
// cuando se cumple con el estado de ANTES del toque: al acostarse de día se dice lo que es de día, y lo que se
// dice al acertar todavía no cuenta esa acción como hecha.
export function tocar(cap, estado, clave, usando = null) {
  const objeto = llevados(cap, estado).includes(usando) ? usando : null; // solo se usa lo que se lleva
  const seDice = (lineas) => lineas.filter((linea) => seCumple(cap, estado, linea.requiere, objeto));
  const hacer = (tipo, { clave: accion, dice }) => ({
    estado: { ...estado, hechas: [...estado.hechas, accion] },
    resultado: { tipo, accion, dice: seDice(dice) },
  });
  const sinNada = () => ({ estado, resultado: objeto ? { tipo: 'no-sirve', dice: seDice(objetoDe(cap, objeto).siNoSirve) } : { tipo: 'nada' } });

  const zona = zonasDe(cap, estado, objeto).find((z) => z.clave === clave);
  if (!zona) return sinNada();

  const { grupo, interruptor, acciones = [] } = zona;
  if (grupo && !estado.hechas.includes(grupo.alAcertar.clave)) {
    return zona.buena ? hacer('acierto', grupo.alAcertar) : { estado, resultado: { tipo: 'error', dice: seDice(zona.responde) } };
  }

  // Con un objeto seleccionado, si la zona entera no es para usarlo, de sus acciones solo valen las que lo piden.
  const { requiere, mirar } = grupo ?? zona;
  const todoVale = !objeto || requiere?.usando === objeto;
  const accion = acciones.find((una) => !estado.hechas.includes(una.clave) && (todoVale || una.requiere?.usando === objeto) && seCumple(cap, estado, una.requiere, objeto));
  if (accion) return hacer('accion', accion);

  // Un interruptor no deja nada en `hechas`: se puede tocar las veces que se quiera.
  if (interruptor) {
    const momento = MOMENTOS.find((otro) => otro !== estado.momento);
    return { estado: { ...estado, momento }, resultado: { tipo: 'momento', momento, dice: seDice(interruptor.dice) } };
  }

  return mirar && todoVale ? { estado, resultado: { tipo: 'mirar', dice: seDice(mirar) } } : sinNada();
}
