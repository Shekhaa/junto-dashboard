import { NextRequest } from "next/server";
import { proxy } from "@/lib/backend";
export function GET(request: NextRequest, { params }: { params: { userId: string } }) { return proxy(request, `/api/admin-ops/users/${params.userId}/`, "GET"); }
