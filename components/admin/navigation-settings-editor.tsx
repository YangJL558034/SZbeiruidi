"use client";

import { useState } from "react";

type LinkItem = {
  label: string;
  href: string;
};

type SiteSettings = {
  banner: { text: string; ctaLabel: string; ctaHref: string };
  logo: { src: string; alt: string };
  nav: LinkItem[];
  headerCta: LinkItem;
  footer: {
    wordmark: string;
    tagline: string;
    copyright: string;
    company: LinkItem[];
    legal: LinkItem[];
    socials: LinkItem[];
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function linkItem(value: unknown): LinkItem {
  if (!isRecord(value)) return { label: "", href: "" };
  return {
    label: String(value.label ?? ""),
    href: String(value.href ?? ""),
  };
}

function normalizeSettings(value: unknown): SiteSettings {
  const record = isRecord(value) ? value : {};
  const banner = isRecord(record.banner) ? record.banner : {};
  const logo = isRecord(record.logo) ? record.logo : {};
  const footer = isRecord(record.footer) ? record.footer : {};
  return {
    banner: {
      text: String(banner.text ?? ""),
      ctaLabel: String(banner.ctaLabel ?? ""),
      ctaHref: String(banner.ctaHref ?? ""),
    },
    logo: {
      src: String(logo.src ?? ""),
      alt: String(logo.alt ?? ""),
    },
    nav: Array.isArray(record.nav) ? record.nav.map(linkItem) : [],
    headerCta: linkItem(record.headerCta),
    footer: {
      wordmark: String(footer.wordmark ?? "SONIC"),
      tagline: String(footer.tagline ?? ""),
      copyright: String(footer.copyright ?? ""),
      company: Array.isArray(footer.company) ? footer.company.map(linkItem) : [],
      legal: Array.isArray(footer.legal) ? footer.legal.map(linkItem) : [],
      socials: Array.isArray(footer.socials) ? footer.socials.map(linkItem) : [],
    },
  };
}

function emptyLink(): LinkItem {
  return { label: "新菜单", href: "/" };
}

export function NavigationSettingsEditor({ name, initialValue }: { name: string; initialValue: unknown }) {
  const [settings, setSettings] = useState<SiteSettings>(() => normalizeSettings(initialValue));

  function updateNav(index: number, key: keyof LinkItem, value: string) {
    setSettings((current) => {
      const nav = [...current.nav];
      nav[index] = { ...nav[index], [key]: value };
      return { ...current, nav };
    });
  }

  function addNav() {
    setSettings((current) => ({ ...current, nav: [...current.nav, emptyLink()] }));
  }

  function removeNav(index: number) {
    setSettings((current) => ({ ...current, nav: current.nav.filter((_, itemIndex) => itemIndex !== index) }));
  }

  function moveNav(index: number, direction: -1 | 1) {
    setSettings((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.nav.length) return current;
      const nav = [...current.nav];
      const item = nav[index];
      nav[index] = nav[nextIndex];
      nav[nextIndex] = item;
      return { ...current, nav };
    });
  }

  function updateHeaderCta(key: keyof LinkItem, value: string) {
    setSettings((current) => ({ ...current, headerCta: { ...current.headerCta, [key]: value } }));
  }

  return (
    <div className="navigation-settings-editor">
      <input type="hidden" name={name} value={JSON.stringify(settings, null, 2)} />

      <section className="editor-section-card">
        <div className="editor-section-head">
          <div>
            <h3>顶部导航菜单</h3>
            <p>这些链接显示在网站顶部和手机菜单里。可以增删、改文字、改跳转、调整顺序。</p>
          </div>
          <button type="button" onClick={addNav}>
            添加菜单项
          </button>
        </div>

        <div className="nav-editor-list">
          {settings.nav.map((item, index) => (
            <article className="nav-editor-item" key={`${item.label}-${index}`}>
              <div className="nav-editor-order">
                <strong>{index + 1}</strong>
                <div>
                  <button type="button" onClick={() => moveNav(index, -1)} disabled={index === 0}>
                    上移
                  </button>
                  <button type="button" onClick={() => moveNav(index, 1)} disabled={index === settings.nav.length - 1}>
                    下移
                  </button>
                </div>
              </div>
              <label className="editor-field">
                <span>菜单文字</span>
                <input value={item.label} onChange={(event) => updateNav(index, "label", event.target.value)} />
              </label>
              <label className="editor-field">
                <span>点击后打开</span>
                <input value={item.href} onChange={(event) => updateNav(index, "href", event.target.value)} />
                <small>站内页面用 / 开头，例如 /pricing。</small>
              </label>
              <button className="nav-delete-button" type="button" onClick={() => removeNav(index)}>
                删除
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="editor-section-card">
        <div className="editor-section-head">
          <div>
            <h3>页头右侧按钮</h3>
            <p>网站顶部最右侧的主按钮，例如“Buy now”。</p>
          </div>
        </div>
        <div className="editor-two-columns">
          <label className="editor-field">
            <span>按钮文字</span>
            <input value={settings.headerCta.label} onChange={(event) => updateHeaderCta("label", event.target.value)} />
          </label>
          <label className="editor-field">
            <span>按钮链接</span>
            <input value={settings.headerCta.href} onChange={(event) => updateHeaderCta("href", event.target.value)} />
          </label>
        </div>
      </section>
    </div>
  );
}
