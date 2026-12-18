"""Prepara el cuerpo articulado de la protagonista (por ahora, la del día 13).

Separa a la protagonista del dibujo y la parte en piezas, para que el juego
pueda moverla como una marioneta (agacharse a recoger un rehilete):
  public/derivados/recortes/<dia>-tronco.png      cabeza, pelo y blusa
  public/derivados/recortes/<dia>-brazo-izq.png   el brazo que cuelga
  public/derivados/recortes/<dia>-cadera.png      la parte alta del pantalón
  public/derivados/recortes/<dia>-pierna-izq.png  cada pierna, enderezada en una tira
  public/derivados/recortes/<dia>-pierna-der.png  (cadera → rodilla → pie)
  public/derivados/recortes/rehilete-suelo.png    el rehilete clavado junto a su pie
y la quita de public/derivados/escenarios/<dia>-sin-gatos.jpg.

Orden para regenerar todo desde cero (lo hace solo herramientas/imagenes/regenerar.py):
  python herramientas/imagenes/preparar_escenarios.py   (quita los gatos)
  python herramientas/imagenes/preparar_brazos.py       (quita el brazo que ofrece)
  python herramientas/imagenes/preparar_cuerpos.py      (quita el resto del cuerpo)

Al terminar imprime, en píxeles del juego, dónde va cada pieza: esos números
se copian en src/juegos/gatos/cuerpos.js.
"""
import cv2
import numpy as np

from preparar_escenarios import aplicar
from preparar_brazos import brazo_desenrollado

CUERPOS = {
    'dia-13': {
        'archivo': 'dia-13-molino.jpeg',
        # Silueta aproximada: dentro de ella se busca a la protagonista por sus colores.
        'silueta': [(300, 520), (345, 525), (385, 555), (400, 600), (398, 640), (392, 680), (402, 720), (408, 760),
                    (402, 800), (400, 880), (408, 905), (450, 960), (500, 1060), (530, 1150), (545, 1200), (550, 1235),
                    (500, 1250), (468, 1232), (398, 1152), (344, 1062), (336, 1010), (335, 1100), (325, 1200),
                    (335, 1265), (340, 1300), (275, 1312), (255, 1270), (225, 1250), (215, 1100), (215, 1035),
                    (195, 1030), (190, 900), (195, 830), (205, 780), (212, 740), (225, 640), (245, 560)],
        # Los pies son color piel sobre un camino casi del mismo color: se marcan a mano.
        'pies': [[(266, 1244), (334, 1250), (344, 1296), (280, 1312), (260, 1290)],
                 [(470, 1196), (546, 1196), (552, 1240), (478, 1248)]],
        'cintura': 905,  # hasta dónde llega la blusa (y); de ahí para abajo es pantalón
        'entrepierna': 1000,  # desde esta altura las dos piernas ya están separadas
        'division': [(337, 1000), (318, 1320)],  # línea que separa una pierna de la otra
        'brazo_izq': (190, 826, 256, 1036),  # caja del brazo que cuelga (solo lo que sea piel)
        'munon': (384, 772, 426, 862),  # aquí asoma la piel del otro brazo: se quita (ya es pieza aparte)
        'cadera': {'arriba': 888, 'abajo': 1018, 'desvanece': 34},  # tramo de pantalón que tapa la unión de las piernas
        # Huesos de cada pierna: cadera, rodilla y planta del pie.
        'piernas': {
            'izq': {'huesos': [(282, 935), (289, 1120), (290, 1306)], 'grosor': 170},
            'der': {'huesos': [(352, 935), (432, 1090), (512, 1242)], 'grosor': 170},
        },
        # Cómo se rellena el fondo detrás de ella.
        'fondo': {
            'franja_cielo': (178, 192),  # columnas libres a su izquierda, por encima del horizonte
            'franja_campo': (160, 192),  # y por debajo (más ancha, para que el trazo no se repita; sin tocar la firma)
            'horizonte': 640,  # un poco por encima del horizonte, donde las dos franjas son cielo
            'borde_camino': [(394, 945), (215, 1035)],  # por dónde sigue el borde del camino detrás de ella
            'camino_desde_x': 214,  # a la izquierda de aquí vuelve a ser campo
            'nube': (404, 648),  # la nube se refleja alrededor de esta x, hasta esta y
            'nube_ancho': 62,
            'muestra_camino': (440, 955, 520, 1010),
        },
        # El rehilete del suelo que recoge: caja donde está.
        'rehilete': (548, 1162, 668, 1318),
    },
}


def colores(imagen):
    """Reglas de color de la protagonista (pelo, piel, blusa y pantalón)."""
    lab = cv2.cvtColor(cv2.GaussianBlur(imagen, (0, 0), 1.0), cv2.COLOR_BGR2LAB).astype(int)
    claro, rojizo, amarillo = lab[..., 0], lab[..., 1], lab[..., 2]
    return {
        'pelo': claro < 70,
        'piel': (rojizo >= 131) & (amarillo >= 152) & (claro > 150),
        'lila': (rojizo >= 131) & (amarillo <= 138) & (claro < 205),
        'menta': rojizo <= 122,
    }


