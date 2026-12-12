import { backendApiUrl, invalidatePublicData, readPublicApi } from "@/lib/public-api";
import { normalizePublicEndpoint, PublicApiError } from "@/lib/public-api-policy";

export const runtime = "nodejs";
export const maxDuration = 60;
type RouteContext = { params: Promise<{ path: string[] }> };
const resources = new Set(["auth", "profile", "settings", "projects", "blog", "skills", "achievements", "experiences", "education", "contact", "dashboard", "upload"]);
const responseHeaders = { "Cache-Control": "private, no-store" };

async function handle(request: Request, context: RouteContext) {
  const { path } = await context.params;
  if (!resources.has(path[0]) || path.some(part => !/^[a-zA-Z0-9_-]+$/.test(part)))
    return Response.json({ message: "Resource not found." }, { status: 404, headers: responseHeaders });

  const url = new URL(request.url);
  const endpoint = `/${path.join("/")}${url.search}`;
  const authorization = request.headers.get("authorization");
  const cachedRead = request.method === "GET" && !authorization && normalizePublicEndpoint(endpoint);
  try {
    if (cachedRead) {
      return Response.json(await readPublicApi(cachedRead), { headers: responseHeaders });
    }

    // All authorization stays with the API. Admin reads, writes and private data
    // bypass the public cache; no cookies or arbitrary destination are forwarded.
    const headers = new Headers();
    if (authorization) headers.set("Authorization", authorization);
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);
    const hasBody = !["GET", "HEAD"].includes(request.method);
    const upstream = await fetch(`${backendApiUrl}${endpoint}`, {
      method: request.method, headers, cache: "no-store", redirect: "manual",
      signal: AbortSignal.timeout(hasBody ? 55000 : 20000),
      ...(hasBody ? { body: await request.arrayBuffer() } : {}),
    });
    if (upstream.ok && hasBody && authorization && !["auth", "contact"].includes(path[0])) {
      invalidatePublicData();
    }
    const outgoing = new Headers(responseHeaders);
    outgoing.set("Content-Type", upstream.headers.get("content-type") || "application/json");
    return new Response(upstream.status === 204 || request.method === "HEAD" ? null : await upstream.arrayBuffer(), { status: upstream.status, headers: outgoing });
  } catch (error) {
    const status = error instanceof PublicApiError ? error.status : 503;
    return Response.json({ message: status === 404 ? "This content was not found." : "The portfolio service is waking up or temporarily unavailable. Please try again shortly." }, { status, headers: responseHeaders });
  }
}

export const GET = handle;
export const HEAD = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
