# Una cinta vuelve a girar

Sitio web del proyecto «Una cinta vuelve a girar», sobre la película «Budge pregunta, seguirá preguntando» (1987, Argentina).

- Sitio publicado: https://unacintavuelveagirar.ar
- Studio: https://una-cinta-vuelve-a-girar.sanity.studio
- Contenido editorial: Sanity
- Hosting: Cloudflare Workers con assets estáticos

## Estado actual

El sitio está desplegado en producción y funciona de punta a punta.

- React Router genera HTML prerenderizado para las páginas.
- Sanity entrega el contenido publicado.
- Las etiquetas SEO, canónicas, Open Graph y `noindex` se generan durante el build.
- Home y La película pueden indexarse.
- Las páginas interiores todavía pueden mostrar una pantalla de relleno.
- El Studio presenta La película como documento singleton.
- La página 404 se publica como `404.html`.
- Las imágenes usan AVIF, WebP y cargas diferidas.
- La película usa HLS y conecta el stream recién cuando la persona elige reproducir.
- El foco, el teclado y el Narrador se verificaron manualmente en el reproductor.
- El dominio usa HTTPS y `www` redirige a la raíz.
- Los assets con hash tienen caché inmutable.
- El build incluye verificadores de SEO, HLS y headers.
- HSTS está en 30 días y CSP sigue en modo `Report-Only`.
- El runbook operativo está en `docs/operacion-y-traspaso.md`.
- PageSpeed Insights, laboratorio (13 de diciembre de 2026): Home obtuvo 99 en móvil y 100 en escritorio; La película obtuvo 100 en ambos. Accesibilidad y SEO: 100 en las cuatro mediciones; Buenas prácticas: 96. No hay datos de campo.

Falta principalmente:

- Diseñar y completar las páginas interiores.
- Modelar el cuerpo definitivo de las páginas en Sanity.
- Elegir una miniatura/poster definitivo para la película y preparar una transcripción. Los subtítulos actuales están incorporados a la imagen y no se pueden activar o desactivar.
- Revisar los reportes de CSP antes de considerar una política aplicada; no habilitar `'unsafe-inline'` para silenciarlos.
- Confirmar las tareas operativas externas: accesos y 2FA, alertas, monitoreo y pruebas reales de exportación/restauración de Sanity.
- Verificar Search Console y analítica antes del lanzamiento.
- Obtener métricas de campo de Core Web Vitals: PageSpeed no encontró datos de usuarios reales en la medición del 13 de diciembre de 2026.

## Stack

Frontend:

- React 19
- React Router 8 en framework mode
- `ssr: false`
- Prerender
- Vite 8
- TypeScript 6
- `hls.js`
- Vitest
- oxlint

Contenido:

- Sanity 6
- `@sanity/client` 8
- Dataset público de lectura

Entrega:

- Cloudflare Workers
- Assets estáticos
- GitHub Actions
- DNS administrado en Cloudflare

## Requisitos

Sitio:

- Node.js 22.22 o superior
- npm
- Variables públicas de Sanity

Studio:

- Node.js según `.nvmrc`
- npm
- Variables públicas de Sanity Studio

El archivo `.nvmrc` fija Node 24. El sitio admite Node 22.22 o superior y la CI verifica Node 22.22 y Node 24.

## Estructura

```text
.github/workflows/       CI y auditoría de dependencias
frontend/web/            Sitio React
  scripts/               Verificadores y tareas de build
  src/                   Código fuente
  public/                Archivos copiados tal cual
studio/                  Sanity Studio
docs/                    Documentación técnica
README.md                Documentación principal
.nvmrc                   Versión de Node
```

## Puesta en marcha local

Sitio:

```sh
cd frontend/web
npm ci
cp .env.example .env.local
npm run dev
```

El sitio queda disponible en http://localhost:5173.

Studio:

```sh
cd studio
npm ci
cp .env.example .env
npm run dev
```

