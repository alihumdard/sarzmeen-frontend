"use client";

import { FormEvent, useState } from "react";
import Dropdown from "@/components/ui/Dropdown";
import { CheckIcon, SendIcon } from "@/components/ui/Icons";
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
      <div className="flex min-h-[460px] flex-col items-center justify-center py-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckIcon className="h-6 w-6" />
        </span>

        <h2 className="mt-4 text-[20px] font-bold text-heading">
          Thank you for your message
        </h2>
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-muted">
          We have received your enquiry and our team will get back to you
          shortly, usually within one working day.
        </p>

        <button
          type="button"
          onClick={() => setSuccess(false)}
          className="mt-5 inline-flex items-center justify-center rounded-md border border-primary/25 px-4 py-2 text-[12.5px] font-semibold text-primary transition-colors hover:bg-primary/5"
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
