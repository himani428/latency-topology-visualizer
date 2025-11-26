// src/app/layout.tsx
import React from "react";
import "./globals.css";

// ThemeLoader is a client component (importing it from a server component is fine)
import ThemeLoader from "../components/ThemeLoader";

export const metadata = {
  title: "Latency Topology Visualizer",
  description: "3D latency map for exchange servers",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Client component that enforces theme & other client-only side effects */}
        <ThemeLoader />

        {children}
      </body>
    </html>
  );
}
