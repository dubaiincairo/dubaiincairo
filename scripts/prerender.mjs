// Runs after `vite build`. Writes one HTML file per public page, already filled
// with its text, title and structured data, plus the sitemap, the 404 page and
// app.html (the empty shell used by staff screens and by case studies published
// after the build).
//
// The content comes from Supabase. If it can't be read the build fails on
// purpose: the previous deployment then stays online, instead of a site with
// missing text replacing it.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const {
  BASE_URL, INITIAL_DATA_ID, JSONLD_ID, PUBLIC_PATHS, jsonLdText, robotsValue, render,
  loadCaseStudies, loadCaseStudy, loadContent, loadJobs, loadTestimonials,
} = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);

const withRetry = async (name, load, attempts = 4) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const result = await load();
      if (!result || (Array.isArray(result) ? result.length : Object.keys(result).length) === 0) {
        throw new Error("no rows returned");
      }
      return result;
    } catch (error) {
      if (attempt === attempts) throw new Error(`Could not load ${name} from Supabase: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }
};

const [content, caseStudies, testimonials] = await Promise.all([
  withRetry("site content", loadContent),
  withRetry("case studies", loadCaseStudies),
  withRetry("testimonials", loadTestimonials),
]);
// Having no open positions is normal.
const jobs = await loadJobs();

const template = await readFile(join(dist, "index.html"), "utf8");
const manifest = JSON.parse(await readFile(join(dist, ".vite/manifest.json"), "utf8"));

const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The code files a page needs, so the browser can fetch them in parallel. */
const preloads = (file) => {
  const seen = new Set();
  const visit = (key) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || seen.has(chunk.file)) return;
    seen.add(chunk.file);
    chunk.imports?.forEach(visit);
  };
  if (file) visit(file);
  return [...seen].map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`);
};

const fontPreloads = Object.values(manifest)
  .filter((m) => /(inter|space-grotesk)-latin-wght-normal\.woff2$/.test(m.src ?? ""))
  .map((m) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${m.file}" />`);
if (fontPreloads.length !== 2) throw new Error("Expected the two site fonts in the build output");

const searchConsoleCode = content.seo_gsc_verification?.trim();

const headTags = (head, file) => {
  const title = escapeHtml(head.title);
  const description = escapeHtml(head.description);
  const image = escapeHtml(head.image);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="robots" content="${robotsValue(head.noindex)}" />`,
    head.canonical && `<link rel="canonical" href="${escapeHtml(head.canonical)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${escapeHtml(head.canonical ?? BASE_URL)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    head.jsonLd.length > 0 &&
      `<script id="${JSONLD_ID}" type="application/ld+json">${jsonLdText(head.jsonLd)}</script>`,
    searchConsoleCode &&
      `<meta name="google-site-verification" content="${escapeHtml(searchConsoleCode)}" />`,
    ...fontPreloads,
    ...preloads(file),
  ]
    .filter(Boolean)
    .join("\n    ");
};

const replaceOnce = (text, search, replacement) => {
  const parts = text.split(search);
  if (parts.length !== 2) throw new Error(`index.html must contain this exactly once: ${search}`);
  return parts.join(replacement);
};

const PAGE_HEAD = template.match(/<!-- page head -->[\s\S]*?<!-- \/page head -->/)?.[0];
if (!PAGE_HEAD) throw new Error("index.html has lost its page head comments");

const writePage = async (url, name, data) => {
  const { html, head, file } = await render(url, data);
  if (!head) throw new Error(`${url} has no title or description (useSEO)`);
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  let page = replaceOnce(template, PAGE_HEAD, headTags(head, file));
  page = replaceOnce(
    page,
    '<div id="root"></div>',
    `<div id="root">${html}</div>\n    <script id="${INITIAL_DATA_ID}" type="application/json">${json}</script>`,
  );
  const target = join(dist, name);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, page);
  return head;
};

const dataFor = (path) => {
  if (path === "/") return { content, caseStudies, testimonials };
  if (path === "/case-studies") return { content, caseStudies };
  if (path === "/careers") return { content, jobs };
  return { content };
};

// The shell keeps the built index.html as it is: empty, and hidden from search.
await writeFile(join(dist, "app.html"), template);

const sitemap = [];
for (const path of PUBLIC_PATHS) {
  const head = await writePage(path, path === "/" ? "index.html" : `${path.slice(1)}.html`, dataFor(path));
  if (head.canonical && !head.noindex) sitemap.push(head.canonical);
}
for (const { slug } of caseStudies) {
  // A typo in /admin shouldn't stop the site from publishing; the page still opens in the browser.
  if (!/^[a-z0-9-]+$/.test(slug)) {
    console.warn(`Skipped the case study "${slug}": use only a-z, 0-9 and hyphens in its address`);
    continue;
  }
  const caseStudy = await loadCaseStudy(slug);
  const head = await writePage(`/case-studies/${slug}`, `case-studies/${slug}.html`, { content, caseStudy });
  sitemap.push(head.canonical);
}
await writePage("/404", "404.html", { content });

await writeFile(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join("\n")}
</urlset>
`,
);

await rm(join(dist, ".vite"), { recursive: true });
await rm(ssrDir, { recursive: true });
console.log(`Wrote ${sitemap.length} public pages, 404.html, app.html and sitemap.xml`);
// The Supabase client keeps a timer running.
process.exit(0);
