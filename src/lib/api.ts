/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/api.ts
 *
 * Description:
 * This module provides the shared building blocks used by every REST API route
 * in LittleSteps. Its inputs are incoming Request objects, Zod schemas that
 * describe valid request bodies or query strings, the roles allowed to call a
 * route, and any error thrown while a route runs (including PostgreSQL errors
 * returned by Supabase). Processing parses and validates JSON safely, creates a
 * fresh per-request Supabase client, confirms the caller's session and role, and
 * translates database error codes (unique violations, permission denials,
 * custom exceptions raised by our SQL functions) into the correct HTTP status.
 * The outputs are consistent JSON responses shaped as { data } on success or
 * { error: { message, details } } on failure, so every client component can
 * handle results the same way.
 */
import "server-only";
import { NextResponse } from "next/server";
import { z, type ZodType } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/database";

// ---- Response shapes ----
export type ApiSuccess<T> = { data: T };
export type ApiFailure = { error: { message: string; details?: unknown } };

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiSuccess<T>>({ data }, { status });
}

export function fail(message: string, status: number, details?: unknown) {
  return NextResponse.json<ApiFailure>({ error: { message, details } }, { status });
}

// ---- Typed error that routes can throw from anywhere ----
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

// ---- Body and query validation ----
export async function readJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiError(400, "Some fields are missing or invalid.", z.flattenError(parsed.error).fieldErrors);
  }
  return parsed.data;
}

export function readQuery<T>(request: Request, schema: ZodType<T>): T {
  const params = Object.fromEntries(new URL(request.url).searchParams.entries());
  const parsed = schema.safeParse(params);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid query parameters.", z.flattenError(parsed.error).fieldErrors);
  }
  return parsed.data;
}

export const idParamSchema = z.uuid({ message: "Invalid id." });

export async function readIdParam(params: Promise<{ id: string }>): Promise<string> {
  const { id } = await params;
  const parsed = idParamSchema.safeParse(id);
  if (!parsed.success) throw new ApiError(400, "Invalid id in URL.");
  return parsed.data;
}

// ---- Authentication + role check for API routes ----
export async function requireApiUser(allowed?: UserRole[]) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new ApiError(401, "Please sign in to continue.");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) {
    throw new ApiError(403, "Your account does not have a LittleSteps profile.");
  }

  const role = profile.role as UserRole;
  if (allowed && !allowed.includes(role)) {
    throw new ApiError(403, "You do not have permission to do that.");
  }

  return { supabase, user: { id: user.id, role, fullName: profile.full_name as string } };
}

// Public routes still get their own per-request client.
export async function publicClient() {
  return createSupabaseServerClient();
}

// ---- Map thrown errors to HTTP responses ----
type PostgresLikeError = { code?: string; message?: string; details?: string; hint?: string };

function isPostgresError(value: unknown): value is PostgresLikeError {
  return typeof value === "object" && value !== null && "code" in value && "message" in value;
}

export function handleRouteError(error: unknown) {
  if (error instanceof ApiError) {
    return fail(error.message, error.status, error.details);
  }

  if (isPostgresError(error)) {
    switch (error.code) {
      case "23505":
        return fail("That record already exists.", 409, error.details);
      case "23503":
        return fail("This record is still linked to other data and cannot be changed that way.", 409, error.details);
      case "23514":
        return fail("One of the values is outside the allowed range.", 400, error.details);
      case "42501":
        return fail("You do not have permission to do that.", 403);
      case "P0001":
        // Raised on purpose by our SQL functions with a friendly message.
        return fail(error.message ?? "Request could not be completed.", 400);
      case "PGRST116":
        return fail("Record not found.", 404);
      default:
        break;
    }
  }

  console.error("[api] unexpected error", error);
  return fail("Something went wrong on our side. Please try again.", 500);
}

// ---- Wrapper so every handler gets the same try/catch ----
export function route<Ctx>(handler: (request: Request, context: Ctx) => Promise<Response>) {
  return async (request: Request, context: Ctx): Promise<Response> => {
    try {
      return await handler(request, context);
    } catch (error) {
      return handleRouteError(error);
    }
  };
}

// Throws the Supabase error so the wrapper can translate it.
export function unwrap<T>(result: { data: T; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data;
}

// Used by scaffolded routes until a teammate implements them.
export function notImplemented(feature: string) {
  return fail(`${feature} has not been implemented yet.`, 501);
}
