import { NextRequest } from "next/server";
import { proxy } from "@/lib/backend";
export function POST(request: NextRequest, { params }: { params: { postId: string } }) { return proxy(request, `/api/admin-ops/posts/${params.postId}/action/`, "POST"); }
