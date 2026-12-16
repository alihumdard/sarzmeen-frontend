import type { Metadata } from "next";
import Link from "next/link";
import SafeImage from "@/components/ui/SafeImage";
import { Suspense } from "react";
import AgencySearchBar from "@/components/agency/AgencySearchBar";
import PageBanner from "@/components/layout/PageBanner";
import { serverApi } from "@/lib/api/server";
import type { AgencyListItem } from "@/lib/api/agencies";
import {
  LocationPinIcon,
  PhoneIcon,
  UsersIcon,
  VerifiedTickIcon,
} from "@/components/ui/Icons";
import { callHref } from "@/lib/contactLinks";

/* Three rows of three, as on the agents list. */
const PER_PAGE = 9;

export const metadata: Metadata = {
  title: "Real Estate Agencies",
  description:
    "Browse verified real estate agencies across Pakistan, view their teams and get in touch with the right agency for your next move.",
};

type AgenciesPageProps = {
  searchParams: Promise<{ city?: string; q?: string; page?: string }>;
};

export default async function AgenciesPage({ searchParams }: AgenciesPageProps) {
  const { city, q, page } = await searchParams;

  const qs = new URLSearchParams();
  if (city) qs.set("city", city);
  if (q) qs.set("q", q);
  if (page) qs.set("page", page);
  qs.set("per_page", String(PER_PAGE));
  const query = qs.toString();

  const res = await serverApi<{
    data: AgencyListItem[];
    meta: { total: number; last_page: number; current_page: number };
  }>(`/agencies${query ? `?${query}` : ""}`);

  const results = res.data;
  const total = res.meta.total;
  const lastPage = Math.max(1, res.meta.last_page ?? 1);
  const currentPage = res.meta.current_page ?? 1;

  /* Carries the city and search terms across a page change, so paging
     does not quietly drop the filters. */
  const pageHref = (p: number) => {
    const next = new URLSearchParams();
    if (city) next.set("city", city);
    if (q) next.set("q", q);
    if (p > 1) next.set("page", String(p));
    const s = next.toString();
    return s ? `/agencies?${s}` : "/agencies";
  };

  return (
    <main>
      <PageBanner
        title={city ? `Real Estate Agencies in ${city}` : "Real Estate Agencies"}
        description={`${total} ${total === 1 ? "agency" : "agencies"} listed`}
        crumbs={[{ label: "Home", href: "/" }, { label: "Agencies" }]}
        contentMaxWidth="720px"
        image="/images/agents-banner.jpg"
      >
        <Suspense fallback={<div className="h-[66px] rounded-lg bg-white shadow-xl" />}>
          <AgencySearchBar />
        </Suspense>
      </PageBanner>

      <section className="bg-primary-light/25 py-8">
        <div className="container-page">
          {results.length > 0 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((agency) => (
                  <AgencyApiCard key={agency.id} agency={agency} />
                ))}
              </div>

              {/* The API was already paging; nothing on screen moved
                  between pages, so every agency appeared at once. */}
              {lastPage > 1 && (
                <nav
                  aria-label="Agency pages"
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                  {currentPage > 1 && (
                    <Link
                      href={pageHref(currentPage - 1)}
                      className="flex h-9 items-center rounded-md border border-border bg-white px-3 text-[13px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                    >
                      Prev
                    </Link>
                  )}

                  {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={pageHref(p)}
                      aria-current={p === currentPage ? "page" : undefined}
                      className={[
                        "flex h-9 min-w-[36px] items-center justify-center rounded-md px-3 text-[13px] font-semibold transition-colors",
                        p === currentPage
                          ? "bg-primary text-white"
                          : "border border-border bg-white text-heading hover:border-primary hover:text-primary",
                      ].join(" ")}
                    >
                      {p}
                    </Link>
                  ))}

                  {currentPage < lastPage && (
                    <Link
                      href={pageHref(currentPage + 1)}
                      className="flex h-9 items-center rounded-md border border-border bg-white px-3 text-[13px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
                    >
                      Next
                    </Link>
                  )}
                </nav>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-primary/15 bg-white py-16 text-center shadow-[0_1px_3px_rgba(15,35,28,0.06)]">
              <p className="text-[15px] font-semibold text-heading">
                {q ? `No agencies match "${q}"` : city ? `No agencies found in ${city}` : "No agencies found"}
              </p>
              <p className="mt-1 text-[13px] text-muted">
                Try a different search term or browse all agencies.
              </p>
              <Link
                href="/agencies"
                className="mt-4 inline-block rounded-md bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                View All Agencies
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function AgencyApiCard({ agency }: { agency: AgencyListItem }) {
  return (
    <div className="group flex flex-col justify-between rounded-xl border border-primary/15 bg-white p-5 shadow-[0_1px_3px_rgba(15,35,28,0.06),0_8px_20px_-12px_rgba(15,35,28,0.12)] transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_2px_6px_rgba(15,35,28,0.08),0_18px_32px_-16px_rgba(31,122,77,0.28)]">
      <div>
        <div className="flex items-start gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full shadow-sm ring-2 ring-white">
            {agency.logo ? (
              <SafeImage src={agency.logo} alt={agency.name} fill sizes="56px" className="object-cover" unoptimized />
            ) : (
              /* The client's choice for now: the SarzameenX mark where
                 an agency has not supplied a logo. */
              <div className="flex h-full w-full items-center justify-center bg-primary-light p-2.5">
                <SafeImage
                  src="/logos/sarzmeenx-icon.png"
                  alt=""
                  width={56}
                  height={56}
                  className="h-full w-full object-contain"
                  unoptimized
                />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/agencies/${agency.slug}`}
                className="text-[16px] font-bold text-heading transition-colors hover:text-primary"
              >
                {agency.name}
              </Link>
              {agency.verified && (
                <span className="flex shrink-0 items-center gap-1 rounded bg-primary-light px-2 py-0.5 text-[11px] font-semibold text-primary">
                  <VerifiedTickIcon className="h-3.5 w-3.5" />
                  Verified
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[12px] font-medium text-muted">
              {agency.agencyType || "Real Estate Agency"}
              {agency.city && <> • <span className="font-semibold text-heading">{agency.city}</span></>}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-md bg-primary-light px-2 py-2 text-center">
            <p className="text-[15px] font-bold text-primary">{agency.totalAgents}</p>
            <p className="text-[11px] font-medium text-primary/80">Agents</p>
          </div>
          <div className="rounded-md bg-heading/[0.04] px-2 py-2 text-center">
            <p className="text-[15px] font-bold text-heading">
              {agency.propertiesForSale ?? "—"}
            </p>
            <p className="text-[11px] font-medium text-muted">For Sale</p>
          </div>
          <div className="rounded-md bg-heading/[0.04] px-2 py-2 text-center">
            <p className="text-[15px] font-bold text-heading">
              {agency.propertiesForRent ?? "—"}
            </p>
            <p className="text-[11px] font-medium text-muted">For Rent</p>
          </div>
        </div>

        {agency.description && (
          <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-text">
            {agency.description}
          </p>
        )}

        {agency.owner && (
          <div className="mt-3 flex items-center gap-2.5 rounded-md border border-heading/[0.07] bg-heading/[0.03] px-3 py-2">
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
              {agency.owner.avatar ? (
                <SafeImage src={agency.owner.avatar} alt={agency.owner.name} fill sizes="32px" className="object-cover" unoptimized />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary-light text-[12px] font-bold text-primary">
                  {agency.owner.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-heading">{agency.owner.name}</p>
              <p className="truncate text-[11px] text-muted">{agency.owner.title}</p>
            </div>
          </div>
        )}

        {agency.locations && agency.locations.length > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
            <LocationPinIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{agency.locations.join(", ")}</span>
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-4">
        <div className="flex items-center gap-2">
          {agency.phone && (
            <a
              href={callHref}
              aria-label={`Call ${agency.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
            >
              <PhoneIcon className="h-4 w-4" />
            </a>
          )}
          <span className="flex items-center gap-1.5 text-[11px] text-muted">
            <UsersIcon className="h-3.5 w-3.5" />
            {agency.totalAgents} agents
          </span>
        </div>
        <Link
          href={`/agencies/${agency.slug}`}
          className="group flex items-center gap-1.5 rounded-md bg-primary-light px-4 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
        >
          View Agency
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>
    </div>
  );
}
