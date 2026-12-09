/**Rol: punto de entrada de la capa de servicios para los loaders, que corren al generar el sitio. Nunca se importa desde services/sanity/. El código que llega al navegador (componentes) no importa este archivo, porque arrastraría el cliente de Sanity: usa services/errors o los tipos de cada servicio. */
import type { PaginasService } from './paginasService';
import type { VideoService } from './videoService';
import { createSanityPaginasService } from './sanity/sanityPaginasService';
import { createSanityVideoService } from './sanity/sanityVideoService';

export { ContentUnavailableError } from './errors';
export type { PaginasService } from './paginasService';
export type { VideoService } from './videoService';

/** Servicio real, respaldado por Sanity. El cliente se carga recién en la primera consulta, así importar este archivo no exige las variables de entorno. */
export const paginasService: PaginasService = createSanityPaginasService({
  fetchDocs: async () => {
    const { fetchPaginaDocs } = await import('./sanity/queries');
    return fetchPaginaDocs();
  },
});

/** Servicio de la película, también respaldado por Sanity y con la misma carga diferida. */
export const videoService: VideoService = createSanityVideoService({
  fetchDoc: async () => {
    const { fetchVideoDoc } = await import('./sanity/queries');
    return fetchVideoDoc();
  },
});