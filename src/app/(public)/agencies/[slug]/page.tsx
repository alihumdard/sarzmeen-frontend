import type { Metadata } from "next";
import SafeImage from "@/components/ui/SafeImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageBanner from "@/components/layout/PageBanner";
import {
  AwardIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  EnvelopeIcon,
  LocationPinIcon,
  PhoneIcon,
  UsersIcon,
  VerifiedTickIcon,
} from "@/components/ui/Icons";
import PropertyCard from "@/components/property/PropertyCard";
import ProfileVideos from "@/components/videos/ProfileVideos";
import { serverApi } from "@/lib/api/server";
import type { Property } from "@/types/property";
import { callDisplay, callHref } from "@/lib/contactLinks";
import InitialAvatar from "@/components/ui/InitialAvatar";

type AgencyData = {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  city: string | null;
  address: string | null;
  description: string | null;
  agencyType: string | null;
  establishedYear: number | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  verified: boolean;
  totalAgents: number;
  locations: string[];
  services: string[];
  owner: {
    name: string;
    title: string;
    avatar: string | null;
    phone: string | null;
    email: string | null;
  };
  propertiesForSale: number;
  propertiesForRent: number;
  /* Its own videos; kept out of the site's video library. */
  videos?: Array<{
    id: string;
    title: string;
    description?: string;
    youtubeId: string;
    embedUrl: string;
    thumbnail: string;
  }>;
  agents?: Array<{
    id: string;
    slug: string;
    name: string;
    title: string | null;
    avatar: string | null;
    phone: string | null;
  }>;
};

type AgencyPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: AgencyPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await serverApi<{ data: AgencyData }>(`/agencies/${slug}`);
    return { title: res.data.name, description: res.data.description || undefined };
  } catch {
    return { title: "Agency Not Found" };
  }
}

