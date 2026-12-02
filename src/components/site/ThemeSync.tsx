"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Applies the saved theme on public pages and keeps the admin area dark.
export default function ThemeSync() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {
      /* ignore */
    }
    if (saved === "light" && !pathname.startsWith("/admin")) root.dataset.theme = "light";
    else delete root.dataset.theme;
  }, [pathname]);

  return null;
}
