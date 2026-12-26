import { authClient } from "./auth-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let cachedToken: string | null = null;
let tokenFetchedAt = 0;
const TOKEN_TTL_MS = 4 * 60 * 1000; // Refresh JWT every 4 minutes

export function clearAuthTokenCache() {
  cachedToken = null;
  tokenFetchedAt = 0;
}

export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && Date.now() - tokenFetchedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  try {
    const res = await authClient.token();
    const token = res?.data?.token || null;
    if (token) {
      cachedToken = token;
      tokenFetchedAt = Date.now();
    }
    return token;
  } catch {
    return null;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  auth?: boolean;
  body?: unknown;
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = true, body, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    ...(customHeaders as Record<string, string>),
  };

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (!isFormData && body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = await getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...rest,
    headers,
    body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
  });

  // If 401 with cached token, retry once with a fresh JWT
  if (response.status === 401 && auth && cachedToken) {
    const freshToken = await getAccessToken(true);
    if (freshToken) {
      headers["Authorization"] = `Bearer ${freshToken}`;
      const retryRes = await fetch(url, {
        ...rest,
        headers,
        body: isFormData
          ? (body as FormData)
          : body !== undefined
            ? JSON.stringify(body)
            : undefined,
      });
      const retryData = await retryRes.json().catch(() => ({}));
      if (!retryRes.ok) {
        throw new Error(retryData.message || retryData.error || "Request failed");
      }
      return retryData as T;
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed (${response.status})`);
  }

  return data as T;
}

export async function uploadImage(
  file: File,
  folder: "categories" | "profiles" | "waste" | "proofs"
): Promise<{ url: string; publicId: string }> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("folder", folder);

  return apiRequest<{ url: string; publicId: string }>("/api/upload", {
    method: "POST",
    body: formData,
    auth: true,
  });
}
