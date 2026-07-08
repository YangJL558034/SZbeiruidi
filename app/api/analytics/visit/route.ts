import { NextRequest, NextResponse } from "next/server";
import { createVisitorEvent } from "@/lib/db";

export const runtime = "nodejs";

const countryNames: Record<string, string> = {
  CN: "中国",
  US: "美国",
  GB: "英国",
  JP: "日本",
  DE: "德国",
  FR: "法国",
  CA: "加拿大",
  AU: "澳大利亚",
  SG: "新加坡",
  HK: "中国香港",
  TW: "中国台湾",
};

function cleanHeader(value: string | null) {
  if (!value) return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function countryFromCodeOrName(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return countryNames[trimmed.toUpperCase()] ?? trimmed;
}

function inferCountryFromBrowser(language: string, timezone: string) {
  const locale = language.toLowerCase();
  if (timezone === "Asia/Shanghai" || locale.endsWith("-cn") || locale === "zh-cn") return "中国";
  if (timezone === "Asia/Hong_Kong" || locale.endsWith("-hk")) return "中国香港";
  if (timezone === "Asia/Taipei" || locale.endsWith("-tw")) return "中国台湾";
  if (timezone === "Asia/Tokyo" || locale.endsWith("-jp")) return "日本";
  if (timezone === "Europe/London" || locale.endsWith("-gb")) return "英国";
  if (timezone === "Europe/Berlin" || locale.endsWith("-de")) return "德国";
  if (timezone.startsWith("America/") || locale.endsWith("-us")) return "美国";
  return "";
}

function isLoopbackIp(ip: string) {
  return ip === "local" || ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
}

function isPrivateIp(ip: string) {
  return (
    /^10\./.test(ip) ||
    /^192\.168\./.test(ip) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip) ||
    ip.startsWith("fc") ||
    ip.startsWith("fd")
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const path = typeof body?.path === "string" ? body.path : "/";
  const referrer = typeof body?.referrer === "string" ? body.referrer : "";
  const timezone = typeof body?.timezone === "string" ? body.timezone : "";
  const language = typeof body?.language === "string" ? body.language : "";
  const headers = request.headers;
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headers.get("x-real-ip") ??
    headers.get("cf-connecting-ip") ??
    "local";
  const countryHeader = countryFromCodeOrName(
    cleanHeader(headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry")),
  );
  const regionHeader = cleanHeader(
    headers.get("x-vercel-ip-country-region") ?? headers.get("x-vercel-ip-region") ?? headers.get("x-vercel-ip-city"),
  );
  const cityHeader = cleanHeader(headers.get("x-vercel-ip-city"));
  const inferredCountry = inferCountryFromBrowser(language, timezone);
  const isLoopback = isLoopbackIp(ip);
  const isPrivate = isPrivateIp(ip);

  createVisitorEvent({
    path,
    referrer,
    userAgent: headers.get("user-agent") ?? "",
    country: countryHeader || (isLoopback ? "本机访问" : isPrivate ? "内网访问" : inferredCountry || "未知地区"),
    region: regionHeader || (isLoopback ? "127.0.0.1" : isPrivate ? ip : timezone || language || "地区未识别"),
    city: cityHeader || timezone,
    ip,
  });

  return NextResponse.json({ ok: true });
}
