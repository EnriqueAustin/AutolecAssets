/**
 * Single source of truth for every route's SEO metadata.
 *
 * Both the runtime `<Seo>` component and the build-time prerenderer
 * (scripts/prerender.mjs) read from here, so the tags a browser sees and the
 * tags a crawler sees can never drift apart.
 */

/** The site's origin. Change this in ONE place when the domain is decided. */
export const SITE_URL = "https://aaaautolec.co.za";

export const SITE_NAME = "Autolec Assets (Pty) Ltd";

export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export type RouteMeta = {
  /** Path-only route, e.g. "/machines". */
  path: string;
  title: string;
  description: string;
  /** Short label used for breadcrumbs. Omitted on the home page. */
  label?: string;
  /** Lead the tab title with the site name instead of the page title (home only). */
  siteNameFirst?: boolean;
  /** Keep out of search indexes and out of the sitemap. */
  noindex?: boolean;
  /** Sitemap priority. */
  priority?: number;
};

export const routes = {
  home: {
    path: "/",
    title: "Agricultural Machinery Repair, Maintenance & Manufacturing",
    description:
      "Autolec Assets manufactures, repairs and maintains agricultural machinery, vehicles and equipment in Middelburg, South Africa — including high-capacity baggers and de-baggers.",
    siteNameFirst: true,
    priority: 1.0,
  },
  machines: {
    path: "/machines",
    title: "Our Machines — Baggers & De-baggers",
    label: "Our Machines",
    description:
      "High-capacity agricultural bagging and de-bagging machines, built for high throughput and simpler maintenance, with loading capacities of 150–200 tonnes per hour.",
    priority: 0.8,
  },
  whatWeOffer: {
    path: "/what-we-offer",
    title: "What We Offer — Electrical, Mechanical & Manufacturing",
    label: "What We Offer",
    description:
      "Repair, maintenance and manufacturing for agricultural equipment: auto-electrical fault finding, mechanical rebuilds, boilermaking and custom bagger and de-bagger manufacturing.",
    priority: 0.8,
  },
  about: {
    path: "/about",
    title: "About Us",
    label: "About Us",
    description:
      "AAA Autolec was established in 1994 by diesel mechanic and auto-electrician Gideon Steenkamp. Today the team handles boilermaking, manufacturing, rebuilds and site maintenance across South Africa.",
    priority: 0.6,
  },
  gallery: {
    path: "/gallery",
    title: "Gallery",
    label: "Gallery",
    description:
      "A selection of Autolec baggers, de-baggers, outloaders and workshop builds — agricultural equipment built, rebuilt and delivered across South Africa.",
    priority: 0.6,
  },
  contact: {
    path: "/contact",
    title: "Contact Us",
    label: "Contact",
    description:
      "Get in touch with Autolec Assets for a quote, a custom bagger or de-bagger build, or on-site repair and maintenance. Based at 53 November St, Middelburg, South Africa.",
    priority: 0.7,
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy",
    label: "Privacy Policy",
    description:
      "How Autolec Assets collects, uses and protects your personal information in line with South Africa's Protection of Personal Information Act (POPIA).",
    priority: 0.3,
    noindex: true,
  },
  terms: {
    path: "/terms",
    title: "Terms of Use",
    label: "Terms of Use",
    description: "The terms that govern your use of the Autolec Assets website.",
    priority: 0.3,
    noindex: true,
  },
  notFound: {
    path: "/404",
    title: "Page Not Found",
    description: "The page you're looking for doesn't exist or has moved.",
    noindex: true,
  },
} satisfies Record<string, RouteMeta>;

/** Every route that should be prerendered and listed in the sitemap. */
export const indexableRoutes: RouteMeta[] = (Object.values(routes) as RouteMeta[]).filter(
  (route) => !route.noindex,
);
