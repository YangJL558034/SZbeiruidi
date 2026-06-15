"use client";

import { useEffect } from "react";

export function ClientEnhancements() {
  useEffect(() => {
    const body = document.body;
    const templateBar = document.querySelector("[data-template-bar]");
    const closeBanner = document.querySelector("[data-close-banner]");
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const mobileMenu = document.querySelector("[data-mobile-menu]");
    const themeToggles = document.querySelectorAll("[data-theme-toggle]");
    const galleryMain = document.querySelector("[data-gallery-main]") as HTMLImageElement | null;
    const galleryButtons = Array.from(document.querySelectorAll("[data-gallery]")) as HTMLButtonElement[];

    const storage = {
      get(key: string) {
        try {
          return localStorage.getItem(key);
        } catch {
          return null;
        }
      },
      set(key: string, value: string) {
        try {
          localStorage.setItem(key, value);
        } catch {
          // Ignore storage failures.
        }
      },
    };

    function closeMenu() {
      body.classList.remove("menu-open");
      menuToggle?.setAttribute("aria-expanded", "false");
    }

    function openMenu() {
      body.classList.add("menu-open");
      menuToggle?.setAttribute("aria-expanded", "true");
    }

    function setTheme(theme: "dark" | "light") {
      const isDark = theme === "dark";
      body.classList.toggle("dark", isDark);
      themeToggles.forEach((button) => {
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
      });
      storage.set("sonic-theme", theme);
    }

    if (storage.get("sonic-banner-closed") === "true") {
      templateBar?.classList.add("is-hidden");
    }

    const onCloseBanner = () => {
      templateBar?.classList.add("is-hidden");
      storage.set("sonic-banner-closed", "true");
    };

    const onToggleMenu = () => {
      if (body.classList.contains("menu-open")) closeMenu();
      else openMenu();
    };

    const onMobileMenuClick = (event: Event) => {
      if (event.target instanceof HTMLAnchorElement || event.target === mobileMenu) closeMenu();
    };

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };

    closeBanner?.addEventListener("click", onCloseBanner);
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.addEventListener("click", onToggleMenu);
    mobileMenu?.addEventListener("click", onMobileMenuClick);
    document.addEventListener("keydown", onEscape);

    const savedTheme = storage.get("sonic-theme");
    setTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : "light");
    const onThemeClick = () => setTheme(body.classList.contains("dark") ? "light" : "dark");
    themeToggles.forEach((button) => button.addEventListener("click", onThemeClick));

    function setGalleryImage(index: number) {
      const button = galleryButtons[index];
      if (!button || !galleryMain) return;
      const nextSrc = button.getAttribute("data-gallery");
      if (!nextSrc) return;
      galleryButtons.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-pressed", "false");
      });
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
      galleryMain.classList.add("is-changing");
      window.setTimeout(() => {
        galleryMain.src = nextSrc;
        galleryMain.classList.remove("is-changing");
      }, 110);
    }

    const galleryCleanups = galleryButtons.map((button, index) => {
      button.setAttribute("aria-pressed", button.classList.contains("is-active") ? "true" : "false");
      const onClick = () => setGalleryImage(index);
      const onKey = (event: KeyboardEvent) => {
        if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
        const nextIndex = (index + direction + galleryButtons.length) % galleryButtons.length;
        galleryButtons[nextIndex]?.focus();
        setGalleryImage(nextIndex);
      };
      button.addEventListener("click", onClick);
      button.addEventListener("keydown", onKey);
      return () => {
        button.removeEventListener("click", onClick);
        button.removeEventListener("keydown", onKey);
      };
    });

    document.querySelectorAll(".accordion details").forEach((detail) => {
      const summary = detail.querySelector("summary");
      const iconPath = detail.querySelector("summary svg path");
      const sync = () => {
        summary?.setAttribute("aria-expanded", String((detail as HTMLDetailsElement).open));
        iconPath?.setAttribute("d", (detail as HTMLDetailsElement).open ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6");
      };
      const onToggle = () => {
        if ((detail as HTMLDetailsElement).open) {
          document.querySelectorAll(".accordion details").forEach((other) => {
            if (other !== detail) other.removeAttribute("open");
          });
        }
        sync();
      };
      sync();
      detail.addEventListener("toggle", onToggle);
    });

    document.querySelectorAll("[data-buy-plan]").forEach((link) => {
      link.addEventListener("click", () => {
        try {
          sessionStorage.setItem("sonic-selected-plan", link.getAttribute("data-buy-plan") || "");
        } catch {
          // Ignore storage failures.
        }
      });
    });

    document.querySelectorAll(".discount-button").forEach((link) => {
      link.addEventListener("click", () => {
        try {
          sessionStorage.setItem("sonic-discount", "10% off");
        } catch {
          // Ignore storage failures.
        }
      });
    });

    return () => {
      closeBanner?.removeEventListener("click", onCloseBanner);
      menuToggle?.removeEventListener("click", onToggleMenu);
      mobileMenu?.removeEventListener("click", onMobileMenuClick);
      document.removeEventListener("keydown", onEscape);
      themeToggles.forEach((button) => button.removeEventListener("click", onThemeClick));
      galleryCleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}
