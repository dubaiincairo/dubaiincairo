import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { CaseStudyRow } from "@/lib/initialData";

const CaseStudyCard = ({ study }: { study: CaseStudyRow }) => {
  const metrics = [
    { value: study.metric_1_value, label: study.metric_1_label },
    { value: study.metric_2_value, label: study.metric_2_label },
    { value: study.metric_3_value, label: study.metric_3_label },
  ].filter((m) => m.value);

  return (
    <Link
      to={`/case-studies/${study.slug}`}
      className="group glass-card gradient-border rounded-xl p-6 flex flex-col h-full hover-lift"
    >
      <div className="mb-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors duration-300 leading-tight">
            {study.client_name}
          </h3>
          <ArrowRight aria-hidden="true" className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-all duration-300 group-hover:translate-x-1 shrink-0 mt-1" />
        </div>
        <span className="text-xs font-medium text-primary/80 uppercase tracking-wider">{study.industry}</span>
        <p className="text-muted-foreground text-sm leading-relaxed mt-2">{study.tagline}</p>
      </div>

      {metrics.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mt-auto pt-5 border-t border-border/50">
          {metrics.map((m) => (
            <div key={`${m.value}-${m.label}`} className="text-center">
              <div className="text-lg font-display font-bold text-gradient-gold">{m.value}</div>
              <div className="text-[11px] text-muted-foreground leading-tight mt-0.5">{m.label}</div>
            </div>
          ))}
        </div>
      )}

      {study.tags && study.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-4">
          {study.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="px-2 py-0.5 text-[11px] rounded-md bg-secondary text-secondary-foreground font-medium">
              {tag}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
};

export default CaseStudyCard;
