// src/components/ThemeEnforcer.tsx
"use client";

import { useEffect } from "react";

/**
 * ThemeEnforcer
 * - Runs only on the client (useEffect)
 * - Forces the `dark` class on documentElement without changing markup on the server
 * - Minimal, safe: no return UI, no server-side rendering effects
 */
export default function ThemeEnforcer() {
  useEffect(() => {
    try {
      // Remove 'light' if present and ensure 'dark' is set. This only runs in browser.
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
    } catch (e) {
      // ignore (document may be unavailable in some test environments)
    }
  }, []);

  return null;
}
