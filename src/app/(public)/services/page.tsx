import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PageBanner from "@/components/layout/PageBanner";
import { iconFor } from "@/components/services/serviceIcons";
import { CheckIcon } from "@/components/ui/Icons";
import {
  servicesCta,
  servicesIntro,
  servicesStats,
} from "@/constants/servicesContent";
import { getPublicServices } from "@/lib/api/services";
import type { Service } from "@/types/service";

/** Services to a page. Four keeps the run short enough to scroll. */
const PAGE_SIZE = 4;

export const metadata: Metadata = {
  title: "Digital Services: Websites, SEO & Marketing",
  description:
    "Website development, SEO, AI automation, email marketing and analytics from SarzameenX, with a specialist focus on real estate.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  /*
   * The services are admin-managed, so a failed fetch should leave the rest
   * of the page standing rather than taking it down with an error screen.
   */
  const all = await getPublicServices().catch(() => []);

  const sp = await searchParams;
  const raw = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const requested = Math.max(1, Number(raw) || 1);

  const lastPage = Math.max(1, Math.ceil(all.length / PAGE_SIZE));

  /*
   * A page past the end would render an empty run under a heading that says
   * there are services, so send the reader to the last real page instead.
   */
  if (requested > lastPage && all.length > 0) {
    redirect(lastPage === 1 ? "/services" : `/services?page=${lastPage}`);
  }

  const page = Math.min(requested, lastPage);
  const start = (page - 1) * PAGE_SIZE;
  const services = all.slice(start, start + PAGE_SIZE);

  return (
    <main>
      <PageBanner
        title="Our Services"
        /*
          Every service, named. Four of eleven were listed, so the banner
          read as the whole offering while most of it sat unmentioned
          until somebody scrolled. Lead generation leads, as the client
          asked: it is the work closest to what this site is for.
        */
        description="Real estate lead generation and paid ads, real estate marketing, websites, SEO, AI and business automation, web applications, analytics and conversion, email marketing, content and video, UI/UX design, and social media management."
        crumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
        contentMaxWidth="720px"
        image="/images/city-lahore-skyline.jpg"
      />

      {/* Intro beside the figures, rather than centred above them. */}
      <section className="bg-white py-10 sm:py-14">
        <div className="container-page">
          <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-light px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {servicesIntro.eyebrow}
              </span>

              <h2 className="mt-4 text-balance text-[26px] font-bold leading-[1.2] text-heading sm:text-[34px]">
                {servicesIntro.heading}
              </h2>

              {servicesIntro.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 text-[13.5px] leading-7 text-muted"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Hairline grid: gap-px over a border-coloured background. */}
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
              {servicesStats.map((stat) => (
                <div key={stat.label} className="bg-surface px-5 py-7 sm:px-6">
                  <dt className="text-[22px] font-bold leading-none text-primary sm:text-[26px]">
                    {stat.value ?? all.length}
                  </dt>
                  <dd className="mt-2 text-[11.5px] leading-5 text-muted">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Each service as a numbered row, read top to bottom. */}
      {services.length > 0 && (
        <section className="bg-surface py-10 sm:py-14">
          <div className="container-page">
            <div className="flex flex-col">
              {services.map((service, index) => (
                <ServiceRow
                  key={service.id}
                  service={service}
                  /* Numbering runs across pages: page 2 starts at 05. */
                  index={start + index}
                  isLast={index === services.length - 1}
                />
              ))}
            </div>

            {lastPage > 1 && (
              <ServicePager page={page} lastPage={lastPage} total={all.length} />
            )}
          </div>
        </section>
      )}

      {/* Closing call to action */}
      <section className="bg-surface pb-12 sm:pb-16">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,var(--color-primary)_0%,var(--color-primary-dark)_100%)] px-6 py-9 text-center shadow-[0_14px_40px_rgba(31,122,77,0.28)] sm:px-10 sm:py-11">
            {/* Soft light from the top right, so the panel is not flat green. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10 blur-2xl"
            />

            <div className="relative">
              <h2 className="text-balance text-[22px] font-bold text-white sm:text-[28px]">
                {servicesCta.heading}
              </h2>

              <p className="mx-auto mt-3 max-w-[560px] text-[13px] leading-6 text-white/85">
                {servicesCta.description}
              </p>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href={servicesCta.buttonHref}
                  className="inline-flex h-11 w-full items-center justify-center rounded-md bg-white px-7 text-[13px] font-bold text-primary transition-transform hover:scale-[1.02] sm:w-auto"
                >
                  {servicesCta.buttonLabel}
                </Link>

                <Link
                  href="/properties"
                  className="inline-flex h-11 w-full items-center justify-center rounded-md border border-white/35 px-7 text-[13px] font-bold text-white transition-colors hover:bg-white/10 sm:w-auto"
                >
                  Browse properties
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/**
 * One service, as a numbered step. Every panel stays on the same side so
 * 01 to 06 reads as a single run down the page.
 */
function ServiceRow({
  service,
  index,
  isLast,
}: {
  service: Service;
  index: number;
  isLast: boolean;
}) {
  const Icon = iconFor(service.icon);

  const step = String(index + 1).padStart(2, "0");

  return (
    <div className="relative grid lg:grid-cols-[64px_1fr]">
      {/* Numbered spine, so the six rows read as one sequence. */}
      <div className="relative hidden justify-center lg:flex">
        <span className="absolute top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 border-primary bg-white font-mono text-[12px] font-bold text-primary">
          {step}
        </span>

        {/*
          * The line linking one step to the next. On the last row it
          * fades out rather than disappearing: cutting it off left the
          * sequence looking broken, as though a row had failed to load.
          */}
        <span
          aria-hidden="true"
          className={
            isLast
              ? "absolute bottom-0 top-5 w-px bg-[linear-gradient(to_bottom,var(--color-border)_0%,var(--color-border)_35%,transparent_100%)]"
              : "absolute bottom-0 top-5 w-px bg-border"
          }
        />
      </div>

      <article className="group mb-5 overflow-hidden rounded-2xl border border-border bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_12px_30px_rgba(31,122,77,0.12)]">
      {/* Header band */}
      <div className="relative flex items-center gap-4 overflow-hidden bg-[linear-gradient(145deg,var(--color-primary)_0%,var(--color-primary-dark)_100%)] px-6 py-5 sm:px-7">
        {/* Faint circles, so the band has some depth behind the icon. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-white/[0.08]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-20 h-44 w-44 rounded-full bg-white/[0.05]"
        />

        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-inset ring-white/25 transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14">
          <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
        </span>

        <div className="relative min-w-0 flex-1">
          {/* The spine carries the number on desktop; show it here when
              the spine is hidden at narrow widths. */}
          <span className="block font-mono text-[11px] font-bold tracking-widest text-white/60 lg:hidden">
            {step}
          </span>
          <h3 className="text-[17px] font-bold leading-snug text-white sm:text-[19px]">
            {service.title}
          </h3>
          <p className="mt-1 text-[12px] font-medium text-white/75">
            {service.outcome}
          </p>
        </div>
      </div>

      {/* Detail */}
      <div className="min-w-0 px-6 py-6 sm:px-7 sm:py-7">
        <p className="text-[13.5px] leading-7 text-muted">
          {service.summary}
        </p>

        <ul className="mt-5 grid gap-x-8 gap-y-3 border-t border-border pt-5 sm:grid-cols-2 xl:grid-cols-3">
          {service.points.map((point) => {
            const [label, ...rest] = point.split(": ");
            const detail = rest.join(": ");

            return (
              <li key={point} className="flex items-start gap-2.5">
                <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <CheckIcon className="h-2.5 w-2.5" />
                </span>
                <span className="text-[12.5px] leading-[1.55]">
                  <span className="font-semibold text-heading">{label}</span>
                  {detail && (
                    <span className="text-muted">
                      {" "}
                      {detail}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        <Link
          href={`/services/${service.slug}`}
          className="group/link -mx-6 -mb-6 mt-6 flex items-center gap-1.5 border-t border-border bg-surface px-6 py-3.5 text-[12.5px] font-bold text-primary transition-colors hover:bg-primary-light sm:-mx-7 sm:-mb-7 sm:px-7"
        >
          Read more about {service.title}
          <svg
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </Link>
        </div>
      </article>
    </div>
  );
}

/**
 * Page links for the services run. Plain links rather than a client
 * component, so the list keeps working without JavaScript and each page
 * stays its own URL.
 */
function ServicePager({
  page,
  lastPage,
  total,
}: {
  page: number;
  lastPage: number;
  total: number;
}) {
  const href = (n: number) => (n === 1 ? "/services" : `/services?page=${n}`);
  const pages = Array.from({ length: lastPage }, (_, i) => i + 1);

  const linkClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-[12px] font-semibold transition-colors";

  return (
    <nav
      aria-label="Services pages"
      className="mt-8 flex flex-col items-center gap-3"
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {page > 1 && (
          <Link href={href(page - 1)} className={`${linkClass} border-border bg-white text-text hover:border-primary/40 hover:text-primary`}>
            Previous
          </Link>
        )}

        {pages.map((n) => (
          <Link
            key={n}
            href={href(n)}
            aria-current={n === page ? "page" : undefined}
            className={
              n === page
                ? `${linkClass} border-primary bg-primary text-white`
                : `${linkClass} border-border bg-white text-text hover:border-primary/40 hover:text-primary`
            }
          >
            {n}
          </Link>
        ))}

        {page < lastPage && (
          <Link href={href(page + 1)} className={`${linkClass} border-border bg-white text-text hover:border-primary/40 hover:text-primary`}>
            Next
          </Link>
        )}
      </div>

      <p className="text-[11.5px] text-muted">
        Page {page} of {lastPage}, {total} services in all
      </p>
    </nav>
  );
}
