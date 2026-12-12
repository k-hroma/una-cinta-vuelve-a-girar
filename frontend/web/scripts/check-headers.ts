/**Rol: comprueba que el build incluya el archivo _headers con la caché y los headers de seguridad esperados, y que todo lo que hay en build/client/assets lleve un código (hash) en el nombre, porque _headers marca esos archivos como inmutables por un año. Uso: npm run build (lo corre al final) o npm run check:headers. Termina con error si algo falta. */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";

const BUILD_DIR = "build/client";
const ASSETS_DIR = join(BUILD_DIR, "assets");
// Vite pone un código antes de la extensión: nombre-AbC123xY.js
const HASHED_NAME = /-[A-Za-z0-9_-]{8}\.[A-Za-z0-9.]+$/;
const SECURITY_HEADERS = [
  "x-content-type-options",
  "referrer-policy",
  "x-frame-options",
  "permissions-policy",
  "strict-transport-security",
  "content-security-policy-report-only",
];

type Issue = { level: "error"; message: string };

/** Lee _headers: cada línea sin sangría es una ruta y las indentadas son sus headers. */
function readRules(text: string): Map<string, Map<string, string>> {
  const rules = new Map<string, Map<string, string>>();
  let current: Map<string, string> | undefined;
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === "" || line.trim().startsWith("#")) continue;
    if (/^\S/.test(line)) {
      current = rules.get(line.trim()) ?? new Map<string, string>();
      rules.set(line.trim(), current);
    } else if (current) {
      const separator = line.indexOf(":");
      if (separator > 0) {
        current.set(
          line.slice(0, separator).trim().toLowerCase(),
          line.slice(separator + 1).trim(),
        );
      }
    }
  }
  return rules;
}

function checkHeadersFile(): Issue[] {
  const file = join(BUILD_DIR, "_headers");
  if (!existsSync(file)) {
    return [
      {
        level: "error",
        message: `no existe ${file} (va en public/_headers)`,
      },
    ];
  }

  const rules = readRules(readFileSync(file, "utf-8"));
  const all = rules.get("/*");
  const assets = rules.get("/assets/*");
  const issues: Issue[] = [];

  if (!all) {
    issues.push({ level: "error", message: "falta la regla /*" });
  } else {
    for (const name of SECURITY_HEADERS) {
      if (!all.has(name)) {
        issues.push({
          level: "error",
          message: `la regla /* no define ${name}`,
        });
      }
    }
    if (all.has("cache-control")) {
      issues.push({
        level: "error",
        message:
          "la regla /* define Cache-Control: se juntaría con el de /assets/* en los archivos con hash",
      });
    }
  }

  const cache = assets?.get("cache-control") ?? "";
  if (!cache.includes("max-age=31536000") || !cache.includes("immutable")) {
    issues.push({
      level: "error",
      message:
        "la regla /assets/* tiene que definir Cache-Control con max-age=31536000 e immutable",
    });
  }
  return issues;
}

function checkAssets(): { issues: Issue[]; count: number } {
  if (!existsSync(ASSETS_DIR)) {
    return {
      issues: [{ level: "error", message: `no existe ${ASSETS_DIR}` }],
      count: 0,
    };
  }

  const files = (readdirSync(ASSETS_DIR, { recursive: true }) as string[])
    .filter((name) => statSync(join(ASSETS_DIR, name)).isFile())
    .map((name) => basename(name));
  const issues = files
    .filter((name) => !HASHED_NAME.test(name))
    .map<Issue>((name) => ({
      level: "error",
      message: `assets/${name} no tiene código en el nombre y se serviría como inmutable`,
    }));
  return { issues, count: files.length };
}

if (!existsSync(BUILD_DIR)) {
  console.error(`No existe ${BUILD_DIR}. Corré primero: npm run build`);
  process.exit(1);
}

const headers = checkHeadersFile();
const assets = checkAssets();
const issues = [...headers, ...assets.issues];

console.log(`${headers.length > 0 ? "✗" : "✓"} _headers`);
console.log(
  `${assets.issues.length > 0 ? "✗" : "✓"} assets con código en el nombre`,
);
for (const issue of issues) console.log(`    error: ${issue.message}`);

console.log(
  `\n_headers y ${assets.count} archivos de assets revisados: ${issues.length} errores.`,
);
process.exit(issues.length > 0 ? 1 : 0);