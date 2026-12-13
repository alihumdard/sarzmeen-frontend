import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/contact/ContactForm";
import PageBanner from "@/components/layout/PageBanner";
import StayUpdatedStrip from "@/components/layout/StayUpdatedStrip";
import SocialIcon from "@/components/layout/SocialIcon";
import {
  ArrowRightIcon,
  CheckIcon,
  EnvelopeIcon,
  LocationPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  SupportIcon,
  UsersIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import {
  contactEmail,
  officeAddress,
  officeAddressLines,
  phoneDigits,
  phoneDisplay,
  socialProfiles,
  whatsappNumber,
} from "@/constants/contact";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact SarzameenX for property guidance, listing support and real estate assistance across Pakistan.",
};

const contactChannels = [
  {
    Icon: PhoneIcon,
    title: "Call Us",
    value: phoneDisplay,
    detail: "Mon - Sat: 9:00 AM - 7:00 PM",
    href: `tel:+${phoneDigits}`,
  },
  {
    Icon: WhatsAppIcon,
    title: "WhatsApp",
    value: phoneDisplay,
    detail: "We reply quickly",
    href: `https://wa.me/${whatsappNumber}`,
  },
  {
    Icon: EnvelopeIcon,
    title: "Email Us",
    value: contactEmail,
    detail: "We'll respond within 24 hours",
    href: `mailto:${contactEmail}`,
  },
  {
    Icon: LocationPinIcon,
    title: "Our Location",
    value: "Al Kabir Town Phase 2, Lahore",
    detail: "Raiwind Road",
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeAddress)}`,
  },
];

const reasons = [
  {
    Icon: UsersIcon,
    title: "Expert Guidance",
    text: "Get professional advice from our real estate experts.",
  },
  {
    Icon: SupportIcon,
    title: "Quick Response",
    text: "We value your time and respond promptly.",
  },
  {
    Icon: ShieldCheckIcon,
    title: "Trusted Support",
    text: "Reliable & transparent support at every step.",
  },
  {
    Icon: CheckIcon,
    title: "Better Deals",
    text: "Find the best properties and exclusive opportunities.",
  },
];

/*
 * One office, the real one. The page previously listed four — Islamabad,
 * Karachi and Rawalpindi among them — with invented street addresses and
 * phone numbers one digit apart, which would have sent callers nowhere.
 */
const office = {
  city: "Lahore Office",
  addressLines: officeAddressLines,
  phone: phoneDisplay,
  image: "/images/city-1.jpg",
};

const faqs = [
  {
    q: "How can I list my property on SarzameenX?",
    a: "Create an account, go to \"Add Property\" and fill in your listing details. Our team reviews and publishes it within 24 hours.",
  },
  {
    q: "How long does it take to sell a property?",
    a: "It varies by location and price, but verified listings on SarzameenX typically get inquiries within the first week.",
  },
  {
    q: "Is there any fee for listing a property?",
    a: "Basic listings are free. Featured placements have a small fee — details are shown before you confirm.",
  },
  {
    q: "Do you provide property verification?",
    a: "Yes, our team verifies ownership documents and listing details before a property is marked as Verified.",
  },
  {
    q: "How can I contact customer support?",
    a: "Use the form on this page, call or WhatsApp us directly, or email contact@sarzameenx.com — we typically reply within a few hours.",
  },
  {
    q: "In which cities is SarzameenX available?",
    a: "We currently cover Lahore, Islamabad, Karachi, Rawalpindi, Faisalabad and Multan, with more cities being added regularly.",
  },
];


export default function ContactPage() {
  return (
    <main>
      <PageBanner
        title="We're Here to Help You"
        description="Have a question or need assistance? Our team is ready to help you find the right property or solve any queries."
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
        image="/images/contact-banner.jpg"
      />

      <section className="bg-white py-8 sm:py-10">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
            {/* Send Us a Message */}
            <section className="rounded-lg border border-border bg-white p-5 shadow-[0_12px_34px_rgba(15,35,28,0.08)] sm:p-6">
              <div>
                <h2 className="text-[20px] font-bold text-heading">
                  Send Us a Message
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                  Fill out the form and our team will get back to you as soon
                  as possible.
                </p>
              </div>

              <ContactForm />
            </section>

            {/* Get In Touch */}
            <aside className="rounded-lg border border-border bg-white p-5 shadow-[0_12px_34px_rgba(15,35,28,0.08)] sm:p-6">
              <h2 className="text-[20px] font-bold text-heading">
                Get In Touch
              </h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                Reach out to us through any of these channels.
              </p>

              <div className="mt-6 space-y-5">
                {contactChannels.map(({ Icon, title, value, detail, href }) => (
                  <a
                    key={title}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="group flex gap-4 rounded-md p-1 transition-colors hover:bg-primary-light"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-bold text-heading">
                        {title}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-heading">
                        {value}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-muted">
                        {detail}
                      </span>
                    </span>
                  </a>
                ))}
              </div>

              <div className="mt-7 border-t border-border pt-5">
                <p className="text-[13px] font-bold text-heading">Follow Us</p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {socialProfiles.map(({ platform, label, href }) => (
                    <a
                      key={platform}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-primary transition-colors hover:bg-primary-dark"
                    >
                      <SocialIcon platform={platform} className="h-4 w-4 text-white" />
                    </a>
                  ))}
                </div>
              </div>
            </aside>
          </div>

          {/* Why Contact SarzameenX */}
          <section className="mt-6 rounded-lg border border-primary/10 bg-surface p-5 sm:p-6">
            <h2 className="text-center text-[18px] font-bold text-heading">
              Why Contact SarzameenX?
            </h2>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {reasons.map(({ Icon, title, text }) => (
                <div key={title} className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[13px] font-bold text-heading">
                      {title}
                    </h3>
                    <p className="mt-1 text-[12px] leading-relaxed text-muted">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>

      {/* Our Office */}
      <section className="bg-white pb-10">
        <div className="container-page">
          <div className="text-center">
            <h2 className="text-[22px] font-bold text-heading">
              Visit Our Office
            </h2>
            <p className="mt-1.5 text-[13px] text-muted">
              Come and see us in Lahore, or call ahead to arrange a time.
            </p>
          </div>

          {/*
            * One office, shown once. The page used to carry a card and a
            * map panel that repeated the same address a few hundred pixels
            * apart, and with three of the four offices gone the lone card
            * sat marooned in the middle of the row. Details and map are
            * now two halves of the same block.
            */}
          <div className="mt-7 overflow-hidden rounded-xl border border-border bg-white lg:grid lg:grid-cols-[minmax(0,1fr)_1.25fr]">
            {/* Details */}
            <div className="flex flex-col">
              <div className="relative h-40 lg:h-44">
                <Image
                  src={office.image}
                  alt={office.city}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_45%,rgba(0,0,0,0.45)_100%)]" />
                <h3 className="absolute bottom-3 left-5 text-[16px] font-bold text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]">
                  {office.city}
                </h3>
              </div>

              <div className="flex flex-1 flex-col gap-4 p-5">
                <p className="flex gap-2.5 text-[13px] leading-relaxed text-muted">
                  <LocationPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    {office.addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </p>

                <a
                  href={`tel:+${phoneDigits}`}
                  className="flex items-center gap-2.5 text-[13px] text-muted transition-colors hover:text-primary"
                >
                  <PhoneIcon className="h-4 w-4 shrink-0 text-primary" />
                  {office.phone}
                </a>

                <a
                  href={`mailto:${contactEmail}`}
                  className="flex items-center gap-2.5 text-[13px] text-muted transition-colors hover:text-primary"
                >
                  <EnvelopeIcon className="h-4 w-4 shrink-0 text-primary" />
                  {contactEmail}
                </a>

                <Link
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeAddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex w-fit items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-dark"
                >
                  Get Directions
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Map */}
            <div className="relative min-h-[220px] border-t border-border bg-[#edf2ee] lg:min-h-full lg:border-l lg:border-t-0">
              <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(90deg,rgba(31,122,77,0.12)_1px,transparent_1px),linear-gradient(180deg,rgba(31,122,77,0.12)_1px,transparent_1px)] [background-size:44px_44px]" />
              <div className="absolute left-[12%] top-[30%] h-1.5 w-[70%] -rotate-3 rounded-full bg-white/80 shadow-sm" />
              <div className="absolute left-[8%] top-[62%] h-1.5 w-[80%] rotate-2 rounded-full bg-white/80 shadow-sm" />

              <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-[0_10px_25px_rgba(31,122,77,0.34)]">
                  <LocationPinIcon className="h-6 w-6" />
                </span>
                <span className="mt-2 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-heading shadow-sm">
                  Al Kabir Town Phase 2
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* FAQs */}
      <section className="bg-white pb-10">
        <div className="container-page">
          <h2 className="text-center text-[22px] font-bold text-heading">
            Frequently Asked Questions
          </h2>

          <div className="mx-auto mt-7 grid max-w-[980px] gap-3 lg:grid-cols-2">
            {faqs.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-md border border-border bg-white px-4 py-3.5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13px] font-semibold text-heading marker:content-none">
                  {q}
                  <span className="shrink-0 text-primary transition-transform group-open:rotate-180">
                    ⌄
                  </span>
                </summary>
                <p className="mt-3 text-[12px] leading-relaxed text-muted">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}
