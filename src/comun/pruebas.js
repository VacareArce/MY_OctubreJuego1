// Ayudante de pruebas: atajos para probar el juego desde la consola del navegador (window.pruebas).
// Solo existe al trabajar en local (npm run dev) o con ?debug; en el juego publicado no aparece.
//
// Ejemplo, en la consola:
//   await pruebas.nivel(4)        abre el nivel 4 de los gatos y espera a que empiece
//   pruebas.acercar(390, 430, 3)  amplía 3 veces alrededor de ese punto del juego
//   pruebas.ofrecer()             la protagonista ofrece la vida ahora mismo
//   await pruebas.esperar(900)    deja pasar 900 milisegundos
//   pruebas.congelar()            detiene todo para mirarlo con calma (pruebas.seguir() lo reanuda)
//   pruebas.sonido()              qué música suena y por dónde va, y qué está encendido
//   pruebas.reiniciarCapitulo()   abre los acertijos con la partida del capítulo recién empezada
//   pruebas.acertijos()           en qué modo está la pantalla de los acertijos y cómo va la partida
//   pruebas.momento('noche')      hace de noche en los acertijos sin ir a la hamaca ('dia' para volver)
//   pruebas.lugar('cubierta')     lleva a un lugar de los acertijos sin recorrer los demás
//   pruebas.objeto('espejo')      da un objeto de los acertijos sin ir a buscarlo
//   pruebas.accion('mirar-banderines')  deja hecha una acción de los acertijos, sin hacerla
//   pruebas.casiTerminado('vela') deja hecho todo menos lo de esa meta, donde se hace: falta un toque para el final del capítulo
import { ANCHO, ALTO, NITIDEZ } from './config.js';
import { estadoDelSonido } from './sonido.js';
import { CAPITULO_1 } from '../juegos/acertijos/capitulos/capitulo-1.js';
import { accionesDe, accionesDeObjeto, crearPartida, llevados, lugarDe, metas, MOMENTOS, paginas, tocablesDe } from '../juegos/acertijos/reglas.js';
import { cargar, guardar } from '../juegos/acertijos/guardado.js';

const NIVEL_DE_GATOS = 'NivelAtrapaGatos';
const LLAVE_RONDA = 'atrapa.ronda'; // la misma que usa NivelAtrapaGatos.js

const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

