/**
 * Author: Millie Julianne Padua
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

import { useState, type FormEvent } from "react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field, Input, Select, Textarea, firstError } from "@/components/ui/FormControls";
import { useApi } from "@/hooks/useApi";
import { ApiClientError, apiRequest, errorMessage } from "@/lib/api-client";
import { calgaryToday } from "@/lib/format";
import { absenceNoticeRequestSchema, type ParentChild } from "@/contracts/parent-api";


type FieldErrors = Record<string, string[] | undefined>;

// TODO (Track B): build the absence form.
//   1. Load children with useApi<ParentChild[]>("/api/parent/children").
//   2. Fields: child <Select>, type radio (Absent / Early pickup), date (type="date", min = calgaryToday()),
//      pickup time (type="time", only when early pickup), reason <Textarea>.
//   3. Submit with apiRequest("/api/parent/absences", "POST", body) and show a success Alert.
//   4. Accept an onSubmitted callback prop so the page can reload its list of notices.
export function AbsenceForm({ onSubmitted }: {onSubmitted?: () => void }) {

  //1. Load the parent's children for the dropdown
  const { data: children, loading } = useApi<ParentChild[]>("/api/parent/children");

  //2. Form fields
  const [childId, setChildId] = useState("");
  const [noticeType, setNoticeType] = useState<"absence" | "early_pickup">("absence");
  const [noticeDate, setNoticeDate] = useState(calgaryToday());
  const [pickupTime, setPickupTime] = useState("");
  const [reason, setReason] = useState("");

  //Message
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFieldErrors({});
    setErrorText(null);
    setSuccessText(null);

    //Build the body (only send pickup time for early pickups)
    const body = {
      childId,
      noticeType,
      noticeDate,
      pickupTime: noticeType === "early_pickup" ? pickupTime : undefined,
      reason: reason.trim() === "" ? undefined : reason,
    };

    // Check the form in the browser first
    const check = absenceNoticeRequestSchema.safeParse(body);
    if (!check.success) {
      const errors: FieldErrors = {};
      for (const issue of check.error.issues) {
        const key = String(issue.path[0]);
        errors[key] = [issue.message];
      }
      setFieldErrors(errors);
      return;
    }

    // 3. Send to the server
    setSaving(true);
    try {
      await apiRequest("/api/parent/absences", "POST", check.data);
      setSuccessText("Thank you! Your notice was sent to the centre.");
      setPickupTime("");
      setReason("");
      onSubmitted?.(); //4. let the page reload its list
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.fieldErrors) {
        setFieldErrors(caught.fieldErrors);
      }
      setErrorText(errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardTitle>New notice</CardTitle>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {successText && (
          <Alert tone="success" onDismiss={() => setSuccessText(null)}>
            {successText}
          </Alert>
        )}
        {errorText && (
          <Alert tone="error" onDismiss={() => setErrorText(null)}>{errorText}</Alert>
        )}

        {/* Child */}
        <Field label="Child" required error={firstError(fieldErrors, "childId")}>
          {({ id, describedBy, invalid }) => (
            <Select
              id={id}
              aria-describedby={describedBy}
              invalid={invalid}
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              disabled={loading}
              >
                <option value="">{loading ? "Loading..." : "Choose a child"}</option>
                {children?.map((child) => (
                  <option key={child.id} value={child.id}>{child.firstName} {child.lastName}</option>
                ))}
              </Select>
          )}
        </Field>

        {/* Type */}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold text-ink">Type of Notice</legend>
          <label className="inline-flex items-center gap=2 text-[15px] text-ink">
            <input
              type="radio"
              name="noticeType"
              checked={noticeType === "absence"}
              onChange={() => setNoticeType("absence")}
              />
              Absent all day
          </label>
          <label className="inline-flex items-center gap-2 text-[15px] text-ink">
            <input
              type="radio"
              name="noticeType"
              checked={noticeType === "early_pickup"}
              onChange={() => setNoticeType("early_pickup")}
              />
              Early Pickup
          </label>
        </fieldset>

        {/* Date */}
        <Field label="Date" required error={firstError(fieldErrors, "noticeDate")}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              type="date"
              min={calgaryToday()}
              aria-describedby={describedBy}
              invalid={invalid}
              value={noticeDate}
              onChange={(e) => setNoticeDate(e.target.value)}
              />
          )}
        </Field>

         {/* Pickup time: only for early pickups */}
        {noticeType === "early_pickup" && (
          <Field label="Pick-up time" required error={firstError(fieldErrors, "pickupTime")}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                type="time"
                aria-describedby={describedBy}
                invalid={invalid}
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
              />
            )}
          </Field>
        )}
 
        {/* Reason */}
        <Field label="Reason (optional)" error={firstError(fieldErrors, "reason")}>
          {({ id, describedBy, invalid }) => (
            <Textarea
              id={id}
              rows={3}
              maxLength={500}
              aria-describedby={describedBy}
              invalid={invalid}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          )}
        </Field>
 
        <Button type="submit" loading={saving} className="self-start">
          Send notice
        </Button>
      </form>
    </Card>
  );
}