export default async function AgencyPage({ params }: AgencyPageProps) {
  const { slug } = await params;

  // Both key only on the slug, so they are fetched together.
  const [agencyResult, listingsResult] = await Promise.all([
    serverApi<{ data: AgencyData }>(`/agencies/${slug}`).catch(() => null),
    /* A failed listings call leaves the profile standing without them. */
    serverApi<{ data: Property[] }>(
      `/properties?agency=${slug}&per_page=8`,
    ).catch(() => ({ data: [] as Property[] })),
  ]);

  if (!agencyResult) notFound();

  const agency: AgencyData = agencyResult.data;
  const listings: Property[] = listingsResult.data;

  const totalListings = agency.propertiesForSale + agency.propertiesForRent;
  const yearsActive = agency.establishedYear
    ? new Date().getFullYear() - agency.establishedYear
    : null;

  /* Only the figures the agency has: a nought takes a third of the row to
     say nothing, and reads as a failing rather than as a new agency. */
  const stats = [
    ...(agency.totalAgents
      ? [{ Icon: UsersIcon, value: agency.totalAgents, label: "Team Members" }]
      : []),
    ...(totalListings
      ? [{ Icon: BuildingIcon, value: totalListings, label: "Active Listings" }]
      : []),
    ...(yearsActive !== null
      ? [{ Icon: AwardIcon, value: `${yearsActive}+`, label: "Years Active" }]
      : []),
  ];

  const contactRows = [
    agency.phone ? { Icon: PhoneIcon, label: "Phone", value: callDisplay, href: callHref } : null,
    agency.email ? { Icon: EnvelopeIcon, label: "Email", value: agency.email, href: `mailto:${agency.email}` } : null,
    agency.address ? { Icon: LocationPinIcon, label: "Office", value: agency.address } : null,
    agency.establishedYear ? { Icon: CalendarIcon, label: "Established", value: String(agency.establishedYear) } : null,
  ].filter(Boolean) as Array<{ Icon: React.ComponentType<{ className?: string }>; label: string; value: string; href?: string }>;

  return (
    <main>
      <PageBanner
        title={agency.name}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Agencies", href: "/agencies" },
          { label: agency.name },
        ]}
        image="/images/agents-banner.jpg"
      />

      <section className="bg-surface pt-8 pb-9 sm:pt-10">
        <div className="container-page">
          <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* Agency profile */}
            {/* min-w-0: a grid child will not shrink below its longest
                unbroken word, so an unspaced bio widened this card until
                it pushed the page sideways. */}
            <div className="min-w-0 rounded-lg border border-border bg-white p-6">
              <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full ring-2 ring-primary-light">
                  {agency.logo ? (
                    <SafeImage src={agency.logo} alt={agency.name} fill sizes="96px" className="object-cover" unoptimized />
                  ) : (
                    /* The client's choice for now: the SarzameenX mark
                       where an agency has not supplied a logo. */
                    <div className="flex h-full w-full items-center justify-center bg-primary-light p-4">
                      <SafeImage
                        src="/logos/sarzmeenx-icon.png"
                        alt=""
                        width={96}
                        height={96}
                        className="h-full w-full object-contain"
                        unoptimized
                      />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="flex items-center justify-center gap-2 text-[20px] font-bold text-heading sm:justify-start">
                    {agency.name}
                    {agency.verified && (
                      <VerifiedTickIcon className="h-5 w-5 shrink-0 text-primary" aria-label="Verified agency" />
                    )}
                  </h1>
                  <p className="mt-1 text-[13px] font-medium text-primary">
                    {agency.agencyType || "Real Estate Agency"}
                    {agency.city && <> • {agency.city}</>}
                  </p>

                  {agency.locations.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                      {agency.locations.map((location) => (
                        <span key={location} className="rounded-full bg-primary-light px-2.5 py-1 text-[11px] font-medium text-primary">
                          {location}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* break-words: typed by hand, and one long unbroken string
                  -- a pasted address repeated -- pushed the card past the
                  screen and took the whole page sideways with it. */}
              {agency.description && (
                <p className="mt-5 break-words border-t border-border pt-5 text-[13px] leading-relaxed text-text">
                  {agency.description}
                </p>
              )}

              {/* With nothing to show, the divider above would open a gap
                  rather than separate anything. */}
              {stats.length > 0 && (
              <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
                {stats.map(({ Icon, value, label }) => (
                  <div key={label} className="flex items-center gap-3 text-left">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[18px] font-bold text-heading">{value}</p>
                      <p className="text-[11px] text-muted">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>

            {/* Owner and contact */}
            <div className="flex flex-col gap-6">
              {agency.owner && (
                <div className="rounded-lg border border-border bg-white p-6">
                  <h2 className="text-[15px] font-bold text-heading">Agency Owner</h2>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-primary-light">
                      {agency.owner.avatar ? (
                        <SafeImage src={agency.owner.avatar} alt={agency.owner.name} fill sizes="64px" className="object-cover" unoptimized />
                      ) : (
                        <InitialAvatar name={agency.owner.name} letters={2} className="text-[17px]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-heading">{agency.owner.name}</p>
                      <p className="text-[12px] font-medium text-primary">{agency.owner.title}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    {agency.owner.phone && (
                      <a
                        href={callHref}
                        className="flex flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-dark"
                      >
                        <PhoneIcon className="h-4 w-4" />
                        Call Owner
                      </a>
                    )}
                    {agency.owner.email && (
                      <a
                        href={`mailto:${agency.owner.email}`}
                        aria-label={`Email ${agency.owner.name}`}
                        className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-md border border-border text-text transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
                      >
                        <EnvelopeIcon className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {contactRows.length > 0 && (
                <div className="rounded-lg border border-border bg-white p-6">
                  <h2 className="text-[15px] font-bold text-heading">Contact Details</h2>
                  <dl className="mt-4 flex flex-col gap-3.5">
                    {contactRows.map(({ Icon, label, value, href }) => (
                      <div key={label} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <dt className="text-[11px] uppercase tracking-wide text-muted">{label}</dt>
                          <dd className="text-[13px] font-medium text-heading">
                            {href ? (
                              <a href={href} className="transition-colors hover:text-primary">{value}</a>
                            ) : (
                              value
                            )}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>

                  {agency.website && (
                    <a
                      href={agency.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 block rounded-md border border-border py-2.5 text-center text-[13px] font-semibold text-primary transition-colors hover:border-primary hover:bg-primary-light"
                    >
                      Visit Website
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Services */}
          {agency.services && agency.services.length > 0 && (
            <div className="mt-6 rounded-lg border border-border bg-white p-6">
              <h2 className="text-[15px] font-bold text-heading">Services &amp; Specialization</h2>
              <div className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {agency.services.map((service) => (
                  <p key={service} className="flex items-center gap-2 text-[13px] text-text">
                    <CheckIcon className="h-4 w-4 shrink-0 text-primary" />
                    {service}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Team */}
      {agency.agents && agency.agents.length > 0 && (
        <section className="bg-surface pb-12 pt-9">
          <div className="container-page">
            <h2 className="text-[19px] font-bold text-heading">
              Our Team
              <span className="ml-2 text-[14px] font-medium text-muted">
                ({agency.agents.length} {agency.agents.length === 1 ? "member" : "members"})
              </span>
            </h2>
            <p className="mt-1 text-[13px] text-muted">Agents working under {agency.name}</p>

            {/* auto-fit, not auto-fill: a fixed four-column grid held three
                empty columns open beside a lone agent, and auto-fill keeps
                making empty ones. auto-fit collapses the tracks nothing
                lands in, so one agent takes one card's width. */}
            <div className="mt-6 grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(230px,max-content))]">
              {agency.agents.map((member) => (
                <div
                  key={member.id}
                  className="rounded-xl border border-primary/15 bg-white p-5 text-center shadow-[0_1px_3px_rgba(15,35,28,0.06)] transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_14px_30px_-14px_rgba(31,122,77,0.3)]"
                >
                  <Link href={`/agents/${member.slug}`} className="block">
                    <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full ring-2 ring-primary-light">
                      {member.avatar ? (
                        <SafeImage src={member.avatar} alt={member.name} fill sizes="80px" className="object-cover" unoptimized />
                      ) : (
                        <InitialAvatar name={member.name} letters={2} className="text-[20px]" />
                      )}
                    </div>
                    <p className="mt-3 text-[14px] font-bold text-heading">{member.name}</p>
                    <p className="text-[12px] text-muted">{member.title || "Agent"}</p>
                  </Link>

                  {member.phone && (
                    <a
                      href={callHref}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-primary-light px-3 py-1.5 text-[12px] font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                    >
                      <PhoneIcon className="h-3.5 w-3.5" />
                      Call
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* What the agency has on the market, its own and its agents'. */}
      {listings.length > 0 && (
        <section className="bg-surface pb-12 pt-9">
          <div className="container-page">
            <h2 className="text-[19px] font-bold text-heading">
              Listings by {agency.name}
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              {totalListings === 1
                ? "1 property on the market"
                : `${totalListings} properties on the market`}
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {listings.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {/* More than this page holds: send them to the full, filterable list. */}
            {totalListings > listings.length && (
              <Link
                href={`/properties?agency=${agency.slug}`}
                className="mt-6 inline-flex h-11 items-center rounded-md border border-border bg-white px-6 text-[13px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
              >
                See all {totalListings} listings
              </Link>
            )}
          </div>
        </section>
      )}

      <ProfileVideos
        videos={agency.videos ?? []}
        heading={`Videos by ${agency.name}`}
      />
    </main>
  );
}
