"use client";

import { useState, type ReactNode } from "react";

type Props = {
  /** The contents list and the contact block. */
  children: ReactNode;
};

/**
 * The sidebar card, which folds away on a phone.
 *
 * It was a <details>, which snaps between shut and open with nothing in
 * between. The panel now animates its own height, the way the FAQ
 * accordion does.
 *
 * On a wide screen there is room beside the text and nothing to gain
 * from closing it, so the toggle is hidden there and the panel is held
 * open by the layout classes rather than by this state.
 */
export default function LegalSidebar({ children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-border border-l-[3px] border-l-primary bg-white lg:max-h-[inherit]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex shrink-0 items-center justify-between border-b border-border/70 px-4 py-3 text-[11px] font-bold uppercase tracking-[0.1em] text-heading lg:pointer-events-none"
      >
        On this page
        <span
          aria-hidden="true"
          className={`text-[15px] font-normal text-muted transition-transform duration-300 lg:hidden ${
            open ? "rotate-180" : ""
          }`}
        >
          ⌄
        </span>
      </button>

      {/*
        * A grid row animated from 0fr to 1fr takes the content's own
        * height with it, which a max-height guess cannot do without
        * either clipping a long list or leaving a pause after a short
        * one. Above lg the row is pinned open and the stack laid out as
        * a flex column again, so the list scrolls inside the card.
        */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out lg:flex lg:min-h-0 lg:flex-1 lg:flex-col ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-visible">
          {children}
        </div>
      </div>
    </div>
  );
}
