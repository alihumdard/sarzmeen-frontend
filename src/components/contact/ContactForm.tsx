"use client";

import { FormEvent, useState } from "react";
import Dropdown from "@/components/ui/Dropdown";
import { CheckIcon, SendIcon } from "@/components/ui/Icons";
import {
  phoneDigits,
  phoneDisplay,
  whatsappNumber,
} from "@/constants/contact";
import { submitInquiry, InquiryError } from "@/lib/api/inquiries";

const interestOptions = [
  { label: "Buying a property", value: "buying" },
  { label: "Selling a property", value: "selling" },
  { label: "Project investment", value: "investment" },
  { label: "General support", value: "support" },
];

/*
 * `border-border` (#e5e7eb) is faint enough that a field reads as having no
 * edge at all on a phone screen, so the controls use a darker grey.
 */
const fieldClasses =
  "w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-[13px] text-heading outline-none transition-colors placeholder:text-muted focus:border-primary";

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: string;
}) {
  return (
    <label htmlFor={htmlFor} className="text-[12px] font-semibold text-heading">
      {children}
    </label>
  );
}

export default function ContactForm() {
  const [interest, setInterest] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    // Captured before awaiting — React nulls currentTarget after the await.
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setError("Please fill in all required fields.");
      setSubmitting(false);
      return;
    }

    try {
      await submitInquiry({
        name,
        email,
        phone: phone || undefined,
        message: `[${interest || "general"}] ${message}`,
      });
      form.reset();
      setInterest("");
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof InquiryError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  /*
   * The confirmation replaces the whole card, heading included. Keeping the
   * "Send Us a Message" title and its instruction above a short thank-you
   * panel left the card taller than its contents, with a band of empty
   * white below the message.
   */
  if (success) {
    return (
      <div className="flex min-h-[460px] flex-col items-center justify-center py-8 text-center">
        {/* Two rings around the tick, so it carries the panel rather than
            floating in the middle of a large empty card. */}
        <span className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-primary/5" />
          <span className="absolute inset-[10px] rounded-full bg-primary/10" />
          <CheckIcon className="relative h-9 w-9 text-primary" />
        </span>

        <h2 className="mt-6 text-[24px] font-bold tracking-tight text-heading">
          Thank you for your message
        </h2>
        <p className="mt-3 max-w-md text-[14px] leading-relaxed text-muted">
          We have received your enquiry. Our team will get back to you
          shortly, usually within one working day.
        </p>

        {/* A short wait is easier to accept with a faster route offered
            beside it, and the hours say when an answer is realistic. */}
        <div className="mt-8 w-full max-w-sm rounded-lg border border-border bg-surface p-4">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-heading">
            Need an answer sooner?
          </p>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              WhatsApp us
            </a>
            <a
              href={`tel:+${phoneDigits}`}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-white px-4 py-2.5 text-[12.5px] font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
            >
              {phoneDisplay}
            </a>
          </div>

          <p className="mt-3 text-[11.5px] text-muted">
            Monday to Saturday, 9:00 AM to 7:00 PM
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSuccess(false)}
          className="mt-6 text-[12.5px] font-semibold text-primary transition-colors hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <h2 className="text-[20px] font-bold text-heading">
          Send Us a Message
        </h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
          Fill out the form and our team will get back to you as soon as
          possible.
        </p>
      </div>

      <div className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <FieldLabel htmlFor="name">Your Name</FieldLabel>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Your Name"
            required
            className={fieldClasses}
          />
        </div>

        <div className="space-y-2">
          <FieldLabel htmlFor="email">Your Email</FieldLabel>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Your Email"
            required
            className={fieldClasses}
          />
        </div>
      </div>

      <div className="space-y-2">
        <FieldLabel htmlFor="phone">Phone Number</FieldLabel>
        <input
          id="phone"
          name="phone"
          type="tel"
          placeholder="Phone Number"
          className={fieldClasses}
        />
      </div>

      <div className="space-y-2">
        <FieldLabel htmlFor="interest">I&apos;m interested in</FieldLabel>
        <Dropdown
          name="interest"
          label="I'm interested in"
          placeholder="Select an option"
          options={interestOptions}
          value={interest}
          onChange={setInterest}
          triggerClassName={fieldClasses}
        />
      </div>

      <div className="space-y-2">
        <FieldLabel htmlFor="message">Your Message</FieldLabel>
        <textarea
          id="message"
          name="message"
          rows={5}
          placeholder="Type your message here..."
          required
          className={`${fieldClasses} resize-y`}
        />
      </div>

      {error && (
        <p className="text-[12px] font-medium text-red-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-[13px] font-semibold text-white shadow-[0_10px_22px_rgba(31,122,77,0.24)] transition-colors hover:bg-primary-dark disabled:opacity-50 sm:w-auto"
      >
        <SendIcon className="h-4 w-4" />
        {submitting ? "Sending..." : "Send Message"}
      </button>
      </div>
    </form>
  );
}
