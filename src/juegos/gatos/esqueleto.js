// Matemática para mover un brazo con esqueleto. Aquí no hay nada de Phaser:
// solo puntos { x, y } y funciones que los calculan.
//
// La idea: no se animan ángulos. Se dice a dónde debe ir la MANO y de ahí
// sale todo lo demás:
//   1. un resorte lleva la mano hacia su destino con inercia (avanzarResorte);
//   2. con la mano y el hombro se calcula dónde queda el codo (resolverBrazo);
//   3. por hombro, codo y mano se traza una curva suave (curvaDelBrazo),
//      sobre la que después se estira el dibujo del brazo.

// ---------- Resorte amortiguado ----------
// rigidez       = qué tan fuerte tira hacia el destino (más alto, más rápido).
// amortiguacion = qué tanto se frena (más bajo, más rebote al llegar).

export function crearResorte(x, y, rigidez = 120, amortiguacion = 15) {
  return { x, y, vx: 0, vy: 0, rigidez, amortiguacion };
}

export function avanzarResorte(resorte, destino, segundos) {
  // Si la pestaña estuvo en segundo plano llega un salto de tiempo enorme:
  // se recorta para que el brazo no salga disparado.
  let restante = Math.min(segundos, 1 / 20);
  const paso = 1 / 240; // pasos pequeños para que el resorte sea estable
  while (restante > 0) {
    const dt = Math.min(paso, restante);
    restante -= dt;
    const ax = (destino.x - resorte.x) * resorte.rigidez - resorte.vx * resorte.amortiguacion;
    const ay = (destino.y - resorte.y) * resorte.rigidez - resorte.vy * resorte.amortiguacion;
    resorte.vx += ax * dt;
    resorte.vy += ay * dt;
    resorte.x += resorte.vx * dt;
    resorte.y += resorte.vy * dt;
  }
  return resorte;
}

// ---------- Cinemática inversa de dos huesos ----------
// Dados el hombro y dónde se quiere la mano, devuelve { codo, mano }.
// largoBrazo = hombro a codo; largoAntebrazo = codo a mano.
// lado = 1 o -1: hacia qué lado se dobla el codo.
// Si la mano queda más lejos de lo que alcanza el brazo, se estira hasta donde llega.

export function resolverBrazo(hombro, mano, largoBrazo, largoAntebrazo, lado = 1) {
  const dx = mano.x - hombro.x;
  const dy = mano.y - hombro.y;
  const pedida = Math.hypot(dx, dy) || 0.0001;
  const maxima = (largoBrazo + largoAntebrazo) * 0.999;
  const minima = Math.abs(largoBrazo - largoAntebrazo) + 0.5;
  const distancia = Math.min(maxima, Math.max(minima, pedida));

  // Dirección del hombro hacia la mano.
  const direccion = Math.atan2(dy, dx);
  // Ley de cosenos: ángulo en el hombro entre esa dirección y el brazo.
  const coseno = (largoBrazo ** 2 + distancia ** 2 - largoAntebrazo ** 2) / (2 * largoBrazo * distancia);
  const abertura = Math.acos(Math.min(1, Math.max(-1, coseno)));

  const anguloBrazo = direccion + lado * abertura;
  return {
    codo: {
      x: hombro.x + Math.cos(anguloBrazo) * largoBrazo,
      y: hombro.y + Math.sin(anguloBrazo) * largoBrazo,
    },
    mano: {
      x: hombro.x + Math.cos(direccion) * distancia,
      y: hombro.y + Math.sin(direccion) * distancia,
    },
  };
}

// ---------- Curva suave por las tres articulaciones ----------
// Devuelve «cantidad» puntos repartidos a distancias iguales desde el hombro
// hasta la mano. El codo se redondea (redondeo = qué tanto, de 0 a 1) para que
// el brazo se curve en vez de quebrarse.
// recorteMaximo = cuánto puede alejarse la curva de la esquina del codo, en píxeles.
// Sin ese tope, al cerrarse mucho el codo la curva corta camino y el brazo se encoge.
// reparto = en qué fracción del camino (0 a 1) va cada punto. Sin él, van a distancias
// iguales. Sirve para que un tramo del dibujo se apriete (escorzo) y otro no (la mano).

export function curvaDelBrazo(hombro, codo, mano, cantidad = 16, redondeo = 0.6, recorteMaximo = Infinity, reparto = null) {
  const recorte = recorteDelCodo(hombro, codo, mano, redondeo);
  if (recorte > recorteMaximo) redondeo *= recorteMaximo / recorte;

  // Puntos donde empieza y termina la curva del codo.
  const entra = mezclar(codo, hombro, redondeo);
  const sale = mezclar(codo, mano, redondeo);

  // Trazado fino: recta, curva (Bézier con el codo de control), recta.
  const fino = [];
  const PASOS = 24;
  for (let i = 0; i <= PASOS; i++) fino.push(mezclar(hombro, entra, i / PASOS));
  for (let i = 1; i <= PASOS; i++) {
    const t = i / PASOS;
    const a = mezclar(entra, codo, t);
    const b = mezclar(codo, sale, t);
    fino.push(mezclar(a, b, t));
  }
  for (let i = 1; i <= PASOS; i++) fino.push(mezclar(sale, mano, i / PASOS));

  // Se reparte en puntos equidistantes, para que el dibujo no se estire a tramos.
  const largos = [0];
  for (let i = 1; i < fino.length; i++) {
    largos.push(largos[i - 1] + Math.hypot(fino[i].x - fino[i - 1].x, fino[i].y - fino[i - 1].y));
  }
  const total = largos[largos.length - 1];
  const puntos = [];
  let tramo = 1;
  for (let i = 0; i < cantidad; i++) {
    const meta = total * (reparto ? reparto[i] : i / (cantidad - 1));
    while (tramo < fino.length - 1 && largos[tramo] < meta) tramo++;
    const ancho = largos[tramo] - largos[tramo - 1] || 1;
    puntos.push(mezclar(fino[tramo - 1], fino[tramo], (meta - largos[tramo - 1]) / ancho));
  }
  return puntos;
}

