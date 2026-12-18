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
  piel         True: dentro del contorno solo se toma lo que tiene color de piel (dibujos sin borde);
               o {'claro': n} para decir desde qué luminosidad cuenta como piel
  curvo        True: la tira se endereza siguiendo la curva del codo, como la dibuja el juego
  anchos       grosor de cada tramo, y el contorno se traza alrededor de los huesos
  visible      cuántos píxeles desde el hombro tapa la manga (ese tramo se rellena con piel)
  suavizado    qué tan difuso es el borde (más alto para dibujos de aerógrafo)
  tapa         caja y regla de color de la manga (con «dentro», solo lo que cae en ese polígono);
               o «disco» de piel sobre el hombro (opcional)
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
                   'quitar': [(486, 862), (520, 862), (522, 900), (486, 912)],
                   # Para que las aspas puedan girar solas: el palo va de un punto a otro (en la pieza).
                   'partir': {'palo': [(24, 114), (69, 70)], 'ancho': 4.5}},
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
        # Dentro del contorno solo se toma la piel: así no se cuelan el mar ni el casco.
        # («claro» = desde qué luminosidad cuenta: el casco es rojizo como la piel, pero más oscuro;
        # «sin_amarillo» deja fuera el borde de la blusa.)
        'piel': {'claro': 158, 'sin_amarillo': True},
        'visible': 60,
        'suavizado': 1.4,
        # La manga es una pieza aparte que gira con el brazo: lo amarillo dentro de «dentro».
        'tapa': {'caja': (784, 772, 844, 858), 'regla': amarillo,
                 'dentro': [(792, 778), (814, 778), (840, 836), (836, 856), (803, 856), (794, 848), (794, 812)]},
        'objeto': {'nombre': 'salvavidas-mini', 'tipo': 'elipse', 'forma': (262, 975, 50, 50), 'hueco': 21, 'escala': 2},
        'parches': [
            # La manga se quita del fondo (queda la vela de detrás), porque en el juego gira con el brazo.
            {'tipo': 'color', 'zona': [('poli', [(813, 788), (826, 806), (838, 836), (836, 854), (797, 854), (797, 834)])],
             'muestra': (824, 800, 842, 814), 'suavizado': 1.2},
            # Detrás del brazo, de arriba abajo: la punta de la vela, el mar y el casco.
            # Cada tramo repite lo que hay justo a su derecha, para que sus bordes sigan a la misma altura.
            {'tipo': 'copiar', 'zona': [('rect', 797, 843, 828, 863)], 'franja': (828, 838), 'suavizado': 1.6},
            {'tipo': 'copiar', 'zona': [('rect', 794, 859, 840, 912)], 'franja': (836, 846), 'suavizado': 1.6},
            # (Más abajo se copia de la izquierda, para no repetir el letrero «Día 11» ni tocarlo.)
            {'tipo': 'copiar', 'zona': [('rect', 795, 906, 826, 948)], 'dx': -50, 'dy': 0, 'suavizado': 1.5},
            # El otro antebrazo, que quedaba tapado, se termina con un extremo redondeado.
            {'tipo': 'color', 'zona': [('elipse', 795, 882, 13, 14)], 'muestra': (740, 876, 770, 890), 'suavizado': 1.4},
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
        'huesos': [(758, 886), (648, 984), (494, 908)],
        'grosor': 110,
        # El brazo es de aerógrafo, sin borde: se separa del fondo por su color
        # (rosado) dentro de esta zona, y no con un polígono a mano.
        'contorno': [(486, 890), (540, 880), (630, 934), (690, 884), (730, 850), (800, 900), (772, 940), (730, 1004),
                     (670, 1038), (616, 1030), (580, 1004), (514, 946), (474, 930)],
        'piel': True,
        'curvo': True,
        'visible': 0,
        'suavizado': 1.2,
        'tapa': {'disco': (756, 888, 44)},
        # La elipse va ajustada a la burbuja, para no llevarse espuma; y se le quita
        # lo que tenga color de piel (los dedos que asoman por debajo).
        'objeto': {'nombre': 'burbuja', 'tipo': 'elipse', 'forma': (496, 886, 34, 27), 'escala': 2, 'borde': 1.6,
                   'sin_piel': True},
        'parches': [
            # Donde estaba el brazo se repite una franja libre de la izquierda: así
            # continúan la espuma, el borde de la bañera y la bañera, con su trazo real.
            {'tipo': 'copiar', 'franja': (384, 416), 'suavizado': 3.5,
             'zona': [('poli', [(486, 892), (540, 882), (630, 906), (690, 888), (722, 872), (772, 928), (730, 1002),
                                (670, 1036), (616, 1028), (580, 1002), (514, 944), (474, 930)])]},
            {'tipo': 'difuminar', 'zona': [('elipse', 494, 888, 44, 38)]},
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


def alfa_de_piel(imagen, claro=140.0, sin_amarillo=False):
    """Cuánto «es piel» cada punto (0 a 1), por su color: la piel es rosada;
    la espuma tira a azul y la bañera a verde-amarillo."""
    lab = cv2.cvtColor(imagen, cv2.COLOR_BGR2LAB).astype(np.float32)
    rojizo = np.clip((lab[..., 1] - 130.5) / 6.0, 0, 1)
    no_azul = np.clip((lab[..., 2] - 121.0) / 5.0, 0, 1)
    claro = np.clip((lab[..., 0] - claro) / 20.0, 0, 1)  # fuera el pelo, que también es rojizo
    piel = rojizo * no_azul * claro
    if sin_amarillo:
        piel *= np.clip((168.0 - lab[..., 2]) / 10.0, 0, 1)
    piel = cv2.GaussianBlur(piel, (0, 0), 2.0)
    # El borde se deja suave pero sin dientes: se aprieta alrededor de la mitad.
    return np.clip((piel - 0.3) / 0.35, 0, 1)


def curva_del_brazo(hombro, codo, mano, redondeo=0.6, pasos=200):
    """La misma curva que usa el juego (curvaDelBrazo en esqueleto.js): recta,
    codo redondeado y recta. Devuelve puntos repartidos a la misma distancia."""
    hombro, codo, mano = (np.array(p, np.float64) for p in (hombro, codo, mano))
    entra = codo + (hombro - codo) * redondeo
    sale = codo + (mano - codo) * redondeo
    t = np.linspace(0, 1, pasos)[:, None]
    doblez = (1 - t) ** 2 * entra + 2 * (1 - t) * t * codo + t ** 2 * sale
    fino = np.vstack([hombro + (entra - hombro) * t, doblez[1:], sale + (mano - sale) * t[1:]])
    avance = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(fino, axis=0).T))])
    total = avance[-1]
    metas = np.arange(int(round(total))) * total / (int(round(total)) - 1)
    return np.column_stack([np.interp(metas, avance, fino[:, 0]), np.interp(metas, avance, fino[:, 1])])


