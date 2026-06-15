import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { ClientEnhancements } from "@/components/site/client-enhancements";
import { PageTransition } from "@/components/site/page-transition";
import { StartupSplash } from "@/components/site/startup-splash";
import { VisitTracker } from "@/components/site/visit-tracker";
import { getSiteSettings } from "@/lib/db";
import { localizeValue, type Locale } from "@/lib/i18n";

export function SiteShell({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const settings = localizeValue(getSiteSettings(), locale);
  return (
    <>
      <StartupSplash />
      <Header settings={settings} locale={locale} />
      <PageTransition>{children}</PageTransition>
      <Footer settings={settings} locale={locale} />
      <ClientEnhancements />
      <VisitTracker />
    </>
  );
}
