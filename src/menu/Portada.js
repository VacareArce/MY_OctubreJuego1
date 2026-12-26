// Portada de un minijuego, de la campaña o de la aventura de acertijos: se ve al elegirlo en el menú. Desde aquí se puede
// empezar, leer las reglas o elegir nivel (si tiene). El engranaje abre el
// modo desarrollador, con ayudas para probar y ajustar.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, LETRA, estiloTexto } from '../comun/config.js';
import { crearBoton, crearBotonMenu, ENTRE_BOTONES } from '../comun/interfaz.js';
import { Carteles, mostrarInstructivo } from '../comun/carteles.js';
import { nivelesCompletados, nivelAlcanzado, borrarNivelAlcanzado } from '../comun/progreso.js';
import { activa, cambiar, borrarGuardado } from '../comun/desarrollo.js';
import { t } from '../comun/idioma.js';
import { estaCompleto, minijuego, menuDe } from './minijuegos.js';

export default class Portada extends Phaser.Scene {
  constructor() {
    super('Portada');
  }

  // datos.juego = clave del minijuego (o de la campaña, o de la aventura de acertijos).
  init(datos) {
    this.juego = minijuego(datos.juego);
  }

  create() {
    const juego = this.juego;
    const cx = ANCHO / 2;
    // Por si se salió con un cartel abierto: los relojes en marcha.
    this.time.paused = false;
    this.carteles = new Carteles(this);

    // Un minijuego y la campaña vuelven a la lista de minijuegos; la aventura de acertijos, al menú principal.
    crearBotonMenu(this, 62, 28, menuDe(juego.clave), t('menu.volver'));
    this.crearEngranaje();

    // La ilustración del minijuego, con su marco.
    this.add.rectangle(cx, 186, 212, 262, 0xffffff).setStrokeStyle(4, COLORES.cafe);
    const imagen = this.add.image(cx, 186, juego.miniatura).setDisplaySize(200, 250);
    this.tweens.add({ targets: imagen, angle: { from: -1, to: 1 }, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    if (estaCompleto(juego)) {
      this.add.text(cx + 112, 66, '★', estiloTexto(40, '#e0a93b')).setOrigin(0.5).setStroke('#fff8e7', 6);
    }

    this.add.text(cx, 348, t(juego.titulo), estiloTexto(38)).setOrigin(0.5);
    this.add
      .text(cx, 400, t(juego.descripcion), { ...estiloTexto(LETRA.chica, '#8a6a4a'), align: 'center', wordWrap: { width: 470 } })
      .setOrigin(0.5)
      .setLineSpacing(-4);

    // Botones: Empezar, Reglas y, si el minijuego los tiene, Niveles.
    const botones = [
      [t('menu.empezar'), () => this.empezar(0)],
      [t('comun.reglas'), () => this.mostrarReglas()],
    ];
    if (juego.niveles) botones.push([t('menu.nivelesTitulo'), () => this.mostrarNiveles()]);
    const primero = botones.length === 3 ? 464 : 486;
    botones.forEach(([texto, alPulsar], i) => crearBoton(this, cx, primero + i * ENTRE_BOTONES, texto, alPulsar, 260));

    this.cameras.main.fadeIn(250, 247, 236, 214);
  }

  // Abre el minijuego en un nivel (0 = el primero).
  empezar(nivel) {
    const juego = this.juego;
    const destino = juego.niveles?.[nivel]?.escena;
    if (destino) {
      this.scene.start(destino);
      return;
    }
    // Los niveles sin escena propia son rondas de la escena principal.
    // (Las dos aventuras no tienen niveles: no necesitan este dato.)
    if (juego.niveles) this.registry.set('atrapa.ronda', nivel);
    this.scene.start(juego.clave);
  }

  mostrarReglas() {
    // mostrarInstructivo traduce el título y los pasos; aquí solo se cambia el botón,
    // que desde la portada cierra el cartel («Entendido») en vez de empezar.
    mostrarInstructivo(this.carteles, { ...this.juego.reglas, boton: t('comun.entendido') });
  }

  // ---------- Niveles ----------

  mostrarNiveles() {
    const juego = this.juego;
    const cx = ANCHO / 2;
    const abiertos = activa('todosLosNiveles') ? juego.niveles.length - 1 : this.nivelDisponible();
    this.carteles.abrir();

    const alto = 150 + juego.niveles.length * 70;
    const arriba = ALTO / 2 - alto / 2;
    const piezas = [
      this.add.rectangle(cx, ALTO / 2, 400, alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
      this.add.text(cx, arriba + 42, t('menu.nivelesTitulo'), estiloTexto(34, '#5a3418')).setOrigin(0.5),
    ];

    juego.niveles.forEach((nivel, i) => {
      const y = arriba + 110 + i * 70;
      const abierto = i <= abiertos;
      const fondo = this.add.rectangle(cx, y, 340, 60, abierto ? 0xffffff : COLORES.papel).setStrokeStyle(2, COLORES.cafe);
      const miniatura = this.add.image(cx - 136, y, nivel.miniatura).setDisplaySize(42, 52);
      const numero = this.add.text(cx - 100, y, `${i + 1}`, estiloTexto(28, abierto ? '#d9737f' : '#c9b08f')).setOrigin(0, 0.5);
      const nombre = this.add
        .text(cx - 72, y, abierto ? t(nivel.nombre) : t('menu.nivelBloqueado'), estiloTexto(22, abierto ? '#5a3418' : '#b39a7c'))
        .setOrigin(0, 0.5);
      if (!abierto) miniatura.setAlpha(0.35);
      piezas.push(fondo, miniatura, numero, nombre);

      if (abierto) {
        fondo.setInteractive({ useHandCursor: true });
        fondo.on('pointerdown', () => this.empezar(i));
      }
    });

    piezas.push(crearBoton(this, cx, arriba + alto - 40, t('comun.cerrar'), () => this.carteles.cerrar(), 160));
    this.carteles.poner(piezas);
  }

  // Hasta qué nivel se puede entrar: el más alto al que ya se llegó.
  nivelDisponible() {
    return nivelAlcanzado(this.juego.clave);
  }

  // ---------- Modo desarrollador ----------

  crearEngranaje() {
    // Discreto: pequeño y a medio tono.
    const engranaje = this.add
      .text(ANCHO - 28, 28, '⚙', { fontFamily: 'sans-serif', fontSize: '26px', color: '#7a4a2b' })
      .setOrigin(0.5)
      .setAlpha(0.5)
      .setPadding(8)
      .setInteractive({ useHandCursor: true });
    engranaje.on('pointerover', () => engranaje.setAlpha(1));
    engranaje.on('pointerout', () => engranaje.setAlpha(0.5));
    engranaje.on('pointerdown', () => this.mostrarDesarrollo());
  }

  mostrarDesarrollo() {
    // Sin `numeros`, su estrella sale de su partida guardada, que ya se borra con lo demás.
    const { desarrollo, reglas, numeros = [] } = this.juego;
    const cx = ANCHO / 2;
    this.carteles.abrir();

    const filas = desarrollo.interruptores.length + 2; // interruptores + dos acciones
    const alto = 170 + filas * 52;
    const arriba = ALTO / 2 - alto / 2;
    const piezas = [
      this.add.rectangle(cx, ALTO / 2, 440, alto, COLORES.crema).setStrokeStyle(4, COLORES.cafe),
      this.add.text(cx, arriba + 38, 'Modo desarrollador', estiloTexto(30, '#5a3418')).setOrigin(0.5),
      this.add.text(cx, arriba + 70, 'Ayudas para probar. Se apagan al cerrar la pestaña.', estiloTexto(LETRA.desarrollo, '#8a6a4a')).setOrigin(0.5),
    ];

    let y = arriba + 114;
    const fila = (texto, etiqueta, alPulsar) => {
      const nombre = this.add.text(cx - 196, y, texto, estiloTexto(LETRA.desarrollo, '#5a3418')).setOrigin(0, 0.5);
      const fondo = this.add.rectangle(cx + 160, y, 76, 34, COLORES.papel).setStrokeStyle(2, COLORES.cafe);
      const valor = this.add.text(cx + 160, y - 1, etiqueta, estiloTexto(LETRA.desarrollo, '#5a3418')).setOrigin(0.5);
      fondo.setInteractive({ useHandCursor: true });
      fondo.on('pointerdown', () => alPulsar(fondo, valor));
      piezas.push(nombre, fondo, valor);
      y += 52;
      return { fondo, valor };
    };

    // Interruptores: sí / no.
    for (const [clave, texto] of desarrollo.interruptores) {
      const pintar = ({ fondo, valor }) => {
        const encendido = activa(clave);
        valor.setText(encendido ? 'sí' : 'no');
        fondo.setFillStyle(encendido ? COLORES.verde : COLORES.papel);
      };
      const piezasFila = fila(t(texto), '', () => {
        cambiar(clave, !activa(clave));
        pintar(piezasFila);
      });
      pintar(piezasFila);
    }

    // Acciones.
    fila('Volver a mostrar las reglas al entrar', 'hacer', (fondo, valor) => {
      borrarGuardado([reglas.llave]);
      valor.setText('listo');
    });
    fila('Borrar lo guardado de este minijuego', 'borrar', (fondo, valor) => {
      borrarGuardado(desarrollo.guardado);
      desarrollo.alBorrar?.(); // lo que ese juego recuerde además fuera del navegador
      borrarNivelAlcanzado(this.juego.clave); // los niveles abiertos de este minijuego
      // También la estrella de completado.
      try {
        const completados = nivelesCompletados().filter((numero) => !numeros.includes(numero));
        localStorage.setItem('dias-de-gatos.completados', JSON.stringify(completados));
      } catch {
        // Nada que hacer.
      }
      valor.setText('listo');
    });

    piezas.push(crearBoton(this, cx, arriba + alto - 38, 'Cerrar', () => this.scene.restart({ juego: this.juego.clave }), 160));
    this.carteles.poner(piezas);
  }
}
