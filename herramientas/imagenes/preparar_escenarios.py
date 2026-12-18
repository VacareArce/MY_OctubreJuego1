"""Quita los gatos pintados de las ilustraciones que usa el nivel 1.

Por cada escenario aplica una lista de «parches» sobre la ilustración original
y guarda el resultado en public/derivados/escenarios/<clave>-sin-gatos.jpg.

Tipos de parche:
  difuminar  rellena con los colores de alrededor (para fondos suaves, de aerógrafo)
  copiar     copia trazo de otra parte del dibujo: desplazado (dx, dy), o repitiendo
             en espejo una franja vertical libre ('franja': (x0, x1)). Con 'fundir': True
             iguala además el tono con lo que rodea al parche
  color      pinta con el color que hay en un rectángulo de muestra
  radial     para algo redondo (una burbuja): rellena siguiendo su forma alrededor
             del centro, mezclando lo que hay a un lado y al otro de lo tapado

La zona de cada parche se describe con formas, en píxeles de la ilustración:
  ('elipse', cx, cy, rx, ry)   ('poli', [(x, y), ...])   ('rect', x0, y0, x1, y1)
Con 'solo': función, dentro de la zona solo se toca lo que esa función señale (la piel, lo amarillo…).

El día 1 tiene su propio script (preparar_dia01.py) porque además recorta a los gatos.

Uso:  python herramientas/imagenes/preparar_escenarios.py        (necesita opencv-python y numpy)
"""
import cv2
import numpy as np

def a_la_derecha_de(imagen, x):
    """Para «solo»: deja tocar únicamente lo que queda a la derecha de esa columna."""
    m = np.zeros(imagen.shape[:2], np.float32)
    m[:, x:] = 1
    return m


# La tapa del pozo del día 6 es un óvalo; esta es su mitad derecha (la que tapaba el gato).
MEDIO_OVALO_DEL_POZO = [(round(876 + 110 * np.cos(np.radians(g))), round(962 + 24 * np.sin(np.radians(g)))) for g in range(-90, 91, 10)]

