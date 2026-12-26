// Mueve una cosa de un punto a otro en un arco: lo usan los objetos que vuelan a la bandeja y el gato que salta.
import Phaser from 'phaser';

// Lleva `cosa` (algo que ya está en la escena) desde donde está hasta `hasta` ({ x, y }, en la pantalla).
//   arco      = cuánto sube a mitad de camino, en píxeles, para que no vaya en línea recta;
//   duracion  = milisegundos que tarda;
//   escala    = (opcional) a qué escala llega; si no se dice, no cambia;
//   alTerminar = (opcional) qué hacer al llegar.
export function moverEnArco(escena, cosa, hasta, { arco, duracion, escala = cosa.scale, alTerminar }) {
  const desde = { x: cosa.x, y: cosa.y, escala: cosa.scale };
  const { Linear } = Phaser.Math;
  escena.tweens.addCounter({
    from: 0,
    to: 1,
    duration: duracion,
    ease: 'Sine.easeInOut',
    onUpdate: (tween) => {
      const avance = tween.getValue();
      cosa.setPosition(Linear(desde.x, hasta.x, avance), Linear(desde.y, hasta.y, avance) - Math.sin(Math.PI * avance) * arco);
      cosa.setScale(Linear(desde.escala, escala, avance));
    },
    onComplete: () => alTerminar?.(),
  });
}
