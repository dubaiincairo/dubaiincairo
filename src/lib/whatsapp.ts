/** Used while no number is set in /admin (key `wa_phone`). */
export const DEFAULT_WHATSAPP_PHONE = "201225250554";

export const whatsappUrl = (phone: string, message?: string) => {
  const url = `https://wa.me/${phone.replace(/\D/g, "")}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
};
