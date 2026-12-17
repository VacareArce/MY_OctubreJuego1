"""Prepara el brazo de la protagonista en cada ilustración del nivel 1.

Por cada escenario de BRAZOS genera:
  public/derivados/recortes/<dia>-brazo.png   el brazo enderezado en una tira horizontal (hombro → punta de la mano)
  public/derivados/recortes/<dia>-tapa.png    la manga, para dibujarla encima del hombro (si tiene)
  public/derivados/recortes/<objeto>.png      lo que ofrece para recuperar una vida
y quita el brazo de public/derivados/escenarios/<dia>-sin-gatos.jpg.

Orden para regenerar todo desde cero:
  python herramientas/imagenes/preparar_escenarios.py     (quita los gatos)
  python herramientas/imagenes/preparar_brazos.py         (quita los brazos y recorta las piezas)
El día 1 tiene su propio script (preparar_dia01.py).

Cada ficha:
  archivo      ilustración original
  huesos       puntos por donde pasa el brazo: hombro, codo (si está doblado) y punta de la mano
  grosor       alto de la tira, en píxeles
  contorno     polígono del brazo visible en el dibujo; o bien
  anchos       grosor de cada tramo, y el contorno se traza alrededor de los huesos
  visible      cuántos píxeles desde el hombro tapa la manga (ese tramo se rellena con piel)
  suavizado    qué tan difuso es el borde (más alto para dibujos de aerógrafo)
  tapa         caja y regla de color de la manga (opcional)
  objeto       qué se recorta para ofrecer
  parches      cómo se rellena el fondo al quitar el brazo (mismos tipos que preparar_escenarios.py)
"""
import cv2
import numpy as np

from preparar_escenarios import aplicar

amarillo = lambda t, s, v: (t >= 12) & (t <= 32) & (s >= 120)
fucsia = lambda t, s, v: ((t >= 160) | (t <= 6)) & (s >= 110)
lila = lambda t, s, v: (t >= 120) & (t <= 178) & (s >= 14)

