import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode, type Ref } from "react";
import { ArrowRight, CheckCircle, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RichText } from "@/components/ui/rich-text";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useBookingLink } from "@/hooks/useBookingLink";
import { useSiteContent } from "@/hooks/useSiteContent";
import { fullPhone, leadErrors, looksAutomated, submitLead, trimLead, type LeadErrors, type LeadFields } from "@/lib/leads";
import { cn } from "@/lib/utils";

const COUNTRY_CODES = [
  { code: "+20",  label: "Egypt" },
  { code: "+971", label: "UAE" },
  { code: "+966", label: "Saudi Arabia" },
  { code: "+965", label: "Kuwait" },
  { code: "+974", label: "Qatar" },
  { code: "+973", label: "Bahrain" },
  { code: "+968", label: "Oman" },
  { code: "+962", label: "Jordan" },
  { code: "+961", label: "Lebanon" },
  { code: "+249", label: "Sudan" },
  { code: "+218", label: "Libya" },
  { code: "+212", label: "Morocco" },
  { code: "+216", label: "Tunisia" },
  { code: "+213", label: "Algeria" },
  { code: "+1",   label: "USA" },
  { code: "+44",  label: "UK" },
  { code: "+49",  label: "Germany" },
  { code: "+33",  label: "France" },
  { code: "+90",  label: "Turkey" },
  { code: "+91",  label: "India" },
  { code: "+86",  label: "China" },
];

const SERVICES = [
  "Digital Marketing",
  "Branding & Creative",
  "Website or eCommerce",
  "Odoo ERP",
  "Hospitality Systems",
  "Something else",
];

const EMPTY: LeadFields = { name: "", email: "", phone: "", company: "", message: "" };

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

const Field = ({ id, label, error, children }: FieldProps) => (
  <div>
    <label htmlFor={id} className="block text-xs font-medium text-muted-foreground mb-1">
      {label}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="text-xs text-destructive mt-1">
        {error}
      </p>
    )}
  </div>
);

interface LeadFormProps {
  firstFieldRef?: Ref<HTMLInputElement>;
  className?: string;
}

/** The enquiry form, used in the homepage contact section and the pop-up. */
const LeadForm = ({ firstFieldRef, className }: LeadFormProps) => {
  const { get } = useSiteContent();
  const booking = useBookingLink();
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const hiddenFieldRef = useRef<HTMLInputElement>(null);
  const shownAt = useRef(0);
  const [form, setForm] = useState(EMPTY);
  const [service, setService] = useState("");
  const [countryCode, setCountryCode] = useState("+20");
  const [errors, setErrors] = useState<LeadErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") shownAt.current = Date.now();
  }, [status]);

  const id = (name: string) => `${formId}-${name}`;
  const field = (name: keyof LeadFields) => ({
    id: id(name),
    name,
    value: form[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [name]: e.target.value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id(name)}-error` : undefined,
    className: "bg-background/60",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const lead = trimLead(form);
    const found = leadErrors(lead);
    const first = (Object.keys(EMPTY) as (keyof LeadFields)[]).find((name) => found[name]);
    if (first) {
      setErrors(found);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (looksAutomated(hiddenFieldRef.current?.value ?? "", shownAt.current)) {
      setStatus("sent");
      return;
    }
    setStatus("sending");
    try {
      await submitLead({ ...lead, phone: fullPhone(countryCode, lead.phone), service });
      setForm(EMPTY);
      setService("");
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className={cn("flex flex-col items-center gap-4 text-center py-4", className)}>
        <CheckCircle aria-hidden="true" className="w-12 h-12 text-primary" />
        <h3 className="text-2xl font-display font-semibold">{get("contact_success_title", "Thank You!")}</h3>
        <RichText
          html={get("contact_success_msg", "We'll get back to you within 24 hours.")}
          className="text-muted-foreground"
        />
        {booking.url && (
          <Button asChild className="mt-2">
            <a href={booking.url} target="_blank" rel="noopener noreferrer">{booking.label}</a>
          </Button>
        )}
        <Button variant="outline" onClick={() => setStatus("idle")}>
          {get("contact_success_btn", "Send Another Message")}
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className={cn("space-y-3.5", className)}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field id={id("name")} label={get("contact_name_label", "Name *")} error={errors.name}>
          <Input ref={firstFieldRef} {...field("name")} autoComplete="name" required placeholder={get("contact_name_placeholder", "Your name")} />
        </Field>
        <Field id={id("email")} label={get("contact_email_label", "Email *")} error={errors.email}>
          <Input {...field("email")} type="email" autoComplete="email" required placeholder={get("contact_email_placeholder", "you@company.com")} />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field id={id("phone")} label={get("contact_phone_label", "Phone")} error={errors.phone}>
          <div className="flex gap-2">
            {/* Shows only the code; the list also names the country. */}
            <div className="relative w-[84px] shrink-0">
              <NativeSelect
                aria-label="Country code"
                autoComplete="tel-country-code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="text-transparent"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>{c.label} ({c.code})</option>
                ))}
              </NativeSelect>
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-mono text-sm tabular-nums">
                {countryCode}
              </span>
            </div>
            <Input {...field("phone")} type="tel" autoComplete="tel-national" placeholder={get("contact_phone_placeholder", "100 000 0000").replace(/^\+\d{1,3}\s+/, "")} />
          </div>
        </Field>
        <Field id={id("company")} label={get("contact_company_label", "Company")} error={errors.company}>
          <Input {...field("company")} autoComplete="organization" placeholder={get("contact_company_placeholder", "Company name")} />
        </Field>
      </div>

      <Field id={id("service")} label={get("contact_service_label", "Service of interest")}>
        <NativeSelect id={id("service")} value={service} onChange={(e) => setService(e.target.value)}>
          <option value="">Select a service (optional)</option>
          {SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </NativeSelect>
      </Field>

      <Field id={id("message")} label={get("contact_message_label", "Message *")} error={errors.message}>
        <Textarea {...field("message")} required rows={3} placeholder={get("contact_message_placeholder", "Tell us about your project and goals...")} className="bg-background/60 resize-none" />
      </Field>

      {/* Hidden from people; scripts that fill in every field give themselves away. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Leave this field empty</label>
        <input ref={hiddenFieldRef} id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Button
        type="submit"
        disabled={status === "sending"}
        className="shimmer-btn w-full px-8 py-3 text-base font-display font-semibold glow-gold"
      >
        {status === "sending" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
        {status === "sending" ? "Sending..." : get("contact_cta", "Start a Project")}
        {status !== "sending" && <ArrowRight className="w-4 h-4" />}
      </Button>

      <p role="alert" className="text-sm text-destructive empty:hidden">
        {status === "failed" &&
          "Your message wasn't sent. Check your connection and try again, or email info@dubaiincairo.com."}
      </p>
    </form>
  );
};

export default LeadForm;