// Cuánto se aleja la curva de la esquina del codo (en píxeles): es la distancia
// del codo al punto medio de la curva. Crece cuanto más se cierra el codo.
export function recorteDelCodo(hombro, codo, mano, redondeo = 0.6) {
  const x = hombro.x - codo.x + (mano.x - codo.x);
  const y = hombro.y - codo.y + (mano.y - codo.y);
  return 0.25 * redondeo * Math.hypot(x, y);
}

// Punto intermedio entre a y b (t = 0 es a, t = 1 es b).
export function mezclar(a, b, t) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

// ---------- Ángulos: mover el brazo desde las articulaciones ----------
// En vez de llevar la mano y calcular el codo, se puede hacer al revés: cada
// articulación gira hasta su ángulo y la mano queda donde le toque. Así el
// hombro puede arrancar antes que el codo, como en un brazo de verdad.
//   hombro = hacia dónde apunta el brazo (ángulo absoluto, en radianes);
//   codo   = cuánto se dobla el antebrazo respecto al brazo.

// De una posición de la mano a los dos ángulos (usa la cinemática inversa de arriba).
export function angulosDelBrazo(hombro, mano, largoBrazo, largoAntebrazo, lado = 1) {
  const resuelto = resolverBrazo(hombro, mano, largoBrazo, largoAntebrazo, lado);
  const anguloHombro = Math.atan2(resuelto.codo.y - hombro.y, resuelto.codo.x - hombro.x);
  const anguloAntebrazo = Math.atan2(resuelto.mano.y - resuelto.codo.y, resuelto.mano.x - resuelto.codo.x);
  return { hombro: anguloHombro, codo: diferenciaDeAngulos(anguloHombro, anguloAntebrazo) };
}

// De los dos ángulos a dónde quedan el codo y la mano.
export function brazoDesdeAngulos(hombro, anguloHombro, anguloCodo, largoBrazo, largoAntebrazo) {
  const codo = {
    x: hombro.x + Math.cos(anguloHombro) * largoBrazo,
    y: hombro.y + Math.sin(anguloHombro) * largoBrazo,
  };
  const anguloAntebrazo = anguloHombro + anguloCodo;
  return {
    codo,
    mano: {
      x: codo.x + Math.cos(anguloAntebrazo) * largoAntebrazo,
      y: codo.y + Math.sin(anguloAntebrazo) * largoAntebrazo,
    },
    anguloAntebrazo,
  };
}

// Cuánto hay que girar para ir de un ángulo a otro por el camino corto (entre -π y π).
export function diferenciaDeAngulos(desde, hasta) {
  let giro = (hasta - desde) % (Math.PI * 2);
  if (giro > Math.PI) giro -= Math.PI * 2;
  if (giro < -Math.PI) giro += Math.PI * 2;
  return giro;
}

// Curva de «mínimo tirón»: cómo avanza un alcance humano entre 0 y 1.
// Arranca y termina con velocidad y aceleración nulas, sin sacudidas.
export function minimoTiron(t) {
  const u = Math.min(1, Math.max(0, t));
  return u * u * u * (10 - 15 * u + 6 * u * u);
}

// Resorte de un solo valor (un ángulo). Igual que el de arriba, pero en una dimensión.
export function crearResorteAngular(valor, rigidez = 260, amortiguacion = 24) {
  return { valor, velocidad: 0, rigidez, amortiguacion };
}

export function avanzarResorteAngular(resorte, meta, segundos) {
  let restante = Math.min(segundos, 1 / 20);
  const paso = 1 / 240;
  while (restante > 0) {
    const dt = Math.min(paso, restante);
    restante -= dt;
    const aceleracion = (meta - resorte.valor) * resorte.rigidez - resorte.velocidad * resorte.amortiguacion;
    resorte.velocidad += aceleracion * dt;
    resorte.valor += resorte.velocidad * dt;
  }
  return resorte;
}

// Gira un punto alrededor de un centro (ángulo en radianes; positivo = en el
// sentido de las agujas del reloj, porque en pantalla la «y» crece hacia abajo).
export function girar(punto, centro, angulo) {
  const dx = punto.x - centro.x;
  const dy = punto.y - centro.y;
  const coseno = Math.cos(angulo);
  const seno = Math.sin(angulo);
  return { x: centro.x + dx * coseno - dy * seno, y: centro.y + dx * seno + dy * coseno };
}
