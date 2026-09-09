const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      cache: "no-store",
      ...options,
      headers,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || `Request failed with status ${res.status}`);
    }

    if (res.status === 204) {
      return {} as T;
    }

    return (await res.json()) as T;
  } catch (err: any) {
    if (err.name === "TypeError" || err.message === "Failed to fetch") {
      throw new Error(
        "Unable to connect to ASP.NET Core API server at " +
          API_BASE_URL +
          ". Please ensure the backend is running (dotnet run --project backend/Portfolio.API)."
      );
    }
    console.error(`API Error on [${endpoint}]:`, err);
    throw err;
  }
}

export async function uploadFileApi(file: File): Promise<{ success: boolean; url: string; publicId: string }> {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Image upload failed");
    }

    return await res.json();
  } catch (err: any) {
    if (err.name === "TypeError" || err.message === "Failed to fetch") {
      throw new Error("Unable to connect to ASP.NET Core API server. Please ensure the backend server is running.");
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

