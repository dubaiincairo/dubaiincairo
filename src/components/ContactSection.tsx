import { motion } from "framer-motion";
import { CalendarCheck, Clock, MessageSquare, Tag } from "lucide-react";
import AnimatedUnderline from "@/components/ui/animated-underline";
import { RichText } from "@/components/ui/rich-text";
import LeadForm from "@/components/LeadForm";
import { useBookingLink } from "@/hooks/useBookingLink";
import { useSiteContent } from "@/hooks/useSiteContent";
import { fadeUp, cardFadeUp, viewportOnce } from "@/lib/animations";

const ContactSection = () => {
  const { get } = useSiteContent();
  const booking = useBookingLink();

  const trust = [
    { Icon: Clock, text: get("contact_trust_1", "Response within 24 hours") },
    { Icon: MessageSquare, text: get("contact_trust_2", "Free consultation call") },
    { Icon: Tag, text: get("contact_trust_3", "Transparent pricing") },
  ];

  return (
    <section id="contact" className="relative scroll-mt-16 py-6 md:py-10 px-6 overflow-hidden">
      <div className="absolute top-1/2 right-0 w-[480px] h-[480px] rounded-full bg-primary/4 blur-[150px] translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      <div className="relative max-w-6xl mx-auto grid md:grid-cols-2 gap-10 lg:gap-14 items-start">

        {/* LEFT — left-aligned header + body + trust signals (matches About/Founder rhythm) */}
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-4 block">
            {get("contact_subtitle", "Get Started")}
          </span>
          <h2 className="text-3xl md:text-5xl font-display font-bold leading-tight whitespace-pre-line">
            {get("contact_headline", "Ready to Grow?\nLet's Build.")}
          </h2>
          <AnimatedUnderline align="left" className="mb-5" />
          <RichText
            html={get("contact_subtext", "We're committed to delivering the best AI-driven digital marketing and eCommerce services with measurable impact, flexible execution, and competitive pricing.")}
            className="text-muted-foreground text-base md:text-lg leading-relaxed"
          />

          <ul className="mt-6 md:mt-7 flex flex-col gap-3">
            {trust.map(({ Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-3 text-sm text-foreground">
                <span className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Icon aria-hidden="true" className="w-4 h-4 text-primary" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          {booking.url && (
            <a
              href={booking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2.5 min-h-[44px] px-6 py-3 border border-primary/40 text-primary font-display font-semibold text-sm rounded-lg transition-colors hover:bg-primary/10"
            >
              <CalendarCheck aria-hidden="true" className="w-4 h-4" />
              {booking.label}
            </a>
          )}
        </motion.div>

        {/* RIGHT — form card (placed where Founder's quote card / About's process steps sit) */}
        <motion.div variants={cardFadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
          <LeadForm className="rounded-xl glass-card p-5 md:p-6" />
        </motion.div>

      </div>
    </section>
  );
};

export default ContactSection;
