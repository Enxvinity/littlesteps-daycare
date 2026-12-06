/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/app/api/faqs/route.ts
 *
 * Description:
 * This public REST endpoint returns the frequently asked questions shown on the
 * Contact & FAQ page. Its input is an anonymous GET request with no parameters.
 * Processing loads only FAQs the owner has marked as published, ordered by the
 * owner's chosen sort order, through a cookie-free Supabase client so Row-Level
 * Security applies the anonymous visitor rules, and allows short public caching.
 * The output is JSON shaped as { data: FaqRow[] }.
 */
import { ok, route } from "@/lib/api";
import { getPublicFaqs } from "@/lib/public-data";

export const GET = route(async () => {
  const faqs = await getPublicFaqs();
  const response = ok(faqs);
  response.headers.set("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  return response;
});
