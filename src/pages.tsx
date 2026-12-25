import { lazy, Suspense, useState, type ComponentType } from "react";
import { matchPath } from "react-router-dom";

type PageModule = { default: ComponentType };

/**
 * A page whose code is downloaded when it is first needed. After `preload`
 * resolves it renders straight away, without a loading state: the build and the
 * first page view rely on that.
 */
const page = (load: () => Promise<PageModule>) => {
  let Loaded: ComponentType | null = null;
  const preload = async () => {
    Loaded = (await load()).default;
  };
  const Lazy = lazy(async () => {
    await preload();
    return { default: Loaded! };
  });

  const Page = () => {
    // Fixed per visit, so a page that finishes loading isn't mounted twice.
    const [Component] = useState<ComponentType>(() => Loaded ?? Lazy);
    return (
      <Suspense fallback={<div className="min-h-screen bg-background" aria-busy="true" />}>
        <Component />
      </Suspense>
    );
  };
  return Object.assign(Page, { preload });
};

const NotFound = page(() => import("./pages/NotFound"));

interface PageRoute {
  path: string;
  Page: ReturnType<typeof page>;
  /** Public pages get their own HTML file at build time and a sitemap entry. */
  file?: string;
  /** Sign-in and staff screens, shown without the site's menu and footer. */
  bare?: boolean;
}

export const PAGES: PageRoute[] = [
  { path: "/", Page: page(() => import("./pages/Index")), file: "src/pages/Index.tsx" },
  { path: "/studios", Page: page(() => import("./pages/Studios")), file: "src/pages/Studios.tsx" },
  { path: "/tech", Page: page(() => import("./pages/Tech")), file: "src/pages/Tech.tsx" },
  { path: "/hospitalityapi", Page: page(() => import("./pages/HospitalityApi")), file: "src/pages/HospitalityApi.tsx" },
  { path: "/case-studies", Page: page(() => import("./pages/CaseStudies")), file: "src/pages/CaseStudies.tsx" },
  { path: "/case-studies/:slug", Page: page(() => import("./pages/CaseStudy")), file: "src/pages/CaseStudy.tsx" },
  { path: "/partnerships/odoo", Page: page(() => import("./pages/OdooPartnerPage")), file: "src/pages/OdooPartnerPage.tsx" },
  { path: "/partnerships/yanolja", Page: page(() => import("./pages/YanoljaPartnerPage")), file: "src/pages/YanoljaPartnerPage.tsx" },
  { path: "/partnerships/zoho", Page: page(() => import("./pages/ZohoPartnerPage")), file: "src/pages/ZohoPartnerPage.tsx" },
  { path: "/careers", Page: page(() => import("./pages/Careers")), file: "src/pages/Careers.tsx" },
  { path: "/investors", Page: page(() => import("./pages/Investors")), file: "src/pages/Investors.tsx" },
  { path: "/faq", Page: page(() => import("./pages/FAQ")), file: "src/pages/FAQ.tsx" },
  { path: "/privacy", Page: page(() => import("./pages/PrivacyPolicy")), file: "src/pages/PrivacyPolicy.tsx" },
  { path: "/admin/login", Page: page(() => import("./pages/Login")), bare: true },
  { path: "/admin", Page: page(() => import("./pages/Admin")), bare: true },
  { path: "/reset-password", Page: page(() => import("./pages/ResetPassword")), bare: true },
  { path: "/partner/login", Page: page(() => import("./pages/PartnerLogin")), bare: true },
  { path: "/partner", Page: page(() => import("./pages/PartnerTimeTracker")), bare: true },
  { path: "*", Page: NotFound, file: "src/pages/NotFound.tsx" },
];

export const findPage = (pathname: string) =>
  PAGES.find(({ path }) => matchPath({ path, end: true }, pathname)) ?? PAGES[PAGES.length - 1];
