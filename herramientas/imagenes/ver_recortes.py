"""Muestra, ampliados y con cuadrícula, los recortes del brazo de un día y avisa si en reposo no coinciden con el dibujo.

  python herramientas/imagenes/ver_recortes.py dia-11
  python herramientas/imagenes/ver_recortes.py            (todos los días que tienen brazo)

Por cada día guarda temp/recortes/<dia>.png con cuatro vistas de la misma zona:
  1. el dibujo original
  2. el fondo sin gatos ni brazo
  3. el fondo con el brazo y la manga vueltos a poner en su sitio (como se ve en reposo)
  4. lo mismo, con las diferencias respecto al original marcadas en rojo

y escribe dos medidas:
  piezas  cuánto se diferencian del original el brazo y la manga ya colocados.
          Si es alto, la pieza quedó corrida o deformada.
  borde   cuánto se diferencia lo que rodea a las piezas. Si es alto, alrededor
          quedó un resto del brazo o se borró de más.

Las piezas rígidas del cuerpo articulado (las de src/juegos/gatos/cuerpos.js) también se
colocan. Lo que lleva en la mano y las piernas del molino no, así que en el baño y el
molino «borde» sale alto sin que sea un fallo.
Los números de la cuadrícula son píxeles de la ilustración (el juego usa la mitad).
"""
import os
import re
import sys

import cv2
import numpy as np

from preparar_brazos import BRAZOS, mapa_de_la_tira

AVISO = 12  # diferencia media (de 0 a 255) a partir de la cual se avisa
MARGEN = 50  # cuánto dibujo se muestra alrededor de las piezas
SALIDA = 'temp/recortes'


def poner(lienzo, cobertura, pieza, x0, y0):
    """Pinta una pieza con transparencia sobre el lienzo, con su esquina en (x0, y0)."""
    alto, ancho = pieza.shape[:2]
    alfa = pieza[..., 3:].astype(np.float32) / 255
    zona = lienzo[y0:y0 + alto, x0:x0 + ancho]
    zona[:] = pieza[..., :3] * alfa + zona * (1 - alfa)
    cobertura[y0:y0 + alto, x0:x0 + ancho] = np.maximum(cobertura[y0:y0 + alto, x0:x0 + ancho], alfa[..., 0])


# Piezas rígidas del cuerpo, de atrás hacia adelante (los nombres son los de cuerpos.js).
ORDEN_DEL_CUERPO = ['cadera', 'brazoIzq', 'tronco', 'cabeza', 'cuelloBlusa', 'delante']


def piezas_del_cuerpo(clave):
    """Lee de cuerpos.js qué piezas rígidas tiene el cuerpo de ese día y dónde van
    (en píxeles del dibujo). Así se comprueba lo mismo que usa el juego."""
    texto = open('src/juegos/gatos/cuerpos.js', encoding='utf-8').read()
    inicio = texto.find(f"'{clave}': {{")
    if inicio < 0:
        return []
    fin = texto.find("\n  },", inicio)
    encontradas = {
        nombre: (imagen, round(float(x) * 2), round(float(y) * 2))
        for nombre, imagen, x, y in re.findall(r"(\w+): \{ imagen: '([^']+)', x: ([\d.]+), y: ([\d.]+)", texto[inicio:fin])
    }
    return [encontradas[nombre] for nombre in ORDEN_DEL_CUERPO if nombre in encontradas]


def enrollar_brazo(lienzo, cobertura, ficha, tira):
    """Devuelve el brazo de la tira a su sitio en el dibujo: lo contrario de recortarlo."""
    origen_x, origen_y = mapa_de_la_tira(ficha)
    columnas = min(tira.shape[1], origen_x.shape[1])
    tira, origen_x, origen_y = tira[:, :columnas], origen_x[:, :columnas], origen_y[:, :columnas]
    # Se trabaja al triple de tamaño para que al repartir los puntos no queden huecos.
    grande = lambda dato: cv2.resize(dato.astype(np.float32), None, fx=3, fy=3, interpolation=cv2.INTER_LINEAR)
    tira, xs, ys = grande(tira), np.rint(grande(origen_x)).astype(int), np.rint(grande(origen_y)).astype(int)
    dentro = (xs >= 0) & (xs < lienzo.shape[1]) & (ys >= 0) & (ys < lienzo.shape[0])
    alfa = tira[..., 3] / 255
    suma = np.zeros(lienzo.shape[:2] + (4,), np.float32)
    np.add.at(suma, (ys[dentro], xs[dentro]), np.dstack([tira[..., :3] * alfa[..., None], alfa])[dentro])
    veces = np.zeros(lienzo.shape[:2], np.float32)
    np.add.at(veces, (ys[dentro], xs[dentro]), 1)
    tocado = veces > 0
    alfa_final = np.zeros_like(veces)
    alfa_final[tocado] = suma[..., 3][tocado] / veces[tocado]
    color = suma[..., :3] / np.maximum(suma[..., 3:], 1e-6)
    lienzo[:] = color * alfa_final[..., None] + lienzo * (1 - alfa_final[..., None])
    cobertura[:] = np.maximum(cobertura, alfa_final)


