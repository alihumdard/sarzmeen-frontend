/**
 * How to reach SarzameenX.
 *
 * One place for the phone number, address and social profiles, because
 * these were previously written out in the footer, the contact page and
 * the "add property" page separately, which is how three of them ended
 * up still showing a placeholder number after the real one was known.
 */

/** As printed for a reader. */
export const phoneDisplay = "+92 304 7138370";

/** Digits only, for `tel:` and `wa.me` links. */
export const phoneDigits = "923047138370";

/** The same line answers WhatsApp. */
export const whatsappNumber = phoneDigits;
export const whatsappDisplay = phoneDisplay;

export const contactEmail = "contact@sarzameenx.com";

export const officeAddressLines = [
  "Al Kabir Town Phase 2,",
  "Raiwind Road, Lahore",
];

/** The address on one line, for a map link or a meta tag. */
export const officeAddress = "Al Kabir Town Phase 2, Raiwind Road, Lahore";

export type SocialPlatform =
  | "facebook"
  | "instagram"
  | "youtube"
  | "tiktok"
  | "linkedin"
  | "x"
  | "pinterest"
  | "threads"
  | "quora"
  | "reddit";

export type SocialLink = {
  platform: SocialPlatform;
  label: string;
  href: string;
};

export const socialProfiles: SocialLink[] = [
  { platform: "facebook",  label: "Facebook",  href: "https://www.facebook.com/sarzameenx/" },
  { platform: "instagram", label: "Instagram", href: "https://www.instagram.com/sarzameenx/" },
  { platform: "youtube",   label: "YouTube",   href: "https://www.youtube.com/@Sarzameenx/" },
  { platform: "tiktok",    label: "TikTok",    href: "https://www.tiktok.com/@sarzameenx" },
  { platform: "linkedin",  label: "LinkedIn",  href: "https://www.linkedin.com/company/sarzameenx/" },
  { platform: "x",         label: "X",         href: "https://x.com/sarzameenx" },
  { platform: "pinterest", label: "Pinterest", href: "https://www.pinterest.com/sarzameenx/" },
  { platform: "threads",   label: "Threads",   href: "https://www.threads.com/@sarzameenx" },
  { platform: "quora",     label: "Quora",     href: "https://www.quora.com/profile/Sarzameen-X" },
  { platform: "reddit",    label: "Reddit",    href: "https://www.reddit.com/user/sarzameenx/" },
];
