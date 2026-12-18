// Revisa las poses de los brazos: dice cuánto se dobla el codo en cada una y avisa si alguna es incómoda.
//
// Uso:  node herramientas/revisar_poses.mjs [dia-NN ...]
//
// Por cada pose imprime:
//   codo   = ángulo entre el brazo y el antebrazo (180° = estirado, 0° = plegado del todo);
//   brazo  = hacia dónde apunta el brazo desde el hombro (0° = derecha, 90° = abajo);
// y al final, cuánto llegan a girar el hombro y el codo entre todas las poses.
// Avisos: codo muy cerrado, brazo estirado al límite, pose fuera de alcance, o una
// articulación que casi no se mueve (el brazo se vería como una bisagra).
import { ESQUELETOS } from '../src/juegos/gatos/esqueletos.js';
import { angulosDelBrazo, diferenciaDeAngulos } from '../src/juegos/gatos/esqueleto.js';

const CODO_CERRADO = 45; // grados: por debajo, el codo está demasiado plegado
const CODO_ESTIRADO = 174; // grados: por encima, el brazo está al límite
const GIRO_MINIMO = 8; // grados: si una articulación gira menos que esto en toda la secuencia, avisa

const grados = (radianes) => (radianes * 180) / Math.PI;
const pedidos = process.argv.slice(2);
const dias = pedidos.length ? pedidos : Object.keys(ESQUELETOS);
let avisos = 0;

for (const dia of dias) {
  const datos = ESQUELETOS[dia];
  if (!datos) {
    console.log(`No hay esqueleto para «${dia}». Los que hay: ${Object.keys(ESQUELETOS).join(', ')}`);
    process.exitCode = 1;
    continue;
  }
  const { hombro, largoBrazo, largoAntebrazo, poses } = datos;
  const alcance = largoBrazo + largoAntebrazo;
  console.log(`\n${dia}  (brazo ${largoBrazo} + antebrazo ${largoAntebrazo} = ${alcance.toFixed(1)} px)`);

  const hombros = [];
  const codos = [];
  for (const [nombre, pose] of Object.entries(poses)) {
    const angulos = angulosDelBrazo(hombro, pose, largoBrazo, largoAntebrazo, datos.lado);
    const codo = 180 - Math.abs(grados(angulos.codo));
    const distancia = Math.hypot(pose.x - hombro.x, pose.y - hombro.y);
    const notas = [];
    if (distancia > alcance) notas.push('no alcanza desde el hombro del dibujo (normal si el cuerpo también se mueve)');
    else if (codo < CODO_CERRADO) notas.push('AVISO: codo muy cerrado');
    else if (codo > CODO_ESTIRADO) notas.push('AVISO: brazo estirado al límite');
    if (notas.some((nota) => nota.startsWith('AVISO'))) avisos++;
    if (distancia <= alcance) {
      hombros.push(angulos.hombro);
      codos.push(angulos.codo);
    }
    console.log(
      `  ${nombre.padEnd(13)} mano (${pose.x}, ${pose.y})  codo ${codo.toFixed(0).padStart(3)}°  brazo ${grados(angulos.hombro).toFixed(0).padStart(4)}°  ${notas.join(' · ')}`
    );
  }

  // Cuánto llega a girar cada articulación entre todas las poses (respecto al reposo).
  const recorrido = (valores) => {
    if (!valores.length) return 0;
    const giros = valores.map((valor) => grados(diferenciaDeAngulos(valores[0], valor)));
    return Math.max(...giros) - Math.min(...giros);
  };
  const giroHombro = recorrido(hombros);
  const giroCodo = recorrido(codos);
  const quieta = [];
  if (giroHombro < GIRO_MINIMO) quieta.push('el hombro casi no se mueve');
  if (giroCodo < GIRO_MINIMO) quieta.push('el codo casi no se mueve');
  if (quieta.length) avisos++;
  console.log(
    `  en total: el hombro gira ${giroHombro.toFixed(0)}° y el codo ${giroCodo.toFixed(0)}°${quieta.length ? `  AVISO: ${quieta.join(' y ')}` : ''}`
  );
}

console.log(avisos ? `\n${avisos} aviso(s). Un aviso no siempre es un error: hay que mirar la pose.` : '\nSin avisos.');
