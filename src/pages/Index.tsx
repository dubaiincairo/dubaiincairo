import { useSEO } from "@/hooks/useSEO";
import PageTransition from "@/components/PageTransition";
import HeroSection from "@/components/HeroSection";
import StatsSection from "@/components/StatsSection";
import AboutSection from "@/components/AboutSection";
import WhyDifferentSection from "@/components/WhyDifferentSection";
import ValuesSection from "@/components/ValuesSection";
import FounderSection from "@/components/FounderSection";
import ClientsSection from "@/components/ClientsSection";
import HighlightsSection from "@/components/HighlightsSection";
import TechStackTeaser from "@/components/TechStackTeaser";
import TestimonialsSection from "@/components/TestimonialsSection";
import ContactSection from "@/components/ContactSection";
import GoogleBusinessWidget from "@/components/GoogleBusinessWidget";
import SectionIndicator from "@/components/SectionIndicator";

const HOMEPAGE_SECTIONS = [
  { id: "hero",         label: "Home" },
  { id: "about",        label: "About" },
  { id: "why",          label: "Why Us" },
  { id: "work",         label: "Clients" },
  { id: "highlights",   label: "Case Studies" },
  { id: "team",         label: "Founder" },
  { id: "testimonials", label: "Reviews" },
  { id: "contact",      label: "Contact" },
];

const Index = () => {
  useSEO({
    titleKey: "seo_home_title",
    descriptionKey: "seo_home_description",
    defaultTitle: "Dubai in Cairo LLC — Digital Marketing and eBusiness Consultancy",
    defaultDescription: "Digital marketing and eBusiness agency in Cairo. Strategy, branding, media production, websites and Odoo ERP for companies in Egypt and the Gulf.",
    canonical: "/",
    ogImageKey: "seo_home_og_image",
  });

  return (
    <PageTransition>
      <SectionIndicator sections={HOMEPAGE_SECTIONS} />
      <main id="main-content">
        <HeroSection />
        <StatsSection />
        <AboutSection />
        <WhyDifferentSection />
        <ClientsSection />
        <HighlightsSection />
        <ValuesSection />
        <FounderSection />
        <TestimonialsSection />
        <TechStackTeaser />
        <ContactSection />
        <GoogleBusinessWidget />
      </main>
    </PageTransition>
  );
};

export default Index;
