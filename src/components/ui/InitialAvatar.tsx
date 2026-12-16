/**
 * The circle shown where an agency or agent has no logo or photo.
 *
 * It used to be the SarzameenX mark on every card, which read as though
 * all twelve agencies belonged to us rather than being partners, and
 * made the agents indistinguishable from one another. Initials in a
 * colour derived from the name give each card its own look without
 * claiming anything untrue.
 */
const palettes = [
  "bg-emerald-50 text-emerald-700",
  "bg-blue-50 text-blue-700",
  "bg-amber-50 text-amber-700",
  "bg-violet-50 text-violet-700",
  "bg-rose-50 text-rose-700",
  "bg-teal-50 text-teal-700",
  "bg-indigo-50 text-indigo-700",
  "bg-orange-50 text-orange-700",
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
