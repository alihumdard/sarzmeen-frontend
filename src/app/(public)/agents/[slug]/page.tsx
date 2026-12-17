import type { Metadata } from "next";
import SafeImage from "@/components/ui/SafeImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageBanner from "@/components/layout/PageBanner";
import PropertyCard from "@/components/property/PropertyCard";
import ProfileVideos from "@/components/videos/ProfileVideos";
import {
  AwardIcon,
  BuildingIcon,
  EnvelopeIcon,
  HandshakeIcon,
  LocationPinIcon,
  PhoneIcon,
  TargetIcon,
  VerifiedTickIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import { serverApi } from "@/lib/api/server";
import type { AgentDetail } from "@/lib/api/agents";
import type { Property } from "@/types/property";
import { callDisplay, callHref, whatsappAbout } from "@/lib/contactLinks";
import InitialAvatar from "@/components/ui/InitialAvatar";

type AgentPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: AgentPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const agent = await serverApi<{ data: AgentDetail }>(`/agents/${slug}`);
    return {
      title: agent.data.name,
      description: `View properties listed by ${agent.data.name} on SarzameenX.`,
    };
  } catch {
    return { title: "Agent Not Found" };
  }
}

export default async function AgentPage({ params }: AgentPageProps) {
  const { slug } = await params;

  // Both key only on the slug, so they are fetched together.
  const [agentResult, listingsResult] = await Promise.all([
    serverApi<{ data: AgentDetail }>(`/agents/${slug}`).catch(() => null),
    serverApi<{ data: Property[] }>(`/properties?agent=${slug}&per_page=8`).catch(
      () => ({ data: [] as Property[] }),
    ),
  ]);

  if (!agentResult) notFound();

  const agent: AgentDetail = agentResult.data;
  const listings: Property[] = listingsResult.data;

  /*
   * Only the figures the agent actually has. "0+ Years Experience" beside
   * "0+ Deals Closed" takes a third of the card each to say nothing, and
   * reads worse than leaving them out: a new agent looks like a failed one.
   */
  const activeListings = agent.propertiesForSale + agent.propertiesForRent;

  const stats = [
    ...(agent.yearsExperience
      ? [
          {
            Icon: AwardIcon,
            value: `${agent.yearsExperience}+`,
            label: "Years Experience",
          },
        ]
      : []),
    ...(agent.dealsClosed
      ? [
          {
            Icon: HandshakeIcon,
            value: `${agent.dealsClosed}+`,
            label: "Deals Closed",
          },
        ]
      : []),
    ...(activeListings
      ? [
          {
            Icon: VerifiedTickIcon,
            value: activeListings,
            label: "Active Listings",
          },
        ]
      : []),
  ];

  return (
    <main>
      <PageBanner
        title={agent.name}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Agents", href: "/agents" },
          { label: agent.name },
        ]}
        image="/images/agents-banner.jpg"
      />

      <section className="bg-surface pt-8 pb-9 sm:pt-10">
        <div className="container-page">
          {/* items-start: grid children stretch to the tallest by default,
              so the shorter card was padded out with empty white rather
              than ending where its content does. */}
          <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            {/* Profile, bio and stats */}
            {/* min-w-0: a grid child will not shrink below its longest
                unbroken word, so an unspaced bio widened this card until
                it pushed the page sideways. */}
            <div className="min-w-0 rounded-lg border border-border bg-white p-6">
              <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full ring-2 ring-primary-light">
                  {agent.avatar ? (
                    <SafeImage src={agent.avatar} alt={agent.name} fill sizes="96px" className="object-cover" unoptimized />
                  ) : (
                    /* Same two letters and colour as the listing card,
                       so a profile is recognisable from the list. */
                    <InitialAvatar name={agent.name} letters={2} className="text-[26px]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="flex items-center justify-center gap-2 text-[20px] font-bold text-heading sm:justify-start">
                    {agent.name}
                    {agent.verified && (
                      <VerifiedTickIcon className="h-5 w-5 shrink-0 text-primary" aria-label="Verified agent" />
                    )}
                  </h1>
                  <p className="mt-1 text-[13px] font-medium text-primary">
                    {agent.title || "Real Estate Agent"}
                    {agent.agency && <> at {agent.agency.name}</>}
                  </p>

                  {agent.specializations && agent.specializations.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                      {agent.specializations.map((spec) => (
                        <span key={spec} className="rounded-full bg-primary-light px-2.5 py-1 text-[11px] font-medium text-primary">
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* break-words: typed by hand, and one long unbroken string
                  -- a pasted address repeated -- pushed the card past the
                  screen and took the whole page sideways with it. */}
              {agent.bio && (
                <p className="mt-5 break-words border-t border-border pt-5 text-[13px] leading-relaxed text-text">
                  {agent.bio}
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

            {/* Contact details */}
            <div className="rounded-lg border border-border bg-white p-6">
              <h2 className="text-[15px] font-bold text-heading">Contact Information</h2>

              {/* A nameless agency is no agency worth linking to. */}
              {agent.agency?.name && agent.agency.slug && (
                <Link
                  href={`/agencies/${agent.agency.slug}`}
                  className="mt-4 flex items-center gap-3 rounded-md bg-surface p-3 transition-colors hover:bg-surface/80"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white text-primary">
                    <BuildingIcon className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-heading">{agent.agency.name}</p>
                    <p className="text-[11px] text-muted">View Agency Profile</p>
                  </div>
                </Link>
              )}

              <dl className="mt-4 flex flex-col gap-3.5 text-[13px]">
                {agent.email && (
                  <div className="flex items-start gap-2.5">
                    <EnvelopeIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] text-muted">Email</dt>
                      <dd className="truncate font-medium text-heading">{agent.email}</dd>
                    </div>
                  </div>
                )}
                {agent.officeAddress && (
                  <div className="flex items-start gap-2.5">
                    <LocationPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] text-muted">Office</dt>
                      <dd className="font-medium text-heading">{agent.officeAddress}</dd>
                    </div>
                  </div>
                )}
                {agent.languages && agent.languages.length > 0 && (
                  <div className="flex items-start gap-2.5">
                    <TargetIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] text-muted">Languages</dt>
                      <dd className="font-medium text-heading">{agent.languages.join(", ")}</dd>
                    </div>
                  </div>
                )}
              </dl>

              <div className="mt-5 flex flex-col gap-2.5 border-t border-border pt-5">
                {agent.phone && (
                  <a
                    href={callHref}
                    className="flex items-center justify-center gap-2 rounded-md border border-primary py-2.5 text-[13px] font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                  >
                    <PhoneIcon className="h-4 w-4" />
                    {callDisplay}
                  </a>
                )}
                {agent.phone && (
                  <a
                    href={whatsappAbout(agent.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-md border border-[#0f8a3e] bg-[#25D366] py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>

          {listings.length > 0 && (
            <>
              <h2 className="mt-8 text-[19px] font-bold text-heading">
                Listings by {agent.name}
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {listings.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <ProfileVideos
        videos={agent.videos ?? []}
        heading={`Videos by ${agent.name}`}
      />
    </main>
  );
}
