import { headers } from "next/headers";
import { detectLocaleFromHeaders } from "@/lib/i18n";

export async function getRequestLocale() {
  return detectLocaleFromHeaders(await headers());
}
