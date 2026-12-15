"use client";

import { useState } from "react";
import { api } from "@/lib/api/client";

type State = "idle" | "sending" | "done" | "error";

/**
 * The newsletter sign-up, shared by the three places that offer it.
 *
 * Each of them used to set a "thanks" flag and drop the address: the
 * strip, the blog box and the footer all acknowledged a sign-up that
 * never happened. They post to the same endpoint now, and say so only
 * once the address is actually saved.
 */
export function useSubscribe(source: string) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();

    if (!email) return;

    setState("sending");
    setError("");

    try {
      await api("/subscribers", {
        method: "POST",
        body: { email, source },
      });

      setState("done");
      form.reset();
    } catch (err: unknown) {
      /* The address is not saved, so the form stays up for another try
         rather than thanking them for nothing. */
      setState("error");
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Could not sign you up just now. Please try again.",
      );
    }
  }

  return {
    subscribe,
    sending: state === "sending",
    done: state === "done",
    error: state === "error" ? error : "",
  };
}
