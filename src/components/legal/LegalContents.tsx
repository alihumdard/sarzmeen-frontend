"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Section ids in the order they appear, with their headings. */
  items: { id: string; heading: string }[];
};

/**
 * The contents list, with the section being read marked as you scroll.
 *
 * Without it a reader halfway down a thirteen-part policy has no idea
 * where they are. An IntersectionObserver watches the headings and the
 * last one to cross the top of the viewport wins, which is what a reader
 * would call "the section I am in".
 */
export default function LegalContents({ items }: Props) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const headings = items
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (headings.length === 0) return;

    /*
     * The band runs from just under the sticky header to a little above
     * the fold, so a section counts as current while its start sits in
     * the part of the screen the reader is actually looking at.
     */
    const observer = new IntersectionObserver(
      () => {
        /* Just below the sticky header and ticker, which stand 107px
           tall together. */
        const fromTop = 140;
        let current = headings[0].id;

        for (const el of headings) {
          if (el.getBoundingClientRect().top <= fromTop) {
            current = el.id;
          } else {
            break;
          }
        }

        setActiveId(current);
      },
      { rootMargin: "-130px 0px -60% 0px", threshold: [0, 1] },
    );

    headings.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [items]);

  return (
    <ol className="min-h-0 overflow-y-auto overscroll-contain px-2.5 pb-3">
      {items.map(({ id, heading }, i) => {
        const active = id === activeId;

        return (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active ? "location" : undefined}
              className={`flex gap-2.5 rounded-md px-2.5 py-[7px] text-[12.5px] leading-snug transition-colors ${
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
