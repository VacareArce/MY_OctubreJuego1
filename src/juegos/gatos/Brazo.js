// Un brazo con esqueleto y piel deformable.
//
// Se le dice a qué pose debe ir (brazo.irA('ofrecer')) y el movimiento sale de
// las articulaciones, encadenadas como en un brazo de verdad:
//   - el hombro arranca primero, el codo un poco después y la muñeca al final;
//   - cada una avanza con la curva de un alcance humano (sin sacudidas) y la
//     persigue un resorte, que le da peso y un pequeño rebote al llegar;
//   - el hombro se desplaza un poco y la manga gira con retraso, como tela.
// La mano queda donde la dejen los ángulos; por eso describe arcos y no rectas.
// La matemática está en esqueleto.js.
import Phaser from 'phaser';
import { activa } from '../../comun/desarrollo.js';
import {
  angulosDelBrazo,
  brazoDesdeAngulos,
  girar,
  curvaDelBrazo,
  recorteDelCodo,
  diferenciaDeAngulos,
  minimoTiron,
  crearResorteAngular,
  avanzarResorteAngular,
} from './esqueleto.js';

const PUNTOS = 16; // en cuántos tramos se dobla el dibujo del brazo
const ESCALA = 0.5; // las piezas están al doble de tamaño, para verse nítidas
const REDONDEO = 0.6; // qué tanto se redondea el codo (igual que en preparar_brazos.py)
const RECORTE_MINIMO = 10; // píxeles: tope del redondeo para los brazos que en reposo están casi rectos

// Ajustes de la animación. Están en un objeto para poder cambiarlos en vivo
// desde el laboratorio (?laboratorio) mientras se mira el resultado.
export const AJUSTES = {
  ritmo: 1, // multiplica todas las duraciones (más alto = más lento)
  retrasoCodo: 0.14, // qué parte del movimiento espera la articulación que va segunda
  retrasoMuneca: 0.3, // lo mismo para la muñeca
  rigidez: 300, // resorte de hombro y codo (más alto = sigue más pegado a su curva)
  freno: 0.92, // 1 = llega sin rebote; menos = rebota un poco al llegar
  rigidezMuneca: 150, // resorte de la mano: más bajo = se arrastra más
  frenoMuneca: 0.55,
  vaiven: 1.6, // cuánto se mece mientras sostiene algo (0 = quieta)
  hombroSube: 5, // píxeles que sube el hombro con el brazo en alto
  hombroAdelanta: 3, // píxeles que se va hacia donde apunta el brazo
  mangaMaximo: 0.7, // giro máximo de la manga, en radianes
};

