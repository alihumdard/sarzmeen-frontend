"use client";

import { useState } from "react";

export type FaqItem = {
  question: string;
  answer: string;
};

type Props = {
  items: FaqItem[];
  /** Two columns on a wide screen; one when the list is short. */
  columns?: 1 | 2;
};

/**
 * Questions that open and close by sliding.
 *
 * A <details> element snaps: the answer is there or it is not, with no
 * step between, which on a page of six reads as a flicker every time
 * one is touched. Here the panel animates its own height, so the answer
 * unrolls and the question above it stays put.
 *
 * Only one is open at a time. With two columns side by side, leaving
 * several open pushed the questions below out of line with each other.
 */
export default function FaqAccordion({ items, columns = 2 }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div
      className={`grid gap-3 ${columns === 2 ? "lg:grid-cols-2" : ""} items-start`}
    >
      {items.map(({ question, answer }, i) => {
        const open = openIndex === i;

        return (
          <div
            key={question}
            className={`overflow-hidden rounded-lg border bg-white transition-colors ${
              open ? "border-primary/40" : "border-border hover:border-primary/25"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(open ? null : i)}
              aria-expanded={open}
              className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left"
            >
              <span
                className={`text-[13.5px] font-semibold transition-colors ${
                  open ? "text-primary" : "text-heading"
                }`}
              >
                {question}
              </span>

              {/* A plus that turns into a minus: one stroke rotates away. */}
              <span
                aria-hidden="true"
                className={`relative grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors ${
                  open ? "bg-primary text-white" : "bg-primary-light text-primary"
                }`}
              >
                <span className="absolute h-[1.5px] w-2.5 rounded-full bg-current" />
                <span
                  className={`absolute h-[1.5px] w-2.5 rounded-full bg-current transition-transform duration-300 ${
                    open ? "rotate-0" : "rotate-90"
                  }`}
                />
              </span>
            </button>

            {/*
              * The slide. A grid row animated from 0fr to 1fr takes the
              * content's own height with it, which a max-height guess
              * cannot do without either clipping a long answer or
              * leaving a pause after a short one.
              */}
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-4 pb-4 text-[12.5px] leading-relaxed text-muted">
                  {answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
