/**
 * Author: Micah Grace Ramos
 * Date: December 6, 2026
 * File: src/components/public/AvailabilityBadge.tsx
 *
 * Description:
 * This small component shows whether a program has room. Its input is a
 * program's availability (open spots), which may be missing if the database
 * could not work it out. Processing picks the wording and colour: a mint
 * "X spots open" badge when there is room, or a coral "Waitlist only" badge
 * when the program is full. The output is one badge used on the Home and
 * Programs pages so both always show availability the same way.
 */
import { Badge } from "@/components/ui/Feedback";
import type { ProgramWithAvailability } from "@/lib/public-data";

export function AvailabilityBadge({ availability }: { availability: ProgramWithAvailability["availability"] }) {
  if (!availability) return null;

  if (availability.open_spots > 0) {
    const label = availability.open_spots === 1 ? "1 spot open" : `${availability.open_spots} spots open`;
    return <Badge tone="mint">{label}</Badge>;
  }

  return <Badge tone="coral">Waitlist only</Badge>;
}
