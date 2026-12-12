import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";
export function backendUrl() {
  const value = process.env.BACKEND_API_URL;
  if (!value) throw new Error("Configure BACKEND_API_URL with the active Django API origin.");
  const url = new URL(value);
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") throw new Error("Production backend must use HTTPS.");
  return value.replace(/\/+$/, "");
}
export function sameOrigin(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}
export async function proxy(request: NextRequest, path: string, method = "GET") {
  if (method !== "GET" && !sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (!session) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const response = await fetch(`${backendUrl()}${path}`, {
      method, headers: { Authorization: `Bearer ${session.accessToken}`, "Content-Type": "application/json" },
      body: method === "GET" ? undefined : JSON.stringify(await request.json()), cache: "no-store", signal: AbortSignal.timeout(12000),
    });
    const data = await response.json().catch(() => ({ error: "Backend returned an invalid response." }));
    return NextResponse.json(data, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Backend unavailable. Check the API configuration and deployment." }, { status: 502 }); }
}
