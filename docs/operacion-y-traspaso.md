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

## Video en Sanity: comportamiento actual

El Studio permite documentos del tipo `video`, pero el esquema no impone que exista uno solo. El sitio consulta los documentos publicados y selecciona el de `_updatedAt` más reciente.

Consecuencias:

- Para cambiar la película, actualizar el documento de video existente; no crear uno nuevo.
- Si hay más de un documento publicado, se usará el actualizado más recientemente.
- Si se despublica el más reciente y hay otro publicado, el sitio puede pasar a usar ese otro documento.
- Si no queda ninguno publicado, el sitio no recibe una URL HLS.
- Antes de borrar o despublicar documentos, exportar el dataset y revisar cuántos documentos de video están publicados.

La imposición técnica de un único documento queda pendiente de revisar junto con los IDs existentes y el flujo de migración. No borrar ni recrear documentos de producción como parte de este paso.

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
