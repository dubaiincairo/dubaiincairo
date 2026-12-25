// Used only while building (scripts/prerender.mjs): turns each public page into
// HTML so search engines, AI assistants and link previews can read it.
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { takeHead } from "@/lib/head";
import { setInitialData, type InitialData } from "@/lib/initialData";
import { findPage, PAGES } from "./pages";

export { loadCaseStudies, loadCaseStudy, loadContent, loadJobs, loadTestimonials } from "@/lib/publicData";
export { BASE_URL, JSONLD_ID, jsonLdText, robotsValue } from "@/lib/head";
export { INITIAL_DATA_ID } from "@/lib/initialData";

/** Public addresses without parameters, in sitemap order. */
export const PUBLIC_PATHS = PAGES.filter((p) => p.file && !p.path.includes(":") && p.path !== "*").map((p) => p.path);

export const render = async (url: string, data: InitialData) => {
  const { Page, file } = findPage(url);
  await Page.preload();
  setInitialData(data);
  try {
    const html = renderToString(
      <StaticRouter location={url}>
        <App />
      </StaticRouter>,
    );
    return { html, head: takeHead(), file };
  } finally {
    setInitialData(null);
  }
};
