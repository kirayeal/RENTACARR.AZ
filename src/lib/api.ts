// Every call the site makes to /api. Errors come back as Error with the server's (Azerbaijani) message.
import type { Listing, Profile, User, Workspace } from "./types";

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("İnternet bağlantısını yoxlayın və yenidən cəhd edin.", 0);
  }
  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) throw new ApiError(data.error || "Xidmət hazırda əlçatan deyil.", response.status);
  return data;
}

export const api = {
  session: () => request<{ user: User | null }>("GET", "/api/auth?action=session"),
  logout: () => request<{ user: null }>("POST", "/api/auth?action=logout", {}),
  googleConfig: () => request<{ enabled: boolean; clientId: string | null; nonce: string | null }>("GET", "/api/auth?action=config"),
  googleLogin: (credential: string) => request<{ user: User }>("POST", "/api/auth?action=login", { credential }),

  accountConfig: () => request<{ enabled: boolean; recoveryEnabled: boolean }>("GET", "/api/account?action=config"),
  account: (action: "signup" | "login" | "forgot" | "reset" | "verify", input: Record<string, unknown>) =>
    request<{ user?: User; verifyRequired?: boolean; sent?: boolean }>("POST", `/api/account?action=${action}`, input),

  listings: () => request<{ configured: boolean; total: number; listings: Listing[] }>("GET", "/api/listings"),
  listing: (id: string) => request<{ listing: Listing }>("GET", `/api/listings?id=${encodeURIComponent(id)}`),
  createListing: (input: Record<string, unknown>) => request<{ id: string; status: string }>("POST", "/api/listings", input),
  updateListing: (input: Record<string, unknown>) => request<{ ok: true; status: string }>("PATCH", "/api/listings", input),
  deleteListing: (id: string) => request<{ ok: true }>("DELETE", "/api/listings", { id }),

  updateOwner: (input: Record<string, unknown>) => request<{ ok: true }>("PATCH", "/api/owners", input),
  profile: () => request<{ profile: Profile | null }>("GET", "/api/profile"),
  saveProfile: (input: { name: string; phone: string; kind: string }) =>
    request<{ profile: Profile }>("POST", "/api/profile", input),
  workspace: () => request<Workspace>("GET", "/api/workspace"),

  /** Always fails while no payment provider is connected (402 "Ödəniş alınmadı"). */
  pay: (order: { kind: "service"; serviceId: string; option: number; listingId: string; method: string } | { kind: "topUp"; amount: number; method: string }) =>
    request<{ redirectUrl: string }>("POST", "/api/payments", order),
};
