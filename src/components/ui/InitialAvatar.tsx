/**
 * The circle shown where an agency or agent has no logo or photo.
 *
 * It used to be the SarzameenX mark on every card, which read as though
 * all twelve agencies belonged to us rather than being partners, and
 * made the agents indistinguishable from one another. Initials in a
 * colour derived from the name give each card its own look without
 * claiming anything untrue.
 */
/* -100 backgrounds with -800 text. The -50 shades this started with
   were so pale that the circles read as empty on a white card. */
const palettes = [
  "bg-emerald-100 text-emerald-800",
  "bg-blue-100 text-blue-800",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-800",
  "bg-rose-100 text-rose-800",
  "bg-teal-100 text-teal-800",
  "bg-indigo-100 text-indigo-800",
  "bg-orange-100 text-orange-800",
];

/** Same name, same colour, on every page and every render. */
function paletteFor(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return palettes[sum % palettes.length];
}

function initialsOf(name: string, count: number) {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return "?";
  if (count === 1 || words.length === 1) return words[0][0].toUpperCase();

  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function InitialAvatar({
  name,
  letters = 2,
  className = "",
}: {
  name: string;
  /** Agencies read better with one letter, people with two. */
  letters?: 1 | 2;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={[
        "flex h-full w-full items-center justify-center font-bold",
        paletteFor(name),
        className,
      ].join(" ")}
    >
      {initialsOf(name, letters)}
    </div>
  );
}
