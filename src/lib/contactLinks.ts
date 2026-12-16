import { phoneDigits, phoneDisplay, whatsappNumber } from "@/constants/contact";

/**
 * Call and WhatsApp links for a listing, agent or agency.
 *
 * Every one of these goes to Sarzameen X, not to the number stored on
 * the record. The directory is seeded with placeholder agencies whose
 * numbers belong to nobody, so a visitor tapping "Call" reached a dead
 * line or a stranger. Enquiries come to us and we pass them on.
 *
 * When the client is ready to publish real agents with real numbers,
 * these four exports are the only place that has to change.
 */
export const callHref = `tel:+${phoneDigits}`;
export const whatsappHref = `https://wa.me/${whatsappNumber}`;
export const callDisplay = phoneDisplay;

/** Pre-fills the WhatsApp message with what the visitor was looking at. */
export function whatsappAbout(subject?: string) {
  if (!subject) return whatsappHref;

  return `${whatsappHref}?text=${encodeURIComponent(
    `Hi, I am interested in ${subject} on Sarzameen X.`,
  )}`;
}
