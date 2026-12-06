/**
 * Author: [TEAMMATE PLACEHOLDER — Track A: Millie Julianne Padua OR Micah Grace Ramos]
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
import { notImplemented, route } from "@/lib/api";

// TODO (Track A): implement POST /api/contact
//   1. const input = await readJson(request, contactRequestSchema);
//   2. const supabase = await publicClient();
//   3. Insert into "contact_messages" with columns name, email, phone (or null), subject, message.
//      Do NOT add .select() after insert — anonymous visitors are not allowed to read messages back.
//   4. Check the { error } result (throw it so the route wrapper turns it into an HTTP error).
//   5. return ok({ received: true }, 201);
//   6. Test: send a message, then sign in as owner@owner.com and open Messages.
export const POST = route(async () => {
  return notImplemented("Contact form");
});