El Studio queda disponible en http://localhost:3333.

## Variables de entorno

Sitio:

- `VITE_SANITY_PROJECT_ID`
- `VITE_SANITY_DATASET`
- `VITE_SANITY_API_VERSION`

Estas variables son públicas. Pueden terminar dentro del JavaScript descargado por el navegador.

Studio:

- `SANITY_STUDIO_PROJECT_ID`
- `SANITY_STUDIO_DATASET`

No agregar tokens privados con el prefijo `VITE_`.

## Comandos del sitio

Ejecutar desde `frontend/web`:

- `npm run dev`: servidor local de React Router.
- `npm run build`: tipos, prerender, sitemap, copia del 404 y verificadores.
- `npm run preview`: sirve `build/client` localmente.
- `npm test`: tests sin consultar el CMS real.
- `npm run test:watch`: tests en modo vigilancia.
- `npm run test:cms`: test contra el dataset real de Sanity.
- `npm run lint`: ejecuta oxlint.
- `npm run typecheck`: genera tipos de React Router y ejecuta TypeScript.
- `npm run check`: lint y typecheck.
- `npm run check:seo`: revisa metadata, noindex, robots y sitemap.
- `npm run check:hls`: comprueba que `hls.js` sea un chunk único y aislado.
- `npm run check:headers`: comprueba headers y caché de los assets.

El test real del CMS no forma parte del comando `npm test`.

## Archivos importantes

Navegación y contenido:

- `frontend/web/src/config/navigation.ts`
- `frontend/web/src/config/indexing.ts`
- `frontend/web/src/config/site.ts`
- `frontend/web/src/routes.ts`
- `frontend/web/src/layout/PagesLayout.tsx`

SEO:

- `frontend/web/src/seo/buildPageMeta.ts`
- `frontend/web/scripts/check-seo.ts`
- `frontend/web/scripts/build-sitemap.ts`
- `frontend/web/public/robots.txt`

Video:

- `frontend/web/src/hooks/useHls.ts`
- `frontend/web/src/pages/public/LadoA/LaPeliculaPage.tsx`
- `frontend/web/scripts/check-hls-chunk.ts`

Servicios y CMS:

- `frontend/web/src/services/**`
- `frontend/web/src/types/pagina.ts`
- `frontend/web/src/types/video.ts`
- `studio/schemaTypes/**`

Deploy:

- `frontend/web/wrangler.jsonc`
- `frontend/web/public/_headers`
- `.github/workflows/ci.yml`
- `.github/workflows/auditoria.yml`

## Navegación e indexación

Las páginas publicadas se definen en `frontend/web/src/config/navigation.ts`.

Las páginas indexables se definen en `frontend/web/src/config/indexing.ts`. Actualmente son:

- `/`
- `/lado-a/la-pelicula`

Las demás páginas llevan `noindex` y están fuera del sitemap hasta tener contenido definitivo.

## Prerender

React Router ejecuta los loaders durante el build y genera HTML estático en `build/client`.

El navegador no consulta Sanity para mostrar el contenido que ya fue prerenderizado. El cliente de Sanity solo se usa cuando el proceso de build necesita cargar documentos publicados.

## 404 y direcciones

Workers usa `404.html` para las direcciones inexistentes.

Las direcciones con barra final se normalizan sin la barra final.

Estas reglas están declaradas en:

- `frontend/web/wrangler.jsonc`
- `frontend/web/scripts/copy-404.ts`

## SEO y sitemap

El sitemap se genera automáticamente con las páginas incluidas en `INDEXABLE_PAGE_IDS`.

El build verifica:

- Un único `<title>`
- Descripción de hasta 160 caracteres
- Canónica correcta
- Open Graph
- Tarjeta de Twitter
- Estado `noindex`
- Contenido de `robots.txt`
- Correspondencia entre páginas indexables y sitemap
- Imagen para compartir opcional con `--images`

