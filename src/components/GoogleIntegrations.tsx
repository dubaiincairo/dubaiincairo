import { useEffect, useState } from "react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { COOKIE_CONSENT_EVENT, COOKIE_CONSENT_STORAGE_KEY } from "@/lib/cookieConsent";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const SCRIPT_ID = "ga4-script";

/**
 * Loads Google Analytics with the measurement ID from /admin (SEO & Meta Tags),
 * and only after the visitor has accepted analytics cookies. The Search Console
 * code from the same section is written into the pages by scripts/prerender.mjs.
 */
const GoogleIntegrations = () => {
  const { get } = useSiteContent();
  const [accepted, setAccepted] = useState(false);
  const ga4Id = get("seo_ga4_id").trim();

  useEffect(() => {
    const sync = () => setAccepted(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY) === "accepted");
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!accepted || !/^G-[A-Z0-9]+$/i.test(ga4Id) || document.getElementById(SCRIPT_ID)) return;

    const dataLayer = (window.dataLayer ??= []);
    // Google's script only understands the `arguments` object, not an array.
    function gtag(..._args: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      dataLayer.push(arguments);
    }
    gtag("js", new Date());
    gtag("config", ga4Id);

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
    document.head.appendChild(script);
  }, [accepted, ga4Id]);

  return null;
};

export default GoogleIntegrations;
