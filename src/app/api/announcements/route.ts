/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/announcements/route.ts
 *
 * Description:
 * This REST endpoint serves centre-wide announcements. Inputs are a GET request
 * from any signed-in user (parent, staff, or owner), or a POST request from
 * staff or the owner with a JSON body holding the title, message body, and
 * whether the announcement should be pinned to the top. Processing checks the
 * caller's role (parents may read but not post), validates new announcements
 * with Zod, stores the signed-in author, and returns announcements with pinned
 * items first and then newest first, each with the author's name. Outputs are
 * JSON: { data: AnnouncementWithAuthor[] } for GET and the created announcement
 * (status 201) for POST. The list is capped at the 50 most recent announcements
 * to keep the response fast.
 */
import { ok, readJson, requireApiUser, route, unwrap } from "@/lib/api";
import { announcementToRow } from "@/lib/mappers";
import { announcementSchema } from "@/lib/validation";
import type { AnnouncementWithAuthor } from "@/types/api";

const SELECT = "*, author:profiles!announcements_author_id_fkey(full_name)";
type Raw = Omit<AnnouncementWithAuthor, "author_name"> & { author: { full_name: string } | null };

// ---- GET: every signed-in role ----
export const GET = route(async () => {
  const { supabase } = await requireApiUser();
  const rows = unwrap(
    await supabase
      .from("announcements")
      .select(SELECT)
      .order("is_pinned", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(50),
  ) as unknown as Raw[];
  return ok(rows.map(({ author, ...rest }) => ({ ...rest, author_name: author?.full_name ?? null })));
});

// ---- POST: staff and owner only ----
export const POST = route(async (request: Request) => {
  const { supabase, user } = await requireApiUser(["owner", "staff"]);
  const input = await readJson(request, announcementSchema);
  const created = unwrap(
    await supabase
      .from("announcements")
      .insert({ ...announcementToRow(input), author_id: user.id })
      .select("*")
      .single(),
  );
  return ok(created, 201);
});