export default class Brazo {
  constructor(escena, datos) {
    this.escena = escena;
    this.datos = datos;
    this.reloj = 0;
    this.vaiven = 0; // lo enciende la escena mientras sostiene algo
    this.sostenido = null;
    this.destino = { ...datos.poses.reposo }; // solo informativo (se dibuja con ?debug)

    // El brazo se describe con dos ángulos: hacia dónde apunta desde el hombro
    // y cuánto se dobla el codo. Cada uno tiene su resorte.
    const reposo = this.angulosDe('reposo');
    this.articulaciones = {
      hombro: this.crearArticulacion(reposo.hombro),
      codo: this.crearArticulacion(reposo.codo),
      muneca: this.crearArticulacion(0), // giro propio de la mano en cada pose
    };
    // La mano sigue al antebrazo con un resorte más suelto: llega después.
    this.resorteMano = crearResorteAngular(reposo.hombro + reposo.codo, AJUSTES.rigidezMuneca);

    // Ángulos en reposo: la mano y la manga están dibujadas para esa postura.
    this.anguloReposo = reposo.hombro + reposo.codo;
    this.anguloBrazoReposo = reposo.hombro;
    this.giroMano = 0;
    this.giroManga = 0;

    // El hombro se desplaza un poco; se guarda cuánto, para moverlo con suavidad.
    this.hombro = { ...datos.hombro };
    this.corrimientoHombro = { x: 0, y: 0 };
    // Si la protagonista tiene cuerpo articulado (Cuerpo.js), el hombro se mueve
    // con el tronco: aquí se guarda cuánto se ha corrido respecto al dibujo.
    this.tronco = { x: 0, y: 0 };
    this.elevacionReposo = this.elevacion(datos.poses.reposo.y - datos.hombro.y);
    this.codo = { x: 0, y: 0 };
    this.punta = { x: 0, y: 0 };

    // El dibujo del brazo se recortó con el codo redondeado como está en reposo.
    // Al doblarse más, el redondeo no pasa de ahí: así el codo sigue en su sitio
    // y el brazo no se encoge.
    const enReposo = brazoDesdeAngulos(datos.hombro, reposo.hombro, reposo.codo, datos.largoBrazo, datos.largoAntebrazo);
    this.recorteMaximo = Math.max(RECORTE_MINIMO, recorteDelCodo(datos.hombro, enReposo.codo, enReposo.mano, REDONDEO));

    // Escorzo: cuánto se ve de largo cada hueso (1 = entero). Una pose puede pedir que
    // el brazo se vea más corto, como cuando apunta hacia quien mira («escorzo» en
    // esqueletos.js). La mano («largoMano») nunca se acorta.
    this.escorzo = {
      brazo: { desde: 1, hasta: 1, valor: 1 },
      antebrazo: { desde: 1, hasta: 1, valor: 1 },
    };

    // La «piel»: el dibujo del brazo estirado sobre una tira de puntos (Rope).
    // Solo existe con WebGL; sin él, el brazo se dibuja como una pieza rígida.
    this.flexible = escena.renderer.type === Phaser.WEBGL;
    if (this.flexible) {
      const puntos = Array.from({ length: PUNTOS }, () => new Phaser.Math.Vector2());
      this.piel = escena.add.rope(0, 0, datos.brazo, null, puntos, true).setScale(ESCALA).setDepth(3);
    } else {
      this.piel = escena.add.image(0, 0, datos.brazo).setOrigin(0, 0.5).setScale(ESCALA).setDepth(3);
    }

    // La mano puede ser una pieza aparte (día 1) o venir dibujada en la punta del brazo.
    if (datos.mano) {
      const textura = escena.textures.get(datos.mano).getSourceImage();
      this.mano = escena.add
        .image(0, 0, datos.mano)
        .setOrigin(datos.muneca.x / textura.width, datos.muneca.y / textura.height)
        .setScale(ESCALA)
        .setDepth(3.1);
    }

    // La tapa (la manga) va encima y oculta la unión del hombro. Si tiene «pivote»,
    // gira alrededor de ese punto acompañando al brazo.
    if (datos.tapa) {
      const { imagen, x, y, pivote } = datos.tapa;
      this.tapa = escena.add.image(x, y, imagen).setOrigin(0).setScale(ESCALA).setDepth(3.2);
      if (pivote) {
        this.tapa.setOrigin((pivote.x - x) / this.tapa.displayWidth, (pivote.y - y) / this.tapa.displayHeight);
        this.tapa.setPosition(pivote.x, pivote.y);
      }
    }

    if (activa('debug')) this.guia = escena.add.graphics().setDepth(31); // huesos a la vista
    this.actualizar(0);
  }

  // Qué tan levantado está el brazo (0 = colgando, 1 = bien arriba), según a qué
  // altura queda la mano respecto al hombro.
  elevacion(alturaDeLaMano) {
    const largo = this.datos.largoBrazo + this.datos.largoAntebrazo;
    return Phaser.Math.Clamp((largo * 0.55 - alturaDeLaMano) / (largo * 1.2), 0, 1);
  }

  // Una articulación: de dónde viene, a dónde va, cuándo arranca y su resorte.
  crearArticulacion(angulo) {
    return { desde: angulo, hasta: angulo, espera: 0, duracion: 1, avance: 1, resorte: crearResorteAngular(angulo, AJUSTES.rigidez) };
  }

  // Los dos ángulos que tiene el brazo cuando la mano está en una pose.
  //   hombro = dónde estará el hombro al llegar (si el cuerpo se mueve); si no, el del dibujo.
  angulosDe(nombre, hombro = this.datos.hombro) {
    const pose = this.datos.poses[nombre];
    const { brazo, antebrazo } = this.largosVistos(pose.escorzo?.brazo ?? 1, pose.escorzo?.antebrazo ?? 1);
    return angulosDelBrazo(hombro, pose, brazo, antebrazo, this.datos.lado);
  }

  // Los largos que se ven con ese escorzo. La mano va al final del antebrazo y no se acorta.
  largosVistos(escorzoBrazo, escorzoAntebrazo) {
    const { largoBrazo, largoAntebrazo, largoMano = 0 } = this.datos;
    // (Nunca del todo en cero: un hueso sin largo dejaría la cuenta sin sentido.)
    return {
      brazo: largoBrazo * Math.max(0.02, escorzoBrazo),
      antebrazo: (largoAntebrazo - largoMano) * Math.max(0.02, escorzoAntebrazo) + largoMano,
    };
  }

