/**
 * Prerenders every indexable route to a real static HTML file.
 *
 * Why: the site is a client-rendered SPA, so the built index.html ships an empty
 * <div id="app">. Browsers are fine — React fills it in — but Facebook, WhatsApp,
 * LinkedIn and X do not execute JavaScript when they scrape a link, so every
 * shared URL showed the homepage's title, description and image. This writes the
 * per-route <head> into static HTML so crawlers see the right thing.
 *
 * Run automatically as part of `npm run build`. Expects two builds to have
 * already happened: the client build into dist/, and the SSR build into
 * dist-ssr/ (see package.json).
 *
 * Netlify serves an existing static file before applying the non-forced
 * `/* -> /index.html 200` catch-all, so dist/machines/index.html wins for
 * /machines while unknown paths still fall back to the SPA shell.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const DIST = "dist";
const SSR_ENTRY = join(process.cwd(), "dist-ssr", "entry-server.js");

const { indexableRoutes, routes, renderHead, renderBody } = await import(
  pathToFileURL(SSR_ENTRY).href
);

const template = await readFile(join(DIST, "index.html"), "utf8");

// Strip the tags the prerenderer replaces per route, leaving the shared ones
// (charset, viewport, icons, manifest, theme-color, fonts, LocalBusiness JSON-LD).
function stripPerRouteTags(html) {
  return html
    .replace(/\s*<title>[\s\S]*?<\/title>/g, "")
    .replace(/\s*<meta\s+name="description"[^>]*>/g, "")
    .replace(/\s*<meta\s+property="og:[^"]*"[^>]*>/g, "")
    .replace(/\s*<meta\s+name="twitter:[^"]*"[^>]*>/g, "")
    .replace(/\s*<link\s+rel="canonical"[^>]*>/g, "");
}

const base = stripPerRouteTags(template);

if (!base.includes("</head>")) {
  throw new Error("Could not find </head> in dist/index.html — cannot inject per-route tags.");
}
if (!/<div id="app">\s*<\/div>/.test(base)) {
  throw new Error('Could not find an empty <div id="app"></div> in dist/index.html.');
}

let written = 0;

// The indexable routes, plus the 404 page. Netlify serves a publish-root
// 404.html with a real 404 status for any path that doesn't match a file, which
// is why the SPA catch-all rewrite is gone from public/_redirects: every real
// route is now a real file, so an unknown URL should genuinely 404 rather than
// quietly serving the home page's markup under the wrong address.
for (const route of [...indexableRoutes, routes.notFound]) {
  const head = renderHead(route);
  const rendered = renderBody(route);

  // React 19's Float emits <link rel="preload" as="image"> for eager images. In
  // a full-document SSR those land in <head>; renderToString of a subtree drops
  // them at the top of the body instead, where they (a) break hydration, because
  // the client hoists them out, and (b) do nothing useful that late.
  // Lift them into <head>, which is both correct and where they actually help —
  // this is what gives the homepage its hero preload.
  const preloads = rendered.match(/<link[^>]*rel="preload"[^>]*\/?>/g) ?? [];
  const body = rendered.replace(/<link[^>]*rel="preload"[^>]*\/?>/g, "");

  const headBlock = [head, ...preloads].join("\n    ");

  const html = base
    .replace("</head>", `  ${headBlock}\n  </head>`)
    .replace(/<div id="app">\s*<\/div>/, `<div id="app">${body}</div>`);

  // "/" -> dist/index.html, "/404" -> dist/404.html,
  // "/machines" -> dist/machines/index.html
  const outPath =
    route.path === "/"
      ? join(DIST, "index.html")
      : route.path === "/404"
        ? join(DIST, "404.html")
        : join(DIST, route.path.replace(/^\//, ""), "index.html");

  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, html, "utf8");

  const kb = (Buffer.byteLength(html) / 1024).toFixed(0);
  console.log(`  prerendered ${route.path.padEnd(16)} -> ${outPath} (${kb} KB)`);
  written++;
}

console.log(`\nPrerendered ${written} routes.`);
