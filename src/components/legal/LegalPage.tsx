import Link from "next/link";
import LegalContents from "@/components/legal/LegalContents";
import PageBanner from "@/components/layout/PageBanner";
import { contactEmail, officeAddress, phoneDisplay } from "@/constants/contact";
import {
  EnvelopeIcon,
  LocationPinIcon,
  PhoneIcon,
} from "@/components/ui/Icons";

export type LegalSection = {
  heading: string;
  body: React.ReactNode;
};

type Props = {
  title: string;
  /** The line under the title in the banner. */
  description: string;
  /** The one-paragraph version, shown before the numbered sections. */
  summary: string;
  lastUpdated: string;
  sections: LegalSection[];
  /** The other legal page, linked at the foot. */
  sibling: { href: string; label: string; blurb: string };
};

/** "1. Who we are" -> "who-we-are", for the contents links. */
function slug(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * The frame both legal pages sit in.
 *
 * A policy is read by someone looking for one particular answer, not
 * front to back, so the headings are listed down the side and stay put
 * while the text scrolls, and each one can be linked to directly. On a
 * phone the list collapses into a summary the reader can open.
 */
export default function LegalPage({
  title,
  description,
  summary,
  lastUpdated,
  sections,
  sibling,
}: Props) {
  return (
    <main>
      <PageBanner
        title={title}
        description={description}
        crumbs={[{ label: "Home", href: "/" }, { label: title }]}
        /* The same skyline the services page uses, so the two match. */
        image="/images/city-lahore-skyline.jpg"
      />

      <section className="bg-surface py-10 pb-16">
        <div className="container-page">
          <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-8">
            {/*
              * Contents and contact, in one card.
              *
              * The column is held to the viewport and laid out as a flex
              * stack: the list takes what room is left and scrolls inside
              * itself, so the contact details below stay on screen.
              * Capping only the list, as this did at first, let the two
              * together run past the bottom and the contact was cut off.
              */}
            <nav
              aria-label="On this page"
              className="mb-6 lg:sticky lg:top-[119px] lg:mb-0 lg:max-h-[calc(100vh-135px)]"
            >
              <details
                open
                className="legal-toc group flex min-h-0 flex-col overflow-hidden rounded-xl border border-border border-l-[3px] border-l-primary bg-white lg:max-h-[inherit]"
              >
                <summary className="flex shrink-0 cursor-pointer list-none items-center justify-between border-b border-border/70 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.1em] text-heading lg:cursor-default">
                  On this page
                  <span className="text-[15px] font-normal text-muted transition-transform group-open:rotate-180 lg:hidden">
                    ⌄
                  </span>
                </summary>

                <LegalContents
                  items={sections.map((s) => ({
                    id: slug(s.heading),
                    heading: s.heading,
                  }))}
                />

                {/* Contact, so a reader who wants to act does not have to
                    reach the end to find out how. */}
                <div className="shrink-0 border-t border-border/70 bg-surface/60 px-4 py-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-heading">
                    Questions?
                  </p>
                  <div className="mt-2.5 flex flex-col gap-2 text-[12.5px] text-muted">
                    <a
                      href={`mailto:${contactEmail}`}
                      className="flex items-start gap-2 transition-colors hover:text-primary"
                    >
                      <EnvelopeIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="break-all">{contactEmail}</span>
                    </a>
                    <a
                      href={`tel:${phoneDisplay.replace(/\s/g, "")}`}
                      className="flex items-center gap-2 transition-colors hover:text-primary"
                    >
                      <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
                      {phoneDisplay}
                    </a>
                    <p className="flex items-start gap-2 leading-snug">
                      <LocationPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{officeAddress}</span>
                    </p>
                  </div>
                </div>
              </details>
            </nav>

            {/* The document */}
            <article className="rounded-xl border border-border bg-white p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
                <h1 className="text-[22px] font-bold text-heading sm:text-[25px]">
                  {title}
                </h1>
                <span className="rounded-full bg-primary-light px-3 py-1 text-[11.5px] font-semibold text-primary">
                  Updated {lastUpdated}
                </span>
              </div>

              <div className="mt-6 rounded-lg border-l-[3px] border-primary bg-primary-light/40 px-4 py-4 sm:px-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
                  In short
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-heading">
                  {summary}
                </p>
              </div>

              <div className="legal-prose mt-2">
                {sections.map((s, i) => (
                  <section
                    key={s.heading}
                    /* The rule separates sections, so the first has none. */
                    className="mt-7 border-t border-border/70 pt-7 first:mt-6 first:border-t-0 first:pt-0"
                  >
                    {/* The id sits on the heading, not the section: the
                        section starts 28px of padding above it, so a
                        contents list measuring the section marked the next
                        one current while its heading was still off screen. */}
                    <h2
                      id={slug(s.heading)}
                      className="flex scroll-mt-[125px] items-baseline gap-2.5 text-[17px] font-bold text-heading"
                    >
                      <span className="text-[13px] font-bold text-primary/70">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {s.heading}
                    </h2>
                    <div className="mt-3">{s.body}</div>
                  </section>
                ))}
              </div>

              <div className="mt-9 flex flex-col gap-3 rounded-lg bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[13px] leading-relaxed text-muted">
                  {sibling.blurb}
                </p>
                <Link
                  href={sibling.href}
                  className="inline-flex w-fit shrink-0 items-center gap-2 rounded-md border border-primary px-4 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                >
                  {sibling.label}
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
