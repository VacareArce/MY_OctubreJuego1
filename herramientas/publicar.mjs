// Publica el juego en GitHub Pages, con las versiones antiguas incluidas.
//
//   npm run publicar               compila todo y lo sube a la rama gh-pages
//   npm run publicar -- --sin-subir   solo compila (para revisar con «npm run preview»)
//
// Qué hace:
//   0. Pone al día la documentación generada (docs/).
//   1. Compila la versión actual en dist/.
//   2. Por cada versión antigua (src/menu/historial.js) saca su código del
//      historial de git, lo compila y lo copia a dist/versiones/<carpeta>/.
//      Lo compilado se guarda en .versiones/ para no repetirlo cada vez.
//   3. Añade a cada versión antigua un enlace «← versión actual» y la
//      posibilidad de abrir directamente un juego (?nivel=...).
//   4. Sube dist/ a la rama gh-pages.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { VERSIONES_PUBLICADAS } from '../src/menu/historial.js';
import { generarDocs } from './generar_docs.mjs';

const subir = !process.argv.includes('--sin-subir');
const ejecutar = (comando, opciones = {}) => execSync(comando, { stdio: 'inherit', ...opciones });

// Lo que se añade a cada versión antigua:
//  - un enlace para volver a la versión actual (y al mismo juego, si se sabe cuál);
//  - un pequeño programa que, si la dirección trae ?nivel=..., abre ese juego directo.
function anadidos(numero) {
  return `
    <a id="volver-actual" href="../../" style="position:fixed;left:8px;bottom:8px;z-index:10;font:14px sans-serif;
      color:#7a4a2b;background:rgba(255,248,231,.9);padding:5px 12px;border:1px solid #7a4a2b;
      border-radius:14px;text-decoration:none">← versión actual · estás viendo la ${numero}</a>
    <script>
      (function () {
        var datos = new URLSearchParams(location.search);
        var volver = datos.get('volver');
        if (volver) document.getElementById('volver-actual').href = '../../?nivel=' + encodeURIComponent(volver);
        var nivel = datos.get('nivel');
        if (!nivel) return;
        var intentos = 0;
        var espera = setInterval(function () {
          if (++intentos > 150) clearInterval(espera);
          var juego = window.juego;
          if (!juego || !juego.scene || !juego.scene.isActive('Menu')) return; // aún está arrancando
          clearInterval(espera);
          if (juego.scene.keys[nivel]) juego.scene.getScene('Menu').scene.start(nivel);
        }, 100);
      })();
    </script>
  `;
}

// La documentación generada se pone al día antes de compilar.
const docsCambiados = generarDocs();
if (docsCambiados.length > 0) {
  console.log(`\nSe actualizó la documentación: ${docsCambiados.join(', ')}\nRecuerda guardarla en git junto con el código.`);
}

console.log('\n== Versión actual ==');
ejecutar('npx vite build');

for (const version of VERSIONES_PUBLICADAS) {
  const compilada = resolve(`.versiones/compiladas/${version.carpeta}`);

  if (!existsSync(compilada)) {
    console.log(`\n== Versión ${version.numero} ==`);
    const fuente = resolve(`.versiones/fuente/${version.carpeta}`);
    rmSync(fuente, { recursive: true, force: true });
    mkdirSync(fuente, { recursive: true });
    // Saca el código tal como estaba en esa etiqueta de git.
    ejecutar(`git -C "${resolve('.')}" archive ${version.etiqueta} | tar -x`, { cwd: fuente });
    // Se compila en una carpeta provisional: si falla, no queda a medias.
    const provisional = `${compilada}-provisional`;
    rmSync(provisional, { recursive: true, force: true });
    ejecutar(`npx vite build --base ./ --outDir "${provisional}" --emptyOutDir`, { cwd: fuente });
    renameSync(provisional, compilada);
    rmSync(fuente, { recursive: true, force: true });
  }

  const destino = `dist/versiones/${version.carpeta}`;
  cpSync(compilada, destino, { recursive: true });
  const pagina = `${destino}/index.html`;
  writeFileSync(pagina, readFileSync(pagina, 'utf8').replace('</body>', `${anadidos(version.numero)}</body>`));
}

if (!subir) {
  console.log('\nListo. No se subió nada. Para verlo: npm run preview');
  process.exit(0);
}

console.log('\n== Subiendo a GitHub Pages ==');
const remoto = execSync('git remote get-url origin').toString().trim();
writeFileSync('dist/.nojekyll', '');
rmSync('dist/.git', { recursive: true, force: true });
const enDist = { cwd: 'dist' };
try {
  ejecutar('git init -q -b gh-pages', enDist);
  ejecutar('git add -A', enDist);
  ejecutar('git commit -q -m "Publica el juego"', enDist);
  ejecutar(`git push -q -f "${remoto}" gh-pages`, enDist);
} finally {
  rmSync('dist/.git', { recursive: true, force: true }); // pase lo que pase, dist queda limpio
}
console.log('\nPublicado. GitHub tarda uno o dos minutos en mostrar la versión nueva.');
