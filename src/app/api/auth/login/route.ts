import { NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { backendUrl, sameOrigin } from "@/lib/backend";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const { email, password } = await request.json();
    const res = await fetch(`${backendUrl()}/api/admin-ops/login/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }), cache: "no-store", signal: AbortSignal.timeout(12000) });
    if (!res.ok) return NextResponse.json({ error: res.status === 429 ? "Too many attempts. Try again later." : "Staff sign-in failed." }, { status: res.status });
    const data = await res.json();
    if (typeof data.access !== "string") throw new Error("Invalid login response");
    const response = NextResponse.json({ success: true });
    response.cookies.set({ name: SESSION_COOKIE_NAME, value: await createSessionToken(data.access), httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 3600 });
    return response;
  } catch { return NextResponse.json({ error: "Sign-in unavailable. Check dashboard configuration and backend availability." }, { status: 502 }); }
}
