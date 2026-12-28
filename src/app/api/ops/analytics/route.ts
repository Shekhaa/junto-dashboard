import { NextRequest } from "next/server";
import { proxy } from "@/lib/backend";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  return proxy(request, "/api/admin-ops/analytics/" + request.nextUrl.search);
}

export function POST(request: NextRequest) {
  return proxy(request, "/api/admin-ops/analytics/rollup/", "POST");
}
