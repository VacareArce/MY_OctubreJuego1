"""Recorta los objetos de una lámina hecha con IA sobre fondo verde y guarda cada uno suelto, con fondo transparente.

Sirve para los elementos temporales hechos con IA (ver docs/arte.md). A la IA se le pide una lámina con varios
objetos separados sobre un verde liso (#00FF00), que ningún objeto lleve: el script le baja el verde a todo.
Quita el fondo, también el que queda por dentro de un objeto (el hueco de un asa), y limpia el filo verdoso de los bordes.

Uso:
  python herramientas/imagenes/recortar_lamina.py <lamina.png> <carpeta de salida> nombre=x,y [nombre=x,y ...]
    nombre = cómo se llamará el archivo de ese objeto (sin «.png»): minúsculas, números y guiones
    x,y    = un punto que caiga dentro del objeto, de 0 a 1: 0,0 es la esquina de arriba a la izquierda de la lámina
Ejemplo:
  python herramientas/imagenes/recortar_lamina.py temp/imagenes/acertijos/lamina-muelle.png temp/imagenes/acertijos/sueltos cap1-barco=0.25,0.33 cap1-cesta=0.75,0.3

Además de los recortes deja «comprobacion-<lamina>.png»: todos los objetos sobre blanco, sobre azul de noche y sobre
cuadros, para ver si quedó un filo verde o un hueco sin abrir. Hay que mirarla siempre: el script no sabe si quedó bien.
Los recortes salen al tamaño que tienen en la lámina y con unos puntos de aire alrededor.
"""
import os
import re
import sys

import cv2
import numpy as np

OPACO_HASTA = 0.10   # hasta esta parte del verde del fondo, el punto es del objeto y queda opaco
INVISIBLE_DESDE = 0.80  # desde esta parte, el punto es fondo y queda transparente
LIMPIO_HASTA = 0.03  # hasta esta parte del verde del fondo, un punto opaco cuenta como «limpio»: su color es de fiar
FILO = 2             # cuántos puntos del borde de cada objeto se dan por manchados de verde
MENOS_VERDE = 0.85   # el verde de un punto no pasa de esta parte de su color más fuerte (más lo que le falte, del más flojo)
MUCHO_VERDE = 0.3    # si más de esta parte de un objeto tiene verde propio, se avisa: el script se lo va a quitar
JUNTAR = 15          # trozos que estén a menos de esta distancia (en puntos) cuentan como un mismo objeto
MARGEN = 6           # aire que se deja alrededor de cada recorte, en puntos
CELDA = 300          # lado de cada casilla de la hoja de comprobación

if len(sys.argv) < 4:
    sys.exit(__doc__)
LAMINA, SALIDA, PEDIDOS = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(SALIDA, exist_ok=True)


def abrir(ruta):
    """Lee una imagen. No se usa cv2.imread porque en Windows no sabe abrir una ruta con tildes."""
    try:
        return cv2.imdecode(np.fromfile(ruta, np.uint8), cv2.IMREAD_COLOR)
    except OSError:
        return None


def guardar(ruta, puntos):
    """Escribe una imagen y comprueba que quedó escrita. (cv2.imwrite, con una ruta con tildes, no escribe y no avisa.)"""
    bien, datos = cv2.imencode('.png', puntos)
    if bien:
        datos.tofile(ruta)
    if not bien or not os.path.isfile(ruta):
        sys.exit(f'No se pudo guardar {ruta}')


imagen = abrir(LAMINA)
if imagen is None:
    sys.exit(f'No se pudo abrir {LAMINA}')
imagen = imagen.astype(np.float32)  # en el orden azul, verde, rojo
alto, ancho = imagen.shape[:2]


def cuanto_verde(puntos):
    """Cuánto le sobra de verde a cada punto: mucho en el fondo, nada (o menos que nada) en un objeto."""
    return puntos[..., 1] - np.maximum(puntos[..., 0], puntos[..., 2])


# 1. El color real del fondo se mide en el marco de la lámina: la IA no lo pinta de un verde exacto.
marco = np.concatenate([imagen[:12].reshape(-1, 3), imagen[-12:].reshape(-1, 3), imagen[:, :12].reshape(-1, 3), imagen[:, -12:].reshape(-1, 3)])
fondo = np.median(marco, axis=0)
verde_del_fondo = float(cuanto_verde(fondo))
if verde_del_fondo < 80:
    sys.exit(f'El fondo de {LAMINA} no parece verde (azul, verde, rojo = {fondo.round()}): este script solo sabe quitar un fondo verde.')

