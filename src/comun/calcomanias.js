// Crea una «calcomanía»: un recorte ovalado de una ilustración con borde blanco.
// Así los personajes y objetos del juego conservan el trazo original.

const BORDE = 8; // grosor del borde blanco, en píxeles de la textura
const NITIDEZ = 2; // la textura se crea al doble para que no se vea borrosa

export function crearCalcomania(escena, datos) {
  const { clave, origen, x, y, rx, ry, ancho } = datos;

  const anchoTextura = Math.round(ancho * NITIDEZ);
  const altoTextura = Math.round((anchoTextura * ry) / rx);

  const textura = escena.textures.createCanvas(clave, anchoTextura, altoTextura);
  const ctx = textura.getContext();
  const ilustracion = escena.textures.get(origen).getSourceImage();

  const cx = anchoTextura / 2;
  const cy = altoTextura / 2;

  // 1. Óvalo blanco (el borde de la calcomanía).
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx, cy, cx, cy, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Dentro, el trozo de la ilustración.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, cx - BORDE, cy - BORDE, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    ilustracion,
    x - rx, y - ry, rx * 2, ry * 2, // qué parte se recorta
    BORDE, BORDE, anchoTextura - BORDE * 2, altoTextura - BORDE * 2 // dónde se pinta
  );
  ctx.restore();

  textura.refresh();
}

// Las calcomanías se crean al doble de tamaño; con esta escala se ven al tamaño pedido.
export const ESCALA_CALCOMANIA = 1 / NITIDEZ;

// Gotita de agua dibujada con código (no existe en las ilustraciones).
// La usan el jardín y sus reglas; se crea una sola vez, al arrancar.
export function crearGota(escena) {
  if (escena.textures.exists('gota')) return;
  const g = escena.make.graphics({ add: false });
  g.fillStyle(0x6fb3d9);
  g.fillTriangle(12, 0, 2, 18, 22, 18);
  g.fillCircle(12, 20, 10);
  g.lineStyle(2, 0xffffff);
  g.strokeCircle(12, 20, 10);
  g.generateTexture('gota', 24, 32);
  g.destroy();
}
