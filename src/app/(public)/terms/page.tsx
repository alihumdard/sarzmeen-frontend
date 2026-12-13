import type { Metadata } from "next";
import Link from "next/link";
import PageBanner from "@/components/layout/PageBanner";
import { contactEmail, officeAddress, phoneDisplay } from "@/constants/contact";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The rules for using SarzameenX: accounts, listings, enquiries, and the limits of our responsibility.",
};

/**
 * Written against what the site does today: listings are free and are
 * reviewed before they appear, and no payment is taken through the site.
 * If charging is ever introduced, section 7 has to be rewritten before
 * the first invoice goes out, not after.
 */

const lastUpdated = "13 December 2026";

type Section = {
  heading: string;
  body: React.ReactNode;
};

const sections: Section[] = [
  {
    heading: "Agreeing to these terms",
    body: (
      <p>
        By using sarzameenx.com you accept these terms. If you do not accept
        them, please do not use the site. We may update them; the date at the
        top shows when they last changed, and continuing to use the site after
        a change means you accept the new version.
      </p>
    ),
  },
  {
    heading: "What SarzameenX is",
    body: (
      <>
        <p>
          We are a marketplace. We give owners, agents and agencies a place to
          advertise property, and buyers and tenants a place to find it.
        </p>
        <p>
          <strong>We are not a party to any deal made through the site.</strong>{" "}
          We do not own the properties listed, we do not act as your agent, and
          we are not an escrow or payment service. Any agreement is between you
          and the other party.
        </p>
      </>
    ),
  },
  {
    heading: "Your account",
    body: (
      <>
        <ul>
          <li>You must be 18 or older to register.</li>
          <li>
            Give accurate details, and keep them up to date. An account opened
            under a false name or a number that is not yours may be removed.
          </li>
          <li>
            One phone number, one account. The same number cannot be
            registered twice.
          </li>
          <li>
            Your password is yours to protect. You are responsible for what
            happens under your account; tell us at once if you think someone
            else has access.
          </li>
          <li>
            Agent and agency accounts are reviewed before they are approved.
            We may ask for proof of who you are or of your right to act for a
            firm.
          </li>
        </ul>
      </>
    ),
  },
  {
    heading: "Posting a listing",
    body: (
      <>
        <p>When you post a property, project or society map, you confirm:</p>
        <ul>
          <li>
            You own the property, or you are authorised by the owner to
            advertise it.
          </li>
          <li>
            The details are true — the price, the size, the location, the
            condition and the legal status.
          </li>
          <li>
            The photographs are of that property, and you have the right to use
            them. Images taken from another listing or another website are not
            allowed.
          </li>
          <li>
            A society map you submit is accurate, and you are entitled to share
            it.
          </li>
        </ul>
        <p>
          Listings are reviewed before they appear. We may edit a listing for
          clarity, ask you for proof, decline it, or take it down later if
          something turns out to be wrong. We do not have to give a reason,
          though we usually will.
        </p>
      </>
    ),
  },
  {
    heading: "What is not allowed",
    body: (
      <>
        <ul>
          <li>
            Listing a property you have no right to advertise, or one that does
            not exist
          </li>
          <li>
            A price or description meant to mislead — including a figure posted
            to draw enquiries you have no intention of honouring
          </li>
          <li>
            Posting the same property several times to push it up the page
          </li>
          <li>
            Someone else&apos;s photographs, text or branding
          </li>
          <li>
            Using enquiry details for anything other than answering that
            enquiry — no bulk marketing, no selling the contact on
          </li>
          <li>
            Collecting data from the site by scraping, or copying listings in
            bulk
          </li>
          <li>
            Attempting to break, overload or gain unauthorised access to the
            site
          </li>
          <li>
            Abusive, obscene or discriminatory content, and anything unlawful
            under Pakistani law
          </li>
        </ul>
        <p>
          Breaking these rules can mean a listing is removed, an account is
          suspended, or both. Where something looks criminal we will report it.
        </p>
      </>
    ),
  },
  {
    heading: "Enquiries and contact details",
    body: (
      <>
        <p>
          When you send an enquiry, your name and contact details go to the
          agent or agency holding that listing so they can reply. When you
          receive one, you may use those details to answer it and nothing else.
        </p>
        <p>
          Using enquiry details for marketing, or passing them to anyone else,
          is a breach of these terms and of the person&apos;s privacy.
        </p>
      </>
    ),
  },
  {
    heading: "Fees",
    body: (
      <>
        <p>
          Listing a property on SarzameenX is free. We take no payment through
          this site, and we are not party to any payment between a buyer and a
          seller.
        </p>
        <p>
          If paid services are introduced, the price and the terms — including
          anything about refunds — will be set out before you are asked to pay
          for anything. Nothing here obliges you to pay for a service you have
          not agreed to.
        </p>
      </>
    ),
  },
  {
    heading: "Verify before you commit",
    body: (
      <>
        <p>
          We review listings, but a review is not a guarantee. We cannot
          inspect every property or confirm every document, and a listing may
          be out of date by the time you read it.
        </p>
        <p className="font-semibold text-heading">
          Before you pay any token money or sign anything, check the ownership
          record, visit the property, and verify the seller&apos;s identity and
          their right to sell. Use a lawyer for the paperwork.
        </p>
        <p>
          Our guides section explains how to check an ownership record online
          in Punjab, and what a mutation is. They are a starting point, not
          legal advice.
        </p>
      </>
    ),
  },
  {
    heading: "What we are responsible for",
    body: (
      <>
        <p>
          We are responsible for running the site with reasonable care. We are
          not responsible for:
        </p>
        <ul>
          <li>
            The accuracy of a listing, a price, or anything a user tells you
          </li>
          <li>
            A deal that falls through, a property that is not as described, or
            money you lose to someone you met through the site
          </li>
          <li>
            Any loss of profit or opportunity arising from use of the site
          </li>
          <li>
            Periods when the site is unavailable, whether for maintenance or
            otherwise
          </li>
        </ul>
        <p>
          Nothing here limits any liability that cannot lawfully be limited.
        </p>
      </>
    ),
  },
  {
    heading: "Content you post",
    body: (
      <>
        <p>
          What you post stays yours. By posting it you give us permission to
          display it on the site and to use it in promoting the site, for as
          long as the listing is live.
        </p>
        <p>
          The site itself — its design, its code, the SarzameenX name and mark
          — is ours, and may not be copied or reused without permission.
        </p>
        <p>
          If you believe something on the site infringes your copyright, write
          to us with the details and we will look into it.
        </p>
      </>
    ),
  },
  {
    heading: "Suspending or closing an account",
    body: (
      <>
        <p>
          You may close your account at any time by writing to us. We may
          suspend or close an account that breaches these terms, that is used
          to deceive other users, or that has been dormant for a long period.
        </p>
        <p>
          Closing an account removes your listings from the site. Our{" "}
          <Link
            href="/privacy"
            className="font-semibold text-primary hover:underline"
          >
            Privacy Policy
          </Link>{" "}
          explains what happens to your details.
        </p>
      </>
    ),
  },
  {
    heading: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of Pakistan, and the courts at
        Lahore have jurisdiction over any dispute arising from them.
      </p>
    ),
  },
  {
    heading: "Getting in touch",
    body: (
      <>
        <p>Questions about these terms, or a problem with a listing:</p>
        <ul>
          <li>
            Email: <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          </li>
          <li>Phone: {phoneDisplay}</li>
          <li>Address: {officeAddress}</li>
        </ul>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <main>
      <PageBanner
        title="Terms & Conditions"
        subtitle="The rules for using the site and for posting listings"
        crumbs={[{ label: "Home", href: "/" }, { label: "Terms & Conditions" }]}
      />

      <section className="bg-white py-10">
        <div className="container-page">
          <div className="mx-auto max-w-[760px]">
            <p className="text-[13px] text-muted">
              Last updated: {lastUpdated}
            </p>

            <div className="mt-6 rounded-lg border border-primary/15 bg-primary-light/40 p-5">
              <p className="text-[14px] leading-relaxed text-heading">
                The short version: we are a marketplace, not a party to your
                deal. Listings are free. Post only what is true and what is
                yours to post. Verify a property yourself before you pay
                anybody anything.
              </p>
            </div>

            <div className="legal-prose mt-8">
              {sections.map(({ heading, body }, i) => (
                <section key={heading} className="mt-8 first:mt-0">
                  <h2 className="text-[18px] font-bold text-heading">
                    {i + 1}. {heading}
                  </h2>
                  <div className="mt-3">{body}</div>
                </section>
              ))}
            </div>

            <div className="mt-10 rounded-lg border border-border bg-surface p-5">
              <p className="text-[13px] leading-relaxed text-muted">
                See also our{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-primary hover:underline"
                >
                  Privacy Policy
                </Link>
                , which covers what we collect and what you can ask us to do
                about it.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