# 2. La transparencia de cada punto sale de cuánto verde le sobra: en el borde de un objeto el color viene
#    mezclado con el del fondo, y así el borde queda suave en vez de dentado.
verde = cuanto_verde(imagen) / verde_del_fondo
alfa = np.clip((INVISIBLE_DESDE - verde) / (INVISIBLE_DESDE - OPACO_HASTA), 0, 1)

# 3. Los puntos «limpios»: los que no tienen nada de transparente ni de verde y, además, están a más de FILO puntos
#    del borde. Su color es de fiar; el de los demás viene mezclado con el verde del fondo.
limpio = ((alfa >= 1) & (verde < LIMPIO_HASTA)).astype(np.uint8)
limpio = cv2.erode(limpio, np.ones((FILO * 2 + 1, FILO * 2 + 1), np.uint8))

# 4. Los objetos: manchas de puntos que no son fondo. Se engordan un poco para que un trozo suelto que está
#    pegado a un objeto (la punta de una cuerda) cuente como suyo.
hay_algo = (alfa > 0.35).astype(np.uint8)
gordo = cv2.dilate(hay_algo, np.ones((JUNTAR, JUNTAR), np.uint8))
cuantas, manchas, datos, _ = cv2.connectedComponentsWithStats(gordo)


def mancha_de(x, y):
    """La mancha que hay en ese punto y, si cayó en el fondo, la que tenga más cerca. Devuelve también si acertó."""
    if manchas[y, x] != 0:
        return manchas[y, x], True
    mejor, distancia = 0, None
    for numero in range(1, cuantas):
        izq, arriba, w, h, _ = datos[numero]
        dx = max(izq - x, 0, x - (izq + w))
        dy = max(arriba - y, 0, y - (arriba + h))
        if distancia is None or dx + dy < distancia:
            mejor, distancia = numero, dx + dy
    return mejor, False


