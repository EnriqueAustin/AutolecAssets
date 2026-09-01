/**
 * Structured data (JSON-LD) built from the site's own content.
 *
 * Everything here is derived from src/data — never hand-written — so the markup
 * cannot drift from what's on the page. The prerenderer injects the result into
 * each route's <head> at build time.
 *
 * Deliberately omitted: price and availability on Product, and aggregateRating
 * on LocalBusiness. Both would have to be invented, and fabricated review or
 * price markup is a manual-action risk.
 */
import { faqs, machines, contact } from "../data/site";
import { SITE_NAME, SITE_URL, type RouteMeta } from "../data/routes";

type Json = Record<string, unknown>;

/** FAQPage — the homepage FAQ accordion. */
export function faqSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** ItemList of Product entries for the baggers and de-baggers. */
export function machinesSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Autolec agricultural machines",
    itemListElement: machines.map((machine, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: machine.title,
        description: machine.copy[0],
        url: `${SITE_URL}/machines`,
        category: "Agricultural machinery",
        brand: { "@type": "Brand", name: SITE_NAME },
        manufacturer: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        additionalProperty: machine.specs.map(([name, value]) => ({
          "@type": "PropertyValue",
          name,
          value,
        })),
      },
    })),
  };
}

/** BreadcrumbList. Returns null for the home page, which has no trail. */
export function breadcrumbSchema(route: RouteMeta): Json | null {
  if (!route.label || route.path === "/") return null;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: route.label,
        item: `${SITE_URL}${route.path}`,
      },
    ],
  };
}

/** ContactPage details for /contact. */
export function contactSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${SITE_NAME}`,
    url: `${SITE_URL}/contact`,
    mainEntity: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      email: contact.email,
      telephone: contact.officeTel,
      address: {
        "@type": "PostalAddress",
        streetAddress: contact.address[0],
        addressLocality: contact.address[1],
        postalCode: contact.address[2],
        addressRegion: "Mpumalanga",
        addressCountry: "ZA",
      },
    },
  };
}

/** Every JSON-LD block that belongs on a given route. */
export function schemasForRoute(route: RouteMeta): Json[] {
  const blocks: Json[] = [];

  const breadcrumb = breadcrumbSchema(route);
  if (breadcrumb) blocks.push(breadcrumb);

  if (route.path === "/") blocks.push(faqSchema());
  if (route.path === "/machines") blocks.push(machinesSchema());
  if (route.path === "/contact") blocks.push(contactSchema());

  return blocks;
}
