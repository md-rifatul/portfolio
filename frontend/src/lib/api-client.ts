import { prepareImageUpload } from "./image-upload.ts";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const requestBaseUrl = () => typeof window !== "undefined" ? "/api/cms" : API_BASE_URL;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function responseError(response: Response, fallback: string): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  if (!body || typeof body !== "object") return new ApiError(fallback, response.status);
  const error = body as Record<string, unknown>;
  const validation = error.errors && typeof error.errors === "object"
    ? Object.values(error.errors).flatMap((messages) => Array.isArray(messages) ? messages.filter((message): message is string => typeof message === "string") : [])
    : [];
  const message = validation.length ? [...new Set(validation)].join(" ")
    : typeof error.message === "string" ? error.message
    : typeof error.title === "string" ? error.title : fallback;
  return new ApiError(message, response.status);
}

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${requestBaseUrl()}${endpoint}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(35000),
      ...options,
      headers,
    });

    if (!res.ok) {
      throw await responseError(res, `Request failed with status ${res.status}`);
    }

    if (res.status === 204) {
      return {} as T;
    }

    return (await res.json()) as T;
  } catch (err: unknown) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new Error("The request took too long. Please try again.");
    }
    if (err instanceof TypeError) {
      throw new Error("Unable to connect right now. Please try again shortly.");
    }
    console.error(`API Error on [${endpoint}]:`, err);
    throw err;
  }
}

export async function uploadFileApi(file: File): Promise<{ success: boolean; url: string; publicId: string }> {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  const formData = new FormData();
  formData.append("file", await prepareImageUpload(file));

  try {
    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      signal: AbortSignal.timeout(60000),
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!res.ok) {
      throw await responseError(res, "File upload failed. Please try again.");
    }

    return await res.json();
  } catch (err: unknown) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new Error("The upload took too long. Please try again.");
    }
    if (err instanceof TypeError) {
      throw new Error("Unable to upload right now. Please try again shortly.");
    }
    throw err;
  }
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  const apiOrigin = API_BASE_URL.replace(/\/api\/?$/, "");

  if (
    trimmed.startsWith("http://localhost") ||
    trimmed.startsWith("https://localhost") ||
    trimmed.startsWith("http://127.0.0.1") ||
    trimmed.startsWith("https://127.0.0.1")
  ) {
    try {
      const parsed = new URL(trimmed);
      return `${apiOrigin}${parsed.pathname}`;
    } catch {
      return trimmed;
    }
  }

  if (trimmed.startsWith("/")) {
    return `${apiOrigin}${trimmed}`;
  }

  return trimmed;
}

