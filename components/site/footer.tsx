import Link from "next/link";
import type { ReactNode } from "react";
import { t, type Locale } from "@/lib/i18n";

type SiteSettings = {
  logo: { src: string; alt: string };
  footer: {
    wordmark?: string;
    tagline: string;
    copyright: string;
    company: { label: string; href: string }[];
    legal: { label: string; href: string }[];
    socials: { label: string; href: string }[];
  };
};

function SmartLink({ href, children }: { href: string; children: ReactNode }) {
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return <Link href={href}>{children}</Link>;
}

export function Footer({ settings, locale }: { settings: SiteSettings; locale: Locale }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={settings.logo.src} alt={settings.logo.alt} />
            <span />
            <p>{settings.footer.tagline}</p>
          </div>
          <nav>
            <h3>{t("Company", locale)}</h3>
            {settings.footer.company.map((item) => (
              <SmartLink key={item.label} href={item.href}>
                {item.label}
              </SmartLink>
            ))}
          </nav>
          <nav>
            <h3>{t("Legal", locale)}</h3>
            {settings.footer.legal.map((item) => (
              <SmartLink key={item.label} href={item.href}>
                {item.label}
              </SmartLink>
            ))}
          </nav>
        </div>
        {settings.footer.wordmark ? (
          <div className="footer-wordmark" aria-hidden="true">
            {settings.footer.wordmark}
          </div>
        ) : null}
        <div className="footer-bottom">
          <p>{settings.footer.copyright}</p>
          <div className="socials">
            {settings.footer.socials.map((item) => (
              <SmartLink key={item.label} href={item.href}>
                {item.label}
              </SmartLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