export function instalarPruebas(juego) {
  // La escena que se está viendo: la última encendida, aunque esté congelada.
  const escena = () =>
    juego.scene
      .getScenes(false)
      .filter((e) => e.scene.isActive() || e.scene.isPaused())
      .at(-1);
  const gatos = () => juego.scene.getScene(NIVEL_DE_GATOS);

  window.pruebas = {
    esperar,

    // Abre cualquier escena por su clave: 'Jardin', 'NivelPesca', 'Menu'…
    abrir(clave) {
      escena().scene.start(clave);
    },

    // Abre un nivel (1 a 5) de «¿Dónde están los gatos?» y espera a que empiece.
    // Deja puesto «sin perder», para que la partida no se acabe mientras se mira.
    async nivel(numero) {
      // Si el juego aún está cargando las imágenes (escena «Arranque»), se espera a que termine.
      for (let intento = 0; intento < 80 && (!escena() || escena().scene.key === 'Arranque'); intento++) await esperar(100);
      this.seguir();
      juego.registry.set(LLAVE_RONDA, numero - 1);
      gatos().jugando = false; // para notar cuándo empieza de verdad, aunque ya estuviera en ese nivel
      escena().scene.start(NIVEL_DE_GATOS);
      for (let intento = 0; intento < 80 && !(gatos().jugando && gatos().numeroRonda === numero - 1); intento++) {
        await esperar(100);
        if (gatos().numeroRonda === numero - 1) gatos().saltarAnuncio?.(); // pulsa «Empezar» por nosotros
      }
      this.sinPerder();
      return this.estado();
    },

    // Los fallos dejan de quitar vidas, hasta que el nivel se cierre o se vuelva a abrir.
    sinPerder() {
      const nivel = gatos();
      nivel.fallar = () => {};
      nivel.events.once('shutdown', () => delete nivel.fallar); // vuelve la regla de verdad
    },

    // La protagonista ofrece la vida ahora, sin esperar a que queden pocas.
    // Devuelve false si el nivel no tiene brazo o si ya estaba en medio de una oferta.
    ofrecer() {
      const { vida } = gatos();
      if (!vida || vida.ocupada) return false;
      vida.ofrecer();
      return true;
    },

    // Lleva la mano a una pose de esqueletos.js ('reposo', 'ofrecer', 'boca'…).
    pose(nombre) {
      return gatos().brazo.irA(nombre);
    },

    // Detiene la escena tal como está (relojes, animaciones y brazo) y la reanuda.
    congelar() {
      escena().scene.pause();
    },
    seguir() {
      juego.scene
        .getScenes(false)
        .filter((e) => e.scene.isPaused())
        .forEach((e) => e.scene.resume());
    },

    // Amplía la vista alrededor de un punto, en píxeles del juego (540 x 675).
    acercar(x, y, veces = 3) {
      escena()
        .cameras.main.setZoom(NITIDEZ * veces)
        .setScroll(x - ANCHO / (2 * veces), y - ALTO / (2 * veces));
    },
    alejar() {
      escena().cameras.main.setZoom(NITIDEZ).setScroll(0, 0);
    },

    // Un resumen de cómo está el sonido, para comprobarlo sin oírlo: qué está encendido, qué pieza
    // suena y por qué segundo va (si al cambiar de dibujo sigue creciendo, la música no volvió a empezar).
    sonido() {
      return estadoDelSonido();
    },

    // Borra lo hecho en el capítulo de los acertijos y lo abre desde el principio, con su comienzo.
    reiniciarCapitulo() {
      guardar(CAPITULO_1, crearPartida(CAPITULO_1));
      escena().scene.start('Acertijos');
    },

    // Hace de día o de noche en los acertijos, sin ir a la hamaca, y los abre donde iban.
    // Devuelve false si el momento no es 'dia' ni 'noche'.
    momento(cual) {
      if (!MOMENTOS.includes(cual)) return false;
      guardar(CAPITULO_1, { ...cargar(CAPITULO_1), momento: cual });
      escena().scene.start('Acertijos');
      return true;
    },

    // Lleva a un lugar de los acertijos ('muelle', 'cubierta', 'camarote') sin cruzar las salidas.
    // Devuelve false si ese lugar no existe.
    lugar(cual) {
      if (!lugarDe(CAPITULO_1, cual)) return false;
      guardar(CAPITULO_1, { ...cargar(CAPITULO_1), lugar: cual });
      escena().scene.start('Acertijos');
      return true;
    },

    // Da un objeto de los acertijos: deja hecha la acción con la que se consigue y los abre donde iban.
    // Devuelve lo que se lleva después (si el objeto ya no hace falta para nada, no aparece).
    objeto(cual) {
      const [accion] = accionesDeObjeto(CAPITULO_1, cual).dan;
      if (!this.accion(accion)) return false; // ese objeto no existe
      return llevados(CAPITULO_1, cargar(CAPITULO_1));
    },

    // Deja hecha una acción de los acertijos (por su clave en los datos) y los abre donde iban: 'mirar-banderines'
    // dibuja su página en el cuaderno, 'abrir-baul' abre el baúl, 'ver-tinta' es haber visto el mapa de noche… Devuelve
    // false si esa acción no existe.
    accion(cual) {
      if (!accionesDe(CAPITULO_1).includes(cual)) return false;
      const partida = cargar(CAPITULO_1);
      if (!partida.hechas.includes(cual)) guardar(CAPITULO_1, { ...partida, hechas: [...partida.hechas, cual] });
      escena().scene.start('Acertijos');
      return true;
    },

    // Deja hecho todo el capítulo de los acertijos menos lo que cumple una meta (su clave: 'amarra', 'vela' o 'rumbo'), en el
    // lugar y a la hora en que se hace. Con eso falta un toque para ver el final (para la vela, dos: antes, el espejo).
    // Devuelve false si esa meta no existe.
    casiTerminado(cual) {
      const meta = CAPITULO_1.metas.find(({ clave }) => clave === cual);
      if (!meta) return false;
      const suGrupo = (lugar) => tocablesDe(lugar).find((zona) => zona.alAcertar?.clave === meta.listaCon);
      const lugar = CAPITULO_1.lugares.find(suGrupo);
      const hechas = accionesDe(CAPITULO_1).filter((accion) => accion !== meta.listaCon);
      guardar(CAPITULO_1, { ...crearPartida(CAPITULO_1), lugar: lugar.clave, momento: suGrupo(lugar).requiere?.momento ?? 'dia', hechas });
      escena().scene.start('Acertijos');
      return true;
    },

    // Un resumen de la partida de los acertijos: el modo de la pantalla ('pistas', con su hoja abierta), el estado (con
    // cuántas `pistas` se han pedido de cada acertijo), qué paso del final toca contar (el primero es el 0; null si ya se
    // contó), qué se lleva, qué objeto está seleccionado, qué páginas tiene el cuaderno, qué metas están listas y, con un
    // candado abierto, qué enseñan sus ruedas. Solo sirve con los acertijos abiertos.
    acertijos() {
      const { modo, estado, bandeja, vista, pasoDelFinal } = juego.scene.getScene('Acertijos');
      return {
        modo,
        pasoDelFinal,
        ...estado,
        lleva: llevados(CAPITULO_1, estado),
        usando: bandeja.elegido,
        cuaderno: paginas(CAPITULO_1, estado).map((pagina) => pagina.clave),
        metasListas: metas(CAPITULO_1, estado).filter((meta) => meta.lista).map((meta) => meta.clave),
        ruedas: vista?.respuesta ?? null,
      };
    },

    // Un resumen de cómo está el nivel de los gatos, para comprobar sin mirar.
    estado() {
      const nivel = gatos();
      const redondo = (punto) => punto && { x: Math.round(punto.x), y: Math.round(punto.y) };
      return {
        escena: escena().scene.key,
        nivel: nivel.numeroRonda + 1,
        dibujo: nivel.dia,
        jugando: nivel.jugando,
        vidas: nivel.vidas,
        ofreciendo: Boolean(nivel.vida?.ocupada),
        codo: redondo(nivel.brazo?.codo),
        mano: redondo(nivel.brazo?.punta),
      };
    },
  };
}
