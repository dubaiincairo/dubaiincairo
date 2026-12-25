import { useEffect, useRef } from "react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { applyHead, BASE_URL, collectHead, DEFAULT_OG_IMAGE, type PageHead } from "@/lib/head";

interface BreadcrumbItem {
  name: string;
  path: string;
}

interface SEOCommonProps {
  /** The page's address. Leave out only together with `noindex`. */
  canonical?: string;
  noindex?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  jsonLd?: object | object[];
}

interface SEOKeyProps extends SEOCommonProps {
  titleKey: string;
  descriptionKey: string;
  ogImageKey?: string;
  defaultTitle?: string;
  defaultDescription?: string;
}

interface SEORawProps extends SEOCommonProps {
  title: string;
  description: string;
}

type SEOProps = SEOKeyProps | SEORawProps;

export function useSEO(props: SEOProps) {
  const { get } = useSiteContent();

  let title: string;
  let description: string;
  let pageImage = "";
  if ("titleKey" in props) {
    title = get(props.titleKey).trim() || props.defaultTitle || "Dubai in Cairo";
    description = get(props.descriptionKey).trim() || props.defaultDescription || "";
    if (props.ogImageKey) pageImage = get(props.ogImageKey);
  } else {
    ({ title, description } = props);
  }

  const jsonLd: object[] = [];
  if (props.breadcrumbs?.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: props.breadcrumbs.map((b, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: b.name,
        item: `${BASE_URL}${b.path}`,
      })),
    });
  }
  if (props.jsonLd) jsonLd.push(...(Array.isArray(props.jsonLd) ? props.jsonLd : [props.jsonLd]));

  const head: PageHead = {
    title,
    description,
    canonical: props.canonical ? `${BASE_URL}${props.canonical}` : undefined,
    image: pageImage || get("seo_global_og_image") || DEFAULT_OG_IMAGE,
    noindex: props.noindex ?? false,
    jsonLd,
  };

  if (import.meta.env.SSR) collectHead(head);

  const latest = useRef(head);
  latest.current = head;
  const signature = JSON.stringify(head);
  useEffect(() => {
    applyHead(latest.current);
  }, [signature]);
}
