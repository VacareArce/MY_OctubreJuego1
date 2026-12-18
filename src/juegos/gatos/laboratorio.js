// Laboratorio de animación: permite VER y MEDIR el movimiento del brazo.
//
// Se enciende desde el engranaje de la portada de «¿Dónde están los gatos?»
// (modo desarrollador) o con ?laboratorio en la dirección.
// Reproduce la opción de vida cuadro por cuadro, con tiempo simulado, y la
// convierte en cosas que se pueden mirar con calma:
//   laboratorio.grabar({ aceptar: true })   reproduce la secuencia y la graba
//   laboratorio.mostrar('tira')              tira de cuadros de la protagonista
//   laboratorio.mostrar('tira', 5, { desde: 1, hasta: 2 })   solo ese tramo (en segundos), en 5 columnas
//   laboratorio.mostrar('trazo')             camino de mano, codo y hombro (un punto por cuadro)
//   laboratorio.mostrar('curvas')            velocidad y ángulos en el tiempo
//   laboratorio.mostrar('poses')             cada pose quieta, con sus huesos (no hace falta grabar)
//   laboratorio.resumen()                    números de cada tramo
//   laboratorio.ocultar()                    quita lo que se esté mostrando
// Con ?laboratorio también aparece un panel para ajustar la animación en vivo.
import { ANCHO, ALTO, NITIDEZ } from '../../comun/config.js';
import { AJUSTES } from './Brazo.js';

const CUADRO = 1000 / 60; // milisegundos de un cuadro
const MAXIMO_DE_CUADROS = 720; // 12 segundos: tope por si algo no termina

