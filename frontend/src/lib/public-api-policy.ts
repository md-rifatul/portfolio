const publicCollections = new Set([
  "/projects", "/blog", "/blog/categories", "/skills",
  "/achievements", "/experiences", "/education",
]);
const publicObjects = new Set(["/profile", "/settings/homepage"]);
const reservedSlugs = new Set([
  "admin", "auth", "categories", "contact", "contacts", "dashboard",
  "draft", "drafts", "health", "login", "logout", "me",
  "messages", "settings", "upload", "uploads",
]);
const retryableStatuses = new Set([408, 502, 503, 504]);
const publicRequestTimeoutMs = 8000;
const quickFailureWindowMs = 2000;

/** Only these anonymous GET endpoints may enter the shared public data cache. */
export function normalizePublicEndpoint(endpoint: string): string | null {
  // Validate before URL parsing so path normalization cannot hide traversal or
  // encoded private routes. Public slugs never need encoded path separators.
  if (!endpoint.startsWith("/") || /[%\\#\s\u0000-\u001f\u007f]/u.test(endpoint)) return null;
  const pieces = endpoint.split("?");
  if (pieces.length > 2) return null;
  const [path, search] = pieces;
  const isCollection = publicCollections.has(path);
  const isObject = publicObjects.has(path);
  const detail = path.match(/^\/(projects|blog)\/([a-zA-Z0-9][a-zA-Z0-9_-]*)$/);
  if (!isCollection && !isObject && (!detail || reservedSlugs.has(detail[2].toLowerCase()))) return null;

  if (!search) return path;
  const allowedQueries = path === "/projects" ? new Set(["featured", "summary"])
    : path === "/blog" ? new Set(["summary"]) : new Set<string>();
  const parameters: Array<[string, string]> = [];
  for (const pair of search.split("&")) {
    const match = pair.match(/^([a-z]+)=(true|false)$/);
    if (!match || !allowedQueries.has(match[1]) || parameters.some(([key]) => key === match[1])) return null;
    parameters.push([match[1], match[2]]);
  }
  parameters.sort(([first], [second]) => first.localeCompare(second));
  return `${path}?${parameters.map(([key, value]) => `${key}=${value}`).join("&")}`;
}

export class PublicApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "PublicApiError";
    this.status = status;
  }
}

function retryDelay(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 150));
}

/** Fetch successful public JSON only; failures throw so callers cannot cache null. */
export async function fetchPublicJson(origin: string, endpoint: string): Promise<unknown> {
  const normalized = normalizePublicEndpoint(endpoint);
  if (!normalized) throw new PublicApiError("This endpoint is not public.", 400);
  const path = normalized.split("?")[0];
  const url = `${origin.replace(/\/+$/, "")}${normalized}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    let response: Response;
    const startedAt = Date.now();
    try {
      response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(publicRequestTimeoutMs) });
    } catch (error) {
      // Retry only a quick connection failure. A slow timeout must not add a
      // second full request window to an already-unavailable first visit.
      if (attempt === 0 && error instanceof TypeError && Date.now() - startedAt < quickFailureWindowMs) {
        await retryDelay();
        continue;
      }
      throw error;
    }

    if (!response.ok) {
      if (attempt === 0 && retryableStatuses.has(response.status) && Date.now() - startedAt < quickFailureWindowMs) {
        // Release a failed response before the next connection is attempted.
        await response.body?.cancel().catch(() => {});
        await retryDelay();
        continue;
      }
      throw new PublicApiError(`Public content request failed (${response.status}).`, response.status);
    }

    const value: unknown = await response.json();
    const validShape = publicCollections.has(path)
      ? Array.isArray(value)
      : value !== null && typeof value === "object" && !Array.isArray(value);
    if (!validShape) throw new PublicApiError("The public content response has an invalid shape.", 502);
    return value;
  }
  throw new PublicApiError("Public content could not be loaded.", 502);
}
