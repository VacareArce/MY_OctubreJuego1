"""Prepara las piezas del día 1 para el nivel «Atrapa a los gatos».

A partir de la ilustración original de mayedecolores genera:
  public/derivados/recortes/gato-hueco.png      el gato del hueco del árbol, sin fondo
  public/derivados/recortes/gato-banca.png      el gato de la banca, sin fondo
  public/derivados/escenarios/dia-01-sin-gatos.jpg   la misma ilustración sin los gatos ni el brazo
  public/derivados/recortes/dia-01-brazo.png, -mano.png, -manga.png y galleta.png
                                      piezas para animar el brazo de la chica

Uso (desde la carpeta del proyecto):  python herramientas/imagenes/preparar_dia01.py
Necesita: pip install opencv-python numpy
"""
import cv2
import numpy as np

ORIGEN = 'public/ilustraciones/dia-01-arbol.jpeg'

# Caja que encierra a cada gato (x0, y0, x1, y1) en píxeles de la ilustración.
GATOS = {
    'gato-hueco': (352, 280, 492, 426),
    'gato-banca': (790, 662, 968, 884),
}
MARGEN = 20  # borde extra alrededor de la caja
CIELO = (252, 253, 253)  # blanco del fondo, en orden azul-verde-rojo


def mascara_del_gato(imagen, caja):
    """Separa al gato (gris, con contorno oscuro) del fondo con GrabCut."""
    x0, y0, x1, y1 = caja
    trozo = imagen[y0 - MARGEN:y1 + MARGEN, x0 - MARGEN:x1 + MARGEN]
    hsv = cv2.cvtColor(trozo, cv2.COLOR_BGR2HSV)
    saturacion, brillo = hsv[..., 1], hsv[..., 2]

    # Pistas: lo gris (poco color, ni blanco ni negro) casi seguro es gato.
    gris = (saturacion < 45) & (brillo > 70) & (brillo < 215)
    gris = cv2.erode(gris.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    # Y lo verdoso (arbusto) o casi blanco (cielo) seguro es fondo.
    tono = hsv[..., 0]
    verdoso = (tono > 25) & (tono < 95) & (saturacion > 22)
    blanco = brillo > 238
    gris &= ~verdoso

    mascara = np.full(trozo.shape[:2], cv2.GC_PR_BGD, np.uint8)
    mascara[MARGEN:-MARGEN, MARGEN:-MARGEN] = cv2.GC_PR_FGD
    mascara[verdoso | blanco] = cv2.GC_BGD
    mascara[gris] = cv2.GC_FGD
    mascara[:4, :] = mascara[-4:, :] = cv2.GC_BGD
    mascara[:, :4] = mascara[:, -4:] = cv2.GC_BGD

    cv2.grabCut(trozo, mascara, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    gato = ((mascara == cv2.GC_FGD) | (mascara == cv2.GC_PR_FGD)).astype(np.uint8)

    # Solo la mancha más grande, sin huecos por dentro.
    cantidad, etiquetas, datos, _ = cv2.connectedComponentsWithStats(gato)
    if cantidad > 1:
        mayor = 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])
        gato = (etiquetas == mayor).astype(np.uint8)
    contornos, _ = cv2.findContours(gato, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    gato = np.zeros_like(gato)
    cv2.drawContours(gato, contornos, -1, 1, cv2.FILLED)
    return trozo, gato


def de_donde_copiar(nombre, xs, ys, imagen):
    """Para cada píxel tapado dice de qué otro punto del dibujo se copia.

    Así el relleno tiene el mismo trazo de crayón que el original, en vez de
    quedar borroso. Devuelve (x, y) de origen y, si hace falta, un color liso.
    """
    liso = np.zeros(xs.shape, bool)

    if nombre == 'gato-hueco':
        # El fondo del hueco es parejo: la parte de abajo se copia en espejo de
        # la de arriba (borde con borde) y el centro, de la franja libre de arriba.
        espejo = ys >= 330
        origen_y = np.where(espejo, 610 - ys, ys - 50)
        # Las patas se salen del hueco: ahí va corteza, copiada de más abajo.
        fuera = ((xs - 420) / 130.0) ** 2 + ((ys - 305) / 100.0) ** 2 > 1
        origen_y = np.where(fuera, ys + 30, origen_y)
        return xs, origen_y, liso

    # Gato de la banca: detrás hay cuatro cosas distintas.
    borde_tronco = 855 + 3 * np.sin(ys / 17.0)  # el tronco termina aquí, con borde irregular
    en_banca = ys > 852
    en_tronco = (xs < borde_tronco) & ~en_banca
    en_arbusto = (((xs - 950) / 68.0) ** 2 + ((ys - 770) / 98.0) ** 2 < 1) & ~en_banca & ~en_tronco

    origen_x = xs.astype(np.float32).copy()
    origen_y = ys.astype(np.float32).copy()
    # Tabla de la banca: se copia de más a la izquierda (sin pasarse hasta la chica).
    origen_x[en_banca] = np.maximum(origen_x[en_banca] - 150, 745)
    origen_x[en_tronco] -= 72  # corteza: se copia de más a la izquierda
    # Arbusto claro: se repite en espejo la franja libre que hay a la derecha.
    paso = (xs[en_arbusto] - 880) % 48
    origen_x[en_arbusto] = 960 + np.where(paso < 24, paso, 48 - paso)
    origen_y[en_arbusto] = np.minimum(origen_y[en_arbusto], 822)  # abajo asoma el arbusto oscuro
    liso = ~(en_banca | en_tronco | en_arbusto)  # lo demás es cielo blanco
    return origen_x, origen_y, liso


# ---------------------------------------------------------------------------
# El brazo de la chica (para animarlo con esqueleto)
# ---------------------------------------------------------------------------
HOMBRO = (479, 716)  # articulación, escondida bajo la manga
MUNECA = (450, 914)
ANCHO_BRAZO = 56  # alto de la tira (el brazo mide unos 40 de ancho)
# Contorno del brazo, desde donde asoma bajo la manga hasta la muñeca (medido sobre el dibujo).
BRAZO = [(458, 750), (453, 780), (445, 800), (436, 840), (433, 880), (434, 900), (432, 918),
         (470, 918), (466, 900), (470, 880), (478, 840), (483, 800), (489, 780), (490, 750)]
# Contorno amplio de la mano; los huecos entre los dedos se quitan por color.
MANO = [(432, 910), (468, 910), (481, 924), (488, 938), (485, 962), (480, 979), (428, 979), (416, 966), (417, 942)]
CAJA_MANO = (414, 908, 488, 996)
CAJA_MANGA = (424, 656, 512, 764)
MANGA_HASTA = 488  # a la derecha de aquí la manga se funde con la blusa
GALLETA = (273, 855, 22, 17)  # centro y radios de una galleta del frasco
# Todo lo que hay que tapar en el fondo: brazo y mano.
SILUETA = [(438, 750), (485, 750), (487, 792), (478, 860), (474, 912), (486, 938), (486, 994),
           (414, 994), (416, 940), (430, 914), (426, 860), (434, 792)]


def recortar_brazo(imagen):
    """Guarda el brazo enderezado en una tira horizontal: hombro a la izquierda, muñeca a la derecha."""
    silueta = np.zeros(imagen.shape[:2], np.uint8)
    cv2.fillPoly(silueta, [np.array(BRAZO, np.int32)], 255)
    silueta = cv2.GaussianBlur(silueta, (0, 0), 0.9)
    con_alfa = np.dstack([imagen, silueta])

    dx, dy = MUNECA[0] - HOMBRO[0], MUNECA[1] - HOMBRO[1]
    largo = float(np.hypot(dx, dy))
    angulo = np.degrees(np.arctan2(dy, dx))
    # Gira el dibujo para que la línea hombro-muñeca quede horizontal y centrada en la tira.
    giro = cv2.getRotationMatrix2D(HOMBRO, angulo, 1.0)
    giro[0, 2] -= HOMBRO[0]
    giro[1, 2] -= HOMBRO[1] - ANCHO_BRAZO / 2
    tira = cv2.warpAffine(con_alfa, giro, (int(round(largo)), ANCHO_BRAZO), flags=cv2.INTER_CUBIC)

    # El trozo de arriba está tapado por la manga en el dibujo: se rellena
    # repitiendo la primera columna que sí tiene brazo.
    primera = int(np.argmax(tira[ANCHO_BRAZO // 2, :, 3] > 200)) + 16
    tira[:, :primera] = tira[:, primera:primera + 1]
    cv2.imwrite('public/derivados/recortes/dia-01-brazo.png', tira)
    return largo


def recortar_por_color(imagen, caja, es_pieza, es_fondo, nombre):
    """Recorta una pieza con GrabCut usando pistas de color. Devuelve su silueta (0 a 255)."""
    x0, y0, x1, y1 = caja
    trozo = imagen[y0:y1, x0:x1]
    hsv = cv2.cvtColor(trozo, cv2.COLOR_BGR2HSV)
    tono, saturacion, brillo = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)

    mascara = np.full(trozo.shape[:2], cv2.GC_PR_BGD, np.uint8)
    pieza = cv2.erode(es_pieza(tono, saturacion, brillo).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    mascara[es_pieza(tono, saturacion, brillo)] = cv2.GC_PR_FGD
    mascara[pieza] = cv2.GC_FGD
    mascara[es_fondo(tono, saturacion, brillo)] = cv2.GC_BGD
    cv2.grabCut(trozo, mascara, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    forma = ((mascara == cv2.GC_FGD) | (mascara == cv2.GC_PR_FGD)).astype(np.uint8)
    return guardar_recorte(trozo, forma, nombre)


def recortar_mano(imagen):
    """Recorta la mano: su contorno amplio, menos los huecos entre los dedos.

    El interior de la piel es un durazno muy claro, distinto de la banca y de la
    corteza; se toma esa mancha, se ensancha para incluir el contorno naranja y
    se recorta con el contorno medido.
    """
    x0, y0, x1, y1 = CAJA_MANO
    trozo = imagen[y0:y1, x0:x1]
    hsv = cv2.cvtColor(trozo, cv2.COLOR_BGR2HSV)
    tono, saturacion, brillo = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    interior = ((tono >= 4) & (tono <= 26) & (saturacion >= 20) & (saturacion <= 72) & (brillo >= 224)).astype(np.uint8)
    interior = cv2.morphologyEx(interior, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    piel = cv2.dilate(interior, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))

    contorno = np.zeros(trozo.shape[:2], np.uint8)
    cv2.fillPoly(contorno, [np.array(MANO, np.int32) - (x0, y0)], 1)
    # Fuera la corteza (más oscura y de color más fuerte) y la banca (casi blanca).
    corteza = ((brillo < 222) & (saturacion > 78)).astype(np.uint8)
    banca = ((saturacion < 16) & (brillo > 238)).astype(np.uint8)
    forma = piel & contorno & (1 - corteza) & (1 - banca)
    forma = cv2.morphologyEx(forma, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return guardar_recorte(trozo, forma, 'dia-01-mano')


def guardar_recorte(trozo, forma, nombre):
    """Deja solo la mancha más grande, sin huecos, y la guarda con transparencia."""
    cantidad, etiquetas, datos, _ = cv2.connectedComponentsWithStats(forma)
    if cantidad > 1:
        forma = (etiquetas == 1 + np.argmax(datos[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    contornos, _ = cv2.findContours(forma, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    forma = np.zeros_like(forma)
    cv2.drawContours(forma, contornos, -1, 1, cv2.FILLED)
    alfa = cv2.GaussianBlur(forma.astype(np.float32) * 255, (0, 0), 0.8).astype(np.uint8)
    if nombre:
        cv2.imwrite(f'public/derivados/recortes/{nombre}.png', np.dstack([trozo, alfa]))
    return alfa


def recortar_manga(imagen, limpia):
    """Recorta la manga abombada como pieza suelta (gira con el brazo) y la quita del fondo."""
    rojo = lambda t, s, v: ((t <= 8) | (t >= 168)) & (s >= 70)
    no_rojo = lambda t, s, v: (t > 12) & (t < 160)
    alfa = recortar_por_color(imagen, CAJA_MANGA, rojo, no_rojo, None).astype(np.float32)

    x0, y0, x1, y1 = CAJA_MANGA
    alto, ancho = alfa.shape
    # Hacia la blusa y hacia arriba se desvanece, para que al girar no se vea un corte.
    xs = np.arange(ancho) + x0
    alfa *= np.clip((x1 - 2 - xs) / (x1 - 2 - MANGA_HASTA), 0, 1)[None, :]
    alfa *= np.clip((np.arange(alto) - 2) / 14, 0, 1)[:, None]
    cv2.imwrite('public/derivados/recortes/dia-01-manga.png', np.dstack([imagen[y0:y1, x0:x1], alfa.astype(np.uint8)]))

    # En el fondo, donde estaba la manga: corteza por fuera del cuerpo y blusa por dentro.
    silueta = np.zeros(imagen.shape[:2], np.float32)
    silueta[y0:y1, x0:x1] = cv2.dilate((alfa > 40).astype(np.uint8), np.ones((7, 7), np.uint8))
    silueta[:, MANGA_HASTA + 14:] = 0
    ys, xs2 = np.mgrid[0:imagen.shape[0], 0:imagen.shape[1]].astype(np.float32)
    corrimiento = np.where(xs2 < 462, -60, 46).astype(np.float32)  # corteza a la izquierda, blusa a la derecha
    relleno = cv2.remap(imagen, xs2 + corrimiento, ys, cv2.INTER_LINEAR)
    mezcla = cv2.GaussianBlur(silueta, (0, 0), 2.0)[..., None]
    limpia[:] = (relleno * mezcla + limpia * (1 - mezcla)).astype(np.uint8)


def recortar_galleta(imagen):
    cx, cy, rx, ry = GALLETA
    m = 2
    trozo = imagen[cy - ry - m:cy + ry + m, cx - rx - m:cx + rx + m]
    alfa = np.zeros(trozo.shape[:2], np.uint8)
    cv2.ellipse(alfa, (rx + m, ry + m), (rx, ry), 0, 0, 360, 255, cv2.FILLED)
    alfa = cv2.GaussianBlur(alfa, (0, 0), 1.0)
    galleta = cv2.resize(np.dstack([trozo, alfa]), None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    cv2.imwrite('public/derivados/recortes/galleta.png', galleta)


def quitar_brazo(imagen, limpia):
    """Tapa el brazo y la mano copiando lo que hay justo a su izquierda (tronco y banca)."""
    m = np.zeros(imagen.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.array(SILUETA, np.int32)], 1)
    alto, ancho = m.shape
    ys, xs = np.mgrid[0:alto, 0:ancho].astype(np.float32)
    # La mano es más ancha que el brazo: ahí se copia de más lejos.
    corrimiento = np.where(ys >= 912, 74, 56).astype(np.float32)
    relleno = cv2.remap(imagen, xs - corrimiento, ys, cv2.INTER_LINEAR)
    mezcla = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6)[..., None]
    limpia[:] = (relleno * mezcla + limpia * (1 - mezcla)).astype(np.uint8)


def main():
    imagen = cv2.imread(ORIGEN)
    limpia = imagen.copy()

    for nombre, caja in GATOS.items():
        trozo, gato = mascara_del_gato(imagen, caja)

        # Recorte con transparencia, al doble de tamaño y con el borde suavizado.
        alfa = cv2.GaussianBlur(gato.astype(np.float32) * 255, (0, 0), 0.8)
        recorte = np.dstack([trozo, alfa.astype(np.uint8)])
        recorte = cv2.resize(recorte, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
        cv2.imwrite(f'public/derivados/recortes/{nombre}.png', recorte)

        # Escenario sin gatos: se tapa al gato copiando trazo de otra parte del dibujo.
        x0, y0 = caja[0] - MARGEN, caja[1] - MARGEN
        alto, ancho = gato.shape
        tapar = cv2.dilate(gato, np.ones((17, 17), np.uint8))
        ys, xs = np.mgrid[y0:y0 + alto, x0:x0 + ancho]
        origen_x, origen_y, liso = de_donde_copiar(nombre, xs, ys, imagen)
        relleno = cv2.remap(imagen, origen_x.astype(np.float32), origen_y.astype(np.float32), cv2.INTER_LINEAR)
        relleno[liso] = CIELO
        # Borde difuminado para que no se note la unión.
        mezcla = cv2.GaussianBlur(tapar.astype(np.float32), (0, 0), 2.2)[..., None]
        zona = limpia[y0:y0 + alto, x0:x0 + ancho]
        zona[:] = (relleno * mezcla + zona * (1 - mezcla)).astype(np.uint8)

    # Piezas del brazo y fondo sin brazo (lo dibuja el esqueleto en el juego).
    largo = recortar_brazo(imagen)
    recortar_mano(imagen)
    recortar_manga(imagen, limpia)
    recortar_galleta(imagen)
    quitar_brazo(imagen, limpia)
    print(f'brazo: {largo:.1f} px de largo')

    cv2.imwrite('public/derivados/escenarios/dia-01-sin-gatos.jpg', limpia, [cv2.IMWRITE_JPEG_QUALITY, 93])


if __name__ == '__main__':
    main()
