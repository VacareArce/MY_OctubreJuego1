"""Regenera las imágenes derivadas, todas o solo las de unos días, en el orden correcto.

  python herramientas/imagenes/regenerar.py                 todo
  python herramientas/imagenes/regenerar.py dia-11          solo el barco
  python herramientas/imagenes/regenerar.py dia-11 dia-06   el barco y las ciruelas

El orden importa: primero se quitan los gatos (preparar_escenarios.py), después
los brazos (preparar_brazos.py) y al final el resto del cuerpo (preparar_cuerpos.py);
cada paso trabaja sobre el fondo que dejó el anterior. El día 1 tiene su propio
script (preparar_dia01.py), que recorta además a los gatos.
"""
import sys

import preparar_brazos
import preparar_cuerpos
import preparar_dia01
import preparar_escenarios


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    dias = sys.argv[1:] or None
    conocidos = {'dia-01', *preparar_escenarios.ESCENARIOS}
    desconocidos = [dia for dia in dias or [] if dia not in conocidos]
    if desconocidos:
        sys.exit(f"No conozco {', '.join(desconocidos)}. Los días que hay: {', '.join(sorted(conocidos))}")

    if not dias or 'dia-01' in dias:
        preparar_dia01.main()
    preparar_escenarios.main(dias)
    preparar_brazos.main(dias)
    preparar_cuerpos.main(dias)


if __name__ == '__main__':
    main()