BRAZOS = {
    'dia-13': {
        'archivo': 'dia-13-molino.jpeg',
        'huesos': [(368, 772), (508, 888)],
        'grosor': 46,
        'contorno': [(398, 772), (432, 808), (472, 848), (500, 864), (516, 876), (518, 896), (500, 908),
                     (486, 892), (450, 878), (410, 848), (380, 802), (384, 778)],
        'visible': 30,
        'suavizado': 1.2,
        'tapa': {'caja': (330, 715, 412, 812), 'regla': lila},
        'objeto': {'nombre': 'rehilete', 'tipo': 'oscuro', 'caja': (498, 756, 646, 898), 'limite': 186,
                   'quitar': [(486, 862), (520, 862), (522, 900), (486, 912)]},
        'parches': [
            {'tipo': 'difuminar', 'zona': [('poli', [(394, 766), (436, 804), (476, 842), (520, 868), (524, 900), (500, 914),
                                                     (480, 898), (446, 884), (404, 852), (376, 806), (380, 772)]),
                                           ('rect', 498, 754, 648, 900)]},
        ],
    },
    'dia-11': {
        'archivo': 'dia-11-barco.jpeg',
        'huesos': [(810, 790), (816, 938)],
        'grosor': 44,
        'contorno': [(799, 846), (826, 846), (827, 886), (838, 904), (832, 930), (818, 941), (804, 930), (798, 900)],
        'visible': 60,
        'suavizado': 1.4,
        'tapa': {'caja': (640, 770, 852, 864), 'regla': amarillo},
        'objeto': {'nombre': 'salvavidas-mini', 'tipo': 'elipse', 'forma': (262, 975, 50, 50), 'hueco': 21, 'escala': 2},
        'parches': [
            {'tipo': 'copiar', 'zona': [('rect', 796, 844, 838, 888)], 'dx': 38, 'dy': 0},
            # El otro antebrazo, que quedaba tapado, se termina con un extremo redondeado.
            {'tipo': 'color', 'zona': [('elipse', 806, 879, 22, 11)], 'muestra': (740, 876, 770, 890)},
            {'tipo': 'copiar', 'zona': [('rect', 795, 886, 842, 946)], 'dx': -50, 'dy': 0},
        ],
    },
    'dia-06': {
        'archivo': 'dia-06-ciruelas.jpeg',
        'huesos': [(560, 572), (574, 694), (424, 806)],
        'grosor': 50,
        'anchos': [42, 28],  # grosor del brazo y del antebrazo (el contorno sale de los huesos)
        'visible': 34,
        'suavizado': 0.9,
        'tapa': {'caja': (518, 515, 616, 616), 'regla': lambda t, s, v: amarillo(t, s, v) | fucsia(t, s, v)},
        'objeto': {'nombre': 'ciruela-suelta', 'tipo': 'elipse', 'forma': (860, 521, 24, 24), 'escala': 3},
        'parches': [
            {'tipo': 'color', 'zona': [('poli', [(542, 601), (593, 601), (596, 700), (588, 716), (546, 692)])],
             'muestra': (603, 690, 613, 706)},
            {'tipo': 'copiar', 'zona': [('poli', [(564, 681), (414, 793), (410, 797), (431, 826), (586, 710)])], 'dx': 0, 'dy': 48},
        ],
    },
    'dia-07': {
        'archivo': 'dia-07-banera.jpeg',
        'huesos': [(748, 884), (641, 988), (500, 902)],
        'grosor': 50,
        'contorno': [(722, 862), (770, 890), (700, 975), (655, 1008), (628, 1004), (600, 980), (520, 922), (492, 912),
                     (494, 892), (530, 890), (628, 958), (660, 940)],
        'visible': 0,
        'suavizado': 2.2,
        'objeto': {'nombre': 'burbuja', 'tipo': 'elipse', 'forma': (478, 888, 37, 33), 'escala': 2, 'borde': 2.5},
        'parches': [
            {'tipo': 'difuminar', 'zona': [('poli', [(712, 846), (786, 888), (712, 992), (660, 1026), (618, 1020), (586, 994),
                                                     (514, 938), (476, 924), (478, 878), (536, 872), (626, 938), (648, 922)]),
                                           ('elipse', 478, 888, 48, 44)]},
        ],
    },
}


def tramo_enderezado(con_alfa, a, b, grosor):
    """Gira el dibujo para que el tramo a→b quede horizontal y lo recorta en una tira."""
    largo = float(np.hypot(b[0] - a[0], b[1] - a[1]))
    angulo = np.degrees(np.arctan2(b[1] - a[1], b[0] - a[0]))
    giro = cv2.getRotationMatrix2D(a, angulo, 1.0)
    giro[0, 2] -= a[0]
    giro[1, 2] -= a[1] - grosor / 2
    return cv2.warpAffine(con_alfa, giro, (int(round(largo)), grosor), flags=cv2.INTER_CUBIC), largo


def recortar_brazo(clave, ficha, imagen):
    silueta = np.zeros(imagen.shape[:2], np.uint8)
    if 'contorno' in ficha:
        cv2.fillPoly(silueta, [np.array(ficha['contorno'], np.int32)], 255)
    else:
        # Sin contorno medido: una línea gruesa a lo largo de cada hueso.
        puntos = ficha['huesos']
        for (a, b), ancho in zip(zip(puntos, puntos[1:]), ficha['anchos']):
            cv2.line(silueta, a, b, 255, ancho, cv2.LINE_AA)
    silueta = cv2.GaussianBlur(silueta, (0, 0), ficha['suavizado'])
    con_alfa = np.dstack([imagen, silueta])

    # Un tramo por hueso (brazo y antebrazo), pegados uno tras otro.
    huesos = ficha['huesos']
    tramos, largos = [], []
    for a, b in zip(huesos, huesos[1:]):
        tira, largo = tramo_enderezado(con_alfa, a, b, ficha['grosor'])
        tramos.append(tira)
        largos.append(largo)
    tira = np.hstack(tramos)

    # El trozo que tapa la manga se rellena repitiendo la primera columna con piel.
    if ficha['visible'] > 0:
        primera = ficha['visible'] + 10
        tira[:, :primera] = tira[:, primera:primera + 1]
    cv2.imwrite(f'public/derivados/recortes/{clave}-brazo.png', tira)
    return largos


