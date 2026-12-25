// Configuración de ESLint: el «linter», un programa que lee el código sin ejecutarlo
// y avisa de errores típicos (un nombre mal escrito, algo que se importa y no se usa,
// una clave repetida en una lista de datos…).
//
//   npm run lint              revisa todo el código
//   npm run lint -- --fix     además corrige solo lo que se puede corregir sin riesgo
//
// Normalmente no hace falta correrlo aparte: «npm run comprobar» ya lo incluye.
import js from '@eslint/js';
import globals from 'globals';

export default [
  // Carpetas que no son código del proyecto: lo compilado, las versiones antiguas y los borradores.
  { ignores: ['dist/**', '.versiones/**', 'temp/**'] },

  // Las reglas recomendadas por ESLint: detectan errores, no opinan sobre el estilo.
  js.configs.recommended,

  // El juego corre en el navegador: existen window, document, localStorage…
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },

  // Las herramientas y los archivos de configuración corren con Node: existen process, console…
  { files: ['herramientas/**/*.mjs', '*.config.js'], languageOptions: { globals: globals.node } },
];