ESCENARIOS = {
    'dia-07': ('dia-07-banera.jpeg', [
        # 1. La tabla de la repisa se rehace primero, repitiendo su parte libre. Así los
        #    parches de la pared, que se funden con su borde, ya no tocan al gato.
        {'tipo': 'copiar', 'zona': [('rect', 56, 286, 188, 335)], 'franja': (218, 262)},
        #    Justo debajo, solo entre los dos soportes (que no se tocan).
        {'tipo': 'copiar', 'zona': [('rect', 96, 333, 184, 348)], 'franja': (218, 262)},
        # 2. Gato de la repisa, su gorro y las burbujitas de al lado: pared copiada de la
        #    franja libre que hay a su derecha, fundida con el tono de alrededor.
        {'tipo': 'copiar', 'zona': [('rect', 44, 80, 216, 291)], 'franja': (222, 280), 'fundir': True},
        # 3. La cola que cuelga bajo la repisa: pared lisa, basta con difuminar.
        {'tipo': 'difuminar', 'zona': [('poli', [(98, 343), (184, 343), (180, 366), (162, 400), (98, 402)])]},
        # Gato dentro de la burbuja: se rellena siguiendo la burbuja alrededor de su centro,
        # para conservar sus brillos y su borde (ver rellenar_alrededor).
        {'tipo': 'radial', 'zona': [('elipse', 258, 536, 114, 80), ('elipse', 190, 488, 48, 52)],
         'centro': (262, 494), 'radio': 140},
    ]),
    'dia-11': ('dia-11-barco.jpeg', [
        # Gato de la canastilla y su sombrero: cielo por arriba, canasta por abajo.
        {'tipo': 'copiar', 'zona': [('elipse', 482, 248, 66, 38), ('poli', [(345, 302), (347, 272), (400, 250), (528, 253), (532, 302)])],
         'dx': 0, 'dy': -118},
        {'tipo': 'copiar', 'zona': [('rect', 346, 284, 524, 304)], 'dx': 0, 'dy': 20},
        # Gato pirata. Primero la franja donde se juntan vela, mar y casco: se repite la
        # que hay justo a la izquierda…
        {'tipo': 'copiar', 'zona': [('rect', 470, 866, 652, 906)], 'franja': (455, 470), 'suavizado': 2.5},
        # …después el casco, con su borde de arriba subiendo hacia la proa como en el dibujo
        # (así la raya de mar se va afinando hasta desaparecer junto a ella)…
        {'tipo': 'copiar', 'zona': [('poli', [(466, 900), (668, 890), (668, 962), (466, 962)])], 'dx': 0, 'dy': 62, 'suavizado': 1.6},
        # …y por último la vela de detrás, copiada de más arriba y fundida con la de
        # alrededor (que a estas alturas ya no tiene gato), para que no se note un recuadro.
        {'tipo': 'copiar', 'zona': [('poli', [(470, 792), (640, 792), (640, 872), (470, 872)])], 'dx': 0, 'dy': -106, 'x_espejo': 598,
         'fundir': True},
    ]),
    'dia-13': ('dia-13-molino.jpeg', [
        # Gato que salta junto al aspa.
        {'tipo': 'difuminar', 'zona': [('poli', [(450, 540), (468, 498), (500, 488), (545, 493), (558, 478), (592, 478),
                                                 (602, 503), (626, 498), (630, 546), (582, 562), (540, 588), (470, 602), (448, 582)])]},
        # Gato en la ventana del molino: se repite hacia abajo el crayón que se ve por
        # encima de él, corriéndolo de lado en cada vuelta para que las rayas sigan en diagonal.
        {'tipo': 'repetir_abajo', 'zona': [('poli', [(804, 594), (879, 594), (887, 690), (799, 690)])],
         'filas': (576, 597), 'columnas': (809, 862), 'inclinacion': 0.67, 'suavizado': 1.6},
        # Sus patas sobre el alféizar: se tapan con la madera de al lado.
        {'tipo': 'copiar', 'zona': [('rect', 820, 687, 868, 701)], 'franja': (801, 819)},
    ]),
    'dia-06': ('dia-06-ciruelas.jpeg', [
        # Gato echado en el pasto (con su sombra): pasto copiado de más arriba. La zona
        # termina antes del pie de ella, para no borrarle los dedos ni su sombra; lo que
        # quedaría más allá del pantalón se toma reflejado.
        {'tipo': 'copiar', 'zona': [('poli', [(62, 1160), (326, 1136), (326, 1300), (62, 1310)])],
         'dx': 0, 'dy': -156, 'x_espejo': 312},
        # Gato sobre el pozo. Primero la colina que tenía detrás.
        {'tipo': 'color', 'zona': [('rect', 880, 862, 996, 954)], 'muestra': (994, 880, 1012, 920)},
        # (Las orejas asomaban por encima de la colina: ahí va cielo.)
        {'tipo': 'color', 'zona': [('rect', 884, 844, 998, 861)], 'muestra': (1010, 832, 1040, 848), 'suavizado': 1.5},
        # Los ladrillos que tapaban sus patas: los del otro lado del pozo, en espejo,
        # para que las hileras sigan con la misma curva.
        {'tipo': 'copiar', 'zona': [('poli', [(884, 980), (982, 980), (982, 1026), (884, 1026)])],
         'dx': 0, 'dy': 0, 'x_espejo': 880, 'suavizado': 1.5},
        # Y la tapa del pozo: la mitad derecha de su óvalo, del color de la otra mitad.
        {'tipo': 'color', 'zona': [('poli', MEDIO_OVALO_DEL_POZO)], 'muestra': (790, 948, 830, 968), 'suavizado': 1.2},
        # Sus anillos, copiados en espejo de la otra mitad (solo lejos del tronco, para no duplicarlo).
        {'tipo': 'copiar', 'zona': [('poli', MEDIO_OVALO_DEL_POZO)], 'solo': lambda imagen: a_la_derecha_de(imagen, 918),
         'dx': 0, 'dy': 0, 'x_espejo': 876, 'suavizado': 2.0},
    ]),
}


def mascara(forma_imagen, zonas):
    m = np.zeros(forma_imagen[:2], np.uint8)
    for zona in zonas:
        if zona[0] == 'elipse':
            _, cx, cy, rx, ry = zona
            cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 1, cv2.FILLED)
        elif zona[0] == 'rect':
            _, x0, y0, x1, y1 = zona
            cv2.rectangle(m, (x0, y0), (x1, y1), 1, cv2.FILLED)
        else:
            cv2.fillPoly(m, [np.array(zona[1], np.int32)], 1)
    return m


