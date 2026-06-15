import Link from "next/link";
import { FloatingNav } from "@/components/site/floating-nav";
import { t, type Locale } from "@/lib/i18n";

type SiteSettings = {
  banner: { text: string; ctaLabel: string; ctaHref: string };
  logo: { src: string; alt: string };
  nav: { label: string; href: string }[];
  headerCta: { label: string; href: string };
};

export function Header({ settings, locale }: { settings: SiteSettings; locale: Locale }) {
  const hasBanner = Boolean(settings.banner.text.trim() || settings.banner.ctaLabel.trim());

  return (
    <>
      {hasBanner ? (
        <div className="template-bar" data-template-bar>
          {settings.banner.text.trim() ? <span>{settings.banner.text}</span> : null}
          {settings.banner.ctaLabel.trim() ? <Link href={settings.banner.ctaHref || "/"}>{settings.banner.ctaLabel}</Link> : null}
          <button className="bar-close" type="button" aria-label={t("Close banner", locale)} data-close-banner>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : null}
      <header className="site-header">
        <div className="header-inner">
          <Link className="logo-link" href="/" aria-label="Barry T home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={settings.logo.src} alt={settings.logo.alt} />
          </Link>
          <FloatingNav items={settings.nav} locale={locale} />
          <div className="header-actions">
            <button className="icon-button" type="button" aria-label={t("Toggle theme", locale)} data-theme-toggle>
              <svg className="sun-icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            </button>
            <Link className="button button-outline desktop-buy" href={settings.headerCta.href}>
              {settings.headerCta.label}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
