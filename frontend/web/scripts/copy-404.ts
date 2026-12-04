/**Rol: mueve la página de respaldo que genera React Router a 404.html, para que Workers la use como página 404 y el fallback no quede publicado con su propia URL. Uso: node scripts/copy-404.ts (lo corre npm run build después de react-router build). */
import { existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const BUILD_DIR = 'build/client';
const FALLBACK = join(BUILD_DIR, '__spa-fallback.html');
const NOT_FOUND = join(BUILD_DIR, '404.html');

if (!existsSync(FALLBACK)) {
  console.error(`No existe ${FALLBACK}. Corré primero: npm run build`);
  process.exit(1);
}

renameSync(FALLBACK, NOT_FOUND);
console.log(`✓ ${NOT_FOUND} es el fallback; ${FALLBACK} ya no está publicado`);