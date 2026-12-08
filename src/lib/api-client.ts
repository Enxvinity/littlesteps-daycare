/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/lib/api-client.ts
 *
 * Description:
 * This module is the browser-side helper that client components use to call the
 * LittleSteps REST API. Its inputs are an API path such as
 * /api/staff/attendance, an HTTP method (GET, POST, PUT, PATCH, or DELETE), and
 * an optional JavaScript object to send as the JSON body. Processing performs
 * the request with fetch and async/await, sends the session cookie
 * automatically, reads the standard { data } or { error } JSON envelope, and
 * turns any failure into an ApiClientError that carries the server's friendly
 * message and any field-level validation details. The output is the typed data
 * returned by the route, so forms and dashboards can simply await the result or
 * show the error. Network failures are reported with a plain message instead of
 * a technical error. Every portal screen uses this one helper, so errors look
 * the same everywhere.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public fieldErrors?: Record<string, string[] | undefined>,
  ) {
    super(message);
  }
}

export async function apiRequest<T>(path: string, method: HttpMethod = "GET", body?: unknown): Promise<T> {
  // ---- Send the request ----
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError("Could not reach the server. Check your connection and try again.", 0);
  }

  // ---- Read the JSON envelope ----
  const payload = (await response.json().catch(() => null)) as
    | { data?: T; error?: { message?: string; details?: unknown } }
    | null;

  if (!response.ok || !payload || payload.error) {
    const message = payload?.error?.message ?? `Request failed (${response.status}).`;
    const details = payload?.error?.details;
    const fieldErrors =
      details && typeof details === "object" && !Array.isArray(details)
        ? (details as Record<string, string[] | undefined>)
        : undefined;
    throw new ApiClientError(message, response.status, fieldErrors);
  }

  return payload.data as T;
}

// Turns any thrown value into a message suitable for an alert.
export function errorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}
