// src/components/ThemeLoader.tsx
"use client";

import React, { Suspense } from "react";
import dynamic from "next/dynamic";

/*
  ThemeLoader lives in the client bundle. It dynamically loads ThemeEnforcer
  (also a client component) with ssr:false semantics. This avoids any
  server-side mutation of the DOM that would cause hydration mismatches.
*/

// Use dynamic to load the actual ThemeEnforcer client logic (optional).
const ThemeEnforcer = dynamic(() => import("./ThemeEnforcer"), { ssr: false });

export default function ThemeLoader() {
  // Suspense here is optional; ThemeEnforcer runs quickly and only sets classes.
  return (
    <Suspense fallback={null}>
      <ThemeEnforcer />
    </Suspense>
  );
}
