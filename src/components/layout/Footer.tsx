"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSubscribe } from "@/lib/useSubscribe";
import {
  ChevronRightIcon,
  EnvelopeIcon,
  LocationPinIcon,
  PhoneIcon,
  SendIcon,
} from "@/components/ui/Icons";
import SocialIcon from "@/components/layout/SocialIcon";
import {
  contactEmail,
  officeAddressLines,
  phoneDigits,
  phoneDisplay,
  socialProfiles,
} from "@/constants/contact";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Blogs", href: "/blog" },
  { label: "Agencies", href: "/agencies" },
];

const propertyLinks = [
  { label: "Houses", href: "/properties?type=house" },
  { label: "Plots", href: "/properties?type=residential-plot" },
  { label: "Commercial", href: "/properties?type=commercial-plot" },
  { label: "New Projects", href: "/projects" },
];

const areaLinks = [
  { label: "Bahria Town", href: "/properties?area=bahria-town" },
  { label: "DHA Lahore", href: "/properties?area=dha" },
  { label: "Johar Town", href: "/properties?area=johar-town" },
  { label: "Gulberg", href: "/properties?area=gulberg" },
];


/** Small link column shared by Quick Links / Properties / Areas. */
function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold uppercase tracking-wide text-white">
        {title}
      </h3>

      <ul className="mt-4 flex flex-col gap-2.5 text-[13px] text-white/65">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="group flex w-fit items-center gap-1 transition-colors hover:text-primary-light"
            >
              <ChevronRightIcon className="h-3 w-3 shrink-0 text-primary-light transition-transform duration-200 group-hover:translate-x-1" />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const { subscribe, sending, done, error } = useSubscribe("footer");

  async function handleSubscribe(event: React.FormEvent<HTMLFormElement>) {
    await subscribe(event);
    setEmail("");
  }

  return (
    <footer className="bg-[#0d1f19] text-white">
      {/* Newsletter band */}
      <div className="bg-[linear-gradient(100deg,#155c39_0%,#1f7a4d_100%)]">
        <div className="container-page flex flex-col items-center gap-4 py-6 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
              <SendIcon className="h-[18px] w-[18px] text-white" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                Don&apos;t Miss Out on the Best Deals!
              </p>
              <p className="text-[12px] text-white/85">
                Subscribe for the latest property listings and price
                updates from across Pakistan.
              </p>
            </div>
          </div>

          <div className="w-full max-w-sm shrink-0">
          <form onSubmit={handleSubscribe} className="flex w-full gap-2">
            <input
              type="email"
              name="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email address"
              className="h-10 min-w-0 flex-1 rounded-md border-0 bg-white/95 px-3.5 text-[13px] text-heading outline-none placeholder:text-muted focus:ring-2 focus:ring-white/40"
            />
            <button
              type="submit"
              disabled={sending || done}
              className="h-10 shrink-0 rounded-md bg-heading px-4 text-[13px] font-semibold text-white transition-colors hover:bg-black disabled:opacity-70"
            >
              {done ? "Subscribed" : sending ? "Sending..." : "Subscribe Now"}
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-1.5 text-[11.5px] text-white">
              {error}
            </p>
          )}
          </div>
        </div>
      </div>

      {/* Columns */}
      <div className="container-page py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:gap-x-8 xl:flex xl:flex-nowrap xl:justify-between xl:gap-x-8">
          {/* Brand — the light variant of the lock-up, whose wordmark is
              white instead of near-black so it reads on this dark panel. */}
          <div className="col-span-2 xl:w-[320px] xl:shrink-0">
            <Link href="/" className="inline-flex">
              <Image
                src="/logos/sarzmeenx-horizontal-light.png"
                alt="SarzameenX, Your Property, Our Priority"
                width={938}
                height={240}
                className="h-9 w-auto"
              />
            </Link>

            <p className="mt-3 text-[13px] leading-relaxed text-white/60">
              {/* Pakistan rather than Lahore: the listings and the
                  agencies span the country, and a large share of buyers
                  are Pakistanis abroad who read this first. */}
              SarzameenX is Pakistan&apos;s trusted real estate platform,
              connecting buyers, sellers and overseas Pakistanis with
              verified listings and genuine agents nationwide.
            </p>

            {/* Six to a row, so the ten break 6 + 4 rather than wherever
                the column happens to run out — which left 8 and 2. */}
            <div className="mt-4 grid w-fit grid-cols-6 gap-2">
              {socialProfiles.map(({ platform, label, href }) => (
                <a
                  key={platform}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-primary"
                >
                  <SocialIcon platform={platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="xl:shrink-0">
            <LinkColumn title="Quick Links" links={quickLinks} />
          </div>

          <div className="xl:shrink-0">
            <LinkColumn title="Properties" links={propertyLinks} />
          </div>

          <div className="xl:shrink-0">
            <LinkColumn title="Popular Areas" links={areaLinks} />
          </div>

          {/* Contact */}
          <div className="xl:w-[300px] xl:shrink-0">
            <h3 className="text-[13px] font-semibold uppercase tracking-wide text-white">
              Contact Info
            </h3>

            <div className="mt-4 flex flex-col gap-2.5 text-[13px] text-white/65">
              <a
                href={`tel:+${phoneDigits}`}
                className="flex items-center gap-2 transition-colors hover:text-primary-light"
              >
                <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-primary-light" />
                {phoneDisplay}
              </a>
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-2 transition-colors hover:text-primary-light"
              >
                <EnvelopeIcon className="h-3.5 w-3.5 shrink-0 text-primary-light" />
                {contactEmail}
              </a>
              <p className="flex items-start gap-2">
                <LocationPinIcon className="h-3.5 w-3.5 shrink-0 text-primary-light" />
                <span>
                  {officeAddressLines.map((line, i) => (
                    <span key={line}>
                      {line}
                      {i < officeAddressLines.length - 1 && <br />}
                    </span>
                  ))}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-4 text-[12px] text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} SarzameenX. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
            <span className="text-white/30">Made with ♥ in Pakistan</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