def recortar_tapa(clave, tapa, imagen):
    x0, y0, x1, y1 = tapa['caja']
    trozo = imagen[y0:y1, x0:x1]
    hsv = cv2.cvtColor(trozo, cv2.COLOR_BGR2HSV).astype(int)
    forma = tapa['regla'](hsv[..., 0], hsv[..., 1], hsv[..., 2]).astype(np.uint8)
    forma = cv2.morphologyEx(forma, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    forma = cv2.morphologyEx(forma, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # Solo la mancha más grande.
    cantidad, etiquetas, datos, _ = cv2.connectedComponentsWithStats(forma)
    if cantidad > 1:
        forma = (etiquetas == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    alfa = cv2.GaussianBlur(forma.astype(np.float32) * 255, (0, 0), 0.9).astype(np.uint8)
    cv2.imwrite(f'public/derivados/recortes/{clave}-tapa.png', np.dstack([trozo, alfa]))


def recortar_objeto(objeto, imagen):
    if objeto['tipo'] == 'elipse':
        cx, cy, rx, ry = objeto['forma']
        m = 3
        trozo = imagen[cy - ry - m:cy + ry + m, cx - rx - m:cx + rx + m]
        alfa = np.zeros(trozo.shape[:2], np.uint8)
        cv2.ellipse(alfa, (rx + m, ry + m), (rx, ry), 0, 0, 360, 255, cv2.FILLED)
        if 'hueco' in objeto:  # un aro, como el salvavidas
            cv2.circle(alfa, (rx + m, ry + m), objeto['hueco'], 0, cv2.FILLED)
        alfa = cv2.GaussianBlur(alfa, (0, 0), objeto.get('borde', 1.0))
    else:
        # 'oscuro': se queda con los trazos más oscuros que el fondo (el rehilete).
        x0, y0, x1, y1 = objeto['caja']
        trozo = imagen[y0:y1, x0:x1]
        brillo = cv2.cvtColor(trozo, cv2.COLOR_BGR2HSV)[..., 2]
        forma = (brillo < objeto['limite']).astype(np.uint8)
        forma = cv2.morphologyEx(forma, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        if 'quitar' in objeto:  # fuera la mano que lo sostiene
            cv2.fillPoly(forma, [np.array(objeto['quitar'], np.int32) - (x0, y0)], 0)
        forma = cv2.morphologyEx(forma, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        alfa = cv2.GaussianBlur(forma.astype(np.float32) * 255, (0, 0), 0.8).astype(np.uint8)
    escala = objeto.get('escala', 1)
    pieza = cv2.resize(np.dstack([trozo, alfa]), None, fx=escala, fy=escala, interpolation=cv2.INTER_CUBIC)
    cv2.imwrite(f"public/derivados/recortes/{objeto['nombre']}.png", pieza)


def main():
    for clave, ficha in BRAZOS.items():
        original = cv2.imread(f"public/ilustraciones/{ficha['archivo']}")
        largos = recortar_brazo(clave, ficha, original)
        if 'tapa' in ficha:
            recortar_tapa(clave, ficha['tapa'], original)
        recortar_objeto(ficha['objeto'], original)

        ruta = f'public/derivados/escenarios/{clave}-sin-gatos.jpg'
        escenario = cv2.imread(ruta)
        for parche in ficha['parches']:
            escenario = aplicar(escenario, parche)
        cv2.imwrite(ruta, escenario, [cv2.IMWRITE_JPEG_QUALITY, 93])
        print(clave, 'huesos (px del juego):', ' + '.join(f'{l / 2:.1f}' for l in largos))


if __name__ == '__main__':
    main()
