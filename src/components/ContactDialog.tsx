import { useRef } from "react";
import { Clock, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import LeadForm from "@/components/LeadForm";
import { useSiteContent } from "@/hooks/useSiteContent";

interface ContactDialogProps {
  open: boolean;
  onClose: () => void;
}

const ContactDialog = ({ open, onClose }: ContactDialogProps) => {
  const { get } = useSiteContent();
  const firstFieldRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className="z-[100] w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-card"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          firstFieldRef.current?.focus();
        }}
      >
        <div className="space-y-3 border-b border-border pb-4">
          <div>
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-primary block mb-1">
              {get("contact_subtitle", "Get Started")}
            </span>
            <DialogTitle className="font-display font-bold text-xl">
              {get("contact_modal_title", "Let's Build Together")}
            </DialogTitle>
          </div>
          <DialogDescription asChild>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="flex items-center gap-1.5">
                <Clock aria-hidden="true" className="w-3 h-3 text-primary" />
                {get("contact_trust_1", "Response within 24 hours")}
              </span>
              <span className="flex items-center gap-1.5">
                <MessageSquare aria-hidden="true" className="w-3 h-3 text-primary" />
                {get("contact_trust_2", "Free consultation call")}
              </span>
            </div>
          </DialogDescription>
        </div>
        <LeadForm firstFieldRef={firstFieldRef} />
      </DialogContent>
    </Dialog>
  );
};

export default ContactDialog;
