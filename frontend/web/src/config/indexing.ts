/**Rol: lista única de las páginas que pueden indexarse en los buscadores. De acá salen el noindex de cada página, el sitemap y las comprobaciones de check:seo. Una página que no esté en esta lista lleva noindex y no entra al sitemap. */

import type { PublishedPage } from "./navigation.ts";

/** Páginas con contenido real, aprobadas para el lanzamiento. Un id que no existe o no está publicado da error al compilar. */
export const INDEXABLE_PAGE_IDS = [
  "home",
  "la-pelicula",
] as const satisfies readonly PublishedPage["id"][];

/** true si la página puede indexarse. */
export function isIndexable(id: string): boolean {
  return (INDEXABLE_PAGE_IDS as readonly string[]).includes(id);
}

