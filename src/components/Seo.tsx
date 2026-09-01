import { useEffect } from "react";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "../data/routes";

type SeoProps = {
  title: string;
  description: string;
  /** Path-only canonical, e.g. "/machines". */
  path?: string;
  /** Set on pages that should be kept out of search indexes (e.g. 404). */
  noindex?: boolean;
  /**
   * Lead the tab/title with the site name instead of the page title. Used on the
   * home page so the browser tab reads "Autolec Assets…" rather than the tagline.
   */
  siteNameFirst?: boolean;
};

/**
 * Keeps the document head in sync with the current route.
 *
 * This renders nothing and works imperatively, which is deliberate. The head
 * tags that matter for crawlers are written into the static HTML at build time
 * by scripts/prerender.mjs — social crawlers don't run JavaScript, so they have
 * to be there before React starts. Rendering them as JSX as well would mean
 * either duplicate tags in the document or a hydration mismatch (renderToString
 * emits hoistable tags inline in the body, while the client lifts them to head).
 *
 * So the prerenderer owns the initial tags, and this component updates them in
 * place on client-side navigation. In dev, where nothing is prerendered, it
 * creates the tags on first run instead.
 */
function upsertMeta(attr: "name" | "property", key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

function setRobots(noindex: boolean) {
  const el = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (noindex) {
    upsertMeta("name", "robots", "noindex, follow");
  } else if (el) {
    el.remove();
  }
}

export function Seo({ title, description, path = "", noindex = false, siteNameFirst = false }: SeoProps) {
  const fullTitle = siteNameFirst ? `${SITE_NAME} — ${title}` : `${title} | ${SITE_NAME}`;
  const url = `${SITE_URL}${path}`;

  useEffect(() => {
    document.title = fullTitle;

    upsertMeta("name", "description", description);
    upsertCanonical(url);

    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", OG_IMAGE);

    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", OG_IMAGE);

    setRobots(noindex);
  }, [fullTitle, description, url, noindex]);

  return null;
}
