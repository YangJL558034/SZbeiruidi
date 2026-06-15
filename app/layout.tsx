import type { Metadata } from "next";
import "./globals.css";
import { getRequestLocale } from "@/lib/request-locale";

export const metadata: Metadata = {
  title: "Barry T",
  description: "Editable Sonic site powered by Next.js 16 and SQLite.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getRequestLocale();
  return (
    <html lang={locale === "zh" ? "zh-CN" : "en"} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
