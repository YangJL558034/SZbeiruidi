"use client";

import { useEffect } from "react";

export function VisitTracker() {
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: `${window.location.pathname}${window.location.search}`,
        referrer: document.referrer,
      }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => {
      // Analytics must never interrupt the public site experience.
    });

    return () => controller.abort();
  }, []);

  return null;
}