def brazo_desenrollado(con_alfa, huesos, grosor):
    """Endereza el brazo siguiendo su curva, codo incluido: cada columna de la
    tira es un corte a través del brazo. Así el codo no queda con una costura."""
    puntos = curva_del_brazo(*huesos)
    direccion = np.gradient(puntos, axis=0)
    direccion /= np.hypot(direccion[:, 0], direccion[:, 1])[:, None]
    normal = np.column_stack([-direccion[:, 1], direccion[:, 0]])
    a_traves = (np.arange(grosor) - grosor / 2)[:, None]
    origen_x = (puntos[:, 0][None, :] + a_traves * normal[:, 0][None, :]).astype(np.float32)
    origen_y = (puntos[:, 1][None, :] + a_traves * normal[:, 1][None, :]).astype(np.float32)
    return cv2.remap(con_alfa, origen_x, origen_y, cv2.INTER_CUBIC)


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
    if ficha.get('piel'):
        # Dentro de la zona, solo lo que tiene color de piel.
        ajustes = ficha['piel'] if isinstance(ficha['piel'], dict) else {}
        silueta = (silueta * alfa_de_piel(imagen, **ajustes)).astype(np.uint8)
    con_alfa = np.dstack([imagen, silueta])

    # Un tramo por hueso (brazo y antebrazo), pegados uno tras otro.
    huesos = ficha['huesos']
    tramos, largos = [], []
    for a, b in zip(huesos, huesos[1:]):
        tira, largo = tramo_enderezado(con_alfa, a, b, ficha['grosor'])
        tramos.append(tira)
        largos.append(largo)
    tira = np.hstack(tramos)
    if ficha.get('curvo'):
        tira = brazo_desenrollado(con_alfa, huesos, ficha['grosor'])

    # El trozo que tapa la manga se rellena repitiendo la primera columna con piel.
    if ficha['visible'] > 0:
        primera = ficha['visible'] + 10
        tira[:, :primera] = tira[:, primera:primera + 1]
    cv2.imwrite(f'public/derivados/recortes/{clave}-brazo.png', tira)
    return largos


