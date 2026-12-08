/**
 * Author: Micah Grace Ramos
 * Date: December 5, 2026
 * File: src/app/api/contact/route.ts
 *
 * Description:
 * This public REST endpoint will store messages sent from the Contact page. Its
 * input is a POST request from any visitor whose JSON body matches
 * contactRequestSchema in src/contracts/public-api.ts (name, email, optional
 * phone, subject, and message). Processing will validate the body with Zod and
 * insert one row into the contact_messages table using a per-request anonymous
 * Supabase client; Row-Level Security already allows visitors to insert unread
 * messages but never to read them. The output will be JSON { data: { received:
 * true } } with status 201, and the message will appear in the owner's inbox.
 * Until implemented it returns 501 Not Implemented.
 */
import { ok, publicClient, readJson, route } from "@/lib/api";
import { contactRequestSchema, type ContactResponse } from "@/contracts/public-api";

export const POST = route(async (request) => {
  const input = await readJson(request, contactRequestSchema);

  const supabase = await publicClient();

  const { error } = await supabase.from("contact_messages").insert({
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    subject: input.subject,
    message: input.message,
  });

  if (error) throw error;

  const response: ContactResponse = { received: true };
  return ok(response, 201);
});
