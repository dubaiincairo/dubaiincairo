import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import { fadeUp, staggerContainer, cardFadeUp } from "@/lib/animations";
import { loadCaseStudies, usePublicList } from "@/lib/publicData";
import CaseStudyCard from "@/components/CaseStudyCard";
import PageTransition from "@/components/PageTransition";

const CaseStudies = () => {
  const { data: studies, failed } = usePublicList("caseStudies", loadCaseStudies);
  const [filter, setFilter] = useState("All");
  const industries = [...new Set((studies ?? []).map((s) => s.industry).filter(Boolean))];

  useSEO({
    titleKey: "seo_cases_title",
    descriptionKey: "seo_cases_description",
    defaultTitle: "Case Studies & Client Results — Dubai in Cairo",
    defaultDescription: "Verified client growth metrics, performance case studies, and digital transformations across Egypt and the Gulf.",
    canonical: "/case-studies",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Case Studies", path: "/case-studies" },
    ],
  });

  const filtered = (studies ?? []).filter((s) => filter === "All" || s.industry === filter);

  return (
    <PageTransition>
      <main id="main-content">

      <section className="relative pt-24 pb-8 md:pt-28 md:pb-10 px-6 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(circle, hsl(38 80% 55% / 0.05), transparent 70%)' }} />

        <div className="relative max-w-6xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" animate="visible">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-4 block">
              Highlights from Our Collaboration
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4 leading-tight">
              Real Clients.<br />Measurable Results.
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl">
              A selection of partnerships where strategy met execution — and the numbers proved it.
            </p>
          </motion.div>

          {/* Industry filter */}
          {industries.length > 1 && (
            <motion.div
              className="flex flex-wrap gap-2 mt-10"
              variants={fadeUp} initial="hidden" animate="visible"
            >
              {["All", ...industries].map((ind) => (
                <button
                  key={ind}
                  type="button"
                  aria-pressed={filter === ind}
                  onClick={() => setFilter(ind)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 ${
                    filter === ind
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {ind}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      <section className="relative px-6 pb-20">
        <div className="relative max-w-6xl mx-auto">
          <h2 className="sr-only">Projects</h2>
          {studies ? (
            <motion.div
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
              variants={staggerContainer} initial="hidden" animate="visible"
            >
              {filtered.map((cs) => (
                <motion.div key={cs.id} variants={cardFadeUp}>
                  <CaseStudyCard study={cs} />
                </motion.div>
              ))}
            </motion.div>
          ) : failed ? (
            <p role="alert" className="py-20 text-center text-muted-foreground">
              The case studies didn't load. Check your connection and reload the page.
            </p>
          ) : (
            <div className="flex justify-center py-20" role="status" aria-label="Loading case studies">
              <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            </div>
          )}
        </div>
      </section>

      </main>
    </PageTransition>
  );
};

export default CaseStudies;