def rellenar_alrededor(imagen, m, parche):
    """Rellena algo redondo (una burbuja) siguiendo su forma alrededor del centro.

    La burbuja se «desenrolla»: cada columna es una distancia al centro y cada
    fila un ángulo. En cada distancia, el tramo tapado se rellena mezclando el
    color que hay justo antes y justo después. Así el borde sigue siendo borde
    y el interior pasa con suavidad de un lado al otro, como en el dibujo.
    """
    cx, cy = parche['centro']
    radio = parche['radio']
    alto, ancho = m.shape
    columnas, filas = 2 * radio, 1080  # distancias y ángulos

    def desenrollar(dato, modo):
        return cv2.warpPolar(dato, (columnas, filas), (cx, cy), radio, cv2.WARP_POLAR_LINEAR | modo)

    polar = desenrollar(imagen, cv2.INTER_CUBIC).astype(np.float32)
    tapado = desenrollar(m * 255, cv2.INTER_NEAREST) > 0
    # Se gira un cuarto de vuelta para que el tramo tapado no quede partido en dos.
    giro = filas // 4
    polar = np.roll(polar, giro, axis=0)
    tapado = np.roll(tapado, giro, axis=0)

    inicio = np.full(columnas, -1)
    final = np.full(columnas, -1)
    antes = np.zeros((columnas, 3), np.float32)
    despues = np.zeros((columnas, 3), np.float32)
    completas = []
    for c in range(columnas):
        fila = np.where(tapado[:, c])[0]
        if len(fila) == 0:
            continue
        a0, a1 = fila.min() - 4, fila.max() + 4
        if a0 < 6 or a1 > filas - 7:  # tapado en todos los ángulos (muy cerca del centro)
            completas.append(c)
            continue
        inicio[c], final[c] = a0, a1
        antes[c] = polar[a0 - 5:a0 + 1, c].mean(axis=0)
        despues[c] = polar[a1:a1 + 6, c].mean(axis=0)
    primera = np.where(inicio >= 0)[0].min()
    for c in completas:  # usan los colores de la primera distancia que sí tiene bordes libres
        inicio[c], final[c], antes[c], despues[c] = 6, filas - 7, antes[primera], despues[primera]

    # Color «de base» de cada distancia: los dos extremos promediados y muy
    # suavizados, para que los brillos de los bordes no se vuelvan anillos.
    usadas = np.where(inicio >= 0)[0]
    base = (antes + despues) / 2
    base[usadas] = cv2.GaussianBlur(base[usadas].reshape(1, -1, 3), (61, 1), 0).reshape(-1, 3)

    for c in usadas:
        a0, a1 = inicio[c], final[c]
        t = np.linspace(0, 1, a1 - a0 + 1)[:, None]
        suave = t * t * (3 - 2 * t)
        extremos = antes[c] * (1 - suave) + despues[c] * suave
        centro = np.clip(np.sin(np.pi * t) * 1.6, 0, 1)  # lejos de los extremos manda el color de base
        polar[a0:a1 + 1, c] = extremos * (1 - centro) + base[c] * centro

    polar = np.clip(np.roll(polar, -giro, axis=0), 0, 255).astype(np.uint8)
    relleno = cv2.warpPolar(polar, (ancho, alto), (cx, cy), radio,
                            cv2.WARP_POLAR_LINEAR | cv2.WARP_INVERSE_MAP | cv2.INTER_CUBIC)
    relleno = cv2.GaussianBlur(relleno, (0, 0), 1.5).astype(np.float32)

    mezcla = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 3)
    ys, xs = np.mgrid[0:alto, 0:ancho]
    mezcla *= np.hypot(xs - cx, ys - cy) < radio - 3
    mezcla = mezcla[..., None]
    resultado = relleno * mezcla + imagen * (1 - mezcla)
    resultado += np.random.default_rng(7).normal(0, 1.2, resultado.shape) * mezcla  # un poco de grano
    return np.clip(resultado, 0, 255).astype(np.uint8)


