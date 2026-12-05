import { describe, expect, it } from "vitest";

import { buildPageMeta } from "../seo/buildPageMeta";
import { createFakePaginas } from "../services/fake/fakePaginasService";
import { INDEXABLE_PAGE_IDS, isIndexable } from "./indexing";
import { derivePath, getPublishedPages } from "./navigation";

describe("indexing", () => {
  it("solo Inicio y La película pueden indexarse", () => {
    expect(isIndexable("home")).toBe(true);
    expect(isIndexable("la-pelicula")).toBe(true);
    expect(isIndexable("vigilar")).toBe(false);
    expect(isIndexable("una-pagina-que-no-existe")).toBe(false);
  });

  it("todas las páginas indexables existen y están publicadas", () => {
    const publishedIds = getPublishedPages().map((page) => page.id as string);

    for (const id of INDEXABLE_PAGE_IDS) {
      expect(publishedIds).toContain(id);
    }
  });

  it("buildPageMeta pide noindex en las páginas que no son indexables y en ninguna de las que sí", () => {
    const pages = createFakePaginas();

    for (const page of getPublishedPages()) {
      const meta = buildPageMeta(pages, derivePath(page));
      const hasNoindex = meta.some(
        (tag) => "name" in tag && tag.name === "robots",
      );

      expect(hasNoindex, page.id).toBe(!isIndexable(page.id));
    }
  });
});