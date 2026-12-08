/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/api/contact/route.ts
 *
 * Description:
 * This public REST endpoint stores messages sent from the Contact page. Its
 * input is a POST request from any visitor whose JSON body matches
 * contactRequestSchema in src/contracts/public-api.ts (name, email, optional
 * phone, subject, and message). Processing validates the body with readJson and
 * inserts one row into the contact_messages table using a per-request anonymous
 * Supabase client. Row-Level Security allows visitors to add unread messages but
 * never to read them back, so the insert does not ask for the saved row. The
 * output is JSON { data: { received: true } } with status 201, and the message
 * appears in the owner's inbox.
 */
import { ok, publicClient, readJson, route } from "@/lib/api";
import { contactRequestSchema, type ContactResponse } from "@/contracts/public-api";

export const POST = route(async (request) => {
  // ---- 1. Validate the body ----
  const input = await readJson(request, contactRequestSchema);

  // ---- 2. Insert the message (visitors may add, never read) ----
  const supabase = await publicClient();

  const { error } = await supabase.from("contact_messages").insert({
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    subject: input.subject,
    message: input.message,
  });

  if (error) throw error;

  // ---- 3. Confirm ----
  const response: ContactResponse = { received: true };
  return ok(response, 201);
});
