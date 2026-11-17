import { site } from "./site";

/** Returns a wa.me link, or null when NEXT_PUBLIC_WHATSAPP_NUMBER is empty (buttons are then hidden). */
export function whatsappHref(message: string): string | null {
  const number = site.whatsappNumber.replace(/\D/g, "");
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
