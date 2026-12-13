import type { AuthSessionMode } from "@/types/game";

const MODE_KEY = "nusa_session_mode";

// Hold Bearer token strictly in memory (never in localStorage).
// Persistent authentication across reloads uses the server-issued HttpOnly cookie.
let inMemoryAccessToken: string | null = null;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function getSessionMode(): AuthSessionMode | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(MODE_KEY);
  if (stored === "demo" || stored === "api") return stored;
  return null;
}

export function saveApiSession(tokens?: { accessToken?: string }): void {
  if (tokens?.accessToken) {
    inMemoryAccessToken = tokens.accessToken;
  }
  if (typeof window !== "undefined") {
    window.localStorage.setItem(MODE_KEY, "api");
  }
}

export function saveDemoSession(): void {
  inMemoryAccessToken = null;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(MODE_KEY, "demo");
  }
}

export function clearAuthSession(): void {
  inMemoryAccessToken = null;
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(MODE_KEY);
  }
}

export interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  code?: string;
  data: T;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryAccessToken) {
    headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  const rawText = await response.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
  } catch {
    parsed = { message: rawText };
  }

  if (response.status === 401) {
    clearAuthSession();
    throw new Error("UNAUTHORIZED");
  }

  if (response.status === 409) {
    const msg = typeof parsed.message === "string" ? parsed.message : "CONFLICT";
    throw new Error(msg);
  }

  if (!response.ok || parsed.success === false) {
    const msg =
      typeof parsed.message === "string"
        ? parsed.message
        : "Permintaan ke server gagal.";
    throw new Error(msg);
  }

  return parsed as unknown as ApiEnvelope<T>;
}
