// Menú principal: título, marca de la artista y las tarjetas de nivel.
import Phaser from 'phaser';
import { ANCHO, ALTO, COLORES, MARCA, estiloTexto } from '../config.js';
import { ESCALA_CALCOMANIA } from '../utilidades/calcomanias.js';
import { nivelesCompletados } from '../utilidades/progreso.js';
import { crearRotulo } from '../utilidades/interfaz.js';

const NIVELES = [
  {
    numero: 1,
    escena: 'NivelBuscaGatos',
    miniatura: 'dia-01',
    titulo: '¿Dónde están los gatos?',
    descripcion: 'Encuentra a los dos gatos\nescondidos en cada día.',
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
];

export default class Menu extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.add.text(ANCHO / 2, 58, 'Días de gatos', estiloTexto(52)).setOrigin(0.5);
    this.add
      .text(ANCHO / 2, 104, `ilustraciones de ${MARCA}`, estiloTexto(24, '#d9737f'))
      .setOrigin(0.5);

    // Dos gatos de adorno que se balancean.
    const gatoIzq = this.add.image(52, 70, 'gato-banca').setScale(ESCALA_CALCOMANIA * 0.9).setAngle(-8);
    const gatoDer = this.add.image(ANCHO - 52, 70, 'gato-mago').setScale(ESCALA_CALCOMANIA * 0.8).setAngle(8);
    this.tweens.add({ targets: gatoIzq, angle: 6, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: gatoDer, angle: -6, duration: 1900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const album = crearRotulo(this, ANCHO / 2, 136, 'Álbum de postales', 18);
    album.list[0].setInteractive({ useHandCursor: true });
    album.list[0].on('pointerdown', () => this.scene.start('Album'));

    const completados = nivelesCompletados();
    NIVELES.forEach((nivel, i) => {
      this.crearTarjeta(nivel, 214 + i * 127, completados.includes(nivel.numero));
    });
  }

  crearTarjeta(nivel, y, completado) {
    const fondo = this.add
      .rectangle(0, 0, 480, 116, COLORES.crema)
      .setStrokeStyle(3, COLORES.cafe);
    const miniatura = this.add.image(-182, 0, nivel.miniatura).setDisplaySize(80, 100);
    const marco = this.add.rectangle(-182, 0, 80, 100).setStrokeStyle(2, COLORES.cafe);
    const numero = this.add.text(-126, -54, `Nivel ${nivel.numero}`, estiloTexto(18, '#d9737f'));
    const titulo = this.add.text(-126, -38, nivel.titulo, estiloTexto(26));
    const descripcion = this.add.text(-126, -4, nivel.descripcion, estiloTexto(18, '#8a6a4a'));

    const piezas = [fondo, miniatura, marco, numero, titulo, descripcion];
    if (completado) {
      piezas.push(this.add.text(212, -38, '★', estiloTexto(30, '#e0a93b')).setOrigin(0.5));
    }
    const tarjeta = this.add.container(ANCHO / 2, y, piezas);

    fondo.setInteractive({ useHandCursor: true });
    fondo.on('pointerover', () => tarjeta.setScale(1.03));
    fondo.on('pointerout', () => tarjeta.setScale(1));
    fondo.on('pointerdown', () => this.scene.start(nivel.escena));
  }
}
