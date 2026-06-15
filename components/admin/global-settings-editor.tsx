"use client";

import { useState } from "react";

type LinkItem = {
  label: string;
  href: string;
};

type SiteSettings = {
  banner: {
    text: string;
    ctaLabel: string;
    ctaHref: string;
  };
  logo: {
    src: string;
    alt: string;
  };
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

const fallbackSettings: SiteSettings = {
  banner: { text: "", ctaLabel: "", ctaHref: "" },
  logo: { src: "", alt: "" },
  nav: [],
  headerCta: { label: "", href: "" },
  footer: {
    wordmark: "",
    tagline: "",
    copyright: "",
    company: [],
    legal: [],
    socials: [],
  },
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
  if (!isRecord(value)) return fallbackSettings;
  const banner = isRecord(value.banner) ? value.banner : {};
  const logo = isRecord(value.logo) ? value.logo : {};
  const footer = isRecord(value.footer) ? value.footer : {};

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
    nav: Array.isArray(value.nav) ? value.nav.map(linkItem) : [],
    headerCta: linkItem(value.headerCta),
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
  return { label: "新链接", href: "/" };
}

function TextField({
  label,
  name,
  value,
  onChange,
  help,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  help?: string;
}) {
  return (
    <label className="editor-field">
      <span>{label}</span>
      <input name={name} value={value} onChange={(event) => onChange(event.target.value)} />
      {help ? <small>{help}</small> : null}
    </label>
  );
}

export function GlobalSettingsEditor({ name, initialValue }: { name: string; initialValue: unknown }) {
  const [settings, setSettings] = useState<SiteSettings>(() => normalizeSettings(initialValue));
  const [logoUploadStatus, setLogoUploadStatus] = useState("");

  function updateBanner(key: keyof SiteSettings["banner"], value: string) {
    setSettings((current) => ({ ...current, banner: { ...current.banner, [key]: value } }));
  }

  function updateLogo(key: keyof SiteSettings["logo"], value: string) {
    setSettings((current) => ({ ...current, logo: { ...current.logo, [key]: value } }));
  }

  function updateFooterText(key: "wordmark" | "tagline" | "copyright", value: string) {
    setSettings((current) => ({ ...current, footer: { ...current.footer, [key]: value } }));
  }

  function updateLinkList(section: "company" | "legal" | "socials", index: number, key: keyof LinkItem, value: string) {
    setSettings((current) => {
      const list = [...current.footer[section]];
      list[index] = { ...list[index], [key]: value };
      return { ...current, footer: { ...current.footer, [section]: list } };
    });
  }

  function addLink(section: "company" | "legal" | "socials") {
    setSettings((current) => ({
      ...current,
      footer: { ...current.footer, [section]: [...current.footer[section], emptyLink()] },
    }));
  }

  function removeLink(section: "company" | "legal" | "socials", index: number) {
    setSettings((current) => ({
      ...current,
      footer: {
        ...current.footer,
        [section]: current.footer[section].filter((_, itemIndex) => itemIndex !== index),
      },
    }));
  }

  function renderLinkList(title: string, section: "company" | "legal" | "socials", help: string) {
    const list = settings.footer[section];
    return (
      <div className="editor-link-list">
        <div className="editor-section-head compact">
          <div>
            <h3>{title}</h3>
            <p>{help}</p>
          </div>
          <button type="button" onClick={() => addLink(section)}>
            添加链接
          </button>
        </div>
        {list.map((item, index) => (
          <div className="editor-link-item" key={`${section}-${index}`}>
            <strong>第 {index + 1} 项</strong>
            <TextField
              label="显示文字"
              name={`setting:footer.${section}.${index}.label`}
              value={item.label}
              onChange={(value) => updateLinkList(section, index, "label", value)}
            />
            <TextField
              label="点击后打开"
              name={`setting:footer.${section}.${index}.href`}
              value={item.href}
              onChange={(value) => updateLinkList(section, index, "href", value)}
              help="站内页面用 / 开头，例如 /pricing。"
            />
            <button type="button" onClick={() => removeLink(section, index)}>
              删除
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="global-settings-editor">
      <input type="hidden" name={name} value={JSON.stringify(settings, null, 2)} />

      <section className="editor-section-card">
        <div className="editor-section-head">
          <div>
            <h3>顶部横幅</h3>
            <p>页面最上方的提示条和按钮。</p>
          </div>
        </div>
        <div className="editor-two-columns">
          <TextField
            label="横幅文字"
            name="setting:banner.text"
            value={settings.banner.text}
            onChange={(value) => updateBanner("text", value)}
          />
          <TextField
            label="按钮文字"
            name="setting:banner.ctaLabel"
            value={settings.banner.ctaLabel}
            onChange={(value) => updateBanner("ctaLabel", value)}
          />
          <TextField
            label="按钮跳转链接"
            name="setting:banner.ctaHref"
            value={settings.banner.ctaHref}
            onChange={(value) => updateBanner("ctaHref", value)}
            help="例如 /pricing。"
          />
        </div>
      </section>

      <section className="editor-section-card">
        <div className="editor-section-head">
          <div>
            <h3>Logo</h3>
            <p>控制网站左上角 Logo 和图片说明。</p>
          </div>
          {settings.logo.src ? <img className="editor-logo-preview" src={settings.logo.src} alt="" /> : null}
        </div>
        <div className="editor-two-columns">
          <TextField
            label="Logo 图片地址"
            name="setting:logo.src"
            value={settings.logo.src}
            onChange={(value) => updateLogo("src", value)}
            help="不用手找地址。选择本地 Logo 后，点击保存会自动写入。"
          />
          <label className="editor-field media-upload-control global-upload-control">
            <span>本地上传 Logo</span>
            <input
              accept="image/*"
              name="settingsLogoUpload"
              type="file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                setLogoUploadStatus(file ? "已选择 Logo，点击底部保存后自动上传" : "");
              }}
            />
            <small>支持 jpg、png、webp、gif、svg，保存后自动填入 Logo 图片地址。</small>
            {logoUploadStatus ? <em>{logoUploadStatus}</em> : null}
          </label>
          <TextField
            label="Logo 图片说明"
            name="setting:logo.alt"
            value={settings.logo.alt}
            onChange={(value) => updateLogo("alt", value)}
          />
        </div>
      </section>

      <section className="editor-section-card">
        <div className="editor-section-head">
          <div>
            <h3>页脚文字</h3>
            <p>控制页面底部标语和版权文字。</p>
          </div>
        </div>
        <div className="editor-two-columns">
          <TextField
            label="页脚大字"
            name="setting:footer.wordmark"
            value={settings.footer.wordmark}
            onChange={(value) => updateFooterText("wordmark", value)}
          />
          <TextField
            label="页脚标语"
            name="setting:footer.tagline"
            value={settings.footer.tagline}
            onChange={(value) => updateFooterText("tagline", value)}
          />
          <TextField
            label="版权文字"
            name="setting:footer.copyright"
            value={settings.footer.copyright}
            onChange={(value) => updateFooterText("copyright", value)}
          />
        </div>
      </section>

      <section className="editor-section-card footer-links-editor">
        {renderLinkList("公司链接", "company", "显示在页脚 Company 区域。")}
        {renderLinkList("法律链接", "legal", "显示在页脚 Legal 区域。")}
        {renderLinkList("社交链接", "socials", "显示在页脚社交链接区域。")}
      </section>
    </div>
  );
}