def aplicar(imagen, parche):
    m = mascara(imagen.shape, parche['zona'])
    if 'solo' in parche:
        # Dentro de la zona, solo se toca lo que diga esta función (por ejemplo, la piel).
        m = (m * (parche['solo'](imagen) > 0.5)).astype(np.uint8)
    alto, ancho = m.shape

    if parche['tipo'] == 'difuminar':
        relleno = cv2.inpaint(imagen, m * 255, 7, cv2.INPAINT_TELEA)
        # Un poco de grano para que no quede liso como plástico.
        relleno = np.clip(relleno + np.random.default_rng(7).normal(0, 2.2, relleno.shape), 0, 255)
    elif parche['tipo'] == 'copiar':
        ys, xs = np.mgrid[0:alto, 0:ancho].astype(np.float32)
        if 'franja' in parche:
            # Repite en espejo una franja vertical libre (x0 a x1), para fondos parejos.
            x0, x1 = parche['franja']
            paso = xs % (2 * (x1 - x0))
            origen_x = x0 + np.where(paso < (x1 - x0), paso, 2 * (x1 - x0) - paso)
            origen_y = ys
            if 'sube' in parche:
                # El dibujo copiado sube «sube» píxeles de un extremo al otro de la zona.
                bx, _, bw, _ = cv2.boundingRect(m)
                origen_y = ys + parche['sube'] * np.clip((xs - bx) / bw, 0, 1)
        else:
            origen_x = np.minimum(xs + parche['dx'], parche.get('x_max', ancho - 1))
            if 'x_espejo' in parche:
                # Lo que quede más allá de esta columna se toma reflejado (no estirado), para conservar el trazo.
                eje = parche['x_espejo']
                origen_x = np.where(xs + parche['dx'] > eje, 2 * eje - (xs + parche['dx']), xs + parche['dx'])
            origen_y = ys + parche['dy']
        relleno = cv2.remap(imagen, origen_x.astype(np.float32), origen_y.astype(np.float32), cv2.INTER_LINEAR)
        if parche.get('fundir'):
            # Funde el parche con lo que lo rodea: iguala el tono en todo su borde,
            # para que no se note un recuadro donde el fondo cambia de color poco a poco.
            x, y, w, h = cv2.boundingRect(m)
            return cv2.seamlessClone(relleno, imagen, m * 255, (x + w // 2, y + h // 2), cv2.NORMAL_CLONE)
    elif parche['tipo'] == 'repetir_abajo':
        # Repite hacia abajo unas filas libres. En cada vuelta la muestra se corre
        # de lado («inclinacion» píxeles por fila), así un trazo en diagonal continúa
        # recto; lo que se sale por un lado vuelve a entrar por el otro. Cada fila se
        # ajusta al ancho de la muestra, por si la zona se ensancha hacia abajo.
        y0, y1 = parche['filas']
        c0, c1 = parche['columnas']
        ys, xs = np.mgrid[0:alto, 0:ancho].astype(np.float32)
        origen_y = y0 + (ys - y0) % (y1 - y0)
        origen_x = xs.copy()
        for fila in np.nonzero(m.any(axis=1))[0]:
            columnas = np.nonzero(m[fila])[0]
            izq, der = columnas[0], columnas[-1]
            en_muestra = (xs[fila] - izq) * (c1 - c0) / max(1, der - izq)
            corrido = (fila - origen_y[fila, 0]) * parche['inclinacion']
            origen_x[fila] = c0 + (en_muestra + corrido) % (c1 - c0)
        relleno = cv2.remap(imagen, origen_x.astype(np.float32), origen_y.astype(np.float32), cv2.INTER_LINEAR)
        relleno = cv2.GaussianBlur(relleno, (0, 0), 0.6)  # disimula las uniones entre vueltas
    elif parche['tipo'] == 'radial':
        return rellenar_alrededor(imagen, m, parche)
    else:
        x0, y0, x1, y1 = parche['muestra']
        color = np.median(imagen[y0:y1, x0:x1].reshape(-1, 3), axis=0)
        relleno = np.clip(color + np.random.default_rng(7).normal(0, 3, imagen.shape), 0, 255)

    # Borde difuminado para que no se note la unión.
    mezcla = cv2.GaussianBlur(m.astype(np.float32), (0, 0), parche.get('suavizado', 2.0))[..., None]
    return (relleno * mezcla + imagen * (1 - mezcla)).astype(np.uint8)


def main(dias=None):
    """Sin «dias» los prepara todos; con una lista (['dia-11']), solo esos."""
    for clave, (archivo, parches) in ESCENARIOS.items():
        if dias and clave not in dias:
            continue
        imagen = cv2.imread(f'public/ilustraciones/{archivo}')
        for parche in parches:
            imagen = aplicar(imagen, parche)
        cv2.imwrite(f'public/derivados/escenarios/{clave}-sin-gatos.jpg', imagen, [cv2.IMWRITE_JPEG_QUALITY, 93])
        print('listo', clave)


if __name__ == '__main__':
    main()
