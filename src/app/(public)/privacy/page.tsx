import type { Metadata } from "next";
import Link from "next/link";
import PageBanner from "@/components/layout/PageBanner";
import { contactEmail, officeAddress, phoneDisplay } from "@/constants/contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What SarzameenX collects, why it is collected, how long it is kept, and how to have it removed.",
};

/**
 * Written from what the site actually does, not from a template: the
 * fields below are the ones the forms really submit, and the section on
 * sharing says the site runs no analytics or advertising trackers
 * because, at the time of writing, it does not. If either changes, this
 * page has to change with it.
 */

const lastUpdated = "13 December 2026";

type Section = {
  heading: string;
  body: React.ReactNode;
};

const sections: Section[] = [
  {
    heading: "Who we are",
    body: (
      <>
        <p>
          SarzameenX is a property marketplace operating in Pakistan,
          reachable at {officeAddress}. This policy explains what we collect
          when you use sarzameenx.com, why we collect it, and what you can
          ask us to do about it.
        </p>
      </>
    ),
  },
  {
    heading: "What we collect",
    body: (
      <>
        <p>We only collect what a given action needs.</p>

        <h3>When you create an account</h3>
        <ul>
          <li>Your name, email address and password</li>
          <li>Your phone number and city, if you provide them</li>
          <li>A profile photograph, if you upload one</li>
          <li>
            For an agency or agent account: the firm&apos;s name, office
            address, a logo, and details of experience you choose to publish
          </li>
        </ul>
        <p>
          Your password is stored as a one-way hash. Nobody at SarzameenX can
          read it, and we cannot tell you what it is — only help you set a new
          one.
        </p>

        <h3>When you list a property or project</h3>
        <ul>
          <li>
            The listing itself: location, price, size, condition, description
            and photographs
          </li>
          <li>
            Contact details you choose to show buyers alongside the listing
          </li>
        </ul>

        <h3>When you send an enquiry</h3>
        <ul>
          <li>Your name, email, phone number and message</li>
          <li>
            Which property or project the enquiry is about, so the right agent
            receives it
          </li>
        </ul>

        <h3>When you submit a society map</h3>
        <ul>
          <li>The society name, city, map image and any supporting document</li>
          <li>
            Your name, phone number, email, your role at the society, and a
            photograph of yourself if you provide one — so that we can verify
            the submission before publishing
          </li>
        </ul>

        <h3>When you use the payment plan calculator</h3>
        <p>
          The figures you enter are worked out in your browser. A plan is saved
          to your account only if you press save; otherwise nothing is kept.
        </p>
      </>
    ),
  },
  {
    heading: "What we do not collect",
    body: (
      <>
        <p>
          We do not run advertising trackers, third-party analytics or
          behavioural profiling on this site. We do not record your IP address
          against your browsing, build an advertising profile of you, or sell
          any of your details.
        </p>
        <p>
          Page and listing view counts are kept as a daily total per listing —
          a number only. They are not tied to you, your account or your device.
        </p>
      </>
    ),
  },
  {
    heading: "Why we use it",
    body: (
      <ul>
        <li>To create and run your account, and to sign you in</li>
        <li>To publish the listings and maps you submit</li>
        <li>To pass your enquiry to the agent or agency it is meant for</li>
        <li>
          To send messages you have asked for: account confirmation, password
          resets, and the outcome of something you submitted
        </li>
        <li>
          To verify a submission before it goes live, and to prevent fraudulent
          or duplicate listings
        </li>
        <li>To keep the site working, and to meet our legal obligations</li>
      </ul>
    ),
  },
  {
    heading: "Who else sees it",
    body: (
      <>
        <p>
          <strong>Other users.</strong> Anything you publish — a listing, an
          agency profile, an approved society map — is public by design. Your
          name and the contact details you choose to show appear with it. Your
          email address and password never appear on the site.
        </p>
        <p>
          <strong>The agent you contact.</strong> An enquiry is sent to the
          agent or agency that holds the listing, along with the details you
          put in the form. That is the point of the form.
        </p>
        <p>
          <strong>Our email provider.</strong> Mail from the site is sent
          through Google&apos;s SMTP service, so the address it is sent to and
          the contents of that message pass through their systems.
        </p>
        <p>
          <strong>Google Maps.</strong> The map on our contact page is embedded
          from Google. Loading that page loads their map, and Google may set
          cookies of its own. Our other pages do not embed it.
        </p>
        <p>
          <strong>Nobody else.</strong> We do not sell, rent or trade your
          details. We disclose information only where the law requires it, or
          to protect against fraud or abuse of the site.
        </p>
      </>
    ),
  },
  {
    heading: "Cookies",
    body: (
      <>
        <p>
          We use one kind of cookie: the session cookie that keeps you signed
          in. It expires after two hours of inactivity, or when you sign out.
          Without it you could not stay logged in.
        </p>
        <p>
          We set no advertising or tracking cookies. The embedded Google map on
          the contact page is the one place a third party may set one.
        </p>
      </>
    ),
  },
  {
    heading: "Where it is kept, and for how long",
    body: (
      <>
        <p>
          Your details are stored on our own server, in a database that is not
          open to the public internet. Backups are taken regularly and kept in
          the same way.
        </p>
        <p>
          We keep your account and its contents for as long as the account is
          open. If you close it, we remove your personal details and unpublish
          your listings. Records we are required to keep — for tax, or for a
          dispute that is still open — are kept for as long as the law
          requires, and no longer.
        </p>
        <p>
          Enquiries are kept while they are being handled and for a reasonable
          period afterwards, so that an agent can refer back to a conversation.
        </p>
      </>
    ),
  },
  {
    heading: "Keeping it safe",
    body: (
      <>
        <p>
          The site is served over HTTPS, so what passes between your browser
          and us is encrypted. Passwords are hashed, not stored. Access to the
          database is limited to the people who run the site.
        </p>
        <p>
          No system is perfect, and we will not pretend otherwise. If a breach
          ever affects your details, we will tell you what happened and what we
          are doing about it.
        </p>
      </>
    ),
  },
  {
    heading: "What you can ask us to do",
    body: (
      <>
        <ul>
          <li>
            <strong>See what we hold.</strong> Ask for a copy of your details.
          </li>
          <li>
            <strong>Correct it.</strong> Most of it you can edit yourself from
            your profile; for anything else, write to us.
          </li>
          <li>
            <strong>Delete it.</strong> Ask us to close your account and remove
            your details, subject to anything we are legally required to keep.
          </li>
          <li>
            <strong>Stop emails.</strong> Ask to be taken off any list. We will
            still send messages your account needs, such as a password reset.
          </li>
        </ul>
        <p>
          Write to <a href={`mailto:${contactEmail}`}>{contactEmail}</a> and we
          will act on it within 30 days. We may ask you to confirm who you are
          first, so that nobody else can make the request on your behalf.
        </p>
      </>
    ),
  },
  {
    heading: "Children",
    body: (
      <p>
        The site is meant for adults. We do not knowingly collect details from
        anyone under 18. If you believe a child has given us information,
        write to us and we will remove it.
      </p>
    ),
  },
  {
    heading: "Other sites",
    body: (
      <p>
        Listings and profiles may link to websites we do not run, and our
        social media links lead off this site. Once you follow one, their
        privacy policy applies, not ours.
      </p>
    ),
  },
  {
    heading: "Changes to this policy",
    body: (
      <p>
        If what we collect or how we use it changes, we will update this page
        and change the date at the top. Where a change is significant, we will
        say so rather than leave you to notice.
      </p>
    ),
  },
  {
    heading: "Getting in touch",
    body: (
      <>
        <p>
          Questions about this policy, or about what we hold on you:
        </p>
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

export default function PrivacyPolicyPage() {
  return (
    <main>
      <PageBanner
        title="Privacy Policy"
        subtitle="What we collect, why, and what you can ask us to do about it"
        crumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />

      <section className="bg-white py-10">
        <div className="container-page">
          <div className="mx-auto max-w-[760px]">
            <p className="text-[13px] text-muted">
              Last updated: {lastUpdated}
            </p>

            <div className="mt-6 rounded-lg border border-primary/15 bg-primary-light/40 p-5">
              <p className="text-[14px] leading-relaxed text-heading">
                The short version: we collect what we need to run your account,
                publish your listings and pass on your enquiries. We do not
                sell your details, and we do not run advertising trackers on
                this site.
              </p>
            </div>

            {/* The prose styles are set here rather than through a plugin,
                which the project does not carry. */}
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
                  href="/terms"
                  className="font-semibold text-primary hover:underline"
                >
                  Terms &amp; Conditions
                </Link>
                , which cover the rules for using the site and for posting
                listings.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
