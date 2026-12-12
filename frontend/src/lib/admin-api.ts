import { ApiError } from "./api";
import { site } from "./site";

// Types mirror backend/internal/http/admin.go.

export const leadStatuses = ["new", "contacted", "client", "lost"] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export type LeadListItem = {
  id: string;
  source: "audit" | "contact";
  name: string;
  businessName: string | null;
  email: string;
  phone: string | null;
  status: LeadStatus;
  locale: string;
  auditScore: number | null;
  createdAt: string;
};

export type LeadList = {
  leads: LeadListItem[];
  total: number;
  page: number;
  pageSize: number;
  counts: Record<LeadStatus | "all", number>;
};

export type LeadDetail = {
  id: string;
  source: "audit" | "contact";
  name: string;
  businessName: string | null;
  email: string;
  phone: string | null;
  message: string | null;
  locale: string;
  consentAt: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  audit: {
    id: string;
    score: number;
    issues: string[];
    mapsUrl: string;
    createdAt: string;
  } | null;
};

export type AuditListItem = {
  id: string;
  typedName: string | null;
  typedCity: string | null;
  score: number;
  issues: string[];
  locale: string;
  mapsUrl: string;
  createdAt: string;
};

export type AuditList = { audits: AuditListItem[]; total: number; page: number; pageSize: number };

export type SubscriptionItem = {
  subscriptionId: string;
  customerEmail: string;
  customerName: string;
  productId: string;
  /** Dodo status: pending, active, on_hold, paused, cancelled, failed, expired or past_due. */
  status: string;
  /** Recurring pre-tax amount in the smallest currency unit (cents). */
  amount: number;
  currency: string;
  nextBillingDate: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaymentEventItem = {
  type: string;
  customerEmail: string;
  subscriptionId: string;
  paymentId: string;
  receivedAt: string;
};

export type Payments = {
  subscriptions: SubscriptionItem[];
  total: number;
  events: PaymentEventItem[];
};

/** Thrown when the session is missing or expired; pages redirect to the login screen. */
export class UnauthorizedError extends ApiError {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${site.apiUrl}/admin${path}`, {
      ...init,
      // The session lives in an HTTP-only cookie set by the API.
      credentials: "include",
      cache: "no-store",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ApiError("network", "Can't reach the server. Is the backend running?");
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const code = body?.error?.code ?? "generic";
    const message = body?.error?.message ?? res.statusText;
    if (res.status === 401 && !path.startsWith("/login"))
      throw new UnauthorizedError(code, message);
    throw new ApiError(code, message);
  }
  return body as T;
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<{ email: string }>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<void>("/logout", { method: "POST" }),
  me: () => request<{ email: string }>("/me"),
  leads: (params: { status: string; q: string; page: number }) => {
    const qs = new URLSearchParams({ page: String(params.page) });
    if (params.status) qs.set("status", params.status);
    if (params.q) qs.set("q", params.q);
    return request<LeadList>(`/leads?${qs}`);
  },
  lead: (id: string) => request<LeadDetail>(`/leads/${encodeURIComponent(id)}`),
  updateLead: (id: string, patch: { status?: LeadStatus; notes?: string }) =>
    request<LeadDetail>(`/leads/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deleteLead: (id: string) =>
    request<void>(`/leads/${encodeURIComponent(id)}`, { method: "DELETE" }),
  audits: (page: number) => request<AuditList>(`/audits?page=${page}`),
  payments: () => request<Payments>("/subscriptions"),
  exportUrl: `${site.apiUrl}/admin/leads/export.csv`,
};
