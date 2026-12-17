// Corazones de vida pintados «a mano»: el relleno es un trozo de crayón tomado
// de una ilustración, con contorno irregular y algún hueco sin pintar, como
// cuando se colorea con lápiz. Los usan el nivel de los gatos, la cosecha y la poción.
// De dónde se toma el crayón: la blusa de la chica del día 1 (rojo rosado).
// Las medidas están en píxeles de la ilustración original.
const ORIGEN = { clave: 'dia-01', x: 500, y: 630, lado: 110 };
const ANCHO_TEXTURA = 96;
const ALTO_TEXTURA = 88;
const ANCHO_EN_JUEGO = 27;

// Números «al azar» pero siempre iguales, para que los corazones no cambien de una vez a otra.
function azarFijo(semilla) {
  let estado = semilla;
  return () => {
    estado = (estado * 16807) % 2147483647;
    return estado / 2147483647;
  };
}

// El contorno del corazón, con un temblor pequeño para que no sea perfecto.
function trazarCorazon(ctx, azar, temblor) {
  const t = () => (azar() - 0.5) * temblor;
  const w = ANCHO_TEXTURA;
  const h = ALTO_TEXTURA;
  ctx.beginPath();
  ctx.moveTo(w / 2 + t(), h * 0.3 + t());
  ctx.bezierCurveTo(w * 0.42 + t(), h * 0.06 + t(), w * 0.06 + t(), h * 0.08 + t(), w * 0.08 + t(), h * 0.4 + t());
  ctx.bezierCurveTo(w * 0.1 + t(), h * 0.62 + t(), w * 0.34 + t(), h * 0.78 + t(), w / 2 + t(), h * 0.93 + t());
  ctx.bezierCurveTo(w * 0.66 + t(), h * 0.78 + t(), w * 0.9 + t(), h * 0.62 + t(), w * 0.92 + t(), h * 0.4 + t());
  ctx.bezierCurveTo(w * 0.94 + t(), h * 0.08 + t(), w * 0.58 + t(), h * 0.06 + t(), w / 2 + t(), h * 0.3 + t());
  ctx.closePath();
}

function crearTexturas(escena) {
  if (escena.textures.exists('corazon')) return;
  const ilustracion = escena.textures.get(ORIGEN.clave).getSourceImage();

  // --- Corazón lleno ---
  const lleno = escena.textures.createCanvas('corazon', ANCHO_TEXTURA, ALTO_TEXTURA);
  let ctx = lleno.getContext();
  let azar = azarFijo(7);

  ctx.save();
  trazarCorazon(ctx, azar, 3);
  ctx.clip();
  // 1. El crayón de la ilustración.
  ctx.drawImage(ilustracion, ORIGEN.x, ORIGEN.y, ORIGEN.lado, ORIGEN.lado, 0, 0, ANCHO_TEXTURA, ALTO_TEXTURA);
  // 2. Un velo rosado para que sea del color de las vidas, dejando ver el grano.
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ea6f86';
  ctx.fillRect(0, 0, ANCHO_TEXTURA, ALTO_TEXTURA);
  // 3. Trazos de lápiz en diagonal, unos más claros y otros más oscuros.
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = azar() * ANCHO_TEXTURA * 1.3 - 14;
    const largo = 26 + azar() * 40;
    ctx.globalAlpha = 0.1 + azar() * 0.16;
    ctx.strokeStyle = azar() < 0.5 ? '#fff0f2' : '#a8324c';
    ctx.lineWidth = 2 + azar() * 3;
    ctx.beginPath();
    ctx.moveTo(x, azar() * ALTO_TEXTURA);
    ctx.lineTo(x + largo * 0.55, azar() * ALTO_TEXTURA - largo * 0.5);
    ctx.stroke();
  }
  // 4. Huequitos sin pintar, sobre todo cerca del borde.
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = '#fff8e7';
  for (let i = 0; i < 9; i++) {
    const angulo = azar() * Math.PI * 2;
    const lejos = 0.62 + azar() * 0.3;
    ctx.beginPath();
    ctx.ellipse(
      ANCHO_TEXTURA / 2 + Math.cos(angulo) * ANCHO_TEXTURA * 0.4 * lejos,
      ALTO_TEXTURA * 0.48 + Math.sin(angulo) * ALTO_TEXTURA * 0.38 * lejos,
      1.5 + azar() * 2.5, 1 + azar() * 1.5, azar() * 3, 0, Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
  // 5. El contorno, repasado dos veces como con lápiz.
  contorno(ctx, azar, 1);
  lleno.refresh();

  // --- Corazón vacío: solo el contorno, más pálido ---
  const vacio = escena.textures.createCanvas('corazon-vacio', ANCHO_TEXTURA, ALTO_TEXTURA);
  ctx = vacio.getContext();
  azar = azarFijo(7);
  trazarCorazon(ctx, azar, 3);
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#fff8e7';
  ctx.fill();
  contorno(ctx, azar, 0.55);
  vacio.refresh();
}

function contorno(ctx, azar, opacidad) {
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#a8324c';
  for (const [grosor, alfa, temblor] of [[4, 0.85, 3], [2, 0.5, 6]]) {
    ctx.globalAlpha = alfa * opacidad;
    ctx.lineWidth = grosor;
    trazarCorazon(ctx, azar, temblor);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Fila de corazones alineada a la derecha.
//   const vidas = new Corazones(escena, xDerecha, y, 4);
//   vidas.mostrar(3);   // tres llenos y uno vacío
export class Corazones {
  constructor(escena, xDerecha, y, total) {
    crearTexturas(escena);
    this.escena = escena;
    this.x = xDerecha; // (lo usa la opción de vida para saber a dónde vuela el objeto)
    this.y = y;
    this.llenos = total;
    const paso = ANCHO_EN_JUEGO + 3;
    this.imagenes = Array.from({ length: total }, (_, i) =>
      escena.add
        .image(xDerecha - ANCHO_EN_JUEGO / 2 - (total - 1 - i) * paso, y, 'corazon')
        .setScale(ANCHO_EN_JUEGO / ANCHO_TEXTURA)
        .setAngle(i % 2 === 0 ? -5 : 4) // un poco torcidos, como dibujados
        .setDepth(20)
    );
  }

  // Deja «cuantos» corazones llenos; el resto quedan en contorno.
  mostrar(cuantos) {
    this.imagenes.forEach((imagen, i) => {
      const lleno = i < cuantos;
      const cambio = imagen.texture.key !== (lleno ? 'corazon' : 'corazon-vacio');
      imagen.setTexture(lleno ? 'corazon' : 'corazon-vacio');
      // Un pequeño latido en el que cambia.
      if (cambio) {
        const escala = ANCHO_EN_JUEGO / ANCHO_TEXTURA;
        this.escena.tweens.add({ targets: imagen, scale: { from: escala * 1.5, to: escala }, duration: 260, ease: 'Back.easeOut' });
      }
    });
    this.llenos = cuantos;
  }
}
