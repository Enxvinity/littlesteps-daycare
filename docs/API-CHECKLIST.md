# LittleSteps REST API — Integration Checklist

<!-- Author: Millie Julianne Padua · Date: December 5, 2026 · Re-tested: December 8, 2026 -->

This checklist records the manual check of every endpoint against the running app (`npm run dev`).
For each row, sign in as the listed role, perform the action in the UI (or with the browser dev tools
Network tab), and record the result. Track B completes this before submission.

Status key: ✅ works · ❌ broken (describe) · ⏳ not tested yet

## Public (no sign-in)

| Method | Endpoint | Expected | Status | Notes |
|---|---|---|---|---|
| GET | `/api/programs` | 4 programs with availability | ✅ | |
| GET | `/api/faqs` | Published FAQs only | ✅ | |
| GET | `/api/settings` | Centre contact details | ✅ | |
| POST | `/api/applications` | 201; Infant → `waitlisted` with position | ✅ | Track A |
| POST | `/api/contact` | 201; appears in owner Messages | ✅ | Re-tested Dec 8: message appears in owner Messages; whitespace-only fields are rejected with "Required." |

## Owner (`owner@owner.com`)

| Method | Endpoint | Expected | Status | Notes |
|---|---|---|---|---|
| GET | `/api/admin/overview` | Counts + per-program capacity | ✅ | |
| GET | `/api/admin/applications?status=pending` | Pending list | ✅ | |
| PATCH | `/api/admin/applications/{id}` | approve → child created | ✅ | |
| DELETE | `/api/admin/applications/{id}` | Record removed | ✅ | Re-tested Dec 8 |
| GET | `/api/admin/waitlist` | Grouped by program | ✅ | |
| PUT | `/api/admin/waitlist/{id}` | Position changes, no gaps | ✅ | |
| DELETE | `/api/admin/waitlist/{id}` | Removed, others shift up | ✅ | |
| GET / POST | `/api/admin/accounts` | List / invite / create | ✅ | |
| PATCH / DELETE | `/api/admin/accounts/{id}` | Link child / delete login | ✅ | |
| DELETE | `/api/admin/invites/{id}` | Unused invite cancelled | ✅ | |
| GET / POST / PUT / DELETE | `/api/admin/programs[/{id}]` | CRUD | ✅ | |
| GET / POST / PUT / DELETE | `/api/admin/faqs[/{id}]` | CRUD | ✅ | |
| GET / PUT | `/api/admin/settings` | Read / update | ✅ | |
| GET / PATCH / DELETE | `/api/admin/messages[/{id}]` | Inbox actions | ✅ | |

## Staff (`staff@staff.com`)

| Method | Endpoint | Expected | Status | Notes |
|---|---|---|---|---|
| GET | `/api/children` | Enrolled roster | ✅ | |
| GET / POST / PUT / DELETE | `/api/staff/attendance` | Board / in / out / undo | ✅ | |
| GET / POST | `/api/staff/reports` | List / create | ✅ | |
| PUT / DELETE | `/api/staff/reports/{id}` | Edit / delete | ✅ | |
| GET / POST / PUT / DELETE | `/api/announcements[/{id}]` | CRUD | ✅ | |
| GET / PATCH | `/api/staff/absences[/{id}]` | List / acknowledge | ✅ | |

## Parent (`parent@parent.com`)

| Method | Endpoint | Expected | Status | Notes |
|---|---|---|---|---|
| GET | `/api/parent/children` | Ava + Noah only | ✅ | 
| GET | `/api/parent/reports` | Reports for own children | ✅ | 
| GET | `/api/parent/attendance` | Own children's history | ✅ | 
| GET / POST | `/api/parent/absences` | List / submit | ✅ | 
| DELETE | `/api/parent/absences/{id}` | Cancel future unseen notice | ✅ | 
| GET | `/api/announcements` | Read-only | ✅ | |

## Access-control spot checks

| Check | Expected | Status |
|---|---|---|
| Parent calls `/api/admin/overview` | 403 | ✅ |
| Staff calls `/api/admin/accounts` | 403 | ✅ |
| Signed-out request to `/api/staff/attendance` | 401 | ✅ |
| Parent opens `/admin` in the browser | Redirected to `/portal` | ✅ |
