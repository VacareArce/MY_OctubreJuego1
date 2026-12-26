// Las reglas de los acertijos: qué se puede hacer en un capítulo y qué pasa al tocar cada cosa.
//
// Aquí no hay nada de Phaser ni se traduce nada. Todas las funciones reciben primero el capítulo
// (capitulos/capitulo-1.js) y nunca cambian lo que reciben: si algo cambia, devuelven un estado nuevo.
//
// El «estado» de un capítulo es un objeto así:
//   lugar:   clave del lugar donde se está
//   momento: 'dia' o 'noche' (se cambia con un interruptor, como la hamaca)
//   hechas:  lista de las acciones ya hechas, en el orden en que se hicieron
//   pistas:  { clave del acertijo: cuántas pistas se han pedido }. El que no está, ninguna. No cambian nada de lo que se puede
//            hacer: solo se guardan para volver a leerlas
//   entradaContada: true si ya se contó el comienzo del capítulo. Tampoco cambia nada de lo que se puede hacer
// Lo demás (qué metas están listas, qué se lleva, qué hay en el cuaderno, si se terminó) no se guarda: se calcula a
// partir de `hechas`.
//
// El objeto que se tiene seleccionado en la bandeja no es parte del estado: es solo de la pantalla. A las
// funciones que lo necesitan se les pasa aparte, en `usando` (su clave, o nada si no hay ninguno). Tampoco lo son la
// vista que esté abierta ni lo que enseñan las ruedas de un candado: a `resolver` se le pasa al probar.
import { contiene } from '../../comun/formas.js';

export const MOMENTOS = ['dia', 'noche'];
export const CABEN = 4; // cuántos objetos caben en la bandeja. El revisor comprueba que nunca se lleven más

export function crearPartida(cap) {
  return { lugar: cap.empieza, momento: 'dia', hechas: [], pistas: {}, entradaContada: false };
}

// --- Preguntas (no cambian nada) ---

export function lugarDe(cap, clave) {
  return cap.lugares.find((lugar) => lugar.clave === clave) ?? null;
}

export function objetoDe(cap, clave) {
  return cap.objetos?.find((objeto) => objeto.clave === clave) ?? null;
}

export function vistaDe(cap, clave) {
  return cap.vistas?.find((vista) => vista.clave === clave) ?? null;
}

// Todo lo que se puede tocar en un lugar, exista ahora o no: primero sus gatos, que se ven por delante, y
// después sus zonas y sus grupos «elegir una».
export function tocablesDe(lugar) {
  return [...(lugar.gatos ?? []), ...lugar.zonas];
}