  // El tronco se movió (lo llama Cuerpo.js en cada cuadro): el hombro va con él.
  //   corrido = cuánto se desplazó el hombro; pivote y giro = alrededor de qué
  //   punto y cuánto giró el tronco, para que la manga gire igual.
  seguirTronco(corrido, pivote, giro) {
    this.tronco = corrido;
    // (La manga con pivote propio se coloca en actualizar(): aquí solo se anota el giro del tronco.)
    this.giroTronco = { centro: pivote, giro, corrido: corrido.pivote };
    if (!this.tapa || this.datos.tapa.pivote) return;
    const { x, y } = this.datos.tapa;
    this.tapa
      .setOrigin((pivote.x - x) / this.tapa.displayWidth, (pivote.y - y) / this.tapa.displayHeight)
      .setPosition(pivote.x + corrido.pivote.x, pivote.y + corrido.pivote.y)
      .setRotation(giro);
  }

  // Manda el brazo a una pose. Devuelve los milisegundos que tarda en llegar.
  //   dura = duración del movimiento; si no se da, sale de cuánto hay que girar.
  //   hombro = dónde estará el hombro al llegar, si el cuerpo también se mueve.
  irA(nombre, { dura, hombro: hombroFinal } = {}) {
    const pose = this.datos.poses[nombre];
    const meta = this.angulosDe(nombre, hombroFinal);
    const { hombro, codo, muneca } = this.articulaciones;

    // El hombro gira por el camino corto desde donde está ahora.
    const giroHombro = diferenciaDeAngulos(hombro.resorte.valor, meta.hombro);
    // El codo no: va directo de un doblez al otro (por el «camino corto» podría
    // plegarse sobre sí mismo en vez de pasar por el brazo estirado).
    const giroCodo = meta.codo - diferenciaDeAngulos(0, codo.resorte.valor);
    const giroMayor = Math.max(Math.abs(giroHombro), Math.abs(giroCodo));

    // Los giros grandes tardan más, pero no en proporción: así no se ven lentos.
    const duracion = (dura ?? pose.dura ?? Phaser.Math.Clamp(230 + giroMayor * 230, 260, 720)) * AJUSTES.ritmo;

    // Las articulaciones no arrancan a la vez. Si el brazo se va a doblar
    // (alcanzar algo), el codo se adelanta y el hombro lo sigue; si se va a
    // estirar (volver a colgar), el hombro baja primero y el codo se abre al
    // final. La muñeca siempre es la última.
    // (Se comparan los ángulos ya «envueltos», por si acumularon alguna vuelta completa.)
    const doblezAhora = Math.abs(diferenciaDeAngulos(0, codo.resorte.valor));
    const seDobla = Math.abs(diferenciaDeAngulos(0, meta.codo)) > doblezAhora + 0.05;
    const programar = (articulacion, giro, retraso) => {
      articulacion.desde = articulacion.resorte.valor;
      articulacion.hasta = articulacion.resorte.valor + giro;
      articulacion.espera = duracion * retraso;
      articulacion.duracion = duracion * (1 - retraso * 0.5);
      articulacion.avance = 0;
    };
    programar(hombro, giroHombro, seDobla ? AJUSTES.retrasoCodo : 0);
    programar(codo, giroCodo, seDobla ? 0 : AJUSTES.retrasoCodo);
    programar(muneca, Phaser.Math.DegToRad(pose.giroMano ?? 0) - muneca.resorte.valor, AJUSTES.retrasoMuneca);
    // El escorzo cambia al ritmo del codo.
    for (const [hueso, parte] of Object.entries(this.escorzo)) {
      parte.desde = parte.valor;
      parte.hasta = pose.escorzo?.[hueso] ?? 1;
    }

    this.destino = { x: pose.x, y: pose.y };
    return duracion * (1 + AJUSTES.retrasoMuneca * 0.5);
  }

  // Un objeto (la galleta) que viaja en la mano.
  sostener(objeto) {
    this.sostenido = objeto;
  }

  soltar() {
    const objeto = this.sostenido;
    this.sostenido = null;
    return objeto;
  }

