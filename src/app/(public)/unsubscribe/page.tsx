"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api/client";
import { CheckIcon } from "@/components/ui/Icons";

function Unsubscribe() {
  const token = useSearchParams().get("token") ?? "";
  const [state, setState] = useState<"working" | "done" | "error">("working");

  useEffect(() => {
    if (!token) {
      setState("error");
      return;
    }

    let cancelled = false;

    api("/subscribers/unsubscribe", { method: "POST", body: { token } })
      .then(() => {
        if (!cancelled) setState("done");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <section className="bg-surface py-16 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-md rounded-xl border border-primary/15 bg-white p-8 text-center shadow-[0_14px_38px_rgba(15,35,28,0.10)]">
          {state === "working" && (
            <>
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="mt-5 text-[14px] text-muted">
                Taking you off the list...
              </p>
            </>
          )}

          {state === "done" && (
            <>
              <span className="relative mx-auto flex h-16 w-16 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-primary/5" />
                <span className="absolute inset-[8px] rounded-full bg-primary/10" />
                <CheckIcon className="relative h-7 w-7 text-primary" />
              </span>

              <h1 className="mt-5 text-[20px] font-bold text-heading">
                You have been unsubscribed
              </h1>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">
                You will not receive the Sarzameen X newsletter again. You
                can sign up any time from the website.
              </p>
            </>
          )}

          {state === "error" && (
            <>
              <h1 className="text-[20px] font-bold text-heading">
                That link did not work
              </h1>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">
                The link may be incomplete. Reply to any newsletter and we
                will take your address off the list.
              </p>
            </>
          )}

          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-md border border-primary/25 px-5 py-2.5 text-[12.5px] font-semibold text-primary transition-colors hover:bg-primary/5"
          >
            Back to Sarzameen X
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function UnsubscribePage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="py-24 text-center text-muted">Loading...</div>
        }
      >
        <Unsubscribe />
      </Suspense>
    </main>
  );
}
