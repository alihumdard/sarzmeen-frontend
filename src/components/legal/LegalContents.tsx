"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Section ids in the order they appear, with their headings. */
  items: { id: string; heading: string }[];
};

/**
 * The line a heading has to cross to count as the section being read.
 *
 * The sticky header is 67px and the ticker below it another 40, so
 * anything above 107 is hidden behind them. A little past that, so the
 * highlight moves once the heading is properly in view rather than the
 * instant it clears the chrome.
 */
const HEADER_OFFSET = 125;

/**
 * A few pixels of slack.
 *
 * Clicking an entry parks its heading exactly on HEADER_OFFSET, and a
 * strict comparison then put it a fraction the wrong side of the line —
 * so the entry just clicked was the one entry that would not light up.
 */
const SLACK = 8;

/**
 * The contents list, with the section being read marked as you scroll.
 *
 * Without it a reader halfway down a thirteen-part document has no idea
 * where they are.
 *
 * This listens to the scroll rather than using an IntersectionObserver.
 * The observer only fires when a heading crosses its band, so scrolling
 * on through a long section — past the point where the next heading had
 * already entered and left — left the previous entry marked, one behind
 * where the reader actually was.
 */
export default function LegalContents({ items }: Props) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const ids = items.map((i) => i.id);

    function current(): string {
      const headings = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);

      if (headings.length === 0) return ids[0] ?? "";

      /* The last heading whose top has passed under the header is the
         section being read. */
      let found = headings[0].id;

      for (const el of headings) {
        if (el.getBoundingClientRect().top <= HEADER_OFFSET + SLACK) {
          found = el.id;
        } else {
          break;
        }
      }

      /* At the very bottom the last section may be too short to reach
         the line, so the final entry would never light up. */
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      return atBottom ? headings[headings.length - 1].id : found;
    }

    /* One read per frame: scroll fires far faster than the page paints. */
    let queued = false;

    function onScroll() {
      if (queued) return;
      queued = true;

      requestAnimationFrame(() => {
        queued = false;
        setActiveId(current());
      });
    }

    /* The first read goes through the same frame as the rest, rather
       than setting state while the effect is still running. */
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  return (
    <ol className="min-h-0 overflow-y-auto overscroll-contain px-2.5 py-1.5">
      {items.map(({ id, heading }, i) => {
        const active = id === activeId;

        return (
          <li key={id}>
            <a
              href={`#${id}`}
              /* Mark it at once rather than waiting for the scroll that
                 follows: the jump is short, and on a section already in
                 view it does not scroll at all. */
              onClick={() => setActiveId(id)}
              aria-current={active ? "location" : undefined}
              className={`flex gap-2.5 rounded-md px-2.5 py-[6px] text-[12.5px] leading-snug transition-colors ${
                active
                  ? "bg-primary-light font-semibold text-primary"
                  : "text-muted hover:bg-surface hover:text-heading"
              }`}
            >
              <span
                className={`w-4 shrink-0 text-right text-[11px] font-semibold tabular-nums ${
                  active ? "text-primary" : "text-muted/50"
                }`}
              >
                {i + 1}
              </span>
              {heading}
            </a>
          </li>
        );
      })}
    </ol>
  );
}
