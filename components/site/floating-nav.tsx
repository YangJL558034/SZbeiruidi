"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bell, CreditCard, Home, Info, Mail, Package, Search, Settings } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

type NavItem = {
  href: string;
  label: string;
};

function iconForItem(item: NavItem) {
  const key = `${item.href} ${item.label}`.toLowerCase();
  if (item.href === "/") return <Home size={22} />;
  if (key.includes("product")) return <Package size={22} />;
  if (key.includes("spec")) return <Settings size={22} />;
  if (key.includes("about")) return <Info size={22} />;
  if (key.includes("pricing") || key.includes("price")) return <CreditCard size={22} />;
  if (key.includes("contact")) return <Mail size={22} />;
  if (key.includes("alert") || key.includes("notice")) return <Bell size={22} />;
  return <Search size={22} />;
}

function normalizePath(path: string) {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path.slice(0, -1) : path;
}

export function FloatingNav({ items, locale }: { items: NavItem[]; locale: Locale }) {
  const pathname = usePathname();
  const navItems = useMemo(() => [{ href: "/", label: t("Home", locale) }, ...items], [items, locale]);
  const initialActive = Math.max(
    0,
    navItems.findIndex((item) => normalizePath(item.href) === normalizePath(pathname)),
  );
  const [active, setActive] = useState(initialActive);
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const nextActive = navItems.findIndex((item) => normalizePath(item.href) === normalizePath(pathname));
    setActive(nextActive >= 0 ? nextActive : 0);
  }, [navItems, pathname]);

  useEffect(() => {
    const updateIndicator = () => {
      const button = btnRefs.current[active];
      const container = containerRef.current;
      if (!button || !container) return;

      const buttonRect = button.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      setIndicatorStyle({
        width: buttonRect.width,
        left: buttonRect.left - containerRect.left + container.scrollLeft,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [active, navItems.length]);

  return (
    <nav className="floating-nav-shell" aria-label={t("Primary navigation", locale)}>
      <div className="floating-nav" ref={containerRef}>
        <motion.div
          animate={indicatorStyle}
          className="floating-nav-indicator"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
        {navItems.map((item, index) => {
          const isActive = index === active;
          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`floating-nav-item ${isActive ? "is-active" : ""}`}
              href={item.href}
              key={`${item.href}-${index}`}
              onClick={() => setActive(index)}
              ref={(element) => {
                btnRefs.current[index] = element;
              }}
            >
              <span className="floating-nav-icon">{iconForItem(item)}</span>
              <span className="floating-nav-label">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
