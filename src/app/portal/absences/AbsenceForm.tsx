/**
 * Author: [TEAMMATE PLACEHOLDER — Track B: Millie Julianne Padua OR Micah Grace Ramos]
 * Date: December 5, 2026
 * File: src/app/portal/absences/AbsenceForm.tsx
 *
 * Description:
 * This client component will be the absence and early-pickup form in the parent
 * portal. Its inputs are the child (from the parent's linked children), the
 * notice type, the date, a pick-up time for early pickups, and an optional
 * reason. Processing will keep the fields in React state, show the time field
 * only for early pickups, validate with absenceNoticeRequestSchema, send the
 * notice to POST /api/parent/absences, and show a confirmation or the server's
 * field errors. The output will be a notice that appears immediately on the
 * staff attendance board and absence list.
 */
"use client";

import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

// TODO (Track B): build the absence form.
//   1. Load children with useApi<ParentChild[]>("/api/parent/children").
//   2. Fields: child <Select>, type radio (Absent / Early pickup), date (type="date", min = calgaryToday()),
//      pickup time (type="time", only when early pickup), reason <Textarea>.
//   3. Submit with apiRequest("/api/parent/absences", "POST", body) and show a success Alert.
//   4. Accept an onSubmitted callback prop so the page can reload its list of notices.
export function AbsenceForm() {
  return (
    <Card>
      <CardTitle>New notice</CardTitle>
      <p className="text-sm text-ink-soft">This form is coming soon. Please call the centre to report an absence.</p>
      <Button className="mt-4" disabled>
        Send notice
      </Button>
    </Card>
  );
}
