// El catálogo: todos los textos de interfaz del juego, reunidos de los archivos de esta carpeta.
//
// Cada archivo guarda los textos de una parte del juego, y cada texto tiene
// una clave que empieza por el nombre de esa parte ('menu.opciones',
// 'jardin.lista'…) y sus dos idiomas: { es: '…', en: '…' }.
// Para pedir uno: t('menu.opciones'), con t de src/comun/idioma.js.
import { COMUN } from './comun.js';
import { MENU } from './menu.js';
import { AVENTURA } from './aventura.js';
import { ACERTIJOS } from './acertijos.js';
import { GATOS } from './gatos.js';
import { COSECHA } from './cosecha.js';
import { JARDIN } from './jardin.js';
import { PESCA } from './pesca.js';

export const CATALOGO = { ...COMUN, ...MENU, ...AVENTURA, ...ACERTIJOS, ...GATOS, ...COSECHA, ...JARDIN, ...PESCA };
