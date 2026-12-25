import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import { RichText } from "@/components/ui/rich-text";

const tel = (display: string) => `tel:${display.replace(/[^\d+]/g, "")}`;

const Footer = () => {
  const { get } = useSiteContent();

  const exploreLinks = [
    { href: "/",               label: get("nav_link_home",        "Home") },
    { href: "/studios",        label: get("nav_link_studios",     "Studios") },
    { href: "/case-studies",   label: get("nav_link_cases",       "Case Studies") },
    { href: "/careers",        label: get("nav_link_careers",     "Careers") },
    { href: "/tech",           label: get("nav_link_tech",        "Tech Stack") },
    { href: "/hospitalityapi", label: get("hosp_footer_link",     "Hospitality API") },
    { href: "/faq",            label: get("nav_link_faq",         "FAQ") },
    { href: "/investors",      label: get("nav_link_investors",   "Investors") },
  ];

  const partnerLinks = [
    { href: "/partnerships/odoo",    label: get("nav_partner_odoo",    "Odoo ERP") },
    { href: "/partnerships/yanolja", label: get("nav_partner_yanolja", "Yanolja Cloud") },
    { href: "/partnerships/zoho",    label: get("nav_partner_zoho",    "Zoho") },
  ];

  const phones = [
    get("footer_phone_1", "+20 120 200 0068"),
    get("footer_phone_2", "+966 59 597 9064"),
  ];

  return (
    <footer className="relative pt-8 md:pt-10 pb-5 px-6 border-t border-border">
      {/* Gold accent line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-px" style={{ background: 'linear-gradient(90deg, transparent, hsl(38 80% 55% / 0.3), transparent)' }} />

      <div className="max-w-6xl mx-auto">

        {/* 3-column grid (brand spans 2 of 4 cols → 50% width with phones underneath) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-7">

          {/* Brand + tagline + phones */}
          <div className="col-span-2 md:col-span-2">
            <span
              aria-label="Dubai in Cairo"
              className="font-display font-semibold text-foreground text-xl inline-flex items-center gap-1.5"
            >
              <span className="text-gradient-gold">{get("nav_brand_1", "Dubai")}</span>
              <span>{get("nav_brand_2", "in")}</span>
              <span className="text-gradient-gold">{get("nav_brand_3", "Cairo")}</span>
            </span>
            <RichText
              html={get("footer_tagline", "From Dubai to Cairo, we transferred the scope, the challenges, and the quality.")}
              className="mt-2 text-xs italic text-muted-foreground max-w-md leading-relaxed"
            />
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
              {phones.map((p) => (
                <a
                  key={p}
                  href={tel(p)}
                  aria-label={`Call ${p}`}
                  className="inline-flex min-h-[32px] items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  <Phone aria-hidden="true" className="w-3 h-3 text-primary/80" />
                  {p}
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-foreground mb-2.5">
              {get("footer_explore_label", "Explore")}
            </h2>
            <ul className="flex flex-col">
              {exploreLinks.map((l) => (
                <li key={l.href}>
                  <Link to={l.href} className="inline-flex min-h-[32px] items-center text-sm text-muted-foreground hover:text-primary transition-colors duration-200">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Partnerships */}
          <div>
            <h2 className="text-[11px] font-semibold tracking-[0.2em] uppercase text-foreground mb-2.5">
              {get("footer_partnerships_label", "Partnerships")}
            </h2>
            <ul className="flex flex-col">
              {partnerLinks.map((l) => (
                <li key={l.href}>
                  <Link to={l.href} className="inline-flex min-h-[32px] items-center text-sm text-muted-foreground hover:text-primary transition-colors duration-200">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom strip: copyright + legal */}
        <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="whitespace-pre-line text-center sm:text-left">
            {get("footer_copyright", "© Dubai in Cairo for Digital Marketing & eBusiness Solutions LLC · All Rights Reserved")}
          </span>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="inline-flex min-h-[32px] items-center hover:text-primary transition-colors duration-200">
              Privacy Policy
            </Link>
            <span className="text-border">·</span>
            <Link to="/partner" className="inline-flex min-h-[32px] items-center hover:text-primary transition-colors duration-200">
              Partner & Support Portal
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