def recortar_tapa(clave, tapa, imagen):
    if 'disco' in tapa:
        # Sin manga: la tapa es un disco de piel sobre el hombro, que oculta la
        # unión cuando el brazo gira. Imprime dónde va, en píxeles del juego.
        cx, cy, radio = tapa['disco']
        x0, y0 = cx - radio - 4, cy - radio - 4
        trozo = imagen[y0:cy + radio + 4, x0:cx + radio + 4]
        disco = np.zeros(trozo.shape[:2], np.float32)
        cv2.circle(disco, (cx - x0, cy - y0), radio - 6, 1.0, cv2.FILLED)
        disco = cv2.GaussianBlur(disco, (0, 0), 4)
        alfa = (disco * alfa_de_piel(trozo) * 255).astype(np.uint8)
        cv2.imwrite(f'public/derivados/recortes/{clave}-tapa.png', np.dstack([trozo, alfa]))
        print(clave, 'tapa en (px del juego):', x0 / 2, y0 / 2)
        return
    x0, y0, x1, y1 = tapa['caja']
    trozo = imagen[y0:y1, x0:x1]
    hsv = cv2.cvtColor(trozo, cv2.COLOR_BGR2HSV).astype(int)
    forma = tapa['regla'](hsv[..., 0], hsv[..., 1], hsv[..., 2]).astype(np.uint8)
    if 'dentro' in tapa:  # solo la parte que cae dentro de este polígono
        limite = np.zeros_like(forma)
        cv2.fillPoly(limite, [np.array(tapa['dentro'], np.int32) - (x0, y0)], 1)
        forma &= limite
        print(clave, 'tapa en (px del juego):', x0 / 2, y0 / 2)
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
        if objeto.get('sin_piel'):
            alfa = (alfa * (1 - alfa_de_piel(trozo))).astype(np.uint8)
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

    if 'partir' in objeto:
        # Dos piezas del mismo tamaño: el palo, y las aspas sin el palo.
        (ax, ay), (bx, by) = objeto['partir']['palo']
        linea = np.zeros(pieza.shape[:2], np.float32)
        cv2.line(linea, (ax, ay), (bx, by), 1.0, int(round(objeto['partir']['ancho'] * 2)), cv2.LINE_AA)
        linea = cv2.GaussianBlur(linea, (0, 0), 0.8)
        for nombre, parte in (('palo', linea), ('aspas', 1 - linea)):
            trozo_parte = pieza.copy()
            trozo_parte[..., 3] = (pieza[..., 3] * parte).astype(np.uint8)
            cv2.imwrite(f"public/derivados/recortes/{objeto['nombre']}-{nombre}.png", trozo_parte)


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
