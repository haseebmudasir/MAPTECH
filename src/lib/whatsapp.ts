import { site } from "@/config/site";

/** Builds a wa.me link. Without a configured number, WhatsApp lets the visitor pick a chat. */
export function whatsappUrl(product?: string | null) {
  const text = product
    ? `${site.whatsappMessage}\n\nI'm interested in: ${product}.`
    : site.whatsappMessage;
  const number = site.contact.whatsapp.value.replace(/\D/g, "");
  const base = number ? `https://wa.me/${number}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}