  // Hay que llamarlo en cada cuadro, con los milisegundos que pasaron.
  actualizar(delta) {
    const segundos = delta / 1000;
    this.reloj += delta;
    const t = this.reloj / 1000;

    // 1. Cada articulación avanza hacia su ángulo con la curva de «mínimo tirón»
    //    y un resorte la persigue. Encima va un movimiento muy pequeño: respira
    //    siempre, y se mece de forma irregular cuando sostiene algo.
    const mecer = this.vaiven * AJUSTES.vaiven;
    const ruido = {
      hombro: Math.sin(t * 1.1) * 0.006 + mecer * (Math.sin(t * 2.3) * 0.006 + Math.sin(t * 3.7 + 1) * 0.004),
      codo: Math.sin(t * 0.9 + 2) * 0.008 + mecer * (Math.sin(t * 2.9 + 0.5) * 0.009 + Math.sin(t * 4.3) * 0.005),
      muneca: mecer * (Math.sin(t * 3.1 + 1.7) * 0.02 + Math.sin(t * 5.3) * 0.012),
    };
    const amortiguacion = 2 * Math.sqrt(AJUSTES.rigidez) * AJUSTES.freno;
    for (const [nombre, articulacion] of Object.entries(this.articulaciones)) {
      if (articulacion.espera > 0) {
        articulacion.espera -= delta;
      } else if (articulacion.avance < 1) {
        articulacion.avance = Math.min(1, articulacion.avance + delta / articulacion.duracion);
      }
      const meta = articulacion.desde + (articulacion.hasta - articulacion.desde) * minimoTiron(articulacion.avance);
      articulacion.resorte.rigidez = AJUSTES.rigidez;
      articulacion.resorte.amortiguacion = amortiguacion;
      avanzarResorteAngular(articulacion.resorte, meta + ruido[nombre], segundos);
    }
    const anguloHombro = this.articulaciones.hombro.resorte.valor;

    // Cuánto se ve de cada hueso ahora (escorzo).
    const avanceCodo = minimoTiron(this.articulaciones.codo.avance);
    for (const parte of Object.values(this.escorzo)) parte.valor = parte.desde + (parte.hasta - parte.desde) * avanceCodo;
    const anguloCodo = this.articulaciones.codo.resorte.valor;
    const { brazo: largoBrazo, antebrazo: largoAntebrazo } = this.largosVistos(this.escorzo.brazo.valor, this.escorzo.antebrazo.valor);

    // 2. El hombro acompaña: sube y se adelanta cuando el brazo se levanta.
    const base = { x: this.datos.hombro.x + this.tronco.x, y: this.datos.hombro.y + this.tronco.y };
    const largo = largoBrazo + largoAntebrazo;
    const previa = brazoDesdeAngulos(base, anguloHombro, anguloCodo, largoBrazo, largoAntebrazo).mano;
    const haciaMano = { x: previa.x - base.x, y: previa.y - base.y };
    // Se mide respecto al reposo: en reposo el hombro queda justo donde está dibujado.
    const elevacion = this.elevacion(haciaMano.y) - this.elevacionReposo;
    const quiere = {
      x: Phaser.Math.Clamp(haciaMano.x / largo, -1, 1) * AJUSTES.hombroAdelanta * elevacion,
      y: -AJUSTES.hombroSube * elevacion,
    };
    const suavidad = Math.min(1, segundos * 10);
    this.corrimientoHombro.x += (quiere.x - this.corrimientoHombro.x) * suavidad;
    this.corrimientoHombro.y += (quiere.y - this.corrimientoHombro.y) * suavidad;
    const hombro = { x: base.x + this.corrimientoHombro.x, y: base.y + this.corrimientoHombro.y };

    // 3. De los ángulos salen el codo y la mano.
    const { codo, mano, anguloAntebrazo } = brazoDesdeAngulos(hombro, anguloHombro, anguloCodo, largoBrazo, largoAntebrazo);
    this.hombro = hombro;
    this.codo = codo;
    this.punta = mano;

    // 4. El dibujo del brazo se dobla sobre una curva suave.
    if (this.flexible) {
      const curva = curvaDelBrazo(hombro, codo, mano, PUNTOS, REDONDEO, this.recorteMaximo, this.reparto(largoBrazo, largoAntebrazo));
      curva.forEach((punto, i) => this.piel.points[i].set(punto.x / ESCALA, punto.y / ESCALA));
      this.piel.setDirty();
    } else {
      this.piel.setPosition(hombro.x, hombro.y).setRotation(Math.atan2(mano.y - hombro.y, mano.x - hombro.x));
    }

    // 5. La mano sigue al antebrazo con su propio resorte, más suelto: al
    //    arrancar se queda atrás y al frenar se pasa un poco, como una muñeca.
    this.resorteMano.rigidez = AJUSTES.rigidezMuneca;
    this.resorteMano.amortiguacion = 2 * Math.sqrt(AJUSTES.rigidezMuneca) * AJUSTES.frenoMuneca;
    avanzarResorteAngular(this.resorteMano, anguloAntebrazo, segundos);
    this.giroMano = this.resorteMano.valor - this.anguloReposo + this.articulaciones.muneca.resorte.valor;
    this.mano?.setPosition(mano.x, mano.y).setRotation(this.giroMano);

    // 6. La manga gira con el brazo solo en parte, y se queda un poco atrás.
    if (this.tapa && this.datos.tapa.pivote) {
      const giro = Phaser.Math.Clamp(
        diferenciaDeAngulos(this.anguloBrazoReposo, anguloHombro) * this.datos.tapa.sigue,
        -AJUSTES.mangaMaximo,
        AJUSTES.mangaMaximo
      );
      this.giroManga += (giro - this.giroManga) * Math.min(1, segundos * 6);
      // Si el tronco se mueve, el pivote de la manga va con él y la manga gira lo mismo.
      const tronco = this.giroTronco;
      const pivote = tronco ? girar(this.datos.tapa.pivote, tronco.centro, tronco.giro) : this.datos.tapa.pivote;
      this.tapa
        .setPosition(
          pivote.x + (tronco?.corrido.x ?? 0) + this.corrimientoHombro.x,
          pivote.y + (tronco?.corrido.y ?? 0) + this.corrimientoHombro.y
        )
        .setRotation(this.giroManga + (tronco?.giro ?? 0));
    }

    // 7. Lo que lleve en la mano viaja con ella.
    if (this.sostenido) {
      const palma = this.palma();
      this.sostenido.setPosition(palma.x, palma.y);
      // Si el objeto gira con la mano (el rehilete), sigue su inclinación.
      if (this.datos.objeto.giraConLaMano) this.sostenido.setRotation(this.giroMano);
    }

    if (this.guia) {
      this.guia.clear().lineStyle(2, 0xff00ff);
      this.guia.lineBetween(hombro.x, hombro.y, codo.x, codo.y).lineBetween(codo.x, codo.y, mano.x, mano.y);
      this.guia.fillStyle(0xff00ff).fillCircle(codo.x, codo.y, 3).fillCircle(hombro.x, hombro.y, 3);
      this.guia.lineStyle(1, 0x00ffff).strokeCircle(this.destino.x, this.destino.y, 5);
    }
  }

