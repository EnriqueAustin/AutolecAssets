/**
 * Serves dist/ the way Netlify does, so the prerendered output can actually be
 * checked locally.
 *
 * `vite preview` is not usable for this: it rewrites every path to index.html,
 * so /machines returns the home page and the prerendered files are never seen.
 *
 * Netlify's behaviour, reproduced here:
 *   1. exact file            -> /og-image.jpg
 *   2. <path>/index.html     -> /machines  ->  dist/machines/index.html
 *   3. otherwise 404.html with a real 404 status
 *
 * Run with: npm run serve:dist
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const DIST = "dist";
const PORT = Number(process.env.PORT ?? 4180);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

async function tryFile(path) {
  try {
    if (!(await stat(path)).isFile()) return null;
    return await readFile(path);
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  // Strip the query string and block path traversal.
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, "");

  let body = await tryFile(join(DIST, safe));
  let filePath = safe;

  if (!body) {
    const indexPath = join(safe, "index.html");
    body = await tryFile(join(DIST, indexPath));
    if (body) filePath = indexPath;
  }

  if (!body) {
    const notFound = await tryFile(join(DIST, "404.html"));
    res.writeHead(404, { "Content-Type": TYPES[".html"] });
    res.end(notFound ?? "Not found");
    console.log(`404 ${pathname}`);
    return;
  }

  res.writeHead(200, {
    "Content-Type": TYPES[extname(filePath).toLowerCase()] ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });
  res.end(body);
  console.log(`200 ${pathname} -> ${filePath}`);
}).listen(PORT, () => {
  console.log(`Serving ${DIST}/ like Netlify on http://localhost:${PORT}`);
});
