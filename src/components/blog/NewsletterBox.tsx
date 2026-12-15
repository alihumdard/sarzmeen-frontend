"use client";

import { EnvelopeIcon } from "@/components/ui/Icons";
import { useSubscribe } from "@/lib/useSubscribe";

/** Newsletter sign-up in the blog sidebar. */
export default function NewsletterBox() {
  const { subscribe, sending, done, error } = useSubscribe("blog");

  return (
    <div className="rounded-lg bg-primary p-5 text-white">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/15">
          <EnvelopeIcon className="h-[18px] w-[18px]" />
        </span>

        <div className="min-w-0">
          <h2 className="text-[14px] font-bold leading-snug">
            Subscribe to our Newsletter
          </h2>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/80">
            Get the latest property updates and blog articles.
          </p>
        </div>
      </div>

      {done ? (
        <p
          role="status"
          className="mt-4 rounded-md bg-white/15 px-3 py-3 text-center text-[12px] font-medium"
        >
          Thanks for subscribing!
        </p>
      ) : (
        <form onSubmit={subscribe} className="mt-4">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            placeholder="Enter your email address"
            className="w-full rounded-md border border-white/25 bg-white/10 px-3 py-2.5 text-[12px] text-white outline-none transition-colors placeholder:text-white/60 focus:border-white/60"
          />

          <button
            type="submit"
            disabled={sending}
            className="mt-3 w-full rounded-md bg-white py-2.5 text-[12px] font-semibold text-primary transition-colors hover:bg-primary-light disabled:opacity-60"
          >
            {sending ? "Signing you up..." : "Subscribe"}
          </button>

          {error && (
            <p role="alert" className="mt-2 text-[11.5px] text-white/90">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
