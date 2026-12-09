# Una cinta vuelve a girar: sitio

Sitio web de «Una cinta vuelve a girar», hecho con React 19 y React Router 8 en modo framework, con prerender: cada página se genera como HTML estático en el build. El contenido editorial viene de Sanity (ver `../../studio`) y el resultado se publica en Cloudflare Workers.

Este archivo explica cómo trabajar en el sitio. La visión general del proyecto (dominio, deploy, contenido en Sanity, estado y pendientes) está en el `README.md` de la raíz del repositorio.

## Requisitos

- Node.js 22.22 o superior. La revisión automática prueba Node 22 y Node 24, y Cloudflare publica con Node 24.
- npm, para instalar las dependencias y correr los scripts.

## Puesta en marcha

Desde esta carpeta:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Completá `.env.local` con los valores de Sanity (el archivo `.env.example` trae los reales; son públicos). El servidor queda en http://localhost:5173 y genera el HTML de cada página en el servidor, igual que el build.

## Comandos disponibles

- `npm run dev`: servidor de desarrollo con recarga en caliente.
- `npm run build`: verifica tipos, genera el sitio en `build/client`, crea `404.html` y `sitemap.xml`, y después corre `check:hls` y `check:seo`. Si alguno de los dos falla, el build termina con error.
- `npm run preview`: sirve el resultado del build en http://127.0.0.1:4173. Hay que correr `npm run build` antes.
- `npm test`: tests con Vitest, sin red. Hoy son 116 y se omite 1.
- `npm run test:watch`: los mismos tests, en modo vigilancia.
- `npm run test:cms`: el test que consulta el CMS real. Necesita `.env.local` y conexión.
- `npm run lint`: oxlint, el único linter del proyecto.
- `npm run typecheck`: chequeo de TypeScript, sin generar el build.
- `npm run check`: lint y typecheck.
- `npm run check:seo`: revisa las etiquetas SEO, el `noindex` de cada página y el sitemap del build. Con `-- --images` también descarga la imagen para compartir y mide su peso.
- `npm run check:hls`: revisa que `hls.js` esté en un solo archivo y que solo lo pida La película.

No hay un formateador automático configurado. `.editorconfig` define la codificación y las convenciones básicas de los editores, y cada archivo mantiene el estilo que ya tenía.

## Estructura principal

```text
src/
  root.tsx         Documento HTML, estilos globales y favicon
  routes.ts        Rutas de React Router, derivadas de la navegación
  config/          Navegación, indexación y datos del sitio
  layout/          Estructura compartida: header, footer, errores, carga de datos
  components/      Componentes de interfaz (home, menú, navegación)
  pages/public/    Páginas públicas, agrupadas por lado de la cinta
  services/        Capa de datos (Sanity, servicios falsos para tests)
  seo/             Armado de las etiquetas del <head>
  hooks/           Hooks propios, como useHls para el video
  content/         Contenido que vive en el código (imágenes y secciones)
  types/           Tipos propios del sitio
  styles/          Estilos globales, de layout, de componentes y de páginas
  assets/          Imágenes, íconos, texturas y fuentes
scripts/           Verificadores y tareas de build
public/            Archivos que se copian tal cual (robots.txt, íconos)
```

Archivos que conviene conocer:

- `src/config/navigation.ts`: qué páginas existen, cómo se llaman y en qué dirección viven. De acá salen las rutas y el menú.
- `src/config/indexing.ts`: la lista única de páginas que se pueden indexar (`INDEXABLE_PAGE_IDS`). De acá salen el `noindex`, el sitemap y los chequeos de `check:seo`.
- `src/seo/buildPageMeta.ts`: arma el título, la descripción, la canónica, Open Graph y el `noindex` de cada página.
- `src/hooks/useHls.ts`: reproduce el video HLS, de forma nativa o con `hls.js`.

## Cómo agregar una página

1. Agregá la entrada de la página en `src/config/navigation.ts`, con su estado de publicación.
2. Asociá su identificador con el archivo del componente en `src/routes.ts`. El chequeo de tipos del build detecta las asociaciones que falten o sobren.
3. Creá el componente de la página en `src/pages/public/`.
4. En el Studio, agregá la página a la lista de `studio/schemaTypes/pageOptions.ts`, volvé a desplegar el Studio con `npm run deploy` desde `studio/` y creá el documento de la página con su contenido.
5. Cuando la página tenga su contenido definitivo, sumá su identificador a `INDEXABLE_PAGE_IDS` en `src/config/indexing.ts`. Hasta entonces lleva `noindex` y queda fuera del sitemap.

