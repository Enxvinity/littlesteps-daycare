/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/components/ui/Avatar.tsx
 *
 * Description:
 * This component draws a round initials avatar for children, parents, and staff,
 * because LittleSteps does not store photos in this phase. Its inputs are a
 * person's full name and an optional size. Processing extracts up to two
 * initials, then picks one of a few palette-based background colours from a
 * simple hash of the name so each person keeps the same colour every time they
 * appear, while the text stays charcoal for strong contrast. The output is a
 * decorative circle with the person's initials; the name itself is hidden from
 * screen readers here because it is always shown as text next to the avatar.
 */
import { initials } from "@/lib/format";

const backgrounds = ["bg-mint", "bg-mint-soft", "bg-coral-soft", "bg-line", "bg-mist"];

function pickBackground(name: string): string {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return backgrounds[hash % backgrounds.length];
}

export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "sm" ? "size-8 text-xs" : size === "lg" ? "size-14 text-lg" : "size-10 text-sm";
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-ink ${sizeClass} ${pickBackground(name)}`} aria-hidden>
      {initials(name)}
    </span>
  );
}
