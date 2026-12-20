// El crédito de la artista: «ilustraciones de», el icono de Instagram y su cuenta con @.
// Al tocarlo se abre su perfil en una pestaña nueva.
import { INSTAGRAM, estiloTexto } from './config.js';
import { t } from './idioma.js';

const LADO = 96; // tamaño de la textura del icono

// Números «al azar» pero siempre iguales, para que el icono no cambie de una vez a otra.
function azarFijo(semilla) {
  let estado = semilla;
  return () => {
    estado = (estado * 16807) % 2147483647;
    return estado / 2147483647;
  };
}

// Icono de cámara dibujado como con crayones: cada forma se repasa varias
// veces con trazos temblorosos, y al final se le quitan granitos para que se
// vea el «papel» debajo, como pasa con la cera.
function crearIcono(escena) {
  if (escena.textures.exists('icono-instagram')) return;
  const textura = escena.textures.createCanvas('icono-instagram', LADO, LADO);
  const ctx = textura.getContext();
  const azar = azarFijo(11);
  const t = (cuanto) => (azar() - 0.5) * cuanto; // temblor de la mano

  // Colores de sus paletas, de abajo a la izquierda hacia arriba a la derecha.
  const colores = ctx.createLinearGradient(10, LADO - 10, LADO - 10, 10);
  colores.addColorStop(0, '#e0a93b');
  colores.addColorStop(0.35, '#d9737f');
  colores.addColorStop(0.7, '#8c6bb1');
  colores.addColorStop(1, '#7fa67a');

  ctx.strokeStyle = colores;
  ctx.fillStyle = colores;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // El cuerpo de la cámara: un cuadrado de esquinas redondas, repasado.
  const cuerpo = () => {
    const a = 14; // margen
    const b = LADO - 14;
    const r = 20; // qué tan redonda es la esquina
    ctx.beginPath();
    ctx.moveTo(a + r + t(3), a + t(3));
    ctx.lineTo(b - r + t(3), a + t(3));
    ctx.quadraticCurveTo(b + t(3), a + t(3), b + t(3), a + r + t(3));
    ctx.lineTo(b + t(3), b - r + t(3));
    ctx.quadraticCurveTo(b + t(3), b + t(3), b - r + t(3), b + t(3));
    ctx.lineTo(a + r + t(3), b + t(3));
    ctx.quadraticCurveTo(a + t(3), b + t(3), a + t(3), b - r + t(3));
    ctx.lineTo(a + t(3), a + r + t(3));
    ctx.quadraticCurveTo(a + t(3), a + t(3), a + r + t(3), a + t(3));
    ctx.stroke();
  };
  // El lente: un círculo que no cierra perfecto.
  const lente = () => {
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const angulo = (i / 13) * Math.PI * 2 + 0.4;
      const radio = 17 + t(2.5);
      const x = LADO / 2 + Math.cos(angulo) * radio;
      const y = LADO / 2 + Math.sin(angulo) * radio;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  // Varias pasadas: una gruesa y suave, y otras más finas encima.
  for (const [grosor, opacidad] of [[11, 0.55], [8, 0.6], [5, 0.5], [3, 0.45]]) {
    ctx.lineWidth = grosor;
    ctx.globalAlpha = opacidad;
    cuerpo();
    lente();
  }
  // El puntito del flash, como un garabato.
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(LADO - 31 + t(2), 29 + t(2));
  ctx.lineTo(LADO - 27 + t(2), 31 + t(2));
  ctx.lineTo(LADO - 30 + t(2), 27 + t(2));
  ctx.stroke();

  // El grano del papel: se borran muchos puntitos y unas rayitas en diagonal.
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 520; i++) {
    ctx.globalAlpha = 0.35 + azar() * 0.5;
    ctx.fillRect(azar() * LADO, azar() * LADO, 1 + azar() * 1.6, 1 + azar() * 1.6);
  }
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 34; i++) {
    const x = azar() * LADO;
    const y = azar() * LADO;
    ctx.globalAlpha = 0.25 + azar() * 0.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5 + azar() * 7, y - 4 - azar() * 6);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  textura.refresh();
}

// Crea el crédito centrado en (x, y). tamano = tamaño de la letra.
export function crearCredito(escena, x, y, tamano = 20) {
  crearIcono(escena);
  const texto = escena.add.text(0, 0, t('comun.credito'), estiloTexto(tamano, '#d9737f')).setOrigin(0, 0.5);
  const icono = escena.add.image(0, 0, 'icono-instagram').setScale((tamano * 1.55) / LADO);
  const cuenta = escena.add.text(0, 0, `@${INSTAGRAM}`, estiloTexto(tamano, '#8c6bb1')).setOrigin(0, 0.5);

  // Se acomodan en fila: texto, icono y cuenta, centrados en x.
  const espacio = 5;
  const ancho = texto.width + espacio + icono.displayWidth + 2 + cuenta.width;
  texto.x = -ancho / 2;
  icono.x = texto.x + texto.width + espacio + icono.displayWidth / 2;
  cuenta.x = icono.x + icono.displayWidth / 2 + 2;
  const credito = escena.add.container(x, y, [texto, icono, cuenta]);

  // Una zona invisible encima hace que todo el crédito sea un enlace.
  const zona = escena.add.rectangle(0, 0, ancho + 16, tamano * 1.7, 0xffffff, 0).setInteractive({ useHandCursor: true });
  credito.add(zona);
  zona.on('pointerover', () => credito.setScale(1.04));
  zona.on('pointerout', () => credito.setScale(1));
  zona.on('pointerdown', (puntero, lx, ly, evento) => {
    evento.stopPropagation();
    window.open(`https://www.instagram.com/${INSTAGRAM}/`, '_blank', 'noopener');
  });
  return credito;
}