## Imágenes

Las imágenes principales usan WebP o AVIF.

El hero usa:

- `<picture>`
- `srcSet`
- `sizes`
- AVIF y WebP
- `fetchPriority="high"`
- Dimensiones fijas

Las imágenes bajo el pliegue deben usar:

- `loading="lazy"`
- `decoding="async"`

Las vistas previas y los retratos provisionales deben reemplazarse por imágenes definitivas antes del lanzamiento.

Los comandos de generación están documentados en `frontend/web/README.md`.

## Video HLS

La página de La película:

- Usa reproducción nativa en navegadores compatibles.
- Descarga `hls.js` con importación dinámica en otros navegadores.
- Usa `preload="none"` y conecta el stream HLS después de que la persona elige reproducir.
- Reintenta errores fatales de red y medios.
- Muestra mensajes accesibles para estados de error.
- Mantiene el foco del teclado en el botón de reproducción durante la carga.
- Usa un reproductor propio; no la plantilla de iframe de Bunny.

Pendientes:

- Elegir poster/miniatura personalizada y preparar una transcripción.
- Los subtítulos en español actuales están incorporados a la imagen; no hay una pista `<track>` independiente.
- Bunny ofrece streaming adaptativo de 240p a 1080p. Los encabezados de caché observados están documentados en `docs/operacion-y-traspaso.md`.

## Headers y caché

`public/_headers` define:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- `Permissions-Policy`
- `Strict-Transport-Security: max-age=2592000` (30 días)
- `Content-Security-Policy-Report-Only`; no está aplicada como política bloqueante.

Los archivos bajo `/assets/` tienen:

- `Cache-Control: public, max-age=31536000, immutable`

Los reportes de CSP siguen mostrando scripts y estilos inline. Revisarlos antes de pasar a una CSP bloqueante; no agregar `'unsafe-inline'` como solución rápida. Los encabezados observados para el manifiesto HLS y los segmentos de Bunny están resumidos en el runbook operativo.

## Sanity

Tipos principales:

- `pagina`: contenido editorial y SEO de una página.
- `video`: datos de reproducción de La película.
- `seo`: título, descripción e imagen para compartir.
- `descripcionProyecto`: contenido enriquecido de El Proyecto.

Las consultas usan perspectiva publicada. Los borradores no llegan al sitio prerenderizado.

El schema impide duplicar el campo `pageId` de una página. El Studio presenta el documento de video como singleton y el sitio consulta su ID fijo.

## Deploy

La configuración publicada está en `frontend/web/wrangler.jsonc`.

Comportamiento principal:

- Carpeta publicada: `build/client`
- Direcciones inexistentes: `404.html`
- Barra final: se normaliza sin barra
- `workers_dev`: desactivado
- URLs de vista previa: desactivadas

El build debe terminar correctamente antes de desplegar.

## CI/CD

GitHub Actions revisa el frontend en Node 22.22 y Node 24.

El workflow de dependencias audita:

- `frontend/web`
- `studio`

La auditoría del Studio falla solo ante vulnerabilidades críticas. El sitio falla ante vulnerabilidades altas o críticas.

## Operación pendiente

- Verificar roles y personas con acceso a Cloudflare y Sanity; las cuentas externas no son auditables desde el repo.
- Ejecutar y registrar exportaciones de Sanity y una prueba de restauración en un dataset separado; el runbook documenta el procedimiento recomendado.
- Notificaciones de builds fallidos.
- Monitoreo básico.
- Checklist de lanzamiento.
- Alta en Google Search Console.
- Verificación final de dominio, HTTPS, 404 y analítica.
- Métricas de campo de Core Web Vitals; las mediciones de PageSpeed disponibles son de laboratorio y no tienen datos de campo.

## Comandos del Studio

Ejecutar desde `studio`:

```sh
npm ci
npm run dev
npm run build
npm run deploy
npx tsc --noEmit
npx eslint .
```