export function instalarLaboratorio(escena) {
  const juego = escena.game;
  let grabacion = null;
  let lienzo = null;

  // ---------- Tiempo simulado ----------

  // Avanza el juego un cuadro exacto, sin depender del reloj real.
  let tiempo = juego.loop.time;
  function paso() {
    tiempo += CUADRO;
    juego.step(tiempo, CUADRO);
  }

  // Deja la pantalla sin gatos y con la oferta lista para dispararse.
  function reiniciar() {
    escena.saltarAnuncio?.(); // si aún está el cartel de «Empezar», se da por pulsado
    escena.ronda = { ...escena.ronda, asomado: 1e9, pausa: [1e9, 1e9] };
    escena.pendientes.forEach((reloj) => reloj.remove());
    escena.pendientes = [];
    escena.activos.forEach((activo) => {
      activo.reloj?.remove();
      // Se da por atendido y se paran sus animaciones: si no, el gato seguiría
      // «asomándose» después de borrado y daría error.
      activo.atendido = true;
      escena.tweens.killTweensOf(activo.sprite);
      activo.sprite.destroy();
    });
    escena.activos = [];
    escena.children.list.filter((objeto) => objeto.type === 'Container' && objeto.depth === 40).forEach((cartel) => cartel.destroy());
    escena.carteles.cerrar();
    escena.jugando = true;

    // La opción de vida vuelve a empezar, con el brazo quieto en reposo.
    const vida = escena.vida;
    vida.retirar();
    vida.ocupada = false;
    vida.proxima?.remove();
    vida.proxima = null;
    if (vida.objeto && !vida.brazo.datos.objeto.enMano) vida.objeto = null;
    if (!vida.objeto && vida.brazo.datos.objeto.enMano) vida.objeto = vida.crearObjeto();
    escena.boca?.parar();
  }

  // Para grabar: además deja asentar el brazo siempre desde el mismo punto,
  // así dos grabaciones seguidas dan exactamente los mismos números.
  function preparar() {
    reiniciar();
    escena.brazo.reloj = 0;
    for (let i = 0; i < 240; i++) paso();
    escena.brazo.reloj = 0;
  }

  // Para mirar: repite la secuencia en tiempo real (la usa el panel).
  function repetir(aceptar = false) {
    ocultar();
    reiniciar();
    escena.time.delayedCall(500, () => {
      perderUnaVida();
      if (!aceptar) return;
      // Acepta medio segundo después de que se pueda tocar.
      const espera = escena.time.addEvent({
        delay: 50,
        loop: true,
        callback: () => {
          const objeto = escena.vida.objeto;
          if (!objeto?.input?.enabled) return;
          espera.remove();
          escena.time.delayedCall(500, () => escena.vida.objeto?.emit('pointerdown'));
        },
      });
    });
  }

  // Quita una vida de verdad, para que se dispare la oferta. (El ayudante de
  // pruebas puede haber anulado escena.fallar con sinPerder(): aquí se usa la original.)
  function perderUnaVida() {
    escena.vidas = 3;
    Object.getPrototypeOf(escena).fallar.call(escena);
  }

  // ---------- Grabar ----------

  // Zona de la pantalla que se guarda en la tira (alrededor de la protagonista).
  function zonaDeInteres() {
    const { hombro, poses } = escena.brazo.datos;
    const puntos = [hombro, ...Object.values(poses)];
    // Si la cabeza se mueve, también entra en la foto.
    const cabeza = escena.cuerpo?.datos.cabeza;
    if (cabeza) puntos.push({ x: cabeza.x + 40, y: cabeza.y + 40 });
    const xs = puntos.map((p) => p.x);
    const ys = puntos.map((p) => p.y);
    const margen = 62;
    const x = Math.max(0, Math.min(...xs) - margen);
    const y = Math.max(0, Math.min(...ys) - margen);
    return {
      x,
      y,
      ancho: Math.min(ANCHO, Math.max(...xs) + margen) - x,
      alto: Math.min(ALTO, Math.max(...ys) + margen) - y,
    };
  }

  function copiarZona(zona) {
    const copia = document.createElement('canvas');
    copia.width = zona.ancho * NITIDEZ;
    copia.height = zona.alto * NITIDEZ;
    copia
      .getContext('2d')
      .drawImage(juego.canvas, zona.x * NITIDEZ, zona.y * NITIDEZ, copia.width, copia.height, 0, 0, copia.width, copia.height);
    return copia;
  }

  // Reproduce la secuencia completa y guarda un registro por cuadro.
  // aceptar = true: el jugador toca el objeto poco después de que se lo ofrecen.
  function grabar({ aceptar = false, cadaCuantos = 6 } = {}) {
    juego.loop.sleep();
    // Las animaciones de Phaser (tweens) miden el tiempo real; aquí se les da un cuadro fijo.
    const tiempoDeTweens = escena.tweens.getDelta;
    escena.tweens.getDelta = () => CUADRO;
    preparar();

    const brazo = escena.brazo;
    const zona = zonaDeInteres();
    const cuadros = [];
    const fases = [];
    const fotos = [];

    // Se anota cada vez que el brazo recibe una pose nueva.
    const irAOriginal = brazo.irA.bind(brazo);
    brazo.irA = (nombre, ...resto) => {
      fases.push({ cuadro: cuadros.length, pose: nombre });
      return irAOriginal(nombre, ...resto);
    };

    perderUnaVida(); // con dos vidas se dispara la oferta
    let tocarEn = null;
    let quietos = 0;

    for (let n = 0; n < MAXIMO_DE_CUADROS; n++) {
      paso();
      const { hombro, codo, punta } = brazo;
      cuadros.push({
        hombro: { ...hombro },
        codo: { ...codo },
        mano: { ...punta },
        destino: { ...brazo.destino },
        anguloHombro: brazo.articulaciones.hombro.resorte.valor,
        anguloCodo: brazo.articulaciones.hombro.resorte.valor + brazo.articulaciones.codo.resorte.valor,
        giroMano: brazo.giroMano,
        giroManga: brazo.giroManga,
        // Los números de la postura del cuerpo en ese cuadro (si tiene cuerpo articulado).
        cuerpo: escena.cuerpo ? Object.fromEntries(Object.entries(escena.cuerpo.partes).map(([clave, parte]) => [clave, parte.valor])) : null,
      });
      if (n % cadaCuantos === 0) fotos.push({ cuadro: n, imagen: copiarZona(zona) });

      // El jugador acepta medio segundo después de que se pueda tocar.
      const objeto = escena.vida.objeto;
      if (aceptar && tocarEn === null && objeto?.input?.enabled) tocarEn = n + 30;
      if (tocarEn === n) objeto.emit('pointerdown');

      // Termina cuando ya no quedan pasos pendientes y el brazo lleva un rato quieto.
      const terminado = escena.vida.relojes.length === 0 || escena.vida.relojes.every((reloj) => reloj.hasDispatched);
      quietos = terminado && brazo.quieta() && !escena.boca?.reloj ? quietos + 1 : 0;
      if (quietos > 40 && n > 120) break;
    }

    brazo.irA = irAOriginal;
    escena.tweens.getDelta = tiempoDeTweens;
    juego.loop.wake();
    grabacion = { cuadros, fases, fotos, zona, aceptar };
    return `${cuadros.length} cuadros (${(cuadros.length / 60).toFixed(2)} s), ${fases.length} fases, ${fotos.length} fotos`;
  }

  // ---------- Medir ----------

  const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // Velocidad de un punto en cada cuadro, en píxeles por segundo.
  function velocidades(clave) {
    const { cuadros } = grabacion;
    return cuadros.map((cuadro, i) => (i === 0 ? 0 : distancia(cuadro[clave], cuadros[i - 1][clave]) * 60));
  }

  // Primer cuadro (desde «inicio») en que un valor se aleja de como estaba.
  function arranque(valores, inicio, fin, umbral) {
    for (let i = inicio; i < fin; i++) {
      if (Math.abs(valores[i] - valores[inicio]) > umbral) return i - inicio;
    }
    return null;
  }

  function resumen() {
    if (!grabacion) return 'Primero: laboratorio.grabar()';
    const { cuadros, fases } = grabacion;
    const rapidez = velocidades('mano');
    const tramos = fases.map((fase, i) => {
      const inicio = fase.cuadro;
      const fin = i + 1 < fases.length ? fases[i + 1].cuadro : cuadros.length;
      const meta = escena.brazo.datos.poses[fase.pose];
      const origen = cuadros[Math.max(0, inicio - 1)].mano;
      const recorrido = distancia(origen, meta);
      const tramo = rapidez.slice(inicio, fin);
      const maxima = Math.max(...tramo, 0);

      // Ventana en que de verdad se mueve: por encima del 8 % de su velocidad máxima.
      const activos = tramo.map((v, k) => (v > maxima * 0.08 ? k : -1)).filter((k) => k >= 0);
      const primero = activos[0] ?? 0;
      const ultimo = activos[activos.length - 1] ?? 0;
      const pico = tramo.indexOf(maxima);

      // Tirón: qué tan brusco cambia la aceleración (se mira la posición de la mano).
      let tiron = 0;
      for (let k = inicio + 3; k < fin; k++) {
        const [a, b, c, d] = [cuadros[k], cuadros[k - 1], cuadros[k - 2], cuadros[k - 3]].map((cuadro) => cuadro.mano);
        const jx = (a.x - 3 * b.x + 3 * c.x - d.x) * 60 ** 3;
        const jy = (a.y - 3 * b.y + 3 * c.y - d.y) * 60 ** 3;
        tiron = Math.max(tiron, Math.hypot(jx, jy));
      }

      // Rebote: cuánto se pasa del destino después de alcanzarlo por primera vez.
      let llego = null;
      let rebote = 0;
      let asentado = null;
      for (let k = inicio; k < fin; k++) {
        const falta = distancia(cuadros[k].mano, meta);
        if (llego === null && falta < Math.max(2.5, recorrido * 0.04)) llego = k;
        if (llego !== null) rebote = Math.max(rebote, falta);
      }
      if (llego !== null) {
        for (let k = fin - 1; k >= llego; k--) {
          if (distancia(cuadros[k].mano, meta) > 2) {
            asentado = k + 1 - llego;
            break;
          }
        }
      }

      const hombros = cuadros.map((cuadro) => cuadro.anguloHombro);
      const codos = cuadros.map((cuadro) => cuadro.anguloCodo - cuadro.anguloHombro);
      const munecas = cuadros.map((cuadro) => cuadro.giroMano - (cuadro.anguloCodo - cuadros[0].anguloCodo));
      const ms = (n) => (n === null ? null : Math.round(n * CUADRO));
      return {
        pose: fase.pose,
        recorridoPx: Math.round(recorrido),
        duraMs: ms(ultimo - primero + 1),
        hastaLaSiguienteMs: ms(fin - inicio),
        velMaxima: Math.round(maxima),
        picoEn: ultimo > primero ? `${Math.round(((pico - primero) / (ultimo - primero)) * 100)} %` : '—',
        tiron: Math.round(tiron / 1000),
        reboteProcentaje: recorrido > 1 && llego !== null ? Math.round((rebote / recorrido) * 100) : null,
        asentadoMs: ms(asentado ?? 0),
        arrancaMs: {
          hombro: ms(arranque(hombros, inicio, fin, 0.012)),
          codo: ms(arranque(codos, inicio, fin, 0.012)),
          muneca: ms(arranque(munecas, inicio, fin, 0.012)),
        },
      };
    });

    // Mientras sostiene: cuánto se mueve la mano en la pose «ofrecer».
    const ofrecer = fases.findIndex((fase) => fase.pose === 'ofrecer');
    let sosteniendo = null;
    if (ofrecer >= 0) {
      const desde = fases[ofrecer].cuadro + 70;
      const hasta = Math.min(ofrecer + 1 < fases.length ? fases[ofrecer + 1].cuadro : cuadros.length, desde + 150);
      const xs = cuadros.slice(desde, hasta).map((cuadro) => cuadro.mano.x);
      const ys = cuadros.slice(desde, hasta).map((cuadro) => cuadro.mano.y);
      if (xs.length > 10) {
        sosteniendo = {
          anchoPx: +(Math.max(...xs) - Math.min(...xs)).toFixed(1),
          altoPx: +(Math.max(...ys) - Math.min(...ys)).toFixed(1),
        };
      }
    }
    return { cuadros: cuadros.length, segundos: +(cuadros.length / 60).toFixed(2), tramos, sosteniendo };
  }

  // ---------- Mostrar ----------

  function ocultar() {
    lienzo?.remove();
    lienzo = null;
    panel.style.display = '';
  }

  function nuevoLienzo(ancho, alto) {
    ocultar();
    lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    // Se ajusta a la ventana sin deformarse, por encima del juego.
    const escala = Math.min(window.innerWidth / ancho, window.innerHeight / alto);
    Object.assign(lienzo.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: `${ancho * escala}px`,
      height: `${alto * escala}px`,
      zIndex: '50',
      background: '#ffffff',
    });
    document.body.appendChild(lienzo);
    panel.style.display = 'none'; // para que no tape el dibujo; vuelve con ocultar()
    return lienzo.getContext('2d');
  }

  // Tira: los cuadros guardados, uno al lado del otro, con su número y la fase.
  //   desde, hasta = segundos entre los que se muestran cuadros (para ver un tramo en grande).
  function tira(columnas = 6, { desde = 0, hasta = Infinity } = {}) {
    const { fases, zona } = grabacion;
    const fotos = grabacion.fotos.filter((foto) => foto.cuadro / 60 >= desde && foto.cuadro / 60 <= hasta);
    const filas = Math.ceil(fotos.length / columnas);
    const ancho = zona.ancho * 1.4;
    const alto = zona.alto * 1.4;
    const ctx = nuevoLienzo(columnas * ancho, filas * (alto + 20));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.font = '13px sans-serif';
    fotos.forEach((foto, i) => {
      const x = (i % columnas) * ancho;
      const y = Math.floor(i / columnas) * (alto + 20);
      ctx.drawImage(foto.imagen, x, y + 20, ancho, alto);
      const fase = [...fases].reverse().find((f) => f.cuadro <= foto.cuadro);
      ctx.fillStyle = '#000000';
      ctx.fillText(`${(foto.cuadro / 60).toFixed(2)} s · ${fase ? fase.pose : 'reposo'}`, x + 4, y + 14);
      ctx.strokeStyle = '#bbbbbb';
      ctx.strokeRect(x, y + 20, ancho, alto);
    });
  }

  // Trazo: sobre el último cuadro, un punto por cuadro para mano, codo y hombro.
  function trazo() {
    const { cuadros, fotos, zona, fases } = grabacion;
    const escala = 3;
    const ctx = nuevoLienzo(zona.ancho * escala, zona.alto * escala);
    ctx.globalAlpha = 0.45;
    ctx.drawImage(fotos[0].imagen, 0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalAlpha = 1;
    const en = (p) => [(p.x - zona.x) * escala, (p.y - zona.y) * escala];
    const pintar = (clave, color, radio) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      cuadros.forEach((cuadro, i) => (i === 0 ? ctx.moveTo(...en(cuadro[clave])) : ctx.lineTo(...en(cuadro[clave]))));
      ctx.stroke();
      cuadros.forEach((cuadro) => {
        ctx.beginPath();
        ctx.arc(...en(cuadro[clave]), radio, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    pintar('hombro', '#2e7d32', 2);
    pintar('codo', '#1565c0', 2.2);
    pintar('mano', '#c62828', 2.6);
    // Dónde empieza cada fase.
    ctx.font = '14px sans-serif';
    fases.forEach((fase) => {
      const [x, y] = en(cuadros[Math.min(fase.cuadro, cuadros.length - 1)].mano);
      ctx.fillStyle = '#000000';
      ctx.fillText(`→ ${fase.pose}`, x + 6, y - 6);
    });
    ctx.fillText('rojo: mano · azul: codo · verde: hombro (un punto por cuadro)', 8, ctx.canvas.height - 8);
  }

  // Curvas: velocidad de la mano y del codo, y ángulos de las articulaciones.
  function curvas() {
    const { cuadros, fases } = grabacion;
    const ancho = 1100;
    const alto = 620;
    const ctx = nuevoLienzo(ancho, alto);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, ancho, alto);
    const margen = 50;
    const x = (i) => margen + (i / (cuadros.length - 1)) * (ancho - margen - 20);

    const grafica = (arriba, altura, series, titulo) => {
      const valores = series.flatMap((serie) => serie.valores);
      const minimo = Math.min(...valores);
      const maximo = Math.max(...valores);
      const y = (v) => arriba + altura - ((v - minimo) / (maximo - minimo || 1)) * altura;
      ctx.strokeStyle = '#999999';
      ctx.lineWidth = 1;
      ctx.strokeRect(margen, arriba, ancho - margen - 20, altura);
      ctx.fillStyle = '#000000';
      ctx.font = '14px sans-serif';
      ctx.fillText(titulo, margen, arriba - 6);
      ctx.font = '11px sans-serif';
      ctx.fillText(maximo.toFixed(maximo > 20 ? 0 : 2), 4, arriba + 10);
      ctx.fillText(minimo.toFixed(maximo > 20 ? 0 : 2), 4, arriba + altura);
      // Líneas verticales donde cambia la fase.
      fases.forEach((fase) => {
        ctx.strokeStyle = '#dddddd';
        ctx.beginPath();
        ctx.moveTo(x(fase.cuadro), arriba);
        ctx.lineTo(x(fase.cuadro), arriba + altura);
        ctx.stroke();
        ctx.fillStyle = '#666666';
        ctx.fillText(fase.pose, x(fase.cuadro) + 3, arriba + 12);
      });
      series.forEach((serie, n) => {
        ctx.strokeStyle = serie.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        serie.valores.forEach((v, i) => (i === 0 ? ctx.moveTo(x(i), y(v)) : ctx.lineTo(x(i), y(v))));
        ctx.stroke();
        ctx.fillStyle = serie.color;
        ctx.fillText(serie.nombre, ancho - 150, arriba + 14 + n * 14);
      });
    };

    grafica(30, 250, [
      { nombre: 'mano (px/s)', color: '#c62828', valores: velocidades('mano') },
      { nombre: 'codo (px/s)', color: '#1565c0', valores: velocidades('codo') },
    ], 'Velocidad');
    // Los ángulos se «desenrollan» para que pasar de 180° a -180° no parezca un salto.
    const grados = (valores) => {
      let vueltas = 0;
      return valores.map((v, i) => {
        if (i > 0) {
          const cambio = v - valores[i - 1];
          if (cambio > Math.PI) vueltas -= 1;
          if (cambio < -Math.PI) vueltas += 1;
        }
        return ((v + vueltas * 2 * Math.PI) * 180) / Math.PI;
      });
    };
    grafica(330, 250, [
      { nombre: 'hombro (°)', color: '#2e7d32', valores: grados(cuadros.map((c) => c.anguloHombro)) },
      { nombre: 'codo (°)', color: '#1565c0', valores: grados(cuadros.map((c) => c.anguloCodo)) },
      { nombre: 'mano (°)', color: '#c62828', valores: grados(cuadros.map((c) => c.giroMano)) },
      { nombre: 'manga (°)', color: '#8e24aa', valores: grados(cuadros.map((c) => c.giroManga)) },
    ], 'Ángulos');
    ctx.fillStyle = '#000000';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${(cuadros.length / 60).toFixed(2)} s en total · líneas verticales: cambio de pose`, margen, alto - 12);
  }

  // Hoja de poses: cada pose quieta, una al lado de la otra, con los huesos
  // dibujados encima. Sirve para juzgar las posturas antes de animarlas.
  //   nombres = qué poses mostrar (si no se dan, todas las del brazo).
  function hojaDePoses(nombres) {
    const brazo = escena.brazo;
    const { poses, objeto } = brazo.datos;
    const lista = (nombres ?? Object.keys(poses)).filter((nombre) => poses[nombre]);
    if (!lista.length) return `Poses de este brazo: ${Object.keys(poses).join(', ')}`;
    juego.loop.sleep();
    reiniciar();
    const zona = zonaDeInteres();
    const fotos = [];

    for (const nombre of lista) {
      // Si el cuerpo acompaña esa pose con una postura, se coloca primero (sin animación).
      const { cuerpo } = escena;
      const postura = cuerpo?.datos.acompana?.[nombre];
      if (cuerpo) {
        for (const [clave, parte] of Object.entries(cuerpo.partes)) {
          const valor = (postura && cuerpo.datos.posturas[postura][clave]) || 0;
          Object.assign(parte, { desde: valor, hasta: valor, valor, avance: 1, espera: 0 });
        }
      }
      // Se coloca cada articulación directamente en su ángulo, sin animación.
      const meta = brazo.angulosDe(nombre, postura ? cuerpo.hombroEn(postura) : undefined);
      const valores = { hombro: meta.hombro, codo: meta.codo, muneca: ((poses[nombre].giroMano ?? 0) * Math.PI) / 180 };
      for (const [clave, valor] of Object.entries(valores)) {
        const articulacion = brazo.articulaciones[clave];
        Object.assign(articulacion, { desde: valor, hasta: valor, avance: 1, espera: 0 });
        Object.assign(articulacion.resorte, { valor, velocidad: 0 });
      }
      Object.assign(brazo.resorteMano, { valor: meta.hombro + meta.codo, velocidad: 0 });
      // Y el escorzo de esa pose (cuánto se ve de cada hueso).
      for (const [hueso, parte] of Object.entries(brazo.escorzo)) {
        const valor = poses[nombre].escorzo?.[hueso] ?? 1;
        Object.assign(parte, { desde: valor, hasta: valor, valor });
      }

      // Con el objeto en la mano en las poses en que lo lleva.
      const loLleva = objeto.enMano || !['reposo', 'anticipacion'].includes(nombre);
      if (loLleva && !escena.vida.objeto) escena.vida.objeto = escena.vida.crearObjeto();
      if (!loLleva && escena.vida.objeto) {
        brazo.soltar();
        escena.vida.objeto.destroy();
        escena.vida.objeto = null;
      }

      for (let i = 0; i < 40; i++) paso(); // deja asentar el hombro y la manga
      const imagen = copiarZona(zona);
      const ctx = imagen.getContext('2d');
      const en = (p) => [(p.x - zona.x) * NITIDEZ, (p.y - zona.y) * NITIDEZ];
      ctx.strokeStyle = '#ff00ff';
      ctx.fillStyle = '#ff00ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(...en(brazo.hombro));
      ctx.lineTo(...en(brazo.codo));
      ctx.lineTo(...en(brazo.punta));
      ctx.stroke();
      for (const punto of [brazo.hombro, brazo.codo, brazo.punta]) {
        ctx.beginPath();
        ctx.arc(...en(punto), 5, 0, Math.PI * 2);
        ctx.fill();
      }
      const codo = 180 - Math.abs((meta.codo * 180) / Math.PI);
      fotos.push({ imagen, texto: `${nombre} · codo ${codo.toFixed(0)}°${postura ? ` · cuerpo: ${postura}` : ''}` });
    }

    // Todo vuelve a su sitio: brazo en reposo (se le da tiempo a llegar) y sin objeto prestado.
    reiniciar();
    for (let i = 0; i < 120; i++) paso();
    juego.loop.wake();

    const ctx = nuevoLienzo(fotos.length * fotos[0].imagen.width, fotos[0].imagen.height + 40);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.font = '26px sans-serif';
    fotos.forEach((foto, i) => {
      ctx.drawImage(foto.imagen, i * foto.imagen.width, 40);
      ctx.fillStyle = '#000000';
      ctx.fillText(foto.texto, i * foto.imagen.width + 8, 28);
      ctx.strokeStyle = '#bbbbbb';
      ctx.strokeRect(i * foto.imagen.width, 40, foto.imagen.width, foto.imagen.height);
    });
  }

  function mostrar(que, ...opciones) {
    if (que === 'poses') return hojaDePoses(...opciones) ?? que;
    if (!grabacion) return 'Primero: laboratorio.grabar()';
    ({ tira, trazo, curvas })[que](...opciones);
    return que;
  }

  // ---------- Panel de ajuste en vivo ----------

  // Cada deslizador cambia un valor de AJUSTES (ver Brazo.js) al instante.
  const DESLIZADORES = [
    ['ritmo', 'Ritmo (más = más lento)', 0.5, 2, 0.05],
    ['retrasoCodo', 'Retraso entre hombro y codo', 0, 0.4, 0.01],
    ['retrasoMuneca', 'Retraso de la muñeca', 0, 0.6, 0.01],
    ['rigidez', 'Firmeza del brazo', 80, 600, 10],
    ['freno', 'Freno al llegar (menos = rebota)', 0.4, 1.2, 0.02],
    ['rigidezMuneca', 'Firmeza de la mano', 40, 400, 10],
    ['frenoMuneca', 'Freno de la mano', 0.2, 1.2, 0.02],
    ['vaiven', 'Vaivén al sostener', 0, 4, 0.1],
    ['hombroSube', 'Cuánto sube el hombro', 0, 12, 0.5],
    ['mangaMaximo', 'Giro máximo de la manga', 0, 1.2, 0.05],
  ];

  function crearPanel() {
    const panel = document.createElement('div');
    Object.assign(panel.style, {
      position: 'fixed',
      right: '6px',
      top: '6px',
      zIndex: '60',
      width: '230px',
      padding: '8px',
      font: '12px sans-serif',
      color: '#5a3418',
      background: 'rgba(255, 248, 231, 0.94)',
      border: '1px solid #7a4a2b',
      borderRadius: '8px',
    });
    panel.innerHTML = '<b>Laboratorio del brazo</b>';

    for (const [clave, nombre, minimo, maximo, paso_] of DESLIZADORES) {
      const fila = document.createElement('label');
      fila.style.display = 'block';
      fila.style.marginTop = '5px';
      const valor = document.createElement('span');
      valor.textContent = AJUSTES[clave];
      const control = document.createElement('input');
      Object.assign(control, { type: 'range', min: minimo, max: maximo, step: paso_, value: AJUSTES[clave] });
      control.style.width = '100%';
      control.addEventListener('input', () => {
        AJUSTES[clave] = Number(control.value);
        valor.textContent = control.value;
      });
      fila.append(`${nombre}: `, valor, control);
      panel.append(fila);
    }

    const boton = (texto, alPulsar) => {
      const b = document.createElement('button');
      b.textContent = texto;
      Object.assign(b.style, { margin: '6px 4px 0 0', font: '12px sans-serif', cursor: 'pointer' });
      b.addEventListener('click', alPulsar);
      panel.append(b);
    };
    boton('Repetir', () => repetir(false));
    boton('Repetir aceptando', () => repetir(true));
    boton('Trazo', () => { grabar({ aceptar: false }); mostrar('trazo'); });
    boton('Curvas', () => { grabar({ aceptar: false }); mostrar('curvas'); });
    boton('Tira', () => { grabar({ aceptar: false, cadaCuantos: 12 }); mostrar('tira', 7); });
    boton('Poses', () => mostrar('poses'));
    boton('Ocultar', ocultar);
    // Deja los valores listos para pegarlos en AJUSTES, en Brazo.js.
    boton('Copiar ajustes', () => {
      const texto = JSON.stringify(AJUSTES, null, 2);
      navigator.clipboard?.writeText(texto);
      console.log('Ajustes del brazo:\n' + texto);
    });
    document.body.appendChild(panel);
    return panel;
  }

  const panel = crearPanel();
  // Al salir de la pantalla, el panel y los dibujos se quitan.
  escena.events.once('shutdown', () => {
    panel.remove();
    ocultar();
  });

  window.laboratorio = { grabar, repetir, resumen, mostrar, ocultar, AJUSTES, escena };
  return window.laboratorio;
}
