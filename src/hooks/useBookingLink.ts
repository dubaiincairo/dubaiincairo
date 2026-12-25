import { useSiteContent } from "@/hooks/useSiteContent";

/** The free call link from /admin → Founder. An empty address hides the buttons. */
export const useBookingLink = () => {
  const { get } = useSiteContent();
  return {
    url: get("founder_calendly_url").trim(),
    label: get("founder_cta_label", "Reserve a Consultation"),
  };
};
