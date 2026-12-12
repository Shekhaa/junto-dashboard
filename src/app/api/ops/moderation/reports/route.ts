import { NextRequest } from "next/server";
import { proxy } from "@/lib/backend";
export const dynamic = "force-dynamic";
export function GET(request: NextRequest) { return proxy(request, "/api/moderation/reports/" + request.nextUrl.search); }
