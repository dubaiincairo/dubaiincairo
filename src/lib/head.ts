// Page titles, descriptions and structured data. In the browser they are
// applied to the document; while the site is being built they are collected so
// each page's HTML already contains its own (see src/entry-server.tsx).

export const BASE_URL = "https://dubaiincairo.com";
export const JSONLD_ID = "dynamic-jsonld";
export const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.jpg`;

export interface PageHead {
  title: string;
  description: string;
  /** Absent on pages that should not appear in search results. */
  canonical?: string;
  image: string;
  noindex: boolean;
  jsonLd: object[];
}

export const robotsValue = (noindex: boolean) =>
  noindex
    ? "noindex, nofollow"
    : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

export const jsonLdText = (schemas: object[]) =>
  JSON.stringify(schemas.length === 1 ? schemas[0] : schemas).replace(/</g, "\\u003c");

let collected: PageHead | null = null;

export const collectHead = (head: PageHead) => {
  collected = head;
};

export const takeHead = () => {
  const head = collected;
  collected = null;
  return head;
};

const setMeta = (name: string, content: string, attr: "name" | "property" = "name") => {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
};

export const applyHead = ({ title, description, canonical, image, noindex, jsonLd }: PageHead) => {
  document.title = title;
  setMeta("description", description);
  setMeta("robots", robotsValue(noindex));
  setMeta("og:title", title, "property");
  setMeta("og:description", description, "property");
  setMeta("og:url", canonical ?? BASE_URL, "property");
  setMeta("og:image", image, "property");
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);
  setMeta("twitter:image", image);

  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;
  } else {
    link?.remove();
  }

  let script = document.getElementById(JSONLD_ID) as HTMLScriptElement | null;
  if (jsonLd.length > 0) {
    if (!script) {
      script = document.createElement("script");
      script.id = JSONLD_ID;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = jsonLdText(jsonLd);
  } else {
    script?.remove();
  }
};
