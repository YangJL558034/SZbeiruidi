export type SocialPlatformId = "facebook" | "tiktok" | "douyin" | "youtube" | "x" | "whatsapp";

export type SocialLink = {
  platform: SocialPlatformId;
  label: string;
  href: string;
};

export const socialPlatforms: SocialLink[] = [
  { platform: "facebook", label: "Facebook", href: "" },
  { platform: "tiktok", label: "TikTok", href: "" },
  { platform: "douyin", label: "抖音", href: "" },
  { platform: "youtube", label: "YouTube", href: "" },
  { platform: "x", label: "X", href: "" },
  { platform: "whatsapp", label: "WhatsApp", href: "" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function platformFromText(value: unknown): SocialPlatformId | undefined {
  const text = String(value ?? "").trim().toLowerCase();
  if (!text) return undefined;
  if (text.includes("facebook") || text === "fb") return "facebook";
  if (text.includes("tiktok") || text.includes("toktik")) return "tiktok";
  if (text.includes("douyin") || text.includes("抖音")) return "douyin";
  if (text.includes("youtube") || text.includes("油管") || text.includes("youtu.be")) return "youtube";
  if (text === "x" || text.includes("twitter") || text.includes("x.com")) return "x";
  if (text.includes("whatsapp") || text.includes("wa.me")) return "whatsapp";
  return undefined;
}

export function normalizeSocialLinks(input: unknown): SocialLink[] {
  const existing = Array.isArray(input) ? input : [];
  const linkByPlatform = new Map<SocialPlatformId, string>();

  for (const item of existing) {
    if (!isRecord(item)) continue;
    const platform = platformFromText(item.platform) ?? platformFromText(item.label) ?? platformFromText(item.href);
    if (!platform) continue;
    linkByPlatform.set(platform, String(item.href ?? ""));
  }

  return socialPlatforms.map((item) => ({
    ...item,
    href: linkByPlatform.get(item.platform) ?? item.href,
  }));
}
