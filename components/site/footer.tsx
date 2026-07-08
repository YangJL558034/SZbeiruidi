import Link from "next/link";
import type { ReactNode } from "react";
import { Facebook, Youtube } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import { normalizeSocialLinks, type SocialPlatformId } from "@/lib/social-links";

type SiteSettings = {
  logo: { src: string; alt: string };
  footer: {
    wordmark?: string;
    tagline: string;
    copyright: string;
    company: { label: string; href: string }[];
    legal: { label: string; href: string }[];
    socials: { platform?: string; label: string; href: string }[];
  };
};

function SmartLink({
  href,
  children,
  className,
  ariaLabel,
  dataLabel,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  dataLabel?: string;
}) {
  const targetHref = href || "#";
  if (targetHref.startsWith("http")) {
    return (
      <a
        href={targetHref}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={ariaLabel}
        data-label={dataLabel}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={targetHref} className={className} aria-label={ariaLabel} data-label={dataLabel}>
      {children}
    </Link>
  );
}

function SocialIcon({ platform }: { platform: SocialPlatformId }) {
  if (platform === "facebook") return <Facebook aria-hidden="true" />;
  if (platform === "youtube") return <Youtube aria-hidden="true" />;
  if (platform === "x") return <span className="social-letter-mark">X</span>;
  if (platform === "douyin") return <span className="social-letter-mark">抖</span>;
  if (platform === "whatsapp") {
    return (
      <svg className="social-brand-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.04 3.2a8.63 8.63 0 0 0-7.3 13.26L3.8 20.8l4.45-1.04a8.64 8.64 0 1 0 3.79-16.56Zm0 2.1a6.54 6.54 0 0 1 5.55 10.03 6.47 6.47 0 0 1-7.95 2.15l-.34-.18-2.62.61.56-2.55-.2-.35a6.54 6.54 0 0 1 5-9.71Zm-2.22 3.46c-.14 0-.37.05-.57.27-.2.22-.75.73-.75 1.79s.77 2.08.88 2.23c.11.14 1.5 2.38 3.7 3.24 1.83.72 2.2.58 2.6.54.4-.04 1.29-.53 1.47-1.04.18-.51.18-.95.13-1.04-.06-.09-.2-.14-.42-.25-.22-.11-1.3-.64-1.5-.71-.2-.08-.35-.11-.5.11-.14.22-.56.71-.69.85-.13.15-.25.16-.47.06-.22-.12-.93-.34-1.77-1.1-.65-.58-1.09-1.3-1.22-1.52-.13-.22-.01-.34.1-.45.1-.1.22-.25.33-.38.11-.13.15-.22.22-.37.07-.15.04-.28-.02-.39-.06-.11-.49-1.2-.68-1.63-.18-.42-.36-.36-.5-.37h-.43Z" />
      </svg>
    );
  }
  return (
    <svg className="social-brand-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.8 3.2c.28 2.25 1.62 3.88 3.95 4.06v3.08a6.78 6.78 0 0 1-3.95-1.2v5.52c0 3.34-2.1 5.83-5.54 5.83-2.67 0-4.7-1.7-4.7-4.22 0-2.78 2.42-4.7 5.54-4.3v3.17c-1.32-.36-2.28.26-2.28 1.2 0 .86.66 1.34 1.53 1.34 1.34 0 2.1-.84 2.1-2.67V3.2h3.35Z" />
    </svg>
  );
}

export function Footer({ settings, locale }: { settings: SiteSettings; locale: Locale }) {
  const socials = normalizeSocialLinks(settings.footer.socials);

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
            {socials.map((item) => (
              <SmartLink
                key={item.platform}
                href={item.href}
                className={`social-link social-link-${item.platform}${item.href ? "" : " is-empty"}`}
                ariaLabel={item.label}
                dataLabel={item.label}
              >
                <SocialIcon platform={item.platform} />
                <span className="sr-only">{item.label}</span>
              </SmartLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
