/**Rol: genera el sitemap solo con las páginas indexables (INDEXABLE_PAGE_IDS en src/config/indexing.ts), para que no incluya páginas que todavía necesitan contenido. Uso: node scripts/build-sitemap.ts (lo corre npm run build después de react-router build). */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { isIndexable } from "../src/config/indexing.ts";
import { derivePath, getPublishedPages } from "../src/config/navigation.ts";
import { SITE_URL } from "../src/config/site.ts";

const BUILD_DIR = "build/client";
const OUTPUT = join(BUILD_DIR, "sitemap.xml");

const urls = getPublishedPages()
  .filter((page) => isIndexable(page.id))
  .map((page) => `${SITE_URL}${derivePath(page)}`);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;

writeFileSync(OUTPUT, sitemap, "utf-8");
console.log(`✓ ${OUTPUT} con ${urls.length} direcciones`);