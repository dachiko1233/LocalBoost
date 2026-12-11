import { site } from "./site";

// Types mirror the backend JSON (backend/internal/http/audit.go).

export type Candidate = { placeId: string; name: string; address: string };

export type CheckStatus = "passed" | "partial" | "failed" | "unknown";
export type CheckId =
  | "operational"
  | "phone"
  | "website"
  | "hours"
  | "description"
  | "photos"
  | "rating"
  | "reviews"
  | "competitors";

export type Check = { id: CheckId; status: CheckStatus; points: number; max: number };

export type IssueCode =
  | "NOT_OPERATIONAL"
  | "NO_PHONE"
  | "NO_WEBSITE"
  | "NO_HOURS"
  | "NO_DESCRIPTION"
  | "FEW_PHOTOS"
  | "LOW_RATING"
  | "LOW_REVIEW_COUNT"
  | "BEHIND_COMPETITORS";

export type AuditResult = {
  auditId: string;
  place: {
    id: string;
    name: string;
    address: string;
    category: string;
    rating: number | null;
    reviewCount: number;
    photoCount: number | null;
    mapsUri: string;
  };
  score: number;
  checks: Check[];
  issues: IssueCode[];
  competitors: {
    name: string;
    rating: number | null;
    reviewCount: number;
    photoCount: number | null;
    score: number;
    mapsUri: string;
  }[];
};

/** Error with the backend's error code (or "network" when the server could not be reached). */
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${site.apiUrl}${path}`, {
      ...init,
      // Only bodies need a content type; leaving it off GETs avoids a CORS preflight.
      headers: init?.body ? { "Content-Type": "application/json", ...init.headers } : init?.headers,
      // Never leave the user waiting forever.
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new ApiError("network", "Network error");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = body?.error;
    throw new ApiError(err?.code ?? "generic", err?.message ?? res.statusText);
  }
  return body as T;
}

export function searchPlaces(q: string, city: string, locale: string) {
  const params = new URLSearchParams({ q, city, locale });
  return request<{ candidates: Candidate[] }>(`/audit/search?${params}`).then((r) => r.candidates);
}

/** `query` / `city` are what the visitor typed; the backend saves them for the admin list. */
export function runAudit(placeId: string, locale: string, query = "", city = "") {
  return request<AuditResult>("/audit", {
    method: "POST",
    body: JSON.stringify({ placeId, locale, query, city }),
  });
}