def poligono(forma, puntos):
    m = np.zeros(forma[:2], np.uint8)
    cv2.fillPoly(m, [np.array(puntos, np.int32)], 1)
    return m


def silueta_de(imagen, ficha):
    """Máscara (0/1) de toda la protagonista, sin el brazo que ofrece."""
    c = colores(imagen)
    alto = imagen.shape[0]
    ys = np.arange(alto)[:, None]
    pies = np.zeros(imagen.shape[:2], np.uint8)
    for pie in ficha['pies']:
        pies |= poligono(imagen.shape, pie)
    # La piel solo cuenta arriba (cara, brazo) o dentro de los pies marcados.
    piel = c['piel'] & ((ys < 1150) | (pies > 0))
    figura = (c['pelo'] | piel | c['lila'] | (c['menta'] & (ys >= ficha['cintura'] - 25))).astype(np.uint8)
    figura &= cv2.dilate(poligono(imagen.shape, ficha['silueta']), np.ones((13, 13), np.uint8))
    x0, y0, x1, y1 = ficha['munon']
    figura[y0:y1, x0:x1][piel[y0:y1, x0:x1]] = 0

    figura = cv2.morphologyEx(figura, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    cantidad, etiquetas, datos, _ = cv2.connectedComponentsWithStats(figura)
    figura = (etiquetas == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    # Se rellenan los huecos de dentro (ojos, boca), menos el que queda entre las piernas.
    contornos, _ = cv2.findContours(figura, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    llena = np.zeros_like(figura)
    cv2.drawContours(llena, contornos, -1, 1, cv2.FILLED)
    llena[(figura == 0) & (ys > ficha['entrepierna'])] = 0
    return cv2.morphologyEx(llena, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))


def guardar_pieza(nombre, imagen, mascara, borde=1.0):
    """Recorta la caja que ocupa la máscara y la guarda con borde suave.
    Devuelve la esquina de arriba a la izquierda, en píxeles del dibujo."""
    alfa = cv2.GaussianBlur(mascara.astype(np.float32) * 255, (0, 0), borde)
    ys, xs = np.nonzero(alfa > 2)
    x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    pieza = np.dstack([imagen[y0:y1, x0:x1], alfa[y0:y1, x0:x1].astype(np.uint8)])
    cv2.imwrite(f'public/derivados/recortes/{nombre}.png', pieza)
    return x0, y0


def recortar_rehilete(imagen, caja):
    """El rehilete del suelo: sus trazos oscuros, el palo naranja y las hojitas."""
    x0, y0, x1, y1 = caja
    trozo = imagen[y0:y1, x0:x1]
    lab = cv2.cvtColor(trozo, cv2.COLOR_BGR2LAB).astype(int)
    oscuro = lab[..., 0] < 165
    naranja = (lab[..., 1] >= 140) & (lab[..., 2] >= 160)
    hojas = lab[..., 1] <= 118
    forma = (oscuro | naranja | hojas).astype(np.uint8)
    forma = cv2.morphologyEx(forma, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    alfa = cv2.GaussianBlur(forma.astype(np.float32) * 255, (0, 0), 0.8).astype(np.uint8)
    cv2.imwrite('public/derivados/recortes/rehilete-suelo.png', np.dstack([trozo, alfa]))


def mezclar(fondo, relleno, mascara, suavizado):
    """Pone «relleno» donde diga la máscara, con el borde difuminado."""
    mezcla = cv2.GaussianBlur(mascara.astype(np.float32), (0, 0), suavizado)[..., None]
    return (relleno * mezcla + fondo * (1 - mezcla)).astype(np.uint8)


def quitar_del_fondo(clave, ficha, figura):
    """Rellena el sitio de la protagonista y del rehilete del suelo con lo que
    habría detrás: cielo, nube, campo y camino."""
    ruta = f'public/derivados/escenarios/{clave}-sin-gatos.jpg'
    fondo = cv2.imread(ruta)
    alto, ancho = fondo.shape[:2]
    zona = cv2.dilate(figura, np.ones((15, 15), np.uint8)).astype(bool)
    ys = np.arange(alto)[:, None]
    xs = np.arange(ancho)[None, :]
    xx = np.arange(ancho, dtype=np.float32)[None, :].repeat(alto, 0)
    yy = np.arange(alto, dtype=np.float32)[:, None].repeat(ancho, 1)
    datos = ficha['fondo']

    # El borde del camino pasa por detrás de ella en diagonal: por encima de
    # esa línea hay campo (o cielo); por debajo, camino.
    (ax, ay), (bx, by) = datos['borde_camino']
    borde = ay + (by - ay) * (xs - ax) / (bx - ax)
    es_camino = zona & (ys >= borde) & (xs >= datos['camino_desde_x'])

    # 1. Cielo y campo: se repite en espejo una franja libre que hay a su
    #    izquierda, así el horizonte y el trazo siguen a la misma altura.
    def repetir(f0, f1):
        paso = xx % (2 * (f1 - f0))
        origen = f0 + np.where(paso < (f1 - f0), paso, 2 * (f1 - f0) - paso)
        return cv2.remap(fondo, origen.astype(np.float32), yy, cv2.INTER_LINEAR)

    # (Las dos franjas se juntan antes de mezclar, para que en la unión no asome el dibujo de debajo.)
    cuanto_campo = np.clip((ys - datos['horizonte']) / 8.0, 0, 1)[..., None]
    franja = repetir(*datos['franja_cielo']) * (1 - cuanto_campo) + repetir(*datos['franja_campo']) * cuanto_campo
    fondo = mezclar(fondo, franja, zona & ~es_camino, 3.5)

    # 2. La nube de detrás de su cabeza: se completa reflejando la parte que sí se ve.
    eje, hasta_y = datos['nube']
    reflejo = cv2.remap(fondo, (2 * eje - xx).astype(np.float32), yy, cv2.INTER_LINEAR)
    en_nube = zona & (xs >= eje - datos['nube_ancho']) & (xs <= eje) & (ys < hasta_y)
    fondo = mezclar(fondo, reflejo, en_nube, 5.0)

    # 3. El camino: su color, con un poco de grano.
    x0, y0, x1, y1 = datos['muestra_camino']
    color = np.median(fondo[y0:y1, x0:x1].reshape(-1, 3), axis=0)
    camino = np.clip(color + np.random.default_rng(7).normal(0, 2.4, fondo.shape), 0, 255)
    fondo = mezclar(fondo, camino, es_camino, 5.0)

    x0, y0, x1, y1 = ficha['rehilete']
    fondo = aplicar(fondo, {'tipo': 'difuminar', 'zona': [('rect', x0, y0, x1, y1)]})
    cv2.imwrite(ruta, fondo, [cv2.IMWRITE_JPEG_QUALITY, 93])


def main(dias=None):
    """Sin «dias» los prepara todos; con una lista (['dia-13']), solo esos."""
    for clave, ficha in CUERPOS.items():
        if dias and clave not in dias:
            continue
        imagen = cv2.imread(f"public/ilustraciones/{ficha['archivo']}")
        figura = silueta_de(imagen, ficha)
        ys = np.arange(imagen.shape[0])[:, None]
        xs = np.arange(imagen.shape[1])[None, :]

        # El brazo que cuelga: lo que es piel dentro de su caja.
        x0, y0, x1, y1 = ficha['brazo_izq']
        en_caja = (xs >= x0) & (xs < x1) & (ys >= y0) & (ys < y1)
        brazo = figura & en_caja & colores(imagen)['piel']
        brazo = cv2.morphologyEx(brazo.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        resto = figura & (1 - cv2.dilate(brazo, np.ones((3, 3), np.uint8)))

        cintura = ficha['cintura']
        donde = {
            'tronco': guardar_pieza(f'{clave}-tronco', imagen, resto & (ys < cintura)),
            'brazo-izq': guardar_pieza(f'{clave}-brazo-izq', imagen, brazo),
        }

        # La cadera: un tramo de pantalón que se desvanece hacia abajo.
        cadera = ficha['cadera']
        tramo = (resto & (ys >= cadera['arriba']) & (ys < cadera['abajo'])).astype(np.float32)
        tramo *= np.clip((cadera['abajo'] - ys) / cadera['desvanece'], 0, 1)
        alfa = cv2.GaussianBlur(tramo * 255, (0, 0), 1.0)
        bys, bxs = np.nonzero(alfa > 2)
        cx0, cx1, cy0, cy1 = bxs.min() - 2, bxs.max() + 3, bys.min() - 2, bys.max() + 3
        cv2.imwrite(f'public/derivados/recortes/{clave}-cadera.png',
                    np.dstack([imagen[cy0:cy1, cx0:cx1], alfa[cy0:cy1, cx0:cx1].astype(np.uint8)]))
        donde['cadera'] = (cx0, cy0)

        # Las piernas: a cada lado de la línea que las divide, enderezadas en una tira.
        (ax, ay), (bx, by) = ficha['division']
        linea = ax + (bx - ax) * np.clip((ys - ay) / (by - ay), 0, 1)
        pantalon = resto & (ys >= ficha['cadera']['arriba'])
        lados = {'izq': pantalon & (xs < linea), 'der': pantalon & (xs >= linea)}
        for lado, pierna in ficha['piernas'].items():
            alfa = cv2.GaussianBlur(lados[lado].astype(np.float32) * 255, (0, 0), 1.0).astype(np.uint8)
            tira = brazo_desenrollado(np.dstack([imagen, alfa]), pierna['huesos'], pierna['grosor'])
            cv2.imwrite(f'public/derivados/recortes/{clave}-pierna-{lado}.png', tira)
            largos = [float(np.hypot(q[0] - p[0], q[1] - p[1])) for p, q in zip(pierna['huesos'], pierna['huesos'][1:])]
            print(clave, f'pierna {lado} (px del juego):', ' + '.join(f'{l / 2:.1f}' for l in largos))

        recortar_rehilete(imagen, ficha['rehilete'])
        quitar_del_fondo(clave, ficha, figura)
        for nombre, (x, y) in donde.items():
            print(clave, f'{nombre} en (px del juego):', x / 2, y / 2)


if __name__ == '__main__':
    main()
