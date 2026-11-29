import { cp, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const appDir = path.join(root, "app");
const distDir = path.join(root, "dist");
const apiBase = (process.env.ECHOREAD_API_BASE || "")
  .trim()
  .replace(/\/+$/, "");

if (apiBase && !/^https?:\/\//i.test(apiBase)) {
  throw new Error("ECHOREAD_API_BASE must start with http:// or https://");
}
if (apiBase.includes('"')) {
  throw new Error("ECHOREAD_API_BASE must not contain double quotes");
}

await rm(distDir, { recursive: true, force: true });
await cp(appDir, distDir, { recursive: true });

const indexPath = path.join(distDir, "index.html");
let html = await readFile(indexPath, "utf8");
const metaPattern = /<meta name="echoread-api-base" content="[^"]*">/;
if (!metaPattern.test(html)) {
  throw new Error("echoread-api-base meta tag not found in app/index.html");
}
html = html.replace(
  metaPattern,
  `<meta name="echoread-api-base" content="${apiBase}">`
);
await writeFile(indexPath, html, "utf8");

console.log(`[vercel] built static frontend to dist/ (api base: ${apiBase || "same-origin"})`);
