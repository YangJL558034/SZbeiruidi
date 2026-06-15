import { NextRequest, NextResponse } from "next/server";
import { createVisitorEvent } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const path = typeof body?.path === "string" ? body.path : "/";
  const referrer = typeof body?.referrer === "string" ? body.referrer : "";
  const headers = request.headers;
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    headers.get("cf-connecting-ip") ??
    "local";

  createVisitorEvent({
    path,
    referrer,
    userAgent: headers.get("user-agent") ?? "",
    country: headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry") ?? "未知",
    region:
      headers.get("x-vercel-ip-country-region") ??
      headers.get("x-vercel-ip-city") ??
      (ip === "local" ? "本地访问" : "未知"),
    city: headers.get("x-vercel-ip-city") ?? "",
    ip,
  });

  return NextResponse.json({ ok: true });
}
