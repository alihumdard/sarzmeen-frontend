import SafeImage from "@/components/ui/SafeImage";

/**
 * The SarzameenX mark, shown wherever an agent, agency or owner has no
 * photograph.
 *
 * Photographs were tried and taken out again: generated faces read as
 * fake to the people this site is for, and a stock photo is found in
 * seconds with a reverse image search. Initials were tried too, and
 * made every card look like a missing record. The mark says whose
 * directory this is and claims nothing that is not true.
 *
 * One component rather than the same block copied into five files, so
 * the padding and the file path cannot drift apart between them.
 */
export default function MarkAvatar({
  /** Matches the circle it sits in, so the mark is not resampled. */
  size = 56,
  /* Passed rather than overridden: two background classes in one list
     resolve by stylesheet order, not by which was written last, so an
     override would work or not depending on how Tailwind sorted them. */
  background = "bg-primary-light",
  className = "",
}: {
  size?: number;
  background?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={[
        "flex h-full w-full items-center justify-center",
        background,
        className,
      ].join(" ")}
    >
      <SafeImage
        src="/logos/sarzmeenx-icon.png"
        alt=""
        width={size}
        height={size}
        className="h-full w-full object-contain"
        unoptimized
      />
    </div>
  );
}
