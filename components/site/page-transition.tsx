"use client";

import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <main className="site-page-transition" key={pathname}>
      {children}
    </main>
  );
}
