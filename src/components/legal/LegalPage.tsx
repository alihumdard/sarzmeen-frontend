import Link from "next/link";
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
  subtitle: string;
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
  subtitle,
  summary,
  lastUpdated,
  sections,
  sibling,
}: Props) {
  return (
    <main>
      <PageBanner
        title={title}
        subtitle={subtitle}
        crumbs={[{ label: "Home", href: "/" }, { label: title }]}
      />

      <section className="bg-surface py-10">
        <div className="container-page">
          <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-8">
            {/*
              * Contents, and the contact card under them.
              *
              * The whole column is held to the height of the viewport and
              * laid out as a flex stack: the list takes what room is left
              * and scrolls inside itself, so the contact card below it
              * stays on screen. Capping only the list, as this did at
              * first, let the two together run past the bottom and the
              * card was cut off.
              */}
            <nav
              aria-label="On this page"
              className="mb-6 lg:sticky lg:top-4 lg:mb-0 lg:flex lg:max-h-[calc(100vh-2rem)] lg:flex-col lg:gap-4"
            >
              <details
                open
                className="legal-toc group min-h-0 rounded-xl border border-border bg-white lg:flex lg:flex-col lg:overflow-hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[12px] font-bold uppercase tracking-wide text-heading lg:shrink-0 lg:cursor-default lg:pb-2">
                  On this page
                  <span className="text-[16px] font-normal text-muted transition-transform group-open:rotate-180 lg:hidden">
                    ⌄
                  </span>
                </summary>

                <ol className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-3">
                  {sections.map((s, i) => (
                    <li key={s.heading}>
                      <a
                        href={`#${slug(s.heading)}`}
                        className="flex gap-2.5 rounded-md px-2 py-[7px] text-[12.5px] leading-snug text-muted transition-colors hover:bg-primary-light hover:text-primary"
                      >
                        <span className="w-4 shrink-0 text-right text-[11px] font-semibold text-primary/60">
                          {i + 1}
                        </span>
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>

              {/* Contact, so a reader who wants to act does not have to
                  scroll to the end to find out how. */}
              <div className="hidden shrink-0 rounded-xl border border-border bg-white p-4 lg:block">
                <p className="text-[12px] font-bold uppercase tracking-wide text-heading">
                  Questions?
                </p>
                <div className="mt-3 flex flex-col gap-2.5 text-[12.5px] text-muted">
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
                  <p className="flex items-start gap-2">
                    <LocationPinIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{officeAddress}</span>
                  </p>
                </div>
              </div>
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

              <div className="mt-5 rounded-lg border-l-[3px] border-primary bg-primary-light/40 px-4 py-3.5">
                <p className="text-[13.5px] font-semibold uppercase tracking-wide text-primary">
                  In short
                </p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-heading">
                  {summary}
                </p>
              </div>

              <div className="legal-prose mt-2">
                {sections.map((s, i) => (
                  <section
                    key={s.heading}
                    id={slug(s.heading)}
                    /* Clear of the sticky header when linked to directly.
                       The rule separates sections, so the first has none. */
                    className="mt-7 scroll-mt-24 border-t border-border/70 pt-7 first:mt-6 first:border-t-0 first:pt-0"
                  >
                    <h2 className="flex items-baseline gap-2.5 text-[17px] font-bold text-heading">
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
