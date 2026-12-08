/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/admin/messages/route.ts
 *
 * Description:
 * This REST endpoint returns the contact-form inbox for the owner dashboard. Its
 * input is a GET request from a signed-in owner. Processing loads the most
 * recent 200 messages submitted through the public Contact page, showing unread
 * messages first and then newest first, using the owner's Supabase session so
 * Row-Level Security guarantees no other role can ever read them. The output is
 * JSON shaped as { data: ContactMessageRow[] }. Any other signed-in role
 * receives a 403 error before the query runs. The limit of 200 rows keeps the
 * response small even if the inbox grows.
 */
import { ok, requireApiUser, route, unwrap } from "@/lib/api";

export const GET = route(async () => {
  const { supabase } = await requireApiUser(["owner"]);
  const messages = unwrap(
    await supabase
      .from("contact_messages")
      .select("*")
      .order("is_read", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(200),
  );
  return ok(messages);
});
