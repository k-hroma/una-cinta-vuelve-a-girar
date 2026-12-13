# Operación y recuperación

Este documento describe cómo mantener y recuperar el sitio. No guardar acá contraseñas, tokens, claves privadas ni códigos de recuperación.

## Inventario del proyecto

- Repositorio: `k-hroma/una-cinta-vuelve-a-girar`
- Sitio: https://unacintavuelveagirar.ar
- Sanity Studio: https://una-cinta-vuelve-a-girar.sanity.studio
- Dataset del sitio: `production`
- Worker: `una-cinta-vuelve-a-girar`
- Build del sitio: `frontend/web`
- Responsable operativo: croma.
- Registrador del dominio: croma con cuit de Victoria Irene.
- Cuenta propietaria de GitHub, Cloudflare y Sanity: croma.

Los ajustes de Workers Builds y la propiedad de las cuentas viven en los dashboards externos; no se pueden reconstruir completamente desde este repositorio.

## Deploy del sitio

1. Crear una rama desde `main`.
2. Abrir una PR hacia `main`.
3. Esperar los checks de GitHub y Workers Builds.
4. Fusionar la PR cuando los checks estén verdes.
5. Confirmar que el deploy de producción terminó y revisar el sitio.

El workflow de GitHub verifica el sitio en Node 22 y Node 24, además del Studio. Workers Builds tiene su propia ejecución. Si el build falla, revisar el log de la ejecución más reciente antes de reintentar: los reintentos antiguos pueden conservar una configuración anterior.

### Configuración externa que hay que verificar

Completar estos valores consultando Workers Builds, sin copiar secretos:

- Root directory de Production: verificar en Cloudflare.
- Root directory de Previews Base: verificar en Cloudflare.
- Build command: verificar en Cloudflare.
- Deploy/Preview command: verificar en Cloudflare.
- Variables públicas de build de Sanity: verificar nombres y presencia; no guardar valores privados.

## Publicación de contenido

El cliente del sitio consulta documentos publicados de Sanity durante el build. El sitio se prerenderiza a archivos estáticos. Por eso, después de publicar cambios en Sanity, verificar que se ejecute un build y deploy nuevo antes de dar el contenido por actualizado en producción.

No hay un webhook de publicación verificable en el repositorio. Si se configura uno en Sanity o Cloudflare, registrar acá dónde está y cómo probarlo.

## Video en Sanity y reproducción

El Studio presenta el documento de video como singleton **La película**. El sitio consulta su ID fijo; no elige entre varios documentos por fecha de actualización. En la consulta de Vision del 12 de diciembre de 2026 apareció un documento publicado y ningún borrador visible. Antes de borrar o despublicar documentos, exportar el dataset y verificar su contenido.

La página usa el reproductor propio del sitio con HLS; no usa la plantilla de iframe de Bunny. La conexión al manifiesto se inicia al elegir reproducir. En la prueba manual no aparecieron solicitudes HLS antes de reproducir y sí aparecieron después.

### Datos de Bunny observados

- Streaming adaptativo habilitado, con resoluciones disponibles de 240p a 1080p.
- La película tiene subtítulos en español incorporados a la imagen; no son una pista independiente que el visitante pueda activar o desactivar.
- Bunny ofrece configurar una miniatura personalizada y una descripción para metadata del reproductor. No registrar una miniatura o descripción como configurada hasta elegir materiales definitivos.
- En el manifiesto `.m3u8` se observaron `Cache-Control: public, max-age=30` y `cdn-cache: REVALIDATED`.
- En los segmentos `.ts` se observaron `Cache-Control: public, max-age=2592000` y `cdn-cache: HIT`.

### Accesibilidad verificada

- La navegación por teclado y la visibilidad del foco se verificaron manualmente.
- Narrador anunció los controles y estados claramente.
- Se encontró que la barra espaciadora iniciaba la película, pero no permitía pausarla sin volver a enfocar el botón de reproducción. La corrección del foco debe verificarse antes de dar este punto por resuelto.

## Backups de Sanity

- Frecuencia recomendada: exportar semanalmente mientras el contenido esté activo y siempre antes de cambios de esquema o migraciones.
- Guardar cada exportación cifrada y fuera del repositorio.
- No subir backups a GitHub ni compartirlos: pueden incluir borradores y assets.
- Registrar ubicación protegida, responsable, fecha de la última exportación y resultado de la última prueba de recuperación.
- No considerar que hay una recuperación probada hasta importar una copia en un dataset separado y verificar su contenido. Nunca probar una restauración sobre `production`.

Comando de exportación, ejecutado desde `studio`:

```sh
npx sanity datasets export production "C:\Users\Rocio\Documents\sanity-backups\production-AAAA-MM-DD.tar.gz"
```
