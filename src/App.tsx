import { lazy, Suspense } from "react";
import { AnimatePresence } from "framer-motion";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { findPage, PAGES } from "./pages";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import CookieBanner from "./components/CookieBanner";
import FaviconUpdater from "./components/FaviconUpdater";
import SkipToMain from "./components/SkipToMain";
import ScrollToTop from "./components/ScrollToTop";
import ContentGate from "./components/ContentGate";
import { ContactModalProvider } from "./context/ContactModalContext";
import { ContactModal } from "./components/ContactModal";
import GoogleIntegrations from "./components/GoogleIntegrations";

// Only staff and partner screens show these messages.
const Toaster = lazy(() => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster })));

const AnimatedRoutes = () => {
  const location = useLocation();
  const showChrome = !findPage(location.pathname).bare;

  return (
    <>
      <ScrollToTop />
      {showChrome && (
        <>
          <Navbar />
          {/* Top fade: solid background under the navbar fading to transparent
              below, so page content scrolling up doesn't visually overlap the
              navbar even with its semi-transparent backdrop. */}
          <div
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 h-[110px] pointer-events-none z-40"
            style={{
              background:
                "linear-gradient(to bottom, hsl(var(--background)) 0%, hsl(var(--background)) 50%, transparent 100%)",
            }}
          />
        </>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          {PAGES.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          {/* vercel.json redirects these too; this covers links followed inside the app. */}
          <Route path="/partnerships" element={<Navigate to="/partnerships/odoo" replace />} />
          <Route path="/odoo-partner" element={<Navigate to="/partnerships/odoo" replace />} />
        </Routes>
      </AnimatePresence>
      {showChrome ? (
        <Footer />
      ) : (
        <Suspense fallback={null}>
          <Toaster />
        </Suspense>
      )}
    </>
  );
};

/** The router comes from the caller: the browser and the build use different ones. */
const App = () => (
  <SiteContentProvider>
    <ContactModalProvider>
      <GoogleIntegrations />
      <ContactModal />
      <FaviconUpdater />
      <SkipToMain />
      <ContentGate>
        <AnimatedRoutes />
      </ContentGate>
      <CookieBanner />
      <WhatsAppButton />
    </ContactModalProvider>
  </SiteContentProvider>
);

export default App;
