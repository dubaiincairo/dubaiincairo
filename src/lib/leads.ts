export interface LeadFields {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
}

export type LeadErrors = Partial<Record<keyof LeadFields, string>>;

const LIMITS: Record<keyof LeadFields, number> = { name: 100, email: 255, phone: 20, company: 120, message: 2000 };

export const trimLead = (fields: LeadFields): LeadFields => ({
  name: fields.name.trim(),
  email: fields.email.trim(),
  phone: fields.phone.trim(),
  company: fields.company.trim(),
  message: fields.message.trim(),
});

/** What to show next to each field; empty when the form can be sent. */
export const leadErrors = (lead: LeadFields): LeadErrors => {
  const errors: LeadErrors = {};
  if (!lead.name) errors.name = "Enter your name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.email = "Enter a valid email address";
  if (lead.phone && !/^[+()\d\s-]{5,}$/.test(lead.phone)) errors.phone = "Enter a valid phone number";
  if (!lead.message) errors.message = "Tell us what you need";
  for (const name of Object.keys(LIMITS) as (keyof LeadFields)[]) {
    if (lead[name].length > LIMITS[name]) errors[name] = `Use ${LIMITS[name].toLocaleString("en")} characters or fewer`;
  }
  return errors;
};

export interface Lead extends LeadFields {
  service: string;
}

/** Joins the chosen country code and the number, unless the number has its own. */
export const fullPhone = (countryCode: string, phone: string) => {
  const number = phone.trim();
  if (!number) return "";
  if (number.startsWith("+")) return number;
  return `${countryCode} ${number.replace(/^0+/, "")}`;
};

// People need longer than this to fill in the form; scripts don't.
const MIN_FILL_TIME_MS = 3000;

/** True when the hidden field was filled in or the form came back too fast. */
export const looksAutomated = (hiddenField: string, shownAt: number, now = Date.now()) =>
  hiddenField.trim() !== "" || now - shownAt < MIN_FILL_TIME_MS;

export const submitLead = async (lead: Lead) => {
  const { supabase } = await import("@/integrations/supabase/client");
  const { error } = await supabase.from("contact_submissions").insert({
    name: lead.name,
    email: lead.email,
    phone: lead.phone || null,
    company: lead.company || null,
    subject: lead.service || null,
    message: lead.message,
  });
  if (error) throw new Error(error.message);

  // The enquiry is saved at this point, so a failed email isn't an error for the visitor.
  supabase.functions
    .invoke("send-notification", {
      body: {
        type: "contact",
        data: {
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          company: lead.company,
          subject: lead.service,
          message: lead.message,
        },
      },
    })
    .catch(() => {});
};
