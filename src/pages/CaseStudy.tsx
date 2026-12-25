import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { fadeUp, fadeIn, staggerContainer, cardFadeUp, viewportOnce } from "@/lib/animations";
import { useSEO } from "@/hooks/useSEO";
import PageTransition from "@/components/PageTransition";
import { RichText } from "@/components/ui/rich-text";
import { BASE_URL } from "@/lib/head";
import { getInitialData, type CaseStudyDetail } from "@/lib/initialData";
import { loadCaseStudy } from "@/lib/publicData";
import NotFound from "./NotFound";

const CaseStudy = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const [cs, setCs] = useState<CaseStudyDetail | null | undefined>(() => {
    const builtIn = getInitialData()?.caseStudy;
    return builtIn?.slug === slug ? builtIn : undefined;
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    loadCaseStudy(slug).then(
      (row) => active && setCs(row),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [slug]);

  if (cs) return <CaseStudyView cs={cs} />;
  if (cs === null) return <NotFound />;
  return (
    <PageTransition className="flex min-h-screen items-center justify-center px-6">
      {failed ? (
        <p role="alert" className="text-muted-foreground">
          This case study didn't load. Check your connection and reload the page.
        </p>
      ) : (
        <div role="status" aria-label="Loading case study" className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      )}
    </PageTransition>
  );
};

/** The first sentences of a text, cut at a word, for search results. */
const summary = (html: string, max = 155) => {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[\s,;:.–—-]+$/, "")}…`;
};

const CaseStudyView = ({ cs }: { cs: CaseStudyDetail }) => {
  const path = `/case-studies/${cs.slug}`;
  const description = summary(`${cs.tagline}. ${cs.challenge}`.replace(/([.!?])\. /, "$1 "));

  useSEO({
    title: `${cs.client_name}: ${cs.industry} Case Study | Dubai in Cairo`,
    description,
    canonical: path,
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Case Studies", path: "/case-studies" },
      { name: cs.client_name, path },
    ],
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: `${cs.client_name}: ${cs.tagline}`,
      description,
      url: `${BASE_URL}${path}`,
      author: { "@id": `${BASE_URL}/#organization` },
      publisher: { "@id": `${BASE_URL}/#organization` },
    },
  });

  const metrics = [
    { v: cs.metric_1_value, l: cs.metric_1_label },
    { v: cs.metric_2_value, l: cs.metric_2_label },
    { v: cs.metric_3_value, l: cs.metric_3_label },
  ].filter((m) => m.v);

  return (
    <PageTransition>
      <main id="main-content">

      {/* Hero */}
      <section className="relative pt-24 pb-8 md:pt-28 md:pb-10 px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 30% 50%, hsl(38 80% 55% / 0.05), transparent 60%)' }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-32" style={{ background: 'linear-gradient(180deg, transparent, hsl(38 80% 55% / 0.2), transparent)' }} />

        <div className="relative max-w-4xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" animate="visible">
            <Link to="/case-studies" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
              <ArrowLeft className="w-4 h-4" /> All Case Studies
            </Link>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-primary border border-primary/30 rounded-full px-3 py-1">
                {cs.industry}
              </span>
              {cs.tags?.map((tag) => (
                <span key={tag} className="px-3 py-1 text-xs rounded-full bg-secondary text-secondary-foreground font-medium">
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4 leading-tight">
              {cs.client_name}
            </h1>
            <p className="text-muted-foreground text-xl leading-relaxed max-w-2xl">
              {cs.tagline}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Metrics bar */}
      {metrics.length > 0 && (
        <section className="px-6 pb-12">
          <div className="max-w-4xl mx-auto">
            <motion.div
              className={`grid gap-px bg-border rounded-2xl overflow-hidden ${metrics.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : metrics.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}
              variants={staggerContainer} initial="hidden" animate="visible"
            >
              {metrics.map((m, i) => (
                <motion.div
                  key={i}
                  variants={cardFadeUp}
                  className="bg-card px-4 py-6 sm:px-8 sm:py-8 text-center"
                >
                  <div className="text-4xl md:text-5xl font-display font-bold text-gradient-gold mb-2">{m.v}</div>
                  <div className="text-sm text-muted-foreground">{m.l}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      {/* Content */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto space-y-12">

          {cs.challenge && (
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <h2 className="text-xs font-medium tracking-[0.2em] uppercase text-primary">The Challenge</h2>
              </div>
              <RichText html={cs.challenge} className="text-foreground text-lg leading-relaxed pl-4" />
            </motion.div>
          )}

          {cs.solution && (
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <h2 className="text-xs font-medium tracking-[0.2em] uppercase text-primary">Our Approach</h2>
              </div>
              <RichText html={cs.solution} className="text-foreground text-lg leading-relaxed pl-4" />
            </motion.div>
          )}

          {cs.results && (
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <h2 className="text-xs font-medium tracking-[0.2em] uppercase text-primary">The Results</h2>
              </div>
              <RichText html={cs.results} className="text-foreground text-lg leading-relaxed pl-4" />
            </motion.div>
          )}

          {/* CTA */}
          <motion.div
            variants={fadeIn} initial="hidden" whileInView="visible" viewport={viewportOnce}
            className="glass-card rounded-2xl p-8 text-center mt-16"
            style={{ borderColor: 'hsl(38 80% 55% / 0.2)' }}
          >
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-3">Ready to Be Next?</p>
            <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">Let's Build Your Success Story</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Every partnership starts with a conversation. Tell us about your goals.
            </p>
            <Link
              to="/#contact"
              className="group inline-flex items-center gap-2 px-8 py-3.5 bg-primary text-primary-foreground font-display font-semibold text-sm rounded-lg hover:brightness-110 transition-all"
            >
              Start a Conversation
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </section>

      </main>
    </PageTransition>
  );
};

export default CaseStudy;
