// Crea las caras de burla y de sorpresa de un gato pintando encima de su recorte.
// Así el gato conserva el trazo original y solo cambian los ojos y la boca.

const GRIS_CONTORNO = '#3d3a3d';

// Copia el recorte a un lienzo nuevo y devuelve dónde pintar.
function copiar(escena, origen, clave) {
  const imagen = escena.textures.get(origen).getSourceImage();
  const textura = escena.textures.createCanvas(clave, imagen.width, imagen.height);
  const ctx = textura.getContext();
  ctx.drawImage(imagen, 0, 0);
  return { textura, ctx };
}

// Color del pelo, tomado de la mejilla del propio dibujo.
function colorDelPelo(ctx, gato) {
  const [x, y] = gato.ojos[0];
  const [r, g, b] = ctx.getImageData(x, y + gato.radioOjo * 1.6, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

// Tapa los ojos y la boca originales con el color del pelo.
function borrarCara(ctx, gato) {
  ctx.fillStyle = colorDelPelo(ctx, gato);
  for (const [x, y] of gato.ojos) {
    ctx.beginPath();
    ctx.ellipse(x, y, gato.radioOjo * 1.15, gato.radioOjo * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function crearSorpresa(escena, gato) {
  const { textura, ctx } = copiar(escena, gato.clave, `${gato.clave}-sorpresa`);
  const r = gato.radioOjo;
  borrarCara(ctx, gato);

  // Ojos muy abiertos.
  for (const [x, y] of gato.ojos) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = GRIS_CONTORNO;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = GRIS_CONTORNO;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  // Boca en «o».
  const [bx, by] = gato.boca;
  ctx.fillStyle = GRIS_CONTORNO;
  ctx.beginPath();
  ctx.ellipse(bx, by + r * 0.3, r * 0.45, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  textura.refresh();
}

function crearBurla(escena, gato) {
  const { textura, ctx } = copiar(escena, gato.clave, `${gato.clave}-burla`);
  const r = gato.radioOjo;
  borrarCara(ctx, gato);

  // Ojos apretados de risa: «> <».
  ctx.strokeStyle = GRIS_CONTORNO;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  gato.ojos.forEach(([x, y], i) => {
    const lado = i === 0 ? 1 : -1; // cada ojo apunta hacia la nariz
    ctx.beginPath();
    ctx.moveTo(x - lado * r * 0.6, y - r * 0.5);
    ctx.lineTo(x + lado * r * 0.5, y);
    ctx.lineTo(x - lado * r * 0.6, y + r * 0.5);
    ctx.stroke();
  });
  // Lengua afuera.
  const [bx, by] = gato.boca;
  ctx.fillStyle = '#e8879a';
  ctx.strokeStyle = '#b85c6e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(bx - r * 0.45, by - 2, r * 0.9, r * 1.25, r * 0.45);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx, by + 2);
  ctx.lineTo(bx, by + r * 0.8);
  ctx.stroke();
  textura.refresh();
}

// Crea las dos caras que falten (si hay imagen generada, se respeta).
export function crearCaras(escena, gato) {
  if (!escena.textures.exists(`${gato.clave}-sorpresa`)) crearSorpresa(escena, gato);
  if (!escena.textures.exists(`${gato.clave}-burla`)) crearBurla(escena, gato);
}