def con_cuadricula(imagen, x0, y0, escala, titulo):
    vista = cv2.resize(imagen, None, fx=escala, fy=escala, interpolation=cv2.INTER_CUBIC)
    alto, ancho = vista.shape[:2]
    for x in range(x0 - x0 % 10 + 10, x0 + imagen.shape[1], 10):
        fuerte = x % 50 == 0
        cv2.line(vista, ((x - x0) * escala, 0), ((x - x0) * escala, alto), (0, 0, 0) if fuerte else (170, 170, 170), 1)
        if fuerte:
            cv2.putText(vista, str(x), ((x - x0) * escala + 3, 13), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 0, 255), 1)
    for y in range(y0 - y0 % 10 + 10, y0 + imagen.shape[0], 10):
        fuerte = y % 50 == 0
        cv2.line(vista, (0, (y - y0) * escala), (ancho, (y - y0) * escala), (0, 0, 0) if fuerte else (170, 170, 170), 1)
        if fuerte:
            cv2.putText(vista, str(y), (3, (y - y0) * escala + 13), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 0, 255), 1)
    franja = np.full((26, ancho, 3), 255, np.uint8)
    cv2.putText(franja, titulo, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (40, 40, 40), 1, cv2.LINE_AA)
    return np.vstack([franja, vista])


def revisar(clave):
    ficha = BRAZOS[clave]
    original = cv2.imread(f"public/ilustraciones/{ficha['archivo']}")
    fondo = cv2.imread(f'public/derivados/escenarios/{clave}-sin-gatos.jpg')
    armado = fondo.astype(np.float32)
    cobertura = np.zeros(fondo.shape[:2], np.float32)

    for imagen, x, y in piezas_del_cuerpo(clave):
        poner(armado, cobertura, cv2.imread(f'public/derivados/recortes/{imagen}.png', cv2.IMREAD_UNCHANGED), x, y)
    tira = cv2.imread(f'public/derivados/recortes/{clave}-brazo.png', cv2.IMREAD_UNCHANGED)
    enrollar_brazo(armado, cobertura, ficha, tira)
    if 'tapa' in ficha:
        tapa = cv2.imread(f'public/derivados/recortes/{clave}-tapa.png', cv2.IMREAD_UNCHANGED)
        if 'disco' in ficha['tapa']:
            cx, cy, radio = ficha['tapa']['disco']
            poner(armado, cobertura, tapa, cx - radio - 4, cy - radio - 4)
        else:
            poner(armado, cobertura, tapa, *ficha['tapa']['caja'][:2])
    armado = armado.astype(np.uint8)

    # Las dos medidas: sobre las piezas, y en el borde que las rodea.
    diferencia = np.abs(armado.astype(int) - original.astype(int)).max(axis=2)
    piezas = cobertura > 0.5
    cerca = cv2.dilate(piezas.astype(np.uint8), np.ones((17, 17), np.uint8)).astype(bool) & ~piezas
    en_piezas, en_borde = diferencia[piezas].mean(), diferencia[cerca].mean()

    ys, xs = np.nonzero(piezas)
    x0, y0 = max(0, xs.min() - MARGEN), max(0, ys.min() - MARGEN)
    x1, y1 = min(fondo.shape[1], xs.max() + MARGEN), min(fondo.shape[0], ys.max() + MARGEN)
    escala = max(2, round(420 / (x1 - x0)))
    marcado = armado.copy()
    marcado[(diferencia > 35) & (piezas | cerca)] = (0, 0, 255)
    vistas = [con_cuadricula(imagen[y0:y1, x0:x1], x0, y0, escala, titulo) for imagen, titulo in (
        (original, 'original'), (fondo, 'fondo'), (armado, 'armado en reposo'), (marcado, 'diferencias en rojo'))]
    os.makedirs(SALIDA, exist_ok=True)
    ruta = f'{SALIDA}/{clave}.png'
    cv2.imwrite(ruta, np.hstack(vistas))

    avisos = [nombre for nombre, valor in (('piezas', en_piezas), ('borde', en_borde)) if valor > AVISO]
    estado = 'REVISAR ' + ' y '.join(avisos) if avisos else 'bien'
    print(f'{clave}: piezas {en_piezas:.1f} · borde {en_borde:.1f} · {estado} · {ruta}')
    return not avisos


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    dias = sys.argv[1:] or list(BRAZOS)
    desconocidos = [dia for dia in dias if dia not in BRAZOS]
    if desconocidos:
        sys.exit(f"No hay brazo para {', '.join(desconocidos)}. Los que hay: {', '.join(BRAZOS)}")
    for dia in dias:
        revisar(dia)


if __name__ == '__main__':
    main()
