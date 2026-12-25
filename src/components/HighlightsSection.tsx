import { useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import CaseStudyCard from "@/components/CaseStudyCard";
import { CarouselDots } from "@/components/ui/carousel-dots";
import { loadCaseStudies, usePublicList } from "@/lib/publicData";
import { cardFadeUp, viewportOnce } from "@/lib/animations";
import AnimatedUnderline from "@/components/ui/animated-underline";
import { type CarouselApi, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { useCarouselSwipeHint } from "@/hooks/useCarouselSwipeHint";
import { useSectionParallax } from "@/hooks/useSectionParallax";

const HighlightsSection = () => {
  const { data } = usePublicList("caseStudies", loadCaseStudies);
  const studies = (data ?? []).filter((s) => s.featured).slice(0, 3);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  useCarouselSwipeHint(api, carouselRef);
  const { ref: sectionRef, headerY, orbY, orbScale } = useSectionParallax();

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  if (studies.length === 0) return null;

  return (
    <section ref={sectionRef as RefObject<HTMLElement>} id="highlights" className="relative py-6 md:py-10 px-6 overflow-hidden">
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <motion.div
          className="w-full h-full rounded-full bg-primary/4 blur-[150px]"
          style={{ y: orbY, scale: orbScale }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto">
        <motion.div
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-12"
          style={{ y: headerY }}
        >
          <div>
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-4 block">
              Highlights from Our Collaboration
            </span>
            <h2 className="text-3xl md:text-5xl font-display font-bold leading-tight">
              Real Clients.<br />Measurable Results.
            </h2>
            <AnimatedUnderline align="left" />
          </div>
          <Link
            to="/case-studies"
            className="group inline-flex items-center gap-2 text-sm font-display font-semibold text-primary hover:text-primary/80 transition-colors shrink-0"
          >
            See All Case Studies
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>

        {/* Mobile / tablet: peek carousel */}
        <div ref={carouselRef} className="lg:hidden">
          <Carousel setApi={setApi} opts={{ align: "start", loop: false }} className="w-full">
            <CarouselContent className="-ml-4">
              {studies.map((cs) => (
                <CarouselItem key={cs.id} className="pl-4 basis-[85%] sm:basis-1/2">
                  <motion.div
                    variants={cardFadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={viewportOnce}
                    className="h-full"
                  >
                    <CaseStudyCard study={cs} />
                  </motion.div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden sm:flex -left-4" />
            <CarouselNext className="hidden sm:flex -right-4" />
          </Carousel>
          {studies.length > 1 && (
            <div className="mt-6">
              <CarouselDots count={studies.length} current={current} onSelect={(i) => api?.scrollTo(i)} itemName="case study" />
            </div>
          )}
        </div>

        {/* Desktop: static 3-column grid */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-6">
          {studies.map((cs) => (
            <motion.div key={cs.id} variants={cardFadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <CaseStudyCard study={cs} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HighlightsSection;
