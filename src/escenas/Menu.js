// Menú principal: título, marca de la artista y las tarjetas de nivel.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, MARCA, estiloTexto } from '../config.js';
import { ESCALA_CALCOMANIA } from '../utilidades/calcomanias.js';
import { nivelesCompletados } from '../utilidades/progreso.js';
import { crearRotulo } from '../utilidades/interfaz.js';

const NIVELES = [
  {
    numero: 1,
    escena: 'NivelAtrapaGatos',
    miniatura: 'dia-01',
    titulo: '¿Dónde están los gatos?',
    descripcion: 'Atrápalos cuando se asomen.\nCada pantalla es más difícil.',
  },
  {
    numero: 2,
    escena: 'NivelCosecha',
    miniatura: 'dia-06',
    titulo: 'La cosecha',
    descripcion: 'Atrapa las ciruelas con la canasta.\n¡Cuidado con lo que tumba el gato!',
  },
  {
    numero: 3,
    escena: 'NivelPocion',
    miniatura: 'dia-04',
    titulo: 'La poción',
    descripcion: 'Echa al caldero solo el\ningrediente que pide la receta.',
  },
  {
    numero: 4,
    escena: 'Jardin',
    miniatura: 'dia-09',
    titulo: 'El jardín',
    descripcion: 'Siembra, riega y cosecha para\nllenar el álbum de postales.',
  },
  {
    numero: 5,
    escena: 'NivelPesca',
    miniatura: 'dia-11',
    titulo: 'La pesca',
    descripcion: 'Lanza el anzuelo y no dejes escapar\nal pez. ¡Completa la libreta!',
  },
];

export default class Menu extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    // Al volver al menú, el nivel 1 empieza otra vez desde la primera pantalla.
    this.registry.remove('atrapa.ronda');
    this.add.text(ANCHO / 2, 40, 'Días de gatos', estiloTexto(46)).setOrigin(0.5);
    this.add
      .text(ANCHO / 2, 77, `ilustraciones de ${MARCA}`, estiloTexto(24, '#d9737f'))
      .setOrigin(0.5);

    // Dos gatos de adorno que se balancean.
    const gatoIzq = this.add.image(52, 52, 'gato-banca').setScale(ESCALA_CALCOMANIA * 0.9).setAngle(-8);
    const gatoDer = this.add.image(ANCHO - 52, 52, 'gato-mago').setScale(ESCALA_CALCOMANIA * 0.8).setAngle(8);
    this.tweens.add({ targets: gatoIzq, angle: 6, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: gatoDer, angle: -6, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const album = crearRotulo(this, ANCHO / 2, 107, 'Álbum de postales', 18);
    album.list[0].setInteractive({ useHandCursor: true });
    album.list[0].on('pointerdown', () => this.scene.start('Album'));

    const completados = nivelesCompletados();
    NIVELES.forEach((nivel, i) => {
      this.crearTarjeta(nivel, 174 + i * 104, completados.includes(nivel.numero));
    });
  }

  crearTarjeta(nivel, y, completado) {
    const fondo = this.add
      .rectangle(0, 0, 480, 98, COLORES.crema)
      .setStrokeStyle(3, COLORES.cafe);
    const miniatura = this.add.image(-190, 0, nivel.miniatura).setDisplaySize(68, 85);
    const marco = this.add.rectangle(-190, 0, 68, 85).setStrokeStyle(2, COLORES.cafe);
    const numero = this.add.text(-142, -47, `Nivel ${nivel.numero}`, estiloTexto(18, '#d9737f'));
    const titulo = this.add.text(-142, -33, nivel.titulo, estiloTexto(25));
    const descripcion = this.add.text(-142, -3, nivel.descripcion, estiloTexto(17, '#8a6a4a')).setLineSpacing(-3);

    const piezas = [fondo, miniatura, marco, numero, titulo, descripcion];
    if (completado) {
      piezas.push(this.add.text(214, -30, '★', estiloTexto(30, '#e0a93b')).setOrigin(0.5));
    }
    const tarjeta = this.add.container(ANCHO / 2, y, piezas);

    fondo.setInteractive({ useHandCursor: true });
    fondo.on('pointerover', () => tarjeta.setScale(1.03));
    fondo.on('pointerout', () => tarjeta.setScale(1));
    fondo.on('pointerdown', () => this.scene.start(nivel.escena));
  }
}
