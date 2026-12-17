"""Prepara las piezas del día 1 para el nivel «Atrapa a los gatos».

A partir de la ilustración original de mayedecolores genera:
  public/recortes/gato-hueco.png      el gato del hueco del árbol, sin fondo
  public/recortes/gato-banca.png      el gato de la banca, sin fondo
  public/escenarios/dia-01-sin-gatos.jpg   la misma ilustración sin los gatos

Uso (desde la carpeta del proyecto):  python scripts/preparar_dia01.py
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


def main():
    imagen = cv2.imread(ORIGEN)
    limpia = imagen.copy()

    for nombre, caja in GATOS.items():
        trozo, gato = mascara_del_gato(imagen, caja)

        # Recorte con transparencia, al doble de tamaño y con el borde suavizado.
        alfa = cv2.GaussianBlur(gato.astype(np.float32) * 255, (0, 0), 0.8)
        recorte = np.dstack([trozo, alfa.astype(np.uint8)])
        recorte = cv2.resize(recorte, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
        cv2.imwrite(f'public/recortes/{nombre}.png', recorte)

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

    cv2.imwrite('public/escenarios/dia-01-sin-gatos.jpg', limpia, [cv2.IMWRITE_JPEG_QUALITY, 93])


if __name__ == '__main__':
    main()
