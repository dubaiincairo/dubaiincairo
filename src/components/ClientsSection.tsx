import { useState, type RefObject } from "react";
import { motion } from "framer-motion";
import { useSiteContent } from "@/hooks/useSiteContent";
import { RichText } from "@/components/ui/rich-text";
import { useSectionParallax } from "@/hooks/useSectionParallax";
import { imageUrl } from "@/lib/images";

const MAX_SLOTS = 24;

interface Logo {
  name: string;
  url: string;
}

const ClientsSection = () => {
  const { get } = useSiteContent();
  const { ref: sectionRef, headerY, orbY, orbScale } = useSectionParallax();

  // Order is editor-controlled via admin drag-and-drop (clients_order CMS key).
  // Missing/invalid entries fall back to natural 1..N order.
  const orderRaw = get("clients_order", "").trim();
  const parsed = orderRaw
    ? orderRaw.split(",").map((s) => parseInt(s, 10)).filter((n) => Number.isFinite(n) && n >= 1 && n <= MAX_SLOTS)
    : [];
  const seen = new Set(parsed);
  for (let i = 1; i <= MAX_SLOTS; i++) if (!seen.has(i)) parsed.push(i);
  const order = parsed.slice(0, MAX_SLOTS);

  const logos: Logo[] = [];
  for (const i of order) {
    const enabled = get(`client_logo_${i}_enabled`, "true").trim();
    if (enabled === "false") continue;
    const name = get(`client_logo_${i}_name`, "").trim();
    const url = get(`client_logo_${i}_url`, "").trim();
    if (!name && !url) continue;
    logos.push({ name: name || `Client ${i}`, url });
  }

  if (logos.length === 0) return null;

  return (
    <section ref={sectionRef as RefObject<HTMLElement>} id="work" className="relative py-6 md:py-10 overflow-hidden">
      {/* Ambient gold wash — scroll-parallax drifts the orb */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[240px] pointer-events-none">
        <motion.div
          className="w-full h-full"
          style={{ y: orbY, scale: orbScale, background: "radial-gradient(ellipse, hsl(38 80% 55% / 0.05), transparent 70%)" }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-6">
        <motion.div className="text-center mb-8" style={{ y: headerY }}>
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-3 block">
            {get("clients_subtitle", "Success Partners")}
          </span>
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-2">
            {get("clients_headline", "Trusted by Brands That Mean Business")}
          </h2>
          <RichText
            html={get("clients_description", "From global pharmaceutical giants to beloved local names.")}
            className="text-muted-foreground text-sm max-w-xl mx-auto"
          />
        </motion.div>
      </div>

      {/* Single-row continuous marquee — framed by a thin top and bottom rule */}
      <div className="relative border-y border-border/30 bg-card/20">
        <LogoMarquee items={logos} />
      </div>
    </section>
  );
};

/* ─────────────────── Marquee ─────────────────── */

// Three identical copies side by side; moving by one third loops seamlessly.
const COPIES = [0, 1, 2];

const LogoMarquee = ({ items }: { items: Logo[] }) => (
  <div className="group/marquee relative overflow-hidden py-2">
    {/* fade edges */}
    <div
      className="absolute left-0 top-0 bottom-0 w-16 md:w-32 z-10 pointer-events-none"
      style={{ background: "linear-gradient(to right, hsl(var(--background)), transparent)" }}
    />
    <div
      className="absolute right-0 top-0 bottom-0 w-16 md:w-32 z-10 pointer-events-none"
      style={{ background: "linear-gradient(to left, hsl(var(--background)), transparent)" }}
    />

    <div className="flex w-max items-center animate-logo-marquee group-hover/marquee:[animation-play-state:paused]">
      {COPIES.map((n) => (
        <ul key={n} className="flex flex-shrink-0 items-center" aria-hidden={n > 0 || undefined}>
          {items.map((logo) => (
            <LogoCell key={`${logo.name}-${logo.url}`} logo={logo} />
          ))}
        </ul>
      ))}
    </div>
  </div>
);

const LogoCell = ({ logo }: { logo: Logo }) => {
  // Resized copy first, then the original, then the client's name.
  const [attempt, setAttempt] = useState(0);
  const sources = [...new Set([imageUrl(logo.url, 384), logo.url])].filter(Boolean);
  const src = sources[attempt];

  return (
    <li className="relative mr-4 flex h-20 w-48 flex-shrink-0 items-center justify-center px-4 group">
      {src ? (
        <img
          src={src}
          alt={logo.name}
          width={160}
          height={80}
          loading="lazy"
          decoding="async"
          className="h-20 w-40 object-contain opacity-60 brightness-0 invert group-hover:opacity-100 transition-opacity duration-300"
          onError={() => setAttempt((n) => n + 1)}
        />
      ) : (
        <span className="font-display font-semibold text-base text-muted-foreground group-hover:text-foreground transition-colors duration-300 tracking-wide whitespace-nowrap text-center">
          {logo.name}
        </span>
      )}
    </li>
  );
};

export default ClientsSection;
