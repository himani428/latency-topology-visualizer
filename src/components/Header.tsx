// src/components/Header.tsx
"use client";

import React from "react";

export default function Header() {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",   // <-- pushes left + right content apart
        padding: "10px 16px",
        width: "100%",
      }}
    >
      {/* LEFT SECTION */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 10,
            background: "linear-gradient(135deg,#2dd4bf,#60a5fa)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 18,
            color: "#fff",
          }}
        >
          LT
        </div>

        <div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>
            Latency Topology Visualizer
          </div>
          <div style={{ color: "var(--muted)", fontSize: 13 }}>
            Realtime & historical latency across clouds
          </div>
        </div>
      </div>

      {/* RIGHT SECTION — Status: Live */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <span style={{ color: "var(--muted)", fontSize: 14 }}>
          Status:&nbsp;
          <span style={{ color: "#2dd4bf", fontWeight: 700 }}>Live</span>
        </span>
      </div>
    </header>
  );
}
