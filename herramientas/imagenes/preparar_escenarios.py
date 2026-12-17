"""Quita los gatos pintados de las ilustraciones que usa el nivel 1.

Por cada escenario aplica una lista de «parches» sobre la ilustración original
y guarda el resultado en public/derivados/escenarios/<clave>-sin-gatos.jpg.

Tipos de parche:
  difuminar  rellena con los colores de alrededor (para fondos suaves, de aerógrafo)
  copiar     copia trazo de otra parte del dibujo: desplazado (dx, dy), o repitiendo
             en espejo una franja vertical libre ('franja': (x0, x1))
  color      pinta con el color que hay en un rectángulo de muestra
  radial     para algo redondo (una burbuja): repite alrededor del centro el aspecto
             que tiene en un sector libre (ángulos en grados; -90 es hacia arriba)

La zona de cada parche se describe con formas, en píxeles de la ilustración:
  ('elipse', cx, cy, rx, ry)   ('poli', [(x, y), ...])   ('rect', x0, y0, x1, y1)

El día 1 tiene su propio script (preparar_dia01.py) porque además recorta a los gatos.

Uso:  python herramientas/imagenes/preparar_escenarios.py        (necesita opencv-python y numpy)
"""
import cv2
import numpy as np

ESCENARIOS = {
    'dia-07': ('dia-07-banera.jpeg', [
        # Gato de la repisa, su gorro y las burbujitas de al lado: pared copiada de la franja libre.
        {'tipo': 'copiar', 'zona': [('rect', 46, 84, 216, 298)], 'franja': (220, 296)},
        # La tabla de la repisa se copia de su parte libre.
        {'tipo': 'copiar', 'zona': [('rect', 72, 295, 182, 340)], 'dx': 88, 'dy': 0},
        {'tipo': 'copiar', 'zona': [('rect', 62, 296, 82, 339)], 'dx': 30, 'dy': 0},
        # La cola que cuelga bajo la repisa.
        {'tipo': 'copiar', 'zona': [('poli', [(104, 340), (180, 340), (174, 362), (154, 390), (106, 392)])], 'franja': (224, 294)},
        # Gato dentro de la burbuja: la burbuja se completa copiando, a cada distancia
        # del centro, el color que tiene en su parte de arriba (que está libre).
        {'tipo': 'radial', 'zona': [('elipse', 258, 536, 112, 78), ('elipse', 190, 488, 46, 50)],
         'centro': (262, 494), 'radio': 126, 'sector': (-125, -55), 'suavizado': 6},
    ]),
    'dia-11': ('dia-11-barco.jpeg', [
        # Gato de la canastilla y su sombrero: cielo por arriba, canasta por abajo.
        {'tipo': 'copiar', 'zona': [('elipse', 482, 248, 66, 38), ('poli', [(345, 302), (347, 272), (400, 250), (528, 253), (532, 302)])],
         'dx': 0, 'dy': -118},
        {'tipo': 'copiar', 'zona': [('rect', 346, 284, 524, 304)], 'dx': 0, 'dy': 20},
        # Gato pirata: vela por arriba, casco por abajo.
        {'tipo': 'copiar', 'zona': [('poli', [(474, 792), (634, 792), (634, 876), (474, 895)])], 'dx': 0, 'dy': -106, 'x_max': 598},
        {'tipo': 'copiar', 'zona': [('poli', [(472, 890), (644, 871), (644, 962), (472, 962)])], 'dx': 0, 'dy': 62},
    ]),
    'dia-13': ('dia-13-molino.jpeg', [
        # Gato que salta junto al aspa.
        {'tipo': 'difuminar', 'zona': [('poli', [(450, 540), (468, 498), (500, 488), (545, 493), (558, 478), (592, 478),
                                                 (602, 503), (626, 498), (630, 546), (582, 562), (540, 588), (470, 602), (448, 582)])]},
        # Gato en la ventana del molino: se pinta con el color del fondo de la ventana.
        {'tipo': 'color', 'zona': [('poli', [(799, 590), (875, 588), (879, 689), (797, 691)])], 'muestra': (797, 592, 811, 650)},
    ]),
    'dia-06': ('dia-06-ciruelas.jpeg', [
        # Gato echado en el pasto (con su sombra): pasto copiado de más arriba.
        {'tipo': 'copiar', 'zona': [('poli', [(62, 1160), (320, 1150), (320, 1222), (382, 1228), (386, 1300), (62, 1310)])],
         'dx': 0, 'dy': -156, 'x_max': 312},
        # Gato sobre el pozo: colina, tapa del pozo y frente amarillo.
        {'tipo': 'color', 'zona': [('rect', 880, 850, 990, 928)], 'muestra': (994, 880, 1012, 920)},
        {'tipo': 'color', 'zona': [('rect', 880, 926, 986, 977)], 'muestra': (984, 936, 992, 956)},
        {'tipo': 'copiar', 'zona': [('rect', 882, 971, 990, 1024)], 'dx': -108, 'dy': 0},
        {'tipo': 'difuminar', 'zona': [('elipse', 982, 968, 13, 10)]},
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


def aplicar(imagen, parche):
    m = mascara(imagen.shape, parche['zona'])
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
        else:
            origen_x = np.minimum(xs + parche['dx'], parche.get('x_max', ancho - 1))
            origen_y = ys + parche['dy']
        relleno = cv2.remap(imagen, origen_x.astype(np.float32), origen_y.astype(np.float32), cv2.INTER_LINEAR)
    elif parche['tipo'] == 'radial':
        cx, cy = parche['centro']
        radio = parche['radio']
        desde, hasta = np.radians(parche['sector'])
        # Color típico a cada distancia del centro, mirando solo el sector libre.
        perfil = np.zeros((radio + 1, 3), np.float32)
        angulos = np.linspace(desde, hasta, 90)
        for r in range(radio + 1):
            xs_ = np.clip(np.round(cx + r * np.cos(angulos)).astype(int), 0, ancho - 1)
            ys_ = np.clip(np.round(cy + r * np.sin(angulos)).astype(int), 0, alto - 1)
            perfil[r] = np.median(imagen[ys_, xs_].astype(np.float32), axis=0)
        perfil = cv2.GaussianBlur(perfil.reshape(-1, 1, 3), (1, 13), 0).reshape(-1, 3)  # sin anillos marcados
        ys, xs = np.mgrid[0:alto, 0:ancho]
        distancia = np.hypot(xs - cx, ys - cy)
        dentro = distancia <= radio
        # Dentro del radio, el perfil; más lejos, se difumina como siempre.
        relleno = cv2.inpaint(imagen, (m & ~dentro.astype(np.uint8)) * 255, 7, cv2.INPAINT_TELEA).astype(np.float32)
        indice = np.clip(distancia, 0, radio)
        abajo = np.floor(indice).astype(int)
        arriba = np.minimum(abajo + 1, radio)
        peso = (indice - abajo)[..., None]
        anillo = perfil[abajo] * (1 - peso) + perfil[arriba] * peso
        relleno[dentro] = anillo[dentro]
        relleno = np.clip(relleno + np.random.default_rng(7).normal(0, 1.6, relleno.shape), 0, 255)
    else:
        x0, y0, x1, y1 = parche['muestra']
        color = np.median(imagen[y0:y1, x0:x1].reshape(-1, 3), axis=0)
        relleno = np.clip(color + np.random.default_rng(7).normal(0, 3, imagen.shape), 0, 255)

    # Borde difuminado para que no se note la unión.
    mezcla = cv2.GaussianBlur(m.astype(np.float32), (0, 0), parche.get('suavizado', 2.0))[..., None]
    return (relleno * mezcla + imagen * (1 - mezcla)).astype(np.uint8)


def main():
    for clave, (archivo, parches) in ESCENARIOS.items():
        imagen = cv2.imread(f'public/ilustraciones/{archivo}')
        for parche in parches:
            imagen = aplicar(imagen, parche)
        cv2.imwrite(f'public/derivados/escenarios/{clave}-sin-gatos.jpg', imagen, [cv2.IMWRITE_JPEG_QUALITY, 93])
        print('listo', clave)


if __name__ == '__main__':
    main()