// Cada acción del capítulo, con el objeto que da y la página que dibuja (si lo hace), y todas las condiciones que
// pide: las suyas y las de su zona o su grupo. Las de un objeto que se mira de cerca piden, además, llevarlo.
// [{ clave, da, dibuja, condiciones }, …]
function fichasDeAcciones(cap) {
  const ficha = ({ clave, da, dibuja, requiere }, laDeSuSitio) => ({ clave, da, dibuja, condiciones: [laDeSuSitio, requiere].filter(Boolean) });
  return [
    ...cap.lugares.flatMap(tocablesDe).flatMap((zona) => (zona.elegir ? [zona.alAcertar] : (zona.acciones ?? [])).map((accion) => ficha(accion, zona.requiere))),
    ...(cap.objetos ?? []).flatMap((objeto) => (objeto.acciones ?? []).map((accion) => ficha(accion, { tiene: objeto.clave }))),
  ];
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

// Lo que se consiguió con las acciones ya hechas, en ese orden y sin repetir: los objetos, si `campo` es 'da', o las
// páginas, si es 'dibuja'.
function conseguido(cap, estado, campo) {
  const fichas = fichasDeAcciones(cap);
  return [...new Set(estado.hechas.map((hecha) => fichas.find((accion) => accion.clave === hecha)?.[campo]).filter(Boolean))];
}

// Las claves de los objetos que se llevan ahora, en el orden en que se recogieron. Un objeto se lleva desde que
// se hace la acción que lo da y mientras quede sin hacer alguna que lo pida: cuando ya no sirve, sale solo. El que
// lleva `seQueda` no sale nunca.
export function llevados(cap, estado) {
  const falta = (accion) => !estado.hechas.includes(accion);
  return conseguido(cap, estado, 'da').filter((objeto) => objetoDe(cap, objeto)?.seQueda || accionesDeObjeto(cap, objeto).piden.some(falta));
}

// Las páginas del cuaderno que ya están dibujadas, como están en los datos y en el orden en que se dibujaron.
export function paginas(cap, estado) {
  return conseguido(cap, estado, 'dibuja').map((clave) => cap.cuaderno.find((pagina) => pagina.clave === clave));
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

// ¿Hay que contar ahora el comienzo del capítulo (su `entrada`)? Se cuenta una vez por partida, en el lugar donde empieza. Si ya
// hay algo hecho, no: es una partida guardada antes de que el capítulo tuviera comienzo.
export function faltaLaEntrada(cap, estado) {
  return Boolean(cap.entrada) && !estado.entradaContada && estado.hechas.length === 0 && estado.lugar === cap.empieza;
}

// Los acertijos de los que se puede pedir una pista ahora, como están en los datos y en su orden: los que ya se ofrecen (se
// cumple su `requiere`) y siguen sin resolver.
export function acertijosAbiertos(cap, estado) {
  return cap.acertijos.filter(({ requiere, seResuelveCon }) => seCumple(cap, estado, requiere) && !estado.hechas.includes(seResuelveCon));
}

// Las pistas que ya se pidieron de un acertijo (`clave`), como están en los datos y en el orden en que se dieron.
export function pistasPedidas(cap, estado, clave) {
  const acertijo = cap.acertijos.find((uno) => uno.clave === clave);
  return acertijo?.pistas.slice(0, estado.pistas[clave] ?? 0) ?? [];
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

// Deja apuntado que el comienzo ya se contó.
export function apuntarEntrada(cap, estado) {
  return { ...estado, entradaContada: true };
}

// Va al lugar y a la hora donde ocurre el paso número `cual` del final (el primero es el 0), aunque no haya salida hacia allí. Si
// ya se está, el estado queda igual.
export function irAlPaso(cap, estado, cual) {
  const { lugar, momento } = cap.final[cual];
  return lugar === estado.lugar && momento === estado.momento ? estado : { ...estado, lugar, momento };
}

// Lo que se dice de una lista de líneas: las que se cumplen ahora, sin traducir.
const seDice = (cap, estado, lineas, usando) => lineas.filter((linea) => seCumple(cap, estado, linea.requiere, usando));

// Deja hecha una acción: el estado nuevo y lo que se cuenta.
const hacer = (cap, estado, tipo, { clave: accion, dice }, usando) => ({
  estado: { ...estado, hechas: [...estado.hechas, accion] },
  resultado: { tipo, accion, dice: seDice(cap, estado, dice, usando) },
});

// Toca una zona del lugar donde se está, con un objeto seleccionado (`usando`) o sin ninguno. Devuelve
// { estado, resultado }; el resultado dice qué pasó:
//   { tipo: 'acierto', accion, dice }  se eligió la buena: la acción queda hecha
//   { tipo: 'error', dice }            se eligió otra: no cambia nada
//   { tipo: 'accion', accion, dice }   se hizo una acción de la zona, como recoger algo: queda hecha
//   { tipo: 'momento', momento, dice } era un interruptor: se hace de noche o de día (`momento` es el nuevo)
//   { tipo: 'candado', accion, candado } hay que abrir ese candado (es el de los datos): no cambia nada hasta acertar
//                                      con `resolver`
//   { tipo: 'mirar', dice }            solo se mira, o es un grupo del que todavía no se puede elegir (dice su `todaviaNo`)
//   { tipo: 'vista' }                  solo se mira, de cerca y sin decir nada
//   { tipo: 'no-sirve', dice }         el objeto seleccionado no hace nada ahí: no cambia nada
//   { tipo: 'nada' }                   no hay nada que hacer ahí
// Si la zona tiene una `vista`, los tres tipos que la abren ('accion', 'mirar' y 'vista') la traen: { …, vista: su clave }.
// Con un objeto seleccionado también se puede tocar donde no hay ninguna zona (con `clave` vacía): no sirve.
// `dice` es la lista de líneas como están en los datos, sin traducir. Si alguna lleva `requiere`, solo sale
// cuando se cumple con el estado de ANTES del toque: al acostarse de día se dice lo que es de día, y lo que se
// dice al acertar todavía no cuenta esa acción como hecha.
export function tocar(cap, estado, clave, usando = null) {
  // Solo se usa lo que se lleva, y no lo que se mira de cerca: con uno de esos es un toque normal, como sin nada en la mano.
  const objeto = llevados(cap, estado).includes(usando) && !objetoDe(cap, usando).vista ? usando : null;
  const queSeDice = (lineas) => seDice(cap, estado, lineas, objeto);
  const sinNada = () => ({ estado, resultado: objeto ? { tipo: 'no-sirve', dice: queSeDice(objetoDe(cap, objeto).siNoSirve) } : { tipo: 'nada' } });

  const zona = zonasDe(cap, estado, objeto).find((z) => z.clave === clave);
  if (!zona) return sinNada();

  const { grupo, interruptor, acciones = [] } = zona;
  if (grupo && !estado.hechas.includes(grupo.alAcertar.clave)) {
    // Si todavía no se puede elegir, da igual cuál se toque: ni la buena acierta ni las demás son un error.
    if (!seCumple(cap, estado, grupo.alAcertar.requiere, objeto)) return { estado, resultado: { tipo: 'mirar', dice: queSeDice(grupo.todaviaNo) } };
    return zona.buena ? hacer(cap, estado, 'acierto', grupo.alAcertar, objeto) : { estado, resultado: { tipo: 'error', dice: queSeDice(zona.responde) } };
  }

  // Con un objeto seleccionado, si la zona entera no es para usarlo, de sus acciones solo valen las que lo piden.
  const { requiere, mirar } = grupo ?? zona;
  const todoVale = !objeto || requiere?.usando === objeto;
  const accion = acciones.find((una) => !estado.hechas.includes(una.clave) && (todoVale || una.requiere?.usando === objeto) && seCumple(cap, estado, una.requiere, objeto));
  if (accion?.candado) return { estado, resultado: { tipo: 'candado', accion: accion.clave, candado: accion.candado } };
  const deCerca = zona.vista && { vista: zona.vista };
  if (accion) {
    const { estado: nuevo, resultado } = hacer(cap, estado, 'accion', accion, objeto);
    return { estado: nuevo, resultado: { ...resultado, ...deCerca } };
  }

  // Un interruptor no deja nada en `hechas`: se puede tocar las veces que se quiera.
  if (interruptor) {
    const momento = MOMENTOS.find((otro) => otro !== estado.momento);
    return { estado: { ...estado, momento }, resultado: { tipo: 'momento', momento, dice: queSeDice(interruptor.dice) } };
  }

  if (!todoVale || (!mirar && !deCerca)) return sinNada();
  return { estado, resultado: { ...(mirar ? { tipo: 'mirar', dice: queSeDice(mirar) } : { tipo: 'vista' }), ...deCerca } };
}

// Abre de cerca un objeto que se lleva (`clave`): uno de los que tienen `vista`, que no se seleccionan. Devuelve
// { estado, resultado }, como tocar():
//   { tipo: 'accion', accion, dice, vista }  al abrirlo se hizo una de sus acciones: queda hecha
//   { tipo: 'vista', vista }                 solo se mira, sin decir nada
//   { tipo: 'nada' }                         no se lleva, o no es de los que se abren
export function abrirObjeto(cap, estado, clave) {
  const { vista, acciones = [] } = objetoDe(cap, clave) ?? {};
  if (!vista || !llevados(cap, estado).includes(clave)) return { estado, resultado: { tipo: 'nada' } };
  const accion = acciones.find((una) => !estado.hechas.includes(una.clave) && seCumple(cap, estado, una.requiere));
  if (!accion) return { estado, resultado: { tipo: 'vista', vista } };
  const { estado: nuevo, resultado } = hacer(cap, estado, 'accion', accion);
  return { estado: nuevo, resultado: { ...resultado, vista } };
}

// Prueba a abrir el candado de una acción (`clave`) con lo que enseñan sus ruedas: `respuesta` es la lista de sus
// dibujos, de izquierda a derecha (si no es una lista, no abre). Devuelve { estado, resultado }, como tocar():
//   { tipo: 'acierto', accion, dice }  se abrió: la acción queda hecha
//   { tipo: 'error', dice }            no era: no cambia nada
//   { tipo: 'nada' }                   aquí y ahora no hay un candado de esa acción, o ya está abierto
export function resolver(cap, estado, clave, respuesta) {
  const accion = zonasDe(cap, estado).flatMap((zona) => zona.acciones ?? []).find((una) => una.clave === clave);
  if (!accion?.candado || estado.hechas.includes(clave) || !seCumple(cap, estado, accion.requiere)) return { estado, resultado: { tipo: 'nada' } };
  const { solucion, siFalla } = accion.candado;
  const abre = respuesta?.length === solucion.length && solucion.every((dibujo, rueda) => dibujo === respuesta[rueda]);
  return abre ? hacer(cap, estado, 'acierto', accion) : { estado, resultado: { tipo: 'error', dice: seDice(cap, estado, siFalla) } };
}

// Pide la pista siguiente de un acertijo (`clave`). Devuelve { estado, resultado }, como tocar():
//   { tipo: 'pista', dice, cual, cuantas }  la que toca, en `dice`; es la número `cual` (desde 1) de las `cuantas` que tiene. En
//                                           el estado queda apuntada una más
//   { tipo: 'nada' }                        ese acertijo no existe, ahora no está abierto o ya se pidieron todas: no cambia nada
export function pedirPista(cap, estado, clave) {
  const acertijo = acertijosAbiertos(cap, estado).find((uno) => uno.clave === clave);
  const pedidas = pistasPedidas(cap, estado, clave).length;
  if (!acertijo || pedidas === acertijo.pistas.length) return { estado, resultado: { tipo: 'nada' } };
  return {
    estado: { ...estado, pistas: { ...estado.pistas, [clave]: pedidas + 1 } },
    resultado: { tipo: 'pista', dice: [acertijo.pistas[pedidas]], cual: pedidas + 1, cuantas: acertijo.pistas.length },
  };
}
