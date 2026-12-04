const DEFAULT_PROD_API = "https://129.225.103.39.sslip.io";

export function getApiBaseUrl(): string {
  const envUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    return "http://localhost:4000";
  }
  return DEFAULT_PROD_API;
}

export const IS_DEMO_LOGIN_ENABLED =
  String(import.meta.env.VITE_ENABLE_DEMO_LOGIN || "false").toLowerCase() === "true";

const ACCESS_KEY = "skipprint.access.v1";
const REFRESH_KEY = "skipprint.refresh.v1";

export function getStoredTokens() {
  if (typeof window === "undefined") return { accessToken: null, refreshToken: null };
  return {
    accessToken: window.sessionStorage.getItem(ACCESS_KEY) || window.localStorage.getItem(ACCESS_KEY),
    refreshToken: window.localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredTokens(accessToken: string | null, refreshToken?: string | null) {
  if (typeof window === "undefined") return;
  if (accessToken) {
    window.sessionStorage.setItem(ACCESS_KEY, accessToken);
    window.localStorage.setItem(ACCESS_KEY, accessToken);
  } else {
    window.sessionStorage.removeItem(ACCESS_KEY);
    window.localStorage.removeItem(ACCESS_KEY);
  }
  if (refreshToken !== undefined) {
    if (refreshToken) window.localStorage.setItem(REFRESH_KEY, refreshToken);
    else window.localStorage.removeItem(REFRESH_KEY);
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {},
): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const base = getApiBaseUrl();
  const url = path.startsWith("http") ? path : `${base}${path}`;
  const { accessToken, refreshToken } = getStoredTokens();

  const headers = new Headers(options.headers || {});
  if (!options.skipAuth && accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let res = await fetch(url, { ...options, headers });

  // Automatic silent refresh on 401
  if (res.status === 401 && !options.skipAuth && refreshToken && !path.includes("/api/auth/refresh")) {
    const refRes = await fetch(`${base}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (refRes.ok) {
      const refData = (await refRes.json()) as { accessToken?: string };
      if (refData.accessToken) {
        setStoredTokens(refData.accessToken);
        headers.set("Authorization", `Bearer ${refData.accessToken}`);
        res = await fetch(url, { ...options, headers });
      }
    } else {
      setStoredTokens(null, null);
    }
  }

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  return { ok: res.ok, status: res.status, data };
}