  // En qué fracción del camino va cada punto de la tira cuando hay escorzo: el
  // tramo de cada hueso se aprieta lo que le toque y la mano conserva su tamaño.
  // Sin escorzo devuelve null (los puntos van a distancias iguales, como siempre).
  reparto(vistoBrazo, vistoAntebrazo) {
    const { largoBrazo, largoAntebrazo, largoMano = 0 } = this.datos;
    if (this.escorzo.brazo.valor === 1 && this.escorzo.antebrazo.valor === 1) return null;
    const total = largoBrazo + largoAntebrazo;
    const muneca = total - largoMano; // dónde empieza la mano, en el dibujo
    return Array.from({ length: PUNTOS }, (_, i) => {
      const enDibujo = (total * i) / (PUNTOS - 1);
      let visto;
      if (enDibujo <= largoBrazo) visto = enDibujo * this.escorzo.brazo.valor;
      else if (enDibujo <= muneca) visto = vistoBrazo + (enDibujo - largoBrazo) * this.escorzo.antebrazo.valor;
      else visto = vistoBrazo + vistoAntebrazo - (total - enDibujo);
      return visto / (vistoBrazo + vistoAntebrazo);
    });
  }

  // Punto de la palma, donde se sostiene el objeto.
  palma() {
    // agarre = cuánto hacia adelante (a lo largo de la mano) y hacia un lado va el objeto.
    const { adelante, alLado = 0 } = this.datos.objeto.agarre;
    const angulo = this.anguloReposo + this.giroMano;
    return {
      x: this.punta.x + Math.cos(angulo) * adelante - Math.sin(angulo) * alLado,
      y: this.punta.y + Math.sin(angulo) * adelante + Math.cos(angulo) * alLado,
    };
  }

  // ¿Ya terminaron de moverse todas las articulaciones?
  quieta() {
    return Object.values(this.articulaciones).every(
      (articulacion) => articulacion.espera <= 0 && articulacion.avance >= 1 && Math.abs(articulacion.resorte.velocidad) < 0.25
    );
  }
}
