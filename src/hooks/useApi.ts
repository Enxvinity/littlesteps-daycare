/**
 * Author: Hardy Ahuja
 * Date: December 5, 2026
 * File: src/hooks/useApi.ts
 *
 * Description:
 * This custom React hook loads data from a LittleSteps REST API endpoint inside
 * client components. Its input is the GET URL to load (or null to wait), which
 * can include query parameters such as a selected date. Processing uses
 * useState to track the data, loading state, and error message, useEffect to
 * start the request whenever the URL changes, and an "ignore" flag so a slow,
 * out-of-date response can never overwrite a newer one when users click
 * quickly. The output is an object with the loaded data, a loading flag, an
 * error message, and a reload function that components call after a POST, PUT,
 * PATCH, or DELETE so the screen always shows the latest server state.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest, errorMessage } from "@/lib/api-client";

export function useApi<T>(url: string | null) {
  // ---- State ----
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(url !== null);
  const [version, setVersion] = useState(0);

  // ---- Fetch whenever the URL or reload counter changes ----
  useEffect(() => {
    if (!url) return;
    let ignore = false;

    async function load(target: string) {
      setLoading(true);
      setError(null);
      try {
        const result = await apiRequest<T>(target);
        if (!ignore) setData(result);
      } catch (caught) {
        if (!ignore) setError(errorMessage(caught));
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load(url);
    return () => {
      ignore = true;
    };
  }, [url, version]);

  // ---- Manual refresh after a mutation ----
  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { data, error, loading, reload, setData };
}
