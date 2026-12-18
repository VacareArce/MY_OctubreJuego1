"""Prepara el cuerpo articulado de la protagonista (día 13: cuerpo entero; día 6: de la cintura para arriba).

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

El día 6 es más sencillo: solo se mueve de la cintura para arriba, y poco. Salen
  public/derivados/recortes/<dia>-tronco.png    la blusa (con los hombros que tapa el pelo) y el otro brazo
  public/derivados/recortes/<dia>-cabeza.png    pelo, cara y cuello
  public/derivados/recortes/<dia>-cuello.png    el cuello fucsia de la blusa (va por delante del pelo)
  public/derivados/recortes/<dia>-canasta.png   la canasta, que no se mueve pero va por delante de la blusa
y en el fondo queda cielo donde estaban, y pantalón bajo el borde de la blusa.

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


# De la cintura para arriba (ver preparar_medio_cuerpo). Medidas en píxeles del dibujo.
MEDIOS_CUERPOS = {
    'dia-06': {
        'archivo': 'dia-06-ciruelas.jpeg',
        # La cabeza: dentro de esta caja, todo lo que sea pelo o piel.
        'cabeza': (322, 145, 668, 490),
        # El cuello entra en la pieza de la cabeza aunque lo tape el cuello de la blusa,
        # para que al ladear la cabeza no asome un hueco.
        'cuello': [(436, 385), (490, 385), (492, 474), (434, 474)],
        # La blusa: dentro de este contorno, lo amarillo y lo fucsia. Abajo llega a la cintura.
        'tronco': [(300, 430), (622, 430), (626, 600), (560, 626), (556, 657), (388, 657), (388, 640), (300, 640)],
        # Los hombros que tapa el pelo: se pintan del color de la blusa.
        'hombros': [(376, 441), (553, 441), (568, 478), (360, 478)],
        # El otro brazo. Su piel es casi blanca, como el cielo, así que se marca a mano.
        # «brazo_hasta» = hasta dónde se alarga por debajo del borde de la canasta,
        # para que no se vea cortado cuando el tronco se inclina.
        'brazo': [(341, 597), (375, 597), (373, 649), (341, 649)],
        'brazo_hasta': 670,
        # El cuello fucsia de la blusa, que es pieza aparte: caja donde está.
        'cuello_blusa': (396, 426, 514, 498),
        # La canasta: dentro de este contorno, lo oscuro y lo morado.
        'canasta': [(280, 636), (402, 632), (494, 700), (496, 764), (472, 802), (430, 814), (376, 814), (298, 782), (280, 704)],
        'cintura': 657,  # borde inferior de la blusa (y)
        'muestra_cielo': (300, 470, 330, 540),  # un trozo de cielo libre, para el relleno
        'muestra_pantalon': (540, 760, 575, 800),  # y uno de pantalón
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


def colores_medio(imagen):
    """Reglas de color de la protagonista de las ciruelas."""
    lab = cv2.cvtColor(cv2.GaussianBlur(imagen, (0, 0), 1.0), cv2.COLOR_BGR2LAB).astype(int)
    claro, rojizo, amarillo = lab[..., 0], lab[..., 1], lab[..., 2]
    return {
        'pelo': (rojizo >= 160) & (amarillo >= 150),
        'piel': (claro >= 200) & (amarillo >= 131) & (rojizo >= 123) & (amarillo < 160),
        'blusa': (amarillo >= 172) & (rojizo < 160),
        'fucsia': (rojizo >= 165) & (amarillo < 146),
        'canasta': (claro < 140) | ((rojizo >= 140) & (amarillo < 118)),
    }


def mancha_mayor(mascara, cierre=5, llenar=True):
    """Se queda con la mancha más grande de la máscara, cerrando grietas y (si se pide) huecos."""
    mascara = cv2.morphologyEx(mascara.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((cierre, cierre), np.uint8))
    cantidad, etiquetas, datos, _ = cv2.connectedComponentsWithStats(mascara)
    mascara = (etiquetas == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    if llenar:
        contornos, _ = cv2.findContours(mascara, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(mascara, contornos, -1, 1, cv2.FILLED)
    return mascara


def en_caja(forma, caja):
    x0, y0, x1, y1 = caja
    m = np.zeros(forma[:2], np.uint8)
    m[y0:y1, x0:x1] = 1
    return m


def color_de(imagen, mascara):
    """Color típico (mediana) de lo que marca la máscara."""
    return np.median(imagen[mascara > 0].reshape(-1, 3), axis=0)


def con_grano(imagen, mascara, color, semilla=7):
    """Pinta de un color, con un poco de grano, lo que marque la máscara."""
    grano = np.random.default_rng(semilla).normal(0, 2.2, imagen.shape)
    salida = imagen.copy()
    salida[mascara > 0] = np.clip(color + grano, 0, 255)[mascara > 0]
    return salida


def preparar_medio_cuerpo(clave, ficha):
    """Separa cabeza, blusa, cuello y canasta, y deja el fondo listo para que se muevan un poco."""
    original = cv2.imread(f"public/ilustraciones/{ficha['archivo']}")
    ruta = f'public/derivados/escenarios/{clave}-sin-gatos.jpg'
    fondo = cv2.imread(ruta)  # ya sin gatos ni el brazo que ofrece (lo dejó preparar_brazos.py)
    forma = original.shape
    ys = np.arange(forma[0])[:, None]
    c_original, c_fondo = colores_medio(original), colores_medio(fondo)

    # --- La cabeza: pelo, cara (con sus ojos y cejas, que quedan dentro) y cuello.
    cabeza = mancha_mayor((c_original['pelo'] | c_original['piel']) & (en_caja(forma, ficha['cabeza']) > 0))
    cuello = poligono(forma, ficha['cuello'])
    piel = color_de(original, (cabeza > 0) & c_original['piel'] & (cuello > 0))
    tapado = cuello & (c_original['fucsia'] | c_original['blusa'])  # lo que tapa la blusa: debajo sigue siendo piel
    imagen_cabeza = con_grano(original, tapado, piel)
    cabeza |= tapado

    # --- La blusa: lo amarillo y los volantes fucsia; se le añaden los hombros que
    #     tapa el pelo y el otro brazo, alargado por debajo del borde de la canasta.
    caja_cuello = en_caja(forma, ficha['cuello_blusa'])
    tela = (c_fondo['blusa'] | (c_fondo['fucsia'] & (caja_cuello == 0))) & (poligono(forma, ficha['tronco']) > 0)
    tela = mancha_mayor(tela, llenar=False)
    hombros = poligono(forma, ficha['hombros'])
    imagen_tronco = con_grano(fondo, hombros & (1 - tela), color_de(fondo, c_fondo['blusa'] & (hombros > 0)))
    brazo = poligono(forma, ficha['brazo'])
    xs_brazo = [x for x, _ in ficha['brazo']]
    abajo = max(y for _, y in ficha['brazo'])
    alargue = en_caja(forma, (min(xs_brazo), abajo - 2, max(xs_brazo) - 1, ficha['brazo_hasta']))
    centro = cv2.erode(brazo, np.ones((9, 9), np.uint8))  # lejos del borde, donde seguro es piel
    imagen_tronco = con_grano(imagen_tronco, alargue & (1 - brazo), color_de(fondo, centro), semilla=8)
    # --- El cuello fucsia de la blusa (pieza aparte, por delante del pelo). Debajo de
    #     él la blusa sigue, para que en la unión de las dos piezas no se cuele el fondo.
    cuello_blusa = mancha_mayor(c_fondo['fucsia'] & (caja_cuello > 0), cierre=3, llenar=False)
    bajo_el_cuello = cv2.dilate(cuello_blusa, np.ones((7, 7), np.uint8)) & (1 - tela)
    imagen_tronco = con_grano(imagen_tronco, bajo_el_cuello, color_de(fondo, c_fondo['blusa'] & (hombros > 0)), semilla=9)
    tronco = tela | hombros | brazo | alargue | bajo_el_cuello

    # --- La canasta.
    canasta = mancha_mayor(c_fondo['canasta'] & (poligono(forma, ficha['canasta']) > 0), cierre=7)

    donde = {
        'tronco': guardar_pieza(f'{clave}-tronco', imagen_tronco, tronco),
        'cabeza': guardar_pieza(f'{clave}-cabeza', imagen_cabeza, cabeza),
        'cuello': guardar_pieza(f'{clave}-cuello', fondo, cuello_blusa),
        'canasta': guardar_pieza(f'{clave}-canasta', fondo, canasta),
    }

    # --- El fondo: cielo donde estaban la cabeza y la blusa, y pantalón justo bajo
    #     el borde de la blusa. La canasta y el pantalón no se tocan.
    todo = cv2.dilate((cabeza | tronco | cuello_blusa).astype(np.uint8), np.ones((13, 13), np.uint8))
    intocable = cv2.dilate(canasta, np.ones((5, 5), np.uint8)) | (ys >= ficha['cintura']).astype(np.uint8)
    x0, y0, x1, y1 = ficha['muestra_cielo']
    cielo = np.median(fondo[y0:y1, x0:x1].reshape(-1, 3), axis=0)
    x0, y0, x1, y1 = ficha['muestra_pantalon']
    rosado = np.median(fondo[y0:y1, x0:x1].reshape(-1, 3), axis=0)
    grano = np.random.default_rng(7).normal(0, 2.2, fondo.shape)
    bajo_la_blusa = cv2.dilate(tela, np.ones((5, 5), np.uint8)) & (ys >= ficha['cintura'] - 12) & (ys < ficha['cintura'] + 2)
    nuevo = mezclar(fondo, np.clip(cielo + grano, 0, 255), todo & (1 - intocable), 2.0)
    nuevo = mezclar(nuevo, np.clip(rosado + grano, 0, 255), bajo_la_blusa & (1 - cv2.dilate(canasta, np.ones((5, 5), np.uint8))), 1.5)
    cv2.imwrite(ruta, nuevo, [cv2.IMWRITE_JPEG_QUALITY, 93])
    for nombre, (x, y) in donde.items():
        print(clave, f'{nombre} en (px del juego):', x / 2, y / 2)


def main(dias=None):
    """Sin «dias» los prepara todos; con una lista (['dia-13']), solo esos."""
    for clave, ficha in MEDIOS_CUERPOS.items():
        if not dias or clave in dias:
            preparar_medio_cuerpo(clave, ficha)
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