## Imágenes

Reglas generales:

- Las imágenes que quedan bajo el pliegue de la página llevan `loading="lazy"` y `decoding="async"`. Sin carga diferida, React 19 las precarga con prioridad alta en el `<head>` y compiten con lo que se ve primero.
- La imagen principal de la primera pantalla (el fondo del hero) lleva `fetchPriority="high"` y no se difiere.
- Para fotos se usa WebP o AVIF, no PNG. Los PNG pesan mucho con fotografías.
- Las dimensiones fijas en el CSS evitan saltos de diseño. Cuando una imagen no las tiene (por ejemplo, tiene `height: auto`), se le agregan `width` y `height`.

Las imágenes se generan con `sharp-cli`, que se corre con `npx` y no forma parte de las dependencias del proyecto. Se fija la versión para que el resultado sea repetible. Los comandos, desde esta carpeta:

Fondo del hero (cuatro anchos, AVIF y WebP), a partir de `src/assets/img/home-foto-ppal.jpg`, que queda como respaldo:

```sh
mkdir -p src/assets/img/hero
for w in 640 960 1280 1920; do
  npx -y sharp-cli@6.1.0 -i src/assets/img/home-foto-ppal.jpg -o src/assets/img/hero/home-hero-$w.avif -f avif -q 50 resize $w
  npx -y sharp-cli@6.1.0 -i src/assets/img/home-foto-ppal.jpg -o src/assets/img/hero/home-hero-$w.webp -f webp -q 75 resize $w
done
```

Foto de «Cuántas masacres podemos nombrar» (tres anchos, AVIF y WebP), a partir de `src/assets/img/foto-cuantas-masacres.jpg`, que queda como respaldo:

```sh
mkdir -p src/assets/img/masacres
for w in 640 960 1440; do
  npx -y sharp-cli@6.1.0 -i src/assets/img/foto-cuantas-masacres.jpg -o src/assets/img/masacres/cuantas-masacres-$w.avif -f avif -q 50 resize $w
  npx -y sharp-cli@6.1.0 -i src/assets/img/foto-cuantas-masacres.jpg -o src/assets/img/masacres/cuantas-masacres-$w.webp -f webp -q 75 resize $w
done
```

Imagen suelta (retratos, vistas previas): se convierte a WebP con el mismo tamaño. Reemplazá `nombre` por el nombre del archivo sin extensión:

```sh
npx -y sharp-cli@6.1.0 -i src/assets/img/nombre.png -o src/assets/img/nombre.webp -f webp -q 80
```

Textura de fondo: se recomprime en un archivo aparte y después reemplaza al original, que queda en el historial de Git:

```sh
npx -y sharp-cli@6.1.0 -i src/assets/textures/textura.webp -o src/assets/textures/textura-nueva.webp -f webp -q 70
mv src/assets/textures/textura-nueva.webp src/assets/textures/textura.webp
```

Los números de `-q` controlan la calidad: más alto es más fiel y más pesado. Si cambia una foto, hay que volver a correr el comando que le corresponde.

## Verificadores y tests

- Los tests de componentes se escriben con `renderToStaticMarkup` y corren en un entorno sin navegador. Vitest no procesa los archivos `.css` importados; cuando un test necesita revisar un CSS, lo lee con `node:fs`.
- `check:seo` revisa, sobre el HTML generado, que cada página tenga un solo título, una descripción de hasta 160 caracteres, la canónica correcta, Open Graph y tarjeta de Twitter. Comprueba que lleven `noindex` exactamente las páginas que no están en `INDEXABLE_PAGE_IDS`, que `robots.txt` no bloquee el sitio y que el sitemap liste solo las páginas indexables.
- `check:hls` revisa que `hls.js` esté en un solo archivo, que solo lo pida el código de La película y que ninguna página HTML lo precargue.
- La revisión automática de GitHub (`.github/workflows/ci.yml`, en la raíz del repo) corre lint, tests y `npm run build` en Node 22 y 24, en cada push a `main` y en cada pull request.

## Deploy

El sitio se publica en Cloudflare Workers con assets estáticos. La configuración está en `wrangler.jsonc`: la carpeta publicada es `build/client`, las direcciones inexistentes devuelven `404.html` con estado 404, las direcciones con barra final redirigen a la versión sin barra, y las direcciones `workers.dev` y de vista previa están apagadas. Los detalles del dominio, del DNS y del flujo de publicación están en el `README.md` de la raíz.
