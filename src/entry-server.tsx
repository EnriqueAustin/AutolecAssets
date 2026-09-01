/**
 * Build-time entry point. Consumed only by scripts/prerender.mjs — never shipped
 * to the browser.
 *
 * Note there is no StrictMode here: it double-renders, which is useful in dev but
 * only wasted work when rendering once to a string.
 */
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App";
import { schemasForRoute } from "./lib/schema";
import { indexableRoutes, routes, OG_IMAGE, SITE_NAME, SITE_URL, type RouteMeta } from "./data/routes";

export { indexableRoutes, routes };

function escapeAttr(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * The <head> tags for a route, as a static string.
 *
 * These are built here rather than harvested from React's rendered output: the
 * OG tags are the whole point of prerendering (social crawlers don't run JS), so
 * they must be emitted deterministically into <head> — not left to wherever
 * React's hoisting happens to place them in a partial render.
 */
export function renderHead(route: RouteMeta): string {
  const fullTitle = route.siteNameFirst
    ? `${SITE_NAME} — ${route.title}`
    : `${route.title} | ${SITE_NAME}`;
  const url = `${SITE_URL}${route.path}`;

  const tags = [
    `<title>${escapeAttr(fullTitle)}</title>`,
    `<meta name="description" content="${escapeAttr(route.description)}" />`,
    `<link rel="canonical" href="${escapeAttr(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeAttr(fullTitle)}" />`,
    `<meta property="og:description" content="${escapeAttr(route.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    `<meta property="og:image" content="${escapeAttr(OG_IMAGE)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(fullTitle)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(route.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(OG_IMAGE)}" />`,
  ];

  if (route.noindex) {
    tags.push(`<meta name="robots" content="noindex, follow" />`);
  }

  for (const schema of schemasForRoute(route)) {
    // `</script>` inside JSON would close the tag early; escape the slash.
    const json = JSON.stringify(schema).replace(/<\//g, "<\\/");
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }

  return tags.join("\n    ");
}

/** The app's markup for a route, as a static string. */
export function renderBody(route: RouteMeta): string {
  return renderToString(
    <StaticRouter location={route.path}>
      <App />
    </StaticRouter>,
  );
}
