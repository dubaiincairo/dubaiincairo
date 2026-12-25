/** Used while no number is set in /admin (key `wa_phone`). */
export const DEFAULT_WHATSAPP_PHONE = "201225250554";

/** Shown in the chat window until editors write their own in /admin. */
export const WHATSAPP_QUICK_REPLIES = [
  { label: "Marketing and branding", message: "Hello, I'd like to talk about marketing or branding for my company." },
  { label: "Website or online store", message: "Hello, I'd like to talk about a website or online store." },
  { label: "Odoo or Zoho system", message: "Hello, I'd like to talk about an Odoo or Zoho system for my company." },
  { label: "Something else", message: "Hello, I have a question for Dubai in Cairo." },
];

export const whatsappUrl = (phone: string, message?: string) => {
  const url = `https://wa.me/${phone.replace(/\D/g, "")}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
};
