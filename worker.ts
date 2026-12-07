// Same-origin proxy for the AI provider.
//
// The browser client calls `${origin}/api/ai/v1/chat/completions` (see
// src/utils/analyzeCode.ts and src/utils/vulnerabilityScanner.ts). The
// upstream API at https://ai.marban.lol/v1 sends no
// Access-Control-Allow-Origin headers and answers OPTIONS with 405, so
// direct browser calls fail CORS preflight. This Worker forwards
// /api/ai/v1/* to https://ai.marban.lol/v1/* (method, headers — including
// the build-time-inlined Authorization bearer — and body) and returns the
// upstream response. All other paths are served from Workers Static Assets.

const UPSTREAM_BASE_URL = "https://ai.marban.lol/v1";
const PROXY_PREFIX = "/api/ai/v1";

interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
}

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("Origin") ?? "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":
      request.headers.get("Access-Control-Request-Headers") ??
      "authorization, content-type",
    "Access-Control-Max-Age": "86400",
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (
      url.pathname === PROXY_PREFIX ||
      url.pathname.startsWith(`${PROXY_PREFIX}/`)
    ) {
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: corsHeaders(request),
        });
      }

      const upstreamUrl = `${UPSTREAM_BASE_URL}${
        url.pathname.slice(PROXY_PREFIX.length)
      }${url.search}`;
      const headers = new Headers(request.headers);
      headers.delete("host");
      headers.delete("origin");
      // Let the Workers runtime set its own UA upstream: forwarding arbitrary
      // client UAs (e.g. Python-urllib, headless browsers) trips upstream
      // bot filtering (Cloudflare error 1010 observed 2026-12-07).
      headers.delete("user-agent");

      const upstreamResponse = await fetch(upstreamUrl, {
        method: request.method,
        headers,
        body:
          request.method === "GET" || request.method === "HEAD"
            ? undefined
            : request.body,
        redirect: "manual",
      });

      const responseHeaders = new Headers(upstreamResponse.headers);
      responseHeaders.delete("content-length");
      responseHeaders.delete("transfer-encoding");
      for (const [key, value] of Object.entries(corsHeaders(request))) {
        responseHeaders.set(key, value);
      }

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: responseHeaders,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