def color_de(trozo, limpio_suyo, alfa_suya):
    """El color de cada punto de un objeto. La mezcla del filo con el verde del fondo no se puede deshacer bien, y
    sobre el juego se vería un contorno verdoso: a cada punto que no es limpio se le pone el color del punto limpio
    más cercano. Pero solo si los dos son del mismo trozo: una cuerda fina que cuelga al lado, sin ningún punto
    limpio propio, se queda con su color en vez de coger el del trozo vecino."""
    color = trozo.copy()
    if limpio_suyo.any():
        _, mas_cercano = cv2.distanceTransformWithLabels(1 - limpio_suyo, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        _, trozos = cv2.connectedComponents((alfa_suya > 0.35).astype(np.uint8))  # los trozos del objeto, sin engordar
        cuantos = mas_cercano.max() + 1
        colores, trozo_de = np.zeros((cuantos, 3), np.float32), np.zeros(cuantos, np.int32)
        colores[mas_cercano[limpio_suyo > 0]] = trozo[limpio_suyo > 0]
        trozo_de[mas_cercano[limpio_suyo > 0]] = trozos[limpio_suyo > 0]
        # (un punto del filo, casi transparente, no es de ningún trozo: coge el color del limpio más cercano)
        del_mismo = (trozos == 0) | (trozos == trozo_de[mas_cercano])
        color = np.where(del_mismo[..., None], colores[mas_cercano], color)
    # Y a ningún punto se le deja casi tanto verde como al más fuerte de sus otros dos colores: un caqui pasa a
    # marrón, y un gris o un blanco, que tienen los tres colores iguales, no cambian. Ningún objeto es verde.
    mayor, menor = np.maximum(color[..., 0], color[..., 2]), np.minimum(color[..., 0], color[..., 2])
    color[..., 1] = np.minimum(color[..., 1], MENOS_VERDE * mayor + (1 - MENOS_VERDE) * menor)
    return color


recortes = []
usadas = {}
for pedido in PEDIDOS:
    try:
        nombre, punto = pedido.split('=')
        px, py = (float(n) for n in punto.split(','))
    except ValueError:
        sys.exit(f'No entiendo «{pedido}»: se escribe nombre=x,y, con x e y de 0 a 1.')
    if not re.fullmatch(r'[a-z0-9-]+', nombre):
        sys.exit(f'«{nombre}» no vale como nombre de archivo: solo minúsculas sin tilde, números y guiones.')
    if not (0 <= px <= 1 and 0 <= py <= 1):
        sys.exit(f'{nombre}: el punto {px},{py} se sale de la lámina. Se escribe de 0 a 1, no en puntos.')
    numero, acerto = mancha_de(min(int(px * ancho), ancho - 1), min(int(py * alto), alto - 1))
    if numero == 0:
        sys.exit(f'{nombre}: no hay ningún objeto en la lámina.')
    if numero in usadas:
        sys.exit(f'{nombre} y {usadas[numero]} caen en el mismo objeto: en la lámina se tocan o los puntos están mal.')
    if not acerto:
        print(f'Aviso: el punto de {nombre} cayó en el fondo y se tomó el objeto más cercano. Mira en la hoja de comprobación si es el que querías.')
    usadas[numero] = nombre
    suyo = np.where(manchas == numero, alfa, 0)
    ys, xs = np.where(suyo > 0.03)
    x0, x1 = max(xs.min() - MARGEN, 0), min(xs.max() + MARGEN + 1, ancho)
    y0, y1 = max(ys.min() - MARGEN, 0), min(ys.max() + MARGEN + 1, alto)
    alfa_suya = suyo[y0:y1, x0:x1]
    limpio_suyo = limpio[y0:y1, x0:x1] * (manchas[y0:y1, x0:x1] == numero)
    opaco = alfa_suya >= 1
    if opaco.any() and (verde[y0:y1, x0:x1][opaco] >= LIMPIO_HASTA).mean() > MUCHO_VERDE:
        print(f'Aviso: {nombre} tiene mucho verde propio, y este script se lo quita. Pide la lámina sin objetos verdes.')
    elif not limpio_suyo.any():
        print(f'Aviso: {nombre} es tan fino que no tiene ningún punto de color fiable: se dejó su color, con menos verde. Míralo en la hoja de comprobación.')
    recorte = np.dstack([color_de(imagen[y0:y1, x0:x1], limpio_suyo, alfa_suya), alfa_suya * 255]).astype(np.uint8)
    recorte[recorte[..., 3] == 0] = 0  # lo transparente, sin color: así el archivo pesa mucho menos
    guardar(os.path.join(SALIDA, f'{nombre}.png'), recorte)
    recortes.append((nombre, recorte))
    print(f'{nombre}.png  {x1 - x0} x {y1 - y0}')

sobran = [numero for numero in range(1, cuantas) if numero not in usadas and datos[numero][4] > 0.002 * ancho * alto]
if sobran:
    print(f'Aviso: en la lámina quedan {len(sobran)} objetos sin nombre.')

# 5. La hoja de comprobación: cada recorte sobre blanco, sobre azul de noche y sobre cuadros.
CUADROS = (np.indices((CELDA, CELDA)) // 20).sum(axis=0) % 2
fondos = [
    np.full((CELDA, CELDA, 3), 255, np.float32),
    np.full((CELDA, CELDA, 3), (87, 43, 34), np.float32),  # 0x222b57, el cielo de noche del juego
    np.where(CUADROS[..., None] == 1, 210, 160) * np.ones((1, 1, 3), np.float32),
]
hoja = np.zeros((CELDA * len(fondos), CELDA * len(recortes), 3), np.uint8)
for columna, (nombre, recorte) in enumerate(recortes):
    escala = (CELDA - 30) / max(recorte.shape[:2])
    chico = cv2.resize(recorte, None, fx=escala, fy=escala, interpolation=cv2.INTER_AREA)
    h, w = chico.shape[:2]
    y, x = (CELDA - h) // 2, (CELDA - w) // 2
    for fila, papel in enumerate(fondos):
        casilla = papel.copy()
        transparencia = chico[..., 3:4].astype(np.float32) / 255
        casilla[y:y + h, x:x + w] = chico[..., :3] * transparencia + casilla[y:y + h, x:x + w] * (1 - transparencia)
        hoja[fila * CELDA:(fila + 1) * CELDA, columna * CELDA:(columna + 1) * CELDA] = casilla.astype(np.uint8)
ruta_hoja = os.path.join(SALIDA, f'comprobacion-{os.path.splitext(os.path.basename(LAMINA))[0]}.png')
guardar(ruta_hoja, hoja)
print(f'{os.path.basename(ruta_hoja)}  {hoja.shape[1]} x {hoja.shape[0]}')
